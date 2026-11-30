// IMPLEMENTAÇÃO DE REFERÊNCIA do VetAgenda — NÃO entregar aos participantes.
// Cada regra está marcada com o requisito do gabarito (RF01–RF10).
// As verificações marcadas "Fora da entrevista" (ids inexistentes, cancelar duas vezes)
// só evitam erros de execução; a cliente não falou delas.

import {
  Animal,
  Atendimento,
  OpcoesSistema,
  Resultado,
  TipoAtendimento,
  Usuario,
  Veterinario,
} from "./tipos";

const MINUTO_MS = 60 * 1000;
const HORA_MS = 60 * MINUTO_MS;
const DURACAO_MIN: Record<TipoAtendimento, number> = { CONSULTA: 30, VACINA: 15, RETORNO: 20 }; // RF02
const ANTECEDENCIA_MINIMA_TUTOR_H = 2; // RF04
const ANTECEDENCIA_MAXIMA_H = 60 * 24; // RF04 (60 dias)
const LIMITE_ATENDIMENTOS_FUTUROS = 2; // RF07
const ANTECEDENCIA_CANCELAMENTO_H = 24; // RF08
const ABERTURA_MIN = 8 * 60; // RF05: 8h
const FECHAMENTO_SEMANA_MIN = 18 * 60; // RF05: 18h (segunda a sexta)
const FECHAMENTO_SABADO_MIN = 12 * 60; // RF05: 12h (sábado)
const ALMOCO_INICIO_MIN = 12 * 60; // RF05: pausa do almoço das 12h...
const ALMOCO_FIM_MIN = 13 * 60; // RF05: ...às 13h
const DOMINGO = 0;
const SABADO = 6;

// As mensagens não fazem parte da especificação (os testes só verificam "ok"),
// por isso ficam fora da análise de mutação.
// Stryker disable all
const MENSAGENS = {
  usuarioInexistente: "Usuário não encontrado",
  animalInexistente: "Animal não encontrado",
  veterinarioInexistente: "Veterinário não encontrado",
  atendimentoInexistente: "Atendimento não encontrado",
  animalDeOutroTutor: "O tutor só pode agendar para os próprios animais",
  especialistaVacina: "Vacinas só podem ser agendadas com clínico geral",
  especialistaSabado: "Especialistas não atendem aos sábados",
  horarioPassado: "Não é possível agendar em um horário que já passou",
  antecedenciaMinima: "Pelo site, o agendamento deve ser feito com pelo menos 2 horas de antecedência",
  antecedenciaMaxima: "O agendamento pode ser feito com no máximo 60 dias de antecedência",
  foraDoFuncionamento: "O atendimento deve caber inteiro no horário de funcionamento, fora do almoço",
  conflitoVeterinario: "O veterinário já tem um atendimento neste horário",
  conflitoAnimal: "O animal já tem um atendimento neste horário",
  limiteAtendimentos: "O animal já tem 2 atendimentos futuros agendados",
  jaCancelado: "O atendimento já foi cancelado",
  semPermissaoCancelar: "O tutor só pode cancelar atendimentos dos próprios animais",
  prazoCancelamento: "Pelo site, o cancelamento só pode ser feito até 24 horas antes do início",
  avisoCancelamento: (nomeAnimal: string, inicio: Date) =>
    `O atendimento de ${nomeAnimal} em ${inicio.toLocaleString("pt-BR")} foi cancelado pela clínica.`,
};
// Stryker restore all

function falha<T>(erro: string): Resultado<T> {
  return { ok: false, erro };
}

function horasEntre(de: Date, ate: Date): number {
  return (ate.getTime() - de.getTime()) / HORA_MS;
}

function somarMinutos(data: Date, minutos: number): Date {
  return new Date(data.getTime() + minutos * MINUTO_MS);
}

function mesmoDia(a: Date, b: Date): boolean {
  return (
    a.getFullYear() === b.getFullYear() &&
    a.getMonth() === b.getMonth() &&
    a.getDate() === b.getDate()
  );
}

function minutosDoDia(d: Date): number {
  return d.getHours() * 60 + d.getMinutes();
}

// RF05: segunda a sexta 8h–18h, com pausa das 12h às 13h; sábado 8h–12h; domingo fechado.
// O atendimento inteiro precisa caber no horário e não pode ocupar nenhuma parte da pausa.
function dentroDoFuncionamento(inicio: Date, duracaoMin: number): boolean {
  const diaDaSemana = inicio.getDay();
  if (diaDaSemana === DOMINGO) return false;
  const fechamento = diaDaSemana === SABADO ? FECHAMENTO_SABADO_MIN : FECHAMENTO_SEMANA_MIN;
  const comeca = minutosDoDia(inicio);
  const termina = comeca + duracaoMin;
  if (comeca < ABERTURA_MIN || termina > fechamento) return false;
  return !(comeca < ALMOCO_FIM_MIN && termina > ALMOCO_INICIO_MIN);
}

function copia(atendimento: Atendimento): Atendimento {
  return { ...atendimento, inicio: new Date(atendimento.inicio), fim: new Date(atendimento.fim) };
}

export class SistemaVetAgenda {
  private readonly usuarios: Map<string, Usuario>;
  private readonly veterinarios: Map<string, Veterinario>;
  private readonly animais: Map<string, Animal>;
  private readonly atendimentos: Atendimento[] = [];
  private proximoId = 1;

  constructor(private readonly opcoes: OpcoesSistema) {
    this.usuarios = new Map(opcoes.usuarios.map((u) => [u.id, u]));
    this.veterinarios = new Map(opcoes.veterinarios.map((v) => [v.id, v]));
    this.animais = new Map(opcoes.animais.map((a) => [a.id, a]));
  }

  agendarAtendimento(
    usuarioId: string,
    animalId: string,
    veterinarioId: string,
    tipo: TipoAtendimento,
    inicio: Date,
  ): Resultado<Atendimento> {
    // Fora da entrevista: usuário, animal e veterinário precisam existir.
    const usuario = this.usuarios.get(usuarioId);
    if (!usuario) return falha(MENSAGENS.usuarioInexistente);
    const animal = this.animais.get(animalId);
    if (!animal) return falha(MENSAGENS.animalInexistente);
    const veterinario = this.veterinarios.get(veterinarioId);
    if (!veterinario) return falha(MENSAGENS.veterinarioInexistente);

    // RF01: o tutor só agenda para os próprios animais; a recepção agenda para qualquer um.
    const ehTutor = usuario.perfil === "TUTOR";
    if (ehTutor && animal.tutorId !== usuarioId) return falha(MENSAGENS.animalDeOutroTutor);

    // RF02: a duração vem do tipo de atendimento; ninguém escolhe o fim.
    const duracaoMin = DURACAO_MIN[tipo];
    const fim = somarMinutos(inicio, duracaoMin);

    // RF03: especialistas não aplicam vacina e não atendem aos sábados.
    if (veterinario.especialidade !== "CLINICO_GERAL") {
      if (tipo === "VACINA") return falha(MENSAGENS.especialistaVacina);
      if (inicio.getDay() === SABADO) return falha(MENSAGENS.especialistaSabado);
    }

    // RF04: nunca no passado; tutor com pelo menos 2 horas (a recepção encaixa sem mínimo);
    // todos com no máximo 60 dias.
    const agora = this.opcoes.relogio.agora();
    const antecedenciaH = horasEntre(agora, inicio);
    if (antecedenciaH < 0) return falha(MENSAGENS.horarioPassado);
    if (ehTutor && antecedenciaH < ANTECEDENCIA_MINIMA_TUTOR_H) {
      return falha(MENSAGENS.antecedenciaMinima);
    }
    if (antecedenciaH > ANTECEDENCIA_MAXIMA_H) return falha(MENSAGENS.antecedenciaMaxima);

    // RF05: horário de funcionamento, fora da pausa do almoço.
    if (!dentroDoFuncionamento(inicio, duracaoMin)) return falha(MENSAGENS.foraDoFuncionamento);

    // RF06: nem o veterinário nem o animal podem ter atendimentos sobrepostos
    // (encostar é permitido; cancelados não contam).
    const sobrepoe = (a: Atendimento) =>
      a.status === "AGENDADO" &&
      inicio.getTime() < a.fim.getTime() &&
      a.inicio.getTime() < fim.getTime();
    if (this.atendimentos.some((a) => sobrepoe(a) && a.veterinarioId === veterinarioId)) {
      return falha(MENSAGENS.conflitoVeterinario);
    }
    if (this.atendimentos.some((a) => sobrepoe(a) && a.animalId === animalId)) {
      return falha(MENSAGENS.conflitoAnimal);
    }

    // RF07: no máximo 2 atendimentos futuros por animal, marcados por quem for.
    const futurosDoAnimal = this.atendimentos.filter(
      (a) =>
        a.status === "AGENDADO" &&
        a.animalId === animalId &&
        a.inicio.getTime() > agora.getTime(),
    ).length;
    if (futurosDoAnimal >= LIMITE_ATENDIMENTOS_FUTUROS) {
      return falha(MENSAGENS.limiteAtendimentos);
    }

    const atendimento: Atendimento = {
      id: `A${this.proximoId++}`,
      animalId,
      veterinarioId,
      tipo,
      inicio: new Date(inicio),
      fim,
      status: "AGENDADO",
    };
    this.atendimentos.push(atendimento);
    return { ok: true, valor: copia(atendimento) };
  }

  cancelarAtendimento(usuarioId: string, atendimentoId: string): Resultado<Atendimento> {
    // Fora da entrevista: usuário e atendimento precisam existir; não se cancela duas vezes.
    const usuario = this.usuarios.get(usuarioId);
    if (!usuario) return falha(MENSAGENS.usuarioInexistente);
    const atendimento = this.atendimentos.find((a) => a.id === atendimentoId);
    if (!atendimento) return falha(MENSAGENS.atendimentoInexistente);
    if (atendimento.status === "CANCELADO") return falha(MENSAGENS.jaCancelado);

    const animal = this.animais.get(atendimento.animalId) as Animal;
    const ehRecepcao = usuario.perfil === "RECEPCAO";

    // RF08: o tutor cancela atendimentos dos próprios animais até 24 horas antes;
    // a recepção cancela qualquer atendimento a qualquer momento.
    if (!ehRecepcao) {
      if (animal.tutorId !== usuarioId) return falha(MENSAGENS.semPermissaoCancelar);
      const antecedenciaH = horasEntre(this.opcoes.relogio.agora(), atendimento.inicio);
      if (antecedenciaH < ANTECEDENCIA_CANCELAMENTO_H) return falha(MENSAGENS.prazoCancelamento);
    }

    atendimento.status = "CANCELADO";

    // RF09: só quando a recepção cancela o tutor do animal é avisado por e-mail.
    if (ehRecepcao) {
      const tutor = this.usuarios.get(animal.tutorId) as Usuario;
      this.opcoes.notificador.notificar(
        tutor.email,
        MENSAGENS.avisoCancelamento(animal.nome, atendimento.inicio),
      );
    }
    return { ok: true, valor: copia(atendimento) };
  }

  // RF10: atendimentos agendados de um veterinário em um dia, em ordem de horário.
  listarAgenda(veterinarioId: string, data: Date): Atendimento[] {
    return this.atendimentos
      .filter(
        (a) =>
          a.status === "AGENDADO" && a.veterinarioId === veterinarioId && mesmoDia(a.inicio, data),
      )
      .sort((a, b) => a.inicio.getTime() - b.inicio.getTime())
      .map(copia);
  }
}
