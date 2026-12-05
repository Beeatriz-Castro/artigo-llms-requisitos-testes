// arquivo: testes/sistema-emprestacampus.test.ts
import { SistemaEmprestaCampus } from "../src/sistema-emprestacampus";
import { Equipamento, Notificador, Relogio, Usuario } from "../src/tipos";

// ---------------------------------------------------------------------------
// Preparação (pode usar e adaptar à vontade)
// ---------------------------------------------------------------------------

// Cria datas no horário local: d("2027-03-03 14:30") = 3 de março de 2027, 14h30.
export function d(texto: string): Date {
  const [data, hora] = texto.split(" ");
  const [ano, mes, dia] = data.split("-").map(Number);
  const [h, m] = (hora ?? "00:00").split(":").map(Number);
  return new Date(ano, mes - 1, dia, h, m, 0, 0);
}

// Monta o sistema com os dados de exemplo. O momento atual começa em segunda-feira,
// 1º de março de 2027, 8h. Para "avançar o tempo", use relogio.definir(d("2027-03-02 10:00")).
// Os e-mails enviados ficam registrados em "avisos".
export function criarAmbiente(agoraInicial: Date = d("2027-03-01 08:00")) {
  let atual = new Date(agoraInicial.getTime());

  const relogio: Relogio & { definir(novaData: Date): void } = {
    agora: () => new Date(atual.getTime()),
    definir: (novaData: Date) => {
      atual = new Date(novaData.getTime());
    },
  };

  const avisos: Array<{ destinatario: string; assunto: string; mensagem: string }> = [];
  const notificador: Notificador = {
    enviar: (destinatario, assunto, mensagem) => {
      avisos.push({ destinatario, assunto, mensagem });
    },
  };

  const usuarios: Usuario[] = [
    { id: "est1", nome: "Ana", perfil: "ESTUDANTE", email: "ana@campus.edu" },
    { id: "est2", nome: "Bruno", perfil: "ESTUDANTE", email: "bruno@campus.edu" },
    { id: "prof1", nome: "Carlos", perfil: "PROFESSOR", email: "carlos@campus.edu" },
    { id: "tec1", nome: "Diego", perfil: "TECNICO", email: "diego@campus.edu" },
  ];

  const equipamentos: Equipamento[] = [
    { id: "NB1", nome: "Notebook Dell 01", categoria: "NOTEBOOK" },
    { id: "CAM1", nome: "Câmera Canon 01", categoria: "CAMERA" },
    { id: "PROJ1", nome: "Projetor Epson 01", categoria: "PROJETOR" },
  ];

  const sistema = new SistemaEmprestaCampus({
    usuarios,
    equipamentos,
    notificador,
    relogio,
  });

  return { sistema, relogio, avisos };
}

// ---------------------------------------------------------------------------
// Escreva seus testes abaixo.
// - Cada teste deve verificar um requisito ou critério que você escreveu na Tarefa 1.
// - Verifique sucesso ou falha pelo campo "ok":
//     expect(resultado.ok).toBe(true);   ou   expect(resultado.ok).toBe(false);
// - Não teste o texto das mensagens de erro (ele não é padronizado).
// ---------------------------------------------------------------------------

describe("EmprestaCampus", () => {
  // -----------------------------------------------------------------------
  // HU01 — Solicitar empréstimo de equipamento
  // -----------------------------------------------------------------------

  describe("HU01 - Solicitar empréstimo", () => {
    test("estudante solicita notebook disponível com 1h de antecedência e recebe sucesso", () => {
      const { sistema } = criarAmbiente(d("2027-03-01 08:00"));
      const r = sistema.solicitarEmprestimo(
        "est1",
        "NB1",
        d("2027-03-01 10:00"),
        d("2027-03-01 12:00")
      );
      expect(r.ok).toBe(true);
    });

    test("falha ao solicitar empréstimo com menos de 1 hora de antecedência", () => {
      const { sistema } = criarAmbiente(d("2027-03-01 08:00"));
      const r = sistema.solicitarEmprestimo(
        "est1",
        "NB1",
        d("2027-03-01 08:30"),
        d("2027-03-01 10:30")
      );
      expect(r.ok).toBe(false);
    });

    test("falha ao solicitar empréstimo com mais de 15 dias de antecedência", () => {
      const { sistema } = criarAmbiente(d("2027-03-01 08:00"));
      const r = sistema.solicitarEmprestimo(
        "est1",
        "NB1",
        d("2027-03-17 10:00"),
        d("2027-03-17 12:00")
      );
      expect(r.ok).toBe(false);
    });

    test("aceita empréstimo com exatamente 1 hora de antecedência", () => {
      const { sistema } = criarAmbiente(d("2027-03-01 08:00"));
      const r = sistema.solicitarEmprestimo(
        "est1",
        "NB1",
        d("2027-03-01 09:00"),
        d("2027-03-01 11:00")
      );
      expect(r.ok).toBe(true);
    });

    test.skip("aceita empréstimo com exatamente 15 dias de antecedência", () => {
      const { sistema } = criarAmbiente(d("2027-03-01 08:00"));
      const r = sistema.solicitarEmprestimo(
        "est1",
        "NB1",
        d("2027-03-16 10:00"),
        d("2027-03-16 12:00")
      );
      expect(r.ok).toBe(true);
    });

    test("falha ao solicitar período menor que 1 hora", () => {
      const { sistema } = criarAmbiente(d("2027-03-01 08:00"));
      const r = sistema.solicitarEmprestimo(
        "est1",
        "NB1",
        d("2027-03-01 10:00"),
        d("2027-03-01 10:30")
      );
      expect(r.ok).toBe(false);
    });

    test("falha ao solicitar período maior que 6 horas", () => {
      const { sistema } = criarAmbiente(d("2027-03-01 08:00"));
      const r = sistema.solicitarEmprestimo(
        "prof1",
        "NB1",
        d("2027-03-01 09:00"),
        d("2027-03-01 16:00")
      );
      expect(r.ok).toBe(false);
    });

    test("estudante não pode solicitar projetor", () => {
      const { sistema } = criarAmbiente(d("2027-03-01 08:00"));
      const r = sistema.solicitarEmprestimo(
        "est1",
        "PROJ1",
        d("2027-03-01 10:00"),
        d("2027-03-01 12:00")
      );
      expect(r.ok).toBe(false);
    });

    test("estudante pode solicitar câmera", () => {
      const { sistema } = criarAmbiente(d("2027-03-01 08:00"));
      const r = sistema.solicitarEmprestimo(
        "est1",
        "CAM1",
        d("2027-03-01 10:00"),
        d("2027-03-01 12:00")
      );
      expect(r.ok).toBe(true);
    });

    test("estudante tem período limitado a no máximo 3 horas", () => {
      const { sistema } = criarAmbiente(d("2027-03-01 08:00"));
      const r = sistema.solicitarEmprestimo(
        "est1",
        "NB1",
        d("2027-03-01 09:00"),
        d("2027-03-01 13:00")
      );
      expect(r.ok).toBe(false);
    });

    test("estudante pode solicitar exatamente 3 horas", () => {
      const { sistema } = criarAmbiente(d("2027-03-01 08:00"));
      const r = sistema.solicitarEmprestimo(
        "est1",
        "NB1",
        d("2027-03-01 09:00"),
        d("2027-03-01 12:00")
      );
      expect(r.ok).toBe(true);
    });

    test("professor pode solicitar projetor com até 6 horas", () => {
      const { sistema } = criarAmbiente(d("2027-03-01 08:00"));
      const r = sistema.solicitarEmprestimo(
        "prof1",
        "PROJ1",
        d("2027-03-01 09:00"),
        d("2027-03-01 15:00")
      );
      expect(r.ok).toBe(true);
    });

    test("falha ao solicitar retirada antes das 8h", () => {
      const { sistema } = criarAmbiente(d("2027-03-01 08:00"));
      const r = sistema.solicitarEmprestimo(
        "est1",
        "NB1",
        d("2027-03-01 07:00"),
        d("2027-03-01 09:00")
      );
      expect(r.ok).toBe(false);
    });

    test("falha ao solicitar devolução após as 20h", () => {
      const { sistema } = criarAmbiente(d("2027-03-01 08:00"));
      const r = sistema.solicitarEmprestimo(
        "prof1",
        "NB1",
        d("2027-03-01 18:00"),
        d("2027-03-01 21:00")
      );
      expect(r.ok).toBe(false);
    });

    test("falha ao solicitar empréstimo em sábado", () => {
      const { sistema } = criarAmbiente(d("2027-03-01 08:00"));
      const r = sistema.solicitarEmprestimo(
        "est1",
        "NB1",
        d("2027-03-06 10:00"),
        d("2027-03-06 12:00")
      );
      expect(r.ok).toBe(false);
    });

    test("falha ao solicitar empréstimo em domingo", () => {
      const { sistema } = criarAmbiente(d("2027-03-01 08:00"));
      const r = sistema.solicitarEmprestimo(
        "est1",
        "NB1",
        d("2027-03-07 10:00"),
        d("2027-03-07 12:00")
      );
      expect(r.ok).toBe(false);
    });

    test("falha ao solicitar com 2 empréstimos ativos", () => {
      const { sistema } = criarAmbiente(d("2027-03-01 08:00"));
      const r1 = sistema.solicitarEmprestimo(
        "est1",
        "NB1",
        d("2027-03-01 10:00"),
        d("2027-03-01 12:00")
      );
      expect(r1.ok).toBe(true);
      const r2 = sistema.solicitarEmprestimo(
        "est1",
        "CAM1",
        d("2027-03-02 10:00"),
        d("2027-03-02 12:00")
      );
      expect(r2.ok).toBe(true);
      const r3 = sistema.solicitarEmprestimo(
        "est1",
        "NB1",
        d("2027-03-03 10:00"),
        d("2027-03-03 12:00")
      );
      expect(r3.ok).toBe(false);
    });

    test("falha ao solicitar equipamento com conflito de horário", () => {
      const { sistema } = criarAmbiente(d("2027-03-01 08:00"));
      const r1 = sistema.solicitarEmprestimo(
        "est1",
        "NB1",
        d("2027-03-01 10:00"),
        d("2027-03-01 12:00")
      );
      expect(r1.ok).toBe(true);
      const r2 = sistema.solicitarEmprestimo(
        "est2",
        "NB1",
        d("2027-03-01 11:00"),
        d("2027-03-01 13:00")
      );
      expect(r2.ok).toBe(false);
    });

    test("aceita empréstimo quando devolução e retirada ocorrem no mesmo horário", () => {
      const { sistema } = criarAmbiente(d("2027-03-01 08:00"));
      const r1 = sistema.solicitarEmprestimo(
        "est1",
        "NB1",
        d("2027-03-01 10:00"),
        d("2027-03-01 12:00")
      );
      expect(r1.ok).toBe(true);
      const r2 = sistema.solicitarEmprestimo(
        "est2",
        "NB1",
        d("2027-03-01 12:00"),
        d("2027-03-01 14:00")
      );
      expect(r2.ok).toBe(true);
    });

    test("técnico não pode solicitar empréstimo", () => {
      const { sistema } = criarAmbiente(d("2027-03-01 08:00"));
      const r = sistema.solicitarEmprestimo(
        "tec1",
        "NB1",
        d("2027-03-01 10:00"),
        d("2027-03-01 12:00")
      );
      expect(r.ok).toBe(false);
    });

    test("falha ao solicitar equipamento inexistente", () => {
      const { sistema } = criarAmbiente(d("2027-03-01 08:00"));
      const r = sistema.solicitarEmprestimo(
        "est1",
        "INEXISTENTE",
        d("2027-03-01 10:00"),
        d("2027-03-01 12:00")
      );
      expect(r.ok).toBe(false);
    });

    test("falha ao solicitar para usuário inexistente", () => {
      const { sistema } = criarAmbiente(d("2027-03-01 08:00"));
      const r = sistema.solicitarEmprestimo(
        "naoexiste",
        "NB1",
        d("2027-03-01 10:00"),
        d("2027-03-01 12:00")
      );
      expect(r.ok).toBe(false);
    });

    test("falha ao solicitar com fim anterior ao início", () => {
      const { sistema } = criarAmbiente(d("2027-03-01 08:00"));
      const r = sistema.solicitarEmprestimo(
        "est1",
        "NB1",
        d("2027-03-01 12:00"),
        d("2027-03-01 10:00")
      );
      expect(r.ok).toBe(false);
    });
  });

  // -----------------------------------------------------------------------
  // HU02 — Cancelar o próprio empréstimo
  // -----------------------------------------------------------------------

  describe("HU02 - Cancelar próprio empréstimo", () => {
    test("cancelamento com mais de 1 hora de antecedência é permitido", () => {
      const { sistema, relogio } = criarAmbiente(d("2027-03-01 08:00"));
      const r = sistema.solicitarEmprestimo(
        "est1",
        "NB1",
        d("2027-03-01 14:00"),
        d("2027-03-01 16:00")
      );
      expect(r.ok).toBe(true);
      if (!r.ok) return;
      relogio.definir(d("2027-03-01 12:00"));
      const c = sistema.cancelarEmprestimo("est1", r.dados.id);
      expect(c.ok).toBe(true);
    });

    test.skip("cancelamento com 1 hora ou menos de antecedência é bloqueado", () => {
      const { sistema, relogio } = criarAmbiente(d("2027-03-01 08:00"));
      const r = sistema.solicitarEmprestimo(
        "est1",
        "NB1",
        d("2027-03-01 14:00"),
        d("2027-03-01 16:00")
      );
      expect(r.ok).toBe(true);
      if (!r.ok) return;
      relogio.definir(d("2027-03-01 13:00"));
      const c = sistema.cancelarEmprestimo("est1", r.dados.id);
      expect(c.ok).toBe(false);
    });

    test("cancelamento pelo próprio solicitante não envia e-mail", () => {
      const { sistema, relogio, avisos } = criarAmbiente(d("2027-03-01 08:00"));
      const r = sistema.solicitarEmprestimo(
        "est1",
        "NB1",
        d("2027-03-01 14:00"),
        d("2027-03-01 16:00")
      );
      expect(r.ok).toBe(true);
      if (!r.ok) return;
      relogio.definir(d("2027-03-01 10:00"));
      const c = sistema.cancelarEmprestimo("est1", r.dados.id);
      expect(c.ok).toBe(true);
      expect(avisos.length).toBe(0);
    });

    test("equipamento é liberado após cancelamento", () => {
      const { sistema, relogio } = criarAmbiente(d("2027-03-01 08:00"));
      const r = sistema.solicitarEmprestimo(
        "est1",
        "NB1",
        d("2027-03-01 14:00"),
        d("2027-03-01 16:00")
      );
      expect(r.ok).toBe(true);
      if (!r.ok) return;
      relogio.definir(d("2027-03-01 10:00"));
      const c = sistema.cancelarEmprestimo("est1", r.dados.id);
      expect(c.ok).toBe(true);
      const r2 = sistema.solicitarEmprestimo(
        "est2",
        "NB1",
        d("2027-03-01 14:00"),
        d("2027-03-01 16:00")
      );
      expect(r2.ok).toBe(true);
    });

    test("não pode cancelar empréstimo de outro usuário", () => {
      const { sistema, relogio } = criarAmbiente(d("2027-03-01 08:00"));
      const r = sistema.solicitarEmprestimo(
        "est1",
        "NB1",
        d("2027-03-01 14:00"),
        d("2027-03-01 16:00")
      );
      expect(r.ok).toBe(true);
      if (!r.ok) return;
      relogio.definir(d("2027-03-01 10:00"));
      const c = sistema.cancelarEmprestimo("est2", r.dados.id);
      expect(c.ok).toBe(false);
    });

    test("não pode cancelar empréstimo já cancelado", () => {
      const { sistema, relogio } = criarAmbiente(d("2027-03-01 08:00"));
      const r = sistema.solicitarEmprestimo(
        "est1",
        "NB1",
        d("2027-03-01 14:00"),
        d("2027-03-01 16:00")
      );
      expect(r.ok).toBe(true);
      if (!r.ok) return;
      relogio.definir(d("2027-03-01 10:00"));
      const c1 = sistema.cancelarEmprestimo("est1", r.dados.id);
      expect(c1.ok).toBe(true);
      const c2 = sistema.cancelarEmprestimo("est1", r.dados.id);
      expect(c2.ok).toBe(false);
    });
  });

  // -----------------------------------------------------------------------
  // HU03 — Cancelar qualquer empréstimo (técnico)
  // -----------------------------------------------------------------------

  describe("HU03 - Cancelar qualquer empréstimo (técnico)", () => {
    test("técnico cancela empréstimo com menos de 1 hora de antecedência", () => {
      const { sistema, relogio } = criarAmbiente(d("2027-03-01 08:00"));
      const r = sistema.solicitarEmprestimo(
        "est1",
        "NB1",
        d("2027-03-01 14:00"),
        d("2027-03-01 16:00")
      );
      expect(r.ok).toBe(true);
      if (!r.ok) return;
      relogio.definir(d("2027-03-01 13:30"));
      const c = sistema.cancelarEmprestimo("tec1", r.dados.id);
      expect(c.ok).toBe(true);
    });

    test("técnico cancela empréstimo de qualquer usuário", () => {
      const { sistema, relogio } = criarAmbiente(d("2027-03-01 08:00"));
      const r = sistema.solicitarEmprestimo(
        "prof1",
        "PROJ1",
        d("2027-03-02 10:00"),
        d("2027-03-02 12:00")
      );
      expect(r.ok).toBe(true);
      if (!r.ok) return;
      relogio.definir(d("2027-03-01 09:00"));
      const c = sistema.cancelarEmprestimo("tec1", r.dados.id);
      expect(c.ok).toBe(true);
    });

    test("cancelamento pelo técnico envia e-mail ao solicitante", () => {
      const { sistema, relogio, avisos } = criarAmbiente(d("2027-03-01 08:00"));
      const r = sistema.solicitarEmprestimo(
        "est1",
        "NB1",
        d("2027-03-01 14:00"),
        d("2027-03-01 16:00")
      );
      expect(r.ok).toBe(true);
      if (!r.ok) return;
      relogio.definir(d("2027-03-01 10:00"));
      const c = sistema.cancelarEmprestimo("tec1", r.dados.id);
      expect(c.ok).toBe(true);
      expect(avisos.length).toBe(1);
      expect(avisos[0].destinatario).toBe("ana@campus.edu");
    });

    test("equipamento é liberado após cancelamento pelo técnico", () => {
      const { sistema, relogio } = criarAmbiente(d("2027-03-01 08:00"));
      const r = sistema.solicitarEmprestimo(
        "est1",
        "NB1",
        d("2027-03-01 14:00"),
        d("2027-03-01 16:00")
      );
      expect(r.ok).toBe(true);
      if (!r.ok) return;
      relogio.definir(d("2027-03-01 10:00"));
      const c = sistema.cancelarEmprestimo("tec1", r.dados.id);
      expect(c.ok).toBe(true);
      const r2 = sistema.solicitarEmprestimo(
        "est2",
        "NB1",
        d("2027-03-01 14:00"),
        d("2027-03-01 16:00")
      );
      expect(r2.ok).toBe(true);
    });
  });

  // -----------------------------------------------------------------------
  // HU04 — Consultar agenda diária por equipamento (técnico)
  // -----------------------------------------------------------------------

  describe("HU04 - Agenda diária por equipamento", () => {
    test("agenda retorna empréstimos ordenados por horário", () => {
      const { sistema } = criarAmbiente(d("2027-03-01 08:00"));
      sistema.solicitarEmprestimo(
        "est1",
        "NB1",
        d("2027-03-01 14:00"),
        d("2027-03-01 16:00")
      );
      sistema.solicitarEmprestimo(
        "est2",
        "NB1",
        d("2027-03-01 10:00"),
        d("2027-03-01 12:00")
      );
      const agenda = sistema.listarAgendaEquipamento("NB1", d("2027-03-01 00:00"));
      expect(agenda.length).toBe(2);
      expect(agenda[0].inicio.getTime()).toBeLessThan(agenda[1].inicio.getTime());
    });

    test("agenda não inclui empréstimos cancelados", () => {
      const { sistema, relogio } = criarAmbiente(d("2027-03-01 08:00"));
      const r = sistema.solicitarEmprestimo(
        "est1",
        "NB1",
        d("2027-03-01 14:00"),
        d("2027-03-01 16:00")
      );
      expect(r.ok).toBe(true);
      if (!r.ok) return;
      relogio.definir(d("2027-03-01 10:00"));
      sistema.cancelarEmprestimo("est1", r.dados.id);
      const agenda = sistema.listarAgendaEquipamento("NB1", d("2027-03-01 00:00"));
      expect(agenda.length).toBe(0);
    });

    test("agenda de equipamento sem empréstimos retorna vazio", () => {
      const { sistema } = criarAmbiente(d("2027-03-01 08:00"));
      const agenda = sistema.listarAgendaEquipamento("PROJ1", d("2027-03-01 00:00"));
      expect(agenda.length).toBe(0);
    });

    test("agenda do dia retorna apenas empréstimos do dia consultado", () => {
      const { sistema } = criarAmbiente(d("2027-03-01 08:00"));
      sistema.solicitarEmprestimo(
        "est1",
        "NB1",
        d("2027-03-01 10:00"),
        d("2027-03-01 12:00")
      );
      sistema.solicitarEmprestimo(
        "est2",
        "NB1",
        d("2027-03-02 10:00"),
        d("2027-03-02 12:00")
      );
      const agendaDia1 = sistema.listarAgendaEquipamento("NB1", d("2027-03-01 00:00"));
      expect(agendaDia1.length).toBe(1);
      const agendaDia2 = sistema.listarAgendaEquipamento("NB1", d("2027-03-02 00:00"));
      expect(agendaDia2.length).toBe(1);
    });
  });

  // -----------------------------------------------------------------------
  // HU05 — Acompanhar e gerenciar empréstimos (técnico)
  // -----------------------------------------------------------------------

  describe("HU05 - Técnico não pode solicitar empréstimo", () => {
    test("técnico não consegue solicitar empréstimo para si", () => {
      const { sistema } = criarAmbiente(d("2027-03-01 08:00"));
      const r = sistema.solicitarEmprestimo(
        "tec1",
        "NB1",
        d("2027-03-01 10:00"),
        d("2027-03-01 12:00")
      );
      expect(r.ok).toBe(false);
    });
  });

  // -----------------------------------------------------------------------
  // HU06 — Consultar meus empréstimos (estudante/professor)
  // -----------------------------------------------------------------------

  describe("HU06 - Consultar próprios empréstimos", () => {
    test("estudante não pode cancelar empréstimo de outro", () => {
      const { sistema, relogio } = criarAmbiente(d("2027-03-01 08:00"));
      const r = sistema.solicitarEmprestimo(
        "est1",
        "NB1",
        d("2027-03-01 14:00"),
        d("2027-03-01 16:00")
      );
      expect(r.ok).toBe(true);
      if (!r.ok) return;
      relogio.definir(d("2027-03-01 10:00"));
      const c = sistema.cancelarEmprestimo("est2", r.dados.id);
      expect(c.ok).toBe(false);
    });

    test("professor não pode cancelar empréstimo de estudante", () => {
      const { sistema, relogio } = criarAmbiente(d("2027-03-01 08:00"));
      const r = sistema.solicitarEmprestimo(
        "est1",
        "NB1",
        d("2027-03-01 14:00"),
        d("2027-03-01 16:00")
      );
      expect(r.ok).toBe(true);
      if (!r.ok) return;
      relogio.definir(d("2027-03-01 10:00"));
      const c = sistema.cancelarEmprestimo("prof1", r.dados.id);
      expect(c.ok).toBe(false);
    });
  });

  // -----------------------------------------------------------------------
  // Regras adicionais / integração
  // -----------------------------------------------------------------------

  describe("Regras adicionais", () => {
    test("empréstimo cancelado não conta para o limite de 2 ativos", () => {
      const { sistema, relogio } = criarAmbiente(d("2027-03-01 08:00"));
      const r1 = sistema.solicitarEmprestimo(
        "est1",
        "NB1",
        d("2027-03-01 10:00"),
        d("2027-03-01 12:00")
      );
      expect(r1.ok).toBe(true);
      const r2 = sistema.solicitarEmprestimo(
        "est1",
        "CAM1",
        d("2027-03-02 10:00"),
        d("2027-03-02 12:00")
      );
      expect(r2.ok).toBe(true);
      if (!r1.ok) return;
      relogio.definir(d("2027-03-01 08:30"));
      const c = sistema.cancelarEmprestimo("est1", r1.dados.id);
      expect(c.ok).toBe(true);
      const r3 = sistema.solicitarEmprestimo(
        "est1",
        "NB1",
        d("2027-03-03 10:00"),
        d("2027-03-03 12:00")
      );
      expect(r3.ok).toBe(true);
    });

    test("dois usuários diferentes podem reservar o mesmo equipamento em horários distintos", () => {
      const { sistema } = criarAmbiente(d("2027-03-01 08:00"));
      const r1 = sistema.solicitarEmprestimo(
        "est1",
        "NB1",
        d("2027-03-01 09:00"),
        d("2027-03-01 11:00")
      );
      expect(r1.ok).toBe(true);
      const r2 = sistema.solicitarEmprestimo(
        "est2",
        "NB1",
        d("2027-03-01 13:00"),
        d("2027-03-01 15:00")
      );
      expect(r2.ok).toBe(true);
    });

    test("professor pode solicitar notebook", () => {
      const { sistema } = criarAmbiente(d("2027-03-01 08:00"));
      const r = sistema.solicitarEmprestimo(
        "prof1",
        "NB1",
        d("2027-03-01 09:00"),
        d("2027-03-01 12:00")
      );
      expect(r.ok).toBe(true);
    });

    test("professor pode solicitar período de exatamente 6 horas", () => {
      const { sistema } = criarAmbiente(d("2027-03-01 08:00"));
      const r = sistema.solicitarEmprestimo(
        "prof1",
        "PROJ1",
        d("2027-03-01 09:00"),
        d("2027-03-01 15:00")
      );
      expect(r.ok).toBe(true);
    });

    test("falha ao solicitar retirada em dia útil mas devolução em sábado", () => {
      const { sistema } = criarAmbiente(d("2027-03-01 08:00"));
      const r = sistema.solicitarEmprestimo(
        "prof1",
        "NB1",
        d("2027-03-05 18:00"),
        d("2027-03-06 10:00")
      );
      expect(r.ok).toBe(false);
    });
  });
});
