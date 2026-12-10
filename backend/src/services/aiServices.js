// backend/src/services/aiService.js
import { GoogleGenAI } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

const apiKey = process.env.GEMINI_API_KEY;

if (!apiKey) {
  console.error("❌ ERROR: GEMINI_API_KEY is missing in process.env");
}

const ai = new GoogleGenAI({});

const MODELS = ["gemini-2.5-flash", "gemini-2.5-flash-lite"];

const SYSTEM_INSTRUCTION = `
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

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

export const generateAIResponse = async (promptText) => {
  const fullPrompt = `${SYSTEM_INSTRUCTION}\n\nUser Request: ${promptText}`;
  let lastError;

  for (const model of MODELS) {
    for (let attempt = 1; attempt <= 2; attempt++) {
      try {
        const response = await ai.models.generateContent({
          model,
          contents: fullPrompt,
        });

        if (response?.text) {
          return response.text;
        }
      } catch (error) {
        lastError = error;
        const status = error?.status || error?.error?.code;
        console.warn(
          `Gemini attempt ${attempt} failed on ${model} (status: ${status})`
        );

        // Retry only on transient rate-limit or high-demand errors
        if (status === 503 || status === 429) {
          await sleep(1000 * attempt);
          continue;
        }

        throw error;
      }
    }
  }

  console.error("Gemini API Error:", lastError);
  const err = new Error(
    lastError?.message || "Failed to generate AI response"
  );
  err.status = lastError?.status || lastError?.error?.code;
  throw err;
};