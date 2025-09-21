
import { TEXT_SECTION_MAX_LENGTH } from '../constants';

export const splitTextIntoSections = (text: string): string[] => {
  const sections: string[] = [];
  let remainingText = text.trim();

  // Regex for sentence endings in English and Chinese
  const sentenceEndRegex = /([.!?。！？]\s*)/g;

  while (remainingText.length > 0) {
    if (remainingText.length <= TEXT_SECTION_MAX_LENGTH) {
      sections.push(remainingText);
      break;
    }

    let chunk = remainingText.substring(0, TEXT_SECTION_MAX_LENGTH);
    let lastPunctuationIndex = -1;

    // Find the last sentence-ending punctuation in the chunk
    const matches = [...chunk.matchAll(sentenceEndRegex)];
    if (matches.length > 0) {
        const lastMatch = matches[matches.length - 1];
        lastPunctuationIndex = (lastMatch.index || 0) + lastMatch[0].length;
    }

    if (lastPunctuationIndex > TEXT_SECTION_MAX_LENGTH / 2) {
      // If a good split point is found, use it
      sections.push(chunk.substring(0, lastPunctuationIndex).trim());
      remainingText = remainingText.substring(lastPunctuationIndex).trim();
    } else {
      // Otherwise, find the last space
      const lastSpaceIndex = chunk.lastIndexOf(' ');
      if (lastSpaceIndex > TEXT_SECTION_MAX_LENGTH / 2) {
        sections.push(chunk.substring(0, lastSpaceIndex).trim());
        remainingText = remainingText.substring(lastSpaceIndex).trim();
      } else {
        // If no good split points, force a split at the max length
        sections.push(chunk.trim());
        remainingText = remainingText.substring(TEXT_SECTION_MAX_LENGTH).trim();
      }
    }
  }

  return sections.filter(s => s.length > 0);
};
