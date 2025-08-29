import React, { useState, useMemo } from 'react';
import { ListIcon, TrashIcon } from './icons/Icons';
import { ShoppingListItem } from '../types';

interface ShoppingListProps {
  list: ShoppingListItem[];
  setList: React.Dispatch<React.SetStateAction<ShoppingListItem[]>>;
}

const ShoppingList: React.FC<ShoppingListProps> = ({ list, setList }) => {
  const [checkedItems, setCheckedItems] = useState<Set<string>>(new Set());

  const groupedList = useMemo(() => {
    return list.reduce((acc, item) => {
      const category = item.category || 'Other';
      if (!acc[category]) {
        acc[category] = [];
      }
      acc[category].push(item);
      return acc;
    }, {} as Record<string, ShoppingListItem[]>);
  }, [list]);

  const categoryOrder = ['Produce', 'Dairy & Alternatives', 'Spices & Seasonings', 'Pantry Staples', 'Other'];
  
  const sortedCategories = Object.keys(groupedList).sort((a, b) => {
    const indexA = categoryOrder.indexOf(a);
    const indexB = categoryOrder.indexOf(b);
    if (indexA === -1 && indexB === -1) return a.localeCompare(b);
    if (indexA === -1) return 1;
    if (indexB === -1) return -1;
    return indexA - indexB;
  });

  const handleToggleItem = (itemName: string) => {
    setCheckedItems(prev => {
      const newSet = new Set(prev);
      if (newSet.has(itemName)) {
        newSet.delete(itemName);
      } else {
        newSet.add(itemName);
      }
      return newSet;
    });
  };

  const handleRemoveItem = (itemName: string) => {
    setList(prev => prev.filter(i => i.name !== itemName));
    setCheckedItems(prev => {
        const newSet = new Set(prev);
        newSet.delete(itemName);
        return newSet;
    });
  };

  const handleClearList = () => {
      setList([]);
      setCheckedItems(new Set());
  }

  return (
    <div className="p-4 animate-fade-in">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-bold text-slate-800 dark:text-slate-200 flex items-center gap-2">
          <ListIcon className="w-6 h-6" />
          Shopping List
        </h2>
        {list.length > 0 && (
             <button onClick={handleClearList} className="text-sm text-red-500 hover:underline">Clear all</button>
        )}
      </div>

      {list.length === 0 ? (
        <div className="text-center py-10">
          <p className="text-slate-500 dark:text-slate-400">Your shopping list is empty.</p>
          <p className="text-sm text-slate-400 dark:text-slate-500">Missing ingredients from recipes will appear here.</p>
        </div>
      ) : (
        <div className="space-y-6">
          {sortedCategories.map(category => (
            <div key={category}>
                <h3 className="text-lg font-semibold text-slate-700 dark:text-slate-300 mb-3 border-b border-gray-200 dark:border-gray-700 pb-2 capitalize">{category}</h3>
                <ul className="space-y-2">
                    {groupedList[category].map((item, index) => (
                    <li key={`${item.name}-${index}`} className="flex items-center justify-between group bg-white dark:bg-gray-800 p-3 rounded-md border border-gray-200 dark:border-gray-700">
                        <label className="flex items-center gap-3 cursor-pointer">
                        <input
                            type="checkbox"
                            checked={checkedItems.has(item.name)}
                            onChange={() => handleToggleItem(item.name)}
                            className="h-5 w-5 rounded border-gray-400 dark:border-gray-500 text-green-600 focus:ring-green-500 bg-transparent"
                        />
                        <span className={`text-gray-800 dark:text-gray-200 ${checkedItems.has(item.name) ? 'line-through text-gray-500 dark:text-gray-400' : ''}`}>
                            {item.name}
                        </span>
                        </label>
                        <button onClick={() => handleRemoveItem(item.name)} className="text-slate-400 hover:text-red-500 opacity-0 group-hover:opacity-100 transition-opacity">
                            <TrashIcon className="w-5 h-5" />
                        </button>
                    </li>
                    ))}
                </ul>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default ShoppingList;