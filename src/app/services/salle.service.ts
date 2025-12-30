import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { Filiere } from '../models/filiere';

@Injectable({
  providedIn: 'root'
})
export class SalleService {

  constructor(private http: HttpClient) {

   }
}
