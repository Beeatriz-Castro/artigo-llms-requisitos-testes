```typescript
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
  agora = d("2027-03-01 08:00"); // segunda-feira, 1º de março de 2027, 8h
  notificador = { notificar: jest.fn() }; // registra as notificações enviadas
  sistema = new SistemaRU({
    usuarios,
    vagas,
    notificador: notificador as Notificador,
    relogio: { agora: () => agora },
  });
});

// ---------------------------------------------------------------------------
// Escreva seus testes abaixo.
// - Cada teste deve verificar um requisito ou critério que você escreveu na Tarefa 1.
// - Verifique sucesso ou falha pelo campo "ok":
//     expect(resultado.ok).toBe(true);   ou   expect(resultado.ok).toBe(false);
// - Não teste o texto das mensagens de erro (ele não é padronizado).
// ---------------------------------------------------------------------------

describe("RU Agendado", () => {
  // HU-01: reservas por perfil
  describe("HU-01 — quem pode reservar", () => {
    test("estudante faz reserva válida e ela fica ativa", () => {
      const r = sistema.reservarRefeicao("est1", dia("2027-03-03"), "ALMOCO", "TRADICIONAL");
      expect(r.ok).toBe(true);
      if (r.ok) {
        expect(r.valor.status).toBe("ATIVA");
        expect(r.valor.usuarioId).toBe("est1");
        expect(r.valor.refeicao).toBe("ALMOCO");
        expect(r.valor.prato).toBe("TRADICIONAL");
      }
    });

    test("servidor faz reserva válida de almoço em dia útil e ela fica ativa", () => {
      // 2027-03-03 é quarta-feira
      const r = sistema.reservarRefeicao("srv1", dia("2027-03-03"), "ALMOCO", "VEGETARIANO");
      expect(r.ok).toBe(true);
      if (r.ok) expect(r.valor.status).toBe("ATIVA");
    });

    test("administração não pode reservar", () => {
      const r = sistema.reservarRefeicao("adm", dia("2027-03-03"), "ALMOCO", "TRADICIONAL");
      expect(r.ok).toBe(false);
    });
  });

  // HU-02: no máximo uma reserva ativa por refeição por dia
  describe("HU-02 — limite por pessoa e refeição", () => {
    test("segunda reserva ativa do mesmo almoço é recusada (mesmo com outro prato)", () => {
      expect(
        sistema.reservarRefeicao("est1", dia("2027-03-03"), "ALMOCO", "TRADICIONAL").ok,
      ).toBe(true);
      const r = sistema.reservarRefeicao("est1", dia("2027-03-03"), "ALMOCO", "VEGETARIANO");
      expect(r.ok).toBe(false);
    });

    test("almoço e jantar do mesmo dia são refeições diferentes", () => {
      expect(
        sistema.reservarRefeicao("est1", dia("2027-03-03"), "ALMOCO", "TRADICIONAL").ok,
      ).toBe(true);
      const r = sistema.reservarRefeicao("est1", dia("2027-03-03"), "JANTAR", "TRADICIONAL");
      expect(r.ok).toBe(true);
    });

    test("outra pessoa pode reservar o mesmo almoço", () => {
      expect(
        sistema.reservarRefeicao("est1", dia("2027-03-03"), "ALMOCO", "TRADICIONAL").ok,
      ).toBe(true);
      const r = sistema.reservarRefeicao("est2", dia("2027-03-03"), "ALMOCO", "TRADICIONAL");
      expect(r.ok).toBe(true);
    });

    test("após cancelar, a pessoa pode reservar o mesmo almoço de novo", () => {
      const r1 = sistema.reservarRefeicao("est1", dia("2027-03-03"), "ALMOCO", "TRADICIONAL");
      expect(r1.ok).toBe(true);
      if (!r1.ok) return;
      expect(sistema.cancelarReserva("est1", r1.valor.id).ok).toBe(true);
      const r2 = sistema.reservarRefeicao("est1", dia("2027-03-03"), "ALMOCO", "VEGETARIANO");
      expect(r2.ok).toBe(true);
    });
  });

  // HU-03: restrições de servidor
  describe("HU-03 — restrições de servidor", () => {
    test("servidor não pode reservar jantar", () => {
      // 2027-03-03 é quarta-feira
      const r = sistema.reservarRefeicao("srv1", dia("2027-03-03"), "JANTAR", "TRADICIONAL");
      expect(r.ok).toBe(false);
    });

    test("servidor não pode reservar almoço de sábado", () => {
      // 2027-03-06 é sábado
      const r = sistema.reservarRefeicao("srv1", dia("2027-03-06"), "ALMOCO", "TRADICIONAL");
      expect(r.ok).toBe(false);
    });

    test("servidor pode reservar almoço de segunda a sexta", () => {
      // 2027-03-02 é terça-feira
      const r = sistema.reservarRefeicao("srv1", dia("2027-03-02"), "ALMOCO", "TRADICIONAL");
      expect(r.ok).toBe(true);
    });

    test("estudante pode reservar jantar e almoço de sábado", () => {
      const jantar = sistema.reservarRefeicao("est1", dia("2027-03-03"), "JANTAR", "TRADICIONAL");
      expect(jantar.ok).toBe(true);
      const almocoSabado = sistema.reservarRefeicao(
        "est2",
        dia("2027-03-06"),
        "ALMOCO",
        "TRADICIONAL",
      );
      expect(almocoSabado.ok).toBe(true);
    });
  });

  // HU-04: prazos e antecedência
  describe("HU-04 — prazos e antecedência", () => {
    test("almoço de hoje às 9h00 é aceito", () => {
      agora = d("2027-03-01 09:00");
      const r = sistema.reservarRefeicao("est1", dia("2027-03-01"), "ALMOCO", "TRADICIONAL");
      expect(r.ok).toBe(true);
    });

    test("almoço de hoje às 9h01 é recusado", () => {
      agora = d("2027-03-01 09:01");
      const r = sistema.reservarRefeicao("est1", dia("2027-03-01"), "ALMOCO", "TRADICIONAL");
      expect(r.ok).toBe(false);
    });

    test("jantar de hoje às 15h00 é aceito", () => {
      agora = d("2027-03-01 15:00");
      const r = sistema.reservarRefeicao("est1", dia("2027-03-01"), "JANTAR", "TRADICIONAL");
      expect(r.ok).toBe(true);
    });

    test("jantar de hoje às 15h01 é recusado", () => {
      agora = d("2027-03-01 15:01");
      const r = sistema.reservarRefeicao("est1", dia("2027-03-01"), "JANTAR", "TRADICIONAL");
      expect(r.ok).toBe(false);
    });

    test("refeição daqui a exatamente 7 dias é aceita", () => {
      // agora é 2027-03-01; 7 dias depois = 2027-03-08 (segunda-feira)
      const r = sistema.reservarRefeicao("est1", dia("2027-03-08"), "ALMOCO", "TRADICIONAL");
      expect(r.ok).toBe(true);
    });

    test("refeição daqui a 8 dias é recusada", () => {
      // 2027-03-09 (terça-feira)
      const r = sistema.reservarRefeicao("est1", dia("2027-03-09"), "ALMOCO", "TRADICIONAL");
      expect(r.ok).toBe(false);
    });

    test("refeição de dia que já passou é recusada", () => {
      agora = d("2027-03-05 08:00");
      const r = sistema.reservarRefeicao("est1", dia("2027-03-04"), "ALMOCO", "TRADICIONAL");
      expect(r.ok).toBe(false);
    });
  });

  // HU-05: dias de funcionamento
  describe("HU-05 — dias de funcionamento", () => {
    test("jantar de sábado é recusado", () => {
      // 2027-03-06 é sábado
      const r = sistema.reservarRefeicao("est1", dia("2027-03-06"), "JANTAR", "TRADICIONAL");
      expect(r.ok).toBe(false);
    });

    test("almoço de sábado é aceito para estudante", () => {
      const r = sistema.reservarRefeicao("est1", dia("2027-03-06"), "ALMOCO", "TRADICIONAL");
      expect(r.ok).toBe(true);
    });

    test("almoço de domingo é recusado", () => {
      // 2027-03-07 é domingo
      const r = sistema.reservarRefeicao("est1", dia("2027-03-07"), "ALMOCO", "TRADICIONAL");
      expect(r.ok).toBe(false);
    });

    test("jantar de domingo é recusado", () => {
      const r = sistema.reservarRefeicao("est1", dia("2027-03-07"), "JANTAR", "TRADICIONAL");
      expect(r.ok).toBe(false);
    });
  });

  // HU-06: vagas por refeição e dia
  describe("HU-06 — vagas", () => {
    test("terceira reserva em almoço com 3 vagas é aceita", () => {
      expect(
        sistema.reservarRefeicao("est1", dia("2027-03-03"), "ALMOCO", "TRADICIONAL").ok,
      ).toBe(true);
      expect(
        sistema.reservarRefeicao("est2", dia("2027-03-03"), "ALMOCO", "TRADICIONAL").ok,
      ).toBe(true);
      const r = sistema.reservarRefeicao("est3", dia("2027-03-03"), "ALMOCO", "TRADICIONAL");
      expect(r.ok).toBe(true);
    });

    test("reserva é recusada quando as vagas do almoço esgotam", () => {
      expect(
        sistema.reservarRefeicao("est1", dia("2027-03-03"), "ALMOCO", "TRADICIONAL").ok,
      ).toBe(true);
      expect(
        sistema.reservarRefeicao("est2", dia("2027-03-03"), "ALMOCO", "TRADICIONAL").ok,
      ).toBe(true);
      expect(
        sistema.reservarRefeicao("est3", dia("2027-03-03"), "ALMOCO", "TRADICIONAL").ok,
      ).toBe(true);
      const r = sistema.reservarRefeicao("est4", dia("2027-03-03"), "ALMOCO", "TRADICIONAL");
      expect(r.ok).toBe(false);
    });

    test("vagas são por refeição e por dia", () => {
      expect(
        sistema.reservarRefeicao("est1", dia("2027-03-03"), "ALMOCO", "TRADICIONAL").ok,
      ).toBe(true);
      expect(
        sistema.reservarRefeicao("est2", dia("2027-03-03"), "ALMOCO", "TRADICIONAL").ok,
      ).toBe(true);
      expect(
        sistema.reservarRefeicao("est3", dia("2027-03-03"), "ALMOCO", "TRADICIONAL").ok,
      ).toBe(true);
      // jantar do mesmo dia ainda tem vagas
      expect(
        sistema.reservarRefeicao("est4", dia("2027-03-03"), "JANTAR", "TRADICIONAL").ok,
      ).toBe(true);
      // almoço de outro dia ainda tem vagas
      expect(
        sistema.reservarRefeicao("est4", dia("2027-03-04"), "ALMOCO", "TRADICIONAL").ok,
      ).toBe(true);
    });

    test("cancelamento libera a vaga", () => {
      expect(
        sistema.reservarRefeicao("est1", dia("2027-03-03"), "ALMOCO", "TRADICIONAL").ok,
      ).toBe(true);
      expect(
        sistema.reservarRefeicao("est2", dia("2027-03-03"), "ALMOCO", "TRADICIONAL").ok,
      ).toBe(true);
      const r3 = sistema.reservarRefeicao("est3", dia("2027-03-03"), "ALMOCO", "TRADICIONAL");
      expect(r3.ok).toBe(true);
      expect(
        sistema.reservarRefeicao("est4", dia("2027-03-03"), "ALMOCO", "TRADICIONAL").ok,
      ).toBe(false);
      if (!r3.ok) return;
      expect(sistema.cancelarReserva("est3", r3.valor.id).ok).toBe(true);
      const r = sistema.reservarRefeicao("est4", dia("2027-03-03"), "ALMOCO", "TRADICIONAL");
      expect(r.ok).toBe(true);
    });
  });

  // HU-07: limite de 4 reservas futuras ativas
  describe("HU-07 — limite de 4 reservas futuras ativas", () => {
    // 2027-03-01 é segunda-feira. Dias úteis: 01, 02, 03, 04, 05; sábado 06 (almoço).
    test("quinta reserva futura é recusada", () => {
      expect(
        sistema.reservarRefeicao("est1", dia("2027-03-01"), "ALMOCO", "TRADICIONAL").ok,
      ).toBe(true);
      expect(
        sistema.reservarRefeicao("est1", dia("2027-03-02"), "ALMOCO", "TRADICIONAL").ok,
      ).toBe(true);
      expect(
        sistema.reservarRefeicao("est1", dia("2027-03-03"), "ALMOCO", "TRADICIONAL").ok,
      ).toBe(true);
      expect(
        sistema.reservarRefeicao("est1", dia("2027-03-04"), "ALMOCO", "TRADICIONAL").ok,
      ).toBe(true);
      const r = sistema.reservarRefeicao("est1", dia("2027-03-05"), "ALMOCO", "TRADICIONAL");
      expect(r.ok).toBe(false);
    });

    test("o limite é por pessoa", () => {
      expect(
        sistema.reservarRefeicao("est1", dia("2027-03-01"), "ALMOCO", "TRADICIONAL").ok,
      ).toBe(true);
      expect(
        sistema.reservarRefeicao("est1", dia("2027-03-02"), "ALMOCO", "TRADICIONAL").ok,
      ).toBe(true);
      expect(
        sistema.reservarRefeicao("est1", dia("2027-03-03"), "ALMOCO", "TRADICIONAL").ok,
      ).toBe(true);
      expect(
        sistema.reservarRefeicao("est1", dia("2027-03-04"), "ALMOCO", "TRADICIONAL").ok,
      ).toBe(true);
      const r = sistema.reservarRefeicao("est2", dia("2027-03-05"), "ALMOCO", "TRADICIONAL");
      expect(r.ok).toBe(true);
    });

    test("cancelar uma das quatro libera espaço para outra", () => {
      const r1 = sistema.reservarRefeicao("est1", dia("2027-03-01"), "ALMOCO", "TRADICIONAL");
      expect(r1.ok).toBe(true);
      expect(
        sistema.reservarRefeicao("est1", dia("2027-03-02"), "ALMOCO", "TRADICIONAL").ok,
      ).toBe(true);
      expect(
        sistema.reservarRefeicao("est1", dia("2027-03-03"), "ALMOCO", "TRADICIONAL").ok,
      ).toBe(true);
      expect(
        sistema.reservarRefeicao("est1", dia("2027-03-04"), "ALMOCO", "TRADICIONAL").ok,
      ).toBe(true);
      expect(
        sistema.reservarRefeicao("est1", dia("2027-03-05"), "ALMOCO", "TRADICIONAL").ok,
      ).toBe(false);
      if (!r1.ok) return;
      expect(sistema.cancelarReserva("est1", r1.valor.id).ok).toBe(true);
      const r = sistema.reservarRefeicao("est1", dia("2027-03-05"), "ALMOCO", "TRADICIONAL");
      expect(r.ok).toBe(true);
    });

    test("refeição que começou a ser servida não conta mais", () => {
      expect(
        sistema.reservarRefeicao("est1", dia("2027-03-01"), "ALMOCO", "TRADICIONAL").ok,
      ).toBe(true);
      expect(
        sistema.reservarRefeicao("est1", dia("2027-03-02"), "ALMOCO", "TRADICIONAL").ok,
      ).toBe(true);
      expect(
        sistema.reservarRefeicao("est1", dia("2027-03-03"), "ALMOCO", "TRADICIONAL").ok,
      ).toBe(true);
      expect(
        sistema.reservarRefeicao("est1", dia("2027-03-04"), "ALMOCO", "TRADICIONAL").ok,
      ).toBe(true);
      expect(
        sistema.reservarRefeicao("est1", dia("2027-03-05"), "ALMOCO", "TRADICIONAL").ok,
      ).toBe(false);
      // avança para 11h do dia 01: o almoço do dia 01 começou a ser servido
      agora = d("2027-03-01 11:00");
      const r = sistema.reservarRefeicao("est1", dia("2027-03-05"), "ALMOCO", "TRADICIONAL");
      expect(r.ok).toBe(true);
    });
  });

  // HU-08: cancelamento
  describe("HU-08 — cancelamento", () => {
    test("dono cancela almoço até as 9h00", () => {
      const r = sistema.reservarRefeicao("est1", dia("2027-03-01"), "ALMOCO", "TRADICIONAL");
      expect(r.ok).toBe(true);
      if (!r.ok) return;
      agora = d("2027-03-01 09:00");
      const c = sistema.cancelarReserva("est1", r.valor.id);
      expect(c.ok).toBe(true);
      if (c.ok) expect(c.valor.status).toBe("CANCELADA");
    });

    test("dono não pode cancelar almoço após as 9h01", () => {
      const r = sistema.reservarRefeicao("est1", dia("2027-03-01"), "ALMOCO", "TRADICIONAL");
      expect(r.ok).toBe(true);
      if (!r.ok) return;
      agora = d("2027-03-01 09:01");
      const c = sistema.cancelarReserva("est1", r.valor.id);
      expect(c.ok).toBe(false);
    });

    test("outra pessoa não pode cancelar reserva alheia", () => {
      const r = sistema.reservarRefeicao("est1", dia("2027-03-03"), "ALMOCO", "TRADICIONAL");
      expect(r.ok).toBe(true);
      if (!r.ok) return;
      const c = sistema.cancelarReserva("est2", r.valor.id);
      expect(c.ok).toBe(false);
    });

    test("administração pode cancelar reserva mesmo após o início da refeição", () => {
      const r = sistema.reservarRefeicao("est1", dia("2027-03-01"), "ALMOCO", "TRADICIONAL");
      expect(r.ok).toBe(true);
      if (!r.ok) return;
      agora = d("2027-03-01 12:00"); // almoço já começou (11h)
      const c = sistema.cancelarReserva("adm", r.valor.id);
      expect(c.ok).toBe(true);
      if (c.ok) expect(c.valor.status).toBe("CANCELADA");
    });
  });

  // HU-09: notificações
  describe("HU-09 — notificações", () => {
    test("reserva aceita gera confirmação no e-mail do dono", () => {
      const r = sistema.reservarRefeicao("est1", dia("2027-03-03"), "ALMOCO", "TRADICIONAL");
      expect(r.ok).toBe(true);
      expect(notificador.notificar).toHaveBeenCalledTimes(1);
      expect(notificador.notificar.mock.calls[0][0]).toBe("lucas@alu.ufc.br");
    });

    test("reserva recusada não gera aviso", () => {
      const r = sistema.reservarRefeicao("adm", dia("2027-03-03"), "ALMOCO", "TRADICIONAL");
      expect(r.ok).toBe(false);
      expect(notificador.notificar).not.toHaveBeenCalled();
    });

    test("cancelamento não gera aviso", () => {
      const r = sistema.reservarRefeicao("est1", dia("2027-03-03"), "ALMOCO", "TRADICIONAL");
      expect(r.ok).toBe(true);
      if (!r.ok) return;
      notificador.notificar.mockClear();
      expect(sistema.cancelarReserva("est1", r.valor.id).ok).toBe(true);
      expect(notificador.notificar).not.toHaveBeenCalled();
    });
  });

  // HU-10: resumo da refeição
  describe("HU-10 — resumo da refeição", () => {
    test("conta tradicionais e vegetarianos do almoço de um dia", () => {
      expect(
        sistema.reservarRefeicao("est1", dia("2027-03-03"), "ALMOCO", "TRADICIONAL").ok,
      ).toBe(true);
      expect(
        sistema.reservarRefeicao("est2", dia("2027-03-03"), "ALMOCO", "TRADICIONAL").ok,
      ).toBe(true);
      expect(
        sistema.reservarRefeicao("est3", dia("2027-03-03"), "ALMOCO", "VEGETARIANO").ok,
      ).toBe(true);
      const resumo = sistema.resumoDaRefeicao(dia("2027-03-03"), "ALMOCO");
      expect(resumo.tradicional).toBe(2);
      expect(resumo.vegetariano).toBe(1);
    });

    test("reserva cancelada não é contada", () => {
      const r1 = sistema.reservarRefeicao(
        "est1",
        dia("2027-03-03"),
        "ALMOCO",
        "TRADICIONAL",
      );
      expect(r1.ok).toBe(true);
      expect(
        sistema.reservarRefeicao("est2", dia("2027-03-03"), "ALMOCO", "TRADICIONAL").ok,
      ).toBe(true);
      if (!r1.ok) return;
      expect(sistema.cancelarReserva("est1", r1.valor.id).ok).toBe(true);
      const resumo = sistema.resumoDaRefeicao(dia("2027-03-03"), "ALMOCO");
      expect(resumo.tradicional).toBe(1);
      expect(resumo.vegetariano).toBe(0);
    });

    test("reservas de outra refeição ou de outro dia não entram na contagem", () => {
      expect(
        sistema.reservarRefeicao("est1", dia("2027-03-03"), "ALMOCO", "TRADICIONAL").ok,
      ).toBe(true);
      expect(
        sistema.reservarRefeicao("est2", dia("2027-03-03"), "JANTAR", "TRADICIONAL").ok,
      ).toBe(true);
      expect(
        sistema.reservarRefeicao("est3", dia("2027-03-04"), "ALMOCO", "TRADICIONAL").ok,
      ).toBe(true);
      const resumo = sistema.resumoDaRefeicao(dia("2027-03-03"), "ALMOCO");
      expect(resumo.tradicional).toBe(1);
      expect(resumo.vegetariano).toBe(0);
    });
  });
});
```
