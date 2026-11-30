// Tipos do sistema VetAgenda.
// Este arquivo é IGUAL no projeto do participante e no projeto da pesquisadora.

export type Perfil = "TUTOR" | "RECEPCAO";

export type Especialidade = "CLINICO_GERAL" | "DERMATOLOGIA" | "ORTOPEDIA";

export type TipoAtendimento = "CONSULTA" | "VACINA" | "RETORNO";

export interface Usuario {
  id: string;
  nome: string;
  perfil: Perfil;
  email: string;
}

export interface Veterinario {
  id: string;
  nome: string;
  especialidade: Especialidade;
}

export interface Animal {
  id: string;
  nome: string;
  especie: string;
  /** Id do usuário (perfil TUTOR) dono do animal. */
  tutorId: string;
}

export type StatusAtendimento = "AGENDADO" | "CANCELADO";

export interface Atendimento {
  id: string;
  animalId: string;
  veterinarioId: string;
  tipo: TipoAtendimento;
  inicio: Date;
  fim: Date;
  status: StatusAtendimento;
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
  veterinarios: Veterinario[];
  animais: Animal[];
  notificador: Notificador;
  relogio: Relogio;
}
