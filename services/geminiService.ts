import { GoogleGenAI } from "@google/genai";

// Initialize the Gemini AI client
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

/**
 * Analyzes an image using the Gemini 2.5 Flash model or applies style transfer using Gemini 2.5 Flash Image.
 * 
 * @param base64Image The base64 encoded source image string (without the data URL prefix)
 * @param mimeType The MIME type of the source image
 * @param prompt The text prompt to guide the analysis or generation
 * @param styleImage Optional style reference image for style transfer
 * @returns The generated text response or markdown image
 */
export const analyzeImageWithGemini = async (
  base64Image: string,
  mimeType: string,
  prompt: string,
  styleImage?: { base64: string; mimeType: string }
): Promise<string> => {
  try {
    // Clean base64 string if it contains the data URL prefix
    const cleanBase64 = base64Image.includes('base64,') 
      ? base64Image.split('base64,')[1] 
      : base64Image;

    // Use Gemini 2.5 Flash Image for style transfer (editing task)
    if (styleImage) {
      const cleanStyleBase64 = styleImage.base64.includes('base64,')
        ? styleImage.base64.split('base64,')[1]
        : styleImage.base64;

      const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash-image',
        contents: {
          parts: [
            {
              inlineData: {
                mimeType: mimeType,
                data: cleanBase64,
              },
            },
            {
              inlineData: {
                mimeType: styleImage.mimeType,
                data: cleanStyleBase64,
              },
            },
            {
              text: prompt || "Apply the artistic style of the second image to the first image.",
            },
          ],
        },
      });

      // Extract image from response
      const candidates = response.candidates;
      if (candidates && candidates[0] && candidates[0].content && candidates[0].content.parts) {
        for (const part of candidates[0].content.parts) {
           if (part.inlineData) {
             const base64Data = part.inlineData.data;
             const mime = part.inlineData.mimeType || 'image/png';
             // Return as markdown image so the existing UI can render it
             return `![Generated Image](data:${mime};base64,${base64Data})`;
           }
        }
      }
      return response.text || "No image generated.";
    }

    // Default: Use Gemini 2.5 Flash for text analysis
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: {
        parts: [
          {
            inlineData: {
              mimeType: mimeType,
              data: cleanBase64,
            },
          },
          {
            text: prompt,
          },
        ],
      },
      config: {
        // Optional: Set temperature to 0.4 for slightly more deterministic results for analysis
        temperature: 0.4, 
      }
    });

    if (!response.text) {
      throw new Error("No response text generated");
    }

    return response.text;
  } catch (error) {
    console.error("Gemini Analysis Error:", error);
    throw error;
  }
};