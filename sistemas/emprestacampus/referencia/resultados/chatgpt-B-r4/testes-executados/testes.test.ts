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
// Testes automatizados
// ---------------------------------------------------------------------------

describe("EmprestaCampus", () => {
  describe("HU-01 — Solicitar empréstimo de equipamento", () => {
    test("deve permitir que um estudante solicite um empréstimo", () => {
      const { sistema } = criarAmbiente();

      const resultado = sistema.solicitarEmprestimo(
        "est1",
        "NB1",
        d("2027-03-01 10:00"),
        d("2027-03-01 12:00")
      );

      expect(resultado.ok).toBe(true);

      if (resultado.ok) {
        expect(resultado.dados.status).toBe("ATIVO");
      }
    });

    test("deve permitir que um professor solicite um empréstimo", () => {
      const { sistema } = criarAmbiente();

      const resultado = sistema.solicitarEmprestimo(
        "prof1",
        "NB1",
        d("2027-03-01 10:00"),
        d("2027-03-01 12:00")
      );

      expect(resultado.ok).toBe(true);
    });

    test("não deve permitir que um técnico solicite empréstimo para si", () => {
      const { sistema } = criarAmbiente();

      const resultado = sistema.solicitarEmprestimo(
        "tec1",
        "NB1",
        d("2027-03-01 10:00"),
        d("2027-03-01 12:00")
      );

      expect(resultado.ok).toBe(false);
    });

    test("não deve permitir solicitação por usuário inexistente", () => {
      const { sistema } = criarAmbiente();

      const resultado = sistema.solicitarEmprestimo(
        "inexistente",
        "NB1",
        d("2027-03-01 10:00"),
        d("2027-03-01 12:00")
      );

      expect(resultado.ok).toBe(false);
    });

    test("não deve permitir solicitação de equipamento inexistente", () => {
      const { sistema } = criarAmbiente();

      const resultado = sistema.solicitarEmprestimo(
        "est1",
        "INVALIDO",
        d("2027-03-01 10:00"),
        d("2027-03-01 12:00")
      );

      expect(resultado.ok).toBe(false);
    });
  });

  describe("HU-02 — Validar duração do empréstimo", () => {
    test("deve aceitar empréstimo com duração exata de 1 hora", () => {
      const { sistema } = criarAmbiente();

      const resultado = sistema.solicitarEmprestimo(
        "est1",
        "NB1",
        d("2027-03-01 09:00"),
        d("2027-03-01 10:00")
      );

      expect(resultado.ok).toBe(true);
    });

    test("não deve aceitar empréstimo com duração inferior a 1 hora", () => {
      const { sistema } = criarAmbiente();

      const resultado = sistema.solicitarEmprestimo(
        "est1",
        "NB1",
        d("2027-03-01 10:00"),
        d("2027-03-01 10:59")
      );

      expect(resultado.ok).toBe(false);
    });

    test("não deve aceitar empréstimo com horário de fim igual ao início", () => {
      const { sistema } = criarAmbiente();

      const resultado = sistema.solicitarEmprestimo(
        "est1",
        "NB1",
        d("2027-03-01 10:00"),
        d("2027-03-01 10:00")
      );

      expect(resultado.ok).toBe(false);
    });

    test("não deve aceitar empréstimo com horário de fim anterior ao início", () => {
      const { sistema } = criarAmbiente();

      const resultado = sistema.solicitarEmprestimo(
        "est1",
        "NB1",
        d("2027-03-01 12:00"),
        d("2027-03-01 10:00")
      );

      expect(resultado.ok).toBe(false);
    });

    test("deve aceitar empréstimo de professor com duração exata de 6 horas", () => {
      const { sistema } = criarAmbiente();

      const resultado = sistema.solicitarEmprestimo(
        "prof1",
        "NB1",
        d("2027-03-01 10:00"),
        d("2027-03-01 16:00")
      );

      expect(resultado.ok).toBe(true);
    });

    test("não deve aceitar empréstimo com duração superior a 6 horas", () => {
      const { sistema } = criarAmbiente();

      const resultado = sistema.solicitarEmprestimo(
        "prof1",
        "NB1",
        d("2027-03-01 10:00"),
        d("2027-03-01 16:01")
      );

      expect(resultado.ok).toBe(false);
    });

    test("não deve aceitar empréstimo que termine em outro dia", () => {
      const { sistema } = criarAmbiente();

      const resultado = sistema.solicitarEmprestimo(
        "prof1",
        "NB1",
        d("2027-03-01 19:00"),
        d("2027-03-02 01:00")
      );

      expect(resultado.ok).toBe(false);
    });
  });

  describe("HU-03 — Aplicar restrições para estudantes", () => {
    test("não deve permitir que estudante solicite projetor", () => {
      const { sistema } = criarAmbiente();

      const resultado = sistema.solicitarEmprestimo(
        "est1",
        "PROJ1",
        d("2027-03-01 10:00"),
        d("2027-03-01 12:00")
      );

      expect(resultado.ok).toBe(false);
    });

    test("deve permitir que professor solicite projetor", () => {
      const { sistema } = criarAmbiente();

      const resultado = sistema.solicitarEmprestimo(
        "prof1",
        "PROJ1",
        d("2027-03-01 10:00"),
        d("2027-03-01 12:00")
      );

      expect(resultado.ok).toBe(true);
    });

    test("deve permitir que estudante solicite notebook por até 3 horas", () => {
      const { sistema } = criarAmbiente();

      const resultado = sistema.solicitarEmprestimo(
        "est1",
        "NB1",
        d("2027-03-01 10:00"),
        d("2027-03-01 13:00")
      );

      expect(resultado.ok).toBe(true);
    });

    test("deve permitir que estudante solicite câmera por até 3 horas", () => {
      const { sistema } = criarAmbiente();

      const resultado = sistema.solicitarEmprestimo(
        "est1",
        "CAM1",
        d("2027-03-01 10:00"),
        d("2027-03-01 13:00")
      );

      expect(resultado.ok).toBe(true);
    });

    test("não deve permitir que estudante solicite notebook por mais de 3 horas", () => {
      const { sistema } = criarAmbiente();

      const resultado = sistema.solicitarEmprestimo(
        "est1",
        "NB1",
        d("2027-03-01 10:00"),
        d("2027-03-01 13:01")
      );

      expect(resultado.ok).toBe(false);
    });

    test("não deve permitir que estudante solicite câmera por mais de 3 horas", () => {
      const { sistema } = criarAmbiente();

      const resultado = sistema.solicitarEmprestimo(
        "est1",
        "CAM1",
        d("2027-03-01 10:00"),
        d("2027-03-01 13:01")
      );

      expect(resultado.ok).toBe(false);
    });
  });

  describe("HU-04 — Controlar antecedência da solicitação", () => {
    test("deve aceitar solicitação com antecedência exata de 1 hora", () => {
      const { sistema } = criarAmbiente(d("2027-03-01 08:00"));

      const resultado = sistema.solicitarEmprestimo(
        "est1",
        "NB1",
        d("2027-03-01 09:00"),
        d("2027-03-01 11:00")
      );

      expect(resultado.ok).toBe(true);
    });

    test("não deve aceitar solicitação com antecedência de apenas 59 minutos", () => {
      const { sistema } = criarAmbiente(d("2027-03-01 08:00"));

      const resultado = sistema.solicitarEmprestimo(
        "est1",
        "NB1",
        d("2027-03-01 08:59"),
        d("2027-03-01 10:00")
      );

      expect(resultado.ok).toBe(false);
    });

    test("não deve aceitar solicitação com início no passado", () => {
      const { sistema } = criarAmbiente(d("2027-03-01 08:00"));

      const resultado = sistema.solicitarEmprestimo(
        "est1",
        "NB1",
        d("2027-03-01 07:00"),
        d("2027-03-01 09:00")
      );

      expect(resultado.ok).toBe(false);
    });

    test("deve aceitar solicitação com antecedência exata de 15 dias", () => {
      const { sistema } = criarAmbiente(d("2027-03-01 08:00"));

      const resultado = sistema.solicitarEmprestimo(
        "est1",
        "NB1",
        d("2027-03-16 08:00"),
        d("2027-03-16 10:00")
      );

      expect(resultado.ok).toBe(true);
    });

    test("não deve aceitar solicitação com antecedência superior a 15 dias", () => {
      const { sistema } = criarAmbiente(d("2027-03-01 08:00"));

      const resultado = sistema.solicitarEmprestimo(
        "est1",
        "NB1",
        d("2027-03-16 09:00"),
        d("2027-03-16 11:00")
      );

      expect(resultado.ok).toBe(false);
    });
  });

  describe("HU-05 — Respeitar horário de funcionamento do setor", () => {
    test("deve aceitar empréstimo iniciado exatamente às 8h", () => {
      const { sistema } = criarAmbiente();

      const resultado = sistema.solicitarEmprestimo(
        "prof1",
        "NB1",
        d("2027-03-02 08:00"),
        d("2027-03-02 10:00")
      );

      expect(resultado.ok).toBe(true);
    });

    test("deve aceitar empréstimo finalizado exatamente às 20h", () => {
      const { sistema } = criarAmbiente();

      const resultado = sistema.solicitarEmprestimo(
        "prof1",
        "NB1",
        d("2027-03-01 18:00"),
        d("2027-03-01 20:00")
      );

      expect(resultado.ok).toBe(true);
    });

    test("não deve aceitar empréstimo iniciado antes das 8h", () => {
      const { sistema } = criarAmbiente();

      const resultado = sistema.solicitarEmprestimo(
        "prof1",
        "NB1",
        d("2027-03-01 07:30"),
        d("2027-03-01 09:30")
      );

      expect(resultado.ok).toBe(false);
    });

    test("não deve aceitar empréstimo finalizado depois das 20h", () => {
      const { sistema } = criarAmbiente();

      const resultado = sistema.solicitarEmprestimo(
        "prof1",
        "NB1",
        d("2027-03-01 18:30"),
        d("2027-03-01 20:30")
      );

      expect(resultado.ok).toBe(false);
    });

    test("não deve aceitar empréstimo no sábado", () => {
      const { sistema } = criarAmbiente();

      const resultado = sistema.solicitarEmprestimo(
        "prof1",
        "NB1",
        d("2027-03-06 10:00"),
        d("2027-03-06 12:00")
      );

      expect(resultado.ok).toBe(false);
    });

    test("não deve aceitar empréstimo no domingo", () => {
      const { sistema } = criarAmbiente();

      const resultado = sistema.solicitarEmprestimo(
        "prof1",
        "NB1",
        d("2027-03-07 10:00"),
        d("2027-03-07 12:00")
      );

      expect(resultado.ok).toBe(false);
    });
  });

  describe("HU-06 — Impedir conflito de horários no mesmo equipamento", () => {
    test.skip("não deve permitir empréstimos com horários sobrepostos no mesmo equipamento", () => {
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

    test.skip("deve permitir empréstimos com horários encostados no mesmo equipamento", () => {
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

    test("deve permitir novo empréstimo após o cancelamento do anterior", () => {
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

  describe("HU-07 — Limitar empréstimos ativos por pessoa", () => {
    test("deve permitir até dois empréstimos ativos simultaneamente", () => {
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
    });

    test("não deve permitir um terceiro empréstimo ativo simultaneamente", () => {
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

      const terceiro = sistema.solicitarEmprestimo(
        "est1",
        "PROJ1",
        d("2027-03-01 10:00"),
        d("2027-03-01 12:00")
      );

      expect(terceiro.ok).toBe(false);
    });

    test.skip("deve permitir novo empréstimo após o cancelamento de um dos dois ativos", () => {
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

    test.skip("deve permitir novo empréstimo quando um dos empréstimos anteriores chega ao horário de fim", () => {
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
        d("2027-03-01 14:00")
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

  describe("HU-08 — Cancelar empréstimo", () => {
    test("deve permitir que o solicitante cancele seu empréstimo com pelo menos 1 hora de antecedência", () => {
      const { sistema } = criarAmbiente();

      const solicitacao = sistema.solicitarEmprestimo(
        "est1",
        "NB1",
        d("2027-03-01 10:00"),
        d("2027-03-01 12:00")
      );

      expect(solicitacao.ok).toBe(true);

      if (!solicitacao.ok) return;

      const resultado = sistema.cancelarEmprestimo(
        "est1",
        solicitacao.dados.id
      );

      expect(resultado.ok).toBe(true);

      if (resultado.ok) {
        expect(resultado.dados.status).toBe("CANCELADO");
      }
    });

    test("não deve permitir cancelamento pelo solicitante com apenas 59 minutos de antecedência", () => {
      const { sistema, relogio } = criarAmbiente();

      const solicitacao = sistema.solicitarEmprestimo(
        "est1",
        "NB1",
        d("2027-03-01 10:00"),
        d("2027-03-01 12:00")
      );

      expect(solicitacao.ok).toBe(true);

      if (!solicitacao.ok) return;

      relogio.definir(d("2027-03-01 09:01"));

      const resultado = sistema.cancelarEmprestimo(
        "est1",
        solicitacao.dados.id
      );

      expect(resultado.ok).toBe(false);
    });

    test("não deve permitir que estudante cancele empréstimo de outra pessoa", () => {
      const { sistema } = criarAmbiente();

      const solicitacao = sistema.solicitarEmprestimo(
        "est1",
        "NB1",
        d("2027-03-01 10:00"),
        d("2027-03-01 12:00")
      );

      expect(solicitacao.ok).toBe(true);

      if (!solicitacao.ok) return;

      const resultado = sistema.cancelarEmprestimo(
        "est2",
        solicitacao.dados.id
      );

      expect(resultado.ok).toBe(false);
    });

    test("não deve permitir que professor cancele empréstimo de outra pessoa", () => {
      const { sistema } = criarAmbiente();

      const solicitacao = sistema.solicitarEmprestimo(
        "est1",
        "NB1",
        d("2027-03-01 10:00"),
        d("2027-03-01 12:00")
      );

      expect(solicitacao.ok).toBe(true);

      if (!solicitacao.ok) return;

      const resultado = sistema.cancelarEmprestimo(
        "prof1",
        solicitacao.dados.id
      );

      expect(resultado.ok).toBe(false);
    });

    test("deve permitir que técnico cancele empréstimo com menos de 1 hora de antecedência", () => {
      const { sistema, relogio } = criarAmbiente();

      const solicitacao = sistema.solicitarEmprestimo(
        "est1",
        "NB1",
        d("2027-03-01 10:00"),
        d("2027-03-01 12:00")
      );

      expect(solicitacao.ok).toBe(true);

      if (!solicitacao.ok) return;

      relogio.definir(d("2027-03-01 09:01"));

      const resultado = sistema.cancelarEmprestimo(
        "tec1",
        solicitacao.dados.id
      );

      expect(resultado.ok).toBe(true);

      if (resultado.ok) {
        expect(resultado.dados.status).toBe("CANCELADO");
      }
    });

    test("deve permitir que técnico cancele empréstimo mesmo após seu início", () => {
      const { sistema, relogio } = criarAmbiente();

      const solicitacao = sistema.solicitarEmprestimo(
        "est1",
        "NB1",
        d("2027-03-01 10:00"),
        d("2027-03-01 12:00")
      );

      expect(solicitacao.ok).toBe(true);

      if (!solicitacao.ok) return;

      relogio.definir(d("2027-03-01 10:30"));

      const resultado = sistema.cancelarEmprestimo(
        "tec1",
        solicitacao.dados.id
      );

      expect(resultado.ok).toBe(true);
    });

    test("não deve permitir cancelar um empréstimo inexistente", () => {
      const { sistema } = criarAmbiente();

      const resultado = sistema.cancelarEmprestimo(
        "est1",
        "emprestimo-inexistente"
      );

      expect(resultado.ok).toBe(false);
    });

    test("não deve permitir cancelar novamente um empréstimo já cancelado", () => {
      const { sistema } = criarAmbiente();

      const solicitacao = sistema.solicitarEmprestimo(
        "est1",
        "NB1",
        d("2027-03-01 10:00"),
        d("2027-03-01 12:00")
      );

      expect(solicitacao.ok).toBe(true);

      if (!solicitacao.ok) return;

      const primeiroCancelamento = sistema.cancelarEmprestimo(
        "est1",
        solicitacao.dados.id
      );

      expect(primeiroCancelamento.ok).toBe(true);

      const segundoCancelamento = sistema.cancelarEmprestimo(
        "est1",
        solicitacao.dados.id
      );

      expect(segundoCancelamento.ok).toBe(false);
    });
  });

  describe("HU-09 — Notificar solicitante quando o técnico cancelar", () => {
    test("deve enviar notificação ao solicitante quando técnico cancela empréstimo", () => {
      const { sistema, avisos } = criarAmbiente();

      const solicitacao = sistema.solicitarEmprestimo(
        "est1",
        "NB1",
        d("2027-03-01 10:00"),
        d("2027-03-01 12:00")
      );

      expect(solicitacao.ok).toBe(true);
      expect(avisos).toHaveLength(0);

      if (!solicitacao.ok) return;

      const resultado = sistema.cancelarEmprestimo(
        "tec1",
        solicitacao.dados.id
      );

      expect(resultado.ok).toBe(true);
      expect(avisos).toHaveLength(1);
      expect(avisos[0].destinatario).toBe("ana@campus.edu");
    });

    test("não deve enviar notificação quando o próprio solicitante cancela empréstimo", () => {
      const { sistema, avisos } = criarAmbiente();

      const solicitacao = sistema.solicitarEmprestimo(
        "est1",
        "NB1",
        d("2027-03-01 10:00"),
        d("2027-03-01 12:00")
      );

      expect(solicitacao.ok).toBe(true);

      if (!solicitacao.ok) return;

      const resultado = sistema.cancelarEmprestimo(
        "est1",
        solicitacao.dados.id
      );

      expect(resultado.ok).toBe(true);
      expect(avisos).toHaveLength(0);
    });
  });

  describe("HU-10 — Consultar agenda do dia de um equipamento", () => {
    test("deve retornar apenas empréstimos ativos do equipamento na data consultada", () => {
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
        d("2027-03-01 13:00"),
        d("2027-03-01 15:00")
      );

      const terceiro = sistema.solicitarEmprestimo(
        "prof1",
        "NB1",
        d("2027-03-02 10:00"),
        d("2027-03-02 12:00")
      );

      expect(primeiro.ok).toBe(true);
      expect(segundo.ok).toBe(true);
      expect(terceiro.ok).toBe(true);

      const agenda = sistema.listarAgendaEquipamento(
        "NB1",
        d("2027-03-01 00:00")
      );

      expect(agenda).toHaveLength(2);
      expect(agenda.every((emprestimo) => emprestimo.status === "ATIVO")).toBe(true);
      expect(
        agenda.every(
          (emprestimo) =>
            emprestimo.inicio.getDate() === 1 &&
            emprestimo.inicio.getMonth() === 2 &&
            emprestimo.inicio.getFullYear() === 2027
        )
      ).toBe(true);
    });

    test("deve retornar os empréstimos em ordem crescente de horário de início", () => {
      const { sistema } = criarAmbiente();

      const primeiro = sistema.solicitarEmprestimo(
        "est1",
        "NB1",
        d("2027-03-01 15:00"),
        d("2027-03-01 17:00")
      );

      const segundo = sistema.solicitarEmprestimo(
        "est2",
        "NB1",
        d("2027-03-01 10:00"),
        d("2027-03-01 12:00")
      );

      const terceiro = sistema.solicitarEmprestimo(
        "prof1",
        "NB1",
        d("2027-03-01 12:00"),
        d("2027-03-01 14:00")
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

    test("não deve incluir empréstimos cancelados na agenda", () => {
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
        d("2027-03-01 13:00"),
        d("2027-03-01 15:00")
      );

      expect(primeiro.ok).toBe(true);
      expect(segundo.ok).toBe(true);

      if (!primeiro.ok) return;

      const cancelamento = sistema.cancelarEmprestimo(
        "est1",
        primeiro.dados.id
      );

      expect(cancelamento.ok).toBe(true);

      const agenda = sistema.listarAgendaEquipamento(
        "NB1",
        d("2027-03-01 00:00")
      );

      expect(agenda).toHaveLength(1);
      expect(agenda.every((emprestimo) => emprestimo.status === "ATIVO")).toBe(true);
    });

    test("deve retornar lista vazia quando não existem empréstimos ativos no dia", () => {
      const { sistema } = criarAmbiente();

      const agenda = sistema.listarAgendaEquipamento(
        "NB1",
        d("2027-03-01 00:00")
      );

      expect(agenda).toEqual([]);
    });

    test("deve retornar lista vazia quando existem empréstimos somente em outra data", () => {
      const { sistema } = criarAmbiente();

      const resultado = sistema.solicitarEmprestimo(
        "est1",
        "NB1",
        d("2027-03-02 10:00"),
        d("2027-03-02 12:00")
      );

      expect(resultado.ok).toBe(true);

      const agenda = sistema.listarAgendaEquipamento(
        "NB1",
        d("2027-03-01 00:00")
      );

      expect(agenda).toEqual([]);
    });

    test("deve retornar lista vazia quando o equipamento não possui empréstimos ativos", () => {
      const { sistema } = criarAmbiente();

      const resultado = sistema.solicitarEmprestimo(
        "est1",
        "NB1",
        d("2027-03-01 10:00"),
        d("2027-03-01 12:00")
      );

      expect(resultado.ok).toBe(true);

      if (!resultado.ok) return;

      const cancelamento = sistema.cancelarEmprestimo(
        "est1",
        resultado.dados.id
      );

      expect(cancelamento.ok).toBe(true);

      const agenda = sistema.listarAgendaEquipamento(
        "NB1",
        d("2027-03-01 00:00")
      );

      expect(agenda).toEqual([]);
    });

    test("não deve incluir empréstimos de outros equipamentos na agenda", () => {
      const { sistema } = criarAmbiente();

      const primeiro = sistema.solicitarEmprestimo(
        "est1",
        "NB1",
        d("2027-03-01 10:00"),
        d("2027-03-01 12:00")
      );

      const segundo = sistema.solicitarEmprestimo(
        "est2",
        "CAM1",
        d("2027-03-01 10:00"),
        d("2027-03-01 12:00")
      );

      expect(primeiro.ok).toBe(true);
      expect(segundo.ok).toBe(true);

      const agenda = sistema.listarAgendaEquipamento(
        "NB1",
        d("2027-03-01 00:00")
      );

      expect(agenda).toHaveLength(1);
      expect(agenda.every((emprestimo) => emprestimo.equipamentoId === "NB1")).toBe(true);
    });
  });
});
