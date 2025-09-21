import { useState, useCallback, useEffect } from 'react';
import type { Book, BookSection } from '../types';
import { LOCAL_STORAGE_KEYS, GENERATION_CONCURRENCY_LIMIT } from '../constants';
import { splitTextIntoSections } from '../services/textProcessor';
import { generateImageForSection } from '../services/geminiService';

export const useBookManager = () => {
  const [books, setBooks] = useState<Book[]>([]);
  const [isGenerating, setIsGenerating] = useState(false);
  const [generationProgress, setGenerationProgress] = useState({ current: 0, total: 0 });

  useEffect(() => {
    try {
      const storedBooks = localStorage.getItem(LOCAL_STORAGE_KEYS.BOOK_HISTORY);
      if (storedBooks) {
        setBooks(JSON.parse(storedBooks));
      }
    } catch (error) {
      console.error("Failed to load books from local storage:", error);
      setBooks([]);
    }
  }, []);

  const saveBooks = useCallback((updatedBooks: Book[]) => {
    setBooks(updatedBooks);
    localStorage.setItem(LOCAL_STORAGE_KEYS.BOOK_HISTORY, JSON.stringify(updatedBooks));
  }, []);

  const updateBook = useCallback((bookId: string, updatedSections: BookSection[]) => {
    const updatedBooks = books.map(book =>
      book.id === bookId ? { ...book, sections: updatedSections } : book
    );
    saveBooks(updatedBooks);
    return updatedBooks.find(b => b.id === bookId);
  }, [books, saveBooks]);

  const processGenerationQueue = useCallback(async (bookId: string) => {
    let currentBook = books.find(b => b.id === bookId);
    if (!currentBook) return;

    const sectionsToProcess = currentBook.sections.filter(s => s.status === 'pending');
    if (sectionsToProcess.length === 0) {
      setIsGenerating(false);
      return;
    }

    setIsGenerating(true);
    const total = currentBook.sections.filter(s => s.image === null).length;
    let completed = currentBook.sections.filter(s => s.status === 'done').length;
    setGenerationProgress({ current: completed, total: completed + total });
    
    let queue = [...sectionsToProcess];

    while (queue.length > 0) {
      const batch = queue.splice(0, GENERATION_CONCURRENCY_LIMIT);

      const batchPromises = batch.map(async (section) => {
        try {
          // Mark as generating
          currentBook = books.find(b => b.id === bookId)!;
          const sectionsWithGenerating = currentBook.sections.map(s => s.id === section.id ? { ...s, status: 'generating' as const } : s);
          updateBook(bookId, sectionsWithGenerating);
          
          const image = await generateImageForSection(section.text);
          return { ...section, image, status: 'done' as const };
        } catch (error) {
          console.error(`Failed to generate image for section ${section.id}:`, error);
          return { ...section, status: 'error' as const };
        }
      });
      
      const results = await Promise.all(batchPromises);
      
      currentBook = books.find(b => b.id === bookId)!;
      const newSections = currentBook.sections.map(s => {
        const result = results.find(r => r.id === s.id);
        return result || s;
      });

      updateBook(bookId, newSections);
      
      completed += results.filter(r => r.status === 'done').length;
      setGenerationProgress(prev => ({ ...prev, current: completed }));
    }
    
    setIsGenerating(false);
  }, [books, updateBook]);

  const startGeneration = useCallback(async (text: string): Promise<Book | null> => {
    const sections = splitTextIntoSections(text);
    // FIX: `sections[0]` is a string, so we should not access `.text` on it.
    const firstWords = sections[0]?.split(' ').slice(0, 5).join(' ') || 'Untitled Story';

    const newBook: Book = {
      id: `book-${Date.now()}`,
      title: firstWords,
      createdAt: new Date().toISOString(),
      sections: sections.map((secText, index) => ({
        id: `section-${Date.now()}-${index}`,
        text: secText,
        image: null,
        status: 'pending',
      })),
    };

    saveBooks([...books, newBook]);
    // Use a timeout to ensure state has updated before processing
    setTimeout(() => processGenerationQueue(newBook.id), 100);

    return newBook;
  }, [books, saveBooks, processGenerationQueue]);
  
  const resumeGeneration = useCallback(() => {
    const bookWithPending = books.find(b => b.sections.some(s => s.status === 'pending' || s.status === 'generating'));
    if (bookWithPending && !isGenerating) {
        console.log(`Resuming generation for book: ${bookWithPending.title}`);
        processGenerationQueue(bookWithPending.id);
    }
  }, [books, isGenerating, processGenerationQueue]);

  const regenerateImage = useCallback(async (bookId: string, sectionId: string): Promise<Book | null> => {
    const book = books.find(b => b.id === bookId);
    if (!book) return null;

    const section = book.sections.find(s => s.id === sectionId);
    if (!section) return null;
    
    // Mark as generating
    const sectionsWithGenerating = book.sections.map(s => s.id === sectionId ? { ...s, status: 'generating' as const } : s);
    updateBook(bookId, sectionsWithGenerating);

    try {
      const image = await generateImageForSection(section.text);
      const updatedSections = book.sections.map(s =>
        s.id === sectionId ? { ...s, image, status: 'done' as const } : s
      );
      return updateBook(bookId, updatedSections) || null;
    } catch (error) {
      console.error(`Failed to regenerate image for section ${sectionId}:`, error);
      const sectionsWithError = book.sections.map(s => s.id === sectionId ? { ...s, status: 'error' as const } : s);
      updateBook(bookId, sectionsWithError);
      return null;
    }
  }, [books, updateBook]);

  const deleteBook = useCallback((bookId: string) => {
    const updatedBooks = books.filter(book => book.id !== bookId);
    saveBooks(updatedBooks);
  }, [books, saveBooks]);

  return {
    books,
    isGenerating,
    generationProgress,
    startGeneration,
    deleteBook,
    regenerateImage,
    resumeGeneration
  };
};