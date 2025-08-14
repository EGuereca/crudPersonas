import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { PersonaService, Persona } from '../../services/persona.service';
import { Subscription } from 'rxjs';

@Component({
  selector: 'app-persona-edit',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './persona-edit.component.html',
  styleUrl: './persona-edit.component.css'
})
export class PersonaEditComponent implements OnInit, OnDestroy {
  editForm: FormGroup;
  persona: Persona | null = null;
  isLoading = false;
  isSaving = false;
  errors: string[] = [];
  private formSubscription!: Subscription;
  private personaId: number | null = null;

  constructor(
    private fb: FormBuilder,
    private route: ActivatedRoute,
    private router: Router,
    private personaService: PersonaService
  ) {
    this.editForm = this.fb.group({
      nombre: [''],
      edad: [''],
      genero: ['']
    });
  }

  ngOnInit() {
    this.loadPersona();
  }

  ngOnDestroy() {
    if (this.formSubscription) {
      this.formSubscription.unsubscribe();
    }
  }

  loadPersona() {
    this.isLoading = true;
    this.errors = [];
    const id = this.route.snapshot.paramMap.get('id');
    if (!id) {
      this.errors = ['ID de persona no válido'];
      this.isLoading = false;
      return;
    }
    
    this.personaId = +id;
    this.personaService.getPersona(this.personaId).subscribe({
      next: (data) => {
        this.persona = data;
        this.loadFormData();
        this.saveFormDataOnChange();
        this.isLoading = false;
      },
      error: (err) => {
        this.errors = ['Error al cargar la persona'];
        this.isLoading = false;
      }
    });
  }

  private loadFormData() {
    if (!this.personaId) return;
    
    const savedData = localStorage.getItem(`persona-edit-form-${this.personaId}`);
    if (savedData) {
      try {
        const formData = JSON.parse(savedData);
        this.editForm.patchValue(formData);
      } catch (e) {
        // Si no hay datos guardados, usar los datos originales de la persona
        this.editForm.patchValue({
          nombre: this.persona?.nombre || '',
          edad: this.persona?.edad || '',
          genero: this.persona?.genero || ''
        });
      }
    } else {
      // Usar datos originales de la persona
      this.editForm.patchValue({
        nombre: this.persona?.nombre || '',
        edad: this.persona?.edad || '',
        genero: this.persona?.genero || ''
      });
    }
  }

  private saveFormDataOnChange() {
    if (!this.personaId) return;
    
    this.formSubscription = this.editForm.valueChanges.subscribe(value => {
      localStorage.setItem(`persona-edit-form-${this.personaId}`, JSON.stringify(value));
    });
  }

  private clearFormData() {
    if (this.personaId) {
      localStorage.removeItem(`persona-edit-form-${this.personaId}`);
    }
  }

  onSubmit() {
    if (this.persona) {
      this.isSaving = true;
      this.errors = [];
      // Validación local
      const localErrors: string[] = [];
      if (!this.editForm.get('nombre')?.value?.trim()) {
        localErrors.push('El nombre es obligatorio.');
      }
      if (!this.editForm.get('edad')?.value) {
        localErrors.push('La edad es obligatoria.');
      } else if (this.editForm.get('edad')?.value < 0 || this.editForm.get('edad')?.value > 150) {
        localErrors.push('La edad debe estar entre 0 y 150.');
      }
      if (!this.editForm.get('genero')?.value) {
        localErrors.push('El género es obligatorio.');
      }
      if (localErrors.length > 0) {
        this.errors = localErrors;
        this.isSaving = false;
        return;
      }
      this.personaService.updatePersona(this.persona.id, this.editForm.value).subscribe({
        next: () => {
          this.clearFormData();
          this.router.navigate(['/personas', this.persona!.id]);
        },
        error: (err) => {
          this.isSaving = false;
          // Si el backend devuelve un array de errores
          if (Array.isArray(err?.error?.errors)) {
            this.errors = err.error.errors;
          } else if (typeof err?.error?.message === 'string') {
            this.errors = [err.error.message];
          } else {
            this.errors = ['Error al actualizar la persona'];
          }
        },
        complete: () => {
          this.isSaving = false;
        }
      });
    }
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