// IMPLEMENTAÇÃO DE REFERÊNCIA do LavaFácil (sistema piloto) — NÃO entregar às LLMs.
// Cada regra está marcada com o requisito do gabarito (RF01–RF04).
// As marcações ligam cada mutante ao seu requisito: "// RFxx", "// Fora da entrevista"
// (validação que o cliente não pediu: ids inexistentes, cancelar duas vezes) e "// Geral"
// (código usado por vários requisitos). Revise com: npm run mapa

import { Maquina, OpcoesSistema, Reserva, Resultado, Usuario } from "./tipos";

const MINUTO_MS = 60 * 1000;
const HORA_MS = 60 * MINUTO_MS;
const DURACAO_LAVAGEM_MIN = 60; // RF01: cada lavagem dura 1 hora
const ANTECEDENCIA_MAXIMA_H = 7 * 24; // RF02: no máximo 7 dias
const ABERTURA_MIN = 7 * 60; // RF02: 7h
const FECHAMENTO_MIN = 22 * 60; // RF02: 22h (todos os dias)

// As mensagens não fazem parte da especificação (os testes só verificam "ok"),
// por isso ficam fora da análise de mutação.
// Stryker disable all
const MENSAGENS = {
  usuarioInexistente: "Usuário não encontrado",
  maquinaInexistente: "Máquina não encontrada",
  reservaInexistente: "Reserva não encontrada",
  horarioPassado: "Não é possível reservar um horário que já passou",
  antecedenciaMaxima: "A reserva pode ser feita com no máximo 7 dias de antecedência",
  foraDoFuncionamento: "A lavagem deve começar e terminar entre 7h e 22h",
  conflito: "A máquina já está reservada neste horário",
  jaCancelada: "A reserva já foi cancelada",
  semPermissaoCancelar: "O morador só pode cancelar as próprias reservas",
  jaComecou: "A lavagem já começou; só a zeladoria pode cancelar",
  avisoCancelamento: (maquina: string, inicio: Date) =>
    `Sua reserva da ${maquina} em ${inicio.toLocaleString("pt-BR")} foi cancelada pela zeladoria.`,
};
// Stryker restore all

function falha<T>(erro: string): Resultado<T> {
  return { ok: false, erro };
}

// RF02: antecedência em horas.
function horasEntre(de: Date, ate: Date): number {
  return (ate.getTime() - de.getTime()) / HORA_MS;
}

// RF04: reservas do mesmo dia da consulta.
function mesmoDia(a: Date, b: Date): boolean {
  return (
    a.getFullYear() === b.getFullYear() &&
    a.getMonth() === b.getMonth() &&
    a.getDate() === b.getDate()
  );
}

// RF02: minutos desde a meia-noite, para comparar com o horário de funcionamento.
function minutosDoDia(d: Date): number {
  return d.getHours() * 60 + d.getMinutes();
}

function copia(reserva: Reserva): Reserva {
  return { ...reserva, inicio: new Date(reserva.inicio), fim: new Date(reserva.fim) };
}

export class SistemaLavanderia {
  private readonly usuarios: Map<string, Usuario>;
  private readonly maquinas: Map<string, Maquina>;
  private readonly reservas: Reserva[] = [];
  private proximoId = 1;

  constructor(private readonly opcoes: OpcoesSistema) {
    this.usuarios = new Map(opcoes.usuarios.map((u) => [u.id, u]));
    this.maquinas = new Map(opcoes.maquinas.map((m) => [m.id, m]));
  }

  reservarMaquina(usuarioId: string, maquinaId: string, inicio: Date): Resultado<Reserva> {
    // Fora da entrevista: usuário e máquina precisam existir.
    if (!this.usuarios.has(usuarioId)) return falha(MENSAGENS.usuarioInexistente);
    if (!this.maquinas.has(maquinaId)) return falha(MENSAGENS.maquinaInexistente);

    // RF01: a lavagem dura exatamente 1 hora; o fim é calculado.
    const fim = new Date(inicio.getTime() + DURACAO_LAVAGEM_MIN * MINUTO_MS);

    // RF02: nunca no passado e com no máximo 7 dias de antecedência.
    const antecedenciaH = horasEntre(this.opcoes.relogio.agora(), inicio);
    if (antecedenciaH < 0) return falha(MENSAGENS.horarioPassado);
    if (antecedenciaH > ANTECEDENCIA_MAXIMA_H) return falha(MENSAGENS.antecedenciaMaxima);

    // RF02: todos os dias, das 7h às 22h; a lavagem inteira precisa caber.
    const comeca = minutosDoDia(inicio);
    if (comeca < ABERTURA_MIN || comeca + DURACAO_LAVAGEM_MIN > FECHAMENTO_MIN) {
      return falha(MENSAGENS.foraDoFuncionamento);
    }

    // RF01: a máquina precisa estar livre (encostar é permitido; canceladas não contam).
    const ocupada = this.reservas.some(
      (r) =>
        r.status === "ATIVA" &&
        r.maquinaId === maquinaId &&
        inicio.getTime() < r.fim.getTime() &&
        r.inicio.getTime() < fim.getTime(),
    );
    if (ocupada) return falha(MENSAGENS.conflito);

    const reserva: Reserva = {
      id: `R${this.proximoId++}`,
      maquinaId,
      usuarioId,
      inicio: new Date(inicio),
      fim,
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

    // RF03: o morador cancela só a própria reserva e só antes de a lavagem começar;
    // a zeladoria cancela qualquer reserva a qualquer momento.
    const ehZeladoria = usuario.perfil === "ZELADORIA";
    if (!ehZeladoria) {
      if (reserva.usuarioId !== usuarioId) return falha(MENSAGENS.semPermissaoCancelar);
      if (this.opcoes.relogio.agora().getTime() >= reserva.inicio.getTime()) {
        return falha(MENSAGENS.jaComecou);
      }
    }

    reserva.status = "CANCELADA";

    // RF03: só quando a zeladoria cancela o dono da reserva recebe um e-mail.
    if (ehZeladoria) {
      const dono = this.usuarios.get(reserva.usuarioId) as Usuario;
      const maquina = this.maquinas.get(reserva.maquinaId) as Maquina;
      this.opcoes.notificador.notificar(
        dono.email,
        MENSAGENS.avisoCancelamento(maquina.nome, reserva.inicio),
      );
    }
    return { ok: true, valor: copia(reserva) };
  }

  // RF04: reservas ativas de uma máquina em um dia, em ordem de horário.
  listarReservas(maquinaId: string, data: Date): Reserva[] {
    return this.reservas
      .filter((r) => r.status === "ATIVA" && r.maquinaId === maquinaId && mesmoDia(r.inicio, data))
      .sort((a, b) => a.inicio.getTime() - b.inicio.getTime())
      .map(copia);
  }
}
