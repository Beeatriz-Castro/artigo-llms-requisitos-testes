// IMPLEMENTAÇÃO DE REFERÊNCIA do RU Agendado — NÃO entregar às LLMs.
// As marcações ligam cada mutante ao seu requisito: "// RFxx", "// Fora da entrevista"
// (validação que a cliente não pediu: ids inexistentes, cancelar duas vezes) e "// Geral"
// (código usado por vários requisitos). Revise com: npm run mapa

import { OpcoesSistema, Prato, Refeicao, Reserva, Resultado, Usuario } from "./tipos";

// Geral: unidades de tempo.
const DIA_MS = 24 * 60 * 60 * 1000;
const DOMINGO = 0;
const SABADO = 6;

const PRAZO_RESERVA_H: Record<Refeicao, number> = { ALMOCO: 9, JANTAR: 15 }; // RF04: até 9h / 15h do dia
const ANTECEDENCIA_MAXIMA_DIAS = 7; // RF04: no máximo 7 dias (de calendário)
const PRAZO_CANCELAMENTO_H: Record<Refeicao, number> = { ALMOCO: 9, JANTAR: 15 }; // RF08: mesmo horário da reserva
const INICIO_SERVICO_H: Record<Refeicao, number> = { ALMOCO: 11, JANTAR: 17 }; // RF07: quando a refeição começa
const LIMITE_RESERVAS_FUTURAS = 4; // RF07

// As mensagens não fazem parte da especificação (os testes só verificam "ok"),
// por isso ficam fora da análise de mutação.
// Stryker disable all
const MENSAGENS = {
  usuarioInexistente: "Usuário não encontrado",
  reservaInexistente: "Reserva não encontrada",
  administracaoNaoReserva: "A administração do RU não faz reservas",
  servidorSoAlmoco: "Servidores só podem reservar o almoço",
  servidorSabado: "No sábado o RU atende só estudantes",
  domingo: "O RU não abre aos domingos",
  semJantarSabado: "Não há jantar aos sábados",
  prazoReserva: "O prazo para reservar esta refeição já terminou",
  antecedenciaMaxima: "A reserva pode ser feita com no máximo 7 dias de antecedência",
  jaReservou: "Você já tem uma reserva para esta refeição",
  semVagas: "Não há mais vagas para esta refeição",
  limiteReservas: "Você já tem 4 refeições reservadas",
  jaCancelada: "A reserva já foi cancelada",
  semPermissaoCancelar: "Só quem reservou pode cancelar a reserva",
  prazoCancelamento: "O prazo para cancelar esta reserva já terminou",
  confirmacao: (r: Reserva) =>
    `Reserva confirmada: ${r.refeicao === "ALMOCO" ? "almoço" : "jantar"} de ` +
    `${r.data.toLocaleDateString("pt-BR")}, prato ${r.prato === "TRADICIONAL" ? "tradicional" : "vegetariano"}.`,
};
// Stryker restore all

function falha<T>(erro: string): Resultado<T> {
  return { ok: false, erro };
}

// Geral: o dia (meia-noite, horário local) de uma data.
function diaDe(d: Date): Date {
  return new Date(d.getFullYear(), d.getMonth(), d.getDate());
}

// Geral: um horário (em horas) de um dia.
function noHorario(dia: Date, hora: number): Date {
  return new Date(dia.getFullYear(), dia.getMonth(), dia.getDate(), hora);
}

// RF04: diferença em dias de calendário (independe do horário).
function diasEntre(de: Date, ate: Date): number {
  const utc = (d: Date) => Date.UTC(d.getFullYear(), d.getMonth(), d.getDate());
  return Math.round((utc(ate) - utc(de)) / DIA_MS);
}

function copia(reserva: Reserva): Reserva {
  return { ...reserva, data: new Date(reserva.data) };
}

export class SistemaRU {
  private readonly usuarios: Map<string, Usuario>;
  private readonly reservas: Reserva[] = [];
  private proximoId = 1;

  constructor(private readonly opcoes: OpcoesSistema) {
    this.usuarios = new Map(opcoes.usuarios.map((u) => [u.id, u]));
  }

  reservarRefeicao(usuarioId: string, data: Date, refeicao: Refeicao, prato: Prato): Resultado<Reserva> {
    // Fora da entrevista: o usuário precisa existir.
    const usuario = this.usuarios.get(usuarioId);
    if (!usuario) return falha(MENSAGENS.usuarioInexistente);

    // RF01: estudantes e servidores reservam; a administração não.
    if (usuario.perfil === "ADMINISTRACAO") return falha(MENSAGENS.administracaoNaoReserva);

    // Geral: o dia da refeição (só o dia importa).
    const dia = diaDe(data);
    const diaDaSemana = dia.getDay();

    // RF03: servidor só almoça e não reserva no sábado.
    if (usuario.perfil === "SERVIDOR") {
      if (refeicao === "JANTAR") return falha(MENSAGENS.servidorSoAlmoco);
      if (diaDaSemana === SABADO) return falha(MENSAGENS.servidorSabado);
    }

    // RF05: almoço de segunda a sábado, jantar de segunda a sexta, domingo fechado.
    if (diaDaSemana === DOMINGO) return falha(MENSAGENS.domingo);
    if (refeicao === "JANTAR" && diaDaSemana === SABADO) return falha(MENSAGENS.semJantarSabado);

    // RF04: até 9h (almoço) ou 15h (jantar) do próprio dia, e no máximo 7 dias de calendário à frente.
    // Refeições de dias que já passaram caem no prazo vencido.
    const agora = this.opcoes.relogio.agora();
    if (agora.getTime() > noHorario(dia, PRAZO_RESERVA_H[refeicao]).getTime()) {
      return falha(MENSAGENS.prazoReserva);
    }
    if (diasEntre(agora, dia) > ANTECEDENCIA_MAXIMA_DIAS) return falha(MENSAGENS.antecedenciaMaxima);

    // RF02: uma reserva ativa por pessoa em cada refeição de cada dia.
    const jaReservou = this.reservas.some(
      (r) =>
        r.status === "ATIVA" &&
        r.usuarioId === usuarioId &&
        r.refeicao === refeicao &&
        r.data.getTime() === dia.getTime(),
    );
    if (jaReservou) return falha(MENSAGENS.jaReservou);

    // RF06: vagas por refeição e por dia; canceladas liberam a vaga.
    const ocupadas = this.reservas.filter(
      (r) => r.status === "ATIVA" && r.refeicao === refeicao && r.data.getTime() === dia.getTime(),
    ).length;
    if (ocupadas >= this.opcoes.vagas[refeicao]) return falha(MENSAGENS.semVagas);

    // RF07: no máximo 4 reservas futuras por pessoa; deixa de contar quando a refeição começa.
    const futuras = this.reservas.filter(
      (r) =>
        r.status === "ATIVA" &&
        r.usuarioId === usuarioId &&
        noHorario(r.data, INICIO_SERVICO_H[r.refeicao]).getTime() > agora.getTime(),
    ).length;
    if (futuras >= LIMITE_RESERVAS_FUTURAS) return falha(MENSAGENS.limiteReservas);

    // RF01: registra a reserva ativa.
    const reserva: Reserva = {
      id: `R${this.proximoId++}`,
      usuarioId,
      data: dia,
      refeicao,
      prato,
      status: "ATIVA",
    };
    this.reservas.push(reserva);

    this.confirmarPorEmail(usuario, reserva);

    // RF01: devolve a reserva criada.
    return { ok: true, valor: copia(reserva) };
  }

  // RF09: toda reserva aceita gera uma confirmação para o e-mail de quem reservou.
  // (Fica num método próprio para que o Stryker consiga gerar o mutante que apaga o envio.)
  private confirmarPorEmail(usuario: Usuario, reserva: Reserva): void {
    this.opcoes.notificador.notificar(usuario.email, MENSAGENS.confirmacao(reserva));
  }

  cancelarReserva(usuarioId: string, reservaId: string): Resultado<Reserva> {
    // Geral: localiza o usuário e a reserva.
    const usuario = this.usuarios.get(usuarioId);
    const reserva = this.reservas.find((r) => r.id === reservaId);

    // Fora da entrevista: usuário e reserva precisam existir; não se cancela duas vezes.
    if (!usuario) return falha(MENSAGENS.usuarioInexistente);
    if (!reserva) return falha(MENSAGENS.reservaInexistente);
    if (reserva.status === "CANCELADA") return falha(MENSAGENS.jaCancelada);

    // RF08: a pessoa cancela a própria reserva até 9h (almoço) ou 15h (jantar) do dia;
    // a administração cancela qualquer reserva a qualquer momento.
    if (usuario.perfil !== "ADMINISTRACAO") {
      if (reserva.usuarioId !== usuarioId) return falha(MENSAGENS.semPermissaoCancelar);
      const prazo = noHorario(reserva.data, PRAZO_CANCELAMENTO_H[reserva.refeicao]);
      if (this.opcoes.relogio.agora().getTime() > prazo.getTime()) return falha(MENSAGENS.prazoCancelamento);
    }

    // RF08: cancela e devolve a reserva (cancelamento não gera aviso pelo sistema).
    reserva.status = "CANCELADA";
    return { ok: true, valor: copia(reserva) };
  }

  // RF10: pratos de cada tipo reservados numa refeição de um dia, sem os cancelados.
  resumoDaRefeicao(data: Date, refeicao: Refeicao): { tradicional: number; vegetariano: number } {
    const dia = diaDe(data);
    const ativas = this.reservas.filter(
      (r) => r.status === "ATIVA" && r.refeicao === refeicao && r.data.getTime() === dia.getTime(),
    );
    return {
      tradicional: ativas.filter((r) => r.prato === "TRADICIONAL").length,
      vegetariano: ativas.filter((r) => r.prato === "VEGETARIANO").length,
    };
  }
}
