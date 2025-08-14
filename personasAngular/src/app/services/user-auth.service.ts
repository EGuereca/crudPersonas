import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Router } from '@angular/router';

@Injectable({ providedIn: 'root' })
export class UserAuthService {
  private apiUrl = 'http://localhost:3333/api';

  constructor(private http: HttpClient, private router: Router) {}

  private getHeaders(): HttpHeaders {
    const token = localStorage.getItem('auth_token');
    return new HttpHeaders({
      'Content-Type': 'application/json',
      ...(token && { 'Authorization': `Bearer ${token}` })
    });
  }

  login(credentials: { email: string, password: string }): Observable<any> {
    return this.http.post(`${this.apiUrl}/login`, credentials, {
      headers: this.getHeaders()
    });
  }

  register(data: { fullName: string, email: string, password: string }): Observable<any> {
    return this.http.post(`${this.apiUrl}/register`, data, {
      headers: this.getHeaders()
    });
  }

  logout(): void {
    this.clearAuth();
    this.router.navigate(['/login']);
  }

  private parseJwt(token: string): any {
    try {
      const base64Url = token.split('.')[1];
      const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
      const jsonPayload = decodeURIComponent(atob(base64).split('').map(function(c) {
        return '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2);
      }).join(''));
      return JSON.parse(jsonPayload);
    } catch (e) {
      return null;
    }
  }

  isAuthenticated(): boolean {
    const token = localStorage.getItem('auth_token');
    if (!token || token.trim().length === 0) return false;
    // Validar expiración JWT
    const payload = this.parseJwt(token);
    if (payload && payload.exp) {
      const now = Math.floor(Date.now() / 1000);
      if (payload.exp < now) {
        this.clearAuth();
        return false;
      }
    }
    return true;
  }

  getToken(): string | null {
    return localStorage.getItem('auth_token');
  }

  // Método para limpiar tokens obsoletos/no utilizados
  cleanObsoleteTokens(): void {
    localStorage.removeItem('authToken');
    localStorage.removeItem('token');
  }

  clearAuth(): void {
    localStorage.removeItem('auth_token');
    localStorage.removeItem('user');
    // Limpiar tokens obsoletos/no utilizados
    localStorage.removeItem('authToken');
    localStorage.removeItem('token');
  }
} 