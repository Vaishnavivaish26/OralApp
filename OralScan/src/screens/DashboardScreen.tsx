import React, { useState, useEffect } from 'react';
import {
  View,
  StyleSheet,
  Text,
  ScrollView,
  TouchableOpacity,
  Dimensions,
  Alert,
  Linking,
} from 'react-native';
import DatabaseService from '../services/DatabaseService';

const { width } = Dimensions.get('window');

export const DashboardScreen: React.FC = ({ navigation }: any) => {
  const [statistics, setStatistics] = useState({
    totalPatients: 0,
    totalScans: 0,
    benignCases: 0,
    malignantCases: 0,
    activePatients: 0,
    followUpPatients: 0,
  });
  const [recentScans, setRecentScans] = useState<any[]>([]);
  const [selectedMetric, setSelectedMetric] = useState<'accuracy' | 'sensitivity' | 'specificity'>('accuracy');
  const [chartType, setChartType] = useState<'bar' | 'pie'>('bar');

  const db = DatabaseService.getInstance();

  useEffect(() => {
    loadDashboardData();
  }, []);

  const loadDashboardData = async () => {
    try {
      const stats = await db.getStatistics();
      setStatistics(stats);

      const scans = await db.getAllScans();
      const recent = scans
        .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
        .slice(0, 4);
      setRecentScans(recent);
    } catch (error) {
      console.error('Error loading dashboard data:', error);
    }
  };

  const renderStatCard = (title: string, value: string, subtitle: string, color: string, icon: string, category?: string) => (
    <TouchableOpacity 
      style={styles.statCard}
      onPress={() => {
        if (category) {
          setSelectedMetric(category as any);
        } else if (title === 'Total Scans') {
          navigation.navigate('UploadImage');
        } else if (title === 'Normal' || title === 'Suspicious' || title === 'Malignant') {
          navigation.navigate('Patients');
        }
      }}
    >
      <View style={[styles.statIconContainer, { backgroundColor: color + '20' }]}>
        <Text style={styles.statIcon}>{icon}</Text>
      </View>
      <Text style={styles.statNumber}>{value}</Text>
      <Text style={styles.statLabel}>{title}</Text>
      <Text style={styles.statSubtitle}>{subtitle}</Text>
    </TouchableOpacity>
  );

  const renderPerformanceChart = () => {
    const metrics = {
      accuracy: { value: 97.93, color: '#4CAF50', label: 'Accuracy' },
      sensitivity: { value: 98.25, color: '#007B83', label: 'Sensitivity' },
      F1score: { value: 97.76, color: '#7C3AED', label: 'F1score' },
    };

    const currentMetric = metrics[selectedMetric];

    return (
      <View style={styles.chartContainer}>
        <View style={styles.chartHeader}>
          <Text style={styles.chartTitle}>Performance Metrics</Text>
          <View style={styles.chartToggle}>
            <TouchableOpacity
              style={[styles.toggleButton, chartType === 'bar' && styles.toggleButtonActive]}
              onPress={() => setChartType('bar')}
            >
              <Text style={[styles.toggleButtonText, chartType === 'bar' && styles.toggleButtonTextActive]}>
                Bar
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.toggleButton, chartType === 'pie' && styles.toggleButtonActive]}
              onPress={() => setChartType('pie')}
            >
              <Text style={[styles.toggleButtonText, chartType === 'pie' && styles.toggleButtonTextActive]}>
                Pie
              </Text>
            </TouchableOpacity>
          </View>
        </View>

        <View style={styles.metricSelector}>
          {Object.entries(metrics).map(([key, metric]) => (
            <TouchableOpacity
              key={key}
              style={[
                styles.metricButton,
                selectedMetric === key && { backgroundColor: metric.color + '20' }
              ]}
              onPress={() => setSelectedMetric(key as any)}
            >
              <Text style={[
                styles.metricButtonText,
                selectedMetric === key && { color: metric.color, fontWeight: '600' }
              ]}>
                {metric.label}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        <View style={styles.chartDisplay}>
          {chartType === 'bar' ? (
            <View style={styles.barChart}>
              <View style={styles.barContainer}>
                <View style={[styles.bar, { backgroundColor: currentMetric.color, height: currentMetric.value * 2 }]} />
                <Text style={styles.barValue}>{currentMetric.value}%</Text>
              </View>
              <Text style={styles.barLabel}>{currentMetric.label}</Text>
            </View>
          ) : (
            <View style={styles.pieChart}>
              <View style={[styles.pieSlice, { backgroundColor: currentMetric.color }]}>
                <Text style={styles.pieValue}>{currentMetric.value}%</Text>
              </View>
              <Text style={styles.pieLabel}>{currentMetric.label}</Text>
            </View>
          )}
        </View>

        <View style={styles.chartLegend}>
          {Object.entries(metrics).map(([key, metric]) => (
            <View key={key} style={styles.legendItem}>
              <View style={[styles.legendDot, { backgroundColor: metric.color }]} />
              <Text style={styles.legendText}>{metric.label}: {metric.value}%</Text>
            </View>
          ))}
        </View>
      </View>
    );
  };

  const renderAIInsights = () => {
    const insights = [
      {
        icon: '📈',
        text: "Most scans this month are normal (78%)",
        trend: 'positive',
        detail: 'AI confidence increased by 5%'
      },
      {
        icon: '🎯',
        text: "AI model accuracy improved by 3% this week",
        trend: 'positive',
        detail: 'Now at 40% overall accuracy'
      },
      {
        icon: '⏰',
        text: "Peak scanning hours: 10 AM - 2 PM",
        trend: 'neutral',
        detail: 'Consider scheduling during off-peak hours'
      },
      {
        icon: '📉',
        text: "Follow-up rate decreased by 15% this month",
        trend: 'negative',
        detail: 'Recommend increasing patient reminders'
      },
      {
        icon: '🔍',
        text: "High-risk cases detected: 1 this week",
        trend: 'alert',
        detail: 'Immediate attention required for 3 cases'
      }
    ];

    return (
      <View style={styles.insightsContainer}>
        <Text style={styles.insightsTitle}>🤖 AI Insights & Analytics</Text>
        <View style={styles.insightsList}>
          {insights.map((insight, index) => (
            <TouchableOpacity key={index} style={styles.insightItem}>
              <Text style={styles.insightIcon}>{insight.icon}</Text>
              <View style={styles.insightContent}>
                <Text style={styles.insightText}>{insight.text}</Text>
                <Text style={styles.insightDetail}>{insight.detail}</Text>
              </View>
              <View style={[
                styles.trendIndicator,
                { backgroundColor: insight.trend === 'positive' ? '#4CAF50' : 
                               insight.trend === 'negative' ? '#DC2626' :
                               insight.trend === 'alert' ? '#FF9800' : '#64748B' }
              ]}>
                <Text style={styles.trendText}>
                  {insight.trend === 'positive' ? '↗️' :
                   insight.trend === 'negative' ? '↘️' :
                   insight.trend === 'alert' ? '⚠️' : '➡️'}
                </Text>
              </View>
            </TouchableOpacity>
          ))}
        </View>
        <TouchableOpacity style={styles.viewAllInsightsButton}>
          <Text style={styles.viewAllInsightsText}>View All Insights & Analytics</Text>
        </TouchableOpacity>
      </View>
    );
  };

  const renderProgressBar = (label: string, percentage: number, color: string) => (
    <View style={styles.progressContainer}>
      <View style={styles.progressHeader}>
        <Text style={styles.progressLabel}>{label}</Text>
        <Text style={[styles.progressPercentage, { color: '#2563EB' }]}>{percentage}%</Text>
      </View>
      <View style={styles.progressBar}>
        <View style={[styles.progressFill, { backgroundColor: color, width: `${percentage}%` }]} />
      </View>
    </View>
  );

  const renderActivityItem = (scan: any) => {
    const getIcon = () => {
      switch (scan.analysisResult) {
        case 'benign': return '✅';
        case 'malignant': return '⚠️';
        case 'inconclusive': return '❓';
        default: return '📋';
      }
    };

    const getColor = () => {
      switch (scan.analysisResult) {
        case 'benign': return '#059669';
        case 'malignant': return '#DC2626';
        case 'inconclusive': return '#7C3AED';
        default: return '#475569';
      }
    };

    const getTimeAgo = (dateString: string) => {
      const now = new Date();
      const scanDate = new Date(dateString);
      const diffInHours = Math.floor((now.getTime() - scanDate.getTime()) / (1000 * 60 * 60));
      
      if (diffInHours < 1) return 'Just now';
      if (diffInHours < 24) return `${diffInHours} hours ago`;
      const diffInDays = Math.floor(diffInHours / 24);
      return `${diffInDays} days ago`;
    };

    return (
      <TouchableOpacity 
        style={styles.activityItem}
        onPress={() => {
          Alert.alert(
            'Scan Details',
            `Analysis Result: ${scan.analysisResult.toUpperCase()}\nConfidence: ${scan.confidenceScore}%\nDate: ${new Date(scan.createdAt).toLocaleDateString()}\nAI Model: ${scan.aiModel}`,
            [
              { text: 'View Patient', onPress: () => navigation.navigate('Patients') },
              { text: 'Close' }
            ]
          );
        }}
      >
        <View style={[styles.activityIcon, { backgroundColor: getColor() + '20' }]}>
          <Text style={styles.activityIconText}>{getIcon()}</Text>
        </View>
        <View style={styles.activityContent}>
          <Text style={styles.activityText}>
            {scan.analysisResult === 'benign' ? 'Normal case detected' : 
             scan.analysisResult === 'malignant' ? 'High risk detected' : 
             'Analysis completed'}
          </Text>
          <Text style={styles.activityTime}>{getTimeAgo(scan.createdAt)}</Text>
        </View>
      </TouchableOpacity>
    );
  };

  const handleQuickAction = (action: string) => {
    switch (action) {
      case 'newScan':
        navigation.navigate('UploadImage');
        break;
      case 'viewPatients':
        navigation.navigate('Patients');
        break;
      case 'generateReport':
        // Navigate to ReportView screen to generate report for most recent scan
        navigation.navigate('ReportView');
        break;
      case 'settings':
        navigation.navigate('Settings');
        break;
    }
  };

  const handleEmergencyContact = () => {
    Alert.alert(
      'Emergency Contact',
      'Choose an option:',
      [
        { 
          text: 'Call Emergency', 
          onPress: () => Linking.openURL('tel:911') 
        },
        { 
          text: 'Call Support', 
          onPress: () => Linking.openURL('tel:+1-800-ORALSCAN') 
        },
        { 
          text: 'Send Email', 
          onPress: () => Linking.openURL('mailto:support@oralscan.com') 
        },
        { text: 'Cancel', style: 'cancel' }
      ]
    );
  };

  const calculateProgress = (current: number, total: number) => {
    if (total === 0) return 0;
    return Math.round((current / total) * 100);
  };

  return (
    <View style={styles.container}>
      <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
        {/* Header */}
        <View style={styles.header}>
          <View style={styles.headerContent}>
            <Text style={styles.headerTitle}>Dashboard</Text>
            <Text style={styles.headerSubtitle}>Welcome back, Dr. Admin</Text>
            <Text style={styles.headerDate}>Today, {new Date().toLocaleDateString()}</Text>
          </View>
          <View style={styles.headerIcon}>
            <Text style={styles.headerIconText}>👨‍⚕️</Text>
          </View>
        </View>

        {/* Stats Cards */}
        <View style={styles.statsContainer}>
          {renderStatCard('Total Scans', statistics.totalScans.toString(), '+12 this week', '#007B83', '📊')}
          {renderStatCard('Normal', statistics.benignCases.toString(), `${statistics.totalScans > 0 ? Math.round((statistics.benignCases / statistics.totalScans) * 100) : 0}%`, '#4CAF50', '✅', 'accuracy')}
          {renderStatCard('Suspicious', (statistics.totalScans - statistics.benignCases - statistics.malignantCases).toString(), 'Requires follow-up', '#FF9800', '⚠️', 'sensitivity')}
          {renderStatCard('Malignant', statistics.malignantCases.toString(), `${statistics.totalScans > 0 ? Math.round((statistics.malignantCases / statistics.totalScans) * 100) : 0}%`, '#DC2626', '🚨', 'F1score')}
        </View>

        {/* Performance Metrics Chart */}
        <View style={styles.section}>
          {renderPerformanceChart()}
        </View>

        {/* AI Insights */}
        <View style={styles.section}>
          {renderAIInsights()}
        </View>

        {/* Progress Section */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>This Month's Progress</Text>
          <View style={styles.progressCard}>
            {renderProgressBar('Scans Completed', calculateProgress(statistics.totalScans, 100), '#007B83')}
            {renderProgressBar('Analysis Accuracy', 40, '#4CAF50')}
            {renderProgressBar('Active Patients', calculateProgress(statistics.activePatients, Math.max(statistics.totalPatients, 1)), '#7C3AED')}
          </View>
        </View>

        {/* Quick Actions */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Quick Actions</Text>
          <View style={styles.actionsContainer}>
            <TouchableOpacity 
              style={[styles.actionButton, { backgroundColor: '#007B83' }]}
              onPress={() => handleQuickAction('newScan')}
            >
              <Text style={styles.actionButtonIcon}>📷</Text>
              <Text style={styles.actionButtonText}>New Scan</Text>
            </TouchableOpacity>
            
            <TouchableOpacity 
              style={[styles.actionButton, { backgroundColor: '#7C3AED' }]}
              onPress={() => handleQuickAction('viewPatients')}
            >
              <Text style={styles.actionButtonIcon}>👥</Text>
              <Text style={styles.actionButtonText}>View Patients</Text>
            </TouchableOpacity>
            
            <TouchableOpacity 
              style={[styles.actionButton, { backgroundColor: '#4CAF50' }]}
              onPress={() => handleQuickAction('generateReport')}
            >
              <Text style={styles.actionButtonIcon}>📊</Text>
              <Text style={styles.actionButtonText}>Generate Report</Text>
            </TouchableOpacity>
            
            <TouchableOpacity 
              style={[styles.actionButton, { backgroundColor: '#F8FAFC' }]}
              onPress={() => handleQuickAction('settings')}
            >
              <Text style={styles.actionButtonIcon}>⚙️</Text>
              <Text style={[styles.actionButtonText, { color: '#1E293B' }]}>Settings</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Emergency Contact */}
        <View style={styles.section}>
          <TouchableOpacity 
            style={styles.emergencyButton}
            onPress={handleEmergencyContact}
          >
            <Text style={styles.emergencyIcon}>🚨</Text>
            <Text style={styles.emergencyText}>Emergency Contact</Text>
            <Text style={styles.emergencySubtext}>24/7 Support Available</Text>
          </TouchableOpacity>
        </View>

        {/* Recent Activity */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Recent Activity</Text>
          <View style={styles.activityContainer}>
            {recentScans.length === 0 ? (
              <View style={styles.emptyActivity}>
                <Text style={styles.emptyActivityIcon}>📋</Text>
                <Text style={styles.emptyActivityText}>No recent scans</Text>
                <Text style={styles.emptyActivitySubtext}>Start by uploading your first image</Text>
                <TouchableOpacity 
                  style={styles.emptyActivityButton}
                  onPress={() => navigation.navigate('UploadImage')}
                >
                  <Text style={styles.emptyActivityButtonText}>Upload First Image</Text>
                </TouchableOpacity>
              </View>
            ) : (
              recentScans.map((scan) => (
                <React.Fragment key={scan.id}>
                  {renderActivityItem(scan)}
                </React.Fragment>
              ))
            )}
          </View>
        </View>

        {/* Performance Metrics */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Performance Metrics</Text>
          <View style={styles.metricsCard}>
            <View style={styles.metricRow}>
              <Text style={styles.metricLabel}>Total Patients</Text>
              <Text style={[styles.metricValue, { color: '#007B83' }]}>{statistics.totalPatients}</Text>
            </View>
            <View style={styles.metricRow}>
              <View style={styles.metricDivider} />
            </View>
            <View style={styles.metricRow}>
              <Text style={styles.metricLabel}>Active Patients</Text>
              <Text style={[styles.metricValue, { color: '#4CAF50' }]}>{statistics.activePatients}</Text>
            </View>
            <View style={styles.metricRow}>
              <View style={styles.metricDivider} />
            </View>
            <View style={styles.metricRow}>
              <Text style={styles.metricLabel}>Follow-up Required</Text>
              <Text style={[styles.metricValue, { color: '#7C3AED' }]}>{statistics.followUpPatients}</Text>
            </View>
          </View>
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
    backgroundColor: '#007B83',
  },
  headerContent: {
    flex: 1,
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
    marginBottom: 4,
  },
  headerDate: {
    fontSize: 14,
    color: '#FFFFFF',
    opacity: 0.8,
  },
  headerIcon: {
    position: 'absolute',
    right: 20,
    top: 40,
  },
  headerIconText: {
    fontSize: 40,
  },
  statsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    marginTop: -20,
    marginBottom: 20,
  },
  statCard: {
    width: (width - 60) / 2,
    padding: 16,
    borderRadius: 16,
    alignItems: 'center',
    marginBottom: 12,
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
  statIconContainer: {
    width: 50,
    height: 50,
    borderRadius: 25,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
  },
  statIcon: {
    fontSize: 24,
  },
  statNumber: {
    fontSize: 24,
    fontWeight: '700',
    marginBottom: 4,
    color: '#1E293B',
  },
  statLabel: {
    fontSize: 12,
    fontWeight: '600',
    textAlign: 'center',
    marginBottom: 2,
    color: '#475569',
  },
  statSubtitle: {
    fontSize: 10,
    textAlign: 'center',
    opacity: 0.8,
    color: '#475569',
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
  chartContainer: {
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
  chartHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
  },
  chartTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#1E293B',
  },
  chartToggle: {
    flexDirection: 'row',
    backgroundColor: '#F1F5F9',
    borderRadius: 8,
    padding: 4,
  },
  toggleButton: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 6,
  },
  toggleButtonActive: {
    backgroundColor: '#FFFFFF',
    shadowColor: '#000000',
    shadowOffset: {
      width: 0,
      height: 1,
    },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  toggleButtonText: {
    fontSize: 14,
    fontWeight: '500',
    color: '#475569',
  },
  toggleButtonTextActive: {
    color: '#007B83',
    fontWeight: '600',
  },
  metricSelector: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginBottom: 20,
  },
  metricButton: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: '#F8FAFC',
  },
  metricButtonText: {
    fontSize: 14,
    fontWeight: '500',
    color: '#475569',
  },
  chartDisplay: {
    alignItems: 'center',
    marginBottom: 20,
  },
  barChart: {
    alignItems: 'center',
  },
  barContainer: {
    alignItems: 'center',
    marginBottom: 8,
  },
  bar: {
    width: 40,
    borderRadius: 4,
    marginBottom: 8,
  },
  barValue: {
    fontSize: 16,
    fontWeight: '700',
    color: '#1E293B',
  },
  barLabel: {
    fontSize: 14,
    fontWeight: '500',
    color: '#475569',
  },
  pieChart: {
    alignItems: 'center',
  },
  pieSlice: {
    width: 80,
    height: 80,
    borderRadius: 40,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 8,
  },
  pieValue: {
    fontSize: 16,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  pieLabel: {
    fontSize: 14,
    fontWeight: '500',
    color: '#475569',
  },
  chartLegend: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    flexWrap: 'wrap',
  },
  legendItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  legendDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    marginRight: 6,
  },
  legendText: {
    fontSize: 12,
    color: '#475569',
  },
  insightsContainer: {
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
  insightsTitle: {
    fontSize: 18,
    fontWeight: '700',
    marginBottom: 16,
    color: '#1E293B',
  },
  insightsList: {
    gap: 12,
  },
  insightItem: {
    flexDirection: 'row',
    alignItems: 'flex-start',
  },
  insightBullet: {
    fontSize: 16,
    color: '#007B83',
    marginRight: 8,
    marginTop: 2,
  },
  insightText: {
    flex: 1,
    fontSize: 14,
    lineHeight: 20,
    color: '#475569',
  },
  insightIcon: {
    fontSize: 20,
    marginRight: 12,
  },
  insightContent: {
    flex: 1,
  },
  insightDetail: {
    fontSize: 12,
    color: '#64748B',
  },
  trendIndicator: {
    width: 24,
    height: 24,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  trendText: {
    fontSize: 12,
  },
  viewAllInsightsButton: {
    marginTop: 16,
    padding: 12,
    backgroundColor: '#007B83',
    borderRadius: 8,
    alignItems: 'center',
  },
  viewAllInsightsText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '600',
  },
  progressCard: {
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
    marginBottom: 20,
  },
  progressHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  progressLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: '#1E293B',
  },
  progressPercentage: {
    fontSize: 14,
    fontWeight: '700',
  },
  progressBar: {
    height: 8,
    borderRadius: 4,
    overflow: 'hidden',
    backgroundColor: '#E2E8F0',
  },
  progressFill: {
    height: '100%',
    borderRadius: 4,
  },
  actionsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  actionButton: {
    width: (width - 60) / 2,
    padding: 20,
    borderRadius: 16,
    alignItems: 'center',
    marginBottom: 12,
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
    fontSize: 32,
    marginBottom: 8,
  },
  actionButtonText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '600',
    textAlign: 'center',
  },
  emergencyButton: {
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
  activityContainer: {
    gap: 12,
  },
  activityItem: {
    flexDirection: 'row',
    padding: 16,
    borderRadius: 12,
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    shadowColor: '#000000',
    shadowOffset: {
      width: 0,
      height: 1,
    },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  activityIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  activityIconText: {
    fontSize: 18,
  },
  activityContent: {
    flex: 1,
  },
  activityText: {
    fontSize: 14,
    fontWeight: '500',
    marginBottom: 4,
    color: '#1E293B',
  },
  activityTime: {
    fontSize: 12,
    opacity: 0.7,
    color: '#475569',
  },
  emptyActivity: {
    padding: 40,
    borderRadius: 16,
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
  },
  emptyActivityIcon: {
    fontSize: 48,
    marginBottom: 16,
  },
  emptyActivityText: {
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 8,
    color: '#1E293B',
  },
  emptyActivitySubtext: {
    fontSize: 14,
    textAlign: 'center',
    color: '#475569',
    marginBottom: 20,
  },
  emptyActivityButton: {
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 8,
    backgroundColor: '#007B83',
  },
  emptyActivityButtonText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '600',
  },
  metricsCard: {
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
  metricRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 12,
  },
  metricLabel: {
    fontSize: 14,
    fontWeight: '500',
    color: '#475569',
  },
  metricValue: {
    fontSize: 16,
    fontWeight: '700',
  },
  metricDivider: {
    height: 1,
    backgroundColor: '#E2E8F0',
    width: '100%',
  },
}); 