import React from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Input } from './ui/input';
import { Textarea } from './ui/textarea';
import { Label } from './ui/label';
import { Badge } from './ui/badge';
import { FileText, AlertCircle } from 'lucide-react';
import { Template, FlyerParameters } from '../types';

interface ParameterFormProps {
  template: Template;
  parameters: FlyerParameters;
  onParametersChange: (parameters: FlyerParameters) => void;
}

const ParameterForm: React.FC<ParameterFormProps> = ({
  template,
  parameters,
  onParametersChange,
}) => {
  const handleInputChange = (field: keyof FlyerParameters, value: string) => {
    onParametersChange({
      ...parameters,
      [field]: value,
    });
  };

  const getCharacterCount = (field: keyof FlyerParameters) => {
    return parameters[field]?.length || 0;
  };

  const getMaxLength = (paramName: string) => {
    const param = template.parameters.find(p => p.name === paramName);
    return param?.maxLength || 500;
  };

  const isFieldRequired = (paramName: string) => {
    const param = template.parameters.find(p => p.name === paramName);
    return param?.required || false;
  };

  const getFieldPlaceholder = (paramName: string) => {
    const param = template.parameters.find(p => p.name === paramName);
    return param?.placeholder || '';
  };

  const sampleData = {
    Property_Description: "Beautiful 3-Bedroom Home with Swimming Pool – For Sale in Albany, NY 12034",
    Property_Highlights_line_1: "Spacious 3,400 sq. ft. of living space",
    Property_Highlights_line_2: "3 Large Bedrooms designed for comfort",
    Property_Highlights_line_3: "Sparkling private swimming pool",
    Property_Highlights_line_4: "Modern kitchen with premium finishes",
    Property_Highlights_line_5: "Open floor plan with abundant natural light",
    Property_Highlights_line_6: "Beautifully landscaped yard, perfect for gatherings",
    Property_Location: "Prime Location in Albany 12034 – Close to schools, shopping, and major highways",
    Take_away_Text: "Your Dream Home Awaits! Don't miss this rare opportunity to own a stunning, move-in-ready property.",
    CTA: "Call today to schedule a private showing!"
  };

  const fillSampleData = () => {
    onParametersChange(sampleData);
  };

  return (
    <div className="space-y-6">
      <div className="text-center">
        <h2 className="text-3xl font-bold text-foreground mb-2">Property Details</h2>
        <p className="text-muted-foreground">
          Fill in the details for your {template.name} flyer
        </p>
      </div>

      {/* Sample Data Button */}
      <Card className="bg-blue-50 border-blue-200">
        <CardContent className="pt-6">
          <div className="flex items-center justify-between">
            <div>
              <h4 className="font-medium text-blue-900">Need inspiration?</h4>
              <p className="text-sm text-blue-700">Use our sample property data to get started quickly</p>
            </div>
            <button
              onClick={fillSampleData}
              className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors text-sm"
            >
              Use Sample Data
            </button>
          </div>
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Main Property Information */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <FileText className="w-5 h-5" />
              Main Information
            </CardTitle>
            <CardDescription>
              Primary property details and description
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {/* Property Description */}
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <Label htmlFor="property-description" className="flex items-center gap-2">
                  Property Description
                  {isFieldRequired('Property_Description') && (
                    <Badge variant="destructive" className="text-xs">Required</Badge>
                  )}
                </Label>
                <span className="text-xs text-muted-foreground">
                  {getCharacterCount('Property_Description')}/{getMaxLength('Property_Description')}
                </span>
              </div>
              <Textarea
                id="property-description"
                placeholder={getFieldPlaceholder('Property_Description')}
                value={parameters.Property_Description}
                onChange={(e) => handleInputChange('Property_Description', e.target.value)}
                maxLength={getMaxLength('Property_Description')}
                className="min-h-[80px]"
              />
            </div>

            {/* Property Location */}
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <Label htmlFor="property-location" className="flex items-center gap-2">
                  Property Location
                  {isFieldRequired('Property_Location') && (
                    <Badge variant="destructive" className="text-xs">Required</Badge>
                  )}
                </Label>
                <span className="text-xs text-muted-foreground">
                  {getCharacterCount('Property_Location')}/{getMaxLength('Property_Location')}
                </span>
              </div>
              <Input
                id="property-location"
                placeholder={getFieldPlaceholder('Property_Location')}
                value={parameters.Property_Location}
                onChange={(e) => handleInputChange('Property_Location', e.target.value)}
                maxLength={getMaxLength('Property_Location')}
              />
            </div>

            {/* Take Away Text */}
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <Label htmlFor="takeaway-text" className="flex items-center gap-2">
                  Compelling Description
                  {isFieldRequired('Take_away_Text') && (
                    <Badge variant="destructive" className="text-xs">Required</Badge>
                  )}
                </Label>
                <span className="text-xs text-muted-foreground">
                  {getCharacterCount('Take_away_Text')}/{getMaxLength('Take_away_Text')}
                </span>
              </div>
              <Textarea
                id="takeaway-text"
                placeholder={getFieldPlaceholder('Take_away_Text')}
                value={parameters.Take_away_Text}
                onChange={(e) => handleInputChange('Take_away_Text', e.target.value)}
                maxLength={getMaxLength('Take_away_Text')}
                className="min-h-[80px]"
              />
            </div>

            {/* Call to Action */}
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <Label htmlFor="cta" className="flex items-center gap-2">
                  Call to Action
                  {isFieldRequired('CTA') && (
                    <Badge variant="destructive" className="text-xs">Required</Badge>
                  )}
                </Label>
                <span className="text-xs text-muted-foreground">
                  {getCharacterCount('CTA')}/{getMaxLength('CTA')}
                </span>
              </div>
              <Input
                id="cta"
                placeholder={getFieldPlaceholder('CTA')}
                value={parameters.CTA}
                onChange={(e) => handleInputChange('CTA', e.target.value)}
                maxLength={getMaxLength('CTA')}
              />
            </div>
          </CardContent>
        </Card>

        {/* Property Highlights */}
        <Card>
          <CardHeader>
            <CardTitle>Property Highlights</CardTitle>
            <CardDescription>
              Key features and selling points (up to 6 highlights)
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {[1, 2, 3, 4, 5, 6].map((num) => {
              const fieldName = `Property_Highlights_line_${num}` as keyof FlyerParameters;
              return (
                <div key={num} className="space-y-2">
                  <div className="flex items-center justify-between">
                    <Label htmlFor={`highlight-${num}`}>
                      Highlight {num}
                    </Label>
                    <span className="text-xs text-muted-foreground">
                      {getCharacterCount(fieldName)}/{getMaxLength(`Property_Highlights_line_${num}`)}
                    </span>
                  </div>
                  <Input
                    id={`highlight-${num}`}
                    placeholder={`Property highlight ${num}...`}
                    value={parameters[fieldName] || ''}
                    onChange={(e) => handleInputChange(fieldName, e.target.value)}
                    maxLength={getMaxLength(`Property_Highlights_line_${num}`)}
                  />
                </div>
              );
            })}
          </CardContent>
        </Card>
      </div>

      {/* Form Validation Summary */}
      <Card className="bg-muted/50">
        <CardContent className="pt-6">
          <div className="flex items-start gap-3">
            <AlertCircle className="w-5 h-5 text-muted-foreground mt-0.5" />
            <div>
              <h4 className="font-medium mb-2">Form Requirements</h4>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-2 text-sm text-muted-foreground">
                <div className="flex items-center gap-2">
                  <div className={`w-2 h-2 rounded-full ${parameters.Property_Description ? 'bg-green-500' : 'bg-red-500'}`} />
                  Property Description {parameters.Property_Description ? '✓' : '(Required)'}
                </div>
                <div className="flex items-center gap-2">
                  <div className={`w-2 h-2 rounded-full ${parameters.Property_Location ? 'bg-green-500' : 'bg-red-500'}`} />
                  Property Location {parameters.Property_Location ? '✓' : '(Required)'}
                </div>
                <div className="flex items-center gap-2">
                  <div className={`w-2 h-2 rounded-full ${parameters.Take_away_Text ? 'bg-green-500' : 'bg-red-500'}`} />
                  Compelling Description {parameters.Take_away_Text ? '✓' : '(Required)'}
                </div>
                <div className="flex items-center gap-2">
                  <div className={`w-2 h-2 rounded-full ${parameters.CTA ? 'bg-green-500' : 'bg-red-500'}`} />
                  Call to Action {parameters.CTA ? '✓' : '(Required)'}
                </div>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default ParameterForm;
