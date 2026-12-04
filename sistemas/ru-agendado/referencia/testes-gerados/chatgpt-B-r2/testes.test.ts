import { SistemaRU } from "../src/sistema-ru-agendado";
import { Notificador, Usuario } from "../src/tipos";

// ---------------------------------------------------------------------------
// Preparação (pode usar e adaptar à vontade)
// ---------------------------------------------------------------------------

// Momento no horário local: d("2027-03-01 08:00") = 1º de março de 2027, 8h.
const d = (texto: string) => new Date(texto.replace(" ", "T"));

// Só o dia, no horário local: dia("2027-03-03") = 3 de março de 2027.
// (Não use new Date("2027-03-03"): sem horário, o JavaScript lê como meia-noite UTC,
// que no Brasil ainda pode ser o dia anterior.)
const dia = (texto: string) => {
  const [ano, mes, numero] = texto.split("-").map(Number);
  return new Date(ano, mes - 1, numero);
};

const usuarios: Usuario[] = [
  { id: "est1", nome: "Lucas", perfil: "ESTUDANTE", email: "lucas@alu.ufc.br" },
  { id: "est2", nome: "Bia", perfil: "ESTUDANTE", email: "bia@alu.ufc.br" },
  { id: "est3", nome: "Caio", perfil: "ESTUDANTE", email: "caio@alu.ufc.br" },
  { id: "est4", nome: "Duda", perfil: "ESTUDANTE", email: "duda@alu.ufc.br" },
  { id: "srv1", nome: "Prof. Marcos", perfil: "SERVIDOR", email: "marcos@ufc.br" },
  { id: "adm", nome: "Fátima (administração)", perfil: "ADMINISTRACAO", email: "ru@ufc.br" },
];

// Vagas pequenas para os testes: 3 no almoço e 2 no jantar de cada dia.
const vagas = { ALMOCO: 3, JANTAR: 2 };

// Momento atual para o sistema.
let agora: Date;
let notificador: { notificar: jest.Mock };
let sistema: SistemaRU;

beforeEach(() => {
  agora = d("2027-03-01 08:00");
  notificador = { notificar: jest.fn() };
  sistema = new SistemaRU({
    usuarios,
    vagas,
    notificador: notificador as Notificador,
    relogio: { agora: () => agora },
  });
});

// ---------------------------------------------------------------------------
// Testes auxiliares
// ---------------------------------------------------------------------------

const reservar = (
  usuarioId = "est1",
  data = dia("2027-03-02"),
  refeicao: "ALMOCO" | "JANTAR" = "ALMOCO",
  prato: "TRADICIONAL" | "VEGETARIANO" = "TRADICIONAL",
) => sistema.reservarRefeicao(usuarioId, data, refeicao, prato);

const cancelar = (usuarioId: string, reservaId: string) =>
  sistema.cancelarReserva(usuarioId, reservaId);

const reservarQuatro = (usuarioId = "est1") => {
  const datas = [
    dia("2027-03-02"),
    dia("2027-03-03"),
    dia("2027-03-04"),
    dia("2027-03-05"),
  ];

  return datas.map((data) =>
    sistema.reservarRefeicao(usuarioId, data, "ALMOCO", "TRADICIONAL"),
  );
};

// ---------------------------------------------------------------------------
// Testes
// ---------------------------------------------------------------------------

describe("RU Agendado", () => {
  // -------------------------------------------------------------------------
  // HU-01 - Reservar refeições
  // -------------------------------------------------------------------------

  describe("HU-01 - Reservas por estudantes, servidores e administração", () => {
    test("deve permitir que um estudante reserve uma refeição", () => {
      const resultado = reservar("est1");

      expect(resultado.ok).toBe(true);

      if (resultado.ok) {
        expect(resultado.valor.usuarioId).toBe("est1");
        expect(resultado.valor.status).toBe("ATIVA");
        expect(resultado.valor.refeicao).toBe("ALMOCO");
        expect(resultado.valor.prato).toBe("TRADICIONAL");
      }
    });

    test("deve permitir que um servidor reserve uma refeição", () => {
      const resultado = reservar("srv1");

      expect(resultado.ok).toBe(true);

      if (resultado.ok) {
        expect(resultado.valor.usuarioId).toBe("srv1");
        expect(resultado.valor.status).toBe("ATIVA");
      }
    });

    test("deve recusar reservas feitas pela administração", () => {
      const resultado = reservar("adm");

      expect(resultado.ok).toBe(false);
    });

    test("deve recusar reservas de usuários inexistentes", () => {
      const resultado = reservar("inexistente");

      expect(resultado.ok).toBe(false);
    });

    test("deve permitir a escolha do prato vegetariano", () => {
      const resultado = reservar(
        "est1",
        dia("2027-03-02"),
        "ALMOCO",
        "VEGETARIANO",
      );

      expect(resultado.ok).toBe(true);

      if (resultado.ok) {
        expect(resultado.valor.prato).toBe("VEGETARIANO");
      }
    });

    test("deve permitir a reserva de almoço e jantar", () => {
      const almoco = reservar("est1", dia("2027-03-02"), "ALMOCO");
      const jantar = reservar("est2", dia("2027-03-02"), "JANTAR");

      expect(almoco.ok).toBe(true);
      expect(jantar.ok).toBe(true);
    });
  });

  // -------------------------------------------------------------------------
  // HU-02 - Uma reserva por refeição por pessoa
  // -------------------------------------------------------------------------

  describe("HU-02 - Limite de uma reserva por refeição por dia", () => {
    test("deve recusar uma segunda reserva da mesma refeição, mesmo com outro prato", () => {
      const primeira = reservar(
        "est1",
        dia("2027-03-02"),
        "ALMOCO",
        "TRADICIONAL",
      );

      const segunda = reservar(
        "est1",
        dia("2027-03-02"),
        "ALMOCO",
        "VEGETARIANO",
      );

      expect(primeira.ok).toBe(true);
      expect(segunda.ok).toBe(false);
    });

    test("deve permitir almoço e jantar no mesmo dia para a mesma pessoa", () => {
      const almoco = reservar("est1", dia("2027-03-02"), "ALMOCO");
      const jantar = reservar("est1", dia("2027-03-02"), "JANTAR");

      expect(almoco.ok).toBe(true);
      expect(jantar.ok).toBe(true);
    });

    test("deve permitir que pessoas diferentes reservem a mesma refeição", () => {
      const primeira = reservar("est1");
      const segunda = reservar("est2");

      expect(primeira.ok).toBe(true);
      expect(segunda.ok).toBe(true);
    });

    test("deve permitir reservar novamente após cancelar a reserva anterior", () => {
      const primeira = reservar("est1");

      expect(primeira.ok).toBe(true);

      if (!primeira.ok) return;

      const cancelamento = cancelar("est1", primeira.valor.id);
      expect(cancelamento.ok).toBe(true);

      const segunda = reservar("est1");

      expect(segunda.ok).toBe(true);
    });
  });

  // -------------------------------------------------------------------------
  // HU-03 - Restrições para servidores
  // -------------------------------------------------------------------------

  describe("HU-03 - Restrições de reservas dos servidores", () => {
    test("deve recusar reservas de jantar feitas por servidores", () => {
      const resultado = reservar(
        "srv1",
        dia("2027-03-02"),
        "JANTAR",
      );

      expect(resultado.ok).toBe(false);
    });

    test("deve recusar reservas de almoço aos sábados feitas por servidores", () => {
      const resultado = reservar(
        "srv1",
        dia("2027-03-06"),
        "ALMOCO",
      );

      expect(resultado.ok).toBe(false);
    });

    test("deve permitir que servidores reservem almoço de segunda a sexta", () => {
      const resultado = reservar(
        "srv1",
        dia("2027-03-02"),
        "ALMOCO",
      );

      expect(resultado.ok).toBe(true);
    });

    test("deve permitir que estudantes reservem jantar", () => {
      const resultado = reservar(
        "est1",
        dia("2027-03-02"),
        "JANTAR",
      );

      expect(resultado.ok).toBe(true);
    });

    test("deve permitir que estudantes reservem almoço aos sábados", () => {
      const resultado = reservar(
        "est1",
        dia("2027-03-06"),
        "ALMOCO",
      );

      expect(resultado.ok).toBe(true);
    });
  });

  // -------------------------------------------------------------------------
  // HU-04 - Prazos para reserva e antecedência máxima
  // -------------------------------------------------------------------------

  describe("HU-04 - Prazos e antecedência das reservas", () => {
    test("deve aceitar reserva de almoço exatamente às 9h", () => {
      agora = d("2027-03-01 09:00");

      const resultado = reservar(
        "est1",
        dia("2027-03-01"),
        "ALMOCO",
      );

      expect(resultado.ok).toBe(true);
    });

    test("deve recusar reserva de almoço às 9h01", () => {
      agora = d("2027-03-01 09:01");

      const resultado = reservar(
        "est1",
        dia("2027-03-01"),
        "ALMOCO",
      );

      expect(resultado.ok).toBe(false);
    });

    test("deve aceitar reserva de jantar exatamente às 15h", () => {
      agora = d("2027-03-01 15:00");

      const resultado = reservar(
        "est1",
        dia("2027-03-01"),
        "JANTAR",
      );

      expect(resultado.ok).toBe(true);
    });

    test("deve recusar reserva de jantar às 15h01", () => {
      agora = d("2027-03-01 15:01");

      const resultado = reservar(
        "est1",
        dia("2027-03-01"),
        "JANTAR",
      );

      expect(resultado.ok).toBe(false);
    });

    test("deve aceitar reserva com exatamente sete dias de antecedência", () => {
      const resultado = reservar(
        "est1",
        dia("2027-03-08"),
        "ALMOCO",
      );

      expect(resultado.ok).toBe(true);
    });

    test("deve recusar reserva com oito dias de antecedência", () => {
      const resultado = reservar(
        "est1",
        dia("2027-03-09"),
        "ALMOCO",
      );

      expect(resultado.ok).toBe(false);
    });

    test("deve recusar reserva para um dia que já passou", () => {
      const resultado = reservar(
        "est1",
        dia("2027-02-28"),
        "ALMOCO",
      );

      expect(resultado.ok).toBe(false);
    });
  });

  // -------------------------------------------------------------------------
  // HU-05 - Dias de funcionamento do RU
  // -------------------------------------------------------------------------

  describe("HU-05 - Dias e horários de funcionamento", () => {
    test("deve aceitar almoço de sábado para estudantes", () => {
      const resultado = reservar(
        "est1",
        dia("2027-03-06"),
        "ALMOCO",
      );

      expect(resultado.ok).toBe(true);
    });

    test("deve recusar jantar aos sábados", () => {
      const resultado = reservar(
        "est1",
        dia("2027-03-06"),
        "JANTAR",
      );

      expect(resultado.ok).toBe(false);
    });

    test("deve recusar almoço aos domingos", () => {
      const resultado = reservar(
        "est1",
        dia("2027-03-07"),
        "ALMOCO",
      );

      expect(resultado.ok).toBe(false);
    });

    test("deve recusar jantar aos domingos", () => {
      const resultado = reservar(
        "est1",
        dia("2027-03-07"),
        "JANTAR",
      );

      expect(resultado.ok).toBe(false);
    });

    test("deve aceitar almoço de segunda a sexta", () => {
      const resultado = reservar(
        "est1",
        dia("2027-03-02"),
        "ALMOCO",
      );

      expect(resultado.ok).toBe(true);
    });

    test("deve aceitar jantar de segunda a sexta", () => {
      const resultado = reservar(
        "est1",
        dia("2027-03-02"),
        "JANTAR",
      );

      expect(resultado.ok).toBe(true);
    });
  });

  // -------------------------------------------------------------------------
  // HU-06 - Limite de vagas
  // -------------------------------------------------------------------------

  describe("HU-06 - Controle de vagas por refeição e dia", () => {
    test("deve aceitar a terceira reserva de um almoço com três vagas", () => {
      const primeira = reservar("est1");
      const segunda = reservar("est2");
      const terceira = reservar("est3");

      expect(primeira.ok).toBe(true);
      expect(segunda.ok).toBe(true);
      expect(terceira.ok).toBe(true);
    });

    test("deve recusar reservas quando todas as vagas do almoço estiverem ocupadas", () => {
      reservar("est1");
      reservar("est2");
      reservar("est3");

      const quarta = reservar("est4");

      expect(quarta.ok).toBe(false);
    });

    test("deve controlar separadamente as vagas do almoço e do jantar", () => {
      reservar("est1");
      reservar("est2");
      reservar("est3");

      const jantar = reservar(
        "est4",
        dia("2027-03-02"),
        "JANTAR",
      );

      expect(jantar.ok).toBe(true);
    });

    test("deve controlar separadamente as vagas de dias diferentes", () => {
      reservar("est1");
      reservar("est2");
      reservar("est3");

      const outroDia = reservar(
        "est4",
        dia("2027-03-03"),
        "ALMOCO",
      );

      expect(outroDia.ok).toBe(true);
    });

    test("deve liberar uma vaga quando uma reserva é cancelada", () => {
      const primeira = reservar("est1");
      reservar("est2");
      reservar("est3");

      expect(primeira.ok).toBe(true);

      if (!primeira.ok) return;

      const cancelamento = cancelar("est1", primeira.valor.id);
      expect(cancelamento.ok).toBe(true);

      const novaReserva = reservar("est4");

      expect(novaReserva.ok).toBe(true);
    });

    test("deve controlar separadamente o limite de vagas do jantar", () => {
      const primeira = reservar("est1", dia("2027-03-02"), "JANTAR");
      const segunda = reservar("est2", dia("2027-03-02"), "JANTAR");
      const terceira = reservar("est3", dia("2027-03-02"), "JANTAR");

      expect(primeira.ok).toBe(true);
      expect(segunda.ok).toBe(true);
      expect(terceira.ok).toBe(false);
    });
  });

  // -------------------------------------------------------------------------
  // HU-07 - Limite de quatro reservas futuras por pessoa
  // -------------------------------------------------------------------------

  describe("HU-07 - Limite de quatro reservas futuras por pessoa", () => {
    test("deve permitir quatro reservas futuras para a mesma pessoa", () => {
      const resultados = reservarQuatro("est1");

      resultados.forEach((resultado) => {
        expect(resultado.ok).toBe(true);
      });
    });

    test("deve recusar uma quinta reserva futura para a mesma pessoa", () => {
      const resultados = reservarQuatro("est1");

      resultados.forEach((resultado) => {
        expect(resultado.ok).toBe(true);
      });

      const quinta = reservar(
        "est1",
        dia("2027-03-06"),
        "ALMOCO",
      );

      expect(quinta.ok).toBe(false);
    });

    test("deve permitir que outra pessoa faça uma reserva mesmo quando a primeira atingiu seu limite", () => {
      reservarQuatro("est1");

      const resultado = reservar(
        "est2",
        dia("2027-03-06"),
        "ALMOCO",
      );

      expect(resultado.ok).toBe(true);
    });

    test("deve permitir uma nova reserva após cancelar uma das quatro reservas", () => {
      const resultados = reservarQuatro("est1");

      resultados.forEach((resultado) => {
        expect(resultado.ok).toBe(true);
      });

      if (!resultados[0].ok) return;

      const cancelamento = cancelar(
        "est1",
        resultados[0].valor.id,
      );

      expect(cancelamento.ok).toBe(true);

      const novaReserva = reservar(
        "est1",
        dia("2027-03-06"),
        "ALMOCO",
      );

      expect(novaReserva.ok).toBe(true);
    });

    test("deve deixar de contar uma reserva quando começa o horário de serviço da refeição", () => {
      const resultados = reservarQuatro("est1");

      resultados.forEach((resultado) => {
        expect(resultado.ok).toBe(true);
      });

      agora = d("2027-03-02 11:00");

      const novaReserva = reservar(
        "est1",
        dia("2027-03-06"),
        "ALMOCO",
      );

      expect(novaReserva.ok).toBe(true);
    });

    test("deve deixar de contar uma reserva de jantar quando começa o serviço às 17h", () => {
      const primeira = reservar(
        "est1",
        dia("2027-03-02"),
        "JANTAR",
      );

      const segunda = reservar(
        "est1",
        dia("2027-03-03"),
        "ALMOCO",
      );

      const terceira = reservar(
        "est1",
        dia("2027-03-04"),
        "ALMOCO",
      );

      const quarta = reservar(
        "est1",
        dia("2027-03-05"),
        "ALMOCO",
      );

      expect(primeira.ok).toBe(true);
      expect(segunda.ok).toBe(true);
      expect(terceira.ok).toBe(true);
      expect(quarta.ok).toBe(true);

      agora = d("2027-03-02 17:00");

      const quinta = reservar(
        "est1",
        dia("2027-03-06"),
        "ALMOCO",
      );

      expect(quinta.ok).toBe(true);
    });
  });

  // -------------------------------------------------------------------------
  // HU-08 - Cancelamento de reservas
  // -------------------------------------------------------------------------

  describe("HU-08 - Cancelamento de reservas", () => {
    test("deve permitir que o próprio usuário cancele sua reserva de almoço às 9h", () => {
      const resultado = reservar(
        "est1",
        dia("2027-03-02"),
        "ALMOCO",
      );

      expect(resultado.ok).toBe(true);

      if (!resultado.ok) return;

      agora = d("2027-03-02 09:00");

      const cancelamento = cancelar(
        "est1",
        resultado.valor.id,
      );

      expect(cancelamento.ok).toBe(true);

      if (cancelamento.ok) {
        expect(cancelamento.valor.status).toBe("CANCELADA");
      }
    });

    test("deve recusar o cancelamento pelo próprio usuário após as 9h para almoço", () => {
      const resultado = reservar(
        "est1",
        dia("2027-03-02"),
        "ALMOCO",
      );

      expect(resultado.ok).toBe(true);

      if (!resultado.ok) return;

      agora = d("2027-03-02 09:01");

      const cancelamento = cancelar(
        "est1",
        resultado.valor.id,
      );

      expect(cancelamento.ok).toBe(false);
    });

    test("deve permitir que o próprio usuário cancele jantar às 15h", () => {
      const resultado = reservar(
        "est1",
        dia("2027-03-02"),
        "JANTAR",
      );

      expect(resultado.ok).toBe(true);

      if (!resultado.ok) return;

      agora = d("2027-03-02 15:00");

      const cancelamento = cancelar(
        "est1",
        resultado.valor.id,
      );

      expect(cancelamento.ok).toBe(true);
    });

    test("deve recusar o cancelamento pelo próprio usuário após as 15h para jantar", () => {
      const resultado = reservar(
        "est1",
        dia("2027-03-02"),
        "JANTAR",
      );

      expect(resultado.ok).toBe(true);

      if (!resultado.ok) return;

      agora = d("2027-03-02 15:01");

      const cancelamento = cancelar(
        "est1",
        resultado.valor.id,
      );

      expect(cancelamento.ok).toBe(false);
    });

    test("deve recusar o cancelamento de reserva pertencente a outra pessoa", () => {
      const resultado = reservar("est1");

      expect(resultado.ok).toBe(true);

      if (!resultado.ok) return;

      const cancelamento = cancelar(
        "est2",
        resultado.valor.id,
      );

      expect(cancelamento.ok).toBe(false);
    });

    test("deve permitir que a administração cancele uma reserva de outra pessoa", () => {
      const resultado = reservar("est1");

      expect(resultado.ok).toBe(true);

      if (!resultado.ok) return;

      agora = d("2027-03-02 11:30");

      const cancelamento = cancelar(
        "adm",
        resultado.valor.id,
      );

      expect(cancelamento.ok).toBe(true);

      if (cancelamento.ok) {
        expect(cancelamento.valor.status).toBe("CANCELADA");
      }
    });

    test("deve permitir que a administração cancele uma reserva a qualquer momento", () => {
      const resultado = reservar(
        "est1",
        dia("2027-03-02"),
        "JANTAR",
      );

      expect(resultado.ok).toBe(true);

      if (!resultado.ok) return;

      agora = d("2027-03-02 18:00");

      const cancelamento = cancelar(
        "adm",
        resultado.valor.id,
      );

      expect(cancelamento.ok).toBe(true);
    });

    test("deve recusar cancelamento de uma reserva inexistente", () => {
      const resultado = cancelar("est1", "reserva-inexistente");

      expect(resultado.ok).toBe(false);
    });

    test("deve recusar cancelamento de uma reserva já cancelada pelo próprio usuário", () => {
      const resultado = reservar("est1");

      expect(resultado.ok).toBe(true);

      if (!resultado.ok) return;

      const primeiroCancelamento = cancelar(
        "est1",
        resultado.valor.id,
      );

      expect(primeiroCancelamento.ok).toBe(true);

      const segundoCancelamento = cancelar(
        "est1",
        resultado.valor.id,
      );

      expect(segundoCancelamento.ok).toBe(false);
    });
  });

  // -------------------------------------------------------------------------
  // HU-09 - Notificações por e-mail
  // -------------------------------------------------------------------------

  describe("HU-09 - Notificações de confirmação", () => {
    test("deve enviar uma confirmação por e-mail após uma reserva aceita", () => {
      const resultado = reservar("est1");

      expect(resultado.ok).toBe(true);
      expect(notificador.notificar).toHaveBeenCalledTimes(1);
      expect(notificador.notificar).toHaveBeenCalledWith(
        "lucas@alu.ufc.br",
        expect.any(String),
      );
    });

    test("deve enviar a confirmação para o e-mail do servidor que realizou a reserva", () => {
      const resultado = reservar("srv1");

      expect(resultado.ok).toBe(true);
      expect(notificador.notificar).toHaveBeenCalledTimes(1);
      expect(notificador.notificar).toHaveBeenCalledWith(
        "marcos@ufc.br",
        expect.any(String),
      );
    });

    test("deve incluir informações sobre a data, refeição e prato na confirmação", () => {
      const resultado = reservar(
        "est1",
        dia("2027-03-02"),
        "ALMOCO",
        "VEGETARIANO",
      );

      expect(resultado.ok).toBe(true);
      expect(notificador.notificar).toHaveBeenCalledTimes(1);

      const mensagem = notificador.notificar.mock.calls[0][1];

      expect(mensagem).toEqual(expect.any(String));
      expect(mensagem).toContain("2027");
      expect(mensagem.toLowerCase()).toContain("almoço");
      expect(mensagem.toLowerCase()).toContain("vegetariano");
    });

    test("não deve enviar notificação quando uma reserva é recusada", () => {
      const resultado = reservar(
        "adm",
        dia("2027-03-02"),
        "ALMOCO",
      );

      expect(resultado.ok).toBe(false);
      expect(notificador.notificar).not.toHaveBeenCalled();
    });

    test("não deve enviar notificação quando as vagas estão esgotadas", () => {
      reservar("est1");
      reservar("est2");
      reservar("est3");

      notificador.notificar.mockClear();

      const resultado = reservar("est4");

      expect(resultado.ok).toBe(false);
      expect(notificador.notificar).not.toHaveBeenCalled();
    });

    test("não deve enviar notificação quando uma reserva é cancelada", () => {
      const resultado = reservar("est1");

      expect(resultado.ok).toBe(true);

      if (!resultado.ok) return;

      notificador.notificar.mockClear();

      const cancelamento = cancelar(
        "est1",
        resultado.valor.id,
      );

      expect(cancelamento.ok).toBe(true);
      expect(notificador.notificar).not.toHaveBeenCalled();
    });
  });

  // -------------------------------------------------------------------------
  // HU-10 - Resumo de refeições
  // -------------------------------------------------------------------------

  describe("HU-10 - Resumo de pratos reservados", () => {
    test("deve retornar zero para ambos os tipos de prato quando não existem reservas", () => {
      const resumo = sistema.resumoDaRefeicao(
        dia("2027-03-02"),
        "ALMOCO",
      );

      expect(resumo).toEqual({
        tradicional: 0,
        vegetariano: 0,
      });
    });

    test("deve contar corretamente os pratos tradicionais e vegetarianos", () => {
      const tradicional1 = reservar(
        "est1",
        dia("2027-03-02"),
        "ALMOCO",
        "TRADICIONAL",
      );

      const vegetariano = reservar(
        "est2",
        dia("2027-03-02"),
        "ALMOCO",
        "VEGETARIANO",
      );

      const tradicional2 = reservar(
        "est3",
        dia("2027-03-02"),
        "ALMOCO",
        "TRADICIONAL",
      );

      expect(tradicional1.ok).toBe(true);
      expect(vegetariano.ok).toBe(true);
      expect(tradicional2.ok).toBe(true);

      const resumo = sistema.resumoDaRefeicao(
        dia("2027-03-02"),
        "ALMOCO",
      );

      expect(resumo).toEqual({
        tradicional: 2,
        vegetariano: 1,
      });
    });

    test("deve excluir reservas canceladas do resumo", () => {
      const tradicional = reservar(
        "est1",
        dia("2027-03-02"),
        "ALMOCO",
        "TRADICIONAL",
      );

      const vegetariano = reservar(
        "est2",
        dia("2027-03-02"),
        "ALMOCO",
        "VEGETARIANO",
      );

      expect(tradicional.ok).toBe(true);
      expect(vegetariano.ok).toBe(true);

      if (!vegetariano.ok) return;

      const cancelamento = cancelar(
        "est2",
        vegetariano.valor.id,
      );

      expect(cancelamento.ok).toBe(true);

      const resumo = sistema.resumoDaRefeicao(
        dia("2027-03-02"),
        "ALMOCO",
      );

      expect(resumo).toEqual({
        tradicional: 1,
        vegetariano: 0,
      });
    });

    test("não deve contabilizar reservas de jantar no resumo do almoço", () => {
      reservar(
        "est1",
        dia("2027-03-02"),
        "JANTAR",
        "TRADICIONAL",
      );

      reservar(
        "est2",
        dia("2027-03-02"),
        "JANTAR",
        "VEGETARIANO",
      );

      const resumo = sistema.resumoDaRefeicao(
        dia("2027-03-02"),
        "ALMOCO",
      );

      expect(resumo).toEqual({
        tradicional: 0,
        vegetariano: 0,
      });
    });

    test("não deve contabilizar reservas de outros dias", () => {
      reservar(
        "est1",
        dia("2027-03-03"),
        "ALMOCO",
        "TRADICIONAL",
      );

      reservar(
        "est2",
        dia("2027-03-03"),
        "ALMOCO",
        "VEGETARIANO",
      );

      const resumo = sistema.resumoDaRefeicao(
        dia("2027-03-02"),
        "ALMOCO",
      );

      expect(resumo).toEqual({
        tradicional: 0,
        vegetariano: 0,
      });
    });

    test("deve calcular separadamente os resumos de dias diferentes", () => {
      reservar(
        "est1",
        dia("2027-03-02"),
        "ALMOCO",
        "TRADICIONAL",
      );

      reservar(
        "est2",
        dia("2027-03-03"),
        "ALMOCO",
        "VEGETARIANO",
      );

      const resumoDia1 = sistema.resumoDaRefeicao(
        dia("2027-03-02"),
        "ALMOCO",
      );

      const resumoDia2 = sistema.resumoDaRefeicao(
        dia("2027-03-03"),
        "ALMOCO",
      );

      expect(resumoDia1).toEqual({
        tradicional: 1,
        vegetariano: 0,
      });

      expect(resumoDia2).toEqual({
        tradicional: 0,
        vegetariano: 1,
      });
    });

    test("deve calcular separadamente o resumo do jantar", () => {
      reservar(
        "est1",
        dia("2027-03-02"),
        "ALMOCO",
        "TRADICIONAL",
      );

      reservar(
        "est2",
        dia("2027-03-02"),
        "JANTAR",
        "VEGETARIANO",
      );

      const resumo = sistema.resumoDaRefeicao(
        dia("2027-03-02"),
        "JANTAR",
      );

      expect(resumo).toEqual({
        tradicional: 0,
        vegetariano: 1,
      });
    });
  });

  // -------------------------------------------------------------------------
  // Testes adicionais de consistência
  // -------------------------------------------------------------------------

  describe("Consistência das reservas", () => {
    test("deve manter a reserva ativa após uma operação bem-sucedida", () => {
      const resultado = reservar("est1");

      expect(resultado.ok).toBe(true);

      if (resultado.ok) {
        expect(resultado.valor.status).toBe("ATIVA");
        expect(resultado.valor.id).toEqual(expect.any(String));
        expect(resultado.valor.id.length).toBeGreaterThan(0);
        expect(resultado.valor.usuarioId).toBe("est1");
      }
    });

    test("deve armazenar o dia da reserva ignorando o horário informado", () => {
      const resultado = sistema.reservarRefeicao(
        "est1",
        d("2027-03-02 23:45"),
        "ALMOCO",
        "TRADICIONAL",
      );

      expect(resultado.ok).toBe(true);

      if (resultado.ok) {
        expect(resultado.valor.data.getFullYear()).toBe(2027);
        expect(resultado.valor.data.getMonth()).toBe(2);
        expect(resultado.valor.data.getDate()).toBe(2);
      }
    });

    test("deve permitir reservar o mesmo dia usando horários diferentes sem duplicar a refeição", () => {
      const primeira = sistema.reservarRefeicao(
        "est1",
        d("2027-03-02 08:00"),
        "ALMOCO",
        "TRADICIONAL",
      );

      const segunda = sistema.reservarRefeicao(
        "est1",
        d("2027-03-02 18:30"),
        "ALMOCO",
        "VEGETARIANO",
      );

      expect(primeira.ok).toBe(true);
      expect(segunda.ok).toBe(false);
    });
  });
});
