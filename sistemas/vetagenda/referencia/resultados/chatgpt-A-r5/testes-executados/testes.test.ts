
import { SistemaVetAgenda } from "../src/sistema-vetagenda";
import { Animal, Notificador, Usuario, Veterinario } from "../src/tipos";

// ---------------------------------------------------------------------------
// Preparação (pode usar e adaptar à vontade)
// ---------------------------------------------------------------------------

// Cria datas no horário local: d("2027-03-03 14:30") = 3 de março de 2027, 14h30.
const d = (texto: string) => new Date(texto.replace(" ", "T"));

const usuarios: Usuario[] = [
  { id: "tutor1", nome: "Carla", perfil: "TUTOR", email: "carla@email.com" },
  { id: "tutor2", nome: "Diego", perfil: "TUTOR", email: "diego@email.com" },
  { id: "recepcao", nome: "Rita (recepção)", perfil: "RECEPCAO", email: "recepcao@vetagenda.com" },
];

const veterinarios: Veterinario[] = [
  { id: "CG1", nome: "Dr. Paulo", especialidade: "CLINICO_GERAL" },
  { id: "CG2", nome: "Dra. Sofia", especialidade: "CLINICO_GERAL" },
  { id: "DERM", nome: "Dra. Marta", especialidade: "DERMATOLOGIA" },
  { id: "ORTO", nome: "Dr. Caio", especialidade: "ORTOPEDIA" },
];

const animais: Animal[] = [
  { id: "rex", nome: "Rex", especie: "cão", tutorId: "tutor1" },
  { id: "mimi", nome: "Mimi", especie: "gato", tutorId: "tutor1" },
  { id: "thor", nome: "Thor", especie: "cão", tutorId: "tutor2" },
];

// Momento atual para o sistema. Para "avançar o tempo" dentro de um teste,
// basta mudar esta variável.
let agora: Date;
let notificador: { notificar: jest.Mock };
let sistema: SistemaVetAgenda;

beforeEach(() => {
  agora = d("2027-03-01 08:00");
  notificador = { notificar: jest.fn() };
  sistema = new SistemaVetAgenda({
    usuarios,
    veterinarios,
    animais,
    notificador: notificador as Notificador,
    relogio: { agora: () => agora },
  });
});

// ---------------------------------------------------------------------------
// Testes
// ---------------------------------------------------------------------------

describe("VetAgenda", () => {
  // HU01 e HU02 — Agendamento por tutor e recepção

  describe("Agendamento", () => {
    test("permite que um tutor agende atendimento para seu próprio animal", () => {
      const resultado = sistema.agendarAtendimento(
        "tutor1", "rex", "CG1", "CONSULTA", d("2027-03-02 10:00")
      );

      expect(resultado.ok).toBe(true);
    });

    test("permite que a recepção agende atendimento para animal de qualquer tutor", () => {
      const resultado = sistema.agendarAtendimento(
        "recepcao", "thor", "CG1", "CONSULTA", d("2027-03-01 09:00")
      );

      expect(resultado.ok).toBe(true);
    });

    test("impede tutor de agendar atendimento para animal de outro tutor", () => {
      const resultado = sistema.agendarAtendimento(
        "tutor1", "thor", "CG1", "CONSULTA", d("2027-03-02 10:00")
      );

      expect(resultado.ok).toBe(false);
    });

    test("impede agendamento por usuário inexistente", () => {
      const resultado = sistema.agendarAtendimento(
        "inexistente", "rex", "CG1", "CONSULTA", d("2027-03-02 10:00")
      );

      expect(resultado.ok).toBe(false);
    });

    test("impede agendamento para animal inexistente", () => {
      const resultado = sistema.agendarAtendimento(
        "tutor1", "animal-inexistente", "CG1", "CONSULTA", d("2027-03-02 10:00")
      );

      expect(resultado.ok).toBe(false);
    });

    test("impede agendamento com veterinário inexistente", () => {
      const resultado = sistema.agendarAtendimento(
        "tutor1", "rex", "inexistente", "CONSULTA", d("2027-03-02 10:00")
      );

      expect(resultado.ok).toBe(false);
    });

    test("permite os três tipos de atendimento", () => {
      const consulta = sistema.agendarAtendimento(
        "tutor1", "rex", "CG1", "CONSULTA", d("2027-03-02 09:00")
      );
      const vacina = sistema.agendarAtendimento(
        "tutor1", "mimi", "CG1", "VACINA", d("2027-03-02 10:00")
      );
      const retorno = sistema.agendarAtendimento(
        "tutor1", "rex", "CG2", "RETORNO", d("2027-03-02 11:00")
      );

      expect(consulta.ok).toBe(true);
      expect(vacina.ok).toBe(true);
      expect(retorno.ok).toBe(true);
    });

    test.skip("impede tipo de atendimento inválido", () => {
      const resultado = sistema.agendarAtendimento(
        "tutor1", "rex", "CG1", "EMERGENCIA" as any, d("2027-03-02 10:00")
      );

      expect(resultado.ok).toBe(false);
    });
  });

  // HU03 — Especialidades

  describe("Especialidades dos veterinários", () => {
    test("permite vacinação com clínico geral", () => {
      const resultado = sistema.agendarAtendimento(
        "tutor1", "rex", "CG1", "VACINA", d("2027-03-02 10:00")
      );

      expect(resultado.ok).toBe(true);
    });

    test("impede vacinação com dermatologista", () => {
      const resultado = sistema.agendarAtendimento(
        "tutor1", "rex", "DERM", "VACINA", d("2027-03-02 10:00")
      );

      expect(resultado.ok).toBe(false);
    });

    test("impede vacinação com ortopedista", () => {
      const resultado = sistema.agendarAtendimento(
        "tutor1", "rex", "ORTO", "VACINA", d("2027-03-02 10:00")
      );

      expect(resultado.ok).toBe(false);
    });

    test("permite consulta com dermatologista", () => {
      const resultado = sistema.agendarAtendimento(
        "tutor1", "rex", "DERM", "CONSULTA", d("2027-03-02 10:00")
      );

      expect(resultado.ok).toBe(true);
    });

    test("permite consulta com ortopedista", () => {
      const resultado = sistema.agendarAtendimento(
        "tutor1", "rex", "ORTO", "CONSULTA", d("2027-03-02 10:00")
      );

      expect(resultado.ok).toBe(true);
    });

    test("permite retorno com especialista", () => {
      const resultado = sistema.agendarAtendimento(
        "tutor1", "rex", "DERM", "RETORNO", d("2027-03-02 10:00")
      );

      expect(resultado.ok).toBe(true);
    });

    test("impede atendimento com especialista em sábado", () => {
      const resultado = sistema.agendarAtendimento(
        "tutor1", "rex", "DERM", "CONSULTA", d("2027-03-06 09:00")
      );

      expect(resultado.ok).toBe(false);
    });

    test("permite atendimento com clínico geral em sábado", () => {
      const resultado = sistema.agendarAtendimento(
        "tutor1", "rex", "CG1", "CONSULTA", d("2027-03-06 09:00")
      );

      expect(resultado.ok).toBe(true);
    });
  });

  // HU04 — Duração dos atendimentos

  describe("Duração dos atendimentos", () => {
    test.each([
      ["CONSULTA", "10:30"],
      ["VACINA", "10:15"],
      ["RETORNO", "10:20"],
    ] as const)("calcula corretamente o horário final de %s", (tipo, fimEsperado) => {
      const resultado = sistema.agendarAtendimento(
        "tutor1", "rex", "CG1", tipo, d("2027-03-02 10:00")
      );

      expect(resultado.ok).toBe(true);

      if (resultado.ok) {
        expect(resultado.valor.fim.getTime()).toBe(
          d(`2027-03-02 ${fimEsperado}`).getTime()
        );
      }
    });
  });

  // HU05 — Horário de funcionamento

  describe("Horário de funcionamento", () => {
    test("permite agendamento de segunda a sexta pela manhã", () => {
      const resultado = sistema.agendarAtendimento(
        "tutor1", "rex", "CG1", "CONSULTA", d("2027-03-02 08:00")
      );

      expect(resultado.ok).toBe(true);
    });

    test("permite agendamento de segunda a sexta à tarde", () => {
      const resultado = sistema.agendarAtendimento(
        "tutor1", "rex", "CG1", "CONSULTA", d("2027-03-02 13:00")
      );

      expect(resultado.ok).toBe(true);
    });

    test("impede agendamento durante o horário de almoço", () => {
      const resultado = sistema.agendarAtendimento(
        "tutor1", "rex", "CG1", "CONSULTA", d("2027-03-02 12:00")
      );

      expect(resultado.ok).toBe(false);
    });

    test("impede agendamento que começa antes da abertura", () => {
      const resultado = sistema.agendarAtendimento(
        "tutor1", "rex", "CG1", "CONSULTA", d("2027-03-02 07:59")
      );

      expect(resultado.ok).toBe(false);
    });

    test("impede agendamento que termina após o expediente", () => {
      const resultado = sistema.agendarAtendimento(
        "tutor1", "rex", "CG1", "CONSULTA", d("2027-03-02 17:45")
      );

      expect(resultado.ok).toBe(false);
    });

    test("permite atendimento que termina exatamente ao meio-dia", () => {
      const resultado = sistema.agendarAtendimento(
        "tutor1", "rex", "CG1", "CONSULTA", d("2027-03-02 11:30")
      );

      expect(resultado.ok).toBe(true);
    });

    test("permite atendimento que termina exatamente às 18h", () => {
      const resultado = sistema.agendarAtendimento(
        "tutor1", "rex", "CG1", "CONSULTA", d("2027-03-02 17:30")
      );

      expect(resultado.ok).toBe(true);
    });

    test("impede agendamento aos domingos", () => {
      const resultado = sistema.agendarAtendimento(
        "recepcao", "rex", "CG1", "CONSULTA", d("2027-03-07 09:00")
      );

      expect(resultado.ok).toBe(false);
    });

    test("permite agendamento no sábado pela manhã", () => {
      const resultado = sistema.agendarAtendimento(
        "tutor1", "rex", "CG1", "CONSULTA", d("2027-03-06 09:00")
      );

      expect(resultado.ok).toBe(true);
    });

    test("impede agendamento no sábado à tarde", () => {
      const resultado = sistema.agendarAtendimento(
        "recepcao", "rex", "CG1", "CONSULTA", d("2027-03-06 13:00")
      );

      expect(resultado.ok).toBe(false);
    });

    test("impede atendimento que ultrapassa o meio-dia no sábado", () => {
      const resultado = sistema.agendarAtendimento(
        "recepcao", "rex", "CG1", "CONSULTA", d("2027-03-06 11:45")
      );

      expect(resultado.ok).toBe(false);
    });
  });

  // HU06 — Antecedência mínima e limite de 60 dias

  describe("Antecedência e limite de período", () => {
    test("impede tutor de agendar com menos de duas horas de antecedência", () => {
      const resultado = sistema.agendarAtendimento(
        "tutor1", "rex", "CG1", "CONSULTA", d("2027-03-01 09:59")
      );

      expect(resultado.ok).toBe(false);
    });

    test("permite tutor agendar com exatamente duas horas de antecedência", () => {
      const resultado = sistema.agendarAtendimento(
        "tutor1", "rex", "CG1", "CONSULTA", d("2027-03-01 10:00")
      );

      expect(resultado.ok).toBe(true);
    });

    test("permite recepção agendar sem antecedência mínima", () => {
      const resultado = sistema.agendarAtendimento(
        "recepcao", "rex", "CG1", "CONSULTA", d("2027-03-01 08:00")
      );

      expect(resultado.ok).toBe(true);
    });

    test("impede tutor de agendar em horário passado", () => {
      const resultado = sistema.agendarAtendimento(
        "tutor1", "rex", "CG1", "CONSULTA", d("2027-03-01 07:00")
      );

      expect(resultado.ok).toBe(false);
    });

    test("impede agendamento com mais de 60 dias de antecedência", () => {
      const resultado = sistema.agendarAtendimento(
        "recepcao", "rex", "CG1", "CONSULTA", d("2027-05-01 09:00")
      );

      expect(resultado.ok).toBe(false);
    });

    test.skip("permite agendamento exatamente 60 dias à frente", () => {
      const resultado = sistema.agendarAtendimento(
        "recepcao", "rex", "CG1", "CONSULTA", d("2027-04-30 09:00")
      );

      expect(resultado.ok).toBe(true);
    });

    test("aplica o limite de 60 dias também à recepção", () => {
      const resultado = sistema.agendarAtendimento(
        "recepcao", "rex", "CG1", "CONSULTA", d("2027-05-01 09:00")
      );

      expect(resultado.ok).toBe(false);
    });
  });

  // HU08 — Conflitos de horários

  describe("Conflitos de horários", () => {
    test("impede dois atendimentos sobrepostos para o mesmo veterinário", () => {
      const primeiro = sistema.agendarAtendimento(
        "tutor1", "rex", "CG1", "CONSULTA", d("2027-03-02 09:00")
      );

      const segundo = sistema.agendarAtendimento(
        "tutor1", "mimi", "CG1", "CONSULTA", d("2027-03-02 09:15")
      );

      expect(primeiro.ok).toBe(true);
      expect(segundo.ok).toBe(false);
    });

    test("permite atendimentos consecutivos sem sobreposição", () => {
      const primeiro = sistema.agendarAtendimento(
        "tutor1", "rex", "CG1", "CONSULTA", d("2027-03-02 09:00")
      );

      const segundo = sistema.agendarAtendimento(
        "tutor1", "mimi", "CG1", "CONSULTA", d("2027-03-02 09:30")
      );

      expect(primeiro.ok).toBe(true);
      expect(segundo.ok).toBe(true);
    });

    test("impede dois atendimentos sobrepostos para o mesmo animal com veterinários diferentes", () => {
      const primeiro = sistema.agendarAtendimento(
        "tutor1", "rex", "CG1", "CONSULTA", d("2027-03-02 09:00")
      );

      const segundo = sistema.agendarAtendimento(
        "tutor1", "rex", "CG2", "CONSULTA", d("2027-03-02 09:15")
      );

      expect(primeiro.ok).toBe(true);
      expect(segundo.ok).toBe(false);
    });

    test("permite que animais diferentes sejam atendidos simultaneamente por veterinários diferentes", () => {
      const primeiro = sistema.agendarAtendimento(
        "tutor1", "rex", "CG1", "CONSULTA", d("2027-03-02 09:00")
      );

      const segundo = sistema.agendarAtendimento(
        "tutor2", "thor", "CG2", "CONSULTA", d("2027-03-02 09:00")
      );

      expect(primeiro.ok).toBe(true);
      expect(segundo.ok).toBe(true);
    });
  });

  // HU09 — Limite de dois agendamentos futuros

  describe("Limite de agendamentos por animal", () => {
    test("permite dois agendamentos futuros ativos para o mesmo animal", () => {
      const primeiro = sistema.agendarAtendimento(
        "tutor1", "rex", "CG1", "CONSULTA", d("2027-03-02 09:00")
      );

      const segundo = sistema.agendarAtendimento(
        "tutor1", "rex", "CG2", "CONSULTA", d("2027-03-02 10:00")
      );

      expect(primeiro.ok).toBe(true);
      expect(segundo.ok).toBe(true);
    });

    test("impede um terceiro agendamento futuro ativo para o mesmo animal", () => {
      const primeiro = sistema.agendarAtendimento(
        "tutor1", "rex", "CG1", "CONSULTA", d("2027-03-02 09:00")
      );

      const segundo = sistema.agendarAtendimento(
        "tutor1", "rex", "CG2", "CONSULTA", d("2027-03-02 10:00")
      );

      const terceiro = sistema.agendarAtendimento(
        "tutor1", "rex", "CG1", "CONSULTA", d("2027-03-02 11:00")
      );

      expect(primeiro.ok).toBe(true);
      expect(segundo.ok).toBe(true);
      expect(terceiro.ok).toBe(false);
    });

    test("não considera agendamentos cancelados no limite de dois", () => {
      const primeiro = sistema.agendarAtendimento(
        "tutor1", "rex", "CG1", "CONSULTA", d("2027-03-02 09:00")
      );

      expect(primeiro.ok).toBe(true);

      if (primeiro.ok) {
        const cancelamento = sistema.cancelarAtendimento("recepcao", primeiro.valor.id);
        expect(cancelamento.ok).toBe(true);
      }

      const segundo = sistema.agendarAtendimento(
        "tutor1", "rex", "CG2", "CONSULTA", d("2027-03-02 10:00")
      );

      const terceiro = sistema.agendarAtendimento(
        "tutor1", "rex", "CG1", "CONSULTA", d("2027-03-02 11:00")
      );

      expect(segundo.ok).toBe(true);
      expect(terceiro.ok).toBe(true);
    });

    test("não considera atendimentos já iniciados no limite de dois futuros", () => {
      const primeiro = sistema.agendarAtendimento(
        "recepcao", "rex", "CG1", "CONSULTA", d("2027-03-01 08:00")
      );

      expect(primeiro.ok).toBe(true);

      agora = d("2027-03-01 08:15");

      const segundo = sistema.agendarAtendimento(
        "recepcao", "rex", "CG2", "CONSULTA", d("2027-03-02 09:00")
      );

      const terceiro = sistema.agendarAtendimento(
        "recepcao", "rex", "CG1", "CONSULTA", d("2027-03-02 10:00")
      );

      expect(segundo.ok).toBe(true);
      expect(terceiro.ok).toBe(true);
    });

    test("permite novo agendamento após cancelamento de um dos dois agendamentos", () => {
      const primeiro = sistema.agendarAtendimento(
        "tutor1", "rex", "CG1", "CONSULTA", d("2027-03-02 09:00")
      );

      const segundo = sistema.agendarAtendimento(
        "tutor1", "rex", "CG2", "CONSULTA", d("2027-03-02 10:00")
      );

      expect(primeiro.ok).toBe(true);
      expect(segundo.ok).toBe(true);

      if (primeiro.ok) {
        const cancelamento = sistema.cancelarAtendimento("recepcao", primeiro.valor.id);
        expect(cancelamento.ok).toBe(true);
      }

      const terceiro = sistema.agendarAtendimento(
        "tutor1", "rex", "CG1", "CONSULTA", d("2027-03-02 11:00")
      );

      expect(terceiro.ok).toBe(true);
    });
  });

  // HU10, HU11 e HU12 — Cancelamentos e notificações

  describe("Cancelamento de atendimentos", () => {
    test("permite que tutor cancele atendimento próprio com pelo menos 24 horas de antecedência", () => {
      const agendamento = sistema.agendarAtendimento(
        "tutor1", "rex", "CG1", "CONSULTA", d("2027-03-02 10:00")
      );

      expect(agendamento.ok).toBe(true);

      if (agendamento.ok) {
        const resultado = sistema.cancelarAtendimento("tutor1", agendamento.valor.id);
        expect(resultado.ok).toBe(true);
      }
    });

    test("impede tutor de cancelar atendimento com menos de 24 horas de antecedência", () => {
      const agendamento = sistema.agendarAtendimento(
        "recepcao", "rex", "CG1", "CONSULTA", d("2027-03-02 10:00")
      );

      expect(agendamento.ok).toBe(true);

      if (agendamento.ok) {
        agora = d("2027-03-01 10:01");
        const resultado = sistema.cancelarAtendimento("tutor1", agendamento.valor.id);
        expect(resultado.ok).toBe(false);
      }
    });

    test("permite tutor cancelar exatamente 24 horas antes", () => {
      const agendamento = sistema.agendarAtendimento(
        "recepcao", "rex", "CG1", "CONSULTA", d("2027-03-02 10:00")
      );

      expect(agendamento.ok).toBe(true);

      if (agendamento.ok) {
        agora = d("2027-03-01 10:00");
        const resultado = sistema.cancelarAtendimento("tutor1", agendamento.valor.id);
        expect(resultado.ok).toBe(true);
      }
    });

    test("impede tutor de cancelar atendimento de animal pertencente a outro tutor", () => {
      const agendamento = sistema.agendarAtendimento(
        "recepcao", "thor", "CG1", "CONSULTA", d("2027-03-02 10:00")
      );

      expect(agendamento.ok).toBe(true);

      if (agendamento.ok) {
        const resultado = sistema.cancelarAtendimento("tutor1", agendamento.valor.id);
        expect(resultado.ok).toBe(false);
      }
    });

    test("permite que a recepção cancele atendimento com menos de 24 horas", () => {
      const agendamento = sistema.agendarAtendimento(
        "recepcao", "rex", "CG1", "CONSULTA", d("2027-03-01 09:00")
      );

      expect(agendamento.ok).toBe(true);

      if (agendamento.ok) {
        agora = d("2027-03-01 08:30");
        const resultado = sistema.cancelarAtendimento("recepcao", agendamento.valor.id);
        expect(resultado.ok).toBe(true);
      }
    });

    test("impede cancelamento de atendimento inexistente", () => {
      const resultado = sistema.cancelarAtendimento("recepcao", "inexistente");

      expect(resultado.ok).toBe(false);
    });

    test("impede cancelamento de atendimento já cancelado", () => {
      const agendamento = sistema.agendarAtendimento(
        "recepcao", "rex", "CG1", "CONSULTA", d("2027-03-02 10:00")
      );

      expect(agendamento.ok).toBe(true);

      if (agendamento.ok) {
        const primeiro = sistema.cancelarAtendimento("recepcao", agendamento.valor.id);
        const segundo = sistema.cancelarAtendimento("recepcao", agendamento.valor.id);

        expect(primeiro.ok).toBe(true);
        expect(segundo.ok).toBe(false);
      }
    });

    test("envia notificação ao tutor quando a recepção cancela atendimento", () => {
      const agendamento = sistema.agendarAtendimento(
        "recepcao", "rex", "CG1", "CONSULTA", d("2027-03-02 10:00")
      );

      expect(agendamento.ok).toBe(true);

      if (agendamento.ok) {
        sistema.cancelarAtendimento("recepcao", agendamento.valor.id);
        expect(notificador.notificar).toHaveBeenCalledTimes(1);
        expect(notificador.notificar).toHaveBeenCalledWith(
          "carla@email.com",
          expect.any(String)
        );
      }
    });

    test("não envia notificação quando o próprio tutor cancela", () => {
      const agendamento = sistema.agendarAtendimento(
        "tutor1", "rex", "CG1", "CONSULTA", d("2027-03-02 10:00")
      );

      expect(agendamento.ok).toBe(true);

      if (agendamento.ok) {
        const resultado = sistema.cancelarAtendimento("tutor1", agendamento.valor.id);
        expect(resultado.ok).toBe(true);
        expect(notificador.notificar).not.toHaveBeenCalled();
      }
    });
  });

  // HU13 — Consulta à agenda diária

  describe("Agenda diária", () => {
    test.skip("retorna somente os atendimentos do veterinário consultado", () => {
      sistema.agendarAtendimento(
        "tutor1", "rex", "CG1", "CONSULTA", d("2027-03-02 09:00")
      );
      sistema.agendarAtendimento(
        "tutor2", "thor", "CG2", "CONSULTA", d("2027-03-02 10:00")
      );

      const agenda = sistema.listarAgenda("CG1", d("2027-03-02"));

      expect(agenda).toHaveLength(1);
      expect(agenda.every(atendimento => atendimento.veterinarioId === "CG1")).toBe(true);
    });

    test.skip("ordena os atendimentos cronologicamente", () => {
      sistema.agendarAtendimento(
        "tutor1", "rex", "CG1", "CONSULTA", d("2027-03-02 10:00")
      );
      sistema.agendarAtendimento(
        "tutor1", "mimi", "CG1", "VACINA", d("2027-03-02 09:00")
      );
      sistema.agendarAtendimento(
        "tutor2", "thor", "CG1", "RETORNO", d("2027-03-02 11:00")
      );

      const agenda = sistema.listarAgenda("CG1", d("2027-03-02"));

      expect(agenda).toHaveLength(3);
      expect(agenda[0].inicio.getTime()).toBe(d("2027-03-02 09:00").getTime());
      expect(agenda[1].inicio.getTime()).toBe(d("2027-03-02 10:00").getTime());
      expect(agenda[2].inicio.getTime()).toBe(d("2027-03-02 11:00").getTime());
    });

    test("não apresenta atendimentos cancelados", () => {
      const agendamento = sistema.agendarAtendimento(
        "tutor1", "rex", "CG1", "CONSULTA", d("2027-03-02 09:00")
      );

      expect(agendamento.ok).toBe(true);

      if (agendamento.ok) {
        const cancelamento = sistema.cancelarAtendimento("recepcao", agendamento.valor.id);
        expect(cancelamento.ok).toBe(true);
      }

      const agenda = sistema.listarAgenda("CG1", d("2027-03-02"));

      expect(agenda).toHaveLength(0);
    });

    test.skip("não apresenta atendimentos de outras datas", () => {
      sistema.agendarAtendimento(
        "tutor1", "rex", "CG1", "CONSULTA", d("2027-03-02 09:00")
      );
      sistema.agendarAtendimento(
        "tutor1", "mimi", "CG1", "CONSULTA", d("2027-03-03 09:00")
      );

      const agenda = sistema.listarAgenda("CG1", d("2027-03-02"));

      expect(agenda).toHaveLength(1);
      expect(agenda[0].inicio.getDate()).toBe(2);
    });

    test("retorna agenda vazia quando não existem atendimentos", () => {
      const agenda = sistema.listarAgenda("CG1", d("2027-03-02"));

      expect(agenda).toHaveLength(0);
    });
  });

  // Verificações adicionais de consistência

  describe("Consistência dos agendamentos", () => {
    test("retorna atendimento com status AGENDADO após criação", () => {
      const resultado = sistema.agendarAtendimento(
        "tutor1", "rex", "CG1", "CONSULTA", d("2027-03-02 09:00")
      );

      expect(resultado.ok).toBe(true);

      if (resultado.ok) {
        expect(resultado.valor.status).toBe("AGENDADO");
      }
    });

    test("retorna atendimento com status CANCELADO após cancelamento", () => {
      const agendamento = sistema.agendarAtendimento(
        "recepcao", "rex", "CG1", "CONSULTA", d("2027-03-02 09:00")
      );

      expect(agendamento.ok).toBe(true);

      if (agendamento.ok) {
        const cancelamento = sistema.cancelarAtendimento("recepcao", agendamento.valor.id);

        expect(cancelamento.ok).toBe(true);

        if (cancelamento.ok) {
          expect(cancelamento.valor.status).toBe("CANCELADO");
        }
      }
    });

    test("não permite reutilizar horário ocupado após tentativa de agendamento conflitante", () => {
      const primeiro = sistema.agendarAtendimento(
        "tutor1", "rex", "CG1", "CONSULTA", d("2027-03-02 09:00")
      );

      const segundo = sistema.agendarAtendimento(
        "tutor1", "mimi", "CG1", "CONSULTA", d("2027-03-02 09:15")
      );

      expect(primeiro.ok).toBe(true);
      expect(segundo.ok).toBe(false);

      const terceiro = sistema.agendarAtendimento(
        "tutor1", "mimi", "CG1", "CONSULTA", d("2027-03-02 09:30")
      );

      expect(terceiro.ok).toBe(true);
    });
  });
});
