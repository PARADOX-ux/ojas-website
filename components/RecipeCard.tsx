import React from 'react';
import type { Recipe } from '../types';
import { FireIcon, ProteinIcon } from './icons/Icons';
import StarRating from './StarRating';

interface RecipeCardProps {
  recipe: Recipe;
  onSelectRecipe: (recipe: Recipe) => void;
  rating?: number;
}

const RecipeCard: React.FC<RecipeCardProps> = ({ recipe, onSelectRecipe, rating }) => {
  return (
    <button
      onClick={() => onSelectRecipe(recipe)}
      className="w-full text-left bg-white dark:bg-gray-800 p-4 sm:p-5 rounded-lg border border-gray-200 dark:border-gray-700 shadow-sm hover:border-green-500 dark:hover:border-green-400 hover:shadow-md transition-all duration-200 flex flex-col"
    >
      <div className="flex-grow">
        <h3 className="text-lg font-bold text-green-700 dark:text-green-400">{recipe.name}</h3>
        <p className="text-slate-600 dark:text-slate-400 text-sm mt-1">{recipe.description}</p>
      </div>

      <div className="flex items-center justify-between mt-4">
        <div className="flex items-center gap-4 text-xs text-slate-500 dark:text-slate-400">
            <div className="flex items-center gap-1.5">
                <FireIcon className="w-4 h-4 text-orange-500" />
                <span>{recipe.totalNutrition.calories.toFixed(0)} kcal</span>
            </div>
            <div className="flex items-center gap-1.5">
                <ProteinIcon className="w-4 h-4 text-blue-500" />
                <span>{recipe.totalNutrition.protein.toFixed(1)}g protein</span>
            </div>
        </div>
        <StarRating rating={rating || 0} size="sm" />
      </div>
    </button>
  );
};

export default RecipeCard;