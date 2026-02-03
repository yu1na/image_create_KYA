
import { GoogleGenAI } from "@google/genai";
import { AspectRatio } from "../types";

// FIX: Always use process.env.API_KEY directly for initialization as per @google/genai SDK guidelines
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

// 프롬프트 개선 (Gemini 3 Flash)
export const enhancePrompt = async (simplePrompt: string): Promise<string> => {
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: `Transform this simple image prompt into a professional-grade, highly detailed, and artistic prompt for an AI image generator. 
      Focus on:
      - Cinematic lighting (volumetric, rim lighting, etc.)
      - Specific camera settings (35mm lens, f/1.8, bokeh)
      - Material textures (subsurface scattering, intricate details)
      - Artistic style and composition rules.
      
      Keep the original intent but make it masterpiece quality.
      Prompt: "${simplePrompt}"`,
      config: {
        systemInstruction: "You are a world-class prompt engineer for tools like Midjourney and Stable Diffusion. Output ONLY the refined prompt text, no conversational filler.",
        temperature: 0.8,
      },
    });
    // FIX: Accessing .text as a property, not a method, as required by the GenerateContentResponse interface
    return response.text || simplePrompt;
  } catch (error) {
    console.error("Error enhancing prompt:", error);
    return simplePrompt;
  }
};

// 기본 이미지 생성 (Text-to-Image)
export const generateImage = async (prompt: string, aspectRatio: AspectRatio, systemInstruction?: string): Promise<string> => {
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash-image',
      contents: { parts: [{ text: prompt }] },
      config: {
        systemInstruction: systemInstruction || "You are an expert AI image generator. Always produce hyper-realistic, high-fidelity, and aesthetically pleasing results. Avoid artifacts and maintain clear silhouettes.",
        imageConfig: { aspectRatio },
      },
    });

    // FIX: Iterating through parts to find the inlineData image part, as it may not be the first part in nano banana models
    const imagePart = response.candidates?.[0]?.content?.parts.find(p => p.inlineData);
    if (!imagePart?.inlineData) throw new Error("Image data missing");
    return `data:image/png;base64,${imagePart.inlineData.data}`;
  } catch (error) {
    console.error("Generation error:", error);
    throw error;
  }
};

// 의류 합성 (Image-to-Image with 2 images)
export const tryOnClothing = async (modelBase64: string, modelMime: string, clothingBase64: string, clothingMime: string, prompt: string): Promise<string> => {
  try {
    const cleanModel = modelBase64.split(',')[1] || modelBase64;
    const cleanClothing = clothingBase64.split(',')[1] || clothingBase64;

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash-image',
      contents: {
        parts: [
          { inlineData: { data: cleanModel, mimeType: modelMime } },
          { inlineData: { data: cleanClothing, mimeType: clothingMime } },
          { text: `The first image is a person/model. The second image is a piece of clothing. Superimpose the clothing onto the model realistically, matching the perspective, lighting, and wrinkles. ${prompt}` },
        ],
      },
    });

    // FIX: Finding the inlineData part among returned content parts to correctly extract the generated image
    const imagePart = response.candidates?.[0]?.content?.parts.find(p => p.inlineData);
    if (!imagePart?.inlineData) throw new Error("Composition data missing");
    return `data:image/png;base64,${imagePart.inlineData.data}`;
  } catch (error) {
    console.error("Clothing synthesis error:", error);
    throw error;
  }
};

// 음식 이미지 프로세싱 (음식 + 배경 + 프롬프트)
export const processFoodImage = async (
  foodBase64: string, foodMime: string, 
  bgBase64: string | null, bgMime: string | null, 
  prompt: string
): Promise<string> => {
  try {
    const cleanFood = foodBase64.split(',')[1] || foodBase64;
    const parts: any[] = [
      { inlineData: { data: cleanFood, mimeType: foodMime } }
    ];

    if (bgBase64 && bgMime) {
      const cleanBg = bgBase64.split(',')[1] || bgBase64;
      parts.push({ inlineData: { data: cleanBg, mimeType: bgMime } });
    }

    const bgInstruction = bgBase64 ? "Place the food from the first image onto the background provided in the second image. Match shadows and perspective." : "Enhance the background of this food image.";
    
    parts.push({ 
      text: `Task: Professional Food Photography Edit.
      ${bgInstruction}
      Additional Composition/Style: ${prompt}
      Maintain the original food's appearance but make it look more appetizing and professionally shot.`
    });

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash-image',
      contents: { parts },
    });

    // FIX: Safely finding the generated image data in response parts to handle multimodal outputs correctly
    const imagePart = response.candidates?.[0]?.content?.parts.find(p => p.inlineData);
    if (!imagePart?.inlineData) throw new Error("Food processing data missing");
    return `data:image/png;base64,${imagePart.inlineData.data}`;
  } catch (error) {
    console.error("Food processing error:", error);
    throw error;
  }
};
