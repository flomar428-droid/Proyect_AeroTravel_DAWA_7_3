import { Component, Input, Output, EventEmitter, OnInit, OnDestroy, Optional } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Subscription } from 'rxjs';
import { UsuarioService } from '../usuario.service';

interface TicketSoporte {
  codigo: string;
  asunto: string;
  codigoReserva: string;
  correoContacto?: string;
  mensaje: string;
  estado: 'Abierto' | 'En revisión';
}

@Component({
  selector: 'app-soporte',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './soporte.component.html',
  styleUrls: ['./soporte.component.css'],
})
export class SoporteComponent implements OnInit, OnDestroy {
  @Input() modoInvitado: boolean = false;
  @Output() volver = new EventEmitter<void>();

  asunto: string = '';
  codigoReserva: string = '';
  correoInvitado: string = '';
  correoCuenta: string = '';
  mensaje: string = '';
  mensajeEstadoSoporte: string = '';
  errorSoporte: string = '';

  tickets: TicketSoporte[] = [
    {
      codigo: 'SUP-2026-101',
      asunto: 'Consulta de equipaje de mano en ruta nacional',
      codigoReserva: 'RES-7841',
      mensaje: 'Solicito confirmar dimensiones permitidas para equipaje de cabina.',
      estado: 'En revisión',
    },
  ];

  private subs = new Subscription();

  constructor(@Optional() private usuarioService: UsuarioService | null) {}

  ngOnInit(): void {
    const svc = this.usuarioService as (UsuarioService & {
      correoUsuario$?: { subscribe: (fn: (val: string) => void) => Subscription };
      emailUsuario$?: { subscribe: (fn: (val: string) => void) => Subscription };
      usuarioActual$?: { subscribe: (fn: (val: { email?: string; correo?: string; nombre?: string } | null) => void) => Subscription };
      nombreUsuario$?: { subscribe: (fn: (val: string) => void) => Subscription };
    }) | null;

    if (svc?.correoUsuario$) {
      this.subs.add(
        svc.correoUsuario$.subscribe((correo) => {
          if (correo) this.correoCuenta = correo;
        }),
      );
    } else if (svc?.emailUsuario$) {
      this.subs.add(
        svc.emailUsuario$.subscribe((email) => {
          if (email) this.correoCuenta = email;
        }),
      );
    } else if (svc?.usuarioActual$) {
      this.subs.add(
        svc.usuarioActual$.subscribe((usr) => {
          const dir = usr?.email || usr?.correo;
          if (dir) {
            this.correoCuenta = dir;
          } else if (usr?.nombre) {
            this.correoCuenta = `${usr.nombre.toLowerCase().replace(/[^a-z0-9]+/g, '.')}@aerotravel.ec`;
          }
        }),
      );
    } else if (svc?.nombreUsuario$) {
      this.subs.add(
        svc.nombreUsuario$.subscribe((nombre) => {
          if (!this.correoCuenta && nombre) {
            this.correoCuenta = `${nombre.toLowerCase().replace(/[^a-z0-9]+/g, '.')}@aerotravel.ec`;
          }
        }),
      );
    }
  }

  ngOnDestroy(): void {
    this.subs.unsubscribe();
  }

  enviarTicket(): void {
    this.errorSoporte = '';
    this.mensajeEstadoSoporte = '';

    const asuntoLimpio = this.asunto.trim();
    const mensajeLimpio = this.mensaje.trim();
    const correoFinal = this.modoInvitado
      ? this.correoInvitado.trim()
      : (this.correoCuenta || 'cuenta.activa@aerotravel.ec');

    if (this.modoInvitado && (!correoFinal || !correoFinal.includes('@'))) {
      this.errorSoporte = 'Ingresa un correo electrónico válido para responder a tu consulta.';
      return;
    }

    if (!asuntoLimpio || !mensajeLimpio) {
      this.errorSoporte = 'Completa el asunto y el detalle de tu consulta.';
      return;
    }

    const nuevoCodigo = `SUP-2026-${Math.floor(200 + Math.random() * 799)}`;
    this.tickets = [
      {
        codigo: nuevoCodigo,
        asunto: asuntoLimpio,
        codigoReserva: this.codigoReserva.trim() || 'No aplica',
        correoContacto: correoFinal,
        mensaje: mensajeLimpio,
        estado: 'Abierto',
      },
      ...this.tickets,
    ];

    this.asunto = '';
    this.codigoReserva = '';
    if (this.modoInvitado) {
      this.correoInvitado = '';
    }
    this.mensaje = '';
    this.mensajeEstadoSoporte = `Ticket ${nuevoCodigo} enviado (${correoFinal}).`;
  }

  regresar(): void {
    this.volver.emit();
  }
}