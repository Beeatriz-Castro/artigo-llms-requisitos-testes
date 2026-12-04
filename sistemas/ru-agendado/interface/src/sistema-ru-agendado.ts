// Interface do sistema RU Agendado.
//
// A implementação real NÃO está disponível nesta tarefa. Escreva os testes com base
// nos requisitos que VOCÊ escreveu na Tarefa 1. Depois, os seus testes serão executados
// contra a implementação real do sistema.

import { Prato, Refeicao, Reserva, OpcoesSistema, Resultado } from "./tipos";

const SEM_IMPLEMENTACAO = "A implementação não está disponível nesta tarefa.";

export class SistemaRU {
  constructor(opcoes: OpcoesSistema) {
    void opcoes;
  }

  /**
   * Um usuário (estudante ou servidor) reserva uma refeição de um dia, escolhendo a
   * refeição (almoço ou jantar) e o prato (tradicional ou vegetariano). Em "data" só o
   * dia importa; o horário é ignorado.
   */
  reservarRefeicao(
    usuarioId: string,
    data: Date,
    refeicao: Refeicao,
    prato: Prato,
  ): Resultado<Reserva> {
    void [usuarioId, data, refeicao, prato];
    throw new Error(SEM_IMPLEMENTACAO);
  }

  /** Um usuário pede o cancelamento de uma reserva. */
  cancelarReserva(usuarioId: string, reservaId: string): Resultado<Reserva> {
    void [usuarioId, reservaId];
    throw new Error(SEM_IMPLEMENTACAO);
  }

  /** Quantos pratos de cada tipo estão reservados em uma refeição de um dia. */
  resumoDaRefeicao(data: Date, refeicao: Refeicao): { tradicional: number; vegetariano: number } {
    void [data, refeicao];
    throw new Error(SEM_IMPLEMENTACAO);
  }
}