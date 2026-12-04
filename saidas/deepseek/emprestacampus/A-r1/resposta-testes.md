```typescript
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
  // -------------------------------------------------------------------------
  // HU01 — Solicitar empréstimo
  // -------------------------------------------------------------------------

  describe("HU01 — Solicitar empréstimo", () => {
    test("estudante consegue solicitar notebook válido", () => {
      const { sistema } = criarAmbiente();
      const r = sistema.solicitarEmprestimo(
        "est1",
        "NB1",
        d("2027-03-01 10:00"),
        d("2027-03-01 13:00")
      );
      expect(r.ok).toBe(true);
    });

    test("estudante consegue solicitar câmera válida", () => {
      const { sistema } = criarAmbiente();
      const r = sistema.solicitarEmprestimo(
        "est1",
        "CAM1",
        d("2027-03-01 10:00"),
        d("2027-03-01 12:00")
      );
      expect(r.ok).toBe(true);
    });

    test("estudante não pode solicitar projetor", () => {
      const { sistema } = criarAmbiente();
      const r = sistema.solicitarEmprestimo(
        "est1",
        "PROJ1",
        d("2027-03-01 10:00"),
        d("2027-03-01 12:00")
      );
      expect(r.ok).toBe(false);
    });

    test("professor pode solicitar projetor", () => {
      const { sistema } = criarAmbiente();
      const r = sistema.solicitarEmprestimo(
        "prof1",
        "PROJ1",
        d("2027-03-01 10:00"),
        d("2027-03-01 14:00")
      );
      expect(r.ok).toBe(true);
    });

    test("professor pode solicitar notebook e câmera", () => {
      const { sistema } = criarAmbiente();
      const r1 = sistema.solicitarEmprestimo(
        "prof1",
        "NB1",
        d("2027-03-01 10:00"),
        d("2027-03-01 12:00")
      );
      expect(r1.ok).toBe(true);
      const r2 = sistema.solicitarEmprestimo(
        "prof1",
        "CAM1",
        d("2027-03-01 13:00"),
        d("2027-03-01 15:00")
      );
      expect(r2.ok).toBe(true);
    });

    test("empréstimo deve ser no mesmo dia", () => {
      const { sistema } = criarAmbiente();
      const r = sistema.solicitarEmprestimo(
        "prof1",
        "NB1",
        d("2027-03-01 10:00"),
        d("2027-03-02 12:00")
      );
      expect(r.ok).toBe(false);
    });

    test("duração mínima de 1 hora", () => {
      const { sistema } = criarAmbiente();
      const r = sistema.solicitarEmprestimo(
        "prof1",
        "NB1",
        d("2027-03-01 10:00"),
        d("2027-03-01 10:30")
      );
      expect(r.ok).toBe(false);
    });

    test("duração de exatamente 1 hora é permitida", () => {
      const { sistema } = criarAmbiente();
      const r = sistema.solicitarEmprestimo(
        "prof1",
        "NB1",
        d("2027-03-01 10:00"),
        d("2027-03-01 11:00")
      );
      expect(r.ok).toBe(true);
    });

    test("duração máxima de 6 horas para professor", () => {
      const { sistema } = criarAmbiente();
      const r = sistema.solicitarEmprestimo(
        "prof1",
        "NB1",
        d("2027-03-01 10:00"),
        d("2027-03-01 16:00")
      );
      expect(r.ok).toBe(true);
    });

    test("professor não pode exceder 6 horas de duração", () => {
      const { sistema } = criarAmbiente();
      const r = sistema.solicitarEmprestimo(
        "prof1",
        "NB1",
        d("2027-03-01 10:00"),
        d("2027-03-01 16:30")
      );
      expect(r.ok).toBe(false);
    });

    test("estudante não pode exceder 3 horas de duração", () => {
      const { sistema } = criarAmbiente();
      const r = sistema.solicitarEmprestimo(
        "est1",
        "NB1",
        d("2027-03-01 10:00"),
        d("2027-03-01 13:30")
      );
      expect(r.ok).toBe(false);
    });

    test("estudante pode ter duração de exatamente 3 horas", () => {
      const { sistema } = criarAmbiente();
      const r = sistema.solicitarEmprestimo(
        "est1",
        "NB1",
        d("2027-03-01 10:00"),
        d("2027-03-01 13:00")
      );
      expect(r.ok).toBe(true);
    });

    test("antecedência mínima de 1 hora", () => {
      const { sistema } = criarAmbiente();
      const r = sistema.solicitarEmprestimo(
        "est1",
        "NB1",
        d("2027-03-01 08:30"),
        d("2027-03-01 10:00")
      );
      expect(r.ok).toBe(false);
    });

    test("antecedência de exatamente 1 hora é permitida", () => {
      const { sistema } = criarAmbiente();
      const r = sistema.solicitarEmprestimo(
        "est1",
        "NB1",
        d("2027-03-01 09:00"),
        d("2027-03-01 11:00")
      );
      expect(r.ok).toBe(true);
    });

    test("antecedência máxima de 15 dias", () => {
      const { sistema } = criarAmbiente();
      const r = sistema.solicitarEmprestimo(
        "est1",
        "NB1",
        d("2027-03-16 08:00"),
        d("2027-03-16 10:00")
      );
      expect(r.ok).toBe(true);
    });

    test("não pode solicitar com mais de 15 dias de antecedência", () => {
      const { sistema } = criarAmbiente();
      const r = sistema.solicitarEmprestimo(
        "est1",
        "NB1",
        d("2027-03-16 08:30"),
        d("2027-03-16 10:00")
      );
      expect(r.ok).toBe(false);
    });

    test("horários devem estar dentro do funcionamento (8h–20h)", () => {
      const { sistema } = criarAmbiente();
      const r = sistema.solicitarEmprestimo(
        "prof1",
        "NB1",
        d("2027-03-01 07:00"),
        d("2027-03-01 09:00")
      );
      expect(r.ok).toBe(false);
    });

    test("devolução não pode ser após 20h", () => {
      const { sistema } = criarAmbiente();
      const r = sistema.solicitarEmprestimo(
        "prof1",
        "NB1",
        d("2027-03-01 19:00"),
        d("2027-03-01 20:30")
      );
      expect(r.ok).toBe(false);
    });

    test("retirada às 8h e devolução às 14h é permitido", () => {
      const { sistema } = criarAmbiente();
      const r = sistema.solicitarEmprestimo(
        "prof1",
        "NB1",
        d("2027-03-01 08:00"),
        d("2027-03-01 14:00")
      );
      expect(r.ok).toBe(true);
    });

    test("não pode solicitar em sábado", () => {
      const { sistema } = criarAmbiente();
      const r = sistema.solicitarEmprestimo(
        "est1",
        "NB1",
        d("2027-03-06 10:00"),
        d("2027-03-06 12:00")
      );
      expect(r.ok).toBe(false);
    });

    test("não pode solicitar em domingo", () => {
      const { sistema } = criarAmbiente();
      const r = sistema.solicitarEmprestimo(
        "est1",
        "NB1",
        d("2027-03-07 10:00"),
        d("2027-03-07 12:00")
      );
      expect(r.ok).toBe(false);
    });

    test("usuário inexistente não pode solicitar", () => {
      const { sistema } = criarAmbiente();
      const r = sistema.solicitarEmprestimo(
        "naoexiste",
        "NB1",
        d("2027-03-01 10:00"),
        d("2027-03-01 12:00")
      );
      expect(r.ok).toBe(false);
    });

    test("equipamento inexistente não pode ser solicitado", () => {
      const { sistema } = criarAmbiente();
      const r = sistema.solicitarEmprestimo(
        "est1",
        "NAOEXISTE",
        d("2027-03-01 10:00"),
        d("2027-03-01 12:00")
      );
      expect(r.ok).toBe(false);
    });

    test("fim deve ser depois do início", () => {
      const { sistema } = criarAmbiente();
      const r = sistema.solicitarEmprestimo(
        "prof1",
        "NB1",
        d("2027-03-01 14:00"),
        d("2027-03-01 10:00")
      );
      expect(r.ok).toBe(false);
    });
  });

  // -------------------------------------------------------------------------
  // HU02 — Reservar sem conflito de equipamento
  // -------------------------------------------------------------------------

  describe("HU02 — Conflito de equipamento", () => {
    test("não permite reserva sobreposta no mesmo equipamento", () => {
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

    test("permite encostar horários (14h devolução, 14h retirada)", () => {
      const { sistema } = criarAmbiente();
      const r1 = sistema.solicitarEmprestimo(
        "est1",
        "NB1",
        d("2027-03-01 12:00"),
        d("2027-03-01 14:00")
      );
      expect(r1.ok).toBe(true);
      const r2 = sistema.solicitarEmprestimo(
        "est2",
        "NB1",
        d("2027-03-01 14:00"),
        d("2027-03-01 16:00")
      );
      expect(r2.ok).toBe(true);
    });

    test("permite reservas em equipamentos diferentes no mesmo horário", () => {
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

    test("reserva cancelada libera o horário", () => {
      const { sistema } = criarAmbiente();
      const r1 = sistema.solicitarEmprestimo(
        "est1",
        "NB1",
        d("2027-03-01 10:00"),
        d("2027-03-01 12:00")
      );
      expect(r1.ok).toBe(true);
      if (!r1.ok) return;
      const c = sistema.cancelarEmprestimo("est1", r1.dados.id);
      expect(c.ok).toBe(true);
      const r2 = sistema.solicitarEmprestimo(
        "est2",
        "NB1",
        d("2027-03-01 10:00"),
        d("2027-03-01 12:00")
      );
      expect(r2.ok).toBe(true);
    });
  });

  // -------------------------------------------------------------------------
  // HU03 — Limite de empréstimos ativos por pessoa
  // -------------------------------------------------------------------------

  describe("HU03 — Limite de 2 empréstimos ativos", () => {
    test("não permite terceiro empréstimo ativo", () => {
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
        "est1",
        "NB1",
        d("2027-03-02 10:00"),
        d("2027-03-02 12:00")
      );
      expect(r1.ok).toBe(true);
      const r2 = sistema.solicitarEmprestimo(
        "est1",
        "CAM1",
        d("2027-03-03 10:00"),
        d("2027-03-03 12:00")
      );
      expect(r2.ok).toBe(true);
      const r3 = sistema.solicitarEmprestimo(
        "est1",
        "NB1",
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
      if (!r1.ok) return;
      const c = sistema.cancelarEmprestimo("est1", r1.dados.id);
      expect(c.ok).toBe(true);
      const r3 = sistema.solicitarEmprestimo(
        "est1",
        "NB1",
        d("2027-03-01 16:00"),
        d("2027-03-01 18:00")
      );
      expect(r3.ok).toBe(true);
    });

    test("empréstimo encerrado (fim já passou) libera vaga", () => {
      const { sistema, relogio } = criarAmbiente();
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
      // Avança o tempo para depois do fim dos dois empréstimos
      relogio.definir(d("2027-03-01 16:00"));
      const r3 = sistema.solicitarEmprestimo(
        "est1",
        "NB1",
        d("2027-03-02 10:00"),
        d("2027-03-02 12:00")
      );
      expect(r3.ok).toBe(true);
    });

    test("limite vale também para professor", () => {
      const { sistema } = criarAmbiente();
      const r1 = sistema.solicitarEmprestimo(
        "prof1",
        "NB1",
        d("2027-03-01 10:00"),
        d("2027-03-01 12:00")
      );
      expect(r1.ok).toBe(true);
      const r2 = sistema.solicitarEmprestimo(
        "prof1",
        "CAM1",
        d("2027-03-01 13:00"),
        d("2027-03-01 15:00")
      );
      expect(r2.ok).toBe(true);
      const r3 = sistema.solicitarEmprestimo(
        "prof1",
        "PROJ1",
        d("2027-03-02 10:00"),
        d("2027-03-02 12:00")
      );
      expect(r3.ok).toBe(false);
    });

    test("técnico não pode solicitar empréstimo para si", () => {
      const { sistema } = criarAmbiente();
      const r = sistema.solicitarEmprestimo(
        "tec1",
        "NB1",
        d("2027-03-01 10:00"),
        d("2027-03-01 12:00")
      );
      expect(r.ok).toBe(false);
    });
  });

  // -------------------------------------------------------------------------
  // HU04 — Cancelar o próprio empréstimo
  // -------------------------------------------------------------------------

  describe("HU04 — Cancelamento pelo solicitante", () => {
    test("solicitante pode cancelar até 1 hora antes da retirada", () => {
      const { sistema } = criarAmbiente();
      const r = sistema.solicitarEmprestimo(
        "est1",
        "NB1",
        d("2027-03-01 10:00"),
        d("2027-03-01 12:00")
      );
      expect(r.ok).toBe(true);
      if (!r.ok) return;
      const c = sistema.cancelarEmprestimo("est1", r.dados.id);
      expect(c.ok).toBe(true);
    });

    test("cancelamento exatamente 1 hora antes é permitido", () => {
      const { sistema, relogio } = criarAmbiente();
      const r = sistema.solicitarEmprestimo(
        "est1",
        "NB1",
        d("2027-03-01 10:00"),
        d("2027-03-01 12:00")
      );
      expect(r.ok).toBe(true);
      if (!r.ok) return;
      relogio.definir(d("2027-03-01 09:00"));
      const c = sistema.cancelarEmprestimo("est1", r.dados.id);
      expect(c.ok).toBe(true);
    });

    test("solicitante não pode cancelar a menos de 1 hora da retirada", () => {
      const { sistema, relogio } = criarAmbiente();
      const r = sistema.solicitarEmprestimo(
        "est1",
        "NB1",
        d("2027-03-01 10:00"),
        d("2027-03-01 12:00")
      );
      expect(r.ok).toBe(true);
      if (!r.ok) return;
      relogio.definir(d("2027-03-01 09:30"));
      const c = sistema.cancelarEmprestimo("est1", r.dados.id);
      expect(c.ok).toBe(false);
    });

    test("cancelamento pelo próprio solicitante não envia e-mail", () => {
      const { sistema, avisos } = criarAmbiente();
      const r = sistema.solicitarEmprestimo(
        "est1",
        "NB1",
        d("2027-03-01 10:00"),
        d("2027-03-01 12:00")
      );
      expect(r.ok).toBe(true);
      if (!r.ok) return;
      const c = sistema.cancelarEmprestimo("est1", r.dados.id);
      expect(c.ok).toBe(true);
      expect(avisos.length).toBe(0);
    });

    test("usuário não pode cancelar empréstimo de outra pessoa", () => {
      const { sistema } = criarAmbiente();
      const r = sistema.solicitarEmprestimo(
        "est1",
        "NB1",
        d("2027-03-01 10:00"),
        d("2027-03-01 12:00")
      );
      expect(r.ok).toBe(true);
      if (!r.ok) return;
      const c = sistema.cancelarEmprestimo("est2", r.dados.id);
      expect(c.ok).toBe(false);
    });

    test("não é possível cancelar empréstimo já cancelado", () => {
      const { sistema } = criarAmbiente();
      const r = sistema.solicitarEmpréstimo(
        "est1",
        "NB1",
        d("2027-03-01 10:00"),
        d("2027-03-01 12:00")
      );
      expect(r.ok).toBe(true);
      if (!r.ok) return;
      const c1 = sistema.cancelarEmprestimo("est1", r.dados.id);
      expect(c1.ok).toBe(true);
      const c2 = sistema.cancelarEmprestimo("est1", r.dados.id);
      expect(c2.ok).toBe(false);
    });

    test("cancelar empréstimo inexistente retorna falha", () => {
      const { sistema } = criarAmbiente();
      const c = sistema.cancelarEmprestimo("est1", "inexistente");
      expect(c.ok).toBe(false);
    });
  });

  // -------------------------------------------------------------------------
  // HU05 — Técnico cancela qualquer empréstimo
  // -------------------------------------------------------------------------

  describe("HU05 — Cancelamento pelo técnico", () => {
    test("técnico pode cancelar empréstimo de outra pessoa a qualquer momento", () => {
      const { sistema, relogio } = criarAmbiente();
      const r = sistema.solicitarEmprestimo(
        "est1",
        "NB1",
        d("2027-03-01 10:00"),
        d("2027-03-01 12:00")
      );
      expect(r.ok).toBe(true);
      if (!r.ok) return;
      relogio.definir(d("2027-03-01 09:55"));
      const c = sistema.cancelarEmprestimo("tec1", r.dados.id);
      expect(c.ok).toBe(true);
    });

    test("técnico pode cancelar mesmo após o início do empréstimo", () => {
      const { sistema, relogio } = criarAmbiente();
      const r = sistema.solicitarEmprestimo(
        "est1",
        "NB1",
        d("2027-03-01 10:00"),
        d("2027-03-01 12:00")
      );
      expect(r.ok).toBe(true);
      if (!r.ok) return;
      relogio.definir(d("2027-03-01 11:00"));
      const c = sistema.cancelarEmprestimo("tec1", r.dados.id);
      expect(c.ok).toBe(true);
    });

    test("cancelamento pelo técnico envia e-mail ao solicitante", () => {
      const { sistema, avisos } = criarAmbiente();
      const r = sistema.solicitarEmprestimo(
        "est1",
        "NB1",
        d("2027-03-01 10:00"),
        d("2027-03-01 12:00")
      );
      expect(r.ok).toBe(true);
      if (!r.ok) return;
      const c = sistema.cancelarEmprestimo("tec1", r.dados.id);
      expect(c.ok).toBe(true);
      expect(avisos.length).toBeGreaterThan(0);
      expect(avisos.some((a) => a.destinatario === "ana@campus.edu")).toBe(true);
    });
  });

  // -------------------------------------------------------------------------
  // HU07 — Consultar agenda do dia por equipamento
  // -------------------------------------------------------------------------

  describe("HU07 — Agenda do equipamento", () => {
    test("agenda retorna empréstimos do dia ordenados por horário", () => {
      const { sistema } = criarAmbiente();
      const r1 = sistema.solicitarEmprestimo(
        "est1",
        "NB1",
        d("2027-03-01 14:00"),
        d("2027-03-01 16:00")
      );
      expect(r1.ok).toBe(true);
      const r2 = sistema.solicitarEmprestimo(
        "est2",
        "NB1",
        d("2027-03-01 10:00"),
        d("2027-03-01 12:00")
      );
      expect(r2.ok).toBe(true);
      const agenda = sistema.listarAgendaEquipamento("NB1", d("2027-03-01 00:00"));
      expect(agenda.length).toBe(2);
      expect(agenda[0].inicio.getTime()).toBeLessThan(agenda[1].inicio.getTime());
    });

    test("agenda não inclui empréstimos de outros dias", () => {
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
        d("2027-03-02 10:00"),
        d("2027-03-02 12:00")
      );
      expect(r2.ok).toBe(true);
      const agenda = sistema.listarAgendaEquipamento("NB1", d("2027-03-01 00:00"));
      expect(agenda.length).toBe(1);
    });

    test("agenda não inclui empréstimos cancelados", () => {
      const { sistema } = criarAmbiente();
      const r1 = sistema.solicitarEmprestimo(
        "est1",
        "NB1",
        d("2027-03-01 10:00"),
        d("2027-03-01 12:00")
      );
      expect(r1.ok).toBe(true);
      if (!r1.ok) return;
      const c = sistema.cancelarEmprestimo("est1", r1.dados.id);
      expect(c.ok).toBe(true);
      const agenda = sistema.listarAgendaEquipamento("NB1", d("2027-03-01 00:00"));
      expect(agenda.length).toBe(0);
    });

    test("agenda de equipamento sem empréstimos é vazia", () => {
      const { sistema } = criarAmbiente();
      const agenda = sistema.listarAgendaEquipamento("NB1", d("2027-03-01 00:00"));
      expect(agenda.length).toBe(0);
    });

    test("agenda de equipamento inexistente é vazia", () => {
      const { sistema } = criarAmbiente();
      const agenda = sistema.listarAgendaEquipamento("NAOEXISTE", d("2027-03-01 00:00"));
      expect(agenda.length).toBe(0);
    });
  });

  // -------------------------------------------------------------------------
  // HU09 — Histórico de empréstimos
  // -------------------------------------------------------------------------

  describe("HU09 — Histórico de empréstimos", () => {
    test("empréstimo registrado permanece consultável após 2 anos", () => {
      const { sistema, relogio } = criarAmbiente();
      const r = sistema.solicitarEmprestimo(
        "est1",
        "NB1",
        d("2027-03-01 10:00"),
        d("2027-03-01 12:00")
      );
      expect(r.ok).toBe(true);
      relogio.definir(d("2029-03-02 08:00"));
      // O empréstimo deve continuar no histórico (agenda não filtra por data de registro)
      const agenda = sistema.listarAgendaEquipamento("NB1", d("2027-03-01 00:00"));
      expect(agenda.length).toBe(1);
    });
  });
});
```
