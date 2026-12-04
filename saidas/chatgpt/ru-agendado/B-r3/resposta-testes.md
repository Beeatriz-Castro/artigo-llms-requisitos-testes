```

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
  describe("HU-01 - Permissões para reservar", () => {
    test("estudante pode realizar uma reserva", () => {
      const resultado = sistema.reservarRefeicao(
        "est1", dia("2027-03-02"), "ALMOCO", "TRADICIONAL"
      );
      expect(resultado.ok).toBe(true);
      if (resultado.ok) {
        expect(resultado.valor.status).toBe("ATIVA");
        expect(resultado.valor.usuarioId).toBe("est1");
      }
    });

    test("servidor pode reservar almoço em dia útil", () => {
      const resultado = sistema.reservarRefeicao(
        "srv1", dia("2027-03-02"), "ALMOCO", "TRADICIONAL"
      );
      expect(resultado.ok).toBe(true);
    });

    test("administração não pode realizar reservas", () => {
      const resultado = sistema.reservarRefeicao(
        "adm", dia("2027-03-02"), "ALMOCO", "TRADICIONAL"
      );
      expect(resultado.ok).toBe(false);
    });

    test("usuário inexistente não pode reservar", () => {
      const resultado = sistema.reservarRefeicao(
        "inexistente", dia("2027-03-02"), "ALMOCO", "TRADICIONAL"
      );
      expect(resultado.ok).toBe(false);
    });
  });

  describe("HU-02 - Uma reserva ativa por refeição e por dia", () => {
    test("recusa segunda reserva da mesma refeição, mesmo com outro prato", () => {
      const primeira = sistema.reservarRefeicao(
        "est1", dia("2027-03-02"), "ALMOCO", "TRADICIONAL"
      );
      expect(primeira.ok).toBe(true);

      const segunda = sistema.reservarRefeicao(
        "est1", dia("2027-03-02"), "ALMOCO", "VEGETARIANO"
      );
      expect(segunda.ok).toBe(false);
    });

    test("permite reservar almoço e jantar no mesmo dia", () => {
      const almoco = sistema.reservarRefeicao(
        "est1", dia("2027-03-02"), "ALMOCO", "TRADICIONAL"
      );
      const jantar = sistema.reservarRefeicao(
        "est1", dia("2027-03-02"), "JANTAR", "VEGETARIANO"
      );

      expect(almoco.ok).toBe(true);
      expect(jantar.ok).toBe(true);
    });

    test("permite que pessoas diferentes reservem a mesma refeição", () => {
      const primeira = sistema.reservarRefeicao(
        "est1", dia("2027-03-02"), "ALMOCO", "TRADICIONAL"
      );
      const segunda = sistema.reservarRefeicao(
        "est2", dia("2027-03-02"), "ALMOCO", "VEGETARIANO"
      );

      expect(primeira.ok).toBe(true);
      expect(segunda.ok).toBe(true);
    });

    test("permite reservar novamente após cancelar a reserva anterior", () => {
      const primeira = sistema.reservarRefeicao(
        "est1", dia("2027-03-02"), "ALMOCO", "TRADICIONAL"
      );
      expect(primeira.ok).toBe(true);

      if (primeira.ok) {
        const cancelamento = sistema.cancelarReserva(
          "est1", primeira.valor.id
        );
        expect(cancelamento.ok).toBe(true);
      }

      const segunda = sistema.reservarRefeicao(
        "est1", dia("2027-03-02"), "ALMOCO", "VEGETARIANO"
      );
      expect(segunda.ok).toBe(true);
    });
  });

  describe("HU-03 e HU-05 - Restrições de dias e refeições", () => {
    test("servidor não pode reservar jantar", () => {
      const resultado = sistema.reservarRefeicao(
        "srv1", dia("2027-03-02"), "JANTAR", "TRADICIONAL"
      );
      expect(resultado.ok).toBe(false);
    });

    test("servidor não pode reservar almoço no sábado", () => {
      const resultado = sistema.reservarRefeicao(
        "srv1", dia("2027-03-06"), "ALMOCO", "TRADICIONAL"
      );
      expect(resultado.ok).toBe(false);
    });

    test("servidor pode reservar almoço de segunda a sexta", () => {
      const resultado = sistema.reservarRefeicao(
        "srv1", dia("2027-03-03"), "ALMOCO", "TRADICIONAL"
      );
      expect(resultado.ok).toBe(true);
    });

    test("estudante pode reservar jantar", () => {
      const resultado = sistema.reservarRefeicao(
        "est1", dia("2027-03-02"), "JANTAR", "VEGETARIANO"
      );
      expect(resultado.ok).toBe(true);
    });

    test("estudante pode reservar almoço no sábado", () => {
      const resultado = sistema.reservarRefeicao(
        "est1", dia("2027-03-06"), "ALMOCO", "TRADICIONAL"
      );
      expect(resultado.ok).toBe(true);
    });

    test("sábado não permite reserva de jantar", () => {
      const resultado = sistema.reservarRefeicao(
        "est1", dia("2027-03-06"), "JANTAR", "TRADICIONAL"
      );
      expect(resultado.ok).toBe(false);
    });

    test("domingo não permite reserva de almoço", () => {
      const resultado = sistema.reservarRefeicao(
        "est1", dia("2027-03-07"), "ALMOCO", "TRADICIONAL"
      );
      expect(resultado.ok).toBe(false);
    });

    test("domingo não permite reserva de jantar", () => {
      const resultado = sistema.reservarRefeicao(
        "est1", dia("2027-03-07"), "JANTAR", "VEGETARIANO"
      );
      expect(resultado.ok).toBe(false);
    });
  });

  describe("HU-04 - Prazos para reservas", () => {
    test("aceita almoço exatamente às 9h", () => {
      agora = d("2027-03-02 09:00");
      const resultado = sistema.reservarRefeicao(
        "est1", dia("2027-03-02"), "ALMOCO", "TRADICIONAL"
      );
      expect(resultado.ok).toBe(true);
    });

    test("recusa almoço às 9h01", () => {
      agora = d("2027-03-02 09:01");
      const resultado = sistema.reservarRefeicao(
        "est1", dia("2027-03-02"), "ALMOCO", "TRADICIONAL"
      );
      expect(resultado.ok).toBe(false);
    });

    test("aceita jantar exatamente às 15h", () => {
      agora = d("2027-03-02 15:00");
      const resultado = sistema.reservarRefeicao(
        "est1", dia("2027-03-02"), "JANTAR", "TRADICIONAL"
      );
      expect(resultado.ok).toBe(true);
    });

    test("recusa jantar às 15h01", () => {
      agora = d("2027-03-02 15:01");
      const resultado = sistema.reservarRefeicao(
        "est1", dia("2027-03-02"), "JANTAR", "TRADICIONAL"
      );
      expect(resultado.ok).toBe(false);
    });

    test("aceita reserva com exatamente sete dias de antecedência", () => {
      agora = d("2027-03-01 08:00");
      const resultado = sistema.reservarRefeicao(
        "est1", dia("2027-03-08"), "ALMOCO", "TRADICIONAL"
      );
      expect(resultado.ok).toBe(true);
    });

    test("recusa reserva com oito dias de antecedência", () => {
      agora = d("2027-03-01 08:00");
      const resultado = sistema.reservarRefeicao(
        "est1", dia("2027-03-09"), "ALMOCO", "TRADICIONAL"
      );
      expect(resultado.ok).toBe(false);
    });

    test("recusa reserva de dia passado", () => {
      agora = d("2027-03-02 08:00");
      const resultado = sistema.reservarRefeicao(
        "est1", dia("2027-03-01"), "ALMOCO", "TRADICIONAL"
      );
      expect(resultado.ok).toBe(false);
    });

    test("ignora o horário informado na data e considera somente o dia", () => {
      agora = d("2027-03-01 08:00");
      const resultado = sistema.reservarRefeicao(
        "est1", d("2027-03-02 23:59"), "ALMOCO", "TRADICIONAL"
      );
      expect(resultado.ok).toBe(true);
    });
  });

  describe("HU-06 - Limite de vagas", () => {
    test("aceita a terceira reserva quando há três vagas", () => {
      expect(
        sistema.reservarRefeicao("est1", dia("2027-03-02"), "ALMOCO", "TRADICIONAL").ok
      ).toBe(true);

      expect(
        sistema.reservarRefeicao("est2", dia("2027-03-02"), "ALMOCO", "TRADICIONAL").ok
      ).toBe(true);

      const terceira = sistema.reservarRefeicao(
        "est3", dia("2027-03-02"), "ALMOCO", "VEGETARIANO"
      );
      expect(terceira.ok).toBe(true);
    });

    test("recusa reserva quando as vagas estão esgotadas", () => {
      sistema.reservarRefeicao("est1", dia("2027-03-02"), "ALMOCO", "TRADICIONAL");
      sistema.reservarRefeicao("est2", dia("2027-03-02"), "ALMOCO", "TRADICIONAL");
      sistema.reservarRefeicao("est3", dia("2027-03-02"), "ALMOCO", "TRADICIONAL");

      const resultado = sistema.reservarRefeicao(
        "est4", dia("2027-03-02"), "ALMOCO", "TRADICIONAL"
      );
      expect(resultado.ok).toBe(false);
    });

    test("vagas do almoço não interferem nas vagas do jantar", () => {
      sistema.reservarRefeicao("est1", dia("2027-03-02"), "ALMOCO", "TRADICIONAL");
      sistema.reservarRefeicao("est2", dia("2027-03-02"), "ALMOCO", "TRADICIONAL");
      sistema.reservarRefeicao("est3", dia("2027-03-02"), "ALMOCO", "TRADICIONAL");

      const resultado = sistema.reservarRefeicao(
        "est4", dia("2027-03-02"), "JANTAR", "VEGETARIANO"
      );
      expect(resultado.ok).toBe(true);
    });

    test("vagas de dias diferentes são independentes", () => {
      sistema.reservarRefeicao("est1", dia("2027-03-02"), "ALMOCO", "TRADICIONAL");
      sistema.reservarRefeicao("est2", dia("2027-03-02"), "ALMOCO", "TRADICIONAL");
      sistema.reservarRefeicao("est3", dia("2027-03-02"), "ALMOCO", "TRADICIONAL");

      const resultado = sistema.reservarRefeicao(
        "est4", dia("2027-03-03"), "ALMOCO", "TRADICIONAL"
      );
      expect(resultado.ok).toBe(true);
    });

    test("cancelamento libera uma vaga", () => {
      const primeira = sistema.reservarRefeicao(
        "est1", dia("2027-03-02"), "ALMOCO", "TRADICIONAL"
      );
      sistema.reservarRefeicao("est2", dia("2027-03-02"), "ALMOCO", "TRADICIONAL");
      sistema.reservarRefeicao("est3", dia("2027-03-02"), "ALMOCO", "TRADICIONAL");

      expect(primeira.ok).toBe(true);

      if (primeira.ok) {
        const cancelamento = sistema.cancelarReserva("est1", primeira.valor.id);
        expect(cancelamento.ok).toBe(true);
      }

      const nova = sistema.reservarRefeicao(
        "est4", dia("2027-03-02"), "ALMOCO", "VEGETARIANO"
      );
      expect(nova.ok).toBe(true);
    });
  });

  describe("HU-07 - Limite de quatro reservas futuras", () => {
    test("recusa a quinta reserva futura ativa da mesma pessoa", () => {
      const datas = [
        "2027-03-02",
        "2027-03-03",
        "2027-03-04",
        "2027-03-05",
      ];

      datas.forEach((data) => {
        const resultado = sistema.reservarRefeicao(
          "est1", dia(data), "ALMOCO", "TRADICIONAL"
        );
        expect(resultado.ok).toBe(true);
      });

      const quinta = sistema.reservarRefeicao(
        "est1", dia("2027-03-06"), "ALMOCO", "TRADICIONAL"
      );
      expect(quinta.ok).toBe(false);
    });

    test("limite de reservas futuras é individual", () => {
      [
        "2027-03-02",
        "2027-03-03",
        "2027-03-04",
        "2027-03-05",
      ].forEach((data) => {
        sistema.reservarRefeicao(
          "est1", dia(data), "ALMOCO", "TRADICIONAL"
        );
      });

      const resultado = sistema.reservarRefeicao(
        "est2", dia("2027-03-06"), "ALMOCO", "TRADICIONAL"
      );
      expect(resultado.ok).toBe(true);
    });

    test("cancelar uma reserva permite realizar outra", () => {
      const reservas = [
        "2027-03-02",
        "2027-03-03",
        "2027-03-04",
        "2027-03-05",
      ].map((data) =>
        sistema.reservarRefeicao(
          "est1", dia(data), "ALMOCO", "TRADICIONAL"
        )
      );

      reservas.forEach((resultado) => expect(resultado.ok).toBe(true));

      if (reservas[0].ok) {
        const cancelamento = sistema.cancelarReserva(
          "est1", reservas[0].valor.id
        );
        expect(cancelamento.ok).toBe(true);
      }

      const nova = sistema.reservarRefeicao(
        "est1", dia("2027-03-06"), "ALMOCO", "TRADICIONAL"
      );
      expect(nova.ok).toBe(true);
    });

    test("reserva deixa de contar quando começa a ser servida", () => {
      const reservas = [
        "2027-03-02",
        "2027-03-03",
        "2027-03-04",
        "2027-03-05",
      ].map((data) =>
        sistema.reservarRefeicao(
          "est1", dia(data), "ALMOCO", "TRADICIONAL"
        )
      );

      reservas.forEach((resultado) => expect(resultado.ok).toBe(true));

      agora = d("2027-03-02 11:00");

      const nova = sistema.reservarRefeicao(
        "est1", dia("2027-03-06"), "ALMOCO", "TRADICIONAL"
      );
      expect(nova.ok).toBe(true);
    });

    test("reserva de jantar deixa de contar às 17h", () => {
      const datas = [
        "2027-03-02",
        "2027-03-03",
        "2027-03-04",
        "2027-03-05",
      ];

      datas.forEach((data) => {
        const resultado = sistema.reservarRefeicao(
          "est1", dia(data), "JANTAR", "TRADICIONAL"
        );
        expect(resultado.ok).toBe(true);
      });

      agora = d("2027-03-02 17:00");

      const nova = sistema.reservarRefeicao(
        "est1", dia("2027-03-06"), "ALMOCO", "TRADICIONAL"
      );
      expect(nova.ok).toBe(true);
    });
  });

  describe("HU-08 - Cancelamento de reservas", () => {
    test("usuário pode cancelar sua reserva até as 9h", () => {
      const reserva = sistema.reservarRefeicao(
        "est1", dia("2027-03-02"), "ALMOCO", "TRADICIONAL"
      );

      expect(reserva.ok).toBe(true);
      agora = d("2027-03-02 09:00");

      if (reserva.ok) {
        const cancelamento = sistema.cancelarReserva(
          "est1", reserva.valor.id
        );
        expect(cancelamento.ok).toBe(true);
        if (cancelamento.ok) {
          expect(cancelamento.valor.status).toBe("CANCELADA");
        }
      }
    });

    test("usuário não pode cancelar almoço depois das 9h", () => {
      const reserva = sistema.reservarRefeicao(
        "est1", dia("2027-03-02"), "ALMOCO", "TRADICIONAL"
      );

      agora = d("2027-03-02 09:01");

      if (reserva.ok) {
        const cancelamento = sistema.cancelarReserva(
          "est1", reserva.valor.id
        );
        expect(cancelamento.ok).toBe(false);
      }
    });

    test("usuário não pode cancelar reserva de outra pessoa", () => {
      const reserva = sistema.reservarRefeicao(
        "est1", dia("2027-03-02"), "ALMOCO", "TRADICIONAL"
      );

      if (reserva.ok) {
        const cancelamento = sistema.cancelarReserva(
          "est2", reserva.valor.id
        );
        expect(cancelamento.ok).toBe(false);
      }
    });

    test("administração pode cancelar reserva de qualquer pessoa após o início da refeição", () => {
      const reserva = sistema.reservarRefeicao(
        "est1", dia("2027-03-02"), "ALMOCO", "TRADICIONAL"
      );

      agora = d("2027-03-02 11:00");

      if (reserva.ok) {
        const cancelamento = sistema.cancelarReserva(
          "adm", reserva.valor.id
        );
        expect(cancelamento.ok).toBe(true);
      }
    });

    test("administração pode cancelar reserva antes do prazo", () => {
      const reserva = sistema.reservarRefeicao(
        "est1", dia("2027-03-02"), "ALMOCO", "TRADICIONAL"
      );

      if (reserva.ok) {
        const cancelamento = sistema.cancelarReserva(
          "adm", reserva.valor.id
        );
        expect(cancelamento.ok).toBe(true);
      }
    });

    test("recusa cancelamento de reserva inexistente", () => {
      const resultado = sistema.cancelarReserva("est1", "inexistente");
      expect(resultado.ok).toBe(false);
    });

    test("recusa cancelamento de reserva já cancelada", () => {
      const reserva = sistema.reservarRefeicao(
        "est1", dia("2027-03-02"), "ALMOCO", "TRADICIONAL"
      );

      if (reserva.ok) {
        const primeiro = sistema.cancelarReserva("est1", reserva.valor.id);
        expect(primeiro.ok).toBe(true);

        const segundo = sistema.cancelarReserva("est1", reserva.valor.id);
        expect(segundo.ok).toBe(false);
      }
    });

    test("usuário pode cancelar jantar até as 15h", () => {
      const reserva = sistema.reservarRefeicao(
        "est1", dia("2027-03-02"), "JANTAR", "TRADICIONAL"
      );

      agora = d("2027-03-02 15:00");

      if (reserva.ok) {
        const cancelamento = sistema.cancelarReserva(
          "est1", reserva.valor.id
        );
        expect(cancelamento.ok).toBe(true);
      }
    });

    test("usuário não pode cancelar jantar depois das 15h", () => {
      const reserva = sistema.reservarRefeicao(
        "est1", dia("2027-03-02"), "JANTAR", "TRADICIONAL"
      );

      agora = d("2027-03-02 15:01");

      if (reserva.ok) {
        const cancelamento = sistema.cancelarReserva(
          "est1", reserva.valor.id
        );
        expect(cancelamento.ok).toBe(false);
      }
    });
  });

  describe("HU-09 - Notificações", () => {
    test("envia confirmação ao e-mail quando a reserva é aceita", () => {
      const resultado = sistema.reservarRefeicao(
        "est1", dia("2027-03-02"), "ALMOCO", "TRADICIONAL"
      );

      expect(resultado.ok).toBe(true);
      expect(notificador.notificar).toHaveBeenCalledTimes(1);
      expect(notificador.notificar).toHaveBeenCalledWith(
        "lucas@alu.ufc.br",
        expect.any(String)
      );
    });

    test("não envia notificação quando a reserva é recusada", () => {
      const resultado = sistema.reservarRefeicao(
        "adm", dia("2027-03-02"), "ALMOCO", "TRADICIONAL"
      );

      expect(resultado.ok).toBe(false);
      expect(notificador.notificar).not.toHaveBeenCalled();
    });

    test("não envia notificação ao cancelar uma reserva", () => {
      const reserva = sistema.reservarRefeicao(
        "est1", dia("2027-03-02"), "ALMOCO", "TRADICIONAL"
      );

      notificador.notificar.mockClear();

      if (reserva.ok) {
        const cancelamento = sistema.cancelarReserva(
          "est1", reserva.valor.id
        );
        expect(cancelamento.ok).toBe(true);
      }

      expect(notificador.notificar).not.toHaveBeenCalled();
    });
  });

  describe("HU-10 - Resumo de refeições", () => {
    test("conta separadamente pratos tradicionais e vegetarianos", () => {
      sistema.reservarRefeicao("est1", dia("2027-03-02"), "ALMOCO", "TRADICIONAL");
      sistema.reservarRefeicao("est2", dia("2027-03-02"), "ALMOCO", "VEGETARIANO");
      sistema.reservarRefeicao("est3", dia("2027-03-02"), "ALMOCO", "TRADICIONAL");

      const resumo = sistema.resumoDaRefeicao(
        dia("2027-03-02"), "ALMOCO"
      );

      expect(resumo).toEqual({
        tradicional: 2,
        vegetariano: 1,
      });
    });

    test("não conta reservas canceladas", () => {
      const reserva = sistema.reservarRefeicao(
        "est1", dia("2027-03-02"), "ALMOCO", "TRADICIONAL"
      );
      sistema.reservarRefeicao(
        "est2", dia("2027-03-02"), "ALMOCO", "VEGETARIANO"
      );

      if (reserva.ok) {
        const cancelamento = sistema.cancelarReserva(
          "est1", reserva.valor.id
        );
        expect(cancelamento.ok).toBe(true);
      }

      const resumo = sistema.resumoDaRefeicao(
        dia("2027-03-02"), "ALMOCO"
      );

      expect(resumo).toEqual({
        tradicional: 0,
        vegetariano: 1,
      });
    });

    test("não conta reservas de outras refeições", () => {
      sistema.reservarRefeicao(
        "est1", dia("2027-03-02"), "JANTAR", "TRADICIONAL"
      );

      const resumo = sistema.resumoDaRefeicao(
        dia("2027-03-02"), "ALMOCO"
      );

      expect(resumo).toEqual({
        tradicional: 0,
        vegetariano: 0,
      });
    });

    test("não conta reservas de outros dias", () => {
      sistema.reservarRefeicao(
        "est1", dia("2027-03-03"), "ALMOCO", "TRADICIONAL"
      );

      const resumo = sistema.resumoDaRefeicao(
        dia("2027-03-02"), "ALMOCO"
      );

      expect(resumo).toEqual({
        tradicional: 0,
        vegetariano: 0,
      });
    });

    test("retorna contagem zero quando não existem reservas", () => {
      const resumo = sistema.resumoDaRefeicao(
        dia("2027-03-02"), "ALMOCO"
      );

      expect(resumo).toEqual({
        tradicional: 0,
        vegetariano: 0,
      });
    });
  });
});

```
