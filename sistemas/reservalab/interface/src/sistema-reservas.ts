// Interface do sistema ReservaLab.
//
// A implementação real NÃO está disponível nesta tarefa. Escreva os testes com base
// nos requisitos que VOCÊ escreveu na Tarefa 1. Depois, os seus testes serão executados
// contra a implementação real do sistema.

import { OpcoesSistema, Reserva, Resultado } from "./tipos";

const SEM_IMPLEMENTACAO = "A implementação não está disponível nesta tarefa.";

export class SistemaReservas {
  constructor(opcoes: OpcoesSistema) {
    void opcoes;
  }

  /** Um usuário solicita a reserva de um laboratório, de "inicio" até "fim". */
  solicitarReserva(
    usuarioId: string,
    laboratorioId: string,
    inicio: Date,
    fim: Date,
  ): Resultado<Reserva> {
    void [usuarioId, laboratorioId, inicio, fim];
    throw new Error(SEM_IMPLEMENTACAO);
  }

  /** Um usuário pede o cancelamento de uma reserva. */
  cancelarReserva(usuarioId: string, reservaId: string): Resultado<Reserva> {
    void [usuarioId, reservaId];
    throw new Error(SEM_IMPLEMENTACAO);
  }

  /** Consulta as reservas de um laboratório em uma data. */
  listarReservas(laboratorioId: string, data: Date): Reserva[] {
    void [laboratorioId, data];
    throw new Error(SEM_IMPLEMENTACAO);
  }
}
