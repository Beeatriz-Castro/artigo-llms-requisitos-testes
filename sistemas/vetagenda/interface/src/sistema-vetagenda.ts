// Interface do sistema VetAgenda.
//
// A implementação real NÃO está disponível nesta tarefa. Escreva os testes com base
// nos requisitos que VOCÊ escreveu na Tarefa 1. Depois, os seus testes serão executados
// contra a implementação real do sistema.

import { Atendimento, OpcoesSistema, Resultado, TipoAtendimento } from "./tipos";

const SEM_IMPLEMENTACAO = "A implementação não está disponível nesta tarefa.";

export class SistemaVetAgenda {
  constructor(opcoes: OpcoesSistema) {
    void opcoes;
  }

  /**
   * Um usuário (tutor ou recepção) agenda um atendimento de um animal com um veterinário,
   * começando em "inicio". O horário de fim é calculado pelo sistema.
   */
  agendarAtendimento(
    usuarioId: string,
    animalId: string,
    veterinarioId: string,
    tipo: TipoAtendimento,
    inicio: Date,
  ): Resultado<Atendimento> {
    void [usuarioId, animalId, veterinarioId, tipo, inicio];
    throw new Error(SEM_IMPLEMENTACAO);
  }

  /** Um usuário (tutor ou recepção) pede o cancelamento de um atendimento. */
  cancelarAtendimento(usuarioId: string, atendimentoId: string): Resultado<Atendimento> {
    void [usuarioId, atendimentoId];
    throw new Error(SEM_IMPLEMENTACAO);
  }

  /** Consulta os atendimentos de um veterinário em uma data. */
  listarAgenda(veterinarioId: string, data: Date): Atendimento[] {
    void [veterinarioId, data];
    throw new Error(SEM_IMPLEMENTACAO);
  }
}
