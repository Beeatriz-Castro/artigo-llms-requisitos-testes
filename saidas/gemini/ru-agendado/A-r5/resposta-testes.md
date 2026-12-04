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
  describe("HU01 — Realizar reserva de refeição e regras de perfil/dias", () => {
    test("estudante consegue reservar almoço de segunda a sábado e jantar de segunda a sexta com prato tradicional ou vegetariano", () => {
      // 2027-03-01 é segunda-feira; 2027-03-05 é sexta-feira; 2027-03-06 é sábado
      const resAlmocoSeg = sistema.reservarRefeicao("est1", dia("2027-03-01"), "ALMOCO", "TRADICIONAL");
      expect(resAlmocoSeg.ok).toBe(true);
      if (resAlmocoSeg.ok) {
        expect(resAlmocoSeg.valor.usuarioId).toBe("est1");
        expect(resAlmocoSeg.valor.refeicao).toBe("ALMOCO");
        expect(resAlmocoSeg.valor.prato).toBe("TRADICIONAL");
        expect(resAlmocoSeg.valor.status).toBe("ATIVA");
      }

      const resJantarSex = sistema.reservarRefeicao("est1", dia("2027-03-05"), "JANTAR", "VEGETARIANO");
      expect(resJantarSex.ok).toBe(true);
      if (resJantarSex.ok) {
        expect(resJantarSex.valor.prato).toBe("VEGETARIANO");
      }

      const resAlmocoSab = sistema.reservarRefeicao("est1", dia("2027-03-06"), "ALMOCO", "TRADICIONAL");
      expect(resAlmocoSab.ok).toBe(true);
    });

    test("estudante não consegue reservar jantar no sábado", () => {
      const resultado = sistema.reservarRefeicao("est1", dia("2027-03-06"), "JANTAR", "TRADICIONAL");
      expect(resultado.ok).toBe(false);
    });

    test("servidor consegue reservar almoço de segunda a sexta", () => {
      const resSeg = sistema.reservarRefeicao("srv1", dia("2027-03-01"), "ALMOCO", "TRADICIONAL");
      const resSex = sistema.reservarRefeicao("srv1", dia("2027-03-05"), "ALMOCO", "VEGETARIANO");

      expect(resSeg.ok).toBe(true);
      expect(resSex.ok).toBe(true);
    });

    test("servidor não consegue reservar jantar nem qualquer refeição no sábado", () => {
      const resJantar = sistema.reservarRefeicao("srv1", dia("2027-03-02"), "JANTAR", "TRADICIONAL");
      const resAlmocoSab = sistema.reservarRefeicao("srv1", dia("2027-03-06"), "ALMOCO", "TRADICIONAL");
      const resJantarSab = sistema.reservarRefeicao("srv1", dia("2027-03-06"), "JANTAR", "TRADICIONAL");

      expect(resJantar.ok).toBe(false);
      expect(resAlmocoSab.ok).toBe(false);
      expect(resJantarSab.ok).toBe(false);
    });

    test("ninguém consegue reservar refeição no domingo", () => {
      // 2027-03-07 é domingo
      const resEstAlmoco = sistema.reservarRefeicao("est1", dia("2027-03-07"), "ALMOCO", "TRADICIONAL");
      const resEstJantar = sistema.reservarRefeicao("est1", dia("2027-03-07"), "JANTAR", "TRADICIONAL");
      const resSrvAlmoco = sistema.reservarRefeicao("srv1", dia("2027-03-07"), "ALMOCO", "TRADICIONAL");

      expect(resEstAlmoco.ok).toBe(false);
      expect(resEstJantar.ok).toBe(false);
      expect(resSrvAlmoco.ok).toBe(false);
    });

    test("perfil ADMINISTRACAO não pode realizar reservas pessoais", () => {
      const resultado = sistema.reservarRefeicao("adm", dia("2027-03-02"), "ALMOCO", "TRADICIONAL");
      expect(resultado.ok).toBe(false);
    });

    test("usuário inexistente não consegue reservar refeição", () => {
      const resultado = sistema.reservarRefeicao("inexistente", dia("2027-03-02"), "ALMOCO", "TRADICIONAL");
      expect(resultado.ok).toBe(false);
    });

    test("ignora o componente de horário no parâmetro data da reserva", () => {
      const dataComHora = d("2027-03-03 22:45");
      const resultado = sistema.reservarRefeicao("est1", dataComHora, "ALMOCO", "TRADICIONAL");
      expect(resultado.ok).toBe(true);
    });
  });

  describe("HU02 — Validar prazos de antecedência e limite de horário", () => {
    test("permite reservar com até 7 dias corridos de antecedência e bloqueia acima de 7 dias", () => {
      // Hoje: 2027-03-01. 7 dias corridos depois: 2027-03-08 (segunda). 8 dias depois: 2027-03-09 (terça).
      const noLimite7Dias = sistema.reservarRefeicao("est1", dia("2027-03-08"), "ALMOCO", "TRADICIONAL");
      const acimaDe7Dias = sistema.reservarRefeicao("est1", dia("2027-03-09"), "ALMOCO", "TRADICIONAL");

      expect(noLimite7Dias.ok).toBe(true);
      expect(acimaDe7Dias.ok).toBe(false);
    });

    test("bloqueia reserva para data passada", () => {
      agora = d("2027-03-03 08:00");
      const resultado = sistema.reservarRefeicao("est1", dia("2027-03-02"), "ALMOCO", "TRADICIONAL");
      expect(resultado.ok).toBe(false);
    });

    test("permite reservar almoço do dia atual até 09:00 e bloqueia após 09:00", () => {
      agora = d("2027-03-02 09:00");
      const noLimite = sistema.reservarRefeicao("est1", dia("2027-03-02"), "ALMOCO", "TRADICIONAL");
      expect(noLimite.ok).toBe(true);

      agora = d("2027-03-02 09:01");
      const aposLimite = sistema.reservarRefeicao("est2", dia("2027-03-02"), "ALMOCO", "TRADICIONAL");
      expect(aposLimite.ok).toBe(false);
    });

    test("permite reservar jantar do dia atual até 15:00 e bloqueia após 15:00", () => {
      agora = d("2027-03-02 15:00");
      const noLimite = sistema.reservarRefeicao("est1", dia("2027-03-02"), "JANTAR", "TRADICIONAL");
      expect(noLimite.ok).toBe(true);

      agora = d("2027-03-02 15:01");
      const aposLimite = sistema.reservarRefeicao("est2", dia("2027-03-02"), "JANTAR", "TRADICIONAL");
      expect(aposLimite.ok).toBe(false);
    });
  });

  describe("HU03 — Impedir reservas duplicadas no mesmo turno", () => {
    test("bloqueia segunda reserva para a mesma refeição no mesmo dia", () => {
      const primeira = sistema.reservarRefeicao("est1", dia("2027-03-02"), "ALMOCO", "TRADICIONAL");
      const duplicada = sistema.reservarRefeicao("est1", dia("2027-03-02"), "ALMOCO", "VEGETARIANO");

      expect(primeira.ok).toBe(true);
      expect(duplicada.ok).toBe(false);
    });

    test("permite reservar almoço e jantar no mesmo dia para o mesmo estudante", () => {
      const almoco = sistema.reservarRefeicao("est1", dia("2027-03-02"), "ALMOCO", "TRADICIONAL");
      const jantar = sistema.reservarRefeicao("est1", dia("2027-03-02"), "JANTAR", "VEGETARIANO");

      expect(almoco.ok).toBe(true);
      expect(jantar.ok).toBe(true);
    });
  });

  describe("HU04 — Limitar o total de reservas futuras simultâneas por usuário", () => {
    test("bloqueia a 5ª reserva futura ativa e libera vaga quando horário da refeição chega (11:00 almoço / 17:00 jantar)", () => {
      // 4 reservas ativas futuras
      const r1 = sistema.reservarRefeicao("est1", dia("2027-03-01"), "ALMOCO", "TRADICIONAL");
      const r2 = sistema.reservarRefeicao("est1", dia("2027-03-01"), "JANTAR", "TRADICIONAL");
      const r3 = sistema.reservarRefeicao("est1", dia("2027-03-02"), "ALMOCO", "TRADICIONAL");
      const r4 = sistema.reservarRefeicao("est1", dia("2027-03-02"), "JANTAR", "TRADICIONAL");

      expect(r1.ok && r2.ok && r3.ok && r4.ok).toBe(true);

      // 5ª reserva deve ser bloqueada às 08:00
      const r5Bloqueada = sistema.reservarRefeicao("est1", dia("2027-03-03"), "ALMOCO", "TRADICIONAL");
      expect(r5Bloqueada.ok).toBe(false);

      // Às 11:00 do dia 01/03, o almoço deixa de ser futuro e libera 1 slot
      agora = d("2027-03-01 11:00");
      const r5Liberada = sistema.reservarRefeicao("est1", dia("2027-03-03"), "ALMOCO", "TRADICIONAL");
      expect(r5Liberada.ok).toBe(true);

      // Ainda está com 4 futuras ativas (jantar 01/03, almoço 02/03, jantar 02/03, almoço 03/03)
      const r6Bloqueada = sistema.reservarRefeicao("est1", dia("2027-03-03"), "JANTAR", "TRADICIONAL");
      expect(r6Bloqueada.ok).toBe(false);

      // Às 17:00 do dia 01/03, o jantar deixa de ser futuro e libera mais 1 slot
      agora = d("2027-03-01 17:00");
      const r6Liberada = sistema.reservarRefeicao("est1", dia("2027-03-03"), "JANTAR", "TRADICIONAL");
      expect(r6Liberada.ok).toBe(true);
    });

    test("libera limite de reservas futuras quando o usuário cancela uma reserva dentro do prazo", () => {
      const r1 = sistema.reservarRefeicao("est1", dia("2027-03-02"), "ALMOCO", "TRADICIONAL");
      const r2 = sistema.reservarRefeicao("est1", dia("2027-03-02"), "JANTAR", "TRADICIONAL");
      const r3 = sistema.reservarRefeicao("est1", dia("2027-03-03"), "ALMOCO", "TRADICIONAL");
      const r4 = sistema.reservarRefeicao("est1", dia("2027-03-03"), "JANTAR", "TRADICIONAL");

      expect(r1.ok && r2.ok && r3.ok && r4.ok).toBe(true);
      expect(sistema.reservarRefeicao("est1", dia("2027-03-04"), "ALMOCO", "TRADICIONAL").ok).toBe(false);

      if (r1.ok) {
        const cancelamento = sistema.cancelarReserva("est1", r1.valor.id);
        expect(cancelamento.ok).toBe(true);
      }

      const novaReserva = sistema.reservarRefeicao("est1", dia("2027-03-04"), "ALMOCO", "TRADICIONAL");
      expect(novaReserva.ok).toBe(true);
    });
  });

  describe("HU05 — Controle de limite de vagas por refeição", () => {
    test("bloqueia reserva quando vagas do almoço (3) ou jantar (2) se esgotam", () => {
      // Almoço tem 3 vagas
      expect(sistema.reservarRefeicao("est1", dia("2027-03-02"), "ALMOCO", "TRADICIONAL").ok).toBe(true);
      expect(sistema.reservarRefeicao("est2", dia("2027-03-02"), "ALMOCO", "TRADICIONAL").ok).toBe(true);
      expect(sistema.reservarRefeicao("srv1", dia("2027-03-02"), "ALMOCO", "VEGETARIANO").ok).toBe(true);
      expect(sistema.reservarRefeicao("est3", dia("2027-03-02"), "ALMOCO", "TRADICIONAL").ok).toBe(false);

      // Jantar tem 2 vagas
      expect(sistema.reservarRefeicao("est1", dia("2027-03-02"), "JANTAR", "TRADICIONAL").ok).toBe(true);
      expect(sistema.reservarRefeicao("est2", dia("2027-03-02"), "JANTAR", "VEGETARIANO").ok).toBe(true);
      expect(sistema.reservarRefeicao("est3", dia("2027-03-02"), "JANTAR", "TRADICIONAL").ok).toBe(false);
    });
  });

  describe("HU06 — Cancelar reserva pelo usuário", () => {
    test("cancela almoço até 09:00, devolve vaga e atualiza status para CANCELADA", () => {
      const r1 = sistema.reservarRefeicao("est1", dia("2027-03-02"), "ALMOCO", "TRADICIONAL");
      const r2 = sistema.reservarRefeicao("est2", dia("2027-03-02"), "ALMOCO", "TRADICIONAL");
      const r3 = sistema.reservarRefeicao("est3", dia("2027-03-02"), "ALMOCO", "TRADICIONAL");
      expect(r1.ok && r2.ok && r3.ok).toBe(true);

      // Sem vagas antes do cancelamento
      expect(sistema.reservarRefeicao("est4", dia("2027-03-02"), "ALMOCO", "TRADICIONAL").ok).toBe(false);

      agora = d("2027-03-02 09:00");
      if (r1.ok) {
        const cancelamento = sistema.cancelarReserva("est1", r1.valor.id);
        expect(cancelamento.ok).toBe(true);
        if (cancelamento.ok) {
          expect(cancelamento.valor.status).toBe("CANCELADA");
        }
      }

      // Vaga devolvida permite nova reserva
      expect(sistema.reservarRefeicao("est4", dia("2027-03-02"), "ALMOCO", "TRADICIONAL").ok).toBe(true);
    });

    test("bloqueia cancelamento do almoço após 09:00 e do jantar após 15:00", () => {
      const rAlmoco = sistema.reservarRefeicao("est1", dia("2027-03-02"), "ALMOCO", "TRADICIONAL");
      const rJantar = sistema.reservarRefeicao("est1", dia("2027-03-02"), "JANTAR", "TRADICIONAL");
      expect(rAlmoco.ok && rJantar.ok).toBe(true);

      agora = d("2027-03-02 09:01");
      if (rAlmoco.ok) {
        expect(sistema.cancelarReserva("est1", rAlmoco.valor.id).ok).toBe(false);
      }

      // Jantar ainda pode ser cancelado até 15:00
      agora = d("2027-03-02 15:00");
      if (rJantar.ok) {
        expect(sistema.cancelarReserva("est1", rJantar.valor.id).ok).toBe(true);
      }
    });

    test("bloqueia cancelamento de jantar após 15:00", () => {
      const rJantar = sistema.reservarRefeicao("est1", dia("2027-03-02"), "JANTAR", "TRADICIONAL");
      expect(rJantar.ok).toBe(true);

      agora = d("2027-03-02 15:01");
      if (rJantar.ok) {
        expect(sistema.cancelarReserva("est1", rJantar.valor.id).ok).toBe(false);
      }
    });

    test("usuário comum não pode cancelar reserva de outro usuário nem reserva já cancelada ou inexistente", () => {
      const r1 = sistema.reservarRefeicao("est1", dia("2027-03-02"), "ALMOCO", "TRADICIONAL");
      expect(r1.ok).toBe(true);

      if (r1.ok) {
        expect(sistema.cancelarReserva("est2", r1.valor.id).ok).toBe(false);
        expect(sistema.cancelarReserva("est1", r1.valor.id).ok).toBe(true);
        // Cancelar novamente deve falhar
        expect(sistema.cancelarReserva("est1", r1.valor.id).ok).toBe(false);
      }

      expect(sistema.cancelarReserva("est1", "reserva-inexistente").ok).toBe(false);
    });
  });

  describe("HU07 — Cancelar refeições/reservas pela administração", () => {
    test("administração consegue cancelar reserva mesmo após o horário-limite (09:00 ou 15:00)", () => {
      const rAlmoco = sistema.reservarRefeicao("est1", dia("2027-03-02"), "ALMOCO", "TRADICIONAL");
      const rJantar = sistema.reservarRefeicao("est2", dia("2027-03-02"), "JANTAR", "VEGETARIANO");
      expect(rAlmoco.ok && rJantar.ok).toBe(true);

      agora = d("2027-03-02 16:30");
      if (rAlmoco.ok) {
        const cancAlmoco = sistema.cancelarReserva("adm", rAlmoco.valor.id);
        expect(cancAlmoco.ok).toBe(true);
        if (cancAlmoco.ok) {
          expect(cancAlmoco.valor.status).toBe("CANCELADA");
        }
      }

      if (rJantar.ok) {
        const cancJantar = sistema.cancelarReserva("adm", rJantar.valor.id);
        expect(cancJantar.ok).toBe(true);
        if (cancJantar.ok) {
          expect(cancJantar.valor.status).toBe("CANCELADA");
        }
      }
    });
  });

  describe("HU08 e RNF04 — Enviar confirmação de reserva por e-mail", () => {
    test("envia e-mail ao usuário cadastrado contendo detalhes da reserva ao concluir com sucesso", () => {
      const resultado = sistema.reservarRefeicao("est1", dia("2027-03-03"), "JANTAR", "VEGETARIANO");
      expect(resultado.ok).toBe(true);

      expect(notificador.notificar).toHaveBeenCalledTimes(1);
      const [emailDestino, mensagem] = notificador.notificar.mock.calls[0];
      expect(emailDestino).toBe("lucas@alu.ufc.br");
      expect(mensagem.toLowerCase()).toContain("jantar");
      expect(mensagem.toLowerCase()).toContain("vegetariano");
    });

    test("não envia e-mail quando a reserva falha", () => {
      const resultado = sistema.reservarRefeicao("adm", dia("2027-03-03"), "ALMOCO", "TRADICIONAL");
      expect(resultado.ok).toBe(false);
      expect(notificador.notificar).not.toHaveBeenCalled();
    });
  });

  describe("HU09 — Consultar quantitativo de pratos para a cozinha", () => {
    test("contabiliza pratos tradicionais e vegetarianos ativos por dia e refeição e desconta cancelamentos", () => {
      const dataAlvo = dia("2027-03-04");

      expect(sistema.resumoDaRefeicao(dataAlvo, "ALMOCO")).toEqual({
        tradicional: 0,
        vegetariano: 0,
      });

      const r1 = sistema.reservarRefeicao("est1", dataAlvo, "ALMOCO", "TRADICIONAL");
      const r2 = sistema.reservarRefeicao("est2", dataAlvo, "ALMOCO", "VEGETARIANO");
      const r3 = sistema.reservarRefeicao("srv1", dataAlvo, "ALMOCO", "TRADICIONAL");
      const rJantar = sistema.reservarRefeicao("est1", dataAlvo, "JANTAR", "VEGETARIANO");

      expect(r1.ok && r2.ok && r3.ok && rJantar.ok).toBe(true);

      expect(sistema.resumoDaRefeicao(dataAlvo, "ALMOCO")).toEqual({
        tradicional: 2,
        vegetariano: 1,
      });
      expect(sistema.resumoDaRefeicao(dataAlvo, "JANTAR")).toEqual({
        tradicional: 0,
        vegetariano: 1,
      });

      // Após cancelamento, o prato deixa de ser contabilizado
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
