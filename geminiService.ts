
import { GoogleGenAI } from "@google/genai";

export const editHouseImage = async (base64Data: string, prompt: string): Promise<string> => {
  const ai = new GoogleGenAI({ apiKey: import.meta.env.VITE_GEMINI_API_KEY });
  
  // Clean base64 string
  const base64Content = base64Data.split(',')[1] || base64Data;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash-image',
      contents: {
        parts: [
          {
            inlineData: {
              data: base64Content,
              mimeType: 'image/png',
            },
          },
          {
            text: `Role: Expert Architectural AI Visualizer.
                   Instruction: "${prompt}".
                   Constraint 1: Target only the specific architectural zone mentioned in the prompt.
                   Constraint 2: Maintain original geometry, perspective, shadows, and lighting logic.
                   Constraint 3: Apply hyper-realistic, high-resolution seamless textures (brick, stone, metal, etc.).
                   Constraint 4: If the target is an interior, modify walls, floors, or furniture as specified.
                   Constraint 5: If the target is exterior, handle sky, trees, and ground as context that must not change unless requested.
                   Output: High-fidelity modified image showing the new materials/colors applied perfectly to the surfaces.`,
          },
        ],
      },
    });

    if (!response.candidates?.[0]?.content?.parts) {
      throw new Error("No response from AI model.");
    }

    // Iterate through parts to find the image part
    for (const part of response.candidates[0].content.parts) {
      if (part.inlineData) {
        return `data:image/png;base64,${part.inlineData.data}`;
      }
    }

    throw new Error("No edited image returned by the model.");
  } catch (error: any) {
    console.error("Gemini Edit Error:", error);
    
    // Handle Quota Error specifically
    if (error.message?.includes('429') || error.status === 429 || error.message?.includes('quota') || error.message?.includes('RESOURCE_EXHAUSTED')) {
       throw new Error("⚠️ API Limit Exceeded. The free tier quota has been reached. Please try again in a few minutes.");
    }
    
    throw new Error(error.message || "Failed to process image with AI.");
  }
};
