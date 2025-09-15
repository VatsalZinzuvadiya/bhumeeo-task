const Template = require('../models/Template');
const ApiResponse = require('../views/ApiResponse');
const fs = require('fs').promises;
const path = require('path');

/**
 * TemplatePresenter - Template logic and processing
 */
class TemplatePresenter {
  constructor() {
    this.templatesDataPath = path.join(__dirname, '../data/templates.json');
  }

  async getAllTemplates(filters = {}) {
    try {
      const templates = await this.loadTemplates();
      let filteredTemplates = templates;

      // Apply category filter
      if (filters.category) {
        filteredTemplates = filteredTemplates.filter(
          template => template.category === filters.category
        );
      }

      // Apply search filter
      if (filters.search) {
        const searchTerm = filters.search.toLowerCase();
        filteredTemplates = filteredTemplates.filter(
          template => 
            template.name.toLowerCase().includes(searchTerm) ||
            template.description.toLowerCase().includes(searchTerm)
        );
      }

      return ApiResponse.success(
        filteredTemplates.map(template => new Template(template).toJSON()),
        'Templates retrieved successfully'
      );
    } catch (error) {
      return ApiResponse.error('Failed to retrieve templates', 'TEMPLATE_FETCH_ERROR', error.message);
    }
  }

  async getTemplateById(id) {
    try {
      const templates = await this.loadTemplates();
      const template = templates.find(t => t.id === id);

      if (!template) {
        return ApiResponse.notFound('Template');
      }

      return ApiResponse.success(
        new Template(template).toJSON(),
        'Template retrieved successfully'
      );
    } catch (error) {
      return ApiResponse.error('Failed to retrieve template', 'TEMPLATE_FETCH_ERROR', error.message);
    }
  }

  async getTemplateContent(id) {
    try {
      const templates = await this.loadTemplates();
      const template = templates.find(t => t.id === id);

      if (!template) {
        return ApiResponse.notFound('Template');
      }

      let htmlContent = template.htmlContent;
      let cssContent = template.cssContent;

      // If htmlContent is a filename, load from file
      if (htmlContent && htmlContent.endsWith('.html')) {
        const templatePath = path.join(__dirname, '../templates', htmlContent);
        try {
          htmlContent = await fs.readFile(templatePath, 'utf8');
        } catch (error) {
          console.error(`Failed to load template file: ${htmlContent}`, error);
          return ApiResponse.error('Template file not found', 'TEMPLATE_FILE_ERROR', error.message);
        }
      }

      return ApiResponse.success({
        id: template.id,
        htmlContent: htmlContent,
        cssContent: cssContent,
        parameters: template.parameters,
        imageSlots: template.imageSlots
      }, 'Template content retrieved successfully');
    } catch (error) {
      return ApiResponse.error('Failed to retrieve template content', 'TEMPLATE_CONTENT_ERROR', error.message);
    }
  }

  async createTemplate(templateData) {
    try {
      const { error, value } = Template.validate(templateData);
      
      if (error) {
        return ApiResponse.validationError(
          error.details.map(detail => ({
            field: detail.path.join('.'),
            message: detail.message
          }))
        );
      }

      const templates = await this.loadTemplates();
      const newTemplate = new Template({
        ...value,
        id: this.generateId(),
        createdAt: new Date(),
        updatedAt: new Date()
      });

      templates.push(newTemplate);
      await this.saveTemplates(templates);

      return ApiResponse.success(
        newTemplate.toJSON(),
        'Template created successfully'
      );
    } catch (error) {
      return ApiResponse.error('Failed to create template', 'TEMPLATE_CREATE_ERROR', error.message);
    }
  }

  async loadTemplates() {
    try {
      const data = await fs.readFile(this.templatesDataPath, 'utf8');
      return JSON.parse(data);
    } catch (error) {
      if (error.code === 'ENOENT') {
        // File doesn't exist, return empty array
        return [];
      }
      throw error;
    }
  }

  async saveTemplates(templates) {
    try {
      await fs.writeFile(
        this.templatesDataPath,
        JSON.stringify(templates, null, 2),
        'utf8'
      );
    } catch (error) {
      throw new Error(`Failed to save templates: ${error.message}`);
    }
  }

  generateId() {
    return 'template_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
  }

  replaceTemplateParameters(htmlContent, parameters, images) {
    let processedHtml = htmlContent;

    // Replace text parameters
    Object.entries(parameters).forEach(([key, value]) => {
      const placeholder = `{{${key}}}`;
      processedHtml = processedHtml.replace(new RegExp(placeholder, 'g'), value || '');
    });

    // Replace image placeholders
    images.forEach(image => {
      const placeholder = `{{${image.slot}}}`;
      const imagePath = `/uploads/${image.filename}`;
      processedHtml = processedHtml.replace(new RegExp(placeholder, 'g'), imagePath);
    });

    return processedHtml;
  }
}

module.exports = TemplatePresenter;
