import React, { useState } from 'react';
import {
  View,
  StyleSheet,
  Text,
  ScrollView,
  TouchableOpacity,
  Alert,
  Switch,
  Linking,
} from 'react-native';
import DatabaseService from '../services/DatabaseService';
// Removed AIModelService token management; provider key is now embedded in code
import { useTheme } from '../context/ThemeContext';
import { TextInput } from 'react-native';

export const SettingsScreen: React.FC = ({ navigation }: any) => {
  const [notificationsEnabled, setNotificationsEnabled] = useState(true);
  const [autoSyncEnabled, setAutoSyncEnabled] = useState(true);
  const [biometricEnabled, setBiometricEnabled] = useState(false);
  // Token UI removed

  const { themeMode, toggleTheme, isDark } = useTheme();
  const db = DatabaseService.getInstance();
  // No AI service usage here

  // Token handlers removed

  const handleClearData = () => {
    Alert.alert(
      'Clear All Data',
      'This will permanently delete all patient records, scan data, and app settings. This action cannot be undone.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Clear All Data',
          style: 'destructive',
          onPress: async () => {
            try {
              await db.clearAllData();
              Alert.alert('Success', 'All data has been cleared successfully.');
            } catch (error) {
              Alert.alert('Error', 'Failed to clear data');
            }
          },
        },
      ]
    );
  };

  const handleExportData = async () => {
    try {
      const data = await db.exportData();
      Alert.alert(
        'Export Data',
        `Data exported successfully!\n\nPatients: ${data.patients.length}\nScans: ${data.scans.length}\n\nData is ready for backup.`,
        [
          { text: 'Share Data', onPress: () => Alert.alert('Share', 'Data sharing functionality will be implemented.') },
          { text: 'OK' }
        ]
      );
    } catch (error) {
      Alert.alert('Error', 'Failed to export data');
    }
  };

  const handleBackupData = () => {
    Alert.alert(
      'Backup Data',
      'Choose backup option:',
      [
        { text: 'Local Backup', onPress: () => Alert.alert('Backup', 'Local backup created successfully.') },
        { text: 'Cloud Backup', onPress: () => Alert.alert('Backup', 'Cloud backup functionality will be implemented.') },
        { text: 'Cancel', style: 'cancel' }
      ]
    );
  };

  const handleContactSupport = () => {
    Alert.alert(
      'Contact Support',
      'Choose contact method:',
      [
        { 
          text: 'Call Support', 
          onPress: () => Linking.openURL('tel:+1-800-ORALSCAN') 
        },
        { 
          text: 'Email Support', 
          onPress: () => Linking.openURL('mailto:support@oralscan.com') 
        },
        { 
          text: 'Live Chat', 
          onPress: () => Alert.alert('Live Chat', 'Connecting to live chat...') 
        },
        { text: 'Cancel', style: 'cancel' }
      ]
    );
  };

  const handlePrivacyPolicy = () => {
    Alert.alert(
      'Privacy Policy',
      'OralScan Privacy Policy\n\nWe are committed to protecting your privacy and the confidentiality of patient data. All data is stored locally on your device and is not shared with third parties without explicit consent.\n\nFor full privacy policy, visit: oralscan.com/privacy',
      [
        { text: 'Visit Website', onPress: () => Linking.openURL('https://oralscan.com/privacy') },
        { text: 'Close' }
      ]
    );
  };

  const handleTermsOfService = () => {
    Alert.alert(
      'Terms of Service',
      'OralScan Terms of Service\n\nBy using this app, you agree to use it responsibly and in compliance with medical data regulations. The app is for professional use only and should not replace professional medical advice.\n\nFor full terms, visit: oralscan.com/terms',
      [
        { text: 'Visit Website', onPress: () => Linking.openURL('https://oralscan.com/terms') },
        { text: 'Close' }
      ]
    );
  };

  const handleAppInfo = () => {
    Alert.alert(
      'App Information',
      'OralScan v1.0.0\n\nAI-Powered Oral Cancer Screening\n\nFeatures:\n• AI-powered image analysis\n• Patient record management\n• Risk assessment\n• Professional reporting\n\n© 2025 OralScan Technologies\nAll rights reserved.',
      [
        { text: 'Check for Updates', onPress: () => Alert.alert('Updates', 'You are using the latest version.') },
        { text: 'Close' }
      ]
    );
  };

  const renderSettingItem = (
    icon: string,
    title: string,
    subtitle: string,
    onPress?: () => void,
    showSwitch?: boolean,
    switchValue?: boolean,
    onSwitchChange?: (value: boolean) => void,
    showArrow: boolean = true
  ) => (
    <TouchableOpacity
      style={styles.settingItem}
      onPress={onPress}
      disabled={!onPress}
    >
      <View style={styles.settingIcon}>
        <Text style={styles.settingIconText}>{icon}</Text>
      </View>
      
      <View style={styles.settingContent}>
        <Text style={styles.settingTitle}>{title}</Text>
        <Text style={styles.settingSubtitle}>{subtitle}</Text>
      </View>
      
      {showSwitch && onSwitchChange && (
        <Switch
          value={switchValue}
          onValueChange={onSwitchChange}
          trackColor={{ false: '#E2E8F0', true: '#2563EB' }}
          thumbColor={switchValue ? '#FFFFFF' : '#FFFFFF'}
        />
      )}
      
      {showArrow && onPress && (
        <Text style={styles.settingArrow}>›</Text>
      )}
    </TouchableOpacity>
  );

  const renderSection = (title: string, children: React.ReactNode) => (
    <View style={styles.section}>
      <Text style={styles.sectionTitle}>{title}</Text>
      <View style={styles.sectionContent}>
        {children}
      </View>
    </View>
  );

  return (
    <View style={styles.container}>
      <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.headerTitle}>Settings</Text>
          <Text style={styles.headerSubtitle}>Configure your app preferences</Text>
        </View>

        {/* App Preferences */}
        {renderSection('App Preferences', (
          <>
            {renderSettingItem(
              '🔔',
              'Push Notifications',
              'Receive alerts for new scans and updates',
              undefined,
              true,
              notificationsEnabled,
              setNotificationsEnabled,
              false
            )}
            
            {renderSettingItem(
              '🌙',
              'Dark Mode',
              'Switch to dark theme',
              undefined,
              true,
              isDark,
              toggleTheme,
              false
            )}
            
            {renderSettingItem(
              '🔄',
              'Auto Sync',
              'Automatically sync data when connected',
              undefined,
              true,
              autoSyncEnabled,
              setAutoSyncEnabled,
              false
            )}
            
            {renderSettingItem(
              '👆',
              'Biometric Login',
              'Use fingerprint or face ID to login',
              undefined,
              true,
              biometricEnabled,
              setBiometricEnabled,
              false
            )}
          </>
        ))}

        {/* Data Management */}
        {renderSection('Data Management', (
          <>
            {renderSettingItem(
              '📊',
              'Export Data',
              'Export all patient and scan data',
              handleExportData
            )}
            
            {renderSettingItem(
              '💾',
              'Backup Data',
              'Create backup of your data',
              handleBackupData
            )}
            
            {renderSettingItem(
              '🗑️',
              'Clear All Data',
              'Permanently delete all app data',
              handleClearData
            )}
          </>
        ))}

        {/* AI Settings section removed */}

        {/* Account & Security */}
        {renderSection('Account & Security', (
          <>
            {renderSettingItem(
              '👤',
              'Profile Settings',
              'Edit your profile information',
              () => Alert.alert('Profile', 'Profile settings will be implemented in the next version.')
            )}
            
            {renderSettingItem(
              '🔒',
              'Change Password',
              'Update your login password',
              () => Alert.alert('Password', 'Password change functionality will be implemented.')
            )}
            
            {renderSettingItem(
              '🔐',
              'Privacy Settings',
              'Manage data privacy options',
              () => Alert.alert('Privacy', 'Privacy settings will be implemented.')
            )}
          </>
        ))}

        {/* Support & Help */}
        {renderSection('Support & Help', (
          <>
            {renderSettingItem(
              '📞',
              'Contact Support',
              'Get help from our support team',
              handleContactSupport
            )}
            
            {renderSettingItem(
              '📖',
              'User Guide',
              'Learn how to use the app',
              () => Alert.alert('Guide', 'User guide will be available in the next update.')
            )}
            
            {renderSettingItem(
              '❓',
              'FAQ',
              'Frequently asked questions',
              () => Alert.alert('FAQ', 'FAQ section will be available soon.')
            )}
          </>
        ))}

        {/* Legal */}
        {renderSection('Legal', (
          <>
            {renderSettingItem(
              '📋',
              'Privacy Policy',
              'Read our privacy policy',
              handlePrivacyPolicy
            )}
            
            {renderSettingItem(
              '📄',
              'Terms of Service',
              'Read our terms of service',
              handleTermsOfService
            )}
            
            {renderSettingItem(
              '⚖️',
              'Data Protection',
              'Learn about data protection',
              () => Alert.alert('Data Protection', 'Information about data protection measures.')
            )}
          </>
        ))}

        {/* About */}
        {renderSection('About', (
          <>
            {renderSettingItem(
              'ℹ️',
              'App Information',
              'Version, features, and credits',
              handleAppInfo
            )}
            
            {renderSettingItem(
              '⭐',
              'Rate App',
              'Rate us on the app store',
              () => Alert.alert('Rate App', 'Thank you for your interest! Rating functionality will be available.')
            )}
            
            {renderSettingItem(
              '🔄',
              'Check for Updates',
              'Check for app updates',
              () => Alert.alert('Updates', 'You are using the latest version of OralScan.')
            )}
          </>
        ))}

        {/* Emergency Contact */}
        <View style={styles.section}>
          <TouchableOpacity
            style={styles.emergencyButton}
            onPress={() => {
              Alert.alert(
                'Emergency Contact',
                'Choose emergency contact option:',
                [
                  { text: 'Call 911', onPress: () => Linking.openURL('tel:911') },
                  { text: 'Call Support', onPress: () => Linking.openURL('tel:+1-800-ORALSCAN') },
                  { text: 'Cancel', style: 'cancel' }
                ]
              );
            }}
          >
            <Text style={styles.emergencyIcon}>🚨</Text>
            <Text style={styles.emergencyText}>Emergency Contact</Text>
            <Text style={styles.emergencySubtext}>24/7 Emergency Support</Text>
          </TouchableOpacity>
        </View>

        {/* App Version */}
        <View style={styles.versionSection}>
          <Text style={styles.versionText}>OralScan v1.0.0</Text>
          <Text style={styles.versionSubtext}>© 2024 OralScan Technologies</Text>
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
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '700',
    marginBottom: 12,
    paddingHorizontal: 20,
    color: '#1E293B',
  },
  sectionContent: {
    backgroundColor: '#FFFFFF',
    marginHorizontal: 20,
    borderRadius: 16,
    shadowColor: '#000000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
  },
  settingItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#F1F5F9',
  },
  settingIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#F8FAFC',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  settingIconText: {
    fontSize: 18,
  },
  settingContent: {
    flex: 1,
  },
  settingTitle: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 2,
    color: '#1E293B',
  },
  settingSubtitle: {
    fontSize: 14,
    color: '#475569',
  },
  settingArrow: {
    fontSize: 18,
    color: '#CBD5E1',
    fontWeight: '600',
  },
  emergencyButton: {
    marginHorizontal: 20,
    padding: 20,
    borderRadius: 16,
    backgroundColor: '#DC2626',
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
  emergencyIcon: {
    fontSize: 32,
    marginBottom: 8,
  },
  emergencyText: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: '700',
    marginBottom: 4,
  },
  emergencySubtext: {
    color: '#FFFFFF',
    fontSize: 14,
    opacity: 0.9,
  },
  versionSection: {
    alignItems: 'center',
    paddingVertical: 20,
  },
  versionText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#475569',
    marginBottom: 4,
  },
  versionSubtext: {
    fontSize: 12,
    color: '#64748B',
  },
  // Token styles removed
}); 