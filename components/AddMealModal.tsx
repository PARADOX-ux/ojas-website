import React from 'react';
import type { Recipe } from '../types';
import { BookmarkIcon, SearchIcon, XIcon } from './icons/Icons';

interface AddMealModalProps {
    isOpen: boolean;
    onClose: () => void;
    favorites: Recipe[];
    onSelectRecipe: (recipe: Recipe) => void;
    onDiscover: () => void;
}

const AddMealModal: React.FC<AddMealModalProps> = ({ isOpen, onClose, favorites, onSelectRecipe, onDiscover }) => {
    if (!isOpen) return null;

    return (
        <div 
            className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4 animate-fade-in"
            onClick={onClose}
            role="dialog"
            aria-modal="true"
            aria-labelledby="add-meal-title"
        >
            <div 
                className="bg-white dark:bg-gray-800 rounded-lg shadow-xl w-full max-w-md max-h-[90vh] flex flex-col"
                onClick={(e) => e.stopPropagation()}
            >
                <div className="p-4 border-b border-gray-200 dark:border-gray-700 flex justify-between items-center">
                    <h2 id="add-meal-title" className="text-lg font-semibold text-slate-800 dark:text-slate-200">Add a Meal</h2>
                    <button onClick={onClose} className="p-1 rounded-full hover:bg-gray-200 dark:hover:bg-gray-700">
                        <XIcon className="w-5 h-5 text-slate-500 dark:text-slate-400" />
                    </button>
                </div>

                <div className="p-4 overflow-y-auto">
                    {favorites.length > 0 ? (
                        <>
                            <h3 className="text-base font-semibold text-slate-600 dark:text-slate-400 mb-3 flex items-center gap-2">
                                <BookmarkIcon className="w-5 h-5"/>
                                From Your Favorites
                            </h3>
                            <div className="space-y-2">
                                {favorites.map(recipe => (
                                    <button 
                                        key={recipe.name} 
                                        onClick={() => onSelectRecipe(recipe)}
                                        className="w-full text-left p-3 rounded-md bg-gray-50 dark:bg-gray-700/50 hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
                                    >
                                        <p className="font-semibold text-green-700 dark:text-green-400">{recipe.name}</p>
                                        <p className="text-xs text-slate-500 dark:text-slate-400 line-clamp-2">{recipe.description}</p>
                                    </button>
                                ))}
                            </div>
                        </>
                    ) : (
                        <div className="text-center py-6">
                            <BookmarkIcon className="w-12 h-12 mx-auto text-slate-400 dark:text-slate-500 mb-2"/>
                            <p className="text-slate-500 dark:text-slate-400">Your favorite recipes will appear here for quick adding.</p>
                        </div>
                    )}
                </div>

                <div className="p-4 border-t border-gray-200 dark:border-gray-700 mt-auto">
                    <button 
                        onClick={onDiscover}
                        className="w-full flex items-center justify-center gap-2 bg-green-600 text-white font-bold py-3 px-4 rounded-lg hover:bg-green-700 transition-colors"
                    >
                        <SearchIcon className="w-5 h-5" />
                        Discover New Recipes
                    </button>
                </div>
            </div>
        </div>
    );
};

export default AddMealModal;