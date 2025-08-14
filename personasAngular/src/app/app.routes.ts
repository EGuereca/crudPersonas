import { Routes } from '@angular/router';
import { LoginComponent } from './components/login/login.component';
import { RegisterComponent } from './components/user-form/register.component';
import { DashboardComponent } from './components/users/dashboard.component';
import { PersonaDetailComponent } from './components/user-detail/persona-detail.component';
import { PersonaEditComponent } from './components/user-form/persona-edit.component';
import { PersonaCreateComponent } from './components/user-form/persona-create.component';
import { StatsComponent } from './components/stats/stats.component';
import { AuthGuard } from './guards/auth.guard';

export const routes: Routes = [
  { path: '', component: LoginComponent },
  { path: 'login', component: LoginComponent },
  { path: 'register', component: RegisterComponent },
  { path: 'dashboard', component: DashboardComponent, canActivate: [AuthGuard] },
  { path: 'stats', component: StatsComponent, canActivate: [AuthGuard] },
  { path: 'personas/nueva', component: PersonaCreateComponent, canActivate: [AuthGuard] },
  { path: 'personas/:id', component: PersonaDetailComponent, canActivate: [AuthGuard] },
  { path: 'personas/:id/edit', component: PersonaEditComponent, canActivate: [AuthGuard] },
  { path: 'auditoria', loadComponent: () => import('./components/audit/audit.component').then(m => m.AuditComponent), canActivate: [AuthGuard] },
  { path: '**', component: LoginComponent },
];
