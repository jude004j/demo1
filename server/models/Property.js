import mongoose from 'mongoose';

const propertySchema = new mongoose.Schema(
  {
    slug: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      lowercase: true,
    },
    title: {
      type: String,
      required: [true, 'Property title is required'],
      trim: true,
    },
    location: {
      type: String,
      required: [true, 'Location / neighborhood is required'],
      trim: true,
    },
    neighborhood: {
      type: String,
      trim: true,
      default: '',
    },
    city: {
      type: String,
      trim: true,
      default: 'Chennai',
    },
    address: {
      type: String,
      required: [true, 'Full address is required'],
      trim: true,
    },
    listingType: {
      type: String,
      enum: ['Buy', 'Rent'],
      required: [true, 'Listing category (Buy or Rent) is required'],
    },
    propertyType: {
      type: String,
      enum: ['Villa', 'Apartment', 'Penthouse', 'Independent House'],
      required: [true, 'Property type is required'],
    },
    status: {
      type: String,
      enum: ['Active', 'Sold', 'Rented', 'Draft'],
      default: 'Active',
    },
    price: {
      type: Number,
      required: [true, 'Price is required'],
      min: [1, 'Price must be greater than zero'],
    },
    bedrooms: {
      type: Number,
      required: [true, 'Bedrooms count is required'],
      min: [0, 'Bedrooms cannot be negative'],
    },
    bathrooms: {
      type: Number,
      required: [true, 'Bathrooms count is required'],
      min: [0, 'Bathrooms cannot be negative'],
    },
    areaSqFt: {
      type: Number,
      required: [true, 'Area in sq. ft. is required'],
      min: [100, 'Area must be at least 100 sq. ft.'],
    },
    featured: {
      type: Boolean,
      default: false,
    },
    badge: {
      type: String,
      trim: true,
      default: '',
    },
    images: {
      type: [String],
      validate: {
        validator: (arr) => Array.isArray(arr) && arr.length > 0,
        message: 'At least one property image is required',
      },
    },
    description: {
      type: [String],
      default: [],
    },
    amenities: {
      type: [String],
      default: [],
    },
    specifications: {
      possession: { type: String, default: 'Ready to Move' },
      facing: { type: String, default: 'North-East' },
      flooring: { type: String, default: 'Natural Stone & Marble' },
      parking: { type: String, default: '2 Covered Bays' },
      furnishing: { type: String, default: 'Semi-Furnished' },
      yearBuilt: { type: String, default: '2024' },
      reraId: { type: String, default: '' },
    },
    agent: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Agent',
      default: null,
    },
    viewsCount: {
      type: Number,
      default: 0,
      min: 0,
    },
    isSeedData: {
      type: Boolean,
      default: false,
    },
  },
  { timestamps: true }
);

propertySchema.index({ status: 1, listingType: 1, location: 1 });

export default mongoose.model('Property', propertySchema);
