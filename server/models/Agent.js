import mongoose from 'mongoose';

const agentSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Agent name is required'],
      trim: true,
    },
    role: {
      type: String,
      required: [true, 'Agent role is required'],
      trim: true,
      default: 'Residential Advisor',
    },
    email: {
      type: String,
      required: [true, 'Agent email is required'],
      unique: true,
      lowercase: true,
      trim: true,
    },
    phone: {
      type: String,
      required: [true, 'Agent phone number is required'],
      trim: true,
    },
    avatar: {
      type: String,
      trim: true,
      default:
        'https://images.unsplash.com/photo-1560250097-0b93528c311a?auto=format&fit=crop&w=400&q=80',
    },
    bio: {
      type: String,
      trim: true,
      default: '',
    },
    isActive: {
      type: Boolean,
      default: true,
    },
  },
  { timestamps: true }
);

export default mongoose.model('Agent', agentSchema);
