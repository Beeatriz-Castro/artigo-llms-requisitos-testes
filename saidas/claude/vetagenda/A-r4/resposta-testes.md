```typescript
// arquivo: testes/sistema-vetagenda.test.ts
import { SistemaVetAgenda } from "../src/sistema-vetagenda";
import { Animal, Notificador, TipoAtendimento, Usuario, Veterinario } from "../src/tipos";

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
// Auxiliares
// ---------------------------------------------------------------------------

const MINUTO = 60 * 1000;

function agendar(
  usuarioId: string,
  animalId: string,
  veterinarioId: string,
  tipo: TipoAtendimento,
  inicio: string,
) {
  return sistema.agendarAtendimento(usuarioId, animalId, veterinarioId, tipo, d(inicio));
}

function agendarOk(
  usuarioId: string,
  animalId: string,
  veterinarioId: string,
  tipo: TipoAtendimento,
  inicio: string,
) {
  const r = agendar(usuarioId, animalId, veterinarioId, tipo, inicio);
  expect(r.ok).toBe(true);
  if (!r.ok) throw new Error("agendamento deveria ter sido aceito");
  return r.valor;
}

// Datas de referência (2027):
// 01/03 segunda, 02/03 terça, 03/03 quarta, 04/03 quinta, 05/03 sexta,
// 06/03 sábado, 07/03 domingo.

describe("VetAgenda", () => {
  // -------------------------------------------------------------------------
  describe("HU01 – Agendamento pelo tutor (site)", () => {
    test("tutor agenda para animal próprio", () => {
      const r = agendar("tutor1", "rex", "CG1", "CONSULTA", "2027-03-02 09:00");
      expect(r.ok).toBe(true);
      if (r.ok) {
        expect(r.valor.animalId).toBe("rex");
        expect(r.valor.veterinarioId).toBe("CG1");
        expect(r.valor.tipo).toBe("CONSULTA");
        expect(r.valor.status).toBe("AGENDADO");
        expect(r.valor.inicio.getTime()).toBe(d("2027-03-02 09:00").getTime());
      }
    });

    test("tutor pode agendar para qualquer um dos seus animais", () => {
      expect(agendar("tutor1", "mimi", "CG1", "CONSULTA", "2027-03-02 09:00").ok).toBe(true);
      expect(agendar("tutor2", "thor", "CG2", "CONSULTA", "2027-03-02 09:00").ok).toBe(true);
    });

    test("tutor não pode agendar para animal de outro tutor", () => {
      expect(agendar("tutor1", "thor", "CG1", "CONSULTA", "2027-03-02 09:00").ok).toBe(false);
      expect(agendar("tutor2", "rex", "CG1", "CONSULTA", "2027-03-02 09:00").ok).toBe(false);
    });

    test("tutor não pode agendar com menos de 2 horas de antecedência", () => {
      // agora = 01/03 08:00
      expect(agendar("tutor1", "rex", "CG1", "CONSULTA", "2027-03-01 09:30").ok).toBe(false);
      expect(agendar("tutor1", "rex", "CG1", "CONSULTA", "2027-03-01 09:59").ok).toBe(false);
    });

    test("tutor pode agendar com exatamente 2 horas de antecedência", () => {
      expect(agendar("tutor1", "rex", "CG1", "CONSULTA", "2027-03-01 10:00").ok).toBe(true);
    });

    test("tutor pode agendar com mais de 2 horas de antecedência", () => {
      expect(agendar("tutor1", "rex", "CG1", "CONSULTA", "2027-03-01 14:00").ok).toBe(true);
    });

    test("tutor não pode agendar horário que já passou", () => {
      agora = d("2027-03-02 10:00");
      expect(agendar("tutor1", "rex", "CG1", "CONSULTA", "2027-03-02 09:00").ok).toBe(false);
    });
  });

  // -------------------------------------------------------------------------
  describe("HU02 – Agendamento pela recepção", () => {
    test("recepção agenda para animal de qualquer tutor", () => {
      expect(agendar("recepcao", "rex", "CG1", "CONSULTA", "2027-03-02 09:00").ok).toBe(true);
      expect(agendar("recepcao", "thor", "CG2", "CONSULTA", "2027-03-02 09:00").ok).toBe(true);
    });

    test("recepção pode agendar com menos de 2 horas de antecedência", () => {
      // agora = 01/03 08:00
      expect(agendar("recepcao", "rex", "CG1", "CONSULTA", "2027-03-01 08:30").ok).toBe(true);
    });

    test("recepção também precisa respeitar as regras de agenda (horário de funcionamento)", () => {
      expect(agendar("recepcao", "rex", "CG1", "CONSULTA", "2027-03-02 12:15").ok).toBe(false);
    });
  });

  // -------------------------------------------------------------------------
  describe("HU03 – Duração automática por tipo", () => {
    test("consulta dura 30 minutos", () => {
      const a = agendarOk("tutor1", "rex", "CG1", "CONSULTA", "2027-03-02 09:00");
      expect(a.fim.getTime() - a.inicio.getTime()).toBe(30 * MINUTO);
      expect(a.fim.getTime()).toBe(d("2027-03-02 09:30").getTime());
    });

    test("vacina dura 15 minutos", () => {
      const a = agendarOk("tutor1", "rex", "CG1", "VACINA", "2027-03-02 09:00");
      expect(a.fim.getTime() - a.inicio.getTime()).toBe(15 * MINUTO);
    });

    test("retorno dura 20 minutos", () => {
      const a = agendarOk("tutor1", "rex", "CG1", "RETORNO", "2027-03-02 09:00");
      expect(a.fim.getTime() - a.inicio.getTime()).toBe(20 * MINUTO);
    });
  });

  // -------------------------------------------------------------------------
  describe("HU04 – Horário de funcionamento", () => {
    test("dia útil: aceita no início da manhã (08:00)", () => {
      expect(agendar("recepcao", "rex", "CG1", "CONSULTA", "2027-03-02 08:00").ok).toBe(true);
    });

    test("dia útil: recusa antes das 08:00", () => {
      expect(agendar("recepcao", "rex", "CG1", "CONSULTA", "2027-03-02 07:45").ok).toBe(false);
    });

    test("dia útil: consulta às 11:30 termina às 12:00 e é aceita", () => {
      expect(agendar("recepcao", "rex", "CG1", "CONSULTA", "2027-03-02 11:30").ok).toBe(true);
    });

    test("dia útil: consulta às 11:45 invade o almoço e é recusada", () => {
      expect(agendar("recepcao", "rex", "CG1", "CONSULTA", "2027-03-02 11:45").ok).toBe(false);
    });

    test("dia útil: vacina às 11:45 termina às 12:00 e é aceita", () => {
      expect(agendar("recepcao", "rex", "CG1", "VACINA", "2027-03-02 11:45").ok).toBe(true);
    });

    test("dia útil: recusa durante o almoço", () => {
      expect(agendar("recepcao", "rex", "CG1", "VACINA", "2027-03-02 12:00").ok).toBe(false);
      expect(agendar("recepcao", "rex", "CG1", "VACINA", "2027-03-02 12:30").ok).toBe(false);
    });

    test("dia útil: aceita às 13:00", () => {
      expect(agendar("recepcao", "rex", "CG1", "CONSULTA", "2027-03-02 13:00").ok).toBe(true);
    });

    test("dia útil: consulta às 17:30 termina às 18:00 e é aceita", () => {
      expect(agendar("recepcao", "rex", "CG1", "CONSULTA", "2027-03-02 17:30").ok).toBe(true);
    });

    test("dia útil: consulta às 17:45 passa das 18:00 e é recusada", () => {
      expect(agendar("recepcao", "rex", "CG1", "CONSULTA", "2027-03-02 17:45").ok).toBe(false);
    });

    test("dia útil: recusa depois das 18:00", () => {
      expect(agendar("recepcao", "rex", "CG1", "VACINA", "2027-03-02 18:00").ok).toBe(false);
    });

    test("sexta-feira à tarde é aceita", () => {
      expect(agendar("recepcao", "rex", "CG1", "CONSULTA", "2027-03-05 15:00").ok).toBe(true);
    });

    test("sábado: aceita pela manhã com clínico geral", () => {
      expect(agendar("recepcao", "rex", "CG1", "CONSULTA", "2027-03-06 09:00").ok).toBe(true);
    });

    test("sábado: consulta às 11:30 termina às 12:00 e é aceita", () => {
      expect(agendar("recepcao", "rex", "CG1", "CONSULTA", "2027-03-06 11:30").ok).toBe(true);
    });

    test("sábado: consulta às 11:45 passa das 12:00 e é recusada", () => {
      expect(agendar("recepcao", "rex", "CG1", "CONSULTA", "2027-03-06 11:45").ok).toBe(false);
    });

    test("sábado: recusa à tarde", () => {
      expect(agendar("recepcao", "rex", "CG1", "CONSULTA", "2027-03-06 14:00").ok).toBe(false);
    });

    test("domingo: recusa", () => {
      expect(agendar("recepcao", "rex", "CG1", "CONSULTA", "2027-03-07 09:00").ok).toBe(false);
      expect(agendar("tutor1", "rex", "CG1", "CONSULTA", "2027-03-07 14:00").ok).toBe(false);
    });
  });

  // -------------------------------------------------------------------------
  describe("HU05 – Especialidade e escala", () => {
    test("vacina com clínico geral é aceita", () => {
      expect(agendar("tutor1", "rex", "CG1", "VACINA", "2027-03-02 09:00").ok).toBe(true);
      expect(agendar("tutor1", "mimi", "CG2", "VACINA", "2027-03-02 09:00").ok).toBe(true);
    });

    test("vacina com dermatologista é recusada", () => {
      expect(agendar("tutor1", "rex", "DERM", "VACINA", "2027-03-02 09:00").ok).toBe(false);
    });

    test("vacina com ortopedista é recusada", () => {
      expect(agendar("tutor1", "rex", "ORTO", "VACINA", "2027-03-02 09:00").ok).toBe(false);
    });

    test("consulta com especialista em dia útil é aceita", () => {
      expect(agendar("tutor1", "rex", "DERM", "CONSULTA", "2027-03-02 09:00").ok).toBe(true);
      expect(agendar("tutor1", "mimi", "ORTO", "CONSULTA", "2027-03-02 09:00").ok).toBe(true);
    });

    test("sábado com dermatologista é recusado", () => {
      expect(agendar("recepcao", "rex", "DERM", "CONSULTA", "2027-03-06 09:00").ok).toBe(false);
    });

    test("sábado com ortopedista é recusado", () => {
      expect(agendar("recepcao", "rex", "ORTO", "CONSULTA", "2027-03-06 09:00").ok).toBe(false);
    });

    test("sábado com clínico geral é aceito", () => {
      expect(agendar("tutor1", "rex", "CG1", "CONSULTA", "2027-03-06 09:00").ok).toBe(true);
      expect(agendar("tutor2", "thor", "CG2", "VACINA", "2027-03-06 10:00").ok).toBe(true);
    });
  });

  // -------------------------------------------------------------------------
  describe("HU06 – Limite de 60 dias de antecedência", () => {
    // agora = 01/03 08:00; 60 dias depois = 30/04 08:00 (sexta-feira)
    test("aceita horário dentro de 60 dias (tutor)", () => {
      expect(agendar("tutor1", "rex", "CG1", "CONSULTA", "2027-04-29 10:00").ok).toBe(true);
    });

    test("aceita horário dentro de 60 dias (recepção)", () => {
      expect(agendar("recepcao", "rex", "CG1", "CONSULTA", "2027-04-29 10:00").ok).toBe(true);
    });

    test("recusa horário a mais de 60 dias pelo site", () => {
      expect(agendar("tutor1", "rex", "CG1", "CONSULTA", "2027-05-03 10:00").ok).toBe(false);
    });

    test("recusa horário a mais de 60 dias pela recepção", () => {
      expect(agendar("recepcao", "rex", "CG1", "CONSULTA", "2027-05-03 10:00").ok).toBe(false);
    });

    test("o limite acompanha o momento atual", () => {
      agora = d("2027-03-10 08:00");
      expect(agendar("tutor1", "rex", "CG1", "CONSULTA", "2027-05-03 10:00").ok).toBe(true);
    });
  });

  // -------------------------------------------------------------------------
  describe("HU07 – Conflitos de horário", () => {
    test("recusa sobreposição na agenda do veterinário", () => {
      agendarOk("tutor1", "rex", "CG1", "CONSULTA", "2027-03-02 09:00"); // 09:00–09:30
      expect(agendar("tutor2", "thor", "CG1", "CONSULTA", "2027-03-02 09:15").ok).toBe(false);
      expect(agendar("tutor2", "thor", "CG1", "CONSULTA", "2027-03-02 08:45").ok).toBe(false);
      expect(agendar("tutor2", "thor", "CG1", "VACINA", "2027-03-02 09:00").ok).toBe(false);
    });

    test("recusa sobreposição também quando a recepção agenda", () => {
      agendarOk("tutor1", "rex", "CG1", "CONSULTA", "2027-03-02 09:00");
      expect(agendar("recepcao", "thor", "CG1", "CONSULTA", "2027-03-02 09:15").ok).toBe(false);
    });

    test("atendimento que começa quando o anterior termina é aceito", () => {
      agendarOk("tutor1", "rex", "CG1", "CONSULTA", "2027-03-02 09:30"); // termina 10:00
      expect(agendar("tutor2", "thor", "CG1", "CONSULTA", "2027-03-02 10:00").ok).toBe(true);
    });

    test("atendimento que termina quando o seguinte começa é aceito", () => {
      agendarOk("tutor1", "rex", "CG1", "CONSULTA", "2027-03-02 10:00");
      expect(agendar("tutor2", "thor", "CG1", "CONSULTA", "2027-03-02 09:30").ok).toBe(true);
    });

    test("veterinários diferentes no mesmo horário com animais diferentes não conflitam", () => {
      agendarOk("tutor1", "rex", "CG1", "CONSULTA", "2027-03-02 09:00");
      expect(agendar("tutor2", "thor", "CG2", "CONSULTA", "2027-03-02 09:00").ok).toBe(true);
    });

    test("recusa sobreposição do mesmo animal com outro veterinário", () => {
      agendarOk("tutor1", "rex", "CG1", "CONSULTA", "2027-03-02 09:00");
      expect(agendar("tutor1", "rex", "CG2", "CONSULTA", "2027-03-02 09:15").ok).toBe(false);
      expect(agendar("recepcao", "rex", "DERM", "CONSULTA", "2027-03-02 09:00").ok).toBe(false);
    });

    test("atendimento cancelado não conta como conflito para o veterinário", () => {
      const a = agendarOk("tutor1", "rex", "CG1", "CONSULTA", "2027-03-03 09:00");
      expect(sistema.cancelarAtendimento("tutor1", a.id).ok).toBe(true);
      expect(agendar("tutor2", "thor", "CG1", "CONSULTA", "2027-03-03 09:00").ok).toBe(true);
    });

    test("atendimento cancelado não conta como conflito para o animal", () => {
      const a = agendarOk("tutor1", "rex", "CG1", "CONSULTA", "2027-03-03 09:00");
      expect(sistema.cancelarAtendimento("recepcao", a.id).ok).toBe(true);
      expect(agendar("tutor1", "rex", "CG2", "CONSULTA", "2027-03-03 09:00").ok).toBe(true);
    });
  });

  // -------------------------------------------------------------------------
  describe("HU08 – Limite de 2 agendamentos futuros por animal", () => {
    test("recusa o terceiro agendamento futuro pelo site", () => {
      agendarOk("tutor1", "rex", "CG1", "CONSULTA", "2027-03-02 09:00");
      agendarOk("tutor1", "rex", "CG1", "CONSULTA", "2027-03-03 09:00");
      expect(agendar("tutor1", "rex", "CG1", "CONSULTA", "2027-03-04 09:00").ok).toBe(false);
    });

    test("recusa o terceiro agendamento futuro pela recepção", () => {
      agendarOk("recepcao", "rex", "CG1", "CONSULTA", "2027-03-02 09:00");
      agendarOk("recepcao", "rex", "CG1", "CONSULTA", "2027-03-03 09:00");
      expect(agendar("recepcao", "rex", "CG2", "VACINA", "2027-03-04 09:00").ok).toBe(false);
    });

    test("o limite é por animal: outro animal do mesmo tutor pode agendar", () => {
      agendarOk("tutor1", "rex", "CG1", "CONSULTA", "2027-03-02 09:00");
      agendarOk("tutor1", "rex", "CG1", "CONSULTA", "2027-03-03 09:00");
      expect(agendar("tutor1", "mimi", "CG1", "CONSULTA", "2027-03-04 09:00").ok).toBe(true);
    });

    test("agendamento que já começou não conta no limite", () => {
      agendarOk("recepcao", "rex", "CG1", "CONSULTA", "2027-03-01 10:00");
      agendarOk("recepcao", "rex", "CG1", "CONSULTA", "2027-03-03 10:00");
      agora = d("2027-03-01 10:10"); // o primeiro já começou
      expect(agendar("recepcao", "rex", "CG1", "CONSULTA", "2027-03-04 10:00").ok).toBe(true);
    });

    test("agendamento cancelado não conta no limite", () => {
      const a = agendarOk("tutor1", "rex", "CG1", "CONSULTA", "2027-03-03 09:00");
      agendarOk("tutor1", "rex", "CG1", "CONSULTA", "2027-03-04 09:00");
      expect(sistema.cancelarAtendimento("tutor1", a.id).ok).toBe(true);
      expect(agendar("tutor1", "rex", "CG1", "CONSULTA", "2027-03-05 09:00").ok).toBe(true);
    });
  });

  // -------------------------------------------------------------------------
  describe("HU09 – Cancelamento pelo tutor", () => {
    test("tutor cancela com 24 horas ou mais de antecedência", () => {
      const a = agendarOk("tutor1", "rex", "CG1", "CONSULTA", "2027-03-03 10:00");
      const r = sistema.cancelarAtendimento("tutor1", a.id);
      expect(r.ok).toBe(true);
      if (r.ok) {
        expect(r.valor.id).toBe(a.id);
        expect(r.valor.status).toBe("CANCELADO");
      }
    });

    test("tutor cancela com exatamente 24 horas de antecedência", () => {
      const a = agendarOk("tutor1", "rex", "CG1", "CONSULTA", "2027-03-02 09:00");
      agora = d("2027-03-01 09:00");
      expect(sistema.cancelarAtendimento("tutor1", a.id).ok).toBe(true);
    });

    test("tutor não cancela com menos de 24 horas de antecedência", () => {
      const a = agendarOk("tutor1", "rex", "CG1", "CONSULTA", "2027-03-02 09:00");
      agora = d("2027-03-01 10:00"); // faltam 23 horas
      expect(sistema.cancelarAtendimento("tutor1", a.id).ok).toBe(false);
    });

    test("atendimento continua ativo após cancelamento recusado (ainda bloqueia o horário)", () => {
      const a = agendarOk("tutor1", "rex", "CG1", "CONSULTA", "2027-03-02 09:00");
      agora = d("2027-03-01 10:00");
      expect(sistema.cancelarAtendimento("tutor1", a.id).ok).toBe(false);
      expect(agendar("recepcao", "thor", "CG1", "CONSULTA", "2027-03-02 09:00").ok).toBe(false);
    });

    test("tutor não cancela atendimento de animal de outro tutor", () => {
      const a = agendarOk("tutor1", "rex", "CG1", "CONSULTA", "2027-03-03 10:00");
      expect(sistema.cancelarAtendimento("tutor2", a.id).ok).toBe(false);
    });

    test("cancelamento pelo próprio tutor não envia e-mail", () => {
      const a = agendarOk("tutor1", "rex", "CG1", "CONSULTA", "2027-03-03 10:00");
      notificador.notificar.mockClear();
      expect(sistema.cancelarAtendimento("tutor1", a.id).ok).toBe(true);
      expect(notificador.notificar).not.toHaveBeenCalled();
    });

    test("não é possível cancelar atendimento inexistente", () => {
      expect(sistema.cancelarAtendimento("tutor1", "nao-existe").ok).toBe(false);
    });
  });

  // -------------------------------------------------------------------------
  describe("HU10 – Cancelamento pela recepção", () => {
    test("recepção cancela qualquer agendamento", () => {
      const a = agendarOk("tutor2", "thor", "CG1", "CONSULTA", "2027-03-03 10:00");
      const r = sistema.cancelarAtendimento("recepcao", a.id);
      expect(r.ok).toBe(true);
      if (r.ok) expect(r.valor.status).toBe("CANCELADO");
    });

    test("recepção cancela mesmo a minutos do início", () => {
      const a = agendarOk("tutor1", "rex", "CG1", "CONSULTA", "2027-03-02 09:00");
      agora = d("2027-03-02 08:55");
      const r = sistema.cancelarAtendimento("recepcao", a.id);
      expect(r.ok).toBe(true);
      if (r.ok) expect(r.valor.status).toBe("CANCELADO");
    });

    test("cancelamento pela recepção avisa o tutor do animal por e-mail", () => {
      const a = agendarOk("tutor1", "rex", "CG1", "CONSULTA", "2027-03-03 10:00");
      notificador.notificar.mockClear();
      expect(sistema.cancelarAtendimento("recepcao", a.id).ok).toBe(true);
      expect(notificador.notificar).toHaveBeenCalledWith("carla@email.com", expect.any(String));
      expect(notificador.notificar).not.toHaveBeenCalledWith("diego@email.com", expect.anything());
    });

    test("o e-mail vai para o tutor correto (outro tutor)", () => {
      const a = agendarOk("tutor2", "thor", "CG1", "CONSULTA", "2027-03-03 10:00");
      notificador.notificar.mockClear();
      expect(sistema.cancelarAtendimento("recepcao", a.id).ok).toBe(true);
      expect(notificador.notificar).toHaveBeenCalledWith("diego@email.com", expect.any(String));
    });
  });

  // -------------------------------------------------------------------------
  describe("HU11 – Agenda do dia do veterinário", () => {
    test("lista só os atendimentos do veterinário no dia, ordenados por início", () => {
      const a3 = agendarOk("recepcao", "rex", "CG1", "CONSULTA", "2027-03-02 15:00");
      const a1 = agendarOk("recepcao", "thor", "CG1", "VACINA", "2027-03-02 08:30");
      const a2 = agendarOk("recepcao", "mimi", "CG1", "RETORNO", "2027-03-02 10:00");
      agendarOk("recepcao", "thor", "CG2", "CONSULTA", "2027-03-02 09:00"); // outro vet
      agendarOk("recepcao", "thor", "CG1", "CONSULTA", "2027-03-03 09:00"); // outro dia

      const agenda = sistema.listarAgenda("CG1", d("2027-03-02 00:00"));
      expect(agenda.map((a) => a.id)).toEqual([a1.id, a2.id, a3.id]);
      agenda.forEach((a) => expect(a.veterinarioId).toBe("CG1"));
    });

    test("atendimentos cancelados não aparecem", () => {
      const a1 = agendarOk("recepcao", "rex", "CG1", "CONSULTA", "2027-03-02 09:00");
      const a2 = agendarOk("recepcao", "thor", "CG1", "CONSULTA", "2027-03-02 10:00");
      expect(sistema.cancelarAtendimento("recepcao", a1.id).ok).toBe(true);

      const agenda = sistema.listarAgenda("CG1", d("2027-03-02 00:00"));
      expect(agenda.map((a) => a.id)).toEqual([a2.id]);
      agenda.forEach((a) => expect(a.status).toBe("AGENDADO"));
    });

    test("agenda vazia quando não há atendimentos", () => {
      expect(sistema.listarAgenda("DERM", d("2027-03-02 00:00"))).toEqual([]);
    });
  });
});
```
