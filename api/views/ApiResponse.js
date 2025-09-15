/**
 * ApiResponse View - Standardized JSON response format
 */
class ApiResponse {
  static success(data, message = 'Success', meta = null) {
    const response = {
      success: true,
      message,
      data,
      timestamp: new Date().toISOString()
    };

    if (meta) {
      response.meta = meta;
    }

    return response;
  }

  static error(message, code = 'INTERNAL_ERROR', details = null, statusCode = 500) {
    const response = {
      success: false,
      error: {
        code,
        message,
        statusCode
      },
      timestamp: new Date().toISOString()
    };

    if (details) {
      response.error.details = details;
    }

    return response;
  }

  static validationError(errors, message = 'Validation failed') {
    return this.error(message, 'VALIDATION_ERROR', errors, 400);
  }

  static notFound(resource = 'Resource') {
    return this.error(`${resource} not found`, 'NOT_FOUND', null, 404);
  }

  static unauthorized(message = 'Unauthorized access') {
    return this.error(message, 'UNAUTHORIZED', null, 401);
  }

  static forbidden(message = 'Access forbidden') {
    return this.error(message, 'FORBIDDEN', null, 403);
  }

  static tooManyRequests(message = 'Too many requests') {
    return this.error(message, 'RATE_LIMIT_EXCEEDED', null, 429);
  }

  static paginated(data, pagination) {
    return this.success(data, 'Success', {
      pagination: {
        page: pagination.page,
        limit: pagination.limit,
        total: pagination.total,
        totalPages: Math.ceil(pagination.total / pagination.limit),
        hasNext: pagination.page < Math.ceil(pagination.total / pagination.limit),
        hasPrev: pagination.page > 1
      }
    });
  }
}

module.exports = ApiResponse;
