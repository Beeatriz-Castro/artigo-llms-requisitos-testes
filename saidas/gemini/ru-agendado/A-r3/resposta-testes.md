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
  describe("HU-01 e HU-05: Realizar reserva e confirmação por e-mail", () => {
    test("realiza reserva válida para estudante e retorna dados corretos", () => {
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

    test("ignora o componente de horário da data passada na reserva", () => {
      const dataComHorario = d("2027-03-02 22:45");
      const resultado = sistema.reservarRefeicao("est1", dataComHorario, "JANTAR", "VEGETARIANO");

      expect(resultado.ok).toBe(true);
    });

    test("dispara notificação por e-mail ao concluir reserva com sucesso (HU-05 / RNF-04)", () => {
      const resultado = sistema.reservarRefeicao("est1", dia("2027-03-02"), "ALMOCO", "VEGETARIANO");

      expect(resultado.ok).toBe(true);
      expect(notificador.notificar).toHaveBeenCalledTimes(1);
      expect(notificador.notificar.mock.calls[0][0]).toBe("lucas@alu.ufc.br");
    });

    test("não envia notificação por e-mail quando a reserva falha", () => {
      const resultado = sistema.reservarRefeicao("inexistente", dia("2027-03-02"), "ALMOCO", "TRADICIONAL");

      expect(resultado.ok).toBe(false);
      expect(notificador.notificar).not.toHaveBeenCalled();
    });

    test("impede reserva para usuário não cadastrado", () => {
      const resultado = sistema.reservarRefeicao("nao_existe", dia("2027-03-02"), "ALMOCO", "TRADICIONAL");

      expect(resultado.ok).toBe(false);
    });

    test("permite reservar com até 7 dias corridos de antecedência (CA-01)", () => {
      // agora = 2027-03-01 (segunda); 7 dias à frente = 2027-03-08 (segunda)
      const resultado = sistema.reservarRefeicao("est1", dia("2027-03-08"), "ALMOCO", "TRADICIONAL");

      expect(resultado.ok).toBe(true);
    });

    test("bloqueia reserva com mais de 7 dias corridos de antecedência (CA-02)", () => {
      // agora = 2027-03-01; 8 dias à frente = 2027-03-09
      const resultado = sistema.reservarRefeicao("est1", dia("2027-03-09"), "ALMOCO", "TRADICIONAL");

      expect(resultado.ok).toBe(false);
    });

    test("bloqueia reserva para data no passado", () => {
      const resultado = sistema.reservarRefeicao("est1", dia("2027-02-28"), "ALMOCO", "TRADICIONAL");

      expect(resultado.ok).toBe(false);
    });

    test("permite reservar almoço do próprio dia exatamente às 09h00 (CA-03)", () => {
      agora = d("2027-03-01 09:00");
      const resultado = sistema.reservarRefeicao("est1", dia("2027-03-01"), "ALMOCO", "TRADICIONAL");

      expect(resultado.ok).toBe(true);
    });

    test("recusa reserva de almoço do próprio dia após as 09h00 (CA-03)", () => {
      agora = d("2027-03-01 09:01");
      const resultado = sistema.reservarRefeicao("est1", dia("2027-03-01"), "ALMOCO", "TRADICIONAL");

      expect(resultado.ok).toBe(false);
    });

    test("permite reservar jantar do próprio dia exatamente às 15h00 (CA-04)", () => {
      agora = d("2027-03-01 15:00");
      const resultado = sistema.reservarRefeicao("est1", dia("2027-03-01"), "JANTAR", "TRADICIONAL");

      expect(resultado.ok).toBe(true);
    });

    test("recusa reserva de jantar do próprio dia após as 15h00 (CA-04)", () => {
      agora = d("2027-03-01 15:01");
      const resultado = sistema.reservarRefeicao("est1", dia("2027-03-01"), "JANTAR", "TRADICIONAL");

      expect(resultado.ok).toBe(false);
    });

    test("impede reserva quando as vagas da refeição estão esgotadas (CA-05)", () => {
      // vagas.ALMOCO = 3
      expect(sistema.reservarRefeicao("est1", dia("2027-03-02"), "ALMOCO", "TRADICIONAL").ok).toBe(true);
      expect(sistema.reservarRefeicao("est2", dia("2027-03-02"), "ALMOCO", "VEGETARIANO").ok).toBe(true);
      expect(sistema.reservarRefeicao("est3", dia("2027-03-02"), "ALMOCO", "TRADICIONAL").ok).toBe(true);

      const quartaReserva = sistema.reservarRefeicao("est4", dia("2027-03-02"), "ALMOCO", "TRADICIONAL");
      expect(quartaReserva.ok).toBe(false);
    });

    test("mantém contagem de vagas independente entre almoço e jantar e entre dias diferentes", () => {
      // Esgota jantar de 02/03 (vagas.JANTAR = 2)
      expect(sistema.reservarRefeicao("est1", dia("2027-03-02"), "JANTAR", "TRADICIONAL").ok).toBe(true);
      expect(sistema.reservarRefeicao("est2", dia("2027-03-02"), "JANTAR", "TRADICIONAL").ok).toBe(true);
      expect(sistema.reservarRefeicao("est3", dia("2027-03-02"), "JANTAR", "TRADICIONAL").ok).toBe(false);

      // Ainda há vaga no almoço de 02/03 e no jantar de 03/03
      expect(sistema.reservarRefeicao("est3", dia("2027-03-02"), "ALMOCO", "TRADICIONAL").ok).toBe(true);
      expect(sistema.reservarRefeicao("est3", dia("2027-03-03"), "JANTAR", "TRADICIONAL").ok).toBe(true);
    });
  });

  describe("HU-02 e RNF-02: Restrições de dias, turnos e perfis", () => {
    test("permite almoço de segunda a sábado para estudante (CA-01)", () => {
      // 2027-03-06 é sábado
      const sabadoAlmoco = sistema.reservarRefeicao("est1", dia("2027-03-06"), "ALMOCO", "TRADICIONAL");
      expect(sabadoAlmoco.ok).toBe(true);
    });

    test("bloqueia jantar no sábado para estudante (CA-01)", () => {
      // 2027-03-06 é sábado (jantar apenas segunda a sexta)
      const sabadoJantar = sistema.reservarRefeicao("est1", dia("2027-03-06"), "JANTAR", "TRADICIONAL");
      expect(sabadoJantar.ok).toBe(false);
    });

    test("bloqueia qualquer refeição aos domingos (CA-01)", () => {
      // 2027-03-07 é domingo
      const domingoAlmoco = sistema.reservarRefeicao("est1", dia("2027-03-07"), "ALMOCO", "TRADICIONAL");
      const domingoJantar = sistema.reservarRefeicao("est1", dia("2027-03-07"), "JANTAR", "TRADICIONAL");

      expect(domingoAlmoco.ok).toBe(false);
      expect(domingoJantar.ok).toBe(false);
    });

    test("permite almoço de segunda a sexta para servidor", () => {
      const resultado = sistema.reservarRefeicao("srv1", dia("2027-03-03"), "ALMOCO", "TRADICIONAL");
      expect(resultado.ok).toBe(true);
    });

    test("bloqueia reserva de jantar para servidor (CA-02)", () => {
      const resultado = sistema.reservarRefeicao("srv1", dia("2027-03-03"), "JANTAR", "TRADICIONAL");
      expect(resultado.ok).toBe(false);
    });

    test("bloqueia reserva de almoço no sábado para servidor (CA-03)", () => {
      // 2027-03-06 é sábado
      const resultado = sistema.reservarRefeicao("srv1", dia("2027-03-06"), "ALMOCO", "TRADICIONAL");
      expect(resultado.ok).toBe(false);
    });

    test("impede perfil ADMINISTRACAO de realizar reserva de refeição (RNF-02)", () => {
      const resultado = sistema.reservarRefeicao("adm", dia("2027-03-02"), "ALMOCO", "TRADICIONAL");
      expect(resultado.ok).toBe(false);
    });
  });

  describe("HU-03: Limite de reservas por usuário", () => {
    test("impede duplicidade no mesmo turno e dia, mas permite outro turno no mesmo dia (CA-01)", () => {
      const primeiroAlmoco = sistema.reservarRefeicao("est1", dia("2027-03-02"), "ALMOCO", "TRADICIONAL");
      const segundoAlmoco = sistema.reservarRefeicao("est1", dia("2027-03-02"), "ALMOCO", "VEGETARIANO");
      const jantarMesmoDia = sistema.reservarRefeicao("est1", dia("2027-03-02"), "JANTAR", "TRADICIONAL");

      expect(primeiroAlmoco.ok).toBe(true);
      expect(segundoAlmoco.ok).toBe(false);
      expect(jantarMesmoDia.ok).toBe(true);
    });

    test("permite reservar novamente o mesmo turno após cancelar a reserva anterior", () => {
      const primeira = sistema.reservarRefeicao("est1", dia("2027-03-02"), "ALMOCO", "TRADICIONAL");
      expect(primeira.ok).toBe(true);

      if (primeira.ok) {
        expect(sistema.cancelarReserva("est1", primeira.valor.id).ok).toBe(true);
      }

      const novaReserva = sistema.reservarRefeicao("est1", dia("2027-03-02"), "ALMOCO", "VEGETARIANO");
      expect(novaReserva.ok).toBe(true);
    });

    test("bloqueia a 5ª reserva futura ativa para o mesmo usuário (CA-02)", () => {
      expect(sistema.reservarRefeicao("est1", dia("2027-03-01"), "ALMOCO", "TRADICIONAL").ok).toBe(true);
      expect(sistema.reservarRefeicao("est1", dia("2027-03-01"), "JANTAR", "TRADICIONAL").ok).toBe(true);
      expect(sistema.reservarRefeicao("est1", dia("2027-03-02"), "ALMOCO", "TRADICIONAL").ok).toBe(true);
      expect(sistema.reservarRefeicao("est1", dia("2027-03-02"), "JANTAR", "TRADICIONAL").ok).toBe(true);

      const quinta = sistema.reservarRefeicao("est1", dia("2027-03-03"), "ALMOCO", "TRADICIONAL");
      expect(quinta.ok).toBe(false);
    });

    test("libera cota quando uma reserva é cancelada pelo usuário (CA-03)", () => {
      const r1 = sistema.reservarRefeicao("est1", dia("2027-03-01"), "ALMOCO", "TRADICIONAL");
      expect(r1.ok).toBe(true);
      expect(sistema.reservarRefeicao("est1", dia("2027-03-01"), "JANTAR", "TRADICIONAL").ok).toBe(true);
      expect(sistema.reservarRefeicao("est1", dia("2027-03-02"), "ALMOCO", "TRADICIONAL").ok).toBe(true);
      expect(sistema.reservarRefeicao("est1", dia("2027-03-02"), "JANTAR", "TRADICIONAL").ok).toBe(true);

      expect(sistema.reservarRefeicao("est1", dia("2027-03-03"), "ALMOCO", "TRADICIONAL").ok).toBe(false);

      if (r1.ok) {
        expect(sistema.cancelarReserva("est1", r1.valor.id).ok).toBe(true);
      }

      expect(sistema.reservarRefeicao("est1", dia("2027-03-03"), "ALMOCO", "TRADICIONAL").ok).toBe(true);
    });

    test("libera cota quando a refeição atinge o horário de início do atendimento às 11h00 ou 17h00 (CA-03)", () => {
      expect(sistema.reservarRefeicao("est1", dia("2027-03-01"), "ALMOCO", "TRADICIONAL").ok).toBe(true);
      expect(sistema.reservarRefeicao("est1", dia("2027-03-01"), "JANTAR", "TRADICIONAL").ok).toBe(true);
      expect(sistema.reservarRefeicao("est1", dia("2027-03-02"), "ALMOCO", "TRADICIONAL").ok).toBe(true);
      expect(sistema.reservarRefeicao("est1", dia("2027-03-02"), "JANTAR", "TRADICIONAL").ok).toBe(true);

      // Antes das 11h00 do dia 01/03 ainda conta como reserva ativa
      agora = d("2027-03-01 10:59");
      expect(sistema.reservarRefeicao("est1", dia("2027-03-03"), "ALMOCO", "TRADICIONAL").ok).toBe(false);

      // A partir das 11h00 o almoço inicia atendimento e libera a vaga na cota
      agora = d("2027-03-01 11:00");
      expect(sistema.reservarRefeicao("est1", dia("2027-03-03"), "ALMOCO", "TRADICIONAL").ok).toBe(true);

      // Atingiu 4 ativas novamente; antes das 17h00 o jantar de 01/03 ainda ocupa cota
      agora = d("2027-03-01 16:59");
      expect(sistema.reservarRefeicao("est1", dia("2027-03-03"), "JANTAR", "TRADICIONAL").ok).toBe(false);

      // Às 17h00 o jantar de 01/03 inicia atendimento e libera mais 1 vaga na cota
      agora = d("2027-03-01 17:00");
      expect(sistema.reservarRefeicao("est1", dia("2027-03-03"), "JANTAR", "TRADICIONAL").ok).toBe(true);
    });
  });

  describe("HU-04 e HU-10: Cancelamento de reserva", () => {
    test("permite cancelar reserva do almoço até as 09h00 do dia da refeição e libera vaga (CA-01)", () => {
      const r1 = sistema.reservarRefeicao("est1", dia("2027-03-01"), "ALMOCO", "TRADICIONAL");
      expect(r1.ok).toBe(true);
      expect(sistema.reservarRefeicao("est2", dia("2027-03-01"), "ALMOCO", "TRADICIONAL").ok).toBe(true);
      expect(sistema.reservarRefeicao("est3", dia("2027-03-01"), "ALMOCO", "TRADICIONAL").ok).toBe(true);

      agora = d("2027-03-01 09:00");
      if (r1.ok) {
        const cancelamento = sistema.cancelarReserva("est1", r1.valor.id);
        expect(cancelamento.ok).toBe(true);
        if (cancelamento.ok) {
          expect(cancelamento.valor.status).toBe("CANCELADA");
        }
      }

      // Vaga liberada permite que outro estudante reserve dentro do prazo
      expect(sistema.reservarRefeicao("est4", dia("2027-03-01"), "ALMOCO", "TRADICIONAL").ok).toBe(true);
    });

    test("bloqueia cancelamento do almoço após as 09h00 pelo usuário comum (CA-01)", () => {
      const r1 = sistema.reservarRefeicao("est1", dia("2027-03-01"), "ALMOCO", "TRADICIONAL");
      expect(r1.ok).toBe(true);

      agora = d("2027-03-01 09:01");
      if (r1.ok) {
        const cancelamento = sistema.cancelarReserva("est1", r1.valor.id);
        expect(cancelamento.ok).toBe(false);
      }
    });

    test("permite cancelar reserva do jantar até as 15h00 do dia da refeição (CA-02)", () => {
      const r1 = sistema.reservarRefeicao("est1", dia("2027-03-01"), "JANTAR", "VEGETARIANO");
      expect(r1.ok).toBe(true);

      agora = d("2027-03-01 15:00");
      if (r1.ok) {
        const cancelamento = sistema.cancelarReserva("est1", r1.valor.id);
        expect(cancelamento.ok).toBe(true);
        if (cancelamento.ok) {
          expect(cancelamento.valor.status).toBe("CANCELADA");
        }
      }
    });

    test("bloqueia cancelamento do jantar após as 15h00 pelo usuário comum (CA-02)", () => {
      const r1 = sistema.reservarRefeicao("est1", dia("2027-03-01"), "JANTAR", "VEGETARIANO");
      expect(r1.ok).toBe(true);

      agora = d("2027-03-01 15:01");
      if (r1.ok) {
        const cancelamento = sistema.cancelarReserva("est1", r1.valor.id);
        expect(cancelamento.ok).toBe(false);
      }
    });

    test("impede que um usuário comum cancele a reserva de outro usuário", () => {
      const r1 = sistema.reservarRefeicao("est1", dia("2027-03-02"), "ALMOCO", "TRADICIONAL");
      expect(r1.ok).toBe(true);

      if (r1.ok) {
        const tentativaIndevida = sistema.cancelarReserva("est2", r1.valor.id);
        expect(tentativaIndevida.ok).toBe(false);
      }
    });

    test("falha ao tentar cancelar reserva inexistente ou já cancelada", () => {
      expect(sistema.cancelarReserva("est1", "reserva-inexistente").ok).toBe(false);

      const r1 = sistema.reservarRefeicao("est1", dia("2027-03-02"), "ALMOCO", "TRADICIONAL");
      expect(r1.ok).toBe(true);
      if (r1.ok) {
        expect(sistema.cancelarReserva("est1", r1.valor.id).ok).toBe(true);
        expect(sistema.cancelarReserva("est1", r1.valor.id).ok).toBe(false);
      }
    });

    test("permite que a administração cancele reserva a qualquer momento, mesmo após o horário limite (HU-10)", () => {
      const r1 = sistema.reservarRefeicao("est1", dia("2027-03-01"), "ALMOCO", "TRADICIONAL");
      expect(r1.ok).toBe(true);

      agora = d("2027-03-01 10:30");
      if (r1.ok) {
        const cancelamentoAdm = sistema.cancelarReserva("adm", r1.valor.id);
        expect(cancelamentoAdm.ok).toBe(true);
        if (cancelamentoAdm.ok) {
          expect(cancelamentoAdm.valor.status).toBe("CANCELADA");
        }
      }
    });
  });

  describe("HU-08: Consultar quantitativo de pratos para a cozinha", () => {
    test("retorna zero para refeição sem reservas", () => {
      const resumo = sistema.resumoDaRefeicao(dia("2027-03-02"), "ALMOCO");
      expect(resumo).toEqual({ tradicional: 0, vegetariano: 0 });
    });

    test("contabiliza corretamente pratos tradicionais e vegetarianos ativos e desconsidera cancelados", () => {
      const r1 = sistema.reservarRefeicao("est1", dia("2027-03-02"), "ALMOCO", "TRADICIONAL");
      const r2 = sistema.reservarRefeicao("est2", dia("2027-03-02"), "ALMOCO", "VEGETARIANO");
      const r3 = sistema.reservarRefeicao("srv1", dia("2027-03-02"), "ALMOCO", "TRADICIONAL");
      expect(r1.ok && r2.ok && r3.ok).toBe(true);

      expect(sistema.resumoDaRefeicao(dia("2027-03-02"), "ALMOCO")).toEqual({
        tradicional: 2,
        vegetariano: 1,
      });

      if (r1.ok) {
        expect(sistema.cancelarReserva("est1", r1.valor.id).ok).toBe(true);
      }

      expect(sistema.resumoDaRefeicao(dia("2027-03-02"), "ALMOCO")).toEqual({
        tradicional: 1,
        vegetariano: 1,
      });
    });
  });
});

```
