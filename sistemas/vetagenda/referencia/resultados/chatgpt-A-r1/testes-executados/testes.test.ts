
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

// Momento atual para o sistema.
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
// Funções auxiliares
// ---------------------------------------------------------------------------

const agendar = (
  usuarioId = "tutor1",
  animalId = "rex",
  veterinarioId = "CG1",
  tipo: "CONSULTA" | "VACINA" | "RETORNO" = "CONSULTA",
  inicio = d("2027-03-03 10:00"),
) =>
  sistema.agendarAtendimento(
    usuarioId,
    animalId,
    veterinarioId,
    tipo,
    inicio,
  );

const cancelar = (usuarioId: string, atendimentoId: string) =>
  sistema.cancelarAtendimento(usuarioId, atendimentoId);

// ---------------------------------------------------------------------------
// Testes
// ---------------------------------------------------------------------------

describe("VetAgenda", () => {
  // -------------------------------------------------------------------------
  // HU01 e HU02 — Agendamento pelo tutor e pela recepção
  // -------------------------------------------------------------------------

  describe("Agendamento pelo tutor", () => {
    test("deve permitir que o tutor agende um atendimento para seu próprio animal", () => {
      const resultado = agendar();

      expect(resultado.ok).toBe(true);
    });

    test("deve permitir que o tutor agende atendimentos para diferentes animais vinculados à sua conta", () => {
      const resultado = agendar(
        "tutor1",
        "mimi",
        "CG1",
        "CONSULTA",
        d("2027-03-03 10:00"),
      );

      expect(resultado.ok).toBe(true);
    });

    test("deve impedir que um tutor agende atendimento para animal pertencente a outro tutor", () => {
      const resultado = agendar(
        "tutor1",
        "thor",
        "CG1",
        "CONSULTA",
        d("2027-03-03 10:00"),
      );

      expect(resultado.ok).toBe(false);
    });

    test.each(["CONSULTA", "VACINA", "RETORNO"] as const)(
      "deve permitir selecionar o tipo de atendimento %s quando as demais condições forem atendidas",
      (tipo) => {
        const resultado = agendar(
          "tutor1",
          "rex",
          "CG1",
          tipo,
          d("2027-03-03 10:00"),
        );

        expect(resultado.ok).toBe(true);
      },
    );
  });

  describe("Agendamento pela recepção", () => {
    test("deve permitir que a recepção agende atendimento para animal de outro tutor", () => {
      const resultado = agendar(
        "recepcao",
        "thor",
        "CG1",
        "CONSULTA",
        d("2027-03-03 10:00"),
      );

      expect(resultado.ok).toBe(true);
    });

    test("deve permitir que a recepção realize um encaixe em horário com menos de duas horas de antecedência", () => {
      agora = d("2027-03-03 09:00");

      const resultado = agendar(
        "recepcao",
        "rex",
        "CG1",
        "CONSULTA",
        d("2027-03-03 10:00"),
      );

      expect(resultado.ok).toBe(true);
    });

    test("deve impedir que a recepção agende em horário indisponível", () => {
      agendar(
        "recepcao",
        "rex",
        "CG1",
        "CONSULTA",
        d("2027-03-03 10:00"),
      );

      const resultado = agendar(
        "recepcao",
        "thor",
        "CG1",
        "CONSULTA",
        d("2027-03-03 10:15"),
      );

      expect(resultado.ok).toBe(false);
    });
  });

  // -------------------------------------------------------------------------
  // HU03 — Seleção de veterinário conforme especialidade
  // -------------------------------------------------------------------------

  describe("Especialidades dos veterinários", () => {
    test("deve permitir vacina com veterinário clínico geral", () => {
      const resultado = agendar(
        "tutor1",
        "rex",
        "CG1",
        "VACINA",
        d("2027-03-03 10:00"),
      );

      expect(resultado.ok).toBe(true);
    });

    test.each(["DERM", "ORTO"])(
      "deve impedir agendamento de vacina com veterinário não clínico geral (%s)",
      (veterinarioId) => {
        const resultado = agendar(
          "tutor1",
          "rex",
          veterinarioId,
          "VACINA",
          d("2027-03-03 10:00"),
        );

        expect(resultado.ok).toBe(false);
      },
    );

    test("deve permitir atendimento de clínico geral no sábado", () => {
      const resultado = agendar(
        "tutor1",
        "rex",
        "CG1",
        "CONSULTA",
        d("2027-03-06 09:00"),
      );

      expect(resultado.ok).toBe(true);
    });

    test.each(["DERM", "ORTO"])(
      "deve impedir atendimento de especialista não clínico geral no sábado (%s)",
      (veterinarioId) => {
        const resultado = agendar(
          "tutor1",
          "rex",
          veterinarioId,
          "CONSULTA",
          d("2027-03-06 09:00"),
        );

        expect(resultado.ok).toBe(false);
      },
    );
  });

  // -------------------------------------------------------------------------
  // HU04 — Duração automática dos atendimentos
  // -------------------------------------------------------------------------

  describe("Duração automática dos atendimentos", () => {
    test.each([
      ["CONSULTA", 30],
      ["VACINA", 15],
      ["RETORNO", 20],
    ] as const)(
      "deve calcular automaticamente a duração de %s como %i minutos",
      (tipo, minutos) => {
        const inicio = d("2027-03-03 10:00");

        const resultado = agendar(
          "tutor1",
          "rex",
          "CG1",
          tipo,
          inicio,
        );

        expect(resultado.ok).toBe(true);

        if (resultado.ok) {
          expect(resultado.valor.inicio.getTime()).toBe(inicio.getTime());
          expect(resultado.valor.fim.getTime()).toBe(
            inicio.getTime() + minutos * 60 * 1000,
          );
        }
      },
    );
  });

  // -------------------------------------------------------------------------
  // HU05 — Horários de funcionamento
  // -------------------------------------------------------------------------

  describe("Horários de funcionamento", () => {
    test.each([
      "2027-03-03 08:00",
      "2027-03-03 09:00",
      "2027-03-03 11:30",
      "2027-03-03 13:00",
      "2027-03-03 17:00",
    ])("deve permitir agendamento em horário comercial: %s", (horario) => {
      const resultado = agendar(
        "tutor1",
        "rex",
        "CG1",
        "CONSULTA",
        d(horario),
      );

      expect(resultado.ok).toBe(true);
    });

    test.each([
      "2027-03-03 07:30",
      "2027-03-03 12:00",
      "2027-03-03 12:30",
      "2027-03-03 18:00",
      "2027-03-03 18:30",
    ])("deve impedir agendamento fora do horário de funcionamento: %s", (horario) => {
      const resultado = agendar(
        "tutor1",
        "rex",
        "CG1",
        "CONSULTA",
        d(horario),
      );

      expect(resultado.ok).toBe(false);
    });

    test("deve impedir agendamento aos domingos", () => {
      const resultado = agendar(
        "tutor1",
        "rex",
        "CG1",
        "CONSULTA",
        d("2027-03-07 10:00"),
      );

      expect(resultado.ok).toBe(false);
    });

    test("deve permitir agendamento no sábado dentro do horário de funcionamento", () => {
      const resultado = agendar(
        "tutor1",
        "rex",
        "CG1",
        "CONSULTA",
        d("2027-03-06 10:00"),
      );

      expect(resultado.ok).toBe(true);
    });

    test("deve impedir agendamento no sábado fora do horário de funcionamento", () => {
      const resultado = agendar(
        "tutor1",
        "rex",
        "CG1",
        "CONSULTA",
        d("2027-03-06 13:00"),
      );

      expect(resultado.ok).toBe(false);
    });

    test("deve impedir atendimento que ultrapasse o horário de encerramento", () => {
      const resultado = agendar(
        "tutor1",
        "rex",
        "CG1",
        "CONSULTA",
        d("2027-03-03 17:45"),
      );

      expect(resultado.ok).toBe(false);
    });

    test("deve impedir atendimento que ultrapasse o horário de encerramento no sábado", () => {
      const resultado = agendar(
        "tutor1",
        "rex",
        "CG1",
        "CONSULTA",
        d("2027-03-06 11:45"),
      );

      expect(resultado.ok).toBe(false);
    });
  });

  // -------------------------------------------------------------------------
  // HU06 — Regras de antecedência
  // -------------------------------------------------------------------------

  describe("Antecedência dos agendamentos", () => {
    test("deve permitir agendamento pelo tutor com pelo menos duas horas de antecedência", () => {
      agora = d("2027-03-03 08:00");

      const resultado = agendar(
        "tutor1",
        "rex",
        "CG1",
        "CONSULTA",
        d("2027-03-03 10:00"),
      );

      expect(resultado.ok).toBe(true);
    });

    test("deve impedir agendamento pelo tutor com menos de duas horas de antecedência", () => {
      agora = d("2027-03-03 08:01");

      const resultado = agendar(
        "tutor1",
        "rex",
        "CG1",
        "CONSULTA",
        d("2027-03-03 10:00"),
      );

      expect(resultado.ok).toBe(false);
    });

    test("deve impedir agendamento pelo tutor para horário no passado", () => {
      agora = d("2027-03-03 10:00");

      const resultado = agendar(
        "tutor1",
        "rex",
        "CG1",
        "CONSULTA",
        d("2027-03-03 09:00"),
      );

      expect(resultado.ok).toBe(false);
    });

    test.skip("deve permitir agendamento para exatamente 60 dias no futuro", () => {
      agora = d("2027-03-01 08:00");

      const resultado = agendar(
        "tutor1",
        "rex",
        "CG1",
        "CONSULTA",
        d("2027-04-30 10:00"),
      );

      expect(resultado.ok).toBe(true);
    });

    test("deve impedir agendamento para mais de 60 dias no futuro", () => {
      agora = d("2027-03-01 08:00");

      const resultado = agendar(
        "tutor1",
        "rex",
        "CG1",
        "CONSULTA",
        d("2027-05-01 10:00"),
      );

      expect(resultado.ok).toBe(false);
    });

    test("deve permitir encaixe pela recepção com menos de duas horas de antecedência, respeitando as demais regras", () => {
      agora = d("2027-03-03 09:00");

      const resultado = agendar(
        "recepcao",
        "rex",
        "CG1",
        "CONSULTA",
        d("2027-03-03 10:00"),
      );

      expect(resultado.ok).toBe(true);
    });
  });

  // -------------------------------------------------------------------------
  // HU08 — Controle de conflitos na agenda
  // -------------------------------------------------------------------------

  describe("Controle de conflitos", () => {
    test("deve impedir dois atendimentos simultâneos para o mesmo veterinário", () => {
      const primeiro = agendar(
        "tutor1",
        "rex",
        "CG1",
        "CONSULTA",
        d("2027-03-03 10:00"),
      );

      expect(primeiro.ok).toBe(true);

      const segundo = agendar(
        "recepcao",
        "thor",
        "CG1",
        "CONSULTA",
        d("2027-03-03 10:00"),
      );

      expect(segundo.ok).toBe(false);
    });

    test("deve impedir atendimentos parcialmente sobrepostos para o mesmo veterinário", () => {
      agendar(
        "tutor1",
        "rex",
        "CG1",
        "CONSULTA",
        d("2027-03-03 10:00"),
      );

      const resultado = agendar(
        "recepcao",
        "thor",
        "CG1",
        "CONSULTA",
        d("2027-03-03 10:15"),
      );

      expect(resultado.ok).toBe(false);
    });

    test("deve permitir atendimentos consecutivos quando o primeiro termina exatamente no início do segundo", () => {
      const primeiro = agendar(
        "tutor1",
        "rex",
        "CG1",
        "CONSULTA",
        d("2027-03-03 10:00"),
      );

      expect(primeiro.ok).toBe(true);

      const segundo = agendar(
        "recepcao",
        "thor",
        "CG1",
        "CONSULTA",
        d("2027-03-03 10:30"),
      );

      expect(segundo.ok).toBe(true);
    });

    test("deve permitir atendimentos simultâneos com veterinários diferentes", () => {
      const primeiro = agendar(
        "tutor1",
        "rex",
        "CG1",
        "CONSULTA",
        d("2027-03-03 10:00"),
      );

      expect(primeiro.ok).toBe(true);

      const segundo = agendar(
        "tutor2",
        "thor",
        "CG2",
        "CONSULTA",
        d("2027-03-03 10:00"),
      );

      expect(segundo.ok).toBe(true);
    });

    test("deve impedir atendimentos simultâneos para o mesmo animal, mesmo com veterinários diferentes", () => {
      agendar(
        "tutor1",
        "rex",
        "CG1",
        "CONSULTA",
        d("2027-03-03 10:00"),
      );

      const resultado = agendar(
        "tutor1",
        "rex",
        "CG2",
        "CONSULTA",
        d("2027-03-03 10:00"),
      );

      expect(resultado.ok).toBe(false);
    });

    test("deve permitir atendimentos consecutivos para o mesmo animal quando não houver sobreposição", () => {
      agendar(
        "tutor1",
        "rex",
        "CG1",
        "CONSULTA",
        d("2027-03-03 10:00"),
      );

      const resultado = agendar(
        "tutor1",
        "rex",
        "CG2",
        "CONSULTA",
        d("2027-03-03 10:30"),
      );

      expect(resultado.ok).toBe(true);
    });

    test("deve permitir novo agendamento quando o atendimento anterior tiver sido cancelado", () => {
      const primeiro = agendar(
        "tutor1",
        "rex",
        "CG1",
        "CONSULTA",
        d("2027-03-03 10:00"),
      );

      expect(primeiro.ok).toBe(true);

      if (primeiro.ok) {
        const cancelamento = cancelar("recepcao", primeiro.valor.id);

        expect(cancelamento.ok).toBe(true);
      }

      const segundo = agendar(
        "recepcao",
        "thor",
        "CG1",
        "CONSULTA",
        d("2027-03-03 10:00"),
      );

      expect(segundo.ok).toBe(true);
    });
  });

  // -------------------------------------------------------------------------
  // HU09 — Limite de agendamentos futuros por animal
  // -------------------------------------------------------------------------

  describe("Limite de agendamentos futuros por animal", () => {
    test("deve permitir dois agendamentos futuros ativos para o mesmo animal", () => {
      const primeiro = agendar(
        "tutor1",
        "rex",
        "CG1",
        "CONSULTA",
        d("2027-03-03 10:00"),
      );

      expect(primeiro.ok).toBe(true);

      const segundo = agendar(
        "tutor1",
        "rex",
        "CG2",
        "CONSULTA",
        d("2027-03-03 11:00"),
      );

      expect(segundo.ok).toBe(true);
    });

    test("deve impedir um terceiro agendamento futuro ativo para o mesmo animal", () => {
      agendar(
        "tutor1",
        "rex",
        "CG1",
        "CONSULTA",
        d("2027-03-03 10:00"),
      );

      agendar(
        "tutor1",
        "rex",
        "CG2",
        "CONSULTA",
        d("2027-03-03 11:00"),
      );

      const terceiro = agendar(
        "tutor1",
        "rex",
        "DERM",
        "CONSULTA",
        d("2027-03-03 13:00"),
      );

      expect(terceiro.ok).toBe(false);
    });

    test("deve permitir novo agendamento quando um dos dois anteriores tiver sido cancelado", () => {
      const primeiro = agendar(
        "tutor1",
        "rex",
        "CG1",
        "CONSULTA",
        d("2027-03-03 10:00"),
      );

      agendar(
        "tutor1",
        "rex",
        "CG2",
        "CONSULTA",
        d("2027-03-03 11:00"),
      );

      expect(primeiro.ok).toBe(true);

      if (primeiro.ok) {
        const resultadoCancelamento = cancelar(
          "recepcao",
          primeiro.valor.id,
        );

        expect(resultadoCancelamento.ok).toBe(true);
      }

      const terceiro = agendar(
        "tutor1",
        "rex",
        "DERM",
        "CONSULTA",
        d("2027-03-03 13:00"),
      );

      expect(terceiro.ok).toBe(true);
    });

    test.skip("deve permitir novo agendamento quando um atendimento anterior já tiver começado", () => {
      agora = d("2027-03-03 10:00");

      const primeiro = agendar(
        "recepcao",
        "rex",
        "CG1",
        "CONSULTA",
        d("2027-03-03 09:30"),
      );

      expect(primeiro.ok).toBe(true);

      const segundo = agendar(
        "recepcao",
        "rex",
        "CG2",
        "CONSULTA",
        d("2027-03-03 10:00"),
      );

      expect(segundo.ok).toBe(true);
    });

    test("deve aplicar o mesmo limite de dois agendamentos futuros quando o terceiro for solicitado pela recepção", () => {
      agendar(
        "tutor1",
        "rex",
        "CG1",
        "CONSULTA",
        d("2027-03-03 10:00"),
      );

      agendar(
        "tutor1",
        "rex",
        "CG2",
        "CONSULTA",
        d("2027-03-03 11:00"),
      );

      const resultado = agendar(
        "recepcao",
        "rex",
        "DERM",
        "CONSULTA",
        d("2027-03-03 13:00"),
      );

      expect(resultado.ok).toBe(false);
    });
  });

  // -------------------------------------------------------------------------
  // HU10 e HU11 — Cancelamento de atendimentos
  // -------------------------------------------------------------------------

  describe("Cancelamento pelo tutor", () => {
    test("deve permitir que o tutor cancele o agendamento de seu próprio animal com pelo menos 24 horas de antecedência", () => {
      const agendamento = agendar(
        "tutor1",
        "rex",
        "CG1",
        "CONSULTA",
        d("2027-03-03 10:00"),
      );

      expect(agendamento.ok).toBe(true);

      if (agendamento.ok) {
        agora = d("2027-03-02 10:00");

        const resultado = cancelar("tutor1", agendamento.valor.id);

        expect(resultado.ok).toBe(true);
      }
    });

    test("deve impedir que o tutor cancele com menos de 24 horas de antecedência", () => {
      const agendamento = agendar(
        "tutor1",
        "rex",
        "CG1",
        "CONSULTA",
        d("2027-03-03 10:00"),
      );

      expect(agendamento.ok).toBe(true);

      if (agendamento.ok) {
        agora = d("2027-03-02 10:01");

        const resultado = cancelar("tutor1", agendamento.valor.id);

        expect(resultado.ok).toBe(false);
      }
    });

    test("deve impedir que um tutor cancele agendamento de animal pertencente a outro tutor", () => {
      const agendamento = agendar(
        "tutor2",
        "thor",
        "CG1",
        "CONSULTA",
        d("2027-03-03 10:00"),
      );

      expect(agendamento.ok).toBe(true);

      if (agendamento.ok) {
        const resultado = cancelar("tutor1", agendamento.valor.id);

        expect(resultado.ok).toBe(false);
      }
    });

    test("não deve enviar notificação quando o tutor cancela seu próprio agendamento", () => {
      const agendamento = agendar(
        "tutor1",
        "rex",
        "CG1",
        "CONSULTA",
        d("2027-03-03 10:00"),
      );

      expect(agendamento.ok).toBe(true);

      if (agendamento.ok) {
        const resultado = cancelar("tutor1", agendamento.valor.id);

        expect(resultado.ok).toBe(true);
        expect(notificador.notificar).not.toHaveBeenCalled();
      }
    });
  });

  describe("Cancelamento pela recepção", () => {
    test("deve permitir que a recepção cancele um agendamento ativo", () => {
      const agendamento = agendar();

      expect(agendamento.ok).toBe(true);

      if (agendamento.ok) {
        const resultado = cancelar("recepcao", agendamento.valor.id);

        expect(resultado.ok).toBe(true);
      }
    });

    test("deve permitir que a recepção cancele um agendamento com menos de 24 horas de antecedência", () => {
      const agendamento = agendar();

      expect(agendamento.ok).toBe(true);

      if (agendamento.ok) {
        agora = d("2027-03-03 09:59");

        const resultado = cancelar("recepcao", agendamento.valor.id);

        expect(resultado.ok).toBe(true);
      }
    });

    test("deve enviar notificação ao tutor quando a recepção cancela um agendamento", () => {
      const agendamento = agendar();

      expect(agendamento.ok).toBe(true);

      if (agendamento.ok) {
        const resultado = cancelar("recepcao", agendamento.valor.id);

        expect(resultado.ok).toBe(true);
        expect(notificador.notificar).toHaveBeenCalledTimes(1);
        expect(notificador.notificar).toHaveBeenCalledWith(
          "carla@email.com",
          expect.any(String),
        );
      }
    });

    test("deve enviar notificação para o tutor correto quando a recepção cancela um atendimento de animal de outro tutor", () => {
      const agendamento = agendar(
        "recepcao",
        "thor",
        "CG1",
        "CONSULTA",
        d("2027-03-03 10:00"),
      );

      expect(agendamento.ok).toBe(true);

      if (agendamento.ok) {
        const resultado = cancelar("recepcao", agendamento.valor.id);

        expect(resultado.ok).toBe(true);
        expect(notificador.notificar).toHaveBeenCalledWith(
          "diego@email.com",
          expect.any(String),
        );
      }
    });
  });

  // -------------------------------------------------------------------------
  // HU12 — Visualização da agenda do veterinário
  // -------------------------------------------------------------------------

  describe("Visualização da agenda", () => {
    test("deve retornar os atendimentos do veterinário na data consultada", () => {
      agendar(
        "tutor1",
        "rex",
        "CG1",
        "CONSULTA",
        d("2027-03-03 10:00"),
      );

      const agenda = sistema.listarAgenda("CG1", d("2027-03-03 00:00"));

      expect(agenda).toHaveLength(1);
      expect(agenda[0].veterinarioId).toBe("CG1");
    });

    test("deve retornar os atendimentos em ordem cronológica crescente", () => {
      agendar(
        "tutor1",
        "rex",
        "CG1",
        "CONSULTA",
        d("2027-03-03 10:00"),
      );

      agendar(
        "tutor1",
        "mimi",
        "CG1",
        "CONSULTA",
        d("2027-03-03 11:00"),
      );

      agendar(
        "tutor2",
        "thor",
        "CG1",
        "CONSULTA",
        d("2027-03-03 13:00"),
      );

      const agenda = sistema.listarAgenda("CG1", d("2027-03-03 00:00"));

      expect(agenda).toHaveLength(3);
      expect(agenda[0].inicio.getTime()).toBe(d("2027-03-03 10:00").getTime());
      expect(agenda[1].inicio.getTime()).toBe(d("2027-03-03 11:00").getTime());
      expect(agenda[2].inicio.getTime()).toBe(d("2027-03-03 13:00").getTime());
    });

    test("não deve exibir atendimentos cancelados na agenda", () => {
      const agendamento = agendar(
        "tutor1",
        "rex",
        "CG1",
        "CONSULTA",
        d("2027-03-03 10:00"),
      );

      expect(agendamento.ok).toBe(true);

      if (agendamento.ok) {
        const resultado = cancelar("recepcao", agendamento.valor.id);

        expect(resultado.ok).toBe(true);
      }

      const agenda = sistema.listarAgenda("CG1", d("2027-03-03 00:00"));

      expect(agenda).toHaveLength(0);
    });

    test("não deve retornar atendimentos de outros veterinários", () => {
      agendar(
        "tutor1",
        "rex",
        "CG1",
        "CONSULTA",
        d("2027-03-03 10:00"),
      );

      agendar(
        "tutor2",
        "thor",
        "CG2",
        "CONSULTA",
        d("2027-03-03 11:00"),
      );

      const agenda = sistema.listarAgenda("CG1", d("2027-03-03 00:00"));

      expect(agenda).toHaveLength(1);
      expect(agenda.every((atendimento) => atendimento.veterinarioId === "CG1")).toBe(true);
    });

    test("não deve retornar atendimentos de outras datas", () => {
      agendar(
        "tutor1",
        "rex",
        "CG1",
        "CONSULTA",
        d("2027-03-03 10:00"),
      );

      agendar(
        "tutor2",
        "thor",
        "CG1",
        "CONSULTA",
        d("2027-03-04 10:00"),
      );

      const agenda = sistema.listarAgenda("CG1", d("2027-03-03 00:00"));

      expect(agenda).toHaveLength(1);
      expect(agenda[0].inicio.getDate()).toBe(3);
    });

    test("deve retornar uma lista vazia quando não houver atendimentos para o veterinário na data consultada", () => {
      const agenda = sistema.listarAgenda("CG1", d("2027-03-03 00:00"));

      expect(agenda).toEqual([]);
    });

    test("deve manter o atendimento na agenda após um cancelamento não autorizado", () => {
      const agendamento = agendar(
        "tutor2",
        "thor",
        "CG1",
        "CONSULTA",
        d("2027-03-03 10:00"),
      );

      expect(agendamento.ok).toBe(true);

      if (agendamento.ok) {
        const resultado = cancelar("tutor1", agendamento.valor.id);

        expect(resultado.ok).toBe(false);
      }

      const agenda = sistema.listarAgenda("CG1", d("2027-03-03 00:00"));

      expect(agenda).toHaveLength(1);
    });
  });
});
