import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Ec } from '../models/ec';
import { Observable } from 'rxjs';

export interface PaginatedResponse<T> {
  data: T[];
  current_page: number;
  last_page: number;
  per_page: number;
  total: number;
}

@Injectable({
  providedIn: 'root'
})
export class EcService {
  private baseUrl = 'http://localhost:8000/api/ecs';

  constructor(private http: HttpClient) { }

  /**
   * Récupère la liste paginée des ECs
   */
  get(page: number = 1, perPage: number = 10): Observable<PaginatedResponse<Ec>> {
    return this.http.get<PaginatedResponse<Ec>>(this.baseUrl, {
      params: { page, per_page: perPage }
    });
  }

  /**
   * Récupère un EC spécifique par son ID
   */
  getById(id: number): Observable<Ec> {
    return this.http.get<Ec>(`${this.baseUrl}/${id}`);
  }

  /**
   * Crée un nouvel EC avec support de cours optionnel
   * Accepte FormData pour les fichiers
   */
  save(data: FormData): Observable<any> {
    return this.http.post<any>(this.baseUrl, data);
  }

  /**
   * Met à jour un EC existant avec support de cours optionnel
   * Accepte FormData pour les fichiers
   */
  update(id: number, data: FormData): Observable<any> {
    return this.http.put<any>(`${this.baseUrl}/${id}`, data);
  }

  /**
   * Supprime un EC (supprime aussi le fichier associé)
   */
  delete(id: number): Observable<any> {
    return this.http.delete<any>(`${this.baseUrl}/${id}`);
  }

  /**
   * Helper pour créer FormData avec EC et fichier
   */
  createFormData(ec: Ec, file?: File): FormData {
    const formData = new FormData();

    if (ec.label_ec) formData.append('label_ec', ec.label_ec);
    if (ec.desc_ec) formData.append('desc_ec', ec.desc_ec);
    if (ec.code_ue) formData.append('code_ue', ec.code_ue);
    if (file) formData.append('support_cours', file, file.name);

    return formData;
  }
}
