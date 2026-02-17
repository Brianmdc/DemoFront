import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { ApiService } from '../../services/api.service';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-admin-panel',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="admin-panel">
      <nav class="navbar">
        <div class="navbar-content">
          <button class="menu-toggle" (click)="sidebarOpen = !sidebarOpen">☰</button>
          <h2 class="navbar-title">EmpleControl Admin</h2>
        </div>
        <button class="logout-btn" (click)="logout()">Salir</button>
      </nav>

      <div class="admin-container">
        <aside class="sidebar" [class.open]="sidebarOpen">
          <div class="sidebar-header">
            <h3>Panel Admin</h3>
            <button class="close-btn" (click)="sidebarOpen = false" *ngIf="sidebarOpen">✕</button>
          </div>
          <nav class="sidebar-nav">
            <button 
              class="nav-item" 
              [class.active]="tab === 'dashboard'" 
              (click)="selectTab('dashboard')">
              <span>Panel de Control</span>
            </button>
            <button 
              class="nav-item" 
              [class.active]="tab === 'solicitudes'" 
              (click)="selectTab('solicitudes')">
              <span>Solicitudes</span>
            </button>
            <button 
              class="nav-item" 
              [class.active]="tab === 'empleados'" 
              (click)="selectTab('empleados')">
              <span>Empleados</span>
            </button>
            <button 
              class="nav-item" 
              [class.active]="tab === 'gestionar-emp'" 
              (click)="selectTab('gestionar-emp')">
              <span>Alta de Empleados</span>
            </button>
            <button 
              class="nav-item" 
              [class.active]="tab === 'departamentos'" 
              (click)="selectTab('departamentos')">
              <span>Departamentos</span>
            </button>
            <button 
              class="nav-item" 
              [class.active]="tab === 'puestos'" 
              (click)="selectTab('puestos')">
              <span>Puestos</span>
            </button>
          </nav>
        </aside>

        <main class="main-content">
          <!-- TAB: Dashboard -->
          <div *ngIf="tab === 'dashboard'" class="tab-content">
            <h2>Panel de Control</h2>
            
            <div class="dashboard-grid">
              <!-- ROW 1: Estadísticas principales -->
              <div class="stat-card primary">
                <div class="stat-label">Total de Empleados</div>
                <div class="stat-value">{{ stats.totalEmpleados }}</div>
                <div class="stat-subtitle">En el sistema</div>
              </div>
              <div class="stat-card success">
                <div class="stat-label">Empleados Activos</div>
                <div class="stat-value">{{ stats.empleadosActivos }}</div>
                <div class="stat-subtitle">En el sistema</div>
              </div>
              <div class="stat-card warning">
                <div class="stat-label">Solicitudes Pendientes</div>
                <div class="stat-value">{{ stats.solicitudesPendientes }}</div>
                <div class="stat-subtitle">Por revisar</div>
              </div>
              <div class="stat-card info">
                <div class="stat-label">Solicitudes Procesadas</div>
                <div class="stat-value">{{ stats.solicitudesAprobadas + stats.solicitudesRechazadas }}</div>
                <div class="stat-subtitle">Aprobadas y rechazadas</div>
              </div>
            </div>

            <!-- ROW 2: Vacaciones -->
            <div class="dashboard-row">
              <div class="card-section">
                <h3>Resumen de Vacaciones</h3>
                <div class="data-grid">
                  <div class="data-item">
                    <span class="data-label">Disponibles</span>
                    <span class="data-value highlight">{{ stats.diasVacacionesDisponibles }}</span>
                    <span class="data-unit">días</span>
                  </div>
                  <div class="data-item">
                    <span class="data-label">Utilizados</span>
                    <span class="data-value">{{ stats.diasVacacionesUsados }}</span>
                    <span class="data-unit">días</span>
                  </div>
                </div>
              </div>

              <!-- Solicitudes por estado -->
              <div class="card-section">
                <h3>Estados de Solicitudes</h3>
                <div class="status-breakdown">
                  <div class="status-item">
                    <span class="status-label">Pendientes</span>
                    <div class="status-bar">
                      <div class="status-fill pending" [style.width.%]="solicitudes.length > 0 ? (stats.solicitudesPendientes / solicitudes.length * 100) : 0"></div>
                    </div>
                    <span class="status-count">{{ stats.solicitudesPendientes }}</span>
                  </div>
                  <div class="status-item">
                    <span class="status-label">Aprobadas</span>
                    <div class="status-bar">
                      <div class="status-fill approved" [style.width.%]="solicitudes.length > 0 ? (stats.solicitudesAprobadas / solicitudes.length * 100) : 0"></div>
                    </div>
                    <span class="status-count">{{ stats.solicitudesAprobadas }}</span>
                  </div>
                  <div class="status-item">
                    <span class="status-label">Rechazadas</span>
                    <div class="status-bar">
                      <div class="status-fill rejected" [style.width.%]="solicitudes.length > 0 ? (stats.solicitudesRechazadas / solicitudes.length * 100) : 0"></div>
                    </div>
                    <span class="status-count">{{ stats.solicitudesRechazadas }}</span>
                  </div>
                </div>
              </div>
            </div>

            <!-- ROW 3: Empleados por departamento -->
            <div class="card-section">
              <h3>Empleados por Departamento</h3>
              <div class="table-box">
                <table class="table">
                  <thead>
                    <tr>
                      <th>Departamento</th>
                      <th>Total</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr *ngFor="let dept of stats.empleadosPorDepartamento">
                      <td><strong>{{ dept.nombre }}</strong></td>
                      <td>{{ dept.total }}</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>
          </div>

          <!-- TAB: Solicitudes Pendientes -->
          <div *ngIf="tab === 'solicitudes'" class="tab-content">
            <h2>Solicitudes de Vacaciones/Permisos</h2>
            
            <div class="filter-section">
              <button [class.active]="filtroSolicitud === ''" (click)="filtroSolicitud = ''; cargarSolicitudes()">Todas</button>
              <button [class.active]="filtroSolicitud === 'pendiente'" (click)="filtroSolicitud = 'pendiente'; cargarSolicitudes()">Pendientes</button>
              <button [class.active]="filtroSolicitud === 'aprobada'" (click)="filtroSolicitud = 'aprobada'; cargarSolicitudes()">Aprobadas</button>
              <button [class.active]="filtroSolicitud === 'rechazada'" (click)="filtroSolicitud = 'rechazada'; cargarSolicitudes()">Rechazadas</button>
            </div>

            <div *ngIf="solicitudes.length > 0" class="table-box">
              <table class="table">
                <thead>
                  <tr>
                    <th>Empleado</th>
                    <th>Tipo</th>
                    <th>Período</th>
                    <th>Días</th>
                    <th>Motivo</th>
                    <th>Estado</th>
                    <th>Acciones</th>
                  </tr>
                </thead>
                <tbody>
                  <tr *ngFor="let solicitud of solicitudes">
                    <td><strong>{{ solicitud.empleado?.nombre_completo }}</strong></td>
                    <td><span class="type-badge">{{ solicitud.tipo }}</span></td>
                    <td>{{ solicitud.fecha_inicio }} a {{ solicitud.fecha_fin }}</td>
                    <td><strong>{{ solicitud.dias }}</strong></td>
                    <td>{{ solicitud.motivo || '---' }}</td>
                    <td>
                      <span class="status-badge" [class]="'status-' + solicitud.estado">
                        {{ solicitud.estado }}
                      </span>
                    </td>
                    <td *ngIf="solicitud.estado === 'pendiente'" class="actions">
                      <button class="btn-approve" (click)="aprobarSolicitud(solicitud.id)">Aprobar</button>
                      <button class="btn-reject" (click)="rechazarSolicitud(solicitud.id)">Rechazar</button>
                    </td>
                    <td *ngIf="solicitud.estado !== 'pendiente'">---</td>
                  </tr>
                </tbody>
              </table>
            </div>
            <div *ngIf="solicitudes.length === 0" class="empty-state">
              <span class="empty-icon">📭</span>
              <p>Sin solicitudes</p>
            </div>
          </div>

          <!-- TAB: Empleados -->
          <div *ngIf="tab === 'empleados'" class="tab-content">
            <h2>Lista de Empleados</h2>
            <div *ngIf="empleadosActivos.length > 0" class="table-box">
              <table class="table">
                <thead>
                  <tr>
                    <th>Nombre</th>
                    <th>Correo</th>
                    <th>Departamento</th>
                    <th>Puesto</th>
                    <th>Fecha Ingreso</th>
                  </tr>
                </thead>
                <tbody>
                  <tr *ngFor="let emp of empleadosActivos">
                    <td>{{ emp.nombre_completo }}</td>
                    <td>{{ emp.email }}</td>
                    <td>{{ emp.departamento?.nombre }}</td>
                    <td>{{ emp.puesto?.nombre }}</td>
                    <td>{{ emp.fecha_ingreso }}</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>

          <!-- TAB: Gestionar Empleados (Alta) -->
          <div *ngIf="tab === 'gestionar-emp'" class="tab-content">
            <h2>Gestión de Empleados</h2>
            
            <div class="form-box">
              <h3>{{ editandoEmpleado ? '✏️ Editar Empleado' : '➕ Crear Nuevo Empleado' }}</h3>
              <form (ngSubmit)="guardarEmpleado()" class="form">
                <div class="form-row">
                  <div class="form-group">
                    <label>Nombre Completo *</label>
                    <input type="text" [(ngModel)]="nuevoEmpleado.nombre_completo" name="nombre_completo" placeholder="Ej: Juan Pérez" required>
                  </div>
                  <div class="form-group">
                    <label>Correo Electrónico *</label>
                    <input type="email" [(ngModel)]="nuevoEmpleado.email" name="email" placeholder="Ej: juan@company.com" required>
                  </div>
                </div>

                <div class="form-row">
                  <div class="form-group">
                    <label>Departamento *</label>
                    <select [(ngModel)]="nuevoEmpleado.departamento_id" name="departamento_id" required>
                      <option value="">Seleccionar...</option>
                      <option *ngFor="let dept of departamentos" [value]="dept.id">{{ dept.nombre }}</option>
                    </select>
                  </div>
                  <div class="form-group">
                    <label>Puesto *</label>
                    <select [(ngModel)]="nuevoEmpleado.puesto_id" name="puesto_id" required>
                      <option value="">Seleccionar...</option>
                      <option *ngFor="let puesto of puestos" [value]="puesto.id">{{ puesto.nombre }}</option>
                    </select>
                  </div>
                </div>

                <div class="form-row">
                  <div class="form-group">
                    <label>Fecha de Ingreso *</label>
                    <input type="date" [(ngModel)]="nuevoEmpleado.fecha_ingreso" name="fecha_ingreso" required>
                  </div>
                  <div class="form-group">
                    <label>Estado</label>
                    <select [(ngModel)]="nuevoEmpleado.estado" name="estado">
                      <option value="activo">Activo</option>
                      <option value="inactivo">Inactivo</option>
                    </select>
                  </div>
                </div>

                <div class="form-actions">
                  <button type="submit" class="btn-primary" [disabled]="cargandoEmpleado">
                    {{ cargandoEmpleado ? '⏳ Guardando...' : (editandoEmpleado ? '✏️ Actualizar' : '✓ Crear') }}
                  </button>
                  <button *ngIf="editandoEmpleado" type="button" class="btn-secondary" (click)="cancelarEdicion()">
                    Cancelar
                  </button>
                </div>

                <div *ngIf="errorEmpleado" class="alert alert-error">❌ {{ errorEmpleado }}</div>
                <div *ngIf="mensajeEmpleado" class="alert alert-success">✓ {{ mensajeEmpleado }}</div>
              </form>
            </div>

            <h3>Empleados Registrados</h3>
            <div *ngIf="empleadosActivos.length > 0" class="table-box">
              <table class="table">
                <thead>
                  <tr>
                    <th>Nombre</th>
                    <th>Correo</th>
                    <th>Departamento</th>
                    <th>Puesto</th>
                    <th>Ingreso</th>
                    <th>Acciones</th>
                  </tr>
                </thead>
                <tbody>
                  <tr *ngFor="let emp of empleadosActivos">
                    <td><strong>{{ emp.nombre_completo }}</strong></td>
                    <td>{{ emp.email }}</td>
                    <td>{{ emp.departamento?.nombre }}</td>
                    <td>{{ emp.puesto?.nombre }}</td>
                    <td>{{ emp.fecha_ingreso }}</td>
                    <td class="actions">
                      <button class="btn-edit" (click)="editarEmpleado(emp)">Editar</button>
                      <button class="btn-delete" (click)="eliminarEmpleado(emp.id)">Eliminar</button>
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>

          <!-- TAB: Departamentos -->
          <div *ngIf="tab === 'departamentos'" class="tab-content">
            <h2>Gestión de Departamentos</h2>
            
            <div class="form-box">
              <h3>Agregar Nuevo Departamento</h3>
              <form (ngSubmit)="crearDepartamento()" class="form">
                <div class="form-row">
                  <div class="form-group">
                    <label>Nombre *</label>
                    <input type="text" [(ngModel)]="nuevoDepartamento.nombre" name="nombre" placeholder="Ej: Desarrollo" required>
                  </div>
                  <div class="form-group">
                    <label>Descripción</label>
                    <input type="text" [(ngModel)]="nuevoDepartamento.descripcion" name="descripcion" placeholder="Opcional">
                  </div>
                </div>
                <button type="submit" class="btn-primary">Crear Departamento</button>
              </form>
            </div>

            <h3>Departamentos Existentes</h3>
            <div *ngIf="departamentos.length > 0" class="table-box">
              <table class="table">
                <thead>
                  <tr>
                    <th>Nombre</th>
                    <th>Descripción</th>
                    <th>Acciones</th>
                  </tr>
                </thead>
                <tbody>
                  <tr *ngFor="let dept of departamentos">
                    <td><strong>{{ dept.nombre }}</strong></td>
                    <td>{{ dept.descripcion || '---' }}</td>
                    <td class="actions">
                      <button class="btn-edit" (click)="editarDepartamento(dept)">Editar</button>
                      <button class="btn-delete" (click)="eliminarDepartamento(dept.id)">Eliminar</button>
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>

          <!-- TAB: Puestos -->
          <div *ngIf="tab === 'puestos'" class="tab-content">
            <h2>Gestión de Puestos</h2>
            
            <div class="form-box">
              <h3>Agregar Nuevo Puesto</h3>
              <form (ngSubmit)="crearPuesto()" class="form">
                <div class="form-row">
                  <div class="form-group">
                    <label>Nombre *</label>
                    <input type="text" [(ngModel)]="nuevoPuesto.nombre" name="nombre" placeholder="Ej: Desarrollador Senior" required>
                  </div>
                  <div class="form-group">
                    <label>Nivel</label>
                    <select [(ngModel)]="nuevoPuesto.nivel" name="nivel">
                      <option value="Junior">Junior</option>
                      <option value="Senior">Senior</option>
                      <option value="Gerente">Gerente</option>
                      <option value="Operativo">Operativo</option>
                    </select>
                  </div>
                </div>
                <button type="submit" class="btn-primary">Crear Puesto</button>
              </form>
            </div>

            <h3>Puestos Existentes</h3>
            <div *ngIf="puestos.length > 0" class="table-box">
              <table class="table">
                <thead>
                  <tr>
                    <th>Nombre</th>
                    <th>Nivel</th>
                    <th>Acciones</th>
                  </tr>
                </thead>
                <tbody>
                  <tr *ngFor="let puesto of puestos">
                    <td><strong>{{ puesto.nombre }}</strong></td>
                    <td><span class="level-badge">{{ puesto.nivel }}</span></td>
                    <td class="actions">
                      <button class="btn-edit" (click)="editarPuesto(puesto)">Editar</button>
                      <button class="btn-delete" (click)="eliminarPuesto(puesto.id)">Eliminar</button>
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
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
    }

    .admin-panel {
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

    .admin-container {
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

    .tab-content h3 {
      color: #333;
      margin: 25px 0 15px 0;
      font-size: 18px;
      font-weight: 700;
    }

    .filter-section {
      display: flex;
      gap: 10px;
      margin-bottom: 25px;
      flex-wrap: wrap;
    }

    .filter-section button {
      padding: 10px 16px;
      background: white;
      border: 2px solid #e0e0e0;
      border-radius: 8px;
      cursor: pointer;
      font-weight: 600;
      transition: all 0.3s ease;
      color: #666;
    }

    .filter-section button:hover {
      border-color: var(--primary);
      color: var(--primary);
    }

    .filter-section button.active {
      background: linear-gradient(135deg, var(--primary) 0%, #0d2464 100%);
      color: white;
      border-color: var(--primary);
    }

    .table-box {
      background: white;
      border-radius: 12px;
      border: 1px solid #e0e0e0;
      overflow: hidden;
      box-shadow: 0 2px 8px rgba(0, 0, 0, 0.06);
      margin-bottom: 30px;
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

    .status-activo {
      background: #d4edda;
      color: #155724;
    }

    .status-inactivo {
      background: #fff3cd;
      color: #856404;
    }

    .level-badge {
      background: #e3f2fd;
      color: var(--primary);
      padding: 4px 12px;
      border-radius: 20px;
      font-weight: 600;
      font-size: 12px;
    }

    .actions {
      display: flex;
      gap: 8px;
    }

    .btn-approve, .btn-reject, .btn-edit, .btn-delete {
      padding: 8px 12px;
      border: none;
      border-radius: 6px;
      cursor: pointer;
      font-size: 12px;
      font-weight: 600;
      transition: all 0.3s ease;
    }

    .btn-approve {
      background: #d4edda;
      color: #155724;
    }

    .btn-approve:hover {
      background: #c3e6cb;
      transform: translateY(-1px);
    }

    .btn-reject {
      background: #f8d7da;
      color: #721c24;
    }

    .btn-reject:hover {
      background: #f5c6cb;
      transform: translateY(-1px);
    }

    .btn-edit {
      background: rgba(255, 140, 0, 0.15);
      color: var(--secondary);
    }

    .btn-edit:hover {
      background: rgba(255, 140, 0, 0.25);
      transform: translateY(-1px);
    }

    .btn-delete {
      background: #ffe0b2;
      color: #e65100;
    }

    .btn-delete:hover {
      background: #ffcc80;
      transform: translateY(-1px);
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

    .form-box {
      background: white;
      padding: 30px;
      border-radius: 12px;
      border: 1px solid #e0e0e0;
      margin-bottom: 30px;
    }

    .form-box h3 {
      margin: 0 0 20px 0;
      color: #333;
      font-size: 16px;
      font-weight: 700;
      text-transform: uppercase;
      letter-spacing: 0.5px;
    }

    .form {
      display: flex;
      flex-direction: column;
      gap: 15px;
    }

    .form-row {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
      gap: 15px;
    }

    .form-group {
      display: flex;
      flex-direction: column;
    }

    .form-group label {
      font-weight: 700;
      margin-bottom: 8px;
      color: #333;
      font-size: 13px;
      text-transform: uppercase;
      letter-spacing: 0.5px;
    }

    .form-group input,
    .form-group select,
    .form-group textarea {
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
      align-self: flex-start;
    }

    .btn-primary:hover {
      transform: translateY(-2px);
      box-shadow: 0 4px 12px rgba(22, 59, 163, 0.3);
    }

    .btn-secondary {
      background: #999;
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

    .btn-secondary:hover {
      background: #777;
      transform: translateY(-2px);
    }

    .form-actions {
      margin-top: 25px;
      display: flex;
      gap: 12px;
      flex-wrap: wrap;
    }

    /* Dashboard Styles */
    .dashboard-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
      gap: 20px;
      margin-bottom: 30px;
    }

    .stat-card {
      background: white;
      border-radius: 12px;
      padding: 24px;
      box-shadow: 0 2px 8px rgba(0, 0, 0, 0.06);
      border-left: 5px solid;
      transition: all 0.3s ease;
    }

    .stat-card:hover {
      transform: translateY(-4px);
      box-shadow: 0 4px 16px rgba(0, 0, 0, 0.1);
    }

    .stat-card.primary {
      border-left-color: var(--primary);
    }

    .stat-card.success {
      border-left-color: #27ae60;
    }

    .stat-card.warning {
      border-left-color: var(--secondary);
    }

    .stat-card.info {
      border-left-color: #3498db;
    }

    .stat-label {
      font-size: 12px;
      color: #999;
      text-transform: uppercase;
      letter-spacing: 0.5px;
      font-weight: 700;
      margin-bottom: 10px;
    }

    .stat-value {
      font-size: 36px;
      font-weight: 700;
      color: #333;
      margin-bottom: 8px;
    }

    .stat-subtitle {
      font-size: 12px;
      color: #bbb;
    }

    .dashboard-row {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(350px, 1fr));
      gap: 20px;
      margin-bottom: 30px;
    }

    .card-section {
      background: white;
      border-radius: 12px;
      padding: 24px;
      box-shadow: 0 2px 8px rgba(0, 0, 0, 0.06);
      border: 1px solid #e0e0e0;
    }

    .card-section h3 {
      margin: 0 0 20px 0;
      color: #333;
      font-size: 16px;
      font-weight: 700;
      border-bottom: 2px solid var(--primary);
      padding-bottom: 12px;
    }

    .data-grid {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 15px;
    }

    .data-item {
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 8px;
    }

    .data-label {
      font-size: 12px;
      color: #999;
      text-transform: uppercase;
      letter-spacing: 0.5px;
      font-weight: 600;
    }

    .data-value {
      font-size: 32px;
      font-weight: 700;
      color: #333;
    }

    .data-value.highlight {
      color: var(--secondary);
    }

    .data-unit {
      font-size: 11px;
      color: #bbb;
      font-weight: 600;
    }

    .status-breakdown {
      display: flex;
      flex-direction: column;
      gap: 15px;
    }

    .status-item {
      display: grid;
      grid-template-columns: 80px 1fr 40px;
      align-items: center;
      gap: 12px;
    }

    .status-label {
      font-size: 12px;
      color: #666;
      font-weight: 600;
      white-space: nowrap;
    }

    .status-bar {
      height: 8px;
      background: #f0f0f0;
      border-radius: 4px;
      overflow: hidden;
    }

    .status-fill {
      height: 100%;
      border-radius: 4px;
      transition: width 0.3s ease;
    }

    .status-fill.pending {
      background: #f39c12;
    }

    .status-fill.approved {
      background: #27ae60;
    }

    .status-fill.rejected {
      background: #e74c3c;
    }

    .status-count {
      font-size: 13px;
      font-weight: 700;
      color: #333;
      text-align: right;
    }

    @media (max-width: 768px) {
      .admin-container {
        flex-direction: column;
      }

      .main-content {
        padding: 20px;
      }

      .actions {
        flex-direction: column;
      }

      .btn-approve, .btn-reject, .btn-edit, .btn-delete {
        width: 100%;
      }
    }
  `]
})
export class AdminPanelComponent implements OnInit {
  tab = 'dashboard';
  sidebarOpen = false;
  solicitudes: any[] = [];
  empleados: any[] = [];
  empleadosActivos: any[] = [];
  departamentos: any[] = [];
  puestos: any[] = [];

  // Dashboard estadísticas
  stats = {
    totalEmpleados: 0,
    empleadosActivos: 0,
    empleadosInactivos: 0,
    solicitudesPendientes: 0,
    solicitudesAprobadas: 0,
    solicitudesRechazadas: 0,
    diasVacacionesDisponibles: 0,
    diasVacacionesUsados: 0,
    empleadosPorDepartamento: [] as any[]
  };

  filtroSolicitud = '';
  
  // Para gestión de empleados
  nuevoEmpleado = {
    nombre_completo: '',
    email: '',
    departamento_id: '',
    puesto_id: '',
    fecha_ingreso: '',
    estado: 'activo'
  };
  editandoEmpleado = false;
  empleadoIdEdicion = 0;
  cargandoEmpleado = false;
  errorEmpleado = '';
  mensajeEmpleado = '';

  // Para gestión de departamentos
  nuevoDepartamento = {
    nombre: '',
    descripcion: ''
  };

  // Para gestión de puestos
  nuevoPuesto = {
    nombre: '',
    nivel: 'Operativo'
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
    if (!usuario || !this.authService.isAdmin()) {
      this.router.navigate(['/login']);
      return;
    }

    this.cargarDatos();
  }

  cargarDatos() {
    this.cargarSolicitudes('');
    this.apiService.getEmpleados().subscribe(empleados => {
      this.empleados = empleados;
      this.calcularEstadisticas();
    });
    this.apiService.getDepartamentos().subscribe(departamentos => {
      this.departamentos = departamentos;
      this.calcularEstadisticas();
    });
    this.apiService.getPuestos().subscribe(puestos => {
      this.puestos = puestos;
    });
  }

  cargarSolicitudes(filtro?: string) {
    const f = filtro !== undefined ? filtro : this.filtroSolicitud;
    this.apiService.getSolicitudes(f || undefined).subscribe(solicitudes => {
      this.solicitudes = solicitudes;
      this.calcularEstadisticas();
    });
  }

  calcularEstadisticas() {
    // Filtrar solo empleados activos
    const empleadosActivos = this.empleados.filter(e => e.estado === 'activo');
    this.empleadosActivos = empleadosActivos;

    // Estadísticas de empleados
    this.stats.totalEmpleados = empleadosActivos.length;
    this.stats.empleadosActivos = empleadosActivos.length;
    this.stats.empleadosInactivos = 0;

    // Estadísticas de solicitudes
    this.stats.solicitudesPendientes = this.solicitudes.filter(s => s.estado === 'pendiente').length;
    this.stats.solicitudesAprobadas = this.solicitudes.filter(s => s.estado === 'aprobada').length;
    this.stats.solicitudesRechazadas = this.solicitudes.filter(s => s.estado === 'rechazada').length;

    // Vacaciones - solo con empleados activos
    this.stats.diasVacacionesDisponibles = empleadosActivos.reduce((total, emp) => total + (emp.dias_vacaciones_disponibles || 0), 0);
    this.stats.diasVacacionesUsados = empleadosActivos.reduce((total, emp) => total + (emp.dias_vacaciones_usados || 0), 0);

    // Empleados por departamento - solo activos
    this.stats.empleadosPorDepartamento = this.departamentos.map(dept => {
      const deptEmpleados = empleadosActivos.filter(e => e.departamento_id === dept.id);
      return {
        nombre: dept.nombre,
        total: deptEmpleados.length,
        activos: deptEmpleados.length,
        inactivos: 0
      };
    }).filter(dept => dept.total > 0);
  }

  aprobarSolicitud(id: number) {
    this.apiService.actualizarSolicitud(id, 'aprobada').subscribe({
      next: () => {
        this.cargarSolicitudes();
      }
    });
  }

  rechazarSolicitud(id: number) {
    this.apiService.actualizarSolicitud(id, 'rechazada').subscribe({
      next: () => {
        this.cargarSolicitudes();
      }
    });
  }

  crearDepartamento() {
    if (!this.nuevoDepartamento.nombre) return;

    this.apiService.crearDepartamento(this.nuevoDepartamento.nombre, this.nuevoDepartamento.descripcion).subscribe({
      next: () => {
        this.nuevoDepartamento = { nombre: '', descripcion: '' };
        this.cargarDatos();
      }
    });
  }

  editarDepartamento(dept: any) {
    const nuevoNombre = prompt('Nuevo nombre:', dept.nombre);
    if (!nuevoNombre) return;

    this.apiService.actualizarDepartamento(dept.id, nuevoNombre, dept.descripcion).subscribe({
      next: () => {
        this.cargarDatos();
      }
    });
  }

  eliminarDepartamento(id: number) {
    if (!confirm('¿Deseas eliminar este departamento?')) return;

    this.apiService.eliminarDepartamento(id).subscribe({
      next: () => {
        this.cargarDatos();
      }
    });
  }

  crearPuesto() {
    if (!this.nuevoPuesto.nombre) return;

    this.apiService.crearPuesto(this.nuevoPuesto.nombre, this.nuevoPuesto.nivel).subscribe({
      next: () => {
        this.nuevoPuesto = { nombre: '', nivel: 'Operativo' };
        this.cargarDatos();
      }
    });
  }

  editarPuesto(puesto: any) {
    const nuevoNombre = prompt('Nuevo nombre:', puesto.nombre);
    if (!nuevoNombre) return;

    this.apiService.actualizarPuesto(puesto.id, nuevoNombre, puesto.nivel).subscribe({
      next: () => {
        this.cargarDatos();
      }
    });
  }

  eliminarPuesto(id: number) {
    if (!confirm('¿Deseas eliminar este puesto?')) return;

    this.apiService.eliminarPuesto(id).subscribe({
      next: () => {
        this.cargarDatos();
      }
    });
  }

  logout() {
    this.authService.logout();
    this.router.navigate(['/login']);
  }

  // ===== MÉTODOS DE EMPLEADOS =====
  guardarEmpleado() {
    if (!this.nuevoEmpleado.nombre_completo || !this.nuevoEmpleado.email || 
        !this.nuevoEmpleado.departamento_id || !this.nuevoEmpleado.puesto_id || 
        !this.nuevoEmpleado.fecha_ingreso) {
      this.errorEmpleado = 'Por favor completa todos los campos requeridos';
      return;
    }

    this.cargandoEmpleado = true;
    this.errorEmpleado = '';

    const datos = {
      nombre_completo: this.nuevoEmpleado.nombre_completo,
      email: this.nuevoEmpleado.email,
      departamento_id: parseInt(this.nuevoEmpleado.departamento_id.toString()),
      puesto_id: parseInt(this.nuevoEmpleado.puesto_id.toString()),
      fecha_ingreso: this.nuevoEmpleado.fecha_ingreso,
      estado: this.nuevoEmpleado.estado
    };

    if (this.editandoEmpleado) {
      // Actualizar empleado existente
      this.apiService.actualizarEmpleado(this.empleadoIdEdicion, datos).subscribe({
        next: () => {
          this.mensajeEmpleado = '✓ Empleado actualizado correctamente';
          this.cancelarEdicion();
          this.cargandoEmpleado = false;
          setTimeout(() => {
            this.mensajeEmpleado = '';
            this.cargarDatos();
          }, 2000);
        },
        error: () => {
          this.errorEmpleado = '❌ Error al actualizar empleado';
          this.cargandoEmpleado = false;
        }
      });
    } else {
      // Crear nuevo empleado
      this.apiService.crearEmpleado(datos).subscribe({
        next: () => {
          this.mensajeEmpleado = '✓ Empleado creado correctamente';
          this.limpiarFormularioEmpleado();
          this.cargandoEmpleado = false;
          setTimeout(() => {
            this.mensajeEmpleado = '';
            this.cargarDatos();
          }, 2000);
        },
        error: (error) => {
          this.errorEmpleado = error.error?.error || '❌ Error al crear empleado';
          this.cargandoEmpleado = false;
        }
      });
    }
  }

  editarEmpleado(empleado: any) {
    this.nuevoEmpleado = {
      nombre_completo: empleado.nombre_completo,
      email: empleado.email,
      departamento_id: empleado.departamento_id,
      puesto_id: empleado.puesto_id,
      fecha_ingreso: empleado.fecha_ingreso,
      estado: empleado.estado
    };
    this.editandoEmpleado = true;
    this.empleadoIdEdicion = empleado.id;
    window.scrollTo(0, 0);
  }

  cancelarEdicion() {
    this.editandoEmpleado = false;
    this.empleadoIdEdicion = 0;
    this.limpiarFormularioEmpleado();
  }

  limpiarFormularioEmpleado() {
    this.nuevoEmpleado = {
      nombre_completo: '',
      email: '',
      departamento_id: '',
      puesto_id: '',
      fecha_ingreso: '',
      estado: 'activo'
    };
    this.errorEmpleado = '';
  }

  eliminarEmpleado(id: number) {
    if (!confirm('¿Deseas eliminar este empleado? Esta acción no se puede deshacer.')) return;

    this.apiService.eliminarEmpleado(id).subscribe({
      next: () => {
        this.cargarDatos();
      },
      error: () => {
        alert('Error al eliminar empleado');
      }
    });
  }
}
