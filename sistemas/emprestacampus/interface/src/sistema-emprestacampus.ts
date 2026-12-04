// Interface do sistema EmprestaCampus.
//
// A implementação real NÃO está disponível nesta tarefa. Escreva os testes com base
// nos requisitos que VOCÊ escreveu na Tarefa 1. Depois, os seus testes serão executados
// contra a implementação real do sistema.

import { Emprestimo, OpcoesSistema, Resultado } from "./tipos";

export class SistemaEmprestaCampus {
  constructor(_opcoes: OpcoesSistema) {}

  /**
   * Um usuário (estudante, professor ou técnico) pede o empréstimo de um equipamento,
   * da retirada ("inicio") até a devolução ("fim").
   */
  solicitarEmprestimo(
    _usuarioId: string,
    _equipamentoId: string,
    _inicio: Date,
    _fim: Date
  ): Resultado<Emprestimo> {
    throw new Error("Não implementado");
  }

  /** Um usuário pede o cancelamento de um empréstimo. */
  cancelarEmprestimo(
    _usuarioId: string,
    _emprestimoId: string
  ): Resultado<Emprestimo> {
    throw new Error("Não implementado");
  }

  /** Consulta os empréstimos de um equipamento em uma data. */
  listarAgendaEquipamento(_equipamentoId: string, _data: Date): Emprestimo[] {
    throw new Error("Não implementado");
  }
}