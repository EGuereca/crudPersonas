import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';

export interface Persona {
  id: number;
  nombre: string;
  edad: number;
  genero: 'masculino' | 'femenino';
  createdAt: string | null;
  updatedAt: string | null;
  deletedAt?: string | null;
}

@Injectable({ providedIn: 'root' })
export class PersonaService {
  private apiUrl = 'http://localhost:3333/api/personas';

  constructor(private http: HttpClient) {}

  getPersonas(): Observable<Persona[]> {
    return this.http.get<{ data: Persona[] }>(this.apiUrl).pipe(
      map(res => res.data)
    );
  }

  getPersona(id: number): Observable<Persona> {
    return this.http.get<{ data: Persona }>(`${this.apiUrl}/${id}`).pipe(
      map(res => res.data)
    );
  }

  createPersona(persona: Partial<Persona>): Observable<Persona> {
    return this.http.post<{ data: Persona }>(this.apiUrl, persona).pipe(
      map(res => res.data)
    );
  }

  updatePersona(id: number, persona: Partial<Persona>): Observable<Persona> {
    return this.http.put<{ data: Persona }>(`${this.apiUrl}/${id}`, persona).pipe(
      map(res => res.data)
    );
  }

  deletePersona(id: number): Observable<any> {
    return this.http.delete(`${this.apiUrl}/${id}`);
  }
} 