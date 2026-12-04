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
  // =========================================================================
  // HU01 — Solicitar empréstimo de equipamento
  // =========================================================================
  describe("HU01 — Solicitar empréstimo", () => {
    test("estudante pode solicitar notebook com período válido de 2h", () => {
      const { sistema } = criarAmbiente();
      const r = sistema.solicitarEmprestimo(
        "est1",
        "NB1",
        d("2027-03-01 10:00"),
        d("2027-03-01 12:00")
      );
      expect(r.ok).toBe(true);
    });

    test("professor pode solicitar câmera com período válido de 5h", () => {
      const { sistema } = criarAmbiente();
      const r = sistema.solicitarEmprestimo(
        "prof1",
        "CAM1",
        d("2027-03-01 10:00"),
        d("2027-03-01 15:00")
      );
      expect(r.ok).toBe(true);
    });

    test("período de exatamente 1 hora é permitido", () => {
      const { sistema } = criarAmbiente();
      const r = sistema.solicitarEmprestimo(
        "est1",
        "NB1",
        d("2027-03-01 10:00"),
        d("2027-03-01 11:00")
      );
      expect(r.ok).toBe(true);
    });

    test("período inferior a 1 hora é rejeitado", () => {
      const { sistema } = criarAmbiente();
      const r = sistema.solicitarEmprestimo(
        "est1",
        "NB1",
        d("2027-03-01 10:00"),
        d("2027-03-01 10:30")
      );
      expect(r.ok).toBe(false);
    });

    test("professor não pode solicitar período superior a 6 horas", () => {
      const { sistema } = criarAmbiente();
      const r = sistema.solicitarEmprestimo(
        "prof1",
        "NB1",
        d("2027-03-01 10:00"),
        d("2027-03-01 17:00")
      );
      expect(r.ok).toBe(false);
    });

    test("professor pode solicitar período de exatamente 6 horas", () => {
      const { sistema } = criarAmbiente();
      const r = sistema.solicitarEmprestimo(
        "prof1",
        "NB1",
        d("2027-03-01 10:00"),
        d("2027-03-01 16:00")
      );
      expect(r.ok).toBe(true);
    });

    test("estudante não pode solicitar período superior a 3 horas", () => {
      const { sistema } = criarAmbiente();
      const r = sistema.solicitarEmprestimo(
        "est1",
        "NB1",
        d("2027-03-01 10:00"),
        d("2027-03-01 14:00")
      );
      expect(r.ok).toBe(false);
    });

    test("estudante pode solicitar período de exatamente 3 horas", () => {
      const { sistema } = criarAmbiente();
      const r = sistema.solicitarEmprestimo(
        "est1",
        "NB1",
        d("2027-03-01 10:00"),
        d("2027-03-01 13:00")
      );
      expect(r.ok).toBe(true);
    });

    test("período que atravessa dias é rejeitado", () => {
      const { sistema } = criarAmbiente();
      const r = sistema.solicitarEmprestimo(
        "prof1",
        "NB1",
        d("2027-03-01 18:00"),
        d("2027-03-02 10:00")
      );
      expect(r.ok).toBe(false);
    });

    test("fim anterior ao início é rejeitado", () => {
      const { sistema } = criarAmbiente();
      const r = sistema.solicitarEmprestimo(
        "est1",
        "NB1",
        d("2027-03-01 12:00"),
        d("2027-03-01 10:00")
      );
      expect(r.ok).toBe(false);
    });

    test("estudante não pode solicitar projetor", () => {
      const { sistema } = criarAmbiente();
      const r = sistema.solicitarEmprestimo(
        "est1",
        "PROJ1",
        d("2027-03-01 10:00"),
        d("2027-03-01 11:00")
      );
      expect(r.ok).toBe(false);
    });

    test("professor pode solicitar projetor", () => {
      const { sistema } = criarAmbiente();
      const r = sistema.solicitarEmprestimo(
        "prof1",
        "PROJ1",
        d("2027-03-01 10:00"),
        d("2027-03-01 12:00")
      );
      expect(r.ok).toBe(true);
    });

    test("técnico não pode solicitar empréstimo para si", () => {
      const { sistema } = criarAmbiente();
      const r = sistema.solicitarEmprestimo(
        "tec1",
        "NB1",
        d("2027-03-01 10:00"),
        d("2027-03-01 11:00")
      );
      expect(r.ok).toBe(false);
    });

    test("retirada com menos de 1 hora de antecedência é rejeitada", () => {
      const { sistema } = criarAmbiente(d("2027-03-01 08:00"));
      const r = sistema.solicitarEmprestimo(
        "est1",
        "NB1",
        d("2027-03-01 08:30"),
        d("2027-03-01 10:00")
      );
      expect(r.ok).toBe(false);
    });

    test("retirada com exatamente 1 hora de antecedência é permitida", () => {
      const { sistema } = criarAmbiente(d("2027-03-01 08:00"));
      const r = sistema.solicitarEmprestimo(
        "est1",
        "NB1",
        d("2027-03-01 09:00"),
        d("2027-03-01 11:00")
      );
      expect(r.ok).toBe(true);
    });

    test("retirada com mais de 15 dias de antecedência é rejeitada", () => {
      const { sistema } = criarAmbiente(d("2027-03-01 08:00"));
      const r = sistema.solicitarEmprestimo(
        "prof1",
        "NB1",
        d("2027-03-17 10:00"),
        d("2027-03-17 12:00")
      );
      expect(r.ok).toBe(false);
    });

    test("retirada com exatamente 15 dias de antecedência é permitida", () => {
      const { sistema } = criarAmbiente(d("2027-03-01 08:00"));
      const r = sistema.solicitarEmprestimo(
        "prof1",
        "NB1",
        d("2027-03-16 10:00"),
        d("2027-03-16 12:00")
      );
      expect(r.ok).toBe(true);
    });

    test("retirada antes das 8h é rejeitada", () => {
      const { sistema } = criarAmbiente(d("2027-03-01 06:00"));
      const r = sistema.solicitarEmprestimo(
        "prof1",
        "NB1",
        d("2027-03-01 07:00"),
        d("2027-03-01 09:00")
      );
      expect(r.ok).toBe(false);
    });

    test("devolução após as 20h é rejeitada", () => {
      const { sistema } = criarAmbiente();
      const r = sistema.solicitarEmprestimo(
        "prof1",
        "NB1",
        d("2027-03-01 18:00"),
        d("2027-03-01 21:00")
      );
      expect(r.ok).toBe(false);
    });

    test("retirada em sábado é rejeitada", () => {
      const { sistema } = criarAmbiente(d("2027-03-01 08:00"));
      // 6 de março de 2027 é sábado
      const r = sistema.solicitarEmprestimo(
        "prof1",
        "NB1",
        d("2027-03-06 10:00"),
        d("2027-03-06 12:00")
      );
      expect(r.ok).toBe(false);
    });

    test("retirada em domingo é rejeitada", () => {
      const { sistema } = criarAmbiente(d("2027-03-01 08:00"));
      // 7 de março de 2027 é domingo
      const r = sistema.solicitarEmprestimo(
        "prof1",
        "NB1",
        d("2027-03-07 10:00"),
        d("2027-03-07 12:00")
      );
      expect(r.ok).toBe(false);
    });

    test("usuário inexistente é rejeitado", () => {
      const { sistema } = criarAmbiente();
      const r = sistema.solicitarEmprestimo(
        "nao-existe",
        "NB1",
        d("2027-03-01 10:00"),
        d("2027-03-01 11:00")
      );
      expect(r.ok).toBe(false);
    });

    test("equipamento inexistente é rejeitado", () => {
      const { sistema } = criarAmbiente();
      const r = sistema.solicitarEmprestimo(
        "est1",
        "nao-existe",
        d("2027-03-01 10:00"),
        d("2027-03-01 11:00")
      );
      expect(r.ok).toBe(false);
    });
  });

  // =========================================================================
  // HU02 — Impedir conflito de uso do mesmo equipamento
  // =========================================================================
  describe("HU02 — Conflito de uso", () => {
    test("empréstimo sobreposto no mesmo equipamento é rejeitado", () => {
      const { sistema } = criarAmbiente();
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

    test("empréstimo contido em outro é rejeitado", () => {
      const { sistema } = criarAmbiente();
      sistema.solicitarEmprestimo(
        "est1",
        "NB1",
        d("2027-03-01 10:00"),
        d("2027-03-01 13:00")
      );
      const r = sistema.solicitarEmprestimo(
        "est2",
        "NB1",
        d("2027-03-01 11:00"),
        d("2027-03-01 12:00")
      );
      expect(r.ok).toBe(false);
    });

    test("horários que encostam (fim = início) são permitidos", () => {
      const { sistema } = criarAmbiente();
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

    test("mesmo horário em equipamentos diferentes é permitido", () => {
      const { sistema } = criarAmbiente();
      const r1 = sistema.solicitarEmprestimo(
        "est1",
        "NB1",
        d("2027-03-01 10:00"),
        d("2027-03-01 12:00")
      );
      expect(r1.ok).toBe(true);

      const r2 = sistema.solicitarEmprestimo(
        "est2",
        "CAM1",
        d("2027-03-01 10:00"),
        d("2027-03-01 12:00")
      );
      expect(r2.ok).toBe(true);
    });

    test("empréstimo cancelado não bloqueia novo pedido no mesmo horário", () => {
      const { sistema } = criarAmbiente();
      const r1 = sistema.solicitarEmprestimo(
        "est1",
        "NB1",
        d("2027-03-01 10:00"),
        d("2027-03-01 12:00")
      );
      expect(r1.ok).toBe(true);
      if (r1.ok) {
        const rc = sistema.cancelarEmprestimo("est1", r1.dados.id);
        expect(rc.ok).toBe(true);
      }

      const r2 = sistema.solicitarEmprestimo(
        "est2",
        "NB1",
        d("2027-03-01 10:00"),
        d("2027-03-01 12:00")
      );
      expect(r2.ok).toBe(true);
    });
  });

  // =========================================================================
  // HU03 — Limitar empréstimos ativos por pessoa
  // =========================================================================
  describe("HU03 — Limite de empréstimos ativos", () => {
    test("terceiro empréstimo ativo é rejeitado", () => {
      const { sistema } = criarAmbiente();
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
        d("2027-03-01 13:00"),
        d("2027-03-01 15:00")
      );
      expect(r2.ok).toBe(true);
      const r3 = sistema.solicitarEmprestimo(
        "est1",
        "NB1",
        d("2027-03-02 10:00"),
        d("2027-03-02 12:00")
      );
      expect(r3.ok).toBe(false);
    });

    test("empréstimos futuros contam para o limite", () => {
      const { sistema } = criarAmbiente();
      const r1 = sistema.solicitarEmprestimo(
        "prof1",
        "NB1",
        d("2027-03-02 10:00"),
        d("2027-03-02 12:00")
      );
      expect(r1.ok).toBe(true);
      const r2 = sistema.solicitarEmprestimo(
        "prof1",
        "CAM1",
        d("2027-03-03 10:00"),
        d("2027-03-03 12:00")
      );
      expect(r2.ok).toBe(true);
      const r3 = sistema.solicitarEmprestimo(
        "prof1",
        "PROJ1",
        d("2027-03-04 10:00"),
        d("2027-03-04 12:00")
      );
      expect(r3.ok).toBe(false);
    });

    test("cancelar um empréstimo libera vaga para novo pedido", () => {
      const { sistema } = criarAmbiente();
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
        d("2027-03-01 13:00"),
        d("2027-03-01 15:00")
      );
      expect(r2.ok).toBe(true);
      if (r1.ok) {
        expect(sistema.cancelarEmprestimo("est1", r1.dados.id).ok).toBe(true);
      }
      const r3 = sistema.solicitarEmprestimo(
        "est1",
        "NB1",
        d("2027-03-02 10:00"),
        d("2027-03-02 12:00")
      );
      expect(r3.ok).toBe(true);
    });

    test("limite é por pessoa, não global", () => {
      const { sistema } = criarAmbiente();
      sistema.solicitarEmprestimo("est1", "NB1", d("2027-03-01 10:00"), d("2027-03-01 12:00"));
      sistema.solicitarEmprestimo("est1", "CAM1", d("2027-03-01 13:00"), d("2027-03-01 15:00"));
      const r = sistema.solicitarEmprestimo(
        "est2",
        "NB1",
        d("2027-03-01 10:00"),
        d("2027-03-01 12:00")
      );
      // est2 não tem empréstimos; mas NB1 está ocupado por est1 nesse horário
      expect(r.ok).toBe(false);
    });
  });

  // =========================================================================
  // HU04 — Cancelar o próprio empréstimo
  // =========================================================================
  describe("HU04 — Cancelamento pelo próprio usuário", () => {
    test("cancelamento até 1h antes da retirada é permitido", () => {
      const { sistema } = criarAmbiente(d("2027-03-01 08:00"));
      const r = sistema.solicitarEmprestimo(
        "est1",
        "NB1",
        d("2027-03-01 10:00"),
        d("2027-03-01 12:00")
      );
      expect(r.ok).toBe(true);
      if (r.ok) {
        const rc = sistema.cancelarEmprestimo("est1", r.dados.id);
        expect(rc.ok).toBe(true);
      }
    });

    test("cancelamento a menos de 1h da retirada é rejeitado para estudante", () => {
      const { sistema, relogio } = criarAmbiente(d("2027-03-01 08:00"));
      const r = sistema.solicitarEmprestimo(
        "est1",
        "NB1",
        d("2027-03-01 10:00"),
        d("2027-03-01 12:00")
      );
      expect(r.ok).toBe(true);
      relogio.definir(d("2027-03-01 09:30"));
      if (r.ok) {
        const rc = sistema.cancelarEmprestimo("est1", r.dados.id);
        expect(rc.ok).toBe(false);
      }
    });

    test("cancelamento a menos de 1h da retirada é rejeitado para professor", () => {
      const { sistema, relogio } = criarAmbiente(d("2027-03-01 08:00"));
      const r = sistema.solicitarEmprestimo(
        "prof1",
        "NB1",
        d("2027-03-01 10:00"),
        d("2027-03-01 12:00")
      );
      expect(r.ok).toBe(true);
      relogio.definir(d("2027-03-01 09:30"));
      if (r.ok) {
        const rc = sistema.cancelarEmprestimo("prof1", r.dados.id);
        expect(rc.ok).toBe(false);
      }
    });

    test("cancelamento próprio não envia e-mail", () => {
      const { sistema, avisos } = criarAmbiente(d("2027-03-01 08:00"));
      const r = sistema.solicitarEmprestimo(
        "est1",
        "NB1",
        d("2027-03-01 10:00"),
        d("2027-03-01 12:00")
      );
      expect(r.ok).toBe(true);
      const antes = avisos.length;
      if (r.ok) {
        expect(sistema.cancelarEmprestimo("est1", r.dados.id).ok).toBe(true);
      }
      expect(avisos.length).toBe(antes);
    });

    test("usuário não pode cancelar empréstimo de outra pessoa", () => {
      const { sistema } = criarAmbiente(d("2027-03-01 08:00"));
      const r = sistema.solicitarEmprestimo(
        "est1",
        "NB1",
        d("2027-03-01 10:00"),
        d("2027-03-01 12:00")
      );
      expect(r.ok).toBe(true);
      if (r.ok) {
        const rc = sistema.cancelarEmprestimo("est2", r.dados.id);
        expect(rc.ok).toBe(false);
      }
    });

    test("cancelar empréstimo inexistente é rejeitado", () => {
      const { sistema } = criarAmbiente();
      const rc = sistema.cancelarEmprestimo("est1", "nao-existe");
      expect(rc.ok).toBe(false);
    });
  });

  // =========================================================================
  // HU05 — Cancelar qualquer empréstimo (técnico)
  // =========================================================================
  describe("HU05 — Cancelamento pelo técnico", () => {
    test("técnico pode cancelar empréstimo a menos de 1h da retirada", () => {
      const { sistema, relogio } = criarAmbiente(d("2027-03-01 08:00"));
      const r = sistema.solicitarEmprestimo(
        "est1",
        "NB1",
        d("2027-03-01 10:00"),
        d("2027-03-01 12:00")
      );
      expect(r.ok).toBe(true);
      relogio.definir(d("2027-03-01 09:30"));
      if (r.ok) {
        const rc = sistema.cancelarEmprestimo("tec1", r.dados.id);
        expect(rc.ok).toBe(true);
      }
    });

    test("técnico pode cancelar empréstimo de qualquer usuário", () => {
      const { sistema } = criarAmbiente(d("2027-03-01 08:00"));
      const r = sistema.solicitarEmprestimo(
        "prof1",
        "PROJ1",
        d("2027-03-01 10:00"),
        d("2027-03-01 12:00")
      );
      expect(r.ok).toBe(true);
      if (r.ok) {
        const rc = sistema.cancelarEmprestimo("tec1", r.dados.id);
        expect(rc.ok).toBe(true);
      }
    });

    test("cancelamento pelo técnico envia e-mail ao solicitante", () => {
      const { sistema, avisos } = criarAmbiente(d("2027-03-01 08:00"));
      const r = sistema.solicitarEmprestimo(
        "est1",
        "NB1",
        d("2027-03-01 10:00"),
        d("2027-03-01 12:00")
      );
      expect(r.ok).toBe(true);
      const antes = avisos.length;
      if (r.ok) {
        expect(sistema.cancelarEmprestimo("tec1", r.dados.id).ok).toBe(true);
      }
      expect(avisos.length).toBe(antes + 1);
      expect(avisos[avisos.length - 1].destinatario).toBe("ana@campus.edu");
    });
  });

  // =========================================================================
  // HU06 — Consultar agenda diária por equipamento
  // =========================================================================
  describe("HU06 — Agenda diária por equipamento", () => {
    test("agenda retorna empréstimos do dia ordenados por horário", () => {
      const { sistema } = criarAmbiente(d("2027-03-01 08:00"));
      const r1 = sistema.solicitarEmprestimo(
        "est1",
        "NB1",
        d("2027-03-01 14:00"),
        d("2027-03-01 16:00")
      );
      expect(r1.ok).toBe(true);
      const r2 = sistema.solicitarEmprestimo(
        "prof1",
        "NB1",
        d("2027-03-01 10:00"),
        d("2027-03-01 12:00")
      );
      expect(r2.ok).toBe(true);

      const agenda = sistema.listarAgendaEquipamento("NB1", d("2027-03-01 00:00"));
      expect(agenda.length).toBe(2);
      expect(agenda[0].inicio.getTime()).toBeLessThan(agenda[1].inicio.getTime());
      expect(agenda[0].inicio.getTime()).toBe(d("2027-03-01 10:00").getTime());
      expect(agenda[1].inicio.getTime()).toBe(d("2027-03-01 14:00").getTime());
    });

    test("agenda não inclui empréstimos de outros dias", () => {
      const { sistema } = criarAmbiente(d("2027-03-01 08:00"));
      sistema.solicitarEmprestimo("est1", "NB1", d("2027-03-01 10:00"), d("2027-03-01 12:00"));
      sistema.solicitarEmprestimo("est1", "NB1", d("2027-03-02 10:00"), d("2027-03-02 12:00"));

      const agenda = sistema.listarAgendaEquipamento("NB1", d("2027-03-01 00:00"));
      expect(agenda.length).toBe(1);
      expect(agenda[0].inicio.getTime()).toBe(d("2027-03-01 10:00").getTime());
    });

    test("agenda não inclui empréstimos cancelados", () => {
      const { sistema } = criarAmbiente(d("2027-03-01 08:00"));
      const r = sistema.solicitarEmprestimo(
        "est1",
        "NB1",
        d("2027-03-01 10:00"),
        d("2027-03-01 12:00")
      );
      expect(r.ok).toBe(true);
      if (r.ok) {
        expect(sistema.cancelarEmprestimo("est1", r.dados.id).ok).toBe(true);
      }
      const agenda = sistema.listarAgendaEquipamento("NB1", d("2027-03-01 00:00"));
      expect(agenda.length).toBe(0);
    });

    test("agenda de equipamento sem empréstimos é vazia", () => {
      const { sistema } = criarAmbiente();
      const agenda = sistema.listarAgendaEquipamento("CAM1", d("2027-03-01 00:00"));
      expect(agenda.length).toBe(0);
    });

    test("agenda de equipamento inexistente é vazia", () => {
      const { sistema } = criarAmbiente();
      const agenda = sistema.listarAgendaEquipamento("nao-existe", d("2027-03-01 00:00"));
      expect(agenda.length).toBe(0);
    });
  });

  // =========================================================================
  // RNF — Desempenho: consulta de disponibilidade em até 2 segundos
  // =========================================================================
  describe("RNF — Desempenho", () => {
    test("listarAgendaEquipamento responde em menos de 2 segundos", () => {
      const { sistema } = criarAmbiente();
      // Popula com alguns empréstimos
      sistema.solicitarEmprestimo("est1", "NB1", d("2027-03-01 10:00"), d("2027-03-01 12:00"));
      sistema.solicitarEmpréstimo("est2", "NB1", d("2027-03-01 13:00"), d("2027-03-01 15:00"));

      const inicio = Date.now();
      sistema.listarAgendaEquipamento("NB1", d("2027-03-01 00:00"));
      const duracao = Date.now() - inicio;
      expect(duracao).toBeLessThan(2000);
    });
  });
});
