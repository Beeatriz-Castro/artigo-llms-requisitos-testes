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
// basta mudar esta variável (ex.: agora = d("2027-03-02 10:00");).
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
// Testes auxiliares
// ---------------------------------------------------------------------------

const agendar = (
  usuarioId = "tutor1",
  animalId = "rex",
  veterinarioId = "CG1",
  tipo: "CONSULTA" | "VACINA" | "RETORNO" = "CONSULTA",
  inicio = d("2027-03-02 09:00"),
) => sistema.agendarAtendimento(
  usuarioId,
  animalId,
  veterinarioId,
  tipo,
  inicio,
);

// ---------------------------------------------------------------------------
// Testes
// ---------------------------------------------------------------------------

describe("VetAgenda", () => {

  // -------------------------------------------------------------------------
  // HU01 - Agendamento pelo tutor
  // -------------------------------------------------------------------------

  describe("Agendamento pelo tutor", () => {
    test("deve permitir que um tutor agende atendimento para seu próprio animal", () => {
      const resultado = agendar();

      expect(resultado.ok).toBe(true);

      if (resultado.ok) {
        expect(resultado.valor.animalId).toBe("rex");
        expect(resultado.valor.veterinarioId).toBe("CG1");
        expect(resultado.valor.status).toBe("AGENDADO");
      }
    });

    test("deve permitir que o tutor selecione qualquer um de seus próprios animais", () => {
      const resultado = agendar(
        "tutor1",
        "mimi",
        "CG1",
        "CONSULTA",
        d("2027-03-02 10:00"),
      );

      expect(resultado.ok).toBe(true);
    });

    test("não deve permitir que um tutor agende atendimento para animal de outro tutor", () => {
      const resultado = agendar(
        "tutor1",
        "thor",
        "CG1",
        "CONSULTA",
        d("2027-03-02 09:00"),
      );

      expect(resultado.ok).toBe(false);
    });

    test("deve permitir agendamento de consulta, vacina e retorno", () => {
      const consulta = agendar(
        "tutor1", "rex", "CG1", "CONSULTA", d("2027-03-02 09:00")
      );

      const vacina = agendar(
        "tutor1", "mimi", "CG1", "VACINA", d("2027-03-02 10:00")
      );

      const retorno = agendar(
        "tutor1", "rex", "CG2", "RETORNO", d("2027-03-02 11:00")
      );

      expect(consulta.ok).toBe(true);
      expect(vacina.ok).toBe(true);
      expect(retorno.ok).toBe(true);
    });

    test("não deve permitir agendamento com usuário inexistente", () => {
      const resultado = agendar(
        "usuario-inexistente",
        "rex",
        "CG1",
        "CONSULTA",
        d("2027-03-02 09:00"),
      );

      expect(resultado.ok).toBe(false);
    });
  });

  // -------------------------------------------------------------------------
  // HU02 - Agendamento pela recepção
  // -------------------------------------------------------------------------

  describe("Agendamento pela recepção", () => {
    test("deve permitir que a recepção agende para qualquer animal", () => {
      const resultado = agendar(
        "recepcao",
        "thor",
        "CG1",
        "CONSULTA",
        d("2027-03-02 09:00"),
      );

      expect(resultado.ok).toBe(true);

      if (resultado.ok) {
        expect(resultado.valor.animalId).toBe("thor");
      }
    });

    test("deve permitir que a recepção realize agendamento sem antecedência mínima de duas horas", () => {
      const resultado = agendar(
        "recepcao",
        "rex",
        "CG1",
        "CONSULTA",
        d("2027-03-01 08:00"),
      );

      expect(resultado.ok).toBe(true);
    });

    test("não deve permitir que a recepção agende em horário ocupado", () => {
      agendar(
        "tutor1",
        "rex",
        "CG1",
        "CONSULTA",
        d("2027-03-02 09:00"),
      );

      const resultado = agendar(
        "recepcao",
        "thor",
        "CG1",
        "CONSULTA",
        d("2027-03-02 09:00"),
      );

      expect(resultado.ok).toBe(false);
    });
  });

  // -------------------------------------------------------------------------
  // HU03 - Seleção de veterinário
  // -------------------------------------------------------------------------

  describe("Compatibilidade do veterinário", () => {
    test("deve permitir vacina com veterinário clínico geral", () => {
      const resultado = agendar(
        "tutor1",
        "rex",
        "CG1",
        "VACINA",
        d("2027-03-02 09:00"),
      );

      expect(resultado.ok).toBe(true);
    });

    test("não deve permitir vacina com veterinário de dermatologia", () => {
      const resultado = agendar(
        "tutor1",
        "rex",
        "DERM",
        "VACINA",
        d("2027-03-02 09:00"),
      );

      expect(resultado.ok).toBe(false);
    });

    test("não deve permitir vacina com veterinário de ortopedia", () => {
      const resultado = agendar(
        "tutor1",
        "rex",
        "ORTO",
        "VACINA",
        d("2027-03-02 09:00"),
      );

      expect(resultado.ok).toBe(false);
    });

    test("deve permitir agendamento no sábado com veterinário clínico geral", () => {
      const resultado = agendar(
        "tutor1",
        "rex",
        "CG1",
        "CONSULTA",
        d("2027-03-06 09:00"),
      );

      expect(resultado.ok).toBe(true);
    });

    test("não deve permitir agendamento no sábado com veterinário de outra especialidade", () => {
      const resultado = agendar(
        "tutor1",
        "rex",
        "DERM",
        "CONSULTA",
        d("2027-03-06 09:00"),
      );

      expect(resultado.ok).toBe(false);
    });

    test("não deve permitir agendamento com veterinário inexistente", () => {
      const resultado = agendar(
        "tutor1",
        "rex",
        "VET-INEXISTENTE",
        "CONSULTA",
        d("2027-03-02 09:00"),
      );

      expect(resultado.ok).toBe(false);
    });
  });

  // -------------------------------------------------------------------------
  // HU04 - Duração dos atendimentos
  // -------------------------------------------------------------------------

  describe("Duração dos atendimentos", () => {
    test("consulta deve ocupar 30 minutos", () => {
      const resultado = agendar(
        "tutor1",
        "rex",
        "CG1",
        "CONSULTA",
        d("2027-03-02 09:00"),
      );

      expect(resultado.ok).toBe(true);

      if (resultado.ok) {
        expect(resultado.valor.inicio.getTime()).toBe(
          d("2027-03-02 09:00").getTime()
        );

        expect(resultado.valor.fim.getTime()).toBe(
          d("2027-03-02 09:30").getTime()
        );
      }
    });

    test("vacina deve ocupar 15 minutos", () => {
      const resultado = agendar(
        "tutor1",
        "rex",
        "CG1",
        "VACINA",
        d("2027-03-02 09:00"),
      );

      expect(resultado.ok).toBe(true);

      if (resultado.ok) {
        expect(resultado.valor.fim.getTime()).toBe(
          d("2027-03-02 09:15").getTime()
        );
      }
    });

    test("retorno deve ocupar 20 minutos", () => {
      const resultado = agendar(
        "tutor1",
        "rex",
        "CG1",
        "RETORNO",
        d("2027-03-02 09:00"),
      );

      expect(resultado.ok).toBe(true);

      if (resultado.ok) {
        expect(resultado.valor.fim.getTime()).toBe(
          d("2027-03-02 09:20").getTime()
        );
      }
    });
  });

  // -------------------------------------------------------------------------
  // HU05 - Horário de funcionamento
  // -------------------------------------------------------------------------

  describe("Horário de funcionamento", () => {
    test("deve permitir agendamento de segunda a sexta no período da manhã", () => {
      const resultado = agendar(
        "tutor1", "rex", "CG1", "CONSULTA", d("2027-03-02 08:00")
      );

      expect(resultado.ok).toBe(true);
    });

    test("deve permitir agendamento de segunda a sexta no período da tarde", () => {
      const resultado = agendar(
        "tutor1", "rex", "CG1", "CONSULTA", d("2027-03-02 13:00")
      );

      expect(resultado.ok).toBe(true);
    });

    test("deve permitir agendamento no sábado pela manhã", () => {
      const resultado = agendar(
        "tutor1", "rex", "CG1", "CONSULTA", d("2027-03-06 08:00")
      );

      expect(resultado.ok).toBe(true);
    });

    test("não deve permitir agendamento no domingo", () => {
      const resultado = agendar(
        "tutor1", "rex", "CG1", "CONSULTA", d("2027-03-07 09:00")
      );

      expect(resultado.ok).toBe(false);
    });

    test("não deve permitir agendamento antes das 08h", () => {
      const resultado = agendar(
        "tutor1", "rex", "CG1", "CONSULTA", d("2027-03-02 07:30")
      );

      expect(resultado.ok).toBe(false);
    });

    test("não deve permitir agendamento depois das 18h", () => {
      const resultado = agendar(
        "tutor1", "rex", "CG1", "CONSULTA", d("2027-03-02 18:00")
      );

      expect(resultado.ok).toBe(false);
    });

    test("não deve permitir agendamento no intervalo de almoço", () => {
      const resultado = agendar(
        "tutor1", "rex", "CG1", "CONSULTA", d("2027-03-02 12:00")
      );

      expect(resultado.ok).toBe(false);
    });

    test("não deve permitir agendamento que ultrapasse o início do intervalo de almoço", () => {
      const resultado = agendar(
        "tutor1", "rex", "CG1", "CONSULTA", d("2027-03-02 11:45")
      );

      expect(resultado.ok).toBe(false);
    });

    test("não deve permitir agendamento que ultrapasse o encerramento do expediente", () => {
      const resultado = agendar(
        "tutor1", "rex", "CG1", "CONSULTA", d("2027-03-02 17:45")
      );

      expect(resultado.ok).toBe(false);
    });

    test("não deve permitir atendimento no sábado que ultrapasse o meio-dia", () => {
      const resultado = agendar(
        "tutor1", "rex", "CG1", "CONSULTA", d("2027-03-06 11:45")
      );

      expect(resultado.ok).toBe(false);
    });

    test("deve permitir atendimento que termine exatamente às 12h", () => {
      const resultado = agendar(
        "tutor1", "rex", "CG1", "CONSULTA", d("2027-03-02 11:30")
      );

      expect(resultado.ok).toBe(true);
    });

    test("deve permitir atendimento que termine exatamente às 18h", () => {
      const resultado = agendar(
        "tutor1", "rex", "CG1", "CONSULTA", d("2027-03-02 17:30")
      );

      expect(resultado.ok).toBe(true);
    });
  });

  // -------------------------------------------------------------------------
  // HU06 - Antecedência e limite de agendamento
  // -------------------------------------------------------------------------

  describe("Antecedência e limite de agendamento", () => {
    test("não deve permitir agendamento pelo tutor com menos de duas horas de antecedência", () => {
      const resultado = agendar(
        "tutor1",
        "rex",
        "CG1",
        "CONSULTA",
        d("2027-03-01 09:59"),
      );

      expect(resultado.ok).toBe(false);
    });

    test("deve permitir agendamento pelo tutor com exatamente duas horas de antecedência", () => {
      const resultado = agendar(
        "tutor1",
        "rex",
        "CG1",
        "CONSULTA",
        d("2027-03-01 10:00"),
      );

      expect(resultado.ok).toBe(true);
    });

    test("deve permitir agendamento pela recepção com menos de duas horas de antecedência", () => {
      const resultado = agendar(
        "recepcao",
        "rex",
        "CG1",
        "CONSULTA",
        d("2027-03-01 09:00"),
      );

      expect(resultado.ok).toBe(true);
    });

    test("não deve permitir agendamento para mais de 60 dias à frente", () => {
      const resultado = agendar(
        "tutor1",
        "rex",
        "CG1",
        "CONSULTA",
        d("2027-05-01 09:00"),
      );

      expect(resultado.ok).toBe(false);
    });

    test.skip("deve permitir agendamento dentro do limite de 60 dias", () => {
      const resultado = agendar(
        "tutor1",
        "rex",
        "CG1",
        "CONSULTA",
        d("2027-04-30 09:00"),
      );

      expect(resultado.ok).toBe(true);
    });
  });

  // -------------------------------------------------------------------------
  // HU08 - Controle de conflitos de horários
  // -------------------------------------------------------------------------

  describe("Controle de conflitos de horários", () => {
    test("não deve permitir dois atendimentos simultâneos para o mesmo veterinário", () => {
      const primeiro = agendar(
        "tutor1", "rex", "CG1", "CONSULTA", d("2027-03-02 09:00")
      );

      const segundo = agendar(
        "tutor2", "thor", "CG1", "CONSULTA", d("2027-03-02 09:15")
      );

      expect(primeiro.ok).toBe(true);
      expect(segundo.ok).toBe(false);
    });

    test("deve permitir atendimentos consecutivos para o mesmo veterinário sem sobreposição", () => {
      const primeiro = agendar(
        "tutor1", "rex", "CG1", "CONSULTA", d("2027-03-02 09:00")
      );

      const segundo = agendar(
        "tutor2", "thor", "CG1", "CONSULTA", d("2027-03-02 09:30")
      );

      expect(primeiro.ok).toBe(true);
      expect(segundo.ok).toBe(true);
    });

    test("deve permitir atendimentos simultâneos com veterinários diferentes", () => {
      const primeiro = agendar(
        "tutor1", "rex", "CG1", "CONSULTA", d("2027-03-02 09:00")
      );

      const segundo = agendar(
        "tutor2", "thor", "CG2", "CONSULTA", d("2027-03-02 09:00")
      );

      expect(primeiro.ok).toBe(true);
      expect(segundo.ok).toBe(true);
    });

    test("não deve permitir dois atendimentos simultâneos para o mesmo animal", () => {
      const primeiro = agendar(
        "tutor1", "rex", "CG1", "CONSULTA", d("2027-03-02 09:00")
      );

      const segundo = agendar(
        "tutor1", "rex", "CG2", "CONSULTA", d("2027-03-02 09:15")
      );

      expect(primeiro.ok).toBe(true);
      expect(segundo.ok).toBe(false);
    });

    test("deve permitir atendimentos consecutivos para o mesmo animal sem sobreposição", () => {
      const primeiro = agendar(
        "tutor1", "rex", "CG1", "CONSULTA", d("2027-03-02 09:00")
      );

      const segundo = agendar(
        "tutor1", "rex", "CG2", "CONSULTA", d("2027-03-02 09:30")
      );

      expect(primeiro.ok).toBe(true);
      expect(segundo.ok).toBe(true);
    });

    test("deve liberar o horário do veterinário após o cancelamento", () => {
      const primeiro = agendar(
        "tutor1", "rex", "CG1", "CONSULTA", d("2027-03-02 09:00")
      );

      expect(primeiro.ok).toBe(true);

      if (!primeiro.ok) return;

      const cancelamento = sistema.cancelarAtendimento(
        "recepcao",
        primeiro.valor.id
      );

      expect(cancelamento.ok).toBe(true);

      const segundo = agendar(
        "tutor2", "thor", "CG1", "CONSULTA", d("2027-03-02 09:00")
      );

      expect(segundo.ok).toBe(true);
    });
  });

  // -------------------------------------------------------------------------
  // HU09 - Limite de agendamentos por animal
  // -------------------------------------------------------------------------

  describe("Limite de agendamentos por animal", () => {
    test("deve permitir dois agendamentos futuros ativos para o mesmo animal", () => {
      const primeiro = agendar(
        "tutor1", "rex", "CG1", "CONSULTA", d("2027-03-02 09:00")
      );

      const segundo = agendar(
        "tutor1", "rex", "CG2", "CONSULTA", d("2027-03-03 09:00")
      );

      expect(primeiro.ok).toBe(true);
      expect(segundo.ok).toBe(true);
    });

    test("não deve permitir um terceiro agendamento futuro ativo para o mesmo animal", () => {
      agendar(
        "tutor1", "rex", "CG1", "CONSULTA", d("2027-03-02 09:00")
      );

      agendar(
        "tutor1", "rex", "CG2", "CONSULTA", d("2027-03-03 09:00")
      );

      const terceiro = agendar(
        "tutor1", "rex", "CG1", "CONSULTA", d("2027-03-04 09:00")
      );

      expect(terceiro.ok).toBe(false);
    });

    test("deve permitir um novo agendamento quando o animal possui apenas um agendamento futuro", () => {
      agendar(
        "tutor1", "rex", "CG1", "CONSULTA", d("2027-03-02 09:00")
      );

      const segundo = agendar(
        "tutor1", "rex", "CG2", "CONSULTA", d("2027-03-03 09:00")
      );

      expect(segundo.ok).toBe(true);
    });

    test("não deve contabilizar agendamentos cancelados no limite de dois", () => {
      const primeiro = agendar(
        "tutor1", "rex", "CG1", "CONSULTA", d("2027-03-02 09:00")
      );

      agendar(
        "tutor1", "rex", "CG2", "CONSULTA", d("2027-03-03 09:00")
      );

      expect(primeiro.ok).toBe(true);

      if (!primeiro.ok) return;

      const cancelamento = sistema.cancelarAtendimento(
        "recepcao",
        primeiro.valor.id
      );

      expect(cancelamento.ok).toBe(true);

      const terceiro = agendar(
        "tutor1", "rex", "CG1", "CONSULTA", d("2027-03-04 09:00")
      );

      expect(terceiro.ok).toBe(true);
    });

    test("deve aplicar o limite de dois agendamentos também para a recepção", () => {
      agendar(
        "recepcao", "rex", "CG1", "CONSULTA", d("2027-03-02 09:00")
      );

      agendar(
        "recepcao", "rex", "CG2", "CONSULTA", d("2027-03-03 09:00")
      );

      const terceiro = agendar(
        "recepcao", "rex", "CG1", "CONSULTA", d("2027-03-04 09:00")
      );

      expect(terceiro.ok).toBe(false);
    });

    test("deve aplicar o limite individualmente para cada animal", () => {
      agendar(
        "tutor1", "rex", "CG1", "CONSULTA", d("2027-03-02 09:00")
      );

      agendar(
        "tutor1", "rex", "CG2", "CONSULTA", d("2027-03-03 09:00")
      );

      const resultado = agendar(
        "tutor1", "mimi", "CG1", "CONSULTA", d("2027-03-04 09:00")
      );

      expect(resultado.ok).toBe(true);
    });

    test("não deve contabilizar agendamentos que já começaram no limite de agendamentos futuros", () => {
      const primeiro = agendar(
        "recepcao", "rex", "CG1", "CONSULTA", d("2027-03-01 08:00")
      );

      expect(primeiro.ok).toBe(true);

      agora = d("2027-03-01 08:31");

      const segundo = agendar(
        "recepcao", "rex", "CG2", "CONSULTA", d("2027-03-02 09:00")
      );

      const terceiro = agendar(
        "recepcao", "rex", "CG1", "CONSULTA", d("2027-03-03 09:00")
      );

      expect(segundo.ok).toBe(true);
      expect(terceiro.ok).toBe(true);
    });
  });

  // -------------------------------------------------------------------------
  // HU10 - Cancelamento pelo tutor
  // -------------------------------------------------------------------------

  describe("Cancelamento pelo tutor", () => {
    test("deve permitir cancelamento pelo tutor com pelo menos 24 horas de antecedência", () => {
      const agendamento = agendar(
        "tutor1", "rex", "CG1", "CONSULTA", d("2027-03-02 09:00")
      );

      expect(agendamento.ok).toBe(true);

      if (!agendamento.ok) return;

      const resultado = sistema.cancelarAtendimento(
        "tutor1",
        agendamento.valor.id
      );

      expect(resultado.ok).toBe(true);

      if (resultado.ok) {
        expect(resultado.valor.status).toBe("CANCELADO");
      }
    });

    test("não deve permitir cancelamento pelo tutor com menos de 24 horas de antecedência", () => {
      const agendamento = agendar(
        "tutor1", "rex", "CG1", "CONSULTA", d("2027-03-02 09:00")
      );

      expect(agendamento.ok).toBe(true);

      if (!agendamento.ok) return;

      agora = d("2027-03-01 10:00");

      const resultado = sistema.cancelarAtendimento(
        "tutor1",
        agendamento.valor.id
      );

      expect(resultado.ok).toBe(false);
    });

    test("não deve permitir que um tutor cancele atendimento de animal pertencente a outro tutor", () => {
      const agendamento = agendar(
        "tutor2", "thor", "CG1", "CONSULTA", d("2027-03-02 09:00")
      );

      expect(agendamento.ok).toBe(true);

      if (!agendamento.ok) return;

      const resultado = sistema.cancelarAtendimento(
        "tutor1",
        agendamento.valor.id
      );

      expect(resultado.ok).toBe(false);
    });

    test("não deve permitir cancelamento de atendimento inexistente", () => {
      const resultado = sistema.cancelarAtendimento(
        "tutor1",
        "atendimento-inexistente"
      );

      expect(resultado.ok).toBe(false);
    });

    test("não deve permitir cancelar duas vezes o mesmo atendimento", () => {
      const agendamento = agendar();

      expect(agendamento.ok).toBe(true);

      if (!agendamento.ok) return;

      const primeiro = sistema.cancelarAtendimento(
        "tutor1",
        agendamento.valor.id
      );

      const segundo = sistema.cancelarAtendimento(
        "tutor1",
        agendamento.valor.id
      );

      expect(primeiro.ok).toBe(true);
      expect(segundo.ok).toBe(false);
    });
  });

  // -------------------------------------------------------------------------
  // HU11 - Cancelamento pela recepção
  // -------------------------------------------------------------------------

  describe("Cancelamento pela recepção", () => {
    test("deve permitir cancelamento pela recepção independentemente da antecedência", () => {
      const agendamento = agendar(
        "tutor1", "rex", "CG1", "CONSULTA", d("2027-03-02 09:00")
      );

      expect(agendamento.ok).toBe(true);

      if (!agendamento.ok) return;

      agora = d("2027-03-02 08:30");

      const resultado = sistema.cancelarAtendimento(
        "recepcao",
        agendamento.valor.id
      );

      expect(resultado.ok).toBe(true);

      if (resultado.ok) {
        expect(resultado.valor.status).toBe("CANCELADO");
      }
    });

    test("deve permitir que a recepção cancele atendimento de qualquer animal", () => {
      const agendamento = agendar(
        "tutor2", "thor", "CG1", "CONSULTA", d("2027-03-02 09:00")
      );

      expect(agendamento.ok).toBe(true);

      if (!agendamento.ok) return;

      const resultado = sistema.cancelarAtendimento(
        "recepcao",
        agendamento.valor.id
      );

      expect(resultado.ok).toBe(true);
    });

    test("deve enviar notificação ao tutor quando a recepção cancelar um atendimento", () => {
      const agendamento = agendar(
        "tutor1", "rex", "CG1", "CONSULTA", d("2027-03-02 09:00")
      );

      expect(agendamento.ok).toBe(true);

      if (!agendamento.ok) return;

      sistema.cancelarAtendimento(
        "recepcao",
        agendamento.valor.id
      );

      expect(notificador.notificar).toHaveBeenCalledTimes(1);
      expect(notificador.notificar).toHaveBeenCalledWith(
        "carla@email.com",
        expect.any(String)
      );
    });

    test("não deve enviar notificação quando o próprio tutor cancelar seu atendimento", () => {
      const agendamento = agendar(
        "tutor1", "rex", "CG1", "CONSULTA", d("2027-03-02 09:00")
      );

      expect(agendamento.ok).toBe(true);

      if (!agendamento.ok) return;

      sistema.cancelarAtendimento(
        "tutor1",
        agendamento.valor.id
      );

      expect(notificador.notificar).not.toHaveBeenCalled();
    });

    test("deve notificar o tutor responsável pelo animal cancelado pela recepção", () => {
      const agendamento = agendar(
        "tutor2", "thor", "CG1", "CONSULTA", d("2027-03-02 09:00")
      );

      expect(agendamento.ok).toBe(true);

      if (!agendamento.ok) return;

      sistema.cancelarAtendimento(
        "recepcao",
        agendamento.valor.id
      );

      expect(notificador.notificar).toHaveBeenCalledWith(
        "diego@email.com",
        expect.any(String)
      );
    });
  });

  // -------------------------------------------------------------------------
  // HU12 - Visualização da agenda do veterinário
  // -------------------------------------------------------------------------

  describe("Visualização da agenda do veterinário", () => {
    test("deve listar somente os atendimentos do veterinário solicitado", () => {
      agendar(
        "tutor1", "rex", "CG1", "CONSULTA", d("2027-03-02 09:00")
      );

      agendar(
        "tutor2", "thor", "CG2", "CONSULTA", d("2027-03-02 10:00")
      );

      const agenda = sistema.listarAgenda(
        "CG1",
        d("2027-03-02 00:00")
      );

      expect(agenda).toHaveLength(1);
      expect(agenda.every(a => a.veterinarioId === "CG1")).toBe(true);
    });

    test("deve listar os atendimentos em ordem cronológica crescente", () => {
      agendar(
        "tutor1", "rex", "CG1", "CONSULTA", d("2027-03-02 11:00")
      );

      agendar(
        "tutor2", "thor", "CG1", "CONSULTA", d("2027-03-02 09:00")
      );

      agendar(
        "tutor1", "mimi", "CG1", "CONSULTA", d("2027-03-02 10:00")
      );

      const agenda = sistema.listarAgenda(
        "CG1",
        d("2027-03-02 00:00")
      );

      expect(agenda).toHaveLength(3);

      expect(agenda[0].inicio.getTime()).toBe(
        d("2027-03-02 09:00").getTime()
      );

      expect(agenda[1].inicio.getTime()).toBe(
        d("2027-03-02 10:00").getTime()
      );

      expect(agenda[2].inicio.getTime()).toBe(
        d("2027-03-02 11:00").getTime()
      );
    });

    test("não deve exibir atendimentos cancelados na agenda", () => {
      const agendamento = agendar(
        "tutor1", "rex", "CG1", "CONSULTA", d("2027-03-02 09:00")
      );

      expect(agendamento.ok).toBe(true);

      if (!agendamento.ok) return;

      sistema.cancelarAtendimento(
        "recepcao",
        agendamento.valor.id
      );

      const agenda = sistema.listarAgenda(
        "CG1",
        d("2027-03-02 00:00")
      );

      expect(agenda).toHaveLength(0);
    });

    test("deve listar somente atendimentos da data solicitada", () => {
      agendar(
        "tutor1", "rex", "CG1", "CONSULTA", d("2027-03-02 09:00")
      );

      agendar(
        "tutor2", "thor", "CG1", "CONSULTA", d("2027-03-03 09:00")
      );

      const agenda = sistema.listarAgenda(
        "CG1",
        d("2027-03-02 00:00")
      );

      expect(agenda).toHaveLength(1);

      expect(agenda.every(
        a => a.inicio.getDate() === 2 &&
             a.inicio.getMonth() === 2 &&
             a.inicio.getFullYear() === 2027
      )).toBe(true);
    });

    test("deve retornar agenda vazia quando não houver atendimentos na data", () => {
      const agenda = sistema.listarAgenda(
        "CG1",
        d("2027-03-02 00:00")
      );

      expect(agenda).toHaveLength(0);
    });

    test("não deve exibir atendimentos de outro veterinário na agenda consultada", () => {
      agendar(
        "tutor1", "rex", "CG1", "CONSULTA", d("2027-03-02 09:00")
      );

      agendar(
        "tutor2", "thor", "CG2", "CONSULTA", d("2027-03-02 10:00")
      );

      const agenda = sistema.listarAgenda(
        "CG2",
        d("2027-03-02 00:00")
      );

      expect(agenda).toHaveLength(1);
      expect(agenda[0].veterinarioId).toBe("CG2");
    });
  });

});
