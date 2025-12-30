import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { jsPDF } from 'jspdf';
import autoTable from 'jspdf-autotable';

@Injectable({
  providedIn: 'root'
})
export class ExportService {
  private apiUrl = 'http://localhost:8000/api';

  constructor(private http: HttpClient) { }

  /**
   * Exporter les filières en Excel
   */
  exportFilieresExcel(): Observable<Blob> {
    return this.http.get(`${this.apiUrl}/filieres/export/excel`, {
      responseType: 'blob'
    });
  }

  /**
   * Exporter les filières en PDF (côté frontend avec jsPDF)
   */
  exportFilieresToPdf(): Observable<any> {
    return this.http.get(`${this.apiUrl}/filieres/export/pdf`);
  }

  /**
   * Exporter les EC en Excel
   */
  exportEcsExcel(): Observable<Blob> {
    return this.http.get(`${this.apiUrl}/ecs/export/excel`, {
      responseType: 'blob'
    });
  }

  /**
   * Exporter les EC en PDF (côté frontend avec jsPDF)
   */
  exportEcsToPdf(): Observable<any> {
    return this.http.get(`${this.apiUrl}/ecs/export/pdf`);
  }

  /**
   * Générer un PDF à partir des données
   * @param data - Tableau de données
   * @param filename - Nom du fichier
   * @param columns - Tableau des entêtes (ou mapping {label: key})
   */
  generatePdfFromData(data: any[], filename: string, columns: any[]): void {
    try {
      const doc = new jsPDF();
      const pageWidth = doc.internal.pageSize.getWidth();
      const pageHeight = doc.internal.pageSize.getHeight();
      const margin = 15;
      let yPosition = 15;

      // === ENTÊTE STYLISÉ ===
      // Fond vert moderne pour l'en-tête
      doc.setFillColor(46, 204, 113);
      doc.rect(0, 0, pageWidth, 40, 'F');

      // Titre principal
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(22);
      doc.setTextColor(255, 255, 255);
      doc.text(filename.replace(/_/g, ' ').toUpperCase(), pageWidth / 2, 20, { align: 'center' });

      // Sous-titre avec description
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(10);
      doc.setTextColor(220, 220, 220);
      doc.text('Rapport d\'Export - Suivi Académique', pageWidth / 2, 30, { align: 'center' });

      yPosition = 50;

      // === INFORMATIONS D'EXPORT ===
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(9);
      doc.setTextColor(80, 80, 80);

      const now = new Date();
      const dateFormatted = now.toLocaleDateString('fr-FR');
      const timeFormatted = now.toLocaleTimeString('fr-FR');
      const totalRecords = data.length;

      doc.text(`Généré le: ${dateFormatted} à ${timeFormatted}`, margin, yPosition);
      doc.text(`Total enregistrements: ${totalRecords}`, pageWidth - margin - 50, yPosition);

      yPosition += 8;

      // === LIGNE SÉPARATRICE ===
      doc.setDrawColor(46, 204, 113);
      doc.setLineWidth(0.5);
      doc.line(margin, yPosition, pageWidth - margin, yPosition);

      yPosition += 5;

      // Déterminer les entêtes et les clés
      let columnHeaders: string[] = [];
      let columnKeys: string[] = [];

      if (columns && columns.length > 0 && typeof columns[0] === 'string') {
        columnHeaders = columns;
        columnKeys = columns;
      } else if (columns && columns.length > 0 && typeof columns[0] === 'object') {
        columnHeaders = columns.map(c => c.label || c);
        columnKeys = columns.map(c => c.key || c);
      }

      // Créer le tableau avec autoTable
      const tableData = data.map(row => {
        return columnKeys.map(key => {
          const value = row[key];
          if (value && typeof value === 'string' && value.includes('-')) {
            try {
              return new Date(value).toLocaleDateString('fr-FR');
            } catch {
              return value || 'N/A';
            }
          }
          return value || 'N/A';
        });
      });

      // Utiliser autoTable avec un meilleur design
      autoTable(doc, {
        head: [columnHeaders],
        body: tableData,
        startY: yPosition,
        didDrawPage: (data) => {
          // Pied de page
          const pageSize = doc.internal.pageSize;
          const pageHeight = pageSize.getHeight();
          const pageCount = doc.getNumberOfPages();
          const pageNum = data.pageNumber;

          doc.setFontSize(8);
          doc.setTextColor(150, 150, 150);
          doc.text(
            `Page ${pageNum} sur ${pageCount}`,
            pageSize.getWidth() / 2,
            pageHeight - 8,
            { align: 'center' }
          );
        },
        styles: {
          fontSize: 10,
          cellPadding: 6,
          lineColor: 200,
          lineWidth: 0.3,
          textColor: 60,
          fontStyle: 'normal',
          font: 'helvetica',
        },
        headStyles: {
          fillColor: [46, 204, 113],
          textColor: 255,
          fontStyle: 'bold',
          halign: 'center',
          valign: 'middle',
          lineColor: [46, 204, 113],
          lineWidth: 1,
          fontSize: 11,
        },
        alternateRowStyles: {
          fillColor: [230, 245, 235],
          textColor: 60,
        },
        bodyStyles: {
          textColor: [60, 60, 60],
        },
        columnStyles: {
          0: { halign: 'left' },
        },
        margin: { top: yPosition, right: margin, bottom: margin, left: margin },
        theme: 'grid',
      });

      // Sauvegarde du PDF
      doc.save(`${filename}.pdf`);
    } catch (error) {
      console.error('Erreur lors de la génération du PDF:', error);
      throw error;
    }
  }

  /**
   * Télécharger un fichier blob
   */
  downloadFile(blob: Blob, filename: string): void {
    const url = window.URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    link.click();
    window.URL.revokeObjectURL(url);
  }
}
