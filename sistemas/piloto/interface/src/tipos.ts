// Tipos do sistema LavaFácil (sistema piloto).
// Este arquivo é IGUAL no projeto do participante e no projeto da pesquisadora.

export type Perfil = "MORADOR" | "ZELADORIA";

export interface Usuario {
  id: string;
  nome: string;
  perfil: Perfil;
  email: string;
}

export interface Maquina {
  id: string;
  nome: string;
}

export type StatusReserva = "ATIVA" | "CANCELADA";

export interface Reserva {
  id: string;
  maquinaId: string;
  usuarioId: string;
  inicio: Date;
  fim: Date;
  status: StatusReserva;
}

/**
 * Resultado de uma operação.
 * - Sucesso: { ok: true, valor }
 * - Falha:   { ok: false, erro } — o texto de "erro" é livre e não é padronizado.
 */
export type Resultado<T> = { ok: true; valor: T } | { ok: false; erro: string };

/** Envia notificações (por exemplo, e-mails). */
export interface Notificador {
  notificar(email: string, mensagem: string): void;
}

/** Informa o momento atual. Nos testes, permite controlar "que horas são agora". */
export interface Relogio {
  agora(): Date;
}

export interface OpcoesSistema {
  usuarios: Usuario[];
  maquinas: Maquina[];
  notificador: Notificador;
  relogio: Relogio;
}
