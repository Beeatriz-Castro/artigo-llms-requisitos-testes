
import { SistemaEmprestaCampus } from "../src/sistema-emprestacampus";
import { Equipamento, Notificador, Relogio, Usuario, Emprestimo } from "../src/tipos";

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
// Funções auxiliares
// ---------------------------------------------------------------------------

function solicitar(
  sistema: SistemaEmprestaCampus,
  usuarioId = "est1",
  equipamentoId = "NB1",
  inicio = "2027-03-01 10:00",
  fim = "2027-03-01 12:00"
) {
  return sistema.solicitarEmprestimo(
    usuarioId,
    equipamentoId,
    d(inicio),
    d(fim)
  );
}

function obterEmprestimo(resultado: ReturnType<typeof solicitar>): Emprestimo {
  if (!resultado.ok) {
    throw new Error("Não foi possível obter o empréstimo.");
  }
  return resultado.dados;
}

// ---------------------------------------------------------------------------
// Testes automatizados
// ---------------------------------------------------------------------------

describe("EmprestaCampus", () => {
  // -------------------------------------------------------------------------
  // HU-01 - Solicitar empréstimo de equipamento
  // -------------------------------------------------------------------------

  describe("HU-01 - Solicitação de empréstimos", () => {
    test("deve permitir que um estudante solicite um empréstimo", () => {
      const { sistema } = criarAmbiente();

      const resultado = solicitar(sistema, "est1");

      expect(resultado.ok).toBe(true);

      if (resultado.ok) {
        expect(resultado.dados.status).toBe("ATIVO");
        expect(resultado.dados.usuarioId).toBe("est1");
        expect(resultado.dados.equipamentoId).toBe("NB1");
      }
    });

    test("deve permitir que um professor solicite um empréstimo", () => {
      const { sistema } = criarAmbiente();

      const resultado = solicitar(sistema, "prof1", "NB1");

      expect(resultado.ok).toBe(true);

      if (resultado.ok) {
        expect(resultado.dados.status).toBe("ATIVO");
      }
    });

    test("deve recusar a solicitação de empréstimo por um técnico", () => {
      const { sistema } = criarAmbiente();

      const resultado = solicitar(sistema, "tec1");

      expect(resultado.ok).toBe(false);
    });

    test("deve recusar a solicitação de usuário inexistente", () => {
      const { sistema } = criarAmbiente();

      const resultado = solicitar(sistema, "usuario-inexistente");

      expect(resultado.ok).toBe(false);
    });

    test("deve recusar a solicitação de equipamento inexistente", () => {
      const { sistema } = criarAmbiente();

      const resultado = solicitar(sistema, "est1", "EQUIPAMENTO-INEXISTENTE");

      expect(resultado.ok).toBe(false);
    });
  });

  // -------------------------------------------------------------------------
  // HU-02 - Validar duração do empréstimo
  // -------------------------------------------------------------------------

  describe("HU-02 - Duração dos empréstimos", () => {
    test("deve aceitar empréstimo com duração exata de uma hora", () => {
      const { sistema } = criarAmbiente();

      const resultado = solicitar(
        sistema,
        "est1",
        "NB1",
        "2027-03-01 10:00",
        "2027-03-01 11:00"
      );

      expect(resultado.ok).toBe(true);
    });

    test("deve recusar empréstimo com duração inferior a uma hora", () => {
      const { sistema } = criarAmbiente();

      const resultado = solicitar(
        sistema,
        "est1",
        "NB1",
        "2027-03-01 10:00",
        "2027-03-01 10:59"
      );

      expect(resultado.ok).toBe(false);
    });

    test("deve recusar empréstimo cujo horário de fim seja igual ao início", () => {
      const { sistema } = criarAmbiente();

      const resultado = solicitar(
        sistema,
        "est1",
        "NB1",
        "2027-03-01 10:00",
        "2027-03-01 10:00"
      );

      expect(resultado.ok).toBe(false);
    });

    test("deve recusar empréstimo cujo horário de fim seja anterior ao início", () => {
      const { sistema } = criarAmbiente();

      const resultado = solicitar(
        sistema,
        "est1",
        "NB1",
        "2027-03-01 12:00",
        "2027-03-01 10:00"
      );

      expect(resultado.ok).toBe(false);
    });

    test("deve aceitar empréstimo de professor com duração exata de seis horas", () => {
      const { sistema } = criarAmbiente();

      const resultado = solicitar(
        sistema,
        "prof1",
        "PROJ1",
        "2027-03-01 10:00",
        "2027-03-01 16:00"
      );

      expect(resultado.ok).toBe(true);
    });

    test("deve recusar empréstimo com duração superior a seis horas", () => {
      const { sistema } = criarAmbiente();

      const resultado = solicitar(
        sistema,
        "prof1",
        "PROJ1",
        "2027-03-01 10:00",
        "2027-03-01 16:01"
      );

      expect(resultado.ok).toBe(false);
    });

    test("deve recusar empréstimo que termine em outro dia", () => {
      const { sistema } = criarAmbiente();

      const resultado = solicitar(
        sistema,
        "prof1",
        "NB1",
        "2027-03-01 19:00",
        "2027-03-02 01:00"
      );

      expect(resultado.ok).toBe(false);
    });
  });

  // -------------------------------------------------------------------------
  // HU-03 - Aplicar restrições para estudantes
  // -------------------------------------------------------------------------

  describe("HU-03 - Restrições para estudantes", () => {
    test("deve recusar empréstimo de projetor solicitado por estudante", () => {
      const { sistema } = criarAmbiente();

      const resultado = solicitar(
        sistema,
        "est1",
        "PROJ1",
        "2027-03-01 10:00",
        "2027-03-01 12:00"
      );

      expect(resultado.ok).toBe(false);
    });

    test("deve permitir empréstimo de projetor solicitado por professor", () => {
      const { sistema } = criarAmbiente();

      const resultado = solicitar(
        sistema,
        "prof1",
        "PROJ1",
        "2027-03-01 10:00",
        "2027-03-01 12:00"
      );

      expect(resultado.ok).toBe(true);
    });

    test("deve permitir estudante solicitar notebook por até três horas", () => {
      const { sistema } = criarAmbiente();

      const resultado = solicitar(
        sistema,
        "est1",
        "NB1",
        "2027-03-01 10:00",
        "2027-03-01 13:00"
      );

      expect(resultado.ok).toBe(true);
    });

    test("deve permitir estudante solicitar câmera por até três horas", () => {
      const { sistema } = criarAmbiente();

      const resultado = solicitar(
        sistema,
        "est1",
        "CAM1",
        "2027-03-01 10:00",
        "2027-03-01 13:00"
      );

      expect(resultado.ok).toBe(true);
    });

    test("deve recusar estudante solicitando notebook por mais de três horas", () => {
      const { sistema } = criarAmbiente();

      const resultado = solicitar(
        sistema,
        "est1",
        "NB1",
        "2027-03-01 10:00",
        "2027-03-01 13:01"
      );

      expect(resultado.ok).toBe(false);
    });

    test("deve recusar estudante solicitando câmera por mais de três horas", () => {
      const { sistema } = criarAmbiente();

      const resultado = solicitar(
        sistema,
        "est1",
        "CAM1",
        "2027-03-01 10:00",
        "2027-03-01 13:01"
      );

      expect(resultado.ok).toBe(false);
    });
  });

  // -------------------------------------------------------------------------
  // HU-04 - Controlar antecedência da solicitação
  // -------------------------------------------------------------------------

  describe("HU-04 - Antecedência das solicitações", () => {
    test("deve aceitar solicitação com exatamente uma hora de antecedência", () => {
      const { sistema } = criarAmbiente(d("2027-03-01 08:00"));

      const resultado = solicitar(
        sistema,
        "est1",
        "NB1",
        "2027-03-01 09:00",
        "2027-03-01 11:00"
      );

      expect(resultado.ok).toBe(true);
    });

    test("deve recusar solicitação com menos de uma hora de antecedência", () => {
      const { sistema } = criarAmbiente(d("2027-03-01 08:00"));

      const resultado = solicitar(
        sistema,
        "est1",
        "NB1",
        "2027-03-01 08:59",
        "2027-03-01 10:59"
      );

      expect(resultado.ok).toBe(false);
    });

    test("deve recusar solicitação com início no passado", () => {
      const { sistema } = criarAmbiente(d("2027-03-01 08:00"));

      const resultado = solicitar(
        sistema,
        "est1",
        "NB1",
        "2027-03-01 07:00",
        "2027-03-01 09:00"
      );

      expect(resultado.ok).toBe(false);
    });

    test("deve aceitar solicitação com exatamente quinze dias de antecedência", () => {
      const { sistema } = criarAmbiente(d("2027-03-01 08:00"));

      const resultado = solicitar(
        sistema,
        "est1",
        "NB1",
        "2027-03-16 08:00",
        "2027-03-16 10:00"
      );

      expect(resultado.ok).toBe(true);
    });

    test("deve recusar solicitação com mais de quinze dias de antecedência", () => {
      const { sistema } = criarAmbiente(d("2027-03-01 08:00"));

      const resultado = solicitar(
        sistema,
        "est1",
        "NB1",
        "2027-03-16 08:01",
        "2027-03-16 10:01"
      );

      expect(resultado.ok).toBe(false);
    });
  });

  // -------------------------------------------------------------------------
  // HU-05 - Respeitar horário de funcionamento do setor
  // -------------------------------------------------------------------------

  describe("HU-05 - Horário de funcionamento", () => {
    test("deve aceitar retirada exatamente às oito horas", () => {
      const { sistema } = criarAmbiente(d("2027-03-01 07:00"));

      const resultado = solicitar(
        sistema,
        "est1",
        "NB1",
        "2027-03-01 08:00",
        "2027-03-01 10:00"
      );

      expect(resultado.ok).toBe(true);
    });

    test("deve aceitar devolução exatamente às vinte horas", () => {
      const { sistema } = criarAmbiente(d("2027-03-01 08:00"));

      const resultado = solicitar(
        sistema,
        "est1",
        "NB1",
        "2027-03-01 18:00",
        "2027-03-01 20:00"
      );

      expect(resultado.ok).toBe(true);
    });

    test("deve recusar retirada antes das oito horas", () => {
      const { sistema } = criarAmbiente(d("2027-03-01 06:00"));

      const resultado = solicitar(
        sistema,
        "est1",
        "NB1",
        "2027-03-01 07:30",
        "2027-03-01 09:30"
      );

      expect(resultado.ok).toBe(false);
    });

    test("deve recusar devolução depois das vinte horas", () => {
      const { sistema } = criarAmbiente(d("2027-03-01 08:00"));

      const resultado = solicitar(
        sistema,
        "est1",
        "NB1",
        "2027-03-01 18:30",
        "2027-03-01 20:30"
      );

      expect(resultado.ok).toBe(false);
    });

    test("deve recusar empréstimo em um sábado", () => {
      const { sistema } = criarAmbiente();

      const resultado = solicitar(
        sistema,
        "est1",
        "NB1",
        "2027-03-06 10:00",
        "2027-03-06 12:00"
      );

      expect(resultado.ok).toBe(false);
    });

    test("deve recusar empréstimo em um domingo", () => {
      const { sistema } = criarAmbiente();

      const resultado = solicitar(
        sistema,
        "est1",
        "NB1",
        "2027-03-07 10:00",
        "2027-03-07 12:00"
      );

      expect(resultado.ok).toBe(false);
    });
  });

  // -------------------------------------------------------------------------
  // HU-06 - Impedir conflito de horários no mesmo equipamento
  // -------------------------------------------------------------------------

  describe("HU-06 - Conflitos de horários", () => {
    test.skip("deve recusar empréstimo com sobreposição parcial de horários", () => {
      const { sistema } = criarAmbiente();

      const primeiro = solicitar(
        sistema,
        "est1",
        "NB1",
        "2027-03-01 10:00",
        "2027-03-01 14:00"
      );

      expect(primeiro.ok).toBe(true);

      const segundo = solicitar(
        sistema,
        "est2",
        "NB1",
        "2027-03-01 13:00",
        "2027-03-01 15:00"
      );

      expect(segundo.ok).toBe(false);
    });

    test.skip("deve recusar empréstimo totalmente contido em outro empréstimo ativo", () => {
      const { sistema } = criarAmbiente();

      const primeiro = solicitar(
        sistema,
        "est1",
        "NB1",
        "2027-03-01 10:00",
        "2027-03-01 14:00"
      );

      expect(primeiro.ok).toBe(true);

      const segundo = solicitar(
        sistema,
        "est2",
        "NB1",
        "2027-03-01 11:00",
        "2027-03-01 12:00"
      );

      expect(segundo.ok).toBe(false);
    });

    test("deve recusar empréstimo que comece antes e termine durante outro empréstimo", () => {
      const { sistema } = criarAmbiente();

      const primeiro = solicitar(
        sistema,
        "est1",
        "NB1",
        "2027-03-01 11:00",
        "2027-03-01 14:00"
      );

      expect(primeiro.ok).toBe(true);

      const segundo = solicitar(
        sistema,
        "est2",
        "NB1",
        "2027-03-01 10:00",
        "2027-03-01 12:00"
      );

      expect(segundo.ok).toBe(false);
    });

    test.skip("deve permitir empréstimos com horários encostados", () => {
      const { sistema } = criarAmbiente();

      const primeiro = solicitar(
        sistema,
        "est1",
        "NB1",
        "2027-03-01 10:00",
        "2027-03-01 14:00"
      );

      expect(primeiro.ok).toBe(true);

      const segundo = solicitar(
        sistema,
        "est2",
        "NB1",
        "2027-03-01 14:00",
        "2027-03-01 16:00"
      );

      expect(segundo.ok).toBe(true);
    });

    test("deve permitir novo empréstimo no horário de um empréstimo cancelado", () => {
      const { sistema } = criarAmbiente();

      const primeiro = solicitar(
        sistema,
        "est1",
        "NB1",
        "2027-03-01 10:00",
        "2027-03-01 12:00"
      );

      expect(primeiro.ok).toBe(true);

      const emprestimo = obterEmprestimo(primeiro);

      const cancelamento = sistema.cancelarEmprestimo("est1", emprestimo.id);

      expect(cancelamento.ok).toBe(true);

      const segundo = solicitar(
        sistema,
        "est2",
        "NB1",
        "2027-03-01 10:00",
        "2027-03-01 12:00"
      );

      expect(segundo.ok).toBe(true);
    });

    test("deve permitir empréstimos simultâneos de equipamentos diferentes", () => {
      const { sistema } = criarAmbiente();

      const primeiro = solicitar(
        sistema,
        "est1",
        "NB1",
        "2027-03-01 10:00",
        "2027-03-01 12:00"
      );

      expect(primeiro.ok).toBe(true);

      const segundo = solicitar(
        sistema,
        "est2",
        "CAM1",
        "2027-03-01 10:00",
        "2027-03-01 12:00"
      );

      expect(segundo.ok).toBe(true);
    });
  });

  // -------------------------------------------------------------------------
  // HU-07 - Limitar empréstimos ativos por pessoa
  // -------------------------------------------------------------------------

  describe("HU-07 - Limite de empréstimos ativos por usuário", () => {
    test("deve permitir que um usuário tenha dois empréstimos ativos simultaneamente", () => {
      const { sistema } = criarAmbiente();

      const primeiro = solicitar(
        sistema,
        "est1",
        "NB1",
        "2027-03-01 10:00",
        "2027-03-01 12:00"
      );

      const segundo = solicitar(
        sistema,
        "est1",
        "CAM1",
        "2027-03-01 10:00",
        "2027-03-01 12:00"
      );

      expect(primeiro.ok).toBe(true);
      expect(segundo.ok).toBe(true);
    });

    test("deve recusar um terceiro empréstimo ativo para o mesmo usuário", () => {
      const { sistema } = criarAmbiente();

      const primeiro = solicitar(
        sistema,
        "est1",
        "NB1",
        "2027-03-01 10:00",
        "2027-03-01 12:00"
      );

      const segundo = solicitar(
        sistema,
        "est1",
        "CAM1",
        "2027-03-01 10:00",
        "2027-03-01 12:00"
      );

      expect(primeiro.ok).toBe(true);
      expect(segundo.ok).toBe(true);

      const terceiro = solicitar(
        sistema,
        "est1",
        "NB1",
        "2027-03-01 14:00",
        "2027-03-01 16:00"
      );

      expect(terceiro.ok).toBe(false);
    });

    test("deve permitir novo empréstimo após o cancelamento de um dos dois empréstimos ativos", () => {
      const { sistema } = criarAmbiente();

      const primeiro = solicitar(
        sistema,
        "est1",
        "NB1",
        "2027-03-01 10:00",
        "2027-03-01 12:00"
      );

      const segundo = solicitar(
        sistema,
        "est1",
        "CAM1",
        "2027-03-01 10:00",
        "2027-03-01 12:00"
      );

      expect(primeiro.ok).toBe(true);
      expect(segundo.ok).toBe(true);

      const emprestimo = obterEmprestimo(primeiro);

      const cancelamento = sistema.cancelarEmprestimo("est1", emprestimo.id);

      expect(cancelamento.ok).toBe(true);

      const terceiro = solicitar(
        sistema,
        "est1",
        "NB1",
        "2027-03-01 14:00",
        "2027-03-01 16:00"
      );

      expect(terceiro.ok).toBe(true);
    });

    test("deve permitir novo empréstimo quando um dos empréstimos anteriores atingir o horário de fim", () => {
      const { sistema, relogio } = criarAmbiente();

      const primeiro = solicitar(
        sistema,
        "est1",
        "NB1",
        "2027-03-01 09:00",
        "2027-03-01 10:00"
      );

      const segundo = solicitar(
        sistema,
        "est1",
        "CAM1",
        "2027-03-01 10:00",
        "2027-03-01 12:00"
      );

      expect(primeiro.ok).toBe(true);
      expect(segundo.ok).toBe(true);

      relogio.definir(d("2027-03-01 10:00"));

      const terceiro = solicitar(
        sistema,
        "est1",
        "NB1",
        "2027-03-01 11:00",
        "2027-03-01 13:00"
      );

      expect(terceiro.ok).toBe(true);
    });
  });

  // -------------------------------------------------------------------------
  // HU-08 - Cancelar empréstimo
  // -------------------------------------------------------------------------

  describe("HU-08 - Cancelamento de empréstimos", () => {
    test("deve permitir que o solicitante cancele seu empréstimo com uma hora de antecedência", () => {
      const { sistema } = criarAmbiente();

      const solicitacao = solicitar(
        sistema,
        "est1",
        "NB1",
        "2027-03-01 10:00",
        "2027-03-01 12:00"
      );

      expect(solicitacao.ok).toBe(true);

      const emprestimo = obterEmprestimo(solicitacao);

      const resultado = sistema.cancelarEmprestimo("est1", emprestimo.id);

      expect(resultado.ok).toBe(true);

      if (resultado.ok) {
        expect(resultado.dados.status).toBe("CANCELADO");
      }
    });

    test("deve recusar cancelamento feito pelo solicitante com menos de uma hora de antecedência", () => {
      const { sistema, relogio } = criarAmbiente();

      const solicitacao = solicitar(
        sistema,
        "est1",
        "NB1",
        "2027-03-01 10:00",
        "2027-03-01 12:00"
      );

      expect(solicitacao.ok).toBe(true);

      const emprestimo = obterEmprestimo(solicitacao);

      relogio.definir(d("2027-03-01 09:01"));

      const resultado = sistema.cancelarEmprestimo("est1", emprestimo.id);

      expect(resultado.ok).toBe(false);
    });

    test("deve recusar cancelamento feito por outro estudante", () => {
      const { sistema } = criarAmbiente();

      const solicitacao = solicitar(
        sistema,
        "est1",
        "NB1",
        "2027-03-01 10:00",
        "2027-03-01 12:00"
      );

      expect(solicitacao.ok).toBe(true);

      const emprestimo = obterEmprestimo(solicitacao);

      const resultado = sistema.cancelarEmprestimo("est2", emprestimo.id);

      expect(resultado.ok).toBe(false);
    });

    test("deve recusar cancelamento feito por professor de empréstimo de outra pessoa", () => {
      const { sistema } = criarAmbiente();

      const solicitacao = solicitar(
        sistema,
        "est1",
        "NB1",
        "2027-03-01 10:00",
        "2027-03-01 12:00"
      );

      expect(solicitacao.ok).toBe(true);

      const emprestimo = obterEmprestimo(solicitacao);

      const resultado = sistema.cancelarEmprestimo("prof1", emprestimo.id);

      expect(resultado.ok).toBe(false);
    });

    test("deve permitir que técnico cancele empréstimo com menos de uma hora de antecedência", () => {
      const { sistema, relogio } = criarAmbiente();

      const solicitacao = solicitar(
        sistema,
        "est1",
        "NB1",
        "2027-03-01 10:00",
        "2027-03-01 12:00"
      );

      expect(solicitacao.ok).toBe(true);

      const emprestimo = obterEmprestimo(solicitacao);

      relogio.definir(d("2027-03-01 09:30"));

      const resultado = sistema.cancelarEmprestimo("tec1", emprestimo.id);

      expect(resultado.ok).toBe(true);

      if (resultado.ok) {
        expect(resultado.dados.status).toBe("CANCELADO");
      }
    });

    test("deve permitir que técnico cancele empréstimo após seu início", () => {
      const { sistema, relogio } = criarAmbiente();

      const solicitacao = solicitar(
        sistema,
        "est1",
        "NB1",
        "2027-03-01 10:00",
        "2027-03-01 12:00"
      );

      expect(solicitacao.ok).toBe(true);

      const emprestimo = obterEmprestimo(solicitacao);

      relogio.definir(d("2027-03-01 10:30"));

      const resultado = sistema.cancelarEmprestimo("tec1", emprestimo.id);

      expect(resultado.ok).toBe(true);

      if (resultado.ok) {
        expect(resultado.dados.status).toBe("CANCELADO");
      }
    });

    test("deve recusar cancelamento de empréstimo inexistente", () => {
      const { sistema } = criarAmbiente();

      const resultado = sistema.cancelarEmprestimo(
        "est1",
        "emprestimo-inexistente"
      );

      expect(resultado.ok).toBe(false);
    });

    test("deve recusar cancelamento de empréstimo por usuário inexistente", () => {
      const { sistema } = criarAmbiente();

      const solicitacao = solicitar(sistema);

      expect(solicitacao.ok).toBe(true);

      const emprestimo = obterEmprestimo(solicitacao);

      const resultado = sistema.cancelarEmprestimo(
        "usuario-inexistente",
        emprestimo.id
      );

      expect(resultado.ok).toBe(false);
    });
  });

  // -------------------------------------------------------------------------
  // HU-09 - Notificar solicitante quando o técnico cancelar
  // -------------------------------------------------------------------------

  describe("HU-09 - Notificações de cancelamento", () => {
    test("deve enviar notificação ao solicitante quando técnico cancela empréstimo", () => {
      const { sistema, avisos } = criarAmbiente();

      const solicitacao = solicitar(
        sistema,
        "est1",
        "NB1",
        "2027-03-01 10:00",
        "2027-03-01 12:00"
      );

      expect(solicitacao.ok).toBe(true);

      const emprestimo = obterEmprestimo(solicitacao);

      const resultado = sistema.cancelarEmprestimo("tec1", emprestimo.id);

      expect(resultado.ok).toBe(true);
      expect(avisos).toHaveLength(1);
      expect(avisos[0].destinatario).toBe("ana@campus.edu");
    });

    test("não deve enviar notificação quando o próprio solicitante cancela empréstimo", () => {
      const { sistema, avisos } = criarAmbiente();

      const solicitacao = solicitar(
        sistema,
        "est1",
        "NB1",
        "2027-03-01 10:00",
        "2027-03-01 12:00"
      );

      expect(solicitacao.ok).toBe(true);

      const emprestimo = obterEmprestimo(solicitacao);

      const resultado = sistema.cancelarEmprestimo("est1", emprestimo.id);

      expect(resultado.ok).toBe(true);
      expect(avisos).toHaveLength(0);
    });

    test("deve notificar o professor quando técnico cancela seu empréstimo", () => {
      const { sistema, avisos } = criarAmbiente();

      const solicitacao = solicitar(
        sistema,
        "prof1",
        "PROJ1",
        "2027-03-01 10:00",
        "2027-03-01 12:00"
      );

      expect(solicitacao.ok).toBe(true);

      const emprestimo = obterEmprestimo(solicitacao);

      const resultado = sistema.cancelarEmprestimo("tec1", emprestimo.id);

      expect(resultado.ok).toBe(true);
      expect(avisos).toHaveLength(1);
      expect(avisos[0].destinatario).toBe("carlos@campus.edu");
    });

    test("não deve enviar notificação quando o cancelamento é recusado", () => {
      const { sistema, avisos } = criarAmbiente();

      const solicitacao = solicitar(
        sistema,
        "est1",
        "NB1",
        "2027-03-01 10:00",
        "2027-03-01 12:00"
      );

      expect(solicitacao.ok).toBe(true);

      const emprestimo = obterEmprestimo(solicitacao);

      const resultado = sistema.cancelarEmprestimo("est2", emprestimo.id);

      expect(resultado.ok).toBe(false);
      expect(avisos).toHaveLength(0);
    });
  });

  // -------------------------------------------------------------------------
  // HU-10 - Consultar agenda do dia de um equipamento
  // -------------------------------------------------------------------------

  describe("HU-10 - Agenda de equipamentos", () => {
    test("deve retornar os empréstimos ativos de um equipamento em determinada data", () => {
      const { sistema } = criarAmbiente();

      const primeiro = solicitar(
        sistema,
        "est1",
        "NB1",
        "2027-03-01 09:00",
        "2027-03-01 11:00"
      );

      const segundo = solicitar(
        sistema,
        "est2",
        "NB1",
        "2027-03-01 12:00",
        "2027-03-01 14:00"
      );

      expect(primeiro.ok).toBe(true);
      expect(segundo.ok).toBe(true);

      const agenda = sistema.listarAgendaEquipamento(
        "NB1",
        d("2027-03-01")
      );

      expect(agenda).toHaveLength(2);
      expect(agenda.every((e) => e.status === "ATIVO")).toBe(true);
    });

    test("deve ordenar a agenda pelo horário de início, independentemente da ordem de solicitação", () => {
      const { sistema } = criarAmbiente();

      const primeiro = solicitar(
        sistema,
        "est1",
        "NB1",
        "2027-03-01 15:00",
        "2027-03-01 17:00"
      );

      const segundo = solicitar(
        sistema,
        "est2",
        "NB1",
        "2027-03-01 09:00",
        "2027-03-01 11:00"
      );

      const terceiro = solicitar(
        sistema,
        "prof1",
        "NB1",
        "2027-03-01 12:00",
        "2027-03-01 14:00"
      );

      expect(primeiro.ok).toBe(true);
      expect(segundo.ok).toBe(true);
      expect(terceiro.ok).toBe(true);

      const agenda = sistema.listarAgendaEquipamento(
        "NB1",
        d("2027-03-01")
      );

      expect(agenda).toHaveLength(3);

      expect(agenda[0].inicio.getTime()).toBe(
        d("2027-03-01 09:00").getTime()
      );

      expect(agenda[1].inicio.getTime()).toBe(
        d("2027-03-01 12:00").getTime()
      );

      expect(agenda[2].inicio.getTime()).toBe(
        d("2027-03-01 15:00").getTime()
      );
    });

    test("não deve incluir empréstimos cancelados na agenda", () => {
      const { sistema } = criarAmbiente();

      const primeiro = solicitar(
        sistema,
        "est1",
        "NB1",
        "2027-03-01 09:00",
        "2027-03-01 11:00"
      );

      const segundo = solicitar(
        sistema,
        "est2",
        "NB1",
        "2027-03-01 12:00",
        "2027-03-01 14:00"
      );

      expect(primeiro.ok).toBe(true);
      expect(segundo.ok).toBe(true);

      const emprestimo = obterEmprestimo(primeiro);

      const cancelamento = sistema.cancelarEmprestimo(
        "est1",
        emprestimo.id
      );

      expect(cancelamento.ok).toBe(true);

      const agenda = sistema.listarAgendaEquipamento(
        "NB1",
        d("2027-03-01")
      );

      expect(agenda).toHaveLength(1);
      expect(agenda[0].status).toBe("ATIVO");
      expect(agenda[0].usuarioId).toBe("est2");
    });

    test("deve retornar apenas empréstimos da data consultada", () => {
      const { sistema } = criarAmbiente();

      const primeiro = solicitar(
        sistema,
        "est1",
        "NB1",
        "2027-03-01 10:00",
        "2027-03-01 12:00"
      );

      const segundo = solicitar(
        sistema,
        "est2",
        "NB1",
        "2027-03-02 10:00",
        "2027-03-02 12:00"
      );

      expect(primeiro.ok).toBe(true);
      expect(segundo.ok).toBe(true);

      const agenda = sistema.listarAgendaEquipamento(
        "NB1",
        d("2027-03-01")
      );

      expect(agenda).toHaveLength(1);
      expect(agenda[0].inicio.getDate()).toBe(1);
    });

    test("deve retornar lista vazia quando não existem empréstimos ativos na data", () => {
      const { sistema } = criarAmbiente();

      const agenda = sistema.listarAgendaEquipamento(
        "NB1",
        d("2027-03-01")
      );

      expect(agenda).toEqual([]);
    });

    test("deve retornar lista vazia quando todos os empréstimos do dia foram cancelados", () => {
      const { sistema } = criarAmbiente();

      const solicitacao = solicitar(
        sistema,
        "est1",
        "NB1",
        "2027-03-01 10:00",
        "2027-03-01 12:00"
      );

      expect(solicitacao.ok).toBe(true);

      const emprestimo = obterEmprestimo(solicitacao);

      const cancelamento = sistema.cancelarEmprestimo(
        "est1",
        emprestimo.id
      );

      expect(cancelamento.ok).toBe(true);

      const agenda = sistema.listarAgendaEquipamento(
        "NB1",
        d("2027-03-01")
      );

      expect(agenda).toEqual([]);
    });

    test("deve retornar lista vazia para equipamento sem empréstimos", () => {
      const { sistema } = criarAmbiente();

      const agenda = sistema.listarAgendaEquipamento(
        "CAM1",
        d("2027-03-01")
      );

      expect(agenda).toEqual([]);
    });
  });
});
