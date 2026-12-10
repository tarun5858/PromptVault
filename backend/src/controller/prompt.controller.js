import { Prompt } from "../models/Prompt.js";
import { extractVariables } from "../utils/parseVariables.js";
import { generateAIResponse } from "../services/aiServices.js";
import { logExecution } from "../controller/analytics.controller.js";

// Create a new prompt
export const createPrompt = async (req, res) => {
  try {
    const { title, description, content, category, tags, isPublic } = req.body;

    if (!title || !content || !category) {
      return res.status(400).json({
        message: "Title, content, and category are required",
      });
    }

    // Safe variable extraction (prevents "Cannot read properties of undefined (reading '1')")
    const extractedVariables = [];
    if (content && typeof content === "string") {
      const regex = /\{\{\s*([a-zA-Z0-9_]+)\s*\}\}/g;
      let match;
      while ((match = regex.exec(content)) !== null) {
        if (match && match[1]) {
          // Safe check before reading index 1
          extractedVariables.push(match[1]);
        }
      }
    }

    // Remove duplicates
    const uniqueVariables = [...new Set(extractedVariables)];

    const prompt = await Prompt.create({
      title,
      description,
      content,
      category,
      tags: Array.isArray(tags) ? tags : [],
      variables: uniqueVariables,
      isPublic: isPublic !== undefined ? isPublic : false,
      userId: req.user._id, // Set from protect middleware
    });

    await prompt.save();

    res.status(201).json({
      success: true,
      message: "Prompt created successfully",
      prompt,
    });
  } catch (error) {
    console.error("--- CREATE PROMPT ERROR ---");
    console.error(error);
    console.error("---------------------------");
    res.status(500).json({ message: error.message || "Server Error" });
  }
};

// Get all prompts for the authenticated user (with optional search, category, tag, and favorite filtering)
export const getPrompts = async (req, res) => {
  try {
    const { search, category, tag, isFavorite } = req.query;

    const query = { user: req.user._id };

    if (category) {
      query.category = category;
    }

    if (tag) {
      query.tags = tag;
    }

    if (isFavorite === "true") {
      query.isFavorite = true;
    }

    if (search) {
      query.$or = [
        { title: { $regex: search, $options: "i" } },
        { description: { $regex: search, $options: "i" } },
        { content: { $regex: search, $options: "i" } },
      ];
    }

    const prompts = await Prompt.find(query).sort({ createdAt: -1 });

    return res.json({
      count: prompts.length,
      prompts,
    });
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};

// Get single prompt by ID
export const getPromptById = async (req, res) => {
  try {
    const prompt = await Prompt.findOne({
      _id: req.params.id,
      user: req.user._id,
    });

    if (!prompt) {
      return res.status(404).json({ message: "Prompt not found" });
    }

    return res.json({ prompt });
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};

// Update prompt details
export const updatePrompt = async (req, res) => {
  try {
    const { title, description, content, category, tags } = req.body;

    const prompt = await Prompt.findOne({
      _id: req.params.id,
      user: req.user._id,
    });

    if (!prompt) {
      return res.status(404).json({ message: "Prompt not found" });
    }

    if (title !== undefined) prompt.title = title;
    if (description !== undefined) prompt.description = description;
    if (category !== undefined) prompt.category = category;
    if (tags !== undefined) prompt.tags = Array.isArray(tags) ? tags : [];

    // Re-extract variables if content was modified
    if (content !== undefined) {
      prompt.content = content;
      prompt.variables = extractVariables(content);
    }

    await prompt.save();

    return res.json({
      message: "Prompt updated successfully",
      prompt,
    });
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};

// Delete prompt
export const deletePrompt = async (req, res) => {
  try {
    const { id } = req.params;

    // Optional: Check if prompt belongs to logged-in user
    const prompt = await Prompt.findOneAndDelete({
      _id: id,
      userId: req.user._id,
    });

    if (!prompt) {
      return res.status(404).json({
        success: false,
        message: "Prompt not found or unauthorized to delete",
      });
    }

    res.status(200).json({
      success: true,
      message: "Prompt deleted successfully",
    });
  } catch (error) {
    console.error("Error deleting prompt:", error);
    res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};

// Toggle favorite status
// export const toggleFavorite = async (req, res) => {
//   try {
//     const {id} = req.params;
//     const prompt = await Prompt.findOne({ _id: id, user: req.user._id, });
//     if (!prompt) {
//       return res.status(404).json({
//         success: false,
//         message: "Prompt not found or unauthorized",
//       });
//     }

//     prompt.isFavorite = !prompt.isFavorite;
//     await prompt.save();

//     res.status(200).json({
//       success: true,
//       message: `Prompt ${prompt.isFavorite ? "added to" : "removed from"} favorites`,
//       data: prompt,
//     });
//   }catch (error) {
//     console.error("Error toggling favorite:", error);
//     res.status(500).json({
//       success: false,
//       message: "Internal server error while updating favorite status",
//     });
//   }
// };
// backend/src/controllers/promptController.js

export const toggleFavorite = async (req, res) => {
  try {
    const { id } = req.params;

    // Debugging logs (Terminal me dekhein ki hit ho raha hai ya nahi)
    console.log("--> Toggle Favorite Route Hit for Prompt ID:", id);
    console.log("--> Authenticated User ID:", req.user?._id);

    // Prompt search by ID
    const prompt = await Prompt.findById(id);

    if (!prompt) {
      console.log("❌ Prompt not found in MongoDB");
      return res.status(404).json({
        success: false,
        message: "Prompt not found",
      });
    }

    // Fix: If userId is missing in legacy document, populate it with current logged-in user ID
    if (!prompt.userId) {
      prompt.userId = req.user._id;
    }

    // Toggle boolean
    prompt.isFavorite = !prompt.isFavorite;
    await prompt.save();

    console.log("✅ Favorite Toggled Successfully to:", prompt.isFavorite);

    res.status(200).json({
      success: true,
      message: `Prompt ${prompt.isFavorite ? "added to" : "removed from"} favorites`,
      data: prompt,
    });
  } catch (error) {
    console.error("Error toggling favorite:", error);
    res.status(500).json({
      success: false,
      message: "Internal server error while updating favorite status",
    });
  }
};

// Execute Dynamic Prompt via Gemini AI
export const executePromptWithAI = async (req, res) => {
  try {
    const { promptText, promptId, promptTitle, content } = req.body;
    const finalPromptText = promptText || content;

    if (!promptText || !promptText.trim()) {
      return res.status(400).json({
        success: false,
        message: "Prompt text is required for AI execution",
      });
    }

    const aiResponse = await generateAIResponse(promptText);
    const finalAiText = aiResponse;

    const estimatedTokens = Math.ceil(
      (finalPromptText.length + (finalAiText?.length || 0)) / 4,
    );

    // ✅ Execution log save karein
    if (promptId && req.user?._id) {
      await logExecution(
        req.user._id,
        promptId,
        promptTitle || "Untitled Prompt",
        estimatedTokens,
      );
      console.log(
        "✅ Analytics log saved:",
        promptTitle,
        "| Tokens:",
        estimatedTokens,
      );
    } else {
      console.warn("⚠️ Skipped analytics log:", {
        promptId,
        userId: req.user?._id,
      });
    }

    // 4. Response SIRF EK BAAR last me send karein
    return res.status(200).json({
      success: true,
      data: finalAiText,
      tokensUsed: estimatedTokens,
    });
  } catch (error) {
    console.error("AI Execution Error:", error);

    if (res.headersSent) {
      return;
    }

    const isOverloaded =
      error?.status === 503 ||
      error?.message?.includes("503") ||
      error?.message?.includes("UNAVAILABLE");

    return res.status(isOverloaded ? 503 : 500).json({
      success: false,
      message: isOverloaded
        ? "Gemini AI is temporarily busy due to high demand. Please try again in a few seconds."
        : error.message || "Failed to execute prompt with Gemini AI",
    });
  }
};

// Toggle Public/Private Visibility
export const togglePublicStatus = async (req, res) => {
  try {
    const prompt = await Prompt.findOne({
      _id: req.params.id,
      userId: req.user._id,
    });
    if (!prompt)
      return res
        .status(404)
        .json({ success: false, message: "Prompt not found" });

    prompt.isPublic = !prompt.isPublic;
    await prompt.save();

    res.status(200).json({ success: true, data: prompt });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// Get Public Feed Marketplace
export const getPublicPrompts = async (req, res) => {
  try {
    const { search, category, sort } = req.query;
    let query = { isPublic: true };

    if (category && category !== "All") {
      query.category = category;
    }

    if (search) {
      query.$or = [
        { title: { $regex: search, $options: "i" } },
        { description: { $regex: search, $options: "i" } },
        { content: { $regex: search, $options: "i" } },
      ];
    }

    let sortOptions = { createdAt: -1 };
    if (sort === "upvotes") sortOptions = { upvotes: -1 };
    if (sort === "forks") sortOptions = { forksCount: -1 };

    const prompts = await Prompt.find(query)
      .populate("userId", "name email")
      .sort(sortOptions)
      .lean();

    res.status(200).json({ success: true, data: prompts });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// Fork / Clone Public Prompt to User Vault
export const forkPrompt = async (req, res) => {
  try {
    const originalPrompt = await Prompt.findById(req.params.id);
    if (!originalPrompt || !originalPrompt.isPublic) {
      return res
        .status(404)
        .json({ success: false, message: "Public prompt not found" });
    }

    // Create a copy for current user
    const newPrompt = await Prompt.create({
      userId: req.user._id,
      title: `${originalPrompt.title} (Forked)`,
      content: originalPrompt.content,
      description: originalPrompt.description,
      category: originalPrompt.category,
      tags: originalPrompt.tags,
      isPublic: false,
    });

    // Increment original prompt's fork count
    originalPrompt.forksCount = (originalPrompt.forksCount || 0) + 1;
    await originalPrompt.save();

    res.status(201).json({ success: true, data: newPrompt });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// Toggle Upvote on Public Prompt
export const toggleUpvote = async (req, res) => {
  try {
    const prompt = await Prompt.findById(req.params.id);
    if (!prompt)
      return res
        .status(404)
        .json({ success: false, message: "Prompt not found" });

    const userId = req.user._id;
    const upvoteIndex = prompt.upvotes.indexOf(userId);

    if (upvoteIndex === -1) {
      prompt.upvotes.push(userId);
    } else {
      prompt.upvotes.splice(upvoteIndex, 1);
    }

    await prompt.save();
    res.status(200).json({ success: true, data: prompt });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};
