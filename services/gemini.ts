import { GoogleGenAI } from "@google/genai";

export const generateImage = async (prompt: string, model: string): Promise<string> => {
  try {
    // Initialize the client inside the function to ensure it uses the latest process.env.API_KEY
    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

    // 1. Handle Imagen Models (Distinct API call)
    if (model.includes('imagen-')) {
      const response = await ai.models.generateImages({
        model: model,
        prompt: prompt,
        config: {
          numberOfImages: 1,
          outputMimeType: 'image/jpeg',
          aspectRatio: '1:1',
        },
      });

      const base64Image = response.generatedImages?.[0]?.image?.imageBytes;
      
      if (!base64Image) {
        throw new Error("No image data found in Imagen response");
      }

      return `data:image/jpeg;base64,${base64Image}`;
    }

    // 2. Handle Gemini Models (generateContent API call)
    let config = {};
    if (model === 'gemini-3-pro-image-preview') {
      config = {
        imageConfig: {
          imageSize: '1K',
          aspectRatio: '1:1'
        }
      };
    }

    const response = await ai.models.generateContent({
      model: model,
      contents: {
        parts: [
          { text: prompt }
        ]
      },
      config: config
    });

    let base64Image: string | null = null;

    if (response.candidates && response.candidates.length > 0) {
      const parts = response.candidates[0].content.parts;
      for (const part of parts) {
        if (part.inlineData && part.inlineData.data) {
          base64Image = part.inlineData.data;
          break; // Found the image
        }
      }
    }

    if (!base64Image) {
      throw new Error("No image data found in response");
    }

    return `data:image/png;base64,${base64Image}`;

  } catch (error) {
    console.error("Gemini Image Generation Error:", error);
    throw error;
  }
};