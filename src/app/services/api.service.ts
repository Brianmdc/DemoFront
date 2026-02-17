import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class ApiService {
  private baseURL = 'http://localhost:3000/api';

  constructor(private http: HttpClient) { }

  login(username: string, password: string): Observable<any> {
    return this.http.post(`${this.baseURL}/login`, { username, password });
  }

  getEmpleados(): Observable<any[]> {
    return this.http.get<any[]>(`${this.baseURL}/empleados`);
  }

  getEmpleadoById(id: number): Observable<any> {
    return this.http.get(`${this.baseURL}/empleados/${id}`);
  }

  crearEmpleado(data: any): Observable<any> {
    return this.http.post(`${this.baseURL}/empleados`, data);
  }

  actualizarEmpleado(id: number, data: any): Observable<any> {
    return this.http.put(`${this.baseURL}/empleados/${id}`, data);
  }

  eliminarEmpleado(id: number): Observable<any> {
    return this.http.delete(`${this.baseURL}/empleados/${id}`);
  }

  getChecadas(empleado_id: number): Observable<any[]> {
    return this.http.get<any[]>(`${this.baseURL}/checadas/${empleado_id}`);
  }

  registrarChecada(empleado_id: number, entrada: string): Observable<any> {
    return this.http.post(`${this.baseURL}/checadas`, { empleado_id, entrada });
  }

  getSolicitudes(estado?: string, empleado_id?: number): Observable<any[]> {
    let url = `${this.baseURL}/solicitudes`;
    const params: any = {};
    if (estado) params.estado = estado;
    if (empleado_id) params.empleado_id = empleado_id;
    
    const queryString = Object.keys(params).map(k => `${k}=${params[k]}`).join('&');
    if (queryString) url += '?' + queryString;
    
    return this.http.get<any[]>(url);
  }

  crearSolicitud(data: any): Observable<any> {
    return this.http.post(`${this.baseURL}/solicitudes`, data);
  }

  actualizarSolicitud(id: number, estado: string): Observable<any> {
    return this.http.put(`${this.baseURL}/solicitudes/${id}`, { estado });
  }

  getDepartamentos(): Observable<any[]> {
    return this.http.get<any[]>(`${this.baseURL}/departamentos`);
  }

  crearDepartamento(nombre: string, descripcion?: string): Observable<any> {
    return this.http.post(`${this.baseURL}/departamentos`, { nombre, descripcion });
  }

  actualizarDepartamento(id: number, nombre: string, descripcion?: string): Observable<any> {
    return this.http.put(`${this.baseURL}/departamentos/${id}`, { nombre, descripcion });
  }

  eliminarDepartamento(id: number): Observable<any> {
    return this.http.delete(`${this.baseURL}/departamentos/${id}`);
  }

  getPuestos(): Observable<any[]> {
    return this.http.get<any[]>(`${this.baseURL}/puestos`);
  }

  crearPuesto(nombre: string, nivel?: string): Observable<any> {
    return this.http.post(`${this.baseURL}/puestos`, { nombre, nivel });
  }

  actualizarPuesto(id: number, nombre: string, nivel?: string): Observable<any> {
    return this.http.put(`${this.baseURL}/puestos/${id}`, { nombre, nivel });
  }

  eliminarPuesto(id: number): Observable<any> {
    return this.http.delete(`${this.baseURL}/puestos/${id}`);
  }
}
