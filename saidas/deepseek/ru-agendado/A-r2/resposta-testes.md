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
  // HU01 — Reserva de refeição pelo aluno
  describe("HU01 — Reserva de refeição pelo aluno", () => {
    test("aluno reserva almoço com prato tradicional com sucesso", () => {
      const r = sistema.reservarRefeicao("est1", dia("2027-03-03"), "ALMOCO", "TRADICIONAL");
      expect(r.ok).toBe(true);
      if (r.ok) {
        expect(r.valor.usuarioId).toBe("est1");
        expect(r.valor.refeicao).toBe("ALMOCO");
        expect(r.valor.prato).toBe("TRADICIONAL");
        expect(r.valor.status).toBe("ATIVA");
      }
    });

    test("aluno reserva jantar com prato vegetariano com sucesso", () => {
      const r = sistema.reservarRefeicao("est1", dia("2027-03-03"), "JANTAR", "VEGETARIANO");
      expect(r.ok).toBe(true);
    });

    test("aluno não pode reservar a mesma refeição do mesmo dia duas vezes", () => {
      const r1 = sistema.reservarRefeicao("est1", dia("2027-03-03"), "ALMOCO", "TRADICIONAL");
      expect(r1.ok).toBe(true);
      const r2 = sistema.reservarRefeicao("est1", dia("2027-03-03"), "ALMOCO", "VEGETARIANO");
      expect(r2.ok).toBe(false);
    });

    test("aluno pode reservar almoço e jantar do mesmo dia", () => {
      const r1 = sistema.reservarRefeicao("est1", dia("2027-03-03"), "ALMOCO", "TRADICIONAL");
      expect(r1.ok).toBe(true);
      const r2 = sistema.reservarRefeicao("est1", dia("2027-03-03"), "JANTAR", "TRADICIONAL");
      expect(r2.ok).toBe(true);
    });
  });

  // HU02 — Reserva pelo servidor
  describe("HU02 — Reserva pelo servidor", () => {
    test("servidor reserva almoço com sucesso", () => {
      const r = sistema.reservarRefeicao("srv1", dia("2027-03-03"), "ALMOCO", "TRADICIONAL");
      expect(r.ok).toBe(true);
    });

    test("servidor não pode reservar jantar", () => {
      const r = sistema.reservarRefeicao("srv1", dia("2027-03-03"), "JANTAR", "TRADICIONAL");
      expect(r.ok).toBe(false);
    });

    test("servidor não pode reservar almoço no sábado", () => {
      // 6 de março de 2027 é sábado
      const r = sistema.reservarRefeicao("srv1", dia("2027-03-06"), "ALMOCO", "TRADICIONAL");
      expect(r.ok).toBe(false);
    });
  });

  // HU03 — Reserva pelo aluno no sábado
  describe("HU03 — Reserva pelo aluno no sábado", () => {
    test("aluno pode reservar almoço no sábado", () => {
      const r = sistema.reservarRefeicao("est1", dia("2027-03-06"), "ALMOCO", "TRADICIONAL");
      expect(r.ok).toBe(true);
    });
  });

  // HU04 — Respeito aos prazos de reserva
  describe("HU04 — Respeito aos prazos de reserva", () => {
    test("não aceita reserva de almoço do mesmo dia após as 9h", () => {
      agora = d("2027-03-01 09:01");
      const r = sistema.reservarRefeicao("est1", dia("2027-03-01"), "ALMOCO", "TRADICIONAL");
      expect(r.ok).toBe(false);
    });

    test("aceita reserva de almoço do mesmo dia antes das 9h", () => {
      agora = d("2027-03-01 08:59");
      const r = sistema.reservarRefeicao("est1", dia("2027-03-01"), "ALMOCO", "TRADICIONAL");
      expect(r.ok).toBe(true);
    });

    test("não aceita reserva de jantar do mesmo dia após as 15h", () => {
      agora = d("2027-03-01 15:01");
      const r = sistema.reservarRefeicao("est1", dia("2027-03-01"), "JANTAR", "TRADICIONAL");
      expect(r.ok).toBe(false);
    });

    test("aceita reserva de jantar do mesmo dia antes das 15h", () => {
      agora = d("2027-03-01 14:59");
      const r = sistema.reservarRefeicao("est1", dia("2027-03-01"), "JANTAR", "TRADICIONAL");
      expect(r.ok).toBe(true);
    });

    test("não permite reserva para data além da próxima segunda (mais de 7 dias)", () => {
      // 1º de março de 2027 é segunda-feira; 9 de março está além da próxima segunda (8 de março)
      const r = sistema.reservarRefeicao("est1", dia("2027-03-09"), "ALMOCO", "TRADICIONAL");
      expect(r.ok).toBe(false);
    });

    test("permite reserva para a próxima segunda (7 dias)", () => {
      const r = sistema.reservarRefeicao("est1", dia("2027-03-08"), "ALMOCO", "TRADICIONAL");
      expect(r.ok).toBe(true);
    });
  });

  // HU05 — Limite de refeições futuras reservadas
  describe("HU05 — Limite de refeições futuras reservadas", () => {
    test("bloqueia quinta reserva futura", () => {
      // 4 reservas futuras: almoço e jantar de 2 dias distintos
      expect(sistema.reservarRefeicao("est1", dia("2027-03-02"), "ALMOCO", "TRADICIONAL").ok).toBe(true);
      expect(sistema.reservarRefeicao("est1", dia("2027-03-02"), "JANTAR", "TRADICIONAL").ok).toBe(true);
      expect(sistema.reservarRefeicao("est1", dia("2027-03-03"), "ALMOCO", "TRADICIONAL").ok).toBe(true);
      expect(sistema.reservarRefeicao("est1", dia("2027-03-03"), "JANTAR", "TRADICIONAL").ok).toBe(true);
      // quinta reserva deve ser bloqueada
      const r = sistema.reservarRefeicao("est1", dia("2027-03-04"), "ALMOCO", "TRADICIONAL");
      expect(r.ok).toBe(false);
    });

    test("cancelar uma reserva futura libera vaga para nova reserva", () => {
      const r1 = sistema.reservarRefeicao("est1", dia("2027-03-02"), "ALMOCO", "TRADICIONAL");
      expect(r1.ok).toBe(true);
      expect(sistema.reservarRefeicao("est1", dia("2027-03-02"), "JANTAR", "TRADICIONAL").ok).toBe(true);
      expect(sistema.reservarRefeicao("est1", dia("2027-03-03"), "ALMOCO", "TRADICIONAL").ok).toBe(true);
      expect(sistema.reservarRefeicao("est1", dia("2027-03-03"), "JANTAR", "TRADICIONAL").ok).toBe(true);
      expect(sistema.reservarRefeicao("est1", dia("2027-03-04"), "ALMOCO", "TRADICIONAL").ok).toBe(false);
      // cancela uma reserva
      const reservaId = r1.ok ? r1.valor.id : "";
      expect(sistema.cancelarReserva("est1", reservaId).ok).toBe(true);
      // agora pode reservar novamente
      const r2 = sistema.reservarRefeicao("est1", dia("2027-03-04"), "ALMOCO", "TRADICIONAL");
      expect(r2.ok).toBe(true);
    });

    test("reserva que já começou a ser servida não conta no limite de futuras", () => {
      // reserva para o almoço do dia 1 (hoje, 8h — ainda não começou a ser servida)
      expect(sistema.reservarRefeicao("est1", dia("2027-03-01"), "ALMOCO", "TRADICIONAL").ok).toBe(true);
      expect(sistema.reservarRefeicao("est1", dia("2027-03-02"), "ALMOCO", "TRADICIONAL").ok).toBe(true);
      expect(sistema.reservarRefeicao("est1", dia("2027-03-02"), "JANTAR", "TRADICIONAL").ok).toBe(true);
      expect(sistema.reservarRefeicao("est1", dia("2027-03-03"), "ALMOCO", "TRADICIONAL").ok).toBe(true);
      // já são 4 reservas futuras (a do dia 1 ainda não começou); quinta deve falhar
      expect(sistema.reservarRefeicao("est1", dia("2027-03-03"), "JANTAR", "TRADICIONAL").ok).toBe(false);
      // avança o tempo para depois do almoço do dia 1 (a refeição começou a ser servida)
      agora = d("2027-03-01 12:00");
      // agora a reserva do dia 1 não conta mais como futura; deve permitir nova reserva
      const r = sistema.reservarRefeicao("est1", dia("2027-03-03"), "JANTAR", "TRADICIONAL");
      expect(r.ok).toBe(true);
    });
  });

  // HU06 — Cancelamento de reserva pelo usuário
  describe("HU06 — Cancelamento de reserva pelo usuário", () => {
    test("cancela reserva de almoço até as 9h do mesmo dia", () => {
      const r = sistema.reservarRefeicao("est1", dia("2027-03-01"), "ALMOCO", "TRADICIONAL");
      expect(r.ok).toBe(true);
      agora = d("2027-03-01 08:59");
      const reservaId = r.ok ? r.valor.id : "";
      expect(sistema.cancelarReserva("est1", reservaId).ok).toBe(true);
    });

    test("não cancela reserva de almoço após as 9h do mesmo dia", () => {
      const r = sistema.reservarRefeicao("est1", dia("2027-03-01"), "ALMOCO", "TRADICIONAL");
      expect(r.ok).toBe(true);
      agora = d("2027-03-01 09:01");
      const reservaId = r.ok ? r.valor.id : "";
      expect(sistema.cancelarReserva("est1", reservaId).ok).toBe(false);
    });

    test("cancela reserva de jantar até as 15h do mesmo dia", () => {
      const r = sistema.reservarRefeicao("est1", dia("2027-03-01"), "JANTAR", "TRADICIONAL");
      expect(r.ok).toBe(true);
      agora = d("2027-03-01 14:59");
      const reservaId = r.ok ? r.valor.id : "";
      expect(sistema.cancelarReserva("est1", reservaId).ok).toBe(true);
    });

    test("não cancela reserva de jantar após as 15h do mesmo dia", () => {
      const r = sistema.reservarRefeicao("est1", dia("2027-03-01"), "JANTAR", "TRADICIONAL");
      expect(r.ok).toBe(true);
      agora = d("2027-03-01 15:01");
      const reservaId = r.ok ? r.valor.id : "";
      expect(sistema.cancelarReserva("est1", reservaId).ok).toBe(false);
    });

    test("cancelamento libera vaga na refeição", () => {
      // esgota as 3 vagas de almoço do dia 2
      expect(sistema.reservarRefeicao("est1", dia("2027-03-02"), "ALMOCO", "TRADICIONAL").ok).toBe(true);
      expect(sistema.reservarRefeicao("est2", dia("2027-03-02"), "ALMOCO", "TRADICIONAL").ok).toBe(true);
      const r3 = sistema.reservarRefeicao("est3", dia("2027-03-02"), "ALMOCO", "TRADICIONAL");
      expect(r3.ok).toBe(true);
      // vagas esgotadas
      expect(sistema.reservarRefeicao("est4", dia("2027-03-02"), "ALMOCO", "TRADICIONAL").ok).toBe(false);
      // cancela uma reserva
      const reservaId = r3.ok ? r3.valor.id : "";
      expect(sistema.cancelarReserva("est3", reservaId).ok).toBe(true);
      // agora há vaga novamente
      expect(sistema.reservarRefeicao("est4", dia("2027-03-02"), "ALMOCO", "TRADICIONAL").ok).toBe(true);
    });

    test("não pode cancelar reserva de outro usuário", () => {
      const r = sistema.reservarRefeicao("est1", dia("2027-03-02"), "ALMOCO", "TRADICIONAL");
      expect(r.ok).toBe(true);
      const reservaId = r.ok ? r.valor.id : "";
      expect(sistema.cancelarReserva("est2", reservaId).ok).toBe(false);
    });
  });

  // HU07 — Cancelamento pela administração
  describe("HU07 — Cancelamento pela administração", () => {
    test("administração cancela reserva fora do prazo normal", () => {
      const r = sistema.reservarRefeicao("est1", dia("2027-03-01"), "ALMOCO", "TRADICIONAL");
      expect(r.ok).toBe(true);
      agora = d("2027-03-01 09:30"); // fora do prazo
      const reservaId = r.ok ? r.valor.id : "";
      expect(sistema.cancelarReserva("adm", reservaId).ok).toBe(true);
    });

    test("administração cancela reserva de qualquer usuário", () => {
      const r = sistema.reservarRefeicao("est2", dia("2027-03-02"), "JANTAR", "VEGETARIANO");
      expect(r.ok).toBe(true);
      const reservaId = r.ok ? r.valor.id : "";
      expect(sistema.cancelarReserva("adm", reservaId).ok).toBe(true);
    });
  });

  // HU08 — Controle de vagas por refeição
  describe("HU08 — Controle de vagas por refeição", () => {
    test("para de aceitar reservas quando as vagas de almoço se esgotam", () => {
      expect(sistema.reservarRefeicao("est1", dia("2027-03-02"), "ALMOCO", "TRADICIONAL").ok).toBe(true);
      expect(sistema.reservarRefeicao("est2", dia("2027-03-02"), "ALMOCO", "TRADICIONAL").ok).toBe(true);
      expect(sistema.reservarRefeicao("est3", dia("2027-03-02"), "ALMOCO", "TRADICIONAL").ok).toBe(true);
      expect(sistema.reservarRefeicao("est4", dia("2027-03-02"), "ALMOCO", "TRADICIONAL").ok).toBe(false);
    });

    test("para de aceitar reservas quando as vagas de jantar se esgotam", () => {
      expect(sistema.reservarRefeicao("est1", dia("2027-03-02"), "JANTAR", "TRADICIONAL").ok).toBe(true);
      expect(sistema.reservarRefeicao("est2", dia("2027-03-02"), "JANTAR", "VEGETARIANO").ok).toBe(true);
      expect(sistema.reservarRefeicao("est3", dia("2027-03-02"), "JANTAR", "TRADICIONAL").ok).toBe(false);
    });

    test("vagas são independentes por dia", () => {
      // esgota almoço do dia 2
      expect(sistema.reservarRefeicao("est1", dia("2027-03-02"), "ALMOCO", "TRADICIONAL").ok).toBe(true);
      expect(sistema.reservarRefeicao("est2", dia("2027-03-02"), "ALMOCO", "TRADICIONAL").ok).toBe(true);
      expect(sistema.reservarRefeicao("est3", dia("2027-03-02"), "ALMOCO", "TRADICIONAL").ok).toBe(true);
      expect(sistema.reservarRefeicao("est4", dia("2027-03-02"), "ALMOCO", "TRADICIONAL").ok).toBe(false);
      // almoço do dia 3 ainda tem vagas
      expect(sistema.reservarRefeicao("est4", dia("2027-03-03"), "ALMOCO", "TRADICIONAL").ok).toBe(true);
    });

    test("cancelamento libera vaga e sistema volta a aceitar reserva", () => {
      const r1 = sistema.reservarRefeicao("est1", dia("2027-03-02"), "ALMOCO", "TRADICIONAL");
      expect(r1.ok).toBe(true);
      expect(sistema.reservarRefeicao("est2", dia("2027-03-02"), "ALMOCO", "TRADICIONAL").ok).toBe(true);
      expect(sistema.reservarRefeicao("est3", dia("2027-03-02"), "ALMOCO", "TRADICIONAL").ok).toBe(true);
      expect(sistema.reservarRefeicao("est4", dia("2027-03-02"), "ALMOCO", "TRADICIONAL").ok).toBe(false);
      const reservaId = r1.ok ? r1.valor.id : "";
      expect(sistema.cancelarReserva("est1", reservaId).ok).toBe(true);
      expect(sistema.reservarRefeicao("est4", dia("2027-03-02"), "ALMOCO", "TRADICIONAL").ok).toBe(true);
    });
  });

  // HU10 — Confirmação por e-mail
  describe("HU10 — Confirmação por e-mail", () => {
    test("envia e-mail de confirmação ao reservar com sucesso", () => {
      const r = sistema.reservarRefeicao("est1", dia("2027-03-03"), "ALMOCO", "TRADICIONAL");
      expect(r.ok).toBe(true);
      expect(notificador.notificar).toHaveBeenCalledTimes(1);
      expect(notificador.notificar).toHaveBeenCalledWith(
        "lucas@alu.ufc.br",
        expect.any(String),
      );
    });

    test("não envia e-mail quando a reserva falha", () => {
      expect(sistema.reservarRefeicao("est1", dia("2027-03-03"), "ALMOCO", "TRADICIONAL").ok).toBe(true);
      notificador.notificar.mockClear();
      const r = sistema.reservarRefeicao("est1", dia("2027-03-03"), "ALMOCO", "VEGETARIANO");
      expect(r.ok).toBe(false);
      expect(notificador.notificar).not.toHaveBeenCalled();
    });
  });

  // HU11 — Relatório para a cozinha
  describe("HU11 — Relatório para a cozinha", () => {
    test("resumo inicial é zero para dia e refeição sem reservas", () => {
      const resumo = sistema.resumoDaRefeicao(dia("2027-03-03"), "ALMOCO");
      expect(resumo).toEqual({ tradicional: 0, vegetariano: 0 });
    });

    test("resumo conta corretamente pratos tradicionais e vegetarianos", () => {
      expect(sistema.reservarRefeicao("est1", dia("2027-03-03"), "ALMOCO", "TRADICIONAL").ok).toBe(true);
      expect(sistema.reservarRefeicao("est2", dia("2027-03-03"), "ALMOCO", "TRADICIONAL").ok).toBe(true);
      expect(sistema.reservarRefeicao("est3", dia("2027-03-03"), "ALMOCO", "VEGETARIANO").ok).toBe(true);
      const resumo = sistema.resumoDaRefeicao(dia("2027-03-03"), "ALMOCO");
      expect(resumo).toEqual({ tradicional: 2, vegetariano: 1 });
    });

    test("resumo separa por refeição", () => {
      expect(sistema.reservarRefeicao("est1", dia("2027-03-03"), "ALMOCO", "TRADICIONAL").ok).toBe(true);
      expect(sistema.reservarRefeicao("est2", dia("2027-03-03"), "JANTAR", "VEGETARIANO").ok).toBe(true);
      expect(sistema.resumoDaRefeicao(dia("2027-03-03"), "ALMOCO")).toEqual({ tradicional: 1, vegetariano: 0 });
      expect(sistema.resumoDaRefeicao(dia("2027-03-03"), "JANTAR")).toEqual({ tradicional: 0, vegetariano: 1 });
    });

    test("resumo separa por dia", () => {
      expect(sistema.reservarRefeicao("est1", dia("2027-03-02"), "ALMOCO", "TRADICIONAL").ok).toBe(true);
      expect(sistema.reservarRefeicao("est2", dia("2027-03-03"), "ALMOCO", "TRADICIONAL").ok).toBe(true);
      expect(sistema.resumoDaRefeicao(dia("2027-03-02"), "ALMOCO")).toEqual({ tradicional: 1, vegetariano: 0 });
      expect(sistema.resumoDaRefeicao(dia("2027-03-03"), "ALMOCO")).toEqual({ tradicional: 1, vegetariano: 0 });
    });

    test("cancelamento reduz a contagem no resumo", () => {
      const r1 = sistema.reservarRefeicao("est1", dia("2027-03-03"), "ALMOCO", "TRADICIONAL");
      expect(r1.ok).toBe(true);
      expect(sistema.reservarRefeicao("est2", dia("2027-03-03"), "ALMOCO", "VEGETARIANO").ok).toBe(true);
      const reservaId = r1.ok ? r1.valor.id : "";
      expect(sistema.cancelarReserva("est1", reservaId).ok).toBe(true);
      expect(sistema.resumoDaRefeicao(dia("2027-03-03"), "ALMOCO")).toEqual({ tradicional: 0, vegetariano: 1 });
    });
  });

  // HU15 — Acompanhamento pela administração (sem reserva)
  describe("HU15 — Administração não reserva", () => {
    test("administração não pode reservar refeição", () => {
      const r = sistema.reservarRefeicao("adm", dia("2027-03-03"), "ALMOCO", "TRADICIONAL");
      expect(r.ok).toBe(false);
    });
  });
});
```
