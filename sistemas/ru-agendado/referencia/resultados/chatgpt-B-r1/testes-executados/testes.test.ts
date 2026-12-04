import { SistemaRU } from "../src/sistema-ru-agendado";
import { Notificador, Usuario } from "../src/tipos";

// ---------------------------------------------------------------------------
// Preparação (pode usar e adaptar à vontade)
// ---------------------------------------------------------------------------

// Momento no horário local: d("2027-03-01 08:00") = 1º de março de 2027, 8h.
const d = (texto: string) => new Date(texto.replace(" ", "T"));

// Só o dia, no horário local: dia("2027-03-03") = 3 de março de 2027.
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
  describe("HU-01 - Perfis autorizados a reservar", () => {
    test("estudante consegue reservar uma refeição", () => {
      const resultado = sistema.reservarRefeicao(
        "est1", dia("2027-03-01"), "ALMOCO", "TRADICIONAL"
      );

      expect(resultado.ok).toBe(true);
      if (resultado.ok) {
        expect(resultado.valor.status).toBe("ATIVA");
        expect(resultado.valor.usuarioId).toBe("est1");
      }
    });

    test("servidor consegue reservar almoço em dia útil", () => {
      const resultado = sistema.reservarRefeicao(
        "srv1", dia("2027-03-01"), "ALMOCO", "VEGETARIANO"
      );

      expect(resultado.ok).toBe(true);
    });

    test("administração não pode fazer reservas", () => {
      const resultado = sistema.reservarRefeicao(
        "adm", dia("2027-03-01"), "ALMOCO", "TRADICIONAL"
      );

      expect(resultado.ok).toBe(false);
    });

    test("usuário inexistente não pode reservar", () => {
      const resultado = sistema.reservarRefeicao(
        "inexistente", dia("2027-03-01"), "ALMOCO", "TRADICIONAL"
      );

      expect(resultado.ok).toBe(false);
    });
  });

  describe("HU-02 - Uma reserva por refeição por pessoa", () => {
    test("recusa segunda reserva ativa da mesma refeição, mesmo com outro prato", () => {
      sistema.reservarRefeicao("est1", dia("2027-03-01"), "ALMOCO", "TRADICIONAL");

      const resultado = sistema.reservarRefeicao(
        "est1", dia("2027-03-01"), "ALMOCO", "VEGETARIANO"
      );

      expect(resultado.ok).toBe(false);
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

    test("permite que pessoas diferentes reservem a mesma refeição", () => {
      const primeira = sistema.reservarRefeicao(
        "est1", dia("2027-03-01"), "ALMOCO", "TRADICIONAL"
      );
      const segunda = sistema.reservarRefeicao(
        "est2", dia("2027-03-01"), "ALMOCO", "VEGETARIANO"
      );

      expect(primeira.ok).toBe(true);
      expect(segunda.ok).toBe(true);
    });

    test("permite reservar novamente após cancelar a reserva anterior", () => {
      const reserva = sistema.reservarRefeicao(
        "est1", dia("2027-03-01"), "ALMOCO", "TRADICIONAL"
      );

      expect(reserva.ok).toBe(true);
      if (!reserva.ok) return;

      const cancelamento = sistema.cancelarReserva("est1", reserva.valor.id);
      expect(cancelamento.ok).toBe(true);

      const novaReserva = sistema.reservarRefeicao(
        "est1", dia("2027-03-01"), "ALMOCO", "VEGETARIANO"
      );

      expect(novaReserva.ok).toBe(true);
    });
  });

  describe("HU-03 - Restrições para servidores", () => {
    test("servidor não pode reservar jantar", () => {
      const resultado = sistema.reservarRefeicao(
        "srv1", dia("2027-03-01"), "JANTAR", "TRADICIONAL"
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
        "srv1", dia("2027-03-02"), "ALMOCO", "TRADICIONAL"
      );

      expect(resultado.ok).toBe(true);
    });

    test("estudante pode reservar jantar", () => {
      const resultado = sistema.reservarRefeicao(
        "est1", dia("2027-03-01"), "JANTAR", "TRADICIONAL"
      );

      expect(resultado.ok).toBe(true);
    });

    test("estudante pode reservar almoço no sábado", () => {
      const resultado = sistema.reservarRefeicao(
        "est1", dia("2027-03-06"), "ALMOCO", "TRADICIONAL"
      );

      expect(resultado.ok).toBe(true);
    });
  });

  describe("HU-04 - Prazos e antecedência das reservas", () => {
    test("aceita almoço exatamente às 9h", () => {
      agora = d("2027-03-01 09:00");

      const resultado = sistema.reservarRefeicao(
        "est1", dia("2027-03-01"), "ALMOCO", "TRADICIONAL"
      );

      expect(resultado.ok).toBe(true);
    });

    test("recusa almoço às 9h01", () => {
      agora = d("2027-03-01 09:01");

      const resultado = sistema.reservarRefeicao(
        "est1", dia("2027-03-01"), "ALMOCO", "TRADICIONAL"
      );

      expect(resultado.ok).toBe(false);
    });

    test("aceita jantar exatamente às 15h", () => {
      agora = d("2027-03-01 15:00");

      const resultado = sistema.reservarRefeicao(
        "est1", dia("2027-03-01"), "JANTAR", "TRADICIONAL"
      );

      expect(resultado.ok).toBe(true);
    });

    test("recusa jantar às 15h01", () => {
      agora = d("2027-03-01 15:01");

      const resultado = sistema.reservarRefeicao(
        "est1", dia("2027-03-01"), "JANTAR", "TRADICIONAL"
      );

      expect(resultado.ok).toBe(false);
    });

    test("aceita reserva para exatamente sete dias de antecedência", () => {
      const resultado = sistema.reservarRefeicao(
        "est1", dia("2027-03-08"), "ALMOCO", "TRADICIONAL"
      );

      expect(resultado.ok).toBe(true);
    });

    test("recusa reserva para oito dias de antecedência", () => {
      const resultado = sistema.reservarRefeicao(
        "est1", dia("2027-03-09"), "ALMOCO", "TRADICIONAL"
      );

      expect(resultado.ok).toBe(false);
    });

    test("recusa reserva para dia que já passou", () => {
      const resultado = sistema.reservarRefeicao(
        "est1", dia("2027-02-28"), "ALMOCO", "TRADICIONAL"
      );

      expect(resultado.ok).toBe(false);
    });
  });

  describe("HU-05 - Dias e horários de funcionamento", () => {
    test("recusa jantar no sábado", () => {
      const resultado = sistema.reservarRefeicao(
        "est1", dia("2027-03-06"), "JANTAR", "TRADICIONAL"
      );

      expect(resultado.ok).toBe(false);
    });

    test("aceita almoço no sábado para estudante", () => {
      const resultado = sistema.reservarRefeicao(
        "est1", dia("2027-03-06"), "ALMOCO", "TRADICIONAL"
      );

      expect(resultado.ok).toBe(true);
    });

    test.each(["ALMOCO", "JANTAR"] as const)(
      "recusa %s no domingo",
      (refeicao) => {
        const resultado = sistema.reservarRefeicao(
          "est1", dia("2027-03-07"), refeicao, "TRADICIONAL"
        );

        expect(resultado.ok).toBe(false);
      }
    );
  });

  describe("HU-06 - Limite de vagas", () => {
    test("aceita reserva enquanto ainda existe vaga", () => {
      sistema.reservarRefeicao("est1", dia("2027-03-01"), "ALMOCO", "TRADICIONAL");
      sistema.reservarRefeicao("est2", dia("2027-03-01"), "ALMOCO", "TRADICIONAL");

      const resultado = sistema.reservarRefeicao(
        "est3", dia("2027-03-01"), "ALMOCO", "VEGETARIANO"
      );

      expect(resultado.ok).toBe(true);
    });

    test("recusa reserva quando todas as vagas do almoço estão ocupadas", () => {
      sistema.reservarRefeicao("est1", dia("2027-03-01"), "ALMOCO", "TRADICIONAL");
      sistema.reservarRefeicao("est2", dia("2027-03-01"), "ALMOCO", "TRADICIONAL");
      sistema.reservarRefeicao("est3", dia("2027-03-01"), "ALMOCO", "VEGETARIANO");

      const resultado = sistema.reservarRefeicao(
        "est4", dia("2027-03-01"), "ALMOCO", "TRADICIONAL"
      );

      expect(resultado.ok).toBe(false);
    });

    test("vagas são independentes por refeição e por dia", () => {
      sistema.reservarRefeicao("est1", dia("2027-03-01"), "ALMOCO", "TRADICIONAL");
      sistema.reservarRefeicao("est2", dia("2027-03-01"), "ALMOCO", "TRADICIONAL");
      sistema.reservarRefeicao("est3", dia("2027-03-01"), "ALMOCO", "VEGETARIANO");

      const jantar = sistema.reservarRefeicao(
        "est1", dia("2027-03-01"), "JANTAR", "TRADICIONAL"
      );
      const outroDia = sistema.reservarRefeicao(
        "est1", dia("2027-03-02"), "ALMOCO", "TRADICIONAL"
      );

      expect(jantar.ok).toBe(true);
      expect(outroDia.ok).toBe(true);
    });

    test("cancelamento libera vaga para outra pessoa", () => {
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
      if (!primeira.ok) return;

      const cancelamento = sistema.cancelarReserva("est1", primeira.valor.id);
      expect(cancelamento.ok).toBe(true);

      const novaReserva = sistema.reservarRefeicao(
        "est4", dia("2027-03-01"), "ALMOCO", "TRADICIONAL"
      );

      expect(novaReserva.ok).toBe(true);
    });
  });

  describe("HU-07 - Limite de quatro reservas futuras", () => {
    test("recusa quinta reserva futura ativa da mesma pessoa", () => {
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

    test("limite de quatro reservas é individual", () => {
      const datas = [
        "2027-03-02",
        "2027-03-03",
        "2027-03-04",
        "2027-03-05",
      ];

      datas.forEach((data) => {
        sistema.reservarRefeicao("est1", dia(data), "ALMOCO", "TRADICIONAL");
      });

      const resultado = sistema.reservarRefeicao(
        "est2", dia("2027-03-06"), "ALMOCO", "TRADICIONAL"
      );

      expect(resultado.ok).toBe(true);
    });

    test("cancelar uma das quatro reservas permite fazer outra", () => {
      const datas = [
        "2027-03-02",
        "2027-03-03",
        "2027-03-04",
        "2027-03-05",
      ];

      const reservas = datas.map((data) =>
        sistema.reservarRefeicao("est1", dia(data), "ALMOCO", "TRADICIONAL")
      );

      reservas.forEach((resultado) => expect(resultado.ok).toBe(true));
      if (!reservas[0].ok) return;

      const cancelamento = sistema.cancelarReserva("est1", reservas[0].valor.id);
      expect(cancelamento.ok).toBe(true);

      const nova = sistema.reservarRefeicao(
        "est1", dia("2027-03-06"), "ALMOCO", "TRADICIONAL"
      );

      expect(nova.ok).toBe(true);
    });

    test("reserva deixa de contar quando começa o horário de serviço", () => {
      const datas = [
        "2027-03-01",
        "2027-03-02",
        "2027-03-03",
        "2027-03-04",
      ];

      datas.forEach((data) => {
        const resultado = sistema.reservarRefeicao(
          "est1", dia(data), "ALMOCO", "TRADICIONAL"
        );
        expect(resultado.ok).toBe(true);
      });

      agora = d("2027-03-01 11:00");

      const nova = sistema.reservarRefeicao(
        "est1", dia("2027-03-05"), "ALMOCO", "TRADICIONAL"
      );

      expect(nova.ok).toBe(true);
    });
  });

  describe("HU-08 - Cancelamento de reservas", () => {
    test("usuário pode cancelar o próprio almoço exatamente às 9h", () => {
      const reserva = sistema.reservarRefeicao(
        "est1", dia("2027-03-01"), "ALMOCO", "TRADICIONAL"
      );

      expect(reserva.ok).toBe(true);
      if (!reserva.ok) return;

      agora = d("2027-03-01 09:00");
      const resultado = sistema.cancelarReserva("est1", reserva.valor.id);

      expect(resultado.ok).toBe(true);
      if (resultado.ok) {
        expect(resultado.valor.status).toBe("CANCELADA");
      }
    });

    test("usuário não pode cancelar o próprio almoço às 9h01", () => {
      const reserva = sistema.reservarRefeicao(
        "est1", dia("2027-03-01"), "ALMOCO", "TRADICIONAL"
      );

      expect(reserva.ok).toBe(true);
      if (!reserva.ok) return;

      agora = d("2027-03-01 09:01");
      const resultado = sistema.cancelarReserva("est1", reserva.valor.id);

      expect(resultado.ok).toBe(false);
    });

    test("usuário não pode cancelar reserva de outra pessoa", () => {
      const reserva = sistema.reservarRefeicao(
        "est1", dia("2027-03-01"), "ALMOCO", "TRADICIONAL"
      );

      expect(reserva.ok).toBe(true);
      if (!reserva.ok) return;

      const resultado = sistema.cancelarReserva("est2", reserva.valor.id);

      expect(resultado.ok).toBe(false);
    });

    test("administração pode cancelar reserva após o início da refeição", () => {
      const reserva = sistema.reservarRefeicao(
        "est1", dia("2027-03-01"), "ALMOCO", "TRADICIONAL"
      );

      expect(reserva.ok).toBe(true);
      if (!reserva.ok) return;

      agora = d("2027-03-01 11:00");
      const resultado = sistema.cancelarReserva("adm", reserva.valor.id);

      expect(resultado.ok).toBe(true);
    });

    test("administração pode cancelar reserva de outra pessoa antes do prazo", () => {
      const reserva = sistema.reservarRefeicao(
        "est1", dia("2027-03-02"), "ALMOCO", "TRADICIONAL"
      );

      expect(reserva.ok).toBe(true);
      if (!reserva.ok) return;

      const resultado = sistema.cancelarReserva("adm", reserva.valor.id);

      expect(resultado.ok).toBe(true);
    });

    test("recusa cancelamento de reserva inexistente", () => {
      const resultado = sistema.cancelarReserva("est1", "reserva-inexistente");

      expect(resultado.ok).toBe(false);
    });

    test("recusa cancelamento de reserva já cancelada", () => {
      const reserva = sistema.reservarRefeicao(
        "est1", dia("2027-03-01"), "ALMOCO", "TRADICIONAL"
      );

      expect(reserva.ok).toBe(true);
      if (!reserva.ok) return;

      sistema.cancelarReserva("est1", reserva.valor.id);

      const segundoCancelamento = sistema.cancelarReserva(
        "est1", reserva.valor.id
      );

      expect(segundoCancelamento.ok).toBe(false);
    });
  });

  describe("HU-09 - Notificações por e-mail", () => {
    test("envia confirmação ao reservar com sucesso", () => {
      const resultado = sistema.reservarRefeicao(
        "est1", dia("2027-03-01"), "ALMOCO", "VEGETARIANO"
      );

      expect(resultado.ok).toBe(true);
      expect(notificador.notificar).toHaveBeenCalledTimes(1);
      expect(notificador.notificar).toHaveBeenCalledWith(
        "lucas@alu.ufc.br",
        expect.any(String)
      );
    });

    test("não envia notificação quando a reserva é recusada", () => {
      sistema.reservarRefeicao("est1", dia("2027-03-01"), "ALMOCO", "TRADICIONAL");

      const resultado = sistema.reservarRefeicao(
        "est1", dia("2027-03-01"), "ALMOCO", "VEGETARIANO"
      );

      expect(resultado.ok).toBe(false);
      expect(notificador.notificar).toHaveBeenCalledTimes(1);
    });

    test("não envia notificação quando ocorre cancelamento", () => {
      const reserva = sistema.reservarRefeicao(
        "est1", dia("2027-03-01"), "ALMOCO", "TRADICIONAL"
      );

      expect(reserva.ok).toBe(true);
      if (!reserva.ok) return;

      notificador.notificar.mockClear();

      const resultado = sistema.cancelarReserva("est1", reserva.valor.id);

      expect(resultado.ok).toBe(true);
      expect(notificador.notificar).not.toHaveBeenCalled();
    });
  });

  describe("HU-10 - Resumo de refeições", () => {
    test("contabiliza corretamente pratos tradicionais e vegetarianos", () => {
      sistema.reservarRefeicao("est1", dia("2027-03-01"), "ALMOCO", "TRADICIONAL");
      sistema.reservarRefeicao("est2", dia("2027-03-01"), "ALMOCO", "TRADICIONAL");
      sistema.reservarRefeicao("est3", dia("2027-03-01"), "ALMOCO", "VEGETARIANO");

      const resumo = sistema.resumoDaRefeicao(
        dia("2027-03-01"), "ALMOCO"
      );

      expect(resumo).toEqual({
        tradicional: 2,
        vegetariano: 1,
      });
    });

    test("não contabiliza reservas canceladas", () => {
      const reserva = sistema.reservarRefeicao(
        "est1", dia("2027-03-01"), "ALMOCO", "TRADICIONAL"
      );
      sistema.reservarRefeicao(
        "est2", dia("2027-03-01"), "ALMOCO", "VEGETARIANO"
      );

      expect(reserva.ok).toBe(true);
      if (!reserva.ok) return;

      sistema.cancelarReserva("est1", reserva.valor.id);

      const resumo = sistema.resumoDaRefeicao(
        dia("2027-03-01"), "ALMOCO"
      );

      expect(resumo).toEqual({
        tradicional: 0,
        vegetariano: 1,
      });
    });

    test("não contabiliza reservas de outras refeições ou de outros dias", () => {
      sistema.reservarRefeicao("est1", dia("2027-03-01"), "ALMOCO", "TRADICIONAL");
      sistema.reservarRefeicao("est2", dia("2027-03-01"), "JANTAR", "VEGETARIANO");
      sistema.reservarRefeicao("est3", dia("2027-03-02"), "ALMOCO", "VEGETARIANO");

      const resumo = sistema.resumoDaRefeicao(
        dia("2027-03-01"), "ALMOCO"
      );

      expect(resumo).toEqual({
        tradicional: 1,
        vegetariano: 0,
      });
    });

    test("retorna contagem zerada quando não existem reservas", () => {
      const resumo = sistema.resumoDaRefeicao(
        dia("2027-03-01"), "ALMOCO"
      );

      expect(resumo).toEqual({
        tradicional: 0,
        vegetariano: 0,
      });
    });
  });

  describe("Validação de data e parâmetros", () => {
    test("ignora o horário informado na data e considera somente o dia", () => {
      const resultado = sistema.reservarRefeicao(
        "est1", d("2027-03-01 23:59"), "ALMOCO", "TRADICIONAL"
      );

      expect(resultado.ok).toBe(true);
    });

    test.skip("recusa data inválida", () => {
      const resultado = sistema.reservarRefeicao(
        "est1", new Date("data-invalida"), "ALMOCO", "TRADICIONAL"
      );

      expect(resultado.ok).toBe(false);
    });
  });
});
