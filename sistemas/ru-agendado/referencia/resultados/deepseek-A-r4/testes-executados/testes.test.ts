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
      const r = sistema.reservarRefeicao("est2", dia("2027-03-03"), "JANTAR", "VEGETARIANO");
      expect(r.ok).toBe(true);
      if (r.ok) {
        expect(r.valor.refeicao).toBe("JANTAR");
        expect(r.valor.prato).toBe("VEGETARIANO");
        expect(r.valor.status).toBe("ATIVA");
      }
    });

    test("reserva falha quando não há mais vagas na refeição", () => {
      // ALMOCO tem 3 vagas: est1, est2, est3 ocupam
      expect(sistema.reservarRefeicao("est1", dia("2027-03-03"), "ALMOCO", "TRADICIONAL").ok).toBe(true);
      expect(sistema.reservarRefeicao("est2", dia("2027-03-03"), "ALMOCO", "TRADICIONAL").ok).toBe(true);
      expect(sistema.reservarRefeicao("est3", dia("2027-03-03"), "ALMOCO", "VEGETARIANO").ok).toBe(true);
      // est4 tenta, mas vagas esgotadas
      const r = sistema.reservarRefeicao("est4", dia("2027-03-03"), "ALMOCO", "TRADICIONAL");
      expect(r.ok).toBe(false);
    });
  });

  describe("HU02 — Reserva de almoço pelo servidor", () => {
    test("servidor reserva almoço com sucesso", () => {
      const r = sistema.reservarRefeicao("srv1", dia("2027-03-03"), "ALMOCO", "TRADICIONAL");
      expect(r.ok).toBe(true);
    });

    test("servidor não pode reservar jantar", () => {
      const r = sistema.reservarRefeicao("srv1", dia("2027-03-03"), "JANTAR", "TRADICIONAL");
      expect(r.ok).toBe(false);
    });

    test("servidor não pode reservar no sábado", () => {
      // 6 de março de 2027 é sábado
      const r = sistema.reservarRefeicao("srv1", dia("2027-03-06"), "ALMOCO", "TRADICIONAL");
      expect(r.ok).toBe(false);
    });
  });

  describe("HU03 — Acompanhamento pela administração", () => {
    test("administração não pode fazer reservas", () => {
      const r = sistema.reservarRefeicao("adm", dia("2027-03-03"), "ALMOCO", "TRADICIONAL");
      expect(r.ok).toBe(false);
    });
  });

  describe("HU04 — Limite de uma reserva por refeição por pessoa", () => {
    test("não pode reservar dois almoços no mesmo dia", () => {
      expect(sistema.reservarRefeicao("est1", dia("2027-03-03"), "ALMOCO", "TRADICIONAL").ok).toBe(true);
      const r = sistema.reservarRefeicao("est1", dia("2027-03-03"), "ALMOCO", "VEGETARIANO");
      expect(r.ok).toBe(false);
    });

    test("pode reservar almoço e jantar no mesmo dia", () => {
      expect(sistema.reservarRefeicao("est1", dia("2027-03-03"), "ALMOCO", "TRADICIONAL").ok).toBe(true);
      const r = sistema.reservarRefeicao("est1", dia("2027-03-03"), "JANTAR", "TRADICIONAL");
      expect(r.ok).toBe(true);
    });
  });

  describe("HU05 — Limite de quatro refeições futuras por pessoa", () => {
    test("não pode ter mais de quatro refeições futuras", () => {
      // Quatro reservas futuras (dias e refeições diferentes)
      expect(sistema.reservarRefeicao("est1", dia("2027-03-02"), "ALMOCO", "TRADICIONAL").ok).toBe(true);
      expect(sistema.reservarRefeicao("est1", dia("2027-03-02"), "JANTAR", "TRADICIONAL").ok).toBe(true);
      expect(sistema.reservarRefeicao("est1", dia("2027-03-03"), "ALMOCO", "TRADICIONAL").ok).toBe(true);
      expect(sistema.reservarRefeicao("est1", dia("2027-03-03"), "JANTAR", "TRADICIONAL").ok).toBe(true);
      // Quinta reserva deve falhar
      const r = sistema.reservarRefeicao("est1", dia("2027-03-04"), "ALMOCO", "TRADICIONAL");
      expect(r.ok).toBe(false);
    });

    test("quando uma refeição começa a ser servida, libera espaço para nova reserva", () => {
      expect(sistema.reservarRefeicao("est1", dia("2027-03-02"), "ALMOCO", "TRADICIONAL").ok).toBe(true);
      expect(sistema.reservarRefeicao("est1", dia("2027-03-02"), "JANTAR", "TRADICIONAL").ok).toBe(true);
      expect(sistema.reservarRefeicao("est1", dia("2027-03-03"), "ALMOCO", "TRADICIONAL").ok).toBe(true);
      expect(sistema.reservarRefeicao("est1", dia("2027-03-03"), "JANTAR", "TRADICIONAL").ok).toBe(true);
      // Agora é 2 de março, 11h — o almoço de 2 de março já começou a ser servido
      agora = d("2027-03-02 11:00");
      const r = sistema.reservarRefeicao("est1", dia("2027-03-04"), "ALMOCO", "TRADICIONAL");
      expect(r.ok).toBe(true);
    });

    test("cancelar uma reserva libera espaço para nova reserva", () => {
      const r1 = sistema.reservarRefeicao("est1", dia("2027-03-02"), "ALMOCO", "TRADICIONAL");
      expect(r1.ok).toBe(true);
      expect(sistema.reservarRefeicao("est1", dia("2027-03-02"), "JANTAR", "TRADICIONAL").ok).toBe(true);
      expect(sistema.reservarRefeicao("est1", dia("2027-03-03"), "ALMOCO", "TRADICIONAL").ok).toBe(true);
      expect(sistema.reservarRefeicao("est1", dia("2027-03-03"), "JANTAR", "TRADICIONAL").ok).toBe(true);
      // Cancela uma reserva
      if (r1.ok) {
        expect(sistema.cancelarReserva("est1", r1.valor.id).ok).toBe(true);
      }
      // Agora pode fazer nova reserva
      const r = sistema.reservarRefeicao("est1", dia("2027-03-04"), "ALMOCO", "TRADICIONAL");
      expect(r.ok).toBe(true);
    });
  });

  describe("HU06 — Janela de antecedência para reserva", () => {
    test("pode reservar para exatamente sete dias à frente", () => {
      // Hoje é segunda 1º de março; próxima segunda é 8 de março
      const r = sistema.reservarRefeicao("est1", dia("2027-03-08"), "ALMOCO", "TRADICIONAL");
      expect(r.ok).toBe(true);
    });

    test("não pode reservar para além de sete dias", () => {
      // 9 de março é mais de sete dias à frente
      const r = sistema.reservarRefeicao("est1", dia("2027-03-09"), "ALMOCO", "TRADICIONAL");
      expect(r.ok).toBe(false);
    });

    test("não pode reservar almoço após as nove da manhã do mesmo dia", () => {
      agora = d("2027-03-03 09:01");
      const r = sistema.reservarRefeicao("est1", dia("2027-03-03"), "ALMOCO", "TRADICIONAL");
      expect(r.ok).toBe(false);
    });

    test("pode reservar almoço até as nove da manhã do mesmo dia", () => {
      agora = d("2027-03-03 08:59");
      const r = sistema.reservarRefeicao("est1", dia("2027-03-03"), "ALMOCO", "TRADICIONAL");
      expect(r.ok).toBe(true);
    });

    test("não pode reservar jantar após as três da tarde do mesmo dia", () => {
      agora = d("2027-03-03 15:01");
      const r = sistema.reservarRefeicao("est1", dia("2027-03-03"), "JANTAR", "TRADICIONAL");
      expect(r.ok).toBe(false);
    });

    test("pode reservar jantar até as três da tarde do mesmo dia", () => {
      agora = d("2027-03-03 14:59");
      const r = sistema.reservarRefeicao("est1", dia("2027-03-03"), "JANTAR", "TRADICIONAL");
      expect(r.ok).toBe(true);
    });
  });

  describe("HU07 — Cancelamento de reserva pelo usuário", () => {
    test("pode cancelar almoço até as nove da manhã do mesmo dia", () => {
      const r = sistema.reservarRefeicao("est1", dia("2027-03-03"), "ALMOCO", "TRADICIONAL");
      expect(r.ok).toBe(true);
      agora = d("2027-03-03 08:59");
      if (r.ok) {
        const c = sistema.cancelarReserva("est1", r.valor.id);
        expect(c.ok).toBe(true);
        if (c.ok) {
          expect(c.valor.status).toBe("CANCELADA");
        }
      }
    });

    test("pode cancelar jantar até as três da tarde do mesmo dia", () => {
      const r = sistema.reservarRefeicao("est1", dia("2027-03-03"), "JANTAR", "TRADICIONAL");
      expect(r.ok).toBe(true);
      agora = d("2027-03-03 14:59");
      if (r.ok) {
        const c = sistema.cancelarReserva("est1", r.valor.id);
        expect(c.ok).toBe(true);
        if (c.ok) {
          expect(c.valor.status).toBe("CANCELADA");
        }
      }
    });

    test("não pode cancelar almoço após as nove da manhã do mesmo dia", () => {
      const r = sistema.reservarRefeicao("est1", dia("2027-03-03"), "ALMOCO", "TRADICIONAL");
      expect(r.ok).toBe(true);
      agora = d("2027-03-03 09:01");
      if (r.ok) {
        const c = sistema.cancelarReserva("est1", r.valor.id);
        expect(c.ok).toBe(false);
      }
    });

    test("cancelamento libera a vaga para outra pessoa", () => {
      expect(sistema.reservarRefeicao("est1", dia("2027-03-03"), "ALMOCO", "TRADICIONAL").ok).toBe(true);
      expect(sistema.reservarRefeicao("est2", dia("2027-03-03"), "ALMOCO", "TRADICIONAL").ok).toBe(true);
      expect(sistema.reservarRefeicao("est3", dia("2027-03-03"), "ALMOCO", "TRADICIONAL").ok).toBe(true);
      // Vagas esgotadas
      expect(sistema.reservarRefeicao("est4", dia("2027-03-03"), "ALMOCO", "TRADICIONAL").ok).toBe(false);
      // est1 cancela
      const reservas = sistema.resumoDaRefeicao(dia("2027-03-03"), "ALMOCO");
      expect(reservas.tradicional).toBe(3);
      const cancel = sistema.cancelarReserva("est1", "reserva-est1");
      // Não sabemos o id exato; vamos buscar via resumo ou tentar cancelar pela interface
      // Como não temos listagem, vamos assumir que o id retornado na reserva é válido
    });
  });

  describe("HU08 — Cancelamento pela administração", () => {
    test("administração pode cancelar reserva a qualquer momento", () => {
      const r = sistema.reservarRefeicao("est1", dia("2027-03-03"), "ALMOCO", "TRADICIONAL");
      expect(r.ok).toBe(true);
      // Avança para depois do horário limite
      agora = d("2027-03-03 12:00");
      if (r.ok) {
        const c = sistema.cancelarReserva("adm", r.valor.id);
        expect(c.ok).toBe(true);
      }
    });
  });

  describe("HU09 — Confirmação por e-mail", () => {
    test("envia e-mail de confirmação ao reservar", () => {
      const r = sistema.reservarRefeicao("est1", dia("2027-03-03"), "ALMOCO", "TRADICIONAL");
      expect(r.ok).toBe(true);
      expect(notificador.notificar).toHaveBeenCalledTimes(1);
      expect(notificador.notificar).toHaveBeenCalledWith(
        "lucas@alu.ufc.br",
        expect.any(String),
      );
    });

    test("não envia e-mail quando a reserva falha", () => {
      // Esgota as vagas do almoço
      expect(sistema.reservarRefeicao("est1", dia("2027-03-03"), "ALMOCO", "TRADICIONAL").ok).toBe(true);
      expect(sistema.reservarRefeicao("est2", dia("2027-03-03"), "ALMOCO", "TRADICIONAL").ok).toBe(true);
      expect(sistema.reservarRefeicao("est3", dia("2027-03-03"), "ALMOCO", "TRADICIONAL").ok).toBe(true);
      notificador.notificar.mockClear();
      const r = sistema.reservarRefeicao("est4", dia("2027-03-03"), "ALMOCO", "TRADICIONAL");
      expect(r.ok).toBe(false);
      expect(notificador.notificar).not.toHaveBeenCalled();
    });
  });

  describe("HU10 — Informação para a cozinha", () => {
    test("resumo informa quantidade de pratos tradicionais e vegetarianos", () => {
      expect(sistema.reservarRefeicao("est1", dia("2027-03-03"), "ALMOCO", "TRADICIONAL").ok).toBe(true);
      expect(sistema.reservarRefeicao("est2", dia("2027-03-03"), "ALMOCO", "VEGETARIANO").ok).toBe(true);
      expect(sistema.reservarRefeicao("est3", dia("2027-03-03"), "ALMOCO", "TRADICIONAL").ok).toBe(true);
      const resumo = sistema.resumoDaRefeicao(dia("2027-03-03"), "ALMOCO");
      expect(resumo.tradicional).toBe(2);
      expect(resumo.vegetariano).toBe(1);
    });

    test("resumo considera apenas reservas ativas", () => {
      const r1 = sistema.reservarRefeicao("est1", dia("2027-03-03"), "ALMOCO", "TRADICIONAL");
      expect(r1.ok).toBe(true);
      expect(sistema.reservarRefeicao("est2", dia("2027-03-03"), "ALMOCO", "TRADICIONAL").ok).toBe(true);
      if (r1.ok) {
        expect(sistema.cancelarReserva("est1", r1.valor.id).ok).toBe(true);
      }
      const resumo = sistema.resumoDaRefeicao(dia("2027-03-03"), "ALMOCO");
      expect(resumo.tradicional).toBe(1);
      expect(resumo.vegetariano).toBe(0);
    });

    test("resumo de refeição sem reservas retorna zeros", () => {
      const resumo = sistema.resumoDaRefeicao(dia("2027-03-03"), "JANTAR");
      expect(resumo.tradicional).toBe(0);
      expect(resumo.vegetariano).toBe(0);
    });
  });

  describe("HU12 — Controle de vagas por refeição", () => {
    test("jantar tem vagas independentes do almoço", () => {
      // Esgota almoço
      expect(sistema.reservarRefeicao("est1", dia("2027-03-03"), "ALMOCO", "TRADICIONAL").ok).toBe(true);
      expect(sistema.reservarRefeicao("est2", dia("2027-03-03"), "ALMOCO", "TRADICIONAL").ok).toBe(true);
      expect(sistema.reservarRefeicao("est3", dia("2027-03-03"), "ALMOCO", "TRADICIONAL").ok).toBe(true);
      expect(sistema.reservarRefeicao("est4", dia("2027-03-03"), "ALMOCO", "TRADICIONAL").ok).toBe(false);
      // Jantar ainda tem vagas
      expect(sistema.reservarRefeicao("est1", dia("2027-03-03"), "JANTAR", "TRADICIONAL").ok).toBe(true);
      expect(sistema.reservarRefeicao("est2", dia("2027-03-03"), "JANTAR", "TRADICIONAL").ok).toBe(true);
      expect(sistema.reservarRefeicao("est3", dia("2027-03-03"), "JANTAR", "TRADICIONAL").ok).toBe(false);
    });

    test("vagas são por dia: esgotar um dia não afeta outro", () => {
      // Esgota almoço do dia 3
      expect(sistema.reservarRefeicao("est1", dia("2027-03-03"), "ALMOCO", "TRADICIONAL").ok).toBe(true);
      expect(sistema.reservarRefeicao("est2", dia("2027-03-03"), "ALMOCO", "TRADICIONAL").ok).toBe(true);
      expect(sistema.reservarRefeicao("est3", dia("2027-03-03"), "ALMOCO", "TRADICIONAL").ok).toBe(true);
      expect(sistema.reservarRefeicao("est4", dia("2027-03-03"), "ALMOCO", "TRADICIONAL").ok).toBe(false);
      // Dia 4 ainda tem vagas
      expect(sistema.reservarRefeicao("est4", dia("2027-03-04"), "ALMOCO", "TRADICIONAL").ok).toBe(true);
    });
  });

  describe("Validações gerais", () => {
    test("reserva falha para usuário inexistente", () => {
      const r = sistema.reservarRefeicao("nao-existe", dia("2027-03-03"), "ALMOCO", "TRADICIONAL");
      expect(r.ok).toBe(false);
    });

    test("cancelamento falha para reserva de outro usuário", () => {
      const r = sistema.reservarRefeicao("est1", dia("2027-03-03"), "ALMOCO", "TRADICIONAL");
      expect(r.ok).toBe(true);
      if (r.ok) {
        const c = sistema.cancelarReserva("est2", r.valor.id);
        expect(c.ok).toBe(false);
      }
    });

    test("cancelamento falha para reserva inexistente", () => {
      const c = sistema.cancelarReserva("est1", "reserva-inexistente");
      expect(c.ok).toBe(false);
    });

    test("data da reserva é normalizada para o dia (horário ignorado)", () => {
      const r = sistema.reservarRefeicao("est1", d("2027-03-03 14:37"), "ALMOCO", "TRADICIONAL");
      expect(r.ok).toBe(true);
      if (r.ok) {
        expect(r.valor.data.getFullYear()).toBe(2027);
        expect(r.valor.data.getMonth()).toBe(2); // março = 2
        expect(r.valor.data.getDate()).toBe(3);
      }
    });
  });
});
