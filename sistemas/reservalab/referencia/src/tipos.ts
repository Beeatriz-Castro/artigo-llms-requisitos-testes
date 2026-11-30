// Tipos do sistema ReservaLab.
// Este arquivo é IGUAL no projeto do participante e no projeto da pesquisadora.

export type Perfil = "PROFESSOR" | "MONITOR" | "COORDENACAO";

export type TipoLaboratorio = "INFORMATICA" | "QUIMICA" | "FISICA" | "ELETRONICA";

export interface Usuario {
  id: string;
  nome: string;
  perfil: Perfil;
}

export interface Laboratorio {
  id: string;
  nome: string;
  tipo: TipoLaboratorio;
  emailTecnico: string;
}

export type StatusReserva = "ATIVA" | "CANCELADA";

export interface Reserva {
  id: string;
  laboratorioId: string;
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
  laboratorios: Laboratorio[];
  usuarios: Usuario[];
  notificador: Notificador;
  relogio: Relogio;
}
