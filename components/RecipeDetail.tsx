import React, { useState, useEffect, useRef } from 'react';
import type { Ingredient, Recipe, MealPlan, MealType } from '../types';
import { ArrowLeftIcon, HeartIcon, ListIcon, SparklesIcon, ChevronDownIcon, FireIcon, ProteinIcon, CarbsIcon, FatIcon, MicrophoneIcon, CalendarIcon } from './icons/Icons';
import StarRating from './StarRating';
import { getNextSevenDays, formatDateKey } from '../utils/dateUtils';

interface RecipeDetailProps {
  recipe: Recipe;
  onBack: () => void;
  isFavorite: boolean;
  onToggleFavorite: () => void;
  onAddToShoppingList: () => void;
  rating?: number;
  onRatingChange: (newRating: number) => void;
  onAddToPlanner: (recipe: Recipe, date: string, mealType: MealType) => void;
  mealPlan: MealPlan;
}

const NutritionCard: React.FC<{ nutrition: Recipe['totalNutrition'] }> = ({ nutrition }) => (
    <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-center">
        <div className="bg-gray-100 dark:bg-gray-700/50 p-3 rounded-lg">
            <FireIcon className="w-6 h-6 mx-auto text-orange-500 mb-1" />
            <span className="text-xl font-bold">{nutrition.calories.toFixed(0)}</span>
            <span className="text-xs text-slate-500 dark:text-slate-400 block">kcal</span>
        </div>
        <div className="bg-gray-100 dark:bg-gray-700/50 p-3 rounded-lg">
            <ProteinIcon className="w-6 h-6 mx-auto text-blue-500 mb-1" />
            <span className="text-xl font-bold">{nutrition.protein.toFixed(1)}</span>
            <span className="text-xs text-slate-500 dark:text-slate-400 block">grams</span>
        </div>
        <div className="bg-gray-100 dark:bg-gray-700/50 p-3 rounded-lg">
            <CarbsIcon className="w-6 h-6 mx-auto text-yellow-500 mb-1" />
            <span className="text-xl font-bold">{nutrition.carbs.toFixed(1)}</span>
            <span className="text-xs text-slate-500 dark:text-slate-400 block">grams</span>
        </div>
        <div className="bg-gray-100 dark:bg-gray-700/50 p-3 rounded-lg">
            <FatIcon className="w-6 h-6 mx-auto text-purple-500 mb-1" />
            <span className="text-xl font-bold">{nutrition.fat.toFixed(1)}</span>
            <span className="text-xs text-slate-500 dark:text-slate-400 block">grams</span>
        </div>
    </div>
);


const IngredientDetail: React.FC<{ ingredient: Ingredient }> = ({ ingredient }) => (
    <div className="bg-gray-100 dark:bg-gray-700/50 p-3 rounded-lg text-sm animate-fade-in">
        <div className="grid grid-cols-2 gap-x-4 gap-y-2 mb-3 text-slate-800 dark:text-slate-200">
            <div className="flex items-center gap-1.5">
                <FireIcon className="w-4 h-4 text-orange-500 flex-shrink-0" />
                <div><span className="font-bold">{ingredient.nutrition.calories.toFixed(0)}</span><span className="text-xs text-slate-500 dark:text-slate-400"> kcal</span></div>
            </div>
            <div className="flex items-center gap-1.5">
                <ProteinIcon className="w-4 h-4 text-blue-500 flex-shrink-0" />
                <div><span className="font-bold">{ingredient.nutrition.protein.toFixed(1)}</span><span className="text-xs text-slate-500 dark:text-slate-400"> g protein</span></div>
            </div>
            <div className="flex items-center gap-1.5">
                <CarbsIcon className="w-4 h-4 text-yellow-500 flex-shrink-0" />
                <div><span className="font-bold">{ingredient.nutrition.carbs.toFixed(1)}</span><span className="text-xs text-slate-500 dark:text-slate-400"> g carbs</span></div>
            </div>
            <div className="flex items-center gap-1.5">
                <FatIcon className="w-4 h-4 text-purple-500 flex-shrink-0" />
                <div><span className="font-bold">{ingredient.nutrition.fat.toFixed(1)}</span><span className="text-xs text-slate-500 dark:text-slate-400"> g fat</span></div>
            </div>
        </div>
        {ingredient.antioxidants && (
            <div className="border-t border-gray-200 dark:border-gray-600 pt-2 mt-2">
                <h4 className="font-semibold text-xs text-slate-600 dark:text-slate-400 uppercase tracking-wider mb-1">Antioxidants</h4>
                <p className="text-slate-700 dark:text-slate-300 text-xs">{ingredient.antioxidants}</p>
            </div>
        )}
    </div>
);


const RecipeDetail: React.FC<RecipeDetailProps> = ({ recipe, onBack, isFavorite, onToggleFavorite, onAddToShoppingList, rating, onRatingChange, onAddToPlanner, mealPlan }) => {
  const [currentStep, setCurrentStep] = useState(0);
  const [cookingMode, setCookingMode] = useState(false);
  const [expandedIngredient, setExpandedIngredient] = useState<string | null>(null);
  const [voiceFeedback, setVoiceFeedback] = useState<{ message: string; type: 'info' | 'error' } | null>(null);
  const recognitionRef = useRef<any>(null);
  const feedbackTimeoutRef = useRef<number | null>(null);
  const [showPlanner, setShowPlanner] = useState(false);

  const showFeedback = (message: string, type: 'info' | 'error' = 'info', duration = 2500) => {
    if (feedbackTimeoutRef.current) {
        clearTimeout(feedbackTimeoutRef.current);
    }
    setVoiceFeedback({ message, type });
    feedbackTimeoutRef.current = window.setTimeout(() => {
        setVoiceFeedback(null);
    }, duration);
  };

  const handleStartCooking = () => {
      setCookingMode(true);
      setCurrentStep(0);
  }

  const handleNextStep = () => {
    if (currentStep < recipe.instructions.length - 1) {
      setCurrentStep(currentStep + 1);
    }
  };

  const handlePrevStep = () => {
    if (currentStep > 0) {
      setCurrentStep(currentStep - 1);
    }
  };
  
  const handleToggleIngredientDetail = (ingredientName: string) => {
    setExpandedIngredient(prev => prev === ingredientName ? null : ingredientName);
  }
  
  const handlePlanMeal = (date: Date, mealType: MealType) => {
    onAddToPlanner(recipe, formatDateKey(date), mealType);
    setShowPlanner(false);
  };

  useEffect(() => {
    if (!cookingMode) {
      if (recognitionRef.current) {
        recognitionRef.current.stop();
        recognitionRef.current = null;
      }
      return;
    }

    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) {
      showFeedback("Voice commands not supported.", 'error', 5000);
      return;
    }

    const recognition = new SpeechRecognition();
    recognition.continuous = true;
    recognition.lang = 'en-US';
    recognition.interimResults = false;

    recognition.onresult = (event: any) => {
      const last = event.results.length - 1;
      const command = event.results[last][0].transcript.toLowerCase().trim();
      
      if (command.includes('next step') || command.endsWith('next')) {
        handleNextStep();
        showFeedback('Next step!', 'info');
      } else if (command.includes('previous step') || command.endsWith('previous') || command.endsWith('back')) {
        handlePrevStep();
        showFeedback('Previous step!', 'info');
      } else if (command.includes('exit assistant') || command.endsWith('exit')) {
        setCookingMode(false);
      }
    };

    recognition.onend = () => {
      if (cookingMode && recognitionRef.current) {
        try {
          recognitionRef.current.start();
        } catch(e) {
          console.error("Could not restart speech recognition", e);
        }
      }
    };

    recognition.onerror = (event: any) => {
      console.error("Cooking assistant speech recognition error:", event.error);
      if (event.error === 'not-allowed') {
        showFeedback('Microphone access denied.', 'error', 5000);
        setCookingMode(false);
      } else if (event.error !== 'no-speech') {
        showFeedback("Couldn't hear that clearly.", 'error');
      }
    };

    recognitionRef.current = recognition;
    try {
        recognition.start();
    } catch(e) {
        console.error("Could not start speech recognition", e);
        showFeedback("Couldn't start voice commands.", 'error');
    }

    return () => {
      if (feedbackTimeoutRef.current) {
        clearTimeout(feedbackTimeoutRef.current);
      }
      if (recognitionRef.current) {
        recognitionRef.current.onend = null;
        recognitionRef.current.stop();
        recognitionRef.current = null;
      }
    };
  }, [cookingMode, recipe.instructions.length]);

  if(cookingMode) {
      return (
        <div className="p-4 animate-fade-in">
            <div className="flex justify-between items-center mb-4">
                 <h2 className="text-xl font-bold text-slate-800 dark:text-slate-200">{recipe.name}</h2>
                 <button 
                    onClick={() => setCookingMode(false)}
                    className="text-sm bg-gray-200 dark:bg-gray-700 px-3 py-1 rounded-md hover:bg-gray-300 dark:hover:bg-gray-600"
                 >
                    Exit
                 </button>
            </div>
            <div className="bg-white dark:bg-gray-800 p-6 rounded-lg">
                <div className="text-sm text-slate-500 dark:text-slate-400 mb-2 font-medium">Step {currentStep + 1} of {recipe.instructions.length}</div>
                <p className="text-2xl font-semibold text-slate-900 dark:text-slate-100 min-h-[150px] flex items-center">{recipe.instructions[currentStep]}</p>
            </div>
            
            <div className="h-6 mt-4 text-center">
                {voiceFeedback ? (
                    <p className={`text-sm font-medium animate-fade-in ${voiceFeedback.type === 'error' ? 'text-red-500' : 'text-green-600'}`}>
                        {voiceFeedback.message}
                    </p>
                ) : (
                    <div className="flex items-center justify-center gap-2 text-sm text-slate-500 dark:text-slate-400 animate-fade-in">
                        <MicrophoneIcon className="w-5 h-5 animate-pulse text-blue-500" />
                        <span>Listening... Try "Next step"</span>
                    </div>
                )}
            </div>

            <div className="flex justify-between mt-6">
                <button onClick={handlePrevStep} disabled={currentStep === 0} className="px-6 py-3 bg-gray-200 dark:bg-gray-700 rounded-lg disabled:opacity-50 disabled:cursor-not-allowed">Previous</button>
                <button onClick={handleNextStep} disabled={currentStep === recipe.instructions.length - 1} className="px-6 py-3 bg-green-600 text-white rounded-lg disabled:opacity-50 disabled:cursor-not-allowed">Next</button>
            </div>
        </div>
      )
  }

  return (
    <div className="p-4 animate-fade-in">
      <div className="flex items-center justify-between mb-4">
        <button onClick={onBack} className="flex items-center gap-2 text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100">
          <ArrowLeftIcon className="w-5 h-5" />
          Back to Recipes
        </button>
        <button onClick={onToggleFavorite} className="p-2 rounded-full hover:bg-gray-200 dark:hover:bg-gray-700 transition-colors">
            <HeartIcon className={`w-6 h-6 ${isFavorite ? 'text-red-500 fill-current' : 'text-slate-500'}`} />
        </button>
      </div>

      <div className="bg-white dark:bg-gray-800 p-6 rounded-lg">
        <div className="flex justify-between items-start mb-2">
            <h2 className="text-3xl font-bold text-slate-900 dark:text-slate-100 flex-1 pr-4">{recipe.name}</h2>
            <StarRating rating={rating || 0} onRatingChange={onRatingChange} />
        </div>
        <p className="text-slate-600 dark:text-slate-400 mb-6">{recipe.description}</p>
        
        <NutritionCard nutrition={recipe.totalNutrition} />

        <hr className="my-6 border-gray-200 dark:border-gray-700" />
        
        <div className="mb-6">
            <h3 className="text-xl font-semibold mb-3 text-slate-800 dark:text-slate-200">Ingredients</h3>
            <ul className="space-y-1">
                {recipe.ingredients.map((ing, i) => (
                    <li key={i} className={`border-b border-gray-100 dark:border-gray-700/50 last:border-b-0 transition-colors duration-300 ${expandedIngredient === ing.name ? 'bg-gray-50 dark:bg-gray-700/40 rounded-md' : ''}`}>
                        <button
                            onClick={() => handleToggleIngredientDetail(ing.name)}
                            className="w-full text-left py-3 px-2 flex items-center justify-between hover:bg-gray-50 dark:hover:bg-gray-700/40 rounded-md focus:outline-none focus-visible:ring-2 focus-visible:ring-green-500"
                            aria-expanded={expandedIngredient === ing.name}
                            aria-controls={`ingredient-detail-${i}`}
                        >
                            <span className="text-slate-700 dark:text-slate-300">{ing.name}</span>
                            <ChevronDownIcon className={`w-5 h-5 text-slate-400 transition-transform duration-300 ${expandedIngredient === ing.name ? 'rotate-180' : ''}`} />
                        </button>
                        <div
                            id={`ingredient-detail-${i}`}
                            className={`overflow-hidden transition-all duration-300 ease-in-out ${expandedIngredient === ing.name ? 'max-h-96' : 'max-h-0'}`}
                            aria-hidden={expandedIngredient !== ing.name}
                        >
                            <div className="px-2 pt-1 pb-3">
                                <IngredientDetail ingredient={ing} />
                            </div>
                        </div>
                    </li>
                ))}
            </ul>
            <div className="flex flex-wrap gap-4 mt-4">
                <button onClick={onAddToShoppingList} className="text-sm text-green-600 dark:text-green-400 font-semibold flex items-center gap-1.5 hover:underline">
                    <ListIcon className="w-4 h-4" />
                    Add missing to shopping list
                </button>
                <button onClick={() => setShowPlanner(!showPlanner)} className="text-sm text-blue-600 dark:text-blue-400 font-semibold flex items-center gap-1.5 hover:underline">
                    <CalendarIcon className="w-4 h-4" />
                    {showPlanner ? 'Cancel' : 'Add to Planner'}
                </button>
            </div>
            {showPlanner && (
              <div className="mt-4 p-4 bg-gray-50 dark:bg-gray-900 rounded-lg animate-fade-in">
                  <h4 className="font-semibold mb-3 text-slate-700 dark:text-slate-300">Choose a day and mealtime:</h4>
                  <div className="space-y-2">
                      {getNextSevenDays().map((day, index) => (
                          <div key={day.toISOString()} className="flex items-center justify-between text-sm">
                              <span className="font-medium text-slate-600 dark:text-slate-300">
                                  {index === 0 ? 'Today' : day.toLocaleDateString('en-US', { weekday: 'short' })}, {day.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                              </span>
                              <div className="flex gap-2">
                                  {([recipe.mealType, recipe.mealType === 'Breakfast' ? 'Dinner' : 'Breakfast'] as MealType[]).map(mealType => {
                                      const dateKey = formatDateKey(day);
                                      const isSlotTaken = mealPlan[dateKey]?.[mealType] !== undefined;
                                      return (
                                          <button
                                              key={mealType}
                                              onClick={() => handlePlanMeal(day, mealType)}
                                              disabled={isSlotTaken}
                                              className={`px-3 py-1 text-xs rounded-md transition-colors ${
                                                  isSlotTaken
                                                      ? 'bg-gray-300 dark:bg-gray-600 text-gray-500 dark:text-gray-400 cursor-not-allowed'
                                                      : 'bg-gray-200 dark:bg-gray-700 hover:bg-gray-300 dark:hover:bg-gray-600'
                                              }`}
                                          >
                                              {isSlotTaken ? 'Taken' : mealType}
                                          </button>
                                      );
                                  })}
                              </div>
                          </div>
                      ))}
                  </div>
              </div>
            )}
        </div>
        
        <hr className="my-6 border-gray-200 dark:border-gray-700" />
        
        <div>
            <h3 className="text-xl font-semibold mb-3 text-slate-800 dark:text-slate-200">Instructions</h3>
            <ol className="space-y-3 list-decimal list-inside text-slate-700 dark:text-slate-300">
                {recipe.instructions.map((step, i) => <li key={i}>{step}</li>)}
            </ol>
        </div>
      </div>
      
      <div className="mt-6">
        <button onClick={handleStartCooking} className="w-full bg-green-600 text-white font-bold py-4 px-4 rounded-lg hover:bg-green-700 transition-all duration-300 flex items-center justify-center gap-2 text-lg shadow-md hover:shadow-lg">
            <SparklesIcon className="w-6 h-6"/>
            Start AI Cooking Assistant
        </button>
      </div>
    </div>
  );
};

export default RecipeDetail;