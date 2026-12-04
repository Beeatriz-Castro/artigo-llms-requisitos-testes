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
  describe("HU-01: Perfis autorizados a reservar", () => {
    test("estudante consegue fazer uma reserva válida e ela fica ativa", () => {
      const resultado = sistema.reservarRefeicao("est1", dia("2027-03-01"), "ALMOCO", "TRADICIONAL");
      expect(resultado.ok).toBe(true);
      if (resultado.ok) {
        expect(resultado.valor.usuarioId).toBe("est1");
        expect(resultado.valor.refeicao).toBe("ALMOCO");
        expect(resultado.valor.prato).toBe("TRADICIONAL");
        expect(resultado.valor.status).toBe("ATIVA");
      }
    });

    test("servidor consegue fazer uma reserva válida e ela fica ativa", () => {
      const resultado = sistema.reservarRefeicao("srv1", dia("2027-03-01"), "ALMOCO", "VEGETARIANO");
      expect(resultado.ok).toBe(true);
      if (resultado.ok) {
        expect(resultado.valor.usuarioId).toBe("srv1");
        expect(resultado.valor.status).toBe("ATIVA");
      }
    });

    test("administração não pode fazer reservas", () => {
      const resultado = sistema.reservarRefeicao("adm", dia("2027-03-01"), "ALMOCO", "TRADICIONAL");
      expect(resultado.ok).toBe(false);
    });

    test("usuário inexistente não pode fazer reservas", () => {
      const resultado = sistema.reservarRefeicao("inexistente", dia("2027-03-01"), "ALMOCO", "TRADICIONAL");
      expect(resultado.ok).toBe(false);
    });
  });

  describe("HU-02: Unicidade da reserva por pessoa e refeição", () => {
    test("recusa segunda reserva ativa da mesma pessoa para o mesmo almoço, mesmo com outro prato", () => {
      const primeira = sistema.reservarRefeicao("est1", dia("2027-03-02"), "ALMOCO", "TRADICIONAL");
      expect(primeira.ok).toBe(true);

      const segunda = sistema.reservarRefeicao("est1", dia("2027-03-02"), "ALMOCO", "VEGETARIANO");
      expect(segunda.ok).toBe(false);
    });

    test("ignora horário informado na data ao verificar duplicidade no mesmo dia", () => {
      const primeira = sistema.reservarRefeicao("est1", d("2027-03-02 07:00"), "ALMOCO", "TRADICIONAL");
      expect(primeira.ok).toBe(true);

      const segunda = sistema.reservarRefeicao("est1", d("2027-03-02 18:30"), "ALMOCO", "TRADICIONAL");
      expect(segunda.ok).toBe(false);
    });

    test("aceita reserva da mesma pessoa para o jantar do mesmo dia em que já tem almoço", () => {
      const almoco = sistema.reservarRefeicao("est1", dia("2027-03-02"), "ALMOCO", "TRADICIONAL");
      const jantar = sistema.reservarRefeicao("est1", dia("2027-03-02"), "JANTAR", "VEGETARIANO");

      expect(almoco.ok).toBe(true);
      expect(jantar.ok).toBe(true);
    });

    test("aceita reserva de outra pessoa para o mesmo almoço", () => {
      const r1 = sistema.reservarRefeicao("est1", dia("2027-03-02"), "ALMOCO", "TRADICIONAL");
      const r2 = sistema.reservarRefeicao("est2", dia("2027-03-02"), "ALMOCO", "TRADICIONAL");

      expect(r1.ok).toBe(true);
      expect(r2.ok).toBe(true);
    });

    test("aceita nova reserva da mesma pessoa para o mesmo almoço após cancelamento", () => {
      const primeira = sistema.reservarRefeicao("est1", dia("2027-03-02"), "ALMOCO", "TRADICIONAL");
      expect(primeira.ok).toBe(true);
      if (!primeira.ok) return;

      const cancelamento = sistema.cancelarReserva("est1", primeira.valor.id);
      expect(cancelamento.ok).toBe(true);

      const segunda = sistema.reservarRefeicao("est1", dia("2027-03-02"), "ALMOCO", "VEGETARIANO");
      expect(segunda.ok).toBe(true);
    });
  });

  describe("HU-03: Restrições específicas para servidores", () => {
    test("recusa jantar para servidor", () => {
      const resultado = sistema.reservarRefeicao("srv1", dia("2027-03-01"), "JANTAR", "TRADICIONAL");
      expect(resultado.ok).toBe(false);
    });

    test("recusa almoço de sábado para servidor", () => {
      // 2027-03-06 é sábado
      const resultado = sistema.reservarRefeicao("srv1", dia("2027-03-06"), "ALMOCO", "TRADICIONAL");
      expect(resultado.ok).toBe(false);
    });

    test("aceita almoço de segunda a sexta para servidor", () => {
      // 2027-03-05 é sexta-feira
      const resultado = sistema.reservarRefeicao("srv1", dia("2027-03-05"), "ALMOCO", "TRADICIONAL");
      expect(resultado.ok).toBe(true);
    });

    test("aceita jantar em dia útil e almoço no sábado para estudante", () => {
      const jantarUtil = sistema.reservarRefeicao("est1", dia("2027-03-01"), "JANTAR", "TRADICIONAL");
      const almocoSabado = sistema.reservarRefeicao("est1", dia("2027-03-06"), "ALMOCO", "VEGETARIANO");

      expect(jantarUtil.ok).toBe(true);
      expect(almocoSabado.ok).toBe(true);
    });
  });

  describe("HU-04: Prazos de antecedência e horários-limite para reservar", () => {
    test("aceita reserva do almoço de hoje exatamente às 09h00", () => {
      agora = d("2027-03-01 09:00");
      const resultado = sistema.reservarRefeicao("est1", dia("2027-03-01"), "ALMOCO", "TRADICIONAL");
      expect(resultado.ok).toBe(true);
    });

    test("recusa reserva do almoço de hoje às 09h01", () => {
      agora = d("2027-03-01 09:01");
      const resultado = sistema.reservarRefeicao("est1", dia("2027-03-01"), "ALMOCO", "TRADICIONAL");
      expect(resultado.ok).toBe(false);
    });

    test("aceita reserva do jantar de hoje exatamente às 15h00", () => {
      agora = d("2027-03-01 15:00");
      const resultado = sistema.reservarRefeicao("est1", dia("2027-03-01"), "JANTAR", "TRADICIONAL");
      expect(resultado.ok).toBe(true);
    });

    test("recusa reserva do jantar de hoje às 15h01", () => {
      agora = d("2027-03-01 15:01");
      const resultado = sistema.reservarRefeicao("est1", dia("2027-03-01"), "JANTAR", "TRADICIONAL");
      expect(resultado.ok).toBe(false);
    });

    test("aceita reserva com exatamente 7 dias de antecedência", () => {
      // Hoje é 2027-03-01 (segunda); daqui a 7 dias é 2027-03-08 (segunda)
      agora = d("2027-03-01 22:00");
      const resultado = sistema.reservarRefeicao("est1", dia("2027-03-08"), "ALMOCO", "TRADICIONAL");
      expect(resultado.ok).toBe(true);
    });

    test("recusa reserva com 8 dias de antecedência", () => {
      // Hoje é 2027-03-01; daqui a 8 dias é 2027-03-09
      const resultado = sistema.reservarRefeicao("est1", dia("2027-03-09"), "ALMOCO", "TRADICIONAL");
      expect(resultado.ok).toBe(false);
    });

    test("recusa reserva de um dia que já passou", () => {
      agora = d("2027-03-02 08:00");
      const resultado = sistema.reservarRefeicao("est1", dia("2027-03-01"), "ALMOCO", "TRADICIONAL");
      expect(resultado.ok).toBe(false);
    });
  });

  describe("HU-05: Dias e refeições de funcionamento do RU", () => {
    test("recusa reserva de jantar no sábado", () => {
      // 2027-03-06 é sábado
      const resultado = sistema.reservarRefeicao("est1", dia("2027-03-06"), "JANTAR", "TRADICIONAL");
      expect(resultado.ok).toBe(false);
    });

    test("aceita reserva de almoço no sábado para estudante", () => {
      // 2027-03-06 é sábado
      const resultado = sistema.reservarRefeicao("est1", dia("2027-03-06"), "ALMOCO", "TRADICIONAL");
      expect(resultado.ok).toBe(true);
    });

    test("recusa reserva de almoço e jantar no domingo", () => {
      // 2027-03-07 é domingo
      const almoco = sistema.reservarRefeicao("est1", dia("2027-03-07"), "ALMOCO", "TRADICIONAL");
      const jantar = sistema.reservarRefeicao("est1", dia("2027-03-07"), "JANTAR", "TRADICIONAL");

      expect(almoco.ok).toBe(false);
      expect(jantar.ok).toBe(false);
    });
  });

  describe("HU-06: Controle de vagas por refeição e por dia", () => {
    test("aceita até o limite de vagas (3 no almoço) e recusa quando esgotadas", () => {
      const dataAlmoco = dia("2027-03-02");

      const r1 = sistema.reservarRefeicao("est1", dataAlmoco, "ALMOCO", "TRADICIONAL");
      const r2 = sistema.reservarRefeicao("est2", dataAlmoco, "ALMOCO", "VEGETARIANO");
      const r3 = sistema.reservarRefeicao("est3", dataAlmoco, "ALMOCO", "TRADICIONAL");
      const r4 = sistema.reservarRefeicao("est4", dataAlmoco, "ALMOCO", "TRADICIONAL");

      expect(r1.ok).toBe(true);
      expect(r2.ok).toBe(true);
      expect(r3.ok).toBe(true);
      expect(r4.ok).toBe(false);
    });

    test("vagas esgotadas no almoço não impedem reserva no jantar do mesmo dia nem no almoço de outro dia", () => {
      const data = dia("2027-03-02");
      sistema.reservarRefeicao("est1", data, "ALMOCO", "TRADICIONAL");
      sistema.reservarRefeicao("est2", data, "ALMOCO", "TRADICIONAL");
      sistema.reservarRefeicao("est3", data, "ALMOCO", "TRADICIONAL");

      const jantarMesmoDia = sistema.reservarRefeicao("est4", data, "JANTAR", "TRADICIONAL");
      const almocoOutroDia = sistema.reservarRefeicao("est4", dia("2027-03-03"), "ALMOCO", "TRADICIONAL");

      expect(jantarMesmoDia.ok).toBe(true);
      expect(almocoOutroDia.ok).toBe(true);
    });

    test("cancelamento libera a vaga para outra pessoa reservar", () => {
      const data = dia("2027-03-02");
      const r1 = sistema.reservarRefeicao("est1", data, "ALMOCO", "TRADICIONAL");
      sistema.reservarRefeicao("est2", data, "ALMOCO", "TRADICIONAL");
      sistema.reservarRefeicao("est3", data, "ALMOCO", "TRADICIONAL");

      expect(r1.ok).toBe(true);
      if (!r1.ok) return;

      const cancelamento = sistema.cancelarReserva("est1", r1.valor.id);
      expect(cancelamento.ok).toBe(true);

      const r4 = sistema.reservarRefeicao("est4", data, "ALMOCO", "VEGETARIANO");
      expect(r4.ok).toBe(true);
    });
  });

  describe("HU-07: Limite de 4 reservas futuras ativas por pessoa", () => {
    test("recusa quinta reserva futura ativa da mesma pessoa", () => {
      const r1 = sistema.reservarRefeicao("est1", dia("2027-03-02"), "ALMOCO", "TRADICIONAL");
      const r2 = sistema.reservarRefeicao("est1", dia("2027-03-02"), "JANTAR", "TRADICIONAL");
      const r3 = sistema.reservarRefeicao("est1", dia("2027-03-03"), "ALMOCO", "TRADICIONAL");
      const r4 = sistema.reservarRefeicao("est1", dia("2027-03-03"), "JANTAR", "TRADICIONAL");
      const r5 = sistema.reservarRefeicao("est1", dia("2027-03-04"), "ALMOCO", "TRADICIONAL");

      expect(r1.ok).toBe(true);
      expect(r2.ok).toBe(true);
      expect(r3.ok).toBe(true);
      expect(r4.ok).toBe(true);
      expect(r5.ok).toBe(false);
    });

    test("limite de 4 reservas futuras é individual por pessoa", () => {
      sistema.reservarRefeicao("est1", dia("2027-03-02"), "ALMOCO", "TRADICIONAL");
      sistema.reservarRefeicao("est1", dia("2027-03-02"), "JANTAR", "TRADICIONAL");
      sistema.reservarRefeicao("est1", dia("2027-03-03"), "ALMOCO", "TRADICIONAL");
      sistema.reservarRefeicao("est1", dia("2027-03-03"), "JANTAR", "TRADICIONAL");

      const outraPessoa = sistema.reservarRefeicao("est2", dia("2027-03-04"), "ALMOCO", "TRADICIONAL");
      expect(outraPessoa.ok).toBe(true);
    });

    test("cancelar uma das 4 reservas futuras permite fazer uma nova", () => {
      const r1 = sistema.reservarRefeicao("est1", dia("2027-03-02"), "ALMOCO", "TRADICIONAL");
      sistema.reservarRefeicao("est1", dia("2027-03-02"), "JANTAR", "TRADICIONAL");
      sistema.reservarRefeicao("est1", dia("2027-03-03"), "ALMOCO", "TRADICIONAL");
      sistema.reservarRefeicao("est1", dia("2027-03-03"), "JANTAR", "TRADICIONAL");

      expect(r1.ok).toBe(true);
      if (!r1.ok) return;

      const cancelamento = sistema.cancelarReserva("est1", r1.valor.id);
      expect(cancelamento.ok).toBe(true);

      const novaReserva = sistema.reservarRefeicao("est1", dia("2027-03-04"), "ALMOCO", "TRADICIONAL");
      expect(novaReserva.ok).toBe(true);
    });

    test("reserva deixa de contar no limite quando o horário de servir começa (almoço às 11h, jantar às 17h)", () => {
      sistema.reservarRefeicao("est1", dia("2027-03-01"), "ALMOCO", "TRADICIONAL");
      sistema.reservarRefeicao("est1", dia("2027-03-01"), "JANTAR", "TRADICIONAL");
      sistema.reservarRefeicao("est1", dia("2027-03-02"), "ALMOCO", "TRADICIONAL");
      sistema.reservarRefeicao("est1", dia("2027-03-02"), "JANTAR", "TRADICIONAL");

      // Antes das 11h do dia 01/03 ainda há 4 reservas futuras
      agora = d("2027-03-01 10:59");
      expect(sistema.reservarRefeicao("est1", dia("2027-03-03"), "ALMOCO", "TRADICIONAL").ok).toBe(false);

      // Às 11h00 do dia 01/03 o almoço começou a ser servido -> sobram 3 futuras
      agora = d("2027-03-01 11:00");
      expect(sistema.reservarRefeicao("est1", dia("2027-03-03"), "ALMOCO", "TRADICIONAL").ok).toBe(true);

      // Agora novamente com 4 futuras; às 17h00 o jantar de hoje começa a ser servido -> sobram 3
      agora = d("2027-03-01 17:00");
      expect(sistema.reservarRefeicao("est1", dia("2027-03-03"), "JANTAR", "TRADICIONAL").ok).toBe(true);
    });
  });

  describe("HU-08: Cancelamento pelo titular e pela administração", () => {
    test("titular consegue cancelar reserva de almoço até as 09h00 do dia", () => {
      const reserva = sistema.reservarRefeicao("est1", dia("2027-03-01"), "ALMOCO", "TRADICIONAL");
      expect(reserva.ok).toBe(true);
      if (!reserva.ok) return;

      agora = d("2027-03-01 09:00");
      const cancelamento = sistema.cancelarReserva("est1", reserva.valor.id);
      expect(cancelamento.ok).toBe(true);
      if (cancelamento.ok) {
        expect(cancelamento.valor.status).toBe("CANCELADA");
      }
    });

    test("recusa cancelamento de almoço pelo titular às 09h01 do dia", () => {
      const reserva = sistema.reservarRefeicao("est1", dia("2027-03-01"), "ALMOCO", "TRADICIONAL");
      expect(reserva.ok).toBe(true);
      if (!reserva.ok) return;

      agora = d("2027-03-01 09:01");
      const cancelamento = sistema.cancelarReserva("est1", reserva.valor.id);
      expect(cancelamento.ok).toBe(false);
    });

    test("titular consegue cancelar reserva de jantar até as 15h00 do dia e falha às 15h01", () => {
      const r1 = sistema.reservarRefeicao("est1", dia("2027-03-01"), "JANTAR", "TRADICIONAL");
      const r2 = sistema.reservarRefeicao("est2", dia("2027-03-01"), "JANTAR", "TRADICIONAL");
      expect(r1.ok).toBe(true);
      expect(r2.ok).toBe(true);
      if (!r1.ok || !r2.ok) return;

      agora = d("2027-03-01 15:00");
      expect(sistema.cancelarReserva("est1", r1.valor.id).ok).toBe(true);

      agora = d("2027-03-01 15:01");
      expect(sistema.cancelarReserva("est2", r2.valor.id).ok).toBe(false);
    });

    test("recusa cancelamento quando solicitado por outro usuário comum", () => {
      const reserva = sistema.reservarRefeicao("est1", dia("2027-03-02"), "ALMOCO", "TRADICIONAL");
      expect(reserva.ok).toBe(true);
      if (!reserva.ok) return;

      const cancelamento = sistema.cancelarReserva("est2", reserva.valor.id);
      expect(cancelamento.ok).toBe(false);
    });

    test("administração consegue cancelar qualquer reserva mesmo após o horário-limite e durante/após o serviço", () => {
      const reserva = sistema.reservarRefeicao("est1", dia("2027-03-01"), "ALMOCO", "TRADICIONAL");
      expect(reserva.ok).toBe(true);
      if (!reserva.ok) return;

      agora = d("2027-03-01 12:30");
      const cancelamento = sistema.cancelarReserva("adm", reserva.valor.id);
      expect(cancelamento.ok).toBe(true);
      if (cancelamento.ok) {
        expect(cancelamento.valor.status).toBe("CANCELADA");
      }
    });

    test("recusa cancelamento de reserva inexistente ou já cancelada", () => {
      expect(sistema.cancelarReserva("est1", "reserva-inexistente").ok).toBe(false);

      const reserva = sistema.reservarRefeicao("est1", dia("2027-03-02"), "ALMOCO", "TRADICIONAL");
      expect(reserva.ok).toBe(true);
      if (!reserva.ok) return;

      expect(sistema.cancelarReserva("est1", reserva.valor.id).ok).toBe(true);
      expect(sistema.cancelarReserva("est1", reserva.valor.id).ok).toBe(false);
    });
  });

  describe("HU-09: Notificação por e-mail apenas na confirmação de reserva", () => {
    test("envia notificação para o e-mail de quem reservou quando a reserva é aceita", () => {
      const resultado = sistema.reservarRefeicao("est1", dia("2027-03-02"), "ALMOCO", "VEGETARIANO");
      expect(resultado.ok).toBe(true);
      expect(notificador.notificar).toHaveBeenCalledTimes(1);
      expect(notificador.notificar).toHaveBeenCalledWith("lucas@alu.ufc.br", expect.any(String));
    });

    test("não envia notificação quando a reserva é recusada", () => {
      const resultado = sistema.reservarRefeicao("adm", dia("2027-03-02"), "ALMOCO", "TRADICIONAL");
      expect(resultado.ok).toBe(false);
      expect(notificador.notificar).not.toHaveBeenCalled();
    });

    test("não envia notificação quando uma reserva é cancelada", () => {
      const reserva = sistema.reservarRefeicao("est1", dia("2027-03-02"), "ALMOCO", "TRADICIONAL");
      expect(reserva.ok).toBe(true);
      if (!reserva.ok) return;

      notificador.notificar.mockClear();

      const cancelamento = sistema.cancelarReserva("est1", reserva.valor.id);
      expect(cancelamento.ok).toBe(true);
      expect(notificador.notificar).not.toHaveBeenCalled();
    });
  });

  describe("HU-10: Resumo de pratos reservados por refeição e dia", () => {
    test("informa quantidade correta de pratos tradicionais e vegetarianos reservados", () => {
      const data = dia("2027-03-02");
      sistema.reservarRefeicao("est1", data, "ALMOCO", "TRADICIONAL");
      sistema.reservarRefeicao("est2", data, "ALMOCO", "TRADICIONAL");
      sistema.reservarRefeicao("est3", data, "ALMOCO", "VEGETARIANO");

      const resumo = sistema.resumoDaRefeicao(data, "ALMOCO");
      expect(resumo).toEqual({ tradicional: 2, vegetariano: 1 });
    });

    test("não contabiliza reservas canceladas no resumo da refeição", () => {
      const data = dia("2027-03-02");
      const r1 = sistema.reservarRefeicao("est1", data, "ALMOCO", "TRADICIONAL");
      sistema.reservarRefeicao("est2", data, "ALMOCO", "VEGETARIANO");

      expect(r1.ok).toBe(true);
      if (!r1.ok) return;

      sistema.cancelarReserva("est1", r1.valor.id);

      const resumo = sistema.resumoDaRefeicao(data, "ALMOCO");
      expect(resumo).toEqual({ tradicional: 0, vegetariano: 1 });
    });

    test("isola a contagem por refeição e por dia", () => {
      const dia2 = dia("2027-03-02");
      const dia3 = dia("2027-03-03");

      sistema.reservarRefeicao("est1", dia2, "ALMOCO", "TRADICIONAL");
      sistema.reservarRefeicao("est1", dia2, "JANTAR", "VEGETARIANO");
      sistema.reservarRefeicao("est1", dia3, "ALMOCO", "VEGETARIANO");

      expect(sistema.resumoDaRefeicao(dia2, "ALMOCO")).toEqual({ tradicional: 1, vegetariano: 0 });
      expect(sistema.resumoDaRefeicao(dia2, "JANTAR")).toEqual({ tradicional: 0, vegetariano: 1 });
      expect(sistema.resumoDaRefeicao(dia3, "ALMOCO")).toEqual({ tradicional: 0, vegetariano: 1 });
      expect(sistema.resumoDaRefeicao(dia3, "JANTAR")).toEqual({ tradicional: 0, vegetariano: 0 });
    });
  });
});

```
