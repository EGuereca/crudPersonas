import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { UserAuthService } from '../../services/user-auth.service';
import { Subscription } from 'rxjs';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterLink],
  templateUrl: './login.component.html',
  styleUrl: './login.component.css'
})
export class LoginComponent implements OnInit, OnDestroy {
  loginForm: FormGroup;
  isLoading = false;
  showPassword = false;
  errorMsg = '';
  private formSubscription!: Subscription;

  constructor(
    private fb: FormBuilder,
    private router: Router,
    private userAuthService: UserAuthService
  ) {
    this.loginForm = this.fb.group({
      email: [''],
      password: ['']
    });
  }

  ngOnInit() {
    this.loadFormData();
    this.saveFormDataOnChange();
  }

  ngOnDestroy() {
    if (this.formSubscription) {
      this.formSubscription.unsubscribe();
    }
  }

  private loadFormData() {
    const savedData = localStorage.getItem('login-form');
    if (savedData) {
      try {
        const formData = JSON.parse(savedData);
        this.loginForm.patchValue(formData);
      } catch (e) {
        console.error('Error loading form data:', e);
      }
    }
  }

  private saveFormDataOnChange() {
    this.formSubscription = this.loginForm.valueChanges.subscribe(value => {
      localStorage.setItem('login-form', JSON.stringify(value));
    });
  }

  private clearFormData() {
    localStorage.removeItem('login-form');
  }

  onSubmit() {
    this.isLoading = true;
    this.errorMsg = '';
    const { email, password } = this.loginForm.value;
    this.userAuthService.login({ email, password }).subscribe({
      next: (response) => {
        this.isLoading = false;
        if (response && response.message === 'Inicio de sesión exitoso') {
          if (response.token && response.token.value) {
            // Limpiar tokens obsoletos antes de establecer el nuevo
            localStorage.removeItem('authToken');
            localStorage.removeItem('token');
            
            localStorage.setItem('auth_token', response.token.value);
            localStorage.setItem('user', JSON.stringify(response.user));
          }
          this.clearFormData();
          this.router.navigate(['/dashboard']);
        } else {
          this.errorMsg = response.message || 'Error en el inicio de sesión';
        }
      },
      error: (error) => {
        this.isLoading = false;
        const msg = error?.error?.message || 'Error de conexión. Verifica que el servidor esté funcionando.';
        this.errorMsg = msg;
      }
    });
  }

  closeAlert() {
    this.errorMsg = '';
  }

  togglePasswordVisibility() {
    this.showPassword = !this.showPassword;
  }
} 