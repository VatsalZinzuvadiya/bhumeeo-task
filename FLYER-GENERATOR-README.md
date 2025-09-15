# Flyer Generator System

A comprehensive flyer generation system with API backend and beautiful UI frontend for creating professional real estate flyers. Built with Node.js Express API (MVP architecture) and React 18+ with TypeScript and shadcn/ui components.

## 🚀 Features

### Backend API
- **MVP Architecture**: Clean separation with Models, Views, and Presenters
- **Swagger Documentation**: Complete API documentation at `/api/docs`
- **File Processing**: Puppeteer for PDF generation, Sharp for image processing
- **Template System**: Dynamic parameter replacement with real estate templates
- **File Upload**: Multer integration with image optimization
- **Security**: Helmet, rate limiting, and input validation

### Frontend UI
- **Modern Design**: React 18+ with TypeScript and shadcn/ui components
- **Responsive**: Mobile-first design with Tailwind CSS
- **Step-by-Step Workflow**: Template selection → Parameters → Images → Generation
- **Drag & Drop**: Image upload with preview and validation
- **Real-time Feedback**: Progress indicators and form validation

### Templates
- **Modern Luxury**: Elegant design for luxury properties
- **Classic Realtor**: Traditional professional layout
- **Modern Minimalist**: Clean contemporary design
- **Customizable Parameters**: Property description, highlights, location, CTA
- **Multiple Image Slots**: Support for 2-3 property images per template

## 🛠 Tech Stack

**Backend:**
- Node.js with Express.js
- Puppeteer (PDF generation)
- Sharp (image processing)
- Multer (file uploads)
- Swagger/OpenAPI 3.0
- Joi (validation)

**Frontend:**
- React 18+ with TypeScript
- shadcn/ui components
- Tailwind CSS
- React Hook Form
- Axios for API calls
- React Dropzone

## 📋 Installation & Setup

### Prerequisites
- Node.js (v16 or higher)
- npm or yarn

### Quick Start

1. **Install Dependencies**
   ```bash
   # Run the installation script
   ./install-deps.bat
   
   # Or manually:
   cd api && npm install
   cd .. && npm install
   ```

2. **Start the System**
   ```bash
   # Run both servers
   ./start-servers.bat
   
   # Or manually:
   # Terminal 1 - Backend API
   cd api && npm run dev
   
   # Terminal 2 - Frontend
   npm run dev
   ```

3. **Access the Application**
   - **Frontend**: http://localhost:3000
   - **Backend API**: http://localhost:4000
   - **API Documentation**: http://localhost:4000/api/docs

## 📖 API Documentation

### Core Endpoints

#### Templates
- `GET /api/templates` - Get all templates
- `GET /api/templates/:id` - Get specific template
- `GET /api/templates/:id/content` - Get template HTML/CSS
- `POST /api/templates` - Create new template

#### Generation
- `POST /api/upload/images` - Upload property images
- `POST /api/generate/flyer` - Generate flyer
- `GET /api/generate/:id/download` - Download generated flyer

#### Utility
- `GET /api/health` - Health check
- `GET /api/docs` - Swagger documentation

### Sample Request
```json
{
  "templateId": "template_modern_luxury",
  "parameters": {
    "Property_Description": "Beautiful 3-Bedroom Home with Swimming Pool – For Sale in Albany, NY 12034",
    "Property_Location": "Prime Location in Albany 12034",
    "Take_away_Text": "Your Dream Home Awaits! Don't miss this rare opportunity...",
    "CTA": "Call today to schedule a private showing!"
  },
  "images": [
    {
      "slot": "image_1",
      "filename": "main-property.jpg",
      "originalName": "house-front.jpg",
      "mimetype": "image/jpeg",
      "size": 2048576
    }
  ],
  "outputFormat": "pdf",
  "quality": "high"
}
```

## 🎨 Template Parameters

Each template supports these dynamic parameters:

- **Property_Description**: Main headline (max 200 chars)
- **Property_Highlights_line_1-6**: Bullet points (max 100 chars each)
- **Property_Location**: Address/area information (max 150 chars)
- **Take_away_Text**: Compelling description paragraph (max 300 chars)
- **CTA**: Call-to-action text (max 100 chars)

## 📁 Project Structure

```
canva-editor/
├── api/                          # Backend API
│   ├── models/                   # Data models
│   │   ├── Template.js
│   │   ├── FlyerData.js
│   │   └── FileManager.js
│   ├── views/                    # Response formatting
│   │   └── ApiResponse.js
│   ├── presenters/               # Business logic
│   │   ├── TemplatePresenter.js
│   │   ├── GenerationPresenter.js
│   │   └── ValidationPresenter.js
│   ├── routes/                   # API routes
│   │   ├── templates.js
│   │   └── generation.js
│   ├── config/                   # Configuration
│   │   └── swagger.js
│   ├── data/                     # Template data
│   │   └── templates.json
│   └── app.js                    # Main server file
├── src/                          # Frontend React app
│   ├── components/               # React components
│   │   ├── ui/                   # shadcn/ui components
│   │   ├── FlyerGenerator.tsx    # Main app component
│   │   ├── TemplateSelector.tsx  # Template selection
│   │   ├── ParameterForm.tsx     # Form for parameters
│   │   ├── ImageUploader.tsx     # Image upload component
│   │   └── GenerationPanel.tsx   # Generation & download
│   ├── services/                 # API services
│   │   └── api.ts
│   ├── types/                    # TypeScript types
│   │   └── index.ts
│   └── lib/                      # Utilities
│       └── utils.ts
└── public/                       # Static assets
```

## 🔧 Development

### Adding New Templates

1. Create template HTML/CSS in `api/data/templates.json`
2. Define parameters and image slots
3. Test with the API endpoints

### Customizing UI

The frontend uses shadcn/ui components with Tailwind CSS. Customize:
- Colors in `tailwind.config.js`
- Component styles in `src/components/ui/`
- Layout in main components

### API Extensions

Add new endpoints in `api/routes/` following the MVP pattern:
- Models for data structure
- Views for response formatting  
- Presenters for business logic

## 🚀 Deployment

### Backend
- Deploy to any Node.js hosting (Heroku, DigitalOcean, AWS)
- Set environment variables for production
- Configure file storage (local or cloud)

### Frontend
- Build with `npm run build`
- Deploy to Netlify, Vercel, or any static hosting
- Update API base URL in `src/services/api.ts`

## 📝 Sample Data

Use this sample data for testing:

```
Property_Description: "Beautiful 3-Bedroom Home with Swimming Pool – For Sale in Albany, NY 12034"
Property_Highlights: 
  - Spacious 3,400 sq. ft. of living space
  - 3 Large Bedrooms designed for comfort  
  - Sparkling private swimming pool
  - Modern kitchen with premium finishes
  - Open floor plan with abundant natural light
  - Beautifully landscaped yard, perfect for gatherings
Property_Location: "Prime Location in Albany 12034 – Close to schools, shopping, and major highways"
Take_away_Text: "Your Dream Home Awaits! Don't miss this rare opportunity to own a stunning, move-in-ready property."
CTA: "Call today to schedule a private showing!"
```

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## 📄 License

MIT License with No Resale Clause

---

**Built with ❤️ for real estate professionals**
