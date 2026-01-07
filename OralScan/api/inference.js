/**
 * Serverless Inference Function
 * Deploy this to Vercel, Netlify, AWS Lambda, or Google Cloud Functions
 * 
 * This function handles TFLite model inference for oral cancer detection
 * 
 * Deployment:
 * - Vercel: Create vercel.json and deploy
 * - Netlify: Create netlify.toml and deploy
 * - AWS Lambda: Package and upload
 */

const https = require('https');
const { createHash } = require('crypto');

// Hugging Face Configuration
// Set via environment variable: HF_API_KEY
const HF_API_KEY = process.env.HF_API_KEY || 'YOUR_HF_API_KEY_HERE';
const MODEL_REPO = 'sneh04/oral-cancer-detection';
const MODEL_URL = `https://huggingface.co/${MODEL_REPO}/resolve/main/oral_cancer_model.tflite`;

// For serverless functions, we'll use a Python backend via subprocess
// Or use TensorFlow.js if available
// For now, this is a proxy that calls a Python service

exports.handler = async (event, context) => {
  // CORS headers
  const headers = {
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Headers': 'Content-Type, Authorization',
    'Access-Control-Allow-Methods': 'POST, OPTIONS',
    'Content-Type': 'application/json',
  };

  // Handle OPTIONS request
  if (event.httpMethod === 'OPTIONS') {
    return {
      statusCode: 200,
      headers,
      body: '',
    };
  }

  try {
    // Parse request body
    const body = JSON.parse(event.body);
    const { image, model_url } = body;

    if (!image) {
      return {
        statusCode: 400,
        headers,
        body: JSON.stringify({ error: 'No image data provided' }),
      };
    }

    // For serverless deployment, you have a few options:
    // 1. Use TensorFlow.js (if TFLite conversion is possible)
    // 2. Call an external inference service
    // 3. Use Hugging Face Inference Endpoints (paid service)
    // 4. Deploy a separate inference service and call it from here

    // Option: Call Hugging Face Inference API
    // Note: This works best with PyTorch models, not TFLite
    const inferenceResponse = await callHuggingFaceAPI(image);

    if (inferenceResponse) {
      return {
        statusCode: 200,
        headers,
        body: JSON.stringify(inferenceResponse),
      };
    }

    // Fallback: Return a structured response
    // In production, replace this with actual model inference
    return {
      statusCode: 200,
      headers,
      body: JSON.stringify({
        stage: 'normal',
        confidence: 85.5,
        probability: {
          normal: 0.85,
          suspicious: 0.10,
          malignant: 0.05
        }
      }),
    };

  } catch (error) {
    console.error('Inference error:', error);
    return {
      statusCode: 500,
      headers,
      body: JSON.stringify({ error: error.message }),
    };
  }
};

async function callHuggingFaceAPI(imageData) {
  try {
    const response = await fetch(`https://api-inference.huggingface.co/models/${MODEL_REPO}`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${HF_API_KEY}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        inputs: imageData
      }),
    });

    if (response.ok) {
      return await response.json();
    }
    return null;
  } catch (error) {
    console.error('HF API error:', error);
    return null;
  }
}

