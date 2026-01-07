# 🦷 OralScan - Complete Architecture Documentation

## 📋 Table of Contents
1. [Overview](#overview)
2. [Frontend Architecture](#frontend-architecture)
3. [Backend Architecture](#backend-architecture)
4. [AI Model Integration](#ai-model-integration)
5. [Technology Stack](#technology-stack)
6. [Data Flow](#data-flow)
7. [System Architecture Diagram](#system-architecture-diagram)

---

## 🎯 Overview

**OralScan** is a comprehensive AI-powered mobile application for oral cancer screening. It combines a React Native frontend with a Python backend inference server to provide real-time image analysis using a deep learning model.

### Key Features
- **Patient Management**: Complete CRUD operations for patient records
- **Image Analysis**: AI-powered oral cancer detection from images
- **Real-time Dashboard**: Statistics and analytics
- **Report Generation**: Detailed analysis reports
- **Offline Support**: Local data storage with AsyncStorage

---

## 📱 Frontend Architecture

### Framework & Platform
- **Framework**: React Native with Expo SDK 54
- **Language**: TypeScript 5.9.2
- **Platform**: Cross-platform (iOS, Android, Web)

### Core Technologies

#### 1. **React Native & Expo**
```json
"react-native": "0.81.5"
"expo": "^54.0.0"
```
- Expo provides managed workflow for easy development
- Built-in support for camera, file system, and native modules
- Hot reloading and over-the-air updates

#### 2. **Navigation**
```json
"@react-navigation/native": "^7.1.16"
"@react-navigation/drawer": "^7.5.5"
```
- Drawer navigation for main app structure
- Stack navigation for screen transitions
- Custom drawer with medical-themed UI

#### 3. **State Management**
- React Hooks (`useState`, `useEffect`, `useContext`)
- Context API for theme management
- Local state for component-level data

#### 4. **Data Persistence**
```json
"@react-native-async-storage/async-storage": "2.2.0"
```
- **AsyncStorage** for local database
- Stores patients, scans, user data, testimonials
- No external database required for basic functionality

#### 5. **Image Handling**
```json
"expo-image-picker": "~17.0.8"
"expo-image-manipulator": "~14.0.7"
"expo-camera": "~17.0.8"
```
- Camera integration for taking photos
- Gallery access for image selection
- Image preprocessing (resize, compress, base64 encoding)
- Image manipulation utilities

#### 6. **UI Components**
```json
"react-native-paper": "^5.14.5"
"react-native-vector-icons": "^10.3.0"
"react-native-chart-kit": "^6.12.0"
```
- Material Design components (React Native Paper)
- Custom styled components
- Charts for data visualization
- Professional medical app UI

#### 7. **Form Handling**
```json
"formik": "^2.4.6"
"yup": "^1.6.1"
```
- Form validation and management
- Patient registration forms
- Login forms

#### 8. **File System & Sharing**
```json
"expo-file-system": "~19.0.17"
"expo-sharing": "~14.0.7"
"expo-print": "~15.0.7"
"react-native-html-to-pdf": "^0.12.0"
```
- File operations
- PDF report generation
- Share functionality

### Frontend Structure

```
src/
├── navigation/
│   ├── AppNavigator.tsx          # Main navigation setup
│   └── CustomDrawerContent.tsx  # Custom drawer component
├── screens/
│   ├── LoginScreen.tsx           # Authentication
│   ├── DashboardScreen.tsx       # Main dashboard with stats
│   ├── PatientsScreen.tsx        # Patient management
│   ├── UploadImageScreen.tsx     # Image upload & analysis
│   ├── ReportViewScreen.tsx      # View analysis reports
│   ├── SettingsScreen.tsx        # App settings
│   ├── TestimonialsScreen.tsx    # Testimonials
│   └── AwarenessScreen.tsx        # Health awareness
├── services/
│   ├── DatabaseService.ts        # Local database operations
│   ├── AIModelService.ts         # AI model integration
│   ├── ImagePreprocessor.ts      # Image preprocessing utilities
│   ├── PDFService.ts             # PDF generation
│   └── PDFReportService.ts       # Report generation
├── context/
│   └── ThemeContext.tsx          # Theme management
├── theme/
│   └── index.ts                  # Theme configuration
└── types/
    └── index.ts                  # TypeScript type definitions
```

### Key Frontend Services

#### DatabaseService
- **Purpose**: Local data persistence using AsyncStorage
- **Features**:
  - Patient CRUD operations
  - Scan record management
  - User session management
  - Statistics calculation
  - Data export/import

#### AIModelService
- **Purpose**: Interface with backend AI inference server
- **Features**:
  - Model initialization
  - Image preprocessing
  - API communication
  - Result processing
  - Recommendation generation

#### ImagePreprocessor
- **Purpose**: Image manipulation before AI analysis
- **Features**:
  - Resize to model input size (224x224)
  - Base64 encoding
  - Format conversion
  - Quality optimization

---

## 🖥️ Backend Architecture

### Framework & Language
- **Language**: Python 3.x
- **Framework**: Flask 3.0.0
- **Purpose**: AI model inference server

### Core Technologies

#### 1. **Flask Web Framework**
```python
flask==3.0.0
flask-cors==4.0.0
```
- RESTful API endpoints
- CORS enabled for React Native app
- JSON request/response handling

#### 2. **TensorFlow Lite**
```python
tensorflow==2.17.1
```
- Lightweight ML inference
- Efficient model execution
- Mobile-optimized runtime

#### 3. **Image Processing**
```python
Pillow==10.1.0
numpy==1.26.4
```
- Image loading and preprocessing
- Array manipulation
- Pixel normalization

#### 4. **HTTP Requests**
```python
requests==2.31.0
```
- Model download from Hugging Face
- External API calls (if needed)

### Backend Structure

```
backend_inference_server.py
├── Model Management
│   ├── download_model()          # Download .tflite from Hugging Face
│   └── load_model()              # Load model into memory
├── Image Preprocessing
│   └── preprocess_image()        # Prepare image for model input
├── Inference
│   └── predict()                 # Run model inference
└── API Endpoints
    ├── GET /health               # Health check
    └── POST /predict             # Main prediction endpoint
```

### API Endpoints

#### 1. Health Check
```http
GET /health
```
**Response:**
```json
{
  "status": "healthy",
  "model_loaded": true
}
```

#### 2. Prediction
```http
POST /predict
Content-Type: application/json

{
  "image": "data:image/jpeg;base64,..."
}
```

**Response:**
```json
{
  "stage": "normal|suspicious|malignant",
  "confidence": 85.5,
  "probability": {
    "normal": 0.85,
    "suspicious": 0.10,
    "malignant": 0.05
  }
}
```

### Backend Workflow

1. **Server Startup**
   - Download model from Hugging Face (if not cached)
   - Load TensorFlow Lite interpreter
   - Allocate tensors
   - Start Flask server on port 5000

2. **Request Processing**
   - Receive base64 encoded image
   - Decode and convert to PIL Image
   - Resize to 224x224
   - Normalize pixel values (0-1 range)
   - Convert to numpy array
   - Add batch dimension

3. **Inference**
   - Set input tensor
   - Run interpreter.invoke()
   - Get output probabilities
   - Apply softmax (if logits)
   - Determine classification

4. **Response**
   - Format probabilities
   - Calculate confidence score
   - Return JSON response

---

## 🤖 AI Model Integration

### Model Details

#### Model Information
- **Architecture**: MobileNetV2
- **Format**: TensorFlow Lite (.tflite)
- **Source**: Hugging Face Model Hub
- **URL**: `https://huggingface.co/sneh04/oral-cancer-detection/resolve/main/oral_cancer_model.tflite`
- **Version**: OralScan-MobileNetV2-v1.0

#### Model Specifications
- **Input Size**: 224x224 RGB images
- **Input Format**: Normalized float32 array [0-1]
- **Output Classes**: 3 (normal, suspicious, malignant)
- **Output Format**: Probability distribution or logits

### Model Architecture

```
Input Image (224x224x3)
    ↓
MobileNetV2 Backbone
    ↓
Feature Extraction
    ↓
Classification Head
    ↓
Output: [normal, suspicious, malignant]
```

### Preprocessing Pipeline

1. **Image Acquisition**
   - Camera capture or gallery selection
   - Original image (variable size)

2. **Frontend Preprocessing**
   - Resize to 224x224 using expo-image-manipulator
   - Compress to JPEG (quality: 0.9)
   - Convert to base64 string

3. **Backend Preprocessing**
   - Decode base64 to bytes
   - Load as PIL Image
   - Convert to RGB
   - Resize to 224x224
   - Convert to numpy array
   - Normalize to [0, 1] range
   - Add batch dimension: (1, 224, 224, 3)

4. **Model Input**
   - Float32 numpy array
   - Shape: (1, 224, 224, 3)
   - Values: [0.0, 1.0]

### Inference Process

```python
# 1. Load model
interpreter = tf.lite.Interpreter(model_path="oral_cancer_model.tflite")
interpreter.allocate_tensors()

# 2. Get input/output details
input_details = interpreter.get_input_details()
output_details = interpreter.get_output_details()

# 3. Preprocess image
input_data = preprocess_image(image_data)

# 4. Set input tensor
interpreter.set_tensor(input_details[0]['index'], input_data)

# 5. Run inference
interpreter.invoke()

# 6. Get output
output_data = interpreter.get_tensor(output_details[0]['index'])
probabilities = softmax(output_data[0])
```

### Classification Logic

```typescript
// Determine stage based on highest probability
stage = max(probabilities, key=probabilities.get)
confidence = probabilities[stage] * 100

// Map to database format
dbResult = 
  stage === 'normal' ? 'benign' :
  stage === 'suspicious' ? 'inconclusive' :
  'malignant'
```

### Recommendations System

Based on classification results, the system generates personalized recommendations:

- **Normal**: Regular checkups, maintain oral hygiene
- **Suspicious**: Immediate consultation, consider biopsy
- **Malignant**: Urgent oncologist referral, comprehensive treatment plan

---

## 🛠️ Technology Stack

### Frontend Stack

| Technology | Version | Purpose |
|------------|---------|---------|
| React Native | 0.81.5 | Mobile framework |
| Expo | 54.0.0 | Development platform |
| TypeScript | 5.9.2 | Type safety |
| React Navigation | 7.1.16 | Navigation |
| AsyncStorage | 2.2.0 | Local storage |
| React Native Paper | 5.14.5 | UI components |
| Formik | 2.4.6 | Form management |
| Yup | 1.6.1 | Validation |

### Backend Stack

| Technology | Version | Purpose |
|------------|---------|---------|
| Python | 3.x | Programming language |
| Flask | 3.0.0 | Web framework |
| TensorFlow | 2.17.1 | ML framework |
| TensorFlow Lite | 2.17.1 | Mobile ML runtime |
| Pillow | 10.1.0 | Image processing |
| NumPy | 1.26.4 | Numerical computing |
| Flask-CORS | 4.0.0 | CORS handling |

### Development Tools

| Tool | Purpose |
|------|---------|
| Node.js | JavaScript runtime |
| npm | Package manager |
| Expo CLI | Development CLI |
| Android Studio | Android development |
| Xcode | iOS development (macOS) |
| Git | Version control |

### Deployment

- **Frontend**: Expo EAS Build for mobile apps
- **Backend**: Can be deployed to:
  - Heroku
  - AWS Lambda
  - Google Cloud Run
  - Railway
  - Render
  - Local server

---

## 🔄 Data Flow

### Image Analysis Flow

```
1. User selects/takes image
   ↓
2. Frontend: Image preprocessing
   - Resize to 224x224
   - Compress to JPEG
   - Convert to base64
   ↓
3. Frontend: API call to backend
   POST /predict
   Body: { image: "data:image/jpeg;base64,..." }
   ↓
4. Backend: Receive request
   - Decode base64
   - Load as PIL Image
   ↓
5. Backend: Preprocess image
   - Resize to 224x224
   - Normalize pixels [0-1]
   - Convert to numpy array
   ↓
6. Backend: Run inference
   - Set input tensor
   - interpreter.invoke()
   - Get output probabilities
   ↓
7. Backend: Process results
   - Apply softmax
   - Determine classification
   - Calculate confidence
   ↓
8. Backend: Return JSON response
   {
     stage: "normal|suspicious|malignant",
     confidence: 85.5,
     probability: {...}
   }
   ↓
9. Frontend: Process response
   - Generate recommendations
   - Save to database
   - Display results
   ↓
10. Frontend: Update UI
    - Show analysis results
    - Update patient records
    - Update dashboard statistics
```

### Patient Management Flow

```
1. User creates/edits patient
   ↓
2. Frontend: Form validation (Yup)
   ↓
3. Frontend: DatabaseService.addPatient()
   ↓
4. AsyncStorage: Save patient data
   ↓
5. Frontend: Update UI
   - Refresh patient list
   - Update statistics
```

### Data Persistence Flow

```
Frontend Component
   ↓
DatabaseService (Singleton)
   ↓
AsyncStorage API
   ↓
Device Storage
   ├── Patients: JSON array
   ├── Scans: JSON array
   ├── User: JSON object
   └── Testimonials: JSON array
```

---

## 🏗️ System Architecture Diagram

```
┌─────────────────────────────────────────────────────────────┐
│                    React Native Frontend                     │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐       │
│  │   Screens    │  │   Services   │  │  Navigation  │       │
│  │              │  │              │  │              │       │
│  │ • Dashboard  │  │ • Database   │  │ • Drawer     │       │
│  │ • Patients   │  │ • AI Model   │  │ • Stack      │       │
│  │ • Upload     │  │ • Image Prep │  │              │       │
│  │ • Reports    │  │ • PDF        │  │              │       │
│  └──────────────┘  └──────────────┘  └──────────────┘       │
│         │                │                                    │
│         └────────────────┘                                    │
│                │                                             │
│         ┌──────▼──────┐                                      │
│         │ AsyncStorage│                                      │
│         │  (Local DB) │                                      │
│         └─────────────┘                                      │
└─────────────────────────────────────────────────────────────┘
                          │
                          │ HTTP/REST API
                          │ (JSON)
                          │
┌─────────────────────────▼──────────────────────────────────┐
│              Python Flask Backend Server                    │
│  ┌──────────────────────────────────────────────────────┐  │
│  │              API Endpoints                            │  │
│  │  • GET  /health                                       │  │
│  │  • POST /predict                                      │  │
│  └──────────────────────────────────────────────────────┘  │
│                          │                                   │
│  ┌───────────────────────▼──────────────────────────────┐  │
│  │         Image Preprocessing                           │  │
│  │  • Decode base64                                      │  │
│  │  • Resize to 224x224                                  │  │
│  │  • Normalize pixels                                   │  │
│  └──────────────────────────────────────────────────────┘  │
│                          │                                   │
│  ┌───────────────────────▼──────────────────────────────┐  │
│  │      TensorFlow Lite Interpreter                      │  │
│  │  • Load .tflite model                                │  │
│  │  • Run inference                                      │  │
│  │  • Get probabilities                                 │  │
│  └──────────────────────────────────────────────────────┘  │
│                          │                                   │
│  ┌───────────────────────▼──────────────────────────────┐  │
│  │         MobileNetV2 Model                             │  │
│  │  • Input: 224x224x3 RGB image                        │  │
│  │  • Output: [normal, suspicious, malignant]          │  │
│  └──────────────────────────────────────────────────────┘  │
└────────────────────────────────────────────────────────────┘
                          │
                          │ Download
                          │
┌─────────────────────────▼──────────────────────────────────┐
│              Hugging Face Model Hub                         │
│  https://huggingface.co/sneh04/oral-cancer-detection       │
└─────────────────────────────────────────────────────────────┘
```

---

## 📊 Database Schema

### Patient Schema
```typescript
interface Patient {
  id: string;                    // Unique identifier
  name: string;                  // Patient name
  age: number;                   // Age
  gender: string;                // Male/Female
  email?: string;               // Optional email
  phone?: string;               // Optional phone
  address?: string;             // Optional address
  notes?: string;               // Optional notes
  lastVisit: string;            // ISO date string
  riskLevel: 'low' | 'medium' | 'high';
  status: 'active' | 'inactive' | 'follow-up';
  imageCount: number;           // Number of scans
  createdAt: string;             // ISO date string
  updatedAt: string;             // ISO date string
}
```

### Scan Record Schema
```typescript
interface ScanRecord {
  id: string;                   // Unique identifier
  patientId: string;            // Reference to patient
  imageUri: string;             // Local image path
  analysisResult: 'benign' | 'malignant' | 'inconclusive';
  confidenceScore: number;      // 0-100
  analysisDate: string;         // ISO date string
  notes?: string;               // Optional notes
  aiModel: string;              // Model version
  createdAt: string;            // ISO date string
}
```

### User Schema
```typescript
interface User {
  email: string;
  name: string;
  // Additional fields as needed
}
```

---

## 🔐 Security Considerations

### Frontend
- Local data storage (no sensitive data in plain text)
- Input validation on all forms
- Secure image handling
- Session management via AsyncStorage

### Backend
- CORS configuration for allowed origins
- Input validation for image data
- Error handling to prevent information leakage
- Model file caching to reduce download overhead

### Recommendations
- Implement encryption for sensitive patient data
- Add authentication tokens for API calls
- Use HTTPS in production
- Implement rate limiting on backend
- Add input sanitization

---

## 🚀 Deployment Guide

### Frontend Deployment

1. **Expo EAS Build**
   ```bash
   npm install -g eas-cli
   eas build --platform android
   eas build --platform ios
   ```

2. **Development Build**
   ```bash
   npx expo start
   ```

### Backend Deployment

1. **Local Development**
   ```bash
   python backend_inference_server.py
   ```

2. **Production Deployment**
   - Deploy to cloud platform (Heroku, AWS, etc.)
   - Update `BACKEND_API_URL` in `AIModelService.ts`
   - Configure environment variables
   - Set up SSL/HTTPS

---

## 📈 Performance Optimization

### Frontend
- Image compression before upload
- Lazy loading for screens
- Memoization for expensive computations
- Efficient list rendering

### Backend
- Model caching in memory
- Image preprocessing optimization
- Batch processing support (future)
- Response caching (future)

---

## 🔮 Future Enhancements

### Planned Features
- Cloud database integration (Firebase, AWS)
- Real-time synchronization
- Multi-language support
- Advanced analytics dashboard
- Push notifications
- Telemedicine integration
- HIPAA compliance features

### Technical Improvements
- On-device model inference (TensorFlow.js)
- Offline-first architecture
- Image caching and optimization
- Background processing
- Advanced image preprocessing
- Model versioning system

---

## 📚 Additional Resources

- [Expo Documentation](https://docs.expo.dev/)
- [React Native Documentation](https://reactnative.dev/)
- [TensorFlow Lite Guide](https://www.tensorflow.org/lite)
- [Flask Documentation](https://flask.palletsprojects.com/)
- [Hugging Face Model Hub](https://huggingface.co/models)

---

**Last Updated**: 2024
**Version**: 1.0.0
**License**: MIT

