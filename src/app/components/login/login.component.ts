import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { ApiService } from '../../services/api.service';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="login-container">
      <div class="login-wrapper">
        <div class="login-content">
          <div class="logo-section">
            <div class="logo">EMPLEADOS</div>
            <h1>EmpleControl</h1>
            <p class="subtitle">Sistema de Gestión Empresarial</p>
          </div>

          <form (ngSubmit)="onLogin()" class="login-form">
            <div class="form-group">
              <label>Usuario</label>
              <div class="input-wrapper">
                <input type="text" [(ngModel)]="username" name="username" placeholder="Ingresa tu usuario" required>
              </div>
            </div>
            <div class="form-group">
              <label>Contraseña</label>
              <div class="input-wrapper">
                <input type="password" [(ngModel)]="password" name="password" placeholder="Ingresa tu contraseña" required>
              </div>
            </div>
            <button type="submit" class="btn-login" [disabled]="loading">
              {{ loading ? 'Iniciando sesión...' : 'Iniciar Sesión' }}
            </button>
          </form>

          <div *ngIf="error" class="error-box">
            {{ error }}
          </div>

          <div class="divider"></div>

          <div class="credentials-box">
            <h3>Acceso de Prueba</h3>
            <div class="credentials-grid">
              <div class="credential-item admin">
                <span class="badge">ADMINISTRADOR</span>
                <p><strong>admin</strong> / admin123</p>
              </div>
              <div class="credential-item employee">
                <span class="badge">EMPLEADO</span>
                <p><strong>juan.perez</strong> / 1234</p>
              </div>
              <div class="credential-item employee">
                <span class="badge">EMPLEADO</span>
                <p><strong>maria.garcia</strong> / 1234</p>
              </div>
              <div class="credential-item employee">
                <span class="badge">EMPLEADO</span>
                <p><strong>carlos.h</strong> / 1234</p>
              </div>
            </div>
          </div>
        </div>

        <div class="login-footer">
          <p>EmpleControl v1.0 © 2026</p>
        </div>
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

    .login-container {
      display: flex;
      justify-content: center;
      align-items: center;
      min-height: 100vh;
      background: linear-gradient(135deg, var(--primary) 0%, #0d2464 100%);
      font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
    }

    .login-wrapper {
      width: 100%;
      max-width: 450px;
      display: flex;
      flex-direction: column;
    }

    .login-content {
      background: white;
      border-radius: 20px;
      padding: 50px 40px;
      box-shadow: 0 20px 60px rgba(0, 0, 0, 0.3);
    }

    .logo-section {
      text-align: center;
      margin-bottom: 40px;
    }

    .logo {
      font-size: 60px;
      margin-bottom: 15px;
    }

    h1 {
      font-size: 32px;
      color: var(--primary);
      margin: 0 0 5px 0;
      font-weight: 700;
      letter-spacing: -0.5px;
    }

    .subtitle {
      color: #999;
      font-size: 13px;
      margin: 0;
      text-transform: uppercase;
      letter-spacing: 1px;
    }

    .login-form {
      margin-bottom: 30px;
    }

    .form-group {
      margin-bottom: 20px;
    }

    label {
      display: block;
      font-weight: 600;
      color: #333;
      margin-bottom: 8px;
      font-size: 13px;
      text-transform: uppercase;
      letter-spacing: 0.5px;
    }

    .input-wrapper {
      position: relative;
      display: flex;
      align-items: center;
    }

    input {
      width: 100%;
      padding: 14px 15px;
      border: 2px solid #eee;
      border-radius: 10px;
      font-size: 14px;
      transition: all 0.3s ease;
      background: #f8f9fa;
    }

    input:focus {
      outline: none;
      border-color: var(--primary);
      background: white;
      box-shadow: 0 0 0 4px rgba(22, 59, 163, 0.1);
    }

    input::placeholder {
      color: #bbb;
    }

    .btn-login {
      width: 100%;
      padding: 14px;
      background: linear-gradient(135deg, var(--primary), #0d2464);
      color: white;
      border: none;
      border-radius: 10px;
      font-size: 15px;
      font-weight: 700;
      cursor: pointer;
      transition: all 0.3s ease;
      text-transform: uppercase;
      letter-spacing: 1px;
      box-shadow: 0 4px 15px rgba(22, 59, 163, 0.3);
    }

    .btn-login:hover:not(:disabled) {
      transform: translateY(-2px);
      box-shadow: 0 6px 20px rgba(22, 59, 163, 0.4);
    }

    .btn-login:disabled {
      opacity: 0.7;
      cursor: not-allowed;
    }

    .error-box {
      background: #ffe5e5;
      color: #c33;
      padding: 14px;
      border-radius: 10px;
      border-left: 4px solid var(--secondary);
      margin-bottom: 25px;
      font-size: 14px;
      font-weight: 500;
    }

    .divider {
      height: 1px;
      background: #eee;
      margin: 30px 0;
    }

    .credentials-box {
      background: var(--light);
      padding: 20px;
      border-radius: 12px;
      border: 2px solid #ddd;
    }

    .credentials-box h3 {
      margin: 0 0 15px 0;
      color: #333;
      font-size: 13px;
      text-transform: uppercase;
      letter-spacing: 0.5px;
      font-weight: 700;
    }

    .credentials-grid {
      display: grid;
      grid-template-columns: 1fr;
      gap: 10px;
    }

    .credential-item {
      background: white;
      padding: 12px;
      border-radius: 8px;
      border: 1px solid #ddd;
      font-size: 12px;
      transition: all 0.3s ease;
    }

    .credential-item:hover {
      transform: translateX(4px);
      border-color: var(--primary);
    }

    .credential-item.admin {
      border-left: 4px solid var(--primary);
    }

    .credential-item.employee {
      border-left: 4px solid var(--secondary);
    }

    .badge {
      display: inline-block;
      font-size: 10px;
      font-weight: 700;
      text-transform: uppercase;
      letter-spacing: 0.5px;
      padding: 4px 8px;
      border-radius: 4px;
      margin-bottom: 5px;
    }

    .credential-item.admin .badge {
      background: rgba(22, 59, 163, 0.1);
      color: var(--primary);
    }

    .credential-item.employee .badge {
      background: rgba(255, 140, 0, 0.1);
      color: var(--secondary);
    }

    .credential-item p {
      margin: 0;
      color: #666;
      font-weight: 500;
    }

    .login-footer {
      text-align: center;
      margin-top: 25px;
      color: rgba(255, 255, 255, 0.7);
      font-size: 12px;
    }
  `]
})
export class LoginComponent {
  username = '';
  password = '';
  loading = false;
  error = '';

  constructor(
    private apiService: ApiService,
    private authService: AuthService,
    private router: Router
  ) { }

  onLogin() {
    if (!this.username || !this.password) {
      this.error = 'Por favor completa todos los campos';
      return;
    }

    this.loading = true;
    this.error = '';

    this.apiService.login(this.username, this.password).subscribe({
      next: (response) => {
        this.authService.login(response);
        if (response.rol === 'administrador') {
          this.router.navigate(['/admin']);
        } else {
          this.router.navigate(['/dashboard']);
        }
      },
      error: () => {
        this.error = 'Usuario o contraseña incorrectos';
        this.loading = false;
      }
    });
  }
}

