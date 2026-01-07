# Backend Inference Server Setup

This app now uses your trained MobileNetV2 model (`.tflite`) via a local Python backend server.

## Why a Backend Server?

The `.tflite` model format requires TensorFlow Lite runtime, which needs native modules. Since Expo doesn't easily support native modules, we use a Python backend server that:
- Downloads your model from Hugging Face
- Runs inference using TensorFlow Lite
- Provides a REST API for the React Native app

## Setup Instructions

### 1. Install Python Dependencies

```bash
cd OralScan
pip install -r backend_requirements.txt
```

### 2. Start the Backend Server

```bash
python backend_inference_server.py
```

The server will:
- Download the model from `https://huggingface.co/sneh04/oral-cancer-detection/resolve/main/oral_cancer_model.tflite`
- Load it into memory
- Start listening on `http://localhost:5000`

### 3. Update Backend URL (if needed)

If your backend is running on a different machine or port, update the URL in `src/services/AIModelService.ts`:

```typescript
private readonly BACKEND_API_URL: string = 'http://YOUR_SERVER_IP:5000';
```

### 4. For Mobile Testing

When testing on a physical device or emulator:

**Android Emulator:**
- Use `http://10.0.2.2:5000` (Android emulator's special IP for localhost)

**iOS Simulator:**
- Use `http://localhost:5000`

**Physical Device:**
- Find your computer's IP address (e.g., `192.168.1.100`)
- Use `http://YOUR_COMPUTER_IP:5000`
- Make sure your phone and computer are on the same network

Update `AIModelService.ts`:
```typescript
// For Android emulator
private readonly BACKEND_API_URL: string = 'http://10.0.2.2:5000';

// For physical device (replace with your computer's IP)
private readonly BACKEND_API_URL: string = 'http://192.168.1.100:5000';
```

## API Endpoints

### Health Check
```
GET http://localhost:5000/health
```

### Prediction
```
POST http://localhost:5000/predict
Content-Type: application/json

{
  "image": "data:image/jpeg;base64,..."
}
```

Response:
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

## Deployment Options

### Option 1: Local Development
- Run the Python server on your local machine
- Use `localhost` or your local IP

### Option 2: Cloud Deployment
Deploy the backend server to:
- **Heroku**: Free tier available
- **AWS Lambda**: Serverless option
- **Google Cloud Run**: Container-based
- **Railway**: Simple deployment
- **Render**: Free tier available

Update the `BACKEND_API_URL` in `AIModelService.ts` to your deployed URL.

### Option 3: Same Machine (Production)
For production, you can bundle the backend with your app or deploy it separately.

## Troubleshooting

### "Cannot connect to backend server"
- Make sure the Python server is running
- Check the URL in `AIModelService.ts`
- For physical devices, ensure both devices are on the same network
- Check firewall settings

### "Model download failed"
- Check your internet connection
- Verify the model URL is correct
- The model will be cached after first download

### "Backend server error"
- Check the Python server logs
- Ensure TensorFlow is installed correctly
- Verify the model file is valid

## Model Information

- **Model**: MobileNetV2 (trained for oral cancer detection)
- **Source**: https://huggingface.co/sneh04/oral-cancer-detection
- **Format**: TensorFlow Lite (.tflite)
- **Classes**: 3 (normal, suspicious, malignant)
- **Input Size**: 224x224 RGB images

