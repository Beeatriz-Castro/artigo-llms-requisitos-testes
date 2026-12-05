// arquivo: testes/sistema-vetagenda.test.ts
import { SistemaVetAgenda } from "../src/sistema-vetagenda";
import {
  Animal,
  Atendimento,
  Notificador,
  Usuario,
  Veterinario,
} from "../src/tipos";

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
  agora = d("2027-03-01 08:00"); // segunda-feira, 1º de março de 2027, 8h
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

function agendar(
  usuarioId = "tutor1",
  animalId = "rex",
  veterinarioId = "CG1",
  tipo: "CONSULTA" | "VACINA" | "RETORNO" = "CONSULTA",
  inicio = d("2027-03-03 10:00"),
): Atendimento {
  const resultado = sistema.agendarAtendimento(
    usuarioId,
    animalId,
    veterinarioId,
    tipo,
    inicio,
  );

  expect(resultado.ok).toBe(true);

  if (!resultado.ok) {
    throw new Error("Falha inesperada ao preparar atendimento.");
  }

  return resultado.valor;
}

// ---------------------------------------------------------------------------
// Testes
// ---------------------------------------------------------------------------

describe("VetAgenda", () => {
  // -------------------------------------------------------------------------
  // HU-01 - Agendamento por tutores e recepção
  // -------------------------------------------------------------------------

  describe("HU-01 - Agendamento de atendimentos", () => {
    test("permite que um tutor agende para seu próprio animal", () => {
      const resultado = sistema.agendarAtendimento(
        "tutor1",
        "rex",
        "CG1",
        "CONSULTA",
        d("2027-03-03 10:00"),
      );

      expect(resultado.ok).toBe(true);
    });

    test("permite que um tutor agende para qualquer um de seus próprios animais", () => {
      const resultado = sistema.agendarAtendimento(
        "tutor1",
        "mimi",
        "CG1",
        "CONSULTA",
        d("2027-03-03 10:00"),
      );

      expect(resultado.ok).toBe(true);
    });

    test("recusa que um tutor agende para animal de outro tutor", () => {
      const resultado = sistema.agendarAtendimento(
        "tutor1",
        "thor",
        "CG1",
        "CONSULTA",
        d("2027-03-03 10:00"),
      );

      expect(resultado.ok).toBe(false);
    });

    test("permite que a recepção agende para animal de outro tutor", () => {
      const resultado = sistema.agendarAtendimento(
        "recepcao",
        "thor",
        "CG1",
        "CONSULTA",
        d("2027-03-03 10:00"),
      );

      expect(resultado.ok).toBe(true);
    });

    test("recusa usuário inexistente", () => {
      const resultado = sistema.agendarAtendimento(
        "usuario-inexistente",
        "rex",
        "CG1",
        "CONSULTA",
        d("2027-03-03 10:00"),
      );

      expect(resultado.ok).toBe(false);
    });

    test("recusa animal inexistente", () => {
      const resultado = sistema.agendarAtendimento(
        "tutor1",
        "animal-inexistente",
        "CG1",
        "CONSULTA",
        d("2027-03-03 10:00"),
      );

      expect(resultado.ok).toBe(false);
    });

    test("recusa veterinário inexistente", () => {
      const resultado = sistema.agendarAtendimento(
        "tutor1",
        "rex",
        "veterinario-inexistente",
        "CONSULTA",
        d("2027-03-03 10:00"),
      );

      expect(resultado.ok).toBe(false);
    });
  });

  // -------------------------------------------------------------------------
  // HU-02 - Duração dos atendimentos
  // -------------------------------------------------------------------------

  describe("HU-02 - Duração por tipo de atendimento", () => {
    test("consulta tem duração de 30 minutos", () => {
      const atendimento = agendar(
        "tutor1",
        "rex",
        "CG1",
        "CONSULTA",
      );

      expect(atendimento.fim.getTime() - atendimento.inicio.getTime())
        .toBe(30 * 60 * 1000);
    });

    test("vacina tem duração de 15 minutos", () => {
      const atendimento = agendar(
        "tutor1",
        "rex",
        "CG1",
        "VACINA",
      );

      expect(atendimento.fim.getTime() - atendimento.inicio.getTime())
        .toBe(15 * 60 * 1000);
    });

    test("retorno tem duração de 20 minutos", () => {
      const atendimento = agendar(
        "tutor1",
        "rex",
        "CG1",
        "RETORNO",
      );

      expect(atendimento.fim.getTime() - atendimento.inicio.getTime())
        .toBe(20 * 60 * 1000);
    });

    test("o atendimento criado possui status AGENDADO", () => {
      const atendimento = agendar();

      expect(atendimento.status).toBe("AGENDADO");
    });
  });

  // -------------------------------------------------------------------------
  // HU-03 - Regras de especialidade e sábado
  // -------------------------------------------------------------------------

  describe("HU-03 - Regras de especialidade", () => {
    test.each(["DERM", "ORTO"])(
      "recusa vacina com veterinário especialista %s",
      (veterinarioId) => {
        const resultado = sistema.agendarAtendimento(
          "tutor1",
          "rex",
          veterinarioId,
          "VACINA",
          d("2027-03-03 10:00"),
        );

        expect(resultado.ok).toBe(false);
      },
    );

    test("permite vacina com clínico geral", () => {
      const resultado = sistema.agendarAtendimento(
        "tutor1",
        "rex",
        "CG1",
        "VACINA",
        d("2027-03-03 10:00"),
      );

      expect(resultado.ok).toBe(true);
    });

    test.each(["DERM", "ORTO"])(
      "recusa atendimento com especialista no sábado: %s",
      (veterinarioId) => {
        const resultado = sistema.agendarAtendimento(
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
      const resultado = sistema.agendarAtendimento(
        "tutor1",
        "rex",
        "CG1",
        "CONSULTA",
        d("2027-03-06 09:00"),
      );

      expect(resultado.ok).toBe(true);
    });

    test("permite consulta com especialista em dia de semana", () => {
      const resultado = sistema.agendarAtendimento(
        "tutor1",
        "rex",
        "DERM",
        "CONSULTA",
        d("2027-03-03 10:00"),
      );

      expect(resultado.ok).toBe(true);
    });

    test("permite retorno com especialista em dia de semana", () => {
      const resultado = sistema.agendarAtendimento(
        "tutor1",
        "rex",
        "ORTO",
        "RETORNO",
        d("2027-03-03 10:00"),
      );

      expect(resultado.ok).toBe(true);
    });
  });

  // -------------------------------------------------------------------------
  // HU-04 - Antecedência mínima e limite de 60 dias
  // -------------------------------------------------------------------------

  describe("HU-04 - Regras de antecedência", () => {
    test.skip("aceita agendamento de tutor com exatamente duas horas de antecedência", () => {
      agora = d("2027-03-02 10:00");

      const resultado = sistema.agendarAtendimento(
        "tutor1",
        "rex",
        "CG1",
        "CONSULTA",
        d("2027-03-02 12:00"),
      );

      expect(resultado.ok).toBe(true);
    });

    test("recusa agendamento de tutor com menos de duas horas de antecedência", () => {
      agora = d("2027-03-02 10:00");

      const resultado = sistema.agendarAtendimento(
        "tutor1",
        "rex",
        "CG1",
        "CONSULTA",
        d("2027-03-02 11:59"),
      );

      expect(resultado.ok).toBe(false);
    });

    test("permite que a recepção agende com dez minutos de antecedência", () => {
      agora = d("2027-03-02 10:00");

      const resultado = sistema.agendarAtendimento(
        "recepcao",
        "rex",
        "CG1",
        "CONSULTA",
        d("2027-03-02 10:10"),
      );

      expect(resultado.ok).toBe(true);
    });

    test("permite que a recepção agende para o momento atual", () => {
      agora = d("2027-03-02 10:00");

      const resultado = sistema.agendarAtendimento(
        "recepcao",
        "rex",
        "CG1",
        "CONSULTA",
        d("2027-03-02 10:00"),
      );

      expect(resultado.ok).toBe(true);
    });

    test("recusa que a recepção agende para um horário passado", () => {
      agora = d("2027-03-02 10:00");

      const resultado = sistema.agendarAtendimento(
        "recepcao",
        "rex",
        "CG1",
        "CONSULTA",
        d("2027-03-02 09:59"),
      );

      expect(resultado.ok).toBe(false);
    });

    test("aceita agendamento de tutor exatamente 60 dias à frente", () => {
      agora = d("2027-03-01 08:00");

      const resultado = sistema.agendarAtendimento(
        "tutor1",
        "rex",
        "CG1",
        "CONSULTA",
        d("2027-04-30 08:00"),
      );

      expect(resultado.ok).toBe(true);
    });

    test("recusa agendamento de tutor com mais de 60 dias de antecedência", () => {
      agora = d("2027-03-01 08:00");

      const resultado = sistema.agendarAtendimento(
        "tutor1",
        "rex",
        "CG1",
        "CONSULTA",
        d("2027-04-30 08:01"),
      );

      expect(resultado.ok).toBe(false);
    });

    test("recusa agendamento da recepção com mais de 60 dias de antecedência", () => {
      agora = d("2027-03-01 08:00");

      const resultado = sistema.agendarAtendimento(
        "recepcao",
        "rex",
        "CG1",
        "CONSULTA",
        d("2027-04-30 08:01"),
      );

      expect(resultado.ok).toBe(false);
    });
  });

  // -------------------------------------------------------------------------
  // HU-05 - Horário de funcionamento
  // -------------------------------------------------------------------------

  describe("HU-05 - Horário de funcionamento da clínica", () => {
    test("permite consulta às 8h em dia de semana", () => {
      const resultado = sistema.agendarAtendimento(
        "tutor1",
        "rex",
        "CG1",
        "CONSULTA",
        d("2027-03-03 08:00"),
      );

      expect(resultado.ok).toBe(true);
    });

    test("recusa atendimento antes das 8h em dia de semana", () => {
      const resultado = sistema.agendarAtendimento(
        "tutor1",
        "rex",
        "CG1",
        "CONSULTA",
        d("2027-03-03 07:59"),
      );

      expect(resultado.ok).toBe(false);
    });

    test("permite consulta às 11h30, terminando exatamente ao meio-dia", () => {
      const resultado = sistema.agendarAtendimento(
        "tutor1",
        "rex",
        "CG1",
        "CONSULTA",
        d("2027-03-03 11:30"),
      );

      expect(resultado.ok).toBe(true);
    });

    test("recusa consulta às 11h45 que invade o horário de almoço", () => {
      const resultado = sistema.agendarAtendimento(
        "tutor1",
        "rex",
        "CG1",
        "CONSULTA",
        d("2027-03-03 11:45"),
      );

      expect(resultado.ok).toBe(false);
    });

    test("recusa atendimento iniciado durante o horário de almoço", () => {
      const resultado = sistema.agendarAtendimento(
        "tutor1",
        "rex",
        "CG1",
        "CONSULTA",
        d("2027-03-03 12:00"),
      );

      expect(resultado.ok).toBe(false);
    });

    test("recusa atendimento iniciado às 12h30", () => {
      const resultado = sistema.agendarAtendimento(
        "tutor1",
        "rex",
        "CG1",
        "VACINA",
        d("2027-03-03 12:30"),
      );

      expect(resultado.ok).toBe(false);
    });

    test("permite consulta às 13h", () => {
      const resultado = sistema.agendarAtendimento(
        "tutor1",
        "rex",
        "CG1",
        "CONSULTA",
        d("2027-03-03 13:00"),
      );

      expect(resultado.ok).toBe(true);
    });

    test("permite consulta às 17h30, terminando exatamente às 18h", () => {
      const resultado = sistema.agendarAtendimento(
        "tutor1",
        "rex",
        "CG1",
        "CONSULTA",
        d("2027-03-03 17:30"),
      );

      expect(resultado.ok).toBe(true);
    });

    test("recusa consulta às 17h45 que ultrapassa o horário de funcionamento", () => {
      const resultado = sistema.agendarAtendimento(
        "tutor1",
        "rex",
        "CG1",
        "CONSULTA",
        d("2027-03-03 17:45"),
      );

      expect(resultado.ok).toBe(false);
    });

    test("permite vacina às 17h45, terminando exatamente às 18h", () => {
      const resultado = sistema.agendarAtendimento(
        "tutor1",
        "rex",
        "CG1",
        "VACINA",
        d("2027-03-03 17:45"),
      );

      expect(resultado.ok).toBe(true);
    });

    test("recusa atendimento iniciado depois das 18h", () => {
      const resultado = sistema.agendarAtendimento(
        "tutor1",
        "rex",
        "CG1",
        "VACINA",
        d("2027-03-03 18:01"),
      );

      expect(resultado.ok).toBe(false);
    });

    test("permite consulta no sábado às 11h30", () => {
      const resultado = sistema.agendarAtendimento(
        "tutor1",
        "rex",
        "CG1",
        "CONSULTA",
        d("2027-03-06 11:30"),
      );

      expect(resultado.ok).toBe(true);
    });

    test("recusa consulta no sábado às 11h45", () => {
      const resultado = sistema.agendarAtendimento(
        "tutor1",
        "rex",
        "CG1",
        "CONSULTA",
        d("2027-03-06 11:45"),
      );

      expect(resultado.ok).toBe(false);
    });

    test("recusa atendimento no sábado à tarde", () => {
      const resultado = sistema.agendarAtendimento(
        "tutor1",
        "rex",
        "CG1",
        "VACINA",
        d("2027-03-06 13:00"),
      );

      expect(resultado.ok).toBe(false);
    });

    test("recusa atendimento no domingo", () => {
      const resultado = sistema.agendarAtendimento(
        "tutor1",
        "rex",
        "CG1",
        "CONSULTA",
        d("2027-03-07 10:00"),
      );

      expect(resultado.ok).toBe(false);
    });
  });

  // -------------------------------------------------------------------------
  // HU-06 - Conflitos de horários
  // -------------------------------------------------------------------------

  describe("HU-06 - Conflitos de horários de veterinários e animais", () => {
    test("recusa sobreposição parcial com atendimento existente do mesmo veterinário", () => {
      agendar("tutor1", "rex", "CG1", "CONSULTA", d("2027-03-03 10:00"));

      const resultado = sistema.agendarAtendimento(
        "tutor2",
        "thor",
        "CG1",
        "CONSULTA",
        d("2027-03-03 10:15"),
      );

      expect(resultado.ok).toBe(false);
    });

    test("recusa atendimento que começa antes e termina durante outro atendimento do mesmo veterinário", () => {
      agendar("tutor1", "rex", "CG1", "CONSULTA", d("2027-03-03 10:00"));

      const resultado = sistema.agendarAtendimento(
        "tutor2",
        "thor",
        "CG1",
        "CONSULTA",
        d("2027-03-03 09:45"),
      );

      expect(resultado.ok).toBe(false);
    });

    test("permite atendimento que começa exatamente quando o anterior termina", () => {
      agendar("tutor1", "rex", "CG1", "CONSULTA", d("2027-03-03 10:00"));

      const resultado = sistema.agendarAtendimento(
        "tutor2",
        "thor",
        "CG1",
        "CONSULTA",
        d("2027-03-03 10:30"),
      );

      expect(resultado.ok).toBe(true);
    });

    test("permite atendimento que termina exatamente quando o anterior começa", () => {
      agendar("tutor1", "rex", "CG1", "CONSULTA", d("2027-03-03 10:00"));

      const resultado = sistema.agendarAtendimento(
        "tutor2",
        "thor",
        "CG1",
        "VACINA",
        d("2027-03-03 09:45"),
      );

      expect(resultado.ok).toBe(true);
    });

    test("permite atendimentos simultâneos com veterinários diferentes e animais diferentes", () => {
      agendar("tutor1", "rex", "CG1", "CONSULTA", d("2027-03-03 10:00"));

      const resultado = sistema.agendarAtendimento(
        "tutor2",
        "thor",
        "CG2",
        "CONSULTA",
        d("2027-03-03 10:00"),
      );

      expect(resultado.ok).toBe(true);
    });

    test("recusa sobreposição de horários para o mesmo animal com veterinários diferentes", () => {
      agendar("tutor1", "rex", "CG1", "CONSULTA", d("2027-03-03 10:00"));

      const resultado = sistema.agendarAtendimento(
        "tutor1",
        "rex",
        "CG2",
        "CONSULTA",
        d("2027-03-03 10:15"),
      );

      expect(resultado.ok).toBe(false);
    });

    test("permite atendimento do mesmo animal quando começa exatamente ao término do anterior", () => {
      agendar("tutor1", "rex", "CG1", "CONSULTA", d("2027-03-03 10:00"));

      const resultado = sistema.agendarAtendimento(
        "tutor1",
        "rex",
        "CG2",
        "CONSULTA",
        d("2027-03-03 10:30"),
      );

      expect(resultado.ok).toBe(true);
    });

    test("libera o horário do veterinário após cancelamento do atendimento", () => {
      const atendimento = agendar(
        "tutor1",
        "rex",
        "CG1",
        "CONSULTA",
        d("2027-03-03 10:00"),
      );

      const cancelamento = sistema.cancelarAtendimento(
        "recepcao",
        atendimento.id,
      );

      expect(cancelamento.ok).toBe(true);

      const resultado = sistema.agendarAtendimento(
        "tutor2",
        "thor",
        "CG1",
        "CONSULTA",
        d("2027-03-03 10:00"),
      );

      expect(resultado.ok).toBe(true);
    });
  });

  // -------------------------------------------------------------------------
  // HU-07 - Limite de dois atendimentos futuros por animal
  // -------------------------------------------------------------------------

  describe("HU-07 - Limite de atendimentos futuros por animal", () => {
    function criarDoisAtendimentosParaRex() {
      agendar("tutor1", "rex", "CG1", "CONSULTA", d("2027-03-03 09:00"));
      agendar("recepcao", "rex", "CG2", "CONSULTA", d("2027-03-04 10:00"));
    }

    test("recusa terceiro atendimento futuro solicitado pelo tutor", () => {
      criarDoisAtendimentosParaRex();

      const resultado = sistema.agendarAtendimento(
        "tutor1",
        "rex",
        "CG1",
        "CONSULTA",
        d("2027-03-05 10:00"),
      );

      expect(resultado.ok).toBe(false);
    });

    test("recusa terceiro atendimento futuro solicitado pela recepção", () => {
      criarDoisAtendimentosParaRex();

      const resultado = sistema.agendarAtendimento(
        "recepcao",
        "rex",
        "CG1",
        "CONSULTA",
        d("2027-03-05 10:00"),
      );

      expect(resultado.ok).toBe(false);
    });

    test("permite agendamento para outro animal do mesmo tutor quando o primeiro já possui dois atendimentos", () => {
      criarDoisAtendimentosParaRex();

      const resultado = sistema.agendarAtendimento(
        "tutor1",
        "mimi",
        "CG1",
        "CONSULTA",
        d("2027-03-05 10:00"),
      );

      expect(resultado.ok).toBe(true);
    });

    test("permite novo agendamento após cancelar um dos dois atendimentos futuros", () => {
      criarDoisAtendimentosParaRex();

      const agenda = sistema.listarAgenda(
        "CG1",
        d("2027-03-03 00:00"),
      );

      expect(agenda).toHaveLength(1);

      const cancelamento = sistema.cancelarAtendimento(
        "recepcao",
        agenda[0].id,
      );

      expect(cancelamento.ok).toBe(true);

      const resultado = sistema.agendarAtendimento(
        "tutor1",
        "rex",
        "CG1",
        "CONSULTA",
        d("2027-03-05 10:00"),
      );

      expect(resultado.ok).toBe(true);
    });

    test.skip("permite novo agendamento quando um dos dois atendimentos já começou", () => {
      agora = d("2027-03-03 09:30");

      agendar("tutor1", "rex", "CG1", "CONSULTA", d("2027-03-03 09:00"));
      agendar("recepcao", "rex", "CG2", "CONSULTA", d("2027-03-04 10:00"));

      const resultado = sistema.agendarAtendimento(
        "tutor1",
        "rex",
        "CG1",
        "CONSULTA",
        d("2027-03-05 10:00"),
      );

      expect(resultado.ok).toBe(true);
    });
  });

  // -------------------------------------------------------------------------
  // HU-08 - Cancelamento de atendimentos
  // -------------------------------------------------------------------------

  describe("HU-08 - Cancelamento de atendimentos", () => {
    test("permite cancelamento pelo tutor exatamente 24 horas antes do início", () => {
      const atendimento = agendar();

      agora = d("2027-03-02 10:00");

      const resultado = sistema.cancelarAtendimento(
        "tutor1",
        atendimento.id,
      );

      expect(resultado.ok).toBe(true);
    });

    test("recusa cancelamento pelo tutor com menos de 24 horas de antecedência", () => {
      const atendimento = agendar();

      agora = d("2027-03-02 10:01");

      const resultado = sistema.cancelarAtendimento(
        "tutor1",
        atendimento.id,
      );

      expect(resultado.ok).toBe(false);
    });

    test("recusa cancelamento por tutor que não é dono do animal", () => {
      const atendimento = agendar();

      const resultado = sistema.cancelarAtendimento(
        "tutor2",
        atendimento.id,
      );

      expect(resultado.ok).toBe(false);
    });

    test("permite que o tutor cancele atendimento agendado pela recepção com mais de 24 horas de antecedência", () => {
      const resultadoAgendamento = sistema.agendarAtendimento(
        "recepcao",
        "rex",
        "CG1",
        "CONSULTA",
        d("2027-03-05 10:00"),
      );

      expect(resultadoAgendamento.ok).toBe(true);

      if (!resultadoAgendamento.ok) {
        throw new Error("Falha inesperada ao preparar atendimento.");
      }

      const resultado = sistema.cancelarAtendimento(
        "tutor1",
        resultadoAgendamento.valor.id,
      );

      expect(resultado.ok).toBe(true);
    });

    test("permite que a recepção cancele atendimento com menos de 24 horas de antecedência", () => {
      const atendimento = agendar();

      agora = d("2027-03-02 10:01");

      const resultado = sistema.cancelarAtendimento(
        "recepcao",
        atendimento.id,
      );

      expect(resultado.ok).toBe(true);
    });

    test("permite que a recepção cancele atendimento a qualquer momento", () => {
      const atendimento = agendar();

      agora = d("2027-03-03 10:30");

      const resultado = sistema.cancelarAtendimento(
        "recepcao",
        atendimento.id,
      );

      expect(resultado.ok).toBe(true);
    });

    test("recusa cancelamento de atendimento inexistente", () => {
      const resultado = sistema.cancelarAtendimento(
        "recepcao",
        "atendimento-inexistente",
      );

      expect(resultado.ok).toBe(false);
    });

    test("recusa cancelamento de atendimento por usuário inexistente", () => {
      const atendimento = agendar();

      const resultado = sistema.cancelarAtendimento(
        "usuario-inexistente",
        atendimento.id,
      );

      expect(resultado.ok).toBe(false);
    });

    test("recusa cancelamento de atendimento já cancelado", () => {
      const atendimento = agendar();

      const primeiroCancelamento = sistema.cancelarAtendimento(
        "recepcao",
        atendimento.id,
      );

      expect(primeiroCancelamento.ok).toBe(true);

      const segundoCancelamento = sistema.cancelarAtendimento(
        "recepcao",
        atendimento.id,
      );

      expect(segundoCancelamento.ok).toBe(false);
    });

    test("o atendimento cancelado apresenta status CANCELADO", () => {
      const atendimento = agendar();

      const resultado = sistema.cancelarAtendimento(
        "recepcao",
        atendimento.id,
      );

      expect(resultado.ok).toBe(true);

      if (resultado.ok) {
        expect(resultado.valor.status).toBe("CANCELADO");
      }
    });
  });

  // -------------------------------------------------------------------------
  // HU-09 - Notificações de cancelamento
  // -------------------------------------------------------------------------

  describe("HU-09 - Notificações de cancelamento", () => {
    test("notifica o tutor por e-mail quando a recepção cancela um atendimento", () => {
      const atendimento = agendar();

      const resultado = sistema.cancelarAtendimento(
        "recepcao",
        atendimento.id,
      );

      expect(resultado.ok).toBe(true);
      expect(notificador.notificar).toHaveBeenCalledTimes(1);
      expect(notificador.notificar).toHaveBeenCalledWith(
        "carla@email.com",
        expect.any(String),
      );
    });

    test("notifica o tutor correto quando a recepção cancela atendimento de outro tutor", () => {
      const resultadoAgendamento = sistema.agendarAtendimento(
        "recepcao",
        "thor",
        "CG1",
        "CONSULTA",
        d("2027-03-03 10:00"),
      );

      expect(resultadoAgendamento.ok).toBe(true);

      if (!resultadoAgendamento.ok) {
        throw new Error("Falha inesperada ao preparar atendimento.");
      }

      const resultado = sistema.cancelarAtendimento(
        "recepcao",
        resultadoAgendamento.valor.id,
      );

      expect(resultado.ok).toBe(true);
      expect(notificador.notificar).toHaveBeenCalledTimes(1);
      expect(notificador.notificar).toHaveBeenCalledWith(
        "diego@email.com",
        expect.any(String),
      );
    });

    test("não envia notificação quando o próprio tutor cancela seu atendimento", () => {
      const atendimento = agendar();

      const resultado = sistema.cancelarAtendimento(
        "tutor1",
        atendimento.id,
      );

      expect(resultado.ok).toBe(true);
      expect(notificador.notificar).not.toHaveBeenCalled();
    });

    test("não envia notificação quando o cancelamento é recusado por falta de antecedência", () => {
      const atendimento = agendar();

      agora = d("2027-03-02 10:01");

      const resultado = sistema.cancelarAtendimento(
        "tutor1",
        atendimento.id,
      );

      expect(resultado.ok).toBe(false);
      expect(notificador.notificar).not.toHaveBeenCalled();
    });

    test("não envia notificação quando o cancelamento é recusado por tutor que não é dono do animal", () => {
      const atendimento = agendar();

      const resultado = sistema.cancelarAtendimento(
        "tutor2",
        atendimento.id,
      );

      expect(resultado.ok).toBe(false);
      expect(notificador.notificar).not.toHaveBeenCalled();
    });
  });

  // -------------------------------------------------------------------------
  // HU-10 - Consulta da agenda
  // -------------------------------------------------------------------------

  describe("HU-10 - Consulta da agenda", () => {
    test("retorna os atendimentos de um veterinário em ordem crescente de horário", () => {
      const primeiro = agendar(
        "tutor1",
        "rex",
        "CG1",
        "CONSULTA",
        d("2027-03-03 14:00"),
      );

      const segundo = agendar(
        "tutor2",
        "thor",
        "CG1",
        "CONSULTA",
        d("2027-03-03 10:00"),
      );

      const terceiro = agendar(
        "tutor1",
        "mimi",
        "CG1",
        "VACINA",
        d("2027-03-03 08:00"),
      );

      const agenda = sistema.listarAgenda(
        "CG1",
        d("2027-03-03 00:00"),
      );

      expect(agenda).toHaveLength(3);
      expect(agenda.map((a) => a.id)).toEqual([
        terceiro.id,
        segundo.id,
        primeiro.id,
      ]);
    });

    test("não apresenta atendimentos cancelados na agenda", () => {
      const atendimento = agendar();

      const cancelamento = sistema.cancelarAtendimento(
        "recepcao",
        atendimento.id,
      );

      expect(cancelamento.ok).toBe(true);

      const agenda = sistema.listarAgenda(
        "CG1",
        d("2027-03-03 00:00"),
      );

      expect(agenda).toHaveLength(0);
    });

    test("não apresenta atendimentos de outros veterinários", () => {
      agendar("tutor1", "rex", "CG1", "CONSULTA", d("2027-03-03 10:00"));

      agendar("tutor2", "thor", "CG2", "CONSULTA", d("2027-03-03 11:00"));

      const agenda = sistema.listarAgenda(
        "CG1",
        d("2027-03-03 00:00"),
      );

      expect(agenda).toHaveLength(1);
      expect(agenda[0].veterinarioId).toBe("CG1");
    });

    test("não apresenta atendimentos de outros dias", () => {
      agendar("tutor1", "rex", "CG1", "CONSULTA", d("2027-03-03 10:00"));

      agendar("tutor2", "thor", "CG1", "CONSULTA", d("2027-03-04 10:00"));

      const agenda = sistema.listarAgenda(
        "CG1",
        d("2027-03-03 00:00"),
      );

      expect(agenda).toHaveLength(1);
      expect(agenda[0].inicio.getDate()).toBe(3);
    });

    test("retorna agenda vazia quando não existem atendimentos para o dia", () => {
      const agenda = sistema.listarAgenda(
        "CG1",
        d("2027-03-03 00:00"),
      );

      expect(agenda).toHaveLength(0);
    });

    test("retorna somente atendimentos ativos do veterinário e do dia consultado", () => {
      const atendimento = agendar(
        "tutor1",
        "rex",
        "CG1",
        "CONSULTA",
        d("2027-03-03 10:00"),
      );

      const cancelamento = sistema.cancelarAtendimento(
        "recepcao",
        atendimento.id,
      );

      expect(cancelamento.ok).toBe(true);

      agendar(
        "tutor2",
        "thor",
        "CG1",
        "CONSULTA",
        d("2027-03-04 10:00"),
      );

      agendar(
        "tutor1",
        "mimi",
        "CG2",
        "CONSULTA",
        d("2027-03-03 11:00"),
      );

      const agenda = sistema.listarAgenda(
        "CG1",
        d("2027-03-03 00:00"),
      );

      expect(agenda).toHaveLength(0);
    });
  });
});
