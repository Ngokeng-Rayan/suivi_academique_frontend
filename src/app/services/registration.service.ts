import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class RegistrationService {
  private apiUrl = 'http://localhost:8000/api';

  constructor(private http: HttpClient) { }

  /**
   * Register a new personnel
   * @param registrationData Personnel data matching backend requirements
   * @returns Observable with registration response
   */
  register(registrationData: {
    code_pers: string;
    nom_pers: string;
    prenom_pers?: string;
    sexe_pers: string;
    phone_pers: string;
    login_pers: string;
    pwd_pers: string;
    type_pers: string;
  }): Observable<any> {
    return this.http.post(`${this.apiUrl}/personnels`, registrationData);
  }
}
