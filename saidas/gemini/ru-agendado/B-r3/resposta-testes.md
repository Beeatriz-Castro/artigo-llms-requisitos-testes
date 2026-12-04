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
  // 2027-03-01 é segunda-feira; 2027-03-06 é sábado; 2027-03-07 é domingo.

  describe("HU-01: Permissão por perfil na reserva", () => {
    test("estudante consegue reservar uma refeição e a reserva fica ativa", () => {
      const res = sistema.reservarRefeicao("est1", dia("2027-03-01"), "ALMOCO", "TRADICIONAL");
      expect(res.ok).toBe(true);
      if (res.ok) {
        expect(res.valor.usuarioId).toBe("est1");
        expect(res.valor.refeicao).toBe("ALMOCO");
        expect(res.valor.prato).toBe("TRADICIONAL");
        expect(res.valor.status).toBe("ATIVA");
      }
    });

    test("servidor consegue reservar uma refeição (almoço em dia útil) e a reserva fica ativa", () => {
      const res = sistema.reservarRefeicao("srv1", dia("2027-03-01"), "ALMOCO", "VEGETARIANO");
      expect(res.ok).toBe(true);
      if (res.ok) {
        expect(res.valor.usuarioId).toBe("srv1");
        expect(res.valor.status).toBe("ATIVA");
      }
    });

    test("administração não pode fazer reserva", () => {
      const res = sistema.reservarRefeicao("adm", dia("2027-03-01"), "ALMOCO", "TRADICIONAL");
      expect(res.ok).toBe(false);
    });

    test("usuário inexistente não pode fazer reserva", () => {
      const res = sistema.reservarRefeicao("inexistente", dia("2027-03-01"), "ALMOCO", "TRADICIONAL");
      expect(res.ok).toBe(false);
    });
  });

  describe("HU-02: Unicidade de reserva ativa por pessoa, dia e refeição", () => {
    test("recusa segunda reserva ativa do mesmo almoço para a mesma pessoa, mesmo com outro prato", () => {
      const primeira = sistema.reservarRefeicao("est1", dia("2027-03-02"), "ALMOCO", "TRADICIONAL");
      expect(primeira.ok).toBe(true);

      const segunda = sistema.reservarRefeicao("est1", dia("2027-03-02"), "ALMOCO", "VEGETARIANO");
      expect(segunda.ok).toBe(false);
    });

    test("permite reservar almoço e jantar no mesmo dia para a mesma pessoa", () => {
      const almoco = sistema.reservarRefeicao("est1", dia("2027-03-02"), "ALMOCO", "TRADICIONAL");
      const jantar = sistema.reservarRefeicao("est1", dia("2027-03-02"), "JANTAR", "VEGETARIANO");
      expect(almoco.ok).toBe(true);
      expect(jantar.ok).toBe(true);
    });

    test("permite que pessoas diferentes reservem o mesmo almoço", () => {
      const r1 = sistema.reservarRefeicao("est1", dia("2027-03-02"), "ALMOCO", "TRADICIONAL");
      const r2 = sistema.reservarRefeicao("est2", dia("2027-03-02"), "ALMOCO", "TRADICIONAL");
      expect(r1.ok).toBe(true);
      expect(r2.ok).toBe(true);
    });

    test("permite reservar novamente a mesma refeição após cancelar a reserva anterior", () => {
      const r1 = sistema.reservarRefeicao("est1", dia("2027-03-02"), "ALMOCO", "TRADICIONAL");
      expect(r1.ok).toBe(true);
      if (r1.ok) {
        const canc = sistema.cancelarReserva("est1", r1.valor.id);
        expect(canc.ok).toBe(true);
      }

      const r2 = sistema.reservarRefeicao("est1", dia("2027-03-02"), "ALMOCO", "VEGETARIANO");
      expect(r2.ok).toBe(true);
    });
  });

  describe("HU-03: Restrições específicas para servidores", () => {
    test("recusa reserva de jantar feita por servidor", () => {
      const res = sistema.reservarRefeicao("srv1", dia("2027-03-02"), "JANTAR", "TRADICIONAL");
      expect(res.ok).toBe(false);
    });

    test("recusa reserva de almoço no sábado feita por servidor", () => {
      // 2027-03-06 é sábado
      const res = sistema.reservarRefeicao("srv1", dia("2027-03-06"), "ALMOCO", "TRADICIONAL");
      expect(res.ok).toBe(false);
    });

    test("aceita reserva de almoço de segunda a sexta feita por servidor", () => {
      // 2027-03-05 é sexta-feira
      const res = sistema.reservarRefeicao("srv1", dia("2027-03-05"), "ALMOCO", "TRADICIONAL");
      expect(res.ok).toBe(true);
    });

    test("aceita reserva de jantar e de almoço no sábado feitas por estudante", () => {
      const jantar = sistema.reservarRefeicao("est1", dia("2027-03-02"), "JANTAR", "TRADICIONAL");
      const sabado = sistema.reservarRefeicao("est1", dia("2027-03-06"), "ALMOCO", "TRADICIONAL");
      expect(jantar.ok).toBe(true);
      expect(sabado.ok).toBe(true);
    });
  });

  describe("HU-04: Prazos de horário no dia e antecedência máxima de 7 dias", () => {
    test("aceita reserva do almoço do próprio dia exatamente às 09:00", () => {
      agora = d("2027-03-01 09:00");
      const res = sistema.reservarRefeicao("est1", dia("2027-03-01"), "ALMOCO", "TRADICIONAL");
      expect(res.ok).toBe(true);
    });

    test("recusa reserva do almoço do próprio dia às 09:01", () => {
      agora = d("2027-03-01 09:01");
      const res = sistema.reservarRefeicao("est1", dia("2027-03-01"), "ALMOCO", "TRADICIONAL");
      expect(res.ok).toBe(false);
    });

    test("aceita reserva do jantar do próprio dia exatamente às 15:00", () => {
      agora = d("2027-03-01 15:00");
      const res = sistema.reservarRefeicao("est1", dia("2027-03-01"), "JANTAR", "TRADICIONAL");
      expect(res.ok).toBe(true);
    });

    test("recusa reserva do jantar do próprio dia às 15:01", () => {
      agora = d("2027-03-01 15:01");
      const res = sistema.reservarRefeicao("est1", dia("2027-03-01"), "JANTAR", "TRADICIONAL");
      expect(res.ok).toBe(false);
    });

    test("aceita reserva para exatamente 7 dias no futuro", () => {
      // Hoje é 2027-03-01 (segunda); +7 dias é 2027-03-08 (segunda)
      const res = sistema.reservarRefeicao("est1", dia("2027-03-08"), "ALMOCO", "TRADICIONAL");
      expect(res.ok).toBe(true);
    });

    test("recusa reserva para 8 dias no futuro", () => {
      // Hoje é 2027-03-01; +8 dias é 2027-03-09
      const res = sistema.reservarRefeicao("est1", dia("2027-03-09"), "ALMOCO", "TRADICIONAL");
      expect(res.ok).toBe(false);
    });

    test("recusa reserva para um dia que já passou", () => {
      agora = d("2027-03-03 08:00");
      const res = sistema.reservarRefeicao("est1", dia("2027-03-02"), "ALMOCO", "TRADICIONAL");
      expect(res.ok).toBe(false);
    });

    test("ignora o componente de hora passado no parâmetro data ao reservar", () => {
      // Mesmo passando data com hora 23:59, como agora é 08:00 do dia 01, deve aceitar
      const dataComHora = d("2027-03-01 23:59");
      const res = sistema.reservarRefeicao("est1", dataComHora, "ALMOCO", "TRADICIONAL");
      expect(res.ok).toBe(true);
    });
  });

  describe("HU-05: Dias e horários de funcionamento do RU", () => {
    test("recusa reserva de jantar no sábado", () => {
      // 2027-03-06 é sábado
      const res = sistema.reservarRefeicao("est1", dia("2027-03-06"), "JANTAR", "TRADICIONAL");
      expect(res.ok).toBe(false);
    });

    test("aceita reserva de almoço no sábado para estudante", () => {
      const res = sistema.reservarRefeicao("est1", dia("2027-03-06"), "ALMOCO", "TRADICIONAL");
      expect(res.ok).toBe(true);
    });

    test("recusa reserva de almoço e de jantar no domingo", () => {
      // 2027-03-07 é domingo
      const almoco = sistema.reservarRefeicao("est1", dia("2027-03-07"), "ALMOCO", "TRADICIONAL");
      const jantar = sistema.reservarRefeicao("est1", dia("2027-03-07"), "JANTAR", "TRADICIONAL");
      expect(almoco.ok).toBe(false);
      expect(jantar.ok).toBe(false);
    });
  });

  describe("HU-06: Controle de vagas por refeição e por dia", () => {
    test("aceita até o limite de vagas (3 no almoço) e recusa a seguinte", () => {
      const alvo = dia("2027-03-02");
      expect(sistema.reservarRefeicao("est1", alvo, "ALMOCO", "TRADICIONAL").ok).toBe(true);
      expect(sistema.reservarRefeicao("est2", alvo, "ALMOCO", "TRADICIONAL").ok).toBe(true);
      expect(sistema.reservarRefeicao("est3", alvo, "ALMOCO", "VEGETARIANO").ok).toBe(true);

      // 4ª tentativa no mesmo almoço deve falhar
      expect(sistema.reservarRefeicao("est4", alvo, "ALMOCO", "TRADICIONAL").ok).toBe(false);
    });

    test("vagas esgotadas no almoço não afetam o jantar do mesmo dia nem o almoço de outro dia", () => {
      const diaAlvo = dia("2027-03-02");
      sistema.reservarRefeicao("est1", diaAlvo, "ALMOCO", "TRADICIONAL");
      sistema.reservarRefeicao("est2", diaAlvo, "ALMOCO", "TRADICIONAL");
      sistema.reservarRefeicao("est3", diaAlvo, "ALMOCO", "TRADICIONAL");

      const jantarMesmoDia = sistema.reservarRefeicao("est4", diaAlvo, "JANTAR", "TRADICIONAL");
      const almocoOutroDia = sistema.reservarRefeicao("est4", dia("2027-03-03"), "ALMOCO", "TRADICIONAL");
      expect(jantarMesmoDia.ok).toBe(true);
      expect(almocoOutroDia.ok).toBe(true);
    });

    test("cancelamento libera a vaga para outra pessoa reservar", () => {
      const diaAlvo = dia("2027-03-02");
      const r1 = sistema.reservarRefeicao("est1", diaAlvo, "ALMOCO", "TRADICIONAL");
      sistema.reservarRefeicao("est2", diaAlvo, "ALMOCO", "TRADICIONAL");
      sistema.reservarRefeicao("est3", diaAlvo, "ALMOCO", "TRADICIONAL");

      expect(sistema.reservarRefeicao("est4", diaAlvo, "ALMOCO", "TRADICIONAL").ok).toBe(false);

      if (r1.ok) {
        expect(sistema.cancelarReserva("est1", r1.valor.id).ok).toBe(true);
      }

      expect(sistema.reservarRefeicao("est4", diaAlvo, "ALMOCO", "TRADICIONAL").ok).toBe(true);
    });
  });

  describe("HU-07: Limite máximo de 4 reservas futuras ativas por pessoa", () => {
    test("recusa quinta reserva futura ativa para a mesma pessoa", () => {
      expect(sistema.reservarRefeicao("est1", dia("2027-03-02"), "ALMOCO", "TRADICIONAL").ok).toBe(true);
      expect(sistema.reservarRefeicao("est1", dia("2027-03-02"), "JANTAR", "TRADICIONAL").ok).toBe(true);
      expect(sistema.reservarRefeicao("est1", dia("2027-03-03"), "ALMOCO", "TRADICIONAL").ok).toBe(true);
      expect(sistema.reservarRefeicao("est1", dia("2027-03-03"), "JANTAR", "TRADICIONAL").ok).toBe(true);

      const quinta = sistema.reservarRefeicao("est1", dia("2027-03-04"), "ALMOCO", "TRADICIONAL");
      expect(quinta.ok).toBe(false);
    });

    test("limite de 4 reservas futuras é individual por pessoa", () => {
      sistema.reservarRefeicao("est1", dia("2027-03-02"), "ALMOCO", "TRADICIONAL");
      sistema.reservarRefeicao("est1", dia("2027-03-02"), "JANTAR", "TRADICIONAL");
      sistema.reservarRefeicao("est1", dia("2027-03-03"), "ALMOCO", "TRADICIONAL");
      sistema.reservarRefeicao("est1", dia("2027-03-03"), "JANTAR", "TRADICIONAL");

      const outraPessoa = sistema.reservarRefeicao("est2", dia("2027-03-04"), "ALMOCO", "TRADICIONAL");
      expect(outraPessoa.ok).toBe(true);
    });

    test("cancelar uma das 4 reservas futuras permite fazer uma nova reserva", () => {
      const r1 = sistema.reservarRefeicao("est1", dia("2027-03-02"), "ALMOCO", "TRADICIONAL");
      sistema.reservarRefeicao("est1", dia("2027-03-02"), "JANTAR", "TRADICIONAL");
      sistema.reservarRefeicao("est1", dia("2027-03-03"), "ALMOCO", "TRADICIONAL");
      sistema.reservarRefeicao("est1", dia("2027-03-03"), "JANTAR", "TRADICIONAL");

      if (r1.ok) {
        expect(sistema.cancelarReserva("est1", r1.valor.id).ok).toBe(true);
      }

      const nova = sistema.reservarRefeicao("est1", dia("2027-03-04"), "ALMOCO", "TRADICIONAL");
      expect(nova.ok).toBe(true);
    });

    test("reserva deixa de contar no limite de 4 quando a refeição começa a ser servida (almoço 11h, jantar 17h)", () => {
      // Faz 4 reservas começando pelo almoço de 2027-03-01
      sistema.reservarRefeicao("est1", dia("2027-03-01"), "ALMOCO", "TRADICIONAL");
      sistema.reservarRefeicao("est1", dia("2027-03-01"), "JANTAR", "TRADICIONAL");
      sistema.reservarRefeicao("est1", dia("2027-03-02"), "ALMOCO", "TRADICIONAL");
      sistema.reservarRefeicao("est1", dia("2027-03-02"), "JANTAR", "TRADICIONAL");

      // Antes das 11h (ex.: 10:59), ainda conta como futura -> 5ª falha
      agora = d("2027-03-01 10:59");
      expect(sistema.reservarRefeicao("est1", dia("2027-03-03"), "ALMOCO", "TRADICIONAL").ok).toBe(false);

      // Às 11:00, almoço começa a ser servido -> libera 1 slot
      agora = d("2027-03-01 11:00");
      expect(sistema.reservarRefeicao("est1", dia("2027-03-03"), "ALMOCO", "TRADICIONAL").ok).toBe(true);

      // Ainda tem 4 futuras (01 jantar, 02 almoço, 02 jantar, 03 almoço) -> nova falha antes das 17h
      agora = d("2027-03-01 16:59");
      expect(sistema.reservarRefeicao("est1", dia("2027-03-03"), "JANTAR", "TRADICIONAL").ok).toBe(false);

      // Às 17:00, jantar começa a ser servido -> libera mais 1 slot
      agora = d("2027-03-01 17:00");
      expect(sistema.reservarRefeicao("est1", dia("2027-03-03"), "JANTAR", "TRADICIONAL").ok).toBe(true);
    });
  });

  describe("HU-08: Cancelamento pelo titular e pela administração", () => {
    test("titular consegue cancelar o almoço até exatamente 09:00 do dia", () => {
      const res = sistema.reservarRefeicao("est1", dia("2027-03-01"), "ALMOCO", "TRADICIONAL");
      expect(res.ok).toBe(true);

      agora = d("2027-03-01 09:00");
      if (res.ok) {
        const canc = sistema.cancelarReserva("est1", res.valor.id);
        expect(canc.ok).toBe(true);
        if (canc.ok) {
          expect(canc.valor.status).toBe("CANCELADA");
        }
      }
    });

    test("titular não consegue cancelar o almoço às 09:01 do dia", () => {
      const res = sistema.reservarRefeicao("est1", dia("2027-03-01"), "ALMOCO", "TRADICIONAL");
      expect(res.ok).toBe(true);

      agora = d("2027-03-01 09:01");
      if (res.ok) {
        const canc = sistema.cancelarReserva("est1", res.valor.id);
        expect(canc.ok).toBe(false);
      }
    });

    test("titular consegue cancelar o jantar até 15:00 e é recusado às 15:01", () => {
      const r1 = sistema.reservarRefeicao("est1", dia("2027-03-01"), "JANTAR", "TRADICIONAL");
      const r2 = sistema.reservarRefeicao("est2", dia("2027-03-01"), "JANTAR", "TRADICIONAL");
      expect(r1.ok && r2.ok).toBe(true);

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
      const res = sistema.reservarRefeicao("est1", dia("2027-03-02"), "ALMOCO", "TRADICIONAL");
      expect(res.ok).toBe(true);

      if (res.ok) {
        const canc = sistema.cancelarReserva("est2", res.valor.id);
        expect(canc.ok).toBe(false);
      }
    });

    test("administração pode cancelar qualquer reserva a qualquer momento, mesmo após início da refeição", () => {
      const res = sistema.reservarRefeicao("est1", dia("2027-03-01"), "ALMOCO", "TRADICIONAL");
      expect(res.ok).toBe(true);

      // Após as 11h (refeição já servida)
      agora = d("2027-03-01 11:30");
      if (res.ok) {
        const canc = sistema.cancelarReserva("adm", res.valor.id);
        expect(canc.ok).toBe(true);
        if (canc.ok) {
          expect(canc.valor.status).toBe("CANCELADA");
        }
      }
    });

    test("recusa cancelamento de reserva inexistente ou já cancelada", () => {
      expect(sistema.cancelarReserva("est1", "reserva-inexistente").ok).toBe(false);

      const res = sistema.reservarRefeicao("est1", dia("2027-03-02"), "ALMOCO", "TRADICIONAL");
      if (res.ok) {
        expect(sistema.cancelarReserva("est1", res.valor.id).ok).toBe(true);
        expect(sistema.cancelarReserva("est1", res.valor.id).ok).toBe(false);
      }
    });
  });

  describe("HU-09: Notificação por e-mail apenas na confirmação de reserva", () => {
    test("envia notificação para o e-mail do usuário quando a reserva é aceita", () => {
      const res = sistema.reservarRefeicao("est1", dia("2027-03-02"), "ALMOCO", "VEGETARIANO");
      expect(res.ok).toBe(true);
      expect(notificador.notificar).toHaveBeenCalledTimes(1);
      expect(notificador.notificar.mock.calls[0][0]).toBe("lucas@alu.ufc.br");
    });

    test("não envia notificação quando a reserva é recusada", () => {
      // Administração não pode reservar
      const res = sistema.reservarRefeicao("adm", dia("2027-03-02"), "ALMOCO", "TRADICIONAL");
      expect(res.ok).toBe(false);
      expect(notificador.notificar).not.toHaveBeenCalled();
    });

    test("não envia notificação quando uma reserva é cancelada", () => {
      const res = sistema.reservarRefeicao("est1", dia("2027-03-02"), "ALMOCO", "TRADICIONAL");
      expect(res.ok).toBe(true);
      notificador.notificar.mockClear();

      if (res.ok) {
        const canc = sistema.cancelarReserva("est1", res.valor.id);
        expect(canc.ok).toBe(true);
      }
      expect(notificador.notificar).not.toHaveBeenCalled();
    });
  });

  describe("HU-10: Resumo da refeição para a cozinha", () => {
    test("informa corretamente a quantidade de pratos tradicionais e vegetarianos reservados", () => {
      const alvo = dia("2027-03-02");
      sistema.reservarRefeicao("est1", alvo, "ALMOCO", "TRADICIONAL");
      sistema.reservarRefeicao("est2", alvo, "ALMOCO", "TRADICIONAL");
      sistema.reservarRefeicao("est3", alvo, "ALMOCO", "VEGETARIANO");

      const resumo = sistema.resumoDaRefeicao(alvo, "ALMOCO");
      expect(resumo).toEqual({ tradicional: 2, vegetariano: 1 });
    });

    test("desconsidera reservas canceladas na contagem da cozinha", () => {
      const alvo = dia("2027-03-02");
      const r1 = sistema.reservarRefeicao("est1", alvo, "ALMOCO", "TRADICIONAL");
      sistema.reservarRefeicao("est2", alvo, "ALMOCO", "VEGETARIANO");

      if (r1.ok) {
        sistema.cancelarReserva("est1", r1.valor.id);
      }

      const resumo = sistema.resumoDaRefeicao(alvo, "ALMOCO");
      expect(resumo).toEqual({ tradicional: 0, vegetariano: 1 });
    });

    test("isola a contagem por refeição e por dia", () => {
      const dia1 = dia("2027-03-02");
      const dia2 = dia("2027-03-03");

      sistema.reservarRefeicao("est1", dia1, "ALMOCO", "TRADICIONAL");
      sistema.reservarRefeicao("est2", dia1, "JANTAR", "VEGETARIANO");
      sistema.reservarRefeicao("est3", dia2, "ALMOCO", "TRADICIONAL");

      expect(sistema.resumoDaRefeicao(dia1, "ALMOCO")).toEqual({ tradicional: 1, vegetariano: 0 });
      expect(sistema.resumoDaRefeicao(dia1, "JANTAR")).toEqual({ tradicional: 0, vegetariano: 1 });
      expect(sistema.resumoDaRefeicao(dia2, "ALMOCO")).toEqual({ tradicional: 1, vegetariano: 0 });
      expect(sistema.resumoDaRefeicao(dia2, "JANTAR")).toEqual({ tradicional: 0, vegetariano: 0 });
    });
  });
});

```
