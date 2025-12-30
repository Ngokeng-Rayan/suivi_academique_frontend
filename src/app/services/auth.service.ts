import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable, BehaviorSubject } from 'rxjs';
import { map, tap } from 'rxjs/operators';

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private apiUrl = 'http://localhost:8000/api';
  private tokenSubject = new BehaviorSubject<string | null>(this.getToken());
  public token$ = this.tokenSubject.asObservable();

  private userSubject = new BehaviorSubject<any>(this.getCurrentUser());
  public user$ = this.userSubject.asObservable();

  private isAuthenticatedSubject = new BehaviorSubject<boolean>(this.isAuthenticated());
  public isAuthenticated$ = this.isAuthenticatedSubject.asObservable();

  constructor(private http: HttpClient) { }

  /**
   * Se connecter avec email et mot de passe
   */
  login(login_pers: string, pwd_pers: string): Observable<any> {
    return this.http.post<any>(`${this.apiUrl}/login`, {
      login_pers,
      pwd_pers
    }).pipe(
      tap(response => {
        if (response.access_token) {
          this.setToken(response.access_token);
          this.setCurrentUser(response.user);
          this.tokenSubject.next(response.access_token);
          this.userSubject.next(response.user);
          this.isAuthenticatedSubject.next(true);
        }
      })
    );
  }

  /**
   * Se déconnecter
   */
  logout(): Observable<any> {
    const headers = new HttpHeaders({
      'Authorization': `Bearer ${this.getToken()}`
    });

    return this.http.post<any>(`${this.apiUrl}/logout`, {}, { headers }).pipe(
      tap(() => {
        this.clearToken();
        this.clearCurrentUser();
        this.tokenSubject.next(null);
        this.userSubject.next(null);
        this.isAuthenticatedSubject.next(false);
      })
    );
  }

  /**
   * Récupérer le token du localStorage
   */
  getToken(): string | null {
    return localStorage.getItem('token');
  }

  /**
   * Sauvegarder le token dans localStorage
   */
  private setToken(token: string): void {
    localStorage.setItem('token', token);
  }

  /**
   * Supprimer le token du localStorage
   */
  private clearToken(): void {
    localStorage.removeItem('token');
  }

  /**
   * Vérifier si l'utilisateur est authentifié
   */
  isAuthenticated(): boolean {
    return !!this.getToken();
  }

  /**
   * Obtenir l'utilisateur courant
   */
  getCurrentUser(): any {
    const user = localStorage.getItem('user');
    return user ? JSON.parse(user) : null;
  }

  /**
   * Sauvegarder l'utilisateur courant
   */
  setCurrentUser(user: any): void {
    localStorage.setItem('user', JSON.stringify(user));
  }

  /**
   * Supprimer l'utilisateur courant
   */
  clearCurrentUser(): void {
    localStorage.removeItem('user');
  }
}
