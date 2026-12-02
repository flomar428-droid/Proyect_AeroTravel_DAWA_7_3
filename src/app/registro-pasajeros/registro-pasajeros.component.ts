import { Component, Input, Output, EventEmitter, OnInit, OnChanges, SimpleChanges } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import {
  PasajeroDetalle,
  TitularReservaInfo,
  TipoViaje,
  OpcionVueloDisponible,
} from '../vuelos.service';

export interface ContextoRegistroPasajeros {
  opcion: OpcionVueloDisponible;
  origen: string;
  destino: string;
  fecha: string;
  fechaRegreso?: string;
  tipoViaje: TipoViaje;
  cantidad: number;
  origenVista: 'inicio' | 'principal';
}

export interface ResultadoRegistroPasajeros {
  ctx: ContextoRegistroPasajeros;
  pasajeros: PasajeroDetalle[];
  titularReserva: TitularReservaInfo;
}

@Component({
  selector: 'app-registro-pasajeros',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './registro-pasajeros.component.html',
  styleUrls: ['./registro-pasajeros.component.css'],
})
export class RegistroPasajerosComponent implements OnInit, OnChanges {
  @Input() contexto: ContextoRegistroPasajeros | null = null;
  @Input() nombreUsuarioDefecto: string = 'Carlos Pérez';
  @Input() prellenarPrimerPasajero: boolean = false;

  @Output() cancelar = new EventEmitter<void>();
  @Output() confirmarReserva = new EventEmitter<ResultadoRegistroPasajeros>();

  pasajerosForm: PasajeroDetalle[] = [];
  errorMensaje: string = '';

  titularPasajeroIdx: number = 0;
  titularPrefijo: string = 'Ecuador (593)';
  titularTelefono: string = '';
  titularCorreo: string = '';
  aceptaTratamientoDatos: boolean = false;
  aceptaPromocionesDatos: boolean = false;

  readonly prefijosTelefonicos: string[] = [
    'Ecuador (593)',
    'Estados Unidos (1)',
    'Colombia (57)',
    'Perú (51)',
    'España (34)',
  ];

  readonly opcionesGenero: string[] = [
    'Sin especificar',
    'Femenino',
    'Masculino',
  ];

  readonly diasNacimiento: number[] = Array.from({ length: 31 }, (_, i) => i + 1);
  readonly mesesNacimiento: { valor: string; etiqueta: string }[] = [
    { valor: '01', etiqueta: 'Enero' },
    { valor: '02', etiqueta: 'Febrero' },
    { valor: '03', etiqueta: 'Marzo' },
    { valor: '04', etiqueta: 'Abril' },
    { valor: '05', etiqueta: 'Mayo' },
    { valor: '06', etiqueta: 'Junio' },
    { valor: '07', etiqueta: 'Julio' },
    { valor: '08', etiqueta: 'Agosto' },
    { valor: '09', etiqueta: 'Septiembre' },
    { valor: '10', etiqueta: 'Octubre' },
    { valor: '11', etiqueta: 'Noviembre' },
    { valor: '12', etiqueta: 'Diciembre' },
  ];
  readonly aniosNacimiento: number[] = Array.from({ length: 90 }, (_, i) => 2024 - i);

  nacimientoDiaPorPax: Record<string, string> = {};
  nacimientoMesPorPax: Record<string, string> = {};
  nacimientoAnioPorPax: Record<string, string> = {};
  mostrarViajeroFrecuentePorPax: Record<string, boolean> = {};

  ngOnInit(): void {
    this.inicializarFormulario();
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['contexto'] && this.contexto) {
      this.inicializarFormulario();
    }
  }

  private inicializarFormulario(): void {
    const cantidad = Math.max(1, Number(this.contexto?.cantidad) || 1);
    this.errorMensaje = '';
    this.titularPasajeroIdx = 0;
    this.titularPrefijo = 'Ecuador (593)';
    this.titularTelefono = '';
    this.titularCorreo = '';
    this.aceptaTratamientoDatos = false;
    this.aceptaPromocionesDatos = false;
    this.nacimientoDiaPorPax = {};
    this.nacimientoMesPorPax = {};
    this.nacimientoAnioPorPax = {};
    this.mostrarViajeroFrecuentePorPax = {};

    const partesNombre = (this.nombreUsuarioDefecto || 'Carlos Pérez').trim().split(/\s+/);
    const nomDef = partesNombre[0] || 'Carlos';
    const apeDef = partesNombre.slice(1).join(' ') || 'Pérez';

    this.pasajerosForm = Array.from({ length: cantidad }, (_, idx) => {
      const id = `pax-pag-${Date.now()}-${idx + 1}`;
      this.nacimientoDiaPorPax[id] = '15';
      this.nacimientoMesPorPax[id] = '06';
      this.nacimientoAnioPorPax[id] = '1998';
      this.mostrarViajeroFrecuentePorPax[id] = false;

      const usarDef = this.prellenarPrimerPasajero && idx === 0;
      const nombres = usarDef ? nomDef : '';
      const apellidos = usarDef ? apeDef : '';

      return {
        id,
        nombreCompleto: `${nombres} ${apellidos}`.trim(),
        nombres,
        apellidos,
        genero: 'Sin especificar',
        fechaNacimiento: '1998-06-15',
        nacionalidad: 'Ecuador',
        documentoIdentidad: '',
        telefonoContacto: '',
        viajeroFrecuentePrograma: 'AeroTravel Miles',
        viajeroFrecuenteNumero: '',
        asistenciaEspecial: false,
        asiento: `${10 + idx}${String.fromCharCode(65 + (idx % 4))}`,
        checkInRealizado: false,
        codigoBoleto: '',
      };
    });
  }

  actualizarFechaNacimientoPax(pax: PasajeroDetalle): void {
    const d = this.nacimientoDiaPorPax[pax.id] || '01';
    const m = this.nacimientoMesPorPax[pax.id] || '01';
    const a = this.nacimientoAnioPorPax[pax.id] || '2000';
    pax.fechaNacimiento = `${a}-${m}-${String(d).padStart(2, '0')}`;
  }

  guardar(): void {
    if (!this.contexto) return;

    if (!this.titularTelefono.trim()) {
      this.errorMensaje = 'Ingresa el teléfono móvil del titular de la reserva.';
      return;
    }
    if (!this.titularCorreo.trim() || !this.titularCorreo.includes('@')) {
      this.errorMensaje = 'Ingresa un correo electrónico válido para el titular de la reserva.';
      return;
    }
    if (!this.aceptaTratamientoDatos) {
      this.errorMensaje = 'Debes aceptar el tratamiento de datos personales (obligatorio).';
      return;
    }

    for (let i = 0; i < this.pasajerosForm.length; i++) {
      const p = this.pasajerosForm[i];
      this.actualizarFechaNacimientoPax(p);
      const nom = (p.nombres || '').trim();
      const ape = (p.apellidos || '').trim();
      const combinado = `${nom} ${ape}`.trim() || (p.nombreCompleto || '').trim();

      if (!nom || !ape) {
        this.errorMensaje = `Completa Nombre(s) y Apellido(s) del Pasajero ${i + 1}.`;
        return;
      }
      if (!p.documentoIdentidad.trim()) {
        this.errorMensaje = `Ingresa la cédula o pasaporte del Pasajero ${i + 1}.`;
        return;
      }
      p.nombreCompleto = combinado;
      p.telefonoContacto = `${this.titularPrefijo} ${this.titularTelefono.trim()}`;
    }

    const paxTitular =
      this.pasajerosForm[this.titularPasajeroIdx] || this.pasajerosForm[0];

    const titularReserva: TitularReservaInfo = {
      nombreCompleto: paxTitular?.nombreCompleto || this.nombreUsuarioDefecto || 'Pasajero Titular',
      prefijoPais: this.titularPrefijo,
      telefonoMovil: this.titularTelefono.trim(),
      correoElectronico: this.titularCorreo.trim(),
      aceptaDatosPersonales: this.aceptaTratamientoDatos,
      aceptaPromociones: this.aceptaPromocionesDatos,
    };

    this.errorMensaje = '';
    this.confirmarReserva.emit({
      ctx: this.contexto,
      pasajeros: this.pasajerosForm.map((p) => ({ ...p })),
      titularReserva,
    });
  }
}