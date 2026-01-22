
import { GoogleGenAI, Type } from "@google/genai";
import { FinancialEntry } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY || '' });

export const parseCSVData = async (csvText: string): Promise<FinancialEntry[]> => {
  const response = await ai.models.generateContent({
    model: 'gemini-3-flash-preview',
    contents: `Parse this CSV financial data into a JSON array of objects. 
    Columns are: Tipo, Valor, Descrição, Data, FIX/VAR. 
    Ensure "Valor" is a number. 
    CSV Content:
    ${csvText}`,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.ARRAY,
        items: {
          type: Type.OBJECT,
          properties: {
            tipo: { type: Type.STRING },
            valor: { type: Type.NUMBER },
            descricao: { type: Type.STRING },
            data: { type: Type.STRING },
            fixVar: { type: Type.STRING, enum: ['FIX', 'VAR'] }
          },
          required: ['tipo', 'valor', 'descricao', 'data', 'fixVar']
        }
      }
    }
  });

  try {
    return JSON.parse(response.text || '[]');
  } catch (e) {
    console.error("Failed to parse Gemini response", e);
    return [];
  }
};

export const getFinancialInsights = async (data: FinancialEntry[]): Promise<string> => {
  const summary = JSON.stringify(data.slice(0, 20)); // Send a sample to stay under limits
  const response = await ai.models.generateContent({
    model: 'gemini-3-flash-preview',
    contents: `Analyze these financial records and provide 3 key professional insights or warnings for the user: ${summary}`,
  });
  return response.text || "Sem insights disponíveis no momento.";
};
