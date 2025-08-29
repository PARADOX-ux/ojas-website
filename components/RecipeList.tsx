import React from 'react';
import { Recipe, MealType } from '../types';
import RecipeCard from './RecipeCard';
import { CookingPotIllustration, ExternalLinkIcon } from './icons/Icons';

interface RecipeListProps {
  recipes: Recipe[];
  isLoading: boolean;
  onSelectRecipe: (recipe: Recipe) => void;
  ratings: Record<string, number>;
}

const RecipeList: React.FC<RecipeListProps> = ({ recipes, isLoading, onSelectRecipe, ratings }) => {
  const breakfastRecipes = recipes.filter(r => r.mealType === MealType.BREAKFAST);
  const dinnerRecipes = recipes.filter(r => r.mealType === MealType.DINNER);

  const SkeletonCard = () => (
    <div className="bg-white dark:bg-gray-800 p-4 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 animate-pulse">
        <div className="h-6 bg-gray-200 dark:bg-gray-700 rounded w-3/4 mb-2"></div>
        <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded w-full mb-4"></div>
        <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded w-1/2"></div>
    </div>
  );

  if (isLoading) {
    return (
        <div className="p-4 space-y-4">
            <div className="h-8 bg-gray-200 dark:bg-gray-700 rounded w-1/3 animate-pulse mb-4"></div>
            <SkeletonCard />
            <SkeletonCard />
            <div className="h-8 bg-gray-200 dark:bg-gray-700 rounded w-1/3 animate-pulse my-4"></div>
            <SkeletonCard />
            <SkeletonCard />
        </div>
    );
  }

  if (recipes.length === 0) {
    return (
      <div className="text-center py-10 px-4 mt-8">
        <CookingPotIllustration className="h-72 w-auto mx-auto mb-6" />
        <h3 className="text-xl font-bold text-slate-800 dark:text-slate-200">Ready to Cook?</h3>
        <p className="text-slate-500 dark:text-slate-400 mb-6">Add your ingredients above to discover your next meal!</p>
        
        <div className="mt-4">
             <p className="text-sm text-slate-400 dark:text-slate-500 mb-3">Or get your ingredients delivered:</p>
             <div className="flex justify-center gap-2 flex-wrap">
                <a href="https://www.zeptonow.com/" target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 bg-gray-200 dark:bg-gray-700 text-slate-700 dark:text-slate-300 px-3 py-1.5 rounded-md text-sm hover:bg-gray-300 dark:hover:bg-gray-600 transition-colors">Zepto <ExternalLinkIcon className="w-4 h-4" /></a>
                <a href="https://www.swiggy.com/instamart" target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 bg-gray-200 dark:bg-gray-700 text-slate-700 dark:text-slate-300 px-3 py-1.5 rounded-md text-sm hover:bg-gray-300 dark:hover:bg-gray-600 transition-colors">Swiggy Instamart <ExternalLinkIcon className="w-4 h-4" /></a>
                <a href="https://www.amazon.in/fresh" target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 bg-gray-200 dark:bg-gray-700 text-slate-700 dark:text-slate-300 px-3 py-1.5 rounded-md text-sm hover:bg-gray-300 dark:hover:bg-gray-600 transition-colors">Amazon Fresh <ExternalLinkIcon className="w-4 h-4" /></a>
             </div>
        </div>
      </div>
    );
  }

  return (
    <div className="mt-8 px-4">
      {breakfastRecipes.length > 0 && (
        <div className="mb-8">
          <h2 className="text-2xl font-bold text-slate-800 dark:text-slate-200 mb-4">Breakfast Ideas</h2>
          <div className="grid gap-4">
            {breakfastRecipes.map(recipe => (
              <RecipeCard key={recipe.name} recipe={recipe} onSelectRecipe={onSelectRecipe} rating={ratings[recipe.name]} />
            ))}
          </div>
        </div>
      )}
      {dinnerRecipes.length > 0 && (
        <div>
          <h2 className="text-2xl font-bold text-slate-800 dark:text-slate-200 mb-4">Dinner Suggestions</h2>
          <div className="grid gap-4">
            {dinnerRecipes.map(recipe => (
              <RecipeCard key={recipe.name} recipe={recipe} onSelectRecipe={onSelectRecipe} rating={ratings[recipe.name]} />
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default RecipeList;