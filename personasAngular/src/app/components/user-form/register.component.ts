import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { UserAuthService } from '../../services/user-auth.service';
import { Subscription } from 'rxjs';

@Component({
  selector: 'app-register',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterLink],
  templateUrl: './register.component.html',
  styleUrl: './register.component.css'
})
export class RegisterComponent implements OnInit, OnDestroy {
  registerForm: FormGroup;
  isLoading = false;
  showPassword = false;
  showConfirmPassword = false;
  error = '';
  errors: string[] = [];
  private formSubscription!: Subscription;

  constructor(
    private fb: FormBuilder,
    private router: Router,
    private userAuthService: UserAuthService
  ) {
    this.registerForm = this.fb.group({
      fullName: [''],
      email: [''],
      password: [''],
      confirmPassword: ['']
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
    const savedData = localStorage.getItem('register-form');
    if (savedData) {
      try {
        const formData = JSON.parse(savedData);
        this.registerForm.patchValue(formData);
      } catch (e) {
        console.error('Error loading form data:', e);
      }
    }
  }

  private saveFormDataOnChange() {
    this.formSubscription = this.registerForm.valueChanges.subscribe(value => {
      localStorage.setItem('register-form', JSON.stringify(value));
    });
  }

  private clearFormData() {
    localStorage.removeItem('register-form');
  }

  onSubmit() {
    this.isLoading = true;
    this.error = '';
    this.errors = [];
    const { fullName, email, password, confirmPassword } = this.registerForm.value;
    if (!fullName) {
      this.errors.push('El nombre completo es obligatorio');
    }
    if (!email) {
      this.errors.push('El email es obligatorio');
    } else if (!/^\S+@\S+\.\S+$/.test(email)) {
      this.errors.push('El email no es válido');
    }
    if (!password) {
      this.errors.push('La contraseña es obligatoria');
    }
    if (!confirmPassword) {
      this.errors.push('La confirmación de contraseña es obligatoria');
    }
    if (password && confirmPassword && password !== confirmPassword) {
      this.errors.push('Las contraseñas no coinciden');
    }
    if (this.errors.length > 0) {
      this.isLoading = false;
      return;
    }
    this.userAuthService.register({ fullName, email, password }).subscribe({
      next: (res) => {
        this.isLoading = false;
        this.clearFormData();
        this.router.navigate(['/login']);
      },
      error: (err) => {
        this.isLoading = false;
        this.error = err?.error?.message || 'Error en el registro';
      }
    });
  }

  closeAlert() {
    this.error = '';
  }

  togglePasswordVisibility() {
    this.showPassword = !this.showPassword;
  }

  toggleConfirmPasswordVisibility() {
    this.showConfirmPassword = !this.showConfirmPassword;
  }
} 