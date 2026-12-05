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
// Auxiliares
// ---------------------------------------------------------------------------

function solicitar(
  sistema: SistemaEmprestaCampus,
  usuarioId = "est1",
  equipamentoId = "NB1",
  inicio = d("2027-03-02 09:00"),
  fim = d("2027-03-02 11:00")
) {
  return sistema.solicitarEmprestimo(usuarioId, equipamentoId, inicio, fim);
}

function obterIdEmprestimo(resultado: ReturnType<typeof solicitar>): string {
  if (resultado.ok) {
    return resultado.dados.id;
  }
  throw new Error("A solicitação deveria ter sido aceita.");
}

// ---------------------------------------------------------------------------
// Testes
// ---------------------------------------------------------------------------

describe("EmprestaCampus", () => {
  // -------------------------------------------------------------------------
  // HU01 e HU02 - Solicitação e restrição de equipamentos por perfil
  // -------------------------------------------------------------------------

  describe("Solicitação de empréstimos e permissões por perfil", () => {
    test("deve permitir que um estudante solicite um notebook", () => {
      const { sistema } = criarAmbiente();

      const resultado = solicitar(sistema, "est1", "NB1");

      expect(resultado.ok).toBe(true);
    });

    test("deve permitir que um estudante solicite uma câmera", () => {
      const { sistema } = criarAmbiente();

      const resultado = solicitar(
        sistema,
        "est1",
        "CAM1"
      );

      expect(resultado.ok).toBe(true);
    });

    test("deve impedir que um estudante solicite um projetor", () => {
      const { sistema } = criarAmbiente();

      const resultado = solicitar(
        sistema,
        "est1",
        "PROJ1"
      );

      expect(resultado.ok).toBe(false);
    });

    test("deve permitir que um professor solicite um notebook", () => {
      const { sistema } = criarAmbiente();

      const resultado = solicitar(sistema, "prof1", "NB1");

      expect(resultado.ok).toBe(true);
    });

    test("deve permitir que um professor solicite uma câmera", () => {
      const { sistema } = criarAmbiente();

      const resultado = solicitar(sistema, "prof1", "CAM1");

      expect(resultado.ok).toBe(true);
    });

    test("deve permitir que um professor solicite um projetor", () => {
      const { sistema } = criarAmbiente();

      const resultado = solicitar(sistema, "prof1", "PROJ1");

      expect(resultado.ok).toBe(true);
    });

    test("deve impedir que um técnico solicite um empréstimo para si mesmo", () => {
      const { sistema } = criarAmbiente();

      const resultado = solicitar(sistema, "tec1", "NB1");

      expect(resultado.ok).toBe(false);
    });

    test("deve rejeitar uma solicitação com usuário inexistente", () => {
      const { sistema } = criarAmbiente();

      const resultado = solicitar(sistema, "inexistente", "NB1");

      expect(resultado.ok).toBe(false);
    });

    test("deve rejeitar uma solicitação com equipamento inexistente", () => {
      const { sistema } = criarAmbiente();

      const resultado = solicitar(sistema, "est1", "INEXISTENTE");

      expect(resultado.ok).toBe(false);
    });
  });

  // -------------------------------------------------------------------------
  // HU03 - Validação da duração dos empréstimos
  // -------------------------------------------------------------------------

  describe("Validação da duração dos empréstimos", () => {
    test("deve rejeitar empréstimo com duração inferior a uma hora", () => {
      const { sistema } = criarAmbiente();

      const resultado = solicitar(
        sistema,
        "est1",
        "NB1",
        d("2027-03-02 09:00"),
        d("2027-03-02 09:59")
      );

      expect(resultado.ok).toBe(false);
    });

    test("deve aceitar empréstimo com duração exatamente de uma hora", () => {
      const { sistema } = criarAmbiente();

      const resultado = solicitar(
        sistema,
        "est1",
        "NB1",
        d("2027-03-02 09:00"),
        d("2027-03-02 10:00")
      );

      expect(resultado.ok).toBe(true);
    });

    test("deve aceitar empréstimo de estudante com duração de três horas", () => {
      const { sistema } = criarAmbiente();

      const resultado = solicitar(
        sistema,
        "est1",
        "NB1",
        d("2027-03-02 09:00"),
        d("2027-03-02 12:00")
      );

      expect(resultado.ok).toBe(true);
    });

    test("deve rejeitar empréstimo de estudante com duração superior a três horas", () => {
      const { sistema } = criarAmbiente();

      const resultado = solicitar(
        sistema,
        "est1",
        "NB1",
        d("2027-03-02 09:00"),
        d("2027-03-02 12:01")
      );

      expect(resultado.ok).toBe(false);
    });

    test("deve aceitar empréstimo de professor com duração de seis horas", () => {
      const { sistema } = criarAmbiente();

      const resultado = solicitar(
        sistema,
        "prof1",
        "NB1",
        d("2027-03-02 09:00"),
        d("2027-03-02 15:00")
      );

      expect(resultado.ok).toBe(true);
    });

    test("deve rejeitar empréstimo de professor com duração superior a seis horas", () => {
      const { sistema } = criarAmbiente();

      const resultado = solicitar(
        sistema,
        "prof1",
        "NB1",
        d("2027-03-02 09:00"),
        d("2027-03-02 15:01")
      );

      expect(resultado.ok).toBe(false);
    });

    test("deve rejeitar empréstimo com horários em dias diferentes", () => {
      const { sistema } = criarAmbiente();

      const resultado = solicitar(
        sistema,
        "est1",
        "NB1",
        d("2027-03-02 09:00"),
        d("2027-03-03 11:00")
      );

      expect(resultado.ok).toBe(false);
    });

    test("deve rejeitar empréstimo cujo horário final seja anterior ao inicial", () => {
      const { sistema } = criarAmbiente();

      const resultado = solicitar(
        sistema,
        "est1",
        "NB1",
        d("2027-03-02 11:00"),
        d("2027-03-02 09:00")
      );

      expect(resultado.ok).toBe(false);
    });

    test("deve rejeitar empréstimo com horários iguais", () => {
      const { sistema } = criarAmbiente();

      const resultado = solicitar(
        sistema,
        "est1",
        "NB1",
        d("2027-03-02 09:00"),
        d("2027-03-02 09:00")
      );

      expect(resultado.ok).toBe(false);
    });
  });

  // -------------------------------------------------------------------------
  // HU04 - Antecedência da solicitação
  // -------------------------------------------------------------------------

  describe("Validação da antecedência", () => {
    test("deve rejeitar solicitação com menos de uma hora de antecedência", () => {
      const { sistema } = criarAmbiente(d("2027-03-01 08:00"));

      const resultado = solicitar(
        sistema,
        "est1",
        "NB1",
        d("2027-03-01 08:59"),
        d("2027-03-01 10:00")
      );

      expect(resultado.ok).toBe(false);
    });

    test("deve aceitar solicitação com exatamente uma hora de antecedência", () => {
      const { sistema } = criarAmbiente(d("2027-03-01 08:00"));

      const resultado = solicitar(
        sistema,
        "est1",
        "NB1",
        d("2027-03-01 09:00"),
        d("2027-03-01 10:00")
      );

      expect(resultado.ok).toBe(true);
    });

    test("deve aceitar solicitação com antecedência de quinze dias", () => {
      const { sistema } = criarAmbiente(d("2027-03-01 08:00"));

      const resultado = solicitar(
        sistema,
        "est1",
        "NB1",
        d("2027-03-16 08:00"),
        d("2027-03-16 09:00")
      );

      expect(resultado.ok).toBe(true);
    });

    test("deve rejeitar solicitação com antecedência superior a quinze dias", () => {
      const { sistema } = criarAmbiente(d("2027-03-01 08:00"));

      const resultado = solicitar(
        sistema,
        "est1",
        "NB1",
        d("2027-03-16 08:01"),
        d("2027-03-16 09:01")
      );

      expect(resultado.ok).toBe(false);
    });

    test("deve rejeitar solicitação com horário de retirada no passado", () => {
      const { sistema } = criarAmbiente(d("2027-03-02 10:00"));

      const resultado = solicitar(
        sistema,
        "est1",
        "NB1",
        d("2027-03-02 09:00"),
        d("2027-03-02 11:00")
      );

      expect(resultado.ok).toBe(false);
    });
  });

  // -------------------------------------------------------------------------
  // HU05 - Horário de funcionamento
  // -------------------------------------------------------------------------

  describe("Restrição ao horário de funcionamento", () => {
    test("deve aceitar empréstimo iniciado às 8h", () => {
      const { sistema } = criarAmbiente();

      const resultado = solicitar(
        sistema,
        "est1",
        "NB1",
        d("2027-03-02 08:00"),
        d("2027-03-02 09:00")
      );

      expect(resultado.ok).toBe(true);
    });

    test("deve aceitar empréstimo finalizado às 20h", () => {
      const { sistema } = criarAmbiente();

      const resultado = solicitar(
        sistema,
        "est1",
        "NB1",
        d("2027-03-02 19:00"),
        d("2027-03-02 20:00")
      );

      expect(resultado.ok).toBe(true);
    });

    test("deve rejeitar retirada antes das 8h", () => {
      const { sistema } = criarAmbiente();

      const resultado = solicitar(
        sistema,
        "est1",
        "NB1",
        d("2027-03-02 07:59"),
        d("2027-03-02 09:00")
      );

      expect(resultado.ok).toBe(false);
    });

    test("deve rejeitar devolução antes das 8h", () => {
      const { sistema } = criarAmbiente();

      const resultado = solicitar(
        sistema,
        "est1",
        "NB1",
        d("2027-03-02 08:00"),
        d("2027-03-02 08:59")
      );

      expect(resultado.ok).toBe(false);
    });

    test("deve rejeitar retirada depois das 20h", () => {
      const { sistema } = criarAmbiente();

      const resultado = solicitar(
        sistema,
        "est1",
        "NB1",
        d("2027-03-02 20:01"),
        d("2027-03-02 21:01")
      );

      expect(resultado.ok).toBe(false);
    });

    test("deve rejeitar devolução depois das 20h", () => {
      const { sistema } = criarAmbiente();

      const resultado = solicitar(
        sistema,
        "est1",
        "NB1",
        d("2027-03-02 19:00"),
        d("2027-03-02 20:01")
      );

      expect(resultado.ok).toBe(false);
    });

    test("deve rejeitar empréstimo para sábado", () => {
      const { sistema } = criarAmbiente();

      const resultado = solicitar(
        sistema,
        "est1",
        "NB1",
        d("2027-03-06 09:00"),
        d("2027-03-06 11:00")
      );

      expect(resultado.ok).toBe(false);
    });

    test("deve rejeitar empréstimo para domingo", () => {
      const { sistema } = criarAmbiente();

      const resultado = solicitar(
        sistema,
        "est1",
        "NB1",
        d("2027-03-07 09:00"),
        d("2027-03-07 11:00")
      );

      expect(resultado.ok).toBe(false);
    });
  });

  // -------------------------------------------------------------------------
  // HU06 - Conflitos de horários
  // -------------------------------------------------------------------------

  describe("Controle de conflitos de horários", () => {
    test("deve permitir empréstimos simultâneos de equipamentos diferentes", () => {
      const { sistema } = criarAmbiente();

      const primeiro = solicitar(
        sistema,
        "est1",
        "NB1"
      );

      const segundo = solicitar(
        sistema,
        "est2",
        "CAM1"
      );

      expect(primeiro.ok).toBe(true);
      expect(segundo.ok).toBe(true);
    });

    test("deve rejeitar empréstimos sobrepostos do mesmo equipamento para usuários diferentes", () => {
      const { sistema } = criarAmbiente();

      const primeiro = solicitar(
        sistema,
        "est1",
        "NB1",
        d("2027-03-02 09:00"),
        d("2027-03-02 11:00")
      );

      const segundo = solicitar(
        sistema,
        "est2",
        "NB1",
        d("2027-03-02 10:00"),
        d("2027-03-02 12:00")
      );

      expect(primeiro.ok).toBe(true);
      expect(segundo.ok).toBe(false);
    });

    test.skip("deve rejeitar empréstimos quando um período está completamente dentro de outro", () => {
      const { sistema } = criarAmbiente();

      const primeiro = solicitar(
        sistema,
        "est1",
        "NB1",
        d("2027-03-02 09:00"),
        d("2027-03-02 13:00")
      );

      const segundo = solicitar(
        sistema,
        "est2",
        "NB1",
        d("2027-03-02 10:00"),
        d("2027-03-02 12:00")
      );

      expect(primeiro.ok).toBe(true);
      expect(segundo.ok).toBe(false);
    });

    test("deve rejeitar empréstimos quando o novo período começa antes e termina durante o existente", () => {
      const { sistema } = criarAmbiente();

      const primeiro = solicitar(
        sistema,
        "est1",
        "NB1",
        d("2027-03-02 10:00"),
        d("2027-03-02 12:00")
      );

      const segundo = solicitar(
        sistema,
        "est2",
        "NB1",
        d("2027-03-02 09:00"),
        d("2027-03-02 11:00")
      );

      expect(primeiro.ok).toBe(true);
      expect(segundo.ok).toBe(false);
    });

    test("deve permitir empréstimos consecutivos quando o primeiro termina exatamente no início do segundo", () => {
      const { sistema } = criarAmbiente();

      const primeiro = solicitar(
        sistema,
        "est1",
        "NB1",
        d("2027-03-02 09:00"),
        d("2027-03-02 11:00")
      );

      const segundo = solicitar(
        sistema,
        "est2",
        "NB1",
        d("2027-03-02 11:00"),
        d("2027-03-02 13:00")
      );

      expect(primeiro.ok).toBe(true);
      expect(segundo.ok).toBe(true);
    });

    test("deve permitir empréstimos quando os períodos não se sobrepõem", () => {
      const { sistema } = criarAmbiente();

      const primeiro = solicitar(
        sistema,
        "est1",
        "NB1",
        d("2027-03-02 09:00"),
        d("2027-03-02 11:00")
      );

      const segundo = solicitar(
        sistema,
        "est2",
        "NB1",
        d("2027-03-02 12:00"),
        d("2027-03-02 14:00")
      );

      expect(primeiro.ok).toBe(true);
      expect(segundo.ok).toBe(true);
    });
  });

  // -------------------------------------------------------------------------
  // HU07 - Limite de dois empréstimos ativos por pessoa
  // -------------------------------------------------------------------------

  describe("Limite de empréstimos ativos por usuário", () => {
    test("deve permitir dois empréstimos ativos para o mesmo usuário", () => {
      const { sistema } = criarAmbiente();

      const primeiro = solicitar(
        sistema,
        "est1",
        "NB1",
        d("2027-03-02 09:00"),
        d("2027-03-02 11:00")
      );

      const segundo = solicitar(
        sistema,
        "est1",
        "CAM1",
        d("2027-03-02 09:00"),
        d("2027-03-02 11:00")
      );

      expect(primeiro.ok).toBe(true);
      expect(segundo.ok).toBe(true);
    });

    test("deve rejeitar um terceiro empréstimo ativo para o mesmo usuário", () => {
      const { sistema } = criarAmbiente();

      const primeiro = solicitar(
        sistema,
        "est1",
        "NB1"
      );

      const segundo = solicitar(
        sistema,
        "est1",
        "CAM1"
      );

      const terceiro = solicitar(
        sistema,
        "est1",
        "PROJ1"
      );

      expect(primeiro.ok).toBe(true);
      expect(segundo.ok).toBe(true);
      expect(terceiro.ok).toBe(false);
    });

    test("deve considerar empréstimos futuros no limite de dois", () => {
      const { sistema } = criarAmbiente();

      const primeiro = solicitar(
        sistema,
        "est1",
        "NB1",
        d("2027-03-03 09:00"),
        d("2027-03-03 11:00")
      );

      const segundo = solicitar(
        sistema,
        "est1",
        "CAM1",
        d("2027-03-04 09:00"),
        d("2027-03-04 11:00")
      );

      const terceiro = solicitar(
        sistema,
        "est1",
        "PROJ1",
        d("2027-03-05 09:00"),
        d("2027-03-05 11:00")
      );

      expect(primeiro.ok).toBe(true);
      expect(segundo.ok).toBe(true);
      expect(terceiro.ok).toBe(false);
    });

    test.skip("deve liberar uma vaga quando um empréstimo termina", () => {
      const { sistema, relogio } = criarAmbiente();

      const primeiro = solicitar(
        sistema,
        "est1",
        "NB1",
        d("2027-03-02 09:00"),
        d("2027-03-02 11:00")
      );

      const segundo = solicitar(
        sistema,
        "est1",
        "CAM1",
        d("2027-03-02 09:00"),
        d("2027-03-02 11:00")
      );

      relogio.definir(d("2027-03-02 12:00"));

      const terceiro = solicitar(
        sistema,
        "est1",
        "PROJ1",
        d("2027-03-02 14:00"),
        d("2027-03-02 16:00")
      );

      expect(primeiro.ok).toBe(true);
      expect(segundo.ok).toBe(true);
      expect(terceiro.ok).toBe(true);
    });

    test("deve considerar empréstimos de usuários diferentes separadamente", () => {
      const { sistema } = criarAmbiente();

      const primeiro = solicitar(sistema, "est1", "NB1");
      const segundo = solicitar(sistema, "est2", "CAM1");
      const terceiro = solicitar(sistema, "prof1", "PROJ1");

      expect(primeiro.ok).toBe(true);
      expect(segundo.ok).toBe(true);
      expect(terceiro.ok).toBe(true);
    });
  });

  // -------------------------------------------------------------------------
  // HU08 e HU09 - Cancelamento de empréstimos
  // -------------------------------------------------------------------------

  describe("Cancelamento de empréstimos pelo solicitante", () => {
    test("deve permitir que o solicitante cancele seu próprio empréstimo com antecedência de pelo menos uma hora", () => {
      const { sistema } = criarAmbiente();

      const solicitacao = solicitar(
        sistema,
        "est1",
        "NB1",
        d("2027-03-02 09:00"),
        d("2027-03-02 11:00")
      );

      expect(solicitacao.ok).toBe(true);

      const id = obterIdEmprestimo(solicitacao);
      const cancelamento = sistema.cancelarEmprestimo("est1", id);

      expect(cancelamento.ok).toBe(true);
    });

    test("deve permitir cancelamento quando falta exatamente uma hora para a retirada", () => {
      const { sistema, relogio } = criarAmbiente();

      const solicitacao = solicitar(
        sistema,
        "est1",
        "NB1",
        d("2027-03-02 09:00"),
        d("2027-03-02 11:00")
      );

      expect(solicitacao.ok).toBe(true);

      const id = obterIdEmprestimo(solicitacao);

      relogio.definir(d("2027-03-02 08:00"));

      const cancelamento = sistema.cancelarEmprestimo("est1", id);

      expect(cancelamento.ok).toBe(true);
    });

    test("deve impedir cancelamento quando falta menos de uma hora para a retirada", () => {
      const { sistema, relogio } = criarAmbiente();

      const solicitacao = solicitar(
        sistema,
        "est1",
        "NB1",
        d("2027-03-02 09:00"),
        d("2027-03-02 11:00")
      );

      expect(solicitacao.ok).toBe(true);

      const id = obterIdEmprestimo(solicitacao);

      relogio.definir(d("2027-03-02 08:01"));

      const cancelamento = sistema.cancelarEmprestimo("est1", id);

      expect(cancelamento.ok).toBe(false);
    });

    test("não deve enviar e-mail quando o próprio solicitante cancela o empréstimo", () => {
      const { sistema, avisos } = criarAmbiente();

      const solicitacao = solicitar(
        sistema,
        "est1",
        "NB1"
      );

      expect(solicitacao.ok).toBe(true);

      const id = obterIdEmprestimo(solicitacao);
      const cancelamento = sistema.cancelarEmprestimo("est1", id);

      expect(cancelamento.ok).toBe(true);
      expect(avisos).toHaveLength(0);
    });

    test("deve impedir que um usuário cancele empréstimo de outra pessoa", () => {
      const { sistema } = criarAmbiente();

      const solicitacao = solicitar(
        sistema,
        "est1",
        "NB1"
      );

      expect(solicitacao.ok).toBe(true);

      const id = obterIdEmprestimo(solicitacao);

      const cancelamento = sistema.cancelarEmprestimo("est2", id);

      expect(cancelamento.ok).toBe(false);
    });

    test("deve rejeitar cancelamento de empréstimo inexistente pelo solicitante", () => {
      const { sistema } = criarAmbiente();

      const cancelamento = sistema.cancelarEmprestimo(
        "est1",
        "INEXISTENTE"
      );

      expect(cancelamento.ok).toBe(false);
    });

    test("deve rejeitar cancelamento de empréstimo já cancelado", () => {
      const { sistema } = criarAmbiente();

      const solicitacao = solicitar(sistema, "est1", "NB1");

      expect(solicitacao.ok).toBe(true);

      const id = obterIdEmprestimo(solicitacao);

      const primeiroCancelamento = sistema.cancelarEmprestimo("est1", id);
      const segundoCancelamento = sistema.cancelarEmprestimo("est1", id);

      expect(primeiroCancelamento.ok).toBe(true);
      expect(segundoCancelamento.ok).toBe(false);
    });
  });

  describe("Cancelamento de empréstimos pelo técnico", () => {
    test("deve permitir que o técnico cancele empréstimo de outro usuário", () => {
      const { sistema } = criarAmbiente();

      const solicitacao = solicitar(
        sistema,
        "est1",
        "NB1"
      );

      expect(solicitacao.ok).toBe(true);

      const id = obterIdEmprestimo(solicitacao);
      const cancelamento = sistema.cancelarEmprestimo("tec1", id);

      expect(cancelamento.ok).toBe(true);
    });

    test("deve permitir que o técnico cancele empréstimo faltando menos de uma hora para a retirada", () => {
      const { sistema, relogio } = criarAmbiente();

      const solicitacao = solicitar(
        sistema,
        "est1",
        "NB1",
        d("2027-03-02 09:00"),
        d("2027-03-02 11:00")
      );

      expect(solicitacao.ok).toBe(true);

      const id = obterIdEmprestimo(solicitacao);

      relogio.definir(d("2027-03-02 08:59"));

      const cancelamento = sistema.cancelarEmprestimo("tec1", id);

      expect(cancelamento.ok).toBe(true);
    });

    test("deve permitir que o técnico cancele empréstimo no horário da retirada", () => {
      const { sistema, relogio } = criarAmbiente();

      const solicitacao = solicitar(
        sistema,
        "est1",
        "NB1"
      );

      expect(solicitacao.ok).toBe(true);

      const id = obterIdEmprestimo(solicitacao);

      relogio.definir(d("2027-03-02 09:00"));

      const cancelamento = sistema.cancelarEmprestimo("tec1", id);

      expect(cancelamento.ok).toBe(true);
    });

    test("deve enviar e-mail ao solicitante quando o técnico cancela um empréstimo", () => {
      const { sistema, avisos } = criarAmbiente();

      const solicitacao = solicitar(
        sistema,
        "est1",
        "NB1"
      );

      expect(solicitacao.ok).toBe(true);

      const id = obterIdEmprestimo(solicitacao);
      const cancelamento = sistema.cancelarEmprestimo("tec1", id);

      expect(cancelamento.ok).toBe(true);
      expect(avisos).toHaveLength(1);
      expect(avisos[0].destinatario).toBe("ana@campus.edu");
    });

    test("deve liberar o equipamento para um novo empréstimo após cancelamento pelo técnico", () => {
      const { sistema } = criarAmbiente();

      const primeiro = solicitar(
        sistema,
        "est1",
        "NB1",
        d("2027-03-02 09:00"),
        d("2027-03-02 11:00")
      );

      expect(primeiro.ok).toBe(true);

      const id = obterIdEmprestimo(primeiro);
      const cancelamento = sistema.cancelarEmprestimo("tec1", id);

      expect(cancelamento.ok).toBe(true);

      const segundo = solicitar(
        sistema,
        "est2",
        "NB1",
        d("2027-03-02 09:00"),
        d("2027-03-02 11:00")
      );

      expect(segundo.ok).toBe(true);
    });

    test.skip("deve liberar uma vaga no limite de empréstimos após cancelamento pelo técnico", () => {
      const { sistema } = criarAmbiente();

      const primeiro = solicitar(
        sistema,
        "est1",
        "NB1"
      );

      const segundo = solicitar(
        sistema,
        "est1",
        "CAM1"
      );

      expect(primeiro.ok).toBe(true);
      expect(segundo.ok).toBe(true);

      const id = obterIdEmprestimo(primeiro);
      const cancelamento = sistema.cancelarEmprestimo("tec1", id);

      expect(cancelamento.ok).toBe(true);

      const terceiro = solicitar(
        sistema,
        "est1",
        "PROJ1"
      );

      expect(terceiro.ok).toBe(true);
    });

    test("deve rejeitar cancelamento de empréstimo inexistente pelo técnico", () => {
      const { sistema } = criarAmbiente();

      const cancelamento = sistema.cancelarEmprestimo(
        "tec1",
        "INEXISTENTE"
      );

      expect(cancelamento.ok).toBe(false);
    });
  });

  // -------------------------------------------------------------------------
  // HU10 - Consulta da agenda diária dos equipamentos
  // -------------------------------------------------------------------------

  describe("Consulta da agenda diária dos equipamentos", () => {
    test("deve retornar uma lista de empréstimos para um equipamento e uma data", () => {
      const { sistema } = criarAmbiente();

      const solicitacao = solicitar(
        sistema,
        "est1",
        "NB1"
      );

      expect(solicitacao.ok).toBe(true);

      const agenda = sistema.listarAgendaEquipamento(
        "NB1",
        d("2027-03-02 00:00")
      );

      expect(Array.isArray(agenda)).toBe(true);
      expect(agenda).toHaveLength(1);
    });

    test("deve retornar agenda vazia quando não existem empréstimos na data", () => {
      const { sistema } = criarAmbiente();

      const agenda = sistema.listarAgendaEquipamento(
        "NB1",
        d("2027-03-03 00:00")
      );

      expect(Array.isArray(agenda)).toBe(true);
      expect(agenda).toHaveLength(0);
    });

    test("deve retornar somente os empréstimos do equipamento consultado", () => {
      const { sistema } = criarAmbiente();

      solicitar(sistema, "est1", "NB1");
      solicitar(sistema, "est2", "CAM1");

      const agenda = sistema.listarAgendaEquipamento(
        "NB1",
        d("2027-03-02 00:00")
      );

      expect(agenda).toHaveLength(1);
      expect(agenda.every((emprestimo) => emprestimo.equipamentoId === "NB1")).toBe(true);
    });

    test("deve retornar somente os empréstimos da data consultada", () => {
      const { sistema } = criarAmbiente();

      solicitar(
        sistema,
        "est1",
        "NB1",
        d("2027-03-02 09:00"),
        d("2027-03-02 11:00")
      );

      solicitar(
        sistema,
        "est2",
        "NB1",
        d("2027-03-03 09:00"),
        d("2027-03-03 11:00")
      );

      const agenda = sistema.listarAgendaEquipamento(
        "NB1",
        d("2027-03-02 00:00")
      );

      expect(agenda).toHaveLength(1);
      expect(agenda.every((emprestimo) =>
        emprestimo.inicio.getDate() === 2
      )).toBe(true);
    });

    test("deve ordenar os empréstimos da agenda pelo horário de início", () => {
      const { sistema } = criarAmbiente();

      solicitar(
        sistema,
        "est1",
        "NB1",
        d("2027-03-02 09:00"),
        d("2027-03-02 11:00")
      );

      solicitar(
        sistema,
        "est2",
        "NB1",
        d("2027-03-02 12:00"),
        d("2027-03-02 14:00")
      );

      solicitar(
        sistema,
        "prof1",
        "NB1",
        d("2027-03-02 15:00"),
        d("2027-03-02 17:00")
      );

      const agenda = sistema.listarAgendaEquipamento(
        "NB1",
        d("2027-03-02 00:00")
      );

      expect(agenda).toHaveLength(3);

      for (let i = 1; i < agenda.length; i++) {
        expect(agenda[i].inicio.getTime()).toBeGreaterThanOrEqual(
          agenda[i - 1].inicio.getTime()
        );
      }
    });

    test("deve retornar agenda vazia para equipamento sem empréstimos", () => {
      const { sistema } = criarAmbiente();

      const agenda = sistema.listarAgendaEquipamento(
        "CAM1",
        d("2027-03-02 00:00")
      );

      expect(agenda).toHaveLength(0);
    });
  });
});
