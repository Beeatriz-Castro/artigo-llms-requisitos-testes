// Interface do sistema LavaFácil.
//
// A implementação real NÃO está disponível nesta tarefa. Escreva os testes com base
// nos requisitos que VOCÊ escreveu na Tarefa 1. Depois, os seus testes serão executados
// contra a implementação real do sistema.

import { OpcoesSistema, Reserva, Resultado } from "./tipos";

const SEM_IMPLEMENTACAO = "A implementação não está disponível nesta tarefa.";

export class SistemaLavanderia {
  constructor(opcoes: OpcoesSistema) {
    void opcoes;
  }

  /**
   * Um usuário reserva uma máquina de lavar, começando em "inicio".
   * O horário de fim é calculado pelo sistema.
   */
  reservarMaquina(usuarioId: string, maquinaId: string, inicio: Date): Resultado<Reserva> {
    void [usuarioId, maquinaId, inicio];
    throw new Error(SEM_IMPLEMENTACAO);
  }

  /** Um usuário pede o cancelamento de uma reserva. */
  cancelarReserva(usuarioId: string, reservaId: string): Resultado<Reserva> {
    void [usuarioId, reservaId];
    throw new Error(SEM_IMPLEMENTACAO);
  }

  /** Consulta as reservas de uma máquina em uma data. */
  listarReservas(maquinaId: string, data: Date): Reserva[] {
    void [maquinaId, data];
    throw new Error(SEM_IMPLEMENTACAO);
  }
}
