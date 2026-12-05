
import { SistemaRU } from "../src/sistema-ru-agendado";
import { Notificador, Usuario } from "../src/tipos";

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

// Vagas pequenas para os testes: 3 no almoço e 2 no jantar de cada dia.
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
// Testes
// ---------------------------------------------------------------------------

describe("RU Agendado", () => {
  describe("HU01 - Reserva de estudante", () => {
    test("deve permitir reservar almoço em uma segunda-feira", () => {
      const resultado = sistema.reservarRefeicao(
        "est1",
        dia("2027-03-01"),
        "ALMOCO",
        "TRADICIONAL"
      );

      expect(resultado.ok).toBe(true);
    });

    test("deve permitir reservar jantar em uma segunda-feira", () => {
      const resultado = sistema.reservarRefeicao(
        "est1",
        dia("2027-03-01"),
        "JANTAR",
        "VEGETARIANO"
      );

      expect(resultado.ok).toBe(true);
    });

    test("deve permitir reservar almoço no sábado", () => {
      const resultado = sistema.reservarRefeicao(
        "est1",
        dia("2027-03-06"),
        "ALMOCO",
        "TRADICIONAL"
      );

      expect(resultado.ok).toBe(true);
    });

    test("deve impedir reservar jantar no sábado", () => {
      const resultado = sistema.reservarRefeicao(
        "est1",
        dia("2027-03-06"),
        "JANTAR",
        "TRADICIONAL"
      );

      expect(resultado.ok).toBe(false);
    });

    test("deve impedir reservas aos domingos", () => {
      const resultado = sistema.reservarRefeicao(
        "est1",
        dia("2027-03-07"),
        "ALMOCO",
        "TRADICIONAL"
      );

      expect(resultado.ok).toBe(false);
    });

    test("deve impedir reservas para datas anteriores ao dia atual", () => {
      const resultado = sistema.reservarRefeicao(
        "est1",
        dia("2027-02-28"),
        "ALMOCO",
        "TRADICIONAL"
      );

      expect(resultado.ok).toBe(false);
    });

    test("deve permitir reservar para o último dia do período de sete dias", () => {
      const resultado = sistema.reservarRefeicao(
        "est1",
        dia("2027-03-08"),
        "ALMOCO",
        "TRADICIONAL"
      );

      expect(resultado.ok).toBe(true);
    });

    test("deve impedir reservar fora do período de sete dias", () => {
      const resultado = sistema.reservarRefeicao(
        "est1",
        dia("2027-03-09"),
        "ALMOCO",
        "TRADICIONAL"
      );

      expect(resultado.ok).toBe(false);
    });

    test("deve impedir reserva de usuário inexistente", () => {
      const resultado = sistema.reservarRefeicao(
        "inexistente",
        dia("2027-03-02"),
        "ALMOCO",
        "TRADICIONAL"
      );

      expect(resultado.ok).toBe(false);
    });

    test("deve impedir que administrador realize reservas", () => {
      const resultado = sistema.reservarRefeicao(
        "adm",
        dia("2027-03-02"),
        "ALMOCO",
        "TRADICIONAL"
      );

      expect(resultado.ok).toBe(false);
    });
  });

  describe("HU02 - Reserva de servidor", () => {
    test("deve permitir que servidor reserve almoço durante a semana", () => {
      const resultado = sistema.reservarRefeicao(
        "srv1",
        dia("2027-03-02"),
        "ALMOCO",
        "TRADICIONAL"
      );

      expect(resultado.ok).toBe(true);
    });

    test("deve impedir que servidor reserve jantar", () => {
      const resultado = sistema.reservarRefeicao(
        "srv1",
        dia("2027-03-02"),
        "JANTAR",
        "TRADICIONAL"
      );

      expect(resultado.ok).toBe(false);
    });

    test("deve impedir que servidor reserve almoço no sábado", () => {
      const resultado = sistema.reservarRefeicao(
        "srv1",
        dia("2027-03-06"),
        "ALMOCO",
        "TRADICIONAL"
      );

      expect(resultado.ok).toBe(false);
    });

    test("deve impedir reserva de servidor no domingo", () => {
      const resultado = sistema.reservarRefeicao(
        "srv1",
        dia("2027-03-07"),
        "ALMOCO",
        "TRADICIONAL"
      );

      expect(resultado.ok).toBe(false);
    });
  });

  describe("HU03 - Horários limite de reserva", () => {
    test("deve permitir reservar almoço exatamente às 9h", () => {
      agora = d("2027-03-01 09:00");

      const resultado = sistema.reservarRefeicao(
        "est1",
        dia("2027-03-01"),
        "ALMOCO",
        "TRADICIONAL"
      );

      expect(resultado.ok).toBe(true);
    });

    test("deve impedir reservar almoço às 9h01", () => {
      agora = d("2027-03-01 09:01");

      const resultado = sistema.reservarRefeicao(
        "est1",
        dia("2027-03-01"),
        "ALMOCO",
        "TRADICIONAL"
      );

      expect(resultado.ok).toBe(false);
    });

    test("deve permitir reservar jantar exatamente às 15h", () => {
      agora = d("2027-03-01 15:00");

      const resultado = sistema.reservarRefeicao(
        "est1",
        dia("2027-03-01"),
        "JANTAR",
        "TRADICIONAL"
      );

      expect(resultado.ok).toBe(true);
    });

    test("deve impedir reservar jantar às 15h01", () => {
      agora = d("2027-03-01 15:01");

      const resultado = sistema.reservarRefeicao(
        "est1",
        dia("2027-03-01"),
        "JANTAR",
        "TRADICIONAL"
      );

      expect(resultado.ok).toBe(false);
    });

    test("deve permitir reservar almoço antecipadamente após as 9h", () => {
      agora = d("2027-03-01 10:00");

      const resultado = sistema.reservarRefeicao(
        "est1",
        dia("2027-03-02"),
        "ALMOCO",
        "TRADICIONAL"
      );

      expect(resultado.ok).toBe(true);
    });

    test("deve permitir reservar jantar antecipadamente após as 15h", () => {
      agora = d("2027-03-01 16:00");

      const resultado = sistema.reservarRefeicao(
        "est1",
        dia("2027-03-02"),
        "JANTAR",
        "TRADICIONAL"
      );

      expect(resultado.ok).toBe(true);
    });
  });

  describe("HU05 - Reservas duplicadas", () => {
    test("deve impedir duas reservas de almoço para o mesmo dia", () => {
      sistema.reservarRefeicao(
        "est1",
        dia("2027-03-02"),
        "ALMOCO",
        "TRADICIONAL"
      );

      const resultado = sistema.reservarRefeicao(
        "est1",
        dia("2027-03-02"),
        "ALMOCO",
        "VEGETARIANO"
      );

      expect(resultado.ok).toBe(false);
    });

    test("deve impedir duas reservas de jantar para o mesmo dia", () => {
      sistema.reservarRefeicao(
        "est1",
        dia("2027-03-02"),
        "JANTAR",
        "TRADICIONAL"
      );

      const resultado = sistema.reservarRefeicao(
        "est1",
        dia("2027-03-02"),
        "JANTAR",
        "VEGETARIANO"
      );

      expect(resultado.ok).toBe(false);
    });

    test("deve permitir almoço e jantar no mesmo dia", () => {
      const almoco = sistema.reservarRefeicao(
        "est1",
        dia("2027-03-02"),
        "ALMOCO",
        "TRADICIONAL"
      );

      const jantar = sistema.reservarRefeicao(
        "est1",
        dia("2027-03-02"),
        "JANTAR",
        "VEGETARIANO"
      );

      expect(almoco.ok).toBe(true);
      expect(jantar.ok).toBe(true);
    });

    test("deve considerar apenas o dia, ignorando o horário informado na data", () => {
      sistema.reservarRefeicao(
        "est1",
        d("2027-03-02 08:00"),
        "ALMOCO",
        "TRADICIONAL"
      );

      const resultado = sistema.reservarRefeicao(
        "est1",
        d("2027-03-02 18:00"),
        "ALMOCO",
        "VEGETARIANO"
      );

      expect(resultado.ok).toBe(false);
    });
  });

  describe("HU06 - Limite de quatro reservas futuras", () => {
    test("deve permitir realizar quatro reservas futuras", () => {
      const datas = [
        "2027-03-02",
        "2027-03-03",
        "2027-03-04",
        "2027-03-05",
      ];

      const resultados = datas.map((data) =>
        sistema.reservarRefeicao(
          "est1",
          dia(data),
          "ALMOCO",
          "TRADICIONAL"
        )
      );

      resultados.forEach((resultado) => {
        expect(resultado.ok).toBe(true);
      });
    });

    test("deve impedir uma quinta reserva futura", () => {
      const datas = [
        "2027-03-02",
        "2027-03-03",
        "2027-03-04",
        "2027-03-05",
      ];

      datas.forEach((data) => {
        sistema.reservarRefeicao(
          "est1",
          dia(data),
          "ALMOCO",
          "TRADICIONAL"
        );
      });

      const resultado = sistema.reservarRefeicao(
        "est1",
        dia("2027-03-06"),
        "ALMOCO",
        "TRADICIONAL"
      );

      expect(resultado.ok).toBe(false);
    });

    test("deve permitir que usuários diferentes tenham seus próprios limites", () => {
      const datas = [
        "2027-03-02",
        "2027-03-03",
        "2027-03-04",
        "2027-03-05",
      ];

      datas.forEach((data) => {
        sistema.reservarRefeicao(
          "est1",
          dia(data),
          "ALMOCO",
          "TRADICIONAL"
        );
      });

      const resultado = sistema.reservarRefeicao(
        "est2",
        dia("2027-03-02"),
        "ALMOCO",
        "TRADICIONAL"
      );

      expect(resultado.ok).toBe(true);
    });

    test.skip("deve deixar de contar uma reserva quando a refeição começar a ser servida", () => {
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
          "TRADICIONAL"
        );
      });

      agora = d("2027-03-01 09:00");

      const resultado = sistema.reservarRefeicao(
        "est1",
        dia("2027-03-05"),
        "ALMOCO",
        "TRADICIONAL"
      );

      expect(resultado.ok).toBe(true);
    });
  });

  describe("HU07 - Cancelamento pelo usuário", () => {
    test("deve permitir cancelar uma reserva de almoço até as 9h", () => {
      const reserva = sistema.reservarRefeicao(
        "est1",
        dia("2027-03-01"),
        "ALMOCO",
        "TRADICIONAL"
      );

      expect(reserva.ok).toBe(true);

      if (!reserva.ok) return;

      const resultado = sistema.cancelarReserva("est1", reserva.valor.id);

      expect(resultado.ok).toBe(true);
    });

    test.skip("deve impedir cancelar almoço depois das 9h", () => {
      agora = d("2027-03-01 09:01");

      // Reserva realizada antecipadamente.
      const reserva = sistema.reservarRefeicao(
        "est1",
        dia("2027-03-02"),
        "ALMOCO",
        "TRADICIONAL"
      );

      expect(reserva.ok).toBe(true);

      if (!reserva.ok) return;

      const resultado = sistema.cancelarReserva("est1", reserva.valor.id);

      expect(resultado.ok).toBe(false);
    });

    test("deve permitir cancelar jantar até as 15h", () => {
      const reserva = sistema.reservarRefeicao(
        "est1",
        dia("2027-03-01"),
        "JANTAR",
        "TRADICIONAL"
      );

      expect(reserva.ok).toBe(true);

      if (!reserva.ok) return;

      agora = d("2027-03-01 15:00");

      const resultado = sistema.cancelarReserva("est1", reserva.valor.id);

      expect(resultado.ok).toBe(true);
    });

    test.skip("deve impedir cancelar jantar depois das 15h", () => {
      agora = d("2027-03-01 15:01");

      const reserva = sistema.reservarRefeicao(
        "est1",
        dia("2027-03-02"),
        "JANTAR",
        "TRADICIONAL"
      );

      expect(reserva.ok).toBe(true);

      if (!reserva.ok) return;

      const resultado = sistema.cancelarReserva("est1", reserva.valor.id);

      expect(resultado.ok).toBe(false);
    });

    test("deve impedir que um usuário cancele reserva pertencente a outro usuário", () => {
      const reserva = sistema.reservarRefeicao(
        "est1",
        dia("2027-03-02"),
        "ALMOCO",
        "TRADICIONAL"
      );

      expect(reserva.ok).toBe(true);

      if (!reserva.ok) return;

      const resultado = sistema.cancelarReserva("est2", reserva.valor.id);

      expect(resultado.ok).toBe(false);
    });

    test("deve impedir cancelar uma reserva inexistente", () => {
      const resultado = sistema.cancelarReserva("est1", "inexistente");

      expect(resultado.ok).toBe(false);
    });

    test("deve impedir cancelar novamente uma reserva já cancelada", () => {
      const reserva = sistema.reservarRefeicao(
        "est1",
        dia("2027-03-02"),
        "ALMOCO",
        "TRADICIONAL"
      );

      expect(reserva.ok).toBe(true);

      if (!reserva.ok) return;

      const primeiroCancelamento = sistema.cancelarReserva(
        "est1",
        reserva.valor.id
      );

      expect(primeiroCancelamento.ok).toBe(true);

      const segundoCancelamento = sistema.cancelarReserva(
        "est1",
        reserva.valor.id
      );

      expect(segundoCancelamento.ok).toBe(false);
    });
  });

  describe("HU08 - Cancelamento administrativo", () => {
    test("deve permitir que administrador cancele uma reserva fora do horário limite", () => {
      const reserva = sistema.reservarRefeicao(
        "est1",
        dia("2027-03-02"),
        "ALMOCO",
        "TRADICIONAL"
      );

      expect(reserva.ok).toBe(true);

      if (!reserva.ok) return;

      agora = d("2027-03-01 23:00");

      const resultado = sistema.cancelarReserva("adm", reserva.valor.id);

      expect(resultado.ok).toBe(true);
    });

    test("deve impedir que administrador cancele reserva inexistente", () => {
      const resultado = sistema.cancelarReserva("adm", "inexistente");

      expect(resultado.ok).toBe(false);
    });
  });

  describe("HU10 - Confirmação por e-mail", () => {
    test("deve enviar confirmação após reserva realizada com sucesso", () => {
      const resultado = sistema.reservarRefeicao(
        "est1",
        dia("2027-03-02"),
        "ALMOCO",
        "VEGETARIANO"
      );

      expect(resultado.ok).toBe(true);
      expect(notificador.notificar).toHaveBeenCalledTimes(1);
      expect(notificador.notificar).toHaveBeenCalledWith(
        "lucas@alu.ufc.br",
        expect.any(String)
      );
    });

    test("não deve enviar confirmação quando a reserva falhar", () => {
      const resultado = sistema.reservarRefeicao(
        "adm",
        dia("2027-03-02"),
        "ALMOCO",
        "TRADICIONAL"
      );

      expect(resultado.ok).toBe(false);
      expect(notificador.notificar).not.toHaveBeenCalled();
    });

    test("deve enviar uma confirmação para cada reserva realizada com sucesso", () => {
      sistema.reservarRefeicao(
        "est1",
        dia("2027-03-02"),
        "ALMOCO",
        "TRADICIONAL"
      );

      sistema.reservarRefeicao(
        "est2",
        dia("2027-03-02"),
        "ALMOCO",
        "VEGETARIANO"
      );

      expect(notificador.notificar).toHaveBeenCalledTimes(2);
    });

    test("deve enviar confirmação para o e-mail do servidor", () => {
      const resultado = sistema.reservarRefeicao(
        "srv1",
        dia("2027-03-02"),
        "ALMOCO",
        "TRADICIONAL"
      );

      expect(resultado.ok).toBe(true);
      expect(notificador.notificar).toHaveBeenCalledWith(
        "marcos@ufc.br",
        expect.any(String)
      );
    });
  });

  describe("HU11 - Quantitativos de refeições", () => {
    test("deve retornar zero para os dois tipos de prato sem reservas", () => {
      const resultado = sistema.resumoDaRefeicao(
        dia("2027-03-02"),
        "ALMOCO"
      );

      expect(resultado.tradicional).toBe(0);
      expect(resultado.vegetariano).toBe(0);
    });

    test("deve contar corretamente pratos tradicionais", () => {
      sistema.reservarRefeicao(
        "est1",
        dia("2027-03-02"),
        "ALMOCO",
        "TRADICIONAL"
      );

      sistema.reservarRefeicao(
        "est2",
        dia("2027-03-02"),
        "ALMOCO",
        "TRADICIONAL"
      );

      const resultado = sistema.resumoDaRefeicao(
        dia("2027-03-02"),
        "ALMOCO"
      );

      expect(resultado.tradicional).toBe(2);
      expect(resultado.vegetariano).toBe(0);
    });

    test("deve contar corretamente pratos vegetarianos", () => {
      sistema.reservarRefeicao(
        "est1",
        dia("2027-03-02"),
        "ALMOCO",
        "VEGETARIANO"
      );

      const resultado = sistema.resumoDaRefeicao(
        dia("2027-03-02"),
        "ALMOCO"
      );

      expect(resultado.tradicional).toBe(0);
      expect(resultado.vegetariano).toBe(1);
    });

    test("deve separar os quantitativos de almoço e jantar", () => {
      sistema.reservarRefeicao(
        "est1",
        dia("2027-03-02"),
        "ALMOCO",
        "TRADICIONAL"
      );

      sistema.reservarRefeicao(
        "est2",
        dia("2027-03-02"),
        "JANTAR",
        "VEGETARIANO"
      );

      const almoco = sistema.resumoDaRefeicao(
        dia("2027-03-02"),
        "ALMOCO"
      );

      const jantar = sistema.resumoDaRefeicao(
        dia("2027-03-02"),
        "JANTAR"
      );

      expect(almoco.tradicional).toBe(1);
      expect(almoco.vegetariano).toBe(0);
      expect(jantar.tradicional).toBe(0);
      expect(jantar.vegetariano).toBe(1);
    });

    test("deve separar quantitativos de dias diferentes", () => {
      sistema.reservarRefeicao(
        "est1",
        dia("2027-03-02"),
        "ALMOCO",
        "TRADICIONAL"
      );

      sistema.reservarRefeicao(
        "est2",
        dia("2027-03-03"),
        "ALMOCO",
        "VEGETARIANO"
      );

      const primeiroDia = sistema.resumoDaRefeicao(
        dia("2027-03-02"),
        "ALMOCO"
      );

      const segundoDia = sistema.resumoDaRefeicao(
        dia("2027-03-03"),
        "ALMOCO"
      );

      expect(primeiroDia.tradicional).toBe(1);
      expect(primeiroDia.vegetariano).toBe(0);
      expect(segundoDia.tradicional).toBe(0);
      expect(segundoDia.vegetariano).toBe(1);
    });

    test("deve desconsiderar reservas canceladas nos quantitativos", () => {
      const reserva = sistema.reservarRefeicao(
        "est1",
        dia("2027-03-02"),
        "ALMOCO",
        "TRADICIONAL"
      );

      expect(reserva.ok).toBe(true);

      if (!reserva.ok) return;

      sistema.cancelarReserva("est1", reserva.valor.id);

      const resultado = sistema.resumoDaRefeicao(
        dia("2027-03-02"),
        "ALMOCO"
      );

      expect(resultado.tradicional).toBe(0);
      expect(resultado.vegetariano).toBe(0);
    });
  });

  describe("HU12 - Capacidade de vagas", () => {
    test("deve permitir reservas até preencher a capacidade do almoço", () => {
      const resultados = [
        sistema.reservarRefeicao("est1", dia("2027-03-02"), "ALMOCO", "TRADICIONAL"),
        sistema.reservarRefeicao("est2", dia("2027-03-02"), "ALMOCO", "TRADICIONAL"),
        sistema.reservarRefeicao("est3", dia("2027-03-02"), "ALMOCO", "VEGETARIANO"),
      ];

      resultados.forEach((resultado) => {
        expect(resultado.ok).toBe(true);
      });
    });

    test("deve impedir reservas quando a capacidade do almoço estiver preenchida", () => {
      sistema.reservarRefeicao("est1", dia("2027-03-02"), "ALMOCO", "TRADICIONAL");
      sistema.reservarRefeicao("est2", dia("2027-03-02"), "ALMOCO", "TRADICIONAL");
      sistema.reservarRefeicao("est3", dia("2027-03-02"), "ALMOCO", "VEGETARIANO");

      const resultado = sistema.reservarRefeicao(
        "est4",
        dia("2027-03-02"),
        "ALMOCO",
        "TRADICIONAL"
      );

      expect(resultado.ok).toBe(false);
    });

    test("deve controlar a capacidade do jantar separadamente do almoço", () => {
      const almoco1 = sistema.reservarRefeicao(
        "est1", dia("2027-03-02"), "ALMOCO", "TRADICIONAL"
      );

      const almoco2 = sistema.reservarRefeicao(
        "est2", dia("2027-03-02"), "ALMOCO", "TRADICIONAL"
      );

      const almoco3 = sistema.reservarRefeicao(
        "est3", dia("2027-03-02"), "ALMOCO", "TRADICIONAL"
      );

      const jantar1 = sistema.reservarRefeicao(
        "est1", dia("2027-03-02"), "JANTAR", "TRADICIONAL"
      );

      const jantar2 = sistema.reservarRefeicao(
        "est2", dia("2027-03-02"), "JANTAR", "TRADICIONAL"
      );

      expect(almoco1.ok).toBe(true);
      expect(almoco2.ok).toBe(true);
      expect(almoco3.ok).toBe(true);
      expect(jantar1.ok).toBe(true);
      expect(jantar2.ok).toBe(true);
    });

    test("deve liberar vaga após cancelamento", () => {
      sistema.reservarRefeicao("est1", dia("2027-03-02"), "ALMOCO", "TRADICIONAL");
      sistema.reservarRefeicao("est2", dia("2027-03-02"), "ALMOCO", "TRADICIONAL");
      const terceira = sistema.reservarRefeicao(
        "est3", dia("2027-03-02"), "ALMOCO", "TRADICIONAL"
      );

      expect(terceira.ok).toBe(true);

      if (!terceira.ok) return;

      const cancelamento = sistema.cancelarReserva("est3", terceira.valor.id);

      expect(cancelamento.ok).toBe(true);

      const novaReserva = sistema.reservarRefeicao(
        "est4",
        dia("2027-03-02"),
        "ALMOCO",
        "VEGETARIANO"
      );

      expect(novaReserva.ok).toBe(true);
    });
  });
});
