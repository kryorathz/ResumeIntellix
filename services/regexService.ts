
/**
 * Regex Service - Rule-Based Extraction Layer
 * Serves as a fallback and validation layer for AI extraction.
 */

// Common Regex Patterns
const PATTERNS = {
  email: /[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/g,
  phone: /(\+\d{1,3}[-.\s]?)?\(?\d{3}\)?[-.\s]?\d{3}[-.\s]?\d{4}/g,
  // Detects GPA like 3.5/4.0, 8.5/10, or 85%
  gpa: /(\b\d{1}\.\d{1,2}\s*\/\s*\d{1,2}(\.\d{1})?)|(\b\d{2,3}\s?%)/g,
  year: /\b(19|20)\d{2}\b/g,
};

export const RegexService = {
  extractEmail: (text: string): string | null => {
    const matches = text.match(PATTERNS.email);
    return matches ? matches[0] : null;
  },

  extractPhone: (text: string): string | null => {
    const matches = text.match(PATTERNS.phone);
    // Return the longest match as it's likely the most complete number
    return matches ? matches.reduce((a, b) => a.length > b.length ? a : b) : null;
  },

  extractGPA: (text: string): string[] => {
    const matches = text.match(PATTERNS.gpa);
    return matches ? matches : [];
  },

  /**
   * Cleans text by removing excessive newlines and special characters
   */
  cleanText: (text: string): string => {
    return text
      .replace(/[\r\n]+/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();
  }
};