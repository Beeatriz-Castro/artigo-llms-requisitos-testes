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
// Testes
// ---------------------------------------------------------------------------

describe("RU Agendado", () => {
  // HU-01: Perfis autorizados a reservar.

  describe("HU-01 - Perfis de usuários", () => {
    test("deve aceitar reserva feita por estudante", () => {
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

    test("deve aceitar reserva feita por servidor para almoço em dia útil", () => {
      const resultado = sistema.reservarRefeicao(
        "srv1",
        dia("2027-03-02"),
        "ALMOCO",
        "VEGETARIANO",
      );

      expect(resultado.ok).toBe(true);
    });

    test("deve recusar reserva feita pela administração", () => {
      const resultado = sistema.reservarRefeicao(
        "adm",
        dia("2027-03-02"),
        "ALMOCO",
        "TRADICIONAL",
      );

      expect(resultado.ok).toBe(false);
    });

    test("deve recusar reserva de usuário inexistente", () => {
      const resultado = sistema.reservarRefeicao(
        "inexistente",
        dia("2027-03-02"),
        "ALMOCO",
        "TRADICIONAL",
      );

      expect(resultado.ok).toBe(false);
    });
  });

  // HU-02: Uma reserva ativa por pessoa, refeição e dia.

  describe("HU-02 - Limite de uma reserva por refeição", () => {
    test("deve recusar segunda reserva ativa da mesma refeição, mesmo com prato diferente", () => {
      const primeira = sistema.reservarRefeicao(
        "est1",
        dia("2027-03-02"),
        "ALMOCO",
        "TRADICIONAL",
      );

      expect(primeira.ok).toBe(true);

      const segunda = sistema.reservarRefeicao(
        "est1",
        dia("2027-03-02"),
        "ALMOCO",
        "VEGETARIANO",
      );

      expect(segunda.ok).toBe(false);
    });

    test("deve aceitar almoço e jantar no mesmo dia para a mesma pessoa", () => {
      const almoco = sistema.reservarRefeicao(
        "est1",
        dia("2027-03-02"),
        "ALMOCO",
        "TRADICIONAL",
      );

      const jantar = sistema.reservarRefeicao(
        "est1",
        dia("2027-03-02"),
        "JANTAR",
        "VEGETARIANO",
      );

      expect(almoco.ok).toBe(true);
      expect(jantar.ok).toBe(true);
    });

    test("deve permitir que pessoas diferentes reservem a mesma refeição", () => {
      const primeira = sistema.reservarRefeicao(
        "est1",
        dia("2027-03-02"),
        "ALMOCO",
        "TRADICIONAL",
      );

      const segunda = sistema.reservarRefeicao(
        "est2",
        dia("2027-03-02"),
        "ALMOCO",
        "VEGETARIANO",
      );

      expect(primeira.ok).toBe(true);
      expect(segunda.ok).toBe(true);
    });

    test("deve permitir nova reserva após cancelamento da anterior", () => {
      const primeira = sistema.reservarRefeicao(
        "est1",
        dia("2027-03-02"),
        "ALMOCO",
        "TRADICIONAL",
      );

      expect(primeira.ok).toBe(true);

      if (!primeira.ok) return;

      const cancelamento = sistema.cancelarReserva(
        "est1",
        primeira.valor.id,
      );

      expect(cancelamento.ok).toBe(true);

      const segunda = sistema.reservarRefeicao(
        "est1",
        dia("2027-03-02"),
        "ALMOCO",
        "VEGETARIANO",
      );

      expect(segunda.ok).toBe(true);
    });
  });

  // HU-03: Restrições específicas dos servidores.

  describe("HU-03 - Restrições de servidores", () => {
    test("deve recusar jantar reservado por servidor", () => {
      const resultado = sistema.reservarRefeicao(
        "srv1",
        dia("2027-03-02"),
        "JANTAR",
        "TRADICIONAL",
      );

      expect(resultado.ok).toBe(false);
    });

    test("deve recusar almoço de sábado reservado por servidor", () => {
      const resultado = sistema.reservarRefeicao(
        "srv1",
        dia("2027-03-06"),
        "ALMOCO",
        "TRADICIONAL",
      );

      expect(resultado.ok).toBe(false);
    });

    test("deve aceitar almoço de segunda a sexta reservado por servidor", () => {
      const resultado = sistema.reservarRefeicao(
        "srv1",
        dia("2027-03-02"),
        "ALMOCO",
        "TRADICIONAL",
      );

      expect(resultado.ok).toBe(true);
    });

    test("deve permitir que estudante reserve jantar", () => {
      const resultado = sistema.reservarRefeicao(
        "est1",
        dia("2027-03-02"),
        "JANTAR",
        "VEGETARIANO",
      );

      expect(resultado.ok).toBe(true);
    });

    test("deve permitir que estudante reserve almoço de sábado", () => {
      const resultado = sistema.reservarRefeicao(
        "est1",
        dia("2027-03-06"),
        "ALMOCO",
        "TRADICIONAL",
      );

      expect(resultado.ok).toBe(true);
    });
  });

  // HU-04: Prazos para reservas e antecedência máxima.

  describe("HU-04 - Prazos de reserva", () => {
    test("deve aceitar almoço reservado exatamente às 9h", () => {
      agora = d("2027-03-02 09:00");

      const resultado = sistema.reservarRefeicao(
        "est1",
        dia("2027-03-02"),
        "ALMOCO",
        "TRADICIONAL",
      );

      expect(resultado.ok).toBe(true);
    });

    test("deve recusar almoço reservado às 9h01", () => {
      agora = d("2027-03-02 09:01");

      const resultado = sistema.reservarRefeicao(
        "est1",
        dia("2027-03-02"),
        "ALMOCO",
        "TRADICIONAL",
      );

      expect(resultado.ok).toBe(false);
    });

    test("deve aceitar jantar reservado exatamente às 15h", () => {
      agora = d("2027-03-02 15:00");

      const resultado = sistema.reservarRefeicao(
        "est1",
        dia("2027-03-02"),
        "JANTAR",
        "TRADICIONAL",
      );

      expect(resultado.ok).toBe(true);
    });

    test("deve recusar jantar reservado às 15h01", () => {
      agora = d("2027-03-02 15:01");

      const resultado = sistema.reservarRefeicao(
        "est1",
        dia("2027-03-02"),
        "JANTAR",
        "TRADICIONAL",
      );

      expect(resultado.ok).toBe(false);
    });

    test("deve aceitar reserva com exatamente sete dias de antecedência", () => {
      agora = d("2027-03-01 08:00");

      const resultado = sistema.reservarRefeicao(
        "est1",
        dia("2027-03-08"),
        "ALMOCO",
        "TRADICIONAL",
      );

      expect(resultado.ok).toBe(true);
    });

    test("deve recusar reserva com oito dias de antecedência", () => {
      agora = d("2027-03-01 08:00");

      const resultado = sistema.reservarRefeicao(
        "est1",
        dia("2027-03-09"),
        "ALMOCO",
        "TRADICIONAL",
      );

      expect(resultado.ok).toBe(false);
    });

    test("deve recusar reserva para dia que já passou", () => {
      agora = d("2027-03-02 08:00");

      const resultado = sistema.reservarRefeicao(
        "est1",
        dia("2027-03-01"),
        "ALMOCO",
        "TRADICIONAL",
      );

      expect(resultado.ok).toBe(false);
    });

    test("deve ignorar o horário informado na data e considerar apenas o dia", () => {
      agora = d("2027-03-02 08:00");

      const resultado = sistema.reservarRefeicao(
        "est1",
        d("2027-03-03 23:59"),
        "ALMOCO",
        "TRADICIONAL",
      );

      expect(resultado.ok).toBe(true);
    });
  });

  // HU-05: Dias de funcionamento do RU.

  describe("HU-05 - Dias de funcionamento", () => {
    test("deve recusar jantar no sábado", () => {
      const resultado = sistema.reservarRefeicao(
        "est1",
        dia("2027-03-06"),
        "JANTAR",
        "TRADICIONAL",
      );

      expect(resultado.ok).toBe(false);
    });

    test("deve aceitar almoço no sábado para estudante", () => {
      const resultado = sistema.reservarRefeicao(
        "est1",
        dia("2027-03-06"),
        "ALMOCO",
        "TRADICIONAL",
      );

      expect(resultado.ok).toBe(true);
    });

    test("deve recusar almoço no domingo", () => {
      const resultado = sistema.reservarRefeicao(
        "est1",
        dia("2027-03-07"),
        "ALMOCO",
        "TRADICIONAL",
      );

      expect(resultado.ok).toBe(false);
    });

    test("deve recusar jantar no domingo", () => {
      const resultado = sistema.reservarRefeicao(
        "est1",
        dia("2027-03-07"),
        "JANTAR",
        "TRADICIONAL",
      );

      expect(resultado.ok).toBe(false);
    });

    test("deve aceitar almoço de sexta-feira", () => {
      const resultado = sistema.reservarRefeicao(
        "est1",
        dia("2027-03-05"),
        "ALMOCO",
        "VEGETARIANO",
      );

      expect(resultado.ok).toBe(true);
    });

    test("deve aceitar jantar de sexta-feira", () => {
      const resultado = sistema.reservarRefeicao(
        "est1",
        dia("2027-03-05"),
        "JANTAR",
        "TRADICIONAL",
      );

      expect(resultado.ok).toBe(true);
    });
  });

  // HU-06: Limite de vagas por refeição e dia.

  describe("HU-06 - Controle de vagas", () => {
    test("deve aceitar reserva enquanto ainda houver vaga", () => {
      expect(
        sistema.reservarRefeicao(
          "est1",
          dia("2027-03-02"),
          "ALMOCO",
          "TRADICIONAL",
        ).ok,
      ).toBe(true);

      expect(
        sistema.reservarRefeicao(
          "est2",
          dia("2027-03-02"),
          "ALMOCO",
          "TRADICIONAL",
        ).ok,
      ).toBe(true);

      const terceira = sistema.reservarRefeicao(
        "est3",
        dia("2027-03-02"),
        "ALMOCO",
        "VEGETARIANO",
      );

      expect(terceira.ok).toBe(true);
    });

    test("deve recusar reserva quando as três vagas do almoço estiverem ocupadas", () => {
      sistema.reservarRefeicao("est1", dia("2027-03-02"), "ALMOCO", "TRADICIONAL");
      sistema.reservarRefeicao("est2", dia("2027-03-02"), "ALMOCO", "TRADICIONAL");
      sistema.reservarRefeicao("est3", dia("2027-03-02"), "ALMOCO", "VEGETARIANO");

      const quarta = sistema.reservarRefeicao(
        "est4",
        dia("2027-03-02"),
        "ALMOCO",
        "TRADICIONAL",
      );

      expect(quarta.ok).toBe(false);
    });

    test("deve controlar vagas separadamente por refeição", () => {
      sistema.reservarRefeicao("est1", dia("2027-03-02"), "ALMOCO", "TRADICIONAL");
      sistema.reservarRefeicao("est2", dia("2027-03-02"), "ALMOCO", "TRADICIONAL");
      sistema.reservarRefeicao("est3", dia("2027-03-02"), "ALMOCO", "VEGETARIANO");

      const jantar = sistema.reservarRefeicao(
        "est1",
        dia("2027-03-02"),
        "JANTAR",
        "VEGETARIANO",
      );

      expect(jantar.ok).toBe(true);
    });

    test("deve controlar vagas separadamente por dia", () => {
      sistema.reservarRefeicao("est1", dia("2027-03-02"), "ALMOCO", "TRADICIONAL");
      sistema.reservarRefeicao("est2", dia("2027-03-02"), "ALMOCO", "TRADICIONAL");
      sistema.reservarRefeicao("est3", dia("2027-03-02"), "ALMOCO", "VEGETARIANO");

      const outroDia = sistema.reservarRefeicao(
        "est1",
        dia("2027-03-03"),
        "ALMOCO",
        "TRADICIONAL",
      );

      expect(outroDia.ok).toBe(true);
    });

    test("deve liberar vaga após cancelamento de reserva", () => {
      const primeira = sistema.reservarRefeicao(
        "est1",
        dia("2027-03-02"),
        "ALMOCO",
        "TRADICIONAL",
      );

      sistema.reservarRefeicao("est2", dia("2027-03-02"), "ALMOCO", "TRADICIONAL");
      sistema.reservarRefeicao("est3", dia("2027-03-02"), "ALMOCO", "VEGETARIANO");

      expect(primeira.ok).toBe(true);

      if (!primeira.ok) return;

      const cancelamento = sistema.cancelarReserva("est1", primeira.valor.id);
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

  // HU-07: Máximo de quatro reservas futuras ativas por pessoa.

  describe("HU-07 - Limite de quatro reservas futuras", () => {
    test("deve recusar quinta reserva futura ativa da mesma pessoa", () => {
      const datas = [
        "2027-03-02",
        "2027-03-03",
        "2027-03-04",
        "2027-03-05",
      ];

      datas.forEach((data) => {
        expect(
          sistema.reservarRefeicao(
            "est1",
            dia(data),
            "ALMOCO",
            "TRADICIONAL",
          ).ok,
        ).toBe(true);
      });

      const quinta = sistema.reservarRefeicao(
        "est1",
        dia("2027-03-06"),
        "ALMOCO",
        "TRADICIONAL",
      );

      expect(quinta.ok).toBe(false);
    });

    test("deve aplicar o limite de quatro reservas individualmente", () => {
      const datas = [
        "2027-03-02",
        "2027-03-03",
        "2027-03-04",
        "2027-03-05",
      ];

      datas.forEach((data) => {
        sistema.reservarRefeicao("est1", dia(data), "ALMOCO", "TRADICIONAL");
      });

      const reservaOutraPessoa = sistema.reservarRefeicao(
        "est2",
        dia("2027-03-06"),
        "ALMOCO",
        "TRADICIONAL",
      );

      expect(reservaOutraPessoa.ok).toBe(true);
    });

    test("deve liberar limite após cancelamento de uma reserva futura", () => {
      const datas = [
        "2027-03-02",
        "2027-03-03",
        "2027-03-04",
        "2027-03-05",
      ];

      const reservas = datas.map((data) =>
        sistema.reservarRefeicao(
          "est1",
          dia(data),
          "ALMOCO",
          "TRADICIONAL",
        ),
      );

      reservas.forEach((reserva) => expect(reserva.ok).toBe(true));

      const primeira = reservas[0];
      if (!primeira.ok) return;

      expect(
        sistema.cancelarReserva("est1", primeira.valor.id).ok,
      ).toBe(true);

      const nova = sistema.reservarRefeicao(
        "est1",
        dia("2027-03-06"),
        "ALMOCO",
        "TRADICIONAL",
      );

      expect(nova.ok).toBe(true);
    });

    test("deve deixar de contar reserva quando o horário de início da refeição chegar", () => {
      const datas = [
        "2027-03-02",
        "2027-03-03",
        "2027-03-04",
        "2027-03-05",
      ];

      datas.forEach((data) => {
        expect(
          sistema.reservarRefeicao(
            "est1",
            dia(data),
            "ALMOCO",
            "TRADICIONAL",
          ).ok,
        ).toBe(true);
      });

      agora = d("2027-03-02 11:00");

      const nova = sistema.reservarRefeicao(
        "est1",
        dia("2027-03-06"),
        "ALMOCO",
        "TRADICIONAL",
      );

      expect(nova.ok).toBe(true);
    });

    test("deve deixar de contar reserva de jantar quando chegar às 17h", () => {
      const reservas = [
        ["2027-03-02", "JANTAR"],
        ["2027-03-03", "ALMOCO"],
        ["2027-03-04", "ALMOCO"],
        ["2027-03-05", "ALMOCO"],
      ] as const;

      reservas.forEach(([data, refeicao]) => {
        expect(
          sistema.reservarRefeicao(
            "est1",
            dia(data),
            refeicao,
            "TRADICIONAL",
          ).ok,
        ).toBe(true);
      });

      agora = d("2027-03-02 17:00");

      const nova = sistema.reservarRefeicao(
        "est1",
        dia("2027-03-06"),
        "ALMOCO",
        "TRADICIONAL",
      );

      expect(nova.ok).toBe(true);
    });
  });

  // HU-08: Cancelamento pelo proprietário e pela administração.

  describe("HU-08 - Cancelamento de reservas", () => {
    test("deve permitir que o proprietário cancele almoço às 9h", () => {
      agora = d("2027-03-02 08:00");

      const reserva = sistema.reservarRefeicao(
        "est1",
        dia("2027-03-02"),
        "ALMOCO",
        "TRADICIONAL",
      );

      expect(reserva.ok).toBe(true);

      if (!reserva.ok) return;

      agora = d("2027-03-02 09:00");

      const cancelamento = sistema.cancelarReserva(
        "est1",
        reserva.valor.id,
      );

      expect(cancelamento.ok).toBe(true);

      if (cancelamento.ok) {
        expect(cancelamento.valor.status).toBe("CANCELADA");
      }
    });

    test("deve recusar cancelamento pelo proprietário após as 9h do almoço", () => {
      agora = d("2027-03-02 08:00");

      const reserva = sistema.reservarRefeicao(
        "est1",
        dia("2027-03-02"),
        "ALMOCO",
        "TRADICIONAL",
      );

      expect(reserva.ok).toBe(true);

      if (!reserva.ok) return;

      agora = d("2027-03-02 09:01");

      const cancelamento = sistema.cancelarReserva(
        "est1",
        reserva.valor.id,
      );

      expect(cancelamento.ok).toBe(false);
    });

    test("deve permitir cancelamento pelo proprietário de jantar às 15h", () => {
      agora = d("2027-03-02 14:00");

      const reserva = sistema.reservarRefeicao(
        "est1",
        dia("2027-03-02"),
        "JANTAR",
        "TRADICIONAL",
      );

      expect(reserva.ok).toBe(true);

      if (!reserva.ok) return;

      agora = d("2027-03-02 15:00");

      const cancelamento = sistema.cancelarReserva(
        "est1",
        reserva.valor.id,
      );

      expect(cancelamento.ok).toBe(true);
    });

    test("deve recusar cancelamento pelo proprietário de jantar às 15h01", () => {
      agora = d("2027-03-02 14:00");

      const reserva = sistema.reservarRefeicao(
        "est1",
        dia("2027-03-02"),
        "JANTAR",
        "TRADICIONAL",
      );

      expect(reserva.ok).toBe(true);

      if (!reserva.ok) return;

      agora = d("2027-03-02 15:01");

      const cancelamento = sistema.cancelarReserva(
        "est1",
        reserva.valor.id,
      );

      expect(cancelamento.ok).toBe(false);
    });

    test("deve recusar que um usuário cancele reserva de outra pessoa", () => {
      const reserva = sistema.reservarRefeicao(
        "est1",
        dia("2027-03-02"),
        "ALMOCO",
        "TRADICIONAL",
      );

      expect(reserva.ok).toBe(true);

      if (!reserva.ok) return;

      const cancelamento = sistema.cancelarReserva(
        "est2",
        reserva.valor.id,
      );

      expect(cancelamento.ok).toBe(false);
    });

    test("deve permitir que a administração cancele qualquer reserva após o prazo", () => {
      agora = d("2027-03-02 08:00");

      const reserva = sistema.reservarRefeicao(
        "est1",
        dia("2027-03-02"),
        "ALMOCO",
        "TRADICIONAL",
      );

      expect(reserva.ok).toBe(true);

      if (!reserva.ok) return;

      agora = d("2027-03-02 11:00");

      const cancelamento = sistema.cancelarReserva(
        "adm",
        reserva.valor.id,
      );

      expect(cancelamento.ok).toBe(true);
    });

    test("deve recusar cancelamento de reserva inexistente", () => {
      const resultado = sistema.cancelarReserva("est1", "reserva-inexistente");

      expect(resultado.ok).toBe(false);
    });

    test("deve recusar novo cancelamento de reserva já cancelada", () => {
      const reserva = sistema.reservarRefeicao(
        "est1",
        dia("2027-03-02"),
        "ALMOCO",
        "TRADICIONAL",
      );

      expect(reserva.ok).toBe(true);

      if (!reserva.ok) return;

      expect(
        sistema.cancelarReserva("est1", reserva.valor.id).ok,
      ).toBe(true);

      expect(
        sistema.cancelarReserva("est1", reserva.valor.id).ok,
      ).toBe(false);
    });

    test("deve permitir que a administração cancele reserva a qualquer momento", () => {
      const reserva = sistema.reservarRefeicao(
        "est1",
        dia("2027-03-02"),
        "ALMOCO",
        "TRADICIONAL",
      );

      expect(reserva.ok).toBe(true);

      if (!reserva.ok) return;

      agora = d("2027-03-01 08:00");

      const cancelamento = sistema.cancelarReserva(
        "adm",
        reserva.valor.id,
      );

      expect(cancelamento.ok).toBe(true);
    });

    test("deve recusar que um estudante cancele reserva de outra pessoa mesmo antes do prazo", () => {
      const reserva = sistema.reservarRefeicao(
        "est1",
        dia("2027-03-02"),
        "ALMOCO",
        "TRADICIONAL",
      );

      expect(reserva.ok).toBe(true);

      if (!reserva.ok) return;

      const cancelamento = sistema.cancelarReserva(
        "est3",
        reserva.valor.id,
      );

      expect(cancelamento.ok).toBe(false);
    });
  });

  // HU-09: Notificações por e-mail.

  describe("HU-09 - Notificações", () => {
    test("deve notificar o usuário quando a reserva for aceita", () => {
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

    test("deve notificar servidor quando a reserva for aceita", () => {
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

    test("não deve notificar ninguém quando a reserva for recusada", () => {
      sistema.reservarRefeicao(
        "est1",
        dia("2027-03-02"),
        "ALMOCO",
        "TRADICIONAL",
      );

      notificador.notificar.mockClear();

      const resultado = sistema.reservarRefeicao(
        "est1",
        dia("2027-03-02"),
        "ALMOCO",
        "VEGETARIANO",
      );

      expect(resultado.ok).toBe(false);
      expect(notificador.notificar).not.toHaveBeenCalled();
    });

    test("não deve notificar ninguém após cancelamento de reserva", () => {
      const reserva = sistema.reservarRefeicao(
        "est1",
        dia("2027-03-02"),
        "ALMOCO",
        "TRADICIONAL",
      );

      expect(reserva.ok).toBe(true);

      if (!reserva.ok) return;

      notificador.notificar.mockClear();

      const cancelamento = sistema.cancelarReserva(
        "est1",
        reserva.valor.id,
      );

      expect(cancelamento.ok).toBe(true);
      expect(notificador.notificar).not.toHaveBeenCalled();
    });

    test("não deve notificar quando a reserva é recusada por falta de vagas", () => {
      sistema.reservarRefeicao("est1", dia("2027-03-02"), "ALMOCO", "TRADICIONAL");
      sistema.reservarRefeicao("est2", dia("2027-03-02"), "ALMOCO", "TRADICIONAL");
      sistema.reservarRefeicao("est3", dia("2027-03-02"), "ALMOCO", "VEGETARIANO");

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
  });

  // HU-10: Resumo de pratos para a cozinha.

  describe("HU-10 - Resumo da refeição", () => {
    test("deve contar corretamente pratos tradicionais e vegetarianos", () => {
      sistema.reservarRefeicao("est1", dia("2027-03-02"), "ALMOCO", "TRADICIONAL");
      sistema.reservarRefeicao("est2", dia("2027-03-02"), "ALMOCO", "VEGETARIANO");
      sistema.reservarRefeicao("est3", dia("2027-03-02"), "ALMOCO", "TRADICIONAL");

      const resumo = sistema.resumoDaRefeicao(
        dia("2027-03-02"),
        "ALMOCO",
      );

      expect(resumo.tradicional).toBe(2);
      expect(resumo.vegetariano).toBe(1);
    });

    test("deve retornar contagem zero quando não houver reservas", () => {
      const resumo = sistema.resumoDaRefeicao(
        dia("2027-03-02"),
        "ALMOCO",
      );

      expect(resumo.tradicional).toBe(0);
      expect(resumo.vegetariano).toBe(0);
    });

    test("não deve contar reservas canceladas", () => {
      const reserva = sistema.reservarRefeicao(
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

      expect(reserva.ok).toBe(true);

      if (!reserva.ok) return;

      expect(
        sistema.cancelarReserva("est1", reserva.valor.id).ok,
      ).toBe(true);

      const resumo = sistema.resumoDaRefeicao(
        dia("2027-03-02"),
        "ALMOCO",
      );

      expect(resumo.tradicional).toBe(0);
      expect(resumo.vegetariano).toBe(1);
    });

    test("não deve contar reservas de outra refeição", () => {
      sistema.reservarRefeicao("est1", dia("2027-03-02"), "ALMOCO", "TRADICIONAL");
      sistema.reservarRefeicao("est2", dia("2027-03-02"), "JANTAR", "VEGETARIANO");

      const resumo = sistema.resumoDaRefeicao(
        dia("2027-03-02"),
        "ALMOCO",
      );

      expect(resumo.tradicional).toBe(1);
      expect(resumo.vegetariano).toBe(0);
    });

    test("não deve contar reservas de outro dia", () => {
      sistema.reservarRefeicao("est1", dia("2027-03-02"), "ALMOCO", "TRADICIONAL");
      sistema.reservarRefeicao("est2", dia("2027-03-03"), "ALMOCO", "VEGETARIANO");

      const resumo = sistema.resumoDaRefeicao(
        dia("2027-03-02"),
        "ALMOCO",
      );

      expect(resumo.tradicional).toBe(1);
      expect(resumo.vegetariano).toBe(0);
    });

    test("deve considerar somente o dia ao consultar o resumo", () => {
      sistema.reservarRefeicao(
        "est1",
        d("2027-03-02 22:30"),
        "ALMOCO",
        "TRADICIONAL",
      );

      const resumo = sistema.resumoDaRefeicao(
        d("2027-03-02 06:00"),
        "ALMOCO",
      );

      expect(resumo.tradicional).toBe(1);
      expect(resumo.vegetariano).toBe(0);
    });
  });
});
