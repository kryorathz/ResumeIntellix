
export interface TestScores {
  sat: string;
  act: string;
  gre: string;
  gmat: string;
  toefl: string;
  ielts: string;
}

export interface WorkExperience {
  company: string;
  role: string;
  duration: string;
  description: string;
}

export type CandidateStatus = 'new' | 'shortlisted' | 'rejected' | 'interview';

export interface ResumeSchema {
  // Personal
  name: string;
  email: string;
  phoneNumber: string;

  // High School
  highSchoolName: string;
  highSchoolAddress: string;
  highSchoolGpaOrPercentage: string;
  highSchoolGpaScale: string;
  highSchoolBoard: string;
  highSchoolGraduationYear: string;

  // UG
  ugCollegeName: string;
  ugCollegeAddress: string;
  ugCollegeGpaOrPercentage: string;
  ugCollegeGpaScale: string;
  ugUniversity: string;
  ugGraduationYear: string;
  ugDegree: string;
  ugMajor: string;

  // PG
  pgCollegeName: string;
  pgCollegeAddress: string;
  pgCollegeGpaOrPercentage: string;
  pgCollegeGpaScale: string;
  pgUniversity: string;
  pgGraduationYear: string;
  pgDegree: string;
  pgMajor: string;

  // Arrays
  certifications: string[];
  extraCurricularActivities: string[];
  workExperience: WorkExperience[];
  researchPublications: string[];
  
  // Nested Object
  testScores: TestScores;
  
  achievements: string[];

  // Internal / Extra fields (Optional, but kept for UI features)
  skills: string[]; // Made required to simplify logic
  domain: string;
  fitScore: number;
  summary: string;
  highlights: string[];
  totalExperienceYears: number;
  confidenceScore: number;
}

export enum ProcessingStatus {
  PENDING = 'PENDING',
  UPLOADING = 'UPLOADING',
  PROCESSING = 'PROCESSING',
  OCR_PROCESSING = 'OCR_PROCESSING',
  AI_ANALYSIS = 'AI_ANALYSIS',
  VALIDATING = 'VALIDATING',
  COMPLETED = 'COMPLETED',
  FAILED = 'FAILED',
}

export interface UploadedFile {
  id: string;
  file: File;
  previewUrl: string;
  status: ProcessingStatus;
  extractedData?: ResumeSchema;
  rawText?: string;
  errorMessage?: string;
  uploadTimestamp: number;
  selectionStatus: CandidateStatus;
  isSelected: boolean;
}

export interface UserProfile {
  name: string;
  email: string;
  role: string;
  company?: string;
  employeeId?: string;
  department?: string;
}

export type AppState = 'INTRO' | 'ONBOARDING' | 'DASHBOARD';