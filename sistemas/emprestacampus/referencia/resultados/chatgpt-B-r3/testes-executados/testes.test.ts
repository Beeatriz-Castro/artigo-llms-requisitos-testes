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

// Monta o sistema com os dados de exemplo.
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
// Testes automatizados
// ---------------------------------------------------------------------------

describe("EmprestaCampus", () => {
  describe("HU-01 - Solicitar empréstimo", () => {
    test.each([
      ["estudante", "est1"],
      ["professor", "prof1"],
    ])("deve permitir solicitação por %s", (_, usuarioId) => {
      const { sistema } = criarAmbiente();

      const resultado = sistema.solicitarEmprestimo(
        usuarioId,
        "NB1",
        d("2027-03-01 09:00"),
        d("2027-03-01 11:00")
      );

      expect(resultado.ok).toBe(true);

      if (resultado.ok) {
        expect(resultado.dados.status).toBe("ATIVO");
      }
    });

    test("deve impedir solicitação por técnico", () => {
      const { sistema } = criarAmbiente();

      const resultado = sistema.solicitarEmprestimo(
        "tec1",
        "NB1",
        d("2027-03-01 09:00"),
        d("2027-03-01 11:00")
      );

      expect(resultado.ok).toBe(false);
    });

    test("deve rejeitar usuário inexistente", () => {
      const { sistema } = criarAmbiente();

      const resultado = sistema.solicitarEmprestimo(
        "inexistente",
        "NB1",
        d("2027-03-01 09:00"),
        d("2027-03-01 11:00")
      );

      expect(resultado.ok).toBe(false);
    });

    test("deve rejeitar equipamento inexistente", () => {
      const { sistema } = criarAmbiente();

      const resultado = sistema.solicitarEmprestimo(
        "est1",
        "INVALIDO",
        d("2027-03-01 09:00"),
        d("2027-03-01 11:00")
      );

      expect(resultado.ok).toBe(false);
    });
  });

  describe("HU-02 - Validar duração", () => {
    test("deve aceitar empréstimo com duração exata de uma hora", () => {
      const { sistema } = criarAmbiente();

      const resultado = sistema.solicitarEmprestimo(
        "est1",
        "NB1",
        d("2027-03-01 09:00"),
        d("2027-03-01 10:00")
      );

      expect(resultado.ok).toBe(true);
    });

    test("deve rejeitar empréstimo com duração inferior a uma hora", () => {
      const { sistema } = criarAmbiente();

      const resultado = sistema.solicitarEmprestimo(
        "est1",
        "NB1",
        d("2027-03-01 09:00"),
        d("2027-03-01 09:59")
      );

      expect(resultado.ok).toBe(false);
    });

    test("deve rejeitar fim igual ao início", () => {
      const { sistema } = criarAmbiente();

      const resultado = sistema.solicitarEmprestimo(
        "est1",
        "NB1",
        d("2027-03-01 09:00"),
        d("2027-03-01 09:00")
      );

      expect(resultado.ok).toBe(false);
    });

    test("deve rejeitar horário de fim anterior ao início", () => {
      const { sistema } = criarAmbiente();

      const resultado = sistema.solicitarEmprestimo(
        "est1",
        "NB1",
        d("2027-03-01 11:00"),
        d("2027-03-01 10:00")
      );

      expect(resultado.ok).toBe(false);
    });

    test("deve aceitar professor com empréstimo de seis horas", () => {
      const { sistema } = criarAmbiente();

      const resultado = sistema.solicitarEmprestimo(
        "prof1",
        "NB1",
        d("2027-03-01 09:00"),
        d("2027-03-01 15:00")
      );

      expect(resultado.ok).toBe(true);
    });

    test("deve rejeitar empréstimo com duração superior a seis horas", () => {
      const { sistema } = criarAmbiente();

      const resultado = sistema.solicitarEmprestimo(
        "prof1",
        "NB1",
        d("2027-03-01 09:00"),
        d("2027-03-01 15:01")
      );

      expect(resultado.ok).toBe(false);
    });

    test("deve rejeitar empréstimo que termine em outro dia", () => {
      const { sistema } = criarAmbiente();

      const resultado = sistema.solicitarEmprestimo(
        "prof1",
        "NB1",
        d("2027-03-01 19:00"),
        d("2027-03-02 09:00")
      );

      expect(resultado.ok).toBe(false);
    });
  });

  describe("HU-03 - Restrições para estudantes", () => {
    test("deve impedir estudante de solicitar projetor", () => {
      const { sistema } = criarAmbiente();

      const resultado = sistema.solicitarEmprestimo(
        "est1",
        "PROJ1",
        d("2027-03-01 09:00"),
        d("2027-03-01 11:00")
      );

      expect(resultado.ok).toBe(false);
    });

    test("deve permitir professor solicitar projetor", () => {
      const { sistema } = criarAmbiente();

      const resultado = sistema.solicitarEmprestimo(
        "prof1",
        "PROJ1",
        d("2027-03-01 09:00"),
        d("2027-03-01 11:00")
      );

      expect(resultado.ok).toBe(true);
    });

    test.each(["NB1", "CAM1"])(
      "deve permitir estudante emprestar equipamento %s por três horas",
      (equipamentoId) => {
        const { sistema } = criarAmbiente();

        const resultado = sistema.solicitarEmprestimo(
          "est1",
          equipamentoId,
          d("2027-03-01 09:00"),
          d("2027-03-01 12:00")
        );

        expect(resultado.ok).toBe(true);
      }
    );

    test.each(["NB1", "CAM1"])(
      "deve impedir estudante de emprestar equipamento %s por mais de três horas",
      (equipamentoId) => {
        const { sistema } = criarAmbiente();

        const resultado = sistema.solicitarEmprestimo(
          "est1",
          equipamentoId,
          d("2027-03-01 09:00"),
          d("2027-03-01 12:01")
        );

        expect(resultado.ok).toBe(false);
      }
    );
  });

  describe("HU-04 - Antecedência da solicitação", () => {
    test("deve aceitar solicitação com exatamente uma hora de antecedência", () => {
      const { sistema } = criarAmbiente(d("2027-03-01 08:00"));

      const resultado = sistema.solicitarEmprestimo(
        "est1",
        "NB1",
        d("2027-03-01 09:00"),
        d("2027-03-01 11:00")
      );

      expect(resultado.ok).toBe(true);
    });

    test("deve rejeitar solicitação com 59 minutos de antecedência", () => {
      const { sistema } = criarAmbiente(d("2027-03-01 08:00"));

      const resultado = sistema.solicitarEmprestimo(
        "est1",
        "NB1",
        d("2027-03-01 08:59"),
        d("2027-03-01 10:00")
      );

      expect(resultado.ok).toBe(false);
    });

    test("deve rejeitar solicitação com início no passado", () => {
      const { sistema } = criarAmbiente(d("2027-03-01 08:00"));

      const resultado = sistema.solicitarEmprestimo(
        "est1",
        "NB1",
        d("2027-03-01 07:00"),
        d("2027-03-01 09:00")
      );

      expect(resultado.ok).toBe(false);
    });

    test.skip("deve aceitar solicitação com exatamente quinze dias de antecedência", () => {
      const { sistema } = criarAmbiente(d("2027-03-01 08:00"));

      const resultado = sistema.solicitarEmprestimo(
        "est1",
        "NB1",
        d("2027-03-16 09:00"),
        d("2027-03-16 11:00")
      );

      expect(resultado.ok).toBe(true);
    });

    test("deve rejeitar solicitação com mais de quinze dias de antecedência", () => {
      const { sistema } = criarAmbiente(d("2027-03-01 08:00"));

      const resultado = sistema.solicitarEmprestimo(
        "est1",
        "NB1",
        d("2027-03-16 08:01"),
        d("2027-03-16 10:00")
      );

      expect(resultado.ok).toBe(false);
    });
  });

  describe("HU-05 - Horário de funcionamento", () => {
    test("deve aceitar retirada às oito horas", () => {
      const { sistema } = criarAmbiente(d("2027-03-01 06:00"));

      const resultado = sistema.solicitarEmprestimo(
        "est1",
        "NB1",
        d("2027-03-01 08:00"),
        d("2027-03-01 10:00")
      );

      expect(resultado.ok).toBe(true);
    });

    test("deve aceitar devolução às vinte horas", () => {
      const { sistema } = criarAmbiente(d("2027-03-01 08:00"));

      const resultado = sistema.solicitarEmprestimo(
        "prof1",
        "NB1",
        d("2027-03-01 14:00"),
        d("2027-03-01 20:00")
      );

      expect(resultado.ok).toBe(true);
    });

    test("deve rejeitar retirada antes das oito horas", () => {
      const { sistema } = criarAmbiente(d("2027-03-01 06:00"));

      const resultado = sistema.solicitarEmprestimo(
        "est1",
        "NB1",
        d("2027-03-01 07:30"),
        d("2027-03-01 09:30")
      );

      expect(resultado.ok).toBe(false);
    });

    test("deve rejeitar devolução depois das vinte horas", () => {
      const { sistema } = criarAmbiente();

      const resultado = sistema.solicitarEmprestimo(
        "prof1",
        "NB1",
        d("2027-03-01 18:00"),
        d("2027-03-01 20:30")
      );

      expect(resultado.ok).toBe(false);
    });

    test("deve rejeitar empréstimo no sábado", () => {
      const { sistema } = criarAmbiente();

      const resultado = sistema.solicitarEmprestimo(
        "est1",
        "NB1",
        d("2027-03-06 09:00"),
        d("2027-03-06 11:00")
      );

      expect(resultado.ok).toBe(false);
    });

    test("deve rejeitar empréstimo no domingo", () => {
      const { sistema } = criarAmbiente();

      const resultado = sistema.solicitarEmprestimo(
        "est1",
        "NB1",
        d("2027-03-07 09:00"),
        d("2027-03-07 11:00")
      );

      expect(resultado.ok).toBe(false);
    });
  });

  describe("HU-06 - Conflitos de horários", () => {
    test.skip("deve rejeitar empréstimos com sobreposição no mesmo equipamento", () => {
      const { sistema } = criarAmbiente();

      const primeiro = sistema.solicitarEmprestimo(
        "est1",
        "NB1",
        d("2027-03-01 10:00"),
        d("2027-03-01 14:00")
      );

      expect(primeiro.ok).toBe(true);

      const segundo = sistema.solicitarEmprestimo(
        "est2",
        "NB1",
        d("2027-03-01 13:00"),
        d("2027-03-01 15:00")
      );

      expect(segundo.ok).toBe(false);
    });

    test.skip("deve permitir horários encostados no mesmo equipamento", () => {
      const { sistema } = criarAmbiente();

      const primeiro = sistema.solicitarEmprestimo(
        "est1",
        "NB1",
        d("2027-03-01 10:00"),
        d("2027-03-01 14:00")
      );

      expect(primeiro.ok).toBe(true);

      const segundo = sistema.solicitarEmprestimo(
        "est2",
        "NB1",
        d("2027-03-01 14:00"),
        d("2027-03-01 16:00")
      );

      expect(segundo.ok).toBe(true);
    });

    test("deve permitir novo empréstimo após cancelamento do anterior", () => {
      const { sistema } = criarAmbiente();

      const primeiro = sistema.solicitarEmprestimo(
        "est1",
        "NB1",
        d("2027-03-01 10:00"),
        d("2027-03-01 12:00")
      );

      expect(primeiro.ok).toBe(true);

      if (!primeiro.ok) return;

      const cancelamento = sistema.cancelarEmprestimo(
        "est1",
        primeiro.dados.id
      );

      expect(cancelamento.ok).toBe(true);

      const segundo = sistema.solicitarEmprestimo(
        "est2",
        "NB1",
        d("2027-03-01 10:00"),
        d("2027-03-01 12:00")
      );

      expect(segundo.ok).toBe(true);
    });

    test("deve permitir empréstimos simultâneos de equipamentos diferentes", () => {
      const { sistema } = criarAmbiente();

      const primeiro = sistema.solicitarEmprestimo(
        "est1",
        "NB1",
        d("2027-03-01 10:00"),
        d("2027-03-01 12:00")
      );

      expect(primeiro.ok).toBe(true);

      const segundo = sistema.solicitarEmprestimo(
        "est2",
        "CAM1",
        d("2027-03-01 10:00"),
        d("2027-03-01 12:00")
      );

      expect(segundo.ok).toBe(true);
    });
  });

  describe("HU-07 - Limite de empréstimos ativos por pessoa", () => {
    test("deve impedir terceiro empréstimo ativo para o mesmo usuário", () => {
      const { sistema } = criarAmbiente();

      const primeiro = sistema.solicitarEmprestimo(
        "est1",
        "NB1",
        d("2027-03-01 10:00"),
        d("2027-03-01 12:00")
      );

      expect(primeiro.ok).toBe(true);

      const segundo = sistema.solicitarEmprestimo(
        "est1",
        "CAM1",
        d("2027-03-01 10:00"),
        d("2027-03-01 12:00")
      );

      expect(segundo.ok).toBe(true);

      const terceiro = sistema.solicitarEmprestimo(
        "est1",
        "PROJ1",
        d("2027-03-01 10:00"),
        d("2027-03-01 12:00")
      );

      expect(terceiro.ok).toBe(false);
    });

    test.skip("deve permitir novo empréstimo após cancelamento de um dos dois ativos", () => {
      const { sistema } = criarAmbiente();

      const primeiro = sistema.solicitarEmprestimo(
        "est1",
        "NB1",
        d("2027-03-01 10:00"),
        d("2027-03-01 12:00")
      );

      const segundo = sistema.solicitarEmprestimo(
        "est1",
        "CAM1",
        d("2027-03-01 10:00"),
        d("2027-03-01 12:00")
      );

      expect(primeiro.ok).toBe(true);
      expect(segundo.ok).toBe(true);

      if (!primeiro.ok) return;

      const cancelamento = sistema.cancelarEmprestimo(
        "est1",
        primeiro.dados.id
      );

      expect(cancelamento.ok).toBe(true);

      const terceiro = sistema.solicitarEmprestimo(
        "est1",
        "PROJ1",
        d("2027-03-01 10:00"),
        d("2027-03-01 12:00")
      );

      expect(terceiro.ok).toBe(true);
    });

    test.skip("deve permitir novo empréstimo quando um dos anteriores já terminou", () => {
      const { sistema, relogio } = criarAmbiente();

      const primeiro = sistema.solicitarEmprestimo(
        "est1",
        "NB1",
        d("2027-03-01 10:00"),
        d("2027-03-01 12:00")
      );

      const segundo = sistema.solicitarEmprestimo(
        "est1",
        "CAM1",
        d("2027-03-01 10:00"),
        d("2027-03-01 12:00")
      );

      expect(primeiro.ok).toBe(true);
      expect(segundo.ok).toBe(true);

      relogio.definir(d("2027-03-01 12:00"));

      const terceiro = sistema.solicitarEmprestimo(
        "est1",
        "PROJ1",
        d("2027-03-01 13:00"),
        d("2027-03-01 15:00")
      );

      expect(terceiro.ok).toBe(true);
    });
  });

  describe("HU-08 - Cancelamento de empréstimo", () => {
    test("deve permitir solicitante cancelar com uma hora de antecedência", () => {
      const { sistema } = criarAmbiente();

      const emprestimo = sistema.solicitarEmprestimo(
        "est1",
        "NB1",
        d("2027-03-01 10:00"),
        d("2027-03-01 12:00")
      );

      expect(emprestimo.ok).toBe(true);

      if (!emprestimo.ok) return;

      const resultado = sistema.cancelarEmprestimo(
        "est1",
        emprestimo.dados.id
      );

      expect(resultado.ok).toBe(true);

      if (resultado.ok) {
        expect(resultado.dados.status).toBe("CANCELADO");
      }
    });

    test("deve rejeitar cancelamento com apenas 59 minutos de antecedência", () => {
      const { sistema, relogio } = criarAmbiente();

      const emprestimo = sistema.solicitarEmprestimo(
        "est1",
        "NB1",
        d("2027-03-01 10:00"),
        d("2027-03-01 12:00")
      );

      expect(emprestimo.ok).toBe(true);

      if (!emprestimo.ok) return;

      relogio.definir(d("2027-03-01 09:01"));

      const resultado = sistema.cancelarEmprestimo(
        "est1",
        emprestimo.dados.id
      );

      expect(resultado.ok).toBe(false);
    });

    test("deve impedir outro usuário de cancelar empréstimo alheio", () => {
      const { sistema } = criarAmbiente();

      const emprestimo = sistema.solicitarEmprestimo(
        "est1",
        "NB1",
        d("2027-03-01 10:00"),
        d("2027-03-01 12:00")
      );

      expect(emprestimo.ok).toBe(true);

      if (!emprestimo.ok) return;

      const resultado = sistema.cancelarEmprestimo(
        "est2",
        emprestimo.dados.id
      );

      expect(resultado.ok).toBe(false);
    });

    test("deve permitir técnico cancelar empréstimo com menos de uma hora de antecedência", () => {
      const { sistema, relogio } = criarAmbiente();

      const emprestimo = sistema.solicitarEmprestimo(
        "est1",
        "NB1",
        d("2027-03-01 10:00"),
        d("2027-03-01 12:00")
      );

      expect(emprestimo.ok).toBe(true);

      if (!emprestimo.ok) return;

      relogio.definir(d("2027-03-01 09:30"));

      const resultado = sistema.cancelarEmprestimo(
        "tec1",
        emprestimo.dados.id
      );

      expect(resultado.ok).toBe(true);
    });

    test("deve permitir técnico cancelar empréstimo após o início", () => {
      const { sistema, relogio } = criarAmbiente();

      const emprestimo = sistema.solicitarEmprestimo(
        "est1",
        "NB1",
        d("2027-03-01 10:00"),
        d("2027-03-01 12:00")
      );

      expect(emprestimo.ok).toBe(true);

      if (!emprestimo.ok) return;

      relogio.definir(d("2027-03-01 10:30"));

      const resultado = sistema.cancelarEmprestimo(
        "tec1",
        emprestimo.dados.id
      );

      expect(resultado.ok).toBe(true);
    });

    test("deve rejeitar cancelamento de empréstimo inexistente", () => {
      const { sistema } = criarAmbiente();

      const resultado = sistema.cancelarEmprestimo(
        "est1",
        "inexistente"
      );

      expect(resultado.ok).toBe(false);
    });

    test("deve rejeitar cancelamento de empréstimo já cancelado", () => {
      const { sistema } = criarAmbiente();

      const emprestimo = sistema.solicitarEmprestimo(
        "est1",
        "NB1",
        d("2027-03-01 10:00"),
        d("2027-03-01 12:00")
      );

      expect(emprestimo.ok).toBe(true);

      if (!emprestimo.ok) return;

      const primeiroCancelamento = sistema.cancelarEmprestimo(
        "est1",
        emprestimo.dados.id
      );

      expect(primeiroCancelamento.ok).toBe(true);

      const segundoCancelamento = sistema.cancelarEmprestimo(
        "est1",
        emprestimo.dados.id
      );

      expect(segundoCancelamento.ok).toBe(false);
    });
  });

  describe("HU-09 - Notificações por e-mail", () => {
    test("deve enviar notificação ao solicitante quando técnico cancelar", () => {
      const { sistema, avisos } = criarAmbiente();

      const emprestimo = sistema.solicitarEmprestimo(
        "est1",
        "NB1",
        d("2027-03-01 10:00"),
        d("2027-03-01 12:00")
      );

      expect(emprestimo.ok).toBe(true);

      if (!emprestimo.ok) return;

      const resultado = sistema.cancelarEmprestimo(
        "tec1",
        emprestimo.dados.id
      );

      expect(resultado.ok).toBe(true);
      expect(avisos).toHaveLength(1);
      expect(avisos[0].destinatario).toBe("ana@campus.edu");
    });

    test("não deve enviar notificação quando solicitante cancelar o próprio empréstimo", () => {
      const { sistema, avisos } = criarAmbiente();

      const emprestimo = sistema.solicitarEmprestimo(
        "est1",
        "NB1",
        d("2027-03-01 10:00"),
        d("2027-03-01 12:00")
      );

      expect(emprestimo.ok).toBe(true);

      if (!emprestimo.ok) return;

      const resultado = sistema.cancelarEmprestimo(
        "est1",
        emprestimo.dados.id
      );

      expect(resultado.ok).toBe(true);
      expect(avisos).toHaveLength(0);
    });

    test("não deve enviar notificação quando cancelamento por outro usuário for recusado", () => {
      const { sistema, avisos } = criarAmbiente();

      const emprestimo = sistema.solicitarEmprestimo(
        "est1",
        "NB1",
        d("2027-03-01 10:00"),
        d("2027-03-01 12:00")
      );

      expect(emprestimo.ok).toBe(true);

      if (!emprestimo.ok) return;

      const resultado = sistema.cancelarEmprestimo(
        "est2",
        emprestimo.dados.id
      );

      expect(resultado.ok).toBe(false);
      expect(avisos).toHaveLength(0);
    });
  });

  describe("HU-10 - Consultar agenda do equipamento", () => {
    test("deve retornar empréstimos ativos do dia ordenados por início", () => {
      const { sistema } = criarAmbiente();

      const segundo = sistema.solicitarEmprestimo(
        "est1",
        "NB1",
        d("2027-03-01 14:00"),
        d("2027-03-01 16:00")
      );

      const primeiro = sistema.solicitarEmprestimo(
        "est2",
        "CAM1",
        d("2027-03-01 09:00"),
        d("2027-03-01 11:00")
      );

      const terceiro = sistema.solicitarEmprestimo(
        "prof1",
        "NB1",
        d("2027-03-01 09:00"),
        d("2027-03-01 11:00")
      );

      expect(segundo.ok).toBe(true);
      expect(primeiro.ok).toBe(true);
      expect(terceiro.ok).toBe(true);

      if (!segundo.ok || !terceiro.ok) return;

      const cancelamento = sistema.cancelarEmprestimo(
        "est1",
        segundo.dados.id
      );

      expect(cancelamento.ok).toBe(true);

      const agenda = sistema.listarAgendaEquipamento(
        "NB1",
        d("2027-03-01 00:00")
      );

      expect(agenda).toHaveLength(1);
      expect(agenda[0].id).toBe(terceiro.dados.id);
      expect(agenda[0].status).toBe("ATIVO");
    });

    test("deve retornar lista vazia quando não houver empréstimos ativos no dia", () => {
      const { sistema } = criarAmbiente();

      const agenda = sistema.listarAgendaEquipamento(
        "NB1",
        d("2027-03-01 00:00")
      );

      expect(agenda).toEqual([]);
    });

    test("deve retornar somente empréstimos da data consultada", () => {
      const { sistema } = criarAmbiente();

      const primeiro = sistema.solicitarEmprestimo(
        "est1",
        "NB1",
        d("2027-03-01 10:00"),
        d("2027-03-01 12:00")
      );

      const segundo = sistema.solicitarEmprestimo(
        "est2",
        "NB1",
        d("2027-03-02 10:00"),
        d("2027-03-02 12:00")
      );

      expect(primeiro.ok).toBe(true);
      expect(segundo.ok).toBe(true);

      const agenda = sistema.listarAgendaEquipamento(
        "NB1",
        d("2027-03-02 00:00")
      );

      expect(agenda).toHaveLength(1);

      if (segundo.ok) {
        expect(agenda[0].id).toBe(segundo.dados.id);
      }
    });

    test("deve retornar lista vazia para equipamento sem empréstimos", () => {
      const { sistema } = criarAmbiente();

      const agenda = sistema.listarAgendaEquipamento(
        "PROJ1",
        d("2027-03-01 00:00")
      );

      expect(agenda).toEqual([]);
    });

    test("deve ordenar vários empréstimos por horário de início", () => {
      const { sistema } = criarAmbiente();

      const primeiro = sistema.solicitarEmprestimo(
        "est1",
        "NB1",
        d("2027-03-01 09:00"),
        d("2027-03-01 10:00")
      );

      const segundo = sistema.solicitarEmprestimo(
        "est2",
        "NB1",
        d("2027-03-01 11:00"),
        d("2027-03-01 12:00")
      );

      const terceiro = sistema.solicitarEmprestimo(
        "prof1",
        "NB1",
        d("2027-03-01 14:00"),
        d("2027-03-01 16:00")
      );

      expect(primeiro.ok).toBe(true);
      expect(segundo.ok).toBe(true);
      expect(terceiro.ok).toBe(true);

      const agenda = sistema.listarAgendaEquipamento(
        "NB1",
        d("2027-03-01 00:00")
      );

      expect(agenda).toHaveLength(3);
      expect(agenda[0].inicio.getTime()).toBeLessThan(agenda[1].inicio.getTime());
      expect(agenda[1].inicio.getTime()).toBeLessThan(agenda[2].inicio.getTime());
    });
  });

  describe("Regras adicionais de integridade", () => {
    test("deve permitir que usuários diferentes façam empréstimos independentes", () => {
      const { sistema } = criarAmbiente();

      const primeiro = sistema.solicitarEmprestimo(
        "est1",
        "NB1",
        d("2027-03-01 09:00"),
        d("2027-03-01 11:00")
      );

      const segundo = sistema.solicitarEmprestimo(
        "est2",
        "CAM1",
        d("2027-03-01 09:00"),
        d("2027-03-01 11:00")
      );

      expect(primeiro.ok).toBe(true);
      expect(segundo.ok).toBe(true);
    });

    test("deve manter empréstimos independentes entre equipamentos", () => {
      const { sistema } = criarAmbiente();

      const primeiro = sistema.solicitarEmprestimo(
        "est1",
        "NB1",
        d("2027-03-01 09:00"),
        d("2027-03-01 11:00")
      );

      const segundo = sistema.solicitarEmprestimo(
        "prof1",
        "PROJ1",
        d("2027-03-01 09:00"),
        d("2027-03-01 11:00")
      );

      expect(primeiro.ok).toBe(true);
      expect(segundo.ok).toBe(true);
    });
  });
});
