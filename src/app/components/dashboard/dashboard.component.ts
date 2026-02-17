import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { ApiService } from '../../services/api.service';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="dashboard">
      <nav class="navbar">
        <div class="navbar-content">
          <button class="menu-toggle" (click)="sidebarOpen = !sidebarOpen">☰</button>
          <h2 class="navbar-title">EmpleControl</h2>
        </div>
        <div class="navbar-user">
          <span class="user-name">{{ empleado?.nombre_completo }}</span>
          <button class="logout-btn" (click)="logout()">Salir</button>
        </div>
      </nav>

      <div class="dashboard-container">
        <aside class="sidebar" [class.open]="sidebarOpen">
          <div class="sidebar-header">
            <h3>Menú</h3>
            <button class="close-btn" (click)="sidebarOpen = false" *ngIf="sidebarOpen">✕</button>
          </div>
          <nav class="sidebar-nav">
            <button 
              class="nav-item" 
              [class.active]="tab === 'info'" 
              (click)="selectTab('info')">
              <span>Mi Información</span>
            </button>
            <button 
              class="nav-item" 
              [class.active]="tab === 'checadas'" 
              (click)="selectTab('checadas')">
              <span>Checadas</span>
            </button>
            <button 
              class="nav-item" 
              [class.active]="tab === 'vacaciones'" 
              (click)="selectTab('vacaciones')">
              <span>Mis Solicitudes</span>
            </button>
            <button 
              class="nav-item" 
              [class.active]="tab === 'nueva-solicitud'" 
              (click)="selectTab('nueva-solicitud')">
              <span>Nueva Solicitud</span>
            </button>
          </nav>
        </aside>

        <main class="main-content">

          <!-- TAB: Mi Información -->
          <div *ngIf="tab === 'info'" class="tab-content">
            <h2>Mi Información</h2>
            <div *ngIf="empleado" class="info-cards">
              <div class="info-card">
                <div class="card-label">Nombre Completo</div>
                <div class="card-value">{{ empleado.nombre_completo }}</div>
              </div>
              <div class="info-card">
                <div class="card-label">Correo Electrónico</div>
                <div class="card-value">{{ empleado.email }}</div>
              </div>
              <div class="info-card">
                <div class="card-label">Departamento</div>
                <div class="card-value">{{ empleado.departamento?.nombre }}</div>
              </div>
              <div class="info-card">
                <div class="card-label">Puesto</div>
                <div class="card-value">{{ empleado.puesto?.nombre }}</div>
              </div>
              <div class="info-card">
                <div class="card-label">Fecha de Ingreso</div>
                <div class="card-value">{{ empleado.fecha_ingreso }}</div>
              </div>
              <div class="info-card highlight">
                <div class="card-label">Vacaciones Disponibles</div>
                <div class="card-value large">{{ empleado.dias_vacaciones_disponibles }}</div>
              </div>
              <div class="info-card">
                <div class="card-label">Vacaciones Usadas</div>
                <div class="card-value">{{ empleado.dias_vacaciones_usados }}</div>
              </div>
            </div>
          </div>

          <!-- TAB: Checadas -->
          <div *ngIf="tab === 'checadas'" class="tab-content">
            <h2>Registro de Checadas</h2>
            <div class="checada-form">
              <div class="form-group">
                <label>Registrar Entrada/Salida</label>
                <div class="input-group">
                  <input type="time" [(ngModel)]="horaChecada">
                  <button class="btn-primary" (click)="registrarChecada()" [disabled]="!horaChecada">
                    📍 Registrar
                  </button>
                </div>
              </div>
              <div *ngIf="mensaje" class="alert alert-success">✓ {{ mensaje }}</div>
            </div>

            <div *ngIf="checadas.length > 0" class="table-box">
              <table class="table">
                <thead>
                  <tr>
                    <th>Fecha</th>
                    <th>Entrada</th>
                    <th>Salida</th>
                    <th>Horas Trabajadas</th>
                  </tr>
                </thead>
                <tbody>
                  <tr *ngFor="let checada of checadas">
                    <td>{{ checada.fecha }}</td>
                    <td><span class="badge-entry">{{ checada.entrada }}</span></td>
                    <td><span class="badge-exit">{{ checada.salida || '---' }}</span></td>
                    <td><strong>{{ checada.horas_trabajadas.toFixed(2) }}h</strong></td>
                  </tr>
                </tbody>
              </table>
            </div>
            <div *ngIf="checadas.length === 0" class="empty-state">
              <span class="empty-icon">📭</span>
              <p>Sin checadas registradas</p>
            </div>
          </div>

          <!-- TAB: Mis Solicitudes -->
          <div *ngIf="tab === 'vacaciones'" class="tab-content">
            <h2>Mis Solicitudes de Vacaciones/Permisos</h2>
            <div *ngIf="misSolicitudes.length > 0" class="table-box">
              <table class="table">
                <thead>
                  <tr>
                    <th>Tipo</th>
                    <th>Período</th>
                    <th>Días</th>
                    <th>Motivo</th>
                    <th>Estado</th>
                  </tr>
                </thead>
                <tbody>
                  <tr *ngFor="let solicitud of misSolicitudes">
                    <td><span class="type-badge">{{ solicitud.tipo }}</span></td>
                    <td>{{ solicitud.fecha_inicio }} a {{ solicitud.fecha_fin }}</td>
                    <td><strong>{{ solicitud.dias }}</strong></td>
                    <td>{{ solicitud.motivo }}</td>
                    <td>
                      <span class="status-badge" [class]="'status-' + solicitud.estado">
                        {{ solicitud.estado }}
                      </span>
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
            <div *ngIf="misSolicitudes.length === 0" class="empty-state">
              <span class="empty-icon">📭</span>
              <p>Sin solicitudes registradas</p>
            </div>
          </div>

          <!-- TAB: Nueva Solicitud -->
          <div *ngIf="tab === 'nueva-solicitud'" class="tab-content">
            <h2>Nueva Solicitud</h2>
            <form (ngSubmit)="crearSolicitud()" class="form-box">
              <div class="form-row">
                <div class="form-group">
                  <label>Tipo de Solicitud *</label>
                  <select [(ngModel)]="nuevaSolicitud.tipo" name="tipo" required>
                    <option value="">Seleccionar...</option>
                    <option value="vacaciones">Vacaciones</option>
                    <option value="enfermedad">Enfermedad</option>
                    <option value="permiso">Permiso Personal</option>
                    <option value="otro">Otro</option>
                  </select>
                </div>
                <div class="form-group">
                  <label>Fecha de Inicio *</label>
                  <input type="date" [(ngModel)]="nuevaSolicitud.fecha_inicio" name="fecha_inicio" required>
                </div>
              </div>
              <div class="form-row">
                <div class="form-group">
                  <label>Fecha de Fin *</label>
                  <input type="date" [(ngModel)]="nuevaSolicitud.fecha_fin" name="fecha_fin" required>
                </div>
                <div class="form-group">
                  <label>Motivo</label>
                  <input type="text" [(ngModel)]="nuevaSolicitud.motivo" name="motivo" placeholder="Opcional">
                </div>
              </div>
              <div class="form-actions">
                <button type="submit" class="btn-primary" [disabled]="loadingSolicitud">
                  {{ loadingSolicitud ? '⏳ Enviando...' : '✓ Enviar Solicitud' }}
                </button>
              </div>
              <div *ngIf="errorSolicitud" class="alert alert-error">❌ {{ errorSolicitud }}</div>
              <div *ngIf="mensajeSolicitud" class="alert alert-success">✓ {{ mensajeSolicitud }}</div>
            </form>
          </div>
        </main>
      </div>
    </div>
  `,
  styles: [`
    :host {
      --primary: #163ba3;
      --accent: #FFFF00;
      --secondary: #FF8C00;
      --light: #F3F3F3;
      --dark: #1a1a1a;
    }

    .dashboard {
      display: flex;
      flex-direction: column;
      min-height: 100vh;
      background: var(--light);
      font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
    }

    .navbar {
      background: linear-gradient(135deg, var(--primary) 0%, #0d2464 100%);
      color: white;
      padding: 0 25px;
      display: flex;
      justify-content: space-between;
      align-items: center;
      height: 70px;
      box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
    }

    .navbar-content {
      display: flex;
      align-items: center;
      gap: 20px;
    }

    .menu-toggle {
      background: none;
      border: none;
      color: white;
      font-size: 24px;
      cursor: pointer;
      padding: 8px;
      display: none;
    }

    @media (max-width: 768px) {
      .menu-toggle {
        display: block;
      }
    }

    .navbar-title {
      margin: 0;
      font-size: 24px;
      font-weight: 700;
      letter-spacing: -0.5px;
    }

    .navbar-user {
      display: flex;
      align-items: center;
      gap: 20px;
    }

    .user-name {
      font-weight: 500;
      font-size: 14px;
    }

    .logout-btn {
      background: rgba(255, 0, 0, 0.2);
      color: white;
      border: 1px solid rgba(255, 255, 255, 0.3);
      padding: 8px 16px;
      border-radius: 6px;
      cursor: pointer;
      font-weight: 600;
      transition: all 0.3s ease;
    }

    .logout-btn:hover {
      background: rgba(255, 0, 0, 0.4);
      border-color: rgba(255, 255, 255, 0.5);
    }

    .dashboard-container {
      display: flex;
      flex: 1;
      gap: 0;
    }

    .sidebar {
      width: 280px;
      background: white;
      border-right: 1px solid #e0e0e0;
      display: flex;
      flex-direction: column;
      box-shadow: 2px 0 8px rgba(0, 0, 0, 0.05);
      transition: transform 0.3s ease;
    }

    @media (max-width: 768px) {
      .sidebar {
        position: fixed;
        left: 0;
        top: 70px;
        height: calc(100vh - 70px);
        width: 250px;
        z-index: 100;
        transform: translateX(-100%);
      }

      .sidebar.open {
        transform: translateX(0);
      }
    }

    .sidebar-header {
      padding: 20px;
      border-bottom: 2px solid var(--accent);
      display: flex;
      justify-content: space-between;
      align-items: center;
    }

    .sidebar-header h3 {
      margin: 0;
      color: var(--primary);
      font-size: 16px;
      font-weight: 700;
      text-transform: uppercase;
      letter-spacing: 1px;
    }

    .close-btn {
      background: none;
      border: none;
      font-size: 20px;
      cursor: pointer;
      display: none;
    }

    @media (max-width: 768px) {
      .close-btn {
        display: block;
      }
    }

    .sidebar-nav {
      display: flex;
      flex-direction: column;
      padding: 15px;
      gap: 8px;
    }

    .nav-item {
      display: flex;
      align-items: center;
      gap: 15px;
      padding: 14px 16px;
      background: none;
      border: 2px solid transparent;
      border-radius: 8px;
      cursor: pointer;
      color: #666;
      font-weight: 500;
      font-size: 14px;
      transition: all 0.3s ease;
      text-align: left;
    }

    .nav-item:hover {
      background: var(--light);
      border-color: var(--primary);
      color: var(--primary);
    }

    .nav-item.active {
      background: linear-gradient(135deg, var(--primary) 0%, #0d2464 100%);
      color: white;
      border-color: var(--primary);
    }

    .main-content {
      flex: 1;
      overflow-y: auto;
      padding: 30px;
    }

    .tab-content h2 {
      color: var(--primary);
      margin: 0 0 25px 0;
      font-size: 28px;
      font-weight: 700;
    }

    .info-cards {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
      gap: 20px;
      margin-bottom: 30px;
    }

    .info-card {
      background: white;
      padding: 20px;
      border-radius: 12px;
      border: 1px solid #e0e0e0;
      box-shadow: 0 2px 8px rgba(0, 0, 0, 0.06);
      transition: all 0.3s ease;
    }

    .info-card:hover {
      transform: translateY(-2px);
      box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
      border-color: var(--primary);
    }

    .info-card.highlight {
      background: linear-gradient(135deg, var(--secondary) 0%, #E67E22 100%);
      border: 2px solid var(--secondary);
      box-shadow: 0 4px 15px rgba(255, 140, 0, 0.2);
    }

    .info-card.highlight .card-label {
      color: rgba(255, 255, 255, 0.8);
    }

    .info-card.highlight .card-value {
      color: white;
    }

    .info-card.highlight .card-value.large {
      color: white;
    }

    .card-label {
      font-size: 12px;
      color: #999;
      text-transform: uppercase;
      letter-spacing: 0.5px;
      font-weight: 700;
      margin-bottom: 8px;
    }

    .card-value {
      font-size: 16px;
      color: #333;
      font-weight: 600;
    }

    .card-value.large {
      font-size: 32px;
      color: var(--primary);
      font-weight: 700;
    }

    .checada-form {
      background: white;
      padding: 30px;
      border-radius: 12px;
      border: 1px solid #e0e0e0;
      margin-bottom: 30px;
    }

    .form-group {
      margin-bottom: 20px;
    }

    .form-group label {
      display: block;
      font-weight: 700;
      color: #333;
      margin-bottom: 10px;
      font-size: 14px;
      text-transform: uppercase;
      letter-spacing: 0.5px;
    }

    .form-group input,
    .form-group select,
    .form-group textarea {
      width: 100%;
      padding: 12px;
      border: 2px solid #e0e0e0;
      border-radius: 8px;
      font-size: 14px;
      font-family: inherit;
      transition: all 0.3s ease;
    }

    .form-group input:focus,
    .form-group select:focus,
    .form-group textarea:focus {
      outline: none;
      border-color: var(--primary);
      box-shadow: 0 0 0 4px rgba(22, 59, 163, 0.1);
    }

    .input-group {
      display: flex;
      gap: 10px;
    }

    .input-group input {
      flex: 1;
    }

    .btn-primary {
      background: linear-gradient(135deg, var(--primary) 0%, #0d2464 100%);
      color: white;
      border: none;
      padding: 12px 24px;
      border-radius: 8px;
      cursor: pointer;
      font-weight: 700;
      transition: all 0.3s ease;
      font-size: 14px;
      text-transform: uppercase;
      letter-spacing: 0.5px;
    }

    .btn-primary:hover {
      transform: translateY(-2px);
      box-shadow: 0 4px 12px rgba(22, 59, 163, 0.3);
    }

    .btn-primary:disabled {
      opacity: 0.6;
      cursor: not-allowed;
    }

    .table-box {
      background: white;
      border-radius: 12px;
      border: 1px solid #e0e0e0;
      overflow: hidden;
      box-shadow: 0 2px 8px rgba(0, 0, 0, 0.06);
    }

    .table {
      width: 100%;
      border-collapse: collapse;
    }

    .table th {
      background: var(--light);
      padding: 14px;
      text-align: left;
      font-weight: 700;
      color: #333;
      border-bottom: 2px solid #e0e0e0;
      font-size: 13px;
      text-transform: uppercase;
      letter-spacing: 0.5px;
    }

    .table td {
      padding: 14px;
      border-bottom: 1px solid #f0f0f0;
      color: #666;
    }

    .table tr:hover {
      background: var(--light);
    }

    .badge-entry {
      background: #e3f2fd;
      color: #1976d2;
      padding: 4px 8px;
      border-radius: 4px;
      font-weight: 600;
      font-size: 12px;
    }

    .badge-exit {
      background: #ffe0b2;
      color: #e65100;
      padding: 4px 8px;
      border-radius: 4px;
      font-weight: 600;
      font-size: 12px;
    }

    .type-badge {
      background: var(--accent);
      color: #333;
      padding: 4px 12px;
      border-radius: 20px;
      font-weight: 600;
      font-size: 12px;
      text-transform: capitalize;
    }

    .status-badge {
      display: inline-block;
      padding: 6px 12px;
      border-radius: 20px;
      font-weight: 700;
      font-size: 12px;
      text-transform: uppercase;
      letter-spacing: 0.5px;
    }

    .status-pendiente {
      background: #fff3cd;
      color: #856404;
    }

    .status-aprobada {
      background: #d4edda;
      color: #155724;
    }

    .status-rechazada {
      background: #f8d7da;
      color: #721c24;
    }

    .empty-state {
      background: white;
      padding: 60px 30px;
      border-radius: 12px;
      text-align: center;
      border: 1px solid #e0e0e0;
      color: #999;
    }

    .empty-icon {
      font-size: 48px;
      display: block;
      margin-bottom: 15px;
    }

    .alert {
      padding: 14px;
      border-radius: 8px;
      margin-bottom: 20px;
      font-weight: 500;
      animation: slideIn 0.3s ease;
    }

    @keyframes slideIn {
      from {
        transform: translateY(-10px);
        opacity: 0;
      }
      to {
        transform: translateY(0);
        opacity: 1;
      }
    }

    .alert-success {
      background: #d4edda;
      color: #155724;
      border: 1px solid #c3e6cb;
    }

    .alert-error {
      background: #f8d7da;
      color: #721c24;
      border: 1px solid #f5c6cb;
    }

    .form-box {
      background: white;
      padding: 30px;
      border-radius: 12px;
      border: 1px solid #e0e0e0;
    }

    .form-row {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
      gap: 20px;
      margin-bottom: 20px;
    }

    .form-actions {
      margin-top: 30px;
      display: flex;
      gap: 10px;
    }

    @media (max-width: 768px) {
      .dashboard-container {
        flex-direction: column;
      }

      .main-content {
        padding: 20px;
      }

      .info-cards {
        grid-template-columns: 1fr;
      }

      .navbar-user {
        gap: 10px;
      }

      .user-name {
        display: none;
      }
    }
  `]
})
export class DashboardComponent implements OnInit {
  tab = 'info';
  sidebarOpen = false;
  empleado: any;
  checadas: any[] = [];
  misSolicitudes: any[] = [];
  horaChecada = '';
  mensaje = '';
  loadingSolicitud = false;
  errorSolicitud = '';
  mensajeSolicitud = '';

  nuevaSolicitud = {
    tipo: '',
    fecha_inicio: '',
    fecha_fin: '',
    motivo: ''
  };

  constructor(
    private apiService: ApiService,
    private authService: AuthService,
    private router: Router
  ) { }

  selectTab(tabName: string) {
    this.tab = tabName;
    this.sidebarOpen = false;
  }

  ngOnInit() {
    const usuario = this.authService.getCurrentUser();
    if (!usuario) {
      this.router.navigate(['/login']);
      return;
    }

    this.cargarDatos();
  }

  cargarDatos() {
    const usuario = this.authService.getCurrentUser();
    
    this.apiService.getEmpleadoById(usuario.empleado_id).subscribe(emp => {
      this.empleado = emp;
    });

    this.apiService.getChecadas(usuario.empleado_id).subscribe(checadas => {
      this.checadas = checadas.sort((a, b) => new Date(b.fecha).getTime() - new Date(a.fecha).getTime());
    });

    this.apiService.getSolicitudes(undefined, usuario.empleado_id).subscribe(solicitudes => {
      this.misSolicitudes = solicitudes;
    });
  }

  registrarChecada() {
    if (!this.horaChecada) return;

    const usuario = this.authService.getCurrentUser();
    this.apiService.registrarChecada(usuario.empleado_id, this.horaChecada).subscribe({
      next: () => {
        this.mensaje = '✓ Checada registrada correctamente';
        this.horaChecada = '';
        setTimeout(() => this.mensaje = '', 3000);
        this.cargarDatos();
      },
      error: () => {
        this.mensaje = '❌ Error al registrar checada';
      }
    });
  }

  crearSolicitud() {
    if (!this.nuevaSolicitud.tipo || !this.nuevaSolicitud.fecha_inicio || !this.nuevaSolicitud.fecha_fin) {
      this.errorSolicitud = 'Por favor completa todos los campos requeridos';
      return;
    }

    this.loadingSolicitud = true;
    const usuario = this.authService.getCurrentUser();

    const datos = {
      empleado_id: usuario.empleado_id,
      ...this.nuevaSolicitud
    };

    this.apiService.crearSolicitud(datos).subscribe({
      next: () => {
        this.mensajeSolicitud = '✓ Solicitud enviada correctamente';
        this.nuevaSolicitud = { tipo: '', fecha_inicio: '', fecha_fin: '', motivo: '' };
        this.loadingSolicitud = false;
        setTimeout(() => {
          this.mensajeSolicitud = '';
          this.cargarDatos();
        }, 2000);
      },
      error: () => {
        this.errorSolicitud = '❌ Error al crear solicitud';
        this.loadingSolicitud = false;
      }
    });
  }

  logout() {
    this.authService.logout();
    this.router.navigate(['/login']);
  }
}
