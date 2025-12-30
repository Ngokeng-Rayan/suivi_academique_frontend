import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { LoginModalComponent } from '../login-modal/login-modal.component';

@Component({
  selector: 'app-header',
  standalone: true,
  imports: [RouterLink, LoginModalComponent],
  templateUrl: './header.component.html',
  styleUrl: './header.component.css'
})
export class HeaderComponent {
  username?: string = "";

  ngOnInit() {
    this.username = localStorage.getItem('login') ?? undefined;
  }

  recuperer($event: string) {
    console.log("DOnnees recues du composant enfant header : " + $event)
  }
}
