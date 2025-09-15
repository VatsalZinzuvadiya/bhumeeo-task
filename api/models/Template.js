const Joi = require('joi');

/**
 * Template Model - Data structure and validation for flyer templates
 */
class Template {
  constructor(data) {
    this.id = data.id;
    this.name = data.name;
    this.description = data.description;
    this.category = data.category;
    this.htmlContent = data.htmlContent;
    this.cssContent = data.cssContent;
    this.parameters = data.parameters;
    this.imageSlots = data.imageSlots;
    this.previewImage = data.previewImage;
    this.createdAt = data.createdAt || new Date();
    this.updatedAt = data.updatedAt || new Date();
  }

  static getValidationSchema() {
    return Joi.object({
      id: Joi.string().optional(),
      name: Joi.string().required().min(1).max(100),
      description: Joi.string().required().min(1).max(500),
      category: Joi.string().required().valid('real-estate', 'commercial', 'luxury', 'modern'),
      htmlContent: Joi.string().required(),
      cssContent: Joi.string().required(),
      parameters: Joi.array().items(
        Joi.object({
          name: Joi.string().required(),
          type: Joi.string().required().valid('text', 'textarea', 'list'),
          required: Joi.boolean().default(true),
          placeholder: Joi.string().optional(),
          maxLength: Joi.number().optional()
        })
      ).required(),
      imageSlots: Joi.array().items(
        Joi.object({
          id: Joi.string().required(),
          name: Joi.string().required(),
          width: Joi.number().required(),
          height: Joi.number().required(),
          required: Joi.boolean().default(true)
        })
      ).required(),
      previewImage: Joi.string().optional()
    });
  }

  static validate(data) {
    const schema = this.getValidationSchema();
    return schema.validate(data);
  }

  toJSON() {
    return {
      id: this.id,
      name: this.name,
      description: this.description,
      category: this.category,
      parameters: this.parameters,
      imageSlots: this.imageSlots,
      previewImage: this.previewImage,
      createdAt: this.createdAt,
      updatedAt: this.updatedAt
    };
  }
}

module.exports = Template;
