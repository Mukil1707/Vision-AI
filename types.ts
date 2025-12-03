import React from 'react';

export interface AnalysisResult {
  text: string;
  timestamp: number;
}

export interface ImageFile {
  file: File;
  previewUrl: string;
  base64: string;
  mimeType: string;
}

export enum AnalysisType {
  GENERAL = 'Describe this image in detail',
  OBJECTS = 'List the main objects detected in this image',
  TEXT = 'Extract all visible text from this image',
  CAPTION = 'Generate a catchy social media caption for this image',
  HASHTAGS = 'Suggest 10 relevant hashtags for this image',
  STYLE_TRANSFER = 'Apply the artistic style of the reference image to the source image',
  CUSTOM = 'Custom'
}

export interface PromptOption {
  id: string;
  label: string;
  icon: React.ReactNode;
  prompt: string;
  type: AnalysisType;
}