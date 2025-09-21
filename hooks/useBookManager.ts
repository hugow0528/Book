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
        const loadedBooks: Book[] = JSON.parse(storedBooks);
        // Reset any 'generating' states from an interrupted session to allow resumption
        const cleanBooks = loadedBooks.map(book => ({
            ...book,
            sections: book.sections.map(section => ({
                ...section,
                status: section.status === 'generating' ? ('pending' as const) : section.status,
            })),
        }));
        setBooks(cleanBooks);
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

  const processGenerationQueue = useCallback(async (bookId: string) => {
    const currentBook = books.find(b => b.id === bookId);
    if (!currentBook) return;

    const sectionsToProcess = currentBook.sections.filter(s => s.status === 'pending');
    if (sectionsToProcess.length === 0) {
      if (!currentBook.sections.some(s => s.status === 'generating')) {
        setIsGenerating(false);
      }
      return;
    }

    setIsGenerating(true);
    const total = currentBook.sections.length;
    let completed = currentBook.sections.filter(s => s.status === 'done').length;
    setGenerationProgress({ current: completed, total: total });
    
    let queue = [...sectionsToProcess];

    while (queue.length > 0) {
      const batch = queue.splice(0, GENERATION_CONCURRENCY_LIMIT);
      const batchIds = batch.map(s => s.id);

      // Mark batch as 'generating' in a single state update to avoid race conditions
      setBooks(currentBooks =>
        currentBooks.map(b =>
          b.id === bookId
            ? {
                ...b,
                sections: b.sections.map(s =>
                  batchIds.includes(s.id) ? { ...s, status: 'generating' as const } : s
                ),
              }
            : b
        )
      );

      const results = await Promise.all(
        batch.map(async section => {
          try {
            const image = await generateImageForSection(section.text);
            return { sectionId: section.id, image, status: 'done' as const };
          } catch (error) {
            console.error(`Failed to generate image for section ${section.id}:`, error);
            return { sectionId: section.id, image: null, status: 'error' as const };
          }
        })
      );

      // Update batch with results using a functional update to get the latest state
      let newCompletedCount = 0;
      setBooks(currentBooks => {
        const updatedBooks = currentBooks.map(b => {
          if (b.id === bookId) {
            const updatedBook = {
              ...b,
              sections: b.sections.map(s => {
                const result = results.find(r => r.sectionId === s.id);
                return result ? { ...s, image: result.image, status: result.status } : s;
              }),
            };
            newCompletedCount = updatedBook.sections.filter(s => s.status === 'done').length;
            return updatedBook;
          }
          return b;
        });
        localStorage.setItem(LOCAL_STORAGE_KEYS.BOOK_HISTORY, JSON.stringify(updatedBooks));
        return updatedBooks;
      });
      
      setGenerationProgress({ current: newCompletedCount, total: total });
    }
    
    setIsGenerating(false);
  }, [books]);

  const startGeneration = useCallback(async (text: string): Promise<Book | null> => {
    const sections = splitTextIntoSections(text);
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
    const bookWithPending = books.find(b => b.sections.some(s => s.status === 'pending'));
    if (bookWithPending && !isGenerating) {
        console.log(`Resuming generation for book: ${bookWithPending.title}`);
        processGenerationQueue(bookWithPending.id);
    }
  }, [books, isGenerating, processGenerationQueue]);

  const regenerateImage = useCallback(async (bookId: string, sectionId: string): Promise<Book | null> => {
    const currentBook = books.find(b => b.id === bookId);
    if (!currentBook) return null;

    const section = currentBook.sections.find(s => s.id === sectionId);
    if (!section) return null;
    
    // Mark as generating
    setBooks(currentBooks => currentBooks.map(b => b.id === bookId ? { ...b, sections: b.sections.map(s => s.id === sectionId ? { ...s, image: null, status: 'generating' as const } : s) } : b));

    try {
      const image = await generateImageForSection(section.text);
      let updatedBook: Book | null = null;
      setBooks(currentBooks => {
        const newBooks = currentBooks.map(b => {
          if (b.id === bookId) {
            const newB = { ...b, sections: b.sections.map(s => s.id === sectionId ? { ...s, image, status: 'done' as const } : s) };
            updatedBook = newB;
            return newB;
          }
          return b;
        });
        localStorage.setItem(LOCAL_STORAGE_KEYS.BOOK_HISTORY, JSON.stringify(newBooks));
        return newBooks;
      });
      return updatedBook;
    } catch (error) {
      console.error(`Failed to regenerate image for section ${sectionId}:`, error);
      setBooks(currentBooks => currentBooks.map(b => b.id === bookId ? { ...b, sections: b.sections.map(s => s.id === sectionId ? { ...s, status: 'error' as const } : s) } : b));
      return null;
    }
  }, [books]);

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
