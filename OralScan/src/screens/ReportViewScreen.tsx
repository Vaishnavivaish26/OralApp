import React, { useState, useEffect } from 'react';
import {
  View,
  StyleSheet,
  Text,
  ScrollView,
  TouchableOpacity,
  Alert,
  Linking,
  Image,
} from 'react-native';
import DatabaseService, { Patient, ScanRecord } from '../services/DatabaseService';
import { PDFReportService } from '../services/PDFReportService';
import * as FileSystem from 'expo-file-system/legacy';

export const ReportViewScreen: React.FC = ({ navigation, route }: any) => {
  const [scan, setScan] = useState<ScanRecord | null>(null);
  const [patient, setPatient] = useState<Patient | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isGenerating, setIsGenerating] = useState(false);

  const db = DatabaseService.getInstance();
  const pdfReportService = PDFReportService.getInstance();

  useEffect(() => {
    loadReportData();
  }, [route?.params?.scanId, route?.params?.patientId]);

  const loadReportData = async () => {
    try {
      setIsLoading(true);
      
      // Get scan and patient from route params or use first available
      let scanData: ScanRecord | null = null;
      let patientData: Patient | null = null;

      if (route?.params?.scanId && route?.params?.patientId) {
        // Load specific scan and patient
        const scans = await db.getScansByPatientId(route.params.patientId);
        scanData = scans.find(s => s.id === route.params.scanId) || scans[0] || null;
        patientData = await db.getPatientById(route.params.patientId);
      } else {
        // Load the most recent scan
        const allScans = await db.getAllScans();
        if (allScans.length > 0) {
          scanData = allScans.sort((a, b) => 
            new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
          )[0];
          patientData = await db.getPatientById(scanData.patientId);
        }
      }

      if (!scanData || !patientData) {
        Alert.alert('No Data', 'No scan data available to display');
        return;
      }

      setPatient(patientData);
      setScan(scanData);
    } catch (error) {
      console.error('Error loading report data:', error);
      Alert.alert('Error', 'Failed to load report data');
    } finally {
      setIsLoading(false);
    }
  };

  const convertImageToBase64 = async (imageUri: string): Promise<string> => {
    try {
      if (imageUri.startsWith('data:')) {
        return imageUri;
      }
      
      // Check if file exists
      const fileInfo = await FileSystem.getInfoAsync(imageUri);
      if (!fileInfo.exists) {
        console.warn('Image file does not exist:', imageUri);
        return '';
      }

      // Read file as base64
      const base64 = await FileSystem.readAsStringAsync(imageUri, {
        encoding: FileSystem.EncodingType.Base64,
      });
      
      // Determine MIME type from file extension
      const extension = imageUri.split('.').pop()?.toLowerCase();
      const mimeType = extension === 'png' ? 'image/png' : 
                      extension === 'jpg' || extension === 'jpeg' ? 'image/jpeg' : 
                      'image/jpeg';
      
      return `data:${mimeType};base64,${base64}`;
    } catch (error) {
      console.error('Error converting image to base64:', error);
      return '';
    }
  };

  const getResultColor = (result: string) => {
    switch (result) {
      case 'benign': return '#4CAF50';
      case 'malignant': return '#DC2626';
      case 'inconclusive': return '#FF9800';
      default: return '#475569';
    }
  };

  const getResultIcon = (result: string) => {
    switch (result) {
      case 'benign': return '✅';
      case 'malignant': return '🚨';
      case 'inconclusive': return '⚠️';
      default: return '❓';
    }
  };

  const getResultText = (result: string) => {
    switch (result) {
      case 'benign': return 'Normal';
      case 'malignant': return 'High Risk';
      case 'inconclusive': return 'Suspicious';
      default: return 'Unknown';
    }
  };

  const handleDownloadPDF = async () => {
    if (!scan || !patient) {
      Alert.alert('Error', 'No report data available');
      return;
    }

    try {
      setIsGenerating(true);
      
      // Convert image to base64 for PDF inclusion
      let imageUri = scan.imageUri;
      if (imageUri && !imageUri.startsWith('data:')) {
        const base64Image = await convertImageToBase64(imageUri);
        if (base64Image) {
          imageUri = base64Image;
        }
      }

      const reportData = {
        patient,
        scan: {
          ...scan,
          imageUri, // Use base64 image for PDF
        },
        reportDate: new Date().toISOString(),
        doctorName: 'Dr. Admin',
        clinicName: 'OralScan Clinic',
      };

      const pdfUri = await pdfReportService.saveReportToFile(reportData);
      
      Alert.alert(
        'PDF Generated Successfully',
        'Report has been generated and saved. You can now share or view it.',
        [
          { 
            text: 'Share Report', 
            onPress: async () => {
              try {
                await pdfReportService.shareReport(reportData);
              } catch (error) {
                console.error('Error sharing report:', error);
                Alert.alert('Error', 'Failed to share report. Please try again.');
              }
            }
          },
          { text: 'OK' }
        ]
      );
    } catch (error) {
      console.error('Error generating PDF:', error);
      Alert.alert('Error', 'Failed to generate PDF report. Please try again.');
    } finally {
      setIsGenerating(false);
    }
  };

  const handleBackToRecords = () => {
    navigation.navigate('Patients');
  };

  if (isLoading) {
    return (
      <View style={styles.loadingContainer}>
        <Text style={styles.loadingText}>Loading Report...</Text>
      </View>
    );
  }

  if (!scan || !patient) {
    return (
      <View style={styles.errorContainer}>
        <Text style={styles.errorText}>Report not found</Text>
        <TouchableOpacity style={styles.errorButton} onPress={handleBackToRecords}>
          <Text style={styles.errorButtonText}>Back to Records</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.headerTitle}>Scan Report</Text>
          <Text style={styles.headerSubtitle}>Detailed Analysis Results</Text>
        </View>

        {/* Patient Info Card */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Patient Information</Text>
          <View style={styles.patientCard}>
            <View style={styles.patientHeader}>
              <View style={styles.patientAvatar}>
                <Text style={styles.patientAvatarText}>
                  {patient.name.charAt(0).toUpperCase()}
                </Text>
              </View>
              <View style={styles.patientInfo}>
                <Text style={styles.patientName}>{patient.name}</Text>
                <Text style={styles.patientDetails}>
                  {patient.age} years • {patient.gender}
                </Text>
                <Text style={styles.patientContact}>
                  {patient.email} • {patient.phone}
                </Text>
              </View>
            </View>
            
            <View style={styles.patientStats}>
              <View style={styles.patientStat}>
                <Text style={styles.patientStatLabel}>Risk Level</Text>
                <View style={[styles.riskChip, { backgroundColor: '#7C3AED20' }]}>
                  <Text style={[styles.riskText, { color: '#7C3AED' }]}>
                    {patient.riskLevel.toUpperCase()}
                  </Text>
                </View>
              </View>
              
              <View style={styles.patientStat}>
                <Text style={styles.patientStatLabel}>Status</Text>
                <Text style={styles.patientStatValue}>{patient.status}</Text>
              </View>
              
              <View style={styles.patientStat}>
                <Text style={styles.patientStatLabel}>Total Scans</Text>
                <Text style={styles.patientStatValue}>{patient.imageCount}</Text>
              </View>
            </View>
          </View>
        </View>

        {/* Scan Result Card */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Scan Results</Text>
          <View style={styles.resultCard}>
            <View style={styles.resultHeader}>
              <View style={[styles.resultIcon, { backgroundColor: getResultColor(scan.analysisResult) + '20' }]}>
                <Text style={styles.resultIconText}>{getResultIcon(scan.analysisResult)}</Text>
              </View>
              <View style={styles.resultInfo}>
                <Text style={styles.resultTitle}>{getResultText(scan.analysisResult)}</Text>
                <Text style={styles.resultSubtitle}>
                  Analysis completed on {new Date(scan.analysisDate).toLocaleDateString()}
                </Text>
              </View>
            </View>

            <View style={styles.resultMetrics}>
              <View style={styles.metricItem}>
                <Text style={styles.metricLabel}>Confidence Score</Text>
                <Text style={[styles.metricValue, { color: getResultColor(scan.analysisResult) }]}>
                  {scan.confidenceScore}%
                </Text>
              </View>
              
              <View style={styles.metricItem}>
                <Text style={styles.metricLabel}>AI Model</Text>
                <Text style={styles.metricValue}>{scan.aiModel}</Text>
              </View>
              
              <View style={styles.metricItem}>
                <Text style={styles.metricLabel}>Analysis Time</Text>
                <Text style={styles.metricValue}>1.2 seconds</Text>
              </View>
            </View>

            {scan.notes && (
              <View style={styles.analysisNotes}>
                <Text style={styles.analysisNotesLabel}>Analysis Notes:</Text>
                <Text style={styles.analysisNotesText}>{scan.notes}</Text>
              </View>
            )}
          </View>
        </View>

        {/* Oral Cavity Image */}
        {scan.imageUri && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Oral Cavity Image</Text>
            <View style={styles.imageCard}>
              <Image 
                source={{ uri: scan.imageUri }} 
                style={styles.oralCavityImage}
                resizeMode="contain"
              />
            </View>
          </View>
        )}

        {/* Action Buttons */}
        <View style={styles.section}>
          <View style={styles.actionButtons}>
            <TouchableOpacity 
              style={[
                styles.actionButton, 
                { backgroundColor: isGenerating ? '#CBD5E1' : '#007B83' }
              ]}
              onPress={handleDownloadPDF}
              disabled={isGenerating}
            >
              <Text style={styles.actionButtonIcon}>📄</Text>
              <Text style={styles.actionButtonText}>
                {isGenerating ? 'Generating PDF...' : 'Download PDF'}
              </Text>
            </TouchableOpacity>
            
            <TouchableOpacity 
              style={[styles.actionButton, { backgroundColor: '#F8FAFC' }]}
              onPress={handleBackToRecords}
            >
              <Text style={[styles.actionButtonText, { color: '#1E293B' }]}>Back to Records</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Footer */}
        <View style={styles.footer}>
          <Text style={styles.footerText}>
            Report generated by OralScan AI v2.1
          </Text>
          <Text style={styles.footerSubtext}>
            {new Date().toLocaleDateString()} at {new Date().toLocaleTimeString()}
          </Text>
        </View>
      </ScrollView>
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
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#F1F5F9',
  },
  loadingText: {
    fontSize: 18,
    color: '#475569',
  },
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#F1F5F9',
    padding: 20,
  },
  errorText: {
    fontSize: 18,
    color: '#DC2626',
    marginBottom: 20,
  },
  errorButton: {
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 8,
    backgroundColor: '#007B83',
  },
  errorButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },
  header: {
    padding: 20,
    paddingTop: 40,
    paddingBottom: 30,
    alignItems: 'center',
    backgroundColor: '#007B83',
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
  patientCard: {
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
  patientHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 20,
  },
  patientAvatar: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: '#E2E8F0',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 16,
  },
  patientAvatarText: {
    fontSize: 24,
    fontWeight: '700',
    color: '#475569',
  },
  patientInfo: {
    flex: 1,
  },
  patientName: {
    fontSize: 20,
    fontWeight: '700',
    marginBottom: 4,
    color: '#1E293B',
  },
  patientDetails: {
    fontSize: 16,
    color: '#475569',
    marginBottom: 2,
  },
  patientContact: {
    fontSize: 14,
    color: '#64748B',
  },
  patientStats: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  patientStat: {
    alignItems: 'center',
    flex: 1,
  },
  patientStatLabel: {
    fontSize: 12,
    fontWeight: '500',
    marginBottom: 4,
    color: '#475569',
  },
  riskChip: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  riskText: {
    fontSize: 10,
    fontWeight: '600',
  },
  patientStatValue: {
    fontSize: 14,
    fontWeight: '600',
    color: '#475569',
  },
  resultCard: {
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
  resultHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 20,
  },
  resultIcon: {
    width: 60,
    height: 60,
    borderRadius: 30,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 16,
  },
  resultIconText: {
    fontSize: 24,
  },
  resultInfo: {
    flex: 1,
  },
  resultTitle: {
    fontSize: 20,
    fontWeight: '700',
    marginBottom: 4,
    color: '#1E293B',
  },
  resultSubtitle: {
    fontSize: 14,
    color: '#64748B',
  },
  resultMetrics: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 20,
  },
  metricItem: {
    alignItems: 'center',
    flex: 1,
  },
  metricLabel: {
    fontSize: 12,
    fontWeight: '500',
    marginBottom: 4,
    color: '#475569',
  },
  metricValue: {
    fontSize: 16,
    fontWeight: '700',
  },
  analysisNotes: {
    paddingTop: 16,
    borderTopWidth: 1,
    borderTopColor: '#E2E8F0',
  },
  analysisNotesLabel: {
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 8,
    color: '#1E293B',
  },
  analysisNotesText: {
    fontSize: 14,
    lineHeight: 20,
    color: '#475569',
  },
  actionButtons: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  actionButton: {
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
  actionButtonIcon: {
    fontSize: 18,
    marginRight: 8,
  },
  actionButtonText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '600',
  },
  footer: {
    alignItems: 'center',
    paddingVertical: 20,
  },
  footerText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#475569',
    marginBottom: 4,
  },
  footerSubtext: {
    fontSize: 12,
    color: '#64748B',
  },
  imageCard: {
    padding: 16,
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
    alignItems: 'center',
    justifyContent: 'center',
  },
  oralCavityImage: {
    width: '100%',
    height: 300,
    borderRadius: 12,
    backgroundColor: '#F8FAFC',
  },
});
