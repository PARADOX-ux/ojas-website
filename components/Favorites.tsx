
import React from 'react';
import type { Recipe } from '../types';
import RecipeCard from './RecipeCard';
import { BookmarkIcon } from './icons/Icons';

interface FavoritesProps {
  favorites: Recipe[];
  onSelectRecipe: (recipe: Recipe) => void;
  ratings: Record<string, number>;
}

const Favorites: React.FC<FavoritesProps> = ({ favorites, onSelectRecipe, ratings }) => {
  return (
    <div className="p-4 animate-fade-in">
      <h2 className="text-2xl font-bold text-slate-800 dark:text-slate-200 mb-4 flex items-center gap-2">
        <BookmarkIcon className="w-6 h-6"/>
        Favorite Recipes
      </h2>
      {favorites.length === 0 ? (
        <div className="text-center py-10">
          <p className="text-slate-500 dark:text-slate-400">You haven't saved any recipes yet.</p>
          <p className="text-sm text-slate-400 dark:text-slate-500">Click the heart icon on a recipe to save it here.</p>
        </div>
      ) : (
        <div className="grid gap-4">
          {favorites.map(recipe => (
            <RecipeCard key={recipe.name} recipe={recipe} onSelectRecipe={onSelectRecipe} rating={ratings[recipe.name]} />
          ))}
        </div>
      )}
    </div>
  );
};

export default Favorites;