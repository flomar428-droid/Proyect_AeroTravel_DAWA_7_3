import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';

export type EstadoVuelo = 'Reservado' | 'Realizado' | 'Anulado';
export type EstadoCheckIn = 'Pendiente' | 'Realizado';
export type TipoViaje = 'Solo ida' | 'Ida y vuelta';
export type ClaseCabina = 'Economica' | 'Ejecutiva';

export interface TitularReservaInfo {
  nombreCompleto: string;
  prefijoPais: string;
  telefonoMovil: string;
  correoElectronico: string;
  aceptaDatosPersonales: boolean;
  aceptaPromociones: boolean;
}

export interface PasajeroDetalle {
  id: string;
  nombreCompleto: string;
  nombres?: string;
  apellidos?: string;
  genero?: string;
  fechaNacimiento?: string;
  nacionalidad?: string;
  documentoIdentidad: string;
  telefonoContacto?: string;
  viajeroFrecuentePrograma?: string;
  viajeroFrecuenteNumero?: string;
  asistenciaEspecial?: boolean;
  asiento?: string;
  checkInRealizado?: boolean;
  codigoBoleto?: string;
}

export interface Vuelo {
  id: number;
  codigo: string;
  codigoReserva: string;
  aerolinea: string;
  origen: string;
  destino: string;
  fecha: string;
  fechaRegreso?: string;
  tipoViaje: TipoViaje;
  precio: number;
  asientosDisponibles: number;
  estado: EstadoVuelo;
  estadoCheckIn: EstadoCheckIn;
  telefonoContacto: string;
  correoContacto?: string;
  titularReserva?: TitularReservaInfo;
  motivoCorreccion?: string;
  pasajerosLista: PasajeroDetalle[];
}

export interface DiaCalendarioMes {
  fecha: string;
  diaNumero: number;
  precio: number;
  nivelPrecio: 'bajo' | 'medio' | 'alto';
}

export interface OpcionVueloDisponible {
  id: string;
  codigoVuelo: string;
  aerolinea: string;
  horaSalida: string;
  horaLlegada: string;
  franjaHoraria: string;
  equipajeIncluido: string;
  etiquetaTarifa: string;
  asientosDisponibles: number;
  precioPorPersona: number;
  precioTotalGrupo: number;
  fecha: string;
  fechaRegreso?: string;
  tipoViaje: TipoViaje;
  clase: ClaseCabina;
}

export interface CrearReservaPayload {
  codigoVuelo: string;
  aerolinea: string;
  origen: string;
  destino: string;
  fecha: string;
  fechaRegreso?: string;
  tipoViaje: TipoViaje;
  precioPorPersona: number;
  pasajeros: number;
  totalUsd: number;
  nombrePasajero: string;
  documentoIdentidad?: string;
  telefonoContacto?: string;
  correoContacto?: string;
  titularReserva?: TitularReservaInfo;
  pasajerosLista?: PasajeroDetalle[];
}

@Injectable({
  providedIn: 'root',
})
export class VuelosService {
  private readonly storageKey = 'aerotravel_vuelos_v1';

  readonly destinosNacionalesEcuador: string[] = [
    'Quito (UIO)',
    'Guayaquil (GYE)',
    'Cuenca (CUE)',
    'Baltra - Galápagos (GPS)',
    'San Cristóbal - Galápagos (SCY)',
    'Manta (MEC)',
    'Esmeraldas (ESM)',
    'Loja (LOH)',
    'El Coca (OCC)',
    'Lago Agrio (LGQ)',
    'Salinas (SNC)',
    'Santa Rosa (ETR)',
  ];

  private readonly vuelosIniciales: Vuelo[] = [
    {
      id: 1,
      codigo: 'AT-104',
      codigoReserva: 'RES-7841',
      aerolinea: 'AeroTravel Ecuador',
      origen: 'Quito (UIO)',
      destino: 'Guayaquil (GYE)',
      fecha: '2026-11-18',
      tipoViaje: 'Solo ida',
      precio: 84.5,
      asientosDisponibles: 1,
      estado: 'Reservado',
      estadoCheckIn: 'Pendiente',
      telefonoContacto: 'Ecuador (593) 0998123456',
      correoContacto: 'carlos.perez@ejemplo.com',
      pasajerosLista: [
        {
          id: 'pax-104-1',
          nombreCompleto: 'Carlos Pérez',
          nombres: 'Carlos',
          apellidos: 'Pérez',
          nacionalidad: 'Ecuador',
          documentoIdentidad: '0918273645',
          telefonoContacto: 'Ecuador (593) 0998123456',
          asiento: '12A',
          checkInRealizado: false,
          codigoBoleto: '',
        },
      ],
    },
    {
      id: 2,
      codigo: 'AT-219',
      codigoReserva: 'RES-7892',
      aerolinea: 'AeroTravel Ecuador',
      origen: 'Guayaquil (GYE)',
      destino: 'Baltra - Galápagos (GPS)',
      fecha: '2026-11-24',
      fechaRegreso: '2026-11-29',
      tipoViaje: 'Ida y vuelta',
      precio: 340.0,
      asientosDisponibles: 2,
      estado: 'Reservado',
      estadoCheckIn: 'Pendiente',
      telefonoContacto: 'Ecuador (593) 0987654321',
      correoContacto: 'maria.gomez@ejemplo.com',
      pasajerosLista: [
        {
          id: 'pax-219-1',
          nombreCompleto: 'María Gómez',
          nombres: 'María',
          apellidos: 'Gómez',
          nacionalidad: 'Ecuador',
          documentoIdentidad: '1714567890',
          telefonoContacto: 'Ecuador (593) 0987654321',
          asiento: '08C',
          checkInRealizado: false,
          codigoBoleto: '',
        },
        {
          id: 'pax-219-2',
          nombreCompleto: 'Luis Gómez',
          nombres: 'Luis',
          apellidos: 'Gómez',
          nacionalidad: 'Ecuador',
          documentoIdentidad: '1714567891',
          telefonoContacto: 'Ecuador (593) 0987654321',
          asiento: '08D',
          checkInRealizado: false,
          codigoBoleto: '',
        },
      ],
    },
    {
      id: 3,
      codigo: 'AT-305',
      codigoReserva: 'RES-7910',
      aerolinea: 'AeroTravel Ecuador',
      origen: 'Quito (UIO)',
      destino: 'Cuenca (CUE)',
      fecha: '2026-10-12',
      tipoViaje: 'Solo ida',
      precio: 72.0,
      asientosDisponibles: 1,
      estado: 'Realizado',
      estadoCheckIn: 'Realizado',
      telefonoContacto: 'Ecuador (593) 0991122334',
      correoContacto: 'andrea.ruiz@ejemplo.com',
      pasajerosLista: [
        {
          id: 'pax-305-1',
          nombreCompleto: 'Andrea Ruiz',
          nombres: 'Andrea',
          apellidos: 'Ruiz',
          nacionalidad: 'Ecuador',
          documentoIdentidad: '0104567892',
          telefonoContacto: 'Ecuador (593) 0991122334',
          asiento: '15B',
          checkInRealizado: true,
          codigoBoleto: 'BOL-RES7910-01',
        },
      ],
    },
  ];

  private vuelosSubject: BehaviorSubject<Vuelo[]>;
  public vuelos$: Observable<Vuelo[]>;

  constructor() {
    const cargados = this.cargarDesdeStorage();
    this.vuelosSubject = new BehaviorSubject<Vuelo[]>(cargados);
    this.vuelos$ = this.vuelosSubject.asObservable();
  }

  private cargarDesdeStorage(): Vuelo[] {
    try {
      const raw = localStorage.getItem(this.storageKey);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed) && parsed.length > 0) {
          return parsed.map((v) => this.normalizarVuelo(v));
        }
      }
    } catch {
      // Ignorar errores de almacenamiento local
    }
    const iniciales = this.clonarVuelos(this.vuelosIniciales);
    this.guardarEnStorage(iniciales);
    return iniciales;
  }

  private guardarEnStorage(lista: Vuelo[]): void {
    try {
      localStorage.setItem(this.storageKey, JSON.stringify(lista));
    } catch {
      // Ignorar errores de cuota o acceso
    }
  }

  private clonarVuelos(lista: Vuelo[]): Vuelo[] {
    return lista.map((v) => ({
      ...v,
      titularReserva: v.titularReserva ? { ...v.titularReserva } : undefined,
      pasajerosLista: Array.isArray(v.pasajerosLista)
        ? v.pasajerosLista.map((p) => ({ ...p }))
        : [],
    }));
  }

  normalizarPasajeros(
    rawLista: any,
    cantidadEsperada: number,
    codigoReserva: string,
    telefonoDef: string,
    checkInPorDefecto: boolean = false,
  ): PasajeroDetalle[] {
    const cantidad = Math.max(1, Number(cantidadEsperada) || 1);
    const listaBase = Array.isArray(rawLista) ? rawLista : [];

    const resultado: PasajeroDetalle[] = listaBase.map((p: any, idx: number) => {
      const nombreFull = (
        p?.nombreCompleto ||
        `${p?.nombres || ''} ${p?.apellidos || ''}` ||
        `Pasajero ${idx + 1}`
      ).trim();
      const partes = nombreFull.split(/\s+/);
      const hecho = Boolean(p?.checkInRealizado) || checkInPorDefecto;

      return {
        id: p?.id || `pax-${Date.now()}-${idx + 1}`,
        nombreCompleto: nombreFull,
        nombres: p?.nombres ?? partes[0] ?? '',
        apellidos: p?.apellidos ?? partes.slice(1).join(' ') ?? '',
        genero: p?.genero || 'Sin especificar',
        fechaNacimiento: p?.fechaNacimiento || '1998-06-15',
        nacionalidad: p?.nacionalidad || 'Ecuador',
        documentoIdentidad: (p?.documentoIdentidad || '0912345678').trim(),
        telefonoContacto: (p?.telefonoContacto || telefonoDef).trim(),
        viajeroFrecuentePrograma: p?.viajeroFrecuentePrograma || 'AeroTravel Miles',
        viajeroFrecuenteNumero: p?.viajeroFrecuenteNumero || '',
        asistenciaEspecial: Boolean(p?.asistenciaEspecial),
        asiento: p?.asiento || `${10 + idx}${String.fromCharCode(65 + (idx % 4))}`,
        checkInRealizado: hecho,
        codigoBoleto: hecho
          ? p?.codigoBoleto || `BOL-${codigoReserva.replace(/[^A-Za-z0-9]/g, '')}-0${idx + 1}`
          : p?.codigoBoleto || '',
      };
    });

    while (resultado.length < cantidad) {
      const idx = resultado.length;
      resultado.push({
        id: `pax-${Date.now()}-${idx + 1}`,
        nombreCompleto: `Pasajero ${idx + 1}`,
        nombres: `Pasajero`,
        apellidos: `${idx + 1}`,
        genero: 'Sin especificar',
        fechaNacimiento: '1998-06-15',
        nacionalidad: 'Ecuador',
        documentoIdentidad: '0912345678',
        telefonoContacto: telefonoDef,
        viajeroFrecuentePrograma: 'AeroTravel Miles',
        viajeroFrecuenteNumero: '',
        asistenciaEspecial: false,
        asiento: `${10 + idx}${String.fromCharCode(65 + (idx % 4))}`,
        checkInRealizado: checkInPorDefecto,
        codigoBoleto: checkInPorDefecto
          ? `BOL-${codigoReserva.replace(/[^A-Za-z0-9]/g, '')}-0${idx + 1}`
          : '',
      });
    }

    return resultado;
  }

  private normalizarVuelo(raw: any): Vuelo {
    const tipoViaje: TipoViaje =
      raw?.tipoViaje === 'Ida y vuelta' ? 'Ida y vuelta' : 'Solo ida';
    const estado: EstadoVuelo =
      raw?.estado === 'Realizado' || raw?.estado === 'Anulado'
        ? raw.estado
        : 'Reservado';
    const estadoCheckIn: EstadoCheckIn =
      raw?.estadoCheckIn === 'Realizado' ? 'Realizado' : 'Pendiente';

    const codigoReserva = raw?.codigoReserva || 'RES-1000';
    const telefonoDef = raw?.telefonoContacto || 'Ecuador (593) 0991122334';
    const cantidad = Math.max(1, Number(raw?.asientosDisponibles) || 1);

    const lista = this.normalizarPasajeros(
      raw?.pasajerosLista,
      cantidad,
      codigoReserva,
      telefonoDef,
      estadoCheckIn === 'Realizado',
    );

    return {
      id: Number(raw?.id) || Date.now(),
      codigo: raw?.codigo || 'AT-100',
      codigoReserva,
      aerolinea: raw?.aerolinea || 'AeroTravel Ecuador',
      origen: raw?.origen || 'Quito (UIO)',
      destino: raw?.destino || 'Guayaquil (GYE)',
      fecha: raw?.fecha || '2026-11-18',
      fechaRegreso: tipoViaje === 'Ida y vuelta' ? raw?.fechaRegreso || '' : undefined,
      tipoViaje,
      precio: Number(raw?.precio) || 0,
      asientosDisponibles: Math.max(1, lista.length),
      estado,
      estadoCheckIn,
      telefonoContacto: telefonoDef,
      correoContacto: raw?.correoContacto || '',
      titularReserva: raw?.titularReserva ? { ...raw.titularReserva } : undefined,
      motivoCorreccion: raw?.motivoCorreccion || '',
      pasajerosLista: lista,
    };
  }

  obtenerVuelosActuales(): Vuelo[] {
    return this.clonarVuelos(this.vuelosSubject.value);
  }

  private actualizarLista(nuevaLista: Vuelo[]): void {
    const normalizada = nuevaLista.map((v) => this.normalizarVuelo(v));
    this.guardarEnStorage(normalizada);
    this.vuelosSubject.next(this.clonarVuelos(normalizada));
  }

  agregarVuelo(nuevo: Partial<Vuelo> & Pick<Vuelo, 'codigo' | 'origen' | 'destino' | 'fecha' | 'tipoViaje' | 'precio' | 'asientosDisponibles'>): Vuelo {
    const actual = this.obtenerVuelosActuales();
    const maxId = actual.reduce((max, item) => (item.id > max ? item.id : max), 0);
    const codigoReserva =
      nuevo.codigoReserva || `RES-${Math.floor(1000 + Math.random() * 9000)}`;
    const telefonoDef = nuevo.telefonoContacto || 'Ecuador (593) 0991122334';

    const creado = this.normalizarVuelo({
      ...nuevo,
      id: maxId + 1,
      codigoReserva,
      aerolinea: nuevo.aerolinea || 'AeroTravel Ecuador',
      estado: nuevo.estado || 'Reservado',
      estadoCheckIn: nuevo.estadoCheckIn || 'Pendiente',
      telefonoContacto: telefonoDef,
      pasajerosLista:
        nuevo.pasajerosLista && nuevo.pasajerosLista.length > 0
          ? nuevo.pasajerosLista
          : this.normalizarPasajeros(
              [],
              nuevo.asientosDisponibles,
              codigoReserva,
              telefonoDef,
              false,
            ),
    });

    this.actualizarLista([creado, ...actual]);
    return creado;
  }

  actualizarVuelo(vueloEditado: Vuelo): void {
    const actual = this.obtenerVuelosActuales();
    const listaActualizada = actual.map((v) =>
      v.id === vueloEditado.id ? this.normalizarVuelo(vueloEditado) : v,
    );
    this.actualizarLista(listaActualizada);
  }

  actualizarPasajerosVuelo(id: number, pasajerosActualizados: PasajeroDetalle[]): Vuelo | null {
    const actual = this.obtenerVuelosActuales();
    let vueloResultante: Vuelo | null = null;

    const listaActualizada = actual.map((v) => {
      if (v.id !== id) return v;
      const normalizados = this.normalizarPasajeros(
        pasajerosActualizados,
        pasajerosActualizados.length || v.asientosDisponibles,
        v.codigoReserva,
        v.telefonoContacto,
        false,
      );
      const todosCheckIn =
        normalizados.length > 0 && normalizados.every((p) => Boolean(p.checkInRealizado));

      const actualizado = this.normalizarVuelo({
        ...v,
        asientosDisponibles: Math.max(1, normalizados.length),
        estadoCheckIn: todosCheckIn ? 'Realizado' : 'Pendiente',
        pasajerosLista: normalizados,
      });
      vueloResultante = actualizado;
      return actualizado;
    });

    this.actualizarLista(listaActualizada);
    return vueloResultante;
  }

  eliminarVuelo(id: number): void {
    const actual = this.obtenerVuelosActuales();
    const filtrada = actual.filter((v) => v.id !== id);
    this.actualizarLista(filtrada);
  }

  anularVuelo(id: number, motivo?: string): void {
    const actual = this.obtenerVuelosActuales();
    const listaActualizada = actual.map((v) => {
      if (v.id !== id) return v;
      return this.normalizarVuelo({
        ...v,
        estado: 'Anulado',
        motivoCorreccion: motivo ? motivo.trim() : v.motivoCorreccion,
      });
    });
    this.actualizarLista(listaActualizada);
  }

  completarCheckInVuelo(
    id: number,
    pasajerosActualizados?: PasajeroDetalle[],
    _extra?: unknown,
  ): Vuelo | null {
    const actual = this.obtenerVuelosActuales();
    const objetivo = actual.find((v) => v.id === id);
    if (!objetivo || objetivo.estado === 'Anulado') {
      return null;
    }

    let vueloResultante: Vuelo | null = null;

    const listaActualizada = actual.map((v) => {
      if (v.id !== id) return v;
      const basePax =
        Array.isArray(pasajerosActualizados) && pasajerosActualizados.length > 0
          ? pasajerosActualizados
          : v.pasajerosLista;

      const paxConCheckIn: PasajeroDetalle[] = basePax.map((p, idx) => {
        const marcado =
          pasajerosActualizados && pasajerosActualizados.length > 0
            ? Boolean(p.checkInRealizado)
            : true;
        return {
          ...p,
          asiento: p.asiento || `${10 + idx}${String.fromCharCode(65 + (idx % 4))}`,
          checkInRealizado: marcado,
          codigoBoleto: marcado
            ? p.codigoBoleto ||
              `BOL-${v.codigoReserva.replace(/[^A-Za-z0-9]/g, '')}-0${idx + 1}`
            : '',
        };
      });

      const todosListos =
        paxConCheckIn.length > 0 && paxConCheckIn.every((p) => Boolean(p.checkInRealizado));

      const actualizado = this.normalizarVuelo({
        ...v,
        estadoCheckIn: todosListos ? 'Realizado' : 'Pendiente',
        estado: v.estado === 'Reservado' && todosListos ? 'Realizado' : v.estado,
        pasajerosLista: paxConCheckIn,
      });
      vueloResultante = actualizado;
      return actualizado;
    });

    this.actualizarLista(listaActualizada);
    return vueloResultante;
  }

  crearReservaDesdeBusqueda(payload: CrearReservaPayload): Vuelo {
    const cantidad = Math.max(1, Number(payload.pasajeros) || 1);
    const codigoReserva = `RES-${Math.floor(1000 + Math.random() * 9000)}`;
    const telefonoBase = payload.titularReserva
      ? `${payload.titularReserva.prefijoPais} ${payload.titularReserva.telefonoMovil}`.trim()
      : payload.telefonoContacto || 'Ecuador (593) 0991122334';

    let pasajerosNorm: PasajeroDetalle[] = [];
    if (Array.isArray(payload.pasajerosLista) && payload.pasajerosLista.length > 0) {
      pasajerosNorm = payload.pasajerosLista.slice(0, cantidad).map((p, idx) => ({
        id: p.id || `pax-${Date.now()}-${idx + 1}`,
        nombreCompleto: (p.nombreCompleto || `Pasajero ${idx + 1}`).trim(),
        nombres: p.nombres,
        apellidos: p.apellidos,
        genero: p.genero,
        fechaNacimiento: p.fechaNacimiento,
        nacionalidad: p.nacionalidad,
        documentoIdentidad: (
          p.documentoIdentidad ||
          payload.documentoIdentidad ||
          '0912345678'
        ).trim(),
        telefonoContacto: (p.telefonoContacto || telefonoBase).trim(),
        viajeroFrecuentePrograma: p.viajeroFrecuentePrograma,
        viajeroFrecuenteNumero: p.viajeroFrecuenteNumero,
        asistenciaEspecial: Boolean(p.asistenciaEspecial),
        asiento: p.asiento || `${10 + idx}${String.fromCharCode(65 + (idx % 4))}`,
        checkInRealizado: false,
        codigoBoleto: '',
      }));
    }

    while (pasajerosNorm.length < cantidad) {
      const idx = pasajerosNorm.length;
      const partes = (payload.nombrePasajero || 'Pasajero')
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean);
      pasajerosNorm.push({
        id: `pax-${Date.now()}-${idx + 1}`,
        nombreCompleto:
          partes[idx] || (idx === 0 ? payload.nombrePasajero : `Pasajero ${idx + 1}`),
        documentoIdentidad: payload.documentoIdentidad || '0912345678',
        telefonoContacto: telefonoBase,
        asiento: `${10 + idx}${String.fromCharCode(65 + (idx % 4))}`,
        checkInRealizado: false,
        codigoBoleto: '',
      });
    }

    const totalCalculado =
      Number(payload.totalUsd) > 0
        ? Number(payload.totalUsd)
        : Number((Number(payload.precioPorPersona || 0) * cantidad).toFixed(2));

    return this.agregarVuelo({
      codigo: payload.codigoVuelo || 'AT-501',
      codigoReserva,
      aerolinea: payload.aerolinea || 'AeroTravel Ecuador',
      origen: payload.origen,
      destino: payload.destino,
      fecha: payload.fecha,
      fechaRegreso:
        payload.tipoViaje === 'Ida y vuelta' ? payload.fechaRegreso || payload.fecha : undefined,
      tipoViaje: payload.tipoViaje,
      precio: totalCalculado,
      asientosDisponibles: cantidad,
      estado: 'Reservado',
      estadoCheckIn: 'Pendiente',
      telefonoContacto: telefonoBase,
      correoContacto:
        payload.titularReserva?.correoElectronico || payload.correoContacto || '',
      titularReserva: payload.titularReserva,
      pasajerosLista: pasajerosNorm,
    });
  }

  private calcularTarifaBaseRuta(
    origen: string,
    destino: string,
    clase: ClaseCabina,
  ): number {
    const esGalapagos =
      origen.includes('GPS') ||
      destino.includes('GPS') ||
      origen.includes('SCY') ||
      destino.includes('SCY');

    let base = esGalapagos ? 165 : 75;
    if (origen === destino) {
      base = 65;
    }
    if (clase === 'Ejecutiva') {
      base = Math.round(base * 1.45);
    }
    return base;
  }

  private factorDiaFecha(fechaStr: string): number {
    const partes = fechaStr.split('-').map(Number);
    if (partes.length !== 3 || partes.some(isNaN)) return 1;
    const [yyyy, mm, dd] = partes;
    const diaSemana = new Date(yyyy, mm - 1, dd).getDay();
    const hash = (yyyy * 31 + mm * 17 + dd * 7) % 5;

    let factor = 1;
    if (diaSemana === 5 || diaSemana === 0) {
      factor += 0.16;
    } else if (diaSemana === 2 || diaSemana === 3) {
      factor -= 0.1;
    }

    if (hash === 0) factor -= 0.08;
    if (hash === 4) factor += 0.1;

    return factor;
  }

  generarCalendarioMes(
    origen: string,
    destino: string,
    anio: number,
    mesIndice: number,
    clase: ClaseCabina = 'Economica',
  ): DiaCalendarioMes[] {
    const base = this.calcularTarifaBaseRuta(origen, destino, clase);
    const totalDias = new Date(anio, mesIndice + 1, 0).getDate();
    const dias: DiaCalendarioMes[] = [];

    for (let d = 1; d <= totalDias; d++) {
      const mm = String(mesIndice + 1).padStart(2, '0');
      const dd = String(d).padStart(2, '0');
      const fecha = `${anio}-${mm}-${dd}`;
      const precio = Math.max(45, Math.round(base * this.factorDiaFecha(fecha)));

      let nivelPrecio: 'bajo' | 'medio' | 'alto' = 'medio';
      if (precio <= Math.round(base * 0.92)) {
        nivelPrecio = 'bajo';
      } else if (precio >= Math.round(base * 1.12)) {
        nivelPrecio = 'alto';
      }

      dias.push({
        fecha,
        diaNumero: d,
        precio,
        nivelPrecio,
      });
    }

    return dias;
  }

  buscarOpcionesDisponibles(
    origen: string,
    destino: string,
    fecha: string,
    pasajeros: number,
    clase: ClaseCabina = 'Economica',
    idaYVuelta: boolean = false,
    fechaRegreso?: string,
  ): OpcionVueloDisponible[] {
    const cant = Math.max(1, Number(pasajeros) || 1);
    const base = this.calcularTarifaBaseRuta(origen, destino, clase);
    const multViaje = idaYVuelta ? 1.85 : 1;
    const factorFecha = this.factorDiaFecha(fecha);
    const tarifaIda = Math.max(45, Math.round(base * factorFecha * multViaje));

    const franjas = [
      {
        sufijo: '1',
        codigo: 'AT-501',
        aerolinea: 'AeroTravel Ecuador',
        horaSalida: '06:45',
        horaLlegada: '07:35',
        franja: 'Mañana',
        factor: 0.94,
        etiqueta: 'Tarifa Light • Ruta directa',
        cupos: 14,
      },
      {
        sufijo: '2',
        codigo: 'AT-502',
        aerolinea: 'AeroTravel Ecuador',
        horaSalida: '12:20',
        horaLlegada: '13:10',
        franja: 'Mediodía',
        factor: 1.0,
        etiqueta: 'Tarifa Smart • Cambio flexible',
        cupos: 9,
      },
      {
        sufijo: '3',
        codigo: 'AT-503',
        aerolinea: 'AeroTravel Ecuador',
        horaSalida: '18:50',
        horaLlegada: '19:40',
        franja: 'Noche',
        factor: 1.12,
        etiqueta: 'Tarifa Plus • Prioridad de embarque',
        cupos: 6,
      },
    ];

    const equipaje =
      clase === 'Ejecutiva'
        ? '1 artículo personal + equipaje de mano 10 kg + maleta 23 kg'
        : '1 artículo personal + equipaje de mano 10 kg';

    return franjas.map((f) => {
      const precioPersona = Number((tarifaIda * f.factor).toFixed(2));
      const precioTotal = Number((precioPersona * cant).toFixed(2));
      return {
        id: `${fecha}-${f.sufijo}`,
        codigoVuelo: f.codigo,
        aerolinea: f.aerolinea,
        horaSalida: f.horaSalida,
        horaLlegada: f.horaLlegada,
        franjaHoraria: f.franja,
        equipajeIncluido: equipaje,
        etiquetaTarifa: f.etiqueta,
        asientosDisponibles: f.cupos,
        precioPorPersona: precioPersona,
        precioTotalGrupo: precioTotal,
        fecha,
        fechaRegreso: idaYVuelta ? fechaRegreso || fecha : undefined,
        tipoViaje: idaYVuelta ? 'Ida y vuelta' : 'Solo ida',
        clase,
      };
    });
  }
}