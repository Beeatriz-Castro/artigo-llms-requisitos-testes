import { SistemaRU } from "../src/sistema-ru-agendado";
import { Notificador, Usuario, Reserva } from "../src/tipos";

// ---------------------------------------------------------------------------
// Preparação (pode usar e adaptar à vontade)
// ---------------------------------------------------------------------------

// Momento no horário local: d("2027-03-01 08:00") = 1º de março de 2027, 8h.
const d = (texto: string) => new Date(texto.replace(" ", "T"));

// Só o dia, no horário local.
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

const vagas = { ALMOCO: 3, JANTAR: 2 };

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
// Funções auxiliares
// ---------------------------------------------------------------------------

const reservar = (
  usuarioId: string,
  data: Date,
  refeicao: "ALMOCO" | "JANTAR" = "ALMOCO",
  prato: "TRADICIONAL" | "VEGETARIANO" = "TRADICIONAL",
): Reserva => {
  const resultado = sistema.reservarRefeicao(usuarioId, data, refeicao, prato);
  expect(resultado.ok).toBe(true);

  if (!resultado.ok) {
    throw new Error("Não foi possível criar a reserva para preparar o teste.");
  }

  return resultado.valor;
};

const cancelar = (usuarioId: string, reserva: Reserva) =>
  sistema.cancelarReserva(usuarioId, reserva.id);

const preencherAlmoco = (data: Date = dia("2027-03-02")) => {
  reservar("est1", data, "ALMOCO", "TRADICIONAL");
  reservar("est2", data, "ALMOCO", "VEGETARIANO");
  reservar("est3", data, "ALMOCO", "TRADICIONAL");
};

// ---------------------------------------------------------------------------
// Testes
// ---------------------------------------------------------------------------

describe("RU Agendado", () => {
  // -------------------------------------------------------------------------
  // HU-01 - Reservar refeições
  // -------------------------------------------------------------------------

  describe("HU-01 - Reserva de refeições por estudantes e servidores", () => {
    test("deve permitir que um estudante faça uma reserva", () => {
      const resultado = sistema.reservarRefeicao(
        "est1",
        dia("2027-03-02"),
        "ALMOCO",
        "TRADICIONAL",
      );

      expect(resultado.ok).toBe(true);

      if (resultado.ok) {
        expect(resultado.valor.status).toBe("ATIVA");
        expect(resultado.valor.usuarioId).toBe("est1");
      }
    });

    test("deve permitir que um servidor reserve um almoço em dia permitido", () => {
      const resultado = sistema.reservarRefeicao(
        "srv1",
        dia("2027-03-02"),
        "ALMOCO",
        "TRADICIONAL",
      );

      expect(resultado.ok).toBe(true);
    });

    test("deve permitir escolher o prato vegetariano", () => {
      const resultado = sistema.reservarRefeicao(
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

    test("deve permitir escolher o jantar", () => {
      const resultado = sistema.reservarRefeicao(
        "est1",
        dia("2027-03-02"),
        "JANTAR",
        "TRADICIONAL",
      );

      expect(resultado.ok).toBe(true);
    });

    test("deve recusar uma reserva feita pela administração", () => {
      const resultado = sistema.reservarRefeicao(
        "adm",
        dia("2027-03-02"),
        "ALMOCO",
        "TRADICIONAL",
      );

      expect(resultado.ok).toBe(false);
    });

    test("deve recusar uma reserva de usuário inexistente", () => {
      const resultado = sistema.reservarRefeicao(
        "inexistente",
        dia("2027-03-02"),
        "ALMOCO",
        "TRADICIONAL",
      );

      expect(resultado.ok).toBe(false);
    });

    test("deve ignorar o horário informado na data e considerar somente o dia", () => {
      const resultado = sistema.reservarRefeicao(
        "est1",
        d("2027-03-02 23:45"),
        "ALMOCO",
        "TRADICIONAL",
      );

      expect(resultado.ok).toBe(true);
    });
  });

  // -------------------------------------------------------------------------
  // HU-02 - Uma reserva ativa por pessoa, refeição e dia
  // -------------------------------------------------------------------------

  describe("HU-02 - Limite de uma reserva por refeição e dia", () => {
    test("deve recusar uma segunda reserva ativa da mesma refeição no mesmo dia, mesmo com outro prato", () => {
      reservar("est1", dia("2027-03-02"), "ALMOCO", "TRADICIONAL");

      const resultado = sistema.reservarRefeicao(
        "est1",
        dia("2027-03-02"),
        "ALMOCO",
        "VEGETARIANO",
      );

      expect(resultado.ok).toBe(false);
    });

    test("deve permitir reservar almoço e jantar no mesmo dia", () => {
      reservar("est1", dia("2027-03-02"), "ALMOCO");

      const resultado = sistema.reservarRefeicao(
        "est1",
        dia("2027-03-02"),
        "JANTAR",
        "VEGETARIANO",
      );

      expect(resultado.ok).toBe(true);
    });

    test("deve permitir que pessoas diferentes reservem a mesma refeição no mesmo dia", () => {
      reservar("est1", dia("2027-03-02"), "ALMOCO");

      const resultado = sistema.reservarRefeicao(
        "est2",
        dia("2027-03-02"),
        "ALMOCO",
        "VEGETARIANO",
      );

      expect(resultado.ok).toBe(true);
    });

    test("deve permitir reservar novamente uma refeição depois de cancelar a reserva anterior", () => {
      const reserva = reservar("est1", dia("2027-03-02"), "ALMOCO");

      const cancelamento = cancelar("est1", reserva);
      expect(cancelamento.ok).toBe(true);

      const novaReserva = sistema.reservarRefeicao(
        "est1",
        dia("2027-03-02"),
        "ALMOCO",
        "VEGETARIANO",
      );

      expect(novaReserva.ok).toBe(true);
    });
  });

  // -------------------------------------------------------------------------
  // HU-03 - Restrições para servidores
  // -------------------------------------------------------------------------

  describe("HU-03 - Restrições de reserva para servidores", () => {
    test("deve recusar reserva de jantar feita por servidor", () => {
      const resultado = sistema.reservarRefeicao(
        "srv1",
        dia("2027-03-02"),
        "JANTAR",
        "TRADICIONAL",
      );

      expect(resultado.ok).toBe(false);
    });

    test("deve recusar reserva de almoço feita por servidor no sábado", () => {
      const resultado = sistema.reservarRefeicao(
        "srv1",
        dia("2027-03-06"),
        "ALMOCO",
        "TRADICIONAL",
      );

      expect(resultado.ok).toBe(false);
    });

    test("deve permitir reserva de almoço feita por servidor de segunda a sexta", () => {
      const resultado = sistema.reservarRefeicao(
        "srv1",
        dia("2027-03-05"),
        "ALMOCO",
        "VEGETARIANO",
      );

      expect(resultado.ok).toBe(true);
    });

    test("deve permitir que estudante reserve jantar", () => {
      const resultado = sistema.reservarRefeicao(
        "est1",
        dia("2027-03-02"),
        "JANTAR",
        "TRADICIONAL",
      );

      expect(resultado.ok).toBe(true);
    });

    test("deve permitir que estudante reserve almoço no sábado", () => {
      const resultado = sistema.reservarRefeicao(
        "est1",
        dia("2027-03-06"),
        "ALMOCO",
        "VEGETARIANO",
      );

      expect(resultado.ok).toBe(true);
    });
  });

  // -------------------------------------------------------------------------
  // HU-04 - Prazos para reservas
  // -------------------------------------------------------------------------

  describe("HU-04 - Prazos e antecedência das reservas", () => {
    test("deve aceitar reserva de almoço às 9h00 do próprio dia", () => {
      agora = d("2027-03-01 09:00");

      const resultado = sistema.reservarRefeicao(
        "est1",
        dia("2027-03-01"),
        "ALMOCO",
        "TRADICIONAL",
      );

      expect(resultado.ok).toBe(true);
    });

    test("deve recusar reserva de almoço às 9h01 do próprio dia", () => {
      agora = d("2027-03-01 09:01");

      const resultado = sistema.reservarRefeicao(
        "est1",
        dia("2027-03-01"),
        "ALMOCO",
        "TRADICIONAL",
      );

      expect(resultado.ok).toBe(false);
    });

    test("deve aceitar reserva de jantar às 15h00 do próprio dia", () => {
      agora = d("2027-03-01 15:00");

      const resultado = sistema.reservarRefeicao(
        "est1",
        dia("2027-03-01"),
        "JANTAR",
        "VEGETARIANO",
      );

      expect(resultado.ok).toBe(true);
    });

    test("deve recusar reserva de jantar às 15h01 do próprio dia", () => {
      agora = d("2027-03-01 15:01");

      const resultado = sistema.reservarRefeicao(
        "est1",
        dia("2027-03-01"),
        "JANTAR",
        "TRADICIONAL",
      );

      expect(resultado.ok).toBe(false);
    });

    test("deve aceitar reserva com exatamente sete dias de antecedência", () => {
      const resultado = sistema.reservarRefeicao(
        "est1",
        dia("2027-03-08"),
        "ALMOCO",
        "TRADICIONAL",
      );

      expect(resultado.ok).toBe(true);
    });

    test("deve recusar reserva com oito dias de antecedência", () => {
      const resultado = sistema.reservarRefeicao(
        "est1",
        dia("2027-03-09"),
        "ALMOCO",
        "TRADICIONAL",
      );

      expect(resultado.ok).toBe(false);
    });

    test("deve recusar reserva para um dia que já passou", () => {
      const resultado = sistema.reservarRefeicao(
        "est1",
        dia("2027-02-28"),
        "ALMOCO",
        "TRADICIONAL",
      );

      expect(resultado.ok).toBe(false);
    });
  });

  // -------------------------------------------------------------------------
  // HU-05 - Dias e horários de funcionamento
  // -------------------------------------------------------------------------

  describe("HU-05 - Dias de funcionamento do RU", () => {
    test("deve recusar reserva de jantar no sábado", () => {
      const resultado = sistema.reservarRefeicao(
        "est1",
        dia("2027-03-06"),
        "JANTAR",
        "TRADICIONAL",
      );

      expect(resultado.ok).toBe(false);
    });

    test("deve permitir reserva de almoço no sábado para estudante", () => {
      const resultado = sistema.reservarRefeicao(
        "est1",
        dia("2027-03-06"),
        "ALMOCO",
        "TRADICIONAL",
      );

      expect(resultado.ok).toBe(true);
    });

    test("deve recusar reserva de almoço no domingo", () => {
      const resultado = sistema.reservarRefeicao(
        "est1",
        dia("2027-03-07"),
        "ALMOCO",
        "TRADICIONAL",
      );

      expect(resultado.ok).toBe(false);
    });

    test("deve recusar reserva de jantar no domingo", () => {
      const resultado = sistema.reservarRefeicao(
        "est1",
        dia("2027-03-07"),
        "JANTAR",
        "VEGETARIANO",
      );

      expect(resultado.ok).toBe(false);
    });
  });

  // -------------------------------------------------------------------------
  // HU-06 - Limite de vagas
  // -------------------------------------------------------------------------

  describe("HU-06 - Controle de vagas por refeição e dia", () => {
    test("deve aceitar a terceira reserva de um almoço com três vagas", () => {
      reservar("est1", dia("2027-03-02"));
      reservar("est2", dia("2027-03-02"));

      const resultado = sistema.reservarRefeicao(
        "est3",
        dia("2027-03-02"),
        "ALMOCO",
        "VEGETARIANO",
      );

      expect(resultado.ok).toBe(true);
    });

    test("deve recusar uma quarta reserva quando as três vagas do almoço estiverem ocupadas", () => {
      preencherAlmoco();

      const resultado = sistema.reservarRefeicao(
        "est4",
        dia("2027-03-02"),
        "ALMOCO",
        "TRADICIONAL",
      );

      expect(resultado.ok).toBe(false);
    });

    test("deve controlar as vagas de almoço e jantar separadamente", () => {
      preencherAlmoco();

      const resultado = sistema.reservarRefeicao(
        "est4",
        dia("2027-03-02"),
        "JANTAR",
        "TRADICIONAL",
      );

      expect(resultado.ok).toBe(true);
    });

    test("deve controlar as vagas de dias diferentes separadamente", () => {
      preencherAlmoco();

      const resultado = sistema.reservarRefeicao(
        "est4",
        dia("2027-03-03"),
        "ALMOCO",
        "TRADICIONAL",
      );

      expect(resultado.ok).toBe(true);
    });

    test("deve liberar uma vaga após o cancelamento de uma reserva", () => {
      const reserva = reservar("est1", dia("2027-03-02"));
      reservar("est2", dia("2027-03-02"));
      reservar("est3", dia("2027-03-02"));

      const cancelamento = cancelar("est1", reserva);
      expect(cancelamento.ok).toBe(true);

      const resultado = sistema.reservarRefeicao(
        "est4",
        dia("2027-03-02"),
        "ALMOCO",
        "VEGETARIANO",
      );

      expect(resultado.ok).toBe(true);
    });

    test("deve controlar as vagas do jantar de acordo com o limite configurado", () => {
      reservar("est1", dia("2027-03-02"), "JANTAR");
      reservar("est2", dia("2027-03-02"), "JANTAR");

      const resultado = sistema.reservarRefeicao(
        "est3",
        dia("2027-03-02"),
        "JANTAR",
        "VEGETARIANO",
      );

      expect(resultado.ok).toBe(false);
    });
  });

  // -------------------------------------------------------------------------
  // HU-07 - Limite de quatro reservas futuras por pessoa
  // -------------------------------------------------------------------------

  describe("HU-07 - Limite de quatro reservas futuras ativas", () => {
    test("deve recusar uma quinta reserva futura ativa da mesma pessoa", () => {
      reservar("est1", dia("2027-03-02"), "ALMOCO");
      reservar("est1", dia("2027-03-03"), "ALMOCO");
      reservar("est1", dia("2027-03-04"), "ALMOCO");
      reservar("est1", dia("2027-03-05"), "ALMOCO");

      const resultado = sistema.reservarRefeicao(
        "est1",
        dia("2027-03-06"),
        "ALMOCO",
        "TRADICIONAL",
      );

      expect(resultado.ok).toBe(false);
    });

    test("deve permitir que outra pessoa faça uma reserva mesmo que alguém já tenha quatro reservas futuras", () => {
      reservar("est1", dia("2027-03-02"), "ALMOCO");
      reservar("est1", dia("2027-03-03"), "ALMOCO");
      reservar("est1", dia("2027-03-04"), "ALMOCO");
      reservar("est1", dia("2027-03-05"), "ALMOCO");

      const resultado = sistema.reservarRefeicao(
        "est2",
        dia("2027-03-06"),
        "ALMOCO",
        "TRADICIONAL",
      );

      expect(resultado.ok).toBe(true);
    });

    test("deve permitir uma nova reserva após o cancelamento de uma das quatro reservas futuras", () => {
      const reserva = reservar("est1", dia("2027-03-02"), "ALMOCO");
      reservar("est1", dia("2027-03-03"), "ALMOCO");
      reservar("est1", dia("2027-03-04"), "ALMOCO");
      reservar("est1", dia("2027-03-05"), "ALMOCO");

      const cancelamento = cancelar("est1", reserva);
      expect(cancelamento.ok).toBe(true);

      const resultado = sistema.reservarRefeicao(
        "est1",
        dia("2027-03-06"),
        "ALMOCO",
        "TRADICIONAL",
      );

      expect(resultado.ok).toBe(true);
    });

    test("deve deixar de contar uma reserva quando o horário de início do almoço é atingido", () => {
      reservar("est1", dia("2027-03-02"), "ALMOCO");
      reservar("est1", dia("2027-03-03"), "ALMOCO");
      reservar("est1", dia("2027-03-04"), "ALMOCO");
      reservar("est1", dia("2027-03-05"), "ALMOCO");

      agora = d("2027-03-02 11:00");

      const resultado = sistema.reservarRefeicao(
        "est1",
        dia("2027-03-06"),
        "ALMOCO",
        "VEGETARIANO",
      );

      expect(resultado.ok).toBe(true);
    });

    test("deve deixar de contar uma reserva quando o horário de início do jantar é atingido", () => {
      reservar("est1", dia("2027-03-02"), "JANTAR");
      reservar("est1", dia("2027-03-03"), "ALMOCO");
      reservar("est1", dia("2027-03-04"), "ALMOCO");
      reservar("est1", dia("2027-03-05"), "ALMOCO");

      agora = d("2027-03-02 17:00");

      const resultado = sistema.reservarRefeicao(
        "est1",
        dia("2027-03-06"),
        "ALMOCO",
        "TRADICIONAL",
      );

      expect(resultado.ok).toBe(true);
    });
  });

  // -------------------------------------------------------------------------
  // HU-08 - Cancelamento de reservas
  // -------------------------------------------------------------------------

  describe("HU-08 - Cancelamento de reservas", () => {
    test("deve permitir que o próprio usuário cancele sua reserva de almoço às 9h00", () => {
      const reserva = reservar("est1", dia("2027-03-02"), "ALMOCO");

      agora = d("2027-03-02 09:00");

      const resultado = cancelar("est1", reserva);

      expect(resultado.ok).toBe(true);

      if (resultado.ok) {
        expect(resultado.valor.status).toBe("CANCELADA");
      }
    });

    test("deve recusar cancelamento pelo próprio usuário após o prazo de almoço, às 9h01", () => {
      const reserva = reservar("est1", dia("2027-03-02"), "ALMOCO");

      agora = d("2027-03-02 09:01");

      const resultado = cancelar("est1", reserva);

      expect(resultado.ok).toBe(false);
    });

    test("deve permitir que o próprio usuário cancele sua reserva de jantar às 15h00", () => {
      const reserva = reservar("est1", dia("2027-03-02"), "JANTAR");

      agora = d("2027-03-02 15:00");

      const resultado = cancelar("est1", reserva);

      expect(resultado.ok).toBe(true);
    });

    test("deve recusar cancelamento pelo próprio usuário após o prazo de jantar, às 15h01", () => {
      const reserva = reservar("est1", dia("2027-03-02"), "JANTAR");

      agora = d("2027-03-02 15:01");

      const resultado = cancelar("est1", reserva);

      expect(resultado.ok).toBe(false);
    });

    test("deve recusar que um usuário cancele a reserva de outra pessoa", () => {
      const reserva = reservar("est1", dia("2027-03-02"), "ALMOCO");

      const resultado = cancelar("est2", reserva);

      expect(resultado.ok).toBe(false);
    });

    test("deve permitir que a administração cancele qualquer reserva após o início do almoço", () => {
      const reserva = reservar("est1", dia("2027-03-02"), "ALMOCO");

      agora = d("2027-03-02 11:30");

      const resultado = cancelar("adm", reserva);

      expect(resultado.ok).toBe(true);

      if (resultado.ok) {
        expect(resultado.valor.status).toBe("CANCELADA");
      }
    });

    test("deve permitir que a administração cancele qualquer reserva após o início do jantar", () => {
      const reserva = reservar("est1", dia("2027-03-02"), "JANTAR");

      agora = d("2027-03-02 17:30");

      const resultado = cancelar("adm", reserva);

      expect(resultado.ok).toBe(true);
    });

    test("deve permitir que a administração cancele uma reserva antes do prazo de cancelamento", () => {
      const reserva = reservar("est1", dia("2027-03-02"), "ALMOCO");

      const resultado = cancelar("adm", reserva);

      expect(resultado.ok).toBe(true);
    });

    test("deve recusar o cancelamento de uma reserva inexistente", () => {
      const resultado = sistema.cancelarReserva("est1", "reserva-inexistente");

      expect(resultado.ok).toBe(false);
    });

    test("deve recusar o cancelamento de uma reserva já cancelada", () => {
      const reserva = reservar("est1", dia("2027-03-02"), "ALMOCO");

      const primeiroCancelamento = cancelar("est1", reserva);
      expect(primeiroCancelamento.ok).toBe(true);

      const segundoCancelamento = cancelar("est1", reserva);

      expect(segundoCancelamento.ok).toBe(false);
    });

    test("deve permitir que a administração cancele uma reserva já iniciada mesmo que ela não seja a proprietária", () => {
      const reserva = reservar("est1", dia("2027-03-02"), "ALMOCO");

      agora = d("2027-03-02 12:00");

      const resultado = sistema.cancelarReserva("adm", reserva.id);

      expect(resultado.ok).toBe(true);
    });
  });

  // -------------------------------------------------------------------------
  // HU-09 - Notificações de confirmação
  // -------------------------------------------------------------------------

  describe("HU-09 - Notificações por e-mail", () => {
    test("deve enviar uma notificação ao e-mail do estudante após uma reserva aceita", () => {
      const resultado = sistema.reservarRefeicao(
        "est1",
        dia("2027-03-02"),
        "ALMOCO",
        "TRADICIONAL",
      );

      expect(resultado.ok).toBe(true);
      expect(notificador.notificar).toHaveBeenCalledTimes(1);
      expect(notificador.notificar).toHaveBeenCalledWith(
        "lucas@alu.ufc.br",
        expect.any(String),
      );
    });

    test("deve enviar uma notificação ao e-mail do servidor após uma reserva aceita", () => {
      const resultado = sistema.reservarRefeicao(
        "srv1",
        dia("2027-03-02"),
        "ALMOCO",
        "VEGETARIANO",
      );

      expect(resultado.ok).toBe(true);
      expect(notificador.notificar).toHaveBeenCalledTimes(1);
      expect(notificador.notificar).toHaveBeenCalledWith(
        "marcos@ufc.br",
        expect.any(String),
      );
    });

    test("não deve enviar notificação quando uma reserva é recusada", () => {
      agora = d("2027-03-01 10:00");

      const resultado = sistema.reservarRefeicao(
        "est1",
        dia("2027-03-01"),
        "ALMOCO",
        "TRADICIONAL",
      );

      expect(resultado.ok).toBe(false);
      expect(notificador.notificar).not.toHaveBeenCalled();
    });

    test("não deve enviar notificação quando uma reserva é recusada por falta de vagas", () => {
      preencherAlmoco();

      notificador.notificar.mockClear();

      const resultado = sistema.reservarRefeicao(
        "est4",
        dia("2027-03-02"),
        "ALMOCO",
        "TRADICIONAL",
      );

      expect(resultado.ok).toBe(false);
      expect(notificador.notificar).not.toHaveBeenCalled();
    });

    test("não deve enviar notificação quando uma reserva é cancelada", () => {
      const reserva = reservar("est1", dia("2027-03-02"), "ALMOCO");

      notificador.notificar.mockClear();

      const resultado = cancelar("est1", reserva);

      expect(resultado.ok).toBe(true);
      expect(notificador.notificar).not.toHaveBeenCalled();
    });

    test("deve enviar uma notificação para cada reserva aceita", () => {
      sistema.reservarRefeicao(
        "est1",
        dia("2027-03-02"),
        "ALMOCO",
        "TRADICIONAL",
      );

      sistema.reservarRefeicao(
        "est2",
        dia("2027-03-02"),
        "ALMOCO",
        "VEGETARIANO",
      );

      expect(notificador.notificar).toHaveBeenCalledTimes(2);
    });
  });

  // -------------------------------------------------------------------------
  // HU-10 - Resumo de pratos reservados
  // -------------------------------------------------------------------------

  describe("HU-10 - Resumo das refeições", () => {
    test("deve retornar a quantidade correta de pratos tradicionais e vegetarianos", () => {
      reservar("est1", dia("2027-03-02"), "ALMOCO", "TRADICIONAL");
      reservar("est2", dia("2027-03-02"), "ALMOCO", "VEGETARIANO");
      reservar("est3", dia("2027-03-02"), "ALMOCO", "TRADICIONAL");

      const resumo = sistema.resumoDaRefeicao(
        dia("2027-03-02"),
        "ALMOCO",
      );

      expect(resumo.tradicional).toBe(2);
      expect(resumo.vegetariano).toBe(1);
    });

    test("deve retornar zero quando não existem reservas para a refeição", () => {
      const resumo = sistema.resumoDaRefeicao(
        dia("2027-03-02"),
        "ALMOCO",
      );

      expect(resumo.tradicional).toBe(0);
      expect(resumo.vegetariano).toBe(0);
    });

    test("não deve contar reservas canceladas no resumo", () => {
      const reserva1 = reservar(
        "est1",
        dia("2027-03-02"),
        "ALMOCO",
        "TRADICIONAL",
      );

      reservar("est2", dia("2027-03-02"), "ALMOCO", "VEGETARIANO");
      reservar("est3", dia("2027-03-02"), "ALMOCO", "TRADICIONAL");

      const cancelamento = cancelar("est1", reserva1);
      expect(cancelamento.ok).toBe(true);

      const resumo = sistema.resumoDaRefeicao(
        dia("2027-03-02"),
        "ALMOCO",
      );

      expect(resumo.tradicional).toBe(1);
      expect(resumo.vegetariano).toBe(1);
    });

    test("não deve contar reservas de jantar no resumo do almoço", () => {
      reservar("est1", dia("2027-03-02"), "JANTAR", "TRADICIONAL");
      reservar("est2", dia("2027-03-02"), "JANTAR", "VEGETARIANO");

      const resumo = sistema.resumoDaRefeicao(
        dia("2027-03-02"),
        "ALMOCO",
      );

      expect(resumo.tradicional).toBe(0);
      expect(resumo.vegetariano).toBe(0);
    });

    test("não deve contar reservas de outros dias no resumo", () => {
      reservar("est1", dia("2027-03-02"), "ALMOCO", "TRADICIONAL");
      reservar("est2", dia("2027-03-03"), "ALMOCO", "VEGETARIANO");

      const resumo = sistema.resumoDaRefeicao(
        dia("2027-03-02"),
        "ALMOCO",
      );

      expect(resumo.tradicional).toBe(1);
      expect(resumo.vegetariano).toBe(0);
    });

    test("deve retornar corretamente o resumo do jantar", () => {
      reservar("est1", dia("2027-03-02"), "JANTAR", "TRADICIONAL");
      reservar("est2", dia("2027-03-02"), "JANTAR", "VEGETARIANO");

      const resumo = sistema.resumoDaRefeicao(
        dia("2027-03-02"),
        "JANTAR",
      );

      expect(resumo.tradicional).toBe(1);
      expect(resumo.vegetariano).toBe(1);
    });

    test("deve atualizar o resumo após o cancelamento de uma reserva", () => {
      const reserva = reservar(
        "est1",
        dia("2027-03-02"),
        "ALMOCO",
        "VEGETARIANO",
      );

      reservar("est2", dia("2027-03-02"), "ALMOCO", "TRADICIONAL");

      cancelar("est1", reserva);

      const resumo = sistema.resumoDaRefeicao(
        dia("2027-03-02"),
        "ALMOCO",
      );

      expect(resumo.tradicional).toBe(1);
      expect(resumo.vegetariano).toBe(0);
    });
  });
});
