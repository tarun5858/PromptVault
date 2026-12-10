import mongoose from 'mongoose';

const collectionSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    description: { type: String, trim: true },
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    prompts: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Prompt' }],
    isPublic: { type: Boolean, default: false },
  },
  { timestamps: true }
);

export const Collection = mongoose.model('Collection', collectionSchema);