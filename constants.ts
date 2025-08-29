import { DietaryPreference } from "./types";

export const PRE_SUGGESTED_INGREDIENTS: string[] = [
  'Rice', 'Lentils (Dal)', 'Chickpea Flour (Besan)', 'Yogurt', 'Ghee', 'Ginger', 
  'Garlic', 'Green Chili', 'Coriander', 'Turmeric', 'Cumin', 'Potato', 'Spinach',
  'Cauliflower', 'Carrot', 'Bell Pepper', 'Mustard Seeds', 'Fenugreek', 'Asafoetida',
  'Coconut Milk', 'Cashews', 'Almonds', 'Wheat Flour'
];


export const DIETARY_FILTERS = [
    { id: DietaryPreference.NO_ONION_GARLIC, label: 'No Onion/Garlic' },
    { id: DietaryPreference.HEALTHY, label: 'Healthy' },
    { id: DietaryPreference.QUICK, label: 'Quick Meal' },
];