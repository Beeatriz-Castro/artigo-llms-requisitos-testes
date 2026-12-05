// arquivo: testes/sistema-ru-agendado.test.ts
import { SistemaRU } from "../src/sistema-ru-agendado";
import { Notificador, Usuario } from "../src/tipos";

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
// Auxiliares
// ---------------------------------------------------------------------------

const reservar = (
  usuarioId = "est1",
  data = dia("2027-03-02"),
  refeicao: "ALMOCO" | "JANTAR" = "ALMOCO",
  prato: "TRADICIONAL" | "VEGETARIANO" = "TRADICIONAL",
) => sistema.reservarRefeicao(usuarioId, data, refeicao, prato);

const obterReserva = (
  usuarioId = "est1",
  data = dia("2027-03-02"),
  refeicao: "ALMOCO" | "JANTAR" = "ALMOCO",
  prato: "TRADICIONAL" | "VEGETARIANO" = "TRADICIONAL",
) => {
  const resultado = reservar(usuarioId, data, refeicao, prato);
  expect(resultado.ok).toBe(true);
  if (!resultado.ok) throw new Error("A reserva deveria ter sido realizada.");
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
    test("deve permitir que um estudante reserve almoço tradicional", () => {
      const resultado = reservar("est1", dia("2027-03-02"), "ALMOCO", "TRADICIONAL");
      expect(resultado.ok).toBe(true);
    });

    test("deve permitir que um estudante reserve jantar vegetariano", () => {
      const resultado = reservar("est1", dia("2027-03-02"), "JANTAR", "VEGETARIANO");
      expect(resultado.ok).toBe(true);
    });

    test("deve permitir que um servidor reserve almoço", () => {
      const resultado = reservar("srv1", dia("2027-03-02"), "ALMOCO", "TRADICIONAL");
      expect(resultado.ok).toBe(true);
    });

    test("não deve permitir que um servidor reserve jantar", () => {
      const resultado = reservar("srv1", dia("2027-03-02"), "JANTAR", "TRADICIONAL");
      expect(resultado.ok).toBe(false);
    });

    test("não deve permitir que um administrador realize reservas", () => {
      const resultado = reservar("adm", dia("2027-03-02"), "ALMOCO", "TRADICIONAL");
      expect(resultado.ok).toBe(false);
    });

    test("não deve permitir reservas para um usuário inexistente", () => {
      const resultado = reservar("inexistente", dia("2027-03-02"), "ALMOCO", "TRADICIONAL");
      expect(resultado.ok).toBe(false);
    });

    test("deve retornar os dados da reserva realizada", () => {
      const resultado = reservar("est1", dia("2027-03-02"), "ALMOCO", "VEGETARIANO");

      expect(resultado.ok).toBe(true);

      if (resultado.ok) {
        expect(resultado.valor.usuarioId).toBe("est1");
        expect(resultado.valor.data.getDate()).toBe(2);
        expect(resultado.valor.refeicao).toBe("ALMOCO");
        expect(resultado.valor.prato).toBe("VEGETARIANO");
        expect(resultado.valor.status).toBe("ATIVA");
        expect(resultado.valor.id).toBeTruthy();
      }
    });
  });

  // -------------------------------------------------------------------------
  // HU02 - Dias e horários de funcionamento
  // -------------------------------------------------------------------------

  describe("HU02 - Dias e horários de funcionamento", () => {
    test("deve permitir reserva de almoço por estudante em dia de semana", () => {
      expect(reservar("est1", dia("2027-03-02"), "ALMOCO").ok).toBe(true);
    });

    test("deve permitir reserva de jantar por estudante em dia de semana", () => {
      expect(reservar("est1", dia("2027-03-02"), "JANTAR").ok).toBe(true);
    });

    test("deve permitir reserva de almoço por servidor em dia de semana", () => {
      expect(reservar("srv1", dia("2027-03-02"), "ALMOCO").ok).toBe(true);
    });

    test("não deve permitir reserva de estudante no domingo", () => {
      expect(reservar("est1", dia("2027-03-07"), "ALMOCO").ok).toBe(false);
    });

    test("não deve permitir reserva de servidor no sábado", () => {
      expect(reservar("srv1", dia("2027-03-06"), "ALMOCO").ok).toBe(false);
    });

    test("deve permitir reserva de almoço por estudante no sábado", () => {
      expect(reservar("est1", dia("2027-03-06"), "ALMOCO").ok).toBe(true);
    });

    test("não deve permitir reserva de jantar por estudante no sábado", () => {
      expect(reservar("est1", dia("2027-03-06"), "JANTAR").ok).toBe(false);
    });
  });

  // -------------------------------------------------------------------------
  // HU03 - Prazos para reserva
  // -------------------------------------------------------------------------

  describe("HU03 - Prazos para reserva", () => {
    test("deve permitir reservar almoço no mesmo dia antes das 9h", () => {
      agora = d("2027-03-02 08:59");
      expect(reservar("est1", dia("2027-03-02"), "ALMOCO").ok).toBe(true);
    });

    test.skip("não deve permitir reservar almoço no mesmo dia exatamente às 9h", () => {
      agora = d("2027-03-02 09:00");
      expect(reservar("est1", dia("2027-03-02"), "ALMOCO").ok).toBe(false);
    });

    test("não deve permitir reservar almoço no mesmo dia depois das 9h", () => {
      agora = d("2027-03-02 09:30");
      expect(reservar("est1", dia("2027-03-02"), "ALMOCO").ok).toBe(false);
    });

    test("deve permitir reservar jantar no mesmo dia antes das 15h", () => {
      agora = d("2027-03-02 14:59");
      expect(reservar("est1", dia("2027-03-02"), "JANTAR").ok).toBe(true);
    });

    test.skip("não deve permitir reservar jantar no mesmo dia exatamente às 15h", () => {
      agora = d("2027-03-02 15:00");
      expect(reservar("est1", dia("2027-03-02"), "JANTAR").ok).toBe(false);
    });

    test("não deve permitir reservar jantar no mesmo dia depois das 15h", () => {
      agora = d("2027-03-02 15:30");
      expect(reservar("est1", dia("2027-03-02"), "JANTAR").ok).toBe(false);
    });

    test("deve permitir reserva para o dia seguinte", () => {
      agora = d("2027-03-01 08:00");
      expect(reservar("est1", dia("2027-03-02"), "ALMOCO").ok).toBe(true);
    });

    test("deve permitir reserva para o sétimo dia", () => {
      agora = d("2027-03-01 08:00");
      expect(reservar("est1", dia("2027-03-08"), "ALMOCO").ok).toBe(true);
    });

    test("não deve permitir reserva para uma data com mais de sete dias de antecedência", () => {
      agora = d("2027-03-01 08:00");
      expect(reservar("est1", dia("2027-03-09"), "ALMOCO").ok).toBe(false);
    });

    test("deve ignorar o horário informado na data da reserva", () => {
      agora = d("2027-03-01 08:00");

      const resultado = reservar(
        "est1",
        d("2027-03-02 22:45"),
        "ALMOCO",
        "TRADICIONAL",
      );

      expect(resultado.ok).toBe(true);

      if (resultado.ok) {
        expect(resultado.valor.data.getDate()).toBe(2);
      }
    });
  });

  // -------------------------------------------------------------------------
  // HU04 - Prioridade da assistência estudantil
  // -------------------------------------------------------------------------

  describe("HU04 - Prioridade da assistência estudantil", () => {
    test.todo("verificar prioridade dos estudantes beneficiários após definição da regra pela cliente");
  });

  // -------------------------------------------------------------------------
  // HU05 - Impedir reservas duplicadas
  // -------------------------------------------------------------------------

  describe("HU05 - Impedir reservas duplicadas", () => {
    test("deve impedir duas reservas de almoço pelo mesmo usuário na mesma data", () => {
      const primeira = reservar("est1", dia("2027-03-02"), "ALMOCO");
      expect(primeira.ok).toBe(true);

      const segunda = reservar("est1", dia("2027-03-02"), "ALMOCO");
      expect(segunda.ok).toBe(false);
    });

    test("deve impedir duas reservas de jantar pelo mesmo usuário na mesma data", () => {
      const primeira = reservar("est1", dia("2027-03-02"), "JANTAR");
      expect(primeira.ok).toBe(true);

      const segunda = reservar("est1", dia("2027-03-02"), "JANTAR");
      expect(segunda.ok).toBe(false);
    });

    test("deve permitir reservar almoço e jantar na mesma data", () => {
      const almoco = reservar("est1", dia("2027-03-02"), "ALMOCO");
      const jantar = reservar("est1", dia("2027-03-02"), "JANTAR");

      expect(almoco.ok).toBe(true);
      expect(jantar.ok).toBe(true);
    });

    test("deve considerar apenas o dia ao verificar reservas duplicadas", () => {
      const primeira = reservar(
        "est1",
        d("2027-03-02 08:00"),
        "ALMOCO",
      );

      const segunda = reservar(
        "est1",
        d("2027-03-02 20:00"),
        "ALMOCO",
      );

      expect(primeira.ok).toBe(true);
      expect(segunda.ok).toBe(false);
    });

    test("deve permitir que usuários diferentes reservem a mesma refeição", () => {
      const primeira = reservar("est1", dia("2027-03-02"), "ALMOCO");
      const segunda = reservar("est2", dia("2027-03-02"), "ALMOCO");

      expect(primeira.ok).toBe(true);
      expect(segunda.ok).toBe(true);
    });
  });

  // -------------------------------------------------------------------------
  // HU06 - Controle de vagas
  // -------------------------------------------------------------------------

  describe("HU06 - Controle de vagas", () => {
    test("deve permitir reservas enquanto houver vagas disponíveis", () => {
      expect(reservar("est1", dia("2027-03-02"), "ALMOCO").ok).toBe(true);
      expect(reservar("est2", dia("2027-03-02"), "ALMOCO").ok).toBe(true);
      expect(reservar("est3", dia("2027-03-02"), "ALMOCO").ok).toBe(true);
    });

    test("não deve permitir reservas quando todas as vagas de almoço estiverem preenchidas", () => {
      reservar("est1", dia("2027-03-02"), "ALMOCO");
      reservar("est2", dia("2027-03-02"), "ALMOCO");
      reservar("est3", dia("2027-03-02"), "ALMOCO");

      const resultado = reservar("est4", dia("2027-03-02"), "ALMOCO");

      expect(resultado.ok).toBe(false);
    });

    test("não deve permitir reservas quando todas as vagas de jantar estiverem preenchidas", () => {
      reservar("est1", dia("2027-03-02"), "JANTAR");
      reservar("est2", dia("2027-03-02"), "JANTAR");

      const resultado = reservar("est3", dia("2027-03-02"), "JANTAR");

      expect(resultado.ok).toBe(false);
    });

    test("deve controlar as vagas de almoço e jantar separadamente", () => {
      reservar("est1", dia("2027-03-02"), "ALMOCO");
      reservar("est2", dia("2027-03-02"), "ALMOCO");
      reservar("est3", dia("2027-03-02"), "ALMOCO");

      const jantar = reservar("est1", dia("2027-03-02"), "JANTAR");

      expect(jantar.ok).toBe(true);
    });

    test("deve controlar as vagas de datas diferentes separadamente", () => {
      reservar("est1", dia("2027-03-02"), "ALMOCO");
      reservar("est2", dia("2027-03-02"), "ALMOCO");
      reservar("est3", dia("2027-03-02"), "ALMOCO");

      const outraData = reservar("est4", dia("2027-03-03"), "ALMOCO");

      expect(outraData.ok).toBe(true);
    });
  });

  // -------------------------------------------------------------------------
  // HU07 - Limite de quatro reservas futuras por pessoa
  // -------------------------------------------------------------------------

  describe("HU07 - Limite de quatro reservas futuras por pessoa", () => {
    test("deve permitir realizar até quatro reservas futuras", () => {
      expect(reservar("est1", dia("2027-03-02"), "ALMOCO").ok).toBe(true);
      expect(reservar("est1", dia("2027-03-03"), "ALMOCO").ok).toBe(true);
      expect(reservar("est1", dia("2027-03-04"), "ALMOCO").ok).toBe(true);
      expect(reservar("est1", dia("2027-03-05"), "ALMOCO").ok).toBe(true);
    });

    test("não deve permitir uma quinta reserva futura", () => {
      reservar("est1", dia("2027-03-02"), "ALMOCO");
      reservar("est1", dia("2027-03-03"), "ALMOCO");
      reservar("est1", dia("2027-03-04"), "ALMOCO");
      reservar("est1", dia("2027-03-05"), "ALMOCO");

      const resultado = reservar("est1", dia("2027-03-06"), "ALMOCO");

      expect(resultado.ok).toBe(false);
    });

    test("deve contabilizar almoço e jantar conjuntamente no limite de quatro reservas", () => {
      reservar("est1", dia("2027-03-02"), "ALMOCO");
      reservar("est1", dia("2027-03-03"), "JANTAR");
      reservar("est1", dia("2027-03-04"), "ALMOCO");
      reservar("est1", dia("2027-03-05"), "JANTAR");

      const resultado = reservar("est1", dia("2027-03-06"), "ALMOCO");

      expect(resultado.ok).toBe(false);
    });

    test("deve controlar o limite de reservas futuras separadamente por usuário", () => {
      reservar("est1", dia("2027-03-02"), "ALMOCO");
      reservar("est1", dia("2027-03-03"), "ALMOCO");
      reservar("est1", dia("2027-03-04"), "ALMOCO");
      reservar("est1", dia("2027-03-05"), "ALMOCO");

      const resultado = reservar("est2", dia("2027-03-02"), "ALMOCO");

      expect(resultado.ok).toBe(true);
    });

    test("deve liberar o limite de reservas futuras após cancelamento", () => {
      const r1 = obterReserva("est1", dia("2027-03-02"), "ALMOCO");
      reservar("est1", dia("2027-03-03"), "ALMOCO");
      reservar("est1", dia("2027-03-04"), "ALMOCO");
      reservar("est1", dia("2027-03-05"), "ALMOCO");

      const cancelamento = sistema.cancelarReserva("est1", r1.id);
      expect(cancelamento.ok).toBe(true);

      const novaReserva = reservar("est1", dia("2027-03-06"), "ALMOCO");

      expect(novaReserva.ok).toBe(true);
    });
  });

  // -------------------------------------------------------------------------
  // HU08 - Cancelamento pelo usuário
  // -------------------------------------------------------------------------

  describe("HU08 - Cancelamento pelo usuário", () => {
    test("deve permitir cancelar almoço antes das 9h do dia da refeição", () => {
      agora = d("2027-03-01 08:00");
      const reserva = obterReserva("est1", dia("2027-03-02"), "ALMOCO");

      agora = d("2027-03-02 08:59");

      const resultado = sistema.cancelarReserva("est1", reserva.id);

      expect(resultado.ok).toBe(true);
    });

    test.skip("não deve permitir cancelar almoço exatamente às 9h", () => {
      const reserva = obterReserva("est1", dia("2027-03-02"), "ALMOCO");

      agora = d("2027-03-02 09:00");

      const resultado = sistema.cancelarReserva("est1", reserva.id);

      expect(resultado.ok).toBe(false);
    });

    test("não deve permitir cancelar almoço depois das 9h", () => {
      const reserva = obterReserva("est1", dia("2027-03-02"), "ALMOCO");

      agora = d("2027-03-02 09:30");

      const resultado = sistema.cancelarReserva("est1", reserva.id);

      expect(resultado.ok).toBe(false);
    });

    test("deve permitir cancelar jantar antes das 15h do dia da refeição", () => {
      const reserva = obterReserva("est1", dia("2027-03-02"), "JANTAR");

      agora = d("2027-03-02 14:59");

      const resultado = sistema.cancelarReserva("est1", reserva.id);

      expect(resultado.ok).toBe(true);
    });

    test.skip("não deve permitir cancelar jantar exatamente às 15h", () => {
      const reserva = obterReserva("est1", dia("2027-03-02"), "JANTAR");

      agora = d("2027-03-02 15:00");

      const resultado = sistema.cancelarReserva("est1", reserva.id);

      expect(resultado.ok).toBe(false);
    });

    test("não deve permitir cancelar jantar depois das 15h", () => {
      const reserva = obterReserva("est1", dia("2027-03-02"), "JANTAR");

      agora = d("2027-03-02 15:30");

      const resultado = sistema.cancelarReserva("est1", reserva.id);

      expect(resultado.ok).toBe(false);
    });

    test("deve permitir cancelar uma reserva pelo próprio usuário", () => {
      const reserva = obterReserva("est1");

      const resultado = sistema.cancelarReserva("est1", reserva.id);

      expect(resultado.ok).toBe(true);

      if (resultado.ok) {
        expect(resultado.valor.status).toBe("CANCELADA");
      }
    });

    test("não deve permitir que um usuário cancele reserva de outro usuário", () => {
      const reserva = obterReserva("est1");

      const resultado = sistema.cancelarReserva("est2", reserva.id);

      expect(resultado.ok).toBe(false);
    });

    test("não deve permitir cancelar uma reserva inexistente", () => {
      const resultado = sistema.cancelarReserva("est1", "reserva-inexistente");

      expect(resultado.ok).toBe(false);
    });

    test("não deve permitir cancelar novamente uma reserva já cancelada", () => {
      const reserva = obterReserva("est1");

      const primeiroCancelamento = sistema.cancelarReserva("est1", reserva.id);
      expect(primeiroCancelamento.ok).toBe(true);

      const segundoCancelamento = sistema.cancelarReserva("est1", reserva.id);
      expect(segundoCancelamento.ok).toBe(false);
    });

    test("deve liberar a vaga após cancelamento realizado pelo usuário", () => {
      const r1 = obterReserva("est1", dia("2027-03-02"), "ALMOCO");
      reservar("est2", dia("2027-03-02"), "ALMOCO");
      reservar("est3", dia("2027-03-02"), "ALMOCO");

      const cancelamento = sistema.cancelarReserva("est1", r1.id);
      expect(cancelamento.ok).toBe(true);

      const novaReserva = reservar("est4", dia("2027-03-02"), "ALMOCO");

      expect(novaReserva.ok).toBe(true);
    });
  });

  // -------------------------------------------------------------------------
  // HU09 - Cancelamento pela administração
  // -------------------------------------------------------------------------

  describe("HU09 - Cancelamento pela administração", () => {
    test("deve permitir que a administração cancele uma reserva ativa", () => {
      const reserva = obterReserva("est1");

      const resultado = sistema.cancelarReserva("adm", reserva.id);

      expect(resultado.ok).toBe(true);

      if (resultado.ok) {
        expect(resultado.valor.status).toBe("CANCELADA");
      }
    });

    test("deve permitir que a administração cancele almoço após as 9h", () => {
      const reserva = obterReserva("est1");

      agora = d("2027-03-02 09:30");

      const resultado = sistema.cancelarReserva("adm", reserva.id);

      expect(resultado.ok).toBe(true);
    });

    test("deve permitir que a administração cancele jantar após as 15h", () => {
      const reserva = obterReserva("est1", dia("2027-03-02"), "JANTAR");

      agora = d("2027-03-02 15:30");

      const resultado = sistema.cancelarReserva("adm", reserva.id);

      expect(resultado.ok).toBe(true);
    });

    test("deve liberar a vaga após cancelamento realizado pela administração", () => {
      const r1 = obterReserva("est1", dia("2027-03-02"), "ALMOCO");
      reservar("est2", dia("2027-03-02"), "ALMOCO");
      reservar("est3", dia("2027-03-02"), "ALMOCO");

      const cancelamento = sistema.cancelarReserva("adm", r1.id);
      expect(cancelamento.ok).toBe(true);

      const novaReserva = reservar("est4", dia("2027-03-02"), "ALMOCO");

      expect(novaReserva.ok).toBe(true);
    });

    test("não deve permitir que a administração cancele uma reserva inexistente", () => {
      const resultado = sistema.cancelarReserva("adm", "reserva-inexistente");

      expect(resultado.ok).toBe(false);
    });
  });

  // -------------------------------------------------------------------------
  // HU10 - Consequências para ausência
  // -------------------------------------------------------------------------

  describe("HU10 - Consequências para ausência", () => {
    test.todo("verificar registro de ausência após definição do mecanismo de identificação");

    test.todo("verificar aplicação de consequências após definição da política de penalidades");
  });

  // -------------------------------------------------------------------------
  // HU11 - Confirmação por e-mail
  // -------------------------------------------------------------------------

  describe("HU11 - Enviar confirmação por e-mail", () => {
    test("deve enviar uma notificação após uma reserva realizada com sucesso", () => {
      const resultado = reservar("est1", dia("2027-03-02"), "ALMOCO", "TRADICIONAL");

      expect(resultado.ok).toBe(true);
      expect(notificador.notificar).toHaveBeenCalled();
    });

    test("deve enviar a confirmação para o e-mail do usuário", () => {
      const resultado = reservar("est1", dia("2027-03-02"), "ALMOCO");

      expect(resultado.ok).toBe(true);

      expect(notificador.notificar).toHaveBeenCalledWith(
        "lucas@alu.ufc.br",
        expect.any(String),
      );
    });

    test("deve incluir a data da refeição na confirmação", () => {
      const resultado = reservar("est1", dia("2027-03-02"), "ALMOCO");

      expect(resultado.ok).toBe(true);

      const mensagem = notificador.notificar.mock.calls[0][1];

      expect(mensagem).toContain("02");
    });

    test("deve incluir o tipo de refeição na confirmação", () => {
      const resultado = reservar("est1", dia("2027-03-02"), "JANTAR");

      expect(resultado.ok).toBe(true);

      const mensagem = notificador.notificar.mock.calls[0][1];

      expect(mensagem).toMatch(/jantar/i);
    });

    test("deve incluir o tipo de prato na confirmação", () => {
      const resultado = reservar("est1", dia("2027-03-02"), "ALMOCO", "VEGETARIANO");

      expect(resultado.ok).toBe(true);

      const mensagem = notificador.notificar.mock.calls[0][1];

      expect(mensagem).toMatch(/vegetariano/i);
    });

    test.skip("não deve enviar confirmação quando a reserva falhar", () => {
      agora = d("2027-03-02 09:00");

      const resultado = reservar("est1", dia("2027-03-02"), "ALMOCO");

      expect(resultado.ok).toBe(false);
      expect(notificador.notificar).not.toHaveBeenCalled();
    });

    test("deve enviar notificações para os respectivos usuários", () => {
      const primeira = reservar("est1", dia("2027-03-02"), "ALMOCO");
      const segunda = reservar("est2", dia("2027-03-02"), "ALMOCO");

      expect(primeira.ok).toBe(true);
      expect(segunda.ok).toBe(true);

      expect(notificador.notificar).toHaveBeenCalledWith(
        "lucas@alu.ufc.br",
        expect.any(String),
      );

      expect(notificador.notificar).toHaveBeenCalledWith(
        "bia@alu.ufc.br",
        expect.any(String),
      );
    });
  });

  // -------------------------------------------------------------------------
  // HU12 - Consulta de quantitativos pela cozinha
  // -------------------------------------------------------------------------

  describe("HU12 - Consultar quantitativos de refeições", () => {
    test("deve retornar zero pratos tradicionais e vegetarianos quando não houver reservas", () => {
      const resultado = sistema.resumoDaRefeicao(
        dia("2027-03-02"),
        "ALMOCO",
      );

      expect(resultado.tradicional).toBe(0);
      expect(resultado.vegetariano).toBe(0);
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

    test("deve contabilizar separadamente pratos tradicionais e vegetarianos", () => {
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

    test("deve separar os quantitativos de almoço e jantar", () => {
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

    test("deve separar os quantitativos de datas diferentes", () => {
      reservar("est1", dia("2027-03-02"), "ALMOCO", "TRADICIONAL");
      reservar("est2", dia("2027-03-03"), "ALMOCO", "VEGETARIANO");

      const primeiroDia = sistema.resumoDaRefeicao(
        dia("2027-03-02"),
        "ALMOCO",
      );

      const segundoDia = sistema.resumoDaRefeicao(
        dia("2027-03-03"),
        "ALMOCO",
      );

      expect(primeiroDia.tradicional).toBe(1);
      expect(primeiroDia.vegetariano).toBe(0);

      expect(segundoDia.tradicional).toBe(0);
      expect(segundoDia.vegetariano).toBe(1);
    });

    test("deve considerar somente reservas ativas nos quantitativos", () => {
      const reserva = obterReserva(
        "est1",
        dia("2027-03-02"),
        "ALMOCO",
        "TRADICIONAL",
      );

      reservar("est2", dia("2027-03-02"), "ALMOCO", "VEGETARIANO");

      sistema.cancelarReserva("est1", reserva.id);

      const resultado = sistema.resumoDaRefeicao(
        dia("2027-03-02"),
        "ALMOCO",
      );

      expect(resultado.tradicional).toBe(0);
      expect(resultado.vegetariano).toBe(1);
    });

    test("deve atualizar os quantitativos após cancelamento", () => {
      const reserva = obterReserva(
        "est1",
        dia("2027-03-02"),
        "ALMOCO",
        "VEGETARIANO",
      );

      sistema.cancelarReserva("est1", reserva.id);

      const resultado = sistema.resumoDaRefeicao(
        dia("2027-03-02"),
        "ALMOCO",
      );

      expect(resultado.tradicional).toBe(0);
      expect(resultado.vegetariano).toBe(0);
    });

    test("deve considerar somente o dia ao consultar os quantitativos", () => {
      reservar("est1", dia("2027-03-02"), "ALMOCO", "TRADICIONAL");

      const resultado = sistema.resumoDaRefeicao(
        d("2027-03-02 20:00"),
        "ALMOCO",
      );

      expect(resultado.tradicional).toBe(1);
      expect(resultado.vegetariano).toBe(0);
    });
  });

  // -------------------------------------------------------------------------
  // HU13 - Restrições alimentares
  // -------------------------------------------------------------------------

  describe("HU13 - Restrições alimentares e alergias", () => {
    test.todo("verificar cadastro de restrições alimentares após definição da interface");

    test.todo("verificar consulta de restrições pela cozinha após definição das permissões");
  });

  // -------------------------------------------------------------------------
  // HU14 - Consultar próprias reservas
  // -------------------------------------------------------------------------

  describe("HU14 - Consultar próprias reservas", () => {
    test.todo("verificar consulta das reservas vinculadas ao próprio usuário após disponibilização da operação na interface");
  });

  // -------------------------------------------------------------------------
  // HU15 - Consultar reservas pela administração
  // -------------------------------------------------------------------------

  describe("HU15 - Consultar reservas pela administração", () => {
    test.todo("verificar consulta da lista geral de reservas pela administração após disponibilização da operação na interface");

    test.todo("verificar bloqueio de acesso à lista geral para estudantes e servidores após disponibilização da operação na interface");
  });

  // -------------------------------------------------------------------------
  // HU16 - Funcionamento em situações especiais
  // -------------------------------------------------------------------------

  describe("HU16 - Funcionamento em situações especiais", () => {
    test.todo("verificar configuração de feriados e semanas de eventos após disponibilização da operação na interface");

    test.todo("verificar aplicação de funcionamento diferenciado em datas especiais após disponibilização da operação na interface");
  });
});
