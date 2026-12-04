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
  describe("HU-01: Realizar reserva de refeição", () => {
    test("Critério 1: deve registrar reserva com sucesso e enviar notificação por e-mail", () => {
      const resultado = sistema.reservarRefeicao("est1", dia("2027-03-01"), "ALMOCO", "TRADICIONAL");

      expect(resultado.ok).toBe(true);
      if (resultado.ok) {
        expect(resultado.valor.usuarioId).toBe("est1");
        expect(resultado.valor.refeicao).toBe("ALMOCO");
        expect(resultado.valor.prato).toBe("TRADICIONAL");
        expect(resultado.valor.status).toBe("ATIVA");
      }
      expect(notificador.notificar).toHaveBeenCalledTimes(1);
      expect(notificador.notificar.mock.calls[0][0]).toBe("lucas@alu.ufc.br");
    });

    test("Critério 1: deve ignorar horário na data informada e registrar reserva vegetariana", () => {
      const dataComHorario = d("2027-03-02 22:45");
      const resultado = sistema.reservarRefeicao("est2", dataComHorario, "JANTAR", "VEGETARIANO");

      expect(resultado.ok).toBe(true);
      if (resultado.ok) {
        expect(resultado.valor.prato).toBe("VEGETARIANO");
        expect(resultado.valor.refeicao).toBe("JANTAR");
      }
    });

    test("Critério 1: deve falhar ao tentar reservar para usuário inexistente ou perfil não elegível", () => {
      const resInexistente = sistema.reservarRefeicao("inexistente", dia("2027-03-01"), "ALMOCO", "TRADICIONAL");
      expect(resInexistente.ok).toBe(false);

      const resAdmin = sistema.reservarRefeicao("adm", dia("2027-03-01"), "ALMOCO", "TRADICIONAL");
      expect(resAdmin.ok).toBe(false);
    });

    test("Critério 2: deve permitir reservar almoço até as 09:00 e bloquear após as 09:00 do mesmo dia", () => {
      agora = d("2027-03-01 09:00");
      const noLimite = sistema.reservarRefeicao("est1", dia("2027-03-01"), "ALMOCO", "TRADICIONAL");
      expect(noLimite.ok).toBe(true);

      agora = d("2027-03-01 09:01");
      const aposLimite = sistema.reservarRefeicao("est2", dia("2027-03-01"), "ALMOCO", "TRADICIONAL");
      expect(aposLimite.ok).toBe(false);
    });

    test("Critério 2: deve permitir reservar almoço no sábado para estudantes antes das 09:00", () => {
      agora = d("2027-03-06 08:30"); // sábado, 6 de março de 2027
      const resultado = sistema.reservarRefeicao("est1", dia("2027-03-06"), "ALMOCO", "TRADICIONAL");
      expect(resultado.ok).toBe(true);
    });

    test("Critério 3: deve permitir reservar jantar até as 15:00 e bloquear após as 15:00 do mesmo dia", () => {
      agora = d("2027-03-01 15:00");
      const noLimite = sistema.reservarRefeicao("est1", dia("2027-03-01"), "JANTAR", "TRADICIONAL");
      expect(noLimite.ok).toBe(true);

      agora = d("2027-03-01 15:01");
      const aposLimite = sistema.reservarRefeicao("est2", dia("2027-03-01"), "JANTAR", "TRADICIONAL");
      expect(aposLimite.ok).toBe(false);
    });

    test("Critério 3: deve bloquear reserva de jantar no sábado (servido apenas de segunda a sexta)", () => {
      agora = d("2027-03-06 08:00"); // sábado
      const resultado = sistema.reservarRefeicao("est1", dia("2027-03-06"), "JANTAR", "TRADICIONAL");
      expect(resultado.ok).toBe(false);
    });

    test("Critério 4: deve permitir reserva até D+7 dias e bloquear para datas superiores a D+7 ou passadas", () => {
      // D = 2027-03-01 -> D+7 = 2027-03-08 (segunda-feira)
      const noLimiteD7 = sistema.reservarRefeicao("est1", dia("2027-03-08"), "ALMOCO", "TRADICIONAL");
      expect(noLimiteD7.ok).toBe(true);

      // D+8 = 2027-03-09 (terça-feira)
      const alemD7 = sistema.reservarRefeicao("est1", dia("2027-03-09"), "ALMOCO", "TRADICIONAL");
      expect(alemD7.ok).toBe(false);

      // Data passada
      agora = d("2027-03-02 08:00");
      const passado = sistema.reservarRefeicao("est1", dia("2027-03-01"), "ALMOCO", "TRADICIONAL");
      expect(passado.ok).toBe(false);
    });

    test("Critério 4: deve bloquear reservas aos domingos", () => {
      // 2027-03-07 é domingo (dentro de D+7 a partir de 2027-03-01)
      const almocoDomingo = sistema.reservarRefeicao("est1", dia("2027-03-07"), "ALMOCO", "TRADICIONAL");
      expect(almocoDomingo.ok).toBe(false);

      const jantarDomingo = sistema.reservarRefeicao("est1", dia("2027-03-07"), "JANTAR", "TRADICIONAL");
      expect(jantarDomingo.ok).toBe(false);
    });

    test("Critério 5: deve bloquear novas reservas quando todas as vagas da refeição estiverem preenchidas", () => {
      // Vagas configuradas para ALMOCO = 3
      expect(sistema.reservarRefeicao("est1", dia("2027-03-02"), "ALMOCO", "TRADICIONAL").ok).toBe(true);
      expect(sistema.reservarRefeicao("est2", dia("2027-03-02"), "ALMOCO", "VEGETARIANO").ok).toBe(true);
      expect(sistema.reservarRefeicao("est3", dia("2027-03-02"), "ALMOCO", "TRADICIONAL").ok).toBe(true);

      const quartaReserva = sistema.reservarRefeicao("est4", dia("2027-03-02"), "ALMOCO", "TRADICIONAL");
      expect(quartaReserva.ok).toBe(false);
    });
  });

  describe("HU-02: Restringir acesso de servidores às refeições", () => {
    test("Critério 1: servidor pode reservar almoço de segunda a sexta, mas não pode reservar jantar", () => {
      const almocoServidor = sistema.reservarRefeicao("srv1", dia("2027-03-01"), "ALMOCO", "TRADICIONAL");
      expect(almocoServidor.ok).toBe(true);

      const jantarServidor = sistema.reservarRefeicao("srv1", dia("2027-03-01"), "JANTAR", "TRADICIONAL");
      expect(jantarServidor.ok).toBe(false);
    });

    test("Critério 2: servidor não pode reservar almoço aos sábados", () => {
      const almocoSabadoServidor = sistema.reservarRefeicao("srv1", dia("2027-03-06"), "ALMOCO", "TRADICIONAL");
      expect(almocoSabadoServidor.ok).toBe(false);
    });
  });

  describe("HU-03: Limitar reservas simultâneas e duplicadas por usuário", () => {
    test("Critério 1: deve bloquear reserva duplicada para o mesmo dia e refeição, mas permitir outro turno no mesmo dia", () => {
      const primeiroAlmoco = sistema.reservarRefeicao("est1", dia("2027-03-02"), "ALMOCO", "TRADICIONAL");
      expect(primeiroAlmoco.ok).toBe(true);

      const segundoAlmoco = sistema.reservarRefeicao("est1", dia("2027-03-02"), "ALMOCO", "VEGETARIANO");
      expect(segundoAlmoco.ok).toBe(false);

      const jantarMesmoDia = sistema.reservarRefeicao("est1", dia("2027-03-02"), "JANTAR", "TRADICIONAL");
      expect(jantarMesmoDia.ok).toBe(true);
    });

    test("Critério 2: deve limitar o usuário a no máximo 4 reservas futuras ativas simultâneas", () => {
      expect(sistema.reservarRefeicao("est1", dia("2027-03-01"), "ALMOCO", "TRADICIONAL").ok).toBe(true);
      expect(sistema.reservarRefeicao("est1", dia("2027-03-01"), "JANTAR", "TRADICIONAL").ok).toBe(true);
      expect(sistema.reservarRefeicao("est1", dia("2027-03-02"), "ALMOCO", "TRADICIONAL").ok).toBe(true);
      expect(sistema.reservarRefeicao("est1", dia("2027-03-02"), "JANTAR", "TRADICIONAL").ok).toBe(true);

      const quintaReserva = sistema.reservarRefeicao("est1", dia("2027-03-03"), "ALMOCO", "TRADICIONAL");
      expect(quintaReserva.ok).toBe(false);
    });

    test("Critério 3: deve liberar saldo de reservas ativas após cancelamento ou início do serviço da refeição (11h/17h)", () => {
      const r1 = sistema.reservarRefeicao("est1", dia("2027-03-01"), "ALMOCO", "TRADICIONAL");
      const r2 = sistema.reservarRefeicao("est1", dia("2027-03-01"), "JANTAR", "TRADICIONAL");
      const r3 = sistema.reservarRefeicao("est1", dia("2027-03-02"), "ALMOCO", "TRADICIONAL");
      const r4 = sistema.reservarRefeicao("est1", dia("2027-03-02"), "JANTAR", "TRADICIONAL");
      expect(r1.ok && r2.ok && r3.ok && r4.ok).toBe(true);

      // Bloqueado no limite de 4
      expect(sistema.reservarRefeicao("est1", dia("2027-03-03"), "ALMOCO", "TRADICIONAL").ok).toBe(false);

      // Avança para 11:00 de 01/03 (início do serviço do almoço r1) -> libera 1 saldo
      agora = d("2027-03-01 11:00");
      const quintaAposInicio = sistema.reservarRefeicao("est1", dia("2027-03-03"), "ALMOCO", "TRADICIONAL");
      expect(quintaAposInicio.ok).toBe(true);

      // Novamente no limite de 4 -> bloqueado
      expect(sistema.reservarRefeicao("est1", dia("2027-03-03"), "JANTAR", "TRADICIONAL").ok).toBe(false);

      // Cancela r3 (almoço de 02/03) antes do prazo limite -> libera 1 saldo
      if (r3.ok) {
        const cancelamento = sistema.cancelarReserva("est1", r3.valor.id);
        expect(cancelamento.ok).toBe(true);
      }

      const sextaAposCancelamento = sistema.reservarRefeicao("est1", dia("2027-03-03"), "JANTAR", "TRADICIONAL");
      expect(sextaAposCancelamento.ok).toBe(true);
    });
  });

  describe("HU-04: Cancelar reserva pelo usuário", () => {
    test("Critério 1: deve permitir cancelar reserva de almoço até as 09:00 e devolver a vaga", () => {
      // Preenche as 2 vagas de jantar e 3 de almoço para testar devolução de vaga no almoço
      const r1 = sistema.reservarRefeicao("est1", dia("2027-03-02"), "ALMOCO", "TRADICIONAL");
      expect(sistema.reservarRefeicao("est2", dia("2027-03-02"), "ALMOCO", "TRADICIONAL").ok).toBe(true);
      expect(sistema.reservarRefeicao("est3", dia("2027-03-02"), "ALMOCO", "TRADICIONAL").ok).toBe(true);
      expect(sistema.reservarRefeicao("est4", dia("2027-03-02"), "ALMOCO", "TRADICIONAL").ok).toBe(false);

      agora = d("2027-03-02 09:00");
      expect(r1.ok).toBe(true);
      if (r1.ok) {
        const cancelado = sistema.cancelarReserva("est1", r1.valor.id);
        expect(cancelado.ok).toBe(true);
        if (cancelado.ok) {
          expect(cancelado.valor.status).toBe("CANCELADA");
        }
      }

      // Vaga devolvida permite nova reserva de est4
      expect(sistema.reservarRefeicao("est4", dia("2027-03-02"), "ALMOCO", "TRADICIONAL").ok).toBe(true);
    });

    test("Critério 2: deve permitir cancelar reserva de jantar até as 15:00 e devolver a vaga", () => {
      // Vagas configuradas para JANTAR = 2
      const r1 = sistema.reservarRefeicao("est1", dia("2027-03-01"), "JANTAR", "VEGETARIANO");
      expect(sistema.reservarRefeicao("est2", dia("2027-03-01"), "JANTAR", "TRADICIONAL").ok).toBe(true);
      expect(sistema.reservarRefeicao("est3", dia("2027-03-01"), "JANTAR", "TRADICIONAL").ok).toBe(false);

      agora = d("2027-03-01 15:00");
      expect(r1.ok).toBe(true);
      if (r1.ok) {
        const cancelado = sistema.cancelarReserva("est1", r1.valor.id);
        expect(cancelado.ok).toBe(true);
      }

      expect(sistema.reservarRefeicao("est3", dia("2027-03-01"), "JANTAR", "TRADICIONAL").ok).toBe(true);
    });

    test("Critério 3: deve bloquear cancelamento após o horário limite (09:00 almoço / 15:00 jantar) ou de reserva alheia", () => {
      const rAlmoco = sistema.reservarRefeicao("est1", dia("2027-03-01"), "ALMOCO", "TRADICIONAL");
      const rJantar = sistema.reservarRefeicao("est1", dia("2027-03-01"), "JANTAR", "TRADICIONAL");
      expect(rAlmoco.ok && rJantar.ok).toBe(true);

      if (rAlmoco.ok && rJantar.ok) {
        // Outro usuário tentando cancelar reserva de est1
        const outroUsuario = sistema.cancelarReserva("est2", rAlmoco.valor.id);
        expect(outroUsuario.ok).toBe(false);

        // Após 09:00 para almoço
        agora = d("2027-03-01 09:01");
        expect(sistema.cancelarReserva("est1", rAlmoco.valor.id).ok).toBe(false);

        // Após 15:00 para jantar
        agora = d("2027-03-01 15:01");
        expect(sistema.cancelarReserva("est1", rJantar.valor.id).ok).toBe(false);

        // Reserva inexistente
        expect(sistema.cancelarReserva("est1", "reserva-inexistente").ok).toBe(false);
      }
    });
  });

  describe("HU-08: Acompanhar consolidado de pratos para a cozinha", () => {
    test("Critério 1: deve contabilizar corretamente pratos tradicionais e vegetarianos ativos por dia e refeição", () => {
      const dataAlvo = dia("2027-03-03");

      expect(sistema.resumoDaRefeicao(dataAlvo, "ALMOCO")).toEqual({ tradicional: 0, vegetariano: 0 });

      const r1 = sistema.reservarRefeicao("est1", dataAlvo, "ALMOCO", "TRADICIONAL");
      const r2 = sistema.reservarRefeicao("est2", dataAlvo, "ALMOCO", "VEGETARIANO");
      const r3 = sistema.reservarRefeicao("srv1", dataAlvo, "ALMOCO", "TRADICIONAL");
      expect(r1.ok && r2.ok && r3.ok).toBe(true);

      expect(sistema.resumoDaRefeicao(dataAlvo, "ALMOCO")).toEqual({ tradicional: 2, vegetariano: 1 });
      expect(sistema.resumoDaRefeicao(dataAlvo, "JANTAR")).toEqual({ tradicional: 0, vegetariano: 0 });

      // Cancelar uma reserva deve reduzir a contagem no resumo da cozinha
      if (r1.ok) {
        expect(sistema.cancelarReserva("est1", r1.valor.id).ok).toBe(true);
      }
      expect(sistema.resumoDaRefeicao(dataAlvo, "ALMOCO")).toEqual({ tradicional: 1, vegetariano: 1 });
    });
  });
});

```
