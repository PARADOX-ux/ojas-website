import React, { useState, useCallback, useEffect } from 'react';
import { useLocalStorage } from './hooks/useLocalStorage';
import { generateRecipes } from './services/geminiService';
import { Recipe, DietaryPreference, View, ShoppingListItem, MealPlan, MealType } from './types';
import Header from './components/Header';
import IngredientInput from './components/IngredientInput';
import RecipeList from './components/RecipeList';
import RecipeDetail from './components/RecipeDetail';
import ShoppingList from './components/ShoppingList';
import Favorites from './components/Favorites';
import Settings from './components/Settings';
import Chatbot from './components/Chatbot';
import WeeklyPlanner from './components/WeeklyPlanner';
import { HomeIcon, BookmarkIcon, ListIcon, SparklesIcon, SettingsIcon, ChatIcon, CalendarIcon } from './components/icons/Icons';
import { PRE_SUGGESTED_INGREDIENTS, DIETARY_FILTERS } from './constants';


const App: React.FC = () => {
  const [theme, setTheme] = useLocalStorage<'light' | 'dark'>('theme', 'light');
  const [view, setView] = useState<View>(View.HOME);
  
  const [userIngredients, setUserIngredients] = useState<string[]>(['Tomato', 'Onion', 'Paneer']);
  const [recipes, setRecipes] = useState<Recipe[]>([]);
  const [selectedRecipe, setSelectedRecipe] = useState<Recipe | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [dietaryPreferences, setDietaryPreferences] = useState<DietaryPreference[]>([]);
  const [isOffline, setIsOffline] = useState(!navigator.onLine);

  const [favorites, setFavorites] = useLocalStorage<Recipe[]>('favorites', []);
  const [shoppingList, setShoppingList] = useLocalStorage<ShoppingListItem[]>('shoppingList', []);
  const [ratings, setRatings] = useLocalStorage<Record<string, number>>('recipeRatings', {});
  const [mealPlan, setMealPlan] = useLocalStorage<MealPlan>('mealPlan', {});

  useEffect(() => {
    const handleOnline = () => setIsOffline(false);
    const handleOffline = () => setIsOffline(true);

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    return () => {
        window.removeEventListener('online', handleOnline);
        window.removeEventListener('offline', handleOffline);
    };
  }, []);

  const handleToggleTheme = () => {
    const newTheme = theme === 'light' ? 'dark' : 'light';
    setTheme(newTheme);
    if (newTheme === 'dark') {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  };

  const handleGenerateRecipes = async () => {
    if (userIngredients.length === 0) {
      setError('Please add at least one ingredient.');
      return;
    }
    setIsLoading(true);
    setError(null);
    setRecipes([]);
    try {
      const result = await generateRecipes(userIngredients, dietaryPreferences);
      setRecipes([...result.breakfast, ...result.dinner]);
    } catch (err) {
      setError('Sorry, I couldn\'t find any recipes. Please try again.');
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSelectRecipe = (recipe: Recipe) => {
    setSelectedRecipe(recipe);
    setView(View.RECIPE_DETAIL);
  };

  const handleBackToList = () => {
    setSelectedRecipe(null);
    setView(View.HOME);
  };
  
  const handleToggleFavorite = (recipe: Recipe) => {
    setFavorites(prev => 
      prev.find(fav => fav.name === recipe.name)
        ? prev.filter(fav => fav.name !== recipe.name)
        : [...prev, recipe]
    );
  };

  const isFavorite = (recipe: Recipe) => {
      return favorites.some(fav => fav.name === recipe.name);
  };

  const handleRatingChange = (recipeName: string, newRating: number) => {
    setRatings(prevRatings => {
        const currentRating = prevRatings[recipeName];
        // Allow un-rating by clicking the same star again
        if (currentRating === newRating) {
            const { [recipeName]: _, ...rest } = prevRatings;
            return rest;
        }
        return { ...prevRatings, [recipeName]: newRating };
    });
  };

  const updateShoppingList = useCallback((recipe: Recipe) => {
    const missingIngredients = recipe.ingredients.filter(
      ing => !userIngredients.some(userIng => ing.name.toLowerCase().includes(userIng.toLowerCase()))
    );

    setShoppingList(prev => {
      const newList = [...prev];
      missingIngredients.forEach(missingIng => {
        if (!newList.some(item => item.name.toLowerCase() === missingIng.name.toLowerCase())) {
          newList.push({ name: missingIng.name, category: missingIng.category });
        }
      });
      return newList;
    });
  }, [userIngredients, setShoppingList]);

  const handleClearCache = () => {
    setRecipes([]);
    alert('Recipe cache cleared!');
    setView(View.HOME);
  };

  const handleAddToPlanner = (recipe: Recipe, date: string, mealType: MealType) => {
    setMealPlan(prevPlan => ({
      ...prevPlan,
      [date]: {
        ...prevPlan[date],
        [mealType]: recipe,
      },
    }));
  };

  const handleRemoveFromPlanner = (date: string, mealType: MealType) => {
    setMealPlan(prevPlan => {
      const newPlan = { ...prevPlan };
      if (newPlan[date]) {
        delete newPlan[date][mealType];
        if (Object.keys(newPlan[date]).length === 0) {
          delete newPlan[date];
        }
      }
      return newPlan;
    });
  };

  const renderView = () => {
    switch (view) {
      case View.RECIPE_DETAIL:
        return selectedRecipe && (
          <RecipeDetail 
            recipe={selectedRecipe} 
            onBack={handleBackToList}
            isFavorite={isFavorite(selectedRecipe)}
            onToggleFavorite={() => handleToggleFavorite(selectedRecipe)}
            onAddToShoppingList={() => updateShoppingList(selectedRecipe)}
            rating={ratings[selectedRecipe.name]}
            onRatingChange={(newRating) => handleRatingChange(selectedRecipe.name, newRating)}
            onAddToPlanner={handleAddToPlanner}
            mealPlan={mealPlan}
          />
        );
      case View.FAVORITES:
        return <Favorites favorites={favorites} onSelectRecipe={handleSelectRecipe} ratings={ratings} />;
      case View.SHOPPING_LIST:
        return <ShoppingList list={shoppingList} setList={setShoppingList} />;
      case View.PLANNER:
        return <WeeklyPlanner 
                  mealPlan={mealPlan} 
                  onRemoveFromPlanner={handleRemoveFromPlanner} 
                  onSelectRecipe={handleSelectRecipe}
                  favorites={favorites}
                  onAddToPlanner={handleAddToPlanner}
                  setView={setView}
                />;
      case View.CHATBOT:
        return <Chatbot />;
      case View.SETTINGS:
        return <Settings onClearCache={handleClearCache} />;
      case View.HOME:
      default:
        return (
          <>
            <IngredientInput
              userIngredients={userIngredients}
              setUserIngredients={setUserIngredients}
              preSuggestedIngredients={PRE_SUGGESTED_INGREDIENTS}
            />

            <div className="my-6 px-4">
              <h3 className="text-lg font-semibold text-slate-800 dark:text-slate-200 mb-3">Dietary Preferences</h3>
              <div className="flex flex-wrap gap-2">
                {DIETARY_FILTERS.map((filter) => (
                  <button
                    key={filter.id}
                    onClick={() => setDietaryPreferences(prev => 
                        prev.includes(filter.id) 
                        ? prev.filter(p => p !== filter.id)
                        : [...prev, filter.id]
                    )}
                    className={`px-4 py-2 text-sm font-medium rounded-md transition-all duration-200 ${
                      dietaryPreferences.includes(filter.id)
                        ? 'bg-green-600 text-white shadow-sm'
                        : 'bg-gray-200 dark:bg-gray-700 text-slate-700 dark:text-slate-300 hover:bg-gray-300 dark:hover:bg-gray-600'
                    }`}
                  >
                    {filter.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="px-4">
              <button
                onClick={handleGenerateRecipes}
                disabled={isLoading}
                className="w-full bg-green-600 text-white font-bold py-4 px-4 rounded-lg hover:bg-green-700 disabled:bg-green-400 disabled:cursor-not-allowed transition-all duration-300 flex items-center justify-center gap-2 text-lg shadow-md hover:shadow-lg focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500"
              >
                {isLoading ? (
                  <>
                    <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                    <span>Finding Recipes...</span>
                  </>
                ) : (
                  <>
                    <SparklesIcon className="w-6 h-6" />
                    Find Recipes
                  </>
                )}
              </button>
            </div>

            {error && <p className="text-center text-red-500 mt-4">{error}</p>}
            
            <RecipeList 
              recipes={recipes} 
              isLoading={isLoading} 
              onSelectRecipe={handleSelectRecipe}
              ratings={ratings}
            />
          </>
        );
    }
  };

  const navItems = [
      { view: View.HOME, label: 'Home', icon: <HomeIcon className="w-6 h-6" /> },
      { view: View.FAVORITES, label: 'Favorites', icon: <BookmarkIcon className="w-6 h-6" /> },
      { view: View.SHOPPING_LIST, label: 'Shopping List', icon: <ListIcon className="w-6 h-6" /> },
      { view: View.PLANNER, label: 'Planner', icon: <CalendarIcon className="w-6 h-6" /> },
      { view: View.CHATBOT, label: 'Chat AI', icon: <ChatIcon className="w-6 h-6" /> },
      { view: View.SETTINGS, label: 'Settings', icon: <SettingsIcon className="w-6 h-6" /> },
  ];

  return (
    <div className={`min-h-screen font-sans ${theme}`}>
      <div className="bg-gray-50 dark:bg-gray-950 text-slate-900 dark:text-slate-100 min-h-screen">
        <Header onToggleTheme={handleToggleTheme} theme={theme} />
        {isOffline && (
            <div className="bg-yellow-100 dark:bg-yellow-900/50 border-b border-yellow-200 dark:border-yellow-800 text-yellow-800 dark:text-yellow-200 text-center py-2 px-4 text-sm font-medium">
                You are currently offline. Your saved recipes are still available.
            </div>
        )}
        <main className="max-w-3xl mx-auto pb-24">
          {renderView()}
        </main>
        
        <nav className="fixed bottom-0 left-0 right-0 bg-white/90 dark:bg-gray-800/90 backdrop-blur-sm border-t border-gray-200 dark:border-gray-700 max-w-3xl mx-auto">
            <div className="flex justify-around items-center h-16">
                {navItems.map(item => (
                     <button 
                        key={item.view} 
                        onClick={() => setView(item.view)}
                        className={`flex flex-col items-center justify-center gap-1 transition-colors duration-200 w-full h-full ${view === item.view ? 'text-green-600 dark:text-green-400' : 'text-slate-500 dark:text-slate-400 hover:text-green-500 dark:hover:text-green-300'}`}
                    >
                       {item.icon}
                       <span className="text-xs font-medium">{item.label}</span>
                    </button>
                ))}
            </div>
        </nav>
      </div>
    </div>
  );
};

export default App;