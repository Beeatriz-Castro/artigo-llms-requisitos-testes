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
  describe("HU-01 e HU-02 — Reserva de refeição por perfil, dias, prazos e vagas", () => {
    test("estudante reserva almoço e jantar em dia útil respeitando os prazos", () => {
      const almoco = sistema.reservarRefeicao("est1", dia("2027-03-01"), "ALMOCO", "TRADICIONAL");
      const jantar = sistema.reservarRefeicao("est1", dia("2027-03-01"), "JANTAR", "VEGETARIANO");

      expect(almoco.ok).toBe(true);
      if (almoco.ok) {
        expect(almoco.valor.usuarioId).toBe("est1");
        expect(almoco.valor.refeicao).toBe("ALMOCO");
        expect(almoco.valor.prato).toBe("TRADICIONAL");
        expect(almoco.valor.status).toBe("ATIVA");
        expect(almoco.valor.data).toEqual(dia("2027-03-01"));
      }

      expect(jantar.ok).toBe(true);
      if (jantar.ok) {
        expect(jantar.valor.usuarioId).toBe("est1");
        expect(jantar.valor.refeicao).toBe("JANTAR");
        expect(jantar.valor.prato).toBe("VEGETARIANO");
        expect(jantar.valor.status).toBe("ATIVA");
      }
    });

    test("ignora o horário informado no parâmetro data, considerando apenas o dia", () => {
      const dataComHorario = d("2027-03-02 23:45");
      const resultado = sistema.reservarRefeicao("est1", dataComHorario, "ALMOCO", "TRADICIONAL");

      expect(resultado.ok).toBe(true);
      if (resultado.ok) {
        expect(resultado.valor.data).toEqual(dia("2027-03-02"));
      }
    });

    test("estudante pode reservar almoço no sábado, mas não jantar no sábado", () => {
      // 2027-03-06 é sábado
      const almocoSabado = sistema.reservarRefeicao("est1", dia("2027-03-06"), "ALMOCO", "TRADICIONAL");
      const jantarSabado = sistema.reservarRefeicao("est1", dia("2027-03-06"), "JANTAR", "TRADICIONAL");

      expect(almocoSabado.ok).toBe(true);
      expect(jantarSabado.ok).toBe(false);
    });

    test("impede reserva no domingo para qualquer refeição", () => {
      // 2027-03-07 é domingo
      const almocoDomingo = sistema.reservarRefeicao("est1", dia("2027-03-07"), "ALMOCO", "TRADICIONAL");
      const jantarDomingo = sistema.reservarRefeicao("est1", dia("2027-03-07"), "JANTAR", "VEGETARIANO");

      expect(almocoDomingo.ok).toBe(false);
      expect(jantarDomingo.ok).toBe(false);
    });

    test("servidor pode reservar almoço de segunda a sexta, mas não jantar nem sábado", () => {
      const almocoSegunda = sistema.reservarRefeicao("srv1", dia("2027-03-01"), "ALMOCO", "TRADICIONAL");
      const jantarSegunda = sistema.reservarRefeicao("srv1", dia("2027-03-01"), "JANTAR", "TRADICIONAL");
      const almocoSabado = sistema.reservarRefeicao("srv1", dia("2027-03-06"), "ALMOCO", "TRADICIONAL");

      expect(almocoSegunda.ok).toBe(true);
      expect(jantarSegunda.ok).toBe(false);
      expect(almocoSabado.ok).toBe(false);
    });

    test("impede reserva de almoço após as 9h do mesmo dia e permite exatamente às 9h", () => {
      agora = d("2027-03-01 09:00");
      const noLimite = sistema.reservarRefeicao("est1", dia("2027-03-01"), "ALMOCO", "TRADICIONAL");
      expect(noLimite.ok).toBe(true);

      agora = d("2027-03-01 09:01");
      const aposLimite = sistema.reservarRefeicao("est2", dia("2027-03-01"), "ALMOCO", "TRADICIONAL");
      expect(aposLimite.ok).toBe(false);
    });

    test("impede reserva de jantar após as 15h do mesmo dia e permite exatamente às 15h", () => {
      agora = d("2027-03-01 15:00");
      const noLimite = sistema.reservarRefeicao("est1", dia("2027-03-01"), "JANTAR", "TRADICIONAL");
      expect(noLimite.ok).toBe(true);

      agora = d("2027-03-01 15:01");
      const aposLimite = sistema.reservarRefeicao("est2", dia("2027-03-01"), "JANTAR", "TRADICIONAL");
      expect(aposLimite.ok).toBe(false);
    });

    test("permite reserva com até 7 dias de antecedência e impede acima de 7 dias ou data passada", () => {
      // Hoje é segunda, 2027-03-01. 7 dias depois é segunda, 2027-03-08.
      const seteDias = sistema.reservarRefeicao("est1", dia("2027-03-08"), "ALMOCO", "TRADICIONAL");
      const oitoDias = sistema.reservarRefeicao("est1", dia("2027-03-09"), "ALMOCO", "TRADICIONAL");
      const passado = sistema.reservarRefeicao("est1", dia("2027-02-28"), "ALMOCO", "TRADICIONAL");

      expect(seteDias.ok).toBe(true);
      expect(oitoDias.ok).toBe(false);
      expect(passado.ok).toBe(false);
    });

    test("bloqueia reserva quando as vagas da refeição no dia se esgotam", () => {
      // Limite de almoço = 3
      expect(sistema.reservarRefeicao("est1", dia("2027-03-02"), "ALMOCO", "TRADICIONAL").ok).toBe(true);
      expect(sistema.reservarRefeicao("est2", dia("2027-03-02"), "ALMOCO", "VEGETARIANO").ok).toBe(true);
      expect(sistema.reservarRefeicao("srv1", dia("2027-03-02"), "ALMOCO", "TRADICIONAL").ok).toBe(true);

      const quartaReserva = sistema.reservarRefeicao("est3", dia("2027-03-02"), "ALMOCO", "TRADICIONAL");
      expect(quartaReserva.ok).toBe(false);
    });

    test("impede reserva para usuário inexistente ou perfil de administração", () => {
      const inexistente = sistema.reservarRefeicao("nao-existe", dia("2027-03-02"), "ALMOCO", "TRADICIONAL");
      const admin = sistema.reservarRefeicao("adm", dia("2027-03-02"), "ALMOCO", "TRADICIONAL");

      expect(inexistente.ok).toBe(false);
      expect(admin.ok).toBe(false);
    });
  });

  describe("HU-03 — Impedir reserva duplicada na mesma refeição", () => {
    test("impede duas reservas ativas do mesmo usuário para a mesma refeição e dia", () => {
      const primeira = sistema.reservarRefeicao("est1", dia("2027-03-02"), "ALMOCO", "TRADICIONAL");
      const duplicada = sistema.reservarRefeicao("est1", dia("2027-03-02"), "ALMOCO", "VEGETARIANO");

      expect(primeira.ok).toBe(true);
      expect(duplicada.ok).toBe(false);
    });

    test("permite nova reserva na mesma refeição após cancelar a anterior dentro do prazo", () => {
      const primeira = sistema.reservarRefeicao("est1", dia("2027-03-02"), "ALMOCO", "TRADICIONAL");
      expect(primeira.ok).toBe(true);

      if (primeira.ok) {
        const cancelamento = sistema.cancelarReserva("est1", primeira.valor.id);
        expect(cancelamento.ok).toBe(true);
      }

      const novaReserva = sistema.reservarRefeicao("est1", dia("2027-03-02"), "ALMOCO", "VEGETARIANO");
      expect(novaReserva.ok).toBe(true);
    });
  });

  describe("HU-04 — Limite de 4 reservas ativas simultâneas por usuário", () => {
    test("bloqueia a quinta reserva futura ativa e libera após cancelamento", () => {
      const r1 = sistema.reservarRefeicao("est1", dia("2027-03-01"), "ALMOCO", "TRADICIONAL");
      const r2 = sistema.reservarRefeicao("est1", dia("2027-03-01"), "JANTAR", "TRADICIONAL");
      const r3 = sistema.reservarRefeicao("est1", dia("2027-03-02"), "ALMOCO", "TRADICIONAL");
      const r4 = sistema.reservarRefeicao("est1", dia("2027-03-02"), "JANTAR", "TRADICIONAL");

      expect(r1.ok).toBe(true);
      expect(r2.ok).toBe(true);
      expect(r3.ok).toBe(true);
      expect(r4.ok).toBe(true);

      const quinta = sistema.reservarRefeicao("est1", dia("2027-03-03"), "ALMOCO", "TRADICIONAL");
      expect(quinta.ok).toBe(false);

      if (r2.ok) {
        expect(sistema.cancelarReserva("est1", r2.valor.id).ok).toBe(true);
      }

      const quintaAposCancelar = sistema.reservarRefeicao("est1", dia("2027-03-03"), "ALMOCO", "TRADICIONAL");
      expect(quintaAposCancelar.ok).toBe(true);
    });

    test("libera o limite de reservas ativas quando uma reserva chega ao início do serviço (11h almoço / 17h jantar)", () => {
      expect(sistema.reservarRefeicao("est1", dia("2027-03-01"), "ALMOCO", "TRADICIONAL").ok).toBe(true);
      expect(sistema.reservarRefeicao("est1", dia("2027-03-01"), "JANTAR", "TRADICIONAL").ok).toBe(true);
      expect(sistema.reservarRefeicao("est1", dia("2027-03-02"), "ALMOCO", "TRADICIONAL").ok).toBe(true);
      expect(sistema.reservarRefeicao("est1", dia("2027-03-02"), "JANTAR", "TRADICIONAL").ok).toBe(true);

      // Antes das 11h de segunda, ainda possui 4 reservas ativas futuras
      agora = d("2027-03-01 10:59");
      expect(sistema.reservarRefeicao("est1", dia("2027-03-03"), "ALMOCO", "TRADICIONAL").ok).toBe(false);

      // Às 11h de segunda, o almoço do dia inicia e deixa de ocupar cota futura
      agora = d("2027-03-01 11:00");
      expect(sistema.reservarRefeicao("est1", dia("2027-03-03"), "ALMOCO", "TRADICIONAL").ok).toBe(true);
    });
  });

  describe("HU-06 e HU-07 — Cancelamento de reserva pelo usuário e pela administração", () => {
    test("usuário cancela própria reserva dentro do prazo, liberando a vaga para outro usuário", () => {
      // Lota as 2 vagas do jantar de 2027-03-01
      const r1 = sistema.reservarRefeicao("est1", dia("2027-03-01"), "JANTAR", "TRADICIONAL");
      const r2 = sistema.reservarRefeicao("est2", dia("2027-03-01"), "JANTAR", "VEGETARIANO");
      expect(r1.ok).toBe(true);
      expect(r2.ok).toBe(true);
      expect(sistema.reservarRefeicao("est3", dia("2027-03-01"), "JANTAR", "TRADICIONAL").ok).toBe(false);

      agora = d("2027-03-01 15:00");
      if (r1.ok) {
        const cancelamento = sistema.cancelarReserva("est1", r1.valor.id);
        expect(cancelamento.ok).toBe(true);
        if (cancelamento.ok) {
          expect(cancelamento.valor.status).toBe("CANCELADA");
        }
      }

      // Vaga devolvida permite que est3 reserve
      expect(sistema.reservarRefeicao("est3", dia("2027-03-01"), "JANTAR", "TRADICIONAL").ok).toBe(true);
    });

    test("impede usuário comum de cancelar após o horário limite (9h almoço / 15h jantar)", () => {
      const almoco = sistema.reservarRefeicao("est1", dia("2027-03-01"), "ALMOCO", "TRADICIONAL");
      const jantar = sistema.reservarRefeicao("est1", dia("2027-03-01"), "JANTAR", "TRADICIONAL");
      expect(almoco.ok).toBe(true);
      expect(jantar.ok).toBe(true);

      agora = d("2027-03-01 09:01");
      if (almoco.ok) {
        expect(sistema.cancelarReserva("est1", almoco.valor.id).ok).toBe(false);
      }

      agora = d("2027-03-01 15:01");
      if (jantar.ok) {
        expect(sistema.cancelarReserva("est1", jantar.valor.id).ok).toBe(false);
      }
    });

    test("impede usuário de cancelar reserva de outro usuário ou reserva já cancelada", () => {
      const reserva = sistema.reservarRefeicao("est1", dia("2027-03-02"), "ALMOCO", "TRADICIONAL");
      expect(reserva.ok).toBe(true);

      if (reserva.ok) {
        expect(sistema.cancelarReserva("est2", reserva.valor.id).ok).toBe(false);
        expect(sistema.cancelarReserva("est1", reserva.valor.id).ok).toBe(true);
        expect(sistema.cancelarReserva("est1", reserva.valor.id).ok).toBe(false);
      }

      expect(sistema.cancelarReserva("est1", "reserva-inexistente").ok).toBe(false);
    });

    test("administração pode cancelar uma reserva a qualquer momento, mesmo após o prazo limite", () => {
      const reserva = sistema.reservarRefeicao("est1", dia("2027-03-01"), "ALMOCO", "TRADICIONAL");
      expect(reserva.ok).toBe(true);

      agora = d("2027-03-01 10:30");
      if (reserva.ok) {
        const cancelamentoAdm = sistema.cancelarReserva("adm", reserva.valor.id);
        expect(cancelamentoAdm.ok).toBe(true);
        if (cancelamentoAdm.ok) {
          expect(cancelamentoAdm.valor.status).toBe("CANCELADA");
        }
      }
    });
  });

  describe("HU-08 — Notificação por e-mail ao concluir reserva", () => {
    test("envia notificação por e-mail ao usuário apenas quando a reserva é concluída com sucesso", () => {
      const sucesso = sistema.reservarRefeicao("est1", dia("2027-03-02"), "ALMOCO", "VEGETARIANO");
      expect(sucesso.ok).toBe(true);
      expect(notificador.notificar).toHaveBeenCalledTimes(1);
      expect(notificador.notificar.mock.calls[0][0]).toBe("lucas@alu.ufc.br");

      const mensagem = notificador.notificar.mock.calls[0][1];
      expect(mensagem.toLowerCase()).toContain("almoco");
      expect(mensagem.toLowerCase()).toContain("vegetariano");

      // Tentativa inválida não dispara notificação
      const falha = sistema.reservarRefeicao("est1", dia("2027-03-07"), "ALMOCO", "TRADICIONAL");
      expect(falha.ok).toBe(false);
      expect(notificador.notificar).toHaveBeenCalledTimes(1);
    });
  });

  describe("HU-11 — Quantitativo de pratos reservados por refeição e dia", () => {
    test("contabiliza pratos tradicionais e vegetarianos ativos e desconta reservas canceladas", () => {
      const dataAlvo = dia("2027-03-03");

      expect(sistema.resumoDaRefeicao(dataAlvo, "ALMOCO")).toEqual({
        tradicional: 0,
        vegetariano: 0,
      });

      const r1 = sistema.reservarRefeicao("est1", dataAlvo, "ALMOCO", "TRADICIONAL");
      const r2 = sistema.reservarRefeicao("est2", dataAlvo, "ALMOCO", "VEGETARIANO");
      const r3 = sistema.reservarRefeicao("srv1", dataAlvo, "ALMOCO", "TRADICIONAL");
      // Reserva em outra refeição não deve interferir no almoço
      const rJantar = sistema.reservarRefeicao("est1", dataAlvo, "JANTAR", "VEGETARIANO");

      expect(r1.ok && r2.ok && r3.ok && rJantar.ok).toBe(true);
      expect(sistema.resumoDaRefeicao(d("2027-03-03 18:00"), "ALMOCO")).toEqual({
        tradicional: 2,
        vegetariano: 1,
      });

      if (r1.ok) {
        expect(sistema.cancelarReserva("est1", r1.valor.id).ok).toBe(true);
      }

      expect(sistema.resumoDaRefeicao(dataAlvo, "ALMOCO")).toEqual({
        tradicional: 1,
        vegetariano: 1,
      });
    });
  });
});

```
