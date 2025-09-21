import React, { useState, useMemo } from 'react';
import type { Book } from '../types';
import { exportAsPDF, exportAsMarkdown, exportAsHTML } from '../services/exporter';
import { LeftArrowIcon, RightArrowIcon, RegenerateIcon, DownloadIcon, PDFIcon, MarkdownIcon, HTMLIcon, SpinnerIcon } from './Icons';

interface ReadingViewProps {
  book: Book;
  onRegenerate: (bookId: string, sectionId: string) => void;
  onShowNotification: (message: string) => void;
}

export const ReadingView: React.FC<ReadingViewProps> = ({ book, onRegenerate, onShowNotification }) => {
  const [currentPage, setCurrentPage] = useState(0);
  const [isExporting, setIsExporting] = useState(false);
  const [isMenuOpen, setMenuOpen] = useState(false);

  const currentSection = useMemo(() => book.sections[currentPage], [book, currentPage]);

  const goToNextPage = () => {
    if (currentPage < book.sections.length - 1) {
      setCurrentPage(currentPage + 1);
    }
  };

  const goToPrevPage = () => {
    if (currentPage > 0) {
      setCurrentPage(currentPage - 1);
    }
  };
  
  const handleRegenerateClick = () => {
    if (currentSection.status !== 'generating') {
        onRegenerate(book.id, currentSection.id);
    }
  };

  const handleExport = async (format: 'pdf' | 'md' | 'html') => {
    setIsExporting(true);
    setMenuOpen(false);
    onShowNotification(`Exporting as ${format.toUpperCase()}...`);
    try {
      if (format === 'pdf') await exportAsPDF(book);
      if (format === 'md') exportAsMarkdown(book);
      if (format === 'html') exportAsHTML(book);
      onShowNotification(`Successfully exported as ${format.toUpperCase()}!`);
    } catch (error) {
      console.error('Export failed:', error);
      onShowNotification('Export failed. Please try again.');
    } finally {
      setIsExporting(false);
    }
  };

  const ImageDisplay: React.FC = () => {
    if (currentSection.status === 'generating' || currentSection.status === 'pending') {
      return (
        <div className="w-full h-full bg-slate-200 rounded-lg flex items-center justify-center animate-pulse">
            <SpinnerIcon className="w-12 h-12 text-slate-400" />
        </div>
      );
    }
    if (currentSection.image) {
      return (
        <img
          src={currentSection.image}
          alt={`Illustration for section ${currentPage + 1}`}
          className="w-full h-full object-cover rounded-lg shadow-lg"
        />
      );
    }
    return (
      <div className="w-full h-full bg-slate-200 rounded-lg flex items-center justify-center">
        <span className="text-slate-500">Image not available</span>
      </div>
    );
  };

  return (
    <div className="w-full max-w-7xl mx-auto">
      <div className="flex flex-col lg:flex-row gap-8 bg-white p-4 sm:p-6 lg:p-8 rounded-2xl shadow-xl border border-slate-200">
        {/* Image Panel */}
        <div className="lg:w-1/2 aspect-square lg:aspect-auto lg:h-[75vh] flex-shrink-0 relative">
          <ImageDisplay />
           <button 
                onClick={handleRegenerateClick} 
                disabled={currentSection.status === 'generating'}
                className="absolute bottom-4 right-4 bg-white/70 backdrop-blur-sm text-slate-700 p-2 rounded-full hover:bg-white hover:text-sky-500 transition-all shadow-md disabled:opacity-50 disabled:cursor-not-allowed">
              <RegenerateIcon className="w-6 h-6" />
            </button>
        </div>

        {/* Text and Controls Panel */}
        <div className="lg:w-1/2 flex flex-col">
          <div className="flex-grow overflow-y-auto pr-2 lg:h-[calc(75vh-80px)]">
            <h3 className="text-2xl font-serif font-bold mb-4 text-slate-800">{book.title}</h3>
            <p className="text-slate-600 leading-relaxed whitespace-pre-wrap font-serif text-lg">
              {currentSection.text}
            </p>
          </div>

          {/* Controls */}
          <div className="flex items-center justify-between pt-4 border-t border-slate-200 mt-4">
            <div className="relative">
              <button onClick={() => setMenuOpen(!isMenuOpen)} disabled={isExporting} className="flex items-center gap-2 px-4 py-2 bg-slate-100 text-slate-700 font-semibold rounded-full hover:bg-slate-200 transition-colors">
                {isExporting ? <SpinnerIcon className="w-5 h-5"/> : <DownloadIcon className="w-5 h-5" />}
                Export
              </button>
              {isMenuOpen && (
                 <div className="absolute bottom-full mb-2 w-48 bg-white rounded-lg shadow-2xl border border-slate-200 z-10">
                    <button onClick={() => handleExport('pdf')} className="w-full text-left flex items-center gap-3 px-4 py-2 hover:bg-slate-100 transition-colors"><PDFIcon className="w-5 h-5 text-red-500"/> Export as PDF</button>
                    <button onClick={() => handleExport('md')} className="w-full text-left flex items-center gap-3 px-4 py-2 hover:bg-slate-100 transition-colors"><MarkdownIcon className="w-5 h-5 text-slate-600"/> Export as MD</button>
                    <button onClick={() => handleExport('html')} className="w-full text-left flex items-center gap-3 px-4 py-2 hover:bg-slate-100 transition-colors"><HTMLIcon className="w-5 h-5 text-blue-500"/> Export as HTML</button>
                 </div>
              )}
            </div>

            <div className="flex items-center gap-4">
              <button onClick={goToPrevPage} disabled={currentPage === 0} className="p-2 rounded-full bg-slate-100 hover:bg-slate-200 disabled:opacity-50 disabled:cursor-not-allowed">
                <LeftArrowIcon className="w-6 h-6" />
              </button>
              <span className="font-medium text-slate-600 tabular-nums">
                Page {currentPage + 1} of {book.sections.length}
              </span>
              <button onClick={goToNextPage} disabled={currentPage === book.sections.length - 1} className="p-2 rounded-full bg-slate-100 hover:bg-slate-200 disabled:opacity-50 disabled:cursor-not-allowed">
                <RightArrowIcon className="w-6 h-6" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};