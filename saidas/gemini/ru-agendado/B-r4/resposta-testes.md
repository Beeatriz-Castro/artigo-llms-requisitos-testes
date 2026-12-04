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
  describe("HU-01: Permissão para fazer reservas por perfil e usuário válido", () => {
    test("estudante consegue reservar uma refeição válida e a reserva fica ativa", () => {
      const resultado = sistema.reservarRefeicao("est1", dia("2027-03-01"), "ALMOCO", "TRADICIONAL");

      expect(resultado.ok).toBe(true);
      if (resultado.ok) {
        expect(resultado.valor.usuarioId).toBe("est1");
        expect(resultado.valor.refeicao).toBe("ALMOCO");
        expect(resultado.valor.prato).toBe("TRADICIONAL");
        expect(resultado.valor.status).toBe("ATIVA");
        expect(resultado.valor.data).toEqual(dia("2027-03-01"));
      }
    });

    test("servidor consegue reservar uma refeição válida e a reserva fica ativa", () => {
      const resultado = sistema.reservarRefeicao("srv1", dia("2027-03-01"), "ALMOCO", "VEGETARIANO");

      expect(resultado.ok).toBe(true);
      if (resultado.ok) {
        expect(resultado.valor.usuarioId).toBe("srv1");
        expect(resultado.valor.refeicao).toBe("ALMOCO");
        expect(resultado.valor.prato).toBe("VEGETARIANO");
        expect(resultado.valor.status).toBe("ATIVA");
      }
    });

    test("membro da administração não pode fazer reservas", () => {
      const resultado = sistema.reservarRefeicao("adm", dia("2027-03-01"), "ALMOCO", "TRADICIONAL");

      expect(resultado.ok).toBe(false);
    });

    test("usuário inexistente não consegue fazer reservas", () => {
      const resultado = sistema.reservarRefeicao("inexistente", dia("2027-03-01"), "ALMOCO", "TRADICIONAL");

      expect(resultado.ok).toBe(false);
    });
  });

  describe("HU-02: Unicidade de reserva ativa por pessoa, dia e refeição", () => {
    test("recusa segunda reserva da mesma pessoa para o mesmo almoço, mesmo com prato diferente", () => {
      const primeira = sistema.reservarRefeicao("est1", dia("2027-03-01"), "ALMOCO", "TRADICIONAL");
      expect(primeira.ok).toBe(true);

      const segunda = sistema.reservarRefeicao("est1", dia("2027-03-01"), "ALMOCO", "VEGETARIANO");
      expect(segunda.ok).toBe(false);
    });

    test("aceita reserva do jantar do mesmo dia para pessoa que já reservou o almoço", () => {
      const almoco = sistema.reservarRefeicao("est1", dia("2027-03-01"), "ALMOCO", "TRADICIONAL");
      const jantar = sistema.reservarRefeicao("est1", dia("2027-03-01"), "JANTAR", "VEGETARIANO");

      expect(almoco.ok).toBe(true);
      expect(jantar.ok).toBe(true);
    });

    test("aceita reserva do mesmo almoço para outra pessoa", () => {
      const primeiraPessoa = sistema.reservarRefeicao("est1", dia("2027-03-01"), "ALMOCO", "TRADICIONAL");
      const segundaPessoa = sistema.reservarRefeicao("est2", dia("2027-03-01"), "ALMOCO", "TRADICIONAL");

      expect(primeiraPessoa.ok).toBe(true);
      expect(segundaPessoa.ok).toBe(true);
    });

    test("aceita nova reserva do mesmo almoço após cancelamento da reserva anterior", () => {
      const primeira = sistema.reservarRefeicao("est1", dia("2027-03-01"), "ALMOCO", "TRADICIONAL");
      expect(primeira.ok).toBe(true);

      if (primeira.ok) {
        const cancelamento = sistema.cancelarReserva("est1", primeira.valor.id);
        expect(cancelamento.ok).toBe(true);
      }

      const novaReserva = sistema.reservarRefeicao("est1", dia("2027-03-01"), "ALMOCO", "VEGETARIANO");
      expect(novaReserva.ok).toBe(true);
    });
  });

  describe("HU-03: Restrições de refeições e dias para servidores", () => {
    test("servidor não pode reservar jantar", () => {
      const resultado = sistema.reservarRefeicao("srv1", dia("2027-03-01"), "JANTAR", "TRADICIONAL");

      expect(resultado.ok).toBe(false);
    });

    test("servidor não pode reservar almoço no sábado", () => {
      // 2027-03-06 é sábado
      const resultado = sistema.reservarRefeicao("srv1", dia("2027-03-06"), "ALMOCO", "TRADICIONAL");

      expect(resultado.ok).toBe(false);
    });

    test("servidor pode reservar almoço de segunda a sexta-feira", () => {
      // 2027-03-05 é sexta-feira
      const resultado = sistema.reservarRefeicao("srv1", dia("2027-03-05"), "ALMOCO", "TRADICIONAL");

      expect(resultado.ok).toBe(true);
    });

    test("estudante pode reservar jantar e almoço de sábado", () => {
      const jantar = sistema.reservarRefeicao("est1", dia("2027-03-01"), "JANTAR", "TRADICIONAL");
      // 2027-03-06 é sábado
      const almocoSabado = sistema.reservarRefeicao("est1", dia("2027-03-06"), "ALMOCO", "TRADICIONAL");

      expect(jantar.ok).toBe(true);
      expect(almocoSabado.ok).toBe(true);
    });
  });

  describe("HU-04: Prazos de horário no dia e antecedência máxima de 7 dias", () => {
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

    test("aceita reserva de refeição daqui a exatamente 7 dias de calendário", () => {
      // Hoje é 2027-03-01; daqui a 7 dias é 2027-03-08 (segunda-feira)
      agora = d("2027-03-01 20:00");
      const resultado = sistema.reservarRefeicao("est1", dia("2027-03-08"), "ALMOCO", "TRADICIONAL");

      expect(resultado.ok).toBe(true);
    });

    test("recusa reserva de refeição daqui a 8 dias de calendário", () => {
      // Hoje é 2027-03-01; daqui a 8 dias é 2027-03-09
      const resultado = sistema.reservarRefeicao("est1", dia("2027-03-09"), "ALMOCO", "TRADICIONAL");

      expect(resultado.ok).toBe(false);
    });

    test("recusa reserva de dia que já passou", () => {
      agora = d("2027-03-03 08:00");
      const resultado = sistema.reservarRefeicao("est1", dia("2027-03-02"), "ALMOCO", "TRADICIONAL");

      expect(resultado.ok).toBe(false);
    });
  });

  describe("HU-05: Dias de funcionamento do RU (segunda a sábado no almoço, segunda a sexta no jantar)", () => {
    test("recusa reserva de jantar no sábado", () => {
      // 2027-03-06 é sábado
      const resultado = sistema.reservarRefeicao("est1", dia("2027-03-06"), "JANTAR", "TRADICIONAL");

      expect(resultado.ok).toBe(false);
    });

    test("aceita reserva de almoço no sábado para estudante", () => {
      // 2027-03-06 é sábado
      const resultado = sistema.reservarRefeicao("est1", dia("2027-03-06"), "ALMOCO", "VEGETARIANO");

      expect(resultado.ok).toBe(true);
    });

    test("recusa reserva de almoço e jantar no domingo", () => {
      // 2027-03-07 é domingo
      const almocoDomingo = sistema.reservarRefeicao("est1", dia("2027-03-07"), "ALMOCO", "TRADICIONAL");
      const jantarDomingo = sistema.reservarRefeicao("est1", dia("2027-03-07"), "JANTAR", "TRADICIONAL");

      expect(almocoDomingo.ok).toBe(false);
      expect(jantarDomingo.ok).toBe(false);
    });
  });

  describe("HU-06: Controle de vagas por refeição e por dia", () => {
    test("aceita reserva até completar o limite de 3 vagas no almoço e recusa a 4ª", () => {
      const r1 = sistema.reservarRefeicao("est1", dia("2027-03-01"), "ALMOCO", "TRADICIONAL");
      const r2 = sistema.reservarRefeicao("est2", dia("2027-03-01"), "ALMOCO", "TRADICIONAL");
      const r3 = sistema.reservarRefeicao("est3", dia("2027-03-01"), "ALMOCO", "VEGETARIANO");
      const r4 = sistema.reservarRefeicao("est4", dia("2027-03-01"), "ALMOCO", "TRADICIONAL");

      expect(r1.ok).toBe(true);
      expect(r2.ok).toBe(true);
      expect(r3.ok).toBe(true);
      expect(r4.ok).toBe(false);
    });

    test("vagas esgotadas no almoço não impedem reserva no jantar do mesmo dia nem no almoço de outro dia", () => {
      sistema.reservarRefeicao("est1", dia("2027-03-01"), "ALMOCO", "TRADICIONAL");
      sistema.reservarRefeicao("est2", dia("2027-03-01"), "ALMOCO", "TRADICIONAL");
      sistema.reservarRefeicao("est3", dia("2027-03-01"), "ALMOCO", "TRADICIONAL");

      const jantarMesmoDia = sistema.reservarRefeicao("est4", dia("2027-03-01"), "JANTAR", "TRADICIONAL");
      const almocoOutroDia = sistema.reservarRefeicao("est4", dia("2027-03-02"), "ALMOCO", "TRADICIONAL");

      expect(jantarMesmoDia.ok).toBe(true);
      expect(almocoOutroDia.ok).toBe(true);
    });

    test("cancelamento de uma reserva libera vaga para outra pessoa reservar", () => {
      const r1 = sistema.reservarRefeicao("est1", dia("2027-03-01"), "ALMOCO", "TRADICIONAL");
      sistema.reservarRefeicao("est2", dia("2027-03-01"), "ALMOCO", "TRADICIONAL");
      sistema.reservarRefeicao("est3", dia("2027-03-01"), "ALMOCO", "TRADICIONAL");

      expect(sistema.reservarRefeicao("est4", dia("2027-03-01"), "ALMOCO", "TRADICIONAL").ok).toBe(false);

      if (r1.ok) {
        const cancelamento = sistema.cancelarReserva("est1", r1.valor.id);
        expect(cancelamento.ok).toBe(true);
      }

      const r4AposCancelamento = sistema.reservarRefeicao("est4", dia("2027-03-01"), "ALMOCO", "TRADICIONAL");
      expect(r4AposCancelamento.ok).toBe(true);
    });
  });

  describe("HU-07: Limite máximo de 4 reservas futuras ativas por pessoa", () => {
    test("recusa a 5ª reserva futura ativa da mesma pessoa", () => {
      const r1 = sistema.reservarRefeicao("est1", dia("2027-03-01"), "ALMOCO", "TRADICIONAL");
      const r2 = sistema.reservarRefeicao("est1", dia("2027-03-01"), "JANTAR", "TRADICIONAL");
      const r3 = sistema.reservarRefeicao("est1", dia("2027-03-02"), "ALMOCO", "TRADICIONAL");
      const r4 = sistema.reservarRefeicao("est1", dia("2027-03-02"), "JANTAR", "TRADICIONAL");
      const r5 = sistema.reservarRefeicao("est1", dia("2027-03-03"), "ALMOCO", "TRADICIONAL");

      expect(r1.ok).toBe(true);
      expect(r2.ok).toBe(true);
      expect(r3.ok).toBe(true);
      expect(r4.ok).toBe(true);
      expect(r5.ok).toBe(false);
    });

    test("limite de 4 reservas futuras é individual por pessoa", () => {
      sistema.reservarRefeicao("est1", dia("2027-03-01"), "ALMOCO", "TRADICIONAL");
      sistema.reservarRefeicao("est1", dia("2027-03-01"), "JANTAR", "TRADICIONAL");
      sistema.reservarRefeicao("est1", dia("2027-03-02"), "ALMOCO", "TRADICIONAL");
      sistema.reservarRefeicao("est1", dia("2027-03-02"), "JANTAR", "TRADICIONAL");

      const reservaOutraPessoa = sistema.reservarRefeicao("est2", dia("2027-03-03"), "ALMOCO", "TRADICIONAL");
      expect(reservaOutraPessoa.ok).toBe(true);
    });

    test("cancelar uma das 4 reservas futuras permite fazer uma nova reserva", () => {
      const r1 = sistema.reservarRefeicao("est1", dia("2027-03-01"), "ALMOCO", "TRADICIONAL");
      sistema.reservarRefeicao("est1", dia("2027-03-01"), "JANTAR", "TRADICIONAL");
      sistema.reservarRefeicao("est1", dia("2027-03-02"), "ALMOCO", "TRADICIONAL");
      sistema.reservarRefeicao("est1", dia("2027-03-02"), "JANTAR", "TRADICIONAL");

      if (r1.ok) {
        expect(sistema.cancelarReserva("est1", r1.valor.id).ok).toBe(true);
      }

      const novaReserva = sistema.reservarRefeicao("est1", dia("2027-03-03"), "ALMOCO", "TRADICIONAL");
      expect(novaReserva.ok).toBe(true);
    });

    test("reserva deixa de contar no limite de 4 quando a refeição começa a ser servida (11h almoço / 17h jantar)", () => {
      sistema.reservarRefeicao("est1", dia("2027-03-01"), "ALMOCO", "TRADICIONAL");
      sistema.reservarRefeicao("est1", dia("2027-03-01"), "JANTAR", "TRADICIONAL");
      sistema.reservarRefeicao("est1", dia("2027-03-02"), "ALMOCO", "TRADICIONAL");
      sistema.reservarRefeicao("est1", dia("2027-03-02"), "JANTAR", "TRADICIONAL");

      // Antes das 11h00, o almoço de hoje ainda conta como reserva futura
      agora = d("2027-03-01 10:59");
      expect(sistema.reservarRefeicao("est1", dia("2027-03-03"), "ALMOCO", "TRADICIONAL").ok).toBe(false);

      // Às 11h00, o almoço de hoje começa a ser servido e libera 1 slot
      agora = d("2027-03-01 11:00");
      expect(sistema.reservarRefeicao("est1", dia("2027-03-03"), "ALMOCO", "TRADICIONAL").ok).toBe(true);

      // Às 17h00, o jantar de hoje começa a ser servido e libera mais 1 slot
      agora = d("2027-03-01 17:00");
      expect(sistema.reservarRefeicao("est1", dia("2027-03-03"), "JANTAR", "TRADICIONAL").ok).toBe(true);
    });
  });

  describe("HU-08: Regras de cancelamento por quem reservou e pela administração", () => {
    test("quem reservou pode cancelar o almoço até exatamente 09h00", () => {
      const reserva = sistema.reservarRefeicao("est1", dia("2027-03-01"), "ALMOCO", "TRADICIONAL");
      expect(reserva.ok).toBe(true);

      agora = d("2027-03-01 09:00");
      if (reserva.ok) {
        const cancelamento = sistema.cancelarReserva("est1", reserva.valor.id);
        expect(cancelamento.ok).toBe(true);
        if (cancelamento.ok) {
          expect(cancelamento.valor.status).toBe("CANCELADA");
        }
      }
    });

    test("quem reservou não pode cancelar o almoço às 09h01", () => {
      const reserva = sistema.reservarRefeicao("est1", dia("2027-03-01"), "ALMOCO", "TRADICIONAL");
      expect(reserva.ok).toBe(true);

      agora = d("2027-03-01 09:01");
      if (reserva.ok) {
        const cancelamento = sistema.cancelarReserva("est1", reserva.valor.id);
        expect(cancelamento.ok).toBe(false);
      }
    });

    test("quem reservou pode cancelar o jantar até 15h00, mas não às 15h01", () => {
      const r1 = sistema.reservarRefeicao("est1", dia("2027-03-01"), "JANTAR", "TRADICIONAL");
      const r2 = sistema.reservarRefeicao("est2", dia("2027-03-01"), "JANTAR", "TRADICIONAL");

      agora = d("2027-03-01 15:00");
      if (r1.ok) {
        expect(sistema.cancelarReserva("est1", r1.valor.id).ok).toBe(true);
      }

      agora = d("2027-03-01 15:01");
      if (r2.ok) {
        expect(sistema.cancelarReserva("est2", r2.valor.id).ok).toBe(false);
      }
    });

    test("usuário comum não pode cancelar a reserva de outra pessoa", () => {
      const reserva = sistema.reservarRefeicao("est1", dia("2027-03-01"), "ALMOCO", "TRADICIONAL");
      expect(reserva.ok).toBe(true);

      if (reserva.ok) {
        const cancelamentoIndevido = sistema.cancelarReserva("est2", reserva.valor.id);
        expect(cancelamentoIndevido.ok).toBe(false);
      }
    });

    test("administração pode cancelar qualquer reserva a qualquer momento, mesmo após o início da refeição", () => {
      const reserva = sistema.reservarRefeicao("est1", dia("2027-03-01"), "ALMOCO", "TRADICIONAL");
      expect(reserva.ok).toBe(true);

      agora = d("2027-03-01 12:30");
      if (reserva.ok) {
        const cancelamentoAdm = sistema.cancelarReserva("adm", reserva.valor.id);
        expect(cancelamentoAdm.ok).toBe(true);
        if (cancelamentoAdm.ok) {
          expect(cancelamentoAdm.valor.status).toBe("CANCELADA");
        }
      }
    });

    test("recusa cancelamento de reserva inexistente ou já cancelada", () => {
      expect(sistema.cancelarReserva("est1", "reserva-inexistente").ok).toBe(false);

      const reserva = sistema.reservarRefeicao("est1", dia("2027-03-01"), "ALMOCO", "TRADICIONAL");
      if (reserva.ok) {
        expect(sistema.cancelarReserva("est1", reserva.valor.id).ok).toBe(true);
        expect(sistema.cancelarReserva("est1", reserva.valor.id).ok).toBe(false);
      }
    });
  });

  describe("HU-09: Notificação por e-mail apenas em reservas aceitas", () => {
    test("envia confirmação por e-mail ao usuário quando a reserva é aceita", () => {
      const resultado = sistema.reservarRefeicao("est1", dia("2027-03-01"), "ALMOCO", "VEGETARIANO");

      expect(resultado.ok).toBe(true);
      expect(notificador.notificar).toHaveBeenCalledTimes(1);
      expect(notificador.notificar).toHaveBeenCalledWith("lucas@alu.ufc.br", expect.any(String));

      const mensagemEnviada = notificador.notificar.mock.calls[0][1] as string;
      expect(mensagemEnviada.length).toBeGreaterThan(0);
    });

    test("não envia notificação quando o pedido de reserva é recusado", () => {
      // Administração não pode reservar
      const recusada = sistema.reservarRefeicao("adm", dia("2027-03-01"), "ALMOCO", "TRADICIONAL");

      expect(recusada.ok).toBe(false);
      expect(notificador.notificar).not.toHaveBeenCalled();
    });

    test("não envia notificação quando uma reserva é cancelada", () => {
      const reserva = sistema.reservarRefeicao("est1", dia("2027-03-01"), "ALMOCO", "TRADICIONAL");
      expect(reserva.ok).toBe(true);
      notificador.notificar.mockClear();

      if (reserva.ok) {
        const cancelamento = sistema.cancelarReserva("est1", reserva.valor.id);
        expect(cancelamento.ok).toBe(true);
      }

      expect(notificador.notificar).not.toHaveBeenCalled();
    });
  });

  describe("HU-10: Resumo da refeição para a cozinha", () => {
    test("conta corretamente pratos tradicionais e vegetarianos reservados para o dia e refeição consultados", () => {
      sistema.reservarRefeicao("est1", dia("2027-03-01"), "ALMOCO", "TRADICIONAL");
      sistema.reservarRefeicao("est2", dia("2027-03-01"), "ALMOCO", "TRADICIONAL");
      sistema.reservarRefeicao("srv1", dia("2027-03-01"), "ALMOCO", "VEGETARIANO");

      const resumo = sistema.resumoDaRefeicao(dia("2027-03-01"), "ALMOCO");
      expect(resumo).toEqual({ tradicional: 2, vegetariano: 1 });
    });

    test("não inclui reservas canceladas na contagem da cozinha", () => {
      const r1 = sistema.reservarRefeicao("est1", dia("2027-03-01"), "ALMOCO", "TRADICIONAL");
      sistema.reservarRefeicao("est2", dia("2027-03-01"), "ALMOCO", "VEGETARIANO");

      if (r1.ok) {
        sistema.cancelarReserva("est1", r1.valor.id);
      }

      const resumo = sistema.resumoDaRefeicao(dia("2027-03-01"), "ALMOCO");
      expect(resumo).toEqual({ tradicional: 0, vegetariano: 1 });
    });

    test("isola a contagem por dia e por refeição (almoço vs jantar)", () => {
      sistema.reservarRefeicao("est1", dia("2027-03-01"), "ALMOCO", "TRADICIONAL");
      sistema.reservarRefeicao("est2", dia("2027-03-01"), "JANTAR", "VEGETARIANO");
      sistema.reservarRefeicao("est3", dia("2027-03-02"), "ALMOCO", "VEGETARIANO");

      expect(sistema.resumoDaRefeicao(dia("2027-03-01"), "ALMOCO")).toEqual({
        tradicional: 1,
        vegetariano: 0,
      });
      expect(sistema.resumoDaRefeicao(dia("2027-03-01"), "JANTAR")).toEqual({
        tradicional: 0,
        vegetariano: 1,
      });
      expect(sistema.resumoDaRefeicao(dia("2027-03-02"), "ALMOCO")).toEqual({
        tradicional: 0,
        vegetariano: 1,
      });
      expect(sistema.resumoDaRefeicao(dia("2027-03-04"), "ALMOCO")).toEqual({
        tradicional: 0,
        vegetariano: 0,
      });
    });

    test("ignora o horário informado no objeto Date ao consultar o resumo ou fazer reserva", () => {
      sistema.reservarRefeicao("est1", d("2027-03-01 07:35"), "ALMOCO", "TRADICIONAL");

      const resumo = sistema.resumoDaRefeicao(d("2027-03-01 22:15"), "ALMOCO");
      expect(resumo).toEqual({ tradicional: 1, vegetariano: 0 });
    });
  });
});

```
