import express from 'express';
import mongoose from 'mongoose';
import Enquiry from '../models/Enquiry.js';
import Property from '../models/Property.js';
import { validateEnquiryPayload } from '../utils/validators.js';

const router = express.Router();

// POST /api/enquiries
router.post('/', async (req, res, next) => {
  try {
    const body = req.body || {};
    const errors = validateEnquiryPayload(body);

    if (Object.keys(errors).length > 0) {
      return res.status(400).json({ message: 'Please correct the highlighted fields.', errors });
    }

    let linkedProperty = null;
    let resolvedTitle = String(body.propertyTitle || '').trim();

    if (body.propertyId) {
      const lookup = mongoose.Types.ObjectId.isValid(body.propertyId)
        ? { $or: [{ _id: body.propertyId }, { slug: String(body.propertyId).toLowerCase() }] }
        : { slug: String(body.propertyId).toLowerCase() };

      const foundProp = await Property.findOne(lookup).select('_id title');
      if (foundProp) {
        linkedProperty = foundProp._id;
        resolvedTitle = foundProp.title;
      }
    }

    const allowedSources = ['property_visit', 'contact_form', 'sell_enquiry'];
    const source = allowedSources.includes(body.source) ? body.source : 'contact_form';

    const enquiry = await Enquiry.create({
      customerName: String(body.customerName).trim(),
      customerEmail: String(body.customerEmail).trim().toLowerCase(),
      customerPhone: String(body.customerPhone).trim(),
      source,
      inquiryType: String(body.inquiryType || 'General Advisory').trim(),
      property: linkedProperty,
      propertyTitle: resolvedTitle,
      preferredDate: String(body.preferredDate || '').trim(),
      preferredTimeSlot: String(body.preferredTimeSlot || '').trim(),
      preferredLocation: String(body.preferredLocation || '').trim(),
      message: String(body.message || '').trim(),
      status: 'New',
    });

    res.status(201).json({
      message: 'Enquiry submitted successfully.',
      enquiry: {
        id: enquiry._id,
        status: enquiry.status,
        createdAt: enquiry.createdAt,
      },
    });
  } catch (err) {
    next(err);
  }
});

export default router;
