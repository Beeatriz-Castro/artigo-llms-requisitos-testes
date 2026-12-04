```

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
// Testes automatizados
// ---------------------------------------------------------------------------

describe("RU Agendado", () => {
  describe("HU01 e HU02 - Realização de reservas e funcionamento", () => {
    test("deve permitir que estudante reserve almoço", () => {
      const resultado = sistema.reservarRefeicao(
        "est1",
        dia("2027-03-01"),
        "ALMOCO",
        "TRADICIONAL",
      );

      expect(resultado.ok).toBe(true);
      if (resultado.ok) {
        expect(resultado.valor.usuarioId).toBe("est1");
        expect(resultado.valor.refeicao).toBe("ALMOCO");
        expect(resultado.valor.prato).toBe("TRADICIONAL");
        expect(resultado.valor.status).toBe("ATIVA");
      }
    });

    test("deve permitir que estudante reserve jantar de segunda a sexta", () => {
      const resultado = sistema.reservarRefeicao(
        "est1",
        dia("2027-03-01"),
        "JANTAR",
        "VEGETARIANO",
      );

      expect(resultado.ok).toBe(true);
    });

    test("deve permitir que estudante reserve almoço no sábado", () => {
      const resultado = sistema.reservarRefeicao(
        "est1",
        dia("2027-03-06"),
        "ALMOCO",
        "TRADICIONAL",
      );

      expect(resultado.ok).toBe(true);
    });

    test("deve permitir que estudante escolha prato vegetariano", () => {
      const resultado = sistema.reservarRefeicao(
        "est1",
        dia("2027-03-01"),
        "ALMOCO",
        "VEGETARIANO",
      );

      expect(resultado.ok).toBe(true);
      if (resultado.ok) {
        expect(resultado.valor.prato).toBe("VEGETARIANO");
      }
    });

    test("deve permitir que servidor reserve almoço em dia útil", () => {
      const resultado = sistema.reservarRefeicao(
        "srv1",
        dia("2027-03-01"),
        "ALMOCO",
        "TRADICIONAL",
      );

      expect(resultado.ok).toBe(true);
    });

    test("não deve permitir que servidor reserve jantar", () => {
      const resultado = sistema.reservarRefeicao(
        "srv1",
        dia("2027-03-01"),
        "JANTAR",
        "TRADICIONAL",
      );

      expect(resultado.ok).toBe(false);
    });

    test("não deve permitir que servidor reserve refeição no sábado", () => {
      const resultado = sistema.reservarRefeicao(
        "srv1",
        dia("2027-03-06"),
        "ALMOCO",
        "TRADICIONAL",
      );

      expect(resultado.ok).toBe(false);
    });

    test("não deve permitir reservas no domingo", () => {
      const resultado = sistema.reservarRefeicao(
        "est1",
        dia("2027-03-07"),
        "ALMOCO",
        "TRADICIONAL",
      );

      expect(resultado.ok).toBe(false);
    });

    test("não deve permitir jantar no sábado", () => {
      const resultado = sistema.reservarRefeicao(
        "est1",
        dia("2027-03-06"),
        "JANTAR",
        "TRADICIONAL",
      );

      expect(resultado.ok).toBe(false);
    });

    test("não deve permitir reserva para usuário inexistente", () => {
      const resultado = sistema.reservarRefeicao(
        "inexistente",
        dia("2027-03-01"),
        "ALMOCO",
        "TRADICIONAL",
      );

      expect(resultado.ok).toBe(false);
    });

    test("não deve permitir reserva para usuário administrador", () => {
      const resultado = sistema.reservarRefeicao(
        "adm",
        dia("2027-03-01"),
        "ALMOCO",
        "TRADICIONAL",
      );

      expect(resultado.ok).toBe(false);
    });
  });

  describe("HU03 - Prazos de reserva", () => {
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

    test("não deve permitir reserva de almoço após as 9h", () => {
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

    test("não deve permitir reserva de jantar após as 15h", () => {
      agora = d("2027-03-01 15:01");

      const resultado = sistema.reservarRefeicao(
        "est1",
        dia("2027-03-01"),
        "JANTAR",
        "TRADICIONAL",
      );

      expect(resultado.ok).toBe(false);
    });

    test("não deve permitir reserva para data com mais de sete dias de antecedência", () => {
      const resultado = sistema.reservarRefeicao(
        "est1",
        dia("2027-03-09"),
        "ALMOCO",
        "TRADICIONAL",
      );

      expect(resultado.ok).toBe(false);
    });

    test("deve permitir reserva para exatamente sete dias à frente", () => {
      const resultado = sistema.reservarRefeicao(
        "est1",
        dia("2027-03-08"),
        "ALMOCO",
        "TRADICIONAL",
      );

      expect(resultado.ok).toBe(true);
    });

    test("não deve permitir reserva para data passada", () => {
      const resultado = sistema.reservarRefeicao(
        "est1",
        dia("2027-02-28"),
        "ALMOCO",
        "TRADICIONAL",
      );

      expect(resultado.ok).toBe(false);
    });

    test("deve ignorar o horário informado na data e considerar apenas o dia", () => {
      const resultado = sistema.reservarRefeicao(
        "est1",
        d("2027-03-02 18:30"),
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
  });

  describe("HU04 - Impedir reservas duplicadas", () => {
    test("não deve permitir duas reservas de almoço para o mesmo usuário no mesmo dia", () => {
      const primeira = sistema.reservarRefeicao(
        "est1",
        dia("2027-03-01"),
        "ALMOCO",
        "TRADICIONAL",
      );

      const segunda = sistema.reservarRefeicao(
        "est1",
        dia("2027-03-01"),
        "ALMOCO",
        "VEGETARIANO",
      );

      expect(primeira.ok).toBe(true);
      expect(segunda.ok).toBe(false);
    });

    test("não deve permitir duas reservas de jantar para o mesmo usuário no mesmo dia", () => {
      const primeira = sistema.reservarRefeicao(
        "est1",
        dia("2027-03-01"),
        "JANTAR",
        "TRADICIONAL",
      );

      const segunda = sistema.reservarRefeicao(
        "est1",
        dia("2027-03-01"),
        "JANTAR",
        "VEGETARIANO",
      );

      expect(primeira.ok).toBe(true);
      expect(segunda.ok).toBe(false);
    });

    test("deve permitir almoço e jantar para o mesmo usuário no mesmo dia", () => {
      const almoco = sistema.reservarRefeicao(
        "est1",
        dia("2027-03-01"),
        "ALMOCO",
        "TRADICIONAL",
      );

      const jantar = sistema.reservarRefeicao(
        "est1",
        dia("2027-03-01"),
        "JANTAR",
        "VEGETARIANO",
      );

      expect(almoco.ok).toBe(true);
      expect(jantar.ok).toBe(true);
    });

    test("deve permitir que usuários diferentes reservem a mesma refeição e data", () => {
      const primeira = sistema.reservarRefeicao(
        "est1",
        dia("2027-03-01"),
        "ALMOCO",
        "TRADICIONAL",
      );

      const segunda = sistema.reservarRefeicao(
        "est2",
        dia("2027-03-01"),
        "ALMOCO",
        "TRADICIONAL",
      );

      expect(primeira.ok).toBe(true);
      expect(segunda.ok).toBe(true);
    });
  });

  describe("HU05 - Limite de quatro reservas futuras", () => {
    test("deve permitir até quatro reservas futuras para o mesmo usuário", () => {
      const datas = [
        "2027-03-01",
        "2027-03-02",
        "2027-03-03",
        "2027-03-04",
      ];

      const resultados = datas.map((data) =>
        sistema.reservarRefeicao(
          "est1",
          dia(data),
          "ALMOCO",
          "TRADICIONAL",
        ),
      );

      expect(resultados.every((resultado) => resultado.ok)).toBe(true);
    });

    test("não deve permitir uma quinta reserva futura", () => {
      const datas = [
        "2027-03-01",
        "2027-03-02",
        "2027-03-03",
        "2027-03-04",
      ];

      datas.forEach((data) => {
        sistema.reservarRefeicao(
          "est1",
          dia(data),
          "ALMOCO",
          "TRADICIONAL",
        );
      });

      const quinta = sistema.reservarRefeicao(
        "est1",
        dia("2027-03-05"),
        "ALMOCO",
        "TRADICIONAL",
      );

      expect(quinta.ok).toBe(false);
    });

    test("deve permitir nova reserva quando uma refeição já começou a ser servida", () => {
      const datas = [
        "2027-03-01",
        "2027-03-02",
        "2027-03-03",
        "2027-03-04",
      ];

      datas.forEach((data) => {
        sistema.reservarRefeicao(
          "est1",
          dia(data),
          "ALMOCO",
          "TRADICIONAL",
        );
      });

      agora = d("2027-03-01 11:00");

      const nova = sistema.reservarRefeicao(
        "est1",
        dia("2027-03-05"),
        "ALMOCO",
        "TRADICIONAL",
      );

      expect(nova.ok).toBe(true);
    });

    test("deve atualizar o limite de reservas futuras após cancelamento", () => {
      const datas = [
        "2027-03-01",
        "2027-03-02",
        "2027-03-03",
        "2027-03-04",
      ];

      const reservas = datas.map((data) =>
        sistema.reservarRefeicao(
          "est1",
          dia(data),
          "ALMOCO",
          "TRADICIONAL",
        ),
      );

      expect(reservas.every((resultado) => resultado.ok)).toBe(true);

      if (reservas[0].ok) {
        const cancelamento = sistema.cancelarReserva(
          "est1",
          reservas[0].valor.id,
        );

        expect(cancelamento.ok).toBe(true);
      }

      const nova = sistema.reservarRefeicao(
        "est1",
        dia("2027-03-05"),
        "ALMOCO",
        "TRADICIONAL",
      );

      expect(nova.ok).toBe(true);
    });
  });

  describe("HU06 - Controle de capacidade", () => {
    test("deve permitir reservas enquanto houver vagas disponíveis", () => {
      const primeira = sistema.reservarRefeicao(
        "est1",
        dia("2027-03-01"),
        "ALMOCO",
        "TRADICIONAL",
      );

      const segunda = sistema.reservarRefeicao(
        "est2",
        dia("2027-03-01"),
        "ALMOCO",
        "VEGETARIANO",
      );

      const terceira = sistema.reservarRefeicao(
        "est3",
        dia("2027-03-01"),
        "ALMOCO",
        "TRADICIONAL",
      );

      expect(primeira.ok).toBe(true);
      expect(segunda.ok).toBe(true);
      expect(terceira.ok).toBe(true);
    });

    test("não deve permitir reserva quando todas as vagas do almoço estiverem ocupadas", () => {
      sistema.reservarRefeicao("est1", dia("2027-03-01"), "ALMOCO", "TRADICIONAL");
      sistema.reservarRefeicao("est2", dia("2027-03-01"), "ALMOCO", "TRADICIONAL");
      sistema.reservarRefeicao("est3", dia("2027-03-01"), "ALMOCO", "VEGETARIANO");

      const resultado = sistema.reservarRefeicao(
        "est4",
        dia("2027-03-01"),
        "ALMOCO",
        "TRADICIONAL",
      );

      expect(resultado.ok).toBe(false);
    });

    test("deve controlar separadamente as vagas de almoço e jantar", () => {
      const almoco1 = sistema.reservarRefeicao("est1", dia("2027-03-01"), "ALMOCO", "TRADICIONAL");
      const almoco2 = sistema.reservarRefeicao("est2", dia("2027-03-01"), "ALMOCO", "TRADICIONAL");
      const almoco3 = sistema.reservarRefeicao("est3", dia("2027-03-01"), "ALMOCO", "TRADICIONAL");
      const jantar1 = sistema.reservarRefeicao("est1", dia("2027-03-01"), "JANTAR", "TRADICIONAL");
      const jantar2 = sistema.reservarRefeicao("est2", dia("2027-03-01"), "JANTAR", "VEGETARIANO");

      expect(almoco1.ok).toBe(true);
      expect(almoco2.ok).toBe(true);
      expect(almoco3.ok).toBe(true);
      expect(jantar1.ok).toBe(true);
      expect(jantar2.ok).toBe(true);
    });

    test("deve disponibilizar vaga após cancelamento", () => {
      const primeira = sistema.reservarRefeicao(
        "est1",
        dia("2027-03-01"),
        "ALMOCO",
        "TRADICIONAL",
      );

      sistema.reservarRefeicao("est2", dia("2027-03-01"), "ALMOCO", "TRADICIONAL");
      sistema.reservarRefeicao("est3", dia("2027-03-01"), "ALMOCO", "VEGETARIANO");

      expect(primeira.ok).toBe(true);

      if (primeira.ok) {
        const cancelamento = sistema.cancelarReserva(
          "est1",
          primeira.valor.id,
        );

        expect(cancelamento.ok).toBe(true);
      }

      const nova = sistema.reservarRefeicao(
        "est4",
        dia("2027-03-01"),
        "ALMOCO",
        "TRADICIONAL",
      );

      expect(nova.ok).toBe(true);
    });
  });

  describe("HU08 e HU09 - Cancelamento de reservas", () => {
    test("deve permitir cancelar reserva de almoço até as 9h", () => {
      const reserva = sistema.reservarRefeicao(
        "est1",
        dia("2027-03-01"),
        "ALMOCO",
        "TRADICIONAL",
      );

      expect(reserva.ok).toBe(true);

      if (reserva.ok) {
        agora = d("2027-03-01 09:00");

        const resultado = sistema.cancelarReserva(
          "est1",
          reserva.valor.id,
        );

        expect(resultado.ok).toBe(true);
        if (resultado.ok) {
          expect(resultado.valor.status).toBe("CANCELADA");
        }
      }
    });

    test("não deve permitir cancelar reserva de almoço após as 9h", () => {
      const reserva = sistema.reservarRefeicao(
        "est1",
        dia("2027-03-01"),
        "ALMOCO",
        "TRADICIONAL",
      );

      expect(reserva.ok).toBe(true);

      if (reserva.ok) {
        agora = d("2027-03-01 09:01");

        const resultado = sistema.cancelarReserva(
          "est1",
          reserva.valor.id,
        );

        expect(resultado.ok).toBe(false);
      }
    });

    test("deve permitir cancelar reserva de jantar até as 15h", () => {
      const reserva = sistema.reservarRefeicao(
        "est1",
        dia("2027-03-01"),
        "JANTAR",
        "TRADICIONAL",
      );

      expect(reserva.ok).toBe(true);

      if (reserva.ok) {
        agora = d("2027-03-01 15:00");

        const resultado = sistema.cancelarReserva(
          "est1",
          reserva.valor.id,
        );

        expect(resultado.ok).toBe(true);
      }
    });

    test("não deve permitir cancelar reserva de jantar após as 15h", () => {
      const reserva = sistema.reservarRefeicao(
        "est1",
        dia("2027-03-01"),
        "JANTAR",
        "TRADICIONAL",
      );

      expect(reserva.ok).toBe(true);

      if (reserva.ok) {
        agora = d("2027-03-01 15:01");

        const resultado = sistema.cancelarReserva(
          "est1",
          reserva.valor.id,
        );

        expect(resultado.ok).toBe(false);
      }
    });

    test("não deve permitir que um usuário cancele reserva de outro usuário", () => {
      const reserva = sistema.reservarRefeicao(
        "est1",
        dia("2027-03-01"),
        "ALMOCO",
        "TRADICIONAL",
      );

      expect(reserva.ok).toBe(true);

      if (reserva.ok) {
        const resultado = sistema.cancelarReserva(
          "est2",
          reserva.valor.id,
        );

        expect(resultado.ok).toBe(false);
      }
    });

    test("não deve permitir cancelar reserva inexistente", () => {
      const resultado = sistema.cancelarReserva("est1", "reserva-inexistente");

      expect(resultado.ok).toBe(false);
    });

    test("não deve permitir cancelar novamente uma reserva já cancelada", () => {
      const reserva = sistema.reservarRefeicao(
        "est1",
        dia("2027-03-01"),
        "ALMOCO",
        "TRADICIONAL",
      );

      expect(reserva.ok).toBe(true);

      if (reserva.ok) {
        const primeiroCancelamento = sistema.cancelarReserva(
          "est1",
          reserva.valor.id,
        );

        expect(primeiroCancelamento.ok).toBe(true);

        const segundoCancelamento = sistema.cancelarReserva(
          "est1",
          reserva.valor.id,
        );

        expect(segundoCancelamento.ok).toBe(false);
      }
    });

    test("deve permitir que a administração cancele uma reserva após o prazo", () => {
      const reserva = sistema.reservarRefeicao(
        "est1",
        dia("2027-03-01"),
        "ALMOCO",
        "TRADICIONAL",
      );

      expect(reserva.ok).toBe(true);

      if (reserva.ok) {
        agora = d("2027-03-01 12:00");

        const resultado = sistema.cancelarReserva(
          "adm",
          reserva.valor.id,
        );

        expect(resultado.ok).toBe(true);
      }
    });

    test("deve permitir que a administração cancele reserva a qualquer horário", () => {
      const reserva = sistema.reservarRefeicao(
        "est1",
        dia("2027-03-01"),
        "JANTAR",
        "TRADICIONAL",
      );

      expect(reserva.ok).toBe(true);

      if (reserva.ok) {
        agora = d("2027-03-01 23:00");

        const resultado = sistema.cancelarReserva(
          "adm",
          reserva.valor.id,
        );

        expect(resultado.ok).toBe(true);
      }
    });
  });

  describe("HU10 - Confirmação por e-mail", () => {
    test("deve enviar notificação após reserva realizada com sucesso", () => {
      const resultado = sistema.reservarRefeicao(
        "est1",
        dia("2027-03-01"),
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

    test("a notificação deve conter a data, refeição e tipo de prato", () => {
      const resultado = sistema.reservarRefeicao(
        "est1",
        dia("2027-03-01"),
        "ALMOCO",
        "VEGETARIANO",
      );

      expect(resultado.ok).toBe(true);

      if (resultado.ok) {
        expect(notificador.notificar).toHaveBeenCalledTimes(1);

        const mensagem = notificador.notificar.mock.calls[0][1];

        expect(mensagem).toContain("2027");
        expect(mensagem.toLowerCase()).toContain("almo");
        expect(mensagem.toLowerCase()).toContain("vegetar");
      }
    });

    test("não deve enviar confirmação quando a reserva falhar", () => {
      const resultado = sistema.reservarRefeicao(
        "est1",
        dia("2027-03-07"),
        "ALMOCO",
        "TRADICIONAL",
      );

      expect(resultado.ok).toBe(false);
      expect(notificador.notificar).not.toHaveBeenCalled();
    });
  });

  describe("HU12 - Resumo de refeições por tipo de prato", () => {
    test("deve retornar zero quando não houver reservas", () => {
      const resultado = sistema.resumoDaRefeicao(
        dia("2027-03-01"),
        "ALMOCO",
      );

      expect(resultado.tradicional).toBe(0);
      expect(resultado.vegetariano).toBe(0);
    });

    test("deve contar separadamente pratos tradicionais e vegetarianos", () => {
      sistema.reservarRefeicao("est1", dia("2027-03-01"), "ALMOCO", "TRADICIONAL");
      sistema.reservarRefeicao("est2", dia("2027-03-01"), "ALMOCO", "TRADICIONAL");
      sistema.reservarRefeicao("est3", dia("2027-03-01"), "ALMOCO", "VEGETARIANO");

      const resultado = sistema.resumoDaRefeicao(
        dia("2027-03-01"),
        "ALMOCO",
      );

      expect(resultado.tradicional).toBe(2);
      expect(resultado.vegetariano).toBe(1);
    });

    test("deve contabilizar separadamente almoço e jantar", () => {
      sistema.reservarRefeicao("est1", dia("2027-03-01"), "ALMOCO", "TRADICIONAL");
      sistema.reservarRefeicao("est2", dia("2027-03-01"), "ALMOCO", "VEGETARIANO");
      sistema.reservarRefeicao("est3", dia("2027-03-01"), "JANTAR", "TRADICIONAL");

      const almoco = sistema.resumoDaRefeicao(
        dia("2027-03-01"),
        "ALMOCO",
      );

      const jantar = sistema.resumoDaRefeicao(
        dia("2027-03-01"),
        "JANTAR",
      );

      expect(almoco.tradicional).toBe(1);
      expect(almoco.vegetariano).toBe(1);
      expect(jantar.tradicional).toBe(1);
      expect(jantar.vegetariano).toBe(0);
    });

    test("deve contabilizar separadamente datas diferentes", () => {
      sistema.reservarRefeicao("est1", dia("2027-03-01"), "ALMOCO", "TRADICIONAL");
      sistema.reservarRefeicao("est2", dia("2027-03-02"), "ALMOCO", "VEGETARIANO");

      const primeiroDia = sistema.resumoDaRefeicao(
        dia("2027-03-01"),
        "ALMOCO",
      );

      const segundoDia = sistema.resumoDaRefeicao(
        dia("2027-03-02"),
        "ALMOCO",
      );

      expect(primeiroDia.tradicional).toBe(1);
      expect(primeiroDia.vegetariano).toBe(0);
      expect(segundoDia.tradicional).toBe(0);
      expect(segundoDia.vegetariano).toBe(1);
    });

    test("não deve contabilizar reservas canceladas", () => {
      const reserva = sistema.reservarRefeicao(
        "est1",
        dia("2027-03-01"),
        "ALMOCO",
        "TRADICIONAL",
      );

      expect(reserva.ok).toBe(true);

      if (reserva.ok) {
        const cancelamento = sistema.cancelarReserva(
          "est1",
          reserva.valor.id,
        );

        expect(cancelamento.ok).toBe(true);
      }

      const resultado = sistema.resumoDaRefeicao(
        dia("2027-03-01"),
        "ALMOCO",
      );

      expect(resultado.tradicional).toBe(0);
      expect(resultado.vegetariano).toBe(0);
    });

    test("deve contabilizar somente reservas ativas", () => {
      sistema.reservarRefeicao("est1", dia("2027-03-01"), "ALMOCO", "TRADICIONAL");
      sistema.reservarRefeicao("est2", dia("2027-03-01"), "ALMOCO", "VEGETARIANO");

      const resultado = sistema.resumoDaRefeicao(
        dia("2027-03-01"),
        "ALMOCO",
      );

      expect(resultado.tradicional).toBe(1);
      expect(resultado.vegetariano).toBe(1);
    });
  });
});

```
