import mongoose from "mongoose";

const promptSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    title: {
      type: String,
      required: [true, "Title is required"],
      trim: true,
    },
    description: {
      type: String,
      default: "",
      trim: true,
    },
    content: {
      type: String,
      required: [true, "Prompt content is required"],
    },
    category: {
      type: String,
      enum: ["General", "Coding", "Marketing", "Writing", "Productivity"],
      default: "General",
      trim: true,
    },
    tool: {
      type: String,
      enum: ["ChatGPT", "Claude", "Midjourney", "Gemini"],
      default: "ChatGPT",
    },
    tags: [
      {
        type: String,
        trim: true,
      },
    ],
    variables: [
      {
        type: String, // Auto-extracted: ['tone', 'topic']
      },
    ],
    isFavorite: {
      type: Boolean,
      default: false,
    },
    isPublic: { type: Boolean, default: false },
    upvotes: [{ type: mongoose.Schema.Types.ObjectId, ref: "User" }],
    forksCount: { type: Number, default: 0 },
    copiesCount: { type: Number, default: 0 },
    likesCount: { type: Number, default: 0 },
  },
  { timestamps: true },
);

// Text index for search functionality
promptSchema.index({
  title: "text",
  description: "text",
  content: "text",
  tags: "text",
});

export const Prompt   = mongoose.model("Prompt", promptSchema);
// export default mongoose.model("Prompt", promptSchema);
