
import { ResumeSchema, WorkExperience } from '../types';

/**
 * Validation Service - Data Hygiene Layer
 * Ensures extracted data adheres to strict standards and removes hallucinations.
 */

const MAX_FUTURE_YEAR = new Date().getFullYear() + 5;
const MIN_VALID_YEAR = 1970;

export const ValidationService = {
  
  validateResume: (data: ResumeSchema): ResumeSchema => {
    const cleanData = { ...data };

    // 1. Sanitize Personal Info
    if (cleanData.email && !cleanData.email.includes('@')) cleanData.email = '';
    
    // 2. Validate Education Years (Anti-Hallucination)
    cleanData.highSchoolGraduationYear = validateYear(cleanData.highSchoolGraduationYear);
    cleanData.ugGraduationYear = validateYear(cleanData.ugGraduationYear);
    cleanData.pgGraduationYear = validateYear(cleanData.pgGraduationYear);

    // 3. Normalize GPA/Percentage
    cleanData.highSchoolGpaOrPercentage = normalizeScore(cleanData.highSchoolGpaOrPercentage);
    cleanData.ugCollegeGpaOrPercentage = normalizeScore(cleanData.ugCollegeGpaOrPercentage);

    // 4. Clean Arrays
    cleanData.skills = cleanArray(cleanData.skills);
    cleanData.certifications = cleanArray(cleanData.certifications);
    cleanData.achievements = cleanArray(cleanData.achievements);

    // 5. Calculate Confidence Score
    cleanData.confidenceScore = calculateConfidence(cleanData);

    return cleanData;
  },
};

// --- Helper Functions ---

const validateYear = (yearStr: string): string => {
  if (!yearStr) return "";
  // Extract 4 digit year
  const match = yearStr.match(/\b(19|20)\d{2}\b/);
  if (!match) return "";
  const year = parseInt(match[0]);
  if (year < MIN_VALID_YEAR || year > MAX_FUTURE_YEAR) return ""; // Reject impossible dates
  return match[0];
};

const normalizeScore = (score: string): string => {
  if (!score) return "";
  // If just a number, leave it. If percentage, ensure format.
  if (score.includes('%')) return score.replace(/\s/g, '');
  return score.trim();
};

const cleanArray = (arr: string[]): string[] => {
  if (!Array.isArray(arr)) return [];
  return arr
    .map(item => item.trim())
    .filter(item => item.length > 2 && item.toLowerCase() !== 'n/a' && item.toLowerCase() !== 'none');
};

const calculateConfidence = (data: ResumeSchema): number => {
  let score = 0;
  let checks = 0;

  // Key fields present?
  const criticalFields = [data.name, data.email, data.phoneNumber, data.ugCollegeName];
  criticalFields.forEach(f => {
    checks += 20;
    if (f && f.length > 2) score += 20;
  });

  // Sections present?
  checks += 10;
  if (data.workExperience.length > 0) score += 10;

  checks += 10;
  if (data.skills && data.skills.length > 0) score += 10;

  return Math.min(100, Math.round((score / checks) * 100));
};