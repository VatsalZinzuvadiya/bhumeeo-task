const express = require('express');
const multer = require('multer');
const router = express.Router();
const GenerationPresenter = require('../presenters/GenerationPresenter');
const ValidationPresenter = require('../presenters/ValidationPresenter');
const FileManager = require('../models/FileManager');

const fileManager = new FileManager();
const generationPresenter = new GenerationPresenter(fileManager);

// Configure multer for file uploads
const storage = multer.memoryStorage();
const upload = multer({
  storage,
  limits: {
    fileSize: 10 * 1024 * 1024, // 10MB limit
    files: 5 // Maximum 5 files
  },
  fileFilter: (req, file, cb) => {
    const validation = ValidationPresenter.validateImageFile(file);
    if (validation.valid) {
      cb(null, true);
    } else {
      cb(new Error(validation.error), false);
    }
  }
});

/**
 * @swagger
 * /api/upload/images:
 *   post:
 *     summary: Upload property images
 *     tags: [Generation]
 *     requestBody:
 *       required: true
 *       content:
 *         multipart/form-data:
 *           schema:
 *             type: object
 *             properties:
 *               images:
 *                 type: array
 *                 items:
 *                   type: string
 *                   format: binary
 *               slots:
 *                 type: array
 *                 items:
 *                   type: string
 *                 description: Image slot identifiers (image_1, image_2, etc.)
 *     responses:
 *       200:
 *         description: Images uploaded successfully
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
router.post('/upload/images', upload.array('images', 5), async (req, res) => {
  try {
    if (!req.files || req.files.length === 0) {
      return res.status(400).json({
        success: false,
        error: {
          code: 'NO_FILES',
          message: 'No files uploaded',
          statusCode: 400
        }
      });
    }

    const slots = req.body.slots ? JSON.parse(req.body.slots) : [];
    
    if (req.files.length !== slots.length) {
      return res.status(400).json({
        success: false,
        error: {
          code: 'SLOT_MISMATCH',
          message: 'Number of files must match number of slots',
          statusCode: 400
        }
      });
    }

    const uploadedImages = [];
    
    for (let i = 0; i < req.files.length; i++) {
      const file = req.files[i];
      const slot = slots[i];
      
      const savedImage = await fileManager.saveUploadedImage(file, slot);
      uploadedImages.push({
        slot,
        filename: savedImage.filename,
        originalName: savedImage.originalName,
        mimetype: savedImage.mimetype,
        size: savedImage.size
      });
    }

    res.json({
      success: true,
      message: 'Images uploaded successfully',
      data: { images: uploadedImages },
      timestamp: new Date().toISOString()
    });

  } catch (error) {
    console.error('Upload error:', error);
    res.status(400).json({
      success: false,
      error: {
        code: 'UPLOAD_ERROR',
        message: error.message,
        statusCode: 400
      }
    });
  }
});

/**
 * @swagger
 * /api/generate/flyer:
 *   post:
 *     summary: Generate flyer
 *     tags: [Generation]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/FlyerGenerationRequest'
 *     responses:
 *       200:
 *         description: Flyer generated successfully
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
router.post('/generate/flyer', async (req, res) => {
  try {
    const result = await generationPresenter.generateFlyer(req.body);
    
    res.status(result.success ? 200 : result.error?.statusCode || 500)
       .json(result);
  } catch (error) {
    console.error('Generation error:', error);
    res.status(500).json({
      success: false,
      error: {
        code: 'GENERATION_ERROR',
        message: 'Failed to generate flyer',
        statusCode: 500
      }
    });
  }
});

/**
 * @swagger
 * /api/generate/{id}/download:
 *   get:
 *     summary: Download generated flyer
 *     tags: [Generation]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Generated flyer ID
 *     responses:
 *       200:
 *         description: File download
 *         content:
 *           application/pdf:
 *             schema:
 *               type: string
 *               format: binary
 *           image/png:
 *             schema:
 *               type: string
 *               format: binary
 *       404:
 *         description: File not found
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 */
router.get('/generate/:id/download', async (req, res) => {
  try {
    const result = await generationPresenter.getGeneratedFile(req.params.id);
    
    if (!result.success) {
      return res.status(result.error?.statusCode || 404).json(result);
    }

    const { filepath, filename, format } = result;
    
    // Set appropriate headers
    const contentType = format === 'pdf' ? 'application/pdf' : 'image/png';
    res.setHeader('Content-Type', contentType);
    res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);
    
    // Stream the file
    res.sendFile(filepath);
    
  } catch (error) {
    console.error('Download error:', error);
    res.status(500).json({
      success: false,
      error: {
        code: 'DOWNLOAD_ERROR',
        message: 'Failed to download file',
        statusCode: 500
      }
    });
  }
});

module.exports = router;
