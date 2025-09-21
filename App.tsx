
import React, { useState, useEffect, useCallback } from 'react';
import { LandingPage } from './components/LandingPage';
import { ReadingView } from './components/ReadingView';
import { HistoryView } from './components/HistoryView';
import { useBookManager } from './hooks/useBookManager';
import type { Book } from './types';
import { Loader } from './components/Loader';
import { Header } from './components/Header';
import { Notification } from './components/Notification';

type View = 'landing' | 'reading' | 'history';

const App: React.FC = () => {
  const [currentView, setCurrentView] = useState<View>('landing');
  const [activeBook, setActiveBook] = useState<Book | null>(null);
  const [notification, setNotification] = useState<string | null>(null);

  const { 
    isGenerating, 
    generationProgress, 
    books, 
    startGeneration, 
    deleteBook, 
    regenerateImage,
    resumeGeneration
  } = useBookManager();
  
  useEffect(() => {
    resumeGeneration();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleShowNotification = (message: string) => {
    setNotification(message);
    setTimeout(() => setNotification(null), 3000);
  };

  const handleCreateBook = useCallback(async (text: string) => {
    const newBook = await startGeneration(text);
    if (newBook) {
      setActiveBook(newBook);
      setCurrentView('reading');
    } else {
      handleShowNotification('Error starting book generation.');
    }
  }, [startGeneration]);

  const handleSelectBook = useCallback((bookId: string) => {
    const book = books.find(b => b.id === bookId);
    if (book) {
      setActiveBook(book);
      setCurrentView('reading');
    }
  }, [books]);
  
  const handleGoToHistory = useCallback(() => {
    setActiveBook(null);
    setCurrentView('history');
  }, []);

  const handleGoHome = useCallback(() => {
    setActiveBook(null);
    setCurrentView('landing');
  }, []);

  const handleRegenerate = async (bookId: string, sectionId: string) => {
    handleShowNotification('Regenerating image...');
    const updatedBook = await regenerateImage(bookId, sectionId);
    if (updatedBook) {
      setActiveBook(updatedBook);
      handleShowNotification('Image regenerated successfully!');
    } else {
      handleShowNotification('Failed to regenerate image.');
    }
  };

  const currentBook = activeBook ? books.find(b => b.id === activeBook.id) || activeBook : null;

  const renderContent = () => {
    switch (currentView) {
      case 'history':
        return <HistoryView books={books} onSelectBook={handleSelectBook} onDeleteBook={deleteBook} />;
      case 'reading':
        if (currentBook) {
          return <ReadingView book={currentBook} onRegenerate={handleRegenerate} onShowNotification={handleShowNotification} />;
        }
        return <LandingPage onCreateBook={handleCreateBook} />;
      case 'landing':
      default:
        return <LandingPage onCreateBook={handleCreateBook} />;
    }
  };

  return (
    <div className="bg-slate-50 min-h-screen text-slate-800 font-sans">
      <Header onGoHome={handleGoHome} onGoToHistory={handleGoToHistory} />
      <main className="container mx-auto p-4 md:p-6 lg:p-8">
        {renderContent()}
      </main>
      {isGenerating && (
        <Loader 
          message="Generating your illustrated story..." 
          progress={generationProgress} 
        />
      )}
      {notification && <Notification message={notification} />}
    </div>
  );
};

export default App;
