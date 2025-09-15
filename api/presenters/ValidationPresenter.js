const ApiResponse = require('../views/ApiResponse');

/**
 * ValidationPresenter - Input validation and sanitization
 */
class ValidationPresenter {
  static sanitizeText(text) {
    if (!text || typeof text !== 'string') return '';
    
    return text
      .trim()
      .replace(/[<>]/g, '') // Remove potential HTML tags
      .replace(/\s+/g, ' '); // Normalize whitespace
  }

  static validateImageFile(file) {
    const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];
    const maxSize = 10 * 1024 * 1024; // 10MB

    if (!allowedTypes.includes(file.mimetype)) {
      return {
        valid: false,
        error: 'Invalid file type. Only JPEG, PNG, and WebP images are allowed.'
      };
    }

    if (file.size > maxSize) {
      return {
        valid: false,
        error: 'File size too large. Maximum size is 10MB.'
      };
    }

    return { valid: true };
  }

  static validateFlyerParameters(parameters) {
    const errors = [];

    // Required fields
    const requiredFields = ['Property_Description', 'Property_Location', 'Take_away_Text', 'CTA'];
    
    requiredFields.forEach(field => {
      if (!parameters[field] || parameters[field].trim() === '') {
        errors.push({
          field,
          message: `${field.replace(/_/g, ' ')} is required`
        });
      }
    });

    // Length validations
    const lengthLimits = {
      Property_Description: 200,
      Property_Location: 150,
      Take_away_Text: 300,
      CTA: 100
    };

    Object.entries(lengthLimits).forEach(([field, limit]) => {
      if (parameters[field] && parameters[field].length > limit) {
        errors.push({
          field,
          message: `${field.replace(/_/g, ' ')} must be ${limit} characters or less`
        });
      }
    });

    // Highlight lines validation
    for (let i = 1; i <= 6; i++) {
      const field = `Property_Highlights_line_${i}`;
      if (parameters[field] && parameters[field].length > 100) {
        errors.push({
          field,
          message: `Property highlight line ${i} must be 100 characters or less`
        });
      }
    }

    return {
      valid: errors.length === 0,
      errors
    };
  }

  static sanitizeFlyerParameters(parameters) {
    const sanitized = {};

    Object.entries(parameters).forEach(([key, value]) => {
      sanitized[key] = this.sanitizeText(value);
    });

    return sanitized;
  }

  static validatePaginationParams(query) {
    const page = Math.max(1, parseInt(query.page) || 1);
    const limit = Math.min(50, Math.max(1, parseInt(query.limit) || 10));
    const search = this.sanitizeText(query.search || '');
    const category = this.sanitizeText(query.category || '');

    return { page, limit, search, category };
  }

  static createValidationErrorResponse(errors) {
    return ApiResponse.validationError(errors, 'Validation failed');
  }
}

module.exports = ValidationPresenter;
