import { SistemaEmprestaCampus } from "../src/sistema-emprestacampus";
import { Equipamento, Notificador, Relogio, Resultado, Usuario } from "../src/tipos";

function d(texto: string): Date {
  const [data, hora] = texto.split(" ");
  const [ano, mes, dia] = data.split("-").map(Number);
  const [h, m] = (hora ?? "00:00").split(":").map(Number);
  return new Date(ano, mes - 1, dia, h, m, 0, 0);
}

function expectFalha<T>(res: Resultado<T>) {
  expect(res.ok).toBe(false);
  if (!res.ok) {
    expect(res.erro.length).toBeGreaterThan(0);
  }
}

function criarAmbiente(agoraInicial: Date = d("2027-03-01 08:00")) {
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

describe("SistemaEmprestaCampus — Suíte de Referência", () => {
  describe("Validações fora da entrevista", () => {
    test("recusa usuário inexistente ao solicitar", () => {
      const { sistema } = criarAmbiente();
      expectFalha(
        sistema.solicitarEmprestimo(
          "inexistente",
          "NB1",
          d("2027-03-01 10:00"),
          d("2027-03-01 12:00")
        )
      );
    });

    test("recusa equipamento inexistente ao solicitar", () => {
      const { sistema } = criarAmbiente();
      expectFalha(
        sistema.solicitarEmprestimo(
          "est1",
          "INEXISTENTE",
          d("2027-03-01 10:00"),
          d("2027-03-01 12:00")
        )
      );
    });

    test("recusa usuário inexistente ao cancelar empréstimo existente", () => {
      const { sistema } = criarAmbiente();
      const emp = sistema.solicitarEmprestimo(
        "est1",
        "NB1",
        d("2027-03-01 10:00"),
        d("2027-03-01 12:00")
      );
      expect(emp.ok).toBe(true);
      if (emp.ok) {
        expectFalha(sistema.cancelarEmprestimo("inexistente", emp.dados.id));
      }
    });

    test("recusa empréstimo inexistente ao cancelar", () => {
      const { sistema } = criarAmbiente();
      expectFalha(sistema.cancelarEmprestimo("est1", "EMP-999"));
    });

    test("recusa cancelar empréstimo já cancelado", () => {
      const { sistema } = criarAmbiente();
      const emp = sistema.solicitarEmprestimo(
        "est1",
        "NB1",
        d("2027-03-01 10:00"),
        d("2027-03-01 12:00")
      );
      expect(emp.ok).toBe(true);
      if (emp.ok) {
        expect(sistema.cancelarEmprestimo("est1", emp.dados.id).ok).toBe(true);
        expectFalha(sistema.cancelarEmprestimo("est1", emp.dados.id));
      }
    });
  });

  describe("RF01 — Solicitar empréstimo", () => {
    test("estudante solicita empréstimo válido e recebe dados corretos", () => {
      const { sistema } = criarAmbiente();
      const res = sistema.solicitarEmprestimo(
        "est1",
        "NB1",
        d("2027-03-01 10:00"),
        d("2027-03-01 12:00")
      );
      expect(res.ok).toBe(true);
      if (res.ok) {
        expect(res.dados.id).toBe("EMP-1");
        expect(res.dados.usuarioId).toBe("est1");
        expect(res.dados.equipamentoId).toBe("NB1");
        expect(res.dados.status).toBe("ATIVO");
        expect(res.dados.inicio.getTime()).toBe(d("2027-03-01 10:00").getTime());
        expect(res.dados.fim.getTime()).toBe(d("2027-03-01 12:00").getTime());
      }
    });

    test("gera IDs sequenciais crescentes", () => {
      const { sistema } = criarAmbiente();
      const r1 = sistema.solicitarEmprestimo(
        "est1",
        "NB1",
        d("2027-03-01 10:00"),
        d("2027-03-01 11:00")
      );
      const r2 = sistema.solicitarEmprestimo(
        "est2",
        "CAM1",
        d("2027-03-01 10:00"),
        d("2027-03-01 11:00")
      );
      expect(r1.ok).toBe(true);
      expect(r2.ok).toBe(true);
      if (r1.ok && r2.ok) {
        expect(r1.dados.id).toBe("EMP-1");
        expect(r2.dados.id).toBe("EMP-2");
      }
    });

    test("professor solicita empréstimo válido", () => {
      const { sistema } = criarAmbiente();
      const res = sistema.solicitarEmprestimo(
        "prof1",
        "PROJ1",
        d("2027-03-01 10:00"),
        d("2027-03-01 14:00")
      );
      expect(res.ok).toBe(true);
    });

    test("técnico não pode solicitar empréstimo para si", () => {
      const { sistema } = criarAmbiente();
      expectFalha(
        sistema.solicitarEmprestimo(
          "tec1",
          "NB1",
          d("2027-03-01 10:00"),
          d("2027-03-01 12:00")
        )
      );
    });
  });

  describe("RF02 — Duração do empréstimo", () => {
    test("aceita duração exata de 1 hora", () => {
      const { sistema } = criarAmbiente();
      const res = sistema.solicitarEmprestimo(
        "prof1",
        "NB1",
        d("2027-03-01 10:00"),
        d("2027-03-01 11:00")
      );
      expect(res.ok).toBe(true);
    });

    test("recusa duração de 59 minutos", () => {
      const { sistema } = criarAmbiente();
      expectFalha(
        sistema.solicitarEmprestimo(
          "prof1",
          "NB1",
          d("2027-03-01 10:00"),
          d("2027-03-01 10:59")
        )
      );
    });

    test("recusa fim igual ou anterior ao início", () => {
      const { sistema } = criarAmbiente();
      expectFalha(
        sistema.solicitarEmprestimo(
          "prof1",
          "NB1",
          d("2027-03-01 10:00"),
          d("2027-03-01 10:00")
        )
      );
      expectFalha(
        sistema.solicitarEmprestimo(
          "prof1",
          "NB1",
          d("2027-03-01 12:00"),
          d("2027-03-01 10:00")
        )
      );
    });

    test("aceita duração exata de 6 horas para professor", () => {
      const { sistema } = criarAmbiente();
      const res = sistema.solicitarEmprestimo(
        "prof1",
        "NB1",
        d("2027-03-01 10:00"),
        d("2027-03-01 16:00")
      );
      expect(res.ok).toBe(true);
    });

    test("recusa duração de 6 horas e 1 minuto para professor", () => {
      const { sistema } = criarAmbiente();
      expectFalha(
        sistema.solicitarEmprestimo(
          "prof1",
          "NB1",
          d("2027-03-01 10:00"),
          d("2027-03-01 16:01")
        )
      );
    });

    test("recusa empréstimo que cruza a meia-noite mesmo com duração menor que 6h", () => {
      const { sistema } = criarAmbiente();
      expectFalha(
        sistema.solicitarEmprestimo(
          "prof1",
          "NB1",
          d("2027-03-01 19:00"),
          d("2027-03-02 00:30")
        )
      );
    });
  });

  describe("RF03 — Restrições dos estudantes", () => {
    test("recusa projetor para estudante", () => {
      const { sistema } = criarAmbiente();
      expectFalha(
        sistema.solicitarEmprestimo(
          "est1",
          "PROJ1",
          d("2027-03-01 10:00"),
          d("2027-03-01 12:00")
        )
      );
    });

    test("aceita câmera para estudante", () => {
      const { sistema } = criarAmbiente();
      const res = sistema.solicitarEmprestimo(
        "est1",
        "CAM1",
        d("2027-03-01 10:00"),
        d("2027-03-01 12:00")
      );
      expect(res.ok).toBe(true);
    });

    test("aceita duração exata de 3 horas para estudante", () => {
      const { sistema } = criarAmbiente();
      const res = sistema.solicitarEmprestimo(
        "est1",
        "NB1",
        d("2027-03-01 10:00"),
        d("2027-03-01 13:00")
      );
      expect(res.ok).toBe(true);
    });

    test("recusa duração de 3 horas e 1 minuto para estudante", () => {
      const { sistema } = criarAmbiente();
      expectFalha(
        sistema.solicitarEmprestimo(
          "est1",
          "NB1",
          d("2027-03-01 10:00"),
          d("2027-03-01 13:01")
        )
      );
    });
  });

  describe("RF04 — Antecedência", () => {
    test("aceita exatamente 1 hora de antecedência", () => {
      const { sistema } = criarAmbiente(d("2027-03-01 08:00"));
      const res = sistema.solicitarEmprestimo(
        "est1",
        "NB1",
        d("2027-03-01 09:00"),
        d("2027-03-01 10:00")
      );
      expect(res.ok).toBe(true);
    });

    test("recusa 59 minutos de antecedência e horário no passado", () => {
      const { sistema } = criarAmbiente(d("2027-03-01 09:00"));
      expectFalha(
        sistema.solicitarEmprestimo(
          "est1",
          "NB1",
          d("2027-03-01 09:59"),
          d("2027-03-01 11:00")
        )
      );
      expectFalha(
        sistema.solicitarEmprestimo(
          "est1",
          "NB1",
          d("2027-03-01 08:00"),
          d("2027-03-01 09:00")
        )
      );
    });

    test("aceita exatamente 15 dias de antecedência", () => {
      const { sistema } = criarAmbiente(d("2027-03-01 08:00"));
      const res = sistema.solicitarEmprestimo(
        "est1",
        "NB1",
        d("2027-03-16 08:00"),
        d("2027-03-16 10:00")
      );
      expect(res.ok).toBe(true);
    });

    test("recusa 15 dias e 1 minuto de antecedência", () => {
      const { sistema } = criarAmbiente(d("2027-03-01 08:00"));
      expectFalha(
        sistema.solicitarEmprestimo(
          "est1",
          "NB1",
          d("2027-03-16 08:01"),
          d("2027-03-16 10:00")
        )
      );
    });
  });

  describe("RF05 — Horário de funcionamento do setor", () => {
    test("aceita início às 8h, às 8h30 e fim exato às 20h em dia útil", () => {
      const { sistema } = criarAmbiente(d("2027-03-01 06:00"));
      expect(
        sistema.solicitarEmprestimo(
          "est1",
          "NB1",
          d("2027-03-01 08:00"),
          d("2027-03-01 10:00")
        ).ok
      ).toBe(true);
      expect(
        sistema.solicitarEmprestimo(
          "est2",
          "CAM1",
          d("2027-03-01 08:30"),
          d("2027-03-01 10:00")
        ).ok
      ).toBe(true);
      expect(
        sistema.solicitarEmprestimo(
          "prof1",
          "PROJ1",
          d("2027-03-01 18:00"),
          d("2027-03-01 20:00")
        ).ok
      ).toBe(true);
    });

    test("recusa início antes das 8h e fim depois das 20h", () => {
      const { sistema } = criarAmbiente(d("2027-03-01 06:00"));
      expectFalha(
        sistema.solicitarEmprestimo(
          "est1",
          "NB1",
          d("2027-03-01 07:59"),
          d("2027-03-01 09:00")
        )
      );
      expectFalha(
        sistema.solicitarEmprestimo(
          "est1",
          "NB1",
          d("2027-03-01 19:00"),
          d("2027-03-01 20:01")
        )
      );
    });

    test("recusa sábado e domingo", () => {
      const { sistema } = criarAmbiente(d("2027-03-01 08:00"));
      expectFalha(
        sistema.solicitarEmprestimo(
          "prof1",
          "NB1",
          d("2027-03-06 10:00"),
          d("2027-03-06 12:00")
        )
      );
      expectFalha(
        sistema.solicitarEmprestimo(
          "prof1",
          "NB1",
          d("2027-03-07 10:00"),
          d("2027-03-07 12:00")
        )
      );
    });
  });

  describe("RF06 — Conflito de equipamento", () => {
    test("recusa sobreposição no mesmo equipamento", () => {
      const { sistema } = criarAmbiente();
      expect(
        sistema.solicitarEmprestimo(
          "est1",
          "NB1",
          d("2027-03-01 10:00"),
          d("2027-03-01 13:00")
        ).ok
      ).toBe(true);
      expectFalha(
        sistema.solicitarEmprestimo(
          "est2",
          "NB1",
          d("2027-03-01 12:00"),
          d("2027-03-01 14:00")
        )
      );
      expectFalha(
        sistema.solicitarEmprestimo(
          "est2",
          "NB1",
          d("2027-03-01 09:00"),
          d("2027-03-01 11:00")
        )
      );
    });

    test("aceita horários encostados antes e depois", () => {
      const { sistema } = criarAmbiente();
      expect(
        sistema.solicitarEmprestimo(
          "est1",
          "NB1",
          d("2027-03-01 12:00"),
          d("2027-03-01 14:00")
        ).ok
      ).toBe(true);
      expect(
        sistema.solicitarEmprestimo(
          "est2",
          "NB1",
          d("2027-03-01 10:00"),
          d("2027-03-01 12:00")
        ).ok
      ).toBe(true);
      expect(
        sistema.solicitarEmprestimo(
          "prof1",
          "NB1",
          d("2027-03-01 14:00"),
          d("2027-03-01 16:00")
        ).ok
      ).toBe(true);
    });

    test("aceita equipamentos diferentes no mesmo horário", () => {
      const { sistema } = criarAmbiente();
      expect(
        sistema.solicitarEmprestimo(
          "est1",
          "NB1",
          d("2027-03-01 10:00"),
          d("2027-03-01 12:00")
        ).ok
      ).toBe(true);
      expect(
        sistema.solicitarEmprestimo(
          "est2",
          "CAM1",
          d("2027-03-01 10:00"),
          d("2027-03-01 12:00")
        ).ok
      ).toBe(true);
    });

    test("empréstimo cancelado libera o horário", () => {
      const { sistema } = criarAmbiente();
      const emp = sistema.solicitarEmprestimo(
        "est1",
        "NB1",
        d("2027-03-01 10:00"),
        d("2027-03-01 12:00")
      );
      expect(emp.ok).toBe(true);
      if (emp.ok) {
        sistema.cancelarEmprestimo("est1", emp.dados.id);
      }
      expect(
        sistema.solicitarEmprestimo(
          "est2",
          "NB1",
          d("2027-03-01 10:00"),
          d("2027-03-01 12:00")
        ).ok
      ).toBe(true);
    });
  });

  describe("RF07 — Limite de empréstimos ativos por pessoa", () => {
    test("recusa terceiro empréstimo ativo para a mesma pessoa", () => {
      const { sistema } = criarAmbiente();
      expect(
        sistema.solicitarEmprestimo(
          "est1",
          "NB1",
          d("2027-03-01 10:00"),
          d("2027-03-01 12:00")
        ).ok
      ).toBe(true);
      expect(
        sistema.solicitarEmprestimo(
          "est1",
          "CAM1",
          d("2027-03-01 13:00"),
          d("2027-03-01 15:00")
        ).ok
      ).toBe(true);
      expectFalha(
        sistema.solicitarEmprestimo(
          "est1",
          "NB1",
          d("2027-03-02 10:00"),
          d("2027-03-02 12:00")
        )
      );
    });

    test("outra pessoa pode solicitar normalmente", () => {
      const { sistema } = criarAmbiente();
      sistema.solicitarEmprestimo(
        "est1",
        "NB1",
        d("2027-03-01 10:00"),
        d("2027-03-01 12:00")
      );
      sistema.solicitarEmprestimo(
        "est1",
        "CAM1",
        d("2027-03-01 13:00"),
        d("2027-03-01 15:00")
      );
      expect(
        sistema.solicitarEmprestimo(
          "est2",
          "NB1",
          d("2027-03-02 10:00"),
          d("2027-03-02 12:00")
        ).ok
      ).toBe(true);
    });

    test("libera vaga ao cancelar um empréstimo", () => {
      const { sistema } = criarAmbiente();
      const r1 = sistema.solicitarEmprestimo(
        "est1",
        "NB1",
        d("2027-03-01 10:00"),
        d("2027-03-01 12:00")
      );
      sistema.solicitarEmprestimo(
        "est1",
        "CAM1",
        d("2027-03-01 13:00"),
        d("2027-03-01 15:00")
      );
      if (r1.ok) {
        expect(sistema.cancelarEmprestimo("est1", r1.dados.id).ok).toBe(true);
      }
      expect(
        sistema.solicitarEmprestimo(
          "est1",
          "NB1",
          d("2027-03-02 10:00"),
          d("2027-03-02 12:00")
        ).ok
      ).toBe(true);
    });

    test("libera vaga quando o horário de fim chega", () => {
      const { sistema, relogio } = criarAmbiente(d("2027-03-01 08:00"));
      sistema.solicitarEmprestimo(
        "est1",
        "NB1",
        d("2027-03-01 09:00"),
        d("2027-03-01 11:00")
      );
      sistema.solicitarEmprestimo(
        "est1",
        "CAM1",
        d("2027-03-01 13:00"),
        d("2027-03-01 15:00")
      );

      relogio.definir(d("2027-03-01 11:00"));
      expect(
        sistema.solicitarEmprestimo(
          "est1",
          "NB1",
          d("2027-03-02 10:00"),
          d("2027-03-02 12:00")
        ).ok
      ).toBe(true);

      expectFalha(
        sistema.solicitarEmprestimo(
          "est1",
          "CAM1",
          d("2027-03-03 10:00"),
          d("2027-03-03 12:00")
        )
      );
    });
  });

  describe("RF08 e RF09 — Cancelamento e notificação", () => {
    test("solicitante cancela com 1 hora exata de antecedência sem gerar e-mail", () => {
      const { sistema, relogio, avisos } = criarAmbiente(d("2027-03-01 08:00"));
      const emp = sistema.solicitarEmprestimo(
        "est1",
        "NB1",
        d("2027-03-01 10:00"),
        d("2027-03-01 12:00")
      );
      relogio.definir(d("2027-03-01 09:00"));
      expect(emp.ok).toBe(true);
      if (emp.ok) {
        const canc = sistema.cancelarEmprestimo("est1", emp.dados.id);
        expect(canc.ok).toBe(true);
        if (canc.ok) {
          expect(canc.dados.status).toBe("CANCELADO");
        }
        expect(avisos.length).toBe(0);
      }
    });

    test("solicitante não cancela com 59 minutos de antecedência", () => {
      const { sistema, relogio } = criarAmbiente(d("2027-03-01 08:00"));
      const emp = sistema.solicitarEmprestimo(
        "est1",
        "NB1",
        d("2027-03-01 10:00"),
        d("2027-03-01 12:00")
      );
      relogio.definir(d("2027-03-01 09:01"));
      if (emp.ok) {
        expectFalha(sistema.cancelarEmprestimo("est1", emp.dados.id));
      }
    });

    test("outro usuário não técnico não pode cancelar empréstimo alheio", () => {
      const { sistema } = criarAmbiente();
      const emp = sistema.solicitarEmprestimo(
        "est1",
        "NB1",
        d("2027-03-01 10:00"),
        d("2027-03-01 12:00")
      );
      if (emp.ok) {
        expectFalha(sistema.cancelarEmprestimo("est2", emp.dados.id));
        expectFalha(sistema.cancelarEmprestimo("prof1", emp.dados.id));
      }
    });

    test("técnico cancela em cima da hora e envia e-mail ao solicitante", () => {
      const { sistema, relogio, avisos } = criarAmbiente(d("2027-03-01 08:00"));
      const emp = sistema.solicitarEmprestimo(
        "est1",
        "NB1",
        d("2027-03-01 10:00"),
        d("2027-03-01 12:00")
      );
      relogio.definir(d("2027-03-01 10:30"));
      if (emp.ok) {
        const canc = sistema.cancelarEmprestimo("tec1", emp.dados.id);
        expect(canc.ok).toBe(true);
        expect(avisos.length).toBe(1);
        expect(avisos[0].destinatario).toBe("ana@campus.edu");
        expect(avisos[0].assunto.length).toBeGreaterThan(0);
        expect(avisos[0].mensagem).toContain(emp.dados.id);
      }
    });
  });

  describe("RF10 — Agenda do dia do equipamento", () => {
    test("lista apenas ativos do equipamento e dia, ordenados por início", () => {
      const { sistema } = criarAmbiente();
      const tardio = sistema.solicitarEmprestimo(
        "est1",
        "NB1",
        d("2027-03-01 14:00"),
        d("2027-03-01 16:00")
      );
      const cedo = sistema.solicitarEmprestimo(
        "est2",
        "NB1",
        d("2027-03-01 10:00"),
        d("2027-03-01 12:00")
      );
      const cancelado = sistema.solicitarEmprestimo(
        "prof1",
        "NB1",
        d("2027-03-01 16:00"),
        d("2027-03-01 18:00")
      );
      if (cancelado.ok) {
        sistema.cancelarEmprestimo("prof1", cancelado.dados.id);
      }
      sistema.solicitarEmprestimo(
        "prof1",
        "CAM1",
        d("2027-03-01 10:00"),
        d("2027-03-01 12:00")
      );
      sistema.solicitarEmprestimo(
        "prof1",
        "NB1",
        d("2027-03-02 10:00"),
        d("2027-03-02 12:00")
      );

      const agenda = sistema.listarAgendaEquipamento("NB1", d("2027-03-01 00:00"));
      expect(agenda.length).toBe(2);
      if (cedo.ok && tardio.ok) {
        expect(agenda[0].id).toBe(cedo.dados.id);
        expect(agenda[1].id).toBe(tardio.dados.id);
      }
    });

    test("retorna lista vazia para outro dia, outro mês ou outro ano", () => {
      const { sistema } = criarAmbiente();
      sistema.solicitarEmprestimo(
        "est1",
        "NB1",
        d("2027-03-01 10:00"),
        d("2027-03-01 12:00")
      );
      expect(sistema.listarAgendaEquipamento("NB1", d("2027-03-02 00:00"))).toEqual([]);
      expect(sistema.listarAgendaEquipamento("NB1", d("2027-04-01 00:00"))).toEqual([]);
      expect(sistema.listarAgendaEquipamento("NB1", d("2028-03-01 00:00"))).toEqual([]);
    });
  });
});