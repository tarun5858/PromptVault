// backend/src/services/aiService.js
import { GoogleGenAI } from "@google/genai";
import dotenv from "dotenv";
// Automatically picks process.env.GEMINI_API_KEY
dotenv.config();

const apiKey = process.env.GEMINI_API_KEY;

if (!apiKey) {
  console.error("❌ ERROR: GEMINI_API_KEY is missing in process.env");
}

const ai = new GoogleGenAI({});

export const generateAIResponse = async (promptText) => {
  try {
    // System instruction to force structured file blocks
    const systemInstruction = `
You are a Senior Full-Stack Developer.
Whenever you provide code blocks, ALWAYS include a clear filename comment on the FIRST line inside the code block.
Example:
\`\`\`jsx
// filename: PropertyCard.jsx
import React from 'react';
...
\`\`\`
For Python:
\`\`\`python
# filename: models.py
from django.db import models
...
\`\`\`
Keep explanation concise, clean, and focus on delivering production-ready modular code files.
`;

    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: `${systemInstruction}\n\nUser Request: ${promptText}`,
    });

    return response.text;
  } catch (error) {
    console.error("Gemini API Error:", error);
    throw new Error(error.message || "Failed to generate AI response");
  }
};
