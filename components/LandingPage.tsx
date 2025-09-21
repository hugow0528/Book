
import React, { useState } from 'react';
import { CreateIcon } from './Icons';

interface LandingPageProps {
  onCreateBook: (text: string) => void;
}

export const LandingPage: React.FC<LandingPageProps> = ({ onCreateBook }) => {
  const [text, setText] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (text.trim().length > 0 && !isLoading) {
      setIsLoading(true);
      onCreateBook(text);
    }
  };

  return (
    <div className="flex flex-col items-center justify-center py-10">
      <div className="w-full max-w-4xl text-center">
        <h2 className="text-3xl md:text-4xl font-bold font-serif text-slate-900 mb-2">Bring Your Story to Life</h2>
        <p className="text-lg text-slate-600 mb-8">
          Paste your book, article, or any text below, and our AI will create beautiful illustrations for every section.
        </p>
        <form onSubmit={handleSubmit} className="w-full">
          <textarea
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="Once upon a time in a land far, far away..."
            className="w-full h-64 p-4 border-2 border-slate-200 rounded-lg shadow-sm focus:ring-2 focus:ring-sky-500 focus:border-sky-500 transition-shadow resize-none text-base"
            disabled={isLoading}
          />
          <button
            type="submit"
            disabled={!text.trim() || isLoading}
            className="mt-6 inline-flex items-center gap-3 px-8 py-3 bg-sky-500 text-white font-semibold rounded-full shadow-lg hover:bg-sky-600 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-sky-500 transition-all transform hover:scale-105 disabled:bg-slate-300 disabled:cursor-not-allowed disabled:transform-none"
          >
            <CreateIcon className="w-6 h-6" />
            {isLoading ? 'Processing...' : 'Create Illustrated Story'}
          </button>
        </form>
      </div>
    </div>
  );
};
