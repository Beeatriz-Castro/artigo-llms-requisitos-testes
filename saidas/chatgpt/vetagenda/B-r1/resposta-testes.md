```

// arquivo: testes/sistema-vetagenda.test.ts
import { SistemaVetAgenda } from "../src/sistema-vetagenda";
import {
  Animal,
  Atendimento,
  Notificador,
  Resultado,
  TipoAtendimento,
  Usuario,
  Veterinario,
} from "../src/tipos";

// ---------------------------------------------------------------------------
// Preparação
// ---------------------------------------------------------------------------

// Cria datas no horário local.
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

function agendar(
  usuarioId = "tutor1",
  animalId = "rex",
  veterinarioId = "CG1",
  tipo: TipoAtendimento = "CONSULTA",
  inicio = d("2027-03-03 10:00"),
) {
  return sistema.agendarAtendimento(
    usuarioId,
    animalId,
    veterinarioId,
    tipo,
    inicio,
  );
}

function obterValor<T>(resultado: Resultado<T>): T {
  if (resultado.ok) {
    return resultado.valor;
  }
  throw new Error("Era esperado um resultado de sucesso.");
}

function agendarComSucesso(
  usuarioId = "tutor1",
  animalId = "rex",
  veterinarioId = "CG1",
  tipo: TipoAtendimento = "CONSULTA",
  inicio = d("2027-03-03 10:00"),
): Atendimento {
  return obterValor(
    agendar(usuarioId, animalId, veterinarioId, tipo, inicio),
  );
}

// ---------------------------------------------------------------------------
// Testes
// ---------------------------------------------------------------------------

describe("VetAgenda", () => {
  // -------------------------------------------------------------------------
  // HU-01 - Agendamento de atendimentos
  // -------------------------------------------------------------------------

  describe("HU-01 - Agendamento de atendimentos", () => {
    test("deve permitir que um tutor agende atendimento para seu próprio animal", () => {
      const resultado = agendar(
        "tutor1",
        "rex",
        "CG1",
        "CONSULTA",
        d("2027-03-03 10:00"),
      );

      expect(resultado.ok).toBe(true);

      const atendimento = obterValor(resultado);
      expect(atendimento.animalId).toBe("rex");
      expect(atendimento.veterinarioId).toBe("CG1");
      expect(atendimento.tipo).toBe("CONSULTA");
      expect(atendimento.status).toBe("AGENDADO");
    });

    test("deve permitir que um tutor agende para qualquer um de seus próprios animais", () => {
      const resultado = agendar(
        "tutor1",
        "mimi",
        "CG1",
        "CONSULTA",
        d("2027-03-03 10:00"),
      );

      expect(resultado.ok).toBe(true);
    });

    test("deve recusar que um tutor agende para o animal de outro tutor", () => {
      const resultado = agendar(
        "tutor1",
        "thor",
        "CG1",
        "CONSULTA",
        d("2027-03-03 10:00"),
      );

      expect(resultado.ok).toBe(false);
    });

    test("deve permitir que a recepção agende para um animal de qualquer tutor", () => {
      const resultado = agendar(
        "recepcao",
        "thor",
        "CG1",
        "CONSULTA",
        d("2027-03-03 10:00"),
      );

      expect(resultado.ok).toBe(true);

      const atendimento = obterValor(resultado);
      expect(atendimento.animalId).toBe("thor");
    });

    test("deve permitir que a recepção agende para um animal de outro tutor mesmo que o tutor não seja o solicitante", () => {
      const resultado = agendar(
        "recepcao",
        "rex",
        "CG1",
        "VACINA",
        d("2027-03-03 10:00"),
      );

      expect(resultado.ok).toBe(true);
    });
  });

  // -------------------------------------------------------------------------
  // HU-02 - Duração dos atendimentos
  // -------------------------------------------------------------------------

  describe("HU-02 - Duração dos atendimentos", () => {
    test("consulta deve durar 30 minutos", () => {
      const atendimento = agendarComSucesso(
        "tutor1",
        "rex",
        "CG1",
        "CONSULTA",
        d("2027-03-03 10:00"),
      );

      expect(atendimento.inicio.getTime()).toBe(
        d("2027-03-03 10:00").getTime(),
      );

      expect(atendimento.fim.getTime()).toBe(
        d("2027-03-03 10:30").getTime(),
      );
    });

    test("vacina deve durar 15 minutos", () => {
      const atendimento = agendarComSucesso(
        "tutor1",
        "rex",
        "CG1",
        "VACINA",
        d("2027-03-03 10:00"),
      );

      expect(atendimento.fim.getTime()).toBe(
        d("2027-03-03 10:15").getTime(),
      );
    });

    test("retorno deve durar 20 minutos", () => {
      const atendimento = agendarComSucesso(
        "tutor1",
        "rex",
        "CG1",
        "RETORNO",
        d("2027-03-03 10:00"),
      );

      expect(atendimento.fim.getTime()).toBe(
        d("2027-03-03 10:20").getTime(),
      );
    });
  });

  // -------------------------------------------------------------------------
  // HU-03 - Restrições de especialidades e sábados
  // -------------------------------------------------------------------------

  describe("HU-03 - Restrições de especialidades e sábados", () => {
    test("deve recusar vacina com dermatologista", () => {
      const resultado = agendar(
        "tutor1",
        "rex",
        "DERM",
        "VACINA",
        d("2027-03-03 10:00"),
      );

      expect(resultado.ok).toBe(false);
    });

    test("deve recusar vacina com ortopedista", () => {
      const resultado = agendar(
        "tutor1",
        "rex",
        "ORTO",
        "VACINA",
        d("2027-03-03 10:00"),
      );

      expect(resultado.ok).toBe(false);
    });

    test("deve permitir vacina com clínico geral", () => {
      const resultado = agendar(
        "tutor1",
        "rex",
        "CG1",
        "VACINA",
        d("2027-03-03 10:00"),
      );

      expect(resultado.ok).toBe(true);
    });

    test("deve recusar atendimento com dermatologista no sábado", () => {
      const resultado = agendar(
        "tutor1",
        "rex",
        "DERM",
        "CONSULTA",
        d("2027-03-06 10:00"),
      );

      expect(resultado.ok).toBe(false);
    });

    test("deve recusar atendimento com ortopedista no sábado", () => {
      const resultado = agendar(
        "tutor1",
        "rex",
        "ORTO",
        "RETORNO",
        d("2027-03-06 10:00"),
      );

      expect(resultado.ok).toBe(false);
    });

    test("deve permitir atendimento com clínico geral no sábado", () => {
      const resultado = agendar(
        "tutor1",
        "rex",
        "CG1",
        "CONSULTA",
        d("2027-03-06 10:00"),
      );

      expect(resultado.ok).toBe(true);
    });

    test("deve permitir consulta com dermatologista em dia de semana", () => {
      const resultado = agendar(
        "tutor1",
        "rex",
        "DERM",
        "CONSULTA",
        d("2027-03-03 10:00"),
      );

      expect(resultado.ok).toBe(true);
    });

    test("deve permitir consulta com ortopedista em dia de semana", () => {
      const resultado = agendar(
        "tutor1",
        "rex",
        "ORTO",
        "CONSULTA",
        d("2027-03-03 10:00"),
      );

      expect(resultado.ok).toBe(true);
    });
  });

  // -------------------------------------------------------------------------
  // HU-04 - Antecedência mínima e limite de 60 dias
  // -------------------------------------------------------------------------

  describe("HU-04 - Antecedência mínima e limite de 60 dias", () => {
    test("deve aceitar agendamento de tutor com exatamente duas horas de antecedência", () => {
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

    test("deve recusar agendamento de tutor com menos de duas horas de antecedência", () => {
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

    test("deve recusar agendamento de tutor com apenas dez minutos de antecedência", () => {
      agora = d("2027-03-03 09:50");

      const resultado = agendar(
        "tutor1",
        "rex",
        "CG1",
        "CONSULTA",
        d("2027-03-03 10:00"),
      );

      expect(resultado.ok).toBe(false);
    });

    test("deve permitir que a recepção agende com dez minutos de antecedência", () => {
      agora = d("2027-03-03 09:50");

      const resultado = agendar(
        "recepcao",
        "rex",
        "CG1",
        "CONSULTA",
        d("2027-03-03 10:00"),
      );

      expect(resultado.ok).toBe(true);
    });

    test("deve permitir que a recepção agende exatamente no momento atual", () => {
      agora = d("2027-03-03 10:00");

      const resultado = agendar(
        "recepcao",
        "rex",
        "CG1",
        "CONSULTA",
        d("2027-03-03 10:00"),
      );

      expect(resultado.ok).toBe(true);
    });

    test("deve recusar que a recepção agende em um horário que já passou", () => {
      agora = d("2027-03-03 10:01");

      const resultado = agendar(
        "recepcao",
        "rex",
        "CG1",
        "CONSULTA",
        d("2027-03-03 10:00"),
      );

      expect(resultado.ok).toBe(false);
    });

    test("deve aceitar agendamento de tutor exatamente 60 dias à frente", () => {
      agora = d("2027-03-01 08:00");

      const resultado = agendar(
        "tutor1",
        "rex",
        "CG1",
        "CONSULTA",
        d("2027-04-30 08:00"),
      );

      expect(resultado.ok).toBe(true);
    });

    test("deve recusar agendamento de tutor para mais de 60 dias à frente", () => {
      agora = d("2027-03-01 08:00");

      const resultado = agendar(
        "tutor1",
        "rex",
        "CG1",
        "CONSULTA",
        d("2027-04-30 08:01"),
      );

      expect(resultado.ok).toBe(false);
    });

    test("deve recusar agendamento da recepção para mais de 60 dias à frente", () => {
      agora = d("2027-03-01 08:00");

      const resultado = agendar(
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

  describe("HU-05 - Horário de funcionamento", () => {
    test("deve aceitar consulta às 8h em dia de semana", () => {
      const resultado = agendar(
        "tutor1",
        "rex",
        "CG1",
        "CONSULTA",
        d("2027-03-03 08:00"),
      );

      expect(resultado.ok).toBe(true);
    });

    test("deve recusar atendimento que começa antes das 8h em dia de semana", () => {
      const resultado = agendar(
        "tutor1",
        "rex",
        "CG1",
        "CONSULTA",
        d("2027-03-03 07:59"),
      );

      expect(resultado.ok).toBe(false);
    });

    test("deve aceitar consulta das 11h30 às 12h", () => {
      const resultado = agendar(
        "tutor1",
        "rex",
        "CG1",
        "CONSULTA",
        d("2027-03-03 11:30"),
      );

      expect(resultado.ok).toBe(true);
    });

    test("deve recusar consulta das 11h45 por ultrapassar o início do almoço", () => {
      const resultado = agendar(
        "tutor1",
        "rex",
        "CG1",
        "CONSULTA",
        d("2027-03-03 11:45"),
      );

      expect(resultado.ok).toBe(false);
    });

    test("deve recusar atendimento que começa durante o almoço", () => {
      const resultado = agendar(
        "tutor1",
        "rex",
        "CG1",
        "VACINA",
        d("2027-03-03 12:00"),
      );

      expect(resultado.ok).toBe(false);
    });

    test("deve recusar atendimento que começa às 12h30", () => {
      const resultado = agendar(
        "tutor1",
        "rex",
        "CG1",
        "CONSULTA",
        d("2027-03-03 12:30"),
      );

      expect(resultado.ok).toBe(false);
    });

    test("deve aceitar consulta às 13h", () => {
      const resultado = agendar(
        "tutor1",
        "rex",
        "CG1",
        "CONSULTA",
        d("2027-03-03 13:00"),
      );

      expect(resultado.ok).toBe(true);
    });

    test("deve aceitar consulta das 17h30 às 18h", () => {
      const resultado = agendar(
        "tutor1",
        "rex",
        "CG1",
        "CONSULTA",
        d("2027-03-03 17:30"),
      );

      expect(resultado.ok).toBe(true);
    });

    test("deve recusar consulta das 17h45 por ultrapassar o fechamento", () => {
      const resultado = agendar(
        "tutor1",
        "rex",
        "CG1",
        "CONSULTA",
        d("2027-03-03 17:45"),
      );

      expect(resultado.ok).toBe(false);
    });

    test("deve aceitar vacina das 17h45 às 18h", () => {
      const resultado = agendar(
        "tutor1",
        "rex",
        "CG1",
        "VACINA",
        d("2027-03-03 17:45"),
      );

      expect(resultado.ok).toBe(true);
    });

    test("deve recusar atendimento que começa depois das 18h", () => {
      const resultado = agendar(
        "tutor1",
        "rex",
        "CG1",
        "VACINA",
        d("2027-03-03 18:01"),
      );

      expect(resultado.ok).toBe(false);
    });

    test("deve aceitar consulta de clínico geral no sábado das 11h30 às 12h", () => {
      const resultado = agendar(
        "tutor1",
        "rex",
        "CG1",
        "CONSULTA",
        d("2027-03-06 11:30"),
      );

      expect(resultado.ok).toBe(true);
    });

    test("deve recusar consulta no sábado às 11h45 por ultrapassar o meio-dia", () => {
      const resultado = agendar(
        "tutor1",
        "rex",
        "CG1",
        "CONSULTA",
        d("2027-03-06 11:45"),
      );

      expect(resultado.ok).toBe(false);
    });

    test("deve recusar atendimento no sábado à tarde", () => {
      const resultado = agendar(
        "tutor1",
        "rex",
        "CG1",
        "VACINA",
        d("2027-03-06 13:00"),
      );

      expect(resultado.ok).toBe(false);
    });

    test("deve recusar atendimento no domingo", () => {
      const resultado = agendar(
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

  describe("HU-06 - Conflitos de horários", () => {
    test("deve recusar dois atendimentos simultâneos para o mesmo veterinário", () => {
      agendarComSucesso(
        "tutor1",
        "rex",
        "CG1",
        "CONSULTA",
        d("2027-03-03 10:00"),
      );

      const resultado = agendar(
        "tutor2",
        "thor",
        "CG1",
        "CONSULTA",
        d("2027-03-03 10:15"),
      );

      expect(resultado.ok).toBe(false);
    });

    test("deve recusar sobreposição quando o segundo atendimento começa antes do primeiro terminar", () => {
      agendarComSucesso(
        "tutor1",
        "rex",
        "CG1",
        "CONSULTA",
        d("2027-03-03 10:00"),
      );

      const resultado = agendar(
        "tutor2",
        "thor",
        "CG1",
        "CONSULTA",
        d("2027-03-03 09:45"),
      );

      expect(resultado.ok).toBe(false);
    });

    test("deve permitir atendimentos consecutivos quando o segundo começa exatamente no fim do primeiro", () => {
      agendarComSucesso(
        "tutor1",
        "rex",
        "CG1",
        "CONSULTA",
        d("2027-03-03 10:00"),
      );

      const resultado = agendar(
        "tutor2",
        "thor",
        "CG1",
        "CONSULTA",
        d("2027-03-03 10:30"),
      );

      expect(resultado.ok).toBe(true);
    });

    test("deve permitir atendimento que termina exatamente quando o anterior começa", () => {
      agendarComSucesso(
        "tutor1",
        "rex",
        "CG1",
        "CONSULTA",
        d("2027-03-03 10:00"),
      );

      const resultado = agendar(
        "tutor2",
        "thor",
        "CG1",
        "VACINA",
        d("2027-03-03 09:45"),
      );

      expect(resultado.ok).toBe(true);
    });

    test("deve permitir atendimentos simultâneos com veterinários diferentes para animais diferentes", () => {
      agendarComSucesso(
        "tutor1",
        "rex",
        "CG1",
        "CONSULTA",
        d("2027-03-03 10:00"),
      );

      const resultado = agendar(
        "tutor2",
        "thor",
        "CG2",
        "CONSULTA",
        d("2027-03-03 10:00"),
      );

      expect(resultado.ok).toBe(true);
    });

    test("deve recusar atendimentos simultâneos para o mesmo animal com veterinários diferentes", () => {
      agendarComSucesso(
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
        d("2027-03-03 10:15"),
      );

      expect(resultado.ok).toBe(false);
    });

    test("deve permitir atendimentos consecutivos para o mesmo animal com veterinários diferentes", () => {
      agendarComSucesso(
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

    test("deve liberar o horário do veterinário depois do cancelamento de um atendimento", () => {
      const atendimento = agendarComSucesso(
        "tutor1",
        "rex",
        "CG1",
        "CONSULTA",
        d("2027-03-03 10:00"),
      );

      const cancelamento = sistema.cancelarAtendimento(
        "tutor1",
        atendimento.id,
      );

      expect(cancelamento.ok).toBe(true);

      const resultado = agendar(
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

  describe("HU-07 - Limite de dois atendimentos futuros por animal", () => {
    test("deve recusar terceiro atendimento futuro do mesmo animal solicitado pelo tutor", () => {
      agendarComSucesso(
        "tutor1",
        "rex",
        "CG1",
        "CONSULTA",
        d("2027-03-03 09:00"),
      );

      agendarComSucesso(
        "tutor1",
        "rex",
        "CG1",
        "CONSULTA",
        d("2027-03-03 10:00"),
      );

      const resultado = agendar(
        "tutor1",
        "rex",
        "CG1",
        "CONSULTA",
        d("2027-03-03 11:00"),
      );

      expect(resultado.ok).toBe(false);
    });

    test("deve recusar terceiro atendimento futuro do mesmo animal solicitado pela recepção", () => {
      agendarComSucesso(
        "recepcao",
        "rex",
        "CG1",
        "CONSULTA",
        d("2027-03-03 09:00"),
      );

      agendarComSucesso(
        "recepcao",
        "rex",
        "CG1",
        "CONSULTA",
        d("2027-03-03 10:00"),
      );

      const resultado = agendar(
        "recepcao",
        "rex",
        "CG1",
        "CONSULTA",
        d("2027-03-03 11:00"),
      );

      expect(resultado.ok).toBe(false);
    });

    test("deve permitir terceiro atendimento quando ele pertence a outro animal do mesmo tutor", () => {
      agendarComSucesso(
        "tutor1",
        "rex",
        "CG1",
        "CONSULTA",
        d("2027-03-03 09:00"),
      );

      agendarComSucesso(
        "tutor1",
        "rex",
        "CG1",
        "CONSULTA",
        d("2027-03-03 10:00"),
      );

      const resultado = agendar(
        "tutor1",
        "mimi",
        "CG1",
        "CONSULTA",
        d("2027-03-03 11:00"),
      );

      expect(resultado.ok).toBe(true);
    });

    test("deve permitir novo atendimento depois do cancelamento de um dos dois atendimentos futuros", () => {
      const primeiro = agendarComSucesso(
        "tutor1",
        "rex",
        "CG1",
        "CONSULTA",
        d("2027-03-03 09:00"),
      );

      agendarComSucesso(
        "tutor1",
        "rex",
        "CG1",
        "CONSULTA",
        d("2027-03-03 10:00"),
      );

      const cancelamento = sistema.cancelarAtendimento(
        "tutor1",
        primeiro.id,
      );

      expect(cancelamento.ok).toBe(true);

      const resultado = agendar(
        "tutor1",
        "rex",
        "CG1",
        "CONSULTA",
        d("2027-03-03 11:00"),
      );

      expect(resultado.ok).toBe(true);
    });

    test("deve permitir novo atendimento quando um dos dois atendimentos já começou", () => {
      agendarComSucesso(
        "tutor1",
        "rex",
        "CG1",
        "CONSULTA",
        d("2027-03-02 10:00"),
      );

      agendarComSucesso(
        "tutor1",
        "rex",
        "CG1",
        "CONSULTA",
        d("2027-03-02 14:00"),
      );

      agora = d("2027-03-02 10:00");

      const resultado = agendar(
        "tutor1",
        "rex",
        "CG1",
        "CONSULTA",
        d("2027-03-03 10:00"),
      );

      expect(resultado.ok).toBe(true);
    });

    test("deve contar conjuntamente os atendimentos agendados pelo tutor e pela recepção", () => {
      agendarComSucesso(
        "tutor1",
        "rex",
        "CG1",
        "CONSULTA",
        d("2027-03-03 09:00"),
      );

      agendarComSucesso(
        "recepcao",
        "rex",
        "CG1",
        "CONSULTA",
        d("2027-03-03 10:00"),
      );

      const resultado = agendar(
        "tutor1",
        "rex",
        "CG1",
        "CONSULTA",
        d("2027-03-03 11:00"),
      );

      expect(resultado.ok).toBe(false);
    });
  });

  // -------------------------------------------------------------------------
  // HU-08 - Cancelamento de atendimentos
  // -------------------------------------------------------------------------

  describe("HU-08 - Cancelamento de atendimentos", () => {
    test("deve permitir que o tutor cancele atendimento exatamente 24 horas antes", () => {
      agora = d("2027-03-02 10:00");

      const atendimento = agendarComSucesso(
        "tutor1",
        "rex",
        "CG1",
        "CONSULTA",
        d("2027-03-03 10:00"),
      );

      const resultado = sistema.cancelarAtendimento(
        "tutor1",
        atendimento.id,
      );

      expect(resultado.ok).toBe(true);
      expect(obterValor(resultado).status).toBe("CANCELADO");
    });

    test("deve recusar cancelamento pelo tutor com menos de 24 horas de antecedência", () => {
      agora = d("2027-03-02 10:01");

      const atendimento = agendarComSucesso(
        "tutor1",
        "rex",
        "CG1",
        "CONSULTA",
        d("2027-03-03 10:00"),
      );

      const resultado = sistema.cancelarAtendimento(
        "tutor1",
        atendimento.id,
      );

      expect(resultado.ok).toBe(false);
    });

    test("deve recusar que um tutor cancele atendimento do animal de outro tutor", () => {
      const atendimento = agendarComSucesso(
        "tutor2",
        "thor",
        "CG1",
        "CONSULTA",
        d("2027-03-03 10:00"),
      );

      const resultado = sistema.cancelarAtendimento(
        "tutor1",
        atendimento.id,
      );

      expect(resultado.ok).toBe(false);
    });

    test("deve permitir que o tutor cancele atendimento marcado pela recepção com mais de 24 horas de antecedência", () => {
      agora = d("2027-03-02 08:00");

      const atendimento = agendarComSucesso(
        "recepcao",
        "rex",
        "CG1",
        "CONSULTA",
        d("2027-03-03 10:00"),
      );

      const resultado = sistema.cancelarAtendimento(
        "tutor1",
        atendimento.id,
      );

      expect(resultado.ok).toBe(true);
      expect(obterValor(resultado).status).toBe("CANCELADO");
    });

    test("deve permitir que a recepção cancele atendimento com menos de 24 horas de antecedência", () => {
      agora = d("2027-03-03 09:30");

      const atendimento = agendarComSucesso(
        "tutor1",
        "rex",
        "CG1",
        "CONSULTA",
        d("2027-03-03 10:00"),
      );

      const resultado = sistema.cancelarAtendimento(
        "recepcao",
        atendimento.id,
      );

      expect(resultado.ok).toBe(true);
      expect(obterValor(resultado).status).toBe("CANCELADO");
    });

    test("deve permitir que a recepção cancele atendimento de qualquer animal", () => {
      const atendimento = agendarComSucesso(
        "tutor1",
        "rex",
        "CG1",
        "CONSULTA",
        d("2027-03-03 10:00"),
      );

      agora = d("2027-03-03 10:00");

      const resultado = sistema.cancelarAtendimento(
        "recepcao",
        atendimento.id,
      );

      expect(resultado.ok).toBe(true);
    });

    test("deve permitir que a recepção cancele atendimento mesmo depois do horário de início", () => {
      const atendimento = agendarComSucesso(
        "tutor1",
        "rex",
        "CG1",
        "CONSULTA",
        d("2027-03-03 10:00"),
      );

      agora = d("2027-03-03 10:15");

      const resultado = sistema.cancelarAtendimento(
        "recepcao",
        atendimento.id,
      );

      expect(resultado.ok).toBe(true);
    });
  });

  // -------------------------------------------------------------------------
  // HU-09 - Notificações por cancelamento
  // -------------------------------------------------------------------------

  describe("HU-09 - Notificações por cancelamento", () => {
    test("deve notificar o tutor por e-mail quando a recepção cancela seu atendimento", () => {
      const atendimento = agendarComSucesso(
        "tutor1",
        "rex",
        "CG1",
        "CONSULTA",
        d("2027-03-03 10:00"),
      );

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

    test("deve notificar o tutor correto quando a recepção cancela atendimento de animal de outro tutor", () => {
      const atendimento = agendarComSucesso(
        "tutor2",
        "thor",
        "CG1",
        "CONSULTA",
        d("2027-03-03 10:00"),
      );

      const resultado = sistema.cancelarAtendimento(
        "recepcao",
        atendimento.id,
      );

      expect(resultado.ok).toBe(true);
      expect(notificador.notificar).toHaveBeenCalledTimes(1);
      expect(notificador.notificar).toHaveBeenCalledWith(
        "diego@email.com",
        expect.any(String),
      );
    });

    test("não deve enviar notificação quando o próprio tutor cancela seu atendimento", () => {
      const atendimento = agendarComSucesso(
        "tutor1",
        "rex",
        "CG1",
        "CONSULTA",
        d("2027-03-03 10:00"),
      );

      const resultado = sistema.cancelarAtendimento(
        "tutor1",
        atendimento.id,
      );

      expect(resultado.ok).toBe(true);
      expect(notificador.notificar).not.toHaveBeenCalled();
    });

    test("não deve enviar notificação quando o cancelamento é recusado", () => {
      agora = d("2027-03-02 10:01");

      const atendimento = agendarComSucesso(
        "tutor1",
        "rex",
        "CG1",
        "CONSULTA",
        d("2027-03-03 10:00"),
      );

      const resultado = sistema.cancelarAtendimento(
        "tutor1",
        atendimento.id,
      );

      expect(resultado.ok).toBe(false);
      expect(notificador.notificar).not.toHaveBeenCalled();
    });

    test("não deve enviar notificação quando um tutor tenta cancelar atendimento de outro tutor", () => {
      const atendimento = agendarComSucesso(
        "tutor2",
        "thor",
        "CG1",
        "CONSULTA",
        d("2027-03-03 10:00"),
      );

      const resultado = sistema.cancelarAtendimento(
        "tutor1",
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
    test("deve retornar os atendimentos de um veterinário em ordem crescente de horário", () => {
      const terceiro = agendarComSucesso(
        "tutor1",
        "rex",
        "CG1",
        "CONSULTA",
        d("2027-03-03 14:00"),
      );

      const primeiro = agendarComSucesso(
        "tutor2",
        "thor",
        "CG1",
        "CONSULTA",
        d("2027-03-03 09:00"),
      );

      const segundo = agendarComSucesso(
        "tutor1",
        "mimi",
        "CG1",
        "CONSULTA",
        d("2027-03-03 11:00"),
      );

      const agenda = sistema.listarAgenda(
        "CG1",
        d("2027-03-03 00:00"),
      );

      expect(agenda).toHaveLength(3);

      expect(agenda.map((a) => a.id)).toEqual([
        primeiro.id,
        segundo.id,
        terceiro.id,
      ]);
    });

    test("não deve incluir atendimentos cancelados na agenda", () => {
      const atendimento = agendarComSucesso(
        "tutor1",
        "rex",
        "CG1",
        "CONSULTA",
        d("2027-03-03 10:00"),
      );

      const cancelamento = sistema.cancelarAtendimento(
        "tutor1",
        atendimento.id,
      );

      expect(cancelamento.ok).toBe(true);

      const agenda = sistema.listarAgenda(
        "CG1",
        d("2027-03-03 00:00"),
      );

      expect(agenda).toHaveLength(0);
    });

    test("não deve incluir atendimentos de outros veterinários", () => {
      agendarComSucesso(
        "tutor1",
        "rex",
        "CG1",
        "CONSULTA",
        d("2027-03-03 10:00"),
      );

      agendarComSucesso(
        "tutor2",
        "thor",
        "CG2",
        "CONSULTA",
        d("2027-03-03 11:00"),
      );

      const agenda = sistema.listarAgenda(
        "CG1",
        d("2027-03-03 00:00"),
      );

      expect(agenda).toHaveLength(1);
      expect(agenda[0].veterinarioId).toBe("CG1");
    });

    test("não deve incluir atendimentos de outros dias", () => {
      agendarComSucesso(
        "tutor1",
        "rex",
        "CG1",
        "CONSULTA",
        d("2027-03-03 10:00"),
      );

      agendarComSucesso(
        "tutor2",
        "thor",
        "CG1",
        "CONSULTA",
        d("2027-03-04 10:00"),
      );

      const agenda = sistema.listarAgenda(
        "CG1",
        d("2027-03-03 00:00"),
      );

      expect(agenda).toHaveLength(1);
      expect(agenda[0].inicio.getDate()).toBe(3);
    });

    test("deve retornar uma agenda vazia quando não existem atendimentos para o veterinário na data", () => {
      const agenda = sistema.listarAgenda(
        "CG1",
        d("2027-03-03 00:00"),
      );

      expect(agenda).toHaveLength(0);
    });

    test("deve retornar somente atendimentos agendados quando existem atendimentos cancelados e ativos", () => {
      const cancelado = agendarComSucesso(
        "tutor1",
        "rex",
        "CG1",
        "CONSULTA",
        d("2027-03-03 09:00"),
      );

      agendarComSucesso(
        "tutor2",
        "thor",
        "CG1",
        "CONSULTA",
        d("2027-03-03 11:00"),
      );

      const resultado = sistema.cancelarAtendimento(
        "tutor1",
        cancelado.id,
      );

      expect(resultado.ok).toBe(true);

      const agenda = sistema.listarAgenda(
        "CG1",
        d("2027-03-03 00:00"),
      );

      expect(agenda).toHaveLength(1);
      expect(agenda[0].animalId).toBe("thor");
      expect(agenda[0].status).toBe("AGENDADO");
    });
  });
});

```
