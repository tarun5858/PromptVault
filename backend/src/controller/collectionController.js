import { Collection } from '../models/Collection.js';

// POST /api/v1/collections
export const createCollection = async (req, res) => {
  try {
    const { name, description, isPublic } = req.body;

    if (!name) {
      return res.status(400).json({ message: 'Collection name is required' });
    }

    const collection = await Collection.create({
      name,
      description,
      isPublic: isPublic || false,
      user: req.user._id,
      prompts: [],
    });

    return res.status(201).json({
      success: true,
      message: 'Collection created successfully',
      collection,
    });
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};

// POST /api/v1/collections/:id/add-prompt
export const addPromptToCollection = async (req, res) => {
  try {
    const { id } = req.params; // Collection ID
    const { promptId } = req.body;

    if (!promptId) {
      return res.status(400).json({ message: 'Prompt ID is required' });
    }

    const collection = await Collection.findOne({ _id: id, user: req.user._id });

    if (!collection) {
      return res.status(404).json({ message: 'Collection not found or unauthorized' });
    }

    // Check if prompt is already in collection
    if (collection.prompts.includes(promptId)) {
      return res.status(400).json({ message: 'Prompt already exists in this collection' });
    }

    collection.prompts.push(promptId);
    await collection.save();

    return res.json({
      success: true,
      message: 'Prompt added to collection',
      collection,
    });
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};