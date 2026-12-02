import { Component, Input, Output, EventEmitter, Optional } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { VuelosService } from '../vuelos.service';
import { UsuarioService } from '../usuario.service';

export interface PasajeroOfertaRegistro {
  nombreCompleto: string;
  documentoIdentidad: string;
}

export interface OfertaVuelo {
  id: number;
  titulo: string;
  aerolinea: string;
  codigoVuelo: string;
  origen: string;
  destino: string;
  ruta: string;
  modalidad: 'Solo ida' | 'Ida y vuelta';
  cantidadPasajeros: number;
  fechaSalida: string;
  fechaRegreso?: string;
  horarioSalida: string;
  horarioLlegada: string;
  equipaje: string;
  descuentoPorc: number;
  precioBase: number;
  codigoOferta: string;
  condiciones: string[];
  vigencia: string;
}

@Component({
  selector: 'app-ofertas',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './ofertas.component.html',
  styleUrls: ['./ofertas.component.css'],
})
export class OfertasComponent {
  @Input() modoInicioInvitado: boolean = false;
  @Output() volver = new EventEmitter<void>();
  @Output() solicitarInicioSesion = new EventEmitter<void>();

  ofertas: OfertaVuelo[] = [
    {
      id: 1,
      titulo: 'Escapada Costa y Sierra',
      aerolinea: 'AeroTravel Express',
      codigoVuelo: 'AT-210',
      origen: 'Quito (UIO)',
      destino: 'Guayaquil (GYE)',
      ruta: 'Quito (UIO) ↔ Guayaquil (GYE)',
      modalidad: 'Ida y vuelta',
      cantidadPasajeros: 1,
      fechaSalida: '2026-12-08',
      fechaRegreso: '2026-12-12',
      horarioSalida: '07:30',
      horarioLlegada: '08:25',
      equipaje: '1 artículo personal + 1 equipaje de mano (10 kg)',
      descuentoPorc: 15,
      precioBase: 124,
      codigoOferta: 'ECU15GYE',
      vigencia: 'Válido del 08/12/2026 al 12/12/2026',
      condiciones: [
        'Oferta válida exclusivamente para 1 pasajero.',
        'Tarifa promocional sujeta a disponibilidad de cupos y válida en las fechas indicadas.',
        'Cambios de fecha sujetos a diferencia tarifaria antes de la salida.',
      ],
    },
    {
      id: 2,
      titulo: 'Ruta Insular en Pareja / Dúo',
      aerolinea: 'Galápagos Wing Express',
      codigoVuelo: 'GW-408',
      origen: 'Guayaquil (GYE)',
      destino: 'Baltra - Galápagos (GPS)',
      ruta: 'Guayaquil (GYE) ↔ Baltra - Galápagos (GPS)',
      modalidad: 'Ida y vuelta',
      cantidadPasajeros: 2,
      fechaSalida: '2026-12-14',
      fechaRegreso: '2026-12-19',
      horarioSalida: '09:15',
      horarioLlegada: '11:10',
      equipaje: '1 artículo personal + 1 equipaje de mano (10 kg) por pasajero',
      descuentoPorc: 12,
      precioBase: 298,
      codigoOferta: 'GAL2X12',
      vigencia: 'Válido del 14/12/2026 al 19/12/2026 (2 pasajeros)',
      condiciones: [
        'Oferta fija para 2 pasajeros en el mismo itinerario de ida y vuelta.',
        'Debe registrarse el nombre completo y documento de identidad de ambos pasajeros.',
        'No incluye tasa de ingreso al Parque Nacional Galápagos ni tarjeta TCT.',
      ],
    },
    {
      id: 3,
      titulo: 'Conexión Austral Express',
      aerolinea: 'AndesCóndor Air',
      codigoVuelo: 'AC-119',
      origen: 'Quito (UIO)',
      destino: 'Cuenca (CUE)',
      ruta: 'Quito (UIO) → Cuenca (CUE)',
      modalidad: 'Solo ida',
      cantidadPasajeros: 1,
      fechaSalida: '2026-12-16',
      horarioSalida: '14:00',
      horarioLlegada: '14:55',
      equipaje: '1 artículo personal + 1 equipaje de mano (10 kg)',
      descuentoPorc: 20,
      precioBase: 108,
      codigoOferta: 'CUE20UIO',
      vigencia: 'Válido el 16/12/2026 (Solo ida • 1 pasajero)',
      condiciones: [
        'Oferta válida exclusivamente para 1 pasajero en modalidad Solo ida.',
        'No incluye regreso; se aplica el 20% directo sobre la tarifa base.',
        'Check-in disponible desde 48 horas antes de la salida.',
      ],
    },
  ];

  ofertaSeleccionada: OfertaVuelo | null = null;
  modalConfirmacionAbierto: boolean = false;
  pasajerosRegistro: PasajeroOfertaRegistro[] = [];
  aceptaCondicionesModal: boolean = false;
  errorConfirmacion: string = '';
  mensajeConfirmacionExito: string = '';
  private nombreUsuarioActual: string = 'Carlos Pérez';

  constructor(
    @Optional() private vuelosService: VuelosService | null,
    @Optional() private usuarioService: UsuarioService | null,
  ) {
    if (this.usuarioService?.nombreUsuario$) {
      this.usuarioService.nombreUsuario$.subscribe((nombre) => {
        if (nombre) {
          this.nombreUsuarioActual = nombre;
        }
      });
    }
  }

  calcularPrecioUnitarioFinal(oferta: OfertaVuelo): number {
    return Number((oferta.precioBase * (1 - oferta.descuentoPorc / 100)).toFixed(2));
  }

  calcularTotalConfirmacion(): number {
    if (!this.ofertaSeleccionada) return 0;
    const totalUnitario = this.calcularPrecioUnitarioFinal(this.ofertaSeleccionada);
    return Number((totalUnitario * this.ofertaSeleccionada.cantidadPasajeros).toFixed(2));
  }

  abrirModalConfirmacion(oferta: OfertaVuelo): void {
    this.ofertaSeleccionada = oferta;
    this.pasajerosRegistro = Array.from({ length: oferta.cantidadPasajeros }, (_, index) => ({
      nombreCompleto: !this.modoInicioInvitado && index === 0 ? this.nombreUsuarioActual : '',
      documentoIdentidad: '',
    }));
    this.aceptaCondicionesModal = false;
    this.errorConfirmacion = '';
    this.modalConfirmacionAbierto = true;
  }

  cerrarModalConfirmacion(): void {
    this.modalConfirmacionAbierto = false;
    this.ofertaSeleccionada = null;
    this.pasajerosRegistro = [];
    this.aceptaCondicionesModal = false;
    this.errorConfirmacion = '';
  }

  confirmarAprovecharOferta(): void {
    if (!this.ofertaSeleccionada) return;

    for (let i = 0; i < this.pasajerosRegistro.length; i++) {
      const pax = this.pasajerosRegistro[i];
      if (!pax.nombreCompleto.trim()) {
        this.errorConfirmacion = `Ingresa el nombre completo del Pasajero ${i + 1}.`;
        return;
      }
      if (!pax.documentoIdentidad.trim()) {
        this.errorConfirmacion = `Ingresa el documento de identidad del Pasajero ${i + 1}.`;
        return;
      }
    }

    if (!this.aceptaCondicionesModal) {
      this.errorConfirmacion = 'Debes marcar que aceptas las condiciones de esta oferta para continuar.';
      return;
    }

    if (this.modoInicioInvitado) {
      this.cerrarModalConfirmacion();
      this.solicitarInicioSesion.emit();
      return;
    }

    const oferta = this.ofertaSeleccionada;
    const paxTotal = oferta.cantidadPasajeros;
    const totalUsd = this.calcularTotalConfirmacion();
    const precioUnitario = this.calcularPrecioUnitarioFinal(oferta);
    const resumenPasajeros = this.pasajerosRegistro
      .map((p) => `${p.nombreCompleto.trim()} (${p.documentoIdentidad.trim()})`)
      .join(', ');

    const servicioConReservas = this.vuelosService as (VuelosService & {
      crearReservaDesdeBusqueda?: (payload: Record<string, unknown>) => { codigoReserva?: string };
    }) | null;

    let codigoGenerado = oferta.codigoOferta;
    if (servicioConReservas && typeof servicioConReservas.crearReservaDesdeBusqueda === 'function') {
      const creada = servicioConReservas.crearReservaDesdeBusqueda({
        codigoVuelo: oferta.codigoVuelo,
        aerolinea: oferta.aerolinea,
        origen: oferta.origen,
        destino: oferta.destino,
        fecha: oferta.fechaSalida,
        fechaRegreso: oferta.modalidad === 'Ida y vuelta' ? oferta.fechaRegreso : undefined,
        tipoViaje: oferta.modalidad,
        precioPorPersona: precioUnitario,
        pasajeros: paxTotal,
        totalUsd,
        nombrePasajero: resumenPasajeros,
      });
      if (creada?.codigoReserva) {
        codigoGenerado = creada.codigoReserva;
      }
    }

    this.mensajeConfirmacionExito =
      `Oferta ${oferta.codigoOferta} confirmada para ${paxTotal} ${paxTotal === 1 ? 'pasajero' : 'pasajeros'} (${resumenPasajeros}) • Total: $${totalUsd.toFixed(2)} USD • Ref: ${codigoGenerado}.`;

    this.cerrarModalConfirmacion();
  }

  regresar(): void {
    this.volver.emit();
  }
}

export type { OfertaVuelo as PromocionVuelo };
export { OfertasComponent as PromocionesComponent };