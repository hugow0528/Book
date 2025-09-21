
import React from 'react';
import { SpinnerIcon } from './Icons';

interface LoaderProps {
  message: string;
  progress: { current: number; total: number };
}

export const Loader: React.FC<LoaderProps> = ({ message, progress }) => {
  const percentage = progress.total > 0 ? Math.round((progress.current / progress.total) * 100) : 0;

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center">
      <div className="bg-white rounded-xl shadow-2xl p-8 max-w-sm w-full text-center">
        <SpinnerIcon className="w-12 h-12 text-sky-500 mx-auto mb-4" />
        <p className="text-lg font-semibold text-slate-800 mb-2">{message}</p>
        <p className="text-sm text-slate-500 mb-4">
          Please keep this window open. Progress is saved automatically.
        </p>
        <div className="w-full bg-slate-200 rounded-full h-2.5">
          <div
            className="bg-sky-500 h-2.5 rounded-full transition-all duration-300"
            style={{ width: `${percentage}%` }}
          ></div>
        </div>
        <p className="mt-2 text-sm font-medium text-slate-600">
          {progress.current} / {progress.total} images generated ({percentage}%)
        </p>
      </div>
    </div>
  );
};
