
import axios from 'https://esm.sh/axios';
import { 
  ResumeUploadResponse, 
  JobAnalyzeResponse, 
  ScoreResponse, 
  ResumeFeatures, 
  JobFeatures 
} from '../types';

// In development, use empty string to leverage Vite proxy
// In production, prefer VITE_API_URL if set; otherwise use same-origin rewrites
const API_BASE_URL = import.meta.env.DEV
  ? ''
  : (import.meta.env.VITE_API_URL || '');

/**
 * Uploads a resume file to the server for processing.
 */
export const uploadResume = async (file: File): Promise<ResumeUploadResponse> => {
  const formData = new FormData();
  formData.append('resume', file);
  
  const response = await axios.post(`${API_BASE_URL}/api/resume/upload`, formData, {
    headers: {
      'Content-Type': 'multipart/form-data',
    },
  });
  return response.data;
};

/**
 * Sends a job description string for feature extraction.
 */
export const analyzeJob = async (description: string): Promise<JobAnalyzeResponse> => {
  const response = await axios.post(`${API_BASE_URL}/api/job/analyze`, { description });
  return response.data;
};

/**
 * Compares resume and job features to get an AI-powered score and insights.
 */
export const scoreCandidate = async (
  resume: ResumeFeatures, 
  job: JobFeatures
): Promise<ScoreResponse> => {
  const response = await axios.post(`${API_BASE_URL}/api/score`, { resume, job });
  return response.data;
};

export const scoreCandidateV2 = async (
  resumeText: string,
  jobText: string
): Promise<any> => {
  const response = await axios.post(`${API_BASE_URL}/api/score/v2`, { resumeText, jobText });
  return response.data;
};

/**
 * Save chatbot responses with user profile information.
 */
export const saveChatResponse = async (chatData: {
  ctc: string;
  location: string;
  experience: string;
  joinImmediate: string;
}): Promise<any> => {
  const response = await axios.post(`${API_BASE_URL}/api/chatbot/save`, chatData);
  return response.data;
};

/**
 * Generate AI recommendations based on profile and analysis.
 */
export const generateRecommendations = async (data: {
  ctc: string;
  location: string;
  experience: string;
  joinImmediate: string;
  score: number;
  jobTitle?: string;
}): Promise<any> => {
  const response = await axios.post(`${API_BASE_URL}/api/chatbot/recommendations`, data);
  return response.data;
};

/**
 * Check which TIER 1 parameters are missing from the analysis.
 */
export const checkMissingParameters = async (data: {
  resumeFeatures: any;
  jobFeatures?: any;
}): Promise<any> => {
  const response = await axios.post(`${API_BASE_URL}/api/analysis/check-missing`, data);
  return response.data;
};

/**
 * Enhance analysis with user-provided missing data and recalculate score.
 */
export const enhanceAnalysisWithMissingData = async (data: {
  resumeFeatures: any;
  jobFeatures: any;
  collectedData: any;
  originalScore?: number;
  resumeText?: string;
  jobText?: string;
}): Promise<any> => {
  const response = await axios.post(`${API_BASE_URL}/api/analysis/enhance`, data);
  return response.data;
};

/**
 * Detect parameters with low overlap (match = 0 or 0.5) and extract JD suggestions.
 */
export const detectLowOverlapParameters = async (data: {
  breakdown: any;
  resumeFeatures: any;
  jobFeatures: any;
}): Promise<any> => {
  const response = await axios.post(`${API_BASE_URL}/api/analysis/low-overlap`, data);
  return response.data;
};

/**
 * Enhance analysis with user-selected low overlap data and recalculate score.
 */
export const enhanceWithLowOverlapData = async (data: {
  resumeFeatures: any;
  jobFeatures: any;
  breakdown: any;
  collectedData: any;
  originalScore: number;
}): Promise<any> => {
  const response = await axios.post(`${API_BASE_URL}/api/analysis/enhance-low-overlap`, data);
  return response.data;
};
