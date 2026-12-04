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
  describe("HU-01 - Solicitar empréstimo", () => {
    test("deve permitir que um estudante solicite um empréstimo", () => {
      const { sistema } = criarAmbiente();

      const resultado = sistema.solicitarEmprestimo(
        "est1",
        "NB1",
        d("2027-03-01 09:00"),
        d("2027-03-01 11:00")
      );

      expect(resultado.ok).toBe(true);
      if (resultado.ok) {
        expect(resultado.dados.status).toBe("ATIVO");
        expect(resultado.dados.usuarioId).toBe("est1");
        expect(resultado.dados.equipamentoId).toBe("NB1");
      }
    });

    test("deve permitir que um professor solicite um empréstimo", () => {
      const { sistema } = criarAmbiente();

      const resultado = sistema.solicitarEmprestimo(
        "prof1",
        "PROJ1",
        d("2027-03-01 09:00"),
        d("2027-03-01 11:00")
      );

      expect(resultado.ok).toBe(true);
    });

    test("deve recusar empréstimo solicitado por técnico", () => {
      const { sistema } = criarAmbiente();

      const resultado = sistema.solicitarEmprestimo(
        "tec1",
        "NB1",
        d("2027-03-01 09:00"),
        d("2027-03-01 11:00")
      );

      expect(resultado.ok).toBe(false);
    });

    test("deve recusar usuário inexistente", () => {
      const { sistema } = criarAmbiente();

      const resultado = sistema.solicitarEmprestimo(
        "inexistente",
        "NB1",
        d("2027-03-01 09:00"),
        d("2027-03-01 11:00")
      );

      expect(resultado.ok).toBe(false);
    });

    test("deve recusar equipamento inexistente", () => {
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

  describe("HU-02 - Validar duração do empréstimo", () => {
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

    test("deve recusar empréstimo com duração inferior a uma hora", () => {
      const { sistema } = criarAmbiente();

      const resultado = sistema.solicitarEmprestimo(
        "est1",
        "NB1",
        d("2027-03-01 09:00"),
        d("2027-03-01 09:59")
      );

      expect(resultado.ok).toBe(false);
    });

    test("deve recusar empréstimo com início e fim iguais", () => {
      const { sistema } = criarAmbiente();

      const resultado = sistema.solicitarEmprestimo(
        "est1",
        "NB1",
        d("2027-03-01 09:00"),
        d("2027-03-01 09:00")
      );

      expect(resultado.ok).toBe(false);
    });

    test("deve recusar empréstimo cujo fim seja anterior ao início", () => {
      const { sistema } = criarAmbiente();

      const resultado = sistema.solicitarEmprestimo(
        "est1",
        "NB1",
        d("2027-03-01 11:00"),
        d("2027-03-01 10:00")
      );

      expect(resultado.ok).toBe(false);
    });

    test("deve aceitar empréstimo de professor com duração exata de seis horas", () => {
      const { sistema } = criarAmbiente();

      const resultado = sistema.solicitarEmprestimo(
        "prof1",
        "PROJ1",
        d("2027-03-01 09:00"),
        d("2027-03-01 15:00")
      );

      expect(resultado.ok).toBe(true);
    });

    test("deve recusar empréstimo com duração superior a seis horas", () => {
      const { sistema } = criarAmbiente();

      const resultado = sistema.solicitarEmprestimo(
        "prof1",
        "PROJ1",
        d("2027-03-01 09:00"),
        d("2027-03-01 15:01")
      );

      expect(resultado.ok).toBe(false);
    });

    test("deve recusar empréstimo que termine em outro dia", () => {
      const { sistema } = criarAmbiente();

      const resultado = sistema.solicitarEmprestimo(
        "prof1",
        "PROJ1",
        d("2027-03-01 19:00"),
        d("2027-03-02 08:00")
      );

      expect(resultado.ok).toBe(false);
    });
  });

  describe("HU-03 - Restrições para estudantes", () => {
    test("deve recusar empréstimo de projetor por estudante", () => {
      const { sistema } = criarAmbiente();

      const resultado = sistema.solicitarEmprestimo(
        "est1",
        "PROJ1",
        d("2027-03-01 09:00"),
        d("2027-03-01 11:00")
      );

      expect(resultado.ok).toBe(false);
    });

    test("deve permitir empréstimo de projetor por professor", () => {
      const { sistema } = criarAmbiente();

      const resultado = sistema.solicitarEmprestimo(
        "prof1",
        "PROJ1",
        d("2027-03-01 09:00"),
        d("2027-03-01 11:00")
      );

      expect(resultado.ok).toBe(true);
    });

    test("deve permitir estudante emprestar notebook por até três horas", () => {
      const { sistema } = criarAmbiente();

      const resultado = sistema.solicitarEmprestimo(
        "est1",
        "NB1",
        d("2027-03-01 09:00"),
        d("2027-03-01 12:00")
      );

      expect(resultado.ok).toBe(true);
    });

    test("deve permitir estudante emprestar câmera por até três horas", () => {
      const { sistema } = criarAmbiente();

      const resultado = sistema.solicitarEmprestimo(
        "est1",
        "CAM1",
        d("2027-03-01 09:00"),
        d("2027-03-01 12:00")
      );

      expect(resultado.ok).toBe(true);
    });

    test("deve recusar estudante que solicite notebook por mais de três horas", () => {
      const { sistema } = criarAmbiente();

      const resultado = sistema.solicitarEmprestimo(
        "est1",
        "NB1",
        d("2027-03-01 09:00"),
        d("2027-03-01 12:01")
      );

      expect(resultado.ok).toBe(false);
    });

    test("deve recusar estudante que solicite câmera por mais de três horas", () => {
      const { sistema } = criarAmbiente();

      const resultado = sistema.solicitarEmprestimo(
        "est1",
        "CAM1",
        d("2027-03-01 09:00"),
        d("2027-03-01 12:01")
      );

      expect(resultado.ok).toBe(false);
    });
  });

  describe("HU-04 - Antecedência da solicitação", () => {
    test("deve aceitar solicitação com exatamente uma hora de antecedência", () => {
      const { sistema } = criarAmbiente(d("2027-03-01 08:00"));

      const resultado = sistema.solicitarEmprestimo(
        "est1",
        "NB1",
        d("2027-03-01 09:00"),
        d("2027-03-01 10:00")
      );

      expect(resultado.ok).toBe(true);
    });

    test("deve recusar solicitação com apenas 59 minutos de antecedência", () => {
      const { sistema } = criarAmbiente(d("2027-03-01 08:00"));

      const resultado = sistema.solicitarEmprestimo(
        "est1",
        "NB1",
        d("2027-03-01 08:59"),
        d("2027-03-01 10:00")
      );

      expect(resultado.ok).toBe(false);
    });

    test("deve recusar solicitação com início no passado", () => {
      const { sistema } = criarAmbiente(d("2027-03-01 10:00"));

      const resultado = sistema.solicitarEmprestimo(
        "est1",
        "NB1",
        d("2027-03-01 09:00"),
        d("2027-03-01 11:00")
      );

      expect(resultado.ok).toBe(false);
    });

    test.skip("deve aceitar solicitação com exatamente quinze dias de antecedência", () => {
      const { sistema } = criarAmbiente(d("2027-03-01 08:00"));

      const resultado = sistema.solicitarEmprestimo(
        "est1",
        "NB1",
        d("2027-03-16 09:00"),
        d("2027-03-16 10:00")
      );

      expect(resultado.ok).toBe(true);
    });

    test("deve recusar solicitação com mais de quinze dias de antecedência", () => {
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
    test("deve aceitar empréstimo iniciado às oito horas", () => {
      const { sistema } = criarAmbiente(d("2027-03-01 07:00"));

      const resultado = sistema.solicitarEmprestimo(
        "est1",
        "NB1",
        d("2027-03-01 08:00"),
        d("2027-03-01 09:00")
      );

      expect(resultado.ok).toBe(true);
    });

    test("deve aceitar empréstimo terminado às vinte horas", () => {
      const { sistema } = criarAmbiente(d("2027-03-01 08:00"));

      const resultado = sistema.solicitarEmprestimo(
        "prof1",
        "PROJ1",
        d("2027-03-01 14:00"),
        d("2027-03-01 20:00")
      );

      expect(resultado.ok).toBe(true);
    });

    test("deve recusar empréstimo iniciado antes das oito horas", () => {
      const { sistema } = criarAmbiente(d("2027-03-01 06:00"));

      const resultado = sistema.solicitarEmprestimo(
        "est1",
        "NB1",
        d("2027-03-01 07:30"),
        d("2027-03-01 09:00")
      );

      expect(resultado.ok).toBe(false);
    });

    test("deve recusar empréstimo terminado depois das vinte horas", () => {
      const { sistema } = criarAmbiente();

      const resultado = sistema.solicitarEmprestimo(
        "prof1",
        "PROJ1",
        d("2027-03-01 18:00"),
        d("2027-03-01 20:30")
      );

      expect(resultado.ok).toBe(false);
    });

    test("deve recusar empréstimo em sábado", () => {
      const { sistema } = criarAmbiente();

      const resultado = sistema.solicitarEmprestimo(
        "est1",
        "NB1",
        d("2027-03-06 09:00"),
        d("2027-03-06 11:00")
      );

      expect(resultado.ok).toBe(false);
    });

    test("deve recusar empréstimo em domingo", () => {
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
    test.skip("deve recusar empréstimos com horários sobrepostos no mesmo equipamento", () => {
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

    test.skip("deve permitir empréstimos com horários encostados", () => {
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

    test.skip("deve permitir novo empréstimo no horário de empréstimo cancelado", () => {
      const { sistema } = criarAmbiente();

      const primeiro = sistema.solicitarEmprestimo(
        "est1",
        "NB1",
        d("2027-03-01 10:00"),
        d("2027-03-01 14:00")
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
        d("2027-03-01 14:00")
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

  describe("HU-07 - Limite de empréstimos ativos por pessoa", () => {
    test("deve recusar terceiro empréstimo ativo para o mesmo usuário", () => {
      const { sistema } = criarAmbiente();

      const primeiro = sistema.solicitarEmprestimo(
        "est1",
        "NB1",
        d("2027-03-01 09:00"),
        d("2027-03-01 10:00")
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
        d("2027-03-01 11:00"),
        d("2027-03-01 12:00")
      );

      expect(terceiro.ok).toBe(false);
    });

    test.skip("deve permitir novo empréstimo após cancelar um dos empréstimos ativos", () => {
      const { sistema } = criarAmbiente();

      const primeiro = sistema.solicitarEmprestimo(
        "est1",
        "NB1",
        d("2027-03-01 09:00"),
        d("2027-03-01 10:00")
      );

      const segundo = sistema.solicitarEmprestimo(
        "est1",
        "CAM1",
        d("2027-03-01 10:00"),
        d("2027-03-01 11:00")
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
        d("2027-03-01 11:00"),
        d("2027-03-01 12:00")
      );

      expect(terceiro.ok).toBe(true);
    });

    test.skip("deve permitir novo empréstimo após o término de um empréstimo anterior", () => {
      const { sistema, relogio } = criarAmbiente();

      const primeiro = sistema.solicitarEmprestimo(
        "est1",
        "NB1",
        d("2027-03-01 09:00"),
        d("2027-03-01 10:00")
      );

      const segundo = sistema.solicitarEmprestimo(
        "est1",
        "CAM1",
        d("2027-03-01 10:00"),
        d("2027-03-01 11:00")
      );

      expect(primeiro.ok).toBe(true);
      expect(segundo.ok).toBe(true);

      relogio.definir(d("2027-03-01 10:00"));

      const terceiro = sistema.solicitarEmprestimo(
        "est1",
        "PROJ1",
        d("2027-03-01 11:00"),
        d("2027-03-01 12:00")
      );

      expect(terceiro.ok).toBe(true);
    });
  });

  describe("HU-08 - Cancelar empréstimo", () => {
    test("deve permitir que o solicitante cancele com uma hora de antecedência", () => {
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

    test("deve recusar cancelamento pelo solicitante com apenas 59 minutos de antecedência", () => {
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

    test("deve recusar cancelamento por outro usuário que não seja técnico", () => {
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

    test("deve permitir que técnico cancele empréstimo com menos de uma hora de antecedência", () => {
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

    test("deve permitir que técnico cancele empréstimo após o início", () => {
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

    test("deve recusar cancelamento de empréstimo inexistente", () => {
      const { sistema } = criarAmbiente();

      const resultado = sistema.cancelarEmprestimo(
        "est1",
        "inexistente"
      );

      expect(resultado.ok).toBe(false);
    });

    test("deve recusar cancelamento por usuário inexistente", () => {
      const { sistema } = criarAmbiente();

      const resultado = sistema.cancelarEmprestimo(
        "inexistente",
        "emprestimo-inexistente"
      );

      expect(resultado.ok).toBe(false);
    });
  });

  describe("HU-09 - Notificações por cancelamento de técnico", () => {
    test("deve enviar notificação ao solicitante quando técnico cancelar empréstimo", () => {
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

    test("não deve enviar notificação quando o próprio solicitante cancelar", () => {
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

    test("não deve enviar notificação quando cancelamento do técnico falhar", () => {
      const { sistema, avisos } = criarAmbiente();

      const resultado = sistema.cancelarEmprestimo(
        "tec1",
        "inexistente"
      );

      expect(resultado.ok).toBe(false);
      expect(avisos).toHaveLength(0);
    });
  });

  describe("HU-10 - Consultar agenda do equipamento", () => {
    test("deve retornar empréstimos ativos do dia ordenados por horário de início", () => {
      const { sistema } = criarAmbiente();

      const primeiro = sistema.solicitarEmprestimo(
        "est1",
        "NB1",
        d("2027-03-01 14:00"),
        d("2027-03-01 16:00")
      );

      const segundo = sistema.solicitarEmprestimo(
        "est2",
        "NB1",
        d("2027-03-01 09:00"),
        d("2027-03-01 11:00")
      );

      expect(primeiro.ok).toBe(true);
      expect(segundo.ok).toBe(true);

      const agenda = sistema.listarAgendaEquipamento(
        "NB1",
        d("2027-03-01 00:00")
      );

      expect(agenda).toHaveLength(2);
      expect(agenda[0].inicio.getTime()).toBe(
        d("2027-03-01 09:00").getTime()
      );
      expect(agenda[1].inicio.getTime()).toBe(
        d("2027-03-01 14:00").getTime()
      );
    });

    test("deve excluir empréstimos cancelados da agenda", () => {
      const { sistema } = criarAmbiente();

      const emprestimo = sistema.solicitarEmprestimo(
        "est1",
        "NB1",
        d("2027-03-01 10:00"),
        d("2027-03-01 12:00")
      );

      expect(emprestimo.ok).toBe(true);
      if (!emprestimo.ok) return;

      const cancelamento = sistema.cancelarEmprestimo(
        "est1",
        emprestimo.dados.id
      );

      expect(cancelamento.ok).toBe(true);

      const agenda = sistema.listarAgendaEquipamento(
        "NB1",
        d("2027-03-01 00:00")
      );

      expect(agenda).toHaveLength(0);
    });

    test("deve retornar lista vazia quando não houver empréstimos no dia", () => {
      const { sistema } = criarAmbiente();

      const agenda = sistema.listarAgendaEquipamento(
        "NB1",
        d("2027-03-02 00:00")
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
      expect(agenda[0].usuarioId).toBe("est2");
    });

    test("deve retornar lista vazia para equipamento sem empréstimos", () => {
      const { sistema } = criarAmbiente();

      const agenda = sistema.listarAgendaEquipamento(
        "PROJ1",
        d("2027-03-01 00:00")
      );

      expect(agenda).toEqual([]);
    });
  });
});
