import { Component, Input, Output, EventEmitter, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Subscription } from 'rxjs';
import {
  VuelosService,
  Vuelo,
  OpcionVueloDisponible,
  DiaCalendarioMes,
  TipoViaje,
} from '../vuelos.service';

export interface CeldaCalendarioDashboard {
  fecha: string;
  diaNumero: number;
  precio: number;
  nivelPrecio: 'bajo' | 'medio' | 'alto';
  pasado: boolean;
}

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './dashboard.component.html',
  styleUrls: ['./dashboard.component.css'],
})
export class DashboardComponent implements OnInit, OnDestroy {
  @Input() nombreUsuario: string = 'Carlos Pérez';
  @Output() navegar = new EventEmitter<string>();
  @Output() solicitarRegistroPasajeros = new EventEmitter<{
    opcion: OpcionVueloDisponible;
    origen: string;
    destino: string;
    fecha: string;
    fechaRegreso?: string;
    tipoViaje: TipoViaje;
    cantidad: number;
  }>();

  totalVuelos: number = 0;
  vuelosReservados: number = 0;
  vuelosRealizados: number = 0;
  vuelosAnulados: number = 0;

  destinosEcuador: string[] = [];
  diasSemana: string[] = ['Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb', 'Dom'];
  private nombresMeses: string[] = [
    'Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio',
    'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre',
  ];

  idaYVuelta: boolean = true;
  origen: string = 'Quito (UIO)';
  destino: string = 'Guayaquil (GYE)';
  fecha: string = '';
  fechaRegreso: string = '';
  pasajeros: number = 1;
  origenOfertas: string = 'Quito';

  mostrarSelectorFechas: boolean = false;
  campoFechaActivo: 'ida' | 'regreso' = 'ida';
  anioBase: number = 2026;
  mesBase: number = 10;
  anioMinimo: number = 2026;
  mesMinimo: number = 10;
  fechaHoyStr: string = '';

  grillaMesIzq: CeldaCalendarioDashboard[] = [];
  grillaMesDer: CeldaCalendarioDashboard[] = [];
  tituloMesIzq: string = '';
  tituloMesDer: string = '';

  buscado: boolean = false;
  resultados: OpcionVueloDisponible[] = [];
  mensajeValidacion: string = '';
  resaltarFaltaFecha: boolean = false;

  private vuelosSub?: Subscription;

  constructor(private vuelosService: VuelosService) {
    this.destinosEcuador = this.vuelosService.destinosNacionalesEcuador;
  }

  get esMesMinimoActual(): boolean {
    return (
      this.anioBase < this.anioMinimo ||
      (this.anioBase === this.anioMinimo && this.mesBase <= this.mesMinimo)
    );
  }

  private obtenerFechaLocalHoy(): string {
    const hoy = new Date();
    const yyyy = hoy.getFullYear();
    const mm = String(hoy.getMonth() + 1).padStart(2, '0');
    const dd = String(hoy.getDate()).padStart(2, '0');
    return `${yyyy}-${mm}-${dd}`;
  }

  ngOnInit(): void {
    const hoy = new Date();
    const yyyy = hoy.getFullYear();
    const mm = hoy.getMonth();
    const dd = hoy.getDate();

    this.anioBase = yyyy;
    this.mesBase = mm;
    this.anioMinimo = yyyy;
    this.mesMinimo = mm;
    this.fechaHoyStr = this.obtenerFechaLocalHoy();
    this.fecha = this.fechaHoyStr;

    const fechaRegDef = new Date(yyyy, mm, dd + 4);
    this.fechaRegreso = `${fechaRegDef.getFullYear()}-${String(fechaRegDef.getMonth() + 1).padStart(2, '0')}-${String(fechaRegDef.getDate()).padStart(2, '0')}`;

    this.actualizarIndicadores(this.vuelosService.obtenerVuelosActuales());
    this.vuelosSub = this.vuelosService.vuelos$.subscribe((lista) => {
      this.actualizarIndicadores(lista);
    });

    this.reconstruirGrillas();
  }

  ngOnDestroy(): void {
    this.vuelosSub?.unsubscribe();
  }

  private actualizarIndicadores(lista: Vuelo[]): void {
    this.totalVuelos = lista.length;
    this.vuelosReservados = lista.filter((v) => v.estado === 'Reservado').length;
    this.vuelosRealizados = lista.filter((v) => v.estado === 'Realizado').length;
    this.vuelosAnulados = lista.filter((v) => v.estado === 'Anulado').length;
  }

  irA(ruta: string): void {
    this.navegar.emit(ruta);
  }

  irASeccion(seccionId: string): void {
    document.getElementById(seccionId)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  seleccionarModoViaje(idaYVuelta: boolean): void {
    this.idaYVuelta = idaYVuelta;
    this.mensajeValidacion = '';
    this.resaltarFaltaFecha = false;
    if (!idaYVuelta) {
      this.fechaRegreso = '';
    } else if (!this.fechaRegreso && this.fecha) {
      this.fechaRegreso = this.fecha;
    }
  }

  intercambiarCiudades(): void {
    const tmp = this.origen;
    this.origen = this.destino;
    this.destino = tmp;
    this.mensajeValidacion = '';
    this.reconstruirGrillas();
  }

  toggleSelectorFechas(campo: 'ida' | 'regreso'): void {
    this.campoFechaActivo = campo;
    this.mostrarSelectorFechas = !this.mostrarSelectorFechas;
    if (this.mostrarSelectorFechas) {
      this.reconstruirGrillas();
    }
  }

  cambiarMeses(delta: number): void {
    if (delta < 0 && this.esMesMinimoActual) return;
    const nueva = new Date(this.anioBase, this.mesBase + delta, 1);
    const min = new Date(this.anioMinimo, this.mesMinimo, 1);
    if (nueva < min) {
      this.anioBase = this.anioMinimo;
      this.mesBase = this.mesMinimo;
    } else {
      this.anioBase = nueva.getFullYear();
      this.mesBase = nueva.getMonth();
    }
    this.reconstruirGrillas();
  }

  reconstruirGrillas(): void {
    const derDate = new Date(this.anioBase, this.mesBase + 1, 1);
    const anioDer = derDate.getFullYear();
    const mesDer = derDate.getMonth();

    this.tituloMesIzq = `${this.nombresMeses[this.mesBase]} ${this.anioBase}`;
    this.tituloMesDer = `${this.nombresMeses[mesDer]} ${anioDer}`;

    this.grillaMesIzq = this.construirGrillaMes(this.anioBase, this.mesBase);
    this.grillaMesDer = this.construirGrillaMes(anioDer, mesDer);
  }

  private construirGrillaMes(anio: number, mesIndice: number): CeldaCalendarioDashboard[] {
    const diasTarifa: DiaCalendarioMes[] = this.vuelosService.generarCalendarioMes(
      this.origen,
      this.destino,
      anio,
      mesIndice,
      'Economica',
    );

    const primerDia = new Date(anio, mesIndice, 1).getDay();
    const offsetLunes = primerDia === 0 ? 6 : primerDia - 1;
    const celdas: CeldaCalendarioDashboard[] = [];

    for (let i = 0; i < offsetLunes; i++) {
      celdas.push({
        fecha: '',
        diaNumero: 0,
        precio: 0,
        nivelPrecio: 'medio',
        pasado: true,
      });
    }

    for (const d of diasTarifa) {
      celdas.push({
        fecha: d.fecha,
        diaNumero: d.diaNumero,
        precio: d.precio,
        nivelPrecio: d.nivelPrecio,
        pasado: d.fecha < this.fechaHoyStr,
      });
    }

    return celdas;
  }

  seleccionarDiaCalendario(celda: CeldaCalendarioDashboard): void {
    if (!celda.fecha || celda.pasado) return;
    this.mensajeValidacion = '';
    this.resaltarFaltaFecha = false;

    if (!this.idaYVuelta) {
      this.fecha = celda.fecha;
      this.mostrarSelectorFechas = false;
      return;
    }

    if (this.campoFechaActivo === 'ida') {
      this.fecha = celda.fecha;
      if (!this.fechaRegreso || this.fechaRegreso < celda.fecha) {
        this.fechaRegreso = celda.fecha;
      }
      this.campoFechaActivo = 'regreso';
    } else {
      if (celda.fecha < this.fecha) {
        this.fecha = celda.fecha;
        this.fechaRegreso = celda.fecha;
      } else {
        this.fechaRegreso = celda.fecha;
        this.mostrarSelectorFechas = false;
      }
    }
  }

  estaEnRango(fecha: string): boolean {
    if (!this.idaYVuelta || !this.fecha || !this.fechaRegreso || !fecha) {
      return false;
    }
    return fecha > this.fecha && fecha < this.fechaRegreso;
  }

  buscarDisponibles(): void {
    if (this.origen === this.destino) {
      this.mensajeValidacion = 'El origen y el destino no pueden ser iguales.';
      return;
    }
    if (!this.fecha) {
      this.mensajeValidacion = 'Selecciona una fecha de salida en el calendario.';
      this.resaltarFaltaFecha = true;
      this.mostrarSelectorFechas = true;
      return;
    }
    if (this.idaYVuelta && !this.fechaRegreso) {
      this.mensajeValidacion = 'Selecciona una fecha de regreso para el viaje de ida y vuelta.';
      this.resaltarFaltaFecha = true;
      this.mostrarSelectorFechas = true;
      return;
    }

    this.mensajeValidacion = '';
    this.resaltarFaltaFecha = false;
    this.mostrarSelectorFechas = false;

    const cant = Math.max(1, Number(this.pasajeros) || 1);
    this.resultados = this.vuelosService.buscarOpcionesDisponibles(
      this.origen,
      this.destino,
      this.fecha,
      cant,
      'Economica',
      this.idaYVuelta,
      this.fechaRegreso,
    );
    this.buscado = true;
  }

  reservarVuelo(item: OpcionVueloDisponible): void {
    const cantidad = Math.max(1, Number(this.pasajeros) || 1);
    const tipoViaje: TipoViaje = this.idaYVuelta ? 'Ida y vuelta' : 'Solo ida';
    const fechaSalida = this.fecha || item.fecha;
    const fechaReg = this.idaYVuelta ? this.fechaRegreso : undefined;

    this.solicitarRegistroPasajeros.emit({
      opcion: item,
      origen: this.origen,
      destino: this.destino,
      fecha: fechaSalida,
      fechaRegreso: fechaReg,
      tipoViaje,
      cantidad,
    });
  }
}