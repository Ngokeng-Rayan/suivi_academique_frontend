import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthService } from '../services/auth.service';

@Component({
  selector: 'app-connexion',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './connexion.component.html',
  styleUrl: './connexion.component.css'
})
export class ConnexionComponent {
  email: string = "";
  password: string = "";
  isLoading: boolean = false;
  errorMessage: string = "";
  successMessage: string = "";

  constructor(
    private router: Router,
    private authService: AuthService
  ) { }

  onLogin() {
    console.log("🔐 Tentative de connexion avec:", this.email);

    if (!this.email || !this.password) {
      this.errorMessage = "Veuillez remplir tous les champs";
      console.log("❌ Champs vides");
      return;
    }

    this.isLoading = true;
    this.errorMessage = "";
    this.successMessage = "";

    console.log("📤 Envoi de la requête login...");
    this.authService.login(this.email, this.password).subscribe({
      next: (response) => {
        console.log("✅ Connexion réussie!", response);
        this.isLoading = false;
        this.successMessage = response.message || "✅ Connexion réussie! Vous allez être redirigé...";

        // Afficher le message pendant 2 secondes avant de rediriger
        setTimeout(() => {
          window.location.href = '/';
        }, 2000);
      },
      error: (error) => {
        console.log("❌ Erreur de connexion:", error);
        this.isLoading = false;
        if (error.status === 401) {
          this.errorMessage = "❌ Email ou mot de passe incorrect";
        } else {
          this.errorMessage = "❌ Erreur de connexion: " + (error.error?.message || error.message);
        }
      }
    });
  }

  closeModal() {
    this.email = "";
    this.password = "";
    this.errorMessage = "";
    this.successMessage = "";
  }
}
