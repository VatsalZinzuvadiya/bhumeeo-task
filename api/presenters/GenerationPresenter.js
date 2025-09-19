const FlyerData = require('../models/FlyerData');
const TemplatePresenter = require('./TemplatePresenter');
const ApiResponse = require('../views/ApiResponse');
const puppeteer = require('puppeteer');
const sharp = require('sharp');
const path = require('path');
const { v4: uuidv4 } = require('uuid');

/**
 * GenerationPresenter - Flyer generation orchestration
 */
class GenerationPresenter {
  constructor(fileManager) {
    this.fileManager = fileManager;
    this.templatePresenter = new TemplatePresenter();
  }

  async generateFlyer(flyerData) {
    try {
      // Validate input data
      const { error, value } = FlyerData.validate(flyerData);
      if (error) {
        return ApiResponse.validationError(
          error.details.map(detail => ({
            field: detail.path.join('.'),
            message: detail.message
          }))
        );
      }

      const validatedData = new FlyerData(value);

      // Get template content
      const templateResponse = await this.templatePresenter.getTemplateContent(validatedData.templateId);
      if (!templateResponse.success) {
        return templateResponse;
      }

      const template = templateResponse.data;

      // Process template with parameters and images
      const processedHtml = await this.templatePresenter.replaceTemplateParameters(
        template.htmlContent,
        validatedData.parameters,
        validatedData.images
      );

      // Generate the flyer based on output format
      let generatedFile;
      if (validatedData.outputFormat === 'pdf') {
        generatedFile = await this.generatePDF(processedHtml, template.cssContent, validatedData.quality);
      } else {
        generatedFile = await this.generatePNG(processedHtml, template.cssContent, validatedData.quality);
      }

      return ApiResponse.success({
        id: generatedFile.id,
        filename: generatedFile.filename,
        format: validatedData.outputFormat,
        downloadUrl: `/api/generate/${generatedFile.id}/download`,
        createdAt: new Date().toISOString()
      }, 'Flyer generated successfully');

    } catch (error) {
      console.error('Generation error:', error);
      return ApiResponse.error('Failed to generate flyer', 'GENERATION_ERROR', error.message);
    }
  }

  async generatePDF(htmlContent, cssContent, quality) {
    const browser = await puppeteer.launch({
      headless: 'new',
      args: [
        '--no-sandbox',
        '--disable-setuid-sandbox',
        '--allow-file-access-from-files',
        '--disable-web-security'
      ]
    });

    try {
      const page = await browser.newPage();
      await page.setBypassCSP(true);
      page.on('console', (msg) => {
        try {
          console.log('[Puppeteer]', msg.type().toUpperCase(), msg.text());
        } catch (_) {}
      });
      
      // Set viewport for consistent rendering
      await page.setViewport({ width: 1200, height: 1600 });

      // Combine HTML and CSS
      const fullHtml = `
        <!DOCTYPE html>
        <html>
        <head>
          <meta charset="UTF-8">
          <style>
            ${cssContent}
            body { margin: 0; padding: 20px; }
            .flyer-container { max-width: 800px; margin: 0 auto; }
          </style>
        </head>
        <body>
          <div class="flyer-container">
            ${htmlContent}
          </div>
        </body>
        </html>
      `;

      await page.setContent(fullHtml, { waitUntil: 'networkidle0' });
      
      // Wait for images to load with better error handling
      await page.waitForTimeout(1000);
      
      // Evaluate images to ensure they load properly with error logging
      await page.evaluate(() => {
        const images = document.querySelectorAll('img');
        return Promise.all(Array.from(images).map(img => {
          if (img.complete && img.naturalWidth > 0) return Promise.resolve();
          return new Promise((resolve) => {
            const timeout = setTimeout(() => {
              console.warn(`Image failed to load: ${img.src}`);
              resolve();
            }, 5000);
            
            img.onload = () => {
              clearTimeout(timeout);
              resolve();
            };
            img.onerror = (error) => {
              console.error(`Image load error: ${img.src}`, error);
              clearTimeout(timeout);
              resolve();
            };
            
            // If image is already loaded but we missed the event
            if (img.complete && img.naturalWidth > 0) {
              clearTimeout(timeout);
              resolve();
            }
          });
        }));
      });
      
      // Additional wait to ensure rendering is complete
      await page.waitForTimeout(1000);

      // Generate PDF - Single page only
      const pdfOptions = {
        width: '800px',
        height: '1000px',
        printBackground: true,
        margin: { top: '0', right: '0', bottom: '0', left: '0' },
        pageRanges: '1'
      };

      if (quality === 'high') {
        pdfOptions.preferCSSPageSize = true;
      }

      const pdfBuffer = await page.pdf(pdfOptions);
      
      const id = uuidv4();
      const filename = `flyer_${id}.pdf`;
      
      await this.fileManager.saveGeneratedFile(pdfBuffer, filename, 'pdf');

      return { id, filename, buffer: pdfBuffer };

    } finally {
      await browser.close();
    }
  }

  async generatePNG(htmlContent, cssContent, quality) {
    const browser = await puppeteer.launch({
      headless: 'new',
      args: [
        '--no-sandbox',
        '--disable-setuid-sandbox',
        '--allow-file-access-from-files',
        '--disable-web-security'
      ]
    });

    try {
      const page = await browser.newPage();
      await page.setBypassCSP(true);
      
      // Define dimensions for PNG generation
      const dimensions = { width: 800, height: 1000 };
      
      // Set viewport for single page PNG - fixed dimensions
      await page.setViewport({ width: dimensions.width, height: dimensions.height });

      // Combine HTML and CSS
      const fullHtml = `
        <!DOCTYPE html>
        <html>
        <head>
          <meta charset="UTF-8">
          <style>
            ${cssContent}
            body { margin: 0; padding: 20px; background: white; }
            .flyer-container { max-width: ${dimensions.width - 40}px; margin: 0 auto; }
          </style>
        </head>
        <body>
          <div class="flyer-container">
            ${htmlContent}
          </div>
        </body>
        </html>
      `;

      await page.setContent(fullHtml, { waitUntil: 'networkidle0' });
      
      // Wait for images to load with better error handling
      await page.waitForTimeout(1000);
      
      // Evaluate images to ensure they load properly
      await page.evaluate(() => {
        const images = document.querySelectorAll('img');
        return Promise.all(Array.from(images).map(img => {
          if (img.complete && img.naturalWidth > 0) return Promise.resolve();
          return new Promise((resolve) => {
            const timeout = setTimeout(() => {
              console.warn(`Image failed to load: ${img.src}`);
              resolve();
            }, 5000);
            
            img.onload = () => {
              clearTimeout(timeout);
              resolve();
            };
            img.onerror = (error) => {
              console.error(`Image load error: ${img.src}`, error);
              clearTimeout(timeout);
              resolve();
            };
            
            // If image is already loaded but we missed the event
            if (img.complete && img.naturalWidth > 0) {
              clearTimeout(timeout);
              resolve();
            }
          });
        }));
      });
      
      // Additional wait to ensure rendering is complete
      await page.waitForTimeout(1000);

      // Take screenshot
      const screenshotBuffer = await page.screenshot({
        type: 'png',
        fullPage: true,
        omitBackground: false
      });

      // Optimize with Sharp
      const optimizedBuffer = await sharp(screenshotBuffer)
        .png({ quality: quality === 'high' ? 95 : quality === 'medium' ? 80 : 60 })
        .toBuffer();

      const id = uuidv4();
      const filename = `flyer_${id}.png`;
      
      await this.fileManager.saveGeneratedFile(optimizedBuffer, filename, 'png');

      return { id, filename, buffer: optimizedBuffer };

    } finally {
      await browser.close();
    }
  }

  getImageDimensions(quality) {
    switch (quality) {
      case 'high':
        return { width: 1200, height: 1600 };
      case 'medium':
        return { width: 800, height: 1067 };
      case 'low':
        return { width: 600, height: 800 };
      default:
        return { width: 1200, height: 1600 };
    }
  }

  async getGeneratedFile(id) {
    try {
      // Try both PDF and PNG extensions
      const extensions = ['pdf', 'png'];
      
      for (const ext of extensions) {
        const filename = `flyer_${id}.${ext}`;
        try {
          const filepath = await this.fileManager.getFileStream(filename);
          return { 
            success: true,
            filepath, 
            filename, 
            format: ext 
          };
        } catch (error) {
          // Continue to next extension
          continue;
        }
      }

      return ApiResponse.notFound('Generated flyer');
    } catch (error) {
      return ApiResponse.error('Failed to retrieve generated flyer', 'FILE_RETRIEVAL_ERROR', error.message);
    }
  }
}

module.exports = GenerationPresenter;
