import { Patient, ScanRecord } from './DatabaseService';
import * as Print from 'expo-print';
import * as Sharing from 'expo-sharing';

export interface PDFReportData {
  patient: Patient;
  scan: ScanRecord;
  reportDate: string;
  doctorName?: string;
  clinicName?: string;
}

export class PDFReportService {
  private static instance: PDFReportService;

  public static getInstance(): PDFReportService {
    if (!PDFReportService.instance) {
      PDFReportService.instance = new PDFReportService();
    }
    return PDFReportService.instance;
  }

  generateReportHTML(data: PDFReportData): string {
    const { patient, scan, reportDate } = data;
    
    // Format date for display
    const formattedDate = new Date(reportDate).toLocaleString('en-US', {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
    });

    const getResultText = (result: string) => {
      switch (result) {
        case 'benign': return 'Normal';
        case 'malignant': return 'Malignant';
        case 'inconclusive': return 'Suspicious';
        default: return 'Unknown';
      }
    };

    const getInterpretation = (result: string) => {
      switch (result) {
        case 'benign':
          return 'Normal oral cavity — no suspicious lesions detected. Continue regular oral hygiene routine and schedule follow-up in 6 months.';
        case 'malignant':
          return 'High-risk lesion detected — immediate consultation with a specialist is required. Schedule biopsy as soon as possible.';
        case 'inconclusive':
          return 'Suspicious lesion detected — please consult a doctor for further evaluation. Schedule follow-up in 2-4 weeks.';
        default:
          return 'Analysis completed. Please consult a healthcare provider for interpretation.';
      }
    };

    // Use the image URI directly - it should be base64 if converted properly
    const imageUri = scan.imageUri || '';

    return `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="utf-8">
        <title>Oral Cancer Screening Report</title>
        <style>
          * {
            margin: 0;
            padding: 0;
            box-sizing: border-box;
          }
          body {
            font-family: Arial, sans-serif;
            padding: 40px;
            background-color: #ffffff;
            color: #000000;
            line-height: 1.6;
          }
          .header {
            margin-bottom: 30px;
          }
          .title {
            font-size: 24px;
            font-weight: bold;
            text-align: center;
            margin-bottom: 10px;
          }
          .date {
            font-size: 14px;
            text-align: center;
            margin-bottom: 30px;
            color: #333;
          }
          .section {
            margin-bottom: 25px;
          }
          .section-title {
            font-size: 16px;
            font-weight: bold;
            margin-bottom: 10px;
            color: #000;
          }
          table {
            width: 100%;
            border-collapse: collapse;
            margin-bottom: 20px;
          }
          table th,
          table td {
            border: 1px solid #000;
            padding: 8px 12px;
            text-align: left;
          }
          table th {
            background-color: #f0f0f0;
            font-weight: bold;
            color: #000;
          }
          table td {
            background-color: #ffffff;
          }
          .interpretation {
            margin-top: 15px;
            margin-bottom: 20px;
          }
          .interpretation ul {
            margin-left: 20px;
          }
          .interpretation li {
            margin-bottom: 5px;
          }
          .divider {
            border-top: 2px solid #000;
            margin: 30px 0;
          }
          .image-container {
            margin: 20px 0;
            text-align: center;
          }
          .image-container img {
            max-width: 100%;
            height: auto;
            border: 1px solid #ddd;
          }
          .disclaimer {
            margin-top: 30px;
            font-size: 12px;
            color: #666;
            line-height: 1.5;
          }
          .disclaimer-title {
            font-weight: bold;
            margin-bottom: 5px;
            color: #000;
          }
        </style>
      </head>
      <body>
        <div class="header">
          <div class="title">Oral Cancer Screening Report</div>
          <div class="date">Date: ${formattedDate}</div>
        </div>

        <div class="section">
          <div class="section-title">Patient Information</div>
          <table>
            <tr>
              <th>Name:</th>
              <td>${patient.name}</td>
            </tr>
            <tr>
              <th>Age:</th>
              <td>${patient.age}</td>
            </tr>
            <tr>
              <th>Gender:</th>
              <td>${patient.gender}</td>
            </tr>
            <tr>
              <th>Location:</th>
              <td>India</td>
            </tr>
            <tr>
              <th>Phone:</th>
              <td>${patient.phone || 'Not provided'}</td>
            </tr>
          </table>
        </div>

        <div class="section">
          <div class="section-title">Screening Result</div>
          <table>
            <tr>
              <th>Result:</th>
              <td>${getResultText(scan.analysisResult)}</td>
            </tr>
            <tr>
              <th>Confidence:</th>
              <td>${scan.confidenceScore.toFixed(1)}%</td>
            </tr>
          </table>
        </div>

        <div class="section">
          <div class="section-title">Interpretation</div>
          <div class="interpretation">
            <ul>
              <li>${getInterpretation(scan.analysisResult)}</li>
            </ul>
          </div>
        </div>

        <div class="divider"></div>

        <div class="section">
          <div class="section-title">Oral Cavity Image</div>
          <div class="image-container">
            ${imageUri ? `<img src="${imageUri}" alt="Oral Cavity Image" style="max-width: 100%; height: auto;" />` : '<p style="text-align: center; color: #666;">Image not available</p>'}
          </div>
        </div>

        <div class="divider"></div>

        <div class="disclaimer">
          <div class="disclaimer-title">Disclaimer</div>
          <p>This tool provides AI-based screening and is not a substitute for clinical diagnosis. Please consult a licensed doctor for confirmation.</p>
        </div>
      </body>
      </html>
    `;
  }

  async generatePDF(data: PDFReportData): Promise<string> {
    try {
      const html = this.generateReportHTML(data);
      
      // Generate PDF using expo-print
      const { uri } = await Print.printToFileAsync({
        html,
        base64: false,
        width: 612, // 8.5 inches in points (US Letter width)
        height: 792, // 11 inches in points (US Letter height)
      });

      console.log('PDF Report generated successfully:', uri);
      return uri;
    } catch (error) {
      console.error('Error generating PDF report:', error);
      throw new Error('Failed to generate PDF report');
    }
  }

  async saveReportToFile(data: PDFReportData): Promise<string> {
    try {
      const pdfUri = await this.generatePDF(data);
      
      // The PDF is already saved by expo-print in the cache directory
      // We'll return the URI directly, or optionally copy to a more accessible location
      console.log(`Report saved as: ${pdfUri}`);
      return pdfUri;
    } catch (error) {
      console.error('Error saving report:', error);
      throw new Error('Failed to save report');
    }
  }

  async shareReport(data: PDFReportData): Promise<void> {
    try {
      const pdfUri = await this.generatePDF(data);
      
      // Check if sharing is available
      const isAvailable = await Sharing.isAvailableAsync();
      if (!isAvailable) {
        throw new Error('Sharing is not available on this device');
      }

      // Share the PDF
      await Sharing.shareAsync(pdfUri, {
        mimeType: 'application/pdf',
        dialogTitle: 'Share Oral Cancer Screening Report',
      });
    } catch (error) {
      console.error('Error sharing report:', error);
      throw new Error('Failed to share report');
    }
  }
}
