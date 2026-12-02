import express from 'express';
import mongoose from 'mongoose';
import Property from '../models/Property.js';

const router = express.Router();

const FALLBACK_AGENT = {
  name: 'EstateX Private Advisory',
  role: 'Chennai Residential Desk',
  phone: '+91 98400 12345',
  email: 'concierge@estatex.in',
  avatar:
    'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=400&q=80',
};

function formatPublicProperty(doc) {
  const obj = doc.toObject ? doc.toObject() : doc;
  return {
    ...obj,
    id: obj.slug,
    agent: obj.agent || FALLBACK_AGENT,
  };
}

// GET /api/properties
router.get('/', async (req, res, next) => {
  try {
    const { listing, location, type, price, beds, sort, featured } = req.query;

    const filter = { status: 'Active' };

    if (listing && listing !== 'All' && ['Buy', 'Rent'].includes(listing)) {
      filter.listingType = listing;
    }

    if (type && ['Villa', 'Apartment', 'Penthouse', 'Independent House'].includes(type)) {
      filter.propertyType = type;
    }

    if (featured === 'true') {
      filter.featured = true;
    }

    if (beds && Number.isFinite(Number(beds))) {
      filter.bedrooms = { $gte: Number(beds) };
    }

    if (price) {
      const [minStr, maxStr] = String(price).split('-');
      const priceQuery = {};
      if (minStr && Number.isFinite(Number(minStr))) {
        priceQuery.$gte = Number(minStr);
      }
      if (maxStr && Number.isFinite(Number(maxStr))) {
        priceQuery.$lte = Number(maxStr);
      }
      if (Object.keys(priceQuery).length > 0) {
        filter.price = priceQuery;
      }
    }

    if (location && String(location).trim()) {
      const escaped = String(location)
        .trim()
        .replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      const regex = new RegExp(escaped, 'i');
      filter.$or = [
        { location: regex },
        { neighborhood: regex },
        { address: regex },
        { title: regex },
      ];
    }

    let sortStage = { featured: -1, createdAt: -1 };
    if (sort === 'price-asc') sortStage = { price: 1 };
    else if (sort === 'price-desc') sortStage = { price: -1 };
    else if (sort === 'area-desc') sortStage = { areaSqFt: -1 };

    const docs = await Property.find(filter)
      .populate('agent', 'name role phone email avatar')
      .sort(sortStage);

    res.json({
      properties: docs.map(formatPublicProperty),
      total: docs.length,
    });
  } catch (err) {
    next(err);
  }
});

// GET /api/properties/:idOrSlug
router.get('/:idOrSlug', async (req, res, next) => {
  try {
    const { idOrSlug } = req.params;
    const query = mongoose.Types.ObjectId.isValid(idOrSlug)
      ? { $or: [{ _id: idOrSlug }, { slug: idOrSlug.toLowerCase() }] }
      : { slug: idOrSlug.toLowerCase() };

    const property = await Property.findOne({ ...query, status: 'Active' }).populate(
      'agent',
      'name role phone email avatar'
    );

    if (!property) {
      return res.status(404).json({ message: 'Property not found.' });
    }

    const similarDocs = await Property.find({
      _id: { $ne: property._id },
      status: 'Active',
      $or: [
        { listingType: property.listingType },
        { propertyType: property.propertyType },
      ],
    })
      .populate('agent', 'name role phone email avatar')
      .sort({ featured: -1, createdAt: -1 })
      .limit(3);

    res.json({
      property: formatPublicProperty(property),
      similarProperties: similarDocs.map(formatPublicProperty),
    });
  } catch (err) {
    next(err);
  }
});

// POST /api/properties/:idOrSlug/view
router.post('/:idOrSlug/view', async (req, res, next) => {
  try {
    const { idOrSlug } = req.params;
    const query = mongoose.Types.ObjectId.isValid(idOrSlug)
      ? { $or: [{ _id: idOrSlug }, { slug: idOrSlug.toLowerCase() }] }
      : { slug: idOrSlug.toLowerCase() };

    const updated = await Property.findOneAndUpdate(
      { ...query, status: 'Active' },
      { $inc: { viewsCount: 1 } },
      { new: true, select: 'viewsCount slug' }
    );

    if (!updated) {
      return res.status(404).json({ message: 'Property not found.' });
    }

    res.json({ viewsCount: updated.viewsCount });
  } catch (err) {
    next(err);
  }
});

export default router;
