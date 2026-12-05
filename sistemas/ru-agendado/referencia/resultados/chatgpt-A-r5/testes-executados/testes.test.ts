// arquivo: testes/sistema-ru-agendado.test.ts
import { SistemaRU } from "../src/sistema-ru-agendado";
import { Notificador, Usuario, Reserva } from "../src/tipos";

// ---------------------------------------------------------------------------
// Preparação (pode usar e adaptar à vontade)
// ---------------------------------------------------------------------------

// Momento no horário local: d("2027-03-01 08:00") = 1º de março de 2027, 8h.
const d = (texto: string) => new Date(texto.replace(" ", "T"));

// Só o dia, no horário local: dia("2027-03-03") = 3 de março de 2027.
// (Não use new Date("2027-03-03"): sem horário, o JavaScript lê como meia-noite UTC,
// que no Brasil ainda é o dia anterior.)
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

// Momento atual para o sistema. Para "avançar o tempo" dentro de um teste,
// basta mudar esta variável (ex.: agora = d("2027-03-02 10:00");).
let agora: Date;
let notificador: { notificar: jest.Mock };
let sistema: SistemaRU;

beforeEach(() => {
  agora = d("2027-03-01 08:00"); // segunda-feira, 1º de março de 2027, 8h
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
  usuarioId = "est1",
  data = dia("2027-03-02"),
  refeicao: "ALMOCO" | "JANTAR" = "ALMOCO",
  prato: "TRADICIONAL" | "VEGETARIANO" = "TRADICIONAL",
): Reserva => {
  const resultado = sistema.reservarRefeicao(
    usuarioId,
    data,
    refeicao,
    prato,
  );

  expect(resultado.ok).toBe(true);

  if (!resultado.ok) {
    throw new Error("A reserva deveria ter sido realizada.");
  }

  return resultado.valor;
};

// ---------------------------------------------------------------------------
// Testes
// ---------------------------------------------------------------------------

describe("RU Agendado", () => {
  // -------------------------------------------------------------------------
  // HU01 - Realizar reserva de refeição
  // -------------------------------------------------------------------------

  describe("HU01 - Realizar reserva de refeição", () => {
    test("deve permitir que um estudante reserve um almoço", () => {
      const resultado = sistema.reservarRefeicao(
        "est1",
        dia("2027-03-02"),
        "ALMOCO",
        "TRADICIONAL",
      );

      expect(resultado.ok).toBe(true);
    });

    test("deve permitir que um estudante reserve um jantar", () => {
      const resultado = sistema.reservarRefeicao(
        "est1",
        dia("2027-03-02"),
        "JANTAR",
        "VEGETARIANO",
      );

      expect(resultado.ok).toBe(true);
    });

    test("deve permitir que um servidor reserve um almoço", () => {
      const resultado = sistema.reservarRefeicao(
        "srv1",
        dia("2027-03-02"),
        "ALMOCO",
        "TRADICIONAL",
      );

      expect(resultado.ok).toBe(true);
    });

    test("deve impedir reserva para usuário inexistente", () => {
      const resultado = sistema.reservarRefeicao(
        "inexistente",
        dia("2027-03-02"),
        "ALMOCO",
        "TRADICIONAL",
      );

      expect(resultado.ok).toBe(false);
    });

    test("deve impedir reserva para domingo", () => {
      const resultado = sistema.reservarRefeicao(
        "est1",
        dia("2027-03-07"),
        "ALMOCO",
        "TRADICIONAL",
      );

      expect(resultado.ok).toBe(false);
    });

    test("deve impedir reserva de jantar no sábado", () => {
      const resultado = sistema.reservarRefeicao(
        "est1",
        dia("2027-03-06"),
        "JANTAR",
        "TRADICIONAL",
      );

      expect(resultado.ok).toBe(false);
    });

    test("deve impedir que um servidor reserve jantar", () => {
      const resultado = sistema.reservarRefeicao(
        "srv1",
        dia("2027-03-02"),
        "JANTAR",
        "TRADICIONAL",
      );

      expect(resultado.ok).toBe(false);
    });

    test("deve impedir que um servidor reserve refeição no sábado", () => {
      const resultado = sistema.reservarRefeicao(
        "srv1",
        dia("2027-03-06"),
        "ALMOCO",
        "TRADICIONAL",
      );

      expect(resultado.ok).toBe(false);
    });

    test("deve impedir que um administrador realize reservas", () => {
      const resultado = sistema.reservarRefeicao(
        "adm",
        dia("2027-03-02"),
        "ALMOCO",
        "TRADICIONAL",
      );

      expect(resultado.ok).toBe(false);
    });

    test("deve considerar somente o dia da data informada, ignorando o horário", () => {
      const resultado = sistema.reservarRefeicao(
        "est1",
        d("2027-03-02 23:30"),
        "ALMOCO",
        "TRADICIONAL",
      );

      expect(resultado.ok).toBe(true);
    });
  });

  // -------------------------------------------------------------------------
  // HU02 - Respeitar os prazos de reserva
  // -------------------------------------------------------------------------

  describe("HU02 - Prazos de reserva", () => {
    test("deve permitir reserva de almoço exatamente às 9h", () => {
      agora = d("2027-03-01 09:00");

      const resultado = sistema.reservarRefeicao(
        "est1",
        dia("2027-03-01"),
        "ALMOCO",
        "TRADICIONAL",
      );

      expect(resultado.ok).toBe(true);
    });

    test("deve impedir reserva de almoço após as 9h", () => {
      agora = d("2027-03-01 09:01");

      const resultado = sistema.reservarRefeicao(
        "est1",
        dia("2027-03-01"),
        "ALMOCO",
        "TRADICIONAL",
      );

      expect(resultado.ok).toBe(false);
    });

    test("deve permitir reserva de jantar exatamente às 15h", () => {
      agora = d("2027-03-01 15:00");

      const resultado = sistema.reservarRefeicao(
        "est1",
        dia("2027-03-01"),
        "JANTAR",
        "TRADICIONAL",
      );

      expect(resultado.ok).toBe(true);
    });

    test("deve impedir reserva de jantar após as 15h", () => {
      agora = d("2027-03-01 15:01");

      const resultado = sistema.reservarRefeicao(
        "est1",
        dia("2027-03-01"),
        "JANTAR",
        "TRADICIONAL",
      );

      expect(resultado.ok).toBe(false);
    });

    test("deve permitir reserva com sete dias de antecedência", () => {
      const resultado = sistema.reservarRefeicao(
        "est1",
        dia("2027-03-08"),
        "ALMOCO",
        "TRADICIONAL",
      );

      expect(resultado.ok).toBe(true);
    });

    test("deve impedir reserva com mais de sete dias de antecedência", () => {
      const resultado = sistema.reservarRefeicao(
        "est1",
        dia("2027-03-09"),
        "ALMOCO",
        "TRADICIONAL",
      );

      expect(resultado.ok).toBe(false);
    });

    test("deve impedir reserva para uma data passada", () => {
      agora = d("2027-03-02 08:00");

      const resultado = sistema.reservarRefeicao(
        "est1",
        dia("2027-03-01"),
        "ALMOCO",
        "TRADICIONAL",
      );

      expect(resultado.ok).toBe(false);
    });
  });

  // -------------------------------------------------------------------------
  // HU04 - Impedir reservas duplicadas
  // -------------------------------------------------------------------------

  describe("HU04 - Reservas duplicadas", () => {
    test("deve impedir duas reservas de almoço para o mesmo usuário no mesmo dia", () => {
      reservar("est1", dia("2027-03-02"), "ALMOCO");

      const resultado = sistema.reservarRefeicao(
        "est1",
        dia("2027-03-02"),
        "ALMOCO",
        "VEGETARIANO",
      );

      expect(resultado.ok).toBe(false);
    });

    test("deve impedir duas reservas de jantar para o mesmo usuário no mesmo dia", () => {
      reservar("est1", dia("2027-03-02"), "JANTAR");

      const resultado = sistema.reservarRefeicao(
        "est1",
        dia("2027-03-02"),
        "JANTAR",
        "VEGETARIANO",
      );

      expect(resultado.ok).toBe(false);
    });

    test("deve permitir almoço e jantar para o mesmo usuário no mesmo dia", () => {
      reservar("est1", dia("2027-03-02"), "ALMOCO");

      const resultado = sistema.reservarRefeicao(
        "est1",
        dia("2027-03-02"),
        "JANTAR",
        "TRADICIONAL",
      );

      expect(resultado.ok).toBe(true);
    });

    test("deve permitir que usuários diferentes reservem a mesma refeição", () => {
      reservar("est1", dia("2027-03-02"), "ALMOCO");

      const resultado = sistema.reservarRefeicao(
        "est2",
        dia("2027-03-02"),
        "ALMOCO",
        "TRADICIONAL",
      );

      expect(resultado.ok).toBe(true);
    });

    test("deve considerar horários diferentes como a mesma data para impedir duplicidade", () => {
      sistema.reservarRefeicao(
        "est1",
        d("2027-03-02 08:00"),
        "ALMOCO",
        "TRADICIONAL",
      );

      const resultado = sistema.reservarRefeicao(
        "est1",
        d("2027-03-02 18:00"),
        "ALMOCO",
        "TRADICIONAL",
      );

      expect(resultado.ok).toBe(false);
    });
  });

  // -------------------------------------------------------------------------
  // HU05 - Controlar a quantidade de vagas
  // -------------------------------------------------------------------------

  describe("HU05 - Controle de vagas", () => {
    test("deve permitir reservas enquanto houver vagas disponíveis", () => {
      const r1 = sistema.reservarRefeicao(
        "est1",
        dia("2027-03-02"),
        "ALMOCO",
        "TRADICIONAL",
      );

      const r2 = sistema.reservarRefeicao(
        "est2",
        dia("2027-03-02"),
        "ALMOCO",
        "VEGETARIANO",
      );

      const r3 = sistema.reservarRefeicao(
        "est3",
        dia("2027-03-02"),
        "ALMOCO",
        "TRADICIONAL",
      );

      expect(r1.ok).toBe(true);
      expect(r2.ok).toBe(true);
      expect(r3.ok).toBe(true);
    });

    test("deve impedir reservas quando todas as vagas do almoço estiverem ocupadas", () => {
      reservar("est1", dia("2027-03-02"), "ALMOCO");
      reservar("est2", dia("2027-03-02"), "ALMOCO");
      reservar("est3", dia("2027-03-02"), "ALMOCO");

      const resultado = sistema.reservarRefeicao(
        "est4",
        dia("2027-03-02"),
        "ALMOCO",
        "TRADICIONAL",
      );

      expect(resultado.ok).toBe(false);
    });

    test("deve impedir reservas quando todas as vagas do jantar estiverem ocupadas", () => {
      reservar("est1", dia("2027-03-02"), "JANTAR");
      reservar("est2", dia("2027-03-02"), "JANTAR");

      const resultado = sistema.reservarRefeicao(
        "est3",
        dia("2027-03-02"),
        "JANTAR",
        "TRADICIONAL",
      );

      expect(resultado.ok).toBe(false);
    });

    test("deve controlar as vagas separadamente para cada dia", () => {
      reservar("est1", dia("2027-03-02"), "ALMOCO");
      reservar("est2", dia("2027-03-02"), "ALMOCO");
      reservar("est3", dia("2027-03-02"), "ALMOCO");

      const resultado = sistema.reservarRefeicao(
        "est4",
        dia("2027-03-03"),
        "ALMOCO",
        "TRADICIONAL",
      );

      expect(resultado.ok).toBe(true);
    });

    test("deve controlar as vagas separadamente para almoço e jantar", () => {
      reservar("est1", dia("2027-03-02"), "ALMOCO");
      reservar("est2", dia("2027-03-02"), "ALMOCO");
      reservar("est3", dia("2027-03-02"), "ALMOCO");

      const resultado = sistema.reservarRefeicao(
        "est1",
        dia("2027-03-02"),
        "JANTAR",
        "TRADICIONAL",
      );

      expect(resultado.ok).toBe(true);
    });

    test("deve liberar a vaga após o cancelamento de uma reserva", () => {
      const reserva = reservar("est1", dia("2027-03-02"), "ALMOCO");
      reservar("est2", dia("2027-03-02"), "ALMOCO");
      reservar("est3", dia("2027-03-02"), "ALMOCO");

      const cancelamento = sistema.cancelarReserva("est1", reserva.id);

      expect(cancelamento.ok).toBe(true);

      const novaReserva = sistema.reservarRefeicao(
        "est4",
        dia("2027-03-02"),
        "ALMOCO",
        "TRADICIONAL",
      );

      expect(novaReserva.ok).toBe(true);
    });
  });

  // -------------------------------------------------------------------------
  // HU06 - Limitar a quantidade de reservas futuras
  // -------------------------------------------------------------------------

  describe("HU06 - Limite de quatro reservas futuras", () => {
    test("deve permitir que o usuário realize até quatro reservas futuras", () => {
      const r1 = sistema.reservarRefeicao(
        "est1", dia("2027-03-02"), "ALMOCO", "TRADICIONAL",
      );
      const r2 = sistema.reservarRefeicao(
        "est1", dia("2027-03-02"), "JANTAR", "TRADICIONAL",
      );
      const r3 = sistema.reservarRefeicao(
        "est1", dia("2027-03-03"), "ALMOCO", "TRADICIONAL",
      );
      const r4 = sistema.reservarRefeicao(
        "est1", dia("2027-03-03"), "JANTAR", "TRADICIONAL",
      );

      expect(r1.ok).toBe(true);
      expect(r2.ok).toBe(true);
      expect(r3.ok).toBe(true);
      expect(r4.ok).toBe(true);
    });

    test("deve impedir uma quinta reserva futura", () => {
      reservar("est1", dia("2027-03-02"), "ALMOCO");
      reservar("est1", dia("2027-03-02"), "JANTAR");
      reservar("est1", dia("2027-03-03"), "ALMOCO");
      reservar("est1", dia("2027-03-03"), "JANTAR");

      const resultado = sistema.reservarRefeicao(
        "est1",
        dia("2027-03-04"),
        "ALMOCO",
        "TRADICIONAL",
      );

      expect(resultado.ok).toBe(false);
    });

    test("deve liberar uma posição no limite após o cancelamento", () => {
      const reserva = reservar("est1", dia("2027-03-02"), "ALMOCO");
      reservar("est1", dia("2027-03-02"), "JANTAR");
      reservar("est1", dia("2027-03-03"), "ALMOCO");
      reservar("est1", dia("2027-03-03"), "JANTAR");

      const cancelamento = sistema.cancelarReserva("est1", reserva.id);

      expect(cancelamento.ok).toBe(true);

      const resultado = sistema.reservarRefeicao(
        "est1",
        dia("2027-03-04"),
        "ALMOCO",
        "TRADICIONAL",
      );

      expect(resultado.ok).toBe(true);
    });

    test("deve deixar de contabilizar uma reserva quando a refeição começa a ser servida", () => {
      reservar("est1", dia("2027-03-02"), "ALMOCO");
      reservar("est1", dia("2027-03-02"), "JANTAR");
      reservar("est1", dia("2027-03-03"), "ALMOCO");
      reservar("est1", dia("2027-03-03"), "JANTAR");

      agora = d("2027-03-02 12:00");

      const resultado = sistema.reservarRefeicao(
        "est1",
        dia("2027-03-04"),
        "ALMOCO",
        "TRADICIONAL",
      );

      expect(resultado.ok).toBe(true);
    });
  });

  // -------------------------------------------------------------------------
  // HU07 - Cancelar uma reserva
  // -------------------------------------------------------------------------

  describe("HU07 - Cancelamento pelo usuário", () => {
    test("deve permitir que o usuário cancele sua reserva de almoço antes das 9h", () => {
      const reserva = reservar("est1", dia("2027-03-02"), "ALMOCO");

      const resultado = sistema.cancelarReserva("est1", reserva.id);

      expect(resultado.ok).toBe(true);
    });

    test("deve permitir cancelar almoço exatamente às 9h", () => {
      const reserva = reservar("est1", dia("2027-03-01"), "ALMOCO");

      agora = d("2027-03-01 09:00");

      const resultado = sistema.cancelarReserva("est1", reserva.id);

      expect(resultado.ok).toBe(true);
    });

    test("deve impedir o cancelamento de almoço após as 9h", () => {
      const reserva = reservar("est1", dia("2027-03-01"), "ALMOCO");

      agora = d("2027-03-01 09:01");

      const resultado = sistema.cancelarReserva("est1", reserva.id);

      expect(resultado.ok).toBe(false);
    });

    test("deve permitir que o usuário cancele sua reserva de jantar antes das 15h", () => {
      const reserva = reservar("est1", dia("2027-03-01"), "JANTAR");

      const resultado = sistema.cancelarReserva("est1", reserva.id);

      expect(resultado.ok).toBe(true);
    });

    test("deve permitir cancelar jantar exatamente às 15h", () => {
      const reserva = reservar("est1", dia("2027-03-01"), "JANTAR");

      agora = d("2027-03-01 15:00");

      const resultado = sistema.cancelarReserva("est1", reserva.id);

      expect(resultado.ok).toBe(true);
    });

    test("deve impedir o cancelamento de jantar após as 15h", () => {
      const reserva = reservar("est1", dia("2027-03-01"), "JANTAR");

      agora = d("2027-03-01 15:01");

      const resultado = sistema.cancelarReserva("est1", reserva.id);

      expect(resultado.ok).toBe(false);
    });

    test("deve impedir que um usuário cancele a reserva de outra pessoa", () => {
      const reserva = reservar("est1", dia("2027-03-02"), "ALMOCO");

      const resultado = sistema.cancelarReserva("est2", reserva.id);

      expect(resultado.ok).toBe(false);
    });

    test("deve impedir cancelamento de uma reserva inexistente", () => {
      const resultado = sistema.cancelarReserva("est1", "reserva-inexistente");

      expect(resultado.ok).toBe(false);
    });

    test("deve impedir o cancelamento de uma reserva já cancelada", () => {
      const reserva = reservar("est1", dia("2027-03-02"), "ALMOCO");

      const primeiroCancelamento = sistema.cancelarReserva(
        "est1",
        reserva.id,
      );

      expect(primeiroCancelamento.ok).toBe(true);

      const segundoCancelamento = sistema.cancelarReserva(
        "est1",
        reserva.id,
      );

      expect(segundoCancelamento.ok).toBe(false);
    });
  });

  // -------------------------------------------------------------------------
  // HU08 - Cancelar reservas administrativamente
  // -------------------------------------------------------------------------

  describe("HU08 - Cancelamento administrativo", () => {
    test("deve permitir que o administrador cancele uma reserva após o prazo normal", () => {
      const reserva = reservar("est1", dia("2027-03-01"), "ALMOCO");

      agora = d("2027-03-01 10:00");

      const resultado = sistema.cancelarReserva("adm", reserva.id);

      expect(resultado.ok).toBe(true);
    });

    test("deve permitir que o administrador cancele uma reserva de jantar após as 15h", () => {
      const reserva = reservar("est1", dia("2027-03-01"), "JANTAR");

      agora = d("2027-03-01 16:00");

      const resultado = sistema.cancelarReserva("adm", reserva.id);

      expect(resultado.ok).toBe(true);
    });

    test("deve liberar a vaga quando o administrador cancelar uma reserva", () => {
      const reserva = reservar("est1", dia("2027-03-02"), "ALMOCO");
      reservar("est2", dia("2027-03-02"), "ALMOCO");
      reservar("est3", dia("2027-03-02"), "ALMOCO");

      const cancelamento = sistema.cancelarReserva("adm", reserva.id);

      expect(cancelamento.ok).toBe(true);

      const resultado = sistema.reservarRefeicao(
        "est4",
        dia("2027-03-02"),
        "ALMOCO",
        "TRADICIONAL",
      );

      expect(resultado.ok).toBe(true);
    });

    test("deve impedir que um administrador cancele uma reserva inexistente", () => {
      const resultado = sistema.cancelarReserva(
        "adm",
        "reserva-inexistente",
      );

      expect(resultado.ok).toBe(false);
    });
  });

  // -------------------------------------------------------------------------
  // HU10 - Enviar confirmação por e-mail
  // -------------------------------------------------------------------------

  describe("HU10 - Notificações por e-mail", () => {
    test("deve enviar uma notificação após realizar uma reserva com sucesso", () => {
      const resultado = sistema.reservarRefeicao(
        "est1",
        dia("2027-03-02"),
        "ALMOCO",
        "TRADICIONAL",
      );

      expect(resultado.ok).toBe(true);
      expect(notificador.notificar).toHaveBeenCalledTimes(1);
    });

    test("deve enviar a confirmação para o e-mail do usuário que realizou a reserva", () => {
      sistema.reservarRefeicao(
        "est1",
        dia("2027-03-02"),
        "ALMOCO",
        "TRADICIONAL",
      );

      expect(notificador.notificar).toHaveBeenCalledWith(
        "lucas@alu.ufc.br",
        expect.any(String),
      );
    });

    test("deve enviar a confirmação para o e-mail correto de cada usuário", () => {
      const resultado = sistema.reservarRefeicao(
        "est2",
        dia("2027-03-02"),
        "ALMOCO",
        "VEGETARIANO",
      );

      expect(resultado.ok).toBe(true);

      expect(notificador.notificar).toHaveBeenCalledWith(
        "bia@alu.ufc.br",
        expect.any(String),
      );
    });

    test("não deve enviar notificação quando a reserva falhar", () => {
      sistema.reservarRefeicao(
        "usuario-inexistente",
        dia("2027-03-02"),
        "ALMOCO",
        "TRADICIONAL",
      );

      expect(notificador.notificar).not.toHaveBeenCalled();
    });

    test("não deve enviar notificação quando a reserva for duplicada", () => {
      reservar("est1", dia("2027-03-02"), "ALMOCO");

      notificador.notificar.mockClear();

      const resultado = sistema.reservarRefeicao(
        "est1",
        dia("2027-03-02"),
        "ALMOCO",
        "TRADICIONAL",
      );

      expect(resultado.ok).toBe(false);
      expect(notificador.notificar).not.toHaveBeenCalled();
    });

    test("deve enviar apenas uma confirmação por reserva realizada", () => {
      const resultado = sistema.reservarRefeicao(
        "est1",
        dia("2027-03-02"),
        "ALMOCO",
        "TRADICIONAL",
      );

      expect(resultado.ok).toBe(true);
      expect(notificador.notificar).toHaveBeenCalledTimes(1);
    });
  });

  // -------------------------------------------------------------------------
  // HU11 - Consultar a quantidade de pratos por refeição
  // -------------------------------------------------------------------------

  describe("HU11 - Resumo da refeição", () => {
    test("deve retornar zero pratos tradicionais e vegetarianos quando não houver reservas", () => {
      const resultado = sistema.resumoDaRefeicao(
        dia("2027-03-02"),
        "ALMOCO",
      );

      expect(resultado).toEqual({
        tradicional: 0,
        vegetariano: 0,
      });
    });

    test("deve contabilizar corretamente os pratos tradicionais", () => {
      reservar("est1", dia("2027-03-02"), "ALMOCO", "TRADICIONAL");
      reservar("est2", dia("2027-03-02"), "ALMOCO", "TRADICIONAL");

      const resultado = sistema.resumoDaRefeicao(
        dia("2027-03-02"),
        "ALMOCO",
      );

      expect(resultado.tradicional).toBe(2);
      expect(resultado.vegetariano).toBe(0);
    });

    test("deve contabilizar corretamente os pratos vegetarianos", () => {
      reservar("est1", dia("2027-03-02"), "ALMOCO", "VEGETARIANO");
      reservar("est2", dia("2027-03-02"), "ALMOCO", "VEGETARIANO");

      const resultado = sistema.resumoDaRefeicao(
        dia("2027-03-02"),
        "ALMOCO",
      );

      expect(resultado.tradicional).toBe(0);
      expect(resultado.vegetariano).toBe(2);
    });

    test("deve contabilizar corretamente os dois tipos de prato", () => {
      reservar("est1", dia("2027-03-02"), "ALMOCO", "TRADICIONAL");
      reservar("est2", dia("2027-03-02"), "ALMOCO", "VEGETARIANO");
      reservar("est3", dia("2027-03-02"), "ALMOCO", "TRADICIONAL");

      const resultado = sistema.resumoDaRefeicao(
        dia("2027-03-02"),
        "ALMOCO",
      );

      expect(resultado.tradicional).toBe(2);
      expect(resultado.vegetariano).toBe(1);
    });

    test("deve contabilizar separadamente almoço e jantar", () => {
      reservar("est1", dia("2027-03-02"), "ALMOCO", "TRADICIONAL");
      reservar("est2", dia("2027-03-02"), "ALMOCO", "VEGETARIANO");
      reservar("est3", dia("2027-03-02"), "JANTAR", "TRADICIONAL");

      const almoco = sistema.resumoDaRefeicao(
        dia("2027-03-02"),
        "ALMOCO",
      );

      const jantar = sistema.resumoDaRefeicao(
        dia("2027-03-02"),
        "JANTAR",
      );

      expect(almoco.tradicional).toBe(1);
      expect(almoco.vegetariano).toBe(1);

      expect(jantar.tradicional).toBe(1);
      expect(jantar.vegetariano).toBe(0);
    });

    test("deve contabilizar separadamente reservas de dias diferentes", () => {
      reservar("est1", dia("2027-03-02"), "ALMOCO", "TRADICIONAL");
      reservar("est2", dia("2027-03-03"), "ALMOCO", "VEGETARIANO");

      const diaDois = sistema.resumoDaRefeicao(
        dia("2027-03-02"),
        "ALMOCO",
      );

      const diaTres = sistema.resumoDaRefeicao(
        dia("2027-03-03"),
        "ALMOCO",
      );

      expect(diaDois.tradicional).toBe(1);
      expect(diaDois.vegetariano).toBe(0);

      expect(diaTres.tradicional).toBe(0);
      expect(diaTres.vegetariano).toBe(1);
    });

    test("deve deixar de contabilizar uma reserva após seu cancelamento", () => {
      const reserva = reservar(
        "est1",
        dia("2027-03-02"),
        "ALMOCO",
        "TRADICIONAL",
      );

      const cancelamento = sistema.cancelarReserva("est1", reserva.id);

      expect(cancelamento.ok).toBe(true);

      const resultado = sistema.resumoDaRefeicao(
        dia("2027-03-02"),
        "ALMOCO",
      );

      expect(resultado.tradicional).toBe(0);
      expect(resultado.vegetariano).toBe(0);
    });

    test("deve contabilizar somente as reservas ativas após um cancelamento", () => {
      const reserva = reservar(
        "est1",
        dia("2027-03-02"),
        "ALMOCO",
        "TRADICIONAL",
      );

      reservar("est2", dia("2027-03-02"), "ALMOCO", "VEGETARIANO");

      const cancelamento = sistema.cancelarReserva("est1", reserva.id);

      expect(cancelamento.ok).toBe(true);

      const resultado = sistema.resumoDaRefeicao(
        dia("2027-03-02"),
        "ALMOCO",
      );

      expect(resultado.tradicional).toBe(0);
      expect(resultado.vegetariano).toBe(1);
    });
  });
});
