
import React from 'react';
import { BookIcon, HistoryIcon } from './Icons';

interface HeaderProps {
    onGoHome: () => void;
    onGoToHistory: () => void;
}

export const Header: React.FC<HeaderProps> = ({ onGoHome, onGoToHistory }) => {
    return (
        <header className="bg-white/80 backdrop-blur-md sticky top-0 z-40 border-b border-slate-200">
            <div className="container mx-auto px-4 md:px-6 lg:px-8">
                <div className="flex items-center justify-between h-16">
                    <div 
                        className="flex items-center gap-2 cursor-pointer group"
                        onClick={onGoHome}
                    >
                        <BookIcon className="w-8 h-8 text-sky-500 group-hover:text-sky-600 transition-colors" />
                        <h1 className="text-xl md:text-2xl font-bold text-slate-800 font-serif group-hover:text-sky-600 transition-colors">
                            AI Story Illustrator
                        </h1>
                    </div>
                    <nav className="flex items-center gap-4">
                        <button
                            onClick={onGoToHistory}
                            className="flex items-center gap-2 text-slate-600 hover:text-sky-500 transition-colors font-medium"
                        >
                            <HistoryIcon className="w-5 h-5" />
                            <span className="hidden sm:inline">History</span>
                        </button>
                    </nav>
                </div>
            </div>
        </header>
    );
};
