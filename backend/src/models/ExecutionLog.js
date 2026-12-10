// backend/src/models/ExecutionLog.js
import mongoose from "mongoose";

const executionLogSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    promptId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Prompt",
      required: true,
    },
    promptTitle: { type: String, required: true },
    tokensUsed: { type: Number, default: 0 },
    status: { type: String, enum: ["SUCCESS", "FAILED"], default: "SUCCESS" },
  },
  { timestamps: true }
);

export default mongoose.model("ExecutionLog", executionLogSchema);