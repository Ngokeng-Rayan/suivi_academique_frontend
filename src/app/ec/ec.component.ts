import { CommonModule } from '@angular/common';
import { Component, ViewChild, TemplateRef } from '@angular/core';
import { FormsModule, NgForm } from '@angular/forms';
import { EcService, PaginatedResponse } from '../services/ec.service';
import { Ec } from '../models/ec';
import { Ue } from '../models/ue';
import { UeService } from '../services/ue.service';
import { HttpClient } from '@angular/common/http';
import { ExportService } from '../services/export.service';

@Component({
  selector: 'app-ec',
  imports: [FormsModule, CommonModule],
  templateUrl: './ec.component.html',
  styleUrl: './ec.component.css'
})
export class EcComponent {
  ecs: Ec[] = [];
  ues: Ue[] = [];
  selectedEc: Ec | null = null;
  isEditMode = false;
  errorMessage = '';
  successMessage = '';
  isLoading = false;
  isExporting = false;

  // Pagination properties
  currentPage = 1;
  lastPage = 1;
  totalItems = 0;
  itemsPerPage = 10;
  pages: number[] = [];

  // File upload
  selectedFile: File | null = null;
  fileInputName = '';

  // Make Math available to template
  Math = Math;

  @ViewChild('ecForm') ecForm?: NgForm;

  constructor(
    private ecService: EcService,
    private ueService: UeService,
    private http: HttpClient,
    private exportService: ExportService
  ) { }

  ngOnInit(): void {
    this.loadEcs();
    this.loadUes();
  }

  /**
   * Charge la liste des ECs
   */
  loadEcs(page: number = 1): void {
    this.isLoading = true;
    this.currentPage = page;

    this.ecService.get(page, this.itemsPerPage).subscribe({
      next: (response: PaginatedResponse<Ec>) => {
        this.ecs = response.data;
        this.currentPage = response.current_page;
        this.lastPage = response.last_page;
        this.totalItems = response.total;
        this.generatePageNumbers();
        this.clearMessages();
        this.isLoading = false;
      },
      error: (error) => {
        this.isLoading = false;
        this.errorMessage = 'Erreur lors du chargement des ECs';
        console.error('Erreur:', error);
      }
    });
  }

  /**
   * Charge la liste des UEs
   */
  loadUes(): void {
    this.ueService.get(1, 1000).subscribe({
      next: (response: PaginatedResponse<Ue>) => {
        this.ues = response.data;
      },
      error: (error) => {
        console.error('Erreur lors du chargement des UEs:', error);
      }
    });
  }

  /**
   * Génère les numéros de page pour la pagination
   */
  generatePageNumbers(): void {
    this.pages = [];
    const maxPagesToShow = 5;
    let startPage = Math.max(1, this.currentPage - Math.floor(maxPagesToShow / 2));
    let endPage = Math.min(this.lastPage, startPage + maxPagesToShow - 1);

    if (endPage - startPage + 1 < maxPagesToShow) {
      startPage = Math.max(1, endPage - maxPagesToShow + 1);
    }

    for (let i = startPage; i <= endPage; i++) {
      this.pages.push(i);
    }
  }

  /**
   * Navigue vers une page spécifique
   */
  goToPage(page: number): void {
    if (page >= 1 && page <= this.lastPage) {
      this.loadEcs(page);
    }
  }

  /**
   * Gère la sélection de fichier
   */
  onFileSelected(event: any): void {
    this.selectedFile = event.target.files[0] || null;
    if (this.selectedFile) {
      this.fileInputName = this.selectedFile.name;
    }
  }

  /**
   * Soumet le formulaire (création ou mise à jour)
   */
  onSubmit(form: NgForm): void {
    if (!form.valid) {
      this.errorMessage = 'Veuillez remplir tous les champs requis';
      return;
    }

    this.isLoading = true;

    const formData = this.ecService.createFormData(form.value, this.selectedFile || undefined);

    if (this.isEditMode && this.selectedEc?.code_ec) {
      // Mise à jour
      this.ecService.update(this.selectedEc.code_ec, formData).subscribe({
        next: (response) => {
          this.successMessage = 'EC modifié avec succès';
          this.isLoading = false;
          this.resetForm();
          this.loadEcs(this.currentPage);
        },
        error: (error) => {
          this.isLoading = false;
          this.errorMessage = error.error?.message || 'Erreur lors de la modification';
          console.error('Erreur:', error);
        }
      });
    } else {
      // Création
      this.ecService.save(formData).subscribe({
        next: (response) => {
          this.successMessage = 'EC créé avec succès';
          this.isLoading = false;
          this.resetForm();
          this.loadEcs(1);
        },
        error: (error) => {
          this.isLoading = false;
          this.errorMessage = error.error?.message || 'Erreur lors de la création';
          console.error('Erreur:', error);
        }
      });
    }
  }

  /**
   * Édite un EC
   */
  editEc(ec: Ec): void {
    this.selectedEc = { ...ec };
    this.isEditMode = true;
    this.selectedFile = null;
    this.fileInputName = '';

    // Remplir le formulaire
    if (this.ecForm) {
      this.ecForm.form.patchValue({
        label_ec: ec.label_ec,
        desc_ec: ec.desc_ec,
        code_ue: ec.code_ue
      });
    }

    // Scroller vers le formulaire
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  /**
   * Supprime un EC
   */
  deleteEc(code_ec: number): void {
    if (confirm('Êtes-vous sûr de vouloir supprimer cet EC ? Le fichier associé sera également supprimé.')) {
      this.isLoading = true;
      this.ecService.delete(code_ec).subscribe({
        next: (response) => {
          this.successMessage = 'EC supprimé avec succès';
          this.isLoading = false;
          this.loadEcs(this.currentPage);
        },
        error: (error) => {
          this.isLoading = false;
          this.errorMessage = error.error?.message || 'Erreur lors de la suppression';
          console.error('Erreur:', error);
        }
      });
    }
  }

  /**
   * Réinitialise le formulaire
   */
  resetForm(): void {
    this.selectedEc = null;
    this.isEditMode = false;
    this.selectedFile = null;
    this.fileInputName = '';
    if (this.ecForm) {
      this.ecForm.reset();
    }
  }

  /**
   * Efface les messages
   */
  clearMessages(): void {
    setTimeout(() => {
      this.successMessage = '';
      this.errorMessage = '';
    }, 5000);
  }

  /**
   * Obtient le libellé de l'UE
   */
  getUeLabel(codeUe: string | undefined): string {
    const ue = this.ues.find(u => u.code_ue === codeUe);
    return ue?.label_ue || codeUe || 'N/A';
  }

  /**
   * Télécharge le fichier support
   */
  downloadSupport(ec: Ec): void {
    if (!ec.support_cours_url || !ec.support_cours) {
      this.errorMessage = 'Aucun fichier disponible pour ce EC';
      this.clearMessages();
      return;
    }

    console.log('Téléchargement depuis:', ec.support_cours_url);
    this.isLoading = true;

    // Télécharger le fichier via blob
    this.http.get(ec.support_cours_url, { responseType: 'blob' }).subscribe({
      next: (blob: Blob) => {
        this.isLoading = false;
        console.log('Fichier reçu, taille:', blob.size);

        // Créer une URL temporaire pour le blob
        const url = window.URL.createObjectURL(blob);

        // Créer un lien temporaire et simuler un clic
        const link = document.createElement('a');
        link.href = url;
        link.download = ec.support_cours || 'support';
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);

        // Nettoyer l'URL temporaire
        setTimeout(() => {
          window.URL.revokeObjectURL(url);
        }, 100);

        this.successMessage = 'Fichier téléchargé: ' + ec.support_cours;
        this.clearMessages();
      },
      error: (error) => {
        this.isLoading = false;
        console.error('Erreur de téléchargement:', error);
        this.errorMessage = 'Erreur lors du téléchargement: ' + (error.message || 'Vérifiez la console');
        this.clearMessages();
      }
    });
  }

  /**
   * Exporter les EC en Excel
   */
  exportToExcel(): void {
    this.isExporting = true;
    this.exportService.exportEcsExcel().subscribe({
      next: (blob) => {
        const timestamp = new Date().toISOString().replace(/[:.]/g, '-').slice(0, -5);
        this.exportService.downloadFile(blob, `ecs_${timestamp}.xlsx`);
        this.successMessage = '✅ Export Excel réussi!';
        this.isExporting = false;
        setTimeout(() => this.clearMessages(), 3000);
      },
      error: (error) => {
        this.isExporting = false;
        this.errorMessage = '❌ Erreur lors de l\'export Excel: ' + (error.error?.message || error.message);
        setTimeout(() => this.clearMessages(), 3000);
      }
    });
  }

  /**
   * Exporter les EC en PDF
   */
  exportToPdf(): void {
    this.isExporting = true;
    this.exportService.exportEcsToPdf().subscribe({
      next: (response) => {
        const columns = [
          { label: 'Code EC', key: 'code_ec' },
          { label: 'Label', key: 'label_ec' },
          { label: 'Description', key: 'desc_ec' },
          { label: 'Unité d\'Enseignement', key: 'label_ue' }
        ];
        this.exportService.generatePdfFromData(response.data, response.filename, columns);
        this.successMessage = '✅ Export PDF réussi!';
        this.isExporting = false;
        setTimeout(() => this.clearMessages(), 3000);
      },
      error: (error) => {
        this.isExporting = false;
        this.errorMessage = '❌ Erreur lors de l\'export PDF: ' + (error.error?.message || error.message);
        setTimeout(() => this.clearMessages(), 3000);
      }
    });
  }
}

