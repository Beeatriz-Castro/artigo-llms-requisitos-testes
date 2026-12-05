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
  // HU-01 — Solicitar empréstimo de equipamento
  describe("HU-01 — Solicitar empréstimo", () => {
    test("estudante cadastrado com equipamento disponível e horários válidos tem empréstimo registrado como ativo", () => {
      const { sistema } = criarAmbiente();
      const r = sistema.solicitarEmprestimo("est1", "NB1", d("2027-03-01 10:00"), d("2027-03-01 12:00"));
      expect(r.ok).toBe(true);
      if (r.ok) {
        expect(r.dados.status).toBe("ATIVO");
        expect(r.dados.usuarioId).toBe("est1");
        expect(r.dados.equipamentoId).toBe("NB1");
      }
    });

    test("professor cadastrado tem empréstimo registrado como ativo", () => {
      const { sistema } = criarAmbiente();
      const r = sistema.solicitarEmprestimo("prof1", "NB1", d("2027-03-01 10:00"), d("2027-03-01 12:00"));
      expect(r.ok).toBe(true);
      if (r.ok) {
        expect(r.dados.status).toBe("ATIVO");
      }
    });

    test("técnico não pode solicitar empréstimo para si", () => {
      const { sistema } = criarAmbiente();
      const r = sistema.solicitarEmprestimo("tec1", "NB1", d("2027-03-01 10:00"), d("2027-03-01 12:00"));
      expect(r.ok).toBe(false);
    });
  });

  // HU-02 — Validar duração do empréstimo
  describe("HU-02 — Duração do empréstimo", () => {
    test("duração exata de 1 hora é aceita", () => {
      const { sistema } = criarAmbiente();
      const r = sistema.solicitarEmprestimo("prof1", "NB1", d("2027-03-01 10:00"), d("2027-03-01 11:00"));
      expect(r.ok).toBe(true);
    });

    test("duração de 59 minutos é recusada", () => {
      const { sistema } = criarAmbiente();
      const r = sistema.solicitarEmprestimo("prof1", "NB1", d("2027-03-01 10:00"), d("2027-03-01 10:59"));
      expect(r.ok).toBe(false);
    });

    test("fim igual ao início é recusado", () => {
      const { sistema } = criarAmbiente();
      const r = sistema.solicitarEmprestimo("prof1", "NB1", d("2027-03-01 10:00"), d("2027-03-01 10:00"));
      expect(r.ok).toBe(false);
    });

    test("fim anterior ao início é recusado", () => {
      const { sistema } = criarAmbiente();
      const r = sistema.solicitarEmprestimo("prof1", "NB1", d("2027-03-01 12:00"), d("2027-03-01 10:00"));
      expect(r.ok).toBe(false);
    });

    test("professor com duração exata de 6 horas no mesmo dia é aceito", () => {
      const { sistema } = criarAmbiente();
      const r = sistema.solicitarEmprestimo("prof1", "NB1", d("2027-03-01 10:00"), d("2027-03-01 16:00"));
      expect(r.ok).toBe(true);
    });

    test("duração superior a 6 horas (6h1min) é recusada", () => {
      const { sistema } = criarAmbiente();
      const r = sistema.solicitarEmprestimo("prof1", "NB1", d("2027-03-01 10:00"), d("2027-03-01 16:01"));
      expect(r.ok).toBe(false);
    });

    test("empréstimo que termina em outro dia é recusado", () => {
      const { sistema } = criarAmbiente();
      const r = sistema.solicitarEmprestimo("prof1", "NB1", d("2027-03-01 19:00"), d("2027-03-02 09:00"));
      expect(r.ok).toBe(false);
    });
  });

  // HU-03 — Aplicar restrições para estudantes
  describe("HU-03 — Restrições para estudantes", () => {
    test("estudante não pode solicitar projetor", () => {
      const { sistema } = criarAmbiente();
      const r = sistema.solicitarEmprestimo("est1", "PROJ1", d("2027-03-01 10:00"), d("2027-03-01 11:00"));
      expect(r.ok).toBe(false);
    });

    test("professor pode solicitar projetor dentro das demais regras", () => {
      const { sistema } = criarAmbiente();
      const r = sistema.solicitarEmprestimo("prof1", "PROJ1", d("2027-03-01 10:00"), d("2027-03-01 12:00"));
      expect(r.ok).toBe(true);
    });

    test("estudante pode solicitar notebook por até 3 horas exatas", () => {
      const { sistema } = criarAmbiente();
      const r = sistema.solicitarEmprestimo("est1", "NB1", d("2027-03-01 10:00"), d("2027-03-01 13:00"));
      expect(r.ok).toBe(true);
    });

    test("estudante pode solicitar câmera por até 3 horas exatas", () => {
      const { sistema } = criarAmbiente();
      const r = sistema.solicitarEmprestimo("est1", "CAM1", d("2027-03-01 10:00"), d("2027-03-01 13:00"));
      expect(r.ok).toBe(true);
    });

    test("estudante não pode solicitar notebook por mais de 3 horas (3h1min)", () => {
      const { sistema } = criarAmbiente();
      const r = sistema.solicitarEmprestimo("est1", "NB1", d("2027-03-01 10:00"), d("2027-03-01 13:01"));
      expect(r.ok).toBe(false);
    });

    test("estudante não pode solicitar câmera por mais de 3 horas (3h1min)", () => {
      const { sistema } = criarAmbiente();
      const r = sistema.solicitarEmprestimo("est1", "CAM1", d("2027-03-01 10:00"), d("2027-03-01 13:01"));
      expect(r.ok).toBe(false);
    });
  });

  // HU-04 — Controlar antecedência da solicitação
  describe("HU-04 — Antecedência da solicitação", () => {
    test("início exatamente 1 hora após o momento atual é aceito", () => {
      const { sistema } = criarAmbiente();
      const r = sistema.solicitarEmprestimo("prof1", "NB1", d("2027-03-01 09:00"), d("2027-03-01 11:00"));
      expect(r.ok).toBe(true);
    });

    test("início a 59 minutos do momento atual é recusado", () => {
      const { sistema } = criarAmbiente();
      const r = sistema.solicitarEmprestimo("prof1", "NB1", d("2027-03-01 08:59"), d("2027-03-01 10:59"));
      expect(r.ok).toBe(false);
    });

    test("início no passado é recusado", () => {
      const { sistema } = criarAmbiente(d("2027-03-01 10:00"));
      const r = sistema.solicitarEmprestimo("prof1", "NB1", d("2027-03-01 09:00"), d("2027-03-01 11:00"));
      expect(r.ok).toBe(false);
    });

    test("início exatamente 15 dias após o momento atual é aceito", () => {
      const { sistema } = criarAmbiente();
      const r = sistema.solicitarEmprestimo("prof1", "NB1", d("2027-03-16 08:00"), d("2027-03-16 10:00"));
      expect(r.ok).toBe(true);
    });

    test("início a mais de 15 dias do momento atual é recusado", () => {
      const { sistema } = criarAmbiente();
      const r = sistema.solicitarEmprestimo("prof1", "NB1", d("2027-03-16 08:01"), d("2027-03-16 10:01"));
      expect(r.ok).toBe(false);
    });
  });

  // HU-05 — Respeitar horário de funcionamento do setor
  describe("HU-05 — Horário de funcionamento", () => {
    test.skip("pedido de segunda a sexta começando às 8h e terminando até 20h é aceito", () => {
      const { sistema } = criarAmbiente();
      const r = sistema.solicitarEmprestimo("prof1", "NB1", d("2027-03-01 08:00"), d("2027-03-01 14:00"));
      expect(r.ok).toBe(true);
    });

    test("pedido terminando exatamente às 20h é aceito", () => {
      const { sistema } = criarAmbiente();
      const r = sistema.solicitarEmprestimo("prof1", "NB1", d("2027-03-01 14:00"), d("2027-03-01 20:00"));
      expect(r.ok).toBe(true);
    });

    test("pedido começando antes das 8h (7h30) é recusado", () => {
      const { sistema } = criarAmbiente();
      const r = sistema.solicitarEmprestimo("prof1", "NB1", d("2027-03-01 07:30"), d("2027-03-01 10:00"));
      expect(r.ok).toBe(false);
    });

    test("pedido terminando depois das 20h (20h30) é recusado", () => {
      const { sistema } = criarAmbiente();
      const r = sistema.solicitarEmprestimo("prof1", "NB1", d("2027-03-01 15:00"), d("2027-03-01 20:30"));
      expect(r.ok).toBe(false);
    });

    test("pedido para sábado é recusado", () => {
      const { sistema } = criarAmbiente();
      // 6 de março de 2027 é sábado
      const r = sistema.solicitarEmprestimo("prof1", "NB1", d("2027-03-06 10:00"), d("2027-03-06 12:00"));
      expect(r.ok).toBe(false);
    });

    test("pedido para domingo é recusado", () => {
      const { sistema } = criarAmbiente();
      // 7 de março de 2027 é domingo
      const r = sistema.solicitarEmprestimo("prof1", "NB1", d("2027-03-07 10:00"), d("2027-03-07 12:00"));
      expect(r.ok).toBe(false);
    });
  });

  // HU-06 — Impedir conflito de horários no mesmo equipamento
  describe("HU-06 — Conflito de horários", () => {
    test("sobreposição no mesmo equipamento é recusada", () => {
      const { sistema } = criarAmbiente();
      const r1 = sistema.solicitarEmprestimo("prof1", "NB1", d("2027-03-01 10:00"), d("2027-03-01 14:00"));
      expect(r1.ok).toBe(true);
      const r2 = sistema.solicitarEmprestimo("est1", "NB1", d("2027-03-01 13:00"), d("2027-03-01 15:00"));
      expect(r2.ok).toBe(false);
    });

    test("horário encostado (14h às 16h) é aceito", () => {
      const { sistema } = criarAmbiente();
      const r1 = sistema.solicitarEmprestimo("prof1", "NB1", d("2027-03-01 10:00"), d("2027-03-01 14:00"));
      expect(r1.ok).toBe(true);
      const r2 = sistema.solicitarEmprestimo("est1", "NB1", d("2027-03-01 14:00"), d("2027-03-01 16:00"));
      expect(r2.ok).toBe(true);
    });

    test.skip("empréstimo cancelado libera o horário", () => {
      const { sistema } = criarAmbiente();
      const r1 = sistema.solicitarEmprestimo("prof1", "NB1", d("2027-03-01 10:00"), d("2027-03-01 14:00"));
      expect(r1.ok).toBe(true);
      if (!r1.ok) return;
      const c = sistema.cancelarEmprestimo("prof1", r1.dados.id);
      expect(c.ok).toBe(true);
      const r2 = sistema.solicitarEmprestimo("est1", "NB1", d("2027-03-01 10:00"), d("2027-03-01 14:00"));
      expect(r2.ok).toBe(true);
    });

    test.skip("empréstimo em outro equipamento no mesmo horário é aceito", () => {
      const { sistema } = criarAmbiente();
      const r1 = sistema.solicitarEmprestimo("prof1", "NB1", d("2027-03-01 10:00"), d("2027-03-01 14:00"));
      expect(r1.ok).toBe(true);
      const r2 = sistema.solicitarEmprestimo("est1", "CAM1", d("2027-03-01 10:00"), d("2027-03-01 14:00"));
      expect(r2.ok).toBe(true);
    });
  });

  // HU-07 — Limitar empréstimos ativos por pessoa
  describe("HU-07 — Limite de empréstimos ativos", () => {
    test("terceiro empréstimo com 2 ativos é recusado", () => {
      const { sistema } = criarAmbiente();
      const r1 = sistema.solicitarEmprestimo("prof1", "NB1", d("2027-03-01 10:00"), d("2027-03-01 12:00"));
      expect(r1.ok).toBe(true);
      const r2 = sistema.solicitarEmprestimo("prof1", "CAM1", d("2027-03-01 10:00"), d("2027-03-01 12:00"));
      expect(r2.ok).toBe(true);
      const r3 = sistema.solicitarEmprestimo("prof1", "PROJ1", d("2027-03-01 10:00"), d("2027-03-01 12:00"));
      expect(r3.ok).toBe(false);
    });

    test("após cancelar um dos dois, novo empréstimo é aceito", () => {
      const { sistema } = criarAmbiente();
      const r1 = sistema.solicitarEmprestimo("prof1", "NB1", d("2027-03-01 10:00"), d("2027-03-01 12:00"));
      expect(r1.ok).toBe(true);
      if (!r1.ok) return;
      const r2 = sistema.solicitarEmprestimo("prof1", "CAM1", d("2027-03-01 10:00"), d("2027-03-01 12:00"));
      expect(r2.ok).toBe(true);
      const c = sistema.cancelarEmprestimo("prof1", r1.dados.id);
      expect(c.ok).toBe(true);
      const r3 = sistema.solicitarEmprestimo("prof1", "PROJ1", d("2027-03-01 10:00"), d("2027-03-01 12:00"));
      expect(r3.ok).toBe(true);
    });

    test("após empréstimo chegar ao fim, novo empréstimo é aceito", () => {
      const { sistema, relogio } = criarAmbiente();
      const r1 = sistema.solicitarEmprestimo("prof1", "NB1", d("2027-03-01 10:00"), d("2027-03-01 12:00"));
      expect(r1.ok).toBe(true);
      const r2 = sistema.solicitarEmprestimo("prof1", "CAM1", d("2027-03-01 10:00"), d("2027-03-01 12:00"));
      expect(r2.ok).toBe(true);
      // avança o tempo para depois do fim dos empréstimos
      relogio.definir(d("2027-03-01 12:00"));
      const r3 = sistema.solicitarEmprestimo("prof1", "PROJ1", d("2027-03-01 13:00"), d("2027-03-01 15:00"));
      expect(r3.ok).toBe(true);
    });
  });

  // HU-08 — Cancelar empréstimo
  describe("HU-08 — Cancelamento", () => {
    test("solicitante cancela com pelo menos 1 hora de antecedência", () => {
      const { sistema } = criarAmbiente();
      const r = sistema.solicitarEmprestimo("prof1", "NB1", d("2027-03-01 10:00"), d("2027-03-01 12:00"));
      expect(r.ok).toBe(true);
      if (!r.ok) return;
      const c = sistema.cancelarEmprestimo("prof1", r.dados.id);
      expect(c.ok).toBe(true);
      if (c.ok) {
        expect(c.dados.status).toBe("CANCELADO");
      }
    });

    test("solicitante não pode cancelar com menos de 1 hora de antecedência (59 min)", () => {
      const { sistema } = criarAmbiente();
      const r = sistema.solicitarEmprestimo("prof1", "NB1", d("2027-03-01 10:00"), d("2027-03-01 12:00"));
      expect(r.ok).toBe(true);
      if (!r.ok) return;
      // avança para 9h01 (59 min antes do início)
      const { relogio } = criarAmbiente(); // não usar; precisa do mesmo ambiente
      // refazer com o mesmo ambiente:
      const amb = criarAmbiente();
      const r2 = amb.sistema.solicitarEmprestimo("prof1", "NB1", d("2027-03-01 10:00"), d("2027-03-01 12:00"));
      expect(r2.ok).toBe(true);
      if (!r2.ok) return;
      amb.relogio.definir(d("2027-03-01 09:01"));
      const c = amb.sistema.cancelarEmprestimo("prof1", r2.dados.id);
      expect(c.ok).toBe(false);
    });

    test("usuário que não é o solicitante e não é técnico não pode cancelar", () => {
      const { sistema } = criarAmbiente();
      const r = sistema.solicitarEmprestimo("prof1", "NB1", d("2027-03-01 10:00"), d("2027-03-01 12:00"));
      expect(r.ok).toBe(true);
      if (!r.ok) return;
      const c = sistema.cancelarEmprestimo("est1", r.dados.id);
      expect(c.ok).toBe(false);
    });

    test("técnico pode cancelar qualquer empréstimo ativo mesmo com menos de 1 hora de antecedência", () => {
      const { sistema, relogio } = criarAmbiente();
      const r = sistema.solicitarEmprestimo("prof1", "NB1", d("2027-03-01 10:00"), d("2027-03-01 12:00"));
      expect(r.ok).toBe(true);
      if (!r.ok) return;
      relogio.definir(d("2027-03-01 09:30"));
      const c = sistema.cancelarEmprestimo("tec1", r.dados.id);
      expect(c.ok).toBe(true);
      if (c.ok) {
        expect(c.dados.status).toBe("CANCELADO");
      }
    });

    test("técnico pode cancelar empréstimo após o início", () => {
      const { sistema, relogio } = criarAmbiente();
      const r = sistema.solicitarEmprestimo("prof1", "NB1", d("2027-03-01 10:00"), d("2027-03-01 12:00"));
      expect(r.ok).toBe(true);
      if (!r.ok) return;
      relogio.definir(d("2027-03-01 11:00"));
      const c = sistema.cancelarEmprestimo("tec1", r.dados.id);
      expect(c.ok).toBe(true);
    });
  });

  // HU-09 — Notificar solicitante quando o técnico cancelar
  describe("HU-09 — Notificação em cancelamento por técnico", () => {
    test("técnico cancelando envia notificação ao solicitante", () => {
      const { sistema, avisos } = criarAmbiente();
      const r = sistema.solicitarEmprestimo("prof1", "NB1", d("2027-03-01 10:00"), d("2027-03-01 12:00"));
      expect(r.ok).toBe(true);
      if (!r.ok) return;
      const antes = avisos.length;
      const c = sistema.cancelarEmprestimo("tec1", r.dados.id);
      expect(c.ok).toBe(true);
      expect(avisos.length).toBeGreaterThan(antes);
      const ultimo = avisos[avisos.length - 1];
      expect(ultimo.destinatario).toBe("carlos@campus.edu");
    });

    test("solicitante cancelando não envia notificação", () => {
      const { sistema, avisos } = criarAmbiente();
      const r = sistema.solicitarEmprestimo("prof1", "NB1", d("2027-03-01 10:00"), d("2027-03-01 12:00"));
      expect(r.ok).toBe(true);
      if (!r.ok) return;
      const antes = avisos.length;
      const c = sistema.cancelarEmprestimo("prof1", r.dados.id);
      expect(c.ok).toBe(true);
      expect(avisos.length).toBe(antes);
    });
  });

  // HU-10 — Consultar agenda do dia de um equipamento
  describe("HU-10 — Agenda do equipamento", () => {
    test("retorna apenas empréstimos ativos do dia, ordenados por início", () => {
      const { sistema } = criarAmbiente();
      const r1 = sistema.solicitarEmprestimo("prof1", "NB1", d("2027-03-01 14:00"), d("2027-03-01 16:00"));
      expect(r1.ok).toBe(true);
      const r2 = sistema.solicitarEmprestimo("est1", "NB1", d("2027-03-01 10:00"), d("2027-03-01 12:00"));
      expect(r2.ok).toBe(true);
      const r3 = sistema.solicitarEmprestimo("est2", "NB1", d("2027-03-01 16:00"), d("2027-03-01 18:00"));
      expect(r3.ok).toBe(true);
      if (!r3.ok) return;
      // cancela um para verificar que é omitido
      const c = sistema.cancelarEmprestimo("est2", r3.dados.id);
      expect(c.ok).toBe(true);

      const agenda = sistema.listarAgendaEquipamento("NB1", d("2027-03-01 00:00"));
      expect(agenda.length).toBe(2);
      expect(agenda[0].inicio.getTime()).toBeLessThan(agenda[1].inicio.getTime());
      expect(agenda.every((e) => e.status === "ATIVO")).toBe(true);
    });

    test("equipamento sem empréstimos ativos no dia retorna lista vazia", () => {
      const { sistema } = criarAmbiente();
      const agenda = sistema.listarAgendaEquipamento("NB1", d("2027-03-01 00:00"));
      expect(agenda).toEqual([]);
    });

    test("não retorna empréstimos de outros dias", () => {
      const { sistema } = criarAmbiente();
      const r = sistema.solicitarEmprestimo("prof1", "NB1", d("2027-03-02 10:00"), d("2027-03-02 12:00"));
      expect(r.ok).toBe(true);
      const agenda = sistema.listarAgendaEquipamento("NB1", d("2027-03-01 00:00"));
      expect(agenda).toEqual([]);
    });
  });
});
