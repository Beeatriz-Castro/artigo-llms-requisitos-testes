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
  describe("HU-01: Permissão para reservar por perfil", () => {
    test("estudante consegue reservar uma refeição válida e a reserva fica ativa", () => {
      const resultado = sistema.reservarRefeicao("est1", dia("2027-03-02"), "ALMOCO", "TRADICIONAL");

      expect(resultado.ok).toBe(true);
      if (resultado.ok) {
        expect(resultado.valor.usuarioId).toBe("est1");
        expect(resultado.valor.refeicao).toBe("ALMOCO");
        expect(resultado.valor.prato).toBe("TRADICIONAL");
        expect(resultado.valor.status).toBe("ATIVA");
        expect(resultado.valor.data.getFullYear()).toBe(2027);
        expect(resultado.valor.data.getMonth()).toBe(2);
        expect(resultado.valor.data.getDate()).toBe(2);
      }
    });

    test("servidor consegue reservar uma refeição válida e a reserva fica ativa", () => {
      const resultado = sistema.reservarRefeicao("srv1", dia("2027-03-02"), "ALMOCO", "VEGETARIANO");

      expect(resultado.ok).toBe(true);
      if (resultado.ok) {
        expect(resultado.valor.usuarioId).toBe("srv1");
        expect(resultado.valor.status).toBe("ATIVA");
      }
    });

    test("membro da administração não pode fazer reserva", () => {
      const resultado = sistema.reservarRefeicao("adm", dia("2027-03-02"), "ALMOCO", "TRADICIONAL");

      expect(resultado.ok).toBe(false);
    });

    test("usuário inexistente não pode fazer reserva", () => {
      const resultado = sistema.reservarRefeicao(
        "inexistente",
        dia("2027-03-02"),
        "ALMOCO",
        "TRADICIONAL",
      );

      expect(resultado.ok).toBe(false);
    });

    test("horário passado no parâmetro data é ignorado na reserva", () => {
      const resultado = sistema.reservarRefeicao(
        "est1",
        d("2027-03-02 22:45"),
        "ALMOCO",
        "TRADICIONAL",
      );

      expect(resultado.ok).toBe(true);
      if (resultado.ok) {
        expect(resultado.valor.data.getHours()).toBe(0);
        expect(resultado.valor.data.getMinutes()).toBe(0);
      }
    });
  });

  describe("HU-02: Unicidade de reserva ativa por pessoa, dia e refeição", () => {
    test("recusa segunda reserva da mesma pessoa para o mesmo almoço, mesmo com outro prato", () => {
      const primeira = sistema.reservarRefeicao("est1", dia("2027-03-02"), "ALMOCO", "TRADICIONAL");
      expect(primeira.ok).toBe(true);

      const segunda = sistema.reservarRefeicao("est1", dia("2027-03-02"), "ALMOCO", "VEGETARIANO");
      expect(segunda.ok).toBe(false);
    });

    test("permite que a mesma pessoa reserve almoço e jantar no mesmo dia", () => {
      const almoco = sistema.reservarRefeicao("est1", dia("2027-03-02"), "ALMOCO", "TRADICIONAL");
      const jantar = sistema.reservarRefeicao("est1", dia("2027-03-02"), "JANTAR", "VEGETARIANO");

      expect(almoco.ok).toBe(true);
      expect(jantar.ok).toBe(true);
    });

    test("permite que outra pessoa reserve o mesmo almoço", () => {
      const r1 = sistema.reservarRefeicao("est1", dia("2027-03-02"), "ALMOCO", "TRADICIONAL");
      const r2 = sistema.reservarRefeicao("est2", dia("2027-03-02"), "ALMOCO", "TRADICIONAL");

      expect(r1.ok).toBe(true);
      expect(r2.ok).toBe(true);
    });

    test("permite nova reserva na mesma refeição após cancelamento da anterior", () => {
      const r1 = sistema.reservarRefeicao("est1", dia("2027-03-02"), "ALMOCO", "TRADICIONAL");
      expect(r1.ok).toBe(true);

      if (r1.ok) {
        const cancelamento = sistema.cancelarReserva("est1", r1.valor.id);
        expect(cancelamento.ok).toBe(true);
      }

      const r2 = sistema.reservarRefeicao("est1", dia("2027-03-02"), "ALMOCO", "VEGETARIANO");
      expect(r2.ok).toBe(true);
    });
  });

  describe("HU-03: Restrições específicas para servidores", () => {
    test("recusa reserva de jantar para servidor", () => {
      const resultado = sistema.reservarRefeicao("srv1", dia("2027-03-02"), "JANTAR", "TRADICIONAL");

      expect(resultado.ok).toBe(false);
    });

    test("recusa reserva de almoço no sábado para servidor", () => {
      // 2027-03-06 é sábado
      const resultado = sistema.reservarRefeicao("srv1", dia("2027-03-06"), "ALMOCO", "TRADICIONAL");

      expect(resultado.ok).toBe(false);
    });

    test("aceita reserva de almoço de segunda a sexta para servidor", () => {
      // 2027-03-05 é sexta-feira
      const resultado = sistema.reservarRefeicao("srv1", dia("2027-03-05"), "ALMOCO", "TRADICIONAL");

      expect(resultado.ok).toBe(true);
    });

    test("aceita jantar em dia útil e almoço no sábado para estudante", () => {
      const jantar = sistema.reservarRefeicao("est1", dia("2027-03-02"), "JANTAR", "TRADICIONAL");
      const almocoSabado = sistema.reservarRefeicao(
        "est1",
        dia("2027-03-06"),
        "ALMOCO",
        "VEGETARIANO",
      );

      expect(jantar.ok).toBe(true);
      expect(almocoSabado.ok).toBe(true);
    });
  });

  describe("HU-04: Prazos de antecedência e horários limite de reserva", () => {
    test("aceita reserva de almoço do próprio dia até exatamente 09h00", () => {
      agora = d("2027-03-01 09:00");
      const resultado = sistema.reservarRefeicao("est1", dia("2027-03-01"), "ALMOCO", "TRADICIONAL");

      expect(resultado.ok).toBe(true);
    });

    test("recusa reserva de almoço do próprio dia às 09h01", () => {
      agora = d("2027-03-01 09:01");
      const resultado = sistema.reservarRefeicao("est1", dia("2027-03-01"), "ALMOCO", "TRADICIONAL");

      expect(resultado.ok).toBe(false);
    });

    test("aceita reserva de jantar do próprio dia até exatamente 15h00", () => {
      agora = d("2027-03-01 15:00");
      const resultado = sistema.reservarRefeicao("est1", dia("2027-03-01"), "JANTAR", "TRADICIONAL");

      expect(resultado.ok).toBe(true);
    });

    test("recusa reserva de jantar do próprio dia às 15h01", () => {
      agora = d("2027-03-01 15:01");
      const resultado = sistema.reservarRefeicao("est1", dia("2027-03-01"), "JANTAR", "TRADICIONAL");

      expect(resultado.ok).toBe(false);
    });

    test("aceita reserva com exatamente 7 dias de antecedência", () => {
      // agora = 2027-03-01 08:00 -> +7 dias = 2027-03-08 (segunda-feira)
      const resultado = sistema.reservarRefeicao("est1", dia("2027-03-08"), "ALMOCO", "TRADICIONAL");

      expect(resultado.ok).toBe(true);
    });

    test("recusa reserva com 8 dias de antecedência", () => {
      // agora = 2027-03-01 08:00 -> +8 dias = 2027-03-09
      const resultado = sistema.reservarRefeicao("est1", dia("2027-03-09"), "ALMOCO", "TRADICIONAL");

      expect(resultado.ok).toBe(false);
    });

    test("recusa reserva para um dia que já passou", () => {
      agora = d("2027-03-03 08:00");
      const resultado = sistema.reservarRefeicao("est1", dia("2027-03-02"), "ALMOCO", "TRADICIONAL");

      expect(resultado.ok).toBe(false);
    });
  });

  describe("HU-05: Dias e turnos de funcionamento do RU", () => {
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
    test("aceita reservas até o limite de vagas e recusa quando esgotadas", () => {
      const r1 = sistema.reservarRefeicao("est1", dia("2027-03-02"), "ALMOCO", "TRADICIONAL");
      const r2 = sistema.reservarRefeicao("est2", dia("2027-03-02"), "ALMOCO", "TRADICIONAL");
      const r3 = sistema.reservarRefeicao("est3", dia("2027-03-02"), "ALMOCO", "VEGETARIANO");
      const r4 = sistema.reservarRefeicao("est4", dia("2027-03-02"), "ALMOCO", "TRADICIONAL");

      expect(r1.ok).toBe(true);
      expect(r2.ok).toBe(true);
      expect(r3.ok).toBe(true);
      expect(r4.ok).toBe(false);
    });

    test("vagas esgotadas no almoço não impedem reserva no jantar do mesmo dia nem no almoço de outro dia", () => {
      sistema.reservarRefeicao("est1", dia("2027-03-02"), "ALMOCO", "TRADICIONAL");
      sistema.reservarRefeicao("est2", dia("2027-03-02"), "ALMOCO", "TRADICIONAL");
      sistema.reservarRefeicao("est3", dia("2027-03-02"), "ALMOCO", "TRADICIONAL");

      const jantarMesmoDia = sistema.reservarRefeicao(
        "est4",
        dia("2027-03-02"),
        "JANTAR",
        "TRADICIONAL",
      );
      const almocoOutroDia = sistema.reservarRefeicao(
        "est4",
        dia("2027-03-03"),
        "ALMOCO",
        "TRADICIONAL",
      );

      expect(jantarMesmoDia.ok).toBe(true);
      expect(almocoOutroDia.ok).toBe(true);
    });

    test("cancelamento libera a vaga para outro usuário", () => {
      const r1 = sistema.reservarRefeicao("est1", dia("2027-03-02"), "ALMOCO", "TRADICIONAL");
      sistema.reservarRefeicao("est2", dia("2027-03-02"), "ALMOCO", "TRADICIONAL");
      sistema.reservarRefeicao("est3", dia("2027-03-02"), "ALMOCO", "TRADICIONAL");

      expect(
        sistema.reservarRefeicao("est4", dia("2027-03-02"), "ALMOCO", "TRADICIONAL").ok,
      ).toBe(false);

      if (r1.ok) {
        expect(sistema.cancelarReserva("est1", r1.valor.id).ok).toBe(true);
      }

      const r4 = sistema.reservarRefeicao("est4", dia("2027-03-02"), "ALMOCO", "TRADICIONAL");
      expect(r4.ok).toBe(true);
    });
  });

  describe("HU-07: Limite máximo de 4 reservas futuras ativas por pessoa", () => {
    test("recusa quinta reserva ativa simultânea para a mesma pessoa", () => {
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

    test("limite de 4 reservas futuras é individual por usuário", () => {
      sistema.reservarRefeicao("est1", dia("2027-03-01"), "ALMOCO", "TRADICIONAL");
      sistema.reservarRefeicao("est1", dia("2027-03-01"), "JANTAR", "TRADICIONAL");
      sistema.reservarRefeicao("est1", dia("2027-03-02"), "ALMOCO", "TRADICIONAL");
      sistema.reservarRefeicao("est1", dia("2027-03-02"), "JANTAR", "TRADICIONAL");

      const outroUsuario = sistema.reservarRefeicao(
        "est2",
        dia("2027-03-03"),
        "ALMOCO",
        "TRADICIONAL",
      );
      expect(outroUsuario.ok).toBe(true);
    });

    test("cancelar uma das 4 reservas libera espaço para uma nova", () => {
      const r1 = sistema.reservarRefeicao("est1", dia("2027-03-01"), "ALMOCO", "TRADICIONAL");
      sistema.reservarRefeicao("est1", dia("2027-03-01"), "JANTAR", "TRADICIONAL");
      sistema.reservarRefeicao("est1", dia("2027-03-02"), "ALMOCO", "TRADICIONAL");
      sistema.reservarRefeicao("est1", dia("2027-03-02"), "JANTAR", "TRADICIONAL");

      if (r1.ok) {
        expect(sistema.cancelarReserva("est1", r1.valor.id).ok).toBe(true);
      }

      const r5 = sistema.reservarRefeicao("est1", dia("2027-03-03"), "ALMOCO", "TRADICIONAL");
      expect(r5.ok).toBe(true);
    });

    test("reserva deixa de contar no limite de 4 quando a refeição começa a ser servida (11h almoço / 17h jantar)", () => {
      sistema.reservarRefeicao("est1", dia("2027-03-01"), "ALMOCO", "TRADICIONAL");
      sistema.reservarRefeicao("est1", dia("2027-03-01"), "JANTAR", "TRADICIONAL");
      sistema.reservarRefeicao("est1", dia("2027-03-02"), "ALMOCO", "TRADICIONAL");
      sistema.reservarRefeicao("est1", dia("2027-03-02"), "JANTAR", "TRADICIONAL");

      // Antes das 11h ainda conta
      agora = d("2027-03-01 10:59");
      expect(
        sistema.reservarRefeicao("est1", dia("2027-03-03"), "ALMOCO", "TRADICIONAL").ok,
      ).toBe(false);

      // Às 11h00 o almoço começa a ser servido e deixa de contar
      agora = d("2027-03-01 11:00");
      expect(
        sistema.reservarRefeicao("est1", dia("2027-03-03"), "ALMOCO", "TRADICIONAL").ok,
      ).toBe(true);

      // Agora novamente com 4 reservas futuras, às 16h59 ainda recusa
      agora = d("2027-03-01 16:59");
      expect(
        sistema.reservarRefeicao("est1", dia("2027-03-03"), "JANTAR", "TRADICIONAL").ok,
      ).toBe(false);

      // Às 17h00 o jantar começa a ser servido e deixa de contar
      agora = d("2027-03-01 17:00");
      expect(
        sistema.reservarRefeicao("est1", dia("2027-03-03"), "JANTAR", "TRADICIONAL").ok,
      ).toBe(true);
    });
  });

  describe("HU-08: Regras e prazos para cancelamento de reserva", () => {
    test("autor da reserva pode cancelar almoço até exatamente 09h00", () => {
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

    test("recusa cancelamento do almoço pelo próprio usuário às 09h01", () => {
      const reserva = sistema.reservarRefeicao("est1", dia("2027-03-01"), "ALMOCO", "TRADICIONAL");
      expect(reserva.ok).toBe(true);

      agora = d("2027-03-01 09:01");
      if (reserva.ok) {
        const cancelamento = sistema.cancelarReserva("est1", reserva.valor.id);
        expect(cancelamento.ok).toBe(false);
      }
    });

    test("autor da reserva pode cancelar jantar até 15h00 e é recusado às 15h01", () => {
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

    test("usuário comum não pode cancelar reserva de outra pessoa", () => {
      const reserva = sistema.reservarRefeicao("est1", dia("2027-03-02"), "ALMOCO", "TRADICIONAL");
      expect(reserva.ok).toBe(true);

      if (reserva.ok) {
        const cancelamento = sistema.cancelarReserva("est2", reserva.valor.id);
        expect(cancelamento.ok).toBe(false);
      }
    });

    test("administração pode cancelar qualquer reserva a qualquer momento, mesmo após o início da refeição", () => {
      const reserva = sistema.reservarRefeicao("est1", dia("2027-03-01"), "ALMOCO", "TRADICIONAL");
      expect(reserva.ok).toBe(true);

      agora = d("2027-03-01 12:30");
      if (reserva.ok) {
        const cancelamento = sistema.cancelarReserva("adm", reserva.valor.id);
        expect(cancelamento.ok).toBe(true);
        if (cancelamento.ok) {
          expect(cancelamento.valor.status).toBe("CANCELADA");
        }
      }
    });

    test("recusa cancelamento de reserva já cancelada ou inexistente", () => {
      const reserva = sistema.reservarRefeicao("est1", dia("2027-03-02"), "ALMOCO", "TRADICIONAL");
      expect(reserva.ok).toBe(true);

      if (reserva.ok) {
        expect(sistema.cancelarReserva("est1", reserva.valor.id).ok).toBe(true);
        expect(sistema.cancelarReserva("est1", reserva.valor.id).ok).toBe(false);
      }

      expect(sistema.cancelarReserva("est1", "reserva-inexistente").ok).toBe(false);
    });
  });

  describe("HU-09: Notificações por e-mail", () => {
    test("envia confirmação por e-mail ao usuário quando a reserva é aceita", () => {
      const resultado = sistema.reservarRefeicao("est1", dia("2027-03-02"), "ALMOCO", "VEGETARIANO");
      expect(resultado.ok).toBe(true);

      expect(notificador.notificar).toHaveBeenCalledTimes(1);
      const [email, mensagem] = notificador.notificar.mock.calls[0];
      expect(email).toBe("lucas@alu.ufc.br");
      expect(mensagem.toUpperCase()).toContain("ALMOCO");
      expect(mensagem.toUpperCase()).toContain("VEGETARIANO");
    });

    test("não envia notificação quando o pedido de reserva é recusado", () => {
      const resultado = sistema.reservarRefeicao("adm", dia("2027-03-02"), "ALMOCO", "TRADICIONAL");
      expect(resultado.ok).toBe(false);

      expect(notificador.notificar).not.toHaveBeenCalled();
    });

    test("não envia notificação quando uma reserva é cancelada", () => {
      const reserva = sistema.reservarRefeicao("est1", dia("2027-03-02"), "ALMOCO", "TRADICIONAL");
      expect(reserva.ok).toBe(true);

      notificador.notificar.mockClear();

      if (reserva.ok) {
        const cancelamento = sistema.cancelarReserva("est1", reserva.valor.id);
        expect(cancelamento.ok).toBe(true);
      }

      expect(notificador.notificar).not.toHaveBeenCalled();
    });
  });

  describe("HU-10: Resumo de pratos para a cozinha", () => {
    test("retorna a contagem exata de pratos tradicionais e vegetarianos reservados para o dia e refeição", () => {
      sistema.reservarRefeicao("est1", dia("2027-03-02"), "ALMOCO", "TRADICIONAL");
      sistema.reservarRefeicao("est2", dia("2027-03-02"), "ALMOCO", "VEGETARIANO");
      sistema.reservarRefeicao("srv1", dia("2027-03-02"), "ALMOCO", "VEGETARIANO");

      const resumo = sistema.resumoDaRefeicao(dia("2027-03-02"), "ALMOCO");
      expect(resumo).toEqual({ tradicional: 1, vegetariano: 2 });
    });

    test("desconsidera reservas canceladas na contagem da cozinha", () => {
      const r1 = sistema.reservarRefeicao("est1", dia("2027-03-02"), "ALMOCO", "TRADICIONAL");
      sistema.reservarRefeicao("est2", dia("2027-03-02"), "ALMOCO", "VEGETARIANO");

      if (r1.ok) {
        sistema.cancelarReserva("est1", r1.valor.id);
      }

      const resumo = sistema.resumoDaRefeicao(dia("2027-03-02"), "ALMOCO");
      expect(resumo).toEqual({ tradicional: 0, vegetariano: 1 });
    });

    test("não mistura reservas de outras refeições ou outros dias", () => {
      sistema.reservarRefeicao("est1", dia("2027-03-02"), "ALMOCO", "TRADICIONAL");
      sistema.reservarRefeicao("est2", dia("2027-03-02"), "JANTAR", "VEGETARIANO");
      sistema.reservarRefeicao("est3", dia("2027-03-03"), "ALMOCO", "VEGETARIANO");

      const resumo = sistema.resumoDaRefeicao(dia("2027-03-02"), "ALMOCO");
      expect(resumo).toEqual({ tradicional: 1, vegetariano: 0 });
    });
  });
});

```
