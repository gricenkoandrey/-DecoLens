import { GoogleGenAI, Type } from "@google/genai";
import { DesignStyle, ShoppingItem, Currency } from "../types";

// Helper to resize image to prevent payload issues
const compressImage = (base64Str: string, maxWidth = 1024): Promise<string> => {
  return new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.src = base64Str;
    img.onload = () => {
      const canvas = document.createElement('canvas');
      let width = img.width;
      let height = img.height;

      // Keep aspect ratio but limit max dimension
      if (width > maxWidth || height > maxWidth) {
        if (width > height) {
          height = Math.round((height * maxWidth) / width);
          width = maxWidth;
        } else {
          width = Math.round((width * maxWidth) / height);
          height = maxWidth;
        }
      }

      canvas.width = width;
      canvas.height = height;
      const ctx = canvas.getContext('2d');
      // Fill black bg to prevent transparency issues
      if (ctx) {
        ctx.fillStyle = "#000000"; 
        ctx.fillRect(0,0, width, height);
        ctx.drawImage(img, 0, 0, width, height);
      }
      
      // Force JPEG for better API compatibility and to avoid HEIC/transparency issues
      resolve(canvas.toDataURL('image/jpeg', 0.85)); 
    };
    img.onerror = (err) => {
        console.warn("Image compression failed, using original", err);
        resolve(base64Str);
    }
  });
};

const cleanBase64 = (dataUrl: string) => {
  const parts = dataUrl.split(',');
  return parts.length > 1 ? parts[1] : dataUrl;
};

export const generateRoomRedesign = async (
  apiKey: string,
  imageBase64: string,
  customItemImages: string[]
): Promise<string | null> => {
  try {
    const ai = new GoogleGenAI({ apiKey });
    
    const compressedRoom = await compressImage(imageBase64);
    // After compression, we know it is JPEG if successful, or original if failed.
    // Parse MIME type correctly from the data URL.
    const roomMimeType = compressedRoom.substring(compressedRoom.indexOf(':') + 1, compressedRoom.indexOf(';'));
    const roomData = cleanBase64(compressedRoom);

    const parts: any[] = [
      {
        inlineData: {
          mimeType: roomMimeType,
          data: roomData
        }
      }
    ];

    let prompt = `
      You are a professional interior design visualizer.
      
      INPUTS:
      1. BASE ROOM (First image).
      2. FURNITURE ITEMS (Subsequent images, if any).

      TASK:
      Composite the furniture items into the BASE ROOM.
    `;

    if (customItemImages && customItemImages.length > 0) {
      for (const img of customItemImages) {
        const compressedItem = await compressImage(img, 512);
        const itemMimeType = compressedItem.substring(compressedItem.indexOf(':') + 1, compressedItem.indexOf(';'));
        const itemData = cleanBase64(compressedItem);
        
        parts.push({
          inlineData: {
            mimeType: itemMimeType,
            data: itemData
          }
        });
      }

      prompt += `
      CRITICAL INSTRUCTIONS:
      1. PRESERVE THE ROOM: Do NOT change the walls, floor, ceiling, windows, or lighting of the BASE ROOM.
      2. PLACE ITEMS: Place the provided furniture items into the room realistically.
         - Scale them to match the room's perspective.
         - Cast shadows on the floor/walls consistent with the room's existing light sources.
      3. REMOVE CONFLICTS: If the new item is placed where an old piece of furniture stands, you may remove/cover the old furniture.
      `;
    } else {
      prompt += `
      INSTRUCTIONS:
      - Since no specific furniture items were provided, perform a subtle "virtual staging".
      - Remove clutter if present.
      - Add 1-2 tasteful, modern furniture pieces that fit the existing room perspective perfectly.
      - Do NOT change the walls, floor, or lighting.
      `;
    }

    prompt += `
      OUTPUT:
      - Return ONLY the final generated image.
    `;

    parts.push({ text: prompt });

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash-image',
      contents: { parts }
    });

    if (response.candidates && response.candidates[0].content.parts) {
      for (const part of response.candidates[0].content.parts) {
        if (part.inlineData && part.inlineData.data) {
          return `data:image/png;base64,${part.inlineData.data}`;
        }
      }
    }
    
    // If we reached here, no image was returned.
    console.warn("Gemini returned no inlineData.", response);
    throw new Error("AI не вернул изображение. Попробуйте другое фото или меньше предметов.");

  } catch (error: any) {
    console.error("Gemini Redesign Error:", error);
    
    const errString = JSON.stringify(error);
    // Check for Quota/Rate limits
    if (errString.includes('429') || errString.includes('RESOURCE_EXHAUSTED')) {
        throw new Error("QUOTA_EXCEEDED");
    }
    // Check for Permission/Key issues
    if (errString.includes('403') || errString.includes('PERMISSION_DENIED') || errString.includes('API_KEY_INVALID')) {
         throw new Error("KEY_INVALID");
    }
    
    throw error;
  }
};

export const generateShoppingList = async (
  apiKey: string,
  currency: Currency
): Promise<ShoppingItem[]> => {
  try {
    const ai = new GoogleGenAI({ apiKey });
    
    const prompt = `
      Create a shopping list of 4 furniture items that would fit a modern, budget-friendly room renovation.
      Items must be BUDGET-FRIENDLY. 
      Prices must be estimated in ${currency}.
      Return JSON with name, price (number), currency ("${currency}"), description.
    `;

    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              name: { type: Type.STRING },
              price: { type: Type.NUMBER },
              currency: { type: Type.STRING },
              description: { type: Type.STRING }
            },
            required: ["name", "price", "currency", "description"]
          }
        }
      }
    });

    const text = response.text;
    if (!text) return [];
    
    return JSON.parse(text) as ShoppingItem[];

  } catch (error: any) {
    console.error("Gemini Shopping List Error:", error);
    return [];
  }
};