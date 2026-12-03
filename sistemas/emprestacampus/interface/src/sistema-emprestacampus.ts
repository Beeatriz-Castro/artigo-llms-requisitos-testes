import { Emprestimo, OpcoesSistema, Resultado } from "./tipos";

export class SistemaEmprestaCampus {
  constructor(_opcoes: OpcoesSistema) {}

  solicitarEmprestimo(
    _usuarioId: string,
    _equipamentoId: string,
    _inicio: Date,
    _fim: Date
  ): Resultado<Emprestimo> {
    throw new Error("Não implementado");
  }

  cancelarEmprestimo(
    _usuarioId: string,
    _emprestimoId: string
  ): Resultado<Emprestimo> {
    throw new Error("Não implementado");
  }

  listarAgendaEquipamento(_equipamentoId: string, _data: Date): Emprestimo[] {
    throw new Error("Não implementado");
  }
}