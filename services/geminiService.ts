import { GoogleGenAI, Type } from "@google/genai";
import type { DietaryPreference, Recipe } from "../types";

const API_KEY = import.meta.env.VITE_GEMINI_API_KEY;

if (!API_KEY) {
  throw new Error("VITE_GEMINI_API_KEY environment variable not set. Please create a .env.local file and add your key.");
}

const ai = new GoogleGenAI({ apiKey: API_KEY });

const nutritionSchema = {
    type: Type.OBJECT,
    properties: {
        calories: { type: Type.NUMBER, description: "Estimated calories in kcal." },
        protein: { type: Type.NUMBER, description: "Estimated protein in grams." },
        carbs: { type: Type.NUMBER, description: "Estimated carbohydrates in grams." },
        fat: { type: Type.NUMBER, description: "Estimated fat in grams." },
    },
    required: ["calories", "protein", "carbs", "fat"],
};

const recipeSchema = {
    type: Type.OBJECT,
    properties: {
        name: { type: Type.STRING, description: "The name of the recipe." },
        mealType: { type: Type.STRING, enum: ['Breakfast', 'Dinner'], description: "The type of meal."},
        description: { type: Type.STRING, description: "A short, appealing description of the dish." },
        ingredients: {
            type: Type.ARRAY,
            items: { 
                type: Type.OBJECT,
                properties: {
                    name: { type: Type.STRING, description: "The ingredient name and quantity (e.g., '1 cup Rice')." },
                    category: { type: Type.STRING, description: "The category of the ingredient (e.g., 'Produce', 'Dairy & Alternatives', 'Spices & Seasonings', 'Pantry Staples', 'Other')." },
                    nutrition: nutritionSchema,
                    antioxidants: { type: Type.STRING, description: "A brief description of key antioxidants present, if significant." }
                },
                required: ["name", "category", "nutrition"]
             },
            description: "A list of ingredients with quantities, categories, and nutritional info."
        },
        instructions: {
            type: Type.ARRAY,
            items: { type: Type.STRING },
            description: "Step-by-step cooking instructions."
        },
        totalNutrition: { ...nutritionSchema, description: "The total estimated nutritional information for one serving of the final dish." },
    },
    required: ["name", "mealType", "description", "ingredients", "instructions", "totalNutrition"],
};

export const generateRecipes = async (
  ingredients: string[],
  preferences: DietaryPreference[]
): Promise<{ breakfast: Recipe[]; dinner: Recipe[] }> => {
  const prompt = `
    You are an expert Indian vegetarian chef and nutritionist.
    Based on the ingredients and dietary preferences provided, generate 2 Indian vegetarian breakfast recipes and 2 Indian vegetarian dinner recipes.
    Ensure the recipes are creative and well-suited to the provided items.
    For each ingredient, specify its name (with quantity) and categorize it into ONE of the following EXACT categories: 'Produce', 'Dairy & Alternatives', 'Spices & Seasonings', 'Pantry Staples', or 'Other'. Do not create new categories.
    
    CRITICALLY, for each recipe AND for each individual ingredient, you MUST provide estimated nutritional information: calories (kcal), protein (g), carbs (g), and fat (g). Also, for each ingredient, briefly mention any significant antioxidants if applicable.

    Available Ingredients: ${ingredients.join(', ')}
    Dietary Preferences: ${preferences.length > 0 ? preferences.join(', ') : 'None'}

    Strictly adhere to the provided JSON schema for each recipe. Ensure all numerical fields are populated correctly.
  `;

  try {
    const response = await ai.models.generateContent({
        model: "gemini-2.5-flash",
        contents: prompt,
        config: {
            responseMimeType: "application/json",
            responseSchema: {
                type: Type.OBJECT,
                properties: {
                    recipes: {
                        type: Type.ARRAY,
                        items: recipeSchema
                    }
                }
            },
            temperature: 0.7,
        }
    });

    const responseText = response.text.trim();
    const parsedJson = JSON.parse(responseText);
    
    const allRecipes: Recipe[] = parsedJson.recipes || [];

    return {
        breakfast: allRecipes.filter(r => r.mealType === 'Breakfast'),
        dinner: allRecipes.filter(r => r.mealType === 'Dinner'),
    };

  } catch (error) {
    console.error("Error generating recipes:", error);
    throw new Error("Failed to communicate with the recipe AI.");
  }
};

export const translateIngredientToEnglish = async (ingredient: string): Promise<string> => {
    const prompt = `Translate the following cooking ingredient to English. If it is already in English or is a proper noun that doesn't need translation, return the original text. Respond with only the translated ingredient name and nothing else.
    
    Ingredient: "${ingredient}"
    
    Translation:`;

    try {
        const response = await ai.models.generateContent({
            model: "gemini-2.5-flash",
            contents: prompt,
            config: {
                temperature: 0,
                stopSequences: ["\n"]
            }
        });

        const translatedText = response.text.trim();
        // Capitalize the first letter for consistency
        return translatedText.charAt(0).toUpperCase() + translatedText.slice(1).toLowerCase();
    } catch (error) {
        console.error("Error translating ingredient:", error);
        // Fallback to the original ingredient if translation fails
        return ingredient;
    }
};
