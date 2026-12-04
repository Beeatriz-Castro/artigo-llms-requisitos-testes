```typescript
// arquivo: testes/sistema-ru-agendado.test.ts
import { SistemaRU } from "../src/sistema-ru-agendado";
import { Notificador, Reserva, Resultado, Usuario } from "../src/tipos";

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
// Auxiliares
// ---------------------------------------------------------------------------

// Verifica que o resultado é sucesso e devolve a reserva.
const aceita = (resultado: Resultado<Reserva>): Reserva => {
  expect(resultado.ok).toBe(true);
  if (!resultado.ok) throw new Error("reserva deveria ter sido aceita");
  return resultado.valor;
};

// Calendário usado nos testes (março de 2027):
// 01 seg | 02 ter | 03 qua | 04 qui | 05 sex | 06 sáb | 07 dom | 08 seg | 09 ter

describe("RU Agendado", () => {
  // -------------------------------------------------------------------------
  describe("HU-01: quem pode reservar", () => {
    test("estudante faz reserva válida e ela fica ativa", () => {
      const reserva = aceita(sistema.reservarRefeicao("est1", dia("2027-03-02"), "ALMOCO", "TRADICIONAL"));
      expect(reserva.status).toBe("ATIVA");
      expect(reserva.usuarioId).toBe("est1");
      expect(reserva.refeicao).toBe("ALMOCO");
      expect(reserva.prato).toBe("TRADICIONAL");
    });

    test("servidor faz reserva válida e ela fica ativa", () => {
      const reserva = aceita(sistema.reservarRefeicao("srv1", dia("2027-03-02"), "ALMOCO", "VEGETARIANO"));
      expect(reserva.status).toBe("ATIVA");
      expect(reserva.usuarioId).toBe("srv1");
    });

    test("administração não pode fazer reserva", () => {
      const r = sistema.reservarRefeicao("adm", dia("2027-03-02"), "ALMOCO", "TRADICIONAL");
      expect(r.ok).toBe(false);
    });
  });

  // -------------------------------------------------------------------------
  describe("HU-02: uma reserva ativa por pessoa por refeição por dia", () => {
    test("segunda reserva do mesmo almoço (mesmo com outro prato) é recusada", () => {
      aceita(sistema.reservarRefeicao("est1", dia("2027-03-02"), "ALMOCO", "TRADICIONAL"));
      const r = sistema.reservarRefeicao("est1", dia("2027-03-02"), "ALMOCO", "VEGETARIANO");
      expect(r.ok).toBe(false);
    });

    test("reserva do jantar do mesmo dia é aceita", () => {
      aceita(sistema.reservarRefeicao("est1", dia("2027-03-02"), "ALMOCO", "TRADICIONAL"));
      aceita(sistema.reservarRefeicao("est1", dia("2027-03-02"), "JANTAR", "TRADICIONAL"));
    });

    test("outra pessoa pode reservar o mesmo almoço", () => {
      aceita(sistema.reservarRefeicao("est1", dia("2027-03-02"), "ALMOCO", "TRADICIONAL"));
      aceita(sistema.reservarRefeicao("est2", dia("2027-03-02"), "ALMOCO", "TRADICIONAL"));
    });

    test("após cancelar, a pessoa pode reservar o mesmo almoço de novo", () => {
      const reserva = aceita(sistema.reservarRefeicao("est1", dia("2027-03-02"), "ALMOCO", "TRADICIONAL"));
      expect(sistema.cancelarReserva("est1", reserva.id).ok).toBe(true);
      aceita(sistema.reservarRefeicao("est1", dia("2027-03-02"), "ALMOCO", "VEGETARIANO"));
    });
  });

  // -------------------------------------------------------------------------
  describe("HU-03: restrições de servidor", () => {
    test("servidor não pode reservar jantar", () => {
      const r = sistema.reservarRefeicao("srv1", dia("2027-03-02"), "JANTAR", "TRADICIONAL");
      expect(r.ok).toBe(false);
    });

    test("servidor não pode reservar almoço de sábado", () => {
      const r = sistema.reservarRefeicao("srv1", dia("2027-03-06"), "ALMOCO", "TRADICIONAL");
      expect(r.ok).toBe(false);
    });

    test.each([
      ["segunda", "2027-03-01"],
      ["terça", "2027-03-02"],
      ["quarta", "2027-03-03"],
      ["quinta", "2027-03-04"],
      ["sexta", "2027-03-05"],
    ])("servidor pode reservar almoço de %s", (_nome, data) => {
      aceita(sistema.reservarRefeicao("srv1", dia(data), "ALMOCO", "TRADICIONAL"));
    });

    test("estudante pode reservar jantar", () => {
      aceita(sistema.reservarRefeicao("est1", dia("2027-03-02"), "JANTAR", "TRADICIONAL"));
    });

    test("estudante pode reservar almoço de sábado", () => {
      aceita(sistema.reservarRefeicao("est1", dia("2027-03-06"), "ALMOCO", "TRADICIONAL"));
    });
  });

  // -------------------------------------------------------------------------
  describe("HU-04: prazos e antecedência", () => {
    test("almoço de hoje reservado às 9h00 é aceito", () => {
      agora = d("2027-03-01 09:00");
      aceita(sistema.reservarRefeicao("est1", dia("2027-03-01"), "ALMOCO", "TRADICIONAL"));
    });

    test("almoço de hoje reservado às 9h01 é recusado", () => {
      agora = d("2027-03-01 09:01");
      const r = sistema.reservarRefeicao("est1", dia("2027-03-01"), "ALMOCO", "TRADICIONAL");
      expect(r.ok).toBe(false);
    });

    test("jantar de hoje reservado às 15h00 é aceito", () => {
      agora = d("2027-03-01 15:00");
      aceita(sistema.reservarRefeicao("est1", dia("2027-03-01"), "JANTAR", "TRADICIONAL"));
    });

    test("jantar de hoje reservado às 15h01 é recusado", () => {
      agora = d("2027-03-01 15:01");
      const r = sistema.reservarRefeicao("est1", dia("2027-03-01"), "JANTAR", "TRADICIONAL");
      expect(r.ok).toBe(false);
    });

    test("refeição daqui a exatamente 7 dias é aceita", () => {
      aceita(sistema.reservarRefeicao("est1", dia("2027-03-08"), "ALMOCO", "TRADICIONAL"));
    });

    test("refeição daqui a 7 dias é aceita mesmo reservando tarde da noite", () => {
      agora = d("2027-03-01 23:30");
      aceita(sistema.reservarRefeicao("est1", dia("2027-03-08"), "JANTAR", "TRADICIONAL"));
    });

    test("refeição daqui a 8 dias é recusada", () => {
      const r = sistema.reservarRefeicao("est1", dia("2027-03-09"), "ALMOCO", "TRADICIONAL");
      expect(r.ok).toBe(false);
    });

    test("refeição de um dia que já passou é recusada", () => {
      const r = sistema.reservarRefeicao("est1", dia("2027-02-26"), "ALMOCO", "TRADICIONAL");
      expect(r.ok).toBe(false);
    });

    test("jantar de ontem é recusado", () => {
      agora = d("2027-03-02 08:00");
      const r = sistema.reservarRefeicao("est1", dia("2027-03-01"), "JANTAR", "TRADICIONAL");
      expect(r.ok).toBe(false);
    });

    test("o horário informado em 'data' é ignorado (só o dia importa)", () => {
      aceita(sistema.reservarRefeicao("est1", d("2027-03-02 18:45"), "ALMOCO", "TRADICIONAL"));
    });
  });

  // -------------------------------------------------------------------------
  describe("HU-05: dias de funcionamento", () => {
    test("jantar de sábado é recusado", () => {
      const r = sistema.reservarRefeicao("est1", dia("2027-03-06"), "JANTAR", "TRADICIONAL");
      expect(r.ok).toBe(false);
    });

    test("almoço de sábado para estudante é aceito", () => {
      aceita(sistema.reservarRefeicao("est1", dia("2027-03-06"), "ALMOCO", "VEGETARIANO"));
    });

    test("almoço de domingo é recusado", () => {
      const r = sistema.reservarRefeicao("est1", dia("2027-03-07"), "ALMOCO", "TRADICIONAL");
      expect(r.ok).toBe(false);
    });

    test("jantar de domingo é recusado", () => {
      const r = sistema.reservarRefeicao("est1", dia("2027-03-07"), "JANTAR", "TRADICIONAL");
      expect(r.ok).toBe(false);
    });
  });

  // -------------------------------------------------------------------------
  describe("HU-06: vagas por refeição e por dia", () => {
    test("terceira vaga do almoço é aceita", () => {
      aceita(sistema.reservarRefeicao("est1", dia("2027-03-02"), "ALMOCO", "TRADICIONAL"));
      aceita(sistema.reservarRefeicao("est2", dia("2027-03-02"), "ALMOCO", "TRADICIONAL"));
      aceita(sistema.reservarRefeicao("est3", dia("2027-03-02"), "ALMOCO", "VEGETARIANO"));
    });

    test("almoço com vagas esgotadas recusa nova reserva", () => {
      aceita(sistema.reservarRefeicao("est1", dia("2027-03-02"), "ALMOCO", "TRADICIONAL"));
      aceita(sistema.reservarRefeicao("est2", dia("2027-03-02"), "ALMOCO", "TRADICIONAL"));
      aceita(sistema.reservarRefeicao("est3", dia("2027-03-02"), "ALMOCO", "VEGETARIANO"));
      const r = sistema.reservarRefeicao("est4", dia("2027-03-02"), "ALMOCO", "TRADICIONAL");
      expect(r.ok).toBe(false);
    });

    test("jantar com vagas esgotadas (2) recusa nova reserva", () => {
      aceita(sistema.reservarRefeicao("est1", dia("2027-03-02"), "JANTAR", "TRADICIONAL"));
      aceita(sistema.reservarRefeicao("est2", dia("2027-03-02"), "JANTAR", "TRADICIONAL"));
      const r = sistema.reservarRefeicao("est3", dia("2027-03-02"), "JANTAR", "TRADICIONAL");
      expect(r.ok).toBe(false);
    });

    test("com almoço esgotado, jantar do mesmo dia e almoço de outro dia são aceitos", () => {
      aceita(sistema.reservarRefeicao("est1", dia("2027-03-02"), "ALMOCO", "TRADICIONAL"));
      aceita(sistema.reservarRefeicao("est2", dia("2027-03-02"), "ALMOCO", "TRADICIONAL"));
      aceita(sistema.reservarRefeicao("est3", dia("2027-03-02"), "ALMOCO", "TRADICIONAL"));
      aceita(sistema.reservarRefeicao("est4", dia("2027-03-02"), "JANTAR", "TRADICIONAL"));
      aceita(sistema.reservarRefeicao("est4", dia("2027-03-03"), "ALMOCO", "TRADICIONAL"));
    });

    test("cancelamento libera a vaga do almoço esgotado", () => {
      const r1 = aceita(sistema.reservarRefeicao("est1", dia("2027-03-02"), "ALMOCO", "TRADICIONAL"));
      aceita(sistema.reservarRefeicao("est2", dia("2027-03-02"), "ALMOCO", "TRADICIONAL"));
      aceita(sistema.reservarRefeicao("est3", dia("2027-03-02"), "ALMOCO", "TRADICIONAL"));
      expect(sistema.reservarRefeicao("est4", dia("2027-03-02"), "ALMOCO", "TRADICIONAL").ok).toBe(false);
      expect(sistema.cancelarReserva("est1", r1.id).ok).toBe(true);
      aceita(sistema.reservarRefeicao("est4", dia("2027-03-02"), "ALMOCO", "TRADICIONAL"));
    });
  });

  // -------------------------------------------------------------------------
  describe("HU-07: no máximo quatro reservas futuras ativas por pessoa", () => {
    const reservarQuatro = (usuarioId: string): Reserva[] => [
      aceita(sistema.reservarRefeicao(usuarioId, dia("2027-03-01"), "ALMOCO", "TRADICIONAL")),
      aceita(sistema.reservarRefeicao(usuarioId, dia("2027-03-01"), "JANTAR", "TRADICIONAL")),
      aceita(sistema.reservarRefeicao(usuarioId, dia("2027-03-02"), "ALMOCO", "TRADICIONAL")),
      aceita(sistema.reservarRefeicao(usuarioId, dia("2027-03-02"), "JANTAR", "TRADICIONAL")),
    ];

    test("quinta reserva futura é recusada", () => {
      reservarQuatro("est1");
      const r = sistema.reservarRefeicao("est1", dia("2027-03-03"), "ALMOCO", "TRADICIONAL");
      expect(r.ok).toBe(false);
    });

    test("o limite é por pessoa: outra pessoa pode reservar", () => {
      reservarQuatro("est1");
      aceita(sistema.reservarRefeicao("est2", dia("2027-03-03"), "ALMOCO", "TRADICIONAL"));
    });

    test("após cancelar uma das quatro, nova reserva é aceita", () => {
      const reservas = reservarQuatro("est1");
      expect(sistema.cancelarReserva("est1", reservas[2].id).ok).toBe(true);
      aceita(sistema.reservarRefeicao("est1", dia("2027-03-03"), "ALMOCO", "TRADICIONAL"));
    });

    test("quando o almoço começa a ser servido (11h), ele deixa de contar", () => {
      reservarQuatro("est1");
      agora = d("2027-03-01 11:00");
      aceita(sistema.reservarRefeicao("est1", dia("2027-03-03"), "ALMOCO", "TRADICIONAL"));
    });

    test("antes das 11h o almoço do dia ainda conta como futuro", () => {
      reservarQuatro("est1");
      agora = d("2027-03-01 10:59");
      const r = sistema.reservarRefeicao("est1", dia("2027-03-03"), "ALMOCO", "TRADICIONAL");
      expect(r.ok).toBe(false);
    });
  });

  // -------------------------------------------------------------------------
  describe("HU-08: cancelamento", () => {
    test("quem reservou cancela o almoço às 9h00", () => {
      const reserva = aceita(sistema.reservarRefeicao("est1", dia("2027-03-01"), "ALMOCO", "TRADICIONAL"));
      agora = d("2027-03-01 09:00");
      const r = sistema.cancelarReserva("est1", reserva.id);
      expect(r.ok).toBe(true);
      if (r.ok) expect(r.valor.status).toBe("CANCELADA");
    });

    test("quem reservou não pode cancelar o almoço às 9h01", () => {
      const reserva = aceita(sistema.reservarRefeicao("est1", dia("2027-03-01"), "ALMOCO", "TRADICIONAL"));
      agora = d("2027-03-01 09:01");
      expect(sistema.cancelarReserva("est1", reserva.id).ok).toBe(false);
    });

    test("quem reservou cancela o jantar às 15h00", () => {
      const reserva = aceita(sistema.reservarRefeicao("est1", dia("2027-03-01"), "JANTAR", "TRADICIONAL"));
      agora = d("2027-03-01 15:00");
      expect(sistema.cancelarReserva("est1", reserva.id).ok).toBe(true);
    });

    test("quem reservou não pode cancelar o jantar às 15h01", () => {
      const reserva = aceita(sistema.reservarRefeicao("est1", dia("2027-03-01"), "JANTAR", "TRADICIONAL"));
      agora = d("2027-03-01 15:01");
      expect(sistema.cancelarReserva("est1", reserva.id).ok).toBe(false);
    });

    test("ninguém cancela reserva de outra pessoa", () => {
      const reserva = aceita(sistema.reservarRefeicao("est1", dia("2027-03-02"), "ALMOCO", "TRADICIONAL"));
      expect(sistema.cancelarReserva("est2", reserva.id).ok).toBe(false);
    });

    test("administração cancela reserva cuja refeição já começou a ser servida", () => {
      const reserva = aceita(sistema.reservarRefeicao("est1", dia("2027-03-01"), "ALMOCO", "TRADICIONAL"));
      agora = d("2027-03-01 11:30");
      const r = sistema.cancelarReserva("adm", reserva.id);
      expect(r.ok).toBe(true);
      if (r.ok) expect(r.valor.status).toBe("CANCELADA");
    });

    test("administração cancela reserva antes do prazo", () => {
      const reserva = aceita(sistema.reservarRefeicao("est1", dia("2027-03-02"), "ALMOCO", "TRADICIONAL"));
      expect(sistema.cancelarReserva("adm", reserva.id).ok).toBe(true);
    });
  });

  // -------------------------------------------------------------------------
  describe("HU-09: confirmação por e-mail", () => {
    test("reserva aceita envia confirmação ao e-mail de quem reservou", () => {
      aceita(sistema.reservarRefeicao("est1", dia("2027-03-02"), "ALMOCO", "TRADICIONAL"));
      expect(notificador.notificar).toHaveBeenCalledTimes(1);
      expect(notificador.notificar).toHaveBeenCalledWith("lucas@alu.ufc.br", expect.any(String));
    });

    test("reserva de servidor aceita envia confirmação ao e-mail do servidor", () => {
      aceita(sistema.reservarRefeicao("srv1", dia("2027-03-02"), "ALMOCO", "TRADICIONAL"));
      expect(notificador.notificar).toHaveBeenCalledTimes(1);
      expect(notificador.notificar).toHaveBeenCalledWith("marcos@ufc.br", expect.any(String));
    });

    test("pedido de reserva recusado não gera aviso", () => {
      const r = sistema.reservarRefeicao("est1", dia("2027-03-07"), "ALMOCO", "TRADICIONAL");
      expect(r.ok).toBe(false);
      expect(notificador.notificar).not.toHaveBeenCalled();
    });

    test("reserva recusada por duplicidade não gera aviso", () => {
      aceita(sistema.reservarRefeicao("est1", dia("2027-03-02"), "ALMOCO", "TRADICIONAL"));
      notificador.notificar.mockClear();
      expect(sistema.reservarRefeicao("est1", dia("2027-03-02"), "ALMOCO", "TRADICIONAL").ok).toBe(false);
      expect(notificador.notificar).not.toHaveBeenCalled();
    });

    test("cancelamento não gera aviso", () => {
      const reserva = aceita(sistema.reservarRefeicao("est1", dia("2027-03-02"), "ALMOCO", "TRADICIONAL"));
      notificador.notificar.mockClear();
      expect(sistema.cancelarReserva("est1", reserva.id).ok).toBe(true);
      expect(notificador.notificar).not.toHaveBeenCalled();
    });
  });

  // -------------------------------------------------------------------------
  describe("HU-10: resumo para a cozinha", () => {
    test("informa pratos tradicionais e vegetarianos de um almoço", () => {
      aceita(sistema.reservarRefeicao("est1", dia("2027-03-02"), "ALMOCO", "TRADICIONAL"));
      aceita(sistema.reservarRefeicao("est2", dia("2027-03-02"), "ALMOCO", "VEGETARIANO"));
      aceita(sistema.reservarRefeicao("srv1", dia("2027-03-02"), "ALMOCO", "TRADICIONAL"));
      expect(sistema.resumoDaRefeicao(dia("2027-03-02"), "ALMOCO")).toEqual({ tradicional: 2, vegetariano: 1 });
    });

    test("reserva cancelada não é contada", () => {
      const r1 = aceita(sistema.reservarRefeicao("est1", dia("2027-03-02"), "ALMOCO", "TRADICIONAL"));
      aceita(sistema.reservarRefeicao("est2", dia("2027-03-02"), "ALMOCO", "VEGETARIANO"));
      expect(sistema.cancelarReserva("est1", r1.id).ok).toBe(true);
      expect(sistema.resumoDaRefeicao(dia("2027-03-02"), "ALMOCO")).toEqual({ tradicional: 0, vegetariano: 1 });
    });

    test("reservas de outra refeição ou de outro dia não entram na contagem", () => {
      aceita(sistema.reservarRefeicao("est1", dia("2027-03-02"), "ALMOCO", "VEGETARIANO"));
      aceita(sistema.reservarRefeicao("est2", dia("2027-03-02"), "JANTAR", "TRADICIONAL"));
      aceita(sistema.reservarRefeicao("est3", dia("2027-03-03"), "ALMOCO", "TRADICIONAL"));
      expect(sistema.resumoDaRefeicao(dia("2027-03-02"), "ALMOCO")).toEqual({ tradicional: 0, vegetariano: 1 });
    });

    test("refeição sem reservas informa zero", () => {
      expect(sistema.resumoDaRefeicao(dia("2027-03-04"), "ALMOCO")).toEqual({ tradicional: 0, vegetariano: 0 });
    });
  });
});
```
