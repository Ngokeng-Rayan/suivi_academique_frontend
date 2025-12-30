import { Component, EventEmitter, Input, Output } from '@angular/core';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-login-modal',
  standalone: true,
  imports: [FormsModule],
  templateUrl: './login-modal.component.html',
  styleUrl: './login-modal.component.css'
})
export class LoginModalComponent {
  @Input() login?: string
  @Output() sortie = new EventEmitter<string>();

  email: string = "";
  password: string = "";

  onLogin() {
    console.log("onLogin called");
    console.log("Email:", this.email);
    console.log("Password:", this.password);
    if (this.email && this.password) {
      localStorage.setItem('login', this.email);
      console.log("Saved to localStorage");
      window.location.reload();
    } else {
      console.warn("Email or password missing");
    }
  }

  fermer() {
    this.sortie.emit("Donnees venant du composant enfant login");
  }
}
