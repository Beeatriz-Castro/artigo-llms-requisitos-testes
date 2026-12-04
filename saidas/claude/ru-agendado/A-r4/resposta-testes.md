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
// Datas usadas nos testes
// ---------------------------------------------------------------------------
const SEG = "2027-03-01"; // hoje
const TER = "2027-03-02";
const QUA = "2027-03-03";
const QUI = "2027-03-04";
const SEX = "2027-03-05";
const SAB = "2027-03-06";
const DOM = "2027-03-07";
const TER_SEGUINTE = "2027-03-09"; // além do limite de 7 dias

describe("RU Agendado", () => {
  // -------------------------------------------------------------------------
  describe("HU01 – Reservar refeição", () => {
    test("estudante dentro do prazo e com vaga consegue reservar", () => {
      const r = sistema.reservarRefeicao("est1", dia(TER), "ALMOCO", "TRADICIONAL");
      expect(r.ok).toBe(true);
      if (r.ok) {
        expect(r.valor.usuarioId).toBe("est1");
        expect(r.valor.refeicao).toBe("ALMOCO");
        expect(r.valor.prato).toBe("TRADICIONAL");
        expect(r.valor.status).toBe("ATIVA");
        expect(r.valor.data.getFullYear()).toBe(2027);
        expect(r.valor.data.getMonth()).toBe(2);
        expect(r.valor.data.getDate()).toBe(2);
      }
    });

    test("é possível reservar o prato vegetariano", () => {
      const r = sistema.reservarRefeicao("est1", dia(QUA), "JANTAR", "VEGETARIANO");
      expect(r.ok).toBe(true);
      if (r.ok) expect(r.valor.prato).toBe("VEGETARIANO");
    });

    test("reservas diferentes recebem ids diferentes", () => {
      const r1 = sistema.reservarRefeicao("est1", dia(TER), "ALMOCO", "TRADICIONAL");
      const r2 = sistema.reservarRefeicao("est2", dia(TER), "ALMOCO", "TRADICIONAL");
      expect(r1.ok).toBe(true);
      expect(r2.ok).toBe(true);
      if (r1.ok && r2.ok) expect(r1.valor.id).not.toBe(r2.valor.id);
    });

    test("o horário informado na data é ignorado (só o dia importa)", () => {
      const r1 = sistema.reservarRefeicao("est1", d(`${TER} 14:30`), "ALMOCO", "TRADICIONAL");
      expect(r1.ok).toBe(true);
      // mesmo dia, outro horário: deve ser tratado como duplicada
      const r2 = sistema.reservarRefeicao("est1", dia(TER), "ALMOCO", "VEGETARIANO");
      expect(r2.ok).toBe(false);
    });

    test("domingo: almoço é recusado", () => {
      const r = sistema.reservarRefeicao("est1", dia(DOM), "ALMOCO", "TRADICIONAL");
      expect(r.ok).toBe(false);
    });

    test("domingo: jantar é recusado", () => {
      const r = sistema.reservarRefeicao("est1", dia(DOM), "JANTAR", "TRADICIONAL");
      expect(r.ok).toBe(false);
    });

    test("sábado: jantar é recusado", () => {
      const r = sistema.reservarRefeicao("est1", dia(SAB), "JANTAR", "TRADICIONAL");
      expect(r.ok).toBe(false);
    });

    test("sábado: almoço é aceito para estudante", () => {
      const r = sistema.reservarRefeicao("est1", dia(SAB), "ALMOCO", "TRADICIONAL");
      expect(r.ok).toBe(true);
    });

    test("usuário inexistente não consegue reservar", () => {
      const r = sistema.reservarRefeicao("ninguem", dia(TER), "ALMOCO", "TRADICIONAL");
      expect(r.ok).toBe(false);
    });

    test("administração não faz reserva de refeição", () => {
      const r = sistema.reservarRefeicao("adm", dia(TER), "ALMOCO", "TRADICIONAL");
      expect(r.ok).toBe(false);
    });
  });

  // -------------------------------------------------------------------------
  describe("HU02 – Prazo de reserva", () => {
    test("almoço de hoje antes das 9h é aceito", () => {
      agora = d(`${SEG} 08:59`);
      const r = sistema.reservarRefeicao("est1", dia(SEG), "ALMOCO", "TRADICIONAL");
      expect(r.ok).toBe(true);
    });

    test("almoço de hoje depois das 9h é recusado", () => {
      agora = d(`${SEG} 09:01`);
      const r = sistema.reservarRefeicao("est1", dia(SEG), "ALMOCO", "TRADICIONAL");
      expect(r.ok).toBe(false);
    });

    test("jantar de hoje antes das 15h é aceito (mesmo depois das 9h)", () => {
      agora = d(`${SEG} 14:59`);
      const r = sistema.reservarRefeicao("est1", dia(SEG), "JANTAR", "TRADICIONAL");
      expect(r.ok).toBe(true);
    });

    test("jantar de hoje depois das 15h é recusado", () => {
      agora = d(`${SEG} 15:01`);
      const r = sistema.reservarRefeicao("est1", dia(SEG), "JANTAR", "TRADICIONAL");
      expect(r.ok).toBe(false);
    });

    test("almoço de amanhã pode ser reservado hoje depois das 9h", () => {
      agora = d(`${SEG} 16:00`);
      const r = sistema.reservarRefeicao("est1", dia(TER), "ALMOCO", "TRADICIONAL");
      expect(r.ok).toBe(true);
    });

    test("refeição de dia passado é recusada", () => {
      agora = d(`${QUA} 08:00`);
      const r = sistema.reservarRefeicao("est1", dia(TER), "ALMOCO", "TRADICIONAL");
      expect(r.ok).toBe(false);
    });

    test("refeição dentro da semana (sexta) é aceita", () => {
      const r = sistema.reservarRefeicao("est1", dia(SEX), "ALMOCO", "TRADICIONAL");
      expect(r.ok).toBe(true);
    });

    test("refeição posterior à segunda seguinte é recusada", () => {
      const r = sistema.reservarRefeicao("est1", dia(TER_SEGUINTE), "ALMOCO", "TRADICIONAL");
      expect(r.ok).toBe(false);
    });
  });

  // -------------------------------------------------------------------------
  describe("HU03 – Restrições por perfil", () => {
    test("servidor reserva almoço em dia de semana", () => {
      const r = sistema.reservarRefeicao("srv1", dia(TER), "ALMOCO", "TRADICIONAL");
      expect(r.ok).toBe(true);
    });

    test("servidor não pode reservar jantar", () => {
      const r = sistema.reservarRefeicao("srv1", dia(TER), "JANTAR", "TRADICIONAL");
      expect(r.ok).toBe(false);
    });

    test("servidor não pode reservar almoço de sábado", () => {
      const r = sistema.reservarRefeicao("srv1", dia(SAB), "ALMOCO", "TRADICIONAL");
      expect(r.ok).toBe(false);
    });

    test("estudante pode reservar jantar", () => {
      const r = sistema.reservarRefeicao("est1", dia(TER), "JANTAR", "VEGETARIANO");
      expect(r.ok).toBe(true);
    });

    test("estudante pode reservar almoço de sábado", () => {
      const r = sistema.reservarRefeicao("est1", dia(SAB), "ALMOCO", "VEGETARIANO");
      expect(r.ok).toBe(true);
    });
  });

  // -------------------------------------------------------------------------
  describe("HU04 – Reservas duplicadas", () => {
    test("segundo almoço no mesmo dia é recusado (mesmo prato)", () => {
      expect(sistema.reservarRefeicao("est1", dia(TER), "ALMOCO", "TRADICIONAL").ok).toBe(true);
      expect(sistema.reservarRefeicao("est1", dia(TER), "ALMOCO", "TRADICIONAL").ok).toBe(false);
    });

    test("segundo almoço no mesmo dia é recusado (prato diferente)", () => {
      expect(sistema.reservarRefeicao("est1", dia(TER), "ALMOCO", "TRADICIONAL").ok).toBe(true);
      expect(sistema.reservarRefeicao("est1", dia(TER), "ALMOCO", "VEGETARIANO").ok).toBe(false);
    });

    test("estudante pode reservar almoço e jantar do mesmo dia", () => {
      expect(sistema.reservarRefeicao("est1", dia(TER), "ALMOCO", "TRADICIONAL").ok).toBe(true);
      expect(sistema.reservarRefeicao("est1", dia(TER), "JANTAR", "TRADICIONAL").ok).toBe(true);
    });

    test("pessoas diferentes podem reservar a mesma refeição", () => {
      expect(sistema.reservarRefeicao("est1", dia(TER), "ALMOCO", "TRADICIONAL").ok).toBe(true);
      expect(sistema.reservarRefeicao("est2", dia(TER), "ALMOCO", "TRADICIONAL").ok).toBe(true);
    });

    test("depois de cancelar, o usuário pode reservar de novo a mesma refeição", () => {
      const r = sistema.reservarRefeicao("est1", dia(TER), "ALMOCO", "TRADICIONAL");
      expect(r.ok).toBe(true);
      if (!r.ok) return;
      expect(sistema.cancelarReserva("est1", r.valor.id).ok).toBe(true);
      expect(sistema.reservarRefeicao("est1", dia(TER), "ALMOCO", "VEGETARIANO").ok).toBe(true);
    });
  });

  // -------------------------------------------------------------------------
  describe("HU05 – Vagas por refeição", () => {
    test("almoço aceita até o limite de vagas e recusa a seguinte", () => {
      expect(sistema.reservarRefeicao("est1", dia(TER), "ALMOCO", "TRADICIONAL").ok).toBe(true);
      expect(sistema.reservarRefeicao("est2", dia(TER), "ALMOCO", "VEGETARIANO").ok).toBe(true);
      expect(sistema.reservarRefeicao("est3", dia(TER), "ALMOCO", "TRADICIONAL").ok).toBe(true);
      expect(sistema.reservarRefeicao("est4", dia(TER), "ALMOCO", "TRADICIONAL").ok).toBe(false);
    });

    test("jantar aceita até o limite de vagas e recusa a seguinte", () => {
      expect(sistema.reservarRefeicao("est1", dia(TER), "JANTAR", "TRADICIONAL").ok).toBe(true);
      expect(sistema.reservarRefeicao("est2", dia(TER), "JANTAR", "VEGETARIANO").ok).toBe(true);
      expect(sistema.reservarRefeicao("est3", dia(TER), "JANTAR", "TRADICIONAL").ok).toBe(false);
    });

    test("as vagas são contadas separadamente por dia e por refeição", () => {
      expect(sistema.reservarRefeicao("est1", dia(TER), "JANTAR", "TRADICIONAL").ok).toBe(true);
      expect(sistema.reservarRefeicao("est2", dia(TER), "JANTAR", "TRADICIONAL").ok).toBe(true);
      // jantar de terça lotado; almoço de terça e jantar de quarta seguem livres
      expect(sistema.reservarRefeicao("est3", dia(TER), "ALMOCO", "TRADICIONAL").ok).toBe(true);
      expect(sistema.reservarRefeicao("est3", dia(QUA), "JANTAR", "TRADICIONAL").ok).toBe(true);
    });

    test("cancelamento libera a vaga", () => {
      const r1 = sistema.reservarRefeicao("est1", dia(TER), "JANTAR", "TRADICIONAL");
      expect(r1.ok).toBe(true);
      expect(sistema.reservarRefeicao("est2", dia(TER), "JANTAR", "TRADICIONAL").ok).toBe(true);
      expect(sistema.reservarRefeicao("est3", dia(TER), "JANTAR", "TRADICIONAL").ok).toBe(false);
      if (!r1.ok) return;
      expect(sistema.cancelarReserva("est1", r1.valor.id).ok).toBe(true);
      expect(sistema.reservarRefeicao("est3", dia(TER), "JANTAR", "TRADICIONAL").ok).toBe(true);
    });

    test("reserva recusada não ocupa vaga", () => {
      // duplicada recusada não deve consumir vaga
      expect(sistema.reservarRefeicao("est1", dia(TER), "JANTAR", "TRADICIONAL").ok).toBe(true);
      expect(sistema.reservarRefeicao("est1", dia(TER), "JANTAR", "TRADICIONAL").ok).toBe(false);
      expect(sistema.reservarRefeicao("est2", dia(TER), "JANTAR", "TRADICIONAL").ok).toBe(true);
    });
  });

  // -------------------------------------------------------------------------
  describe("HU06 – Limite de 4 reservas futuras", () => {
    const fazerQuatro = () => {
      const ids: string[] = [];
      const pedidos: [string, "ALMOCO" | "JANTAR"][] = [
        [SEG, "ALMOCO"],
        [SEG, "JANTAR"],
        [TER, "ALMOCO"],
        [TER, "JANTAR"],
      ];
      for (const [data, refeicao] of pedidos) {
        const r = sistema.reservarRefeicao("est1", dia(data), refeicao, "TRADICIONAL");
        expect(r.ok).toBe(true);
        if (r.ok) ids.push(r.valor.id);
      }
      return ids;
    };

    test("a 5ª reserva futura é recusada", () => {
      fazerQuatro();
      const r = sistema.reservarRefeicao("est1", dia(QUI), "ALMOCO", "TRADICIONAL");
      expect(r.ok).toBe(false);
    });

    test("o limite é por pessoa: outro usuário continua podendo reservar", () => {
      fazerQuatro();
      const r = sistema.reservarRefeicao("est2", dia(QUI), "ALMOCO", "TRADICIONAL");
      expect(r.ok).toBe(true);
    });

    test("quando o almoço reservado começa a ser servido (11h), libera nova reserva", () => {
      fazerQuatro();
      agora = d(`${SEG} 11:30`);
      const r = sistema.reservarRefeicao("est1", dia(QUI), "ALMOCO", "TRADICIONAL");
      expect(r.ok).toBe(true);
    });

    test("antes do almoço começar a ser servido, o limite ainda vale", () => {
      fazerQuatro();
      agora = d(`${SEG} 10:30`);
      const r = sistema.reservarRefeicao("est1", dia(QUI), "ALMOCO", "TRADICIONAL");
      expect(r.ok).toBe(false);
    });

    test("cancelar uma reserva libera nova reserva", () => {
      const ids = fazerQuatro();
      expect(sistema.cancelarReserva("est1", ids[3]).ok).toBe(true);
      const r = sistema.reservarRefeicao("est1", dia(QUI), "ALMOCO", "TRADICIONAL");
      expect(r.ok).toBe(true);
    });
  });

  // -------------------------------------------------------------------------
  describe("HU07 – Cancelar a própria reserva", () => {
    test("almoço cancelado até as 9h do dia: reserva fica CANCELADA", () => {
      const r = sistema.reservarRefeicao("est1", dia(TER), "ALMOCO", "TRADICIONAL");
      expect(r.ok).toBe(true);
      if (!r.ok) return;
      agora = d(`${TER} 08:30`);
      const c = sistema.cancelarReserva("est1", r.valor.id);
      expect(c.ok).toBe(true);
      if (c.ok) {
        expect(c.valor.id).toBe(r.valor.id);
        expect(c.valor.status).toBe("CANCELADA");
      }
    });

    test("almoço cancelado até as 9h libera a vaga", () => {
      const r1 = sistema.reservarRefeicao("est1", dia(TER), "ALMOCO", "TRADICIONAL");
      sistema.reservarRefeicao("est2", dia(TER), "ALMOCO", "TRADICIONAL");
      sistema.reservarRefeicao("est3", dia(TER), "ALMOCO", "TRADICIONAL");
      expect(r1.ok).toBe(true);
      if (!r1.ok) return;
      agora = d(`${TER} 08:59`);
      expect(sistema.cancelarReserva("est1", r1.valor.id).ok).toBe(true);
      expect(sistema.reservarRefeicao("est4", dia(TER), "ALMOCO", "TRADICIONAL").ok).toBe(true);
    });

    test("almoço não pode ser cancelado depois das 9h do dia", () => {
      const r = sistema.reservarRefeicao("est1", dia(TER), "ALMOCO", "TRADICIONAL");
      expect(r.ok).toBe(true);
      if (!r.ok) return;
      agora = d(`${TER} 09:01`);
      expect(sistema.cancelarReserva("est1", r.valor.id).ok).toBe(false);
    });

    test("jantar pode ser cancelado antes das 15h do dia", () => {
      const r = sistema.reservarRefeicao("est1", dia(TER), "JANTAR", "TRADICIONAL");
      expect(r.ok).toBe(true);
      if (!r.ok) return;
      agora = d(`${TER} 14:59`);
      expect(sistema.cancelarReserva("est1", r.valor.id).ok).toBe(true);
    });

    test("jantar não pode ser cancelado depois das 15h do dia", () => {
      const r = sistema.reservarRefeicao("est1", dia(TER), "JANTAR", "TRADICIONAL");
      expect(r.ok).toBe(true);
      if (!r.ok) return;
      agora = d(`${TER} 15:01`);
      expect(sistema.cancelarReserva("est1", r.valor.id).ok).toBe(false);
    });

    test("usuário não pode cancelar a reserva de outra pessoa", () => {
      const r = sistema.reservarRefeicao("est1", dia(TER), "ALMOCO", "TRADICIONAL");
      expect(r.ok).toBe(true);
      if (!r.ok) return;
      expect(sistema.cancelarReserva("est2", r.valor.id).ok).toBe(false);
      // a reserva continua ativa: o dono ainda consegue cancelar
      expect(sistema.cancelarReserva("est1", r.valor.id).ok).toBe(true);
    });

    test("cancelar reserva inexistente falha", () => {
      expect(sistema.cancelarReserva("est1", "nao-existe").ok).toBe(false);
    });

    test("cancelar duas vezes a mesma reserva falha na segunda", () => {
      const r = sistema.reservarRefeicao("est1", dia(TER), "ALMOCO", "TRADICIONAL");
      expect(r.ok).toBe(true);
      if (!r.ok) return;
      expect(sistema.cancelarReserva("est1", r.valor.id).ok).toBe(true);
      expect(sistema.cancelarReserva("est1", r.valor.id).ok).toBe(false);
    });
  });

  // -------------------------------------------------------------------------
  describe("HU09 – Confirmação por e-mail", () => {
    test("reserva concluída envia notificação para o e-mail do usuário", () => {
      const r = sistema.reservarRefeicao("est1", dia(TER), "ALMOCO", "VEGETARIANO");
      expect(r.ok).toBe(true);
      expect(notificador.notificar).toHaveBeenCalledTimes(1);
      expect(notificador.notificar.mock.calls[0][0]).toBe("lucas@alu.ufc.br");
      expect(typeof notificador.notificar.mock.calls[0][1]).toBe("string");
    });

    test("e-mail vai para o usuário correto (servidor)", () => {
      expect(sistema.reservarRefeicao("srv1", dia(QUA), "ALMOCO", "TRADICIONAL").ok).toBe(true);
      expect(notificador.notificar).toHaveBeenCalledWith("marcos@ufc.br", expect.any(String));
    });

    test("reserva recusada não envia confirmação", () => {
      const r = sistema.reservarRefeicao("est1", dia(DOM), "ALMOCO", "TRADICIONAL");
      expect(r.ok).toBe(false);
      expect(notificador.notificar).not.toHaveBeenCalled();
    });
  });

  // -------------------------------------------------------------------------
  describe("HU11 – Quantidade de pratos por refeição", () => {
    test("refeição sem reservas tem zero pratos", () => {
      expect(sistema.resumoDaRefeicao(dia(TER), "ALMOCO")).toEqual({
        tradicional: 0,
        vegetariano: 0,
      });
    });

    test("conta pratos tradicionais e vegetarianos separadamente", () => {
      sistema.reservarRefeicao("est1", dia(TER), "ALMOCO", "TRADICIONAL");
      sistema.reservarRefeicao("est2", dia(TER), "ALMOCO", "VEGETARIANO");
      sistema.reservarRefeicao("srv1", dia(TER), "ALMOCO", "TRADICIONAL");
      expect(sistema.resumoDaRefeicao(dia(TER), "ALMOCO")).toEqual({
        tradicional: 2,
        vegetariano: 1,
      });
    });

    test("o resumo é separado por refeição e por dia", () => {
      sistema.reservarRefeicao("est1", dia(TER), "ALMOCO", "TRADICIONAL");
      sistema.reservarRefeicao("est1", dia(TER), "JANTAR", "VEGETARIANO");
      sistema.reservarRefeicao("est2", dia(QUA), "ALMOCO", "VEGETARIANO");
      expect(sistema.resumoDaRefeicao(dia(TER), "ALMOCO")).toEqual({ tradicional: 1, vegetariano: 0 });
      expect(sistema.resumoDaRefeicao(dia(TER), "JANTAR")).toEqual({ tradicional: 0, vegetariano: 1 });
      expect(sistema.resumoDaRefeicao(dia(QUA), "ALMOCO")).toEqual({ tradicional: 0, vegetariano: 1 });
    });

    test("reservas canceladas não entram no resumo", () => {
      const r = sistema.reservarRefeicao("est1", dia(TER), "ALMOCO", "TRADICIONAL");
      sistema.reservarRefeicao("est2", dia(TER), "ALMOCO", "TRADICIONAL");
      expect(r.ok).toBe(true);
      if (!r.ok) return;
      sistema.cancelarReserva("est1", r.valor.id);
      expect(sistema.resumoDaRefeicao(dia(TER), "ALMOCO")).toEqual({
        tradicional: 1,
        vegetariano: 0,
      });
    });

    test("reservas recusadas não entram no resumo", () => {
      sistema.reservarRefeicao("srv1", dia(TER), "JANTAR", "TRADICIONAL"); // recusada
      expect(sistema.resumoDaRefeicao(dia(TER), "JANTAR")).toEqual({
        tradicional: 0,
        vegetariano: 0,
      });
    });

    test("o horário da data consultada é ignorado", () => {
      sistema.reservarRefeicao("est1", dia(TER), "ALMOCO", "VEGETARIANO");
      expect(sistema.resumoDaRefeicao(d(`${TER} 18:00`), "ALMOCO")).toEqual({
        tradicional: 0,
        vegetariano: 1,
      });
    });
  });
});
```
