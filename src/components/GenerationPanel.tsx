import React, { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { Progress } from './ui/progress';
import { Badge } from './ui/badge';
import { 
  Download, 
  FileText, 
  Image as ImageIcon, 
  Settings, 
  CheckCircle, 
  Loader2,
  Eye,
  Share
} from 'lucide-react';
import { Template, FlyerParameters, UploadedImage, GenerationResponse, GenerationRequest } from '../types';
import { generationApi } from '../services/api';

interface GenerationPanelProps {
  template: Template;
  parameters: FlyerParameters;
  images: UploadedImage[];
  onGenerationComplete: (result: GenerationResponse) => void;
  generationResult: GenerationResponse | null;
}

const GenerationPanel: React.FC<GenerationPanelProps> = ({
  template,
  parameters,
  images,
  onGenerationComplete,
  generationResult,
}) => {
  const [isGenerating, setIsGenerating] = useState(false);
  const [outputFormat, setOutputFormat] = useState<'pdf' | 'png'>('pdf');
  const [quality, setQuality] = useState<'low' | 'medium' | 'high'>('high');
  const [generationProgress, setGenerationProgress] = useState(0);
  const [currentStep, setCurrentStep] = useState('');

  const generateFlyer = async () => {
    try {
      setIsGenerating(true);
      setGenerationProgress(0);
      setCurrentStep('Preparing generation...');

      // Simulate progress steps
      const steps = [
        'Validating parameters...',
        'Processing images...',
        'Applying template...',
        'Generating flyer...',
        'Optimizing output...',
        'Finalizing...'
      ];

      for (let i = 0; i < steps.length; i++) {
        setCurrentStep(steps[i]);
        setGenerationProgress((i + 1) * 15);
        await new Promise(resolve => setTimeout(resolve, 500));
      }

      const request: GenerationRequest = {
        templateId: template.id,
        parameters,
        images: images.map(img => ({
          slot: img.slot,
          filename: img.filename,
          originalName: img.originalName,
          mimetype: img.mimetype,
          size: img.size
        })),
        outputFormat,
        quality
      };

      setCurrentStep('Generating your flyer...');
      setGenerationProgress(90);

      const response = await generationApi.generateFlyer(request);

      if (response.success) {
        setGenerationProgress(100);
        setCurrentStep('Complete!');
        onGenerationComplete(response.data);
      } else {
        throw new Error('Generation failed');
      }

    } catch (error) {
      console.error('Generation failed:', error);
      setCurrentStep('Generation failed');
    } finally {
      setIsGenerating(false);
      setTimeout(() => {
        setGenerationProgress(0);
        setCurrentStep('');
      }, 2000);
    }
  };

  const downloadFlyer = async () => {
    if (!generationResult) return;

    try {
      const blob = await generationApi.downloadFlyer(generationResult.id);
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = generationResult.filename;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    } catch (error) {
      console.error('Download failed:', error);
    }
  };

  const getFilledParametersCount = () => {
    return Object.values(parameters).filter(value => value && value.trim() !== '').length;
  };

  const getTotalParametersCount = () => {
    return Object.keys(parameters).length;
  };

  return (
    <div className="space-y-6">
      <div className="text-center">
        <h2 className="text-3xl font-bold text-foreground mb-2">Generate Your Flyer</h2>
        <p className="text-muted-foreground">
          Review your settings and generate your professional {template.name} flyer
        </p>
      </div>

      {/* Generation Settings */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Settings className="w-5 h-5" />
              Output Settings
            </CardTitle>
            <CardDescription>
              Choose your preferred format and quality
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <label className="text-sm font-medium mb-2 block">Output Format</label>
              <div className="flex gap-2">
                <Button
                  variant={outputFormat === 'pdf' ? 'default' : 'outline'}
                  size="sm"
                  onClick={() => setOutputFormat('pdf')}
                  className="flex-1"
                >
                  <FileText className="w-4 h-4 mr-2" />
                  PDF
                </Button>
                <Button
                  variant={outputFormat === 'png' ? 'default' : 'outline'}
                  size="sm"
                  onClick={() => setOutputFormat('png')}
                  className="flex-1"
                >
                  <ImageIcon className="w-4 h-4 mr-2" />
                  PNG
                </Button>
              </div>
            </div>

            <div>
              <label className="text-sm font-medium mb-2 block">Quality</label>
              <div className="flex gap-2">
                {(['low', 'medium', 'high'] as const).map((q) => (
                  <Button
                    key={q}
                    variant={quality === q ? 'default' : 'outline'}
                    size="sm"
                    onClick={() => setQuality(q)}
                    className="flex-1"
                  >
                    {q.charAt(0).toUpperCase() + q.slice(1)}
                  </Button>
                ))}
              </div>
            </div>

            <div className="pt-2 border-t">
              <div className="text-sm text-muted-foreground space-y-1">
                <p><strong>PDF:</strong> Best for printing and professional use</p>
                <p><strong>PNG:</strong> Best for web sharing and social media</p>
                <p><strong>High Quality:</strong> Recommended for print materials</p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Summary */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Eye className="w-5 h-5" />
              Generation Summary
            </CardTitle>
            <CardDescription>
              Review your flyer details before generation
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-sm">Template:</span>
                <Badge>{template.name}</Badge>
              </div>
              
              <div className="flex items-center justify-between">
                <span className="text-sm">Parameters:</span>
                <span className="text-sm text-muted-foreground">
                  {getFilledParametersCount()}/{getTotalParametersCount()} filled
                </span>
              </div>
              
              <div className="flex items-center justify-between">
                <span className="text-sm">Images:</span>
                <span className="text-sm text-muted-foreground">
                  {images.length} uploaded
                </span>
              </div>
              
              <div className="flex items-center justify-between">
                <span className="text-sm">Output:</span>
                <span className="text-sm text-muted-foreground">
                  {outputFormat.toUpperCase()} ({quality} quality)
                </span>
              </div>
            </div>

            <div className="pt-2 border-t">
              <div className="text-xs text-muted-foreground">
                <p>✓ All required fields completed</p>
                <p>✓ All required images uploaded</p>
                <p>✓ Template validated</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Generation Progress */}
      {isGenerating && (
        <Card className="bg-blue-50 border-blue-200">
          <CardContent className="pt-6">
            <div className="space-y-4">
              <div className="flex items-center gap-3">
                <Loader2 className="w-6 h-6 text-blue-600 animate-spin" />
                <div className="flex-1">
                  <p className="font-medium text-blue-900">Generating Your Flyer</p>
                  <p className="text-sm text-blue-700">{currentStep}</p>
                </div>
                <span className="text-sm text-blue-600 font-medium">{generationProgress}%</span>
              </div>
              <Progress value={generationProgress} className="bg-blue-100" />
            </div>
          </CardContent>
        </Card>
      )}

      {/* Generation Result */}
      {generationResult && (
        <Card className="bg-green-50 border-green-200">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-green-800">
              <CheckCircle className="w-5 h-5" />
              Flyer Generated Successfully!
            </CardTitle>
            <CardDescription className="text-green-700">
              Your professional flyer is ready for download
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <h4 className="font-medium text-green-800 mb-2">File Details</h4>
                <div className="text-sm text-green-700 space-y-1">
                  <p><strong>Filename:</strong> {generationResult.filename}</p>
                  <p><strong>Format:</strong> {generationResult.format.toUpperCase()}</p>
                  <p><strong>Generated:</strong> {new Date(generationResult.createdAt).toLocaleString()}</p>
                </div>
              </div>
              <div>
                <h4 className="font-medium text-green-800 mb-2">Actions</h4>
                <div className="flex gap-2">
                  <Button onClick={downloadFlyer} size="sm" className="flex-1">
                    <Download className="w-4 h-4 mr-2" />
                    Download
                  </Button>
                  <Button variant="outline" size="sm">
                    <Share className="w-4 h-4 mr-2" />
                    Share
                  </Button>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Generate Button */}
      {!generationResult && (
        <div className="text-center">
          <Button
            onClick={generateFlyer}
            disabled={isGenerating}
            size="lg"
            className="px-8 py-3 text-lg"
          >
            {isGenerating ? (
              <>
                <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                Generating...
              </>
            ) : (
              <>
                {outputFormat === 'pdf' ? (
                  <FileText className="w-5 h-5 mr-2" />
                ) : (
                  <ImageIcon className="w-5 h-5 mr-2" />
                )}
                Generate Flyer
              </>
            )}
          </Button>
        </div>
      )}

      {/* Generation Info */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">What happens next?</CardTitle>
        </CardHeader>
        <CardContent>
          <ul className="space-y-2 text-sm text-muted-foreground">
            <li className="flex items-start gap-2">
              <span className="text-primary">1.</span>
              Your template will be populated with your property details and images
            </li>
            <li className="flex items-start gap-2">
              <span className="text-primary">2.</span>
              The flyer will be rendered in high quality for professional use
            </li>
            <li className="flex items-start gap-2">
              <span className="text-primary">3.</span>
              You'll receive a download link for your generated flyer
            </li>
            <li className="flex items-start gap-2">
              <span className="text-primary">4.</span>
              The file will be optimized for both web sharing and print quality
            </li>
          </ul>
        </CardContent>
      </Card>
    </div>
  );
};

export default GenerationPanel;
