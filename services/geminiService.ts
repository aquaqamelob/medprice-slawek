
import { MaterialPriceRecord, Recommendation } from "../types";

const API_KEY = process.env.API_KEY;

// The Google SDK throws at constructor time if `apiKey` is missing.
// Keep the app usable without Gemini configured by disabling AI features.
export const isGeminiConfigured =
  typeof API_KEY === "string" &&
  API_KEY.trim().length > 0 &&
  API_KEY !== "undefined" &&
  API_KEY !== "null";

// Keep typing loose because we dynamic-import from the browser.
let ai: any = null;
let geminiType: any = null;

async function ensureGemini() {
  if (!isGeminiConfigured) return null;
  if (ai && geminiType) return { ai, Type: geminiType };

  // Dynamic import avoids fetching @google/genai when the API key is not set.
  const mod = await import("@google/genai");
  ai = new mod.GoogleGenAI({ apiKey: API_KEY });
  geminiType = mod.Type;
  return { ai, Type: geminiType };
}

/**
 * Helper function to handle API retries with exponential backoff
 */
async function callWithRetry<T>(fn: () => Promise<T>, retries = 3, delay = 1000): Promise<T> {
  try {
    return await fn();
  } catch (error: any) {
    const isRetryable = error?.message?.includes("429") || error?.message?.includes("500") || error?.message?.includes("RESOURCE_EXHAUSTED");
    if (isRetryable && retries > 0) {
      console.warn(`API Error: ${error.message}. Retrying in ${delay}ms... (${retries} attempts left)`);
      await new Promise(resolve => setTimeout(resolve, delay));
      return callWithRetry(fn, retries - 1, delay * 2);
    }
    throw error;
  }
}

export async function extractPricingDataFromText(rawText: string): Promise<Partial<MaterialPriceRecord>[]> {
  if (!isGeminiConfigured) {
    console.warn("Gemini API key not configured; skipping AI extraction.");
    return [];
  }

  return callWithRetry(async () => {
    const gem = await ensureGemini();
    if (!gem) return [];

    try {
      const response = await gem.ai.models.generateContent({
        model: 'gemini-3-flash-preview',
        contents: `Przeanalizuj poniższy tekst z formularza cenowego szpitala i wyodrębnij dane o materiałach jednorazowych. Tekst: ${rawText}`,
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: gem.Type.ARRAY,
            items: {
              type: gem.Type.OBJECT,
              properties: {
                name: { type: gem.Type.STRING, description: 'Nazwa materiału' },
                manufacturer: { type: gem.Type.STRING, description: 'Producent' },
                category: { type: gem.Type.STRING, description: 'Kategoria (np. Rękawice, Iniekcja, Ochrona)' },
                unitPrice: { type: gem.Type.NUMBER, description: 'Cena jednostkowa netto' },
                quantity: { type: gem.Type.NUMBER, description: 'Ilość' },
                totalValue: { type: gem.Type.NUMBER, description: 'Wartość całkowita' }
              },
              required: ['name', 'unitPrice', 'quantity']
            }
          }
        }
      });

      return JSON.parse(response.text || '[]');
    } catch (error) {
      console.error("Error extracting data:", error);
      return [];
    }
  });
}

export async function generateSmartRecommendations(data: MaterialPriceRecord[]): Promise<Recommendation[]> {
  if (!isGeminiConfigured) {
    console.warn("Gemini API key not configured; skipping AI recommendations.");
    return [];
  }

  return callWithRetry(async () => {
    const gem = await ensureGemini();
    if (!gem) return [];

    try {
      const response = await gem.ai.models.generateContent({
        // Switched to gemini-3-flash-preview to optimize quota and speed
        model: 'gemini-3-flash-preview',
        contents: `Na podstawie poniższych danych zakupowych szpitala wygeneruj inteligentne rekomendacje oszczędnościowe. Skup się na pozycjach, gdzie cena jednostkowa jest wyższa niż cena benchmarku. Dane: ${JSON.stringify(data)}`,
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: gem.Type.ARRAY,
            items: {
              type: gem.Type.OBJECT,
              properties: {
                id: { type: gem.Type.STRING },
                title: { type: gem.Type.STRING, description: 'Krótki tytuł rekomendacji' },
                description: { type: gem.Type.STRING, description: 'Szczegółowe wyjaśnienie' },
                potentialSavings: { type: gem.Type.NUMBER, description: 'Szacowane oszczędności roczne' },
                priority: { type: gem.Type.STRING, enum: ['low', 'medium', 'high'] }
              },
              required: ['title', 'description', 'potentialSavings', 'priority']
            }
          }
        }
      });

      return JSON.parse(response.text || '[]');
    } catch (error) {
      console.error("Error generating recommendations:", error);
      throw error; // Rethrow to allow callWithRetry to handle it if needed
    }
  }).catch(err => {
    console.error("Final failure in generateSmartRecommendations:", err);
    return [];
  });
}
