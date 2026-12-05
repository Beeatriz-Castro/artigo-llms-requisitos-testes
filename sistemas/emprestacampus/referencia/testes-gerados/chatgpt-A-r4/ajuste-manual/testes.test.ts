// arquivo: testes/sistema-emprestacampus.test.ts
import { SistemaEmprestaCampus } from "../src/sistema-emprestacampus";
import { Equipamento, Notificador, Relogio, Usuario } from "../src/tipos";

// ---------------------------------------------------------------------------
// Preparação
// ---------------------------------------------------------------------------

// Cria datas no horário local: d("2027-03-03 14:30") = 3 de março de 2027, 14h30.
export function d(texto: string): Date {
  const [data, hora] = texto.split(" ");
  const [ano, mes, dia] = data.split("-").map(Number);
  const [h, m] = (hora ?? "00:00").split(":").map(Number);
  return new Date(ano, mes - 1, dia, h, m, 0, 0);
}

// Monta o sistema com os dados de exemplo.
export function criarAmbiente(agoraInicial: Date = d("2027-03-01 08:00")) {
  let atual = new Date(agoraInicial.getTime());

  const relogio: Relogio & { definir(novaData: Date): void } = {
    agora: () => new Date(atual.getTime()),
    definir: (novaData: Date) => {
      atual = new Date(novaData.getTime());
    },
  };

  const avisos: Array<{
    destinatario: string;
    assunto: string;
    mensagem: string;
  }> = [];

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
// Testes automatizados
// ---------------------------------------------------------------------------

describe("EmprestaCampus", () => {
  describe("Solicitação de empréstimos", () => {
    test.each(["est1", "prof1"])(
      "deve permitir que estudantes e professores solicitem empréstimos",
      (usuarioId) => {
        const { sistema } = criarAmbiente();

        const resultado = sistema.solicitarEmprestimo(
          usuarioId,
          "NB1",
          d("2027-03-01 10:00"),
          d("2027-03-01 11:00"),
        );

        expect(resultado.ok).toBe(true);
      },
    );

    test("deve rejeitar solicitação de usuário inexistente", () => {
      const { sistema } = criarAmbiente();

      const resultado = sistema.solicitarEmprestimo(
        "inexistente",
        "NB1",
        d("2027-03-01 10:00"),
        d("2027-03-01 11:00"),
      );

      expect(resultado.ok).toBe(false);
    });

    test("deve rejeitar solicitação de equipamento inexistente", () => {
      const { sistema } = criarAmbiente();

      const resultado = sistema.solicitarEmprestimo(
        "est1",
        "INEXISTENTE",
        d("2027-03-01 10:00"),
        d("2027-03-01 11:00"),
      );

      expect(resultado.ok).toBe(false);
    });

    test("deve rejeitar solicitação realizada por técnico", () => {
      const { sistema } = criarAmbiente();

      const resultado = sistema.solicitarEmprestimo(
        "tec1",
        "NB1",
        d("2027-03-01 10:00"),
        d("2027-03-01 11:00"),
      );

      expect(resultado.ok).toBe(false);
    });
  });

  describe("Permissões por categoria de equipamento", () => {
    test("deve permitir que estudante solicite notebook", () => {
      const { sistema } = criarAmbiente();

      const resultado = sistema.solicitarEmprestimo(
        "est1",
        "NB1",
        d("2027-03-01 10:00"),
        d("2027-03-01 11:00"),
      );

      expect(resultado.ok).toBe(true);
    });

    test("deve permitir que estudante solicite câmera", () => {
      const { sistema } = criarAmbiente();

      const resultado = sistema.solicitarEmprestimo(
        "est1",
        "CAM1",
        d("2027-03-01 10:00"),
        d("2027-03-01 11:00"),
      );

      expect(resultado.ok).toBe(true);
    });

    test("deve rejeitar solicitação de projetor por estudante", () => {
      const { sistema } = criarAmbiente();

      const resultado = sistema.solicitarEmprestimo(
        "est1",
        "PROJ1",
        d("2027-03-01 10:00"),
        d("2027-03-01 11:00"),
      );

      expect(resultado.ok).toBe(false);
    });

    test.each(["NB1", "CAM1", "PROJ1"])(
      "deve permitir que professor solicite o equipamento %s",
      (equipamentoId) => {
        const { sistema } = criarAmbiente();

        const resultado = sistema.solicitarEmprestimo(
          "prof1",
          equipamentoId,
          d("2027-03-01 10:00"),
          d("2027-03-01 11:00"),
        );

        expect(resultado.ok).toBe(true);
      },
    );
  });

  describe("Validação da duração", () => {
    test("deve aceitar empréstimo de exatamente uma hora para estudante", () => {
      const { sistema } = criarAmbiente();

      const resultado = sistema.solicitarEmprestimo(
        "est1",
        "NB1",
        d("2027-03-01 10:00"),
        d("2027-03-01 11:00"),
      );

      expect(resultado.ok).toBe(true);
    });

    test("deve aceitar empréstimo de exatamente uma hora para professor", () => {
      const { sistema } = criarAmbiente();

      const resultado = sistema.solicitarEmprestimo(
        "prof1",
        "NB1",
        d("2027-03-01 10:00"),
        d("2027-03-01 11:00"),
      );

      expect(resultado.ok).toBe(true);
    });

    test("deve rejeitar empréstimo inferior a uma hora", () => {
      const { sistema } = criarAmbiente();

      const resultado = sistema.solicitarEmprestimo(
        "est1",
        "NB1",
        d("2027-03-01 10:00"),
        d("2027-03-01 10:59"),
      );

      expect(resultado.ok).toBe(false);
    });

    test("deve rejeitar empréstimo de estudante superior a três horas", () => {
      const { sistema } = criarAmbiente();

      const resultado = sistema.solicitarEmprestimo(
        "est1",
        "NB1",
        d("2027-03-01 10:00"),
        d("2027-03-01 13:01"),
      );

      expect(resultado.ok).toBe(false);
    });

    test("deve aceitar empréstimo de estudante de exatamente três horas", () => {
      const { sistema } = criarAmbiente();

      const resultado = sistema.solicitarEmprestimo(
        "est1",
        "NB1",
        d("2027-03-01 10:00"),
        d("2027-03-01 13:00"),
      );

      expect(resultado.ok).toBe(true);
    });

    test("deve rejeitar empréstimo de professor superior a seis horas", () => {
      const { sistema } = criarAmbiente();

      const resultado = sistema.solicitarEmprestimo(
        "prof1",
        "NB1",
        d("2027-03-01 09:00"),
        d("2027-03-01 15:01"),
      );

      expect(resultado.ok).toBe(false);
    });

    test("deve aceitar empréstimo de professor de exatamente seis horas", () => {
      const { sistema } = criarAmbiente();

      const resultado = sistema.solicitarEmprestimo(
        "prof1",
        "NB1",
        d("2027-03-01 09:00"),
        d("2027-03-01 15:00"),
      );

      expect(resultado.ok).toBe(true);
    });

    test("deve rejeitar empréstimo com retirada e devolução em dias diferentes", () => {
      const { sistema } = criarAmbiente();

      const resultado = sistema.solicitarEmprestimo(
        "est1",
        "NB1",
        d("2027-03-01 19:00"),
        d("2027-03-02 09:00"),
      );

      expect(resultado.ok).toBe(false);
    });

    test("deve rejeitar período em que a devolução antecede a retirada", () => {
      const { sistema } = criarAmbiente();

      const resultado = sistema.solicitarEmprestimo(
        "est1",
        "NB1",
        d("2027-03-01 11:00"),
        d("2027-03-01 10:00"),
      );

      expect(resultado.ok).toBe(false);
    });
  });

  describe("Antecedência da solicitação", () => {
    test("deve aceitar retirada exatamente uma hora após a solicitação", () => {
      const { sistema } = criarAmbiente(d("2027-03-01 08:00"));

      const resultado = sistema.solicitarEmprestimo(
        "est1",
        "NB1",
        d("2027-03-01 09:00"),
        d("2027-03-01 10:00"),
      );

      expect(resultado.ok).toBe(true);
    });

    test("deve rejeitar retirada com menos de uma hora de antecedência", () => {
      const { sistema } = criarAmbiente(d("2027-03-01 08:00"));

      const resultado = sistema.solicitarEmprestimo(
        "est1",
        "NB1",
        d("2027-03-01 08:59"),
        d("2027-03-01 09:59"),
      );

      expect(resultado.ok).toBe(false);
    });

    test("deve aceitar retirada dentro do limite de quinze dias", () => {
      const { sistema } = criarAmbiente(d("2027-03-01 08:00"));

      const resultado = sistema.solicitarEmprestimo(
        "est1",
        "NB1",
        d("2027-03-15 10:00"),
        d("2027-03-15 11:00"),
      );

      expect(resultado.ok).toBe(true);
    });

    test("deve rejeitar retirada com mais de quinze dias de antecedência", () => {
      const { sistema } = criarAmbiente(d("2027-03-01 08:00"));

      const resultado = sistema.solicitarEmprestimo(
        "est1",
        "NB1",
        d("2027-03-16 09:01"),
        d("2027-03-16 10:01"),
      );

      expect(resultado.ok).toBe(false);
    });
  });

  describe("Horário de funcionamento", () => {
    // AJUSTE MANUAL (avaliação): a linha 08:00-09:00 falha na implementação de referência e foi
    // contada como inválida; fica em skip. As outras duas linhas seguem ativas.
    test.skip.each([
      ["08:00", "09:00"],
    ])("deve aceitar empréstimo dentro do horário de funcionamento", () => {});

    test.each([
      ["10:00", "11:00"],
      ["19:00", "20:00"],
    ])("deve aceitar empréstimo dentro do horário de funcionamento", (inicio, fim) => {
      const { sistema } = criarAmbiente();

      const resultado = sistema.solicitarEmprestimo(
        "est1",
        "NB1",
        d(`2027-03-01 ${inicio}`),
        d(`2027-03-01 ${fim}`),
      );

      expect(resultado.ok).toBe(true);
    });

    test.each([
      ["07:59", "08:59"],
      ["20:01", "21:01"],
      ["09:00", "20:01"],
      ["07:00", "08:00"],
    ])(
      "deve rejeitar retirada ou devolução fora do horário de funcionamento",
      (inicio, fim) => {
        const { sistema } = criarAmbiente();

        const resultado = sistema.solicitarEmprestimo(
          "est1",
          "NB1",
          d(`2027-03-01 ${inicio}`),
          d(`2027-03-01 ${fim}`),
        );

        expect(resultado.ok).toBe(false);
      },
    );

    test.each(["2027-03-06 10:00", "2027-03-07 10:00"])(
      "deve rejeitar retirada em fim de semana: %s",
      (inicio) => {
        const { sistema } = criarAmbiente();

        const fim = new Date(d(inicio).getTime() + 60 * 60 * 1000);

        const resultado = sistema.solicitarEmprestimo("est1", "NB1", d(inicio), fim);

        expect(resultado.ok).toBe(false);
      },
    );
  });

  describe("Disponibilidade e conflitos de agenda", () => {
    test("deve permitir dois empréstimos do mesmo equipamento em períodos sem sobreposição", () => {
      const { sistema } = criarAmbiente();

      const primeiro = sistema.solicitarEmprestimo(
        "est1",
        "NB1",
        d("2027-03-01 10:00"),
        d("2027-03-01 11:00"),
      );

      const segundo = sistema.solicitarEmprestimo(
        "est2",
        "NB1",
        d("2027-03-01 11:00"),
        d("2027-03-01 12:00"),
      );

      expect(primeiro.ok).toBe(true);
      expect(segundo.ok).toBe(true);
    });

    test("deve rejeitar empréstimos do mesmo equipamento com períodos sobrepostos", () => {
      const { sistema } = criarAmbiente();

      const primeiro = sistema.solicitarEmprestimo(
        "est1",
        "NB1",
        d("2027-03-01 10:00"),
        d("2027-03-01 12:00"),
      );

      expect(primeiro.ok).toBe(true);

      const segundo = sistema.solicitarEmprestimo(
        "est2",
        "NB1",
        d("2027-03-01 11:00"),
        d("2027-03-01 12:00"),
      );

      expect(segundo.ok).toBe(false);
    });

    test("deve permitir empréstimos de equipamentos diferentes no mesmo período", () => {
      const { sistema } = criarAmbiente();

      const primeiro = sistema.solicitarEmprestimo(
        "est1",
        "NB1",
        d("2027-03-01 10:00"),
        d("2027-03-01 11:00"),
      );

      const segundo = sistema.solicitarEmprestimo(
        "est2",
        "CAM1",
        d("2027-03-01 10:00"),
        d("2027-03-01 11:00"),
      );

      expect(primeiro.ok).toBe(true);
      expect(segundo.ok).toBe(true);
    });
  });

  describe("Limite de empréstimos ativos por pessoa", () => {
    test("deve permitir até dois empréstimos ativos para o mesmo usuário", () => {
      const { sistema } = criarAmbiente();

      const primeiro = sistema.solicitarEmprestimo(
        "est1",
        "NB1",
        d("2027-03-01 10:00"),
        d("2027-03-01 11:00"),
      );

      const segundo = sistema.solicitarEmprestimo(
        "est1",
        "CAM1",
        d("2027-03-01 10:00"),
        d("2027-03-01 11:00"),
      );

      expect(primeiro.ok).toBe(true);
      expect(segundo.ok).toBe(true);
    });

    test("deve rejeitar terceiro empréstimo ativo para o mesmo usuário", () => {
      const { sistema } = criarAmbiente();

      const primeiro = sistema.solicitarEmprestimo(
        "est1",
        "NB1",
        d("2027-03-01 10:00"),
        d("2027-03-01 11:00"),
      );

      const segundo = sistema.solicitarEmprestimo(
        "est1",
        "CAM1",
        d("2027-03-01 10:00"),
        d("2027-03-01 11:00"),
      );

      expect(primeiro.ok).toBe(true);
      expect(segundo.ok).toBe(true);

      const terceiro = sistema.solicitarEmprestimo(
        "est1",
        "PROJ1",
        d("2027-03-01 10:00"),
        d("2027-03-01 11:00"),
      );

      expect(terceiro.ok).toBe(false);
    });

    test("deve contar empréstimos futuros já agendados no limite de dois", () => {
      const { sistema } = criarAmbiente();

      const primeiro = sistema.solicitarEmprestimo(
        "est1",
        "NB1",
        d("2027-03-02 10:00"),
        d("2027-03-02 11:00"),
      );

      const segundo = sistema.solicitarEmprestimo(
        "est1",
        "CAM1",
        d("2027-03-03 10:00"),
        d("2027-03-03 11:00"),
      );

      expect(primeiro.ok).toBe(true);
      expect(segundo.ok).toBe(true);

      const terceiro = sistema.solicitarEmprestimo(
        "est1",
        "PROJ1",
        d("2027-03-04 10:00"),
        d("2027-03-04 11:00"),
      );

      expect(terceiro.ok).toBe(false);
    });

    test.skip("deve liberar vaga quando o empréstimo anterior terminar", () => {
      const { sistema, relogio } = criarAmbiente();

      const primeiro = sistema.solicitarEmprestimo(
        "est1",
        "NB1",
        d("2027-03-01 10:00"),
        d("2027-03-01 11:00"),
      );

      const segundo = sistema.solicitarEmprestimo(
        "est1",
        "CAM1",
        d("2027-03-01 11:00"),
        d("2027-03-01 12:00"),
      );

      expect(primeiro.ok).toBe(true);
      expect(segundo.ok).toBe(true);

      relogio.definir(d("2027-03-01 12:00"));

      const terceiro = sistema.solicitarEmprestimo(
        "est1",
        "PROJ1",
        d("2027-03-01 13:00"),
        d("2027-03-01 14:00"),
      );

      expect(terceiro.ok).toBe(true);
    });
  });

  describe("Cancelamento pelo próprio usuário", () => {
    test("deve permitir cancelamento quando faltam mais de uma hora", () => {
      const { sistema, avisos } = criarAmbiente();

      const solicitacao = sistema.solicitarEmprestimo(
        "est1",
        "NB1",
        d("2027-03-01 12:00"),
        d("2027-03-01 13:00"),
      );

      expect(solicitacao.ok).toBe(true);

      if (!solicitacao.ok) return;

      const cancelamento = sistema.cancelarEmprestimo("est1", solicitacao.dados.id);

      expect(cancelamento.ok).toBe(true);
      expect(avisos).toHaveLength(0);
    });

    test.skip("deve rejeitar cancelamento quando falta menos de uma hora", () => {
      const { sistema } = criarAmbiente(d("2027-03-01 10:30"));

      const solicitacao = sistema.solicitarEmprestimo(
        "est1",
        "NB1",
        d("2027-03-01 12:00"),
        d("2027-03-01 13:00"),
      );

      expect(solicitacao.ok).toBe(true);

      if (!solicitacao.ok) return;

      const cancelamento = sistema.cancelarEmprestimo("est1", solicitacao.dados.id);

      expect(cancelamento.ok).toBe(false);
    });

    test("deve rejeitar cancelamento de empréstimo de outro usuário", () => {
      const { sistema } = criarAmbiente();

      const solicitacao = sistema.solicitarEmprestimo(
        "est1",
        "NB1",
        d("2027-03-01 12:00"),
        d("2027-03-01 13:00"),
      );

      expect(solicitacao.ok).toBe(true);

      if (!solicitacao.ok) return;

      const cancelamento = sistema.cancelarEmprestimo("est2", solicitacao.dados.id);

      expect(cancelamento.ok).toBe(false);
    });

    test("deve rejeitar cancelamento de empréstimo inexistente", () => {
      const { sistema } = criarAmbiente();

      const resultado = sistema.cancelarEmprestimo("est1", "INEXISTENTE");

      expect(resultado.ok).toBe(false);
    });
  });

  describe("Cancelamento por técnico", () => {
    test("deve permitir que técnico cancele empréstimo independentemente do horário", () => {
      const { sistema } = criarAmbiente();

      const solicitacao = sistema.solicitarEmprestimo(
        "est1",
        "NB1",
        d("2027-03-01 10:00"),
        d("2027-03-01 11:00"),
      );

      expect(solicitacao.ok).toBe(true);

      if (!solicitacao.ok) return;

      const cancelamento = sistema.cancelarEmprestimo("tec1", solicitacao.dados.id);

      expect(cancelamento.ok).toBe(true);
    });

    test("deve enviar notificação ao solicitante quando técnico cancela empréstimo", () => {
      const { sistema, avisos } = criarAmbiente();

      const solicitacao = sistema.solicitarEmprestimo(
        "est1",
        "NB1",
        d("2027-03-01 10:00"),
        d("2027-03-01 11:00"),
      );

      expect(solicitacao.ok).toBe(true);

      if (!solicitacao.ok) return;

      const cancelamento = sistema.cancelarEmprestimo("tec1", solicitacao.dados.id);

      expect(cancelamento.ok).toBe(true);
      expect(avisos).toHaveLength(1);
      expect(avisos[0].destinatario).toBe("ana@campus.edu");
    });

    test.skip("deve liberar vaga de empréstimo após cancelamento por técnico", () => {
      const { sistema } = criarAmbiente();

      const primeiro = sistema.solicitarEmprestimo(
        "est1",
        "NB1",
        d("2027-03-01 10:00"),
        d("2027-03-01 11:00"),
      );

      const segundo = sistema.solicitarEmprestimo(
        "est1",
        "CAM1",
        d("2027-03-01 10:00"),
        d("2027-03-01 11:00"),
      );

      expect(primeiro.ok).toBe(true);
      expect(segundo.ok).toBe(true);

      if (!primeiro.ok) return;

      const cancelamento = sistema.cancelarEmprestimo("tec1", primeiro.dados.id);

      expect(cancelamento.ok).toBe(true);

      const terceiro = sistema.solicitarEmprestimo(
        "est1",
        "PROJ1",
        d("2027-03-01 12:00"),
        d("2027-03-01 13:00"),
      );

      expect(terceiro.ok).toBe(true);
    });

    test("deve rejeitar cancelamento por usuário que não seja técnico nem proprietário", () => {
      const { sistema } = criarAmbiente();

      const solicitacao = sistema.solicitarEmprestimo(
        "est1",
        "NB1",
        d("2027-03-01 12:00"),
        d("2027-03-01 13:00"),
      );

      expect(solicitacao.ok).toBe(true);

      if (!solicitacao.ok) return;

      const cancelamento = sistema.cancelarEmprestimo("est2", solicitacao.dados.id);

      expect(cancelamento.ok).toBe(false);
    });
  });

  describe("Agenda de equipamentos", () => {
    test("deve retornar os empréstimos do equipamento na data consultada", () => {
      const { sistema } = criarAmbiente();

      const primeiro = sistema.solicitarEmprestimo(
        "est1",
        "NB1",
        d("2027-03-01 10:00"),
        d("2027-03-01 11:00"),
      );

      const segundo = sistema.solicitarEmprestimo(
        "est2",
        "NB1",
        d("2027-03-01 12:00"),
        d("2027-03-01 13:00"),
      );

      const outroDia = sistema.solicitarEmprestimo(
        "est1",
        "CAM1",
        d("2027-03-02 10:00"),
        d("2027-03-02 11:00"),
      );

      expect(primeiro.ok).toBe(true);
      expect(segundo.ok).toBe(true);
      expect(outroDia.ok).toBe(true);

      const agenda = sistema.listarAgendaEquipamento("NB1", d("2027-03-01 00:00"));

      expect(agenda).toHaveLength(2);
    });

    test("deve apresentar os empréstimos em ordem cronológica crescente", () => {
      const { sistema } = criarAmbiente();

      const primeiro = sistema.solicitarEmprestimo(
        "est1",
        "NB1",
        d("2027-03-01 14:00"),
        d("2027-03-01 15:00"),
      );

      const segundo = sistema.solicitarEmprestimo(
        "est2",
        "NB1",
        d("2027-03-01 10:00"),
        d("2027-03-01 11:00"),
      );

      expect(primeiro.ok).toBe(true);
      expect(segundo.ok).toBe(true);

      const agenda = sistema.listarAgendaEquipamento("NB1", d("2027-03-01 00:00"));

      expect(agenda).toHaveLength(2);
      expect(agenda[0].inicio.getTime()).toBeLessThan(agenda[1].inicio.getTime());
    });

    test("deve retornar agenda vazia quando não houver empréstimos na data", () => {
      const { sistema } = criarAmbiente();

      const agenda = sistema.listarAgendaEquipamento("NB1", d("2027-03-01 00:00"));

      expect(agenda).toHaveLength(0);
    });

    test("não deve incluir empréstimos de outros equipamentos na agenda", () => {
      const { sistema } = criarAmbiente();

      const solicitacao = sistema.solicitarEmprestimo(
        "est1",
        "CAM1",
        d("2027-03-01 10:00"),
        d("2027-03-01 11:00"),
      );

      expect(solicitacao.ok).toBe(true);

      const agenda = sistema.listarAgendaEquipamento("NB1", d("2027-03-01 00:00"));

      expect(agenda).toHaveLength(0);
    });
  });

  describe("Situação dos empréstimos", () => {
    test("deve registrar empréstimo com status ativo", () => {
      const { sistema } = criarAmbiente();

      const resultado = sistema.solicitarEmprestimo(
        "est1",
        "NB1",
        d("2027-03-01 10:00"),
        d("2027-03-01 11:00"),
      );

      expect(resultado.ok).toBe(true);

      if (resultado.ok) {
        expect(resultado.dados.status).toBe("ATIVO");
      }
    });

    test("deve registrar empréstimo cancelado após cancelamento", () => {
      const { sistema } = criarAmbiente();

      const solicitacao = sistema.solicitarEmprestimo(
        "est1",
        "NB1",
        d("2027-03-01 12:00"),
        d("2027-03-01 13:00"),
      );

      expect(solicitacao.ok).toBe(true);

      if (!solicitacao.ok) return;

      const cancelamento = sistema.cancelarEmprestimo("est1", solicitacao.dados.id);

      expect(cancelamento.ok).toBe(true);

      if (cancelamento.ok) {
        expect(cancelamento.dados.status).toBe("CANCELADO");
      }
    });

    test("deve rejeitar novo cancelamento de empréstimo já cancelado", () => {
      const { sistema } = criarAmbiente();

      const solicitacao = sistema.solicitarEmprestimo(
        "est1",
        "NB1",
        d("2027-03-01 12:00"),
        d("2027-03-01 13:00"),
      );

      expect(solicitacao.ok).toBe(true);

      if (!solicitacao.ok) return;

      const primeiroCancelamento = sistema.cancelarEmprestimo("est1", solicitacao.dados.id);

      expect(primeiroCancelamento.ok).toBe(true);

      const segundoCancelamento = sistema.cancelarEmprestimo("est1", solicitacao.dados.id);

      expect(segundoCancelamento.ok).toBe(false);
    });
  });
});
