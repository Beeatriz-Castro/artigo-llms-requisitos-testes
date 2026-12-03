export type Perfil = "ESTUDANTE" | "PROFESSOR" | "TECNICO";

export type CategoriaEquipamento = "NOTEBOOK" | "CAMERA" | "PROJETOR";

export interface Usuario {
  id: string;
  nome: string;
  perfil: Perfil;
  email: string;
}

export interface Equipamento {
  id: string;
  nome: string;
  categoria: CategoriaEquipamento;
}

export interface Emprestimo {
  id: string;
  usuarioId: string;
  equipamentoId: string;
  inicio: Date;
  fim: Date;
  status: "ATIVO" | "CANCELADO";
}

export type Resultado<T> =
  | { ok: true; dados: T }
  | { ok: false; erro: string };

export interface Notificador {
  enviar(destinatario: string, assunto: string, mensagem: string): void;
}

export interface Relogio {
  agora(): Date;
}

export interface OpcoesSistema {
  usuarios: Usuario[];
  equipamentos: Equipamento[];
  notificador: Notificador;
  relogio: Relogio;
}