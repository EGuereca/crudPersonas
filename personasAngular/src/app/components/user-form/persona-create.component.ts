import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { PersonaService } from '../../services/persona.service';
import { Subscription } from 'rxjs';

@Component({
  selector: 'app-persona-create',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './persona-create.component.html',
  styleUrl: './persona-create.component.css'
})
export class PersonaCreateComponent implements OnInit, OnDestroy {
  createForm: FormGroup;
  isSaving = false;
  errors: string[] = [];
  private formSubscription!: Subscription;

  constructor(
    private fb: FormBuilder,
    private router: Router,
    private personaService: PersonaService
  ) {
    this.createForm = this.fb.group({
      nombre: [''],
      edad: [''],
      genero: ['']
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
    const savedData = localStorage.getItem('persona-create-form');
    if (savedData) {
      try {
        const formData = JSON.parse(savedData);
        this.createForm.patchValue(formData);
      } catch (e) {
        console.error('Error loading form data:', e);
      }
    }
  }

  private saveFormDataOnChange() {
    this.formSubscription = this.createForm.valueChanges.subscribe(value => {
      localStorage.setItem('persona-create-form', JSON.stringify(value));
    });
  }

  private clearFormData() {
    localStorage.removeItem('persona-create-form');
  }

  onSubmit() {
    this.isSaving = true;
    this.errors = [];
    // Validación local
    const localErrors: string[] = [];
    if (!this.createForm.get('nombre')?.value?.trim()) {
      localErrors.push('El nombre es obligatorio.');
    }
    if (!this.createForm.get('edad')?.value) {
      localErrors.push('La edad es obligatoria.');
    } else if (this.createForm.get('edad')?.value < 0 || this.createForm.get('edad')?.value > 150) {
      localErrors.push('La edad debe estar entre 0 y 150.');
    }
    if (!this.createForm.get('genero')?.value) {
      localErrors.push('El género es obligatorio.');
    }
    if (localErrors.length > 0) {
      this.errors = localErrors;
      this.isSaving = false;
      return;
    }
    this.personaService.createPersona(this.createForm.value).subscribe({
      next: () => {
        this.clearFormData();
        this.router.navigate(['/dashboard']);
      },
      error: (err) => {
        this.isSaving = false;
        // Si el backend devuelve un array de errores
        if (Array.isArray(err?.error?.errors)) {
          this.errors = err.error.errors;
        } else if (typeof err?.error?.message === 'string') {
          this.errors = [err.error.message];
        } else {
          this.errors = ['Error al crear la persona'];
        }
      },
      complete: () => {
        this.isSaving = false;
      }
    });
  }

  closeAlert() {
    this.errors = [];
  }

  goBack() {
    this.router.navigate(['/dashboard']);
  }

  cancel() {
    this.clearFormData();
    this.goBack();
  }
} 