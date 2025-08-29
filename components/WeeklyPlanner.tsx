import React, { useState } from 'react';
import { CalendarIcon, PlusIcon, TrashIcon } from './icons/Icons';
// FIX: `MealType` and `View` are enums used as values, so they must be imported without `type`.
import type { Recipe, MealPlan } from '../types';
import { MealType, View } from '../types';
import { getNextSevenDays, formatDateKey, formatDay } from '../utils/dateUtils';
import AddMealModal from './AddMealModal';

interface WeeklyPlannerProps {
  mealPlan: MealPlan;
  onRemoveFromPlanner: (date: string, mealType: MealType) => void;
  onSelectRecipe: (recipe: Recipe) => void;
  favorites: Recipe[];
  onAddToPlanner: (recipe: Recipe, date: string, mealType: MealType) => void;
  setView: (view: View) => void;
}

interface MealSlotProps {
  mealType: MealType;
  recipe?: Recipe;
  onRemove: () => void;
  onSelect: (recipe: Recipe) => void;
  onAdd: () => void;
}

const MealSlot: React.FC<MealSlotProps> = ({ mealType, recipe, onRemove, onSelect, onAdd }) => (
    <div className="p-3 bg-gray-50 dark:bg-gray-700/50 rounded-lg">
        <h4 className="text-sm font-semibold text-slate-600 dark:text-slate-400 mb-2">{mealType}</h4>
        <div className="h-20 flex items-center justify-center bg-white dark:bg-gray-800/50 rounded-md">
            {recipe ? (
                <div className="w-full h-full flex flex-col justify-between p-2 text-left group">
                    <button onClick={() => onSelect(recipe)} className="flex-grow text-sm font-semibold text-green-700 dark:text-green-400 hover:underline">
                        {recipe.name}
                    </button>
                    <div className="text-right">
                        <button onClick={onRemove} className="text-xs text-red-500 opacity-50 group-hover:opacity-100 transition-opacity flex items-center gap-1 ml-auto">
                            <TrashIcon className="w-3 h-3"/>
                            Remove
                        </button>
                    </div>
                </div>
            ) : (
                <button 
                    onClick={onAdd} 
                    className="w-full h-full flex items-center justify-center gap-1.5 text-slate-500 dark:text-slate-400 opacity-70 hover:opacity-100 hover:bg-gray-100 dark:hover:bg-gray-700/80 rounded-md transition-all"
                    aria-label={`Add ${mealType}`}
                >
                    <PlusIcon className="w-5 h-5" />
                    <span className="text-sm font-medium">Add Meal</span>
                </button>
            )}
        </div>
    </div>
);


const WeeklyPlanner: React.FC<WeeklyPlannerProps> = ({ mealPlan, onRemoveFromPlanner, onSelectRecipe, favorites, onAddToPlanner, setView }) => {
  const days = getNextSevenDays();
  const [modalState, setModalState] = useState<{ open: boolean; dateKey: string | null; mealType: MealType | null }>({ open: false, dateKey: null, mealType: null });

  const handleOpenModal = (dateKey: string, mealType: MealType) => {
    setModalState({ open: true, dateKey, mealType });
  };

  const handleCloseModal = () => {
    setModalState({ open: false, dateKey: null, mealType: null });
  };

  const handleSelectFromModal = (recipe: Recipe) => {
    if (modalState.dateKey && modalState.mealType) {
        onAddToPlanner(recipe, modalState.dateKey, modalState.mealType);
        handleCloseModal();
    }
  };
  
  const handleDiscover = () => {
    setView(View.HOME);
    handleCloseModal();
  }

  return (
    <>
      <div className="p-4 animate-fade-in">
        <h2 className="text-2xl font-bold text-slate-800 dark:text-slate-200 mb-6 flex items-center gap-2">
          <CalendarIcon className="w-6 h-6" />
          Weekly Meal Planner
        </h2>

        <div className="space-y-6">
          {days.map((day, index) => {
            const dateKey = formatDateKey(day);
            const plannedDay = mealPlan[dateKey];

            return (
              <div key={day.toISOString()} className="bg-white dark:bg-gray-800 p-4 rounded-lg border border-gray-200 dark:border-gray-700">
                <div className="flex justify-between items-center mb-3">
                  <h3 className="text-lg font-bold text-green-700 dark:text-green-400">{formatDay(day, index)}</h3>
                  <p className="text-sm text-slate-500 dark:text-slate-400">{day.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}</p>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <MealSlot
                    mealType={MealType.BREAKFAST}
                    recipe={plannedDay?.[MealType.BREAKFAST]}
                    onRemove={() => onRemoveFromPlanner(dateKey, MealType.BREAKFAST)}
                    onSelect={onSelectRecipe}
                    onAdd={() => handleOpenModal(dateKey, MealType.BREAKFAST)}
                  />
                  <MealSlot
                    mealType={MealType.DINNER}
                    recipe={plannedDay?.[MealType.DINNER]}
                    onRemove={() => onRemoveFromPlanner(dateKey, MealType.DINNER)}
                    onSelect={onSelectRecipe}
                    onAdd={() => handleOpenModal(dateKey, MealType.DINNER)}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </div>
      <AddMealModal
        isOpen={modalState.open}
        onClose={handleCloseModal}
        favorites={favorites}
        onSelectRecipe={handleSelectFromModal}
        onDiscover={handleDiscover}
      />
    </>
  );
};

export default WeeklyPlanner;