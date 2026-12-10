// backend/src/controllers/searchController.js
import {Prompt} from "../models/Prompt.js"; // Aapke prompt model ka path

export const searchPrompts = async (req, res) => {
  try {
    const {
      q,
      category,
      tool,
      isFavorite,
      sortBy = "latest",
      page = 1,
      limit = 9,
    } = req.query;

    // 1. Build Dynamic Filter Query
    let query = {};

    // Search by Title, Content, OR Description
    if (q && q.trim() !== "") {
      const searchRegex = new RegExp(q.trim(), "i");
      query.$or = [
        { title: searchRegex },
        { content: searchRegex },
        { description: searchRegex },
        { tags: searchRegex },
      ];
    }

    // Category Filter (Ignore 'All')
    if (category && category !== "All") {
      query.category = category;
    }

    // Tool Filter (Ignore 'All')
    if (tool && tool !== "All") {
      query.tool = tool;
    }

    // Favorites Filter
    if (isFavorite === "true") {
      query.isFavorite = true;
    }

    // 2. Sorting Logic
    let sortOption = { createdAt: -1 }; // Default: Latest
    if (sortBy === "mostCopied") {
      sortOption = { copiesCount: -1 };
    } else if (sortBy === "mostLiked") {
      sortOption = { likesCount: -1 };
    }

    // 3. Pagination Logic
    const pageNum = parseInt(page, 10) || 1;
    const limitNum = parseInt(limit, 10) || 9;
    const skip = (pageNum - 1) * limitNum;

    const totalPrompts = await Prompt.countDocuments(query);
    const prompts = await Prompt.find(query)
      .sort(sortOption)
      .skip(skip)
      .limit(limitNum);

    res.status(200).json({
      success: true,
      data: prompts,
      pagination: {
        total: totalPrompts,
        page: pageNum,
        limit: limitNum,
        totalPages: Math.ceil(totalPrompts / limitNum),
      },
    });
  } catch (error) {
    console.error("Error searching prompts:", error);
    res.status(500).json({
      success: false,
      message: "Server Error while searching prompts",
    });
  }
};