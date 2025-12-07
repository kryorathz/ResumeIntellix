
import { GoogleGenAI, Type } from "@google/genai";
import { ResumeSchema } from '../types';
import { RegexService } from './regexService';
import { ValidationService } from './validationService';

const MODEL_NAME = "gemini-2.5-flash";

// --- 1. Define the Exact Default Template ---
// This ensures the output JSON structure matches the user's requirement exactly,
// even if the AI returns partial data.
const DEFAULT_RESUME_STATE: ResumeSchema = {
  name: "",
  email: "",
  phoneNumber: "",
  highSchoolName: "",
  highSchoolAddress: "",
  highSchoolGpaOrPercentage: "",
  highSchoolGpaScale: "",
  highSchoolBoard: "",
  highSchoolGraduationYear: "",
  ugCollegeName: "",
  ugCollegeAddress: "",
  ugCollegeGpaOrPercentage: "",
  ugCollegeGpaScale: "",
  ugUniversity: "",
  ugGraduationYear: "",
  ugDegree: "",
  ugMajor: "",
  pgCollegeName: "",
  pgCollegeAddress: "",
  pgCollegeGpaOrPercentage: "",
  pgCollegeGpaScale: "",
  pgUniversity: "",
  pgGraduationYear: "",
  pgDegree: "",
  pgMajor: "",
  certifications: [],
  extraCurricularActivities: [],
  workExperience: [],
  researchPublications: [],
  testScores: {
    sat: "",
    act: "",
    gre: "",
    gmat: "",
    toefl: "",
    ielts: ""
  },
  achievements: [],
  // Optional UI fields
  skills: [],
  domain: "",
  fitScore: 0,
  summary: "",
  highlights: [],
  totalExperienceYears: 0,
  confidenceScore: 0
};

const getAI = () => {
  const apiKey = process.env.API_KEY;
  if (!apiKey) throw new Error("API Key not found in process.env");
  return new GoogleGenAI({ apiKey });
};

const fileToGenerativePart = async (file: File): Promise<{ inlineData: { data: string; mimeType: string } }> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => {
      const base64String = (reader.result as string).split(',')[1];
      resolve({
        inlineData: {
          data: base64String,
          mimeType: file.type,
        },
      });
    };
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
};

const extractStructuredData = async (ai: GoogleGenAI, filePart: any): Promise<ResumeSchema> => {
  const prompt = `
    You are an elite Resume Parsing AI acting as a Senior Technical Recruiter.
    Analyze this resume and extract data into the strictly defined JSON schema.

    CRITICAL INSTRUCTIONS:
    1. **Format**: Return JSON strictly matching the schema.
    2. **Missing Data**: If a field is not found, return an empty string "" or empty array []. Do NOT use null.
    3. **Indian Context**: Pay close attention to HS (12th), UG, and PG details common in Indian resumes.
    4. **Executive Summary**: Generate a "summary" field (approx 50-80 words) that describes the candidate's core strengths, experience level, and key domains.
    5. **Highlights**: Extract 3-5 short, punchy bullet points as "highlights" representing their biggest achievements or skills.
    6. **Total Experience**: Calculate "totalExperienceYears" as a number (e.g., 2.5).
    7. **Domain**: Classify the candidate into a domain (e.g., "Full Stack Developer", "Data Scientist", "DevOps Engineer").
    8. **Fit Score**: Estimate a generic "fitScore" (0-100) based on resume completeness and quality.
  `;

  // Define schema to match the requested JSON structure explicitly
  const responseSchema = {
    type: Type.OBJECT,
    properties: {
      name: { type: Type.STRING },
      email: { type: Type.STRING },
      phoneNumber: { type: Type.STRING },
      
      highSchoolName: { type: Type.STRING },
      highSchoolAddress: { type: Type.STRING },
      highSchoolGpaOrPercentage: { type: Type.STRING },
      highSchoolGpaScale: { type: Type.STRING },
      highSchoolBoard: { type: Type.STRING },
      highSchoolGraduationYear: { type: Type.STRING },
      
      ugCollegeName: { type: Type.STRING },
      ugCollegeAddress: { type: Type.STRING },
      ugCollegeGpaOrPercentage: { type: Type.STRING },
      ugCollegeGpaScale: { type: Type.STRING },
      ugUniversity: { type: Type.STRING },
      ugGraduationYear: { type: Type.STRING },
      ugDegree: { type: Type.STRING },
      ugMajor: { type: Type.STRING },
      
      pgCollegeName: { type: Type.STRING },
      pgCollegeAddress: { type: Type.STRING },
      pgCollegeGpaOrPercentage: { type: Type.STRING },
      pgCollegeGpaScale: { type: Type.STRING },
      pgUniversity: { type: Type.STRING },
      pgGraduationYear: { type: Type.STRING },
      pgDegree: { type: Type.STRING },
      pgMajor: { type: Type.STRING },

      certifications: { type: Type.ARRAY, items: { type: Type.STRING } },
      extraCurricularActivities: { type: Type.ARRAY, items: { type: Type.STRING } },
      
      workExperience: {
        type: Type.ARRAY,
        items: {
          type: Type.OBJECT,
          properties: {
            company: { type: Type.STRING },
            role: { type: Type.STRING },
            duration: { type: Type.STRING },
            description: { type: Type.STRING },
          },
        },
      },
      
      researchPublications: { type: Type.ARRAY, items: { type: Type.STRING } },
      
      testScores: {
        type: Type.OBJECT,
        properties: {
          sat: { type: Type.STRING },
          act: { type: Type.STRING },
          gre: { type: Type.STRING },
          gmat: { type: Type.STRING },
          toefl: { type: Type.STRING },
          ielts: { type: Type.STRING },
        },
      },
      
      achievements: { type: Type.ARRAY, items: { type: Type.STRING } },
      
      // UI Extras
      skills: { type: Type.ARRAY, items: { type: Type.STRING } },
      domain: { type: Type.STRING },
      fitScore: { type: Type.NUMBER },
      summary: { type: Type.STRING },
      highlights: { type: Type.ARRAY, items: { type: Type.STRING } },
      totalExperienceYears: { type: Type.NUMBER },
    },
  };

  const response = await ai.models.generateContent({
    model: MODEL_NAME,
    contents: {
      role: 'user',
      parts: [filePart, { text: prompt }]
    },
    config: {
      responseMimeType: "application/json",
      responseSchema: responseSchema,
      temperature: 0,
    },
  });

  const text = response.text;
  if (!text) throw new Error("AI returned empty response");
  
  const rawData = JSON.parse(text);

  // MERGE WITH DEFAULT TEMPLATE to ensure exact structure
  // This guarantees keys like "pgCollegeName": "" exist even if AI missed them
  const mergedData: ResumeSchema = {
      ...DEFAULT_RESUME_STATE,
      ...rawData,
      testScores: {
          ...DEFAULT_RESUME_STATE.testScores,
          ...(rawData.testScores || {})
      }
  };

  return mergedData;
};

const extractRawText = async (ai: GoogleGenAI, filePart: any): Promise<string> => {
    const response = await ai.models.generateContent({
        model: MODEL_NAME,
        contents: {
            role: 'user',
            parts: [filePart, { text: "Extract all text verbatim." }]
        }
    });
    return response.text || "";
}

export const parseResumeWithGemini = async (file: File, updateStatus?: (status: string) => void): Promise<ResumeSchema & { rawText: string }> => {
  const ai = getAI();
  const filePart = await fileToGenerativePart(file);

  if (updateStatus) updateStatus("OCR_PROCESSING");
  const rawText = await extractRawText(ai, filePart);

  if (updateStatus) updateStatus("AI_ANALYSIS");
  let structuredData = await extractStructuredData(ai, filePart);

  if (updateStatus) updateStatus("VALIDATING");
  // Basic validation cleanups
  if (!structuredData.email) structuredData.email = RegexService.extractEmail(rawText) || "";
  if (!structuredData.phoneNumber) structuredData.phoneNumber = RegexService.extractPhone(rawText) || "";

  structuredData = ValidationService.validateResume(structuredData);

  return { ...structuredData, rawText };
};