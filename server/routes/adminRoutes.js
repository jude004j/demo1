import express from 'express';
import mongoose from 'mongoose';
import Property from '../models/Property.js';
import Enquiry from '../models/Enquiry.js';
import Agent from '../models/Agent.js';
import { requireAdmin } from '../middleware/authMiddleware.js';
import { uploadImagesMiddleware } from '../middleware/uploadMiddleware.js';
import { getStorageProviderName, uploadImageFile } from '../services/storageService.js';
import {
  createSlug,
  validateAgentPayload,
  validatePropertyPayload,
} from '../utils/validators.js';

const router = express.Router();

// Protect all /api/admin routes
router.use(requireAdmin);

/* -------------------------------------------------------------------------- */
/*                               IMAGE UPLOADS                                */
/* -------------------------------------------------------------------------- */

// POST /api/admin/uploads
router.post('/uploads', uploadImagesMiddleware.array('images', 10), async (req, res, next) => {
  try {
    const files = req.files || [];
    if (files.length === 0) {
      return res.status(400).json({ message: 'Please select at least one image to upload.' });
    }

    const folder = req.query.folder === 'agents' ? 'agents' : 'properties';
    const uploaded = await Promise.all(files.map((file) => uploadImageFile(file, folder)));

    res.status(201).json({
      urls: uploaded.map((u) => u.url),
      provider: getStorageProviderName(),
    });
  } catch (err) {
    next(err);
  }
});

/* -------------------------------------------------------------------------- */
/*                           OVERVIEW & ANALYTICS                             */
/* -------------------------------------------------------------------------- */

// GET /api/admin/analytics
router.get('/analytics', async (_req, res, next) => {
  try {
    const [
      totalProperties,
      activeListings,
      soldProperties,
      rentedProperties,
      draftProperties,
      buyCount,
      rentCount,
      seededPropertyCount,
      totalEnquiries,
      newEnquiriesCount,
      totalAgents,
      viewsAgg,
      recentEnquiries,
      recentlyAddedProperties,
      recentAgents,
      popularPropertiesRaw,
      enquiryCountsByProperty,
      enquiryStatusAgg,
      categoryAgg,
      monthlyTrendsRaw,
    ] = await Promise.all([
      Property.countDocuments(),
      Property.countDocuments({ status: 'Active' }),
      Property.countDocuments({ status: 'Sold' }),
      Property.countDocuments({ status: 'Rented' }),
      Property.countDocuments({ status: 'Draft' }),
      Property.countDocuments({ listingType: 'Buy' }),
      Property.countDocuments({ listingType: 'Rent' }),
      Property.countDocuments({ isSeedData: true }),
      Enquiry.countDocuments(),
      Enquiry.countDocuments({ status: 'New' }),
      Agent.countDocuments(),
      Property.aggregate([{ $group: { _id: null, totalViews: { $sum: '$viewsCount' } } }]),
      Enquiry.find()
        .populate('property', 'title location slug')
        .populate('assignedAgent', 'name')
        .sort({ createdAt: -1 })
        .limit(6),
      Property.find()
        .populate('agent', 'name')
        .sort({ createdAt: -1 })
        .limit(5)
        .select('title location listingType propertyType status price images createdAt isSeedData agent'),
      Agent.find().sort({ createdAt: -1 }).limit(3).select('name role createdAt'),
      Property.find()
        .populate('agent', 'name')
        .sort({ viewsCount: -1, createdAt: -1 })
        .limit(6)
        .select('title location listingType propertyType status price viewsCount slug agent isSeedData'),
      Enquiry.aggregate([
        { $match: { property: { $ne: null } } },
        { $group: { _id: '$property', count: { $sum: 1 } } },
      ]),
      Enquiry.aggregate([
        { $group: { _id: '$status', count: { $sum: 1 } } },
      ]),
      Property.aggregate([
        { $group: { _id: '$propertyType', count: { $sum: 1 } } },
        { $sort: { count: -1 } },
      ]),
      Enquiry.aggregate([
        {
          $match: {
            createdAt: {
              $gte: new Date(new Date().getFullYear(), new Date().getMonth() - 5, 1),
            },
          },
        },
        {
          $group: {
            _id: {
              year: { $year: '$createdAt' },
              month: { $month: '$createdAt' },
            },
            count: { $sum: 1 },
          },
        },
        { $sort: { '_id.year': 1, '_id.month': 1 } },
      ]),
    ]);

    const enquiryMap = new Map(
      enquiryCountsByProperty.map((item) => [String(item._id), item.count])
    );

    const popularProperties = popularPropertiesRaw.map((prop) => ({
      _id: prop._id,
      slug: prop.slug,
      title: prop.title,
      location: prop.location,
      listingType: prop.listingType,
      propertyType: prop.propertyType,
      status: prop.status,
      price: prop.price,
      viewsCount: prop.viewsCount || 0,
      enquiryCount: enquiryMap.get(String(prop._id)) || 0,
      agentName: prop.agent?.name || 'Unassigned',
      isSeedData: prop.isSeedData,
    }));

    // Build contiguous last-6-months timeline using real counts (0 when no records in a month)
    const monthNames = [
      'Jan',
      'Feb',
      'Mar',
      'Apr',
      'May',
      'Jun',
      'Jul',
      'Aug',
      'Sep',
      'Oct',
      'Nov',
      'Dec',
    ];
    const trendLookup = new Map(
      monthlyTrendsRaw.map((m) => [`${m._id.year}-${m._id.month}`, m.count])
    );

    const monthlyEnquiryTrends = [];
    const now = new Date();
    for (let i = 5; i >= 0; i--) {
      const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const key = `${d.getFullYear()}-${d.getMonth() + 1}`;
      monthlyEnquiryTrends.push({
        label: `${monthNames[d.getMonth()]} ${String(d.getFullYear()).slice(-2)}`,
        count: trendLookup.get(key) || 0,
      });
    }

    const totalViews = viewsAgg[0]?.totalViews || 0;

    // Build real chronological activity timeline from actual DB documents
    const activityTimeline = [
      ...recentEnquiries.map((enq) => ({
        id: `enq-${enq._id}`,
        type: 'enquiry',
        title: `New enquiry from ${enq.customerName}`,
        detail: `${enq.property?.title || enq.propertyTitle || enq.inquiryType} · ${enq.status}`,
        timestamp: enq.createdAt,
      })),
      ...recentlyAddedProperties.map((prop) => ({
        id: `prop-${prop._id}`,
        type: 'property',
        title: `${prop.isSeedData ? 'Catalog listing' : 'Property added'}: ${prop.title}`,
        detail: `${prop.location} · ${prop.listingType} · ${prop.status}`,
        timestamp: prop.createdAt,
      })),
      ...recentAgents.map((ag) => ({
        id: `agent-${ag._id}`,
        type: 'agent',
        title: `Advisor profile active: ${ag.name}`,
        detail: ag.role,
        timestamp: ag.createdAt,
      })),
    ]
      .sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp))
      .slice(0, 8);

    res.json({
      overview: {
        totalProperties,
        activeListings,
        soldProperties,
        rentedProperties,
        draftProperties,
        buyCount,
        rentCount,
        totalEnquiries,
        newEnquiriesCount,
        totalAgents,
        totalViews,
      },
      dataProvenance: {
        seededProperties: seededPropertyCount,
        adminCreatedProperties: totalProperties - seededPropertyCount,
        liveEnquiries: totalEnquiries,
        storageProvider: getStorageProviderName(),
      },
      recentEnquiries,
      recentlyAddedProperties,
      activityTimeline,
      popularProperties,
      monthlyEnquiryTrends,
      enquiriesByStatus: enquiryStatusAgg.map((item) => ({
        status: item._id,
        count: item.count,
      })),
      propertiesByCategory: categoryAgg.map((item) => ({
        category: item._id,
        count: item.count,
      })),
    });
  } catch (err) {
    next(err);
  }
});

/* -------------------------------------------------------------------------- */
/*                            PROPERTY MANAGEMENT                             */
/* -------------------------------------------------------------------------- */

// GET /api/admin/properties
router.get('/properties', async (req, res, next) => {
  try {
    const { search, status, listingType } = req.query;
    const filter = {};

    if (status && ['Active', 'Sold', 'Rented', 'Draft'].includes(status)) {
      filter.status = status;
    }
    if (listingType && ['Buy', 'Rent'].includes(listingType)) {
      filter.listingType = listingType;
    }
    if (search && String(search).trim()) {
      const escaped = String(search)
        .trim()
        .replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      const regex = new RegExp(escaped, 'i');
      filter.$or = [{ title: regex }, { location: regex }, { neighborhood: regex }];
    }

    const properties = await Property.find(filter)
      .populate('agent', 'name role email phone avatar')
      .sort({ createdAt: -1 });

    res.json({ properties });
  } catch (err) {
    next(err);
  }
});

// POST /api/admin/properties
router.post('/properties', async (req, res, next) => {
  try {
    const body = req.body || {};
    const errors = validatePropertyPayload(body);

    if (Object.keys(errors).length > 0) {
      return res.status(400).json({ message: 'Please correct the property fields.', errors });
    }

    let agentId = null;
    if (body.agent && mongoose.Types.ObjectId.isValid(body.agent)) {
      const exists = await Agent.exists({ _id: body.agent });
      if (exists) agentId = body.agent;
    }

    const descriptionArray = Array.isArray(body.description)
      ? body.description.map((d) => String(d).trim()).filter(Boolean)
      : String(body.description || '')
          .split(/\n\n+/)
          .map((d) => d.trim())
          .filter(Boolean);

    const amenitiesArray = Array.isArray(body.amenities)
      ? body.amenities.map((a) => String(a).trim()).filter(Boolean)
      : String(body.amenities || '')
          .split(',')
          .map((a) => a.trim())
          .filter(Boolean);

    const created = await Property.create({
      slug: createSlug(body.title),
      title: String(body.title).trim(),
      location: String(body.location).trim(),
      neighborhood: String(body.neighborhood || '').trim(),
      city: String(body.city || 'Chennai').trim(),
      address: String(body.address).trim(),
      listingType: body.listingType,
      propertyType: body.propertyType,
      status: body.status || 'Active',
      price: Number(body.price),
      bedrooms: Number(body.bedrooms),
      bathrooms: Number(body.bathrooms),
      areaSqFt: Number(body.areaSqFt),
      featured: Boolean(body.featured),
      badge: String(body.badge || '').trim(),
      images: body.images.map((u) => String(u).trim()).filter(Boolean),
      description: descriptionArray,
      amenities: amenitiesArray,
      specifications: {
        possession: body.specifications?.possession || 'Ready to Move',
        facing: body.specifications?.facing || 'North-East',
        flooring: body.specifications?.flooring || 'Italian Marble & Wood',
        parking: body.specifications?.parking || '2 Covered Bays',
        furnishing: body.specifications?.furnishing || 'Semi-Furnished',
        yearBuilt: body.specifications?.yearBuilt || String(new Date().getFullYear()),
        reraId: body.specifications?.reraId || '',
      },
      agent: agentId,
      isSeedData: false,
    });

    const populated = await created.populate('agent', 'name role email phone avatar');
    res.status(201).json({ property: populated });
  } catch (err) {
    next(err);
  }
});

// PUT /api/admin/properties/:id
router.put('/properties/:id', async (req, res, next) => {
  try {
    const body = req.body || {};
    const errors = validatePropertyPayload(body);

    if (Object.keys(errors).length > 0) {
      return res.status(400).json({ message: 'Please correct the property fields.', errors });
    }

    let agentId = null;
    if (body.agent && mongoose.Types.ObjectId.isValid(body.agent)) {
      const exists = await Agent.exists({ _id: body.agent });
      if (exists) agentId = body.agent;
    }

    const descriptionArray = Array.isArray(body.description)
      ? body.description.map((d) => String(d).trim()).filter(Boolean)
      : String(body.description || '')
          .split(/\n\n+/)
          .map((d) => d.trim())
          .filter(Boolean);

    const amenitiesArray = Array.isArray(body.amenities)
      ? body.amenities.map((a) => String(a).trim()).filter(Boolean)
      : String(body.amenities || '')
          .split(',')
          .map((a) => a.trim())
          .filter(Boolean);

    const updated = await Property.findByIdAndUpdate(
      req.params.id,
      {
        title: String(body.title).trim(),
        location: String(body.location).trim(),
        neighborhood: String(body.neighborhood || '').trim(),
        city: String(body.city || 'Chennai').trim(),
        address: String(body.address).trim(),
        listingType: body.listingType,
        propertyType: body.propertyType,
        status: body.status || 'Active',
        price: Number(body.price),
        bedrooms: Number(body.bedrooms),
        bathrooms: Number(body.bathrooms),
        areaSqFt: Number(body.areaSqFt),
        featured: Boolean(body.featured),
        badge: String(body.badge || '').trim(),
        images: body.images.map((u) => String(u).trim()).filter(Boolean),
        description: descriptionArray,
        amenities: amenitiesArray,
        specifications: {
          possession: body.specifications?.possession || 'Ready to Move',
          facing: body.specifications?.facing || 'North-East',
          flooring: body.specifications?.flooring || 'Italian Marble & Wood',
          parking: body.specifications?.parking || '2 Covered Bays',
          furnishing: body.specifications?.furnishing || 'Semi-Furnished',
          yearBuilt: body.specifications?.yearBuilt || String(new Date().getFullYear()),
          reraId: body.specifications?.reraId || '',
        },
        agent: agentId,
      },
      { new: true, runValidators: true }
    ).populate('agent', 'name role email phone avatar');

    if (!updated) {
      return res.status(404).json({ message: 'Property not found.' });
    }

    res.json({ property: updated });
  } catch (err) {
    next(err);
  }
});

// PATCH /api/admin/properties/:id/status
router.patch('/properties/:id/status', async (req, res, next) => {
  try {
    const { status } = req.body || {};
    if (!['Active', 'Sold', 'Rented', 'Draft'].includes(status)) {
      return res.status(400).json({ message: 'Invalid property status.' });
    }

    const updated = await Property.findByIdAndUpdate(
      req.params.id,
      { status },
      { new: true }
    ).populate('agent', 'name role email phone avatar');

    if (!updated) {
      return res.status(404).json({ message: 'Property not found.' });
    }

    res.json({ property: updated });
  } catch (err) {
    next(err);
  }
});

// DELETE /api/admin/properties/:id
router.delete('/properties/:id', async (req, res, next) => {
  try {
    const deleted = await Property.findByIdAndDelete(req.params.id);
    if (!deleted) {
      return res.status(404).json({ message: 'Property not found.' });
    }
    res.json({ message: 'Property deleted successfully.' });
  } catch (err) {
    next(err);
  }
});

/* -------------------------------------------------------------------------- */
/*                            ENQUIRY MANAGEMENT                              */
/* -------------------------------------------------------------------------- */

// GET /api/admin/enquiries
router.get('/enquiries', async (req, res, next) => {
  try {
    const { search, status, source, assignedAgent } = req.query;
    const filter = {};

    if (status && ['New', 'Contacted', 'Site Visit Scheduled', 'Closed'].includes(status)) {
      filter.status = status;
    }
    if (source && ['property_visit', 'contact_form', 'sell_enquiry'].includes(source)) {
      filter.source = source;
    }
    if (assignedAgent === 'unassigned') {
      filter.assignedAgent = null;
    } else if (assignedAgent && mongoose.Types.ObjectId.isValid(assignedAgent)) {
      filter.assignedAgent = assignedAgent;
    }
    if (search && String(search).trim()) {
      const escaped = String(search)
        .trim()
        .replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      const regex = new RegExp(escaped, 'i');
      filter.$or = [
        { customerName: regex },
        { customerPhone: regex },
        { customerEmail: regex },
        { propertyTitle: regex },
        { preferredLocation: regex },
      ];
    }

    const enquiries = await Enquiry.find(filter)
      .populate('property', 'title location slug listingType')
      .populate('assignedAgent', 'name role email phone')
      .sort({ createdAt: -1 });

    res.json({ enquiries });
  } catch (err) {
    next(err);
  }
});

// PATCH /api/admin/enquiries/:id
router.patch('/enquiries/:id', async (req, res, next) => {
  try {
    const { status, adminNotes, assignedAgent, followUpDate } = req.body || {};
    const update = {};

    if (status !== undefined) {
      if (!['New', 'Contacted', 'Site Visit Scheduled', 'Closed'].includes(status)) {
        return res.status(400).json({ message: 'Invalid enquiry status.' });
      }
      update.status = status;
    }
    if (adminNotes !== undefined) {
      update.adminNotes = String(adminNotes).trim();
    }
    if (followUpDate !== undefined) {
      update.followUpDate = String(followUpDate || '').trim();
    }
    if (assignedAgent !== undefined) {
      if (!assignedAgent) {
        update.assignedAgent = null;
      } else if (mongoose.Types.ObjectId.isValid(assignedAgent)) {
        const exists = await Agent.exists({ _id: assignedAgent });
        if (!exists) {
          return res.status(400).json({ message: 'Selected advisor does not exist.' });
        }
        update.assignedAgent = assignedAgent;
      } else {
        return res.status(400).json({ message: 'Invalid advisor identifier.' });
      }
    }

    const updated = await Enquiry.findByIdAndUpdate(req.params.id, update, {
      new: true,
    })
      .populate('property', 'title location slug listingType')
      .populate('assignedAgent', 'name role email phone');

    if (!updated) {
      return res.status(404).json({ message: 'Enquiry not found.' });
    }

    res.json({ enquiry: updated });
  } catch (err) {
    next(err);
  }
});

// DELETE /api/admin/enquiries/:id
router.delete('/enquiries/:id', async (req, res, next) => {
  try {
    const deleted = await Enquiry.findByIdAndDelete(req.params.id);
    if (!deleted) {
      return res.status(404).json({ message: 'Enquiry not found.' });
    }
    res.json({ message: 'Enquiry deleted.' });
  } catch (err) {
    next(err);
  }
});

/* -------------------------------------------------------------------------- */
/*                             AGENT MANAGEMENT                               */
/* -------------------------------------------------------------------------- */

// GET /api/admin/agents
router.get('/agents', async (_req, res, next) => {
  try {
    const [agents, propertyCounts] = await Promise.all([
      Agent.find().sort({ createdAt: -1 }),
      Property.aggregate([
        { $match: { agent: { $ne: null } } },
        {
          $group: {
            _id: '$agent',
            count: { $sum: 1 },
            properties: { $push: { _id: '$_id', title: '$title', location: '$location', status: '$status' } },
          },
        },
      ]),
    ]);

    const countMap = new Map(propertyCounts.map((item) => [String(item._id), item]));

    const enriched = agents.map((agent) => {
      const meta = countMap.get(String(agent._id));
      return {
        ...agent.toObject(),
        assignedCount: meta?.count || 0,
        assignedProperties: meta?.properties || [],
      };
    });

    res.json({ agents: enriched });
  } catch (err) {
    next(err);
  }
});

// POST /api/admin/agents
router.post('/agents', async (req, res, next) => {
  try {
    const body = req.body || {};
    const errors = validateAgentPayload(body);

    if (Object.keys(errors).length > 0) {
      return res.status(400).json({ message: 'Please correct the agent fields.', errors });
    }

    const agent = await Agent.create({
      name: String(body.name).trim(),
      role: String(body.role || 'Residential Advisor').trim(),
      email: String(body.email).trim().toLowerCase(),
      phone: String(body.phone).trim(),
      avatar:
        String(body.avatar || '').trim() ||
        'https://images.unsplash.com/photo-1560250097-0b93528c311a?auto=format&fit=crop&w=400&q=80',
      bio: String(body.bio || '').trim(),
      isActive: body.isActive !== undefined ? Boolean(body.isActive) : true,
    });

    res.status(201).json({ agent: { ...agent.toObject(), assignedCount: 0, assignedProperties: [] } });
  } catch (err) {
    next(err);
  }
});

// PUT /api/admin/agents/:id
router.put('/agents/:id', async (req, res, next) => {
  try {
    const body = req.body || {};
    const errors = validateAgentPayload(body);

    if (Object.keys(errors).length > 0) {
      return res.status(400).json({ message: 'Please correct the agent fields.', errors });
    }

    const updated = await Agent.findByIdAndUpdate(
      req.params.id,
      {
        name: String(body.name).trim(),
        role: String(body.role || 'Residential Advisor').trim(),
        email: String(body.email).trim().toLowerCase(),
        phone: String(body.phone).trim(),
        avatar: String(body.avatar || '').trim() || undefined,
        bio: String(body.bio || '').trim(),
        isActive: body.isActive !== undefined ? Boolean(body.isActive) : true,
      },
      { new: true, runValidators: true }
    );

    if (!updated) {
      return res.status(404).json({ message: 'Agent not found.' });
    }

    res.json({ agent: updated });
  } catch (err) {
    next(err);
  }
});

// PATCH /api/admin/agents/:id/assign
router.patch('/agents/:id/assign', async (req, res, next) => {
  try {
    const agent = await Agent.findById(req.params.id);
    if (!agent) {
      return res.status(404).json({ message: 'Agent not found.' });
    }

    const propertyIds = Array.isArray(req.body?.propertyIds)
      ? req.body.propertyIds.filter((id) => mongoose.Types.ObjectId.isValid(id))
      : [];

    // Unassign properties previously held by this agent that are not in the new list
    await Property.updateMany(
      { agent: agent._id, _id: { $nin: propertyIds } },
      { $set: { agent: null } }
    );

    // Assign selected properties to this agent
    if (propertyIds.length > 0) {
      await Property.updateMany(
        { _id: { $in: propertyIds } },
        { $set: { agent: agent._id } }
      );
    }

    res.json({
      message: 'Property assignments updated.',
      assignedCount: propertyIds.length,
    });
  } catch (err) {
    next(err);
  }
});

// DELETE /api/admin/agents/:id
router.delete('/agents/:id', async (req, res, next) => {
  try {
    const deleted = await Agent.findByIdAndDelete(req.params.id);
    if (!deleted) {
      return res.status(404).json({ message: 'Agent not found.' });
    }
    await Property.updateMany({ agent: deleted._id }, { $set: { agent: null } });
    res.json({ message: 'Agent deleted and property assignments cleared.' });
  } catch (err) {
    next(err);
  }
});

export default router;
