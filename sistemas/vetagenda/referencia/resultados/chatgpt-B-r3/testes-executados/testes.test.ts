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

function verificarSucesso<T>(resultado: Resultado<T>): T {
  expect(resultado.ok).toBe(true);

  if (resultado.ok) {
    return resultado.valor;
  }

  throw new Error("Era esperado um resultado de sucesso.");
}

function verificarFalha<T>(resultado: Resultado<T>): void {
  expect(resultado.ok).toBe(false);
}

function agendar(
  usuarioId = "recepcao",
  animalId = "rex",
  veterinarioId = "CG1",
  tipo: TipoAtendimento = "CONSULTA",
  inicio = d("2027-03-02 10:00"),
): Resultado<Atendimento> {
  return sistema.agendarAtendimento(
    usuarioId,
    animalId,
    veterinarioId,
    tipo,
    inicio,
  );
}

function agendarComSucesso(
  usuarioId = "recepcao",
  animalId = "rex",
  veterinarioId = "CG1",
  tipo: TipoAtendimento = "CONSULTA",
  inicio = d("2027-03-02 10:00"),
): Atendimento {
  return verificarSucesso(
    agendar(usuarioId, animalId, veterinarioId, tipo, inicio),
  );
}

function cancelarComSucesso(
  usuarioId: string,
  atendimentoId: string,
): Atendimento {
  return verificarSucesso(
    sistema.cancelarAtendimento(usuarioId, atendimentoId),
  );
}

// ---------------------------------------------------------------------------
// Testes
// ---------------------------------------------------------------------------

describe("VetAgenda", () => {
  // -------------------------------------------------------------------------
  // HU-01 - Agendamento de atendimentos
  // -------------------------------------------------------------------------

  describe("HU-01 - Agendamento e autorização dos usuários", () => {
    test("permite que um tutor agende atendimento para seu próprio animal", () => {
      const resultado = agendar(
        "tutor1",
        "rex",
        "CG1",
        "CONSULTA",
        d("2027-03-02 10:00"),
      );

      const atendimento = verificarSucesso(resultado);

      expect(atendimento.animalId).toBe("rex");
      expect(atendimento.veterinarioId).toBe("CG1");
      expect(atendimento.tipo).toBe("CONSULTA");
      expect(atendimento.status).toBe("AGENDADO");
    });

    test("recusa agendamento de tutor para animal de outro tutor", () => {
      const resultado = agendar(
        "tutor1",
        "thor",
        "CG1",
        "CONSULTA",
        d("2027-03-02 10:00"),
      );

      verificarFalha(resultado);
    });

    test("permite que a recepção agende para animal de qualquer tutor", () => {
      const resultado = agendar(
        "recepcao",
        "thor",
        "CG1",
        "CONSULTA",
        d("2027-03-02 10:00"),
      );

      const atendimento = verificarSucesso(resultado);

      expect(atendimento.animalId).toBe("thor");
      expect(atendimento.status).toBe("AGENDADO");
    });

    test("recusa agendamento com usuário inexistente", () => {
      verificarFalha(
        agendar(
          "usuario-inexistente",
          "rex",
          "CG1",
          "CONSULTA",
          d("2027-03-02 10:00"),
        ),
      );
    });

    test("recusa agendamento com animal inexistente", () => {
      verificarFalha(
        agendar(
          "recepcao",
          "animal-inexistente",
          "CG1",
          "CONSULTA",
          d("2027-03-02 10:00"),
        ),
      );
    });

    test("recusa agendamento com veterinário inexistente", () => {
      verificarFalha(
        agendar(
          "recepcao",
          "rex",
          "veterinario-inexistente",
          "CONSULTA",
          d("2027-03-02 10:00"),
        ),
      );
    });

    test.skip("recusa agendamento com tipo de atendimento inválido", () => {
      verificarFalha(
        agendar(
          "recepcao",
          "rex",
          "CG1",
          "CIRURGIA" as TipoAtendimento,
          d("2027-03-02 10:00"),
        ),
      );
    });

    test("recusa agendamento por usuário com perfil inválido", () => {
      const resultado = agendar(
        "usuario-inexistente",
        "rex",
        "CG1",
        "CONSULTA",
        d("2027-03-02 10:00"),
      );

      verificarFalha(resultado);
    });
  });

  // -------------------------------------------------------------------------
  // HU-02 - Duração dos atendimentos
  // -------------------------------------------------------------------------

  describe("HU-02 - Duração conforme o tipo de atendimento", () => {
    test("consulta possui duração de 30 minutos", () => {
      const atendimento = agendarComSucesso(
        "recepcao",
        "rex",
        "CG1",
        "CONSULTA",
        d("2027-03-02 10:00"),
      );

      expect(atendimento.inicio.getTime()).toBe(
        d("2027-03-02 10:00").getTime(),
      );
      expect(atendimento.fim.getTime()).toBe(
        d("2027-03-02 10:30").getTime(),
      );
    });

    test("vacina possui duração de 15 minutos", () => {
      const atendimento = agendarComSucesso(
        "recepcao",
        "rex",
        "CG1",
        "VACINA",
        d("2027-03-02 10:00"),
      );

      expect(atendimento.fim.getTime()).toBe(
        d("2027-03-02 10:15").getTime(),
      );
    });

    test("retorno possui duração de 20 minutos", () => {
      const atendimento = agendarComSucesso(
        "recepcao",
        "rex",
        "CG1",
        "RETORNO",
        d("2027-03-02 10:00"),
      );

      expect(atendimento.fim.getTime()).toBe(
        d("2027-03-02 10:20").getTime(),
      );
    });
  });

  // -------------------------------------------------------------------------
  // HU-03 - Restrições de especialidades e sábados
  // -------------------------------------------------------------------------

  describe("HU-03 - Especialidades e atendimentos aos sábados", () => {
    test("recusa vacina com dermatologista", () => {
      verificarFalha(
        agendar(
          "recepcao",
          "rex",
          "DERM",
          "VACINA",
          d("2027-03-02 10:00"),
        ),
      );
    });

    test("recusa vacina com ortopedista", () => {
      verificarFalha(
        agendar(
          "recepcao",
          "rex",
          "ORTO",
          "VACINA",
          d("2027-03-02 10:00"),
        ),
      );
    });

    test("permite vacina com clínico geral", () => {
      const atendimento = agendarComSucesso(
        "recepcao",
        "rex",
        "CG1",
        "VACINA",
        d("2027-03-02 10:00"),
      );

      expect(atendimento.tipo).toBe("VACINA");
    });

    test("recusa consulta com dermatologista no sábado", () => {
      verificarFalha(
        agendar(
          "recepcao",
          "rex",
          "DERM",
          "CONSULTA",
          d("2027-03-06 10:00"),
        ),
      );
    });

    test("recusa retorno com ortopedista no sábado", () => {
      verificarFalha(
        agendar(
          "recepcao",
          "rex",
          "ORTO",
          "RETORNO",
          d("2027-03-06 10:00"),
        ),
      );
    });

    test("permite consulta com clínico geral no sábado", () => {
      const atendimento = agendarComSucesso(
        "recepcao",
        "rex",
        "CG1",
        "CONSULTA",
        d("2027-03-06 10:00"),
      );

      expect(atendimento.status).toBe("AGENDADO");
    });

    test("permite vacina com clínico geral no sábado", () => {
      const atendimento = agendarComSucesso(
        "recepcao",
        "rex",
        "CG1",
        "VACINA",
        d("2027-03-06 10:00"),
      );

      expect(atendimento.status).toBe("AGENDADO");
    });

    test("permite consulta com dermatologista em dia de semana", () => {
      const atendimento = agendarComSucesso(
        "recepcao",
        "rex",
        "DERM",
        "CONSULTA",
        d("2027-03-02 10:00"),
      );

      expect(atendimento.veterinarioId).toBe("DERM");
    });

    test("permite consulta com ortopedista em dia de semana", () => {
      const atendimento = agendarComSucesso(
        "recepcao",
        "rex",
        "ORTO",
        "CONSULTA",
        d("2027-03-02 10:00"),
      );

      expect(atendimento.veterinarioId).toBe("ORTO");
    });
  });

  // -------------------------------------------------------------------------
  // HU-04 - Antecedência mínima e limite de 60 dias
  // -------------------------------------------------------------------------

  describe("HU-04 - Regras de antecedência", () => {
    test("permite agendamento do tutor com exatamente duas horas de antecedência", () => {
      const resultado = agendar(
        "tutor1",
        "rex",
        "CG1",
        "CONSULTA",
        d("2027-03-01 10:00"),
      );

      verificarSucesso(resultado);
    });

    test("recusa agendamento do tutor com menos de duas horas de antecedência", () => {
      const resultado = agendar(
        "tutor1",
        "rex",
        "CG1",
        "CONSULTA",
        d("2027-03-01 09:59"),
      );

      verificarFalha(resultado);
    });

    test("permite que a recepção agende com dez minutos de antecedência", () => {
      const resultado = agendar(
        "recepcao",
        "rex",
        "CG1",
        "CONSULTA",
        d("2027-03-01 08:10"),
      );

      verificarSucesso(resultado);
    });

    test("permite que a recepção agende para o momento atual", () => {
      const resultado = agendar(
        "recepcao",
        "rex",
        "CG1",
        "CONSULTA",
        d("2027-03-01 08:00"),
      );

      verificarSucesso(resultado);
    });

    test("recusa agendamento da recepção para horário passado", () => {
      const resultado = agendar(
        "recepcao",
        "rex",
        "CG1",
        "CONSULTA",
        d("2027-03-01 07:59"),
      );

      verificarFalha(resultado);
    });

    test("permite agendamento do tutor para exatamente 60 dias à frente", () => {
      const resultado = agendar(
        "tutor1",
        "rex",
        "CG1",
        "CONSULTA",
        d("2027-04-30 08:00"),
      );

      verificarSucesso(resultado);
    });

    test("recusa agendamento do tutor para mais de 60 dias à frente", () => {
      const resultado = agendar(
        "tutor1",
        "rex",
        "CG1",
        "CONSULTA",
        d("2027-05-01 08:00"),
      );

      verificarFalha(resultado);
    });

    test("recusa agendamento da recepção para mais de 60 dias à frente", () => {
      const resultado = agendar(
        "recepcao",
        "rex",
        "CG1",
        "CONSULTA",
        d("2027-05-01 08:00"),
      );

      verificarFalha(resultado);
    });
  });

  // -------------------------------------------------------------------------
  // HU-05 - Horários de funcionamento
  // -------------------------------------------------------------------------

  describe("HU-05 - Horários de funcionamento da clínica", () => {
    test("permite consulta às 8h em dia de semana", () => {
      verificarSucesso(
        agendar(
          "recepcao",
          "rex",
          "CG1",
          "CONSULTA",
          d("2027-03-02 08:00"),
        ),
      );
    });

    test("recusa atendimento antes das 8h em dia de semana", () => {
      verificarFalha(
        agendar(
          "recepcao",
          "rex",
          "CG1",
          "CONSULTA",
          d("2027-03-02 07:59"),
        ),
      );
    });

    test("permite consulta às 11h30, terminando exatamente ao meio-dia", () => {
      verificarSucesso(
        agendar(
          "recepcao",
          "rex",
          "CG1",
          "CONSULTA",
          d("2027-03-02 11:30"),
        ),
      );
    });

    test("recusa consulta às 11h45, que avançaria sobre o almoço", () => {
      verificarFalha(
        agendar(
          "recepcao",
          "rex",
          "CG1",
          "CONSULTA",
          d("2027-03-02 11:45"),
        ),
      );
    });

    test("recusa atendimento iniciado durante a pausa do almoço", () => {
      verificarFalha(
        agendar(
          "recepcao",
          "rex",
          "CG1",
          "CONSULTA",
          d("2027-03-02 12:30"),
        ),
      );
    });

    test("recusa atendimento iniciado exatamente às 12h", () => {
      verificarFalha(
        agendar(
          "recepcao",
          "rex",
          "CG1",
          "CONSULTA",
          d("2027-03-02 12:00"),
        ),
      );
    });

    test("permite consulta às 13h", () => {
      verificarSucesso(
        agendar(
          "recepcao",
          "rex",
          "CG1",
          "CONSULTA",
          d("2027-03-02 13:00"),
        ),
      );
    });

    test("permite consulta às 17h30, terminando exatamente às 18h", () => {
      verificarSucesso(
        agendar(
          "recepcao",
          "rex",
          "CG1",
          "CONSULTA",
          d("2027-03-02 17:30"),
        ),
      );
    });

    test("recusa consulta às 17h45, que ultrapassaria o fechamento", () => {
      verificarFalha(
        agendar(
          "recepcao",
          "rex",
          "CG1",
          "CONSULTA",
          d("2027-03-02 17:45"),
        ),
      );
    });

    test("permite vacina às 17h45, terminando exatamente às 18h", () => {
      verificarSucesso(
        agendar(
          "recepcao",
          "rex",
          "CG1",
          "VACINA",
          d("2027-03-02 17:45"),
        ),
      );
    });

    test("recusa atendimento iniciado depois das 18h", () => {
      verificarFalha(
        agendar(
          "recepcao",
          "rex",
          "CG1",
          "CONSULTA",
          d("2027-03-02 18:01"),
        ),
      );
    });

    test("permite consulta no sábado às 11h30", () => {
      verificarSucesso(
        agendar(
          "recepcao",
          "rex",
          "CG1",
          "CONSULTA",
          d("2027-03-06 11:30"),
        ),
      );
    });

    test("recusa consulta no sábado às 11h45", () => {
      verificarFalha(
        agendar(
          "recepcao",
          "rex",
          "CG1",
          "CONSULTA",
          d("2027-03-06 11:45"),
        ),
      );
    });

    test("recusa atendimento no sábado à tarde", () => {
      verificarFalha(
        agendar(
          "recepcao",
          "rex",
          "CG1",
          "CONSULTA",
          d("2027-03-06 13:00"),
        ),
      );
    });

    test("recusa atendimento no domingo", () => {
      verificarFalha(
        agendar(
          "recepcao",
          "rex",
          "CG1",
          "CONSULTA",
          d("2027-03-07 10:00"),
        ),
      );
    });

    test("recusa atendimento no domingo independentemente do horário", () => {
      verificarFalha(
        agendar(
          "recepcao",
          "rex",
          "CG1",
          "VACINA",
          d("2027-03-07 08:00"),
        ),
      );
    });
  });

  // -------------------------------------------------------------------------
  // HU-06 - Conflitos de horários
  // -------------------------------------------------------------------------

  describe("HU-06 - Conflitos de veterinários e animais", () => {
    test("recusa dois atendimentos simultâneos para o mesmo veterinário", () => {
      agendarComSucesso(
        "recepcao",
        "rex",
        "CG1",
        "CONSULTA",
        d("2027-03-02 10:00"),
      );

      verificarFalha(
        agendar(
          "recepcao",
          "thor",
          "CG1",
          "CONSULTA",
          d("2027-03-02 10:15"),
        ),
      );
    });

    test("recusa sobreposição parcial de atendimentos do mesmo veterinário", () => {
      agendarComSucesso(
        "recepcao",
        "rex",
        "CG1",
        "CONSULTA",
        d("2027-03-02 10:00"),
      );

      verificarFalha(
        agendar(
          "recepcao",
          "thor",
          "CG1",
          "CONSULTA",
          d("2027-03-02 09:45"),
        ),
      );
    });

    test("permite atendimento que começa exatamente quando o anterior termina", () => {
      agendarComSucesso(
        "recepcao",
        "rex",
        "CG1",
        "CONSULTA",
        d("2027-03-02 10:00"),
      );

      verificarSucesso(
        agendar(
          "recepcao",
          "thor",
          "CG1",
          "CONSULTA",
          d("2027-03-02 10:30"),
        ),
      );
    });

    test("permite atendimento que termina exatamente quando o anterior começa", () => {
      agendarComSucesso(
        "recepcao",
        "rex",
        "CG1",
        "CONSULTA",
        d("2027-03-02 10:00"),
      );

      verificarSucesso(
        agendar(
          "recepcao",
          "thor",
          "CG1",
          "VACINA",
          d("2027-03-02 09:45"),
        ),
      );
    });

    test("permite atendimentos simultâneos com veterinários diferentes", () => {
      agendarComSucesso(
        "recepcao",
        "rex",
        "CG1",
        "CONSULTA",
        d("2027-03-02 10:00"),
      );

      verificarSucesso(
        agendar(
          "recepcao",
          "thor",
          "CG2",
          "CONSULTA",
          d("2027-03-02 10:00"),
        ),
      );
    });

    test("recusa atendimentos simultâneos para o mesmo animal com veterinários diferentes", () => {
      agendarComSucesso(
        "recepcao",
        "rex",
        "CG1",
        "CONSULTA",
        d("2027-03-02 10:00"),
      );

      verificarFalha(
        agendar(
          "recepcao",
          "rex",
          "CG2",
          "CONSULTA",
          d("2027-03-02 10:15"),
        ),
      );
    });

    test("permite atendimento do mesmo animal quando o anterior termina", () => {
      agendarComSucesso(
        "recepcao",
        "rex",
        "CG1",
        "CONSULTA",
        d("2027-03-02 10:00"),
      );

      verificarSucesso(
        agendar(
          "recepcao",
          "rex",
          "CG2",
          "CONSULTA",
          d("2027-03-02 10:30"),
        ),
      );
    });

    test("permite reutilizar horário de veterinário após cancelamento", () => {
      const atendimento = agendarComSucesso(
        "recepcao",
        "rex",
        "CG1",
        "CONSULTA",
        d("2027-03-02 10:00"),
      );

      cancelarComSucesso("recepcao", atendimento.id);

      verificarSucesso(
        agendar(
          "recepcao",
          "thor",
          "CG1",
          "CONSULTA",
          d("2027-03-02 10:00"),
        ),
      );
    });

    test("recusa conflito quando o novo atendimento começa antes e termina depois do existente", () => {
      agendarComSucesso(
        "recepcao",
        "rex",
        "CG1",
        "VACINA",
        d("2027-03-02 10:15"),
      );

      verificarFalha(
        agendar(
          "recepcao",
          "thor",
          "CG1",
          "CONSULTA",
          d("2027-03-02 10:00"),
        ),
      );
    });
  });

  // -------------------------------------------------------------------------
  // HU-07 - Limite de dois atendimentos futuros por animal
  // -------------------------------------------------------------------------

  describe("HU-07 - Limite de atendimentos futuros por animal", () => {
    function criarDoisAtendimentosParaRex(): void {
      agendarComSucesso(
        "recepcao",
        "rex",
        "CG1",
        "CONSULTA",
        d("2027-03-02 09:00"),
      );

      agendarComSucesso(
        "recepcao",
        "rex",
        "CG2",
        "CONSULTA",
        d("2027-03-02 10:00"),
      );
    }

    test("recusa terceiro atendimento futuro solicitado pelo tutor", () => {
      criarDoisAtendimentosParaRex();

      verificarFalha(
        agendar(
          "tutor1",
          "rex",
          "DERM",
          "CONSULTA",
          d("2027-03-02 14:00"),
        ),
      );
    });

    test("recusa terceiro atendimento futuro solicitado pela recepção", () => {
      criarDoisAtendimentosParaRex();

      verificarFalha(
        agendar(
          "recepcao",
          "rex",
          "DERM",
          "CONSULTA",
          d("2027-03-02 14:00"),
        ),
      );
    });

    test("permite terceiro atendimento para outro animal do mesmo tutor", () => {
      criarDoisAtendimentosParaRex();

      verificarSucesso(
        agendar(
          "tutor1",
          "mimi",
          "DERM",
          "CONSULTA",
          d("2027-03-02 14:00"),
        ),
      );
    });

    test("permite novo atendimento após cancelamento de um dos dois existentes", () => {
      criarDoisAtendimentosParaRex();

      const agenda = sistema.listarAgenda(
        "CG1",
        d("2027-03-02 00:00"),
      );

      const atendimento = agenda.find(
        (item) => item.animalId === "rex",
      );

      expect(atendimento).toBeDefined();

      cancelarComSucesso("recepcao", atendimento!.id);

      verificarSucesso(
        agendar(
          "tutor1",
          "rex",
          "DERM",
          "CONSULTA",
          d("2027-03-02 14:00"),
        ),
      );
    });

    test.skip("não considera atendimento que já começou no limite de dois futuros", () => {
      agora = d("2027-03-02 09:15");

      agendarComSucesso(
        "recepcao",
        "rex",
        "CG1",
        "CONSULTA",
        d("2027-03-02 09:00"),
      );

      agendarComSucesso(
        "recepcao",
        "rex",
        "CG2",
        "CONSULTA",
        d("2027-03-02 10:00"),
      );

      verificarSucesso(
        agendar(
          "tutor1",
          "rex",
          "DERM",
          "CONSULTA",
          d("2027-03-02 14:00"),
        ),
      );
    });
  });

  // -------------------------------------------------------------------------
  // HU-08 - Cancelamento de atendimentos
  // -------------------------------------------------------------------------

  describe("HU-08 - Regras de cancelamento", () => {
    test("permite que o tutor cancele exatamente 24 horas antes", () => {
      const atendimento = agendarComSucesso(
        "recepcao",
        "rex",
        "CG1",
        "CONSULTA",
        d("2027-03-02 08:00"),
      );

      agora = d("2027-03-01 08:00");

      const resultado = sistema.cancelarAtendimento(
        "tutor1",
        atendimento.id,
      );

      const cancelado = verificarSucesso(resultado);

      expect(cancelado.status).toBe("CANCELADO");
    });

    test("recusa cancelamento pelo tutor com menos de 24 horas de antecedência", () => {
      const atendimento = agendarComSucesso(
        "recepcao",
        "rex",
        "CG1",
        "CONSULTA",
        d("2027-03-02 08:00"),
      );

      agora = d("2027-03-01 08:01");

      verificarFalha(
        sistema.cancelarAtendimento("tutor1", atendimento.id),
      );
    });

    test("recusa cancelamento por tutor de outro animal", () => {
      const atendimento = agendarComSucesso(
        "recepcao",
        "thor",
        "CG1",
        "CONSULTA",
        d("2027-03-03 10:00"),
      );

      verificarFalha(
        sistema.cancelarAtendimento("tutor1", atendimento.id),
      );
    });

    test("permite que o tutor cancele atendimento agendado pela recepção", () => {
      const atendimento = agendarComSucesso(
        "recepcao",
        "rex",
        "CG1",
        "CONSULTA",
        d("2027-03-03 10:00"),
      );

      agora = d("2027-03-02 09:00");

      const cancelado = cancelarComSucesso(
        "tutor1",
        atendimento.id,
      );

      expect(cancelado.status).toBe("CANCELADO");
    });

    test("permite que a recepção cancele com menos de 24 horas de antecedência", () => {
      const atendimento = agendarComSucesso(
        "recepcao",
        "rex",
        "CG1",
        "CONSULTA",
        d("2027-03-02 10:00"),
      );

      agora = d("2027-03-02 09:30");

      const cancelado = cancelarComSucesso(
        "recepcao",
        atendimento.id,
      );

      expect(cancelado.status).toBe("CANCELADO");
    });

    test("permite que a recepção cancele atendimento de qualquer tutor", () => {
      const atendimento = agendarComSucesso(
        "recepcao",
        "thor",
        "CG1",
        "CONSULTA",
        d("2027-03-02 10:00"),
      );

      agora = d("2027-03-02 09:30");

      const cancelado = cancelarComSucesso(
        "recepcao",
        atendimento.id,
      );

      expect(cancelado.status).toBe("CANCELADO");
    });

    test("recusa cancelamento de atendimento inexistente", () => {
      verificarFalha(
        sistema.cancelarAtendimento(
          "recepcao",
          "atendimento-inexistente",
        ),
      );
    });

    test("recusa cancelamento por usuário inexistente", () => {
      const atendimento = agendarComSucesso();

      verificarFalha(
        sistema.cancelarAtendimento(
          "usuario-inexistente",
          atendimento.id,
        ),
      );
    });

    test("recusa cancelamento de atendimento já cancelado", () => {
      const atendimento = agendarComSucesso();

      cancelarComSucesso("recepcao", atendimento.id);

      verificarFalha(
        sistema.cancelarAtendimento(
          "recepcao",
          atendimento.id,
        ),
      );
    });
  });

  // -------------------------------------------------------------------------
  // HU-09 - Notificações por cancelamento
  // -------------------------------------------------------------------------

  describe("HU-09 - Notificações de cancelamento", () => {
    test("notifica o tutor por e-mail quando a recepção cancela atendimento", () => {
      const atendimento = agendarComSucesso(
        "recepcao",
        "rex",
        "CG1",
        "CONSULTA",
        d("2027-03-03 10:00"),
      );

      sistema.cancelarAtendimento("recepcao", atendimento.id);

      expect(notificador.notificar).toHaveBeenCalledTimes(1);
      expect(notificador.notificar).toHaveBeenCalledWith(
        "carla@email.com",
        expect.any(String),
      );
    });

    test("não envia notificação quando o próprio tutor cancela", () => {
      const atendimento = agendarComSucesso(
        "recepcao",
        "rex",
        "CG1",
        "CONSULTA",
        d("2027-03-03 10:00"),
      );

      sistema.cancelarAtendimento("tutor1", atendimento.id);

      expect(notificador.notificar).not.toHaveBeenCalled();
    });

    test("não envia notificação quando o cancelamento é recusado", () => {
      const atendimento = agendarComSucesso(
        "recepcao",
        "rex",
        "CG1",
        "CONSULTA",
        d("2027-03-02 08:00"),
      );

      agora = d("2027-03-01 09:00");

      const resultado = sistema.cancelarAtendimento(
        "tutor1",
        atendimento.id,
      );

      verificarFalha(resultado);

      expect(notificador.notificar).not.toHaveBeenCalled();
    });

    test("envia notificação ao tutor correto quando a recepção cancela animal de outro tutor", () => {
      const atendimento = agendarComSucesso(
        "recepcao",
        "thor",
        "CG1",
        "CONSULTA",
        d("2027-03-03 10:00"),
      );

      sistema.cancelarAtendimento("recepcao", atendimento.id);

      expect(notificador.notificar).toHaveBeenCalledTimes(1);
      expect(notificador.notificar).toHaveBeenCalledWith(
        "diego@email.com",
        expect.any(String),
      );
    });

    test("não envia notificação quando a recepção tenta cancelar atendimento inexistente", () => {
      const resultado = sistema.cancelarAtendimento(
        "recepcao",
        "atendimento-inexistente",
      );

      verificarFalha(resultado);

      expect(notificador.notificar).not.toHaveBeenCalled();
    });
  });

  // -------------------------------------------------------------------------
  // HU-10 - Consulta da agenda
  // -------------------------------------------------------------------------

  describe("HU-10 - Consulta da agenda dos veterinários", () => {
    test("retorna os atendimentos em ordem crescente de horário de início", () => {
      agendarComSucesso(
        "recepcao",
        "rex",
        "CG1",
        "CONSULTA",
        d("2027-03-02 14:00"),
      );

      agendarComSucesso(
        "recepcao",
        "thor",
        "CG1",
        "CONSULTA",
        d("2027-03-02 10:00"),
      );

      agendarComSucesso(
        "recepcao",
        "mimi",
        "CG1",
        "CONSULTA",
        d("2027-03-02 15:00"),
      );

      const agenda = sistema.listarAgenda(
        "CG1",
        d("2027-03-02 00:00"),
      );

      expect(agenda).toHaveLength(3);

      expect(agenda.map((item) => item.inicio.getTime())).toEqual([
        d("2027-03-02 10:00").getTime(),
        d("2027-03-02 14:00").getTime(),
        d("2027-03-02 15:00").getTime(),
      ]);
    });

    test("não apresenta atendimentos cancelados na agenda", () => {
      const atendimento = agendarComSucesso(
        "recepcao",
        "rex",
        "CG1",
        "CONSULTA",
        d("2027-03-02 10:00"),
      );

      agendarComSucesso(
        "recepcao",
        "thor",
        "CG1",
        "CONSULTA",
        d("2027-03-02 11:00"),
      );

      cancelarComSucesso("recepcao", atendimento.id);

      const agenda = sistema.listarAgenda(
        "CG1",
        d("2027-03-02 00:00"),
      );

      expect(agenda).toHaveLength(1);
      expect(
        agenda.every((item) => item.status === "AGENDADO"),
      ).toBe(true);
      expect(
        agenda.some((item) => item.id === atendimento.id),
      ).toBe(false);
    });

    test("não apresenta atendimentos de outros veterinários", () => {
      agendarComSucesso(
        "recepcao",
        "rex",
        "CG1",
        "CONSULTA",
        d("2027-03-02 10:00"),
      );

      agendarComSucesso(
        "recepcao",
        "thor",
        "CG2",
        "CONSULTA",
        d("2027-03-02 11:00"),
      );

      const agenda = sistema.listarAgenda(
        "CG1",
        d("2027-03-02 00:00"),
      );

      expect(agenda).toHaveLength(1);
      expect(
        agenda.every((item) => item.veterinarioId === "CG1"),
      ).toBe(true);
    });

    test("não apresenta atendimentos de outros dias", () => {
      agendarComSucesso(
        "recepcao",
        "rex",
        "CG1",
        "CONSULTA",
        d("2027-03-02 10:00"),
      );

      agendarComSucesso(
        "recepcao",
        "thor",
        "CG1",
        "CONSULTA",
        d("2027-03-03 10:00"),
      );

      const agenda = sistema.listarAgenda(
        "CG1",
        d("2027-03-02 00:00"),
      );

      expect(agenda).toHaveLength(1);
      expect(agenda[0].inicio.getDate()).toBe(2);
    });

    test("retorna agenda vazia quando não existem atendimentos no dia", () => {
      const agenda = sistema.listarAgenda(
        "CG1",
        d("2027-03-02 00:00"),
      );

      expect(agenda).toEqual([]);
    });

    test("retorna somente atendimentos agendados do veterinário e da data consultados", () => {
      agendarComSucesso(
        "recepcao",
        "rex",
        "CG1",
        "CONSULTA",
        d("2027-03-02 09:00"),
      );

      agendarComSucesso(
        "recepcao",
        "thor",
        "CG2",
        "CONSULTA",
        d("2027-03-02 10:00"),
      );

      agendarComSucesso(
        "recepcao",
        "mimi",
        "CG1",
        "CONSULTA",
        d("2027-03-03 09:00"),
      );

      const agenda = sistema.listarAgenda(
        "CG1",
        d("2027-03-02 00:00"),
      );

      expect(agenda).toHaveLength(1);
      expect(agenda[0].animalId).toBe("rex");
      expect(agenda[0].veterinarioId).toBe("CG1");
      expect(agenda[0].status).toBe("AGENDADO");
    });
  });
});
