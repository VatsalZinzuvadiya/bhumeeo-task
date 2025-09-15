import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { Progress } from './ui/progress';
import { Home, FileText, Download, Palette } from 'lucide-react';
import TemplateSelector from './TemplateSelector';
import ParameterForm from './ParameterForm';
import ImageUploader from './ImageUploader';
import GenerationPanel from './GenerationPanel';
import { Template, FlyerParameters, UploadedImage, GenerationResponse } from '../types';
import { templateApi, healthApi } from '../services/api';

type Step = 'template' | 'parameters' | 'images' | 'generate';

const FlyerGenerator: React.FC = () => {
  const [currentStep, setCurrentStep] = useState<Step>('template');
  const [selectedTemplate, setSelectedTemplate] = useState<Template | null>(null);
  const [parameters, setParameters] = useState<FlyerParameters>({
    Property_Description: '',
    Property_Location: '',
    Take_away_Text: '',
    CTA: '',
  });
  const [uploadedImages, setUploadedImages] = useState<UploadedImage[]>([]);
  const [generationResult, setGenerationResult] = useState<GenerationResponse | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [apiHealthy, setApiHealthy] = useState(false);

  useEffect(() => {
    checkApiHealth();
  }, []);

  const checkApiHealth = async () => {
    try {
      await healthApi.checkHealth();
      setApiHealthy(true);
    } catch (error) {
      setApiHealthy(false);
      console.error('API health check failed:', error);
    }
  };

  const getStepProgress = () => {
    const steps = ['template', 'parameters', 'images', 'generate'];
    const currentIndex = steps.indexOf(currentStep);
    return ((currentIndex + 1) / steps.length) * 100;
  };

  const getStepIcon = (step: Step) => {
    switch (step) {
      case 'template':
        return <Palette className="w-5 h-5" />;
      case 'parameters':
        return <FileText className="w-5 h-5" />;
      case 'images':
        return <Home className="w-5 h-5" />;
      case 'generate':
        return <Download className="w-5 h-5" />;
    }
  };

  const getStepTitle = (step: Step) => {
    switch (step) {
      case 'template':
        return 'Select Template';
      case 'parameters':
        return 'Property Details';
      case 'images':
        return 'Upload Images';
      case 'generate':
        return 'Generate Flyer';
    }
  };

  const canProceedToNext = () => {
    switch (currentStep) {
      case 'template':
        return selectedTemplate !== null;
      case 'parameters':
        return parameters.Property_Description && parameters.Property_Location && 
               parameters.Take_away_Text && parameters.CTA;
      case 'images':
        return uploadedImages.length > 0 && selectedTemplate?.imageSlots.every(slot => 
          uploadedImages.some(img => img.slot === slot.id)
        );
      case 'generate':
        return true;
    }
  };

  const handleNext = () => {
    const steps: Step[] = ['template', 'parameters', 'images', 'generate'];
    const currentIndex = steps.indexOf(currentStep);
    if (currentIndex < steps.length - 1) {
      setCurrentStep(steps[currentIndex + 1]);
    }
  };

  const handlePrevious = () => {
    const steps: Step[] = ['template', 'parameters', 'images', 'generate'];
    const currentIndex = steps.indexOf(currentStep);
    if (currentIndex > 0) {
      setCurrentStep(steps[currentIndex - 1]);
    }
  };

  const handleTemplateSelect = (template: Template) => {
    setSelectedTemplate(template);
    // Reset form data when template changes
    setParameters({
      Property_Description: '',
      Property_Location: '',
      Take_away_Text: '',
      CTA: '',
    });
    setUploadedImages([]);
    setGenerationResult(null);
  };

  const renderStepContent = () => {
    switch (currentStep) {
      case 'template':
        return (
          <TemplateSelector
            selectedTemplate={selectedTemplate}
            onTemplateSelect={handleTemplateSelect}
          />
        );
      case 'parameters':
        return (
          <ParameterForm
            template={selectedTemplate!}
            parameters={parameters}
            onParametersChange={setParameters}
          />
        );
      case 'images':
        return (
          <ImageUploader
            template={selectedTemplate!}
            uploadedImages={uploadedImages}
            onImagesChange={setUploadedImages}
          />
        );
      case 'generate':
        return (
          <GenerationPanel
            template={selectedTemplate!}
            parameters={parameters}
            images={uploadedImages}
            onGenerationComplete={setGenerationResult}
            generationResult={generationResult}
          />
        );
    }
  };

  if (!apiHealthy) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <Card className="w-full max-w-md">
          <CardHeader className="text-center">
            <CardTitle className="text-destructive">API Connection Error</CardTitle>
            <CardDescription>
              Unable to connect to the Flyer Generator API. Please ensure the backend server is running on port 4000.
            </CardDescription>
          </CardHeader>
          <CardContent className="text-center">
            <Button onClick={checkApiHealth} variant="outline">
              Retry Connection
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50">
      {/* Header */}
      <header className="bg-white/80 backdrop-blur-sm border-b sticky top-0 z-50">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 bg-primary rounded-lg flex items-center justify-center">
                <Home className="w-6 h-6 text-primary-foreground" />
              </div>
              <div>
                <h1 className="text-2xl font-bold text-foreground">Flyer Generator</h1>
                <p className="text-sm text-muted-foreground">Professional Real Estate Flyers</p>
              </div>
            </div>
            
            {/* Progress Indicator */}
            <div className="flex items-center space-x-4">
              <div className="text-sm text-muted-foreground">
                Step {['template', 'parameters', 'images', 'generate'].indexOf(currentStep) + 1} of 4
              </div>
              <Progress value={getStepProgress()} className="w-32" />
            </div>
          </div>
        </div>
      </header>

      {/* Step Navigation */}
      <div className="container mx-auto px-4 py-6">
        <div className="flex items-center justify-center mb-8">
          <div className="flex items-center space-x-4">
            {(['template', 'parameters', 'images', 'generate'] as Step[]).map((step, index) => {
              const isActive = step === currentStep;
              const isCompleted = ['template', 'parameters', 'images', 'generate'].indexOf(currentStep) > index;
              
              return (
                <div key={step} className="flex items-center">
                  <div
                    className={`flex items-center justify-center w-12 h-12 rounded-full border-2 transition-colors ${
                      isActive
                        ? 'bg-primary border-primary text-primary-foreground'
                        : isCompleted
                        ? 'bg-primary/10 border-primary text-primary'
                        : 'bg-background border-muted text-muted-foreground'
                    }`}
                  >
                    {getStepIcon(step)}
                  </div>
                  <div className="ml-3 text-sm">
                    <div className={`font-medium ${isActive ? 'text-primary' : 'text-muted-foreground'}`}>
                      {getStepTitle(step)}
                    </div>
                  </div>
                  {index < 3 && (
                    <div className={`w-16 h-0.5 mx-4 ${isCompleted ? 'bg-primary' : 'bg-muted'}`} />
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* Main Content */}
        <div className="max-w-4xl mx-auto">
          <Card className="shadow-lg">
            <CardContent className="p-8">
              {renderStepContent()}
            </CardContent>
          </Card>

          {/* Navigation Buttons */}
          <div className="flex justify-between mt-8">
            <Button
              variant="outline"
              onClick={handlePrevious}
              disabled={currentStep === 'template'}
            >
              Previous
            </Button>
            
            <Button
              onClick={handleNext}
              disabled={!canProceedToNext() || currentStep === 'generate'}
            >
              {currentStep === 'images' ? 'Generate Flyer' : 'Next'}
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default FlyerGenerator;
