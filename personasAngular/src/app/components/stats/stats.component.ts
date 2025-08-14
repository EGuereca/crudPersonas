import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { PersonaService, Persona } from '../../services/persona.service';
import { Subscription } from 'rxjs';

@Component({
  selector: 'app-stats',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './stats.component.html',
  styleUrl: './stats.component.css'
})
export class StatsComponent implements OnInit, OnDestroy {
  personas: Persona[] = [];
  isLoading = false;
  private subs: Subscription[] = [];

  // Estadísticas calculadas
  hombresVsMujeres = { hombres: 0, mujeres: 0 };
  mayoresVsMenores = { mayores: 0, menores: 0 };
  detallePorGenero = {
    hombresMayores: 0,
    hombresMenores: 0,
    mujeresMayores: 0,
    mujeresMenores: 0
  };

  constructor(
    private router: Router,
    private personaService: PersonaService
  ) {}

  ngOnInit() {
    this.loadPersonas();
  }

  ngOnDestroy() {
    this.subs.forEach(s => s.unsubscribe());
  }

  loadPersonas() {
    this.isLoading = true;
    const sub = this.personaService.getPersonas().subscribe({
      next: (data) => {
        this.personas = data;
        this.calculateStats();
        this.isLoading = false;
      },
      error: (err) => {
        console.error('Error cargando personas:', err);
        this.isLoading = false;
      }
    });
    this.subs.push(sub);
  }

  calculateStats() {
    // Resetear contadores
    this.hombresVsMujeres = { hombres: 0, mujeres: 0 };
    this.mayoresVsMenores = { mayores: 0, menores: 0 };
    this.detallePorGenero = {
      hombresMayores: 0,
      hombresMenores: 0,
      mujeresMayores: 0,
      mujeresMenores: 0
    };

    this.personas.forEach(persona => {
      const esMayor = persona.edad >= 18;
      const esHombre = persona.genero === 'masculino';
      const esMujer = persona.genero === 'femenino';

      // Hombres vs Mujeres
      if (esHombre) this.hombresVsMujeres.hombres++;
      if (esMujer) this.hombresVsMujeres.mujeres++;

      // Mayores vs Menores
      if (esMayor) this.mayoresVsMenores.mayores++;
      else this.mayoresVsMenores.menores++;

      // Detalle por género y edad
      if (esHombre && esMayor) this.detallePorGenero.hombresMayores++;
      if (esHombre && !esMayor) this.detallePorGenero.hombresMenores++;
      if (esMujer && esMayor) this.detallePorGenero.mujeresMayores++;
      if (esMujer && !esMayor) this.detallePorGenero.mujeresMenores++;
    });
  }

  getPercentage(value: number, total: number): number {
    return total > 0 ? Math.round((value / total) * 100) : 0;
  }

  getBarWidth(value: number, total: number): string {
    return `${this.getPercentage(value, total)}%`;
  }

  goBack() {
    this.router.navigate(['/dashboard']);
  }
} 