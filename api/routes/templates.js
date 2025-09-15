const express = require('express');
const router = express.Router();
const TemplatePresenter = require('../presenters/TemplatePresenter');
const ValidationPresenter = require('../presenters/ValidationPresenter');

const templatePresenter = new TemplatePresenter();

/**
 * @swagger
 * /api/templates:
 *   get:
 *     summary: Get all templates
 *     tags: [Templates]
 *     parameters:
 *       - in: query
 *         name: page
 *         schema:
 *           type: integer
 *           minimum: 1
 *           default: 1
 *         description: Page number
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *           minimum: 1
 *           maximum: 50
 *           default: 10
 *         description: Number of templates per page
 *       - in: query
 *         name: category
 *         schema:
 *           type: string
 *           enum: [real-estate, commercial, luxury, modern]
 *         description: Filter by category
 *       - in: query
 *         name: search
 *         schema:
 *           type: string
 *         description: Search templates by name or description
 *     responses:
 *       200:
 *         description: Templates retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ApiResponse'
 */
router.get('/', async (req, res) => {
  try {
    const filters = ValidationPresenter.validatePaginationParams(req.query);
    const result = await templatePresenter.getAllTemplates(filters);
    
    res.status(result.success ? 200 : result.data?.error?.statusCode || 500)
       .json(result);
  } catch (error) {
    res.status(500).json({
      success: false,
      error: { message: 'Internal server error', code: 'INTERNAL_ERROR' }
    });
  }
});

/**
 * @swagger
 * /api/templates/{id}:
 *   get:
 *     summary: Get template by ID
 *     tags: [Templates]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Template ID
 *     responses:
 *       200:
 *         description: Template retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ApiResponse'
 *       404:
 *         description: Template not found
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 */
router.get('/:id', async (req, res) => {
  try {
    const result = await templatePresenter.getTemplateById(req.params.id);
    
    res.status(result.success ? 200 : result.error?.statusCode || 500)
       .json(result);
  } catch (error) {
    res.status(500).json({
      success: false,
      error: { message: 'Internal server error', code: 'INTERNAL_ERROR' }
    });
  }
});

/**
 * @swagger
 * /api/templates/{id}/content:
 *   get:
 *     summary: Get template content (HTML/CSS)
 *     tags: [Templates]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Template ID
 *     responses:
 *       200:
 *         description: Template content retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ApiResponse'
 *       404:
 *         description: Template not found
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 */
router.get('/:id/content', async (req, res) => {
  try {
    const result = await templatePresenter.getTemplateContent(req.params.id);
    
    res.status(result.success ? 200 : result.error?.statusCode || 500)
       .json(result);
  } catch (error) {
    res.status(500).json({
      success: false,
      error: { message: 'Internal server error', code: 'INTERNAL_ERROR' }
    });
  }
});

/**
 * @swagger
 * /api/templates:
 *   post:
 *     summary: Create new template
 *     tags: [Templates]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/Template'
 *     responses:
 *       201:
 *         description: Template created successfully
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ApiResponse'
 *       400:
 *         description: Validation error
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 */
router.post('/', async (req, res) => {
  try {
    const result = await templatePresenter.createTemplate(req.body);
    
    res.status(result.success ? 201 : result.error?.statusCode || 500)
       .json(result);
  } catch (error) {
    res.status(500).json({
      success: false,
      error: { message: 'Internal server error', code: 'INTERNAL_ERROR' }
    });
  }
});

module.exports = router;
