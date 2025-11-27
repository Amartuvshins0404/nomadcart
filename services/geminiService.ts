
import { GoogleGenAI } from "@google/genai";
import { Product } from '../types';

let genAI: GoogleGenAI | null = null;

try {
  if (process.env.API_KEY) {
    genAI = new GoogleGenAI({ apiKey: process.env.API_KEY });
  }
} catch (e) {
  console.error("Failed to initialize GoogleGenAI", e);
}

export const generateProductPitch = async (product: Product): Promise<string> => {
  if (!genAI) return "NomadCart AI одоогоор ажиллахгүй байна. Интернэтээ шалгана уу.";

  const prompt = `
    Act as a trendy, Gen-Z focused personal stylist and shopping assistant in Mongolia.
    Write a short, punchy, and persuasive 3-sentence sales pitch for this product: "${product.name}".
    Key details: ${product.description}. Category: ${product.category}.
    Use emojis. Mention why this is great for someone living in Ulaanbaatar or modern Mongolia.
    Keep it under 60 words.
    OUTPUT IN MONGOLIAN LANGUAGE ONLY.
  `;

  try {
    const response = await genAI.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
    });
    return response.text || "Энэ бараа үнэхээр гайхалтай!";
  } catch (error) {
    console.error("Gemini API Error:", error);
    return "Энэхүү бүтээгдэхүүн нь хэрэглэгчдийн таашаалд нийцсэн, чанартай сонголт юм.";
  }
};