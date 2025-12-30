import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RegistrationService } from '../services/registration.service';
import { Router } from '@angular/router';

@Component({
  selector: 'app-inscription',
  imports: [CommonModule, FormsModule],
  templateUrl: './inscription.component.html',
  styleUrl: './inscription.component.css'
})
export class InscriptionComponent {
  // Form fields
  code_pers: string = '';
  nom_pers: string = '';
  prenom_pers: string = '';
  sexe_pers: string = '';
  phone_pers: string = '';
  login_pers: string = '';
  pwd_pers: string = '';
  type_pers: string = 'ENSEIGNANT';

  // UI state
  isLoading: boolean = false;
  errorMessage: string = '';
  successMessage: string = '';

  // Personnel types available
  personnelTypes = [
    { value: 'ENSEIGNANT', label: 'Enseignant' },
    { value: 'RESPONSABLE ACADEMIQUE', label: 'Responsable Académique' },
    { value: 'RESPONSABLE DISCIPLINE', label: 'Responsable Discipline' }
  ];

  constructor(
    private registrationService: RegistrationService,
    private router: Router
  ) { }

  /**
   * Register a new personnel
   */
  onRegister() {
    console.log('📝 Tentative d\'enregistrement avec:', this.login_pers);

    // Clear previous messages
    this.errorMessage = '';
    this.successMessage = '';

    // Validate required fields
    if (!this.code_pers || !this.nom_pers || !this.sexe_pers ||
        !this.phone_pers || !this.login_pers || !this.pwd_pers) {
      this.errorMessage = 'Veuillez remplir tous les champs requis';
      console.log('❌ Champs manquants');
      return;
    }

    // Validate email format for login_pers
    if (!this.isValidEmail(this.login_pers)) {
      this.errorMessage = 'Veuillez entrer une adresse email valide';
      console.log('❌ Email invalide:', this.login_pers);
      return;
    }

    // Validate password length
    if (this.pwd_pers.length < 6) {
      this.errorMessage = 'Le mot de passe doit contenir au moins 6 caractères';
      console.log('❌ Mot de passe trop court');
      return;
    }

    // Validate sexe value
    if (!['M', 'F'].includes(this.sexe_pers)) {
      this.errorMessage = 'Veuillez sélectionner un sexe valide';
      console.log('❌ Sexe invalide:', this.sexe_pers);
      return;
    }

    this.isLoading = true;
    console.log('📤 Envoi de la requête d\'enregistrement...');

    // Prepare registration data
    const registrationData = {
      code_pers: this.code_pers,
      nom_pers: this.nom_pers,
      prenom_pers: this.prenom_pers || undefined,
      sexe_pers: this.sexe_pers,
      phone_pers: this.phone_pers,
      login_pers: this.login_pers,
      pwd_pers: this.pwd_pers,
      type_pers: this.type_pers
    };

    this.registrationService.register(registrationData).subscribe({
      next: (response) => {
        console.log('✅ Enregistrement réussi!', response);
        this.successMessage = '✅ Enregistrement réussi! Veuillez vous connecter avec vos identifiants.';
        this.isLoading = false;

        // Reset form
        this.resetForm();

        // Redirect to login after 3 seconds
        setTimeout(() => {
          this.router.navigate(['/connexion']);
        }, 3000);
      },
      error: (error) => {
        console.log('❌ Erreur d\'enregistrement:', error);
        this.isLoading = false;

        // Handle specific error messages
        if (error.status === 422) {
          const validationErrors = error.error.errors || error.error.message;
          if (typeof validationErrors === 'object') {
            this.errorMessage = Object.values(validationErrors).join(', ');
          } else {
            this.errorMessage = validationErrors || 'Erreur de validation';
          }
        } else if (error.error && error.error.message) {
          this.errorMessage = error.error.message;
        } else {
          this.errorMessage = 'Erreur lors de l\'enregistrement. Veuillez réessayer.';
        }
      }
    });
  }

  /**
   * Validate email format
   */
  private isValidEmail(email: string): boolean {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  }

  /**
   * Reset form to empty state
   */
  resetForm() {
    this.code_pers = '';
    this.nom_pers = '';
    this.prenom_pers = '';
    this.sexe_pers = '';
    this.phone_pers = '';
    this.login_pers = '';
    this.pwd_pers = '';
    this.type_pers = 'ENSEIGNANT';
    this.errorMessage = '';
    this.successMessage = '';
  }
}
