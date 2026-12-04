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
// Testes
// ---------------------------------------------------------------------------

describe("RU Agendado", () => {
  describe("HU01 - Realizar reserva de refeição", () => {
    test("estudante consegue reservar almoço em dia de funcionamento", () => {
      const resultado = sistema.reservarRefeicao(
        "est1", dia("2027-03-01"), "ALMOCO", "TRADICIONAL"
      );

      expect(resultado.ok).toBe(true);
    });

    test("estudante consegue reservar jantar em dia de funcionamento", () => {
      const resultado = sistema.reservarRefeicao(
        "est1", dia("2027-03-01"), "JANTAR", "VEGETARIANO"
      );

      expect(resultado.ok).toBe(true);
    });

    test("servidor consegue reservar almoço em dia útil", () => {
      const resultado = sistema.reservarRefeicao(
        "srv1", dia("2027-03-01"), "ALMOCO", "TRADICIONAL"
      );

      expect(resultado.ok).toBe(true);
    });

    test("servidor não consegue reservar jantar", () => {
      const resultado = sistema.reservarRefeicao(
        "srv1", dia("2027-03-01"), "JANTAR", "TRADICIONAL"
      );

      expect(resultado.ok).toBe(false);
    });

    test("servidor não consegue reservar refeição no sábado", () => {
      const resultado = sistema.reservarRefeicao(
        "srv1", dia("2027-03-06"), "ALMOCO", "TRADICIONAL"
      );

      expect(resultado.ok).toBe(false);
    });

    test("usuário não consegue reservar refeição no domingo", () => {
      const resultado = sistema.reservarRefeicao(
        "est1", dia("2027-03-07"), "ALMOCO", "TRADICIONAL"
      );

      expect(resultado.ok).toBe(false);
    });

    test("usuário inexistente não consegue reservar refeição", () => {
      const resultado = sistema.reservarRefeicao(
        "inexistente", dia("2027-03-01"), "ALMOCO", "TRADICIONAL"
      );

      expect(resultado.ok).toBe(false);
    });

    test("administrador não pode realizar reserva como usuário comum", () => {
      const resultado = sistema.reservarRefeicao(
        "adm", dia("2027-03-01"), "ALMOCO", "TRADICIONAL"
      );

      expect(resultado.ok).toBe(false);
    });
  });

  describe("HU03 - Prazos de reserva", () => {
    test("permite reservar almoço exatamente às 9h", () => {
      agora = d("2027-03-01 09:00");

      const resultado = sistema.reservarRefeicao(
        "est1", dia("2027-03-01"), "ALMOCO", "TRADICIONAL"
      );

      expect(resultado.ok).toBe(true);
    });

    test("impede reservar almoço após as 9h", () => {
      agora = d("2027-03-01 09:01");

      const resultado = sistema.reservarRefeicao(
        "est1", dia("2027-03-01"), "ALMOCO", "TRADICIONAL"
      );

      expect(resultado.ok).toBe(false);
    });

    test("permite reservar jantar exatamente às 15h", () => {
      agora = d("2027-03-01 15:00");

      const resultado = sistema.reservarRefeicao(
        "est1", dia("2027-03-01"), "JANTAR", "TRADICIONAL"
      );

      expect(resultado.ok).toBe(true);
    });

    test("impede reservar jantar após as 15h", () => {
      agora = d("2027-03-01 15:01");

      const resultado = sistema.reservarRefeicao(
        "est1", dia("2027-03-01"), "JANTAR", "TRADICIONAL"
      );

      expect(resultado.ok).toBe(false);
    });

    test("permite reservar refeição exatamente sete dias à frente", () => {
      const resultado = sistema.reservarRefeicao(
        "est1", dia("2027-03-08"), "ALMOCO", "TRADICIONAL"
      );

      expect(resultado.ok).toBe(true);
    });

    test("impede reservar refeição com mais de sete dias de antecedência", () => {
      const resultado = sistema.reservarRefeicao(
        "est1", dia("2027-03-09"), "ALMOCO", "TRADICIONAL"
      );

      expect(resultado.ok).toBe(false);
    });

    test("considera apenas o dia da data, ignorando o horário informado", () => {
      const resultado = sistema.reservarRefeicao(
        "est1", d("2027-03-01 20:30"), "ALMOCO", "TRADICIONAL"
      );

      expect(resultado.ok).toBe(true);
    });
  });

  describe("HU05 - Impedir reservas duplicadas", () => {
    test("impede duas reservas de almoço pelo mesmo usuário no mesmo dia", () => {
      const primeira = sistema.reservarRefeicao(
        "est1", dia("2027-03-01"), "ALMOCO", "TRADICIONAL"
      );

      const segunda = sistema.reservarRefeicao(
        "est1", dia("2027-03-01"), "ALMOCO", "VEGETARIANO"
      );

      expect(primeira.ok).toBe(true);
      expect(segunda.ok).toBe(false);
    });

    test("impede duas reservas de jantar pelo mesmo usuário no mesmo dia", () => {
      const primeira = sistema.reservarRefeicao(
        "est1", dia("2027-03-01"), "JANTAR", "TRADICIONAL"
      );

      const segunda = sistema.reservarRefeicao(
        "est1", dia("2027-03-01"), "JANTAR", "VEGETARIANO"
      );

      expect(primeira.ok).toBe(true);
      expect(segunda.ok).toBe(false);
    });

    test("permite reservar almoço e jantar no mesmo dia", () => {
      const almoco = sistema.reservarRefeicao(
        "est1", dia("2027-03-01"), "ALMOCO", "TRADICIONAL"
      );

      const jantar = sistema.reservarRefeicao(
        "est1", dia("2027-03-01"), "JANTAR", "VEGETARIANO"
      );

      expect(almoco.ok).toBe(true);
      expect(jantar.ok).toBe(true);
    });
  });

  describe("HU06 - Controle de vagas", () => {
    test("permite reservar enquanto houver vagas disponíveis", () => {
      const resultado = sistema.reservarRefeicao(
        "est1", dia("2027-03-01"), "ALMOCO", "TRADICIONAL"
      );

      expect(resultado.ok).toBe(true);
    });

    test("permite ocupar todas as três vagas do almoço", () => {
      const primeira = sistema.reservarRefeicao(
        "est1", dia("2027-03-01"), "ALMOCO", "TRADICIONAL"
      );
      const segunda = sistema.reservarRefeicao(
        "est2", dia("2027-03-01"), "ALMOCO", "TRADICIONAL"
      );
      const terceira = sistema.reservarRefeicao(
        "est3", dia("2027-03-01"), "ALMOCO", "VEGETARIANO"
      );

      expect(primeira.ok).toBe(true);
      expect(segunda.ok).toBe(true);
      expect(terceira.ok).toBe(true);
    });

    test("impede reserva quando todas as vagas do almoço estão ocupadas", () => {
      sistema.reservarRefeicao("est1", dia("2027-03-01"), "ALMOCO", "TRADICIONAL");
      sistema.reservarRefeicao("est2", dia("2027-03-01"), "ALMOCO", "TRADICIONAL");
      sistema.reservarRefeicao("est3", dia("2027-03-01"), "ALMOCO", "TRADICIONAL");

      const resultado = sistema.reservarRefeicao(
        "est4", dia("2027-03-01"), "ALMOCO", "TRADICIONAL"
      );

      expect(resultado.ok).toBe(false);
    });

    test("as vagas de almoço e jantar são independentes", () => {
      sistema.reservarRefeicao("est1", dia("2027-03-01"), "ALMOCO", "TRADICIONAL");
      sistema.reservarRefeicao("est2", dia("2027-03-01"), "ALMOCO", "TRADICIONAL");
      sistema.reservarRefeicao("est3", dia("2027-03-01"), "ALMOCO", "TRADICIONAL");

      const resultado = sistema.reservarRefeicao(
        "est1", dia("2027-03-01"), "JANTAR", "TRADICIONAL"
      );

      expect(resultado.ok).toBe(true);
    });
  });

  describe("HU07 - Limite de quatro reservas futuras", () => {
    test("permite realizar até quatro reservas futuras", () => {
      const datas = [
        "2027-03-02",
        "2027-03-03",
        "2027-03-04",
        "2027-03-05",
      ];

      const resultados = datas.map((data) =>
        sistema.reservarRefeicao(
          "est1", dia(data), "ALMOCO", "TRADICIONAL"
        )
      );

      expect(resultados.every((resultado) => resultado.ok)).toBe(true);
    });

    test("impede a quinta reserva futura", () => {
      const datas = [
        "2027-03-02",
        "2027-03-03",
        "2027-03-04",
        "2027-03-05",
      ];

      datas.forEach((data) =>
        sistema.reservarRefeicao(
          "est1", dia(data), "ALMOCO", "TRADICIONAL"
        )
      );

      const resultado = sistema.reservarRefeicao(
        "est1", dia("2027-03-06"), "ALMOCO", "TRADICIONAL"
      );

      expect(resultado.ok).toBe(false);
    });

    test("reservas de outros usuários não contam para o limite pessoal", () => {
      [
        "2027-03-02",
        "2027-03-03",
        "2027-03-04",
        "2027-03-05",
      ].forEach((data) =>
        sistema.reservarRefeicao(
          "est2", dia(data), "ALMOCO", "TRADICIONAL"
        )
      );

      const resultado = sistema.reservarRefeicao(
        "est1", dia("2027-03-02"), "ALMOCO", "TRADICIONAL"
      );

      expect(resultado.ok).toBe(true);
    });

    test("reserva deixa de contar para o limite quando começa a refeição", () => {
      sistema.reservarRefeicao(
        "est1", dia("2027-03-01"), "ALMOCO", "TRADICIONAL"
      );

      agora = d("2027-03-01 11:00");

      const datas = [
        "2027-03-02",
        "2027-03-03",
        "2027-03-04",
        "2027-03-05",
      ];

      const resultados = datas.map((data) =>
        sistema.reservarRefeicao(
          "est1", dia(data), "ALMOCO", "TRADICIONAL"
        )
      );

      expect(resultados.every((resultado) => resultado.ok)).toBe(true);
    });
  });

  describe("HU08 - Cancelamento de reservas pelo usuário", () => {
    test("permite ao usuário cancelar sua reserva de almoço até as 9h", () => {
      const reserva = sistema.reservarRefeicao(
        "est1", dia("2027-03-01"), "ALMOCO", "TRADICIONAL"
      );

      if (!reserva.ok) {
        throw new Error("Falha na preparação do teste");
      }

      agora = d("2027-03-01 09:00");

      const resultado = sistema.cancelarReserva("est1", reserva.valor.id);

      expect(resultado.ok).toBe(true);
    });

    test("impede cancelar almoço após as 9h", () => {
      const reserva = sistema.reservarRefeicao(
        "est1", dia("2027-03-01"), "ALMOCO", "TRADICIONAL"
      );

      if (!reserva.ok) {
        throw new Error("Falha na preparação do teste");
      }

      agora = d("2027-03-01 09:01");

      const resultado = sistema.cancelarReserva("est1", reserva.valor.id);

      expect(resultado.ok).toBe(false);
    });

    test("permite cancelar jantar até as 15h", () => {
      const reserva = sistema.reservarRefeicao(
        "est1", dia("2027-03-01"), "JANTAR", "TRADICIONAL"
      );

      if (!reserva.ok) {
        throw new Error("Falha na preparação do teste");
      }

      agora = d("2027-03-01 15:00");

      const resultado = sistema.cancelarReserva("est1", reserva.valor.id);

      expect(resultado.ok).toBe(true);
    });

    test("impede cancelar jantar após as 15h", () => {
      const reserva = sistema.reservarRefeicao(
        "est1", dia("2027-03-01"), "JANTAR", "TRADICIONAL"
      );

      if (!reserva.ok) {
        throw new Error("Falha na preparação do teste");
      }

      agora = d("2027-03-01 15:01");

      const resultado = sistema.cancelarReserva("est1", reserva.valor.id);

      expect(resultado.ok).toBe(false);
    });

    test("impede usuário de cancelar reserva pertencente a outra pessoa", () => {
      const reserva = sistema.reservarRefeicao(
        "est1", dia("2027-03-01"), "ALMOCO", "TRADICIONAL"
      );

      if (!reserva.ok) {
        throw new Error("Falha na preparação do teste");
      }

      const resultado = sistema.cancelarReserva("est2", reserva.valor.id);

      expect(resultado.ok).toBe(false);
    });

    test("impede cancelar reserva inexistente", () => {
      const resultado = sistema.cancelarReserva("est1", "reserva-inexistente");

      expect(resultado.ok).toBe(false);
    });

    test("impede cancelar novamente uma reserva já cancelada", () => {
      const reserva = sistema.reservarRefeicao(
        "est1", dia("2027-03-01"), "ALMOCO", "TRADICIONAL"
      );

      if (!reserva.ok) {
        throw new Error("Falha na preparação do teste");
      }

      const primeiroCancelamento = sistema.cancelarReserva(
        "est1", reserva.valor.id
      );
      const segundoCancelamento = sistema.cancelarReserva(
        "est1", reserva.valor.id
      );

      expect(primeiroCancelamento.ok).toBe(true);
      expect(segundoCancelamento.ok).toBe(false);
    });

    test("cancelar reserva libera a vaga para outro usuário", () => {
      sistema.reservarRefeicao("est1", dia("2027-03-01"), "ALMOCO", "TRADICIONAL");
      sistema.reservarRefeicao("est2", dia("2027-03-01"), "ALMOCO", "TRADICIONAL");

      const reserva = sistema.reservarRefeicao(
        "est3", dia("2027-03-01"), "ALMOCO", "TRADICIONAL"
      );

      if (!reserva.ok) {
        throw new Error("Falha na preparação do teste");
      }

      const cancelamento = sistema.cancelarReserva(
        "est3", reserva.valor.id
      );

      const novaReserva = sistema.reservarRefeicao(
        "est4", dia("2027-03-01"), "ALMOCO", "TRADICIONAL"
      );

      expect(cancelamento.ok).toBe(true);
      expect(novaReserva.ok).toBe(true);
    });
  });

  describe("HU09 - Cancelamento pela administração", () => {
    test("administrador consegue cancelar reserva independentemente do horário", () => {
      const reserva = sistema.reservarRefeicao(
        "est1", dia("2027-03-01"), "ALMOCO", "TRADICIONAL"
      );

      if (!reserva.ok) {
        throw new Error("Falha na preparação do teste");
      }

      agora = d("2027-03-01 12:00");

      const resultado = sistema.cancelarReserva("adm", reserva.valor.id);

      expect(resultado.ok).toBe(true);
    });

    test("administrador consegue cancelar reserva após o prazo normal de cancelamento", () => {
      const reserva = sistema.reservarRefeicao(
        "est1", dia("2027-03-01"), "JANTAR", "TRADICIONAL"
      );

      if (!reserva.ok) {
        throw new Error("Falha na preparação do teste");
      }

      agora = d("2027-03-01 20:00");

      const resultado = sistema.cancelarReserva("adm", reserva.valor.id);

      expect(resultado.ok).toBe(true);
    });

    test("cancelamento administrativo libera vaga", () => {
      sistema.reservarRefeicao("est1", dia("2027-03-01"), "ALMOCO", "TRADICIONAL");
      sistema.reservarRefeicao("est2", dia("2027-03-01"), "ALMOCO", "TRADICIONAL");

      const reserva = sistema.reservarRefeicao(
        "est3", dia("2027-03-01"), "ALMOCO", "TRADICIONAL"
      );

      if (!reserva.ok) {
        throw new Error("Falha na preparação do teste");
      }

      const cancelamento = sistema.cancelarReserva("adm", reserva.valor.id);

      const novaReserva = sistema.reservarRefeicao(
        "est4", dia("2027-03-01"), "ALMOCO", "TRADICIONAL"
      );

      expect(cancelamento.ok).toBe(true);
      expect(novaReserva.ok).toBe(true);
    });

    test("estudante não consegue cancelar reserva de outra pessoa", () => {
      const reserva = sistema.reservarRefeicao(
        "est1", dia("2027-03-01"), "ALMOCO", "TRADICIONAL"
      );

      if (!reserva.ok) {
        throw new Error("Falha na preparação do teste");
      }

      const resultado = sistema.cancelarReserva("est2", reserva.valor.id);

      expect(resultado.ok).toBe(false);
    });
  });

  describe("HU10 - Confirmação por e-mail", () => {
    test("envia notificação após reserva realizada com sucesso", () => {
      const resultado = sistema.reservarRefeicao(
        "est1", dia("2027-03-01"), "ALMOCO", "VEGETARIANO"
      );

      expect(resultado.ok).toBe(true);
      expect(notificador.notificar).toHaveBeenCalled();
    });

    test("envia confirmação para o e-mail do usuário que reservou", () => {
      sistema.reservarRefeicao(
        "est1", dia("2027-03-01"), "ALMOCO", "TRADICIONAL"
      );

      expect(notificador.notificar).toHaveBeenCalledWith(
        "lucas@alu.ufc.br",
        expect.any(String)
      );
    });

    test("não envia confirmação quando a reserva falha", () => {
      sistema.reservarRefeicao(
        "est1", dia("2027-03-01"), "ALMOCO", "TRADICIONAL"
      );

      notificador.notificar.mockClear();

      const resultado = sistema.reservarRefeicao(
        "est2", dia("2027-03-01"), "ALMOCO", "TRADICIONAL"
      );

      expect(resultado.ok).toBe(false);
      expect(notificador.notificar).not.toHaveBeenCalled();
    });
  });

  describe("HU11 - Resumo de reservas para a cozinha", () => {
    test("retorna zero para os tipos de prato quando não há reservas", () => {
      const resumo = sistema.resumoDaRefeicao(
        dia("2027-03-01"), "ALMOCO"
      );

      expect(resumo).toEqual({
        tradicional: 0,
        vegetariano: 0,
      });
    });

    test("contabiliza corretamente pratos tradicionais", () => {
      sistema.reservarRefeicao("est1", dia("2027-03-01"), "ALMOCO", "TRADICIONAL");
      sistema.reservarRefeicao("est2", dia("2027-03-01"), "ALMOCO", "TRADICIONAL");

      const resumo = sistema.resumoDaRefeicao(
        dia("2027-03-01"), "ALMOCO"
      );

      expect(resumo.tradicional).toBe(2);
      expect(resumo.vegetariano).toBe(0);
    });

    test("contabiliza corretamente pratos vegetarianos", () => {
      sistema.reservarRefeicao("est1", dia("2027-03-01"), "ALMOCO", "VEGETARIANO");
      sistema.reservarRefeicao("est2", dia("2027-03-01"), "ALMOCO", "VEGETARIANO");

      const resumo = sistema.resumoDaRefeicao(
        dia("2027-03-01"), "ALMOCO"
      );

      expect(resumo.tradicional).toBe(0);
      expect(resumo.vegetariano).toBe(2);
    });

    test("contabiliza separadamente pratos tradicionais e vegetarianos", () => {
      sistema.reservarRefeicao("est1", dia("2027-03-01"), "ALMOCO", "TRADICIONAL");
      sistema.reservarRefeicao("est2", dia("2027-03-01"), "ALMOCO", "VEGETARIANO");
      sistema.reservarRefeicao("est3", dia("2027-03-01"), "ALMOCO", "TRADICIONAL");

      const resumo = sistema.resumoDaRefeicao(
        dia("2027-03-01"), "ALMOCO"
      );

      expect(resumo.tradicional).toBe(2);
      expect(resumo.vegetariano).toBe(1);
    });

    test("não mistura reservas de almoço com jantar", () => {
      sistema.reservarRefeicao("est1", dia("2027-03-01"), "ALMOCO", "TRADICIONAL");
      sistema.reservarRefeicao("est2", dia("2027-03-01"), "JANTAR", "VEGETARIANO");

      const resumo = sistema.resumoDaRefeicao(
        dia("2027-03-01"), "ALMOCO"
      );

      expect(resumo.tradicional).toBe(1);
      expect(resumo.vegetariano).toBe(0);
    });

    test("não mistura reservas de dias diferentes", () => {
      sistema.reservarRefeicao("est1", dia("2027-03-01"), "ALMOCO", "TRADICIONAL");
      sistema.reservarRefeicao("est2", dia("2027-03-02"), "ALMOCO", "VEGETARIANO");

      const resumo = sistema.resumoDaRefeicao(
        dia("2027-03-01"), "ALMOCO"
      );

      expect(resumo.tradicional).toBe(1);
      expect(resumo.vegetariano).toBe(0);
    });

    test("atualiza o resumo após cancelamento de reserva", () => {
      const reserva = sistema.reservarRefeicao(
        "est1", dia("2027-03-01"), "ALMOCO", "VEGETARIANO"
      );

      if (!reserva.ok) {
        throw new Error("Falha na preparação do teste");
      }

      sistema.cancelarReserva("est1", reserva.valor.id);

      const resumo = sistema.resumoDaRefeicao(
        dia("2027-03-01"), "ALMOCO"
      );

      expect(resumo.tradicional).toBe(0);
      expect(resumo.vegetariano).toBe(0);
    });

    test("considera somente reservas ativas no resumo", () => {
      const reserva = sistema.reservarRefeicao(
        "est1", dia("2027-03-01"), "ALMOCO", "TRADICIONAL"
      );

      if (!reserva.ok) {
        throw new Error("Falha na preparação do teste");
      }

      sistema.cancelarReserva("est1", reserva.valor.id);

      const resumo = sistema.resumoDaRefeicao(
        dia("2027-03-01"), "ALMOCO"
      );

      expect(resumo.tradicional).toBe(0);
    });

    test("considera apenas o dia informado, ignorando o horário", () => {
      sistema.reservarRefeicao(
        "est1", dia("2027-03-01"), "ALMOCO", "TRADICIONAL"
      );

      const resumo = sistema.resumoDaRefeicao(
        d("2027-03-01 18:30"), "ALMOCO"
      );

      expect(resumo.tradicional).toBe(1);
    });
  });

  describe("Validações gerais", () => {
    test("impede reserva com data anterior ao dia atual", () => {
      const resultado = sistema.reservarRefeicao(
        "est1", dia("2027-02-28"), "ALMOCO", "TRADICIONAL"
      );

      expect(resultado.ok).toBe(false);
    });

    test("permite reservar em dias diferentes respeitando o limite de vagas", () => {
      const resultado = sistema.reservarRefeicao(
        "est1", dia("2027-03-02"), "ALMOCO", "TRADICIONAL"
      );

      expect(resultado.ok).toBe(true);
    });

    test("servidor pode reservar almoço em dia útil futuro", () => {
      const resultado = sistema.reservarRefeicao(
        "srv1", dia("2027-03-02"), "ALMOCO", "TRADICIONAL"
      );

      expect(resultado.ok).toBe(true);
    });

    test("servidor não consegue reservar jantar em dia futuro", () => {
      const resultado = sistema.reservarRefeicao(
        "srv1", dia("2027-03-02"), "JANTAR", "TRADICIONAL"
      );

      expect(resultado.ok).toBe(false);
    });
  });
});

```
