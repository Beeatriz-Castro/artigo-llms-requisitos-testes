```typescript
// arquivo: testes/sistema-emprestacampus.test.ts
import { SistemaEmprestaCampus } from "../src/sistema-emprestacampus";
import { Emprestimo, Equipamento, Notificador, Relogio, Resultado, Usuario } from "../src/tipos";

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

// Extrai o empréstimo de um resultado bem-sucedido (falha o teste se não for ok).
function obter(resultado: Resultado<Emprestimo>): Emprestimo {
  expect(resultado.ok).toBe(true);
  if (!resultado.ok) {
    throw new Error("Resultado esperado com ok = true");
  }
  return resultado.dados;
}

function ativos(lista: Emprestimo[]): Emprestimo[] {
  return lista.filter((e) => e.status === "ATIVO");
}

// ---------------------------------------------------------------------------
// Testes
// ---------------------------------------------------------------------------

describe("EmprestaCampus", () => {
  // -------------------------------------------------------------------------
  describe("HU01 – Solicitar empréstimo", () => {
    test("registra empréstimo válido de equipamento livre", () => {
      const { sistema } = criarAmbiente();
      const r = sistema.solicitarEmprestimo("est1", "NB1", d("2027-03-02 10:00"), d("2027-03-02 12:00"));
      const emp = obter(r);
      expect(emp.usuarioId).toBe("est1");
      expect(emp.equipamentoId).toBe("NB1");
      expect(emp.inicio.getTime()).toBe(d("2027-03-02 10:00").getTime());
      expect(emp.fim.getTime()).toBe(d("2027-03-02 12:00").getTime());
      expect(emp.status).toBe("ATIVO");
    });

    test("equipamento fica indisponível no intervalo após o empréstimo", () => {
      const { sistema } = criarAmbiente();
      obter(sistema.solicitarEmprestimo("est1", "NB1", d("2027-03-02 10:00"), d("2027-03-02 12:00")));
      const r = sistema.solicitarEmprestimo("est2", "NB1", d("2027-03-02 10:00"), d("2027-03-02 12:00"));
      expect(r.ok).toBe(false);
    });

    test("recusa empréstimo que começa em um dia e termina em outro", () => {
      const { sistema } = criarAmbiente();
      const r = sistema.solicitarEmprestimo("prof1", "NB1", d("2027-03-02 18:00"), d("2027-03-03 09:00"));
      expect(r.ok).toBe(false);
    });

    test("recusa empréstimo com duração menor que 1 hora", () => {
      const { sistema } = criarAmbiente();
      const r = sistema.solicitarEmprestimo("est1", "NB1", d("2027-03-02 10:00"), d("2027-03-02 10:30"));
      expect(r.ok).toBe(false);
    });

    test("aceita empréstimo com duração de exatamente 1 hora", () => {
      const { sistema } = criarAmbiente();
      const r = sistema.solicitarEmprestimo("est1", "NB1", d("2027-03-02 10:00"), d("2027-03-02 11:00"));
      expect(r.ok).toBe(true);
    });

    test("recusa empréstimo com fim anterior ao início", () => {
      const { sistema } = criarAmbiente();
      const r = sistema.solicitarEmprestimo("est1", "NB1", d("2027-03-02 12:00"), d("2027-03-02 10:00"));
      expect(r.ok).toBe(false);
    });

    test("recusa empréstimo com fim igual ao início", () => {
      const { sistema } = criarAmbiente();
      const r = sistema.solicitarEmprestimo("est1", "NB1", d("2027-03-02 10:00"), d("2027-03-02 10:00"));
      expect(r.ok).toBe(false);
    });

    test("recusa pedido de usuário inexistente", () => {
      const { sistema } = criarAmbiente();
      const r = sistema.solicitarEmprestimo("naoexiste", "NB1", d("2027-03-02 10:00"), d("2027-03-02 12:00"));
      expect(r.ok).toBe(false);
    });

    test("recusa pedido de equipamento inexistente", () => {
      const { sistema } = criarAmbiente();
      const r = sistema.solicitarEmprestimo("est1", "XYZ", d("2027-03-02 10:00"), d("2027-03-02 12:00"));
      expect(r.ok).toBe(false);
    });

    test("empréstimos registrados recebem ids distintos", () => {
      const { sistema } = criarAmbiente();
      const a = obter(sistema.solicitarEmprestimo("est1", "NB1", d("2027-03-02 10:00"), d("2027-03-02 12:00")));
      const b = obter(sistema.solicitarEmprestimo("est2", "CAM1", d("2027-03-02 10:00"), d("2027-03-02 12:00")));
      expect(a.id).not.toBe(b.id);
    });
  });

  // -------------------------------------------------------------------------
  describe("HU02 – Regras por perfil", () => {
    test("professor pode pedir empréstimo de 6 horas", () => {
      const { sistema } = criarAmbiente();
      const r = sistema.solicitarEmprestimo("prof1", "NB1", d("2027-03-02 09:00"), d("2027-03-02 15:00"));
      expect(r.ok).toBe(true);
    });

    test("professor pode pedir empréstimo de menos de 6 horas", () => {
      const { sistema } = criarAmbiente();
      const r = sistema.solicitarEmprestimo("prof1", "NB1", d("2027-03-02 09:00"), d("2027-03-02 13:00"));
      expect(r.ok).toBe(true);
    });

    test("professor não pode pedir empréstimo de mais de 6 horas", () => {
      const { sistema } = criarAmbiente();
      const r = sistema.solicitarEmprestimo("prof1", "NB1", d("2027-03-02 09:00"), d("2027-03-02 16:00"));
      expect(r.ok).toBe(false);
    });

    test("estudante pode pedir empréstimo de 3 horas", () => {
      const { sistema } = criarAmbiente();
      const r = sistema.solicitarEmprestimo("est1", "NB1", d("2027-03-02 09:00"), d("2027-03-02 12:00"));
      expect(r.ok).toBe(true);
    });

    test("estudante não pode pedir empréstimo de mais de 3 horas", () => {
      const { sistema } = criarAmbiente();
      const r = sistema.solicitarEmprestimo("est1", "NB1", d("2027-03-02 09:00"), d("2027-03-02 13:00"));
      expect(r.ok).toBe(false);
    });

    test("estudante não pode pedir projetor", () => {
      const { sistema } = criarAmbiente();
      const r = sistema.solicitarEmprestimo("est1", "PROJ1", d("2027-03-02 10:00"), d("2027-03-02 12:00"));
      expect(r.ok).toBe(false);
    });

    test("professor pode pedir projetor", () => {
      const { sistema } = criarAmbiente();
      const r = sistema.solicitarEmprestimo("prof1", "PROJ1", d("2027-03-02 10:00"), d("2027-03-02 12:00"));
      expect(r.ok).toBe(true);
    });

    test("estudante pode pedir notebook", () => {
      const { sistema } = criarAmbiente();
      const r = sistema.solicitarEmprestimo("est1", "NB1", d("2027-03-02 10:00"), d("2027-03-02 12:00"));
      expect(r.ok).toBe(true);
    });

    test("estudante pode pedir câmera", () => {
      const { sistema } = criarAmbiente();
      const r = sistema.solicitarEmprestimo("est1", "CAM1", d("2027-03-02 10:00"), d("2027-03-02 12:00"));
      expect(r.ok).toBe(true);
    });

    test("técnico não faz pedido para si mesmo", () => {
      const { sistema } = criarAmbiente();
      const r = sistema.solicitarEmprestimo("tec1", "NB1", d("2027-03-02 10:00"), d("2027-03-02 12:00"));
      expect(r.ok).toBe(false);
    });
  });

  // -------------------------------------------------------------------------
  describe("HU03 – Antecedência do pedido", () => {
    test("recusa pedido com retirada em menos de 1 hora", () => {
      const { sistema } = criarAmbiente(); // agora: seg 01/03 08:00
      const r = sistema.solicitarEmprestimo("est1", "NB1", d("2027-03-01 08:30"), d("2027-03-01 10:00"));
      expect(r.ok).toBe(false);
    });

    test("recusa pedido com retirada no passado", () => {
      const { sistema, relogio } = criarAmbiente();
      relogio.definir(d("2027-03-02 14:00"));
      const r = sistema.solicitarEmprestimo("est1", "NB1", d("2027-03-02 10:00"), d("2027-03-02 12:00"));
      expect(r.ok).toBe(false);
    });

    test("aceita pedido com retirada em pouco mais de 1 hora", () => {
      const { sistema } = criarAmbiente();
      const r = sistema.solicitarEmprestimo("est1", "NB1", d("2027-03-01 09:30"), d("2027-03-01 11:00"));
      expect(r.ok).toBe(true);
    });

    test("recusa pedido com retirada a mais de 15 dias", () => {
      const { sistema } = criarAmbiente();
      // qua 17/03, 16 dias depois
      const r = sistema.solicitarEmprestimo("est1", "NB1", d("2027-03-17 10:00"), d("2027-03-17 12:00"));
      expect(r.ok).toBe(false);
    });

    test("aceita pedido com retirada a menos de 15 dias", () => {
      const { sistema } = criarAmbiente();
      // seg 15/03, 14 dias depois
      const r = sistema.solicitarEmprestimo("est1", "NB1", d("2027-03-15 10:00"), d("2027-03-15 12:00"));
      expect(r.ok).toBe(true);
    });

    test("antecedência é calculada a partir do relógio do sistema", () => {
      const { sistema, relogio } = criarAmbiente();
      relogio.definir(d("2027-03-10 08:00"));
      // 17/03 está a 7 dias do novo "agora"
      const r = sistema.solicitarEmprestimo("est1", "NB1", d("2027-03-17 10:00"), d("2027-03-17 12:00"));
      expect(r.ok).toBe(true);
    });
  });

  // -------------------------------------------------------------------------
  describe("HU04 – Horário de funcionamento", () => {
    test("recusa pedido no sábado", () => {
      const { sistema } = criarAmbiente();
      const r = sistema.solicitarEmprestimo("est1", "NB1", d("2027-03-06 10:00"), d("2027-03-06 12:00"));
      expect(r.ok).toBe(false);
    });

    test("recusa pedido no domingo", () => {
      const { sistema } = criarAmbiente();
      const r = sistema.solicitarEmprestimo("est1", "NB1", d("2027-03-07 10:00"), d("2027-03-07 12:00"));
      expect(r.ok).toBe(false);
    });

    test("recusa retirada antes das 8h em dia útil", () => {
      const { sistema } = criarAmbiente();
      const r = sistema.solicitarEmprestimo("est1", "NB1", d("2027-03-02 07:00"), d("2027-03-02 09:00"));
      expect(r.ok).toBe(false);
    });

    test("recusa devolução depois das 20h em dia útil", () => {
      const { sistema } = criarAmbiente();
      const r = sistema.solicitarEmprestimo("est1", "NB1", d("2027-03-02 19:00"), d("2027-03-02 21:00"));
      expect(r.ok).toBe(false);
    });

    test("aceita pedido de segunda a sexta dentro do horário", () => {
      const { sistema } = criarAmbiente();
      const r = sistema.solicitarEmprestimo("est1", "NB1", d("2027-03-05 15:00"), d("2027-03-05 17:00"));
      expect(r.ok).toBe(true);
    });

    test("aceita pedido começando às 8h em dia útil", () => {
      const { sistema } = criarAmbiente();
      const r = sistema.solicitarEmprestimo("est1", "NB1", d("2027-03-03 08:00"), d("2027-03-03 10:00"));
      expect(r.ok).toBe(true);
    });
  });

  // -------------------------------------------------------------------------
  describe("HU05 – Evitar conflito de horário", () => {
    test("recusa pedido que se sobrepõe parcialmente", () => {
      const { sistema } = criarAmbiente();
      obter(sistema.solicitarEmprestimo("est1", "NB1", d("2027-03-02 12:00"), d("2027-03-02 14:00")));
      const r = sistema.solicitarEmprestimo("est2", "NB1", d("2027-03-02 13:00"), d("2027-03-02 15:00"));
      expect(r.ok).toBe(false);
    });

    test("recusa pedido que se sobrepõe pelo início", () => {
      const { sistema } = criarAmbiente();
      obter(sistema.solicitarEmprestimo("est1", "NB1", d("2027-03-02 12:00"), d("2027-03-02 14:00")));
      const r = sistema.solicitarEmprestimo("est2", "NB1", d("2027-03-02 11:00"), d("2027-03-02 13:00"));
      expect(r.ok).toBe(false);
    });

    test("recusa pedido que contém o empréstimo existente", () => {
      const { sistema } = criarAmbiente();
      obter(sistema.solicitarEmprestimo("est1", "NB1", d("2027-03-02 12:00"), d("2027-03-02 14:00")));
      const r = sistema.solicitarEmprestimo("prof1", "NB1", d("2027-03-02 11:00"), d("2027-03-02 15:00"));
      expect(r.ok).toBe(false);
    });

    test("recusa pedido contido no empréstimo existente", () => {
      const { sistema } = criarAmbiente();
      obter(sistema.solicitarEmprestimo("prof1", "NB1", d("2027-03-02 10:00"), d("2027-03-02 15:00")));
      const r = sistema.solicitarEmprestimo("est2", "NB1", d("2027-03-02 12:00"), d("2027-03-02 13:00"));
      expect(r.ok).toBe(false);
    });

    test("aceita pedido que começa exatamente quando o outro termina", () => {
      const { sistema } = criarAmbiente();
      obter(sistema.solicitarEmprestimo("est1", "NB1", d("2027-03-02 12:00"), d("2027-03-02 14:00")));
      const r = sistema.solicitarEmprestimo("est2", "NB1", d("2027-03-02 14:00"), d("2027-03-02 16:00"));
      expect(r.ok).toBe(true);
    });

    test("aceita pedido que termina exatamente quando o outro começa", () => {
      const { sistema } = criarAmbiente();
      obter(sistema.solicitarEmprestimo("est1", "NB1", d("2027-03-02 12:00"), d("2027-03-02 14:00")));
      const r = sistema.solicitarEmprestimo("est2", "NB1", d("2027-03-02 10:00"), d("2027-03-02 12:00"));
      expect(r.ok).toBe(true);
    });

    test("aceita equipamentos diferentes no mesmo horário", () => {
      const { sistema } = criarAmbiente();
      obter(sistema.solicitarEmprestimo("est1", "NB1", d("2027-03-02 12:00"), d("2027-03-02 14:00")));
      const r = sistema.solicitarEmprestimo("est2", "CAM1", d("2027-03-02 12:00"), d("2027-03-02 14:00"));
      expect(r.ok).toBe(true);
    });

    test("aceita o mesmo equipamento no mesmo horário em outro dia", () => {
      const { sistema } = criarAmbiente();
      obter(sistema.solicitarEmprestimo("est1", "NB1", d("2027-03-02 12:00"), d("2027-03-02 14:00")));
      const r = sistema.solicitarEmprestimo("est2", "NB1", d("2027-03-03 12:00"), d("2027-03-03 14:00"));
      expect(r.ok).toBe(true);
    });

    test("pedidos idênticos seguidos não geram reserva duplicada", () => {
      const { sistema } = criarAmbiente();
      const a = sistema.solicitarEmprestimo("est1", "NB1", d("2027-03-02 12:00"), d("2027-03-02 14:00"));
      const b = sistema.solicitarEmprestimo("est2", "NB1", d("2027-03-02 12:00"), d("2027-03-02 14:00"));
      expect(a.ok).toBe(true);
      expect(b.ok).toBe(false);
      const agenda = ativos(sistema.listarAgendaEquipamento("NB1", d("2027-03-02 00:00")));
      expect(agenda).toHaveLength(1);
    });
  });

  // -------------------------------------------------------------------------
  describe("HU06 – Limite de empréstimos ativos", () => {
    test("recusa terceiro empréstimo ativo", () => {
      const { sistema } = criarAmbiente();
      obter(sistema.solicitarEmprestimo("prof1", "NB1", d("2027-03-02 10:00"), d("2027-03-02 12:00")));
      obter(sistema.solicitarEmprestimo("prof1", "CAM1", d("2027-03-03 10:00"), d("2027-03-03 12:00")));
      const r = sistema.solicitarEmprestimo("prof1", "PROJ1", d("2027-03-04 10:00"), d("2027-03-04 12:00"));
      expect(r.ok).toBe(false);
    });

    test("estudante com 2 empréstimos ativos não pode pedir outro", () => {
      const { sistema } = criarAmbiente();
      obter(sistema.solicitarEmprestimo("est1", "NB1", d("2027-03-02 10:00"), d("2027-03-02 12:00")));
      obter(sistema.solicitarEmprestimo("est1", "CAM1", d("2027-03-02 10:00"), d("2027-03-02 12:00")));
      const r = sistema.solicitarEmprestimo("est1", "NB1", d("2027-03-03 10:00"), d("2027-03-03 12:00"));
      expect(r.ok).toBe(false);
    });

    test("limite é por pessoa: outro usuário ainda pode pedir", () => {
      const { sistema } = criarAmbiente();
      obter(sistema.solicitarEmprestimo("est1", "NB1", d("2027-03-02 10:00"), d("2027-03-02 12:00")));
      obter(sistema.solicitarEmprestimo("est1", "CAM1", d("2027-03-02 10:00"), d("2027-03-02 12:00")));
      const r = sistema.solicitarEmprestimo("est2", "NB1", d("2027-03-03 10:00"), d("2027-03-03 12:00"));
      expect(r.ok).toBe(true);
    });

    test("após um empréstimo terminar, pode fazer novo pedido", () => {
      const { sistema, relogio } = criarAmbiente();
      obter(sistema.solicitarEmprestimo("est1", "NB1", d("2027-03-02 10:00"), d("2027-03-02 12:00")));
      obter(sistema.solicitarEmprestimo("est1", "CAM1", d("2027-03-03 10:00"), d("2027-03-03 12:00")));
      relogio.definir(d("2027-03-02 13:00"));
      const r = sistema.solicitarEmprestimo("est1", "NB1", d("2027-03-04 10:00"), d("2027-03-04 12:00"));
      expect(r.ok).toBe(true);
    });

    test("empréstimo em andamento conta como ativo", () => {
      const { sistema, relogio } = criarAmbiente();
      obter(sistema.solicitarEmprestimo("est1", "NB1", d("2027-03-02 10:00"), d("2027-03-02 12:00")));
      obter(sistema.solicitarEmprestimo("est1", "CAM1", d("2027-03-03 10:00"), d("2027-03-03 12:00")));
      relogio.definir(d("2027-03-02 11:00"));
      const r = sistema.solicitarEmprestimo("est1", "NB1", d("2027-03-04 10:00"), d("2027-03-04 12:00"));
      expect(r.ok).toBe(false);
    });

    test("após cancelar um empréstimo, pode fazer novo pedido", () => {
      const { sistema } = criarAmbiente();
      const a = obter(sistema.solicitarEmprestimo("est1", "NB1", d("2027-03-02 10:00"), d("2027-03-02 12:00")));
      obter(sistema.solicitarEmprestimo("est1", "CAM1", d("2027-03-03 10:00"), d("2027-03-03 12:00")));
      expect(sistema.cancelarEmprestimo("est1", a.id).ok).toBe(true);
      const r = sistema.solicitarEmprestimo("est1", "NB1", d("2027-03-04 10:00"), d("2027-03-04 12:00"));
      expect(r.ok).toBe(true);
    });

    test("após cancelamento pelo técnico, pode fazer novo pedido", () => {
      const { sistema } = criarAmbiente();
      const a = obter(sistema.solicitarEmprestimo("est1", "NB1", d("2027-03-02 10:00"), d("2027-03-02 12:00")));
      obter(sistema.solicitarEmprestimo("est1", "CAM1", d("2027-03-03 10:00"), d("2027-03-03 12:00")));
      expect(sistema.cancelarEmprestimo("tec1", a.id).ok).toBe(true);
      const r = sistema.solicitarEmprestimo("est1", "NB1", d("2027-03-04 10:00"), d("2027-03-04 12:00"));
      expect(r.ok).toBe(true);
    });
  });

  // -------------------------------------------------------------------------
  describe("HU07 – Cancelamento pelo solicitante", () => {
    test("cancela o próprio empréstimo com mais de 1 hora de antecedência", () => {
      const { sistema } = criarAmbiente();
      const emp = obter(sistema.solicitarEmprestimo("est1", "NB1", d("2027-03-02 10:00"), d("2027-03-02 12:00")));
      const r = sistema.cancelarEmprestimo("est1", emp.id);
      const cancelado = obter(r);
      expect(cancelado.id).toBe(emp.id);
      expect(cancelado.status).toBe("CANCELADO");
    });

    test("cancelamento pelo solicitante libera o horário", () => {
      const { sistema } = criarAmbiente();
      const emp = obter(sistema.solicitarEmprestimo("est1", "NB1", d("2027-03-02 10:00"), d("2027-03-02 12:00")));
      expect(sistema.cancelarEmprestimo("est1", emp.id).ok).toBe(true);
      const r = sistema.solicitarEmprestimo("est2", "NB1", d("2027-03-02 10:00"), d("2027-03-02 12:00"));
      expect(r.ok).toBe(true);
    });

    test("cancelamento pelo solicitante não envia e-mail", () => {
      const { sistema, avisos } = criarAmbiente();
      const emp = obter(sistema.solicitarEmprestimo("est1", "NB1", d("2027-03-02 10:00"), d("2027-03-02 12:00")));
      const antes = avisos.length;
      expect(sistema.cancelarEmprestimo("est1", emp.id).ok).toBe(true);
      expect(avisos.length).toBe(antes);
    });

    test("bloqueia cancelamento com menos de 1 hora para a retirada", () => {
      const { sistema, relogio } = criarAmbiente();
      const emp = obter(sistema.solicitarEmprestimo("est1", "NB1", d("2027-03-02 10:00"), d("2027-03-02 12:00")));
      relogio.definir(d("2027-03-02 09:30"));
      const r = sistema.cancelarEmprestimo("est1", emp.id);
      expect(r.ok).toBe(false);
    });

    test("após cancelamento bloqueado, o horário continua ocupado", () => {
      const { sistema, relogio } = criarAmbiente();
      const emp = obter(sistema.solicitarEmprestimo("est1", "NB1", d("2027-03-02 10:00"), d("2027-03-02 12:00")));
      relogio.definir(d("2027-03-02 09:30"));
      expect(sistema.cancelarEmprestimo("est1", emp.id).ok).toBe(false);
      const agenda = ativos(sistema.listarAgendaEquipamento("NB1", d("2027-03-02 00:00")));
      expect(agenda.map((e) => e.id)).toContain(emp.id);
    });

    test("não permite cancelar empréstimo de outra pessoa", () => {
      const { sistema } = criarAmbiente();
      const emp = obter(sistema.solicitarEmprestimo("est1", "NB1", d("2027-03-02 10:00"), d("2027-03-02 12:00")));
      const r = sistema.cancelarEmprestimo("est2", emp.id);
      expect(r.ok).toBe(false);
    });

    test("professor não pode cancelar empréstimo de estudante", () => {
      const { sistema } = criarAmbiente();
      const emp = obter(sistema.solicitarEmprestimo("est1", "NB1", d("2027-03-02 10:00"), d("2027-03-02 12:00")));
      const r = sistema.cancelarEmprestimo("prof1", emp.id);
      expect(r.ok).toBe(false);
    });

    test("tentativa de cancelar empréstimo alheio mantém o horário ocupado", () => {
      const { sistema } = criarAmbiente();
      const emp = obter(sistema.solicitarEmprestimo("est1", "NB1", d("2027-03-02 10:00"), d("2027-03-02 12:00")));
      expect(sistema.cancelarEmprestimo("est2", emp.id).ok).toBe(false);
      const r = sistema.solicitarEmprestimo("est2", "NB1", d("2027-03-02 10:00"), d("2027-03-02 12:00"));
      expect(r.ok).toBe(false);
    });

    test("recusa cancelamento de empréstimo inexistente", () => {
      const { sistema } = criarAmbiente();
      const r = sistema.cancelarEmprestimo("est1", "nao-existe");
      expect(r.ok).toBe(false);
    });

    test("recusa cancelar duas vezes o mesmo empréstimo", () => {
      const { sistema } = criarAmbiente();
      const emp = obter(sistema.solicitarEmprestimo("est1", "NB1", d("2027-03-02 10:00"), d("2027-03-02 12:00")));
      expect(sistema.cancelarEmprestimo("est1", emp.id).ok).toBe(true);
      expect(sistema.cancelarEmprestimo("est1", emp.id).ok).toBe(false);
    });
  });

  // -------------------------------------------------------------------------
  describe("HU08 – Cancelamento pelo técnico", () => {
    test("técnico cancela empréstimo de outra pessoa", () => {
      const { sistema } = criarAmbiente();
      const emp = obter(sistema.solicitarEmprestimo("est1", "NB1", d("2027-03-02 10:00"), d("2027-03-02 12:00")));
      const cancelado = obter(sistema.cancelarEmprestimo("tec1", emp.id));
      expect(cancelado.status).toBe("CANCELADO");
    });

    test("técnico cancela mesmo faltando menos de 1 hora para a retirada", () => {
      const { sistema, relogio } = criarAmbiente();
      const emp = obter(sistema.solicitarEmprestimo("est1", "NB1", d("2027-03-02 10:00"), d("2027-03-02 12:00")));
      relogio.definir(d("2027-03-02 09:45"));
      const r = sistema.cancelarEmprestimo("tec1", emp.id);
      expect(r.ok).toBe(true);
    });

    test("cancelamento pelo técnico libera o horário", () => {
      const { sistema } = criarAmbiente();
      const emp = obter(sistema.solicitarEmprestimo("est1", "NB1", d("2027-03-02 10:00"), d("2027-03-02 12:00")));
      expect(sistema.cancelarEmprestimo("tec1", emp.id).ok).toBe(true);
      const r = sistema.solicitarEmprestimo("prof1", "NB1", d("2027-03-02 10:00"), d("2027-03-02 12:00"));
      expect(r.ok).toBe(true);
    });

    test("cancelamento pelo técnico envia e-mail ao solicitante", () => {
      const { sistema, avisos } = criarAmbiente();
      const emp = obter(sistema.solicitarEmprestimo("est1", "NB1", d("2027-03-02 10:00"), d("2027-03-02 12:00")));
      const antes = avisos.length;
      expect(sistema.cancelarEmprestimo("tec1", emp.id).ok).toBe(true);
      const novos = avisos.slice(antes);
      expect(novos.length).toBeGreaterThanOrEqual(1);
      expect(novos.map((a) => a.destinatario)).toContain("ana@campus.edu");
    });

    test("e-mail do cancelamento pelo técnico vai para o solicitante certo", () => {
      const { sistema, avisos } = criarAmbiente();
      obter(sistema.solicitarEmprestimo("est1", "NB1", d("2027-03-02 10:00"), d("2027-03-02 12:00")));
      const emp = obter(sistema.solicitarEmprestimo("prof1", "CAM1", d("2027-03-02 10:00"), d("2027-03-02 12:00")));
      const antes = avisos.length;
      expect(sistema.cancelarEmprestimo("tec1", emp.id).ok).toBe(true);
      const destinatarios = avisos.slice(antes).map((a) => a.destinatario);
      expect(destinatarios).toContain("carlos@campus.edu");
      expect(destinatarios).not.toContain("ana@campus.edu");
    });

    test("cancelamento recusado pelo técnico não envia e-mail", () => {
      const { sistema, avisos } = criarAmbiente();
      const antes = avisos.length;
      expect(sistema.cancelarEmprestimo("tec1", "nao-existe").ok).toBe(false);
      expect(avisos.length).toBe(antes);
    });
  });

  // -------------------------------------------------------------------------
  describe("HU09 – Agenda do dia por equipamento", () => {
    test("lista os empréstimos do dia em ordem crescente de horário", () => {
      const { sistema } = criarAmbiente();
      const c = obter(sistema.solicitarEmprestimo("prof1", "NB1", d("2027-03-02 16:00"), d("2027-03-02 18:00")));
      const a = obter(sistema.solicitarEmprestimo("est1", "NB1", d("2027-03-02 09:00"), d("2027-03-02 11:00")));
      const b = obter(sistema.solicitarEmprestimo("est2", "NB1", d("2027-03-02 12:00"), d("2027-03-02 14:00")));
      const agenda = ativos(sistema.listarAgendaEquipamento("NB1", d("2027-03-02 00:00")));
      expect(agenda.map((e) => e.id)).toEqual([a.id, b.id, c.id]);
    });

    test("agenda traz o solicitante de cada empréstimo", () => {
      const { sistema } = criarAmbiente();
      obter(sistema.solicitarEmprestimo("est1", "NB1", d("2027-03-02 09:00"), d("2027-03-02 11:00")));
      obter(sistema.solicitarEmprestimo("prof1", "NB1", d("2027-03-02 12:00"), d("2027-03-02 14:00")));
      const agenda = ativos(sistema.listarAgendaEquipamento("NB1", d("2027-03-02 00:00")));
      expect(agenda.map((e) => e.usuarioId)).toEqual(["est1", "prof1"]);
    });

    test("agenda não inclui empréstimos de outros dias", () => {
      const { sistema } = criarAmbiente();
      const hoje = obter(sistema.solicitarEmprestimo("est1", "NB1", d("2027-03-02 09:00"), d("2027-03-02 11:00")));
      const amanha = obter(sistema.solicitarEmprestimo("est2", "NB1", d("2027-03-03 09:00"), d("2027-03-03 11:00")));
      const agenda = sistema.listarAgendaEquipamento("NB1", d("2027-03-02 00:00"));
      const ids = agenda.map((e) => e.id);
      expect(ids).toContain(hoje.id);
      expect(ids).not.toContain(amanha.id);
    });

    test("agenda não inclui empréstimos de outros equipamentos", () => {
      const { sistema } = criarAmbiente();
      const nb = obter(sistema.solicitarEmprestimo("est1", "NB1", d("2027-03-02 09:00"), d("2027-03-02 11:00")));
      const cam = obter(sistema.solicitarEmprestimo("est2", "CAM1", d("2027-03-02 09:00"), d("2027-03-02 11:00")));
      const agenda = sistema.listarAgendaEquipamento("NB1", d("2027-03-02 00:00"));
      const ids = agenda.map((e) => e.id);
      expect(ids).toContain(nb.id);
      expect(ids).not.toContain(cam.id);
      agenda.forEach((e) => expect(e.equipamentoId).toBe("NB1"));
    });

    test("agenda considera o dia inteiro, independentemente da hora informada", () => {
      const { sistema } = criarAmbiente();
      const emp = obter(sistema.solicitarEmprestimo("est1", "NB1", d("2027-03-02 09:00"), d("2027-03-02 11:00")));
      const agenda = ativos(sistema.listarAgendaEquipamento("NB1", d("2027-03-02 17:45")));
      expect(agenda.map((e) => e.id)).toContain(emp.id);
    });

    test("empréstimo cancelado não aparece como ativo na agenda", () => {
      const { sistema } = criarAmbiente();
      const emp = obter(sistema.solicitarEmprestimo("est1", "NB1", d("2027-03-02 09:00"), d("2027-03-02 11:00")));
      expect(sistema.cancelarEmprestimo("est1", emp.id).ok).toBe(true);
      const agenda = ativos(sistema.listarAgendaEquipamento("NB1", d("2027-03-02 00:00")));
      expect(agenda.map((e) => e.id)).not.toContain(emp.id);
    });

    test("agenda de dia sem empréstimos ativos é vazia", () => {
      const { sistema } = criarAmbiente();
      obter(sistema.solicitarEmprestimo("est1", "NB1", d("2027-03-02 09:00"), d("2027-03-02 11:00")));
      const agenda = ativos(sistema.listarAgendaEquipamento("NB1", d("2027-03-04 00:00")));
      expect(agenda).toHaveLength(0);
    });
  });

  // -------------------------------------------------------------------------
  describe("Dados do empréstimo e histórico", () => {
    test("empréstimo cancelado mantém os dados originais", () => {
      const { sistema } = criarAmbiente();
      const emp = obter(sistema.solicitarEmprestimo("est1", "NB1", d("2027-03-02 10:00"), d("2027-03-02 12:00")));
      const cancelado = obter(sistema.cancelarEmprestimo("est1", emp.id));
      expect(cancelado.usuarioId).toBe("est1");
      expect(cancelado.equipamentoId).toBe("NB1");
      expect(cancelado.inicio.getTime()).toBe(emp.inicio.getTime());
      expect(cancelado.fim.getTime()).toBe(emp.fim.getTime());
    });

    test("pedido recusado não aparece na agenda", () => {
      const { sistema } = criarAmbiente();
      expect(
        sistema.solicitarEmprestimo("est1", "NB1", d("2027-03-02 09:00"), d("2027-03-02 14:00")).ok
      ).toBe(false);
      const agenda = sistema.listarAgendaEquipamento("NB1", d("2027-03-02 00:00"));
      expect(ativos(agenda)).toHaveLength(0);
    });
  });
});
```
