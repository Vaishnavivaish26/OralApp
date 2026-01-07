import * as FileSystem from 'expo-file-system/legacy';
import { manipulateAsync, SaveFormat } from 'expo-image-manipulator';

export interface CancerDetectionResult {
  stage: 'normal' | 'suspicious' | 'malignant';
  confidence: number;
  probability: {
    normal: number;
    suspicious: number;
    malignant: number;
  };
  analysisTime: number;
  modelVersion: string;
  recommendations: string[];
}

export interface ImagePreprocessingOptions {
  resizeTo: [number, number];
  normalize: boolean;
  enhanceContrast: boolean;
  removeNoise: boolean;
}

class AIModelService {
  private static instance: AIModelService;
  private modelLoaded: boolean = true; // Always true for cloud inference
  private modelVersion: string = 'OralScan-MobileNetV2-v1.0';
  
  // ============================================
  // CONFIGURATION - Update these values only
  // ============================================
  
  // Your Hugging Face API Key (set via environment variable or update here)
  // For production, use environment variables instead of hardcoding
  private readonly HF_API_KEY: string = process.env.EXPO_PUBLIC_HF_API_KEY || 'YOUR_HF_API_KEY_HERE';
  
  // Your Model Repository on Hugging Face
  private readonly MODEL_REPO: string = 'sneh04/oral-cancer-detection';
  
  // Deploy your backend to a cloud service (Railway, Render, Heroku, etc.)
  // For local device testing, you can also point this to your machine's LAN IP.
  // Examples:
  //  - Cloud:    'https://oral-cancer-backend.railway.app'
  //  - Local IP: 'http://172.15.5.183:5000' (replace with your IPv4 address)
  // Leave empty only if you are using the default LOCAL_BACKEND_URL on emulator/simulator.
  private readonly CLOUD_BACKEND_URL: string = 'http://172.15.5.183:5000'; // Update to your actual IP or cloud URL
  
  // ============================================
  // End of Configuration
  // ============================================
  
  // Internal URLs (don't modify)
  // Use Android emulator loopback 10.0.2.2; change if using device/IP.
  private readonly LOCAL_BACKEND_URL: string = 'http://10.0.2.2:5000';
  private get BACKEND_API_URL(): string {
    return this.CLOUD_BACKEND_URL || this.LOCAL_BACKEND_URL;
  }
  
  private constructor() {}

  public static getInstance(): AIModelService {
    if (!AIModelService.instance) {
      AIModelService.instance = new AIModelService();
    }
    return AIModelService.instance;
  }

  /**
   * Initialize the AI model
   * Checks if the cloud backend is available
   */
  public async initializeModel(): Promise<boolean> {
    try {
      console.log('Initializing AI model...');
      
      if (!this.HF_API_KEY || this.HF_API_KEY === '') {
        console.error('❌ Hugging Face API key not configured');
        this.modelLoaded = false;
        return false;
      }

      // Check if backend is available (cloud or local)
      try {
        const response = await fetch(`${this.BACKEND_API_URL}/health`, {
          method: 'GET',
          headers: {
            'Accept': 'application/json',
          },
        });
        
        if (response.ok) {
          const data = await response.json();
          console.log('✅ AI model backend connected successfully');
          console.log(`📍 Backend URL: ${this.BACKEND_API_URL}`);
          this.modelLoaded = true;
          return true;
        } else {
          console.warn('⚠️ Backend server responded but not healthy');
          this.modelLoaded = false;
          return false;
        }
      } catch (error) {
        // If cloud backend is not set, show helpful message
        if (!this.CLOUD_BACKEND_URL) {
          console.warn('⚠️ Cloud backend URL not configured');
          console.warn('📝 To deploy:');
          console.warn('   1. Deploy backend_inference_server.py to Railway/Render/Heroku');
          console.warn('   2. Update CLOUD_BACKEND_URL in AIModelService.ts');
          console.warn('   3. Restart the app');
        } else {
          console.error('❌ Cannot connect to backend:', this.BACKEND_API_URL);
          console.error('💡 Make sure your backend is deployed and running');
        }
        this.modelLoaded = false;
        return false;
      }
    } catch (error) {
      console.error('Failed to initialize AI model:', error);
      this.modelLoaded = false;
      return false;
    }
  }

  /**
   * Preprocess image for AI model input
   * Returns base64 encoded image string
   */
  public async preprocessImage(
    imageUri: string, 
    options: ImagePreprocessingOptions = {
      resizeTo: [224, 224],
      normalize: true,
      enhanceContrast: true,
      removeNoise: true
    }
  ): Promise<string> {
    try {
      console.log('Preprocessing image...');

      const [targetW, targetH] = options.resizeTo || [224, 224];

      // Use expo-image-manipulator to resize and encode as JPEG base64
      const manipulated = await manipulateAsync(
        imageUri,
        [{ resize: { width: targetW, height: targetH } }],
        { compress: 0.9, format: SaveFormat.JPEG, base64: true }
      );

      if (!manipulated.base64) {
        // Fallback to legacy FileSystem base64 read
        const fallback = await FileSystem.readAsStringAsync(manipulated.uri ?? imageUri, {
          encoding: 'base64' as any,
        });
        return fallback;
      }

      return manipulated.base64;
    } catch (error) {
      console.error('Image preprocessing failed:', error);
      throw new Error('Failed to preprocess image');
    }
  }

  /**
   * Analyze image for cancer detection
   */
  public async analyzeImage(imageUri: string): Promise<CancerDetectionResult> {
    if (!this.modelLoaded) {
      throw new Error('AI model not initialized. Please ensure your backend is deployed and CLOUD_BACKEND_URL is configured.');
    }

    try {
      console.log('Starting AI analysis with MobileNetV2 model...');
      const startTime = Date.now();

      // Preprocess the image to get base64 data
      const base64Image = await this.preprocessImage(imageUri);
      const imageData = `data:image/jpeg;base64,${base64Image}`;

      // Call backend API for inference
      console.log(`Calling backend API: ${this.BACKEND_API_URL}/predict`);
      const response = await fetch(`${this.BACKEND_API_URL}/predict`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json',
        },
        body: JSON.stringify({
          image: imageData
        }),
      });

      if (!response.ok) {
        const errorText = await response.text();
        if (response.status === 503 || response.status === 500) {
          throw new Error('Backend server error. Please check if the model is loaded correctly.');
        } else if (response.status === 404) {
          throw new Error('Backend server endpoint not found. Please check the server URL.');
        } else {
          throw new Error(`Backend API request failed: ${response.status} - ${errorText}`);
        }
      }

      const apiResponse = await response.json();
      
      const analysisTime = Date.now() - startTime;
      
      // Convert backend response to our format
      return {
        stage: apiResponse.stage as 'normal' | 'suspicious' | 'malignant',
        confidence: apiResponse.confidence,
        probability: {
          normal: apiResponse.probability.normal,
          suspicious: apiResponse.probability.suspicious,
          malignant: apiResponse.probability.malignant
        },
        analysisTime,
        modelVersion: this.modelVersion,
        recommendations: this.generateRecommendations(
          apiResponse.stage,
          apiResponse.confidence
        )
      };
    } catch (error) {
      console.error('AI analysis failed:', error);
      if (error instanceof Error) {
        if (error.message.includes('fetch') || error.message.includes('Network')) {
          throw new Error(`Cannot connect to backend server at ${this.BACKEND_API_URL}. Please ensure your backend is deployed and the CLOUD_BACKEND_URL is correct.`);
        }
        throw error;
      }
      throw new Error('Failed to analyze image.');
    }
  }

  /**
   * Get model status and information
   */
  public getModelInfo() {
    return {
      loaded: this.modelLoaded,
      version: this.modelVersion,
      backendUrl: this.BACKEND_API_URL,
      isCloud: !!this.CLOUD_BACKEND_URL,
      capabilities: [
        'Oral cancer detection',
        '3-stage classification (normal, suspicious, malignant)',
        'Confidence scoring',
        'Image preprocessing',
        'Cloud-based inference'
      ]
    };
  }

  /**
   * Generate recommendations based on analysis results
   */
  private generateRecommendations(stage: string, confidence: number): string[] {
    const recommendations: string[] = [];

    switch (stage) {
      case 'normal':
        recommendations.push('Continue regular oral hygiene practices');
        recommendations.push('Schedule routine dental checkups every 6 months');
        recommendations.push('Monitor for any changes in oral health');
        break;
      
      case 'suspicious':
        recommendations.push('Schedule immediate consultation with oral specialist');
        recommendations.push('Consider biopsy for definitive diagnosis');
        recommendations.push('Avoid tobacco and alcohol consumption');
        recommendations.push('Follow up in 2-4 weeks for re-evaluation');
        break;
      
      case 'malignant':
        recommendations.push('URGENT: Schedule immediate consultation with oncologist');
        recommendations.push('Consider immediate biopsy and staging');
        recommendations.push('Avoid tobacco and alcohol consumption');
        recommendations.push('Prepare for comprehensive treatment plan');
        recommendations.push('Seek second opinion from cancer specialist');
        break;
    }

    if (confidence < 70) {
      recommendations.push('Low confidence result - consider retaking image with better quality');
      recommendations.push('Manual review by specialist recommended');
    }

    return recommendations;
  }
}

export default AIModelService;
