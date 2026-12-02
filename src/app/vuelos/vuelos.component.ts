import { Component, Output, EventEmitter, OnInit, OnDestroy, HostListener } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Subscription } from 'rxjs';
import {
  VuelosService,
  Vuelo,
  EstadoVuelo,
  TipoViaje,
  PasajeroDetalle,
} from '../vuelos.service';

export interface EdicionVueloState extends Vuelo {
  idaYVuelta: boolean;
  fechaRegreso: string;
}

interface TarifaRutaQuemada {
  soloIda: number;
  idaYVuelta: number;
}

const TARIFAS_QUEMADAS_RUTAS: Record<string, TarifaRutaQuemada> = {
  'Quito (UIO)|Guayaquil (GYE)': { soloIda: 68, idaYVuelta: 124 },
  'Guayaquil (GYE)|Quito (UIO)': { soloIda: 68, idaYVuelta: 124 },
  'Quito (UIO)|Cuenca (CUE)': { soloIda: 59, idaYVuelta: 108 },
  'Cuenca (CUE)|Quito (UIO)': { soloIda: 59, idaYVuelta: 108 },
  'Guayaquil (GYE)|Cuenca (CUE)': { soloIda: 56, idaYVuelta: 102 },
  'Cuenca (CUE)|Guayaquil (GYE)': { soloIda: 56, idaYVuelta: 102 },
  'Quito (UIO)|Manta (MEC)': { soloIda: 64, idaYVuelta: 116 },
  'Manta (MEC)|Quito (UIO)': { soloIda: 64, idaYVuelta: 116 },
  'Guayaquil (GYE)|Manta (MEC)': { soloIda: 52, idaYVuelta: 94 },
  'Manta (MEC)|Guayaquil (GYE)': { soloIda: 52, idaYVuelta: 94 },
  'Quito (UIO)|Baltra - Galápagos (GPS)': { soloIda: 185, idaYVuelta: 340 },
  'Baltra - Galápagos (GPS)|Quito (UIO)': { soloIda: 185, idaYVuelta: 340 },
  'Guayaquil (GYE)|Baltra - Galápagos (GPS)': { soloIda: 162, idaYVuelta: 298 },
  'Baltra - Galápagos (GPS)|Guayaquil (GYE)': { soloIda: 162, idaYVuelta: 298 },
  'Quito (UIO)|San Cristóbal - Galápagos (SCY)': { soloIda: 192, idaYVuelta: 352 },
  'San Cristóbal - Galápagos (SCY)|Quito (UIO)': { soloIda: 192, idaYVuelta: 352 },
  'Guayaquil (GYE)|San Cristóbal - Galápagos (SCY)': { soloIda: 168, idaYVuelta: 308 },
  'San Cristóbal - Galápagos (SCY)|Guayaquil (GYE)': { soloIda: 168, idaYVuelta: 308 },
  'Quito (UIO)|Loja - Catamayo (LOH)': { soloIda: 74, idaYVuelta: 136 },
  'Loja - Catamayo (LOH)|Quito (UIO)': { soloIda: 74, idaYVuelta: 136 },
  'Guayaquil (GYE)|Loja - Catamayo (LOH)': { soloIda: 66, idaYVuelta: 120 },
  'Loja - Catamayo (LOH)|Guayaquil (GYE)': { soloIda: 66, idaYVuelta: 120 },
  'Quito (UIO)|Coca (OCC)': { soloIda: 78, idaYVuelta: 142 },
  'Coca (OCC)|Quito (UIO)': { soloIda: 78, idaYVuelta: 142 },
  'Guayaquil (GYE)|Coca (OCC)': { soloIda: 95, idaYVuelta: 175 },
  'Coca (OCC)|Guayaquil (GYE)': { soloIda: 95, idaYVuelta: 175 },
  'Quito (UIO)|Lago Agrio (LGQ)': { soloIda: 76, idaYVuelta: 138 },
  'Lago Agrio (LGQ)|Quito (UIO)': { soloIda: 76, idaYVuelta: 138 },
  'Quito (UIO)|Esmeraldas (ESM)': { soloIda: 61, idaYVuelta: 110 },
  'Esmeraldas (ESM)|Quito (UIO)': { soloIda: 61, idaYVuelta: 110 },
  'Guayaquil (GYE)|Esmeraldas (ESM)': { soloIda: 79, idaYVuelta: 145 },
  'Esmeraldas (ESM)|Guayaquil (GYE)': { soloIda: 79, idaYVuelta: 145 },
  'Quito (UIO)|Salinas (SNC)': { soloIda: 72, idaYVuelta: 132 },
  'Salinas (SNC)|Quito (UIO)': { soloIda: 72, idaYVuelta: 132 },
  'Guayaquil (GYE)|Salinas (SNC)': { soloIda: 48, idaYVuelta: 86 },
  'Salinas (SNC)|Guayaquil (GYE)': { soloIda: 48, idaYVuelta: 86 },
  'Quito (UIO)|Santa Rosa - Machala (ETR)': { soloIda: 70, idaYVuelta: 128 },
  'Santa Rosa - Machala (ETR)|Quito (UIO)': { soloIda: 70, idaYVuelta: 128 },
  'Guayaquil (GYE)|Santa Rosa - Machala (ETR)': { soloIda: 54, idaYVuelta: 98 },
  'Santa Rosa - Machala (ETR)|Guayaquil (GYE)': { soloIda: 54, idaYVuelta: 98 },
};

@Component({
  selector: 'app-vuelos',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './vuelos.component.html',
  styleUrls: ['./vuelos.component.css'],
})
export class VuelosComponent implements OnInit, OnDestroy {
  @Output() volver = new EventEmitter<void>();

  vuelos: Vuelo[] = [];
  vuelosFiltrados: Vuelo[] = [];
  destinosEcuador: string[] = [];

  fechaMinimaMesActual: string = '';

  filtroOrigen: string = '';
  filtroDestino: string = '';
  filtroEstado: string = '';
  filtroFecha: string = '';

  // Menú contextual de tres puntitos
  menuAccionesAbierto: boolean = false;
  menuAccionesVuelo: Vuelo | null = null;
  menuAccionesTop: number = 0;
  menuAccionesLeft: number = 0;

  // Modal de detalle completo
  vueloDetalle: Vuelo | null = null;

  // Modal de check-in y boletos
  vueloCheckIn: Vuelo | null = null;
  pasajerosCheckIn: PasajeroDetalle[] = [];
  idsSeleccionadosCheckIn: string[] = [];
  errorCheckIn: string = '';
  boletosGeneradosCheckIn: PasajeroDetalle[] = [];

  // Modal de edición de vuelo
  editandoVuelo: boolean = false;
  vueloOriginal: Vuelo | null = null;
  vueloEnEdicion: EdicionVueloState | null = null;
  errorEdicion: string = '';

  // Modal de edición de pasajeros
  vueloEditandoPasajeros: Vuelo | null = null;
  pasajerosEnEdicion: PasajeroDetalle[] = [];
  errorPasajerosEdicion: string = '';
  mensajeAccionOk: string = '';

  mostrarNuevoVuelo: boolean = false;
  errorNuevo: string = '';
  nuevoVuelo = {
    codigo: '',
    origen: 'Quito (UIO)',
    destino: 'Guayaquil (GYE)',
    fecha: '',
    fechaRegreso: '',
    tipoViaje: 'Solo ida' as TipoViaje,
    precio: 68,
    asientosDisponibles: 20,
  };

  readonly estadosDisponibles: EstadoVuelo[] = [
    'Reservado',
    'Realizado',
    'Anulado',
  ];

  private vuelosSub?: Subscription;

  constructor(private vuelosService: VuelosService) {
    this.destinosEcuador = this.vuelosService.destinosNacionalesEcuador;
  }

  @HostListener('window:resize')
  onWindowResize(): void {
    this.cerrarMenuAcciones();
  }

  ngOnInit(): void {
    const hoy = new Date();
    const yyyy = hoy.getFullYear();
    const mm = String(hoy.getMonth() + 1).padStart(2, '0');
    this.fechaMinimaMesActual = `${yyyy}-${mm}-01`;

    if (!this.nuevoVuelo.fecha || this.nuevoVuelo.fecha < this.fechaMinimaMesActual) {
      const dd = String(hoy.getDate()).padStart(2, '0');
      this.nuevoVuelo.fecha = `${yyyy}-${mm}-${dd}`;
    }

    this.nuevoVuelo.precio = this.obtenerTarifaQuemada(
      this.nuevoVuelo.origen,
      this.nuevoVuelo.destino,
      this.nuevoVuelo.tipoViaje === 'Ida y vuelta',
    );

    this.cargarVuelos();

    this.vuelosSub = this.vuelosService.vuelos$.subscribe((lista) => {
      this.vuelos = lista;
      this.aplicarFiltros();

      if (this.menuAccionesVuelo) {
        const actualizadoMenu = lista.find((item) => item.id === this.menuAccionesVuelo!.id) ?? null;
        this.menuAccionesVuelo = actualizadoMenu;
        if (!actualizadoMenu) {
          this.menuAccionesAbierto = false;
        }
      }

      if (this.vueloDetalle) {
        this.vueloDetalle = lista.find((item) => item.id === this.vueloDetalle!.id) ?? null;
      }

      if (this.vueloEnEdicion) {
        const actualizado = lista.find((item) => item.id === this.vueloEnEdicion!.id);
        if (actualizado) {
          this.vueloEnEdicion.estado = actualizado.estado;
          if (this.vueloOriginal) {
            this.vueloOriginal.estado = actualizado.estado;
          }
        }
      }
    });
  }

  ngOnDestroy(): void {
    this.vuelosSub?.unsubscribe();
  }

  // --- MENÚ DE TRES PUNTITOS ---
  toggleMenuAcciones(vuelo: Vuelo, event: MouseEvent): void {
    event.stopPropagation();

    if (this.menuAccionesAbierto && this.menuAccionesVuelo?.id === vuelo.id) {
      this.cerrarMenuAcciones();
      return;
    }

    const trigger = event.currentTarget as HTMLElement | null;
    if (trigger) {
      const rect = trigger.getBoundingClientRect();
      const menuWidth = 156;
      const menuHeight = 122;
      const margin = 12;

      const left = Math.min(
        Math.max(margin, rect.right - menuWidth),
        window.innerWidth - menuWidth - margin,
      );

      const spaceBelow = window.innerHeight - rect.bottom;
      const top =
        spaceBelow >= menuHeight + margin
          ? rect.bottom + 6
          : Math.max(margin, rect.top - menuHeight - 6);

      this.menuAccionesLeft = Math.round(left);
      this.menuAccionesTop = Math.round(top);
    }

    this.menuAccionesVuelo = this.vuelos.find((item) => item.id === vuelo.id) ?? vuelo;
    this.menuAccionesAbierto = true;
  }

  cerrarMenuAcciones(): void {
    this.menuAccionesAbierto = false;
    this.menuAccionesVuelo = null;
  }

  ejecutarEditarDesdeMenu(vuelo: Vuelo): void {
    this.cerrarMenuAcciones();
    this.iniciarEdicion(vuelo);
  }

  ejecutarAnularDesdeMenu(id: number): void {
    this.cerrarMenuAcciones();
    this.anularRegistro(id);
  }

  ejecutarEliminarDesdeMenu(id: number): void {
    this.cerrarMenuAcciones();
    this.eliminarRegistro(id);
  }

  toggleNuevoVuelo(): void {
    this.cerrarMenuAcciones();
    this.mostrarNuevoVuelo = !this.mostrarNuevoVuelo;
    this.errorNuevo = '';
  }

  obtenerListaPasajerosVuelo(vuelo: Vuelo): PasajeroDetalle[] {
    const cantidad = Math.max(1, Number(vuelo.asientosDisponibles) || 1);
    const normalizados = this.vuelosService.normalizarPasajeros(
      vuelo.pasajerosLista,
      cantidad,
      vuelo.codigoReserva || 'RES-1000',
      vuelo.telefonoContacto || 'Ecuador (593) 0991122334',
      vuelo.estadoCheckIn === 'Realizado',
    );

    return normalizados.map((p, idx) => ({
      ...p,
      nombreCompleto:
        p.nombreCompleto && !/^Pasajero \d+$/.test(p.nombreCompleto)
          ? p.nombreCompleto
          : idx === 0
            ? 'Carlos Pérez'
            : p.nombreCompleto,
      documentoIdentidad: p.documentoIdentidad || '0912345678',
      telefonoContacto: p.telefonoContacto || vuelo.telefonoContacto || 'Ecuador (593) 0991122334',
    }));
  }

  // --- DETALLE COMPLETO ---
  abrirDetalleVuelo(vuelo: Vuelo): void {
    this.cerrarMenuAcciones();
    const fresco = this.vuelos.find((v) => v.id === vuelo.id) ?? vuelo;
    this.vueloDetalle = fresco;
  }

  cerrarDetalleVuelo(): void {
    this.vueloDetalle = null;
  }

  // --- CHECK-IN Y BOLETOS ---
  puedeHacerCheckIn(vuelo: Vuelo): boolean {
    return vuelo.estado !== 'Anulado';
  }

  abrirCheckInVuelo(vuelo: Vuelo): void {
    this.cerrarMenuAcciones();
    if (!this.puedeHacerCheckIn(vuelo)) return;
    const fresco = this.vuelos.find((v) => v.id === vuelo.id) ?? vuelo;
    const pax = this.obtenerListaPasajerosVuelo(fresco).map((p) => ({ ...p }));

    this.vueloCheckIn = fresco;
    this.pasajerosCheckIn = pax;
    const yaMarcados = pax.filter((p) => !!p.checkInRealizado).map((p) => p.id);
    this.idsSeleccionadosCheckIn =
      yaMarcados.length > 0 ? yaMarcados : pax.map((p) => p.id);
    this.boletosGeneradosCheckIn = pax.filter((p) => !!p.checkInRealizado && !!p.codigoBoleto);
    this.errorCheckIn = '';
  }

  cerrarCheckInVuelo(): void {
    this.vueloCheckIn = null;
    this.pasajerosCheckIn = [];
    this.idsSeleccionadosCheckIn = [];
    this.boletosGeneradosCheckIn = [];
    this.errorCheckIn = '';
  }

  estaSeleccionadoCheckIn(id: string): boolean {
    return this.idsSeleccionadosCheckIn.includes(id);
  }

  togglePasajeroCheckIn(id: string): void {
    if (this.idsSeleccionadosCheckIn.includes(id)) {
      this.idsSeleccionadosCheckIn = this.idsSeleccionadosCheckIn.filter((item) => item !== id);
    } else {
      this.idsSeleccionadosCheckIn = [...this.idsSeleccionadosCheckIn, id];
    }
    this.errorCheckIn = '';
  }

  confirmarCheckInVuelo(): void {
    if (!this.vueloCheckIn) return;

    if (this.idsSeleccionadosCheckIn.length === 0) {
      this.errorCheckIn = 'Selecciona al menos un pasajero para realizar el check-in.';
      return;
    }

    for (let i = 0; i < this.pasajerosCheckIn.length; i++) {
      const p = this.pasajerosCheckIn[i];
      if (!p.nombreCompleto.trim()) {
        this.errorCheckIn = `Ingresa el nombre del Pasajero ${i + 1}.`;
        return;
      }
      if (!p.documentoIdentidad.trim()) {
        this.errorCheckIn = `Ingresa el documento del Pasajero ${i + 1}.`;
        return;
      }
    }

    const paxPreparados: PasajeroDetalle[] = this.pasajerosCheckIn.map((p) => ({
      ...p,
      checkInRealizado: this.idsSeleccionadosCheckIn.includes(p.id),
    }));

    const actualizado = this.vuelosService.completarCheckInVuelo(
      this.vueloCheckIn.id,
      paxPreparados,
    );

    if (actualizado) {
      this.vueloCheckIn = actualizado;
      this.pasajerosCheckIn = actualizado.pasajerosLista.map((p) => ({ ...p }));
      this.boletosGeneradosCheckIn = actualizado.pasajerosLista.filter(
        (p) => !!p.checkInRealizado && !!p.codigoBoleto,
      );
      this.mensajeAccionOk = `Check-in completado y boletos emitidos para ${actualizado.codigo} (${actualizado.codigoReserva}).`;
    }
  }

  // --- EDICIÓN DE PASAJEROS ---
  abrirEditorPasajeros(vuelo: Vuelo): void {
    this.cerrarMenuAcciones();
    const fresco = this.vuelos.find((v) => v.id === vuelo.id) ?? vuelo;
    this.vueloEditandoPasajeros = fresco;
    this.errorPasajerosEdicion = '';
    this.pasajerosEnEdicion = this.obtenerListaPasajerosVuelo(fresco).map((p) => ({ ...p }));
  }

  cerrarEditorPasajeros(): void {
    this.vueloEditandoPasajeros = null;
    this.pasajerosEnEdicion = [];
    this.errorPasajerosEdicion = '';
  }

  guardarCambiosPasajeros(): void {
    if (!this.vueloEditandoPasajeros) return;

    for (let i = 0; i < this.pasajerosEnEdicion.length; i++) {
      const pax = this.pasajerosEnEdicion[i];
      if (!pax.nombreCompleto.trim()) {
        this.errorPasajerosEdicion = `El Pasajero ${i + 1} debe tener nombre completo.`;
        return;
      }
      if (!pax.documentoIdentidad.trim()) {
        this.errorPasajerosEdicion = `El Pasajero ${i + 1} debe tener cédula o pasaporte.`;
        return;
      }
    }

    this.vuelosService.actualizarPasajerosVuelo(
      this.vueloEditandoPasajeros.id,
      this.pasajerosEnEdicion,
    );

    this.mensajeAccionOk = `Pasajeros actualizados en vuelo ${this.vueloEditandoPasajeros.codigo}.`;
    this.cerrarEditorPasajeros();
  }

  // --- TARIFAS, FILTROS Y CRUD DE VUELOS ---
  obtenerTarifaQuemada(
    origen: string,
    destino: string,
    idaYVuelta: boolean,
  ): number {
    const claveDirecta = `${origen}|${destino}`;
    const claveInversa = `${destino}|${origen}`;
    const entrada =
      TARIFAS_QUEMADAS_RUTAS[claveDirecta] ??
      TARIFAS_QUEMADAS_RUTAS[claveInversa] ?? {
        soloIda: 75,
        idaYVuelta: 138,
      };

    return idaYVuelta ? entrada.idaYVuelta : entrada.soloIda;
  }

  actualizarPrecioEdicion(): void {
    if (!this.vueloEnEdicion) return;
    this.errorEdicion = '';
    this.vueloEnEdicion.precio = this.obtenerTarifaQuemada(
      this.vueloEnEdicion.origen,
      this.vueloEnEdicion.destino,
      this.vueloEnEdicion.idaYVuelta,
    );
  }

  actualizarPrecioNuevoVuelo(): void {
    this.errorNuevo = '';
    this.nuevoVuelo.precio = this.obtenerTarifaQuemada(
      this.nuevoVuelo.origen,
      this.nuevoVuelo.destino,
      this.nuevoVuelo.tipoViaje === 'Ida y vuelta',
    );
  }

  cargarVuelos(): void {
    this.vuelos = this.vuelosService.obtenerVuelosActuales();
    this.aplicarFiltros();
  }

  aplicarFiltros(): void {
    this.vuelosFiltrados = this.vuelos.filter((v) => {
      const coincideOrigen = !this.filtroOrigen || v.origen === this.filtroOrigen;
      const coincideDestino = !this.filtroDestino || v.destino === this.filtroDestino;
      const coincideEstado = !this.filtroEstado || v.estado === this.filtroEstado;
      const coincideFecha = !this.filtroFecha || v.fecha === this.filtroFecha;
      return coincideOrigen && coincideDestino && coincideEstado && coincideFecha;
    });
  }

  limpiarFiltros(): void {
    this.filtroOrigen = '';
    this.filtroDestino = '';
    this.filtroEstado = '';
    this.filtroFecha = '';
    this.aplicarFiltros();
  }

  iniciarEdicion(vuelo: Vuelo): void {
    this.cerrarMenuAcciones();
    const registroFresco =
      this.vuelos.find((item) => item.id === vuelo.id) ?? vuelo;

    this.errorEdicion = '';
    this.vueloOriginal = { ...registroFresco };

    const fechaAjustada =
      registroFresco.fecha && registroFresco.fecha >= this.fechaMinimaMesActual
        ? registroFresco.fecha
        : this.fechaMinimaMesActual;
    const esIdaYVuelta = registroFresco.tipoViaje === 'Ida y vuelta';
    const precioQuemado = this.obtenerTarifaQuemada(
      registroFresco.origen,
      registroFresco.destino,
      esIdaYVuelta,
    );

    this.vueloEnEdicion = {
      ...registroFresco,
      fecha: fechaAjustada,
      idaYVuelta: esIdaYVuelta,
      fechaRegreso: esIdaYVuelta ? registroFresco.fechaRegreso || fechaAjustada : '',
      precio: precioQuemado,
    };
    this.editandoVuelo = true;
  }

  cambiarModalidadEdicion(esIdaYVuelta: boolean): void {
    if (!this.vueloEnEdicion) return;
    this.errorEdicion = '';
    this.vueloEnEdicion.idaYVuelta = esIdaYVuelta;
    this.vueloEnEdicion.tipoViaje = esIdaYVuelta ? 'Ida y vuelta' : 'Solo ida';

    if (!esIdaYVuelta) {
      this.vueloEnEdicion.fechaRegreso = '';
    } else if (!this.vueloEnEdicion.fechaRegreso && this.vueloEnEdicion.fecha) {
      this.vueloEnEdicion.fechaRegreso = this.vueloEnEdicion.fecha;
    }

    this.vueloEnEdicion.precio = this.obtenerTarifaQuemada(
      this.vueloEnEdicion.origen,
      this.vueloEnEdicion.destino,
      esIdaYVuelta,
    );
  }

  cancelarEdicion(): void {
    this.editandoVuelo = false;
    this.vueloOriginal = null;
    this.vueloEnEdicion = null;
    this.errorEdicion = '';
  }

  guardarEdicion(): void {
    if (!this.vueloEnEdicion || !this.vueloOriginal) return;

    if (this.vueloEnEdicion.origen === this.vueloEnEdicion.destino) {
      this.errorEdicion = 'El origen y el destino no pueden ser iguales.';
      return;
    }

    if (!this.vueloEnEdicion.fecha) {
      this.errorEdicion = 'Selecciona una fecha de salida válida.';
      return;
    }

    if (this.vueloEnEdicion.fecha < this.fechaMinimaMesActual) {
      this.errorEdicion = 'No puedes retroceder a un mes anterior al mes actual.';
      return;
    }

    if (this.vueloEnEdicion.idaYVuelta) {
      if (!this.vueloEnEdicion.fechaRegreso) {
        this.errorEdicion = 'Selecciona una fecha de regreso para el modo Ida y vuelta.';
        return;
      }
      if (this.vueloEnEdicion.fechaRegreso < this.vueloEnEdicion.fecha) {
        this.errorEdicion = 'La fecha de regreso no puede ser anterior a la salida.';
        return;
      }
    }

    const precioFinal = this.obtenerTarifaQuemada(
      this.vueloEnEdicion.origen,
      this.vueloEnEdicion.destino,
      this.vueloEnEdicion.idaYVuelta,
    );

    const registroActual =
      this.vuelos.find((item) => item.id === this.vueloOriginal!.id) ??
      this.vueloOriginal;

    const vueloActualizado: Vuelo = {
      ...registroActual,
      origen: this.vueloEnEdicion.origen,
      destino: this.vueloEnEdicion.destino,
      fecha: this.vueloEnEdicion.fecha,
      fechaRegreso: this.vueloEnEdicion.idaYVuelta
        ? this.vueloEnEdicion.fechaRegreso
        : undefined,
      tipoViaje: this.vueloEnEdicion.idaYVuelta ? 'Ida y vuelta' : 'Solo ida',
      precio: precioFinal,
      estado: registroActual.estado,
      estadoCheckIn: registroActual.estadoCheckIn,
      asientosDisponibles: registroActual.asientosDisponibles,
    };

    this.vuelosService.actualizarVuelo(vueloActualizado);
    this.mensajeAccionOk = `Vuelo ${vueloActualizado.codigo} actualizado correctamente.`;
    this.cargarVuelos();
    this.cancelarEdicion();
  }

  crearVuelo(): void {
    this.errorNuevo = '';
    const codigoLimpio = this.nuevoVuelo.codigo.trim().toUpperCase();

    if (!codigoLimpio) {
      this.errorNuevo = 'Ingresa un código de vuelo (ej. AT-505).';
      return;
    }
    if (this.nuevoVuelo.origen === this.nuevoVuelo.destino) {
      this.errorNuevo = 'El origen y el destino no pueden ser iguales.';
      return;
    }
    if (!this.nuevoVuelo.fecha || this.nuevoVuelo.fecha < this.fechaMinimaMesActual) {
      this.errorNuevo = 'Selecciona una fecha dentro del mes actual o posterior.';
      return;
    }
    if (this.nuevoVuelo.tipoViaje === 'Ida y vuelta') {
      if (
        !this.nuevoVuelo.fechaRegreso ||
        this.nuevoVuelo.fechaRegreso < this.nuevoVuelo.fecha
      ) {
        this.errorNuevo =
          'Selecciona una fecha de regreso válida igual o posterior a la salida.';
        return;
      }
    }

    const asientos = Math.max(0, Number(this.nuevoVuelo.asientosDisponibles) || 0);
    const precioQuemado = this.obtenerTarifaQuemada(
      this.nuevoVuelo.origen,
      this.nuevoVuelo.destino,
      this.nuevoVuelo.tipoViaje === 'Ida y vuelta',
    );

    this.vuelosService.agregarVuelo({
      codigo: codigoLimpio,
      origen: this.nuevoVuelo.origen,
      destino: this.nuevoVuelo.destino,
      fecha: this.nuevoVuelo.fecha,
      fechaRegreso:
        this.nuevoVuelo.tipoViaje === 'Ida y vuelta'
          ? this.nuevoVuelo.fechaRegreso
          : undefined,
      tipoViaje: this.nuevoVuelo.tipoViaje,
      precio: precioQuemado,
      asientosDisponibles: asientos,
    });

    this.mensajeAccionOk = `Vuelo ${codigoLimpio} registrado en Mis vuelos.`;
    this.cargarVuelos();
    this.mostrarNuevoVuelo = false;
    this.nuevoVuelo.codigo = '';
  }

  anularRegistro(id: number): void {
    this.cerrarMenuAcciones();
    this.vuelosService.anularVuelo(id);
    this.cargarVuelos();

    if (this.vueloEnEdicion && this.vueloEnEdicion.id === id) {
      this.vueloEnEdicion.estado = 'Anulado';
      if (this.vueloOriginal) {
        this.vueloOriginal.estado = 'Anulado';
      }
    }
  }

  eliminarRegistro(id: number): void {
    this.cerrarMenuAcciones();
    if (this.vueloEnEdicion && this.vueloEnEdicion.id === id) {
      this.cancelarEdicion();
    }
    if (this.vueloDetalle && this.vueloDetalle.id === id) {
      this.cerrarDetalleVuelo();
    }
    this.vuelosService.eliminarVuelo(id);
    this.cargarVuelos();
  }

  volverAlPanel(): void {
    this.cerrarMenuAcciones();
    this.volver.emit();
  }
}