```typescript
// arquivo: testes/sistema-emprestacampus.test.ts
import { SistemaEmprestaCampus } from "../src/sistema-emprestacampus";
import {
  Emprestimo,
  Equipamento,
  Notificador,
  Relogio,
  Resultado,
  Usuario,
} from "../src/tipos";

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

// Auxiliar: exige sucesso e devolve os dados.
function exigirOk(r: Resultado<Emprestimo>): Emprestimo {
  expect(r.ok).toBe(true);
  if (!r.ok) throw new Error("esperava sucesso");
  return r.dados;
}

// ---------------------------------------------------------------------------
// Testes
// ---------------------------------------------------------------------------

describe("EmprestaCampus", () => {
  // -------------------------------------------------------------------------
  describe("HU01 - Solicitar empréstimo", () => {
    test("pedido válido de estudante é registrado com os dados corretos e status ATIVO", () => {
      const { sistema } = criarAmbiente();
      const inicio = d("2027-03-02 10:00");
      const fim = d("2027-03-02 12:00");
      const emp = exigirOk(sistema.solicitarEmprestimo("est1", "NB1", inicio, fim));
      expect(emp.usuarioId).toBe("est1");
      expect(emp.equipamentoId).toBe("NB1");
      expect(emp.inicio.getTime()).toBe(inicio.getTime());
      expect(emp.fim.getTime()).toBe(fim.getTime());
      expect(emp.status).toBe("ATIVO");
      expect(typeof emp.id).toBe("string");
    });

    test("empréstimo registrado aparece na agenda do equipamento", () => {
      const { sistema } = criarAmbiente();
      const emp = exigirOk(
        sistema.solicitarEmprestimo("est1", "NB1", d("2027-03-02 10:00"), d("2027-03-02 12:00"))
      );
      const agenda = sistema.listarAgendaEquipamento("NB1", d("2027-03-02"));
      expect(agenda.map((e) => e.id)).toContain(emp.id);
    });

    test("empréstimos diferentes recebem ids diferentes", () => {
      const { sistema } = criarAmbiente();
      const a = exigirOk(
        sistema.solicitarEmprestimo("est1", "NB1", d("2027-03-02 10:00"), d("2027-03-02 12:00"))
      );
      const b = exigirOk(
        sistema.solicitarEmprestimo("est2", "CAM1", d("2027-03-02 10:00"), d("2027-03-02 12:00"))
      );
      expect(a.id).not.toBe(b.id);
    });

    test("recusa retirada e devolução em dias diferentes", () => {
      const { sistema } = criarAmbiente();
      const r = sistema.solicitarEmprestimo(
        "prof1",
        "NB1",
        d("2027-03-02 18:00"),
        d("2027-03-03 10:00")
      );
      expect(r.ok).toBe(false);
    });

    test("recusa duração menor que 1 hora", () => {
      const { sistema } = criarAmbiente();
      const r = sistema.solicitarEmprestimo(
        "est1",
        "NB1",
        d("2027-03-02 10:00"),
        d("2027-03-02 10:30")
      );
      expect(r.ok).toBe(false);
    });

    test("recusa devolução anterior à retirada", () => {
      const { sistema } = criarAmbiente();
      const r = sistema.solicitarEmprestimo(
        "est1",
        "NB1",
        d("2027-03-02 12:00"),
        d("2027-03-02 10:00")
      );
      expect(r.ok).toBe(false);
    });

    test("recusa professor pedindo mais de 6 horas", () => {
      const { sistema } = criarAmbiente();
      const r = sistema.solicitarEmprestimo(
        "prof1",
        "NB1",
        d("2027-03-02 09:00"),
        d("2027-03-02 16:00")
      );
      expect(r.ok).toBe(false);
    });

    test("aceita professor pedindo exatamente 6 horas", () => {
      const { sistema } = criarAmbiente();
      const r = sistema.solicitarEmprestimo(
        "prof1",
        "NB1",
        d("2027-03-02 10:00"),
        d("2027-03-02 16:00")
      );
      expect(r.ok).toBe(true);
    });

    test("técnico não pode solicitar empréstimo para si", () => {
      const { sistema } = criarAmbiente();
      const r = sistema.solicitarEmprestimo(
        "tec1",
        "NB1",
        d("2027-03-02 10:00"),
        d("2027-03-02 12:00")
      );
      expect(r.ok).toBe(false);
    });

    test("recusa usuário inexistente", () => {
      const { sistema } = criarAmbiente();
      const r = sistema.solicitarEmprestimo(
        "ninguem",
        "NB1",
        d("2027-03-02 10:00"),
        d("2027-03-02 12:00")
      );
      expect(r.ok).toBe(false);
    });

    test("recusa equipamento inexistente", () => {
      const { sistema } = criarAmbiente();
      const r = sistema.solicitarEmprestimo(
        "est1",
        "XYZ",
        d("2027-03-02 10:00"),
        d("2027-03-02 12:00")
      );
      expect(r.ok).toBe(false);
    });
  });

  // -------------------------------------------------------------------------
  describe("HU02 - Restrições do perfil estudante", () => {
    test("estudante não pode pedir projetor", () => {
      const { sistema } = criarAmbiente();
      const r = sistema.solicitarEmprestimo(
        "est1",
        "PROJ1",
        d("2027-03-02 10:00"),
        d("2027-03-02 12:00")
      );
      expect(r.ok).toBe(false);
    });

    test("estudante pode pedir notebook", () => {
      const { sistema } = criarAmbiente();
      const r = sistema.solicitarEmprestimo(
        "est1",
        "NB1",
        d("2027-03-02 10:00"),
        d("2027-03-02 12:00")
      );
      expect(r.ok).toBe(true);
    });

    test("estudante pode pedir câmera", () => {
      const { sistema } = criarAmbiente();
      const r = sistema.solicitarEmprestimo(
        "est1",
        "CAM1",
        d("2027-03-02 10:00"),
        d("2027-03-02 12:00")
      );
      expect(r.ok).toBe(true);
    });

    test("recusa estudante pedindo mais de 3 horas", () => {
      const { sistema } = criarAmbiente();
      const r = sistema.solicitarEmprestimo(
        "est1",
        "NB1",
        d("2027-03-02 10:00"),
        d("2027-03-02 14:00")
      );
      expect(r.ok).toBe(false);
    });

    test("professor pode pedir projetor por até 6 horas", () => {
      const { sistema } = criarAmbiente();
      const r = sistema.solicitarEmprestimo(
        "prof1",
        "PROJ1",
        d("2027-03-02 10:00"),
        d("2027-03-02 15:00")
      );
      expect(r.ok).toBe(true);
    });

    test("professor pode pedir mais de 3 horas (limite de 3h é só para estudantes)", () => {
      const { sistema } = criarAmbiente();
      const r = sistema.solicitarEmprestimo(
        "prof1",
        "NB1",
        d("2027-03-02 10:00"),
        d("2027-03-02 14:30")
      );
      expect(r.ok).toBe(true);
    });
  });

  // -------------------------------------------------------------------------
  describe("HU03 - Antecedência do pedido", () => {
    test("recusa retirada a menos de 1 hora do momento do pedido", () => {
      const { sistema } = criarAmbiente(); // agora: seg 01/03 08:00
      const r = sistema.solicitarEmprestimo(
        "est1",
        "NB1",
        d("2027-03-01 08:30"),
        d("2027-03-01 10:00")
      );
      expect(r.ok).toBe(false);
    });

    test("recusa retirada no passado", () => {
      const { sistema, relogio } = criarAmbiente();
      relogio.definir(d("2027-03-02 13:00"));
      const r = sistema.solicitarEmprestimo(
        "est1",
        "NB1",
        d("2027-03-02 10:00"),
        d("2027-03-02 12:00")
      );
      expect(r.ok).toBe(false);
    });

    test("recusa retirada a mais de 15 dias do momento do pedido", () => {
      const { sistema } = criarAmbiente();
      const r = sistema.solicitarEmprestimo(
        "est1",
        "NB1",
        d("2027-03-22 10:00"),
        d("2027-03-22 12:00")
      );
      expect(r.ok).toBe(false);
    });

    test("aceita retirada com algumas horas de antecedência", () => {
      const { sistema } = criarAmbiente();
      const r = sistema.solicitarEmprestimo(
        "est1",
        "NB1",
        d("2027-03-01 10:00"),
        d("2027-03-01 12:00")
      );
      expect(r.ok).toBe(true);
    });

    test("aceita retirada com alguns dias de antecedência (dentro de 15 dias)", () => {
      const { sistema } = criarAmbiente();
      const r = sistema.solicitarEmprestimo(
        "est1",
        "NB1",
        d("2027-03-12 10:00"),
        d("2027-03-12 12:00")
      );
      expect(r.ok).toBe(true);
    });
  });

  // -------------------------------------------------------------------------
  describe("HU04 - Horário de funcionamento", () => {
    test("recusa pedido no sábado", () => {
      const { sistema } = criarAmbiente();
      const r = sistema.solicitarEmprestimo(
        "est1",
        "NB1",
        d("2027-03-06 10:00"),
        d("2027-03-06 12:00")
      );
      expect(r.ok).toBe(false);
    });

    test("recusa pedido no domingo", () => {
      const { sistema } = criarAmbiente();
      const r = sistema.solicitarEmprestimo(
        "est1",
        "NB1",
        d("2027-03-07 10:00"),
        d("2027-03-07 12:00")
      );
      expect(r.ok).toBe(false);
    });

    test("recusa retirada antes das 8h", () => {
      const { sistema } = criarAmbiente();
      const r = sistema.solicitarEmprestimo(
        "est1",
        "NB1",
        d("2027-03-02 07:30"),
        d("2027-03-02 09:30")
      );
      expect(r.ok).toBe(false);
    });

    test("recusa devolução depois das 20h", () => {
      const { sistema } = criarAmbiente();
      const r = sistema.solicitarEmprestimo(
        "est1",
        "NB1",
        d("2027-03-02 18:30"),
        d("2027-03-02 20:30")
      );
      expect(r.ok).toBe(false);
    });

    test("aceita retirada exatamente às 8h", () => {
      const { sistema } = criarAmbiente();
      const r = sistema.solicitarEmprestimo(
        "est1",
        "NB1",
        d("2027-03-02 08:00"),
        d("2027-03-02 10:00")
      );
      expect(r.ok).toBe(true);
    });

    test("aceita devolução exatamente às 20h", () => {
      const { sistema } = criarAmbiente();
      const r = sistema.solicitarEmprestimo(
        "prof1",
        "NB1",
        d("2027-03-02 14:00"),
        d("2027-03-02 20:00")
      );
      expect(r.ok).toBe(true);
    });

    test("aceita pedido na sexta-feira dentro do horário", () => {
      const { sistema } = criarAmbiente();
      const r = sistema.solicitarEmprestimo(
        "est1",
        "NB1",
        d("2027-03-05 13:00"),
        d("2027-03-05 15:00")
      );
      expect(r.ok).toBe(true);
    });
  });

  // -------------------------------------------------------------------------
  describe("HU05 - Conflito de horário do equipamento", () => {
    test("recusa pedido sobreposto ao de outro usuário", () => {
      const { sistema } = criarAmbiente();
      exigirOk(
        sistema.solicitarEmprestimo("est1", "NB1", d("2027-03-02 10:00"), d("2027-03-02 12:00"))
      );
      const r = sistema.solicitarEmprestimo(
        "prof1",
        "NB1",
        d("2027-03-02 11:00"),
        d("2027-03-02 13:00")
      );
      expect(r.ok).toBe(false);
    });

    test("recusa pedido contido dentro de um empréstimo existente", () => {
      const { sistema } = criarAmbiente();
      exigirOk(
        sistema.solicitarEmprestimo("prof1", "NB1", d("2027-03-02 10:00"), d("2027-03-02 15:00"))
      );
      const r = sistema.solicitarEmprestimo(
        "est1",
        "NB1",
        d("2027-03-02 11:00"),
        d("2027-03-02 13:00")
      );
      expect(r.ok).toBe(false);
    });

    test("recusa pedido que engloba um empréstimo existente", () => {
      const { sistema } = criarAmbiente();
      exigirOk(
        sistema.solicitarEmprestimo("est1", "NB1", d("2027-03-02 11:00"), d("2027-03-02 12:00"))
      );
      const r = sistema.solicitarEmprestimo(
        "prof1",
        "NB1",
        d("2027-03-02 10:00"),
        d("2027-03-02 14:00")
      );
      expect(r.ok).toBe(false);
    });

    test("recusa pedido com horário idêntico", () => {
      const { sistema } = criarAmbiente();
      exigirOk(
        sistema.solicitarEmprestimo("est1", "NB1", d("2027-03-02 10:00"), d("2027-03-02 12:00"))
      );
      const r = sistema.solicitarEmprestimo(
        "est2",
        "NB1",
        d("2027-03-02 10:00"),
        d("2027-03-02 12:00")
      );
      expect(r.ok).toBe(false);
    });

    test("aceita horário encostado logo depois", () => {
      const { sistema } = criarAmbiente();
      exigirOk(
        sistema.solicitarEmprestimo("est1", "NB1", d("2027-03-02 12:00"), d("2027-03-02 14:00"))
      );
      const r = sistema.solicitarEmprestimo(
        "est2",
        "NB1",
        d("2027-03-02 14:00"),
        d("2027-03-02 16:00")
      );
      expect(r.ok).toBe(true);
    });

    test("aceita horário encostado logo antes", () => {
      const { sistema } = criarAmbiente();
      exigirOk(
        sistema.solicitarEmprestimo("est1", "NB1", d("2027-03-02 14:00"), d("2027-03-02 16:00"))
      );
      const r = sistema.solicitarEmprestimo(
        "est2",
        "NB1",
        d("2027-03-02 12:00"),
        d("2027-03-02 14:00")
      );
      expect(r.ok).toBe(true);
    });

    test("aceita mesmo horário em equipamento diferente", () => {
      const { sistema } = criarAmbiente();
      exigirOk(
        sistema.solicitarEmprestimo("est1", "NB1", d("2027-03-02 10:00"), d("2027-03-02 12:00"))
      );
      const r = sistema.solicitarEmprestimo(
        "est2",
        "CAM1",
        d("2027-03-02 10:00"),
        d("2027-03-02 12:00")
      );
      expect(r.ok).toBe(true);
    });

    test("horário de empréstimo cancelado fica livre", () => {
      const { sistema } = criarAmbiente();
      const emp = exigirOk(
        sistema.solicitarEmprestimo("est1", "NB1", d("2027-03-02 10:00"), d("2027-03-02 12:00"))
      );
      exigirOk(sistema.cancelarEmprestimo("est1", emp.id));
      const r = sistema.solicitarEmprestimo(
        "est2",
        "NB1",
        d("2027-03-02 10:00"),
        d("2027-03-02 12:00")
      );
      expect(r.ok).toBe(true);
    });
  });

  // -------------------------------------------------------------------------
  describe("HU06 - Limite de 2 empréstimos ativos por pessoa", () => {
    test("recusa terceiro empréstimo ativo", () => {
      const { sistema } = criarAmbiente();
      exigirOk(
        sistema.solicitarEmprestimo("est1", "NB1", d("2027-03-02 10:00"), d("2027-03-02 12:00"))
      );
      exigirOk(
        sistema.solicitarEmprestimo("est1", "CAM1", d("2027-03-03 10:00"), d("2027-03-03 12:00"))
      );
      const r = sistema.solicitarEmprestimo(
        "est1",
        "NB1",
        d("2027-03-04 10:00"),
        d("2027-03-04 12:00")
      );
      expect(r.ok).toBe(false);
    });

    test("limite é por pessoa: outro usuário ainda pode pedir", () => {
      const { sistema } = criarAmbiente();
      exigirOk(
        sistema.solicitarEmprestimo("est1", "NB1", d("2027-03-02 10:00"), d("2027-03-02 12:00"))
      );
      exigirOk(
        sistema.solicitarEmprestimo("est1", "CAM1", d("2027-03-03 10:00"), d("2027-03-03 12:00"))
      );
      const r = sistema.solicitarEmprestimo(
        "est2",
        "NB1",
        d("2027-03-04 10:00"),
        d("2027-03-04 12:00")
      );
      expect(r.ok).toBe(true);
    });

    test("após o horário de um deles terminar, pode fazer novo pedido", () => {
      const { sistema, relogio } = criarAmbiente();
      exigirOk(
        sistema.solicitarEmprestimo("est1", "NB1", d("2027-03-02 10:00"), d("2027-03-02 12:00"))
      );
      exigirOk(
        sistema.solicitarEmprestimo("est1", "CAM1", d("2027-03-03 10:00"), d("2027-03-03 12:00"))
      );
      relogio.definir(d("2027-03-02 13:00"));
      const r = sistema.solicitarEmprestimo(
        "est1",
        "NB1",
        d("2027-03-04 10:00"),
        d("2027-03-04 12:00")
      );
      expect(r.ok).toBe(true);
    });

    test("empréstimo em andamento conta como ativo", () => {
      const { sistema, relogio } = criarAmbiente();
      exigirOk(
        sistema.solicitarEmprestimo("est1", "NB1", d("2027-03-02 10:00"), d("2027-03-02 12:00"))
      );
      exigirOk(
        sistema.solicitarEmprestimo("est1", "CAM1", d("2027-03-03 10:00"), d("2027-03-03 12:00"))
      );
      relogio.definir(d("2027-03-02 11:00"));
      const r = sistema.solicitarEmprestimo(
        "est1",
        "NB1",
        d("2027-03-04 10:00"),
        d("2027-03-04 12:00")
      );
      expect(r.ok).toBe(false);
    });

    test("após cancelar um deles, pode fazer novo pedido", () => {
      const { sistema } = criarAmbiente();
      const a = exigirOk(
        sistema.solicitarEmprestimo("est1", "NB1", d("2027-03-02 10:00"), d("2027-03-02 12:00"))
      );
      exigirOk(
        sistema.solicitarEmprestimo("est1", "CAM1", d("2027-03-03 10:00"), d("2027-03-03 12:00"))
      );
      exigirOk(sistema.cancelarEmprestimo("est1", a.id));
      const r = sistema.solicitarEmprestimo(
        "est1",
        "NB1",
        d("2027-03-04 10:00"),
        d("2027-03-04 12:00")
      );
      expect(r.ok).toBe(true);
    });

    test("pedido recusado não conta para o limite", () => {
      const { sistema } = criarAmbiente();
      exigirOk(
        sistema.solicitarEmprestimo("est1", "NB1", d("2027-03-02 10:00"), d("2027-03-02 12:00"))
      );
      // recusado: projetor para estudante
      expect(
        sistema.solicitarEmprestimo("est1", "PROJ1", d("2027-03-03 10:00"), d("2027-03-03 12:00"))
          .ok
      ).toBe(false);
      const r = sistema.solicitarEmprestimo(
        "est1",
        "CAM1",
        d("2027-03-04 10:00"),
        d("2027-03-04 12:00")
      );
      expect(r.ok).toBe(true);
    });
  });

  // -------------------------------------------------------------------------
  describe("HU07 - Cancelar o próprio empréstimo", () => {
    test("cancela com antecedência de 1h ou mais, status CANCELADO e sem e-mail", () => {
      const { sistema, avisos } = criarAmbiente();
      const emp = exigirOk(
        sistema.solicitarEmprestimo("est1", "NB1", d("2027-03-02 10:00"), d("2027-03-02 12:00"))
      );
      const cancelado = exigirOk(sistema.cancelarEmprestimo("est1", emp.id));
      expect(cancelado.id).toBe(emp.id);
      expect(cancelado.status).toBe("CANCELADO");
      expect(avisos).toHaveLength(0);
    });

    test("cancelamento libera o horário na agenda", () => {
      const { sistema } = criarAmbiente();
      const emp = exigirOk(
        sistema.solicitarEmprestimo("est1", "NB1", d("2027-03-02 10:00"), d("2027-03-02 12:00"))
      );
      exigirOk(sistema.cancelarEmprestimo("est1", emp.id));
      const ativos = sistema
        .listarAgendaEquipamento("NB1", d("2027-03-02"))
        .filter((e) => e.status === "ATIVO");
      expect(ativos.map((e) => e.id)).not.toContain(emp.id);
    });

    test("recusa cancelamento a menos de 1h da retirada", () => {
      const { sistema, relogio } = criarAmbiente();
      const emp = exigirOk(
        sistema.solicitarEmprestimo("est1", "NB1", d("2027-03-02 10:00"), d("2027-03-02 12:00"))
      );
      relogio.definir(d("2027-03-02 09:30"));
      const r = sistema.cancelarEmprestimo("est1", emp.id);
      expect(r.ok).toBe(false);
    });

    test("cancelamento recusado mantém o horário ocupado", () => {
      const { sistema, relogio } = criarAmbiente();
      const emp = exigirOk(
        sistema.solicitarEmprestimo("est1", "NB1", d("2027-03-02 10:00"), d("2027-03-02 12:00"))
      );
      relogio.definir(d("2027-03-02 09:30"));
      expect(sistema.cancelarEmprestimo("est1", emp.id).ok).toBe(false);
      relogio.definir(d("2027-03-01 08:00"));
      const r = sistema.solicitarEmprestimo(
        "est2",
        "NB1",
        d("2027-03-02 10:00"),
        d("2027-03-02 12:00")
      );
      expect(r.ok).toBe(false);
    });

    test("recusa cancelar empréstimo de outra pessoa", () => {
      const { sistema } = criarAmbiente();
      const emp = exigirOk(
        sistema.solicitarEmprestimo("est1", "NB1", d("2027-03-02 10:00"), d("2027-03-02 12:00"))
      );
      const r = sistema.cancelarEmprestimo("est2", emp.id);
      expect(r.ok).toBe(false);
    });

    test("professor não cancela empréstimo de estudante", () => {
      const { sistema } = criarAmbiente();
      const emp = exigirOk(
        sistema.solicitarEmprestimo("est1", "NB1", d("2027-03-02 10:00"), d("2027-03-02 12:00"))
      );
      const r = sistema.cancelarEmprestimo("prof1", emp.id);
      expect(r.ok).toBe(false);
    });

    test("recusa cancelar empréstimo inexistente", () => {
      const { sistema } = criarAmbiente();
      const r = sistema.cancelarEmprestimo("est1", "nao-existe");
      expect(r.ok).toBe(false);
    });
  });

  // -------------------------------------------------------------------------
  describe("HU08 - Técnico cancela empréstimo", () => {
    test("técnico cancela mesmo faltando menos de 1h para a retirada", () => {
      const { sistema, relogio } = criarAmbiente();
      const emp = exigirOk(
        sistema.solicitarEmprestimo("est1", "NB1", d("2027-03-02 10:00"), d("2027-03-02 12:00"))
      );
      relogio.definir(d("2027-03-02 09:30"));
      const cancelado = exigirOk(sistema.cancelarEmprestimo("tec1", emp.id));
      expect(cancelado.status).toBe("CANCELADO");
    });

    test("técnico cancela com antecedência e libera o horário", () => {
      const { sistema } = criarAmbiente();
      const emp = exigirOk(
        sistema.solicitarEmprestimo("est1", "NB1", d("2027-03-02 10:00"), d("2027-03-02 12:00"))
      );
      exigirOk(sistema.cancelarEmprestimo("tec1", emp.id));
      const r = sistema.solicitarEmprestimo(
        "est2",
        "NB1",
        d("2027-03-02 10:00"),
        d("2027-03-02 12:00")
      );
      expect(r.ok).toBe(true);
    });

    test("cancelamento pelo técnico envia e-mail ao solicitante", () => {
      const { sistema, avisos } = criarAmbiente();
      const emp = exigirOk(
        sistema.solicitarEmprestimo("prof1", "PROJ1", d("2027-03-02 10:00"), d("2027-03-02 12:00"))
      );
      exigirOk(sistema.cancelarEmprestimo("tec1", emp.id));
      expect(avisos).toHaveLength(1);
      expect(avisos[0].destinatario).toBe("carlos@campus.edu");
    });

    test("cancelamento recusado não envia e-mail", () => {
      const { sistema, avisos } = criarAmbiente();
      const emp = exigirOk(
        sistema.solicitarEmprestimo("est1", "NB1", d("2027-03-02 10:00"), d("2027-03-02 12:00"))
      );
      expect(sistema.cancelarEmprestimo("est2", emp.id).ok).toBe(false);
      expect(avisos).toHaveLength(0);
    });
  });

  // -------------------------------------------------------------------------
  describe("HU09 - Agenda do dia por equipamento", () => {
    test("lista empréstimos do dia em ordem crescente de retirada, com quem pediu", () => {
      const { sistema } = criarAmbiente();
      const tarde = exigirOk(
        sistema.solicitarEmprestimo("est1", "NB1", d("2027-03-02 14:00"), d("2027-03-02 16:00"))
      );
      const manha = exigirOk(
        sistema.solicitarEmprestimo("est2", "NB1", d("2027-03-02 08:00"), d("2027-03-02 10:00"))
      );
      const meio = exigirOk(
        sistema.solicitarEmprestimo("prof1", "NB1", d("2027-03-02 10:00"), d("2027-03-02 13:00"))
      );
      const agenda = sistema
        .listarAgendaEquipamento("NB1", d("2027-03-02"))
        .filter((e) => e.status === "ATIVO");
      expect(agenda.map((e) => e.id)).toEqual([manha.id, meio.id, tarde.id]);
      expect(agenda.map((e) => e.usuarioId)).toEqual(["est2", "prof1", "est1"]);
    });

    test("agenda contém apenas empréstimos do equipamento consultado", () => {
      const { sistema } = criarAmbiente();
      exigirOk(
        sistema.solicitarEmprestimo("est1", "NB1", d("2027-03-02 10:00"), d("2027-03-02 12:00"))
      );
      exigirOk(
        sistema.solicitarEmprestimo("est2", "CAM1", d("2027-03-02 10:00"), d("2027-03-02 12:00"))
      );
      const agenda = sistema.listarAgendaEquipamento("NB1", d("2027-03-02"));
      expect(agenda.length).toBeGreaterThan(0);
      agenda.forEach((e) => expect(e.equipamentoId).toBe("NB1"));
    });

    test("agenda contém apenas empréstimos da data consultada", () => {
      const { sistema } = criarAmbiente();
      const hoje = exigirOk(
        sistema.solicitarEmprestimo("est1", "NB1", d("2027-03-02 10:00"), d("2027-03-02 12:00"))
      );
      const outro = exigirOk(
        sistema.solicitarEmprestimo("est2", "NB1", d("2027-03-03 10:00"), d("2027-03-03 12:00"))
      );
      const ids = sistema.listarAgendaEquipamento("NB1", d("2027-03-02")).map((e) => e.id);
      expect(ids).toContain(hoje.id);
      expect(ids).not.toContain(outro.id);
    });

    test("consulta com horário qualquer no dia retorna os empréstimos daquele dia", () => {
      const { sistema } = criarAmbiente();
      const emp = exigirOk(
        sistema.solicitarEmprestimo("est1", "NB1", d("2027-03-02 10:00"), d("2027-03-02 12:00"))
      );
      const ids = sistema.listarAgendaEquipamento("NB1", d("2027-03-02 15:45")).map((e) => e.id);
      expect(ids).toContain(emp.id);
    });

    test("dia sem empréstimos retorna agenda vazia", () => {
      const { sistema } = criarAmbiente();
      expect(sistema.listarAgendaEquipamento("NB1", d("2027-03-02"))).toHaveLength(0);
    });

    test("empréstimo cancelado não aparece como ativo", () => {
      const { sistema } = criarAmbiente();
      const emp = exigirOk(
        sistema.solicitarEmprestimo("est1", "NB1", d("2027-03-02 10:00"), d("2027-03-02 12:00"))
      );
      exigirOk(sistema.cancelarEmprestimo("est1", emp.id));
      const agenda = sistema.listarAgendaEquipamento("NB1", d("2027-03-02"));
      const ativo = agenda.find((e) => e.id === emp.id && e.status === "ATIVO");
      expect(ativo).toBeUndefined();
    });

    test("pedido recusado não aparece na agenda", () => {
      const { sistema } = criarAmbiente();
      expect(
        sistema.solicitarEmprestimo("est1", "NB1", d("2027-03-02 10:00"), d("2027-03-02 14:00"))
          .ok
      ).toBe(false);
      expect(sistema.listarAgendaEquipamento("NB1", d("2027-03-02"))).toHaveLength(0);
    });
  });
});
```
