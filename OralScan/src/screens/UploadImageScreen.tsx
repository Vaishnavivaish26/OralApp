import React, { useState, useEffect } from 'react';
import {
  View,
  StyleSheet,
  Text,
  ScrollView,
  TouchableOpacity,
  Alert,
  Dimensions,
  Modal,
  TextInput,
} from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import DatabaseService, { Patient } from '../services/DatabaseService';
import AIModelService, { CancerDetectionResult } from '../services/AIModelService';

const { width } = Dimensions.get('window');

export const UploadImageScreen: React.FC = ({ navigation }: any) => {
  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [analysisProgress, setAnalysisProgress] = useState(0);
  const [patients, setPatients] = useState<Patient[]>([]);
  const [selectedPatient, setSelectedPatient] = useState<Patient | null>(null);
  const [isPatientModalVisible, setIsPatientModalVisible] = useState(false);
  const [showAddPatientForm, setShowAddPatientForm] = useState(false);
  const [patientInfo, setPatientInfo] = useState({
    name: '',
    age: '',
    gender: '',
    email: '',
    phone: '',
    notes: '',
  });
  const [aiModelReady, setAiModelReady] = useState(false);

  const db = DatabaseService.getInstance();
  const aiService = AIModelService.getInstance();

  useEffect(() => {
    loadPatients();
    initializeAI();
  }, []);

  const initializeAI = async () => {
    try {
      console.log('Initializing AI model...');
      const success = await aiService.initializeModel();
      setAiModelReady(success);
      
      if (success) {
        console.log('✅ AI model connected successfully!');
        // Optionally show a success message (commented out to avoid interrupting user)
        // Alert.alert('AI Model Ready', 'MobileNetV2 model is connected and ready for analysis.');
      } else {
        Alert.alert(
          'AI Model Error',
          'Failed to connect to AI model server.\n\nPlease ensure:\n1. Backend server is running (python backend_inference_server.py)\n2. Server is accessible at http://localhost:5000\n3. For physical devices, update BACKEND_API_URL to your computer\'s IP address',
          [{ text: 'OK' }]
        );
      }
    } catch (error) {
      console.error('AI initialization error:', error);
      setAiModelReady(false);
      Alert.alert(
        'AI Model Error',
        `Failed to initialize AI model: ${error instanceof Error ? error.message : 'Unknown error'}\n\nPlease check the backend server connection.`,
        [{ text: 'OK' }]
      );
    }
  };

  const loadPatients = async () => {
    try {
      const allPatients = await db.getAllPatients();
      setPatients(allPatients);
    } catch (error) {
      console.error('Error loading patients:', error);
    }
  };

  const pickImage = async () => {
    try {
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsEditing: true,
        aspect: [1, 1],
        quality: 0.8,
      });

      if (!result.canceled && result.assets[0]) {
        setSelectedImage(result.assets[0].uri);
        
        // If no patient is selected, automatically open patient selection modal
        if (!selectedPatient) {
          // Give a small delay for better UX (allows image to appear first)
          setTimeout(() => {
            setIsPatientModalVisible(true);
          }, 300);
        }
      }
    } catch (error) {
      Alert.alert('Error', 'Failed to pick image');
    }
  };

  const takePhoto = async () => {
    try {
      const { status } = await ImagePicker.requestCameraPermissionsAsync();
      if (status !== 'granted') {
        Alert.alert('Permission needed', 'Camera permission is required to take photos');
        return;
      }

      const result = await ImagePicker.launchCameraAsync({
        allowsEditing: true,
        aspect: [1, 1],
        quality: 0.8,
      });

      if (!result.canceled && result.assets[0]) {
        setSelectedImage(result.assets[0].uri);
        
        // If no patient is selected, automatically open patient selection modal
        if (!selectedPatient) {
          // Give a small delay for better UX (allows image to appear first)
          setTimeout(() => {
            setIsPatientModalVisible(true);
          }, 300);
        }
      }
    } catch (error) {
      Alert.alert('Error', 'Failed to take photo');
    }
  };

  const handlePatientSelection = (patient: Patient) => {
    setSelectedPatient(patient);
    setIsPatientModalVisible(false);
  };

  const handleAddNewPatient = async () => {
    if (!patientInfo.name || !patientInfo.age || !patientInfo.gender) {
      Alert.alert('Error', 'Please fill in all required fields (Name, Age, Gender)');
      return;
    }

    const age = parseInt(patientInfo.age);
    if (isNaN(age) || age <= 0 || age > 150) {
      Alert.alert('Error', 'Please enter a valid age');
      return;
    }

    try {
      const patientData = {
        name: patientInfo.name,
        age: age,
        gender: patientInfo.gender,
        email: patientInfo.email || undefined,
        phone: patientInfo.phone || undefined,
        notes: patientInfo.notes || undefined,
        lastVisit: new Date().toISOString(),
        riskLevel: 'low' as const,
        status: 'active' as const,
        imageCount: 0,
      };

      const newPatient = await db.addPatient(patientData);
      setSelectedPatient(newPatient);
      setIsPatientModalVisible(false);
      setShowAddPatientForm(false);
      setPatientInfo({ name: '', age: '', gender: '', email: '', phone: '', notes: '' });
      await loadPatients();
      Alert.alert('Success', 'Patient added successfully!');
    } catch (error) {
      console.error('Error adding patient:', error);
      Alert.alert('Error', 'Failed to add patient');
    }
  };

  const startAnalysis = async () => {
    if (!selectedImage) {
      Alert.alert('No Image', 'Please select or take a photo first');
      return;
    }

    if (!selectedPatient) {
      Alert.alert('No Patient', 'Please select a patient first');
      return;
    }

    if (!aiModelReady) {
      Alert.alert('AI Model Not Ready', 'Please wait for the AI model to initialize');
      return;
    }

    setIsAnalyzing(true);
    setAnalysisProgress(0);

    try {
      // Start progress simulation
      const progressInterval = setInterval(() => {
        setAnalysisProgress((prev) => {
          if (prev >= 90) {
            clearInterval(progressInterval);
            return 90; // Stop at 90% until AI analysis completes
          }
          return prev + 5;
        });
      }, 100);

      // Perform AI analysis
      const result: CancerDetectionResult = await aiService.analyzeImage(selectedImage);
      
      // Complete progress
      clearInterval(progressInterval);
      setAnalysisProgress(100);
      
      // Small delay to show 100% completion
      setTimeout(() => {
        setIsAnalyzing(false);
        saveScanResult(result);
      }, 500);

    } catch (error) {
      console.error('Analysis failed:', error);
      setIsAnalyzing(false);
      setAnalysisProgress(0);
      
      const errorMessage = error instanceof Error ? error.message : 'Failed to analyze the image';
      
      Alert.alert(
        'Analysis Failed',
        errorMessage,
        [{ text: 'OK' }]
      );
    }
  };

  const saveScanResult = async (result: CancerDetectionResult) => {
    try {
      // Convert AI result to database format
      const dbResult = result.stage === 'normal' ? 'benign' : 
                      result.stage === 'suspicious' ? 'inconclusive' : 
                      'malignant';

      const scanData = {
        patientId: selectedPatient!.id,
        imageUri: selectedImage!,
        analysisResult: dbResult as 'benign' | 'malignant' | 'inconclusive',
        confidenceScore: result.confidence,
        analysisDate: new Date().toISOString(),
        notes: `AI analysis completed with ${result.confidence}% confidence. Model: ${result.modelVersion}. Analysis time: ${result.analysisTime}ms`,
        aiModel: result.modelVersion,
      };

      await db.addScan(scanData);
      
      // Create detailed result message
      const resultMessage = `AI Analysis Complete!\n\n` +
        `Stage: ${result.stage.toUpperCase()}\n` +
        `Confidence: ${result.confidence}%\n` +
        `Analysis Time: ${result.analysisTime}ms\n\n` +
        `Probabilities:\n` +
        `• Normal: ${(result.probability.normal * 100).toFixed(1)}%\n` +
        `• Suspicious: ${(result.probability.suspicious * 100).toFixed(1)}%\n` +
        `• Malignant: ${(result.probability.malignant * 100).toFixed(1)}%\n\n` +
        `Recommendations:\n${result.recommendations.slice(0, 2).map(r => `• ${r}`).join('\n')}`;

      Alert.alert(
        'Analysis Complete',
        resultMessage,
        [
          { 
            text: 'View Dashboard', 
            onPress: () => {
              setSelectedImage(null);
              setSelectedPatient(null);
              navigation.navigate('Dashboard');
            }
          },
          { text: 'New Scan', onPress: () => {
            setSelectedImage(null);
            setSelectedPatient(null);
          }}
        ]
      );
    } catch (error) {
      console.error('Error saving scan:', error);
      Alert.alert('Error', 'Failed to save scan result');
    }
  };

  const renderImagePreview = () => {
    if (!selectedImage) {
      return (
        <View style={styles.uploadArea}>
          <Text style={styles.uploadIcon}>📷</Text>
          <Text style={styles.uploadText}>
            Click or Drop Image Here
          </Text>
          <Text style={styles.uploadSubtext}>
            Select an image or take a photo to begin analysis
          </Text>
          <View style={styles.uploadFeatures}>
            <Text style={styles.uploadFeature}>• Ensure good lighting and clear image quality</Text>
            <Text style={styles.uploadFeature}>• Capture the entire oral cavity area</Text>
            <Text style={styles.uploadFeature}>• Avoid shadows and blurry images</Text>
          </View>
        </View>
      );
    }

    return (
      <View style={styles.imagePreviewContainer}>
        <View style={styles.imagePreview}>
          <Text style={styles.imagePreviewText}>🖼️</Text>
          <Text style={styles.imagePreviewLabel}>
            Image Selected
          </Text>
        </View>
        <TouchableOpacity
          style={styles.removeButton}
          onPress={() => setSelectedImage(null)}
        >
          <Text style={styles.removeButtonText}>Remove</Text>
        </TouchableOpacity>
      </View>
    );
  };

  const renderPatientSelection = () => (
    <View style={styles.formSection}>
      <Text style={styles.sectionTitle}>
        Select Patient
      </Text>
      
      {selectedPatient ? (
        <TouchableOpacity
          style={styles.selectedPatientCard}
          onPress={() => setIsPatientModalVisible(true)}
        >
          <View style={styles.selectedPatientInfo}>
            <Text style={styles.selectedPatientName}>
              {selectedPatient.name}
            </Text>
            <Text style={styles.selectedPatientDetails}>
              {selectedPatient.age} years • {selectedPatient.gender}
            </Text>
            <Text style={styles.selectedPatientStatus}>
              Status: {selectedPatient.status} • Risk: {selectedPatient.riskLevel}
            </Text>
          </View>
          <Text style={styles.changePatientText}>Change</Text>
        </TouchableOpacity>
      ) : (
        <TouchableOpacity
          style={styles.selectPatientButton}
          onPress={() => setIsPatientModalVisible(true)}
        >
          <Text style={styles.selectPatientIcon}>👤</Text>
          <Text style={styles.selectPatientText}>Select Patient</Text>
        </TouchableOpacity>
      )}
    </View>
  );

  const renderPatientModal = () => (
    <Modal
      visible={isPatientModalVisible}
      animationType="slide"
      transparent={true}
      onRequestClose={() => {
        setIsPatientModalVisible(false);
        setShowAddPatientForm(false);
      }}
    >
      <View style={styles.modalOverlay}>
        <View style={styles.modalContent}>
          <Text style={styles.modalTitle}>
            {showAddPatientForm ? 'Add New Patient' : 'Select Patient'}
          </Text>
          
          {showAddPatientForm ? (
            <ScrollView style={styles.addPatientForm}>
              <View style={styles.formRow}>
                <Text style={styles.formLabel}>Name *</Text>
                <TextInput
                  style={styles.formInput}
                  placeholder="Enter patient name"
                  value={patientInfo.name}
                  onChangeText={(text) => setPatientInfo({...patientInfo, name: text})}
                />
              </View>
              
              <View style={styles.formRow}>
                <Text style={styles.formLabel}>Age *</Text>
                <TextInput
                  style={styles.formInput}
                  placeholder="Enter age"
                  value={patientInfo.age}
                  onChangeText={(text) => setPatientInfo({...patientInfo, age: text})}
                  keyboardType="numeric"
                />
              </View>
              
              <View style={styles.formRow}>
                <Text style={styles.formLabel}>Gender *</Text>
                <View style={styles.genderButtons}>
                  <TouchableOpacity
                    style={[
                      styles.genderButton,
                      patientInfo.gender === 'Male' && styles.genderButtonActive
                    ]}
                    onPress={() => setPatientInfo({...patientInfo, gender: 'Male'})}
                  >
                    <Text style={[
                      styles.genderButtonText,
                      patientInfo.gender === 'Male' && styles.genderButtonTextActive
                    ]}>Male</Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={[
                      styles.genderButton,
                      { marginLeft: 12 },
                      patientInfo.gender === 'Female' && styles.genderButtonActive
                    ]}
                    onPress={() => setPatientInfo({...patientInfo, gender: 'Female'})}
                  >
                    <Text style={[
                      styles.genderButtonText,
                      patientInfo.gender === 'Female' && styles.genderButtonTextActive
                    ]}>Female</Text>
                  </TouchableOpacity>
                </View>
              </View>
              
              <View style={styles.formRow}>
                <Text style={styles.formLabel}>Email (Optional)</Text>
                <TextInput
                  style={styles.formInput}
                  placeholder="Enter email"
                  value={patientInfo.email}
                  onChangeText={(text) => setPatientInfo({...patientInfo, email: text})}
                  keyboardType="email-address"
                  autoCapitalize="none"
                />
              </View>
              
              <View style={styles.formRow}>
                <Text style={styles.formLabel}>Phone (Optional)</Text>
                <TextInput
                  style={styles.formInput}
                  placeholder="Enter phone number"
                  value={patientInfo.phone}
                  onChangeText={(text) => setPatientInfo({...patientInfo, phone: text})}
                  keyboardType="phone-pad"
                />
              </View>
              
              <View style={styles.modalButtons}>
                <TouchableOpacity
                  style={[styles.modalButton, styles.cancelButton]}
                  onPress={() => {
                    setShowAddPatientForm(false);
                    setPatientInfo({ name: '', age: '', gender: '', email: '', phone: '', notes: '' });
                  }}
                >
                  <Text style={styles.cancelButtonText}>Back</Text>
                </TouchableOpacity>
                
                <TouchableOpacity
                  style={[styles.modalButton, styles.addButton]}
                  onPress={handleAddNewPatient}
                >
                  <Text style={styles.addButtonText}>Save Patient</Text>
                </TouchableOpacity>
              </View>
            </ScrollView>
          ) : (
            <>
              <ScrollView style={styles.patientsList}>
                {patients.length === 0 ? (
                  <View style={styles.emptyPatientsContainer}>
                    <Text style={styles.emptyPatientsText}>No patients found</Text>
                    <Text style={styles.emptyPatientsSubtext}>Create a new patient to get started</Text>
                  </View>
                ) : (
                  patients.map((patient) => (
                    <TouchableOpacity
                      key={patient.id}
                      style={styles.patientItem}
                      onPress={() => handlePatientSelection(patient)}
                    >
                      <View style={styles.patientItemAvatar}>
                        <Text style={styles.patientItemAvatarText}>
                          {patient.name.charAt(0).toUpperCase()}
                        </Text>
                      </View>
                      <View style={styles.patientItemInfo}>
                        <Text style={styles.patientItemName}>{patient.name}</Text>
                        <Text style={styles.patientItemDetails}>
                          {patient.age} years • {patient.gender} • {patient.status}
                        </Text>
                      </View>
                    </TouchableOpacity>
                  ))
                )}
              </ScrollView>

              <View style={styles.modalButtons}>
                <TouchableOpacity
                  style={[styles.modalButton, styles.cancelButton]}
                  onPress={() => setIsPatientModalVisible(false)}
                >
                  <Text style={styles.cancelButtonText}>Cancel</Text>
                </TouchableOpacity>
                
                <TouchableOpacity
                  style={[styles.modalButton, styles.addButton]}
                  onPress={() => setShowAddPatientForm(true)}
                >
                  <Text style={styles.addButtonText}>+ Add New Patient</Text>
                </TouchableOpacity>
              </View>
            </>
          )}
        </View>
      </View>
    </Modal>
  );

  const renderAnalysisProgress = () => {
    if (!isAnalyzing) return null;

    return (
      <View style={styles.progressSection}>
        <Text style={styles.sectionTitle}>
          AI Analysis in Progress
        </Text>
        
        <View style={styles.progressContainer}>
          <View style={styles.progressHeader}>
            <Text style={styles.progressText}>
              Processing image...
            </Text>
            <Text style={styles.progressPercentage}>
              {analysisProgress}%
            </Text>
          </View>
          
          <View style={styles.progressBar}>
            <View 
              style={[
                styles.progressFill, 
                { 
                  backgroundColor: '#2563EB', 
                  width: `${analysisProgress}%` 
                }
              ]} 
            />
          </View>
          
          <Text style={styles.progressStatus}>
            {analysisProgress < 20 && 'Preprocessing image...'}
            {analysisProgress >= 20 && analysisProgress < 40 && 'Extracting features...'}
            {analysisProgress >= 40 && analysisProgress < 60 && 'Running AI model...'}
            {analysisProgress >= 60 && analysisProgress < 80 && 'Analyzing patterns...'}
            {analysisProgress >= 80 && analysisProgress < 95 && 'Generating results...'}
            {analysisProgress >= 95 && 'Finalizing analysis...'}
          </Text>
        </View>
      </View>
    );
  };

  return (
    <View style={styles.container}>
      <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.headerTitle}>Upload Image</Text>
          <Text style={styles.headerSubtitle}>AI-Powered Oral Cancer Screening</Text>
          <Text style={styles.headerTagline}>Early Detection, Better Prevention</Text>
        </View>

        {/* Image Upload Section */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>
            Select Image
          </Text>
          
          {renderImagePreview()}
          
          <View style={styles.uploadButtons}>
            <TouchableOpacity
              style={[styles.uploadButton, { backgroundColor: '#2563EB' }]}
              onPress={pickImage}
            >
              <Text style={styles.uploadButtonIcon}>📁</Text>
              <Text style={styles.uploadButtonText}>Choose from Gallery</Text>
            </TouchableOpacity>
            
            <TouchableOpacity
              style={[styles.uploadButton, { backgroundColor: '#7C3AED' }]}
              onPress={takePhoto}
            >
              <Text style={styles.uploadButtonIcon}>📸</Text>
              <Text style={styles.uploadButtonText}>Dark chamber capture</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Patient Selection */}
        {renderPatientSelection()}

        {/* Analysis Progress */}
        {renderAnalysisProgress()}

        {/* Start Analysis Button */}
        <View style={styles.section}>
          <TouchableOpacity
            style={[
              styles.analyzeButton,
              { 
                backgroundColor: selectedImage && selectedPatient && !isAnalyzing && aiModelReady
                  ? '#059669' 
                  : '#E2E8F0' 
              }
            ]}
            onPress={startAnalysis}
            disabled={!selectedImage || !selectedPatient || isAnalyzing || !aiModelReady}
          >
            <Text style={[
              styles.analyzeButtonText,
              { 
                color: selectedImage && selectedPatient && !isAnalyzing && aiModelReady
                  ? '#FFFFFF' 
                  : '#666' 
              }
            ]}>
              {!aiModelReady ? 'AI Model Loading...' : 
               isAnalyzing ? 'Analyzing...' : 
               'Start AI Analysis'}
            </Text>
          </TouchableOpacity>
        </View>

        {/* Instructions */}
        <View style={styles.section}>
          <View style={styles.instructionsCard}>
            <Text style={styles.instructionsTitle}>
              📋 Instructions
            </Text>
            <Text style={styles.instructionsText}>
              • Ensure good lighting and clear image quality{'\n'}
              • Capture the entire oral cavity area{'\n'}
              • Avoid shadows and blurry images{'\n'}
              • Select a patient before analysis{'\n'}
              • AI analysis typically takes 1-2 minutes
            </Text>
          </View>
        </View>
      </ScrollView>

      {renderPatientModal()}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F1F5F9',
  },
  scrollView: {
    flex: 1,
  },
  header: {
    padding: 20,
    paddingTop: 40,
    paddingBottom: 30,
    alignItems: 'center',
    backgroundColor: '#2563EB',
  },
  headerTitle: {
    fontSize: 28,
    fontWeight: '700',
    color: '#FFFFFF',
    marginBottom: 8,
  },
  headerSubtitle: {
    fontSize: 16,
    color: '#FFFFFF',
    opacity: 0.9,
  },
  headerTagline: {
    fontSize: 14,
    color: '#FFFFFF',
    opacity: 0.8,
    fontStyle: 'italic',
    marginTop: 4,
  },
  section: {
    paddingHorizontal: 20,
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: '700',
    marginBottom: 16,
    color: '#1E293B',
  },
  uploadArea: {
    borderWidth: 2,
    borderStyle: 'dashed',
    borderRadius: 16,
    padding: 40,
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    marginBottom: 20,
    borderColor: '#CBD5E1',
  },
  uploadIcon: {
    fontSize: 48,
    marginBottom: 16,
  },
  uploadText: {
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 8,
    color: '#666',
  },
  uploadSubtext: {
    fontSize: 14,
    textAlign: 'center',
    color: '#666',
  },
  uploadFeatures: {
    marginTop: 16,
    alignItems: 'flex-start',
  },
  uploadFeature: {
    fontSize: 12,
    color: '#666',
    marginBottom: 4,
    textAlign: 'left',
  },
  imagePreviewContainer: {
    alignItems: 'center',
    marginBottom: 20,
  },
  imagePreview: {
    width: 120,
    height: 120,
    borderRadius: 60,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16,
    backgroundColor: '#FFFFFF',
    shadowColor: '#000000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
  },
  imagePreviewText: {
    fontSize: 48,
    marginBottom: 8,
  },
  imagePreviewLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: '#1E293B',
  },
  removeButton: {
    paddingHorizontal: 20,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: '#DC2626',
  },
  removeButtonText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '600',
  },
  uploadButtons: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  uploadButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 16,
    borderRadius: 12,
    marginHorizontal: 5,
    shadowColor: '#000000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
  },
  uploadButtonIcon: {
    fontSize: 20,
    marginRight: 8,
  },
  uploadButtonText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '600',
  },
  formSection: {
    padding: 20,
    borderRadius: 16,
    backgroundColor: '#FFFFFF',
    shadowColor: '#000000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
  },
  selectPatientButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 20,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: '#CBD5E1',
    borderStyle: 'dashed',
  },
  selectPatientIcon: {
    fontSize: 24,
    marginRight: 12,
  },
  selectPatientText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#475569',
  },
  selectedPatientCard: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    borderRadius: 12,
    backgroundColor: '#F8FAFC',
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  selectedPatientInfo: {
    flex: 1,
  },
  selectedPatientName: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 4,
    color: '#1E293B',
  },
  selectedPatientDetails: {
    fontSize: 14,
    marginBottom: 2,
    color: '#475569',
  },
  selectedPatientStatus: {
    fontSize: 12,
    color: '#64748B',
  },
  changePatientText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#2563EB',
  },
  progressSection: {
    padding: 20,
    borderRadius: 16,
    backgroundColor: '#FFFFFF',
    shadowColor: '#000000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
  },
  progressContainer: {
    marginTop: 16,
  },
  progressHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  progressText: {
    fontSize: 14,
    fontWeight: '500',
    color: '#666',
  },
  progressPercentage: {
    fontSize: 16,
    fontWeight: '700',
    color: '#2563EB',
  },
  progressBar: {
    height: 8,
    borderRadius: 4,
    overflow: 'hidden',
    marginBottom: 12,
    backgroundColor: '#E2E8F0',
  },
  progressFill: {
    height: '100%',
    borderRadius: 4,
  },
  progressStatus: {
    fontSize: 12,
    textAlign: 'center',
    fontStyle: 'italic',
    color: '#666',
  },
  analyzeButton: {
    padding: 18,
    borderRadius: 12,
    alignItems: 'center',
    shadowColor: '#000000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
  },
  analyzeButtonText: {
    fontSize: 16,
    fontWeight: '700',
  },
  instructionsCard: {
    padding: 20,
    borderRadius: 16,
    backgroundColor: '#F8FAFC',
  },
  instructionsTitle: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 12,
    color: '#1E293B',
  },
  instructionsText: {
    fontSize: 14,
    lineHeight: 20,
    color: '#666',
  },
  // Modal styles
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContent: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 24,
    width: width * 0.9,
    maxHeight: '80%',
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: '700',
    marginBottom: 20,
    textAlign: 'center',
    color: '#1E293B',
  },
  patientsList: {
    maxHeight: 300,
  },
  patientItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    borderRadius: 8,
    marginBottom: 8,
    backgroundColor: '#F8FAFC',
  },
  patientItemAvatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#E2E8F0',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  patientItemAvatarText: {
    fontSize: 16,
    fontWeight: '700',
    color: '#475569',
  },
  patientItemInfo: {
    flex: 1,
  },
  patientItemName: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 2,
    color: '#1E293B',
  },
  patientItemDetails: {
    fontSize: 14,
    color: '#475569',
  },
  modalButtons: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 20,
  },
  modalButton: {
    flex: 1,
    padding: 12,
    borderRadius: 8,
    alignItems: 'center',
    marginHorizontal: 5,
  },
  cancelButton: {
    backgroundColor: '#F8FAFC',
    borderWidth: 1,
    borderColor: '#CBD5E1',
  },
  addButton: {
    backgroundColor: '#059669',
  },
  cancelButtonText: {
    color: '#475569',
    fontSize: 16,
    fontWeight: '600',
  },
  addButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },
  addPatientForm: {
    maxHeight: 400,
  },
  formRow: {
    marginBottom: 16,
  },
  formLabel: {
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 8,
    color: '#1E293B',
  },
  formInput: {
    backgroundColor: '#F8FAFC',
    borderWidth: 1,
    borderColor: '#CBD5E1',
    borderRadius: 8,
    padding: 12,
    fontSize: 14,
    color: '#1E293B',
  },
  genderButtons: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  genderButton: {
    flex: 1,
    padding: 12,
    borderRadius: 8,
    backgroundColor: '#F8FAFC',
    borderWidth: 1,
    borderColor: '#CBD5E1',
    alignItems: 'center',
  },
  genderButtonActive: {
    backgroundColor: '#2563EB',
    borderColor: '#2563EB',
  },
  genderButtonText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#475569',
  },
  genderButtonTextActive: {
    color: '#FFFFFF',
  },
  emptyPatientsContainer: {
    padding: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptyPatientsText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1E293B',
    marginBottom: 8,
  },
  emptyPatientsSubtext: {
    fontSize: 14,
    color: '#64748B',
    textAlign: 'center',
  },
}); 