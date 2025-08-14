import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

export interface AuditoriaRegistro {
  usuario: string;
  fecha: string;
  accion: string;
  detalles: string;
  [key: string]: any;
}

@Injectable({ providedIn: 'root' })
export class AuditService {
  private apiUrl = 'http://localhost:3333/api/auditoria'; 

  constructor(private http: HttpClient) {}

  getRegistros(): Observable<AuditoriaRegistro[]> {
    return this.http.get<AuditoriaRegistro[]>(this.apiUrl);
  }
}
