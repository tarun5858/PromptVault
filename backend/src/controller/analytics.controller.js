// backend/src/controllers/analytics.controller.js
import ExecutionLog from "../models/ExecutionLog.js";
import {Prompt} from "../models/Prompt.js";

// Utility function to record execution (Call this from your AI execution controller)
export const logExecution = async (userId, promptId, promptTitle, tokensUsed = 150) => {
  try {
    await ExecutionLog.create({
      userId,
      promptId,
      promptTitle,
      tokensUsed,
      status: "SUCCESS",
    });
  } catch (err) {
    console.error("Failed to save execution log:", err);
  }
};

// Get Analytics Overview
export const getAnalyticsStats = async (req, res) => {
  try {
    const userId = req.user._id;

    const totalPrompts = await Prompt.countDocuments({ userId });
    const totalPublicPrompts = await Prompt.countDocuments({ userId, isPublic: true });
    
    const logs = await ExecutionLog.find({ userId }).sort({ createdAt: -1 });

    const totalExecutions = logs.length;
    const totalTokens = logs.reduce((acc, log) => acc + log.tokensUsed, 0);

    // Most executed prompt stats
    const promptExecutionCounts = {};
    logs.forEach((log) => {
      promptExecutionCounts[log.promptTitle] = (promptExecutionCounts[log.promptTitle] || 0) + 1;
    });

    const topPrompts = Object.entries(promptExecutionCounts)
      .map(([title, count]) => ({ title, count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 5);

    res.status(200).json({
      success: true,
      data: {
        summary: {
          totalPrompts,
          totalPublicPrompts,
          totalExecutions,
          totalTokens,
        },
        recentLogs: logs.slice(0, 10),
        topPrompts,
      },
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};