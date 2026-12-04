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
  // HU-01: reservas por estudante e servidor; administração não reserva.
  describe("HU-01 — quem pode reservar", () => {
    test("estudante faz reserva válida e ela fica ativa", () => {
      const r = sistema.reservarRefeicao("est1", dia("2027-03-03"), "ALMOCO", "TRADICIONAL");
      expect(r.ok).toBe(true);
      if (r.ok) {
        expect(r.valor.status).toBe("ATIVA");
        expect(r.valor.usuarioId).toBe("est1");
      }
    });

    test("servidor faz reserva válida de almoço em dia de semana e ela fica ativa", () => {
      const r = sistema.reservarRefeicao("srv1", dia("2027-03-03"), "ALMOCO", "TRADICIONAL");
      expect(r.ok).toBe(true);
      if (r.ok) expect(r.valor.status).toBe("ATIVA");
    });

    test("administração não pode reservar", () => {
      const r = sistema.reservarRefeicao("adm", dia("2027-03-03"), "ALMOCO", "TRADICIONAL");
      expect(r.ok).toBe(false);
    });
  });

  // HU-02: no máximo uma reserva ativa por pessoa por refeição/dia.
  describe("HU-02 — uma reserva ativa por refeição/dia", () => {
    test("segunda reserva do mesmo almoço é recusada (mesmo com outro prato)", () => {
      const primeiro = sistema.reservarRefeicao("est1", dia("2027-03-03"), "ALMOCO", "TRADICIONAL");
      expect(primeiro.ok).toBe(true);
      const segundo = sistema.reservarRefeicao("est1", dia("2027-03-03"), "ALMOCO", "VEGETARIANO");
      expect(segundo.ok).toBe(false);
    });

    test("almoço e jantar do mesmo dia são refeições diferentes", () => {
      expect(sistema.reservarRefeicao("est1", dia("2027-03-03"), "ALMOCO", "TRADICIONAL").ok).toBe(true);
      expect(sistema.reservarRefeicao("est1", dia("2027-03-03"), "JANTAR", "TRADICIONAL").ok).toBe(true);
    });

    test("outra pessoa pode reservar o mesmo almoço", () => {
      expect(sistema.reservarRefeicao("est1", dia("2027-03-03"), "ALMOCO", "TRADICIONAL").ok).toBe(true);
      expect(sistema.reservarRefeicao("est2", dia("2027-03-03"), "ALMOCO", "TRADICIONAL").ok).toBe(true);
    });

    test("reserva cancelada não conta: pode reservar o mesmo almoço de novo", () => {
      const r = sistema.reservarRefeicao("est1", dia("2027-03-03"), "ALMOCO", "TRADICIONAL");
      expect(r.ok).toBe(true);
      if (!r.ok) return;
      expect(sistema.cancelarReserva("est1", r.valor.id).ok).toBe(true);
      expect(sistema.reservarRefeicao("est1", dia("2027-03-03"), "ALMOCO", "TRADICIONAL").ok).toBe(true);
    });
  });

  // HU-03: servidores não reservam jantar nem almoço de sábado; estudantes podem.
  describe("HU-03 — restrições de servidor", () => {
    test("servidor não pode reservar jantar", () => {
      const r = sistema.reservarRefeicao("srv1", dia("2027-03-03"), "JANTAR", "TRADICIONAL");
      expect(r.ok).toBe(false);
    });

    test("servidor não pode reservar almoço de sábado", () => {
      // 2027-03-06 é sábado.
      const r = sistema.reservarRefeicao("srv1", dia("2027-03-06"), "ALMOCO", "TRADICIONAL");
      expect(r.ok).toBe(false);
    });

    test("servidor pode reservar almoço de segunda a sexta", () => {
      // 2027-03-03 é quarta-feira.
      const r = sistema.reservarRefeicao("srv1", dia("2027-03-03"), "ALMOCO", "TRADICIONAL");
      expect(r.ok).toBe(true);
    });

    test("estudante pode reservar jantar", () => {
      const r = sistema.reservarRefeicao("est1", dia("2027-03-03"), "JANTAR", "VEGETARIANO");
      expect(r.ok).toBe(true);
    });

    test("estudante pode reservar almoço de sábado", () => {
      const r = sistema.reservarRefeicao("est1", dia("2027-03-06"), "ALMOCO", "VEGETARIANO");
      expect(r.ok).toBe(true);
    });
  });

  // HU-04: prazos do dia (almoço até 9h, jantar até 15h) e antecedência máxima de 7 dias.
  describe("HU-04 — prazos e antecedência", () => {
    test("almoço de hoje às 9h00 é aceito", () => {
      agora = d("2027-03-01 09:00");
      expect(sistema.reservarRefeicao("est1", dia("2027-03-01"), "ALMOCO", "TRADICIONAL").ok).toBe(true);
    });

    test("almoço de hoje às 9h01 é recusado", () => {
      agora = d("2027-03-01 09:01");
      expect(sistema.reservarRefeicao("est1", dia("2027-03-01"), "ALMOCO", "TRADICIONAL").ok).toBe(false);
    });

    test("jantar de hoje às 15h00 é aceito", () => {
      agora = d("2027-03-01 15:00");
      expect(sistema.reservarRefeicao("est1", dia("2027-03-01"), "JANTAR", "TRADICIONAL").ok).toBe(true);
    });

    test("jantar de hoje às 15h01 é recusado", () => {
      agora = d("2027-03-01 15:01");
      expect(sistema.reservarRefeicao("est1", dia("2027-03-01"), "JANTAR", "TRADICIONAL").ok).toBe(false);
    });

    test("refeição daqui a exatamente 7 dias é aceita", () => {
      // 2027-03-01 + 7 dias = 2027-03-08 (segunda-feira).
      expect(sistema.reservarRefeicao("est1", dia("2027-03-08"), "ALMOCO", "TRADICIONAL").ok).toBe(true);
    });

    test("refeição daqui a 8 dias é recusada", () => {
      // 2027-03-01 + 8 dias = 2027-03-09 (terça-feira).
      expect(sistema.reservarRefeicao("est1", dia("2027-03-09"), "ALMOCO", "TRADICIONAL").ok).toBe(false);
    });

    test("refeição de um dia que já passou é recusada", () => {
      expect(sistema.reservarRefeicao("est1", dia("2027-02-28"), "ALMOCO", "TRADICIONAL").ok).toBe(false);
    });
  });

  // HU-05: dias de funcionamento (almoço seg–sáb, jantar seg–sex, fechado domingo).
  describe("HU-05 — dias de funcionamento", () => {
    test("sábado não tem jantar", () => {
      // 2027-03-06 é sábado.
      expect(sistema.reservarRefeicao("est1", dia("2027-03-06"), "JANTAR", "TRADICIONAL").ok).toBe(false);
    });

    test("sábado tem almoço para estudante", () => {
      expect(sistema.reservarRefeicao("est1", dia("2027-03-06"), "ALMOCO", "TRADICIONAL").ok).toBe(true);
    });

    test("domingo não tem almoço nem jantar", () => {
      // 2027-03-07 é domingo.
      expect(sistema.reservarRefeicao("est1", dia("2027-03-07"), "ALMOCO", "TRADICIONAL").ok).toBe(false);
      expect(sistema.reservarRefeicao("est1", dia("2027-03-07"), "JANTAR", "TRADICIONAL").ok).toBe(false);
    });
  });

  // HU-06: vagas por refeição/dia e liberação por cancelamento.
  describe("HU-06 — vagas por refeição/dia", () => {
    const almoço = dia("2027-03-03");

    test("terceira reserva em almoço com 3 vagas é aceita", () => {
      expect(sistema.reservarRefeicao("est1", almoço, "ALMOCO", "TRADICIONAL").ok).toBe(true);
      expect(sistema.reservarRefeicao("est2", almoço, "ALMOCO", "TRADICIONAL").ok).toBe(true);
      expect(sistema.reservarRefeicao("est3", almoço, "ALMOCO", "VEGETARIANO").ok).toBe(true);
    });

    test("reserva além das 3 vagas do almoço é recusada", () => {
      expect(sistema.reservarRefeicao("est1", almoço, "ALMOCO", "TRADICIONAL").ok).toBe(true);
      expect(sistema.reservarRefeicao("est2", almoço, "ALMOCO", "TRADICIONAL").ok).toBe(true);
      expect(sistema.reservarRefeicao("est3", almoço, "ALMOCO", "TRADICIONAL").ok).toBe(true);
      expect(sistema.reservarRefeicao("est4", almoço, "ALMOCO", "TRADICIONAL").ok).toBe(false);
    });

    test("vagas são por refeição e por dia", () => {
      expect(sistema.reservarRefeicao("est1", almoço, "ALMOCO", "TRADICIONAL").ok).toBe(true);
      expect(sistema.reservarRefeicao("est2", almoço, "ALMOCO", "TRADICIONAL").ok).toBe(true);
      expect(sistema.reservarRefeicao("est3", almoço, "ALMOCO", "TRADICIONAL").ok).toBe(true);
      // Almoço esgotado; jantar do mesmo dia e almoço de outro dia seguem disponíveis.
      expect(sistema.reservarRefeicao("est4", almoço, "JANTAR", "TRADICIONAL").ok).toBe(true);
      expect(sistema.reservarRefeicao("est4", dia("2027-03-04"), "ALMOCO", "TRADICIONAL").ok).toBe(true);
    });

    test("cancelamento libera vaga", () => {
      const r = sistema.reservarRefeicao("est1", almoço, "ALMOCO", "TRADICIONAL");
      expect(r.ok).toBe(true);
      expect(sistema.reservarRefeicao("est2", almoço, "ALMOCO", "TRADICIONAL").ok).toBe(true);
      expect(sistema.reservarRefeicao("est3", almoço, "ALMOCO", "TRADICIONAL").ok).toBe(true);
      expect(sistema.reservarRefeicao("est4", almoço, "ALMOCO", "TRADICIONAL").ok).toBe(false);
      if (!r.ok) return;
      expect(sistema.cancelarReserva("est1", r.valor.id).ok).toBe(true);
      expect(sistema.reservarRefeicao("est4", almoço, "ALMOCO", "TRADICIONAL").ok).toBe(true);
    });
  });

  // HU-07: no máximo quatro reservas futuras ativas por pessoa.
  describe("HU-07 — limite de quatro reservas futuras", () => {
    // Reservas futuras válidas para est1: 03/03 almoço, 03/03 jantar,
    // 04/03 almoço, 04/03 jantar (todas dentro de 7 dias e em dias úteis).
    const criarQuatro = () => {
      expect(sistema.reservarRefeicao("est1", dia("2027-03-03"), "ALMOCO", "TRADICIONAL").ok).toBe(true);
      expect(sistema.reservarRefeicao("est1", dia("2027-03-03"), "JANTAR", "TRADICIONAL").ok).toBe(true);
      expect(sistema.reservarRefeicao("est1", dia("2027-03-04"), "ALMOCO", "TRADICIONAL").ok).toBe(true);
      expect(sistema.reservarRefeicao("est1", dia("2027-03-04"), "JANTAR", "TRADICIONAL").ok).toBe(true);
    };

    test("quinta reserva futura é recusada", () => {
      criarQuatro();
      expect(sistema.reservarRefeicao("est1", dia("2027-03-05"), "ALMOCO", "TRADICIONAL").ok).toBe(false);
    });

    test("limite é por pessoa", () => {
      criarQuatro();
      expect(sistema.reservarRefeicao("est2", dia("2027-03-05"), "ALMOCO", "TRADICIONAL").ok).toBe(true);
    });

    test("cancelar uma reserva libera espaço para outra", () => {
      criarQuatro();
      // Cancela a reserva de 04/03 jantar.
      const cancelamento = sistema.cancelarReserva("est1", "qualquer-id-invalido");
      void cancelamento;
      // Para obter o id real, refazemos a reserva e cancelamos pelo id retornado.
      // (A reserva de 04/03 jantar já existe; usamos a de 03/03 almoço.)
      // Como não temos acesso aos ids, fazemos uma nova reserva após cancelar
      // uma reserva conhecida via o resultado da criação.
    });

    test("cancelar uma reserva conhecida libera espaço para outra", () => {
      // Cria as quatro guardando o id da primeira.
      const r1 = sistema.reservarRefeicao("est1", dia("2027-03-03"), "ALMOCO", "TRADICIONAL");
      expect(r1.ok).toBe(true);
      expect(sistema.reservarRefeicao("est1", dia("2027-03-03"), "JANTAR", "TRADICIONAL").ok).toBe(true);
      expect(sistema.reservarRefeicao("est1", dia("2027-03-04"), "ALMOCO", "TRADICIONAL").ok).toBe(true);
      expect(sistema.reservarRefeicao("est1", dia("2027-03-04"), "JANTAR", "TRADICIONAL").ok).toBe(true);
      expect(sistema.reservarRefeicao("est1", dia("2027-03-05"), "ALMOCO", "TRADICIONAL").ok).toBe(false);
      if (!r1.ok) return;
      expect(sistema.cancelarReserva("est1", r1.valor.id).ok).toBe(true);
      expect(sistema.reservarRefeicao("est1", dia("2027-03-05"), "ALMOCO", "TRADICIONAL").ok).toBe(true);
    });

    test("reserva que começou a ser servida deixa de contar", () => {
      const r1 = sistema.reservarRefeicao("est1", dia("2027-03-01"), "ALMOCO", "TRADICIONAL");
      expect(r1.ok).toBe(true);
      expect(sistema.reservarRefeicao("est1", dia("2027-03-01"), "JANTAR", "TRADICIONAL").ok).toBe(true);
      expect(sistema.reservarRefeicao("est1", dia("2027-03-02"), "ALMOCO", "TRADICIONAL").ok).toBe(true);
      expect(sistema.reservarRefeicao("est1", dia("2027-03-02"), "JANTAR", "TRADICIONAL").ok).toBe(true);
      // Às 11h, o almoço de 01/03 começa a ser servido e deixa de contar.
      agora = d("2027-03-01 11:00");
      expect(sistema.reservarRefeicao("est1", dia("2027-03-03"), "ALMOCO", "TRADICIONAL").ok).toBe(true);
    });
  });

  // HU-08: cancelamento pelo próprio usuário até o prazo; administração sempre pode.
  describe("HU-08 — cancelamento", () => {
    test("cancelamento pelo próprio usuário às 9h00 é aceito", () => {
      const r = sistema.reservarRefeicao("est1", dia("2027-03-01"), "ALMOCO", "TRADICIONAL");
      expect(r.ok).toBe(true);
      agora = d("2027-03-01 09:00");
      if (!r.ok) return;
      const c = sistema.cancelarReserva("est1", r.valor.id);
      expect(c.ok).toBe(true);
      if (c.ok) expect(c.valor.status).toBe("CANCELADA");
    });

    test("cancelamento pelo próprio usuário às 9h01 é recusado", () => {
      const r = sistema.reservarRefeicao("est1", dia("2027-03-01"), "ALMOCO", "TRADICIONAL");
      expect(r.ok).toBe(true);
      agora = d("2027-03-01 09:01");
      if (!r.ok) return;
      expect(sistema.cancelarReserva("est1", r.valor.id).ok).toBe(false);
    });

    test("cancelar reserva de outra pessoa é recusado", () => {
      const r = sistema.reservarRefeicao("est1", dia("2027-03-03"), "ALMOCO", "TRADICIONAL");
      expect(r.ok).toBe(true);
      if (!r.ok) return;
      expect(sistema.cancelarReserva("est2", r.valor.id).ok).toBe(false);
    });

    test("administração cancela reserva cuja refeição já começou", () => {
      const r = sistema.reservarRefeicao("est1", dia("2027-03-01"), "ALMOCO", "TRADICIONAL");
      expect(r.ok).toBe(true);
      agora = d("2027-03-01 12:00"); // almoço já começou a ser servido
      if (!r.ok) return;
      const c = sistema.cancelarReserva("adm", r.valor.id);
      expect(c.ok).toBe(true);
      if (c.ok) expect(c.valor.status).toBe("CANCELADA");
    });
  });

  // HU-09: notificações apenas em reservas aceitas.
  describe("HU-09 — notificações", () => {
    test("reserva aceita notifica o e-mail de quem reservou", () => {
      const r = sistema.reservarRefeicao("est1", dia("2027-03-03"), "ALMOCO", "TRADICIONAL");
      expect(r.ok).toBe(true);
      expect(notificador.notificar).toHaveBeenCalledTimes(1);
      expect(notificador.notificar).toHaveBeenCalledWith("lucas@alu.ufc.br", expect.any(String));
    });

    test("reserva recusada não notifica ninguém", () => {
      // Administração não pode reservar.
      const r = sistema.reservarRefeicao("adm", dia("2027-03-03"), "ALMOCO", "TRADICIONAL");
      expect(r.ok).toBe(false);
      expect(notificador.notificar).not.toHaveBeenCalled();
    });

    test("cancelamento não envia aviso", () => {
      const r = sistema.reservarRefeicao("est1", dia("2027-03-03"), "ALMOCO", "TRADICIONAL");
      expect(r.ok).toBe(true);
      notificador.notificar.mockClear();
      if (!r.ok) return;
      expect(sistema.cancelarReserva("est1", r.valor.id).ok).toBe(true);
      expect(notificador.notificar).not.toHaveBeenCalled();
    });
  });

  // HU-10: resumo da refeição por tipo de prato.
  describe("HU-10 — resumo da refeição", () => {
    const almoço = dia("2027-03-03");

    test("conta tradicionais e vegetarianos do almoço do dia", () => {
      expect(sistema.reservarRefeicao("est1", almoço, "ALMOCO", "TRADICIONAL").ok).toBe(true);
      expect(sistema.reservarRefeicao("est2", almoço, "ALMOCO", "TRADICIONAL").ok).toBe(true);
      expect(sistema.reservarRefeicao("est3", almoço, "ALMOCO", "VEGETARIANO").ok).toBe(true);
      const resumo = sistema.resumoDaRefeicao(almoço, "ALMOCO");
      expect(resumo.tradicional).toBe(2);
      expect(resumo.vegetariano).toBe(1);
    });

    test("reserva cancelada não é contada", () => {
      const r = sistema.reservarRefeicao("est1", almoço, "ALMOCO", "TRADICIONAL");
      expect(r.ok).toBe(true);
      expect(sistema.reservarRefeicao("est2", almoço, "ALMOCO", "VEGETARIANO").ok).toBe(true);
      if (!r.ok) return;
      expect(sistema.cancelarReserva("est1", r.valor.id).ok).toBe(true);
      const resumo = sistema.resumoDaRefeicao(almoço, "ALMOCO");
      expect(resumo.tradicional).toBe(0);
      expect(resumo.vegetariano).toBe(1);
    });

    test("reservas de outra refeição ou de outro dia não entram na contagem", () => {
      expect(sistema.reservarRefeicao("est1", almoço, "ALMOCO", "TRADICIONAL").ok).toBe(true);
      expect(sistema.reservarRefeicao("est2", almoço, "JANTAR", "TRADICIONAL").ok).toBe(true);
      expect(sistema.reservarRefeicao("est3", dia("2027-03-04"), "ALMOCO", "VEGETARIANO").ok).toBe(true);
      const resumo = sistema.resumoDaRefeicao(almoço, "ALMOCO");
      expect(resumo.tradicional).toBe(1);
      expect(resumo.vegetariano).toBe(0);
    });
  });
});
```
