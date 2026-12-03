import {
  Emprestimo,
  Equipamento,
  Notificador,
  OpcoesSistema,
  Relogio,
  Resultado,
  Usuario,
} from "./tipos";

const UM_MINUTO_MS = 60 * 1000;
const UMA_HORA_MS = 60 * UM_MINUTO_MS;
const QUINZE_DIAS_MS = 15 * 24 * UMA_HORA_MS;

export class SistemaEmprestaCampus {
  private readonly usuarios: Map<string, Usuario>;
  private readonly equipamentos: Map<string, Equipamento>;
  private readonly notificador: Notificador;
  private readonly relogio: Relogio;
  private readonly emprestimos: Emprestimo[] = [];
  private proximoId = 1;

  constructor(opcoes: OpcoesSistema) {
    this.usuarios = new Map(opcoes.usuarios.map((u) => [u.id, u]));
    this.equipamentos = new Map(opcoes.equipamentos.map((e) => [e.id, e]));
    this.notificador = opcoes.notificador;
    this.relogio = opcoes.relogio;
  }

  solicitarEmprestimo(
    usuarioId: string,
    equipamentoId: string,
    inicio: Date,
    fim: Date
  ): Resultado<Emprestimo> {
    // Fora da entrevista: usuário inexistente
    const usuario = this.usuarios.get(usuarioId);
    if (!usuario) {
      return { ok: false, erro: "Usuário não encontrado" };
    }

    // Fora da entrevista: equipamento inexistente
    const equipamento = this.equipamentos.get(equipamentoId);
    if (!equipamento) {
      return { ok: false, erro: "Equipamento não encontrado" };
    }

    // RF01: técnicos não solicitam empréstimos para si
    if (usuario.perfil === "TECNICO") {
      return { ok: false, erro: "Técnicos não podem solicitar empréstimos" };
    }

    // RF02: duração mínima de 1 hora, máxima de 6 horas, no mesmo dia
    const duracaoMs = fim.getTime() - inicio.getTime();
    if (!this.mesmoDia(inicio, fim)) {
      return { ok: false, erro: "Empréstimo deve começar e terminar no mesmo dia" };
    }
    if (duracaoMs < UMA_HORA_MS || duracaoMs > 6 * UMA_HORA_MS) {
      return { ok: false, erro: "Duração deve ser entre 1 e 6 horas" };
    }

    // RF03: estudantes não podem emprestar projetores e têm limite de 3 horas
    if (usuario.perfil === "ESTUDANTE") {
      if (equipamento.categoria === "PROJETOR") {
        return { ok: false, erro: "Estudantes não podem emprestar projetores" };
      }
      if (duracaoMs > 3 * UMA_HORA_MS) {
        return { ok: false, erro: "Estudantes podem emprestar por no máximo 3 horas" };
      }
    }

    // RF04: antecedência mínima de 1 hora e máxima de 15 dias
    const agora = this.relogio.agora();
    const antecedenciaMs = inicio.getTime() - agora.getTime();
    if (antecedenciaMs < UMA_HORA_MS || antecedenciaMs > QUINZE_DIAS_MS) {
      return { ok: false, erro: "Antecedência deve ser entre 1 hora e 15 dias" };
    }

    // RF05: segunda a sexta, das 8h às 20h
    const diaSemana = inicio.getDay();
    if (diaSemana === 0 || diaSemana === 6) {
      return { ok: false, erro: "Setor fechado aos sábados e domingos" };
    }
    const inicioMinutos = inicio.getHours() * 60 + inicio.getMinutes();
    const fimMinutos = fim.getHours() * 60 + fim.getMinutes();
    if (inicioMinutos < 8 * 60 || fimMinutos > 20 * 60) {
      return { ok: false, erro: "Empréstimo fora do horário de funcionamento (8h às 20h)" };
    }

    // RF06: sem sobreposição no mesmo equipamento (encostados permitidos; cancelados não contam)
    const conflito = this.emprestimos.some(
      (e) =>
        e.status === "ATIVO" &&
        e.equipamentoId === equipamentoId &&
        inicio.getTime() < e.fim.getTime() &&
        fim.getTime() > e.inicio.getTime()
    );
    if (conflito) {
      return { ok: false, erro: "Equipamento já possui empréstimo nesse horário" };
    }

    // RF07: no máximo 2 empréstimos ativos por pessoa
    const ativosUsuario = this.emprestimos.filter(
      (e) =>
        e.status === "ATIVO" &&
        e.usuarioId === usuarioId &&
        e.fim.getTime() > agora.getTime()
    ).length;
    if (ativosUsuario >= 2) {
      return { ok: false, erro: "Limite de 2 empréstimos ativos por pessoa atingido" };
    }

    const emprestimo: Emprestimo = {
      id: `EMP-${this.proximoId++}`,
      usuarioId,
      equipamentoId,
      inicio: new Date(inicio.getTime()),
      fim: new Date(fim.getTime()),
      status: "ATIVO",
    };
    this.emprestimos.push(emprestimo);

    return { ok: true, dados: emprestimo };
  }

  cancelarEmprestimo(
    usuarioId: string,
    emprestimoId: string
  ): Resultado<Emprestimo> {
    // Fora da entrevista: usuário inexistente
    const usuario = this.usuarios.get(usuarioId);
    if (!usuario) {
      return { ok: false, erro: "Usuário não encontrado" };
    }

    // Fora da entrevista: empréstimo inexistente
    const emprestimo = this.emprestimos.find((e) => e.id === emprestimoId);
    if (!emprestimo) {
      return { ok: false, erro: "Empréstimo não encontrado" };
    }

    // Fora da entrevista: cancelar empréstimo já cancelado
    if (emprestimo.status === "CANCELADO") {
      return { ok: false, erro: "Empréstimo já está cancelado" };
    }

    // RF08: solicitante cancela o próprio até 1 hora antes; técnico cancela qualquer um a qualquer momento
    if (usuario.perfil !== "TECNICO") {
      if (emprestimo.usuarioId !== usuarioId) {
        return { ok: false, erro: "Apenas o solicitante ou um técnico pode cancelar" };
      }
      const agora = this.relogio.agora();
      const antecedenciaMs = emprestimo.inicio.getTime() - agora.getTime();
      if (antecedenciaMs < UMA_HORA_MS) {
        return { ok: false, erro: "Cancelamento permitido apenas com 1 hora de antecedência" };
      }
    }

    emprestimo.status = "CANCELADO";

    // RF09: notificar solicitante por e-mail somente quando o técnico cancela
    if (usuario.perfil === "TECNICO") {
      const solicitante = this.usuarios.get(emprestimo.usuarioId)!;
      this.notificador.enviar(
        solicitante.email,
        "Empréstimo cancelado",
        `Seu empréstimo ${emprestimo.id} foi cancelado pelo setor.`
      );
    }

    return { ok: true, dados: emprestimo };
  }

  // RF10: agenda do dia do equipamento em ordem de horário, sem cancelados
  listarAgendaEquipamento(equipamentoId: string, data: Date): Emprestimo[] {
    return this.emprestimos
      .filter(
        (e) =>
          e.status === "ATIVO" &&
          e.equipamentoId === equipamentoId &&
          this.mesmoDia(e.inicio, data)
      )
      .sort((a, b) => a.inicio.getTime() - b.inicio.getTime());
  }

  private mesmoDia(a: Date, b: Date): boolean {
    return (
      a.getFullYear() === b.getFullYear() &&
      a.getMonth() === b.getMonth() &&
      a.getDate() === b.getDate()
    );
  }
}