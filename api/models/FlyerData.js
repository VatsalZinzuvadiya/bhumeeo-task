const Joi = require('joi');

/**
 * FlyerData Model - Data structure and validation for flyer generation parameters
 */
class FlyerData {
  constructor(data) {
    this.templateId = data.templateId;
    this.parameters = data.parameters;
    this.images = data.images;
    this.outputFormat = data.outputFormat || 'pdf';
    this.quality = data.quality || 'high';
    this.createdAt = data.createdAt || new Date();
  }

  static getValidationSchema() {
    return Joi.object({
      templateId: Joi.string().required(),
      parameters: Joi.object({
        Property_Description: Joi.string().required().max(200),
        Property_Highlights_line_1: Joi.string().optional().max(100),
        Property_Highlights_line_2: Joi.string().optional().max(100),
        Property_Highlights_line_3: Joi.string().optional().max(100),
        Property_Highlights_line_4: Joi.string().optional().max(100),
        Property_Highlights_line_5: Joi.string().optional().max(100),
        Property_Highlights_line_6: Joi.string().optional().max(100),
        Property_Location: Joi.string().required().max(150),
        Take_away_Text: Joi.string().required().max(300),
        CTA: Joi.string().required().max(100)
      }).required(),
      images: Joi.array().items(
        Joi.object({
          slot: Joi.string().required(),
          filename: Joi.string().required(),
          originalName: Joi.string().required(),
          mimetype: Joi.string().required(),
          size: Joi.number().required()
        })
      ).min(1).required(),
      outputFormat: Joi.string().valid('pdf', 'png').default('pdf'),
      quality: Joi.string().valid('low', 'medium', 'high').default('high')
    });
  }

  static validate(data) {
    const schema = this.getValidationSchema();
    return schema.validate(data);
  }

  toJSON() {
    return {
      templateId: this.templateId,
      parameters: this.parameters,
      images: this.images,
      outputFormat: this.outputFormat,
      quality: this.quality,
      createdAt: this.createdAt
    };
  }
}

module.exports = FlyerData;
