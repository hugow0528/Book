
import React from 'react';
import type { Book } from '../types';
import { DeleteIcon, OpenIcon, CalendarIcon } from './Icons';

interface HistoryViewProps {
  books: Book[];
  onSelectBook: (bookId: string) => void;
  onDeleteBook: (bookId: string) => void;
}

const BookCard: React.FC<{book: Book, onSelect: () => void, onDelete: () => void}> = ({ book, onSelect, onDelete }) => {
    const firstImage = book.sections.find(s => s.image)?.image || `https://picsum.photos/seed/${book.id}/400/300`;

    const handleDelete = (e: React.MouseEvent) => {
        e.stopPropagation();
        if (window.confirm(`Are you sure you want to delete "${book.title}"?`)) {
            onDelete();
        }
    };
    
    return (
        <div className="bg-white rounded-lg shadow-md border border-slate-200 overflow-hidden group transition-all hover:shadow-xl hover:-translate-y-1">
            <div className="relative aspect-video overflow-hidden">
                <img src={firstImage} alt={book.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" />
                <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent"></div>
            </div>
            <div className="p-4">
                <h3 className="font-bold font-serif text-lg truncate text-slate-800">{book.title}</h3>
                <div className="flex items-center gap-2 text-sm text-slate-500 mt-1">
                  <CalendarIcon className="w-4 h-4" />
                  <span>{new Date(book.createdAt).toLocaleDateString()}</span>
                </div>
                <div className="flex items-center justify-end gap-2 mt-4">
                     <button onClick={handleDelete} className="p-2 rounded-full text-slate-500 hover:bg-red-100 hover:text-red-600 transition-colors">
                        <DeleteIcon className="w-5 h-5"/>
                    </button>
                    <button onClick={onSelect} className="flex items-center gap-2 px-4 py-2 bg-sky-500 text-white font-semibold rounded-full hover:bg-sky-600 transition-colors">
                        <OpenIcon className="w-5 h-5"/>
                        Open
                    </button>
                </div>
            </div>
        </div>
    )
};


export const HistoryView: React.FC<HistoryViewProps> = ({ books, onSelectBook, onDeleteBook }) => {
  return (
    <div className="max-w-7xl mx-auto">
      <h2 className="text-3xl font-bold font-serif mb-6 text-slate-900">Your Library</h2>
      {books.length === 0 ? (
        <div className="text-center py-16 bg-white rounded-lg shadow-md border border-slate-200">
          <p className="text-slate-500">You haven't created any illustrated stories yet.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {books.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()).map(book => (
            <BookCard 
                key={book.id} 
                book={book} 
                onSelect={() => onSelectBook(book.id)} 
                onDelete={() => onDeleteBook(book.id)} 
            />
          ))}
        </div>
      )}
    </div>
  );
};
