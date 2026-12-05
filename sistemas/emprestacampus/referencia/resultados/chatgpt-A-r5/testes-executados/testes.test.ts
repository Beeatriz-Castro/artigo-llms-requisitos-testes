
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
// Testes
// ---------------------------------------------------------------------------

describe("EmprestaCampus", () => {
  describe("Solicitação de empréstimos", () => {
    test("deve permitir que um estudante solicite um notebook", () => {
      const { sistema } = criarAmbiente();

      const resultado = sistema.solicitarEmprestimo(
        "est1",
        "NB1",
        d("2027-03-02 10:00"),
        d("2027-03-02 12:00")
      );

      expect(resultado.ok).toBe(true);
    });

    test("deve permitir que um estudante solicite uma câmera", () => {
      const { sistema } = criarAmbiente();

      const resultado = sistema.solicitarEmprestimo(
        "est1",
        "CAM1",
        d("2027-03-02 10:00"),
        d("2027-03-02 12:00")
      );

      expect(resultado.ok).toBe(true);
    });

    test("deve impedir que um estudante solicite um projetor", () => {
      const { sistema } = criarAmbiente();

      const resultado = sistema.solicitarEmprestimo(
        "est1",
        "PROJ1",
        d("2027-03-02 10:00"),
        d("2027-03-02 12:00")
      );

      expect(resultado.ok).toBe(false);
    });

    test("deve permitir que um professor solicite um notebook", () => {
      const { sistema } = criarAmbiente();

      const resultado = sistema.solicitarEmprestimo(
        "prof1",
        "NB1",
        d("2027-03-02 10:00"),
        d("2027-03-02 12:00")
      );

      expect(resultado.ok).toBe(true);
    });

    test("deve permitir que um professor solicite uma câmera", () => {
      const { sistema } = criarAmbiente();

      const resultado = sistema.solicitarEmprestimo(
        "prof1",
        "CAM1",
        d("2027-03-02 10:00"),
        d("2027-03-02 12:00")
      );

      expect(resultado.ok).toBe(true);
    });

    test("deve permitir que um professor solicite um projetor", () => {
      const { sistema } = criarAmbiente();

      const resultado = sistema.solicitarEmprestimo(
        "prof1",
        "PROJ1",
        d("2027-03-02 10:00"),
        d("2027-03-02 12:00")
      );

      expect(resultado.ok).toBe(true);
    });

    test("deve impedir que um técnico solicite empréstimo em nome próprio", () => {
      const { sistema } = criarAmbiente();

      const resultado = sistema.solicitarEmprestimo(
        "tec1",
        "NB1",
        d("2027-03-02 10:00"),
        d("2027-03-02 12:00")
      );

      expect(resultado.ok).toBe(false);
    });

    test("deve rejeitar a solicitação de um usuário inexistente", () => {
      const { sistema } = criarAmbiente();

      const resultado = sistema.solicitarEmprestimo(
        "inexistente",
        "NB1",
        d("2027-03-02 10:00"),
        d("2027-03-02 12:00")
      );

      expect(resultado.ok).toBe(false);
    });

    test("deve rejeitar a solicitação de um equipamento inexistente", () => {
      const { sistema } = criarAmbiente();

      const resultado = sistema.solicitarEmprestimo(
        "est1",
        "INEXISTENTE",
        d("2027-03-02 10:00"),
        d("2027-03-02 12:00")
      );

      expect(resultado.ok).toBe(false);
    });
  });

  describe("Validação da duração", () => {
    test("deve rejeitar empréstimo de estudante com duração inferior a uma hora", () => {
      const { sistema } = criarAmbiente();

      const resultado = sistema.solicitarEmprestimo(
        "est1",
        "NB1",
        d("2027-03-02 10:00"),
        d("2027-03-02 10:59")
      );

      expect(resultado.ok).toBe(false);
    });

    test("deve aceitar empréstimo de estudante com duração de exatamente uma hora", () => {
      const { sistema } = criarAmbiente();

      const resultado = sistema.solicitarEmprestimo(
        "est1",
        "NB1",
        d("2027-03-02 10:00"),
        d("2027-03-02 11:00")
      );

      expect(resultado.ok).toBe(true);
    });

    test("deve aceitar empréstimo de estudante com duração de três horas", () => {
      const { sistema } = criarAmbiente();

      const resultado = sistema.solicitarEmprestimo(
        "est1",
        "NB1",
        d("2027-03-02 10:00"),
        d("2027-03-02 13:00")
      );

      expect(resultado.ok).toBe(true);
    });

    test("deve rejeitar empréstimo de estudante com duração superior a três horas", () => {
      const { sistema } = criarAmbiente();

      const resultado = sistema.solicitarEmprestimo(
        "est1",
        "NB1",
        d("2027-03-02 10:00"),
        d("2027-03-02 13:01")
      );

      expect(resultado.ok).toBe(false);
    });

    test("deve rejeitar empréstimo de professor com duração inferior a uma hora", () => {
      const { sistema } = criarAmbiente();

      const resultado = sistema.solicitarEmprestimo(
        "prof1",
        "NB1",
        d("2027-03-02 10:00"),
        d("2027-03-02 10:59")
      );

      expect(resultado.ok).toBe(false);
    });

    test("deve aceitar empréstimo de professor com duração de exatamente uma hora", () => {
      const { sistema } = criarAmbiente();

      const resultado = sistema.solicitarEmprestimo(
        "prof1",
        "NB1",
        d("2027-03-02 10:00"),
        d("2027-03-02 11:00")
      );

      expect(resultado.ok).toBe(true);
    });

    test("deve aceitar empréstimo de professor com duração de seis horas", () => {
      const { sistema } = criarAmbiente();

      const resultado = sistema.solicitarEmprestimo(
        "prof1",
        "NB1",
        d("2027-03-02 10:00"),
        d("2027-03-02 16:00")
      );

      expect(resultado.ok).toBe(true);
    });

    test("deve rejeitar empréstimo de professor com duração superior a seis horas", () => {
      const { sistema } = criarAmbiente();

      const resultado = sistema.solicitarEmprestimo(
        "prof1",
        "NB1",
        d("2027-03-02 10:00"),
        d("2027-03-02 16:01")
      );

      expect(resultado.ok).toBe(false);
    });

    test("deve rejeitar empréstimo cuja devolução seja anterior à retirada", () => {
      const { sistema } = criarAmbiente();

      const resultado = sistema.solicitarEmprestimo(
        "est1",
        "NB1",
        d("2027-03-02 12:00"),
        d("2027-03-02 10:00")
      );

      expect(resultado.ok).toBe(false);
    });

    test("deve rejeitar empréstimo cuja retirada e devolução tenham o mesmo horário", () => {
      const { sistema } = criarAmbiente();

      const resultado = sistema.solicitarEmprestimo(
        "est1",
        "NB1",
        d("2027-03-02 10:00"),
        d("2027-03-02 10:00")
      );

      expect(resultado.ok).toBe(false);
    });
  });

  describe("Validação da antecedência", () => {
    test("deve rejeitar solicitação com menos de uma hora de antecedência", () => {
      const { sistema } = criarAmbiente();

      const resultado = sistema.solicitarEmprestimo(
        "est1",
        "NB1",
        d("2027-03-01 08:59"),
        d("2027-03-01 10:00")
      );

      expect(resultado.ok).toBe(false);
    });

    test("deve aceitar solicitação com exatamente uma hora de antecedência", () => {
      const { sistema } = criarAmbiente();

      const resultado = sistema.solicitarEmprestimo(
        "est1",
        "NB1",
        d("2027-03-01 09:00"),
        d("2027-03-01 10:00")
      );

      expect(resultado.ok).toBe(true);
    });

    test("deve rejeitar solicitação com mais de quinze dias de antecedência", () => {
      const { sistema } = criarAmbiente();

      const resultado = sistema.solicitarEmprestimo(
        "est1",
        "NB1",
        d("2027-03-16 09:00"),
        d("2027-03-16 10:00")
      );

      expect(resultado.ok).toBe(false);
    });

    test("deve aceitar solicitação com exatamente quinze dias de antecedência", () => {
      const { sistema } = criarAmbiente();

      const resultado = sistema.solicitarEmprestimo(
        "est1",
        "NB1",
        d("2027-03-16 08:00"),
        d("2027-03-16 09:00")
      );

      expect(resultado.ok).toBe(true);
    });
  });

  describe("Horário de funcionamento", () => {
    test("deve aceitar empréstimo iniciado às 8h", () => {
      const { sistema } = criarAmbiente();

      const resultado = sistema.solicitarEmprestimo(
        "est1",
        "NB1",
        d("2027-03-02 08:00"),
        d("2027-03-02 09:00")
      );

      expect(resultado.ok).toBe(true);
    });

    test("deve aceitar empréstimo finalizado às 20h", () => {
      const { sistema } = criarAmbiente();

      const resultado = sistema.solicitarEmprestimo(
        "est1",
        "NB1",
        d("2027-03-02 19:00"),
        d("2027-03-02 20:00")
      );

      expect(resultado.ok).toBe(true);
    });

    test("deve rejeitar retirada antes das 8h", () => {
      const { sistema } = criarAmbiente();

      const resultado = sistema.solicitarEmprestimo(
        "est1",
        "NB1",
        d("2027-03-02 07:59"),
        d("2027-03-02 09:00")
      );

      expect(resultado.ok).toBe(false);
    });

    test("deve rejeitar devolução antes das 8h", () => {
      const { sistema } = criarAmbiente();

      const resultado = sistema.solicitarEmprestimo(
        "est1",
        "NB1",
        d("2027-03-02 08:00"),
        d("2027-03-02 08:59")
      );

      expect(resultado.ok).toBe(false);
    });

    test("deve rejeitar retirada depois das 20h", () => {
      const { sistema } = criarAmbiente();

      const resultado = sistema.solicitarEmprestimo(
        "est1",
        "NB1",
        d("2027-03-02 20:01"),
        d("2027-03-02 21:01")
      );

      expect(resultado.ok).toBe(false);
    });

    test("deve rejeitar devolução depois das 20h", () => {
      const { sistema } = criarAmbiente();

      const resultado = sistema.solicitarEmprestimo(
        "est1",
        "NB1",
        d("2027-03-02 19:00"),
        d("2027-03-02 20:01")
      );

      expect(resultado.ok).toBe(false);
    });

    test("deve rejeitar empréstimo em sábado", () => {
      const { sistema } = criarAmbiente();

      const resultado = sistema.solicitarEmprestimo(
        "prof1",
        "NB1",
        d("2027-03-06 10:00"),
        d("2027-03-06 12:00")
      );

      expect(resultado.ok).toBe(false);
    });

    test("deve rejeitar empréstimo em domingo", () => {
      const { sistema } = criarAmbiente();

      const resultado = sistema.solicitarEmprestimo(
        "prof1",
        "NB1",
        d("2027-03-07 10:00"),
        d("2027-03-07 12:00")
      );

      expect(resultado.ok).toBe(false);
    });

    test("deve rejeitar empréstimo que comece em dia útil e termine no sábado", () => {
      const { sistema } = criarAmbiente();

      const resultado = sistema.solicitarEmprestimo(
        "prof1",
        "NB1",
        d("2027-03-05 19:00"),
        d("2027-03-06 10:00")
      );

      expect(resultado.ok).toBe(false);
    });
  });

  describe("Conflitos de agendamento", () => {
    test("deve rejeitar empréstimo com sobreposição total de período", () => {
      const { sistema } = criarAmbiente();

      const primeiro = sistema.solicitarEmprestimo(
        "est1",
        "NB1",
        d("2027-03-02 10:00"),
        d("2027-03-02 12:00")
      );

      expect(primeiro.ok).toBe(true);

      const segundo = sistema.solicitarEmprestimo(
        "est2",
        "NB1",
        d("2027-03-02 10:00"),
        d("2027-03-02 12:00")
      );

      expect(segundo.ok).toBe(false);
    });

    test("deve rejeitar empréstimo com sobreposição parcial no início", () => {
      const { sistema } = criarAmbiente();

      sistema.solicitarEmprestimo(
        "est1",
        "NB1",
        d("2027-03-02 10:00"),
        d("2027-03-02 12:00")
      );

      const resultado = sistema.solicitarEmprestimo(
        "est2",
        "NB1",
        d("2027-03-02 11:00"),
        d("2027-03-02 13:00")
      );

      expect(resultado.ok).toBe(false);
    });

    test("deve rejeitar empréstimo com sobreposição parcial no final", () => {
      const { sistema } = criarAmbiente();

      sistema.solicitarEmprestimo(
        "est1",
        "NB1",
        d("2027-03-02 10:00"),
        d("2027-03-02 12:00")
      );

      const resultado = sistema.solicitarEmprestimo(
        "est2",
        "NB1",
        d("2027-03-02 09:00"),
        d("2027-03-02 11:00")
      );

      expect(resultado.ok).toBe(false);
    });

    test("deve permitir empréstimos consecutivos quando o segundo começa exatamente no término do primeiro", () => {
      const { sistema } = criarAmbiente();

      const primeiro = sistema.solicitarEmprestimo(
        "est1",
        "NB1",
        d("2027-03-02 10:00"),
        d("2027-03-02 12:00")
      );

      expect(primeiro.ok).toBe(true);

      const segundo = sistema.solicitarEmprestimo(
        "est2",
        "NB1",
        d("2027-03-02 12:00"),
        d("2027-03-02 14:00")
      );

      expect(segundo.ok).toBe(true);
    });

    test("deve permitir empréstimos simultâneos de equipamentos diferentes", () => {
      const { sistema } = criarAmbiente();

      const primeiro = sistema.solicitarEmprestimo(
        "est1",
        "NB1",
        d("2027-03-02 10:00"),
        d("2027-03-02 12:00")
      );

      expect(primeiro.ok).toBe(true);

      const segundo = sistema.solicitarEmprestimo(
        "est2",
        "CAM1",
        d("2027-03-02 10:00"),
        d("2027-03-02 12:00")
      );

      expect(segundo.ok).toBe(true);
    });

    test("deve permitir reservar novamente um equipamento após o cancelamento da reserva anterior", () => {
      const { sistema } = criarAmbiente();

      const primeiro = sistema.solicitarEmprestimo(
        "est1",
        "NB1",
        d("2027-03-02 10:00"),
        d("2027-03-02 12:00")
      );

      expect(primeiro.ok).toBe(true);

      if (!primeiro.ok) return;

      const cancelamento = sistema.cancelarEmprestimo("est1", primeiro.dados.id);

      expect(cancelamento.ok).toBe(true);

      const segundo = sistema.solicitarEmprestimo(
        "est2",
        "NB1",
        d("2027-03-02 10:00"),
        d("2027-03-02 12:00")
      );

      expect(segundo.ok).toBe(true);
    });
  });

  describe("Limite de empréstimos por pessoa", () => {
    test("deve permitir que o usuário tenha dois empréstimos ativos", () => {
      const { sistema } = criarAmbiente();

      const primeiro = sistema.solicitarEmprestimo(
        "est1",
        "NB1",
        d("2027-03-02 10:00"),
        d("2027-03-02 12:00")
      );

      expect(primeiro.ok).toBe(true);

      const segundo = sistema.solicitarEmprestimo(
        "est1",
        "CAM1",
        d("2027-03-02 10:00"),
        d("2027-03-02 12:00")
      );

      expect(segundo.ok).toBe(true);
    });

    test("deve rejeitar um terceiro empréstimo ativo", () => {
      const { sistema } = criarAmbiente();

      const primeiro = sistema.solicitarEmprestimo(
        "est1",
        "NB1",
        d("2027-03-02 10:00"),
        d("2027-03-02 12:00")
      );

      expect(primeiro.ok).toBe(true);

      const segundo = sistema.solicitarEmprestimo(
        "est1",
        "CAM1",
        d("2027-03-02 10:00"),
        d("2027-03-02 12:00")
      );

      expect(segundo.ok).toBe(true);

      const terceiro = sistema.solicitarEmprestimo(
        "est1",
        "PROJ1",
        d("2027-03-02 10:00"),
        d("2027-03-02 12:00")
      );

      expect(terceiro.ok).toBe(false);
    });

    test.skip("deve liberar o limite após o cancelamento de um empréstimo", () => {
      const { sistema } = criarAmbiente();

      const primeiro = sistema.solicitarEmprestimo(
        "est1",
        "NB1",
        d("2027-03-02 10:00"),
        d("2027-03-02 12:00")
      );

      expect(primeiro.ok).toBe(true);

      const segundo = sistema.solicitarEmprestimo(
        "est1",
        "CAM1",
        d("2027-03-02 10:00"),
        d("2027-03-02 12:00")
      );

      expect(segundo.ok).toBe(true);

      if (!primeiro.ok) return;

      const cancelamento = sistema.cancelarEmprestimo("est1", primeiro.dados.id);

      expect(cancelamento.ok).toBe(true);

      const terceiro = sistema.solicitarEmprestimo(
        "est1",
        "PROJ1",
        d("2027-03-02 10:00"),
        d("2027-03-02 12:00")
      );

      expect(terceiro.ok).toBe(true);
    });

    test.skip("deve liberar o limite quando um empréstimo atingir o horário de término", () => {
      const { sistema, relogio } = criarAmbiente();

      const primeiro = sistema.solicitarEmprestimo(
        "est1",
        "NB1",
        d("2027-03-02 10:00"),
        d("2027-03-02 12:00")
      );

      expect(primeiro.ok).toBe(true);

      const segundo = sistema.solicitarEmprestimo(
        "est1",
        "CAM1",
        d("2027-03-02 10:00"),
        d("2027-03-02 12:00")
      );

      expect(segundo.ok).toBe(true);

      relogio.definir(d("2027-03-02 12:00"));

      const terceiro = sistema.solicitarEmprestimo(
        "est1",
        "PROJ1",
        d("2027-03-03 10:00"),
        d("2027-03-03 12:00")
      );

      expect(terceiro.ok).toBe(true);
    });

    test("deve considerar empréstimos agendados para datas futuras no limite de dois", () => {
      const { sistema } = criarAmbiente();

      const primeiro = sistema.solicitarEmprestimo(
        "est1",
        "NB1",
        d("2027-03-10 10:00"),
        d("2027-03-10 12:00")
      );

      expect(primeiro.ok).toBe(true);

      const segundo = sistema.solicitarEmprestimo(
        "est1",
        "CAM1",
        d("2027-03-11 10:00"),
        d("2027-03-11 12:00")
      );

      expect(segundo.ok).toBe(true);

      const terceiro = sistema.solicitarEmprestimo(
        "est1",
        "PROJ1",
        d("2027-03-12 10:00"),
        d("2027-03-12 12:00")
      );

      expect(terceiro.ok).toBe(false);
    });

    test.skip("deve permitir que usuários diferentes tenham seus próprios limites de empréstimos", () => {
      const { sistema } = criarAmbiente();

      const primeiro = sistema.solicitarEmprestimo(
        "est1",
        "NB1",
        d("2027-03-02 10:00"),
        d("2027-03-02 12:00")
      );

      expect(primeiro.ok).toBe(true);

      const segundo = sistema.solicitarEmprestimo(
        "est1",
        "CAM1",
        d("2027-03-02 10:00"),
        d("2027-03-02 12:00")
      );

      expect(segundo.ok).toBe(true);

      const terceiro = sistema.solicitarEmprestimo(
        "est2",
        "PROJ1",
        d("2027-03-02 10:00"),
        d("2027-03-02 12:00")
      );

      expect(terceiro.ok).toBe(true);
    });
  });

  describe("Cancelamento de empréstimos por estudantes e professores", () => {
    test("deve permitir que o usuário cancele seu próprio empréstimo com mais de uma hora de antecedência", () => {
      const { sistema } = criarAmbiente();

      const solicitacao = sistema.solicitarEmprestimo(
        "est1",
        "NB1",
        d("2027-03-02 10:00"),
        d("2027-03-02 12:00")
      );

      expect(solicitacao.ok).toBe(true);

      if (!solicitacao.ok) return;

      const resultado = sistema.cancelarEmprestimo("est1", solicitacao.dados.id);

      expect(resultado.ok).toBe(true);
    });

    test("deve permitir que o usuário cancele seu próprio empréstimo faltando exatamente uma hora", () => {
      const { sistema, relogio } = criarAmbiente();

      const solicitacao = sistema.solicitarEmprestimo(
        "est1",
        "NB1",
        d("2027-03-02 10:00"),
        d("2027-03-02 12:00")
      );

      expect(solicitacao.ok).toBe(true);

      if (!solicitacao.ok) return;

      relogio.definir(d("2027-03-02 09:00"));

      const resultado = sistema.cancelarEmprestimo("est1", solicitacao.dados.id);

      expect(resultado.ok).toBe(true);
    });

    test("deve rejeitar cancelamento pelo usuário faltando menos de uma hora para a retirada", () => {
      const { sistema, relogio } = criarAmbiente();

      const solicitacao = sistema.solicitarEmprestimo(
        "est1",
        "NB1",
        d("2027-03-02 10:00"),
        d("2027-03-02 12:00")
      );

      expect(solicitacao.ok).toBe(true);

      if (!solicitacao.ok) return;

      relogio.definir(d("2027-03-02 09:01"));

      const resultado = sistema.cancelarEmprestimo("est1", solicitacao.dados.id);

      expect(resultado.ok).toBe(false);
    });

    test("não deve enviar e-mail quando o próprio usuário cancela seu empréstimo", () => {
      const { sistema, avisos } = criarAmbiente();

      const solicitacao = sistema.solicitarEmprestimo(
        "est1",
        "NB1",
        d("2027-03-02 10:00"),
        d("2027-03-02 12:00")
      );

      expect(solicitacao.ok).toBe(true);

      if (!solicitacao.ok) return;

      const resultado = sistema.cancelarEmprestimo("est1", solicitacao.dados.id);

      expect(resultado.ok).toBe(true);
      expect(avisos).toHaveLength(0);
    });

    test("deve permitir que um professor cancele seu próprio empréstimo", () => {
      const { sistema } = criarAmbiente();

      const solicitacao = sistema.solicitarEmprestimo(
        "prof1",
        "PROJ1",
        d("2027-03-02 10:00"),
        d("2027-03-02 12:00")
      );

      expect(solicitacao.ok).toBe(true);

      if (!solicitacao.ok) return;

      const resultado = sistema.cancelarEmprestimo("prof1", solicitacao.dados.id);

      expect(resultado.ok).toBe(true);
    });

    test("deve impedir que um usuário cancele empréstimo de outra pessoa", () => {
      const { sistema } = criarAmbiente();

      const solicitacao = sistema.solicitarEmprestimo(
        "est1",
        "NB1",
        d("2027-03-02 10:00"),
        d("2027-03-02 12:00")
      );

      expect(solicitacao.ok).toBe(true);

      if (!solicitacao.ok) return;

      const resultado = sistema.cancelarEmprestimo("est2", solicitacao.dados.id);

      expect(resultado.ok).toBe(false);
    });

    test("deve impedir que um usuário inexistente cancele um empréstimo", () => {
      const { sistema } = criarAmbiente();

      const resultado = sistema.cancelarEmprestimo("inexistente", "emprestimo-inexistente");

      expect(resultado.ok).toBe(false);
    });

    test("deve rejeitar cancelamento de um empréstimo inexistente", () => {
      const { sistema } = criarAmbiente();

      const resultado = sistema.cancelarEmprestimo("est1", "emprestimo-inexistente");

      expect(resultado.ok).toBe(false);
    });
  });

  describe("Cancelamento de empréstimos por técnicos", () => {
    test("deve permitir que um técnico cancele empréstimo de outro usuário", () => {
      const { sistema } = criarAmbiente();

      const solicitacao = sistema.solicitarEmprestimo(
        "est1",
        "NB1",
        d("2027-03-02 10:00"),
        d("2027-03-02 12:00")
      );

      expect(solicitacao.ok).toBe(true);

      if (!solicitacao.ok) return;

      const resultado = sistema.cancelarEmprestimo("tec1", solicitacao.dados.id);

      expect(resultado.ok).toBe(true);
    });

    test("deve permitir que um técnico cancele empréstimo independentemente do horário", () => {
      const { sistema, relogio } = criarAmbiente();

      const solicitacao = sistema.solicitarEmprestimo(
        "est1",
        "NB1",
        d("2027-03-02 10:00"),
        d("2027-03-02 12:00")
      );

      expect(solicitacao.ok).toBe(true);

      if (!solicitacao.ok) return;

      relogio.definir(d("2027-03-02 09:59"));

      const resultado = sistema.cancelarEmprestimo("tec1", solicitacao.dados.id);

      expect(resultado.ok).toBe(true);
    });

    test("deve permitir que um técnico cancele empréstimo após o horário de retirada", () => {
      const { sistema, relogio } = criarAmbiente();

      const solicitacao = sistema.solicitarEmprestimo(
        "est1",
        "NB1",
        d("2027-03-02 10:00"),
        d("2027-03-02 12:00")
      );

      expect(solicitacao.ok).toBe(true);

      if (!solicitacao.ok) return;

      relogio.definir(d("2027-03-02 11:00"));

      const resultado = sistema.cancelarEmprestimo("tec1", solicitacao.dados.id);

      expect(resultado.ok).toBe(true);
    });

    test("deve enviar e-mail ao usuário quando um técnico cancelar seu empréstimo", () => {
      const { sistema, avisos } = criarAmbiente();

      const solicitacao = sistema.solicitarEmprestimo(
        "est1",
        "NB1",
        d("2027-03-02 10:00"),
        d("2027-03-02 12:00")
      );

      expect(solicitacao.ok).toBe(true);

      if (!solicitacao.ok) return;

      const resultado = sistema.cancelarEmprestimo("tec1", solicitacao.dados.id);

      expect(resultado.ok).toBe(true);
      expect(avisos).toHaveLength(1);
      expect(avisos[0].destinatario).toBe("ana@campus.edu");
    });

    test("deve enviar e-mail ao professor quando um técnico cancelar seu empréstimo", () => {
      const { sistema, avisos } = criarAmbiente();

      const solicitacao = sistema.solicitarEmprestimo(
        "prof1",
        "PROJ1",
        d("2027-03-02 10:00"),
        d("2027-03-02 12:00")
      );

      expect(solicitacao.ok).toBe(true);

      if (!solicitacao.ok) return;

      const resultado = sistema.cancelarEmprestimo("tec1", solicitacao.dados.id);

      expect(resultado.ok).toBe(true);
      expect(avisos).toHaveLength(1);
      expect(avisos[0].destinatario).toBe("carlos@campus.edu");
    });

    test("não deve enviar e-mail quando o cancelamento pelo técnico falhar", () => {
      const { sistema, avisos } = criarAmbiente();

      const resultado = sistema.cancelarEmprestimo("tec1", "inexistente");

      expect(resultado.ok).toBe(false);
      expect(avisos).toHaveLength(0);
    });
  });

  describe("Agenda diária dos equipamentos", () => {
    test("deve retornar empréstimos registrados para o equipamento na data consultada", () => {
      const { sistema } = criarAmbiente();

      const solicitacao = sistema.solicitarEmprestimo(
        "est1",
        "NB1",
        d("2027-03-02 10:00"),
        d("2027-03-02 12:00")
      );

      expect(solicitacao.ok).toBe(true);

      const agenda = sistema.listarAgendaEquipamento("NB1", d("2027-03-02"));

      expect(agenda).toHaveLength(1);
    });

    test("deve retornar os empréstimos em ordem cronológica crescente", () => {
      const { sistema } = criarAmbiente();

      const primeiro = sistema.solicitarEmprestimo(
        "est1",
        "NB1",
        d("2027-03-02 14:00"),
        d("2027-03-02 16:00")
      );

      expect(primeiro.ok).toBe(true);

      const segundo = sistema.solicitarEmprestimo(
        "est2",
        "NB1",
        d("2027-03-02 10:00"),
        d("2027-03-02 12:00")
      );

      expect(segundo.ok).toBe(true);

      const terceiro = sistema.solicitarEmprestimo(
        "prof1",
        "NB1",
        d("2027-03-02 12:00"),
        d("2027-03-02 13:00")
      );

      expect(terceiro.ok).toBe(true);

      const agenda = sistema.listarAgendaEquipamento("NB1", d("2027-03-02"));

      expect(agenda).toHaveLength(3);
      expect(agenda[0].inicio.getTime()).toBe(d("2027-03-02 10:00").getTime());
      expect(agenda[1].inicio.getTime()).toBe(d("2027-03-02 12:00").getTime());
      expect(agenda[2].inicio.getTime()).toBe(d("2027-03-02 14:00").getTime());
    });

    test("deve retornar uma agenda vazia quando não houver empréstimos na data", () => {
      const { sistema } = criarAmbiente();

      const agenda = sistema.listarAgendaEquipamento("NB1", d("2027-03-02"));

      expect(agenda).toHaveLength(0);
    });

    test("deve retornar somente empréstimos do equipamento consultado", () => {
      const { sistema } = criarAmbiente();

      const primeiro = sistema.solicitarEmprestimo(
        "est1",
        "NB1",
        d("2027-03-02 10:00"),
        d("2027-03-02 12:00")
      );

      expect(primeiro.ok).toBe(true);

      const segundo = sistema.solicitarEmprestimo(
        "est2",
        "CAM1",
        d("2027-03-02 10:00"),
        d("2027-03-02 12:00")
      );

      expect(segundo.ok).toBe(true);

      const agenda = sistema.listarAgendaEquipamento("NB1", d("2027-03-02"));

      expect(agenda).toHaveLength(1);
      expect(agenda.every((emprestimo) => emprestimo.equipamentoId === "NB1")).toBe(true);
    });

    test("deve retornar somente empréstimos da data consultada", () => {
      const { sistema } = criarAmbiente();

      const primeiro = sistema.solicitarEmprestimo(
        "est1",
        "NB1",
        d("2027-03-02 10:00"),
        d("2027-03-02 12:00")
      );

      expect(primeiro.ok).toBe(true);

      const segundo = sistema.solicitarEmprestimo(
        "est2",
        "NB1",
        d("2027-03-03 10:00"),
        d("2027-03-03 12:00")
      );

      expect(segundo.ok).toBe(true);

      const agenda = sistema.listarAgendaEquipamento("NB1", d("2027-03-02"));

      expect(agenda).toHaveLength(1);
      expect(agenda[0].inicio.getDate()).toBe(2);
    });

    test("deve remover da agenda o empréstimo cancelado", () => {
      const { sistema } = criarAmbiente();

      const solicitacao = sistema.solicitarEmprestimo(
        "est1",
        "NB1",
        d("2027-03-02 10:00"),
        d("2027-03-02 12:00")
      );

      expect(solicitacao.ok).toBe(true);

      if (!solicitacao.ok) return;

      const cancelamento = sistema.cancelarEmprestimo("est1", solicitacao.dados.id);

      expect(cancelamento.ok).toBe(true);

      const agenda = sistema.listarAgendaEquipamento("NB1", d("2027-03-02"));

      expect(agenda).toHaveLength(0);
    });

    test("deve rejeitar ou retornar agenda vazia para equipamento inexistente", () => {
      const { sistema } = criarAmbiente();

      expect(() =>
        sistema.listarAgendaEquipamento("INEXISTENTE", d("2027-03-02"))
      ).not.toThrow();
    });
  });

  describe("Estado e persistência dos empréstimos", () => {
    test("deve manter os dados do empréstimo após seu cancelamento", () => {
      const { sistema } = criarAmbiente();

      const solicitacao = sistema.solicitarEmprestimo(
        "est1",
        "NB1",
        d("2027-03-02 10:00"),
        d("2027-03-02 12:00")
      );

      expect(solicitacao.ok).toBe(true);

      if (!solicitacao.ok) return;

      const id = solicitacao.dados.id;

      const cancelamento = sistema.cancelarEmprestimo("est1", id);

      expect(cancelamento.ok).toBe(true);

      if (!cancelamento.ok) return;

      expect(cancelamento.dados.id).toBe(id);
      expect(cancelamento.dados.usuarioId).toBe("est1");
      expect(cancelamento.dados.equipamentoId).toBe("NB1");
      expect(cancelamento.dados.status).toBe("CANCELADO");
    });

    test("deve preservar os dados originais do empréstimo após o cancelamento por técnico", () => {
      const { sistema } = criarAmbiente();

      const solicitacao = sistema.solicitarEmprestimo(
        "est1",
        "NB1",
        d("2027-03-02 10:00"),
        d("2027-03-02 12:00")
      );

      expect(solicitacao.ok).toBe(true);

      if (!solicitacao.ok) return;

      const cancelamento = sistema.cancelarEmprestimo("tec1", solicitacao.dados.id);

      expect(cancelamento.ok).toBe(true);

      if (!cancelamento.ok) return;

      expect(cancelamento.dados.usuarioId).toBe("est1");
      expect(cancelamento.dados.equipamentoId).toBe("NB1");
      expect(cancelamento.dados.inicio.getTime()).toBe(
        d("2027-03-02 10:00").getTime()
      );
      expect(cancelamento.dados.fim.getTime()).toBe(
        d("2027-03-02 12:00").getTime()
      );
      expect(cancelamento.dados.status).toBe("CANCELADO");
    });

    test("deve impedir o cancelamento duplicado de um empréstimo", () => {
      const { sistema } = criarAmbiente();

      const solicitacao = sistema.solicitarEmprestimo(
        "est1",
        "NB1",
        d("2027-03-02 10:00"),
        d("2027-03-02 12:00")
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

    test("deve impedir que um empréstimo cancelado seja cancelado novamente por técnico", () => {
      const { sistema } = criarAmbiente();

      const solicitacao = sistema.solicitarEmprestimo(
        "est1",
        "NB1",
        d("2027-03-02 10:00"),
        d("2027-03-02 12:00")
      );

      expect(solicitacao.ok).toBe(true);

      if (!solicitacao.ok) return;

      const primeiroCancelamento = sistema.cancelarEmprestimo(
        "tec1",
        solicitacao.dados.id
      );

      expect(primeiroCancelamento.ok).toBe(true);

      const segundoCancelamento = sistema.cancelarEmprestimo(
        "tec1",
        solicitacao.dados.id
      );

      expect(segundoCancelamento.ok).toBe(false);
    });

    test("deve permitir que empréstimos de usuários diferentes mantenham identificadores distintos", () => {
      const { sistema } = criarAmbiente();

      const primeiro = sistema.solicitarEmprestimo(
        "est1",
        "NB1",
        d("2027-03-02 10:00"),
        d("2027-03-02 12:00")
      );

      expect(primeiro.ok).toBe(true);

      const segundo = sistema.solicitarEmprestimo(
        "est2",
        "CAM1",
        d("2027-03-02 10:00"),
        d("2027-03-02 12:00")
      );

      expect(segundo.ok).toBe(true);

      if (!primeiro.ok || !segundo.ok) return;

      expect(primeiro.dados.id).not.toBe(segundo.dados.id);
    });
  });
});
