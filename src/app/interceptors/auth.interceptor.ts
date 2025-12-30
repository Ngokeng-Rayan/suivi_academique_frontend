import { Injectable } from '@angular/core';
import {
  HttpRequest,
  HttpHandler,
  HttpEvent,
  HttpInterceptor,
  HttpErrorResponse
} from '@angular/common/http';
import { Observable, throwError } from 'rxjs';
import { catchError } from 'rxjs/operators';
import { AuthService } from '../services/auth.service';
import { Router } from '@angular/router';

@Injectable()
export class AuthInterceptor implements HttpInterceptor {
  constructor(
    private authService: AuthService,
    private router: Router
  ) { }

  intercept(request: HttpRequest<unknown>, next: HttpHandler): Observable<HttpEvent<unknown>> {
    // Ajouter le token d'authentification si disponible
    const token = this.authService.getToken();

    // Debug: log pour vérifier si le token est récupéré
    console.log('Interceptor - Token:', token ? 'Present' : 'Missing');
    console.log('Interceptor - Request URL:', request.url);

    if (token) {
      request = request.clone({
        setHeaders: {
          Authorization: `Bearer ${token}`
        }
      });
      console.log('Interceptor - Authorization header added');
    }

    return next.handle(request).pipe(
      catchError((error: HttpErrorResponse) => {
        // Gérer les erreurs 401 (Unauthorized)
        if (error.status === 401) {
          this.authService.logout().subscribe(() => {
            this.router.navigate(['/']);
          });
        }
        return throwError(() => error);
      })
    );
  }
}
