import { Component, OnInit, HostListener, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { PersonaService, Persona } from '../../services/persona.service';
import { Subscription } from 'rxjs';
import { UserAuthService } from '../../services/user-auth.service';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule, RouterLink, FormsModule],
  templateUrl: './dashboard.component.html',
  styleUrl: './dashboard.component.css'
})
export class DashboardComponent implements OnInit, OnDestroy {
  personas: Persona[] = [];
  filteredPersonas: Persona[] = [];
  currentPage = 1;
  itemsPerPage = 5;
  totalPages = 0;
  searchTerm = '';
  selectedPersona: Persona | null = null;
  isLoading = false;
  successMsg = '';
  errorMsg = '';
  private successTimeout: any;
  private subs: Subscription[] = [];
  userName: string | null = null;

  constructor(private router: Router, private personaService: PersonaService, private userAuthService: UserAuthService) {}

  ngOnInit() {
    this.loadUserName();
    this.loadPersonas();
  }

  ngOnDestroy() {
    this.subs.forEach(s => s.unsubscribe());
  }

  @HostListener('document:keydown', ['$event'])
  handleKeyDown(event: KeyboardEvent) {
    // Shift + Delete para eliminar persona seleccionada
    if (event.shiftKey && event.key === 'Delete' && this.selectedPersona) {
      this.deletePersona(this.selectedPersona.id);
    }
  }

  loadPersonas() {
    this.isLoading = true;
    const sub = this.personaService.getPersonas().subscribe({
      next: (data) => {
        this.personas = data;
        this.filteredPersonas = [...this.personas];
        this.calculateTotalPages();
        this.isLoading = false;
      },
      error: (err) => {
        console.error('Error cargando personas:', err);
        this.isLoading = false;
      }
    });
    this.subs.push(sub);
  }

  loadUserName() {
    const userStr = localStorage.getItem('user');
    if (userStr) {
      try {
        const user = JSON.parse(userStr);
        this.userName = user.fullName || user.nombre || user.name || user.email || null;
      } catch (e) {
        this.userName = null;
      }
    }
  }

  filterPersonas() {
    if (!this.searchTerm.trim()) {
      this.filteredPersonas = [...this.personas];
    } else {
      this.filteredPersonas = this.personas.filter(persona =>
        persona.nombre.toLowerCase().includes(this.searchTerm.toLowerCase())
      );
    }
    this.currentPage = 1;
    this.calculateTotalPages();
  }

  calculateTotalPages() {
    this.totalPages = Math.ceil(this.filteredPersonas.length / this.itemsPerPage);
  }

  get paginatedPersonas(): Persona[] {
    const startIndex = (this.currentPage - 1) * this.itemsPerPage;
    const endIndex = startIndex + this.itemsPerPage;
    return this.filteredPersonas.slice(startIndex, endIndex);
  }

  get pageNumbers(): number[] {
    const pages: number[] = [];
    for (let i = 1; i <= this.totalPages; i++) {
      pages.push(i);
    }
    return pages;
  }

  goToPage(page: number) {
    if (page >= 1 && page <= this.totalPages) {
      this.currentPage = page;
    }
  }

  previousPage() {
    if (this.currentPage > 1) {
      this.currentPage--;
    }
  }

  nextPage() {
    if (this.currentPage < this.totalPages) {
      this.currentPage++;
    }
  }

  selectPersona(persona: Persona) {
    this.selectedPersona = persona;
  }

  viewPersona(persona: Persona) {
    this.router.navigate(['/personas', persona.id]);
  }

  editPersona(persona: Persona) {
    this.router.navigate(['/personas', persona.id, 'edit']);
  }

  showSuccess(msg: string) {
    this.successMsg = msg;
    if (this.successTimeout) clearTimeout(this.successTimeout);
    this.successTimeout = setTimeout(() => {
      this.successMsg = '';
    }, 3000);
  }
  closeSuccess() {
    this.successMsg = '';
    if (this.successTimeout) clearTimeout(this.successTimeout);
  }

  deletePersona(id: number) {
    if (!this.userAuthService.isAuthenticated()) {
      this.errorMsg = 'Debes iniciar sesión con un token válido para eliminar personas.';
      this.userAuthService.logout();
      return;
    }
    if (confirm('¿Estás seguro de que quieres eliminar esta persona?')) {
      const sub = this.personaService.deletePersona(id).subscribe({
        next: () => {
          this.personas = this.personas.filter(p => p.id !== id);
          this.filteredPersonas = this.filteredPersonas.filter(p => p.id !== id);
          this.calculateTotalPages();
          if (this.selectedPersona?.id === id) {
            this.selectedPersona = null;
          }
          this.showSuccess('Se ha eliminado la persona correctamente.');
        },
        error: (err) => {
          console.error('Error eliminando persona:', err);
        }
      });
      this.subs.push(sub);
    }
  }

  logout() {
    this.userAuthService.logout();
  }

  closeError() {
    this.errorMsg = '';
  }
} 