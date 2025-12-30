import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Filiere } from '../models/filiere';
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
export class FiliereService {
  private baseUrl = 'http://localhost:8000/api/filieres';

  constructor(private http: HttpClient) { }

  get(page: number = 1, perPage: number = 10): Observable<PaginatedResponse<Filiere>>{
    return this.http.get<PaginatedResponse<Filiere>>(this.baseUrl, {
      params: { page, per_page: perPage }
    });
  }

  save(filiere: Filiere): Observable<Filiere>{
    return this.http.post<Filiere>(this.baseUrl, filiere);
  }

  update(code_filiere: string, filiere: Filiere): Observable<Filiere>{
    return this.http.put<Filiere>(`${this.baseUrl}/${code_filiere}`, filiere);
  }

  delete(id: string): Observable<any>{
    return this.http.delete<any>(`${this.baseUrl}/${id}`);
  }

}
