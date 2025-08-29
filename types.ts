export interface NutritionInfo {
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
}

export interface Ingredient {
  name: string;
  category: string;
  nutrition: NutritionInfo;
  antioxidants?: string;
}

export interface Recipe {
  name:string;
  mealType: MealType;
  description: string;
  ingredients: Ingredient[];
  instructions: string[];
  totalNutrition: NutritionInfo;
}

export interface ShoppingListItem {
  name: string;
  category: string;
}

export interface ChatMessage {
    role: 'user' | 'model';
    content: string;
}

export type MealPlan = Record<string, {
    [MealType.BREAKFAST]?: Recipe;
    [MealType.DINNER]?: Recipe;
}>;

export enum MealType {
    BREAKFAST = 'Breakfast',
    DINNER = 'Dinner'
}

export enum DietaryPreference {
  NO_ONION_GARLIC = 'No onion/garlic',
  HEALTHY = 'Healthy',
  QUICK = 'Quick meals'
}

export enum View {
    HOME = 'HOME',
    RECIPE_DETAIL = 'RECIPE_DETAIL',
    FAVORITES = 'FAVORITES',
    SHOPPING_LIST = 'SHOPPING_LIST',
    PLANNER = 'PLANNER',
    SETTINGS = 'SETTINGS',
    CHATBOT = 'CHATBOT'
}