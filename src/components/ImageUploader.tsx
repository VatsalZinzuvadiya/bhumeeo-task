import React, { useCallback, useState } from 'react';
import { useDropzone } from 'react-dropzone';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { Progress } from './ui/progress';
import { Upload, X, Image as ImageIcon, CheckCircle, AlertCircle } from 'lucide-react';
import { Template, UploadedImage } from '../types';
import { imageApi } from '../services/api';

interface ImageUploaderProps {
  template: Template;
  uploadedImages: UploadedImage[];
  onImagesChange: (images: UploadedImage[]) => void;
}

const ImageUploader: React.FC<ImageUploaderProps> = ({
  template,
  uploadedImages,
  onImagesChange,
}) => {
  const [uploadProgress, setUploadProgress] = useState<{ [key: string]: number }>({});
  const [isUploading, setIsUploading] = useState(false);

  const onDrop = useCallback(async (acceptedFiles: File[], rejectedFiles: any[], slotId: string) => {
    if (acceptedFiles.length === 0) return;

    const file = acceptedFiles[0];
    
    try {
      setIsUploading(true);
      setUploadProgress(prev => ({ ...prev, [slotId]: 0 }));

      // Create preview URL
      const previewUrl = URL.createObjectURL(file);

      // Simulate upload progress
      const progressInterval = setInterval(() => {
        setUploadProgress(prev => {
          const currentProgress = prev[slotId] || 0;
          if (currentProgress >= 90) {
            clearInterval(progressInterval);
            return prev;
          }
          return { ...prev, [slotId]: currentProgress + 10 };
        });
      }, 200);

      // Upload the image
      const response = await imageApi.uploadImages([file], [slotId]);
      
      clearInterval(progressInterval);
      setUploadProgress(prev => ({ ...prev, [slotId]: 100 }));

      if (response.success && response.data.images.length > 0) {
        const uploadedImage = response.data.images[0];
        
        // Add preview URL to the uploaded image
        const imageWithPreview: UploadedImage = {
          ...uploadedImage,
          preview: previewUrl,
          file: file
        };

        // Update the uploaded images array
        const updatedImages = uploadedImages.filter(img => img.slot !== slotId);
        updatedImages.push(imageWithPreview);
        onImagesChange(updatedImages);
      }

      // Clear progress after a delay
      setTimeout(() => {
        setUploadProgress(prev => {
          const newProgress = { ...prev };
          delete newProgress[slotId];
          return newProgress;
        });
      }, 1000);

    } catch (error) {
      console.error('Upload failed:', error);
      setUploadProgress(prev => {
        const newProgress = { ...prev };
        delete newProgress[slotId];
        return newProgress;
      });
    } finally {
      setIsUploading(false);
    }
  }, [uploadedImages, onImagesChange]);

  const removeImage = (slotId: string) => {
    const imageToRemove = uploadedImages.find(img => img.slot === slotId);
    if (imageToRemove?.preview) {
      URL.revokeObjectURL(imageToRemove.preview);
    }
    
    const updatedImages = uploadedImages.filter(img => img.slot !== slotId);
    onImagesChange(updatedImages);
  };

  const getImageForSlot = (slotId: string) => {
    return uploadedImages.find(img => img.slot === slotId);
  };

  const isSlotComplete = (slotId: string) => {
    return uploadedImages.some(img => img.slot === slotId);
  };

  const allRequiredSlotsComplete = () => {
    return template.imageSlots
      .filter(slot => slot.required)
      .every(slot => isSlotComplete(slot.id));
  };

  const ImageSlotCard: React.FC<{ slot: any }> = ({ slot }) => {
    const uploadedImage = getImageForSlot(slot.id);
    const progress = uploadProgress[slot.id];
    const isComplete = isSlotComplete(slot.id);

    const { getRootProps, getInputProps, isDragActive } = useDropzone({
      onDrop: (acceptedFiles, rejectedFiles) => onDrop(acceptedFiles, rejectedFiles, slot.id),
      accept: {
        'image/*': ['.jpeg', '.jpg', '.png', '.webp']
      },
      maxFiles: 1,
      maxSize: 10 * 1024 * 1024, // 10MB
      disabled: isUploading
    });

    return (
      <Card className={`relative ${isComplete ? 'border-green-200 bg-green-50' : slot.required ? 'border-red-200' : 'border-muted'}`}>
        <CardHeader className="pb-3">
          <div className="flex items-center justify-between">
            <CardTitle className="text-lg flex items-center gap-2">
              <ImageIcon className="w-5 h-5" />
              {slot.name}
              {slot.required && (
                <span className="text-xs bg-red-100 text-red-800 px-2 py-1 rounded">Required</span>
              )}
            </CardTitle>
            {isComplete && (
              <CheckCircle className="w-5 h-5 text-green-600" />
            )}
          </div>
          <CardDescription>
            Recommended: {slot.width} × {slot.height}px
          </CardDescription>
        </CardHeader>

        <CardContent>
          {uploadedImage ? (
            <div className="space-y-3">
              <div className="relative group">
                <img
                  src={uploadedImage.preview}
                  alt={slot.name}
                  className="w-full h-48 object-cover rounded-md"
                />
                <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity rounded-md flex items-center justify-center">
                  <Button
                    variant="destructive"
                    size="sm"
                    onClick={() => removeImage(slot.id)}
                  >
                    <X className="w-4 h-4 mr-2" />
                    Remove
                  </Button>
                </div>
              </div>
              
              <div className="text-sm text-muted-foreground">
                <p className="font-medium">{uploadedImage.originalName}</p>
                <p>{(uploadedImage.size / 1024 / 1024).toFixed(2)} MB</p>
              </div>
            </div>
          ) : (
            <div
              {...getRootProps()}
              className={`border-2 border-dashed rounded-lg p-6 text-center cursor-pointer transition-colors ${
                isDragActive
                  ? 'border-primary bg-primary/5'
                  : 'border-muted-foreground/25 hover:border-primary hover:bg-primary/5'
              }`}
            >
              <input {...getInputProps()} />
              
              {progress !== undefined ? (
                <div className="space-y-3">
                  <Upload className="w-8 h-8 mx-auto text-primary animate-pulse" />
                  <div>
                    <p className="text-sm font-medium">Uploading...</p>
                    <Progress value={progress} className="mt-2" />
                  </div>
                </div>
              ) : (
                <div className="space-y-3">
                  <Upload className="w-8 h-8 mx-auto text-muted-foreground" />
                  <div>
                    <p className="text-sm font-medium">
                      {isDragActive ? 'Drop image here' : 'Click or drag image here'}
                    </p>
                    <p className="text-xs text-muted-foreground mt-1">
                      JPEG, PNG, WebP up to 10MB
                    </p>
                  </div>
                </div>
              )}
            </div>
          )}
        </CardContent>
      </Card>
    );
  };

  return (
    <div className="space-y-6">
      <div className="text-center">
        <h2 className="text-3xl font-bold text-foreground mb-2">Upload Property Images</h2>
        <p className="text-muted-foreground">
          Upload high-quality images for your {template.name} flyer
        </p>
      </div>

      {/* Upload Progress Summary */}
      {Object.keys(uploadProgress).length > 0 && (
        <Card className="bg-blue-50 border-blue-200">
          <CardContent className="pt-6">
            <div className="flex items-center gap-3">
              <Upload className="w-5 h-5 text-blue-600 animate-pulse" />
              <div className="flex-1">
                <p className="font-medium text-blue-900">Uploading images...</p>
                <p className="text-sm text-blue-700">Please wait while we process your images</p>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Image Slots Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {template.imageSlots.map((slot) => (
          <ImageSlotCard key={slot.id} slot={slot} />
        ))}
      </div>

      {/* Upload Requirements Summary */}
      <Card className="bg-muted/50">
        <CardContent className="pt-6">
          <div className="flex items-start gap-3">
            <AlertCircle className="w-5 h-5 text-muted-foreground mt-0.5" />
            <div>
              <h4 className="font-medium mb-2">Image Requirements</h4>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-2 text-sm text-muted-foreground">
                {template.imageSlots.map((slot) => {
                  const isComplete = isSlotComplete(slot.id);
                  return (
                    <div key={slot.id} className="flex items-center gap-2">
                      <div className={`w-2 h-2 rounded-full ${isComplete ? 'bg-green-500' : slot.required ? 'bg-red-500' : 'bg-yellow-500'}`} />
                      {slot.name} {isComplete ? '✓' : slot.required ? '(Required)' : '(Optional)'}
                    </div>
                  );
                })}
              </div>
              
              {!allRequiredSlotsComplete() && (
                <div className="mt-3 p-3 bg-red-50 border border-red-200 rounded-md">
                  <p className="text-sm text-red-800">
                    Please upload all required images to proceed to the next step.
                  </p>
                </div>
              )}
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Upload Tips */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Image Upload Tips</CardTitle>
        </CardHeader>
        <CardContent>
          <ul className="space-y-2 text-sm text-muted-foreground">
            <li className="flex items-start gap-2">
              <span className="text-primary">•</span>
              Use high-resolution images (at least 1200px wide) for best print quality
            </li>
            <li className="flex items-start gap-2">
              <span className="text-primary">•</span>
              Ensure images are well-lit and showcase the property's best features
            </li>
            <li className="flex items-start gap-2">
              <span className="text-primary">•</span>
              Supported formats: JPEG, PNG, WebP (max 10MB per image)
            </li>
            <li className="flex items-start gap-2">
              <span className="text-primary">•</span>
              Images will be automatically optimized for web and print use
            </li>
          </ul>
        </CardContent>
      </Card>
    </div>
  );
};

export default ImageUploader;
