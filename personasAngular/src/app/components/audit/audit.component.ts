import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { AuditService, AuditoriaRegistro } from '../../services/audit.service';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-audit',
  standalone: true,
  imports: [CommonModule, RouterLink, FormsModule],
  templateUrl: './audit.component.html',
  styleUrl: './audit.component.css'
})
export class AuditComponent implements OnInit {
  registros: AuditoriaRegistro[] = [];
  filteredRegistros: AuditoriaRegistro[] = [];
  isLoading = false;
  error = '';
  
  // Paginación
  currentPage = 1;
  itemsPerPage = 10;
  totalPages = 0;
  
  // Filtros
  searchTerm = '';
  selectedAction = '';
  selectedUser = '';
  
  // Opciones de filtros
  actions: string[] = [];
  users: string[] = [];

  constructor(private auditService: AuditService) {}

  ngOnInit() {
    this.cargarRegistros();
  }

  cargarRegistros() {
    this.isLoading = true;
    this.error = '';
    this.auditService.getRegistros().subscribe({
      next: (data) => {
        this.registros = data;
        this.filteredRegistros = [...this.registros];
        this.extractFilterOptions();
        this.calculateTotalPages();
        this.isLoading = false;
      },
      error: (err) => {
        this.error = 'No se pudieron cargar los registros de auditoría';
        this.isLoading = false;
      }
    });
  }

  extractFilterOptions() {
    // Extraer acciones únicas
    this.actions = [...new Set(this.registros.map(r => r.accion || r['action'] || '').filter(Boolean))];
    
    // Extraer usuarios únicos
    this.users = [...new Set(this.registros.map(r => r.usuario || r['user'] || '').filter(Boolean))];
  }

  filterRegistros() {
    let filtered = [...this.registros];

    // Filtro por búsqueda
    if (this.searchTerm.trim()) {
      filtered = filtered.filter(reg => 
        (reg.usuario || reg['user'] || '').toLowerCase().includes(this.searchTerm.toLowerCase()) ||
        (reg.accion || reg['action'] || '').toLowerCase().includes(this.searchTerm.toLowerCase()) ||
        (reg.detalles || reg['details'] || '').toLowerCase().includes(this.searchTerm.toLowerCase())
      );
    }

    // Filtro por acción
    if (this.selectedAction) {
      filtered = filtered.filter(reg => 
        (reg.accion || reg['action']) === this.selectedAction
      );
    }

    // Filtro por usuario
    if (this.selectedUser) {
      filtered = filtered.filter(reg => 
        (reg.usuario || reg['user']) === this.selectedUser
      );
    }

    this.filteredRegistros = filtered;
    this.currentPage = 1;
    this.calculateTotalPages();
  }

  calculateTotalPages() {
    this.totalPages = Math.ceil(this.filteredRegistros.length / this.itemsPerPage);
  }

  get paginatedRegistros(): AuditoriaRegistro[] {
    const startIndex = (this.currentPage - 1) * this.itemsPerPage;
    const endIndex = startIndex + this.itemsPerPage;
    return this.filteredRegistros.slice(startIndex, endIndex);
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

  onSearch() {
    this.filterRegistros();
  }

  onFilterChange() {
    this.filterRegistros();
  }

  getActionClass(action: string): string {
    const actionLower = action.toLowerCase();
    if (actionLower.includes('crear') || actionLower.includes('create')) return 'action-create';
    if (actionLower.includes('editar') || actionLower.includes('update')) return 'action-update';
    if (actionLower.includes('eliminar') || actionLower.includes('delete')) return 'action-delete';
    if (actionLower.includes('login')) return 'action-login';
    if (actionLower.includes('logout')) return 'action-logout';
    if (actionLower.includes('registro') || actionLower.includes('register')) return 'action-register';
    return 'action-default';
  }

  formatDate(date: string): string {
    if (!date) return '-';
    return new Date(date).toLocaleString('es-ES');
  }
} 