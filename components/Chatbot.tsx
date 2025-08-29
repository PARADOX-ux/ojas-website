import React, { useState, useEffect, useRef } from 'react';
import { GoogleGenAI, Chat } from "@google/genai";
import { SparklesIcon, SendIcon, TrashIcon } from './icons/Icons';
import { ChatMessage } from '../types';
import { useLocalStorage } from '../hooks/useLocalStorage';

const API_KEY = process.env.API_KEY;

const Chatbot: React.FC = () => {
    const welcomeMessage: ChatMessage = { role: 'model', content: "Hello! I'm Ojas. How can I help you with your cooking today?" };
    const [messages, setMessages] = useLocalStorage<ChatMessage[]>('chatHistory', [welcomeMessage]);
    const [chat, setChat] = useState<Chat | null>(null);
    const [inputValue, setInputValue] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const chatContainerRef = useRef<HTMLDivElement>(null);

    const initializeChat = () => {
        if (!API_KEY) {
            setError("API key not configured. Chat is disabled.");
            return;
        }
        const ai = new GoogleGenAI({ apiKey: API_KEY });

        // Convert stored messages to the format required by the Gemini API,
        // excluding any empty "loading" messages from a previous session.
        const history = messages
            .filter(msg => msg.content.trim() !== '')
            .map(msg => ({
                role: msg.role,
                parts: [{ text: msg.content }],
            }));
        
        // Remove the last item if it was from the model, since the API expects user to start
        if(history.length > 0 && history[history.length - 1].role === 'model') {
            history.pop();
        }

        const chatSession = ai.chats.create({
            model: 'gemini-2.5-flash',
            history: history,
            config: {
                systemInstruction: 'You are a friendly and helpful cooking assistant specializing in Indian vegetarian cuisine. Your name is Ojas. Answer questions about recipes, ingredients, nutritional information, and cooking techniques. Keep your answers concise and easy to understand. Format your responses with markdown for better readability when appropriate (e.g., lists, bold text).',
            },
        });
        setChat(chatSession);
    }

    useEffect(() => {
        initializeChat();
    }, []);

    useEffect(() => {
        if (chatContainerRef.current) {
            chatContainerRef.current.scrollTop = chatContainerRef.current.scrollHeight;
        }
    }, [messages, isLoading]);
    
    const handleClearChat = () => {
        if (window.confirm("Are you sure you want to clear the chat history?")) {
            setMessages([welcomeMessage]);
            initializeChat(); // Re-initialize the chat with empty history
        }
    };

    const handleSendMessage = async () => {
        if (!inputValue.trim() || isLoading || !chat) return;

        const userMessage: ChatMessage = { role: 'user', content: inputValue };
        setMessages(prev => [...prev, userMessage]);
        setInputValue('');
        setIsLoading(true);
        setError(null);

        setMessages(prev => [...prev, { role: 'model', content: '' }]);

        try {
            const responseStream = await chat.sendMessageStream({ message: userMessage.content });

            for await (const chunk of responseStream) {
                const chunkText = chunk.text;
                setMessages(prev => {
                    const newMessages = [...prev];
                    const lastMessageIndex = newMessages.length - 1;
                    if (lastMessageIndex >= 0 && newMessages[lastMessageIndex].role === 'model') {
                       newMessages[lastMessageIndex].content += chunkText;
                    }
                    return newMessages;
                });
            }
        } catch (err) {
            console.error("Chat error:", err);
            const errorMessage = "Sorry, I'm having trouble connecting. Please try again later.";
            setError(errorMessage);
            setMessages(prev => {
                const filtered = prev.filter(msg => msg.content !== '');
                return [...filtered, { role: 'model', content: errorMessage }];
            });
        } finally {
            setIsLoading(false);
        }
    };

    const handleKeyPress = (e: React.KeyboardEvent<HTMLInputElement>) => {
        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            handleSendMessage();
        }
    };

    return (
    <div className="p-4 animate-fade-in flex flex-col" style={{height: 'calc(100vh - 128px)'}}>
        <div className="text-center mb-4 flex-shrink-0">
            <div className="flex items-center justify-center relative">
                <h2 className="text-2xl font-bold text-slate-800 dark:text-slate-200 flex items-center justify-center gap-2">
                    <SparklesIcon className="w-6 h-6 text-green-500" />
                    AI Cooking Assistant
                </h2>
                {messages.length > 1 && (
                    <button 
                        onClick={handleClearChat}
                        className="absolute right-0 text-slate-500 dark:text-slate-400 hover:text-red-500 dark:hover:text-red-400 p-1 rounded-full transition-colors"
                        aria-label="Clear chat history"
                    >
                        <TrashIcon className="w-5 h-5" />
                    </button>
                )}
            </div>
            <p className="text-slate-500 dark:text-slate-400 mt-1 text-sm">
                Ask about cooking, ingredients, or nutrition!
            </p>
        </div>

        <div ref={chatContainerRef} className="flex-grow bg-white dark:bg-gray-800 p-4 rounded-lg border border-gray-200 dark:border-gray-700 overflow-y-auto space-y-4 scroll-smooth">
            {messages.map((msg, index) => (
                <div key={index} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                    <div className={`max-w-xs md:max-w-md lg:max-w-lg px-4 py-2 whitespace-pre-wrap ${msg.role === 'user' ? 'bg-green-600 text-white rounded-t-xl rounded-l-xl' : 'bg-gray-200 dark:bg-gray-700 text-slate-800 dark:text-slate-200 rounded-t-xl rounded-r-xl'}`}>
                       {msg.content}
                    </div>
                </div>
            ))}
             {isLoading && messages[messages.length - 1]?.role === 'model' && messages[messages.length - 1]?.content === '' && (
                <div className="flex justify-start">
                    <div className="bg-gray-200 dark:bg-gray-700 text-slate-800 dark:text-slate-200 px-4 py-2 rounded-t-xl rounded-r-xl flex items-center gap-2">
                        <span className="w-2 h-2 bg-slate-400 rounded-full animate-pulse [animation-delay:-0.3s]"></span>
                        <span className="w-2 h-2 bg-slate-400 rounded-full animate-pulse [animation-delay:-0.15s]"></span>
                        <span className="w-2 h-2 bg-slate-400 rounded-full animate-pulse"></span>
                    </div>
                </div>
            )}
             {error && (
                <div className="flex justify-start">
                    <div className="max-w-xs md:max-w-md lg:max-w-lg px-4 py-2 rounded-xl bg-red-100 dark:bg-red-900/50 text-red-700 dark:text-red-300">
                       {error}
                    </div>
                </div>
             )}
        </div>

        <div className="mt-4 flex-shrink-0">
            <div className="flex gap-2">
                <input
                    type="text"
                    value={inputValue}
                    onChange={(e) => setInputValue(e.target.value)}
                    onKeyDown={handleKeyPress}
                    placeholder={isLoading ? "Waiting for response..." : "Ask a question..."}
                    disabled={isLoading || !!error || !chat}
                    className="flex-grow bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 rounded-md px-4 py-3 focus:ring-2 focus:ring-green-500 focus:border-green-500 outline-none transition disabled:opacity-75 disabled:cursor-not-allowed"
                />
                <button
                    type="button"
                    onClick={handleSendMessage}
                    disabled={isLoading || !inputValue.trim() || !!error || !chat}
                    className="bg-green-600 text-white font-bold p-3 rounded-md hover:bg-green-700 transition-colors flex-shrink-0 disabled:bg-green-400 dark:disabled:bg-green-800 disabled:cursor-not-allowed"
                    aria-label="Send message"
                >
                    <SendIcon className="w-6 h-6" />
                </button>
            </div>
        </div>
    </div>
  );
};

export default Chatbot;