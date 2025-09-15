const swaggerJsdoc = require('swagger-jsdoc');

const options = {
  definition: {
    openapi: '3.0.0',
    info: {
      title: 'Flyer Generator API',
      version: '1.0.0',
      description: 'A comprehensive API for generating real estate flyers with customizable templates',
      contact: {
        name: 'API Support',
        email: 'support@flyergenerator.com'
      }
    },
    servers: [
      {
        url: 'http://localhost:4000',
        description: 'Development server'
      }
    ],
    components: {
      schemas: {
        Template: {
          type: 'object',
          required: ['name', 'description', 'category', 'parameters', 'imageSlots'],
          properties: {
            id: {
              type: 'string',
              description: 'Unique template identifier'
            },
            name: {
              type: 'string',
              description: 'Template name',
              maxLength: 100
            },
            description: {
              type: 'string',
              description: 'Template description',
              maxLength: 500
            },
            category: {
              type: 'string',
              enum: ['real-estate', 'commercial', 'luxury', 'modern'],
              description: 'Template category'
            },
            parameters: {
              type: 'array',
              items: {
                type: 'object',
                properties: {
                  name: { type: 'string' },
                  type: { type: 'string', enum: ['text', 'textarea', 'list'] },
                  required: { type: 'boolean' },
                  placeholder: { type: 'string' },
                  maxLength: { type: 'number' }
                }
              }
            },
            imageSlots: {
              type: 'array',
              items: {
                type: 'object',
                properties: {
                  id: { type: 'string' },
                  name: { type: 'string' },
                  width: { type: 'number' },
                  height: { type: 'number' },
                  required: { type: 'boolean' }
                }
              }
            },
            previewImage: {
              type: 'string',
              description: 'URL to template preview image'
            }
          }
        },
        FlyerGenerationRequest: {
          type: 'object',
          required: ['templateId', 'parameters', 'images'],
          properties: {
            templateId: {
              type: 'string',
              description: 'ID of the template to use'
            },
            parameters: {
              type: 'object',
              required: ['Property_Description', 'Property_Location', 'Take_away_Text', 'CTA'],
              properties: {
                Property_Description: {
                  type: 'string',
                  maxLength: 200,
                  description: 'Main property description/headline'
                },
                Property_Highlights_line_1: {
                  type: 'string',
                  maxLength: 100,
                  description: 'First property highlight'
                },
                Property_Highlights_line_2: {
                  type: 'string',
                  maxLength: 100,
                  description: 'Second property highlight'
                },
                Property_Highlights_line_3: {
                  type: 'string',
                  maxLength: 100,
                  description: 'Third property highlight'
                },
                Property_Highlights_line_4: {
                  type: 'string',
                  maxLength: 100,
                  description: 'Fourth property highlight'
                },
                Property_Highlights_line_5: {
                  type: 'string',
                  maxLength: 100,
                  description: 'Fifth property highlight'
                },
                Property_Highlights_line_6: {
                  type: 'string',
                  maxLength: 100,
                  description: 'Sixth property highlight'
                },
                Property_Location: {
                  type: 'string',
                  maxLength: 150,
                  description: 'Property location/address'
                },
                Take_away_Text: {
                  type: 'string',
                  maxLength: 300,
                  description: 'Compelling description paragraph'
                },
                CTA: {
                  type: 'string',
                  maxLength: 100,
                  description: 'Call-to-action text'
                }
              }
            },
            images: {
              type: 'array',
              minItems: 1,
              items: {
                type: 'object',
                properties: {
                  slot: { type: 'string' },
                  filename: { type: 'string' },
                  originalName: { type: 'string' },
                  mimetype: { type: 'string' },
                  size: { type: 'number' }
                }
              }
            },
            outputFormat: {
              type: 'string',
              enum: ['pdf', 'png'],
              default: 'pdf',
              description: 'Output format for generated flyer'
            },
            quality: {
              type: 'string',
              enum: ['low', 'medium', 'high'],
              default: 'high',
              description: 'Quality setting for generated flyer'
            }
          }
        },
        ApiResponse: {
          type: 'object',
          properties: {
            success: {
              type: 'boolean',
              description: 'Indicates if the request was successful'
            },
            message: {
              type: 'string',
              description: 'Response message'
            },
            data: {
              type: 'object',
              description: 'Response data'
            },
            timestamp: {
              type: 'string',
              format: 'date-time',
              description: 'Response timestamp'
            }
          }
        },
        ErrorResponse: {
          type: 'object',
          properties: {
            success: {
              type: 'boolean',
              example: false
            },
            error: {
              type: 'object',
              properties: {
                code: { type: 'string' },
                message: { type: 'string' },
                statusCode: { type: 'number' },
                details: { type: 'object' }
              }
            },
            timestamp: {
              type: 'string',
              format: 'date-time'
            }
          }
        }
      }
    }
  },
  apis: ['./routes/*.js', './app.js']
};

const specs = swaggerJsdoc(options);

module.exports = specs;
