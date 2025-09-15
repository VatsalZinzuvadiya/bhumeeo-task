export interface Template {
  id: string;
  name: string;
  description: string;
  category: 'real-estate' | 'commercial' | 'luxury' | 'modern';
  parameters: TemplateParameter[];
  imageSlots: ImageSlot[];
  previewImage?: string;
  createdAt: string;
  updatedAt: string;
}

export interface TemplateParameter {
  name: string;
  type: 'text' | 'textarea' | 'list';
  required: boolean;
  placeholder?: string;
  maxLength?: number;
}

export interface ImageSlot {
  id: string;
  name: string;
  width: number;
  height: number;
  required: boolean;
}

export interface FlyerParameters {
  Property_Description: string;
  Property_Highlights_line_1?: string;
  Property_Highlights_line_2?: string;
  Property_Highlights_line_3?: string;
  Property_Highlights_line_4?: string;
  Property_Highlights_line_5?: string;
  Property_Highlights_line_6?: string;
  Property_Location: string;
  Take_away_Text: string;
  CTA: string;
}

export interface UploadedImage {
  slot: string;
  filename: string;
  originalName: string;
  mimetype: string;
  size: number;
  file?: File;
  preview?: string;
}

export interface GenerationRequest {
  templateId: string;
  parameters: FlyerParameters;
  images: UploadedImage[];
  outputFormat: 'pdf' | 'png';
  quality: 'low' | 'medium' | 'high';
}

export interface GenerationResponse {
  id: string;
  filename: string;
  format: string;
  downloadUrl: string;
  createdAt: string;
}

export interface ApiResponse<T = any> {
  success: boolean;
  message: string;
  data: T;
  timestamp: string;
  meta?: {
    pagination?: {
      page: number;
      limit: number;
      total: number;
      totalPages: number;
      hasNext: boolean;
      hasPrev: boolean;
    };
  };
}

export interface ApiError {
  success: false;
  error: {
    code: string;
    message: string;
    statusCode: number;
    details?: any;
  };
  timestamp: string;
}
