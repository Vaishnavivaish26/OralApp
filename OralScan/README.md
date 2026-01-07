# 🦷 OralScan - AI-Powered Oral Cancer Screening App

A comprehensive React Native application for AI-powered oral cancer screening with patient management, image analysis, and professional reporting.

## ✨ Features

### 🔐 Authentication & User Management
- **Secure Login System** - Email/password authentication with persistent sessions
- **User Profile Management** - Edit personal information and preferences
- **Session Management** - Automatic login state persistence
- **Logout Functionality** - Secure logout with confirmation

### 📊 Dashboard & Analytics
- **Real-time Statistics** - Live patient and scan counts
- **Progress Tracking** - Monthly progress visualization
- **Performance Metrics** - AI accuracy and patient satisfaction scores
- **Recent Activity** - Latest scans and analysis results
- **Quick Actions** - Fast access to common tasks

### 👥 Patient Management
- **Patient Database** - Complete patient records with persistent storage
- **Add New Patients** - Comprehensive patient registration form
- **Patient Search** - Real-time search by name
- **Advanced Filtering** - Filter by status (Active, Follow-up, Inactive) and risk level
- **Patient Details** - View, edit, and manage patient information
- **Patient Statistics** - Track patient counts and status distribution

### 📷 Image Upload & Analysis
- **Camera Integration** - Take photos directly in the app
- **Gallery Selection** - Choose images from device gallery
- **AI Analysis** - Simulated AI-powered image analysis
- **Progress Tracking** - Real-time analysis progress
- **Patient Association** - Link scans to specific patients
- **Analysis Results** - Benign, malignant, or inconclusive classifications

### 📋 Data Management
- **Local Database** - AsyncStorage-based persistent data storage
- **Patient Records** - Complete patient information storage
- **Scan Records** - Image analysis results and metadata
- **Data Export/Import** - Backup and restore functionality
- **Statistics Generation** - Automated reporting and analytics

### 🎨 User Interface
- **Modern Design** - Clean, professional medical app interface
- **Light Theme** - Aesthetically pleasing light color scheme
- **Responsive Layout** - Optimized for various screen sizes
- **Intuitive Navigation** - Drawer navigation with clear sections
- **Professional Icons** - Medical-themed emoji icons

### ⚙️ Settings & Configuration
- **App Preferences** - Customizable settings and options
- **Profile Management** - User account settings
- **Help & Support** - Built-in support system
- **About Information** - App version and company details
- **Data Management** - Clear cache and data export options

## 🚀 Getting Started

### Prerequisites
- Node.js (v16 or higher)
- React Native development environment
- Android Studio (for Android development)
- Xcode (for iOS development, macOS only)

### Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd OralScan
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Start the development server**
   ```bash
   npx expo start
   ```

4. **Run on device/emulator**
   - Press `a` for Android
   - Press `i` for iOS
   - Scan QR code with Expo Go app

## 📱 App Structure

```
OralScan/
├── src/
│   ├── navigation/
│   │   ├── AppNavigator.tsx          # Main navigation setup
│   │   └── CustomDrawerContent.tsx   # Custom drawer navigation
│   ├── screens/
│   │   ├── LoginScreen.tsx           # Authentication screen
│   │   ├── DashboardScreen.tsx       # Main dashboard
│   │   ├── PatientsScreen.tsx        # Patient management
│   │   ├── UploadImageScreen.tsx     # Image upload & analysis
│   │   └── SettingsScreen.tsx        # App settings
│   ├── services/
│   │   └── DatabaseService.ts        # Data persistence layer
│   └── theme/
│       └── index.ts                  # Theme configuration
├── App.tsx                           # Main app component
├── index.ts                          # App entry point
└── package.json                      # Dependencies
```

## 🛠️ Technical Stack

- **Framework**: React Native with Expo
- **Language**: TypeScript
- **Navigation**: React Navigation v7
- **Storage**: AsyncStorage for local database
- **UI Components**: Custom components with React Native Paper
- **Image Handling**: Expo ImagePicker
- **State Management**: React Hooks (useState, useEffect)

## 📊 Database Schema

### Patient Records
```typescript
interface Patient {
  id: string;
  name: string;
  age: number;
  gender: string;
  email?: string;
  phone?: string;
  address?: string;
  notes?: string;
  lastVisit: string;
  riskLevel: 'low' | 'medium' | 'high';
  status: 'active' | 'inactive' | 'follow-up';
  imageCount: number;
  createdAt: string;
  updatedAt: string;
}
```

### Scan Records
```typescript
interface ScanRecord {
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
```

## 🎯 Key Features Implementation

### Real App Functionality
- ✅ **Persistent Data Storage** - All data saved locally using AsyncStorage
- ✅ **Working Buttons** - All navigation and action buttons functional
- ✅ **Patient Management** - Add, view, edit, and delete patients
- ✅ **Image Upload** - Camera and gallery integration
- ✅ **AI Analysis Simulation** - Realistic analysis progress and results
- ✅ **Statistics Dashboard** - Live data from actual patient records
- ✅ **Search & Filtering** - Real-time patient search and filtering
- ✅ **Logout Functionality** - Proper session management

### Professional Features
- ✅ **Error Handling** - Comprehensive error management
- ✅ **Loading States** - User feedback during operations
- ✅ **Data Validation** - Input validation and error messages
- ✅ **Responsive Design** - Works on various screen sizes
- ✅ **Professional UI** - Medical-grade interface design
- ✅ **Accessibility** - Proper touch targets and navigation

## 🔧 Configuration

### Environment Setup
The app uses Expo's managed workflow, requiring minimal configuration:

1. **Expo CLI**: Install globally for development
2. **Device Setup**: Install Expo Go app for testing
3. **Permissions**: Camera and storage permissions handled automatically

### Customization
- **Colors**: Modify theme colors in `src/theme/index.ts`
- **Database**: Extend DatabaseService for additional features
- **UI**: Customize components in respective screen files

## 📈 Future Enhancements

### Planned Features
- **Cloud Sync** - Remote database integration
- **Real AI Integration** - Actual machine learning models
- **Report Generation** - PDF report creation
- **Multi-language Support** - Internationalization
- **Push Notifications** - Patient follow-up reminders
- **Advanced Analytics** - Detailed reporting and insights

### Technical Improvements
- **Offline Support** - Enhanced offline functionality
- **Performance Optimization** - Image compression and caching
- **Security Enhancements** - Encryption and secure storage
- **Testing Suite** - Comprehensive unit and integration tests

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## 📄 License

This project is licensed under the MIT License - see the LICENSE file for details.

## 🆘 Support

For support and questions:
- 📧 Email: vaishnavi.arjunn@gmail.com
- 📞 Phone: 7892368408

---

**© 2026 OralScan Technologies. All rights reserved.** 