// IMPLEMENTAÇÃO DE REFERÊNCIA do ReservaLab — NÃO entregar aos participantes.
// Cada regra está marcada com o requisito do gabarito (RF01–RF10). As marcações ligam cada
// mutante ao seu requisito: "// RFxx", "// Fora da entrevista" (validação que a cliente não
// pediu) e "// Geral" (código usado por vários requisitos). Revise com: npm run mapa

import { Laboratorio, OpcoesSistema, Reserva, Resultado, Usuario } from "./tipos";

const HORA_MS = 60 * 60 * 1000;
const DURACAO_MAXIMA_PROFESSOR_H = 4; // RF02
const DURACAO_MAXIMA_MONITOR_H = 2; // RF03
const ANTECEDENCIA_MINIMA_H = 24; // RF04
const ANTECEDENCIA_MAXIMA_H = 30 * 24; // RF04 (30 dias)
const LIMITE_RESERVAS_FUTURAS = 3; // RF07
const ANTECEDENCIA_CANCELAMENTO_H = 2; // RF08
const ABERTURA_MIN = 7 * 60; // RF05: 7h
const FECHAMENTO_SEMANA_MIN = 22 * 60; // RF05: 22h (segunda a sexta)
const FECHAMENTO_SABADO_MIN = 12 * 60; // RF05: 12h (sábado)

// As mensagens não fazem parte da especificação (os testes só verificam "ok"),
// por isso ficam fora da análise de mutação.
// Stryker disable all
const MENSAGENS = {
  usuarioInexistente: "Usuário não encontrado",
  laboratorioInexistente: "Laboratório não encontrado",
  reservaInexistente: "Reserva não encontrada",
  coordenacaoNaoReserva: "A coordenação não faz reservas",
  intervaloInvalido: "O horário de fim deve ser depois do horário de início",
  monitorSoInformatica: "Monitores só podem reservar laboratórios de informática",
  monitorDuracao: "Monitores podem reservar no máximo 2 horas",
  professorDuracao: "Cada reserva pode ter no máximo 4 horas",
  antecedenciaMinima: "A reserva deve ser feita com pelo menos 24 horas de antecedência",
  antecedenciaMaxima: "A reserva pode ser feita com no máximo 30 dias de antecedência",
  foraDoFuncionamento: "A reserva deve estar dentro do horário de funcionamento",
  conflito: "Já existe uma reserva neste laboratório neste horário",
  limiteReservas: "Limite de 3 reservas futuras atingido",
  jaCancelada: "A reserva já foi cancelada",
  semPermissaoCancelar: "Somente quem reservou ou a coordenação pode cancelar",
  prazoCancelamento: "O cancelamento só pode ser feito até 2 horas antes do início",
  avisoCancelamento: (idReserva: string, laboratorio: string) =>
    `A reserva ${idReserva} do laboratório ${laboratorio} foi cancelada.`,
};
// Stryker restore all

function falha<T>(erro: string): Resultado<T> {
  return { ok: false, erro };
}

// Geral: usado pelo RF02, RF03, RF04 e RF08.
function horasEntre(de: Date, ate: Date): number {
  return (ate.getTime() - de.getTime()) / HORA_MS;
}

// Geral: usado pelo RF05 e pelo RF10.
function mesmoDia(a: Date, b: Date): boolean {
  return (
    a.getFullYear() === b.getFullYear() &&
    a.getMonth() === b.getMonth() &&
    a.getDate() === b.getDate()
  );
}

// RF05: minutos desde a meia-noite, para comparar com o horário de funcionamento.
function minutosDoDia(d: Date): number {
  return d.getHours() * 60 + d.getMinutes();
}

// RF05: segunda a sexta 7h–22h; sábado 7h–12h; domingo fechado; a reserva inteira
// precisa caber no mesmo dia de funcionamento.
function dentroDoFuncionamento(inicio: Date, fim: Date): boolean {
  if (!mesmoDia(inicio, fim)) return false;
  const diaDaSemana = inicio.getDay(); // 0 = domingo, 6 = sábado
  if (diaDaSemana === 0) return false;
  const fechamento = diaDaSemana === 6 ? FECHAMENTO_SABADO_MIN : FECHAMENTO_SEMANA_MIN;
  return minutosDoDia(inicio) >= ABERTURA_MIN && minutosDoDia(fim) <= fechamento;
}

function copia(reserva: Reserva): Reserva {
  return { ...reserva, inicio: new Date(reserva.inicio), fim: new Date(reserva.fim) };
}

export class SistemaReservas {
  private readonly laboratorios: Map<string, Laboratorio>;
  private readonly usuarios: Map<string, Usuario>;
  private readonly reservas: Reserva[] = [];
  private proximoId = 1;

  constructor(private readonly opcoes: OpcoesSistema) {
    this.laboratorios = new Map(opcoes.laboratorios.map((l) => [l.id, l]));
    this.usuarios = new Map(opcoes.usuarios.map((u) => [u.id, u]));
  }

  solicitarReserva(
    usuarioId: string,
    laboratorioId: string,
    inicio: Date,
    fim: Date,
  ): Resultado<Reserva> {
    // Fora da entrevista: usuário e laboratório precisam existir.
    const usuario = this.usuarios.get(usuarioId);
    if (!usuario) return falha(MENSAGENS.usuarioInexistente);
    const laboratorio = this.laboratorios.get(laboratorioId);
    if (!laboratorio) return falha(MENSAGENS.laboratorioInexistente);

    // RF01: professores e monitores reservam; a coordenação não.
    if (usuario.perfil === "COORDENACAO") return falha(MENSAGENS.coordenacaoNaoReserva);

    // Fora da entrevista: o fim precisa ser depois do início.
    if (fim.getTime() <= inicio.getTime()) return falha(MENSAGENS.intervaloInvalido);

    // RF03: monitor só em laboratório de informática e por no máximo 2 horas.
    const duracaoH = horasEntre(inicio, fim);
    const ehMonitor = usuario.perfil === "MONITOR";
    if (ehMonitor && laboratorio.tipo !== "INFORMATICA") return falha(MENSAGENS.monitorSoInformatica);
    if (ehMonitor && duracaoH > DURACAO_MAXIMA_MONITOR_H) return falha(MENSAGENS.monitorDuracao);

    // RF02: no máximo 4 horas por reserva (o monitor já parou acima, com 2 horas).
    if (duracaoH > DURACAO_MAXIMA_PROFESSOR_H) return falha(MENSAGENS.professorDuracao);

    // RF04: pelo menos 24 horas e no máximo 30 dias de antecedência.
    const agora = this.opcoes.relogio.agora();
    const antecedenciaH = horasEntre(agora, inicio);
    if (antecedenciaH < ANTECEDENCIA_MINIMA_H) return falha(MENSAGENS.antecedenciaMinima);
    if (antecedenciaH > ANTECEDENCIA_MAXIMA_H) return falha(MENSAGENS.antecedenciaMaxima);

    // RF05: horário de funcionamento.
    if (!dentroDoFuncionamento(inicio, fim)) return falha(MENSAGENS.foraDoFuncionamento);

    // RF06: sem sobreposição no mesmo laboratório (encostar é permitido; canceladas não contam).
    const haConflito = this.reservas.some(
      (r) =>
        r.status === "ATIVA" &&
        r.laboratorioId === laboratorioId &&
        inicio.getTime() < r.fim.getTime() &&
        r.inicio.getTime() < fim.getTime(),
    );
    if (haConflito) return falha(MENSAGENS.conflito);

    // RF07: no máximo 3 reservas futuras ativas por pessoa.
    const futurasAtivas = this.reservas.filter(
      (r) =>
        r.status === "ATIVA" &&
        r.usuarioId === usuarioId &&
        r.inicio.getTime() > agora.getTime(),
    ).length;
    if (futurasAtivas >= LIMITE_RESERVAS_FUTURAS) return falha(MENSAGENS.limiteReservas);

    // RF01: registra a reserva, ativa.
    const reserva: Reserva = {
      id: `R${this.proximoId++}`,
      laboratorioId,
      usuarioId,
      inicio: new Date(inicio),
      fim: new Date(fim),
      status: "ATIVA",
    };
    this.reservas.push(reserva);
    return { ok: true, valor: copia(reserva) };
  }

  cancelarReserva(usuarioId: string, reservaId: string): Resultado<Reserva> {
    // Geral: localiza o usuário e a reserva.
    const usuario = this.usuarios.get(usuarioId);
    const reserva = this.reservas.find((r) => r.id === reservaId);

    // Fora da entrevista: usuário e reserva precisam existir; não se cancela duas vezes.
    if (!usuario) return falha(MENSAGENS.usuarioInexistente);
    if (!reserva) return falha(MENSAGENS.reservaInexistente);
    if (reserva.status === "CANCELADA") return falha(MENSAGENS.jaCancelada);

    // RF08: a coordenação cancela a qualquer momento; quem reservou, até 2 horas antes.
    if (usuario.perfil !== "COORDENACAO") {
      if (reserva.usuarioId !== usuarioId) return falha(MENSAGENS.semPermissaoCancelar);
      const antecedenciaH = horasEntre(this.opcoes.relogio.agora(), reserva.inicio);
      if (antecedenciaH < ANTECEDENCIA_CANCELAMENTO_H) return falha(MENSAGENS.prazoCancelamento);
    }

    reserva.status = "CANCELADA";
    this.avisarTecnico(reserva);
    return { ok: true, valor: copia(reserva) };
  }

  // RF09: toda reserva cancelada gera um aviso para o técnico do laboratório.
  // (Fica num método próprio para que o Stryker consiga gerar o mutante que apaga o aviso.)
  private avisarTecnico(reserva: Reserva): void {
    const laboratorio = this.laboratorios.get(reserva.laboratorioId) as Laboratorio;
    this.opcoes.notificador.notificar(
      laboratorio.emailTecnico,
      MENSAGENS.avisoCancelamento(reserva.id, laboratorio.nome),
    );
  }

  // RF10: reservas ativas de um laboratório em um dia, em ordem de horário.
  listarReservas(laboratorioId: string, data: Date): Reserva[] {
    return this.reservas
      .filter(
        (r) => r.status === "ATIVA" && r.laboratorioId === laboratorioId && mesmoDia(r.inicio, data),
      )
      .sort((a, b) => a.inicio.getTime() - b.inicio.getTime())
      .map(copia);
  }
}
