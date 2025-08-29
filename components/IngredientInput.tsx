import React, { useState, useEffect, useRef } from 'react';
import { PlusIcon, MicrophoneIcon } from './icons/Icons';
import { translateIngredientToEnglish } from '../services/geminiService';

declare global {
  interface Window {
    SpeechRecognition: any;
    webkitSpeechRecognition: any;
  }
}

interface IngredientInputProps {
  userIngredients: string[];
  setUserIngredients: React.Dispatch<React.SetStateAction<string[]>>;
  preSuggestedIngredients: string[];
}

const IngredientInput: React.FC<IngredientInputProps> = ({
  userIngredients,
  setUserIngredients,
  preSuggestedIngredients,
}) => {
  const [inputValue, setInputValue] = useState('');
  const [isListening, setIsListening] = useState(false);
  const [isTranslating, setIsTranslating] = useState(false);
  const [recognitionError, setRecognitionError] = useState<string | null>(null);
  const [translationError, setTranslationError] = useState<string | null>(null);
  const recognitionRef = useRef<any>(null);

  useEffect(() => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) {
      console.warn("Speech recognition not supported in this browser.");
      return;
    }

    const recognition = new SpeechRecognition();
    recognition.continuous = false;
    recognition.lang = 'en-IN';
    recognition.interimResults = false;

    recognition.onresult = (event: any) => {
      const transcript = event.results[0][0].transcript;
      setInputValue(transcript);
    };

    recognition.onstart = () => {
        setIsListening(true);
        setRecognitionError(null);
    };
    recognition.onend = () => {
        setIsListening(false);
    };
    recognition.onerror = (event: any) => {
      let errorMessage = "Sorry, something went wrong. Please try again.";
      if (event.error === 'no-speech') {
        errorMessage = "I didn't catch that. Please try again.";
      } else if (event.error === 'not-allowed' || event.error === 'service-not-allowed') {
        errorMessage = "Microphone access denied. Please enable it in your browser settings.";
      }
      console.error("Speech recognition error:", event.error);
      setRecognitionError(errorMessage);
      setIsListening(false);
    };
    
    recognitionRef.current = recognition;
  }, []);

  const handleVoiceInput = () => {
    if (!recognitionRef.current) return;
    if (isListening) {
      recognitionRef.current.stop();
    } else {
      setRecognitionError(null);
      recognitionRef.current.start();
    }
  };

  const handleAddIngredient = async (ingredient: string) => {
    const trimmedIngredient = ingredient.trim();
    if (!trimmedIngredient) return;

    setIsTranslating(true);
    setTranslationError(null);
    try {
      const translated = await translateIngredientToEnglish(trimmedIngredient);
      if (translated && !userIngredients.some(i => i.toLowerCase() === translated.toLowerCase())) {
        setUserIngredients(prev => [...prev, translated]);
      }
    } catch (err) {
      console.error(err);
      setTranslationError('Could not add ingredient. Adding original.');
      // Fallback: add the original ingredient if translation service fails
      if (!userIngredients.some(i => i.toLowerCase() === trimmedIngredient.toLowerCase())) {
        setUserIngredients(prev => [...prev, trimmedIngredient]);
      }
    } finally {
      setIsTranslating(false);
    }
  };


  const handleFormSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (inputValue) {
      await handleAddIngredient(inputValue);
      setInputValue('');
    }
  };

  const handleRemoveIngredient = (ingredientToRemove: string) => {
    setUserIngredients(userIngredients.filter(i => i !== ingredientToRemove));
  };
  
  const handleSuggestionClick = async (suggestion: string) => {
      await handleAddIngredient(suggestion);
  };

  return (
    <div className="p-4 md:p-6">
      <div className="text-center mb-6">
        <h2 className="text-2xl font-bold text-slate-800 dark:text-slate-200 mb-2">What's in your kitchen?</h2>
        <p className="text-slate-500 dark:text-slate-400">Add ingredients to discover your next meal.</p>
      </div>
      
      <form onSubmit={handleFormSubmit} className="flex gap-2 mb-2">
        <input
          type="text"
          value={inputValue}
          onChange={(e) => setInputValue(e.target.value)}
          placeholder={isListening ? "Listening..." : (isTranslating ? "Adding ingredient..." : "Type ingredient in any language...")}
          disabled={isListening || isTranslating}
          className="flex-grow bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 rounded-md px-4 py-3 focus:ring-2 focus:ring-green-500 focus:border-green-500 outline-none transition disabled:opacity-75"
        />
        <button type="submit" disabled={isTranslating || !inputValue.trim()} className="bg-green-600 text-white w-14 h-14 flex items-center justify-center p-3 rounded-md hover:bg-green-700 transition-colors flex-shrink-0 disabled:bg-green-400 disabled:cursor-not-allowed">
          {isTranslating ? (
            <div className="w-6 h-6 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
          ) : (
            <PlusIcon className="w-6 h-6" />
          )}
        </button>
        <button 
          type="button" 
          onClick={handleVoiceInput} 
          disabled={!recognitionRef.current || isTranslating}
          className={`bg-blue-600 text-white p-3 rounded-md hover:bg-blue-700 transition-colors flex-shrink-0 disabled:bg-blue-400 disabled:cursor-not-allowed ${isListening ? 'animate-pulse-mic' : ''}`}
        >
          <MicrophoneIcon className="w-6 h-6" />
        </button>
      </form>

      <div className="h-5 text-sm text-center mb-2">
        {isListening && <p className="text-blue-600 dark:text-blue-400 animate-fade-in">Listening for an ingredient...</p>}
        {recognitionError && <p className="text-red-500 animate-fade-in">{recognitionError}</p>}
        {translationError && <p className="text-red-500 animate-fade-in">{translationError}</p>}
      </div>

      <div className="mb-6">
        {userIngredients.length > 0 && (
          <div className="flex justify-between items-center mb-2 animate-fade-in">
            <h3 className="text-base font-semibold text-slate-600 dark:text-slate-400">Your Ingredients ({userIngredients.length})</h3>
            <button
              onClick={() => setUserIngredients([])}
              className="text-sm font-medium text-red-600 dark:text-red-500 hover:text-red-700 dark:hover:text-red-400 transition-colors"
            >
              Clear All
            </button>
          </div>
        )}
        <div className="flex flex-wrap gap-2 min-h-[36px]">
          {userIngredients.map((ingredient) => (
            <div key={ingredient} className="flex items-center bg-gray-200 dark:bg-gray-700 text-gray-800 dark:text-gray-200 rounded-md px-3 py-1.5 text-sm font-medium animate-fade-in">
              <span>{ingredient}</span>
              <button onClick={() => handleRemoveIngredient(ingredient)} className="ml-2 text-gray-500 dark:text-gray-400 hover:text-gray-800 dark:hover:text-gray-200 font-bold">
                &times;
              </button>
            </div>
          ))}
        </div>
      </div>
      
       <div>
         <h3 className="text-base font-semibold text-slate-600 dark:text-slate-400 mb-3">Or add some suggestions</h3>
         <div className="flex flex-wrap gap-2">
            {preSuggestedIngredients.filter(sugg => !userIngredients.find(u => u.toLowerCase() === sugg.toLowerCase())).slice(0, 10).map(suggestion => (
                 <button 
                    key={suggestion}
                    onClick={() => handleSuggestionClick(suggestion)}
                    className="flex items-center gap-1.5 bg-gray-200 dark:bg-gray-700 text-slate-700 dark:text-slate-300 rounded-md px-3 py-1.5 text-sm hover:bg-gray-300 dark:hover:bg-gray-600 transition-colors"
                >
                    <PlusIcon className="w-4 h-4" />
                    <span>{suggestion}</span>
                 </button>
            ))}
         </div>
       </div>
    </div>
  );
};

export default IngredientInput;