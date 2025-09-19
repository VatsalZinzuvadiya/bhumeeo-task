const fs = require('fs').promises;
const path = require('path');
const sharp = require('sharp');
const { v4: uuidv4 } = require('uuid');

/**
 * FileManager Model - File operations and storage management
 */
class FileManager {
  constructor() {
    this.uploadsDir = path.join(__dirname, '../uploads');
    this.templatesDir = path.join(__dirname, '../templates');
    this.outputDir = path.join(__dirname, '../output');
    this.initDirectories();
  }

  async initDirectories() {
    try {
      await fs.mkdir(this.uploadsDir, { recursive: true });
      await fs.mkdir(this.templatesDir, { recursive: true });
      await fs.mkdir(this.outputDir, { recursive: true });
    } catch (error) {
      console.error('Error creating directories:', error);
    }
  }

  async saveUploadedImage(file, slot) {
    const originalExt = path.extname(file.originalname).toLowerCase();
    // Determine intended output format based on mimetype / extension
    let format = 'jpeg';
    if (file.mimetype === 'image/png' || originalExt === '.png') format = 'png';
    else if (file.mimetype === 'image/webp' || originalExt === '.webp') format = 'webp';
    // Normalize extension for the chosen format
    const outExt = format === 'jpeg' ? '.jpg' : `.${format}`;
    const filename = `${uuidv4()}_${slot}${outExt}`;
    const filepath = path.join(this.uploadsDir, filename);

    try {
      // Optimize and resize image using Sharp while preserving/setting format
      let pipeline = sharp(file.buffer)
        .resize(1200, 800, {
          fit: 'cover',
          withoutEnlargement: true
        });

      if (format === 'png') {
        pipeline = pipeline.png({ compressionLevel: 9, quality: 90 });
      } else if (format === 'webp') {
        pipeline = pipeline.webp({ quality: 85 });
      } else {
        pipeline = pipeline.jpeg({ quality: 85 });
      }

      await pipeline.toFile(filepath);

      return {
        filename,
        filepath,
        originalName: file.originalname,
        mimetype: format === 'png' ? 'image/png' : format === 'webp' ? 'image/webp' : 'image/jpeg',
        size: file.size
      };
    } catch (error) {
      throw new Error(`Failed to save image: ${error.message}`);
    }
  }

  async deleteFile(filename) {
    try {
      const filepath = path.join(this.uploadsDir, filename);
      await fs.unlink(filepath);
      return true;
    } catch (error) {
      console.error('Error deleting file:', error);
      return false;
    }
  }

  async saveGeneratedFile(buffer, filename, format) {
    const filepath = path.join(this.outputDir, filename);
    
    try {
      await fs.writeFile(filepath, buffer);
      return filepath;
    } catch (error) {
      throw new Error(`Failed to save generated file: ${error.message}`);
    }
  }

  async getFileStream(filename, directory = 'output') {
    const dirPath = directory === 'uploads' ? this.uploadsDir : this.outputDir;
    const filepath = path.join(dirPath, filename);
    
    try {
      await fs.access(filepath);
      return filepath;
    } catch (error) {
      throw new Error(`File not found: ${filename}`);
    }
  }

  async cleanupOldFiles(maxAge = 24 * 60 * 60 * 1000) { // 24 hours default
    const directories = [this.uploadsDir, this.outputDir];
    
    for (const dir of directories) {
      try {
        const files = await fs.readdir(dir);
        const now = Date.now();
        
        for (const file of files) {
          const filepath = path.join(dir, file);
          const stats = await fs.stat(filepath);
          
          if (now - stats.mtime.getTime() > maxAge) {
            await fs.unlink(filepath);
            console.log(`Cleaned up old file: ${file}`);
          }
        }
      } catch (error) {
        console.error(`Error cleaning up directory ${dir}:`, error);
      }
    }
  }

  getUploadPath(filename) {
    return path.join(this.uploadsDir, filename);
  }

  getOutputPath(filename) {
    return path.join(this.outputDir, filename);
  }
}

module.exports = FileManager;
