import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Ue } from '../models/ue';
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
export class UeService {
  private baseUrl = 'http://localhost:8000/api/ues';

  constructor(private http: HttpClient) { }

  get(page: number = 1, perPage: number = 10): Observable<PaginatedResponse<Ue>> {
    return this.http.get<PaginatedResponse<Ue>>(this.baseUrl, {
      params: { page, per_page: perPage }
    });
  }

  save(ue: Ue): Observable<Ue> {
    return this.http.post<Ue>(this.baseUrl, ue);
  }

  update(code_ue: string, ue: Ue): Observable<Ue> {
    return this.http.put<Ue>(`${this.baseUrl}/${code_ue}`, ue);
  }

  delete(id: string): Observable<any> {
    return this.http.delete<any>(`${this.baseUrl}/${id}`);
  }
}
