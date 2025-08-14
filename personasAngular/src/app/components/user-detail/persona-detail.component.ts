import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { PersonaService, Persona } from '../../services/persona.service';

@Component({
  selector: 'app-persona-detail',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './persona-detail.component.html',
  styleUrl: './persona-detail.component.css'
})
export class PersonaDetailComponent implements OnInit {
  persona: Persona | null = null;
  isLoading = false;
  error = '';

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private personaService: PersonaService
  ) {}

  ngOnInit() {
    this.loadPersona();
  }

  loadPersona() {
    this.isLoading = true;
    this.error = '';
    const id = this.route.snapshot.paramMap.get('id');
    if (!id) {
      this.error = 'ID de persona no válido';
      this.isLoading = false;
      return;
    }
    this.personaService.getPersona(+id).subscribe({
      next: (data) => {
        this.persona = data;
        this.isLoading = false;
      },
      error: (err) => {
        this.error = 'Error al cargar la persona';
        this.isLoading = false;
      }
    });
  }

  goBack() {
    this.router.navigate(['/dashboard']);
  }

  editPersona() {
    if (this.persona) {
      this.router.navigate(['/personas', this.persona.id, 'edit']);
    }
  }

  deletePersona() {
    if (this.persona && confirm('¿Estás seguro de que quieres eliminar esta persona?')) {
      this.personaService.deletePersona(this.persona.id).subscribe({
        next: () => {
          this.router.navigate(['/dashboard']);
        },
        error: (err) => {
          alert('Error al eliminar la persona');
        }
      });
    }
  }
} 