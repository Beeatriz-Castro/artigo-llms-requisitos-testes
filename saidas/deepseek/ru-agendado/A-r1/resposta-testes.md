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
  // HU01 — Reserva de refeição pelo aluno
  describe("HU01 — Reserva de refeição pelo aluno", () => {
    test("aluno reserva almoço em dia útil dentro do prazo e recebe confirmação por e-mail", () => {
      agora = d("2027-03-01 08:00");
      const r = sistema.reservarRefeicao("est1", dia("2027-03-02"), "ALMOCO", "TRADICIONAL");
      expect(r.ok).toBe(true);
      expect(notificador.notificar).toHaveBeenCalled();
      const [email, mensagem] = notificador.notificar.mock.calls[0];
      expect(email).toBe("lucas@alu.ufc.br");
    });

    test("aluno não pode reservar almoço após as 09h do mesmo dia", () => {
      agora = d("2027-03-02 09:30");
      const r = sistema.reservarRefeicao("est1", dia("2027-03-02"), "ALMOCO", "TRADICIONAL");
      expect(r.ok).toBe(false);
    });

    test("aluno pode reservar almoço exatamente às 09h do mesmo dia", () => {
      agora = d("2027-03-02 09:00");
      const r = sistema.reservarRefeicao("est1", dia("2027-03-02"), "ALMOCO", "TRADICIONAL");
      expect(r.ok).toBe(true);
    });

    test("aluno não pode reservar jantar após as 15h do mesmo dia", () => {
      agora = d("2027-03-02 15:30");
      const r = sistema.reservarRefeicao("est1", dia("2027-03-02"), "JANTAR", "TRADICIONAL");
      expect(r.ok).toBe(false);
    });

    test("aluno pode reservar jantar exatamente às 15h do mesmo dia", () => {
      agora = d("2027-03-02 15:00");
      const r = sistema.reservarRefeicao("est1", dia("2027-03-02"), "JANTAR", "TRADICIONAL");
      expect(r.ok).toBe(true);
    });

    test("aluno não pode reservar para data além de 7 dias", () => {
      agora = d("2027-03-01 08:00"); // segunda
      const r = sistema.reservarRefeicao("est1", dia("2027-03-09"), "ALMOCO", "TRADICIONAL"); // terça seguinte
      expect(r.ok).toBe(false);
    });

    test("aluno pode reservar para exatamente 7 dias à frente", () => {
      agora = d("2027-03-01 08:00"); // segunda
      const r = sistema.reservarRefeicao("est1", dia("2027-03-08"), "ALMOCO", "TRADICIONAL"); // segunda seguinte
      expect(r.ok).toBe(true);
    });

    test("aluno não pode reservar almoço em um domingo", () => {
      agora = d("2027-03-01 08:00");
      const r = sistema.reservarRefeicao("est1", dia("2027-03-07"), "ALMOCO", "TRADICIONAL"); // domingo
      expect(r.ok).toBe(false);
    });

    test("aluno não pode reservar jantar em um sábado", () => {
      agora = d("2027-03-01 08:00");
      const r = sistema.reservarRefeicao("est1", dia("2027-03-06"), "JANTAR", "TRADICIONAL"); // sábado
      expect(r.ok).toBe(false);
    });

    test("aluno pode reservar almoço em um sábado", () => {
      agora = d("2027-03-01 08:00");
      const r = sistema.reservarRefeicao("est1", dia("2027-03-06"), "ALMOCO", "TRADICIONAL"); // sábado
      expect(r.ok).toBe(true);
    });

    test("aluno pode reservar jantar em um domingo", () => {
      agora = d("2027-03-01 08:00");
      const r = sistema.reservarRefeicao("est1", dia("2027-03-07"), "JANTAR", "TRADICIONAL"); // domingo
      expect(r.ok).toBe(true);
    });

    test("data com horário diferente de meia-noite é tratada como o mesmo dia", () => {
      agora = d("2027-03-01 08:00");
      const r = sistema.reservarRefeicao("est1", d("2027-03-02 18:45"), "ALMOCO", "TRADICIONAL");
      expect(r.ok).toBe(true);
      const r2 = sistema.reservarRefeicao("est1", dia("2027-03-02"), "ALMOCO", "TRADICIONAL");
      expect(r2.ok).toBe(false); // mesma refeição, mesmo dia
    });
  });

  // HU02 — Reserva de refeição pelo servidor
  describe("HU02 — Reserva de refeição pelo servidor", () => {
    test("servidor não pode reservar jantar", () => {
      agora = d("2027-03-01 08:00");
      const r = sistema.reservarRefeicao("srv1", dia("2027-03-02"), "JANTAR", "TRADICIONAL");
      expect(r.ok).toBe(false);
    });

    test("servidor não pode reservar almoço em um sábado", () => {
      agora = d("2027-03-01 08:00");
      const r = sistema.reservarRefeicao("srv1", dia("2027-03-06"), "ALMOCO", "TRADICIONAL"); // sábado
      expect(r.ok).toBe(false);
    });

    test("servidor pode reservar almoço em dia útil dentro do prazo e recebe confirmação", () => {
      agora = d("2027-03-01 08:00");
      const r = sistema.reservarRefeicao("srv1", dia("2027-03-02"), "ALMOCO", "VEGETARIANO");
      expect(r.ok).toBe(true);
      expect(notificador.notificar).toHaveBeenCalled();
      const [email] = notificador.notificar.mock.calls[0];
      expect(email).toBe("marcos@ufc.br");
    });
  });

  // HU03 — Restrição a uma reserva por refeição por pessoa
  describe("HU03 — Restrição a uma reserva por refeição por pessoa", () => {
    test("não pode reservar dois almoços para o mesmo dia", () => {
      agora = d("2027-03-01 08:00");
      const r1 = sistema.reservarRefeicao("est1", dia("2027-03-02"), "ALMOCO", "TRADICIONAL");
      expect(r1.ok).toBe(true);
      const r2 = sistema.reservarRefeicao("est1", dia("2027-03-02"), "ALMOCO", "VEGETARIANO");
      expect(r2.ok).toBe(false);
    });

    test("pode reservar almoço e jantar para o mesmo dia", () => {
      agora = d("2027-03-01 08:00");
      const r1 = sistema.reservarRefeicao("est1", dia("2027-03-02"), "ALMOCO", "TRADICIONAL");
      const r2 = sistema.reservarRefeicao("est1", dia("2027-03-02"), "JANTAR", "VEGETARIANO");
      expect(r1.ok).toBe(true);
      expect(r2.ok).toBe(true);
    });

    test("após cancelar, pode reservar novamente a mesma refeição no mesmo dia", () => {
      agora = d("2027-03-01 08:00");
      const r1 = sistema.reservarRefeicao("est1", dia("2027-03-02"), "ALMOCO", "TRADICIONAL");
      expect(r1.ok).toBe(true);
      if (!r1.ok) return;
      const c = sistema.cancelarReserva("est1", r1.valor.id);
      expect(c.ok).toBe(true);
      const r2 = sistema.reservarRefeicao("est1", dia("2027-03-02"), "ALMOCO", "VEGETARIANO");
      expect(r2.ok).toBe(true);
    });
  });

  // HU04 — Limite de reservas futuras por pessoa
  describe("HU04 — Limite de reservas futuras por pessoa", () => {
    test("não pode fazer quinta reserva futura", () => {
      agora = d("2027-03-01 08:00");
      // 4 reservas futuras: almoço e jantar de 02/03 e almoço e jantar de 03/03
      expect(sistema.reservarRefeicao("est1", dia("2027-03-02"), "ALMOCO", "TRADICIONAL").ok).toBe(true);
      expect(sistema.reservarRefeicao("est1", dia("2027-03-02"), "JANTAR", "TRADICIONAL").ok).toBe(true);
      expect(sistema.reservarRefeicao("est1", dia("2027-03-03"), "ALMOCO", "TRADICIONAL").ok).toBe(true);
      expect(sistema.reservarRefeicao("est1", dia("2027-03-03"), "JANTAR", "TRADICIONAL").ok).toBe(true);
      const r5 = sistema.reservarRefeicao("est1", dia("2027-03-04"), "ALMOCO", "TRADICIONAL");
      expect(r5.ok).toBe(false);
    });

    test("quando uma refeição futura começa a ser servida, a vaga é liberada", () => {
      agora = d("2027-03-01 08:00");
      expect(sistema.reservarRefeicao("est1", dia("2027-03-02"), "ALMOCO", "TRADICIONAL").ok).toBe(true);
      expect(sistema.reservarRefeicao("est1", dia("2027-03-02"), "JANTAR", "TRADICIONAL").ok).toBe(true);
      expect(sistema.reservarRefeicao("est1", dia("2027-03-03"), "ALMOCO", "TRADICIONAL").ok).toBe(true);
      expect(sistema.reservarRefeicao("est1", dia("2027-03-03"), "JANTAR", "TRADICIONAL").ok).toBe(true);
      // agora é depois do início do almoço de 02/03 (09h), então essa reserva deixa de ser "futura"
      agora = d("2027-03-02 10:00");
      const r = sistema.reservarRefeicao("est1", dia("2027-03-04"), "ALMOCO", "TRADICIONAL");
      expect(r.ok).toBe(true);
    });

    test("ao cancelar uma reserva futura, pode fazer nova reserva", () => {
      agora = d("2027-03-01 08:00");
      const r1 = sistema.reservarRefeicao("est1", dia("2027-03-02"), "ALMOCO", "TRADICIONAL");
      expect(r1.ok).toBe(true);
      expect(sistema.reservarRefeicao("est1", dia("2027-03-02"), "JANTAR", "TRADICIONAL").ok).toBe(true);
      expect(sistema.reservarRefeicao("est1", dia("2027-03-03"), "ALMOCO", "TRADICIONAL").ok).toBe(true);
      expect(sistema.reservarRefeicao("est1", dia("2027-03-03"), "JANTAR", "TRADICIONAL").ok).toBe(true);
      if (!r1.ok) return;
      expect(sistema.cancelarReserva("est1", r1.valor.id).ok).toBe(true);
      const r5 = sistema.reservarRefeicao("est1", dia("2027-03-04"), "ALMOCO", "TRADICIONAL");
      expect(r5.ok).toBe(true);
    });

    test("reservas canceladas não contam para o limite", () => {
      agora = d("2027-03-01 08:00");
      const r1 = sistema.reservarRefeicao("est1", dia("2027-03-02"), "ALMOCO", "TRADICIONAL");
      expect(r1.ok).toBe(true);
      if (!r1.ok) return;
      expect(sistema.cancelarReserva("est1", r1.valor.id).ok).toBe(true);
      // agora tem 0 futuras; pode fazer 4
      expect(sistema.reservarRefeicao("est1", dia("2027-03-02"), "ALMOCO", "TRADICIONAL").ok).toBe(true);
      expect(sistema.reservarRefeicao("est1", dia("2027-03-02"), "JANTAR", "TRADICIONAL").ok).toBe(true);
      expect(sistema.reservarRefeicao("est1", dia("2027-03-03"), "ALMOCO", "TRADICIONAL").ok).toBe(true);
      expect(sistema.reservarRefeicao("est1", dia("2027-03-03"), "JANTAR", "TRADICIONAL").ok).toBe(true);
      expect(sistema.reservarRefeicao("est1", dia("2027-03-04"), "ALMOCO", "TRADICIONAL").ok).toBe(false);
    });
  });

  // HU05 — Controle de vagas por refeição
  describe("HU05 — Controle de vagas por refeição", () => {
    test("quando as vagas de almoço se esgotam, nova reserva é recusada", () => {
      agora = d("2027-03-01 08:00");
      expect(sistema.reservarRefeicao("est1", dia("2027-03-02"), "ALMOCO", "TRADICIONAL").ok).toBe(true);
      expect(sistema.reservarRefeicao("est2", dia("2027-03-02"), "ALMOCO", "TRADICIONAL").ok).toBe(true);
      expect(sistema.reservarRefeicao("est3", dia("2027-03-02"), "ALMOCO", "VEGETARIANO").ok).toBe(true);
      const r = sistema.reservarRefeicao("est4", dia("2027-03-02"), "ALMOCO", "TRADICIONAL");
      expect(r.ok).toBe(false);
    });

    test("quando as vagas de jantar se esgotam, nova reserva é recusada", () => {
      agora = d("2027-03-01 08:00");
      expect(sistema.reservarRefeicao("est1", dia("2027-03-02"), "JANTAR", "TRADICIONAL").ok).toBe(true);
      expect(sistema.reservarRefeicao("est2", dia("2027-03-02"), "JANTAR", "TRADICIONAL").ok).toBe(true);
      const r = sistema.reservarRefeicao("est3", dia("2027-03-02"), "JANTAR", "VEGETARIANO");
      expect(r.ok).toBe(false);
    });

    test("vaga liberada por cancelamento permite nova reserva", () => {
      agora = d("2027-03-01 08:00");
      const r1 = sistema.reservarRefeicao("est1", dia("2027-03-02"), "ALMOCO", "TRADICIONAL");
      expect(r1.ok).toBe(true);
      expect(sistema.reservarRefeicao("est2", dia("2027-03-02"), "ALMOCO", "TRADICIONAL").ok).toBe(true);
      expect(sistema.reservarRefeicao("est3", dia("2027-03-02"), "ALMOCO", "TRADICIONAL").ok).toBe(true);
      expect(sistema.reservarRefeicao("est4", dia("2027-03-02"), "ALMOCO", "TRADICIONAL").ok).toBe(false);
      if (!r1.ok) return;
      expect(sistema.cancelarReserva("est1", r1.valor.id).ok).toBe(true);
      const r = sistema.reservarRefeicao("est4", dia("2027-03-02"), "ALMOCO", "TRADICIONAL");
      expect(r.ok).toBe(true);
    });

    test("vagas são independentes por dia", () => {
      agora = d("2027-03-01 08:00");
      expect(sistema.reservarRefeicao("est1", dia("2027-03-02"), "ALMOCO", "TRADICIONAL").ok).toBe(true);
      expect(sistema.reservarRefeicao("est2", dia("2027-03-02"), "ALMOCO", "TRADICIONAL").ok).toBe(true);
      expect(sistema.reservarRefeicao("est3", dia("2027-03-02"), "ALMOCO", "TRADICIONAL").ok).toBe(true);
      expect(sistema.reservarRefeicao("est4", dia("2027-03-02"), "ALMOCO", "TRADICIONAL").ok).toBe(false);
      // outro dia ainda tem vagas
      expect(sistema.reservarRefeicao("est4", dia("2027-03-03"), "ALMOCO", "TRADICIONAL").ok).toBe(true);
    });
  });

  // HU06 — Cancelamento de reserva pelo usuário
  describe("HU06 — Cancelamento de reserva pelo usuário", () => {
    test("aluno cancela almoço antes das 09h do dia da refeição", () => {
      agora = d("2027-03-01 08:00");
      const r = sistema.reservarRefeicao("est1", dia("2027-03-02"), "ALMOCO", "TRADICIONAL");
      expect(r.ok).toBe(true);
      if (!r.ok) return;
      agora = d("2027-03-02 08:59");
      const c = sistema.cancelarReserva("est1", r.valor.id);
      expect(c.ok).toBe(true);
    });

    test("aluno cancela jantar antes das 15h do dia da refeição", () => {
      agora = d("2027-03-01 08:00");
      const r = sistema.reservarRefeicao("est1", dia("2027-03-02"), "JANTAR", "TRADICIONAL");
      expect(r.ok).toBe(true);
      if (!r.ok) return;
      agora = d("2027-03-02 14:59");
      const c = sistema.cancelarReserva("est1", r.valor.id);
      expect(c.ok).toBe(true);
    });

    test("aluno não pode cancelar almoço após as 09h", () => {
      agora = d("2027-03-01 08:00");
      const r = sistema.reservarRefeicao("est1", dia("2027-03-02"), "ALMOCO", "TRADICIONAL");
      expect(r.ok).toBe(true);
      if (!r.ok) return;
      agora = d("2027-03-02 09:01");
      const c = sistema.cancelarReserva("est1", r.valor.id);
      expect(c.ok).toBe(false);
    });

    test("aluno não pode cancelar jantar após as 15h", () => {
      agora = d("2027-03-01 08:00");
      const r = sistema.reservarRefeicao("est1", dia("2027-03-02"), "JANTAR", "TRADICIONAL");
      expect(r.ok).toBe(true);
      if (!r.ok) return;
      agora = d("2027-03-02 15:01");
      const c = sistema.cancelarReserva("est1", r.valor.id);
      expect(c.ok).toBe(false);
    });

    test("cancelamento libera a vaga", () => {
      agora = d("2027-03-01 08:00");
      const r1 = sistema.reservarRefeicao("est1", dia("2027-03-02"), "ALMOCO", "TRADICIONAL");
      expect(r1.ok).toBe(true);
      expect(sistema.reservarRefeicao("est2", dia("2027-03-02"), "ALMOCO", "TRADICIONAL").ok).toBe(true);
      expect(sistema.reservarRefeicao("est3", dia("2027-03-02"), "ALMOCO", "TRADICIONAL").ok).toBe(true);
      expect(sistema.reservarRefeicao("est4", dia("2027-03-02"), "ALMOCO", "TRADICIONAL").ok).toBe(false);
      if (!r1.ok) return;
      agora = d("2027-03-02 08:00");
      expect(sistema.cancelarReserva("est1", r1.valor.id).ok).toBe(true);
      expect(sistema.reservarRefeicao("est4", dia("2027-03-02"), "ALMOCO", "TRADICIONAL").ok).toBe(true);
    });

    test("usuário não pode cancelar reserva de outra pessoa", () => {
      agora = d("2027-03-01 08:00");
      const r = sistema.reservarRefeicao("est1", dia("2027-03-02"), "ALMOCO", "TRADICIONAL");
      expect(r.ok).toBe(true);
      if (!r.ok) return;
      const c = sistema.cancelarReserva("est2", r.valor.id);
      expect(c.ok).toBe(false);
    });

    test("cancelar reserva inexistente falha", () => {
      const c = sistema.cancelarReserva("est1", "reserva-inexistente");
      expect(c.ok).toBe(false);
    });

    test("cancelar reserva já cancelada falha", () => {
      agora = d("2027-03-01 08:00");
      const r = sistema.reservarRefeicao("est1", dia("2027-03-02"), "ALMOCO", "TRADICIONAL");
      expect(r.ok).toBe(true);
      if (!r.ok) return;
      expect(sistema.cancelarReserva("est1", r.valor.id).ok).toBe(true);
      expect(sistema.cancelarReserva("est1", r.valor.id).ok).toBe(false);
    });
  });

  // HU07 — Cancelamento pela administração
  describe("HU07 — Cancelamento pela administração", () => {
    test("administração cancela reserva após o horário-limite do usuário", () => {
      agora = d("2027-03-01 08:00");
      const r = sistema.reservarRefeicao("est1", dia("2027-03-02"), "ALMOCO", "TRADICIONAL");
      expect(r.ok).toBe(true);
      if (!r.ok) return;
      agora = d("2027-03-02 12:00"); // bem depois das 09h
      const c = sistema.cancelarReserva("adm", r.valor.id);
      expect(c.ok).toBe(true);
    });

    test("cancelamento pela administração libera a vaga", () => {
      agora = d("2027-03-01 08:00");
      const r1 = sistema.reservarRefeicao("est1", dia("2027-03-02"), "ALMOCO", "TRADICIONAL");
      expect(r1.ok).toBe(true);
      expect(sistema.reservarRefeicao("est2", dia("2027-03-02"), "ALMOCO", "TRADICIONAL").ok).toBe(true);
      expect(sistema.reservarRefeicao("est3", dia("2027-03-02"), "ALMOCO", "TRADICIONAL").ok).toBe(true);
      expect(sistema.reservarRefeicao("est4", dia("2027-03-02"), "ALMOCO", "TRADICIONAL").ok).toBe(false);
      if (!r1.ok) return;
      agora = d("2027-03-02 12:00");
      expect(sistema.cancelarReserva("adm", r1.valor.id).ok).toBe(true);
      expect(sistema.reservarRefeicao("est4", dia("2027-03-02"), "ALMOCO", "TRADICIONAL").ok).toBe(true);
    });

    test("administração pode cancelar reserva de jantar em cima da hora", () => {
      agora = d("2027-03-01 08:00");
      const r = sistema.reservarRefeicao("est1", dia("2027-03-02"), "JANTAR", "TRADICIONAL");
      expect(r.ok).toBe(true);
      if (!r.ok) return;
      agora = d("2027-03-02 20:00");
      const c = sistema.cancelarReserva("adm", r.valor.id);
      expect(c.ok).toBe(true);
    });
  });

  // HU09 — Confirmação de reserva por e-mail
  describe("HU09 — Confirmação de reserva por e-mail", () => {
    test("reserva com sucesso envia e-mail para o usuário", () => {
      agora = d("2027-03-01 08:00");
      const r = sistema.reservarRefeicao("est1", dia("2027-03-02"), "ALMOCO", "TRADICIONAL");
      expect(r.ok).toBe(true);
      expect(notificador.notificar).toHaveBeenCalledTimes(1);
      const [email] = notificador.notificar.mock.calls[0];
      expect(email).toBe("lucas@alu.ufc.br");
    });

    test("e-mail contém a identificação do prato", () => {
      agora = d("2027-03-01 08:00");
      sistema.reservarRefeicao("est1", dia("2027-03-02"), "ALMOCO", "VEGETARIANO");
      expect(notificador.notificar).toHaveBeenCalledTimes(1);
      const [, mensagem] = notificador.notificar.mock.calls[0];
      expect(String(mensagem).toLowerCase()).toContain("vegetariano");
    });

    test("reserva que falha não envia e-mail", () => {
      agora = d("2027-03-02 09:30");
      const r = sistema.reservarRefeicao("est1", dia("2027-03-02"), "ALMOCO", "TRADICIONAL");
      expect(r.ok).toBe(false);
      expect(notificador.notificar).not.toHaveBeenCalled();
    });

    test("cada reserva bem-sucedida gera um e-mail", () => {
      agora = d("2027-03-01 08:00");
      sistema.reservarRefeicao("est1", dia("2027-03-02"), "ALMOCO", "TRADICIONAL");
      sistema.reservarRefeicao("est2", dia("2027-03-02"), "ALMOCO", "VEGETARIANO");
      expect(notificador.notificar).toHaveBeenCalledTimes(2);
    });
  });

  // HU10 — Relatório de quantidades para a cozinha
  describe("HU10 — Relatório de quantidades para a cozinha", () => {
    test("resumo reflete as reservas feitas", () => {
      agora = d("2027-03-01 08:00");
      sistema.reservarRefeicao("est1", dia("2027-03-02"), "ALMOCO", "TRADICIONAL");
      sistema.reservarRefeicao("est2", dia("2027-03-02"), "ALMOCO", "TRADICIONAL");
      sistema.reservarRefeicao("est3", dia("2027-03-02"), "ALMOCO", "VEGETARIANO");
      const resumo = sistema.resumoDaRefeicao(dia("2027-03-02"), "ALMOCO");
      expect(resumo.tradicional).toBe(2);
      expect(resumo.vegetariano).toBe(1);
    });

    test("resumo vazio quando não há reservas", () => {
      const resumo = sistema.resumoDaRefeicao(dia("2027-03-02"), "ALMOCO");
      expect(resumo.tradicional).toBe(0);
      expect(resumo.vegetariano).toBe(0);
    });

    test("resumo é atualizado após cancelamento", () => {
      agora = d("2027-03-01 08:00");
      const r = sistema.reservarRefeicao("est1", dia("2027-03-02"), "ALMOCO", "TRADICIONAL");
      expect(r.ok).toBe(true);
      sistema.reservarRefeicao("est2", dia("2027-03-02"), "ALMOCO", "TRADICIONAL");
      expect(sistema.resumoDaRefeicao(dia("2027-03-02"), "ALMOCO").tradicional).toBe(2);
      if (!r.ok) return;
      expect(sistema.cancelarReserva("est1", r.valor.id).ok).toBe(true);
      expect(sistema.resumoDaRefeicao(dia("2027-03-02"), "ALMOCO").tradicional).toBe(1);
    });

    test("resumo separa almoço e jantar do mesmo dia", () => {
      agora = d("2027-03-01 08:00");
      sistema.reservarRefeicao("est1", dia("2027-03-02"), "ALMOCO", "TRADICIONAL");
      sistema.reservarRefeicao("est1", dia("2027-03-02"), "JANTAR", "VEGETARIANO");
      const almoco = sistema.resumoDaRefeicao(dia("2027-03-02"), "ALMOCO");
      const jantar = sistema.resumoDaRefeicao(dia("2027-03-02"), "JANTAR");
      expect(almoco.tradicional).toBe(1);
      expect(almoco.vegetariano).toBe(0);
      expect(jantar.tradicional).toBe(0);
      expect(jantar.vegetariano).toBe(1);
    });

    test("resumo separa dias diferentes", () => {
      agora = d("2027-03-01 08:00");
      sistema.reservarRefeicao("est1", dia("2027-03-02"), "ALMOCO", "TRADICIONAL");
      sistema.reservarRefeicao("est2", dia("2027-03-03"), "ALMOCO", "TRADICIONAL");
      expect(sistema.resumoDaRefeicao(dia("2027-03-02"), "ALMOCO").tradicional).toBe(1);
      expect(sistema.resumoDaRefeicao(dia("2027-03-03"), "ALMOCO").tradicional).toBe(1);
    });

    test("resumo considera data com horário como o mesmo dia", () => {
      agora = d("2027-03-01 08:00");
      sistema.reservarRefeicao("est1", d("2027-03-02 18:00"), "ALMOCO", "TRADICIONAL");
      const resumo = sistema.resumoDaRefeicao(dia("2027-03-02"), "ALMOCO");
      expect(resumo.tradicional).toBe(1);
    });
  });

  // Validações gerais / casos de borda
  describe("Validações gerais", () => {
    test("reserva com usuário inexistente falha", () => {
      agora = d("2027-03-01 08:00");
      const r = sistema.reservarRefeicao("nao-existe", dia("2027-03-02"), "ALMOCO", "TRADICIONAL");
      expect(r.ok).toBe(false);
    });

    test("reserva com usuário administração falha", () => {
      agora = d("2027-03-01 08:00");
      const r = sistema.reservarRefeicao("adm", dia("2027-03-02"), "ALMOCO", "TRADICIONAL");
      expect(r.ok).toBe(false);
    });

    test("reserva para data no passado falha", () => {
      agora = d("2027-03-02 08:00");
      const r = sistema.reservarRefeicao("est1", dia("2027-03-01"), "ALMOCO", "TRADICIONAL");
      expect(r.ok).toBe(false);
    });

    test("reserva bem-sucedida retorna o valor com os dados corretos", () => {
      agora = d("2027-03-01 08:00");
      const dataReserva = dia("2027-03-02");
      const r = sistema.reservarRefeicao("est1", dataReserva, "ALMOCO", "TRADICIONAL");
      expect(r.ok).toBe(true);
      if (!r.ok) return;
      expect(r.valor.usuarioId).toBe("est1");
      expect(r.valor.refeicao).toBe("ALMOCO");
      expect(r.valor.prato).toBe("TRADICIONAL");
      expect(r.valor.status).toBe("ATIVA");
      expect(r.valor.data.getFullYear()).toBe(2027);
      expect(r.valor.data.getMonth()).toBe(2); // março
      expect(r.valor.data.getDate()).toBe(2);
    });

    test("cancelamento retorna a reserva com status CANCELADA", () => {
      agora = d("2027-03-01 08:00");
      const r = sistema.reservarRefeicao("est1", dia("2027-03-02"), "ALMOCO", "TRADICIONAL");
      expect(r.ok).toBe(true);
      if (!r.ok) return;
      const c = sistema.cancelarReserva("est1", r.valor.id);
      expect(c.ok).toBe(true);
      if (!c.ok) return;
      expect(c.valor.status).toBe("CANCELADA");
    });

    test("duas reservas distintas têm ids diferentes", () => {
      agora = d("2027-03-01 08:00");
      const r1 = sistema.reservarRefeicao("est1", dia("2027-03-02"), "ALMOCO", "TRADICIONAL");
      const r2 = sistema.reservarRefeicao("est1", dia("2027-03-02"), "JANTAR", "VEGETARIANO");
      expect(r1.ok).toBe(true);
      expect(r2.ok).toBe(true);
      if (!r1.ok || !r2.ok) return;
      expect(r1.valor.id).not.toBe(r2.valor.id);
    });

    test("reserva de cada tipo de prato conta separadamente no resumo", () => {
      agora = d("2027-03-01 08:00");
      sistema.reservarRefeicao("est1", dia("2027-03-02"), "JANTAR", "TRADICIONAL");
      sistema.reservarRefeicao("est2", dia("2027-03-02"), "JANTAR", "VEGETARIANO");
      const resumo = sistema.resumoDaRefeicao(dia("2027-03-02"), "JANTAR");
      expect(resumo.tradicional).toBe(1);
      expect(resumo.vegetariano).toBe(1);
    });
  });
});
```
