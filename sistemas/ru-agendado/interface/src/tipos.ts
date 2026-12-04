// Tipos do sistema RU Agendado.
// Este arquivo é IGUAL no projeto do participante e no projeto da pesquisadora.

export type Perfil = "ESTUDANTE" | "SERVIDOR" | "ADMINISTRACAO";

export type Refeicao = "ALMOCO" | "JANTAR";

export type Prato = "TRADICIONAL" | "VEGETARIANO";

export interface Usuario {
  id: string;
  nome: string;
  perfil: Perfil;
  email: string;
}

export type StatusReserva = "ATIVA" | "CANCELADA";

export interface Reserva {
  id: string;
  usuarioId: string;
  /** O dia da refeição, à meia-noite (horário local). Só o dia importa. */
  data: Date;
  refeicao: Refeicao;
  prato: Prato;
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
  /** Número de vagas de cada refeição, por dia (ex.: { ALMOCO: 200, JANTAR: 150 }). */
  vagas: Record<Refeicao, number>;
  notificador: Notificador;
  relogio: Relogio;
}