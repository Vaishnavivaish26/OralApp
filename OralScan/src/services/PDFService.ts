import { Patient, ScanRecord } from './DatabaseService';

export interface PDFReportData {
  patient: Patient;
  scan: ScanRecord;
  reportDate: string;
  reportId: string;
}

export class PDFService {
  private static instance: PDFService;

  private constructor() {}

  public static getInstance(): PDFService {
    if (!PDFService.instance) {
      PDFService.instance = new PDFService();
    }
    return PDFService.instance;
  }

  async generateReportPDF(data: PDFReportData): Promise<string> {
    try {
      // In a real implementation, this would use a library like react-native-html-to-pdf
      // For now, we'll create a mock PDF generation
      const reportContent = this.generateReportContent(data);
      
      // Simulate PDF generation delay
      await new Promise(resolve => setTimeout(resolve, 2000));
      
      // Return a mock file path
      return `oralscan_report_${data.reportId}.pdf`;
    } catch (error) {
      console.error('Error generating PDF:', error);
      throw new Error('Failed to generate PDF report');
    }
  }

  private generateReportContent(data: PDFReportData): string {
    const { patient, scan, reportDate, reportId } = data;
    
    const getResultText = (result: string) => {
      switch (result) {
        case 'benign': return 'Normal';
        case 'malignant': return 'High Risk';
        case 'inconclusive': return 'Suspicious';
        default: return 'Unknown';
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

    return `
      <html>
        <head>
          <style>
            body { font-family: Arial, sans-serif; margin: 40px; }
            .header { text-align: center; border-bottom: 2px solid #007B83; padding-bottom: 20px; margin-bottom: 30px; }
            .logo { font-size: 24px; color: #007B83; font-weight: bold; }
            .title { font-size: 28px; color: #1E293B; margin: 10px 0; }
            .subtitle { font-size: 16px; color: #64748B; }
            .section { margin: 25px 0; }
            .section-title { font-size: 20px; color: #1E293B; font-weight: bold; margin-bottom: 15px; border-bottom: 1px solid #E2E8F0; padding-bottom: 5px; }
            .info-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 15px; }
            .info-item { padding: 10px; background: #F8FAFC; border-radius: 8px; }
            .info-label { font-size: 12px; color: #64748B; margin-bottom: 5px; }
            .info-value { font-size: 14px; color: #1E293B; font-weight: 600; }
            .result-badge { display: inline-block; padding: 8px 16px; border-radius: 20px; color: white; font-weight: bold; }
            .footer { margin-top: 40px; text-align: center; font-size: 12px; color: #64748B; border-top: 1px solid #E2E8F0; padding-top: 20px; }
          </style>
        </head>
        <body>
          <div class="header">
            <div class="logo">🦷 OralScan</div>
            <div class="title">AI-Powered Oral Cancer Screening Report</div>
            <div class="subtitle">Early Detection, Better Prevention</div>
            <div style="margin-top: 15px;">
              <strong>Report ID:</strong> ${reportId}<br>
              <strong>Generated:</strong> ${reportDate}
            </div>
          </div>

          <div class="section">
            <div class="section-title">Patient Information</div>
            <div class="info-grid">
              <div class="info-item">
                <div class="info-label">Name</div>
                <div class="info-value">${patient.name}</div>
              </div>
              <div class="info-item">
                <div class="info-label">Age</div>
                <div class="info-value">${patient.age} years</div>
              </div>
              <div class="info-item">
                <div class="info-label">Gender</div>
                <div class="info-value">${patient.gender}</div>
              </div>
              <div class="info-item">
                <div class="info-label">Risk Level</div>
                <div class="info-value">${patient.riskLevel.toUpperCase()}</div>
              </div>
              <div class="info-item">
                <div class="info-label">Email</div>
                <div class="info-value">${patient.email || 'N/A'}</div>
              </div>
              <div class="info-item">
                <div class="info-label">Phone</div>
                <div class="info-value">${patient.phone || 'N/A'}</div>
              </div>
            </div>
          </div>

          <div class="section">
            <div class="section-title">Scan Results</div>
            <div class="info-grid">
              <div class="info-item">
                <div class="info-label">Analysis Result</div>
                <div class="info-value">
                  <span class="result-badge" style="background-color: ${getResultColor(scan.analysisResult)};">
                    ${getResultText(scan.analysisResult)}
                  </span>
                </div>
              </div>
              <div class="info-item">
                <div class="info-label">Confidence Score</div>
                <div class="info-value">${scan.confidenceScore}%</div>
              </div>
              <div class="info-item">
                <div class="info-label">Analysis Date</div>
                <div class="info-value">${new Date(scan.analysisDate).toLocaleDateString()}</div>
              </div>
              <div class="info-item">
                <div class="info-label">AI Model</div>
                <div class="info-value">${scan.aiModel}</div>
              </div>
            </div>
          </div>

          <div class="section">
            <div class="section-title">Analysis Notes</div>
            <div style="padding: 15px; background: #F8FAFC; border-radius: 8px; border-left: 4px solid #007B83;">
              ${scan.notes || 'No additional notes available.'}
            </div>
          </div>

          <div class="section">
            <div class="section-title">Recommendations</div>
            <div style="padding: 15px; background: #F8FAFC; border-radius: 8px;">
              ${this.getRecommendations(scan.analysisResult)}
            </div>
          </div>

          <div class="footer">
            <p><strong>Generated by OralScan AI v2.1</strong></p>
            <p>This report is for professional medical use only.</p>
            <p>© 2024 OralScan Technologies. All rights reserved.</p>
          </div>
        </body>
      </html>
    `;
  }

  private getRecommendations(result: string): string {
    switch (result) {
      case 'benign':
        return `
          ✅ Continue regular oral hygiene routine<br>
          ✅ Schedule follow-up in 6 months<br>
          ✅ Monitor for any changes<br>
          ✅ Maintain healthy lifestyle habits
        `;
      case 'malignant':
        return `
          🚨 Immediate consultation with specialist required<br>
          🚨 Schedule biopsy as soon as possible<br>
          🚨 Avoid delay in treatment<br>
          🚨 Consider second opinion
        `;
      case 'inconclusive':
        return `
          ⚠️ Further evaluation recommended<br>
          ⚠️ Schedule follow-up in 2-4 weeks<br>
          ⚠️ Monitor closely for changes<br>
          ⚠️ Consider additional imaging
        `;
      default:
        return 'Please consult with a healthcare professional for personalized recommendations.';
    }
  }

  async shareReport(data: PDFReportData): Promise<void> {
    try {
      const pdfPath = await this.generateReportPDF(data);
      
      // In a real implementation, this would use react-native-share
      // For now, we'll just show a success message
      console.log('Report generated successfully:', pdfPath);
    } catch (error) {
      console.error('Error sharing report:', error);
      throw new Error('Failed to share report');
    }
  }
}
