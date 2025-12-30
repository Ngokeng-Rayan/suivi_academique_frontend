import { CommonModule } from '@angular/common';
import { Component, ViewChild, TemplateRef } from '@angular/core';
import { FormsModule, NgForm } from '@angular/forms';
import { FiliereService, PaginatedResponse } from '../services/filiere.service';
import { Filiere } from '../models/filiere';
import { ExportService } from '../services/export.service';

@Component({
  selector: 'app-filiere',
  imports: [FormsModule, CommonModule],
  templateUrl: './filiere.component.html',
  styleUrl: './filiere.component.css'
})
export class FiliereComponent {
  filieres: Filiere[] = [];
  selectedFiliere: Filiere | null = null;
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

  // Make Math available to template
  Math = Math;

  editModalInstance: any;
  deleteModalInstance: any;

  constructor(
    private filiereService: FiliereService,
    private exportService: ExportService
  ) { }

  ngOnInit(): void {
    this.loadFilieres();
  }

  loadFilieres(page: number = 1): void {
    this.isLoading = true;
    this.currentPage = page;

    this.filiereService.get(page, this.itemsPerPage).subscribe({
      next: (response: PaginatedResponse<Filiere>) => {
        this.filieres = response.data;
        this.currentPage = response.current_page;
        this.lastPage = response.last_page;
        this.totalItems = response.total;
        this.generatePageNumbers();
        this.clearMessages();
        this.isLoading = false;
      },
      error: (error) => {
        this.isLoading = false;
        this.errorMessage = 'Erreur lors du chargement des filières';
        console.error('Erreur:', error);
      }
    });
  }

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

  goToPage(page: number): void {
    if (page >= 1 && page <= this.lastPage) {
      this.loadFilieres(page);
    }
  }

  previousPage(): void {
    if (this.currentPage > 1) {
      this.loadFilieres(this.currentPage - 1);
    }
  }

  nextPage(): void {
    if (this.currentPage < this.lastPage) {
      this.loadFilieres(this.currentPage + 1);
    }
  }

  onSubmit(form: NgForm): void {
    if (!form.valid) {
      this.errorMessage = 'Veuillez remplir tous les champs';
      return;
    }

    const newFiliere: Filiere = {
      code_filiere: form.value.code_filiere,
      label_filiere: form.value.label_filiere,
      desc_filiere: form.value.desc_filiere
    };

    this.isLoading = true;
    this.filiereService.save(newFiliere).subscribe({
      next: () => {
        this.successMessage = 'Filière créée avec succès!';
        form.resetForm();
        this.isLoading = false;
        this.loadFilieres(1);
      },
      error: (error) => {
        this.isLoading = false;
        this.errorMessage = error.error?.message || 'Erreur lors de la création';
        console.error('Erreur:', error);
      }
    });
  }

  openEditModal(filiere: Filiere): void {
    this.selectedFiliere = JSON.parse(JSON.stringify(filiere));
    this.isEditMode = true;
    this.clearMessages();
    const modalElement = document.getElementById('editModal');
    if (modalElement) {
      this.editModalInstance = new (window as any).bootstrap.Modal(modalElement);
      this.editModalInstance.show();
    }
  }

  saveEdit(form: NgForm): void {
    if (!this.selectedFiliere || !form.valid) {
      this.errorMessage = 'Veuillez remplir tous les champs';
      return;
    }

    this.isLoading = true;
    this.filiereService.update(this.selectedFiliere.code_filiere!, this.selectedFiliere).subscribe({
      next: () => {
        this.successMessage = 'Filière modifiée avec succès!';
        this.isLoading = false;
        this.loadFilieres(this.currentPage);
        this.closeEditModal();
      },
      error: (error) => {
        this.isLoading = false;
        this.errorMessage = error.error?.message || 'Erreur lors de la modification';
        console.error('Erreur:', error);
      }
    });
  }

  openDeleteConfirmModal(filiere: Filiere): void {
    this.selectedFiliere = filiere;
    this.clearMessages();
    const modalElement = document.getElementById('deleteConfirmModal');
    if (modalElement) {
      this.deleteModalInstance = new (window as any).bootstrap.Modal(modalElement);
      this.deleteModalInstance.show();
    }
  }

  confirmDelete(): void {
    if (!this.selectedFiliere) return;

    this.isLoading = true;
    this.filiereService.delete(this.selectedFiliere.code_filiere!).subscribe({
      next: () => {
        this.successMessage = 'Filière supprimée avec succès!';
        this.isLoading = false;
        this.loadFilieres(this.currentPage);
        this.closeDeleteModal();
      },
      error: (error) => {
        this.isLoading = false;
        this.errorMessage = error.error?.message || 'Erreur lors de la suppression';
        console.error('Erreur:', error);
      }
    });
  }

  closeEditModal(): void {
    if (this.editModalInstance) {
      this.editModalInstance.hide();
      this.selectedFiliere = null;
      this.isEditMode = false;
    }
  }

  closeDeleteModal(): void {
    if (this.deleteModalInstance) {
      this.deleteModalInstance.hide();
      this.selectedFiliere = null;
    }
  }

  clearMessages(): void {
    this.errorMessage = '';
    this.successMessage = '';
  }

  /**
   * Exporter les filières en Excel
   */
  exportToExcel(): void {
    this.isExporting = true;
    this.exportService.exportFilieresExcel().subscribe({
      next: (blob) => {
        const timestamp = new Date().toISOString().replace(/[:.]/g, '-').slice(0, -5);
        this.exportService.downloadFile(blob, `filieres_${timestamp}.xlsx`);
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
   * Exporter les filières en PDF
   */
  exportToPdf(): void {
    this.isExporting = true;
    this.exportService.exportFilieresToPdf().subscribe({
      next: (response) => {
        const columns = [
          { label: 'Code Filière', key: 'code_filiere' },
          { label: 'Label', key: 'label_filiere' },
          { label: 'Description', key: 'desc_filiere' }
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

