import axios from 'axios';
import { Template, GenerationRequest, GenerationResponse, ApiResponse, UploadedImage } from '../types';

const API_BASE_URL = 'http://localhost:4000/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 30000,
});

// Request interceptor
api.interceptors.request.use(
  (config) => {
    console.log(`Making ${config.method?.toUpperCase()} request to ${config.url}`);
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor
api.interceptors.response.use(
  (response) => {
    return response;
  },
  (error) => {
    console.error('API Error:', error.response?.data || error.message);
    return Promise.reject(error);
  }
);

export const templateApi = {
  // Get all templates
  getTemplates: async (params?: {
    page?: number;
    limit?: number;
    category?: string;
    search?: string;
  }): Promise<ApiResponse<Template[]>> => {
    const response = await api.get('/templates', { params });
    return response.data;
  },

  // Get template by ID
  getTemplate: async (id: string): Promise<ApiResponse<Template>> => {
    const response = await api.get(`/templates/${id}`);
    return response.data;
  },

  // Get template content (HTML/CSS)
  getTemplateContent: async (id: string): Promise<ApiResponse<any>> => {
    const response = await api.get(`/templates/${id}/content`);
    return response.data;
  },
};

export const imageApi = {
  // Upload images
  uploadImages: async (images: File[], slots: string[]): Promise<ApiResponse<{ images: UploadedImage[] }>> => {
    const formData = new FormData();
    
    images.forEach((image) => {
      formData.append('images', image);
    });
    
    formData.append('slots', JSON.stringify(slots));

    const response = await api.post('/upload/images', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    
    return response.data;
  },
};

export const generationApi = {
  // Generate flyer
  generateFlyer: async (request: GenerationRequest): Promise<ApiResponse<GenerationResponse>> => {
    const response = await api.post('/generate/flyer', request);
    return response.data;
  },

  // Download generated flyer
  downloadFlyer: async (id: string): Promise<Blob> => {
    const response = await api.get(`/generate/${id}/download`, {
      responseType: 'blob',
    });
    return response.data;
  },
};

export const healthApi = {
  // Health check
  checkHealth: async (): Promise<ApiResponse<any>> => {
    const response = await api.get('/health');
    return response.data;
  },
};

export default api;
