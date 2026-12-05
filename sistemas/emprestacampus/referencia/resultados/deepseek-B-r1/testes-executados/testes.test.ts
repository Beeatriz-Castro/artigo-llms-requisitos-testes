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
  // HU-01 — Solicitar empréstimo de equipamento
  // =========================================================================
  describe("HU-01 — Solicitar empréstimo", () => {
    test("estudante cadastrado solicita equipamento disponível e empréstimo fica ativo", () => {
      const { sistema } = criarAmbiente();
      const r = sistema.solicitarEmprestimo(
        "est1",
        "NB1",
        d("2027-03-01 10:00"),
        d("2027-03-01 12:00")
      );
      expect(r.ok).toBe(true);
      if (r.ok) {
        expect(r.dados.status).toBe("ATIVO");
        expect(r.dados.usuarioId).toBe("est1");
        expect(r.dados.equipamentoId).toBe("NB1");
      }
    });

    test("professor cadastrado solicita equipamento disponível e empréstimo fica ativo", () => {
      const { sistema } = criarAmbiente();
      const r = sistema.solicitarEmprestimo(
        "prof1",
        "NB1",
        d("2027-03-01 10:00"),
        d("2027-03-01 12:00")
      );
      expect(r.ok).toBe(true);
      if (r.ok) {
        expect(r.dados.status).toBe("ATIVO");
      }
    });

    test("técnico tentando solicitar empréstimo para si é recusado", () => {
      const { sistema } = criarAmbiente();
      const r = sistema.solicitarEmprestimo(
        "tec1",
        "NB1",
        d("2027-03-01 10:00"),
        d("2027-03-01 12:00")
      );
      expect(r.ok).toBe(false);
    });

    test("usuário inexistente é recusado", () => {
      const { sistema } = criarAmbiente();
      const r = sistema.solicitarEmprestimo(
        "nao-existe",
        "NB1",
        d("2027-03-01 10:00"),
        d("2027-03-01 12:00")
      );
      expect(r.ok).toBe(false);
    });

    test("equipamento inexistente é recusado", () => {
      const { sistema } = criarAmbiente();
      const r = sistema.solicitarEmprestimo(
        "est1",
        "nao-existe",
        d("2027-03-01 10:00"),
        d("2027-03-01 12:00")
      );
      expect(r.ok).toBe(false);
    });
  });

  // =========================================================================
  // HU-02 — Validar duração do empréstimo
  // =========================================================================
  describe("HU-02 — Duração do empréstimo", () => {
    test("duração exata de 1 hora é aceita", () => {
      const { sistema } = criarAmbiente();
      const r = sistema.solicitarEmprestimo(
        "est1",
        "NB1",
        d("2027-03-01 10:00"),
        d("2027-03-01 11:00")
      );
      expect(r.ok).toBe(true);
    });

    test("duração de 59 minutos é recusada", () => {
      const { sistema } = criarAmbiente();
      const r = sistema.solicitarEmprestimo(
        "est1",
        "NB1",
        d("2027-03-01 10:00"),
        d("2027-03-01 10:59")
      );
      expect(r.ok).toBe(false);
    });

    test("fim igual ao início é recusado", () => {
      const { sistema } = criarAmbiente();
      const r = sistema.solicitarEmprestimo(
        "est1",
        "NB1",
        d("2027-03-01 10:00"),
        d("2027-03-01 10:00")
      );
      expect(r.ok).toBe(false);
    });

    test("fim anterior ao início é recusado", () => {
      const { sistema } = criarAmbiente();
      const r = sistema.solicitarEmprestimo(
        "est1",
        "NB1",
        d("2027-03-01 12:00"),
        d("2027-03-01 10:00")
      );
      expect(r.ok).toBe(false);
    });

    test("professor com duração exata de 6 horas é aceito", () => {
      const { sistema } = criarAmbiente();
      const r = sistema.solicitarEmprestimo(
        "prof1",
        "NB1",
        d("2027-03-01 10:00"),
        d("2027-03-01 16:00")
      );
      expect(r.ok).toBe(true);
    });

    test("duração superior a 6 horas (6h01) é recusada", () => {
      const { sistema } = criarAmbiente();
      const r = sistema.solicitarEmprestimo(
        "prof1",
        "NB1",
        d("2027-03-01 10:00"),
        d("2027-03-01 16:01")
      );
      expect(r.ok).toBe(false);
    });

    test("empréstimo que termina em outro dia é recusado", () => {
      const { sistema } = criarAmbiente();
      const r = sistema.solicitarEmprestimo(
        "prof1",
        "NB1",
        d("2027-03-01 10:00"),
        d("2027-03-02 12:00")
      );
      expect(r.ok).toBe(false);
    });
  });

  // =========================================================================
  // HU-03 — Aplicar restrições para estudantes
  // =========================================================================
  describe("HU-03 — Restrições para estudantes", () => {
    test("estudante tentando solicitar projetor é recusado", () => {
      const { sistema } = criarAmbiente();
      const r = sistema.solicitarEmprestimo(
        "est1",
        "PROJ1",
        d("2027-03-01 10:00"),
        d("2027-03-01 12:00")
      );
      expect(r.ok).toBe(false);
    });

    test("professor solicitando projetor dentro das regras é aceito", () => {
      const { sistema } = criarAmbiente();
      const r = sistema.solicitarEmprestimo(
        "prof1",
        "PROJ1",
        d("2027-03-01 10:00"),
        d("2027-03-01 12:00")
      );
      expect(r.ok).toBe(true);
    });

    test("estudante solicitando notebook por 3 horas exatas é aceito", () => {
      const { sistema } = criarAmbiente();
      const r = sistema.solicitarEmprestimo(
        "est1",
        "NB1",
        d("2027-03-01 10:00"),
        d("2027-03-01 13:00")
      );
      expect(r.ok).toBe(true);
    });

    test("estudante solicitando câmera por 3 horas exatas é aceito", () => {
      const { sistema } = criarAmbiente();
      const r = sistema.solicitarEmprestimo(
        "est1",
        "CAM1",
        d("2027-03-01 10:00"),
        d("2027-03-01 13:00")
      );
      expect(r.ok).toBe(true);
    });

    test("estudante solicitando notebook por 3h01 é recusado", () => {
      const { sistema } = criarAmbiente();
      const r = sistema.solicitarEmprestimo(
        "est1",
        "NB1",
        d("2027-03-01 10:00"),
        d("2027-03-01 13:01")
      );
      expect(r.ok).toBe(false);
    });

    test("estudante solicitando câmera por 3h01 é recusado", () => {
      const { sistema } = criarAmbiente();
      const r = sistema.solicitarEmprestimo(
        "est1",
        "CAM1",
        d("2027-03-01 10:00"),
        d("2027-03-01 13:01")
      );
      expect(r.ok).toBe(false);
    });
  });

  // =========================================================================
  // HU-04 — Controlar antecedência da solicitação
  // =========================================================================
  describe("HU-04 — Antecedência da solicitação", () => {
    test("início exatamente 1 hora após o momento atual é aceito", () => {
      const { sistema } = criarAmbiente();
      // agora = 01/03/2027 08:00
      const r = sistema.solicitarEmprestimo(
        "est1",
        "NB1",
        d("2027-03-01 09:00"),
        d("2027-03-01 11:00")
      );
      expect(r.ok).toBe(true);
    });

    test("início a 59 minutos do momento atual é recusado", () => {
      const { sistema } = criarAmbiente();
      // agora = 08:00
      const r = sistema.solicitarEmprestimo(
        "est1",
        "NB1",
        d("2027-03-01 08:59"),
        d("2027-03-01 10:00")
      );
      expect(r.ok).toBe(false);
    });

    test("início no passado é recusado", () => {
      const { sistema } = criarAmbiente();
      const r = sistema.solicitarEmprestimo(
        "est1",
        "NB1",
        d("2027-02-28 10:00"),
        d("2027-02-28 12:00")
      );
      expect(r.ok).toBe(false);
    });

    test("início exatamente 15 dias após o momento atual é aceito", () => {
      const { sistema } = criarAmbiente();
      // 01/03 08:00 + 15 dias = 16/03 08:00 (terça-feira)
      const r = sistema.solicitarEmprestimo(
        "est1",
        "NB1",
        d("2027-03-16 08:00"),
        d("2027-03-16 10:00")
      );
      expect(r.ok).toBe(true);
    });

    test("início a mais de 15 dias do momento atual é recusado", () => {
      const { sistema } = criarAmbiente();
      // 16/03 08:01 > 15 dias
      const r = sistema.solicitarEmprestimo(
        "est1",
        "NB1",
        d("2027-03-16 08:01"),
        d("2027-03-16 10:00")
      );
      expect(r.ok).toBe(false);
    });
  });

  // =========================================================================
  // HU-05 — Respeitar horário de funcionamento do setor
  // =========================================================================
  describe("HU-05 — Horário de funcionamento", () => {
    test("pedido de segunda a sexta que começa às 8h e termina até 20h é aceito", () => {
      const { sistema } = criarAmbiente();
      // 01/03/2027 é segunda-feira; agora 08:00, então início 10h ok
      const r = sistema.solicitarEmprestimo(
        "prof1",
        "NB1",
        d("2027-03-01 10:00"),
        d("2027-03-01 16:00")
      );
      expect(r.ok).toBe(true);
    });

    test("pedido que começa antes das 8h é recusado", () => {
      const { sistema } = criarAmbiente();
      // início 07:30 -> antecedência ok (>1h), mas fora do expediente
      const r = sistema.solicitarEmprestimo(
        "est1",
        "NB1",
        d("2027-03-01 07:30"),
        d("2027-03-01 09:30")
      );
      expect(r.ok).toBe(false);
    });

    test("pedido que termina depois das 20h é recusado", () => {
      const { sistema } = criarAmbiente();
      const r = sistema.solicitarEmprestimo(
        "prof1",
        "NB1",
        d("2027-03-01 18:00"),
        d("2027-03-01 20:30")
      );
      expect(r.ok).toBe(false);
    });

    test("pedido para sábado é recusado", () => {
      const { sistema } = criarAmbiente();
      // 06/03/2027 é sábado
      const r = sistema.solicitarEmprestimo(
        "est1",
        "NB1",
        d("2027-03-06 10:00"),
        d("2027-03-06 12:00")
      );
      expect(r.ok).toBe(false);
    });

    test("pedido para domingo é recusado", () => {
      const { sistema } = criarAmbiente();
      // 07/03/2027 é domingo
      const r = sistema.solicitarEmprestimo(
        "est1",
        "NB1",
        d("2027-03-07 10:00"),
        d("2027-03-07 12:00")
      );
      expect(r.ok).toBe(false);
    });
  });

  // =========================================================================
  // HU-06 — Impedir conflito de horários no mesmo equipamento
  // =========================================================================
  describe("HU-06 — Conflito de horários", () => {
    test.skip("sobreposição no mesmo equipamento é recusada", () => {
      const { sistema } = criarAmbiente();
      const r1 = sistema.solicitarEmprestimo(
        "est1",
        "NB1",
        d("2027-03-01 10:00"),
        d("2027-03-01 14:00")
      );
      expect(r1.ok).toBe(true);
      const r2 = sistema.solicitarEmprestimo(
        "est2",
        "NB1",
        d("2027-03-01 13:00"),
        d("2027-03-01 15:00")
      );
      expect(r2.ok).toBe(false);
    });

    test.skip("horário encostado (fim = início do outro) é aceito", () => {
      const { sistema } = criarAmbiente();
      const r1 = sistema.solicitarEmprestimo(
        "est1",
        "NB1",
        d("2027-03-01 10:00"),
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

    test.skip("empréstimo cancelado não bloqueia o mesmo horário", () => {
      const { sistema, relogio } = criarAmbiente();
      const r1 = sistema.solicitarEmprestimo(
        "est1",
        "NB1",
        d("2027-03-01 10:00"),
        d("2027-03-01 14:00")
      );
      expect(r1.ok).toBe(true);
      if (!r1.ok) return;
      const c = sistema.cancelarEmprestimo("est1", r1.dados.id);
      expect(c.ok).toBe(true);
      const r2 = sistema.solicitarEmprestimo(
        "est2",
        "NB1",
        d("2027-03-01 10:00"),
        d("2027-03-01 14:00")
      );
      expect(r2.ok).toBe(true);
    });

    test.skip("empréstimo em equipamento diferente no mesmo horário é aceito", () => {
      const { sistema } = criarAmbiente();
      const r1 = sistema.solicitarEmprestimo(
        "est1",
        "NB1",
        d("2027-03-01 10:00"),
        d("2027-03-01 14:00")
      );
      expect(r1.ok).toBe(true);
      const r2 = sistema.solicitarEmprestimo(
        "est2",
        "CAM1",
        d("2027-03-01 10:00"),
        d("2027-03-01 14:00")
      );
      expect(r2.ok).toBe(true);
    });
  });

  // =========================================================================
  // HU-07 — Limitar empréstimos ativos por pessoa
  // =========================================================================
  describe("HU-07 — Limite de empréstimos ativos", () => {
    test("terceiro empréstimo ativo é recusado", () => {
      const { sistema } = criarAmbiente();
      const r1 = sistema.solicitarEmprestimo(
        "est1",
        "NB1",
        d("2027-03-01 10:00"),
        d("2027-03-01 12:00")
      );
      const r2 = sistema.solicitarEmprestimo(
        "est1",
        "CAM1",
        d("2027-03-01 13:00"),
        d("2027-03-01 15:00")
      );
      expect(r1.ok).toBe(true);
      expect(r2.ok).toBe(true);
      const r3 = sistema.solicitarEmprestimo(
        "est1",
        "PROJ1",
        d("2027-03-02 10:00"),
        d("2027-03-02 12:00")
      );
      expect(r3.ok).toBe(false);
    });

    test.skip("após cancelar um empréstimo, usuário pode solicitar novo", () => {
      const { sistema } = criarAmbiente();
      const r1 = sistema.solicitarEmprestimo(
        "est1",
        "NB1",
        d("2027-03-01 10:00"),
        d("2027-03-01 12:00")
      );
      const r2 = sistema.solicitarEmprestimo(
        "est1",
        "CAM1",
        d("2027-03-01 13:00"),
        d("2027-03-01 15:00")
      );
      expect(r1.ok).toBe(true);
      expect(r2.ok).toBe(true);
      if (!r1.ok) return;
      const c = sistema.cancelarEmprestimo("est1", r1.dados.id);
      expect(c.ok).toBe(true);
      const r3 = sistema.solicitarEmprestimo(
        "est1",
        "PROJ1",
        d("2027-03-02 10:00"),
        d("2027-03-02 12:00")
      );
      expect(r3.ok).toBe(true);
    });

    test.skip("após empréstimo chegar ao fim, usuário pode solicitar novo", () => {
      const { sistema, relogio } = criarAmbiente();
      const r1 = sistema.solicitarEmprestimo(
        "est1",
        "NB1",
        d("2027-03-01 10:00"),
        d("2027-03-01 12:00")
      );
      const r2 = sistema.solicitarEmprestimo(
        "est1",
        "CAM1",
        d("2027-03-01 13:00"),
        d("2027-03-01 15:00")
      );
      expect(r1.ok).toBe(true);
      expect(r2.ok).toBe(true);
      // avança o tempo para depois do fim do primeiro empréstimo
      relogio.definir(d("2027-03-01 12:01"));
      const r3 = sistema.solicitarEmprestimo(
        "est1",
        "PROJ1",
        d("2027-03-02 10:00"),
        d("2027-03-02 12:00")
      );
      expect(r3.ok).toBe(true);
    });
  });

  // =========================================================================
  // HU-08 — Cancelar empréstimo
  // =========================================================================
  describe("HU-08 — Cancelamento de empréstimo", () => {
    test("solicitante cancela com pelo menos 1 hora de antecedência", () => {
      const { sistema } = criarAmbiente();
      const r = sistema.solicitarEmprestimo(
        "est1",
        "NB1",
        d("2027-03-01 10:00"),
        d("2027-03-01 12:00")
      );
      expect(r.ok).toBe(true);
      if (!r.ok) return;
      // agora = 08:00, início = 10:00 -> 2h de antecedência
      const c = sistema.cancelarEmprestimo("est1", r.dados.id);
      expect(c.ok).toBe(true);
    });

    test("solicitante tenta cancelar com 59 minutos de antecedência e é recusado", () => {
      const { sistema, relogio } = criarAmbiente();
      const r = sistema.solicitarEmprestimo(
        "est1",
        "NB1",
        d("2027-03-01 10:00"),
        d("2027-03-01 12:00")
      );
      expect(r.ok).toBe(true);
      if (!r.ok) return;
      relogio.definir(d("2027-03-01 09:01"));
      const c = sistema.cancelarEmprestimo("est1", r.dados.id);
      expect(c.ok).toBe(false);
    });

    test("usuário não solicitante e não técnico não pode cancelar", () => {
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

    test("técnico cancela qualquer empréstimo ativo mesmo com menos de 1h de antecedência", () => {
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
      const c = sistema.cancelarEmprestimo("tec1", r.dados.id);
      expect(c.ok).toBe(true);
    });

    test("técnico cancela empréstimo já iniciado", () => {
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
  });

  // =========================================================================
  // HU-09 — Notificar solicitante quando o técnico cancelar
  // =========================================================================
  describe("HU-09 — Notificação de cancelamento por técnico", () => {
    test("técnico cancela e notificação é enviada ao solicitante", () => {
      const { sistema, avisos } = criarAmbiente();
      const r = sistema.solicitarEmprestimo(
        "est1",
        "NB1",
        d("2027-03-01 10:00"),
        d("2027-03-01 12:00")
      );
      expect(r.ok).toBe(true);
      if (!r.ok) return;
      const antes = avisos.length;
      const c = sistema.cancelarEmprestimo("tec1", r.dados.id);
      expect(c.ok).toBe(true);
      expect(avisos.length).toBe(antes + 1);
      expect(avisos[avisos.length - 1].destinatario).toBe("ana@campus.edu");
    });

    test("solicitante cancela e nenhuma notificação é enviada", () => {
      const { sistema, avisos } = criarAmbiente();
      const r = sistema.solicitarEmprestimo(
        "est1",
        "NB1",
        d("2027-03-01 10:00"),
        d("2027-03-01 12:00")
      );
      expect(r.ok).toBe(true);
      if (!r.ok) return;
      const antes = avisos.length;
      const c = sistema.cancelarEmprestimo("est1", r.dados.id);
      expect(c.ok).toBe(true);
      expect(avisos.length).toBe(antes);
    });
  });

  // =========================================================================
  // HU-10 — Consultar agenda do dia de um equipamento
  // =========================================================================
  describe("HU-10 — Agenda do dia do equipamento", () => {
    test("retorna apenas ativos do dia, ordenados por início", () => {
      const { sistema } = criarAmbiente();
      // empréstimo 1: 10h-12h
      const r1 = sistema.solicitarEmprestimo(
        "est1",
        "NB1",
        d("2027-03-01 10:00"),
        d("2027-03-01 12:00")
      );
      // empréstimo 2: 14h-16h
      const r2 = sistema.solicitarEmprestimo(
        "est2",
        "NB1",
        d("2027-03-01 14:00"),
        d("2027-03-01 16:00")
      );
      // empréstimo 3: 13h-14h (encostado, aceito)
      const r3 = sistema.solicitarEmprestimo(
        "prof1",
        "NB1",
        d("2027-03-01 13:00"),
        d("2027-03-01 14:00")
      );
      expect(r1.ok).toBe(true);
      expect(r2.ok).toBe(true);
      expect(r3.ok).toBe(true);

      const agenda = sistema.listarAgendaEquipamento("NB1", d("2027-03-01 00:00"));
      expect(agenda).toHaveLength(3);
      expect(agenda[0].inicio.getTime()).toBeLessThanOrEqual(agenda[1].inicio.getTime());
      expect(agenda[1].inicio.getTime()).toBeLessThanOrEqual(agenda[2].inicio.getTime());
      // todos ativos
      agenda.forEach((e) => expect(e.status).toBe("ATIVO"));
    });

    test("empréstimos cancelados não aparecem na agenda", () => {
      const { sistema } = criarAmbiente();
      const r1 = sistema.solicitarEmprestimo(
        "est1",
        "NB1",
        d("2027-03-01 10:00"),
        d("2027-03-01 12:00")
      );
      expect(r1.ok).toBe(true);
      if (!r1.ok) return;
      sistema.cancelarEmprestimo("est1", r1.dados.id);
      const r2 = sistema.solicitarEmprestimo(
        "est2",
        "NB1",
        d("2027-03-01 14:00"),
        d("2027-03-01 16:00")
      );
      expect(r2.ok).toBe(true);

      const agenda = sistema.listarAgendaEquipamento("NB1", d("2027-03-01 00:00"));
      expect(agenda).toHaveLength(1);
      expect(agenda[0].status).toBe("ATIVO");
    });

    test("equipamento sem empréstimos ativos no dia retorna lista vazia", () => {
      const { sistema } = criarAmbiente();
      const agenda = sistema.listarAgendaEquipamento("NB1", d("2027-03-01 00:00"));
      expect(agenda).toEqual([]);
    });

    test("agenda considera apenas o dia consultado", () => {
      const { sistema } = criarAmbiente();
      const r1 = sistema.solicitarEmprestimo(
        "est1",
        "NB1",
        d("2027-03-01 10:00"),
        d("2027-03-01 12:00")
      );
      const r2 = sistema.solicitarEmprestimo(
        "est2",
        "NB1",
        d("2027-03-02 10:00"),
        d("2027-03-02 12:00")
      );
      expect(r1.ok).toBe(true);
      expect(r2.ok).toBe(true);

      const agenda1 = sistema.listarAgendaEquipamento("NB1", d("2027-03-01 00:00"));
      const agenda2 = sistema.listarAgendaEquipamento("NB1", d("2027-03-02 00:00"));
      expect(agenda1).toHaveLength(1);
      expect(agenda2).toHaveLength(1);
    });
  });
});
