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
  // HU-01: reservas por estudantes e servidores; administração não reserva
  describe("HU-01 — quem pode reservar", () => {
    test("estudante faz reserva válida e ela fica ativa", () => {
      const r = sistema.reservarRefeicao("est1", dia("2027-03-02"), "ALMOCO", "TRADICIONAL");
      expect(r.ok).toBe(true);
      if (r.ok) {
        expect(r.valor.status).toBe("ATIVA");
        expect(r.valor.usuarioId).toBe("est1");
      }
    });

    test("servidor faz reserva válida de almoço em dia de semana e ela fica ativa", () => {
      const r = sistema.reservarRefeicao("srv1", dia("2027-03-02"), "ALMOCO", "TRADICIONAL");
      expect(r.ok).toBe(true);
      if (r.ok) {
        expect(r.valor.status).toBe("ATIVA");
      }
    });

    test("administração não pode reservar", () => {
      const r = sistema.reservarRefeicao("adm", dia("2027-03-02"), "ALMOCO", "TRADICIONAL");
      expect(r.ok).toBe(false);
    });
  });

  // HU-02: no máximo uma reserva ativa por refeição/dia por pessoa
  describe("HU-02 — limite por pessoa/refeição/dia", () => {
    test("segunda reserva do mesmo almoço é recusada (mesmo com outro prato)", () => {
      const r1 = sistema.reservarRefeicao("est1", dia("2027-03-02"), "ALMOCO", "TRADICIONAL");
      expect(r1.ok).toBe(true);
      const r2 = sistema.reservarRefeicao("est1", dia("2027-03-02"), "ALMOCO", "VEGETARIANO");
      expect(r2.ok).toBe(false);
    });

    test("reservar o jantar do mesmo dia após almoço é aceito", () => {
      const r1 = sistema.reservarRefeicao("est1", dia("2027-03-02"), "ALMOCO", "TRADICIONAL");
      expect(r1.ok).toBe(true);
      const r2 = sistema.reservarRefeicao("est1", dia("2027-03-02"), "JANTAR", "TRADICIONAL");
      expect(r2.ok).toBe(true);
    });

    test("outra pessoa pode reservar o mesmo almoço", () => {
      const r1 = sistema.reservarRefeicao("est1", dia("2027-03-02"), "ALMOCO", "TRADICIONAL");
      expect(r1.ok).toBe(true);
      const r2 = sistema.reservarRefeicao("est2", dia("2027-03-02"), "ALMOCO", "TRADICIONAL");
      expect(r2.ok).toBe(true);
    });

    test("após cancelar, a mesma pessoa pode reservar o mesmo almoço de novo", () => {
      const r1 = sistema.reservarRefeicao("est1", dia("2027-03-02"), "ALMOCO", "TRADICIONAL");
      expect(r1.ok).toBe(true);
      if (!r1.ok) return;
      const c = sistema.cancelarReserva("est1", r1.valor.id);
      expect(c.ok).toBe(true);
      const r2 = sistema.reservarRefeicao("est1", dia("2027-03-02"), "ALMOCO", "VEGETARIANO");
      expect(r2.ok).toBe(true);
    });
  });

  // HU-03: restrições de servidores
  describe("HU-03 — restrições de servidores", () => {
    test("servidor não pode reservar jantar", () => {
      const r = sistema.reservarRefeicao("srv1", dia("2027-03-02"), "JANTAR", "TRADICIONAL");
      expect(r.ok).toBe(false);
    });

    test("servidor não pode reservar almoço de sábado", () => {
      // 6 de março de 2027 é sábado
      const r = sistema.reservarRefeicao("srv1", dia("2027-03-06"), "ALMOCO", "TRADICIONAL");
      expect(r.ok).toBe(false);
    });

    test("servidor pode reservar almoço de segunda a sexta", () => {
      const r = sistema.reservarRefeicao("srv1", dia("2027-03-03"), "ALMOCO", "TRADICIONAL");
      expect(r.ok).toBe(true);
    });

    test("estudante pode reservar jantar e almoço de sábado", () => {
      const rj = sistema.reservarRefeicao("est1", dia("2027-03-02"), "JANTAR", "TRADICIONAL");
      expect(rj.ok).toBe(true);
      const rs = sistema.reservarRefeicao("est1", dia("2027-03-06"), "ALMOCO", "TRADICIONAL");
      expect(rs.ok).toBe(true);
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
      // agora 1º de março; 8 de março = 7 dias depois
      const r = sistema.reservarRefeicao("est1", dia("2027-03-08"), "ALMOCO", "TRADICIONAL");
      expect(r.ok).toBe(true);
    });

    test("refeição daqui a 8 dias é recusada", () => {
      const r = sistema.reservarRefeicao("est1", dia("2027-03-09"), "ALMOCO", "TRADICIONAL");
      expect(r.ok).toBe(false);
    });

    test("refeição de dia passado é recusada", () => {
      agora = d("2027-03-05 08:00");
      const r = sistema.reservarRefeicao("est1", dia("2027-03-04"), "ALMOCO", "TRADICIONAL");
      expect(r.ok).toBe(false);
    });
  });

  // HU-05: dias de funcionamento
  describe("HU-05 — dias de funcionamento", () => {
    test("sábado não tem jantar", () => {
      const r = sistema.reservarRefeicao("est1", dia("2027-03-06"), "JANTAR", "TRADICIONAL");
      expect(r.ok).toBe(false);
    });

    test("sábado tem almoço para estudante", () => {
      const r = sistema.reservarRefeicao("est1", dia("2027-03-06"), "ALMOCO", "TRADICIONAL");
      expect(r.ok).toBe(true);
    });

    test("domingo não tem almoço nem jantar", () => {
      const ra = sistema.reservarRefeicao("est1", dia("2027-03-07"), "ALMOCO", "TRADICIONAL");
      expect(ra.ok).toBe(false);
      const rj = sistema.reservarRefeicao("est1", dia("2027-03-07"), "JANTAR", "TRADICIONAL");
      expect(rj.ok).toBe(false);
    });
  });

  // HU-06: vagas por refeição/dia
  describe("HU-06 — vagas", () => {
    test("terceira reserva de um almoço com 3 vagas é aceita", () => {
      expect(sistema.reservarRefeicao("est1", dia("2027-03-02"), "ALMOCO", "TRADICIONAL").ok).toBe(true);
      expect(sistema.reservarRefeicao("est2", dia("2027-03-02"), "ALMOCO", "TRADICIONAL").ok).toBe(true);
      const r3 = sistema.reservarRefeicao("est3", dia("2027-03-02"), "ALMOCO", "VEGETARIANO");
      expect(r3.ok).toBe(true);
    });

    test("reserva além das vagas é recusada", () => {
      expect(sistema.reservarRefeicao("est1", dia("2027-03-02"), "ALMOCO", "TRADICIONAL").ok).toBe(true);
      expect(sistema.reservarRefeicao("est2", dia("2027-03-02"), "ALMOCO", "TRADICIONAL").ok).toBe(true);
      expect(sistema.reservarRefeicao("est3", dia("2027-03-02"), "ALMOCO", "TRADICIONAL").ok).toBe(true);
      const r4 = sistema.reservarRefeicao("est4", dia("2027-03-02"), "ALMOCO", "TRADICIONAL");
      expect(r4.ok).toBe(false);
    });

    test("vagas são por refeição e por dia", () => {
      expect(sistema.reservarRefeicao("est1", dia("2027-03-02"), "ALMOCO", "TRADICIONAL").ok).toBe(true);
      expect(sistema.reservarRefeicao("est2", dia("2027-03-02"), "ALMOCO", "TRADICIONAL").ok).toBe(true);
      expect(sistema.reservarRefeicao("est3", dia("2027-03-02"), "ALMOCO", "TRADICIONAL").ok).toBe(true);
      // jantar do mesmo dia
      const rj = sistema.reservarRefeicao("est1", dia("2027-03-02"), "JANTAR", "TRADICIONAL");
      expect(rj.ok).toBe(true);
      // almoço de outro dia
      const ro = sistema.reservarRefeicao("est4", dia("2027-03-03"), "ALMOCO", "TRADICIONAL");
      expect(ro.ok).toBe(true);
    });

    test("cancelamento libera vaga", () => {
      const r1 = sistema.reservarRefeicao("est1", dia("2027-03-02"), "ALMOCO", "TRADICIONAL");
      expect(r1.ok).toBe(true);
      expect(sistema.reservarRefeicao("est2", dia("2027-03-02"), "ALMOCO", "TRADICIONAL").ok).toBe(true);
      expect(sistema.reservarRefeicao("est3", dia("2027-03-02"), "ALMOCO", "TRADICIONAL").ok).toBe(true);
      expect(sistema.reservarRefeicao("est4", dia("2027-03-02"), "ALMOCO", "TRADICIONAL").ok).toBe(false);
      if (!r1.ok) return;
      expect(sistema.cancelarReserva("est1", r1.valor.id).ok).toBe(true);
      const r4 = sistema.reservarRefeicao("est4", dia("2027-03-02"), "ALMOCO", "TRADICIONAL");
      expect(r4.ok).toBe(true);
    });
  });

  // HU-07: limite de 4 reservas futuras ativas por pessoa
  describe("HU-07 — limite de reservas futuras por pessoa", () => {
    test("quinta reserva futura é recusada", () => {
      expect(sistema.reservarRefeicao("est1", dia("2027-03-02"), "ALMOCO", "TRADICIONAL").ok).toBe(true);
      expect(sistema.reservarRefeicao("est1", dia("2027-03-02"), "JANTAR", "TRADICIONAL").ok).toBe(true);
      expect(sistema.reservarRefeicao("est1", dia("2027-03-03"), "ALMOCO", "TRADICIONAL").ok).toBe(true);
      expect(sistema.reservarRefeicao("est1", dia("2027-03-03"), "JANTAR", "TRADICIONAL").ok).toBe(true);
      const r5 = sistema.reservarRefeicao("est1", dia("2027-03-04"), "ALMOCO", "TRADICIONAL");
      expect(r5.ok).toBe(false);
    });

    test("limite é por pessoa", () => {
      expect(sistema.reservarRefeicao("est1", dia("2027-03-02"), "ALMOCO", "TRADICIONAL").ok).toBe(true);
      expect(sistema.reservarRefeicao("est1", dia("2027-03-02"), "JANTAR", "TRADICIONAL").ok).toBe(true);
      expect(sistema.reservarRefeicao("est1", dia("2027-03-03"), "ALMOCO", "TRADICIONAL").ok).toBe(true);
      expect(sistema.reservarRefeicao("est1", dia("2027-03-03"), "JANTAR", "TRADICIONAL").ok).toBe(true);
      expect(sistema.reservarRefeicao("est1", dia("2027-03-04"), "ALMOCO", "TRADICIONAL").ok).toBe(false);
      const outra = sistema.reservarRefeicao("est2", dia("2027-03-04"), "ALMOCO", "TRADICIONAL");
      expect(outra.ok).toBe(true);
    });

    test("cancelar uma reserva permite nova reserva", () => {
      const r1 = sistema.reservarRefeicao("est1", dia("2027-03-02"), "ALMOCO", "TRADICIONAL");
      expect(r1.ok).toBe(true);
      expect(sistema.reservarRefeicao("est1", dia("2027-03-02"), "JANTAR", "TRADICIONAL").ok).toBe(true);
      expect(sistema.reservarRefeicao("est1", dia("2027-03-03"), "ALMOCO", "TRADICIONAL").ok).toBe(true);
      expect(sistema.reservarRefeicao("est1", dia("2027-03-03"), "JANTAR", "TRADICIONAL").ok).toBe(true);
      expect(sistema.reservarRefeicao("est1", dia("2027-03-04"), "ALMOCO", "TRADICIONAL").ok).toBe(false);
      if (!r1.ok) return;
      expect(sistema.cancelarReserva("est1", r1.valor.id).ok).toBe(true);
      const nova = sistema.reservarRefeicao("est1", dia("2027-03-04"), "ALMOCO", "TRADICIONAL");
      expect(nova.ok).toBe(true);
    });

    test("reserva que já começou a ser servida não conta para o limite", () => {
      expect(sistema.reservarRefeicao("est1", dia("2027-03-01"), "ALMOCO", "TRADICIONAL").ok).toBe(true);
      expect(sistema.reservarRefeicao("est1", dia("2027-03-02"), "ALMOCO", "TRADICIONAL").ok).toBe(true);
      expect(sistema.reservarRefeicao("est1", dia("2027-03-02"), "JANTAR", "TRADICIONAL").ok).toBe(true);
      expect(sistema.reservarRefeicao("est1", dia("2027-03-03"), "ALMOCO", "TRADICIONAL").ok).toBe(true);
      // agora são 11h do dia 1º: o almoço do dia 1º já começou
      agora = d("2027-03-01 11:00");
      const nova = sistema.reservarRefeicao("est1", dia("2027-03-03"), "JANTAR", "TRADICIONAL");
      expect(nova.ok).toBe(true);
    });
  });

  // HU-08: cancelamento
  describe("HU-08 — cancelamento", () => {
    test("cancelamento pelo próprio dono até o prazo é aceito", () => {
      const r = sistema.reservarRefeicao("est1", dia("2027-03-02"), "ALMOCO", "TRADICIONAL");
      expect(r.ok).toBe(true);
      if (!r.ok) return;
      agora = d("2027-03-02 09:00");
      const c = sistema.cancelarReserva("est1", r.valor.id);
      expect(c.ok).toBe(true);
      if (c.ok) expect(c.valor.status).toBe("CANCELADA");
    });

    test("cancelamento pelo dono após o prazo é recusado", () => {
      const r = sistema.reservarRefeicao("est1", dia("2027-03-02"), "ALMOCO", "TRADICIONAL");
      expect(r.ok).toBe(true);
      if (!r.ok) return;
      agora = d("2027-03-02 09:01");
      const c = sistema.cancelarReserva("est1", r.valor.id);
      expect(c.ok).toBe(false);
    });

    test("outra pessoa não pode cancelar a reserva alheia", () => {
      const r = sistema.reservarRefeicao("est1", dia("2027-03-02"), "ALMOCO", "TRADICIONAL");
      expect(r.ok).toBe(true);
      if (!r.ok) return;
      const c = sistema.cancelarReserva("est2", r.valor.id);
      expect(c.ok).toBe(false);
    });

    test("administração pode cancelar reserva mesmo após o início do serviço", () => {
      const r = sistema.reservarRefeicao("est1", dia("2027-03-01"), "ALMOCO", "TRADICIONAL");
      expect(r.ok).toBe(true);
      if (!r.ok) return;
      agora = d("2027-03-01 12:00"); // almoço já começou
      const c = sistema.cancelarReserva("adm", r.valor.id);
      expect(c.ok).toBe(true);
    });
  });

  // HU-09: notificações
  describe("HU-09 — notificações", () => {
    test("reserva aceita gera notificação no e-mail do usuário", () => {
      const r = sistema.reservarRefeicao("est1", dia("2027-03-02"), "ALMOCO", "TRADICIONAL");
      expect(r.ok).toBe(true);
      expect(notificador.notificar).toHaveBeenCalledTimes(1);
      expect(notificador.notificar).toHaveBeenCalledWith(
        "lucas@alu.ufc.br",
        expect.any(String),
      );
    });

    test("reserva recusada não gera notificação", () => {
      const r = sistema.reservarRefeicao("adm", dia("2027-03-02"), "ALMOCO", "TRADICIONAL");
      expect(r.ok).toBe(false);
      expect(notificador.notificar).not.toHaveBeenCalled();
    });

    test("cancelamento não gera notificação", () => {
      const r = sistema.reservarRefeicao("est1", dia("2027-03-02"), "ALMOCO", "TRADICIONAL");
      expect(r.ok).toBe(true);
      if (!r.ok) return;
      notificador.notificar.mockClear();
      const c = sistema.cancelarReserva("est1", r.valor.id);
      expect(c.ok).toBe(true);
      expect(notificador.notificar).not.toHaveBeenCalled();
    });
  });

  // HU-10: resumo da refeição
  describe("HU-10 — resumo da refeição", () => {
    test("conta tradicionais e vegetarianos corretamente", () => {
      expect(sistema.reservarRefeicao("est1", dia("2027-03-02"), "ALMOCO", "TRADICIONAL").ok).toBe(true);
      expect(sistema.reservarRefeicao("est2", dia("2027-03-02"), "ALMOCO", "TRADICIONAL").ok).toBe(true);
      expect(sistema.reservarRefeicao("est3", dia("2027-03-02"), "ALMOCO", "VEGETARIANO").ok).toBe(true);
      const resumo = sistema.resumoDaRefeicao(dia("2027-03-02"), "ALMOCO");
      expect(resumo).toEqual({ tradicional: 2, vegetariano: 1 });
    });

    test("reserva cancelada não é contada", () => {
      const r1 = sistema.reservarRefeicao("est1", dia("2027-03-02"), "ALMOCO", "TRADICIONAL");
      expect(r1.ok).toBe(true);
      expect(sistema.reservarRefeicao("est2", dia("2027-03-02"), "ALMOCO", "VEGETARIANO").ok).toBe(true);
      if (!r1.ok) return;
      expect(sistema.cancelarReserva("est1", r1.valor.id).ok).toBe(true);
      const resumo = sistema.resumoDaRefeicao(dia("2027-03-02"), "ALMOCO");
      expect(resumo).toEqual({ tradicional: 0, vegetariano: 1 });
    });

    test("reservas de outra refeição ou outro dia não entram na contagem", () => {
      expect(sistema.reservarRefeicao("est1", dia("2027-03-02"), "ALMOCO", "TRADICIONAL").ok).toBe(true);
      expect(sistema.reservarRefeicao("est2", dia("2027-03-02"), "JANTAR", "TRADICIONAL").ok).toBe(true);
      expect(sistema.reservarRefeicao("est3", dia("2027-03-03"), "ALMOCO", "VEGETARIANO").ok).toBe(true);
      const resumo = sistema.resumoDaRefeicao(dia("2027-03-02"), "ALMOCO");
      expect(resumo).toEqual({ tradicional: 1, vegetariano: 0 });
    });

    test("resumo de refeição sem reservas é zero", () => {
      const resumo = sistema.resumoDaRefeicao(dia("2027-03-02"), "ALMOCO");
      expect(resumo).toEqual({ tradicional: 0, vegetariano: 0 });
    });
  });
});
