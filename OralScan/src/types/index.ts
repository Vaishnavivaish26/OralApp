export interface Patient {
  id: string;
  name: string;
  age: number;
  gender: 'Male' | 'Female';
  scanResult: 'Normal' | 'Suspicious' | 'Malignant';
  date: string;
}

export interface ScanResult {
  prediction: 'Normal' | 'Suspicious' | 'Malignant';
  inferenceTime: number;
  confidence: number;
}

export interface DashboardMetrics {
  totalScans: number;
  normal: number;
  suspicious: number;
  malignant: number;
  accuracy: number;
  sensitivity: number;
  specificity: number;
  avgInferenceTime: number;
}

export interface User {
  email: string;
  name: string;
}

export type DrawerParamList = {
  Dashboard: undefined;
  UploadImage: undefined;
  Patients: undefined;
  Reports: undefined;
  Settings: undefined;
  ReportView?: undefined; // keeping compatibility if referenced elsewhere
  Testimonials: undefined;
  Awareness: undefined;
}; 