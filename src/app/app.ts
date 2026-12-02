import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Subscription } from 'rxjs';
import { DashboardComponent } from './dashboard/dashboard.component';
import { VuelosComponent } from './vuelos/vuelos.component';
import { LoginComponent } from './login/login.component';
import { OfertasComponent } from './ofertas/ofertas.component';
import { SoporteComponent } from './soporte/soporte.component';
import {
  RegistroPasajerosComponent,
  ContextoRegistroPasajeros,
  ResultadoRegistroPasajeros,
} from './registro-pasajeros/registro-pasajeros.component';
import { UsuarioService } from './usuario.service';
import {
  VuelosService,
  ClaseCabina,
  DiaCalendarioMes,
  OpcionVueloDisponible,
  TipoViaje,
} from './vuelos.service';

export interface CeldaCalendario {
  fecha: string;
  diaNumero: number;
  precio: number;
  nivelPrecio: 'bajo' | 'medio' | 'alto';
  pasado: boolean;
}

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    DashboardComponent,
    VuelosComponent,
    LoginComponent,
    OfertasComponent,
    SoporteComponent,
    RegistroPasajerosComponent,
  ],
  templateUrl: './app.html',
  styleUrls: ['./app.css'],
})
export class App implements OnInit, OnDestroy {
  estaLogueado: boolean = false;
  nombreUsuarioLogueado: string = '';
  vistaActual: string = 'principal';

  destinosEcuador: string[] = [];
  diasSemana: string[] = ['Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb', 'Dom'];
  private nombresMeses: string[] = [
    'Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio',
    'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre',
  ];

  idaYVueltaInicio: boolean = true;
  busquedaOrigen: string = 'Quito (UIO)';
  busquedaDestino: string = 'Guayaquil (GYE)';
  busquedaFecha: string = '';
  busquedaFechaRegreso: string = '';
  busquedaPasajeros: number = 1;
  busquedaClase: ClaseCabina = 'Economica';

  mostrarSelectorFechasInicio: boolean = false;
  campoFechaActivo: 'ida' | 'regreso' = 'ida';
  anioBaseInicio: number = 2026;
  mesBaseInicio: number = 10;
  anioMinimoInicio: number = 2026;
  mesMinimoInicio: number = 10;
  fechaHoyStr: string = '';

  grillaMesIzqInicio: CeldaCalendario[] = [];
  grillaMesDerInicio: CeldaCalendario[] = [];
  tituloMesIzqInicio: string = '';
  tituloMesDerInicio: string = '';

  busquedaRealizada: boolean = false;
  resultadosBusqueda: OpcionVueloDisponible[] = [];

  contextoPasajeros: ContextoRegistroPasajeros | null = null;
  prellenarPrimerPasajero: boolean = false;
  mensajeReservaInicio: string = '';

  private reservaPendienteLogin: ResultadoRegistroPasajeros | null = null;

  private subs = new Subscription();

  constructor(
    private vuelosService: VuelosService,
    private usuarioService: UsuarioService,
  ) {
    this.destinosEcuador = this.vuelosService.destinosNacionalesEcuador;
  }

  get esMesMinimoInicio(): boolean {
    return (
      this.anioBaseInicio < this.anioMinimoInicio ||
      (this.anioBaseInicio === this.anioMinimoInicio &&
        this.mesBaseInicio <= this.mesMinimoInicio)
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

    this.anioBaseInicio = yyyy;
    this.mesBaseInicio = mm;
    this.anioMinimoInicio = yyyy;
    this.mesMinimoInicio = mm;
    this.fechaHoyStr = this.obtenerFechaLocalHoy();
    this.busquedaFecha = this.fechaHoyStr;

    const fechaRegresoDef = new Date(yyyy, mm, dd + 4);
    this.busquedaFechaRegreso = `${fechaRegresoDef.getFullYear()}-${String(fechaRegresoDef.getMonth() + 1).padStart(2, '0')}-${String(fechaRegresoDef.getDate()).padStart(2, '0')}`;

    const vistaGuardada = sessionStorage.getItem('aerotravel_vista');
    if (
      vistaGuardada &&
      vistaGuardada !== 'registro-pasajeros' &&
      vistaGuardada !== 'reservas'
    ) {
      this.vistaActual = vistaGuardada;
    }

    this.subs.add(
      this.usuarioService.logueado$.subscribe((logueado) => {
        this.estaLogueado = logueado;
        if (logueado) {
          if (this.reservaPendienteLogin) {
            const pend = this.reservaPendienteLogin;
            this.reservaPendienteLogin = null;
            const creada = this.vuelosService.crearReservaDesdeBusqueda({
              codigoVuelo: pend.ctx.opcion.codigoVuelo,
              aerolinea: pend.ctx.opcion.aerolinea,
              origen: pend.ctx.origen,
              destino: pend.ctx.destino,
              fecha: pend.ctx.fecha || this.fechaHoyStr,
              fechaRegreso:
                pend.ctx.tipoViaje === 'Ida y vuelta' ? pend.ctx.fechaRegreso : undefined,
              tipoViaje: pend.ctx.tipoViaje,
              precioPorPersona: pend.ctx.opcion.precioPorPersona,
              pasajeros: pend.pasajeros.length,
              totalUsd: Number(
                (pend.ctx.opcion.precioPorPersona * pend.pasajeros.length).toFixed(2),
              ),
              nombrePasajero: pend.pasajeros.map((p) => p.nombreCompleto).join(', '),
              documentoIdentidad: pend.pasajeros[0]?.documentoIdentidad || '0912345678',
              telefonoContacto:
                `${pend.titularReserva.prefijoPais} ${pend.titularReserva.telefonoMovil}`.trim(),
              correoContacto: pend.titularReserva.correoElectronico,
              titularReserva: pend.titularReserva,
              pasajerosLista: pend.pasajeros,
            });
            this.mensajeReservaInicio = `Reserva ${creada.codigoReserva} (Vuelo ${creada.codigo}) registrada en Mis vuelos.`;
            this.vistaActual = 'vuelos';
            sessionStorage.setItem('aerotravel_vista', this.vistaActual);
            return;
          }

          if (!this.vistaActual || this.vistaActual === 'inicio' || this.vistaActual === 'login') {
            this.vistaActual = 'principal';
            sessionStorage.setItem('aerotravel_vista', this.vistaActual);
          }
        } else {
          if (this.vistaActual === 'vuelos') {
            this.vistaActual = 'principal';
            sessionStorage.setItem('aerotravel_vista', this.vistaActual);
          } else if (
            this.vistaActual !== 'principal' &&
            this.vistaActual !== 'ofertas' &&
            this.vistaActual !== 'soporte' &&
            this.vistaActual !== 'login' &&
            this.vistaActual !== 'registro-pasajeros'
          ) {
            this.vistaActual = 'principal';
            sessionStorage.setItem('aerotravel_vista', this.vistaActual);
          }
        }
      }),
    );

    this.subs.add(
      this.usuarioService.nombreUsuario$.subscribe((nombre) => {
        this.nombreUsuarioLogueado = nombre || 'Carlos Pérez';
      }),
    );

    this.reconstruirGrillasInicio();
  }

  ngOnDestroy(): void {
    this.subs.unsubscribe();
  }

  onNavegarDesdeDashboard(vista: string): void {
    if (!vista) return;

    let vistaNormalizada = vista;
    if (vista === 'reservas') {
      vistaNormalizada = 'vuelos';
    } else if (vista === 'promociones') {
      vistaNormalizada = 'ofertas';
    }

    if (vistaNormalizada === 'vuelos' && !this.estaLogueado) {
      this.abrirLogin();
      return;
    }

    this.cambiarVista(vistaNormalizada);
  }

  cambiarVista(vista: string): void {
    if (!vista) return;

    let vistaNormalizada = vista;
    if (vista === 'reservas') {
      vistaNormalizada = 'vuelos';
    } else if (vista === 'promociones') {
      vistaNormalizada = 'ofertas';
    }

    if (vistaNormalizada === 'vuelos' && !this.estaLogueado) {
      this.abrirLogin();
      return;
    }

    if (this.estaLogueado && vistaNormalizada === 'login') {
      this.vistaActual = 'principal';
    } else {
      this.vistaActual = vistaNormalizada;
    }

    if (this.vistaActual !== 'registro-pasajeros') {
      sessionStorage.setItem('aerotravel_vista', this.vistaActual);
    }

    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  irASeccionInicio(seccionId: string): void {
    if (seccionId === 'ofertas' || seccionId === 'soporte' || seccionId === 'vuelos') {
      this.cambiarVista(seccionId);
      return;
    }

    this.vistaActual = 'principal';
    sessionStorage.setItem('aerotravel_vista', this.vistaActual);
    setTimeout(() => {
      document.getElementById(seccionId)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 50);
  }

  abrirLogin(): void {
    this.vistaActual = 'login';
    sessionStorage.setItem('aerotravel_vista', this.vistaActual);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  onLoginExitoso(): void {
    this.estaLogueado = true;
    this.vistaActual = 'principal';
    sessionStorage.setItem('aerotravel_vista', this.vistaActual);
  }

  cerrarSesion(): void {
    this.usuarioService.cerrarSesion();
    this.contextoPasajeros = null;
    this.reservaPendienteLogin = null;
    this.vistaActual = 'principal';
    sessionStorage.setItem('aerotravel_vista', this.vistaActual);
  }

  seleccionarModoViajeInicio(idaYVuelta: boolean): void {
    this.idaYVueltaInicio = idaYVuelta;
    if (!idaYVuelta) {
      this.busquedaFechaRegreso = '';
    } else if (!this.busquedaFechaRegreso && this.busquedaFecha) {
      this.busquedaFechaRegreso = this.busquedaFecha;
    }
  }

  intercambiarCiudadesInicio(): void {
    const temp = this.busquedaOrigen;
    this.busquedaOrigen = this.busquedaDestino;
    this.busquedaDestino = temp;
    this.reconstruirGrillasInicio();
  }

  abrirSelectorFechasInicio(campo: 'ida' | 'regreso'): void {
    this.campoFechaActivo = campo;
    this.mostrarSelectorFechasInicio = !this.mostrarSelectorFechasInicio;
    if (this.mostrarSelectorFechasInicio) {
      this.reconstruirGrillasInicio();
    }
  }

  cambiarMesesInicio(delta: number): void {
    if (delta < 0 && this.esMesMinimoInicio) return;
    const nuevaFecha = new Date(this.anioBaseInicio, this.mesBaseInicio + delta, 1);
    const minFecha = new Date(this.anioMinimoInicio, this.mesMinimoInicio, 1);
    if (nuevaFecha < minFecha) {
      this.anioBaseInicio = this.anioMinimoInicio;
      this.mesBaseInicio = this.mesMinimoInicio;
    } else {
      this.anioBaseInicio = nuevaFecha.getFullYear();
      this.mesBaseInicio = nuevaFecha.getMonth();
    }
    this.reconstruirGrillasInicio();
  }

  reconstruirGrillasInicio(): void {
    const mesDerDate = new Date(this.anioBaseInicio, this.mesBaseInicio + 1, 1);
    const anioDer = mesDerDate.getFullYear();
    const mesDer = mesDerDate.getMonth();

    this.tituloMesIzqInicio = `${this.nombresMeses[this.mesBaseInicio]} ${this.anioBaseInicio}`;
    this.tituloMesDerInicio = `${this.nombresMeses[mesDer]} ${anioDer}`;

    this.grillaMesIzqInicio = this.construirGrillaMes(this.anioBaseInicio, this.mesBaseInicio);
    this.grillaMesDerInicio = this.construirGrillaMes(anioDer, mesDer);
  }

  private construirGrillaMes(anio: number, mesIndice: number): CeldaCalendario[] {
    const diasTarifa: DiaCalendarioMes[] = this.vuelosService.generarCalendarioMes(
      this.busquedaOrigen,
      this.busquedaDestino,
      anio,
      mesIndice,
      this.busquedaClase,
    );

    const primerDiaSemana = new Date(anio, mesIndice, 1).getDay();
    const offsetLunes = primerDiaSemana === 0 ? 6 : primerDiaSemana - 1;
    const celdas: CeldaCalendario[] = [];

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

  seleccionarDiaCalendarioInicio(celda: CeldaCalendario): void {
    if (!celda.fecha || celda.pasado) return;

    if (!this.idaYVueltaInicio) {
      this.busquedaFecha = celda.fecha;
      this.mostrarSelectorFechasInicio = false;
      return;
    }

    if (this.campoFechaActivo === 'ida') {
      this.busquedaFecha = celda.fecha;
      if (!this.busquedaFechaRegreso || this.busquedaFechaRegreso < celda.fecha) {
        this.busquedaFechaRegreso = celda.fecha;
      }
      this.campoFechaActivo = 'regreso';
    } else {
      if (celda.fecha < this.busquedaFecha) {
        this.busquedaFecha = celda.fecha;
        this.busquedaFechaRegreso = celda.fecha;
      } else {
        this.busquedaFechaRegreso = celda.fecha;
        this.mostrarSelectorFechasInicio = false;
      }
    }
  }

  estaEnRangoInicio(fecha: string): boolean {
    if (!this.idaYVueltaInicio || !this.busquedaFecha || !this.busquedaFechaRegreso || !fecha) {
      return false;
    }
    return fecha > this.busquedaFecha && fecha < this.busquedaFechaRegreso;
  }

  buscarVuelosInicio(): void {
    this.mostrarSelectorFechasInicio = false;
    this.mensajeReservaInicio = '';
    const cantidad = Math.max(1, Number(this.busquedaPasajeros) || 1);
    this.resultadosBusqueda = this.vuelosService.buscarOpcionesDisponibles(
      this.busquedaOrigen,
      this.busquedaDestino,
      this.busquedaFecha || this.fechaHoyStr,
      cantidad,
      this.busquedaClase,
      this.idaYVueltaInicio,
      this.busquedaFechaRegreso,
    );
    this.busquedaRealizada = true;
  }

  irARegistroPasajerosDesdeInicio(payload: {
    opcion: OpcionVueloDisponible;
    origen?: string;
    destino?: string;
    fecha?: string;
    fechaRegreso?: string;
    tipoViaje?: TipoViaje;
    cantidad?: number;
  }): void {
    const cantidad = Math.max(1, Number(payload.cantidad ?? this.busquedaPasajeros) || 1);
    this.prellenarPrimerPasajero = false;
    this.contextoPasajeros = {
      opcion: payload.opcion,
      origen: payload.origen || this.busquedaOrigen,
      destino: payload.destino || this.busquedaDestino,
      fecha: payload.fecha || this.busquedaFecha || this.fechaHoyStr,
      fechaRegreso:
        payload.fechaRegreso !== undefined
          ? payload.fechaRegreso
          : this.idaYVueltaInicio
            ? this.busquedaFechaRegreso
            : undefined,
      tipoViaje: payload.tipoViaje || (this.idaYVueltaInicio ? 'Ida y vuelta' : 'Solo ida'),
      cantidad,
      origenVista: 'principal',
    };
    this.vistaActual = 'registro-pasajeros';
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  irARegistroPasajerosDesdeDashboard(payload: {
    opcion: OpcionVueloDisponible;
    origen: string;
    destino: string;
    fecha: string;
    fechaRegreso?: string;
    tipoViaje: TipoViaje;
    cantidad: number;
  }): void {
    const cantidad = Math.max(1, Number(payload.cantidad) || 1);
    this.prellenarPrimerPasajero = this.estaLogueado;
    this.contextoPasajeros = {
      ...payload,
      cantidad,
      origenVista: 'principal',
    };
    this.vistaActual = 'registro-pasajeros';
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  volverDesdeRegistroPasajeros(): void {
    this.contextoPasajeros = null;
    this.cambiarVista('principal');
  }

  onConfirmarRegistroPasajeros(resultado: ResultadoRegistroPasajeros): void {
    if (!this.estaLogueado) {
      this.reservaPendienteLogin = resultado;
      this.contextoPasajeros = null;
      this.abrirLogin();
      return;
    }

    const creada = this.vuelosService.crearReservaDesdeBusqueda({
      codigoVuelo: resultado.ctx.opcion.codigoVuelo,
      aerolinea: resultado.ctx.opcion.aerolinea,
      origen: resultado.ctx.origen,
      destino: resultado.ctx.destino,
      fecha: resultado.ctx.fecha || this.fechaHoyStr,
      fechaRegreso:
        resultado.ctx.tipoViaje === 'Ida y vuelta' ? resultado.ctx.fechaRegreso : undefined,
      tipoViaje: resultado.ctx.tipoViaje,
      precioPorPersona: resultado.ctx.opcion.precioPorPersona,
      pasajeros: resultado.pasajeros.length,
      totalUsd: Number(
        (resultado.ctx.opcion.precioPorPersona * resultado.pasajeros.length).toFixed(2),
      ),
      nombrePasajero: resultado.pasajeros.map((p) => p.nombreCompleto).join(', '),
      documentoIdentidad: resultado.pasajeros[0]?.documentoIdentidad || '0912345678',
      telefonoContacto:
        `${resultado.titularReserva.prefijoPais} ${resultado.titularReserva.telefonoMovil}`.trim(),
      correoContacto: resultado.titularReserva.correoElectronico,
      titularReserva: resultado.titularReserva,
      pasajerosLista: resultado.pasajeros,
    });

    this.mensajeReservaInicio = `Reserva ${creada.codigoReserva} (Vuelo ${creada.codigo}) registrada en Mis vuelos con ${resultado.pasajeros.length} ${resultado.pasajeros.length === 1 ? 'pasajero' : 'pasajeros'}.`;
    this.contextoPasajeros = null;
    this.vistaActual = 'vuelos';
    sessionStorage.setItem('aerotravel_vista', this.vistaActual);
  }
}