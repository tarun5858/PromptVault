// backend/src/controllers/ai.controller.js
import { GoogleGenerativeAI } from "@google/generative-ai";
import { logExecution } from "./analytics.controller.js";

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

export const executePrompt = async (req, res) => {
  try {
    console.log("🔥 HIT executePrompt function! Body:", req.body);
    const { promptId, promptTitle, promptText, content } = req.body;

    // Use promptText if available (with variables filled), fallback to content
    const finalPromptText = promptText || content;

    if (!finalPromptText) {
      return res.status(400).json({ success: false, message: "Prompt content is required" });
    }

    // 1. Initialize Gemini Model
    const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });

    // 2. Generate Content from Gemini API
    const result = await model.generateContent(finalPromptText);
    const responseText = result.response.text();

    // 3. Calculate estimated tokens
    const estimatedTokens = Math.ceil((finalPromptText.length + responseText.length) / 4);

    // 4. Log Execution Event to Database for Phase 6 Analytics
    if (promptId && req.user?._id) {
      await logExecution(
        req.user._id,
        promptId,
        promptTitle || "Untitled Prompt",
        estimatedTokens
      );
      console.log("✅ Execution logged successfully for prompt:", promptTitle);
    } else {
      console.warn("⚠️ Execution log skipped: Missing promptId or req.user", { promptId, userId: req.user?._id });
    }

    // 5. Return response to client
    return res.status(200).json({
      success: true,
      data: responseText, // Match frontend expected key: res.data.data
      tokensUsed: estimatedTokens,
    });
  } catch (err) {
    console.error("Gemini Execution Error:", err);
    return res.status(500).json({
      success: false,
      message: err.message || "Failed to execute prompt with Gemini API",
    });
  }
};