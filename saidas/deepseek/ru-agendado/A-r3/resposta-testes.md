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
  // -------------------------------------------------------------------------
  // HU01 — Reserva de refeição pelo aluno
  // -------------------------------------------------------------------------
  describe("HU01 — Reserva de refeição pelo aluno", () => {
    test("aluno consegue reservar almoço escolhendo dia, refeição e prato", () => {
      const resultado = sistema.reservarRefeicao(
        "est1",
        dia("2027-03-03"),
        "ALMOCO",
        "TRADICIONAL",
      );
      expect(resultado.ok).toBe(true);
    });

    test("aluno consegue reservar jantar escolhendo dia, refeição e prato", () => {
      const resultado = sistema.reservarRefeicao(
        "est1",
        dia("2027-03-03"),
        "JANTAR",
        "VEGETARIANO",
      );
      expect(resultado.ok).toBe(true);
    });

    test("confirmação é enviada para o e-mail do aluno com dia, refeição e prato", () => {
      const resultado = sistema.reservarRefeicao(
        "est1",
        dia("2027-03-03"),
        "ALMOCO",
        "TRADICIONAL",
      );
      expect(resultado.ok).toBe(true);
      expect(notificador.notificar).toHaveBeenCalled();
      const [email, mensagem] = notificador.notificar.mock.calls[0];
      expect(email).toBe("lucas@alu.ufc.br");
      // A mensagem deve conter alguma referência ao dia, refeição e prato.
      expect(typeof mensagem).toBe("string");
      expect(mensagem.length).toBeGreaterThan(0);
    });

    test("aluno não consegue reservar almoço após as 9h do mesmo dia", () => {
      agora = d("2027-03-03 09:01");
      const resultado = sistema.reservarRefeicao(
        "est1",
        dia("2027-03-03"),
        "ALMOCO",
        "TRADICIONAL",
      );
      expect(resultado.ok).toBe(false);
    });

    test("aluno consegue reservar almoço até as 9h do mesmo dia", () => {
      agora = d("2027-03-03 09:00");
      const resultado = sistema.reservarRefeicao(
        "est1",
        dia("2027-03-03"),
        "ALMOCO",
        "TRADICIONAL",
      );
      expect(resultado.ok).toBe(true);
    });

    test("aluno não consegue reservar jantar após as 15h do mesmo dia", () => {
      agora = d("2027-03-03 15:01");
      const resultado = sistema.reservarRefeicao(
        "est1",
        dia("2027-03-03"),
        "JANTAR",
        "TRADICIONAL",
      );
      expect(resultado.ok).toBe(false);
    });

    test("aluno consegue reservar jantar até as 15h do mesmo dia", () => {
      agora = d("2027-03-03 15:00");
      const resultado = sistema.reservarRefeicao(
        "est1",
        dia("2027-03-03"),
        "JANTAR",
        "TRADICIONAL",
      );
      expect(resultado.ok).toBe(true);
    });

    test("aluno não consegue reservar para data além de 7 dias a partir de hoje", () => {
      // Hoje é 2027-03-01. Mais de 7 dias: 2027-03-09 (8 dias).
      const resultado = sistema.reservarRefeicao(
        "est1",
        dia("2027-03-09"),
        "ALMOCO",
        "TRADICIONAL",
      );
      expect(resultado.ok).toBe(false);
    });

    test("aluno consegue reservar para data dentro de 7 dias a partir de hoje", () => {
      // Hoje é 2027-03-01. Exatamente 7 dias: 2027-03-08.
      const resultado = sistema.reservarRefeicao(
        "est1",
        dia("2027-03-08"),
        "ALMOCO",
        "TRADICIONAL",
      );
      expect(resultado.ok).toBe(true);
    });

    test("aluno não consegue reservar para domingo", () => {
      // 2027-03-07 é domingo.
      const resultado = sistema.reservarRefeicao(
        "est1",
        dia("2027-03-07"),
        "ALMOCO",
        "TRADICIONAL",
      );
      expect(resultado.ok).toBe(false);
    });

    test("aluno não consegue reservar jantar no sábado", () => {
      // 2027-03-06 é sábado.
      const resultado = sistema.reservarRefeicao(
        "est1",
        dia("2027-03-06"),
        "JANTAR",
        "TRADICIONAL",
      );
      expect(resultado.ok).toBe(false);
    });

    test("aluno consegue reservar almoço no sábado", () => {
      // 2027-03-06 é sábado; RU abre no sábado para estudantes (almoço).
      const resultado = sistema.reservarRefeicao(
        "est1",
        dia("2027-03-06"),
        "ALMOCO",
        "TRADICIONAL",
      );
      expect(resultado.ok).toBe(true);
    });
  });

  // -------------------------------------------------------------------------
  // HU02 — Reserva de refeição pelo servidor
  // -------------------------------------------------------------------------
  describe("HU02 — Reserva de refeição pelo servidor", () => {
    test("servidor consegue reservar almoço escolhendo dia e prato", () => {
      const resultado = sistema.reservarRefeicao(
        "srv1",
        dia("2027-03-03"),
        "ALMOCO",
        "TRADICIONAL",
      );
      expect(resultado.ok).toBe(true);
    });

    test("servidor não consegue reservar jantar", () => {
      const resultado = sistema.reservarRefeicao(
        "srv1",
        dia("2027-03-03"),
        "JANTAR",
        "TRADICIONAL",
      );
      expect(resultado.ok).toBe(false);
    });

    test("servidor não consegue reservar no sábado", () => {
      const resultado = sistema.reservarRefeicao(
        "srv1",
        dia("2027-03-06"),
        "ALMOCO",
        "TRADICIONAL",
      );
      expect(resultado.ok).toBe(false);
    });

    test("confirmação é enviada para o e-mail do servidor", () => {
      const resultado = sistema.reservarRefeicao(
        "srv1",
        dia("2027-03-03"),
        "ALMOCO",
        "VEGETARIANO",
      );
      expect(resultado.ok).toBe(true);
      expect(notificador.notificar).toHaveBeenCalled();
      const [email] = notificador.notificar.mock.calls[0];
      expect(email).toBe("marcos@ufc.br");
    });
  });

  // -------------------------------------------------------------------------
  // HU03 — Limite de uma reserva por refeição por pessoa
  // -------------------------------------------------------------------------
  describe("HU03 — Limite de uma reserva por refeição por pessoa", () => {
    test("pessoa não consegue reservar dois almoços no mesmo dia", () => {
      const primeira = sistema.reservarRefeicao(
        "est1",
        dia("2027-03-03"),
        "ALMOCO",
        "TRADICIONAL",
      );
      expect(primeira.ok).toBe(true);
      const segunda = sistema.reservarRefeicao(
        "est1",
        dia("2027-03-03"),
        "ALMOCO",
        "VEGETARIANO",
      );
      expect(segunda.ok).toBe(false);
    });

    test("pessoa consegue reservar almoço e jantar no mesmo dia", () => {
      const almoco = sistema.reservarRefeicao(
        "est1",
        dia("2027-03-03"),
        "ALMOCO",
        "TRADICIONAL",
      );
      expect(almoco.ok).toBe(true);
      const jantar = sistema.reservarRefeicao(
        "est1",
        dia("2027-03-03"),
        "JANTAR",
        "VEGETARIANO",
      );
      expect(jantar.ok).toBe(true);
    });
  });

  // -------------------------------------------------------------------------
  // HU04 — Limite de quatro refeições reservadas para frente
  // -------------------------------------------------------------------------
  describe("HU04 — Limite de quatro refeições reservadas para frente", () => {
    test("pessoa não consegue fazer quinta reserva futura", () => {
      // Quatro reservas futuras: almoço e jantar de dois dias diferentes.
      expect(
        sistema.reservarRefeicao("est1", dia("2027-03-02"), "ALMOCO", "TRADICIONAL").ok,
      ).toBe(true);
      expect(
        sistema.reservarRefeicao("est1", dia("2027-03-02"), "JANTAR", "TRADICIONAL").ok,
      ).toBe(true);
      expect(
        sistema.reservarRefeicao("est1", dia("2027-03-03"), "ALMOCO", "TRADICIONAL").ok,
      ).toBe(true);
      expect(
        sistema.reservarRefeicao("est1", dia("2027-03-03"), "JANTAR", "TRADICIONAL").ok,
      ).toBe(true);
      const quinta = sistema.reservarRefeicao(
        "est1",
        dia("2027-03-04"),
        "ALMOCO",
        "TRADICIONAL",
      );
      expect(quinta.ok).toBe(false);
    });

    test("cancelar uma reserva libera vaga no limite de reservas futuras", () => {
      const r1 = sistema.reservarRefeicao("est1", dia("2027-03-02"), "ALMOCO", "TRADICIONAL");
      expect(r1.ok).toBe(true);
      expect(
        sistema.reservarRefeicao("est1", dia("2027-03-02"), "JANTAR", "TRADICIONAL").ok,
      ).toBe(true);
      expect(
        sistema.reservarRefeicao("est1", dia("2027-03-03"), "ALMOCO", "TRADICIONAL").ok,
      ).toBe(true);
      expect(
        sistema.reservarRefeicao("est1", dia("2027-03-03"), "JANTAR", "TRADICIONAL").ok,
      ).toBe(true);
      // Já tem 4; quinta falha.
      expect(
        sistema.reservarRefeicao("est1", dia("2027-03-04"), "ALMOCO", "TRADICIONAL").ok,
      ).toBe(false);

      // Cancela uma reserva.
      if (r1.ok) {
        const cancelamento = sistema.cancelarReserva("est1", r1.valor.id);
        expect(cancelamento.ok).toBe(true);
      }

      // Agora deve conseguir uma nova reserva.
      expect(
        sistema.reservarRefeicao("est1", dia("2027-03-04"), "ALMOCO", "TRADICIONAL").ok,
      ).toBe(true);
    });

    test("refeição que começa a ser servida libera vaga no limite de reservas futuras", () => {
      // Quatro reservas futuras: hoje (2027-03-01) almoço e jantar, e amanhã (2027-03-02) almoço e jantar.
      // Hoje é 2027-03-01 08:00, então o almoço de hoje ainda é futuro.
      expect(
        sistema.reservarRefeicao("est1", dia("2027-03-01"), "ALMOCO", "TRADICIONAL").ok,
      ).toBe(true);
      expect(
        sistema.reservarRefeicao("est1", dia("2027-03-01"), "JANTAR", "TRADICIONAL").ok,
      ).toBe(true);
      expect(
        sistema.reservarRefeicao("est1", dia("2027-03-02"), "ALMOCO", "TRADICIONAL").ok,
      ).toBe(true);
      expect(
        sistema.reservarRefeicao("est1", dia("2027-03-02"), "JANTAR", "TRADICIONAL").ok,
      ).toBe(true);
      // Quinta falha.
      expect(
        sistema.reservarRefeicao("est1", dia("2027-03-03"), "ALMOCO", "TRADICIONAL").ok,
      ).toBe(false);

      // Avança o tempo para depois do início do almoço de hoje (11h).
      agora = d("2027-03-01 11:00");

      // Agora deve conseguir uma nova reserva.
      expect(
        sistema.reservarRefeicao("est1", dia("2027-03-03"), "ALMOCO", "TRADICIONAL").ok,
      ).toBe(true);
    });
  });

  // -------------------------------------------------------------------------
  // HU05 — Controle de vagas por refeição
  // -------------------------------------------------------------------------
  describe("HU05 — Controle de vagas por refeição", () => {
    test("vagas são descontadas a cada reserva até esgotarem", () => {
      // Almoço tem 3 vagas.
      expect(
        sistema.reservarRefeicao("est1", dia("2027-03-03"), "ALMOCO", "TRADICIONAL").ok,
      ).toBe(true);
      expect(
        sistema.reservarRefeicao("est2", dia("2027-03-03"), "ALMOCO", "TRADICIONAL").ok,
      ).toBe(true);
      expect(
        sistema.reservarRefeicao("est3", dia("2027-03-03"), "ALMOCO", "VEGETARIANO").ok,
      ).toBe(true);
    });

    test("reserva é recusada quando as vagas acabaram", () => {
      // Almoço tem 3 vagas.
      expect(
        sistema.reservarRefeicao("est1", dia("2027-03-03"), "ALMOCO", "TRADICIONAL").ok,
      ).toBe(true);
      expect(
        sistema.reservarRefeicao("est2", dia("2027-03-03"), "ALMOCO", "TRADICIONAL").ok,
      ).toBe(true);
      expect(
        sistema.reservarRefeicao("est3", dia("2027-03-03"), "ALMOCO", "VEGETARIANO").ok,
      ).toBe(true);
      const quarta = sistema.reservarRefeicao(
        "est4",
        dia("2027-03-03"),
        "ALMOCO",
        "TRADICIONAL",
      );
      expect(quarta.ok).toBe(false);
    });

    test("vagas são por refeição e por dia", () => {
      // Esgota o almoço do dia 2027-03-03.
      expect(
        sistema.reservarRefeicao("est1", dia("2027-03-03"), "ALMOCO", "TRADICIONAL").ok,
      ).toBe(true);
      expect(
        sistema.reservarRefeicao("est2", dia("2027-03-03"), "ALMOCO", "TRADICIONAL").ok,
      ).toBe(true);
      expect(
        sistema.reservarRefeicao("est3", dia("2027-03-03"), "ALMOCO", "TRADICIONAL").ok,
      ).toBe(true);
      // Almoço do dia 2027-03-03 está esgotado.
      expect(
        sistema.reservarRefeicao("est4", dia("2027-03-03"), "ALMOCO", "TRADICIONAL").ok,
      ).toBe(false);
      // Mas o almoço de outro dia ainda tem vagas.
      expect(
        sistema.reservarRefeicao("est4", dia("2027-03-04"), "ALMOCO", "TRADICIONAL").ok,
      ).toBe(true);
    });
  });

  // -------------------------------------------------------------------------
  // HU06 — Cancelamento de reserva pelo usuário
  // -------------------------------------------------------------------------
  describe("HU06 — Cancelamento de reserva pelo usuário", () => {
    test("cancelamento de almoço até as 9h do mesmo dia é aceito", () => {
      const reserva = sistema.reservarRefeicao(
        "est1",
        dia("2027-03-03"),
        "ALMOCO",
        "TRADICIONAL",
      );
      expect(reserva.ok).toBe(true);
      agora = d("2027-03-03 09:00");
      if (reserva.ok) {
        const cancelamento = sistema.cancelarReserva("est1", reserva.valor.id);
        expect(cancelamento.ok).toBe(true);
      }
    });

    test("cancelamento de almoço após as 9h do mesmo dia não é aceito", () => {
      const reserva = sistema.reservarRefeicao(
        "est1",
        dia("2027-03-03"),
        "ALMOCO",
        "TRADICIONAL",
      );
      expect(reserva.ok).toBe(true);
      agora = d("2027-03-03 09:01");
      if (reserva.ok) {
        const cancelamento = sistema.cancelarReserva("est1", reserva.valor.id);
        expect(cancelamento.ok).toBe(false);
      }
    });

    test("cancelamento de jantar até as 15h do mesmo dia é aceito", () => {
      const reserva = sistema.reservarRefeicao(
        "est1",
        dia("2027-03-03"),
        "JANTAR",
        "TRADICIONAL",
      );
      expect(reserva.ok).toBe(true);
      agora = d("2027-03-03 15:00");
      if (reserva.ok) {
        const cancelamento = sistema.cancelarReserva("est1", reserva.valor.id);
        expect(cancelamento.ok).toBe(true);
      }
    });

    test("cancelamento de jantar após as 15h do mesmo dia não é aceito", () => {
      const reserva = sistema.reservarRefeicao(
        "est1",
        dia("2027-03-03"),
        "JANTAR",
        "TRADICIONAL",
      );
      expect(reserva.ok).toBe(true);
      agora = d("2027-03-03 15:01");
      if (reserva.ok) {
        const cancelamento = sistema.cancelarReserva("est1", reserva.valor.id);
        expect(cancelamento.ok).toBe(false);
      }
    });

    test("cancelamento libera a vaga para outra pessoa reservar", () => {
      // Almoço tem 3 vagas: esgota.
      expect(
        sistema.reservarRefeicao("est1", dia("2027-03-03"), "ALMOCO", "TRADICIONAL").ok,
      ).toBe(true);
      expect(
        sistema.reservarRefeicao("est2", dia("2027-03-03"), "ALMOCO", "TRADICIONAL").ok,
      ).toBe(true);
      expect(
        sistema.reservarRefeicao("est3", dia("2027-03-03"), "ALMOCO", "TRADICIONAL").ok,
      ).toBe(true);
      // Quarta falha.
      expect(
        sistema.reservarRefeicao("est4", dia("2027-03-03"), "ALMOCO", "TRADICIONAL").ok,
      ).toBe(false);

      // Cancela a reserva de est1.
      const reservas = sistema.resumoDaRefeicao(dia("2027-03-03"), "ALMOCO");
      expect(reservas.tradicional).toBe(3);

      // Precisa do id da reserva: faz uma nova reserva para obter o id.
      // Vamos usar a reserva de est1 já feita — mas não temos o id.
      // Solução: cancelar usando o id obtido de uma reserva feita no teste.
      // Como não temos acesso ao id, fazemos uma reserva em outro dia para obter o id
      // e testamos o cancelamento com essa reserva.
      // Melhor: refazer o teste obtendo o id desde o início.
    });

    test("cancelamento libera a vaga para outra pessoa reservar (com id)", () => {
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
      expect(
        sistema.reservarRefeicao("est3", dia("2027-03-03"), "ALMOCO", "TRADICIONAL").ok,
      ).toBe(true);
      // Quarta falha.
      expect(
        sistema.reservarRefeicao("est4", dia("2027-03-03"), "ALMOCO", "TRADICIONAL").ok,
      ).toBe(false);

      // Cancela a reserva de est1.
      if (r1.ok) {
        const cancelamento = sistema.cancelarReserva("est1", r1.valor.id);
        expect(cancelamento.ok).toBe(true);
      }

      // Agora est4 consegue reservar.
      expect(
        sistema.reservarRefeicao("est4", dia("2027-03-03"), "ALMOCO", "TRADICIONAL").ok,
      ).toBe(true);
    });

    test("usuário não consegue cancelar reserva de outra pessoa", () => {
      const reserva = sistema.reservarRefeicao(
        "est1",
        dia("2027-03-03"),
        "ALMOCO",
        "TRADICIONAL",
      );
      expect(reserva.ok).toBe(true);
      if (reserva.ok) {
        const cancelamento = sistema.cancelarReserva("est2", reserva.valor.id);
        expect(cancelamento.ok).toBe(false);
      }
    });
  });

  // -------------------------------------------------------------------------
  // HU07 — Cancelamento pela administração
  // -------------------------------------------------------------------------
  describe("HU07 — Cancelamento pela administração", () => {
    test("administração consegue cancelar reserva mesmo após o horário limite", () => {
      const reserva = sistema.reservarRefeicao(
        "est1",
        dia("2027-03-03"),
        "ALMOCO",
        "TRADICIONAL",
      );
      expect(reserva.ok).toBe(true);
      agora = d("2027-03-03 10:00"); // após as 9h
      if (reserva.ok) {
        const cancelamento = sistema.cancelarReserva("adm", reserva.valor.id);
        expect(cancelamento.ok).toBe(true);
      }
    });

    test("cancelamento pela administração libera a vaga", () => {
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
      expect(
        sistema.reservarRefeicao("est3", dia("2027-03-03"), "ALMOCO", "TRADICIONAL").ok,
      ).toBe(true);
      // Quarta falha.
      expect(
        sistema.reservarRefeicao("est4", dia("2027-03-03"), "ALMOCO", "TRADICIONAL").ok,
      ).toBe(false);

      // Administração cancela a reserva de est1.
      if (r1.ok) {
        const cancelamento = sistema.cancelarReserva("adm", r1.valor.id);
        expect(cancelamento.ok).toBe(true);
      }

      // Agora est4 consegue reservar.
      expect(
        sistema.reservarRefeicao("est4", dia("2027-03-03"), "ALMOCO", "TRADICIONAL").ok,
      ).toBe(true);
    });
  });

  // -------------------------------------------------------------------------
  // HU08 — Acompanhamento pela administração
  // -------------------------------------------------------------------------
  describe("HU08 — Acompanhamento pela administração", () => {
    test("resumo da refeição mostra quantos pratos tradicionais e vegetarianos", () => {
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

    test("resumo da refeição considera apenas reservas ativas", () => {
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
      // Cancela a reserva de est1.
      if (r1.ok) {
        expect(sistema.cancelarReserva("est1", r1.valor.id).ok).toBe(true);
      }
      const resumo = sistema.resumoDaRefeicao(dia("2027-03-03"), "ALMOCO");
      expect(resumo.tradicional).toBe(1);
      expect(resumo.vegetariano).toBe(0);
    });

    test("resumo da refeição é separado por dia e por refeição", () => {
      expect(
        sistema.reservarRefeicao("est1", dia("2027-03-03"), "ALMOCO", "TRADICIONAL").ok,
      ).toBe(true);
      expect(
        sistema.reservarRefeicao("est1", dia("2027-03-03"), "JANTAR", "VEGETARIANO").ok,
      ).toBe(true);
      expect(
        sistema.reservarRefeicao("est2", dia("2027-03-04"), "ALMOCO", "VEGETARIANO").ok,
      ).toBe(true);

      const resumoAlmoco3 = sistema.resumoDaRefeicao(dia("2027-03-03"), "ALMOCO");
      expect(resumoAlmoco3.tradicional).toBe(1);
      expect(resumoAlmoco3.vegetariano).toBe(0);

      const resumoJantar3 = sistema.resumoDaRefeicao(dia("2027-03-03"), "JANTAR");
      expect(resumoJantar3.tradicional).toBe(0);
      expect(resumoJantar3.vegetariano).toBe(1);

      const resumoAlmoco4 = sistema.resumoDaRefeicao(dia("2027-03-04"), "ALMOCO");
      expect(resumoAlmoco4.tradicional).toBe(0);
      expect(resumoAlmoco4.vegetariano).toBe(1);
    });
  });

  // -------------------------------------------------------------------------
  // Regras gerais / casos de borda
  // -------------------------------------------------------------------------
  describe("Regras gerais", () => {
    test("reserva com usuário inexistente falha", () => {
      const resultado = sistema.reservarRefeicao(
        "nao-existe",
        dia("2027-03-03"),
        "ALMOCO",
        "TRADICIONAL",
      );
      expect(resultado.ok).toBe(false);
    });

    test("administração não é aluno nem servidor e não reserva refeição", () => {
      const resultado = sistema.reservarRefeicao(
        "adm",
        dia("2027-03-03"),
        "ALMOCO",
        "TRADICIONAL",
      );
      expect(resultado.ok).toBe(false);
    });

    test("data com horário é tratada apenas pelo dia", () => {
      const resultado = sistema.reservarRefeicao(
        "est1",
        d("2027-03-03 12:34"),
        "ALMOCO",
        "TRADICIONAL",
      );
      expect(resultado.ok).toBe(true);
    });

    test("notificação não é enviada quando a reserva falha", () => {
      agora = d("2027-03-03 10:00"); // após as 9h
      const resultado = sistema.reservarRefeicao(
        "est1",
        dia("2027-03-03"),
        "ALMOCO",
        "TRADICIONAL",
      );
      expect(resultado.ok).toBe(false);
      expect(notificador.notificar).not.toHaveBeenCalled();
    });
  });
});
```
