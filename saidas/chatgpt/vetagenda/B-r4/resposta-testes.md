```ts
// arquivo: testes/sistema-vetagenda.test.ts
import { SistemaVetAgenda } from "../src/sistema-vetagenda";
import { Animal, Notificador, Usuario, Veterinario } from "../src/tipos";

// ---------------------------------------------------------------------------
// Preparação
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
  agora = d("2027-03-01 08:00"); // segunda-feira, 1º de março de 2027, 8h
  notificador = { notificar: jest.fn() }; // registra as notificações enviadas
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
  inicio = d("2027-03-02 10:00"),
) => sistema.agendarAtendimento(usuarioId, animalId, veterinarioId, tipo, inicio);

const agendarComSucesso = (
  usuarioId = "tutor1",
  animalId = "rex",
  veterinarioId = "CG1",
  tipo: "CONSULTA" | "VACINA" | "RETORNO" = "CONSULTA",
  inicio = d("2027-03-02 10:00"),
) => {
  const resultado = agendar(usuarioId, animalId, veterinarioId, tipo, inicio);
  expect(resultado.ok).toBe(true);

  if (!resultado.ok) {
    throw new Error("Não foi possível preparar o atendimento do teste.");
  }

  return resultado.valor;
};

const cancelar = (usuarioId: string, atendimentoId: string) =>
  sistema.cancelarAtendimento(usuarioId, atendimentoId);

const agendarDoisAtendimentos = () => {
  agendarComSucesso("tutor1", "rex", "CG1", "CONSULTA", d("2027-03-02 10:00"));
  agendarComSucesso("tutor1", "rex", "CG2", "CONSULTA", d("2027-03-03 10:00"));
};

// ---------------------------------------------------------------------------
// Testes
// ---------------------------------------------------------------------------

describe("VetAgenda", () => {
  // -------------------------------------------------------------------------
  // HU-01: Agendamento e autorização dos usuários
  // -------------------------------------------------------------------------

  describe("HU-01 - Agendamento de atendimentos", () => {
    test("permite que um tutor agende atendimento para seu próprio animal", () => {
      const resultado = agendar();

      expect(resultado.ok).toBe(true);
    });

    test("recusa que um tutor agende atendimento para animal de outro tutor", () => {
      const resultado = agendar("tutor1", "thor", "CG1", "CONSULTA", d("2027-03-02 10:00"));

      expect(resultado.ok).toBe(false);
    });

    test("permite que a recepção agende atendimento para animal de qualquer tutor", () => {
      const resultado = agendar("recepcao", "thor", "CG1", "CONSULTA", d("2027-03-02 10:00"));

      expect(resultado.ok).toBe(true);
    });

    test("recusa agendamento realizado por usuário inexistente", () => {
      const resultado = agendar(
        "usuario-inexistente",
        "rex",
        "CG1",
        "CONSULTA",
        d("2027-03-02 10:00"),
      );

      expect(resultado.ok).toBe(false);
    });

    test("recusa agendamento para animal inexistente", () => {
      const resultado = agendar(
        "tutor1",
        "animal-inexistente",
        "CG1",
        "CONSULTA",
        d("2027-03-02 10:00"),
      );

      expect(resultado.ok).toBe(false);
    });

    test("recusa agendamento com veterinário inexistente", () => {
      const resultado = agendar(
        "tutor1",
        "rex",
        "veterinario-inexistente",
        "CONSULTA",
        d("2027-03-02 10:00"),
      );

      expect(resultado.ok).toBe(false);
    });
  });

  // -------------------------------------------------------------------------
  // HU-02: Duração dos atendimentos
  // -------------------------------------------------------------------------

  describe("HU-02 - Duração dos atendimentos", () => {
    test.each([
      ["CONSULTA", 30],
      ["VACINA", 15],
      ["RETORNO", 20],
    ] as const)("define a duração de %s como %i minutos", (tipo, duracao) => {
      const inicio = d("2027-03-02 10:00");
      const resultado = agendar("tutor1", "rex", "CG1", tipo, inicio);

      expect(resultado.ok).toBe(true);

      if (resultado.ok) {
        expect(resultado.valor.inicio.getTime()).toBe(inicio.getTime());
        expect(resultado.valor.fim.getTime() - resultado.valor.inicio.getTime()).toBe(
          duracao * 60 * 1000,
        );
      }
    });
  });

  // -------------------------------------------------------------------------
  // HU-03: Restrições por especialidade e sábado
  // -------------------------------------------------------------------------

  describe("HU-03 - Restrições por especialidade", () => {
    test.each(["DERM", "ORTO"])("recusa vacina com veterinário especialista %s", (veterinarioId) => {
      const resultado = agendar(
        "tutor1",
        "rex",
        veterinarioId,
        "VACINA",
        d("2027-03-02 10:00"),
      );

      expect(resultado.ok).toBe(false);
    });

    test("permite vacina com clínico geral", () => {
      const resultado = agendar("tutor1", "rex", "CG1", "VACINA", d("2027-03-02 10:00"));

      expect(resultado.ok).toBe(true);
    });

    test.each(["DERM", "ORTO"])(
      "recusa atendimento com especialista %s no sábado",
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

    test("permite atendimento com clínico geral no sábado", () => {
      const resultado = agendar("tutor1", "rex", "CG1", "CONSULTA", d("2027-03-06 09:00"));

      expect(resultado.ok).toBe(true);
    });

    test.each(["DERM", "ORTO"])(
      "permite consulta com especialista %s de segunda a sexta",
      (veterinarioId) => {
        const resultado = agendar(
          "tutor1",
          "rex",
          veterinarioId,
          "CONSULTA",
          d("2027-03-02 10:00"),
        );

        expect(resultado.ok).toBe(true);
      },
    );
  });

  // -------------------------------------------------------------------------
  // HU-04: Antecedência mínima e limite de 60 dias
  // -------------------------------------------------------------------------

  describe("HU-04 - Antecedência dos agendamentos", () => {
    test("permite que o tutor agende exatamente duas horas antes", () => {
      agora = d("2027-03-01 08:00");

      const resultado = agendar("tutor1", "rex", "CG1", "CONSULTA", d("2027-03-01 10:00"));

      expect(resultado.ok).toBe(true);
    });

    test("recusa agendamento do tutor com menos de duas horas de antecedência", () => {
      agora = d("2027-03-01 08:00");

      const resultado = agendar("tutor1", "rex", "CG1", "CONSULTA", d("2027-03-01 09:59"));

      expect(resultado.ok).toBe(false);
    });

    test("permite que a recepção agende com apenas dez minutos de antecedência", () => {
      agora = d("2027-03-01 08:00");

      const resultado = agendar("recepcao", "rex", "CG1", "CONSULTA", d("2027-03-01 08:10"));

      expect(resultado.ok).toBe(true);
    });

    test("permite que a recepção agende para o momento atual", () => {
      agora = d("2027-03-01 08:00");

      const resultado = agendar("recepcao", "rex", "CG1", "CONSULTA", d("2027-03-01 08:00"));

      expect(resultado.ok).toBe(true);
    });

    test("recusa que a recepção agende para um horário que já passou", () => {
      agora = d("2027-03-01 08:00");

      const resultado = agendar("recepcao", "rex", "CG1", "CONSULTA", d("2027-03-01 07:59"));

      expect(resultado.ok).toBe(false);
    });

    test("permite agendamento do tutor exatamente 60 dias à frente", () => {
      agora = d("2027-03-01 08:00");

      const resultado = agendar("tutor1", "rex", "CG1", "CONSULTA", d("2027-04-30 08:00"));

      expect(resultado.ok).toBe(true);
    });

    test.each(["tutor1", "recepcao"])(
      "recusa agendamento de %s para mais de 60 dias à frente",
      (usuarioId) => {
        agora = d("2027-03-01 08:00");

        const resultado = agendar(usuarioId, "rex", "CG1", "CONSULTA", d("2027-04-30 08:01"));

        expect(resultado.ok).toBe(false);
      },
    );
  });

  // -------------------------------------------------------------------------
  // HU-05: Horário de funcionamento da clínica
  // -------------------------------------------------------------------------

  describe("HU-05 - Horário de funcionamento", () => {
    test("permite consulta de segunda a sexta às 8h", () => {
      const resultado = agendar("tutor1", "rex", "CG1", "CONSULTA", d("2027-03-02 08:00"));

      expect(resultado.ok).toBe(true);
    });

    test("recusa atendimento antes das 8h em dia útil", () => {
      const resultado = agendar("tutor1", "rex", "CG1", "CONSULTA", d("2027-03-02 07:59"));

      expect(resultado.ok).toBe(false);
    });

    test("permite consulta às 11h30, terminando exatamente ao meio-dia", () => {
      const resultado = agendar("tutor1", "rex", "CG1", "CONSULTA", d("2027-03-02 11:30"));

      expect(resultado.ok).toBe(true);
    });

    test("recusa consulta às 11h45 por invadir o horário de almoço", () => {
      const resultado = agendar("tutor1", "rex", "CG1", "CONSULTA", d("2027-03-02 11:45"));

      expect(resultado.ok).toBe(false);
    });

    test("recusa atendimento iniciado durante o horário de almoço", () => {
      const resultado = agendar("tutor1", "rex", "CG1", "CONSULTA", d("2027-03-02 12:00"));

      expect(resultado.ok).toBe(false);
    });

    test("recusa atendimento iniciado às 12h30", () => {
      const resultado = agendar("tutor1", "rex", "CG1", "CONSULTA", d("2027-03-02 12:30"));

      expect(resultado.ok).toBe(false);
    });

    test("permite consulta às 13h", () => {
      const resultado = agendar("tutor1", "rex", "CG1", "CONSULTA", d("2027-03-02 13:00"));

      expect(resultado.ok).toBe(true);
    });

    test("permite consulta às 17h30, terminando exatamente às 18h", () => {
      const resultado = agendar("tutor1", "rex", "CG1", "CONSULTA", d("2027-03-02 17:30"));

      expect(resultado.ok).toBe(true);
    });

    test("recusa consulta às 17h45 por ultrapassar o fechamento", () => {
      const resultado = agendar("tutor1", "rex", "CG1", "CONSULTA", d("2027-03-02 17:45"));

      expect(resultado.ok).toBe(false);
    });

    test("permite vacina às 17h45, terminando exatamente às 18h", () => {
      const resultado = agendar("tutor1", "rex", "CG1", "VACINA", d("2027-03-02 17:45"));

      expect(resultado.ok).toBe(true);
    });

    test("recusa atendimento iniciado depois das 18h", () => {
      const resultado = agendar("tutor1", "rex", "CG1", "CONSULTA", d("2027-03-02 18:01"));

      expect(resultado.ok).toBe(false);
    });

    test("permite consulta no sábado às 11h30 com clínico geral", () => {
      const resultado = agendar("tutor1", "rex", "CG1", "CONSULTA", d("2027-03-06 11:30"));

      expect(resultado.ok).toBe(true);
    });

    test("recusa consulta no sábado às 11h45 por ultrapassar o meio-dia", () => {
      const resultado = agendar("tutor1", "rex", "CG1", "CONSULTA", d("2027-03-06 11:45"));

      expect(resultado.ok).toBe(false);
    });

    test("recusa atendimento no sábado à tarde", () => {
      const resultado = agendar("tutor1", "rex", "CG1", "CONSULTA", d("2027-03-06 13:00"));

      expect(resultado.ok).toBe(false);
    });

    test("recusa atendimento no domingo", () => {
      const resultado = agendar("tutor1", "rex", "CG1", "CONSULTA", d("2027-03-07 09:00"));

      expect(resultado.ok).toBe(false);
    });
  });

  // -------------------------------------------------------------------------
  // HU-06: Conflitos de horários
  // -------------------------------------------------------------------------

  describe("HU-06 - Conflitos de horários", () => {
    test("recusa agendamento do mesmo veterinário com sobreposição no início do atendimento existente", () => {
      agendarComSucesso("tutor1", "rex", "CG1", "CONSULTA", d("2027-03-02 10:00"));

      const resultado = agendar("recepcao", "thor", "CG1", "CONSULTA", d("2027-03-02 10:15"));

      expect(resultado.ok).toBe(false);
    });

    test("recusa agendamento que começa antes e termina durante outro atendimento do veterinário", () => {
      agendarComSucesso("tutor1", "rex", "CG1", "CONSULTA", d("2027-03-02 10:00"));

      const resultado = agendar("recepcao", "thor", "CG1", "CONSULTA", d("2027-03-02 09:45"));

      expect(resultado.ok).toBe(false);
    });

    test("permite agendamento quando começa exatamente no horário de término do atendimento anterior", () => {
      agendarComSucesso("tutor1", "rex", "CG1", "CONSULTA", d("2027-03-02 10:00"));

      const resultado = agendar("recepcao", "thor", "CG1", "CONSULTA", d("2027-03-02 10:30"));

      expect(resultado.ok).toBe(true);
    });

    test("permite vacina que termina exatamente quando começa outro atendimento do veterinário", () => {
      agendarComSucesso("tutor1", "rex", "CG1", "CONSULTA", d("2027-03-02 10:00"));

      const resultado = agendar("recepcao", "thor", "CG1", "VACINA", d("2027-03-02 09:45"));

      expect(resultado.ok).toBe(true);
    });

    test("permite agendamentos simultâneos com veterinários diferentes", () => {
      agendarComSucesso("tutor1", "rex", "CG1", "CONSULTA", d("2027-03-02 10:00"));

      const resultado = agendar("recepcao", "thor", "CG2", "CONSULTA", d("2027-03-02 10:00"));

      expect(resultado.ok).toBe(true);
    });

    test("recusa agendamento simultâneo do mesmo animal com veterinários diferentes", () => {
      agendarComSucesso("tutor1", "rex", "CG1", "CONSULTA", d("2027-03-02 10:00"));

      const resultado = agendar("tutor1", "rex", "CG2", "CONSULTA", d("2027-03-02 10:15"));

      expect(resultado.ok).toBe(false);
    });

    test("permite agendamento do mesmo animal quando começa exatamente no término do anterior", () => {
      agendarComSucesso("tutor1", "rex", "CG1", "CONSULTA", d("2027-03-02 10:00"));

      const resultado = agendar("tutor1", "rex", "CG2", "CONSULTA", d("2027-03-02 10:30"));

      expect(resultado.ok).toBe(true);
    });

    test("permite reutilizar o horário de um veterinário após o cancelamento do atendimento anterior", () => {
      const atendimento = agendarComSucesso(
        "tutor1",
        "rex",
        "CG1",
        "CONSULTA",
        d("2027-03-02 10:00"),
      );

      const cancelamento = cancelar("tutor1", atendimento.id);
      expect(cancelamento.ok).toBe(true);

      const resultado = agendar("recepcao", "thor", "CG1", "CONSULTA", d("2027-03-02 10:00"));

      expect(resultado.ok).toBe(true);
    });
  });

  // -------------------------------------------------------------------------
  // HU-07: Limite de dois atendimentos futuros por animal
  // -------------------------------------------------------------------------

  describe("HU-07 - Limite de atendimentos futuros por animal", () => {
    test("recusa terceiro atendimento futuro solicitado pelo tutor", () => {
      agendarDoisAtendimentos();

      const resultado = agendar("tutor1", "rex", "CG1", "CONSULTA", d("2027-03-04 10:00"));

      expect(resultado.ok).toBe(false);
    });

    test("recusa terceiro atendimento futuro solicitado pela recepção", () => {
      agendarDoisAtendimentos();

      const resultado = agendar("recepcao", "rex", "CG1", "CONSULTA", d("2027-03-04 10:00"));

      expect(resultado.ok).toBe(false);
    });

    test("permite que o tutor agende para outro animal mesmo quando seu primeiro animal já possui dois atendimentos futuros", () => {
      agendarDoisAtendimentos();

      const resultado = agendar("tutor1", "mimi", "CG1", "CONSULTA", d("2027-03-04 10:00"));

      expect(resultado.ok).toBe(true);
    });

    test("permite novo agendamento após o cancelamento de um dos dois atendimentos futuros", () => {
      const primeiro = agendarComSucesso(
        "tutor1",
        "rex",
        "CG1",
        "CONSULTA",
        d("2027-03-02 10:00"),
      );
      agendarComSucesso("tutor1", "rex", "CG2", "CONSULTA", d("2027-03-03 10:00"));

      const cancelamento = cancelar("tutor1", primeiro.id);
      expect(cancelamento.ok).toBe(true);

      const resultado = agendar("tutor1", "rex", "CG1", "CONSULTA", d("2027-03-04 10:00"));

      expect(resultado.ok).toBe(true);
    });

    test("não conta atendimento que já começou como atendimento futuro para o limite", () => {
      agendarComSucesso("tutor1", "rex", "CG1", "CONSULTA", d("2027-03-02 09:00"));
      agendarComSucesso("tutor1", "rex", "CG2", "CONSULTA", d("2027-03-02 10:00"));

      agora = d("2027-03-02 10:15");

      const resultado = agendar("tutor1", "rex", "CG1", "CONSULTA", d("2027-03-02 11:00"));

      expect(resultado.ok).toBe(true);
    });
  });

  // -------------------------------------------------------------------------
  // HU-08: Cancelamento de atendimentos
  // -------------------------------------------------------------------------

  describe("HU-08 - Cancelamento de atendimentos", () => {
    test("permite que o tutor cancele atendimento exatamente 24 horas antes", () => {
      const atendimento = agendarComSucesso(
        "tutor1",
        "rex",
        "CG1",
        "CONSULTA",
        d("2027-03-02 08:00"),
      );

      agora = d("2027-03-01 08:00");

      const resultado = cancelar("tutor1", atendimento.id);

      expect(resultado.ok).toBe(true);

      if (resultado.ok) {
        expect(resultado.valor.status).toBe("CANCELADO");
      }
    });

    test("recusa cancelamento pelo tutor com menos de 24 horas de antecedência", () => {
      const atendimento = agendarComSucesso(
        "tutor1",
        "rex",
        "CG1",
        "CONSULTA",
        d("2027-03-02 08:00"),
      );

      agora = d("2027-03-01 08:01");

      const resultado = cancelar("tutor1", atendimento.id);

      expect(resultado.ok).toBe(false);
    });

    test("recusa que um tutor cancele atendimento de animal pertencente a outro tutor", () => {
      const atendimento = agendarComSucesso(
        "recepcao",
        "thor",
        "CG1",
        "CONSULTA",
        d("2027-03-02 10:00"),
      );

      const resultado = cancelar("tutor1", atendimento.id);

      expect(resultado.ok).toBe(false);
    });

    test("permite que o tutor cancele atendimento marcado pela recepção com mais de 24 horas de antecedência", () => {
      const atendimento = agendarComSucesso(
        "recepcao",
        "rex",
        "CG1",
        "CONSULTA",
        d("2027-03-03 10:00"),
      );

      agora = d("2027-03-01 08:00");

      const resultado = cancelar("tutor1", atendimento.id);

      expect(resultado.ok).toBe(true);
    });

    test("permite que a recepção cancele atendimento com menos de 24 horas de antecedência", () => {
      const atendimento = agendarComSucesso(
        "tutor1",
        "rex",
        "CG1",
        "CONSULTA",
        d("2027-03-02 08:00"),
      );

      agora = d("2027-03-02 07:00");

      const resultado = cancelar("recepcao", atendimento.id);

      expect(resultado.ok).toBe(true);

      if (resultado.ok) {
        expect(resultado.valor.status).toBe("CANCELADO");
      }
    });

    test("permite que a recepção cancele atendimento de qualquer tutor", () => {
      const atendimento = agendarComSucesso(
        "tutor2",
        "thor",
        "CG1",
        "CONSULTA",
        d("2027-03-02 10:00"),
      );

      agora = d("2027-03-02 10:00");

      const resultado = cancelar("recepcao", atendimento.id);

      expect(resultado.ok).toBe(true);
    });

    test("recusa cancelamento de atendimento inexistente", () => {
      const resultado = cancelar("recepcao", "atendimento-inexistente");

      expect(resultado.ok).toBe(false);
    });

    test("recusa cancelamento por usuário inexistente", () => {
      const atendimento = agendarComSucesso();

      const resultado = cancelar("usuario-inexistente", atendimento.id);

      expect(resultado.ok).toBe(false);
    });
  });

  // -------------------------------------------------------------------------
  // HU-09: Notificações de cancelamento
  // -------------------------------------------------------------------------

  describe("HU-09 - Notificações de cancelamento", () => {
    test("notifica o e-mail do tutor quando a recepção cancela seu atendimento", () => {
      const atendimento = agendarComSucesso(
        "tutor1",
        "rex",
        "CG1",
        "CONSULTA",
        d("2027-03-02 10:00"),
      );

      const resultado = cancelar("recepcao", atendimento.id);

      expect(resultado.ok).toBe(true);
      expect(notificador.notificar).toHaveBeenCalled();
      expect(notificador.notificar).toHaveBeenCalledWith("carla@email.com", expect.any(String));
    });

    test("não envia notificação quando o próprio tutor cancela seu atendimento", () => {
      const atendimento = agendarComSucesso(
        "tutor1",
        "rex",
        "CG1",
        "CONSULTA",
        d("2027-03-03 10:00"),
      );

      const resultado = cancelar("tutor1", atendimento.id);

      expect(resultado.ok).toBe(true);
      expect(notificador.notificar).not.toHaveBeenCalled();
    });

    test("não envia notificação quando o cancelamento é recusado", () => {
      const atendimento = agendarComSucesso(
        "tutor1",
        "rex",
        "CG1",
        "CONSULTA",
        d("2027-03-02 08:00"),
      );

      agora = d("2027-03-02 07:00");

      const resultado = cancelar("tutor1", atendimento.id);

      expect(resultado.ok).toBe(false);
      expect(notificador.notificar).not.toHaveBeenCalled();
    });

    test("notifica o tutor correto quando a recepção cancela atendimento de outro tutor", () => {
      const atendimento = agendarComSucesso(
        "tutor2",
        "thor",
        "CG1",
        "CONSULTA",
        d("2027-03-02 10:00"),
      );

      const resultado = cancelar("recepcao", atendimento.id);

      expect(resultado.ok).toBe(true);
      expect(notificador.notificar).toHaveBeenCalledWith("diego@email.com", expect.any(String));
    });
  });

  // -------------------------------------------------------------------------
  // HU-10: Consulta da agenda
  // -------------------------------------------------------------------------

  describe("HU-10 - Consulta da agenda", () => {
    test("retorna os atendimentos do veterinário em ordem crescente de horário", () => {
      const atendimentoTarde = agendarComSucesso(
        "tutor1",
        "rex",
        "CG1",
        "CONSULTA",
        d("2027-03-02 15:00"),
      );
      const atendimentoManha = agendarComSucesso(
        "tutor1",
        "mimi",
        "CG1",
        "CONSULTA",
        d("2027-03-02 09:00"),
      );
      const atendimentoMeioDia = agendarComSucesso(
        "tutor2",
        "thor",
        "CG1",
        "CONSULTA",
        d("2027-03-02 11:00"),
      );

      const agenda = sistema.listarAgenda("CG1", d("2027-03-02 00:00"));

      expect(agenda.map((a) => a.id)).toEqual([
        atendimentoManha.id,
        atendimentoMeioDia.id,
        atendimentoTarde.id,
      ]);
    });

    test("não retorna atendimentos cancelados na agenda", () => {
      const atendimento = agendarComSucesso(
        "tutor1",
        "rex",
        "CG1",
        "CONSULTA",
        d("2027-03-02 10:00"),
      );

      const cancelamento = cancelar("recepcao", atendimento.id);
      expect(cancelamento.ok).toBe(true);

      const agenda = sistema.listarAgenda("CG1", d("2027-03-02 00:00"));

      expect(agenda.some((a) => a.id === atendimento.id)).toBe(false);
    });

    test("não retorna atendimentos de outros veterinários", () => {
      const atendimentoCG1 = agendarComSucesso(
        "tutor1",
        "rex",
        "CG1",
        "CONSULTA",
        d("2027-03-02 10:00"),
      );
      agendarComSucesso("tutor2", "thor", "CG2", "CONSULTA", d("2027-03-02 11:00"));

      const agenda = sistema.listarAgenda("CG1", d("2027-03-02 00:00"));

      expect(agenda.map((a) => a.id)).toContain(atendimentoCG1.id);
      expect(agenda).toHaveLength(1);
      expect(agenda.every((a) => a.veterinarioId === "CG1")).toBe(true);
    });

    test("não retorna atendimentos de outros dias", () => {
      const atendimentoHoje = agendarComSucesso(
        "tutor1",
        "rex",
        "CG1",
        "CONSULTA",
        d("2027-03-02 10:00"),
      );
      agendarComSucesso("tutor1", "mimi", "CG1", "CONSULTA", d("2027-03-03 10:00"));

      const agenda = sistema.listarAgenda("CG1", d("2027-03-02 00:00"));

      expect(agenda.map((a) => a.id)).toEqual([atendimentoHoje.id]);
    });

    test("retorna agenda vazia quando não existem atendimentos para o veterinário na data", () => {
      const agenda = sistema.listarAgenda("CG1", d("2027-03-02 00:00"));

      expect(agenda).toEqual([]);
    });

    test("não mistura atendimentos de datas diferentes mesmo quando pertencem ao mesmo veterinário", () => {
      const atendimentoDia1 = agendarComSucesso(
        "tutor1",
        "rex",
        "CG1",
        "CONSULTA",
        d("2027-03-02 10:00"),
      );
      const atendimentoDia2 = agendarComSucesso(
        "tutor1",
        "mimi",
        "CG1",
        "CONSULTA",
        d("2027-03-03 10:00"),
      );

      const agendaDia1 = sistema.listarAgenda("CG1", d("2027-03-02 00:00"));
      const agendaDia2 = sistema.listarAgenda("CG1", d("2027-03-03 00:00"));

      expect(agendaDia1.map((a) => a.id)).toEqual([atendimentoDia1.id]);
      expect(agendaDia2.map((a) => a.id)).toEqual([atendimentoDia2.id]);
    });
  });
});
```