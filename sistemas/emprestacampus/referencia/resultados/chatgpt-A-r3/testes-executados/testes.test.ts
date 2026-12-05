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
  // -------------------------------------------------------------------------
  // HU01 - Solicitar empréstimo
  // -------------------------------------------------------------------------

  describe("HU01 - Solicitação de empréstimo", () => {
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
        expect(resultado.dados.usuarioId).toBe("est1");
        expect(resultado.dados.equipamentoId).toBe("NB1");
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

    test("não deve permitir que um técnico solicite empréstimo para si mesmo", () => {
      const { sistema } = criarAmbiente();

      const resultado = sistema.solicitarEmprestimo(
        "tec1",
        "NB1",
        d("2027-03-01 10:00"),
        d("2027-03-01 12:00")
      );

      expect(resultado.ok).toBe(false);
    });

    test("não deve permitir solicitação de usuário inexistente", () => {
      const { sistema } = criarAmbiente();

      const resultado = sistema.solicitarEmprestimo(
        "usuario-inexistente",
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
        "EQUIPAMENTO-INEXISTENTE",
        d("2027-03-01 10:00"),
        d("2027-03-01 12:00")
      );

      expect(resultado.ok).toBe(false);
    });
  });

  // -------------------------------------------------------------------------
  // HU02 - Restrições de equipamentos por perfil
  // -------------------------------------------------------------------------

  describe("HU02 - Restrições de equipamentos por perfil", () => {
    test("deve permitir que estudante solicite notebook", () => {
      const { sistema } = criarAmbiente();

      const resultado = sistema.solicitarEmprestimo(
        "est1",
        "NB1",
        d("2027-03-01 10:00"),
        d("2027-03-01 12:00")
      );

      expect(resultado.ok).toBe(true);
    });

    test("deve permitir que estudante solicite câmera", () => {
      const { sistema } = criarAmbiente();

      const resultado = sistema.solicitarEmprestimo(
        "est1",
        "CAM1",
        d("2027-03-01 10:00"),
        d("2027-03-01 12:00")
      );

      expect(resultado.ok).toBe(true);
    });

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

    test("deve permitir que professor solicite notebook", () => {
      const { sistema } = criarAmbiente();

      const resultado = sistema.solicitarEmprestimo(
        "prof1",
        "NB1",
        d("2027-03-01 10:00"),
        d("2027-03-01 12:00")
      );

      expect(resultado.ok).toBe(true);
    });

    test("deve permitir que professor solicite câmera", () => {
      const { sistema } = criarAmbiente();

      const resultado = sistema.solicitarEmprestimo(
        "prof1",
        "CAM1",
        d("2027-03-01 10:00"),
        d("2027-03-01 12:00")
      );

      expect(resultado.ok).toBe(true);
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
  });

  // -------------------------------------------------------------------------
  // HU03 - Validação da duração
  // -------------------------------------------------------------------------

  describe("HU03 - Validação da duração do empréstimo", () => {
    test("deve aceitar empréstimo de estudante com duração mínima de uma hora", () => {
      const { sistema } = criarAmbiente();

      const resultado = sistema.solicitarEmprestimo(
        "est1",
        "NB1",
        d("2027-03-01 10:00"),
        d("2027-03-01 11:00")
      );

      expect(resultado.ok).toBe(true);
    });

    test("deve aceitar empréstimo de estudante com duração máxima de três horas", () => {
      const { sistema } = criarAmbiente();

      const resultado = sistema.solicitarEmprestimo(
        "est1",
        "NB1",
        d("2027-03-01 10:00"),
        d("2027-03-01 13:00")
      );

      expect(resultado.ok).toBe(true);
    });

    test("não deve aceitar empréstimo de estudante com duração inferior a uma hora", () => {
      const { sistema } = criarAmbiente();

      const resultado = sistema.solicitarEmprestimo(
        "est1",
        "NB1",
        d("2027-03-01 10:00"),
        d("2027-03-01 10:59")
      );

      expect(resultado.ok).toBe(false);
    });

    test("não deve aceitar empréstimo de estudante com duração superior a três horas", () => {
      const { sistema } = criarAmbiente();

      const resultado = sistema.solicitarEmprestimo(
        "est1",
        "NB1",
        d("2027-03-01 10:00"),
        d("2027-03-01 13:01")
      );

      expect(resultado.ok).toBe(false);
    });

    test("deve aceitar empréstimo de professor com duração mínima de uma hora", () => {
      const { sistema } = criarAmbiente();

      const resultado = sistema.solicitarEmprestimo(
        "prof1",
        "NB1",
        d("2027-03-01 10:00"),
        d("2027-03-01 11:00")
      );

      expect(resultado.ok).toBe(true);
    });

    test("deve aceitar empréstimo de professor com duração máxima de seis horas", () => {
      const { sistema } = criarAmbiente();

      const resultado = sistema.solicitarEmprestimo(
        "prof1",
        "NB1",
        d("2027-03-01 10:00"),
        d("2027-03-01 16:00")
      );

      expect(resultado.ok).toBe(true);
    });

    test("não deve aceitar empréstimo de professor com duração inferior a uma hora", () => {
      const { sistema } = criarAmbiente();

      const resultado = sistema.solicitarEmprestimo(
        "prof1",
        "NB1",
        d("2027-03-01 10:00"),
        d("2027-03-01 10:30")
      );

      expect(resultado.ok).toBe(false);
    });

    test("não deve aceitar empréstimo de professor com duração superior a seis horas", () => {
      const { sistema } = criarAmbiente();

      const resultado = sistema.solicitarEmprestimo(
        "prof1",
        "NB1",
        d("2027-03-01 10:00"),
        d("2027-03-01 16:01")
      );

      expect(resultado.ok).toBe(false);
    });

    test("não deve aceitar empréstimo cuja devolução ocorra em outro dia", () => {
      const { sistema } = criarAmbiente();

      const resultado = sistema.solicitarEmprestimo(
        "prof1",
        "NB1",
        d("2027-03-01 18:00"),
        d("2027-03-02 00:00")
      );

      expect(resultado.ok).toBe(false);
    });

    test("não deve aceitar horário de devolução anterior ao horário de retirada", () => {
      const { sistema } = criarAmbiente();

      const resultado = sistema.solicitarEmprestimo(
        "est1",
        "NB1",
        d("2027-03-01 12:00"),
        d("2027-03-01 10:00")
      );

      expect(resultado.ok).toBe(false);
    });

    test("não deve aceitar horários iguais para retirada e devolução", () => {
      const { sistema } = criarAmbiente();

      const resultado = sistema.solicitarEmprestimo(
        "est1",
        "NB1",
        d("2027-03-01 10:00"),
        d("2027-03-01 10:00")
      );

      expect(resultado.ok).toBe(false);
    });
  });

  // -------------------------------------------------------------------------
  // HU04 - Antecedência da solicitação
  // -------------------------------------------------------------------------

  describe("HU04 - Antecedência da solicitação", () => {
    test("deve rejeitar retirada com menos de uma hora de antecedência", () => {
      const { sistema } = criarAmbiente(d("2027-03-01 08:00"));

      const resultado = sistema.solicitarEmprestimo(
        "est1",
        "NB1",
        d("2027-03-01 08:59"),
        d("2027-03-01 10:00")
      );

      expect(resultado.ok).toBe(false);
    });

    test("deve aceitar retirada com exatamente uma hora de antecedência", () => {
      const { sistema } = criarAmbiente(d("2027-03-01 08:00"));

      const resultado = sistema.solicitarEmprestimo(
        "est1",
        "NB1",
        d("2027-03-01 09:00"),
        d("2027-03-01 10:00")
      );

      expect(resultado.ok).toBe(true);
    });

    test("deve rejeitar retirada com mais de quinze dias de antecedência", () => {
      const { sistema } = criarAmbiente(d("2027-03-01 08:00"));

      const resultado = sistema.solicitarEmprestimo(
        "est1",
        "NB1",
        d("2027-03-16 08:01"),
        d("2027-03-16 09:01")
      );

      expect(resultado.ok).toBe(false);
    });

    test.skip("deve aceitar retirada com exatamente quinze dias de antecedência", () => {
      const { sistema } = criarAmbiente(d("2027-03-01 08:00"));

      const resultado = sistema.solicitarEmprestimo(
        "est1",
        "NB1",
        d("2027-03-16 09:00"),
        d("2027-03-16 10:00")
      );

      expect(resultado.ok).toBe(true);
    });

    test("não deve aceitar retirada em horário anterior ao momento atual", () => {
      const { sistema } = criarAmbiente(d("2027-03-01 10:00"));

      const resultado = sistema.solicitarEmprestimo(
        "est1",
        "NB1",
        d("2027-03-01 09:00"),
        d("2027-03-01 10:00")
      );

      expect(resultado.ok).toBe(false);
    });
  });

  // -------------------------------------------------------------------------
  // HU05 - Horário de funcionamento
  // -------------------------------------------------------------------------

  describe("HU05 - Horário de funcionamento", () => {
    test("deve aceitar retirada às 08h", () => {
      const { sistema } = criarAmbiente(d("2027-03-01 06:00"));

      const resultado = sistema.solicitarEmprestimo(
        "est1",
        "NB1",
        d("2027-03-01 08:00"),
        d("2027-03-01 09:00")
      );

      expect(resultado.ok).toBe(true);
    });

    test("deve aceitar devolução às 20h", () => {
      const { sistema } = criarAmbiente(d("2027-03-01 06:00"));

      const resultado = sistema.solicitarEmprestimo(
        "est1",
        "NB1",
        d("2027-03-01 17:00"),
        d("2027-03-01 20:00")
      );

      expect(resultado.ok).toBe(true);
    });

    test("não deve permitir retirada antes das 08h", () => {
      const { sistema } = criarAmbiente();

      const resultado = sistema.solicitarEmprestimo(
        "est1",
        "NB1",
        d("2027-03-01 07:59"),
        d("2027-03-01 09:00")
      );

      expect(resultado.ok).toBe(false);
    });

    test("não deve permitir devolução depois das 20h", () => {
      const { sistema } = criarAmbiente();

      const resultado = sistema.solicitarEmprestimo(
        "est1",
        "NB1",
        d("2027-03-01 17:00"),
        d("2027-03-01 20:01")
      );

      expect(resultado.ok).toBe(false);
    });

    test("não deve permitir retirada no sábado", () => {
      const { sistema } = criarAmbiente();

      const resultado = sistema.solicitarEmprestimo(
        "est1",
        "NB1",
        d("2027-03-06 10:00"),
        d("2027-03-06 11:00")
      );

      expect(resultado.ok).toBe(false);
    });

    test("não deve permitir retirada no domingo", () => {
      const { sistema } = criarAmbiente();

      const resultado = sistema.solicitarEmprestimo(
        "est1",
        "NB1",
        d("2027-03-07 10:00"),
        d("2027-03-07 11:00")
      );

      expect(resultado.ok).toBe(false);
    });
  });

  // -------------------------------------------------------------------------
  // HU06 - Conflitos de horários
  // -------------------------------------------------------------------------

  describe("HU06 - Controle de conflitos de horários", () => {
    test("não deve permitir sobreposição total de horários do mesmo equipamento", () => {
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
        "NB1",
        d("2027-03-01 10:00"),
        d("2027-03-01 12:00")
      );

      expect(segundo.ok).toBe(false);
    });

    test("não deve permitir sobreposição parcial no início do empréstimo", () => {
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
        "NB1",
        d("2027-03-01 11:00"),
        d("2027-03-01 13:00")
      );

      expect(segundo.ok).toBe(false);
    });

    test("não deve permitir sobreposição parcial no final do empréstimo", () => {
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
        "NB1",
        d("2027-03-01 09:00"),
        d("2027-03-01 11:00")
      );

      expect(segundo.ok).toBe(false);
    });

    test("deve permitir empréstimos consecutivos quando o primeiro termina exatamente na retirada do segundo", () => {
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
        "NB1",
        d("2027-03-01 12:00"),
        d("2027-03-01 13:00")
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

      const segundo = sistema.solicitarEmprestimo(
        "est2",
        "CAM1",
        d("2027-03-01 10:00"),
        d("2027-03-01 12:00")
      );

      expect(primeiro.ok).toBe(true);
      expect(segundo.ok).toBe(true);
    });
  });

  // -------------------------------------------------------------------------
  // HU07 - Limite de empréstimos ativos
  // -------------------------------------------------------------------------

  describe("HU07 - Limite de empréstimos ativos por pessoa", () => {
    test("deve permitir dois empréstimos ativos para o mesmo usuário", () => {
      const { sistema } = criarAmbiente();

      const primeiro = sistema.solicitarEmprestimo(
        "est1",
        "NB1",
        d("2027-03-01 10:00"),
        d("2027-03-01 11:00")
      );

      const segundo = sistema.solicitarEmprestimo(
        "est1",
        "CAM1",
        d("2027-03-01 10:00"),
        d("2027-03-01 11:00")
      );

      expect(primeiro.ok).toBe(true);
      expect(segundo.ok).toBe(true);
    });

    test("não deve permitir um terceiro empréstimo ativo", () => {
      const { sistema } = criarAmbiente();

      const primeiro = sistema.solicitarEmprestimo(
        "est1",
        "NB1",
        d("2027-03-01 10:00"),
        d("2027-03-01 11:00")
      );

      const segundo = sistema.solicitarEmprestimo(
        "est1",
        "CAM1",
        d("2027-03-01 10:00"),
        d("2027-03-01 11:00")
      );

      expect(primeiro.ok).toBe(true);
      expect(segundo.ok).toBe(true);

      const terceiro = sistema.solicitarEmprestimo(
        "est1",
        "PROJ1",
        d("2027-03-01 10:00"),
        d("2027-03-01 11:00")
      );

      expect(terceiro.ok).toBe(false);
    });

    test("deve contar reservas futuras no limite de dois empréstimos", () => {
      const { sistema } = criarAmbiente();

      const primeiro = sistema.solicitarEmprestimo(
        "est1",
        "NB1",
        d("2027-03-02 10:00"),
        d("2027-03-02 11:00")
      );

      const segundo = sistema.solicitarEmprestimo(
        "est1",
        "CAM1",
        d("2027-03-03 10:00"),
        d("2027-03-03 11:00")
      );

      expect(primeiro.ok).toBe(true);
      expect(segundo.ok).toBe(true);

      const terceiro = sistema.solicitarEmprestimo(
        "est1",
        "PROJ1",
        d("2027-03-04 10:00"),
        d("2027-03-04 11:00")
      );

      expect(terceiro.ok).toBe(false);
    });

    test.skip("deve liberar uma vaga quando um empréstimo atingir seu horário de término", () => {
      const { sistema, relogio } = criarAmbiente();

      const primeiro = sistema.solicitarEmprestimo(
        "est1",
        "NB1",
        d("2027-03-01 10:00"),
        d("2027-03-01 11:00")
      );

      const segundo = sistema.solicitarEmprestimo(
        "est1",
        "CAM1",
        d("2027-03-01 10:00"),
        d("2027-03-01 12:00")
      );

      expect(primeiro.ok).toBe(true);
      expect(segundo.ok).toBe(true);

      relogio.definir(d("2027-03-01 11:00"));

      const terceiro = sistema.solicitarEmprestimo(
        "est1",
        "PROJ1",
        d("2027-03-01 13:00"),
        d("2027-03-01 14:00")
      );

      expect(terceiro.ok).toBe(true);
    });
  });

  // -------------------------------------------------------------------------
  // HU08 - Cancelamento pelo próprio solicitante
  // -------------------------------------------------------------------------

  describe("HU08 - Cancelamento pelo próprio solicitante", () => {
    test("deve permitir cancelamento com mais de uma hora de antecedência", () => {
      const { sistema } = criarAmbiente();

      const emprestimo = sistema.solicitarEmprestimo(
        "est1",
        "NB1",
        d("2027-03-01 10:00"),
        d("2027-03-01 11:00")
      );

      expect(emprestimo.ok).toBe(true);

      if (emprestimo.ok) {
        const resultado = sistema.cancelarEmprestimo(
          "est1",
          emprestimo.dados.id
        );

        expect(resultado.ok).toBe(true);

        if (resultado.ok) {
          expect(resultado.dados.status).toBe("CANCELADO");
        }
      }
    });

    test("deve permitir cancelamento com exatamente uma hora de antecedência", () => {
      const { sistema } = criarAmbiente(d("2027-03-01 09:00"));

      const emprestimo = sistema.solicitarEmprestimo(
        "est1",
        "NB1",
        d("2027-03-01 10:00"),
        d("2027-03-01 11:00")
      );

      expect(emprestimo.ok).toBe(true);

      if (emprestimo.ok) {
        const resultado = sistema.cancelarEmprestimo(
          "est1",
          emprestimo.dados.id
        );

        expect(resultado.ok).toBe(true);
      }
    });

    test.skip("não deve permitir cancelamento com menos de uma hora de antecedência", () => {
      const { sistema } = criarAmbiente(d("2027-03-01 09:01"));

      const emprestimo = sistema.solicitarEmprestimo(
        "est1",
        "NB1",
        d("2027-03-01 10:00"),
        d("2027-03-01 11:00")
      );

      expect(emprestimo.ok).toBe(true);

      if (emprestimo.ok) {
        const resultado = sistema.cancelarEmprestimo(
          "est1",
          emprestimo.dados.id
        );

        expect(resultado.ok).toBe(false);
      }
    });

    test("não deve permitir que um usuário cancele empréstimo de outra pessoa", () => {
      const { sistema } = criarAmbiente();

      const emprestimo = sistema.solicitarEmprestimo(
        "est1",
        "NB1",
        d("2027-03-01 10:00"),
        d("2027-03-01 11:00")
      );

      expect(emprestimo.ok).toBe(true);

      if (emprestimo.ok) {
        const resultado = sistema.cancelarEmprestimo(
          "est2",
          emprestimo.dados.id
        );

        expect(resultado.ok).toBe(false);
      }
    });

    test("não deve permitir cancelamento de empréstimo inexistente", () => {
      const { sistema } = criarAmbiente();

      const resultado = sistema.cancelarEmprestimo(
        "est1",
        "emprestimo-inexistente"
      );

      expect(resultado.ok).toBe(false);
    });

    test("não deve enviar e-mail quando o próprio solicitante cancelar o empréstimo", () => {
      const { sistema, avisos } = criarAmbiente();

      const emprestimo = sistema.solicitarEmprestimo(
        "est1",
        "NB1",
        d("2027-03-01 10:00"),
        d("2027-03-01 11:00")
      );

      expect(emprestimo.ok).toBe(true);

      if (emprestimo.ok) {
        const resultado = sistema.cancelarEmprestimo(
          "est1",
          emprestimo.dados.id
        );

        expect(resultado.ok).toBe(true);
        expect(avisos).toHaveLength(0);
      }
    });

    test("deve liberar o equipamento após cancelamento pelo solicitante", () => {
      const { sistema } = criarAmbiente();

      const primeiro = sistema.solicitarEmprestimo(
        "est1",
        "NB1",
        d("2027-03-01 10:00"),
        d("2027-03-01 12:00")
      );

      expect(primeiro.ok).toBe(true);

      if (primeiro.ok) {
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
      }
    });

    test("não deve permitir cancelar novamente um empréstimo já cancelado", () => {
      const { sistema } = criarAmbiente();

      const emprestimo = sistema.solicitarEmprestimo(
        "est1",
        "NB1",
        d("2027-03-01 10:00"),
        d("2027-03-01 11:00")
      );

      expect(emprestimo.ok).toBe(true);

      if (emprestimo.ok) {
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
      }
    });
  });

  // -------------------------------------------------------------------------
  // HU09 - Cancelamento por técnico
  // -------------------------------------------------------------------------

  describe("HU09 - Cancelamento por técnico", () => {
    test("deve permitir que técnico cancele empréstimo de qualquer usuário", () => {
      const { sistema } = criarAmbiente();

      const emprestimo = sistema.solicitarEmprestimo(
        "est1",
        "NB1",
        d("2027-03-01 10:00"),
        d("2027-03-01 11:00")
      );

      expect(emprestimo.ok).toBe(true);

      if (emprestimo.ok) {
        const resultado = sistema.cancelarEmprestimo(
          "tec1",
          emprestimo.dados.id
        );

        expect(resultado.ok).toBe(true);

        if (resultado.ok) {
          expect(resultado.dados.status).toBe("CANCELADO");
        }
      }
    });

    test("deve permitir cancelamento por técnico com menos de uma hora de antecedência", () => {
      const { sistema } = criarAmbiente(d("2027-03-01 09:30"));

      const emprestimo = sistema.solicitarEmprestimo(
        "est1",
        "NB1",
        d("2027-03-01 10:30"),
        d("2027-03-01 11:30")
      );

      expect(emprestimo.ok).toBe(true);

      if (emprestimo.ok) {
        const resultado = sistema.cancelarEmprestimo(
          "tec1",
          emprestimo.dados.id
        );

        expect(resultado.ok).toBe(true);
      }
    });

    test("deve enviar e-mail ao solicitante quando técnico cancelar empréstimo", () => {
      const { sistema, avisos } = criarAmbiente();

      const emprestimo = sistema.solicitarEmprestimo(
        "est1",
        "NB1",
        d("2027-03-01 10:00"),
        d("2027-03-01 11:00")
      );

      expect(emprestimo.ok).toBe(true);

      if (emprestimo.ok) {
        const resultado = sistema.cancelarEmprestimo(
          "tec1",
          emprestimo.dados.id
        );

        expect(resultado.ok).toBe(true);
        expect(avisos.length).toBeGreaterThan(0);
        expect(avisos[0].destinatario).toBe("ana@campus.edu");
      }
    });

    test("deve liberar equipamento para nova solicitação após cancelamento por técnico", () => {
      const { sistema } = criarAmbiente();

      const primeiro = sistema.solicitarEmprestimo(
        "est1",
        "NB1",
        d("2027-03-01 10:00"),
        d("2027-03-01 12:00")
      );

      expect(primeiro.ok).toBe(true);

      if (primeiro.ok) {
        const cancelamento = sistema.cancelarEmprestimo(
          "tec1",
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
      }
    });
  });

  // -------------------------------------------------------------------------
  // HU10 - Consulta à agenda diária
  // -------------------------------------------------------------------------

  describe("HU10 - Consulta à agenda diária dos equipamentos", () => {
    test("deve retornar agenda vazia quando não houver empréstimos no dia", () => {
      const { sistema } = criarAmbiente();

      const agenda = sistema.listarAgendaEquipamento(
        "NB1",
        d("2027-03-01")
      );

      expect(agenda).toHaveLength(0);
    });

    test("deve retornar empréstimos do equipamento consultado", () => {
      const { sistema } = criarAmbiente();

      const emprestimo = sistema.solicitarEmprestimo(
        "est1",
        "NB1",
        d("2027-03-01 10:00"),
        d("2027-03-01 11:00")
      );

      expect(emprestimo.ok).toBe(true);

      const agenda = sistema.listarAgendaEquipamento(
        "NB1",
        d("2027-03-01")
      );

      expect(agenda).toHaveLength(1);
    });

    test("deve apresentar empréstimos em ordem crescente de horário", () => {
      const { sistema } = criarAmbiente();

      const primeiro = sistema.solicitarEmprestimo(
        "est1",
        "NB1",
        d("2027-03-01 14:00"),
        d("2027-03-01 15:00")
      );

      const segundo = sistema.solicitarEmprestimo(
        "est2",
        "NB1",
        d("2027-03-01 10:00"),
        d("2027-03-01 11:00")
      );

      const terceiro = sistema.solicitarEmprestimo(
        "prof1",
        "NB1",
        d("2027-03-01 12:00"),
        d("2027-03-01 13:00")
      );

      expect(primeiro.ok).toBe(true);
      expect(segundo.ok).toBe(true);
      expect(terceiro.ok).toBe(true);

      const agenda = sistema.listarAgendaEquipamento(
        "NB1",
        d("2027-03-01")
      );

      expect(agenda).toHaveLength(3);
      expect(agenda[0].inicio.getTime()).toBe(d("2027-03-01 10:00").getTime());
      expect(agenda[1].inicio.getTime()).toBe(d("2027-03-01 12:00").getTime());
      expect(agenda[2].inicio.getTime()).toBe(d("2027-03-01 14:00").getTime());
    });

    test("não deve retornar empréstimos de outro equipamento", () => {
      const { sistema } = criarAmbiente();

      const emprestimo = sistema.solicitarEmprestimo(
        "est1",
        "NB1",
        d("2027-03-01 10:00"),
        d("2027-03-01 11:00")
      );

      expect(emprestimo.ok).toBe(true);

      const agenda = sistema.listarAgendaEquipamento(
        "CAM1",
        d("2027-03-01")
      );

      expect(agenda).toHaveLength(0);
    });

    test("não deve retornar empréstimos de outra data", () => {
      const { sistema } = criarAmbiente();

      const emprestimo = sistema.solicitarEmprestimo(
        "est1",
        "NB1",
        d("2027-03-01 10:00"),
        d("2027-03-01 11:00")
      );

      expect(emprestimo.ok).toBe(true);

      const agenda = sistema.listarAgendaEquipamento(
        "NB1",
        d("2027-03-02")
      );

      expect(agenda).toHaveLength(0);
    });

    test("não deve incluir empréstimos cancelados na agenda", () => {
      const { sistema } = criarAmbiente();

      const emprestimo = sistema.solicitarEmprestimo(
        "est1",
        "NB1",
        d("2027-03-01 10:00"),
        d("2027-03-01 11:00")
      );

      expect(emprestimo.ok).toBe(true);

      if (emprestimo.ok) {
        const cancelamento = sistema.cancelarEmprestimo(
          "est1",
          emprestimo.dados.id
        );

        expect(cancelamento.ok).toBe(true);

        const agenda = sistema.listarAgendaEquipamento(
          "NB1",
          d("2027-03-01")
        );

        expect(agenda).toHaveLength(0);
      }
    });

    test("deve retornar agenda vazia para equipamento sem empréstimos", () => {
      const { sistema } = criarAmbiente();

      const agenda = sistema.listarAgendaEquipamento(
        "PROJ1",
        d("2027-03-01")
      );

      expect(agenda).toEqual([]);
    });
  });

  // -------------------------------------------------------------------------
  // Integração entre regras de negócio
  // -------------------------------------------------------------------------

  describe("Integração entre regras de negócio", () => {
    test.skip("deve permitir novo empréstimo após cancelamento quando o usuário atingiu o limite", () => {
      const { sistema } = criarAmbiente();

      const primeiro = sistema.solicitarEmprestimo(
        "est1",
        "NB1",
        d("2027-03-01 10:00"),
        d("2027-03-01 11:00")
      );

      const segundo = sistema.solicitarEmprestimo(
        "est1",
        "CAM1",
        d("2027-03-01 10:00"),
        d("2027-03-01 11:00")
      );

      expect(primeiro.ok).toBe(true);
      expect(segundo.ok).toBe(true);

      if (primeiro.ok) {
        const cancelamento = sistema.cancelarEmprestimo(
          "est1",
          primeiro.dados.id
        );

        expect(cancelamento.ok).toBe(true);

        const terceiro = sistema.solicitarEmprestimo(
          "est1",
          "PROJ1",
          d("2027-03-01 10:00"),
          d("2027-03-01 11:00")
        );

        expect(terceiro.ok).toBe(true);
      }
    });

    test("deve manter empréstimos de outros usuários após cancelamento", () => {
      const { sistema } = criarAmbiente();

      const primeiro = sistema.solicitarEmprestimo(
        "est1",
        "NB1",
        d("2027-03-01 10:00"),
        d("2027-03-01 11:00")
      );

      const segundo = sistema.solicitarEmprestimo(
        "est2",
        "CAM1",
        d("2027-03-01 10:00"),
        d("2027-03-01 11:00")
      );

      expect(primeiro.ok).toBe(true);
      expect(segundo.ok).toBe(true);

      if (primeiro.ok) {
        const cancelamento = sistema.cancelarEmprestimo(
          "est1",
          primeiro.dados.id
        );

        expect(cancelamento.ok).toBe(true);
      }

      const agenda = sistema.listarAgendaEquipamento(
        "CAM1",
        d("2027-03-01")
      );

      expect(agenda).toHaveLength(1);
    });

    test("deve permitir que usuários diferentes utilizem equipamentos distintos respeitando os limites individuais", () => {
      const { sistema } = criarAmbiente();

      const estudante = sistema.solicitarEmprestimo(
        "est1",
        "NB1",
        d("2027-03-01 10:00"),
        d("2027-03-01 11:00")
      );

      const professor = sistema.solicitarEmprestimo(
        "prof1",
        "PROJ1",
        d("2027-03-01 10:00"),
        d("2027-03-01 11:00")
      );

      const outroEstudante = sistema.solicitarEmprestimo(
        "est2",
        "CAM1",
        d("2027-03-01 10:00"),
        d("2027-03-01 11:00")
      );

      expect(estudante.ok).toBe(true);
      expect(professor.ok).toBe(true);
      expect(outroEstudante.ok).toBe(true);
    });
  });
});
