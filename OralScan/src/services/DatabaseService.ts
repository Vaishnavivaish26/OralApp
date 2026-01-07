import AsyncStorage from '@react-native-async-storage/async-storage';

export interface Patient {
  id: string;
  name: string;
  age: number;
  gender: string;
  lastVisit: string;
  riskLevel: 'low' | 'medium' | 'high';
  status: 'active' | 'inactive' | 'follow-up';
  imageCount: number;
  email?: string;
  phone?: string;
  address?: string;
  notes?: string;
  createdAt: string;
  updatedAt: string;
}

export interface ScanRecord {
  id: string;
  patientId: string;
  imageUri: string;
  analysisResult: 'benign' | 'malignant' | 'inconclusive';
  confidenceScore: number;
  analysisDate: string;
  notes?: string;
  aiModel: string;
  createdAt: string;
}

export interface Testimonial {
  id: string;
  name: string;
  photoUri: string;
  quote: string;
  createdAt: string;
}

class DatabaseService {
  private static instance: DatabaseService;
  
  // Storage keys
  private readonly PATIENTS_KEY = 'oralscan_patients';
  private readonly SCANS_KEY = 'oralscan_scans';
  private readonly USER_KEY = 'oralscan_user';
  private readonly TESTIMONIALS_KEY = 'oralscan_testimonials';

  private constructor() {}

  public static getInstance(): DatabaseService {
    if (!DatabaseService.instance) {
      DatabaseService.instance = new DatabaseService();
    }
    return DatabaseService.instance;
  }

  // Patient Management
  async getAllPatients(): Promise<Patient[]> {
    try {
      const patientsJson = await AsyncStorage.getItem(this.PATIENTS_KEY);
      return patientsJson ? JSON.parse(patientsJson) : [];
    } catch (error) {
      console.error('Error getting patients:', error);
      return [];
    }
  }

  async addPatient(patient: Omit<Patient, 'id' | 'createdAt' | 'updatedAt'>): Promise<Patient> {
    try {
      const patients = await this.getAllPatients();
      const newPatient: Patient = {
        ...patient,
        id: this.generateId(),
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };
      
      patients.push(newPatient);
      await AsyncStorage.setItem(this.PATIENTS_KEY, JSON.stringify(patients));
      return newPatient;
    } catch (error) {
      console.error('Error adding patient:', error);
      throw error;
    }
  }

  async updatePatient(patientId: string, updates: Partial<Patient>): Promise<Patient | null> {
    try {
      const patients = await this.getAllPatients();
      const patientIndex = patients.findIndex(p => p.id === patientId);
      
      if (patientIndex === -1) return null;
      
      patients[patientIndex] = {
        ...patients[patientIndex],
        ...updates,
        updatedAt: new Date().toISOString(),
      };
      
      await AsyncStorage.setItem(this.PATIENTS_KEY, JSON.stringify(patients));
      return patients[patientIndex];
    } catch (error) {
      console.error('Error updating patient:', error);
      throw error;
    }
  }

  async deletePatient(patientId: string): Promise<boolean> {
    try {
      const patients = await this.getAllPatients();
      const filteredPatients = patients.filter(p => p.id !== patientId);
      await AsyncStorage.setItem(this.PATIENTS_KEY, JSON.stringify(filteredPatients));
      
      // Also delete associated scans
      const scans = await this.getAllScans();
      const filteredScans = scans.filter(s => s.patientId !== patientId);
      await AsyncStorage.setItem(this.SCANS_KEY, JSON.stringify(filteredScans));
      
      return true;
    } catch (error) {
      console.error('Error deleting patient:', error);
      return false;
    }
  }

  async getPatientById(patientId: string): Promise<Patient | null> {
    try {
      const patients = await this.getAllPatients();
      return patients.find(p => p.id === patientId) || null;
    } catch (error) {
      console.error('Error getting patient by ID:', error);
      return null;
    }
  }

  // Scan Management
  async getAllScans(): Promise<ScanRecord[]> {
    try {
      const scansJson = await AsyncStorage.getItem(this.SCANS_KEY);
      return scansJson ? JSON.parse(scansJson) : [];
    } catch (error) {
      console.error('Error getting scans:', error);
      return [];
    }
  }

  async addScan(scan: Omit<ScanRecord, 'id' | 'createdAt'>): Promise<ScanRecord> {
    try {
      const scans = await this.getAllScans();
      const newScan: ScanRecord = {
        ...scan,
        id: this.generateId(),
        createdAt: new Date().toISOString(),
      };
      
      scans.push(newScan);
      await AsyncStorage.setItem(this.SCANS_KEY, JSON.stringify(scans));
      
      // Update patient's image count and last visit
      const patient = await this.getPatientById(scan.patientId);
      if (patient) {
        const patientScans = scans.filter(s => s.patientId === scan.patientId);
        await this.updatePatient(scan.patientId, {
          imageCount: patientScans.length,
          lastVisit: new Date().toISOString(),
        });
      }
      
      return newScan;
    } catch (error) {
      console.error('Error adding scan:', error);
      throw error;
    }
  }

  async getScansByPatientId(patientId: string): Promise<ScanRecord[]> {
    try {
      const scans = await this.getAllScans();
      return scans.filter(s => s.patientId === patientId);
    } catch (error) {
      console.error('Error getting scans by patient ID:', error);
      return [];
    }
  }

  async deleteScan(scanId: string): Promise<boolean> {
    try {
      const scans = await this.getAllScans();
      const filteredScans = scans.filter(s => s.id !== scanId);
      await AsyncStorage.setItem(this.SCANS_KEY, JSON.stringify(filteredScans));
      return true;
    } catch (error) {
      console.error('Error deleting scan:', error);
      return false;
    }
  }

  // User Management
  async saveUser(user: any): Promise<void> {
    try {
      await AsyncStorage.setItem(this.USER_KEY, JSON.stringify(user));
    } catch (error) {
      console.error('Error saving user:', error);
    }
  }

  async getUser(): Promise<any | null> {
    try {
      const userJson = await AsyncStorage.getItem(this.USER_KEY);
      return userJson ? JSON.parse(userJson) : null;
    } catch (error) {
      console.error('Error getting user:', error);
      return null;
    }
  }

  async clearUser(): Promise<void> {
    try {
      await AsyncStorage.removeItem(this.USER_KEY);
    } catch (error) {
      console.error('Error clearing user:', error);
    }
  }

  // Statistics
  async getStatistics(): Promise<{
    totalPatients: number;
    totalScans: number;
    benignCases: number;
    malignantCases: number;
    activePatients: number;
    followUpPatients: number;
  }> {
    try {
      const patients = await this.getAllPatients();
      const scans = await this.getAllScans();
      
      const benignScans = scans.filter(s => s.analysisResult === 'benign');
      const malignantScans = scans.filter(s => s.analysisResult === 'malignant');
      const activePatients = patients.filter(p => p.status === 'active');
      const followUpPatients = patients.filter(p => p.status === 'follow-up');
      
      return {
        totalPatients: patients.length,
        totalScans: scans.length,
        benignCases: benignScans.length,
        malignantCases: malignantScans.length,
        activePatients: activePatients.length,
        followUpPatients: followUpPatients.length,
      };
    } catch (error) {
      console.error('Error getting statistics:', error);
      return {
        totalPatients: 0,
        totalScans: 0,
        benignCases: 0,
        malignantCases: 0,
        activePatients: 0,
        followUpPatients: 0,
      };
    }
  }

  // Testimonials
  async getAllTestimonials(): Promise<Testimonial[]> {
    try {
      const json = await AsyncStorage.getItem(this.TESTIMONIALS_KEY);
      return json ? JSON.parse(json) : [];
    } catch (error) {
      console.error('Error getting testimonials:', error);
      return [];
    }
  }

  async addTestimonial(data: Omit<Testimonial, 'id' | 'createdAt'>): Promise<Testimonial> {
    try {
      const testimonials = await this.getAllTestimonials();
      const newItem: Testimonial = {
        ...data,
        id: this.generateId(),
        createdAt: new Date().toISOString(),
      };
      testimonials.unshift(newItem);
      await AsyncStorage.setItem(this.TESTIMONIALS_KEY, JSON.stringify(testimonials));
      return newItem;
    } catch (error) {
      console.error('Error adding testimonial:', error);
      throw error;
    }
  }

  async deleteTestimonial(id: string): Promise<boolean> {
    try {
      const testimonials = await this.getAllTestimonials();
      const filtered = testimonials.filter(t => t.id !== id);
      await AsyncStorage.setItem(this.TESTIMONIALS_KEY, JSON.stringify(filtered));
      return true;
    } catch (error) {
      console.error('Error deleting testimonial:', error);
      return false;
    }
  }

  // Utility methods
  private generateId(): string {
    return Date.now().toString(36) + Math.random().toString(36).substr(2);
  }

  async clearAllData(): Promise<void> {
    try {
      await AsyncStorage.multiRemove([this.PATIENTS_KEY, this.SCANS_KEY, this.USER_KEY]);
    } catch (error) {
      console.error('Error clearing all data:', error);
    }
  }

  async exportData(): Promise<{ patients: Patient[]; scans: ScanRecord[] }> {
    try {
      const patients = await this.getAllPatients();
      const scans = await this.getAllScans();
      return { patients, scans };
    } catch (error) {
      console.error('Error exporting data:', error);
      return { patients: [], scans: [] };
    }
  }

  async importData(data: { patients: Patient[]; scans: ScanRecord[] }): Promise<void> {
    try {
      await AsyncStorage.setItem(this.PATIENTS_KEY, JSON.stringify(data.patients));
      await AsyncStorage.setItem(this.SCANS_KEY, JSON.stringify(data.scans));
    } catch (error) {
      console.error('Error importing data:', error);
      throw error;
    }
  }
}

export default DatabaseService;
