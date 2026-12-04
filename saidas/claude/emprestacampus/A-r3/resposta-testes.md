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
// Testes
// ---------------------------------------------------------------------------

describe("EmprestaCampus", () => {
  // HU01
  describe("HU01: solicitar empréstimo", () => {
    test("estudante consegue pedir equipamento livre com pedido válido", () => {
      const { sistema } = criarAmbiente();
      const r = sistema.solicitarEmprestimo("est1", "NB1", d("2027-03-02 10:00"), d("2027-03-02 12:00"));
      expect(r.ok).toBe(true);
      if (r.ok) {
        expect(r.dados.status).toBe("ATIVO");
        expect(r.dados.usuarioId).toBe("est1");
        expect(r.dados.equipamentoId).toBe("NB1");
      }
    });

    test("professor consegue pedir equipamento livre com pedido válido", () => {
      const { sistema } = criarAmbiente();
      const r = sistema.solicitarEmprestimo("prof1", "CAM1", d("2027-03-02 10:00"), d("2027-03-02 14:00"));
      expect(r.ok).toBe(true);
    });

    test("recusa pedido com retirada e devolução em dias diferentes", () => {
      const { sistema } = criarAmbiente();
      const r = sistema.solicitarEmprestimo("prof1", "NB1", d("2027-03-02 18:00"), d("2027-03-03 09:00"));
      expect(r.ok).toBe(false);
    });

    test("técnico não pode pedir empréstimo para si", () => {
      const { sistema } = criarAmbiente();
      const r = sistema.solicitarEmprestimo("tec1", "NB1", d("2027-03-02 10:00"), d("2027-03-02 12:00"));
      expect(r.ok).toBe(false);
    });

    test("recusa pedido com devolução antes da retirada", () => {
      const { sistema } = criarAmbiente();
      const r = sistema.solicitarEmprestimo("est1", "NB1", d("2027-03-02 12:00"), d("2027-03-02 10:00"));
      expect(r.ok).toBe(false);
    });
  });

  // HU02
  describe("HU02: duração permitida", () => {
    test("recusa pedido com menos de 1 hora", () => {
      const { sistema } = criarAmbiente();
      const r = sistema.solicitarEmprestimo("est1", "NB1", d("2027-03-02 10:00"), d("2027-03-02 10:30"));
      expect(r.ok).toBe(false);
    });

    test("recusa professor que pede mais de 6 horas", () => {
      const { sistema } = criarAmbiente();
      const r = sistema.solicitarEmprestimo("prof1", "NB1", d("2027-03-02 08:00"), d("2027-03-02 14:30"));
      expect(r.ok).toBe(false);
    });

    test("recusa estudante que pede mais de 3 horas", () => {
      const { sistema } = criarAmbiente();
      const r = sistema.solicitarEmprestimo("est1", "NB1", d("2027-03-02 10:00"), d("2027-03-02 13:30"));
      expect(r.ok).toBe(false);
    });

    test("aceita professor que pede exatamente 6 horas", () => {
      const { sistema } = criarAmbiente();
      const r = sistema.solicitarEmprestimo("prof1", "NB1", d("2027-03-02 10:00"), d("2027-03-02 16:00"));
      expect(r.ok).toBe(true);
    });

    test("aceita estudante que pede exatamente 3 horas", () => {
      const { sistema } = criarAmbiente();
      const r = sistema.solicitarEmprestimo("est1", "NB1", d("2027-03-02 10:00"), d("2027-03-02 13:00"));
      expect(r.ok).toBe(true);
    });

    test("aceita estudante que pede exatamente 1 hora", () => {
      const { sistema } = criarAmbiente();
      const r = sistema.solicitarEmprestimo("est1", "NB1", d("2027-03-02 10:00"), d("2027-03-02 11:00"));
      expect(r.ok).toBe(true);
    });
  });

  // HU03
  describe("HU03: equipamentos por perfil", () => {
    test("recusa estudante pedindo projetor", () => {
      const { sistema } = criarAmbiente();
      const r = sistema.solicitarEmprestimo("est1", "PROJ1", d("2027-03-02 10:00"), d("2027-03-02 12:00"));
      expect(r.ok).toBe(false);
    });

    test("aceita estudante pedindo câmera", () => {
      const { sistema } = criarAmbiente();
      const r = sistema.solicitarEmprestimo("est1", "CAM1", d("2027-03-02 10:00"), d("2027-03-02 12:00"));
      expect(r.ok).toBe(true);
    });

    test("aceita professor pedindo projetor", () => {
      const { sistema } = criarAmbiente();
      const r = sistema.solicitarEmprestimo("prof1", "PROJ1", d("2027-03-02 10:00"), d("2027-03-02 12:00"));
      expect(r.ok).toBe(true);
    });
  });

  // HU04
  describe("HU04: antecedência do pedido", () => {
    test("recusa retirada em menos de 1 hora a partir do pedido", () => {
      const { sistema } = criarAmbiente();
      const r = sistema.solicitarEmprestimo("est1", "NB1", d("2027-03-01 08:30"), d("2027-03-01 10:00"));
      expect(r.ok).toBe(false);
    });

    test("recusa retirada no passado", () => {
      const { sistema, relogio } = criarAmbiente();
      relogio.definir(d("2027-03-02 14:00"));
      const r = sistema.solicitarEmprestimo("est1", "NB1", d("2027-03-02 10:00"), d("2027-03-02 12:00"));
      expect(r.ok).toBe(false);
    });

    test("recusa retirada em mais de 15 dias", () => {
      const { sistema } = criarAmbiente();
      const r = sistema.solicitarEmprestimo("est1", "NB1", d("2027-03-17 10:00"), d("2027-03-17 12:00"));
      expect(r.ok).toBe(false);
    });

    test("aceita retirada em 14 dias", () => {
      const { sistema } = criarAmbiente();
      const r = sistema.solicitarEmprestimo("est1", "NB1", d("2027-03-15 10:00"), d("2027-03-15 12:00"));
      expect(r.ok).toBe(true);
    });

    test("aceita retirada em 2 horas no mesmo dia", () => {
      const { sistema } = criarAmbiente();
      const r = sistema.solicitarEmprestimo("est1", "NB1", d("2027-03-01 10:00"), d("2027-03-01 12:00"));
      expect(r.ok).toBe(true);
    });
  });

  // HU05
  describe("HU05: horário de funcionamento", () => {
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

    test("recusa retirada antes das 8h", () => {
      const { sistema } = criarAmbiente();
      const r = sistema.solicitarEmprestimo("est1", "NB1", d("2027-03-02 07:00"), d("2027-03-02 09:00"));
      expect(r.ok).toBe(false);
    });

    test("recusa devolução depois das 20h", () => {
      const { sistema } = criarAmbiente();
      const r = sistema.solicitarEmprestimo("est1", "NB1", d("2027-03-02 18:30"), d("2027-03-02 21:00"));
      expect(r.ok).toBe(false);
    });

    test("aceita pedido das 18h às 20h em dia útil", () => {
      const { sistema } = criarAmbiente();
      const r = sistema.solicitarEmprestimo("est1", "NB1", d("2027-03-02 18:00"), d("2027-03-02 20:00"));
      expect(r.ok).toBe(true);
    });

    test("aceita pedido começando às 8h em dia útil", () => {
      const { sistema } = criarAmbiente();
      const r = sistema.solicitarEmprestimo("est1", "NB1", d("2027-03-02 08:00"), d("2027-03-02 10:00"));
      expect(r.ok).toBe(true);
    });
  });

  // HU06
  describe("HU06: conflito de horário", () => {
    test("recusa pedido sobreposto no mesmo equipamento", () => {
      const { sistema } = criarAmbiente();
      expect(sistema.solicitarEmprestimo("est1", "NB1", d("2027-03-02 10:00"), d("2027-03-02 12:00")).ok).toBe(true);
      const r = sistema.solicitarEmprestimo("est2", "NB1", d("2027-03-02 11:00"), d("2027-03-02 13:00"));
      expect(r.ok).toBe(false);
    });

    test("recusa pedido contido em outro empréstimo do mesmo equipamento", () => {
      const { sistema } = criarAmbiente();
      expect(sistema.solicitarEmprestimo("prof1", "NB1", d("2027-03-02 10:00"), d("2027-03-02 16:00")).ok).toBe(true);
      const r = sistema.solicitarEmprestimo("est2", "NB1", d("2027-03-02 12:00"), d("2027-03-02 13:00"));
      expect(r.ok).toBe(false);
    });

    test("aceita pedido que começa quando o outro termina", () => {
      const { sistema } = criarAmbiente();
      expect(sistema.solicitarEmprestimo("est1", "NB1", d("2027-03-02 12:00"), d("2027-03-02 14:00")).ok).toBe(true);
      const r = sistema.solicitarEmprestimo("est2", "NB1", d("2027-03-02 14:00"), d("2027-03-02 16:00"));
      expect(r.ok).toBe(true);
    });

    test("aceita mesmo horário em equipamento diferente", () => {
      const { sistema } = criarAmbiente();
      expect(sistema.solicitarEmprestimo("est1", "NB1", d("2027-03-02 10:00"), d("2027-03-02 12:00")).ok).toBe(true);
      const r = sistema.solicitarEmprestimo("est2", "CAM1", d("2027-03-02 10:00"), d("2027-03-02 12:00"));
      expect(r.ok).toBe(true);
    });

    test("empréstimo cancelado não impede novo pedido no mesmo horário", () => {
      const { sistema } = criarAmbiente();
      const r1 = sistema.solicitarEmprestimo("est1", "NB1", d("2027-03-02 10:00"), d("2027-03-02 12:00"));
      expect(r1.ok).toBe(true);
      if (!r1.ok) return;
      expect(sistema.cancelarEmprestimo("est1", r1.dados.id).ok).toBe(true);
      const r2 = sistema.solicitarEmprestimo("est2", "NB1", d("2027-03-02 10:00"), d("2027-03-02 12:00"));
      expect(r2.ok).toBe(true);
    });
  });

  // HU07
  describe("HU07: limite de empréstimos simultâneos", () => {
    test("aceita segundo pedido quando há 1 ativo", () => {
      const { sistema } = criarAmbiente();
      expect(sistema.solicitarEmprestimo("est1", "NB1", d("2027-03-02 10:00"), d("2027-03-02 12:00")).ok).toBe(true);
      const r = sistema.solicitarEmprestimo("est1", "CAM1", d("2027-03-03 10:00"), d("2027-03-03 12:00"));
      expect(r.ok).toBe(true);
    });

    test("recusa terceiro pedido quando há 2 ativos", () => {
      const { sistema } = criarAmbiente();
      expect(sistema.solicitarEmprestimo("est1", "NB1", d("2027-03-02 10:00"), d("2027-03-02 12:00")).ok).toBe(true);
      expect(sistema.solicitarEmprestimo("est1", "CAM1", d("2027-03-03 10:00"), d("2027-03-03 12:00")).ok).toBe(true);
      const r = sistema.solicitarEmprestimo("est1", "NB1", d("2027-03-04 10:00"), d("2027-03-04 12:00"));
      expect(r.ok).toBe(false);
    });

    test("limite é por pessoa: outro solicitante continua podendo pedir", () => {
      const { sistema } = criarAmbiente();
      expect(sistema.solicitarEmprestimo("est1", "NB1", d("2027-03-02 10:00"), d("2027-03-02 12:00")).ok).toBe(true);
      expect(sistema.solicitarEmprestimo("est1", "CAM1", d("2027-03-03 10:00"), d("2027-03-03 12:00")).ok).toBe(true);
      const r = sistema.solicitarEmprestimo("est2", "NB1", d("2027-03-04 10:00"), d("2027-03-04 12:00"));
      expect(r.ok).toBe(true);
    });

    test("após cancelar um dos 2 ativos, pode fazer novo pedido", () => {
      const { sistema } = criarAmbiente();
      const r1 = sistema.solicitarEmprestimo("est1", "NB1", d("2027-03-02 10:00"), d("2027-03-02 12:00"));
      expect(r1.ok).toBe(true);
      expect(sistema.solicitarEmprestimo("est1", "CAM1", d("2027-03-03 10:00"), d("2027-03-03 12:00")).ok).toBe(true);
      if (!r1.ok) return;
      expect(sistema.cancelarEmprestimo("est1", r1.dados.id).ok).toBe(true);
      const r = sistema.solicitarEmprestimo("est1", "NB1", d("2027-03-04 10:00"), d("2027-03-04 12:00"));
      expect(r.ok).toBe(true);
    });

    test("após o fim do horário de um dos 2 ativos, pode fazer novo pedido", () => {
      const { sistema, relogio } = criarAmbiente();
      expect(sistema.solicitarEmprestimo("est1", "NB1", d("2027-03-02 10:00"), d("2027-03-02 12:00")).ok).toBe(true);
      expect(sistema.solicitarEmprestimo("est1", "CAM1", d("2027-03-04 10:00"), d("2027-03-04 12:00")).ok).toBe(true);
      relogio.definir(d("2027-03-02 13:00"));
      const r = sistema.solicitarEmprestimo("est1", "NB1", d("2027-03-05 10:00"), d("2027-03-05 12:00"));
      expect(r.ok).toBe(true);
    });

    test("empréstimo em andamento conta como ativo", () => {
      const { sistema, relogio } = criarAmbiente();
      expect(sistema.solicitarEmprestimo("est1", "NB1", d("2027-03-02 10:00"), d("2027-03-02 12:00")).ok).toBe(true);
      expect(sistema.solicitarEmprestimo("est1", "CAM1", d("2027-03-04 10:00"), d("2027-03-04 12:00")).ok).toBe(true);
      relogio.definir(d("2027-03-02 11:00"));
      const r = sistema.solicitarEmprestimo("est1", "NB1", d("2027-03-05 10:00"), d("2027-03-05 12:00"));
      expect(r.ok).toBe(false);
    });
  });

  // HU08
  describe("HU08: cancelar o próprio empréstimo", () => {
    test("solicitante cancela com 1 hora ou mais de antecedência e nenhum e-mail é enviado", () => {
      const { sistema, avisos } = criarAmbiente();
      const r1 = sistema.solicitarEmprestimo("est1", "NB1", d("2027-03-02 10:00"), d("2027-03-02 12:00"));
      expect(r1.ok).toBe(true);
      if (!r1.ok) return;
      const r = sistema.cancelarEmprestimo("est1", r1.dados.id);
      expect(r.ok).toBe(true);
      if (r.ok) expect(r.dados.status).toBe("CANCELADO");
      expect(avisos).toHaveLength(0);
    });

    test("solicitante não pode cancelar com menos de 1 hora para a retirada", () => {
      const { sistema, relogio } = criarAmbiente();
      const r1 = sistema.solicitarEmprestimo("est1", "NB1", d("2027-03-02 10:00"), d("2027-03-02 12:00"));
      expect(r1.ok).toBe(true);
      if (!r1.ok) return;
      relogio.definir(d("2027-03-02 09:30"));
      const r = sistema.cancelarEmprestimo("est1", r1.dados.id);
      expect(r.ok).toBe(false);
    });

    test("solicitante não pode cancelar empréstimo de outra pessoa", () => {
      const { sistema } = criarAmbiente();
      const r1 = sistema.solicitarEmprestimo("est1", "NB1", d("2027-03-02 10:00"), d("2027-03-02 12:00"));
      expect(r1.ok).toBe(true);
      if (!r1.ok) return;
      expect(sistema.cancelarEmprestimo("est2", r1.dados.id).ok).toBe(false);
      expect(sistema.cancelarEmprestimo("prof1", r1.dados.id).ok).toBe(false);
    });

    test("cancelamento recusado mantém o empréstimo na agenda", () => {
      const { sistema } = criarAmbiente();
      const r1 = sistema.solicitarEmprestimo("est1", "NB1", d("2027-03-02 10:00"), d("2027-03-02 12:00"));
      expect(r1.ok).toBe(true);
      if (!r1.ok) return;
      sistema.cancelarEmprestimo("est2", r1.dados.id);
      const agenda = sistema.listarAgendaEquipamento("NB1", d("2027-03-02 00:00"));
      expect(agenda.map((e) => e.id)).toContain(r1.dados.id);
    });

    test("recusa cancelar empréstimo inexistente", () => {
      const { sistema } = criarAmbiente();
      expect(sistema.cancelarEmprestimo("est1", "nao-existe").ok).toBe(false);
    });
  });

  // HU09
  describe("HU09: cancelamento pelo técnico", () => {
    test("técnico cancela empréstimo a menos de 1 hora da retirada", () => {
      const { sistema, relogio } = criarAmbiente();
      const r1 = sistema.solicitarEmprestimo("est1", "NB1", d("2027-03-02 10:00"), d("2027-03-02 12:00"));
      expect(r1.ok).toBe(true);
      if (!r1.ok) return;
      relogio.definir(d("2027-03-02 09:45"));
      const r = sistema.cancelarEmprestimo("tec1", r1.dados.id);
      expect(r.ok).toBe(true);
      if (r.ok) expect(r.dados.status).toBe("CANCELADO");
    });

    test("técnico cancela empréstimo com antecedência", () => {
      const { sistema } = criarAmbiente();
      const r1 = sistema.solicitarEmprestimo("prof1", "PROJ1", d("2027-03-02 10:00"), d("2027-03-02 12:00"));
      expect(r1.ok).toBe(true);
      if (!r1.ok) return;
      expect(sistema.cancelarEmprestimo("tec1", r1.dados.id).ok).toBe(true);
    });

    test("cancelamento pelo técnico envia e-mail ao solicitante", () => {
      const { sistema, avisos } = criarAmbiente();
      const r1 = sistema.solicitarEmprestimo("est1", "NB1", d("2027-03-02 10:00"), d("2027-03-02 12:00"));
      expect(r1.ok).toBe(true);
      if (!r1.ok) return;
      expect(sistema.cancelarEmprestimo("tec1", r1.dados.id).ok).toBe(true);
      expect(avisos).toHaveLength(1);
      expect(avisos[0].destinatario).toBe("ana@campus.edu");
    });

    test("empréstimo cancelado pelo técnico libera o horário", () => {
      const { sistema } = criarAmbiente();
      const r1 = sistema.solicitarEmprestimo("est1", "NB1", d("2027-03-02 10:00"), d("2027-03-02 12:00"));
      expect(r1.ok).toBe(true);
      if (!r1.ok) return;
      expect(sistema.cancelarEmprestimo("tec1", r1.dados.id).ok).toBe(true);
      expect(sistema.solicitarEmprestimo("est2", "NB1", d("2027-03-02 10:00"), d("2027-03-02 12:00")).ok).toBe(true);
    });
  });

  // HU10
  describe("HU10: agenda do dia por equipamento", () => {
    test("lista os empréstimos do dia em ordem crescente de retirada", () => {
      const { sistema } = criarAmbiente();
      const a = sistema.solicitarEmprestimo("est1", "NB1", d("2027-03-02 15:00"), d("2027-03-02 17:00"));
      const b = sistema.solicitarEmprestimo("est2", "NB1", d("2027-03-02 09:00"), d("2027-03-02 11:00"));
      const c = sistema.solicitarEmprestimo("prof1", "NB1", d("2027-03-02 11:00"), d("2027-03-02 13:00"));
      expect(a.ok && b.ok && c.ok).toBe(true);
      if (!a.ok || !b.ok || !c.ok) return;
      const agenda = sistema.listarAgendaEquipamento("NB1", d("2027-03-02 00:00"));
      expect(agenda.map((e) => e.id)).toEqual([b.dados.id, c.dados.id, a.dados.id]);
    });

    test("agenda mostra apenas o equipamento e o dia consultados", () => {
      const { sistema } = criarAmbiente();
      const a = sistema.solicitarEmprestimo("est1", "NB1", d("2027-03-02 10:00"), d("2027-03-02 12:00"));
      expect(sistema.solicitarEmprestimo("est2", "CAM1", d("2027-03-02 10:00"), d("2027-03-02 12:00")).ok).toBe(true);
      expect(sistema.solicitarEmprestimo("prof1", "NB1", d("2027-03-03 10:00"), d("2027-03-03 12:00")).ok).toBe(true);
      expect(a.ok).toBe(true);
      if (!a.ok) return;
      const agenda = sistema.listarAgendaEquipamento("NB1", d("2027-03-02 00:00"));
      expect(agenda.map((e) => e.id)).toEqual([a.dados.id]);
    });

    test("agenda vazia quando não há empréstimos no dia", () => {
      const { sistema } = criarAmbiente();
      expect(sistema.listarAgendaEquipamento("NB1", d("2027-03-02 00:00"))).toEqual([]);
    });

    test("empréstimo cancelado não aparece na agenda", () => {
      const { sistema } = criarAmbiente();
      const a = sistema.solicitarEmprestimo("est1", "NB1", d("2027-03-02 10:00"), d("2027-03-02 12:00"));
      const b = sistema.solicitarEmprestimo("est2", "NB1", d("2027-03-02 13:00"), d("2027-03-02 15:00"));
      expect(a.ok && b.ok).toBe(true);
      if (!a.ok || !b.ok) return;
      expect(sistema.cancelarEmprestimo("est1", a.dados.id).ok).toBe(true);
      const agenda = sistema.listarAgendaEquipamento("NB1", d("2027-03-02 00:00"));
      expect(agenda.map((e) => e.id)).toEqual([b.dados.id]);
    });

    test("pedido recusado não aparece na agenda", () => {
      const { sistema } = criarAmbiente();
      expect(sistema.solicitarEmprestimo("est1", "PROJ1", d("2027-03-02 10:00"), d("2027-03-02 12:00")).ok).toBe(false);
      expect(sistema.listarAgendaEquipamento("PROJ1", d("2027-03-02 00:00"))).toEqual([]);
    });
  });
});
```
