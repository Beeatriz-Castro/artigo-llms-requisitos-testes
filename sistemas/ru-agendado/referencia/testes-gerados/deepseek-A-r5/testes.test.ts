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
  // HU01 — Reservar refeição
  describe("reservarRefeicao", () => {
    test("estudante consegue reservar almoço em dia útil", () => {
      const r = sistema.reservarRefeicao("est1", dia("2027-03-03"), "ALMOCO", "TRADICIONAL");
      expect(r.ok).toBe(true);
    });

    test("estudante consegue reservar jantar em dia útil", () => {
      const r = sistema.reservarRefeicao("est1", dia("2027-03-03"), "JANTAR", "VEGETARIANO");
      expect(r.ok).toBe(true);
    });

    test("não permite reservar para domingo", () => {
      // 7 de março de 2027 é domingo
      const r = sistema.reservarRefeicao("est1", dia("2027-03-07"), "ALMOCO", "TRADICIONAL");
      expect(r.ok).toBe(false);
    });

    test("servidor não consegue reservar jantar", () => {
      const r = sistema.reservarRefeicao("srv1", dia("2027-03-03"), "JANTAR", "TRADICIONAL");
      expect(r.ok).toBe(false);
    });

    test("servidor consegue reservar almoço em dia útil", () => {
      const r = sistema.reservarRefeicao("srv1", dia("2027-03-03"), "ALMOCO", "TRADICIONAL");
      expect(r.ok).toBe(true);
    });

    // HU02 — Servidor: sábado só estudantes
    test("servidor não consegue reservar no sábado", () => {
      // 6 de março de 2027 é sábado
      const r = sistema.reservarRefeicao("srv1", dia("2027-03-06"), "ALMOCO", "TRADICIONAL");
      expect(r.ok).toBe(false);
    });

    test("estudante consegue reservar almoço no sábado", () => {
      const r = sistema.reservarRefeicao("est1", dia("2027-03-06"), "ALMOCO", "TRADICIONAL");
      expect(r.ok).toBe(true);
    });

    // HU03 — Administração não realiza reservas
    test("administração não consegue reservar", () => {
      const r = sistema.reservarRefeicao("adm", dia("2027-03-03"), "ALMOCO", "TRADICIONAL");
      expect(r.ok).toBe(false);
    });

    // HU04 — Limite de vagas por refeição
    test("não permite reservar quando as vagas do almoço se esgotam", () => {
      // vagas.ALMOCO = 3
      expect(sistema.reservarRefeicao("est1", dia("2027-03-03"), "ALMOCO", "TRADICIONAL").ok).toBe(true);
      expect(sistema.reservarRefeicao("est2", dia("2027-03-03"), "ALMOCO", "VEGETARIANO").ok).toBe(true);
      expect(sistema.reservarRefeicao("est3", dia("2027-03-03"), "ALMOCO", "TRADICIONAL").ok).toBe(true);
      // quarta reserva deve falhar
      expect(sistema.reservarRefeicao("est4", dia("2027-03-03"), "ALMOCO", "TRADICIONAL").ok).toBe(false);
    });

    test("não permite reservar quando as vagas do jantar se esgotam", () => {
      // vagas.JANTAR = 2
      expect(sistema.reservarRefeicao("est1", dia("2027-03-03"), "JANTAR", "TRADICIONAL").ok).toBe(true);
      expect(sistema.reservarRefeicao("est2", dia("2027-03-03"), "JANTAR", "VEGETARIANO").ok).toBe(true);
      expect(sistema.reservarRefeicao("est3", dia("2027-03-03"), "JANTAR", "TRADICIONAL").ok).toBe(false);
    });

    // HU05 — Uma reserva por refeição por pessoa
    test("não permite a mesma pessoa reservar o mesmo almoço duas vezes", () => {
      expect(sistema.reservarRefeicao("est1", dia("2027-03-03"), "ALMOCO", "TRADICIONAL").ok).toBe(true);
      expect(sistema.reservarRefeicao("est1", dia("2027-03-03"), "ALMOCO", "VEGETARIANO").ok).toBe(false);
    });

    test("permite a mesma pessoa reservar almoço e jantar no mesmo dia", () => {
      expect(sistema.reservarRefeicao("est1", dia("2027-03-03"), "ALMOCO", "TRADICIONAL").ok).toBe(true);
      expect(sistema.reservarRefeicao("est1", dia("2027-03-03"), "JANTAR", "TRADICIONAL").ok).toBe(true);
    });

    // HU06 — Limite de quatro refeições futuras
    test("não permite uma quinta refeição futura", () => {
      expect(sistema.reservarRefeicao("est1", dia("2027-03-02"), "ALMOCO", "TRADICIONAL").ok).toBe(true);
      expect(sistema.reservarRefeicao("est1", dia("2027-03-02"), "JANTAR", "TRADICIONAL").ok).toBe(true);
      expect(sistema.reservarRefeicao("est1", dia("2027-03-03"), "ALMOCO", "TRADICIONAL").ok).toBe(true);
      expect(sistema.reservarRefeicao("est1", dia("2027-03-03"), "JANTAR", "TRADICIONAL").ok).toBe(true);
      // quinta reserva deve falhar
      expect(sistema.reservarRefeicao("est1", dia("2027-03-04"), "ALMOCO", "TRADICIONAL").ok).toBe(false);
    });

    test("cancelar uma reserva libera vaga no limite de quatro futuras", () => {
      const r1 = sistema.reservarRefeicao("est1", dia("2027-03-02"), "ALMOCO", "TRADICIONAL");
      sistema.reservarRefeicao("est1", dia("2027-03-02"), "JANTAR", "TRADICIONAL");
      sistema.reservarRefeicao("est1", dia("2027-03-03"), "ALMOCO", "TRADICIONAL");
      sistema.reservarRefeicao("est1", dia("2027-03-03"), "JANTAR", "TRADICIONAL");
      expect(sistema.reservarRefeicao("est1", dia("2027-03-04"), "ALMOCO", "TRADICIONAL").ok).toBe(false);
      // cancela uma reserva
      if (r1.ok) {
        expect(sistema.cancelarReserva("est1", r1.valor.id).ok).toBe(true);
      }
      // agora deve permitir a quinta
      expect(sistema.reservarRefeicao("est1", dia("2027-03-04"), "ALMOCO", "TRADICIONAL").ok).toBe(true);
    });

    test("refeição que já começou libera vaga no limite de futuras", () => {
      // reserva 4 refeições futuras
      sistema.reservarRefeicao("est1", dia("2027-03-02"), "ALMOCO", "TRADICIONAL");
      sistema.reservarRefeicao("est1", dia("2027-03-02"), "JANTAR", "TRADICIONAL");
      sistema.reservarRefeicao("est1", dia("2027-03-03"), "ALMOCO", "TRADICIONAL");
      sistema.reservarRefeicao("est1", dia("2027-03-03"), "JANTAR", "TRADICIONAL");
      expect(sistema.reservarRefeicao("est1", dia("2027-03-04"), "ALMOCO", "TRADICIONAL").ok).toBe(false);
      // avança o tempo para depois do almoço de 02/03 (almoço começa às 11h, digamos)
      agora = d("2027-03-02 12:00");
      // agora deve permitir nova reserva
      expect(sistema.reservarRefeicao("est1", dia("2027-03-04"), "ALMOCO", "TRADICIONAL").ok).toBe(true);
    });

    // HU09 — Confirmação por e-mail
    test("envia e-mail de confirmação ao reservar", () => {
      const r = sistema.reservarRefeicao("est1", dia("2027-03-03"), "ALMOCO", "TRADICIONAL");
      expect(r.ok).toBe(true);
      expect(notificador.notificar).toHaveBeenCalled();
      const [email, mensagem] = notificador.notificar.mock.calls[0];
      expect(email).toBe("lucas@alu.ufc.br");
      expect(typeof mensagem).toBe("string");
    });
  });

  // HU07 — Cancelar reserva (usuário)
  describe("cancelarReserva", () => {
    test("estudante cancela almoço do mesmo dia antes das 9h", () => {
      agora = d("2027-03-01 08:00");
      const r = sistema.reservarRefeicao("est1", dia("2027-03-01"), "ALMOCO", "TRADICIONAL");
      expect(r.ok).toBe(true);
      if (r.ok) {
        expect(sistema.cancelarReserva("est1", r.valor.id).ok).toBe(true);
      }
    });

    test("estudante cancela jantar do mesmo dia antes das 15h", () => {
      agora = d("2027-03-01 14:00");
      const r = sistema.reservarRefeicao("est1", dia("2027-03-01"), "JANTAR", "TRADICIONAL");
      expect(r.ok).toBe(true);
      if (r.ok) {
        expect(sistema.cancelarReserva("est1", r.valor.id).ok).toBe(true);
      }
    });

    test("estudante não cancela almoço do mesmo dia após as 9h", () => {
      agora = d("2027-03-01 08:00");
      const r = sistema.reservarRefeicao("est1", dia("2027-03-01"), "ALMOCO", "TRADICIONAL");
      expect(r.ok).toBe(true);
      agora = d("2027-03-01 09:30");
      if (r.ok) {
        expect(sistema.cancelarReserva("est1", r.valor.id).ok).toBe(false);
      }
    });

    test("estudante não cancela jantar do mesmo dia após as 15h", () => {
      agora = d("2027-03-01 14:00");
      const r = sistema.reservarRefeicao("est1", dia("2027-03-01"), "JANTAR", "TRADICIONAL");
      expect(r.ok).toBe(true);
      agora = d("2027-03-01 15:30");
      if (r.ok) {
        expect(sistema.cancelarReserva("est1", r.valor.id).ok).toBe(false);
      }
    });

    test("não permite cancelar reserva de outro usuário", () => {
      const r = sistema.reservarRefeicao("est1", dia("2027-03-03"), "ALMOCO", "TRADICIONAL");
      expect(r.ok).toBe(true);
      if (r.ok) {
        expect(sistema.cancelarReserva("est2", r.valor.id).ok).toBe(false);
      }
    });

    // HU08 — Cancelar reserva (administração)
    test("administração cancela reserva mesmo após o horário limite", () => {
      agora = d("2027-03-01 08:00");
      const r = sistema.reservarRefeicao("est1", dia("2027-03-01"), "ALMOCO", "TRADICIONAL");
      expect(r.ok).toBe(true);
      agora = d("2027-03-01 10:00"); // após as 9h
      if (r.ok) {
        expect(sistema.cancelarReserva("adm", r.valor.id).ok).toBe(true);
      }
    });

    test("administração cancela jantar após as 15h", () => {
      agora = d("2027-03-01 14:00");
      const r = sistema.reservarRefeicao("est1", dia("2027-03-01"), "JANTAR", "TRADICIONAL");
      expect(r.ok).toBe(true);
      agora = d("2027-03-01 16:00");
      if (r.ok) {
        expect(sistema.cancelarReserva("adm", r.valor.id).ok).toBe(true);
      }
    });
  });

  // HU10 — Relatório para a cozinha
  describe("resumoDaRefeicao", () => {
    test("conta pratos tradicionais e vegetarianos do almoço", () => {
      sistema.reservarRefeicao("est1", dia("2027-03-03"), "ALMOCO", "TRADICIONAL");
      sistema.reservarRefeicao("est2", dia("2027-03-03"), "ALMOCO", "VEGETARIANO");
      sistema.reservarRefeicao("est3", dia("2027-03-03"), "ALMOCO", "TRADICIONAL");
      const resumo = sistema.resumoDaRefeicao(dia("2027-03-03"), "ALMOCO");
      expect(resumo.tradicional).toBe(2);
      expect(resumo.vegetariano).toBe(1);
    });

    test("conta pratos do jantar separadamente do almoço", () => {
      sistema.reservarRefeicao("est1", dia("2027-03-03"), "ALMOCO", "TRADICIONAL");
      sistema.reservarRefeicao("est1", dia("2027-03-03"), "JANTAR", "VEGETARIANO");
      sistema.reservarRefeicao("est2", dia("2027-03-03"), "JANTAR", "TRADICIONAL");
      const resumoAlmoco = sistema.resumoDaRefeicao(dia("2027-03-03"), "ALMOCO");
      expect(resumoAlmoco.tradicional).toBe(1);
      expect(resumoAlmoco.vegetariano).toBe(0);
      const resumoJantar = sistema.resumoDaRefeicao(dia("2027-03-03"), "JANTAR");
      expect(resumoJantar.tradicional).toBe(1);
      expect(resumoJantar.vegetariano).toBe(1);
    });

    test("reserva cancelada não é contada no resumo", () => {
      const r = sistema.reservarRefeicao("est1", dia("2027-03-03"), "ALMOCO", "TRADICIONAL");
      sistema.reservarRefeicao("est2", dia("2027-03-03"), "ALMOCO", "TRADICIONAL");
      expect(r.ok).toBe(true);
      if (r.ok) {
        sistema.cancelarReserva("est1", r.valor.id);
      }
      const resumo = sistema.resumoDaRefeicao(dia("2027-03-03"), "ALMOCO");
      expect(resumo.tradicional).toBe(1);
    });

    test("resumo de dia sem reservas retorna zeros", () => {
      const resumo = sistema.resumoDaRefeicao(dia("2027-03-10"), "ALMOCO");
      expect(resumo.tradicional).toBe(0);
      expect(resumo.vegetariano).toBe(0);
    });
  });

  // Regra dos 7 dias à frente
  describe("janela de reservas", () => {
    test("permite reservar até 7 dias à frente", () => {
      // hoje é 01/03/2027; 7 dias à frente = 08/03/2027 (segunda)
      const r = sistema.reservarRefeicao("est1", dia("2027-03-08"), "ALMOCO", "TRADICIONAL");
      expect(r.ok).toBe(true);
    });

    test("não permite reservar além de 7 dias à frente", () => {
      // 09/03/2027 está além da janela
      const r = sistema.reservarRefeicao("est1", dia("2027-03-09"), "ALMOCO", "TRADICIONAL");
      expect(r.ok).toBe(false);
    });

    test("não permite reservar para o passado", () => {
      const r = sistema.reservarRefeicao("est1", dia("2027-02-27"), "ALMOCO", "TRADICIONAL");
      expect(r.ok).toBe(false);
    });
  });
});
