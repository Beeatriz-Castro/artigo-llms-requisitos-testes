```typescript
// arquivo: testes/sistema-vetagenda.test.ts
import { SistemaVetAgenda } from "../src/sistema-vetagenda";
import { Animal, Atendimento, Notificador, Resultado, TipoAtendimento, Usuario, Veterinario } from "../src/tipos";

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

const agendar = (
  usuarioId: string,
  animalId: string,
  veterinarioId: string,
  tipo: TipoAtendimento,
  inicio: string,
): Resultado<Atendimento> => sistema.agendarAtendimento(usuarioId, animalId, veterinarioId, tipo, d(inicio));

const valorDe = (r: Resultado<Atendimento>): Atendimento => {
  expect(r.ok).toBe(true);
  if (!r.ok) throw new Error("esperava sucesso");
  return r.valor;
};

const duracaoMin = (a: Atendimento) => (a.fim.getTime() - a.inicio.getTime()) / 60000;

// Datas de referência (agora = segunda 01/03/2027 08:00)
// 02/03 terça, 03/03 quarta, 04/03 quinta, 05/03 sexta, 06/03 sábado, 07/03 domingo

describe("VetAgenda", () => {
  // -------------------------------------------------------------------------
  describe("HU01 - Agendamento pelo tutor", () => {
    test("tutor agenda para o próprio animal em horário livre com 2h+ de antecedência", () => {
      const a = valorDe(agendar("tutor1", "rex", "CG1", "CONSULTA", "2027-03-02 09:00"));
      expect(a.animalId).toBe("rex");
      expect(a.veterinarioId).toBe("CG1");
      expect(a.tipo).toBe("CONSULTA");
      expect(a.status).toBe("AGENDADO");
      expect(a.inicio.getTime()).toBe(d("2027-03-02 09:00").getTime());
    });

    test("tutor não pode agendar para animal de outro tutor", () => {
      expect(agendar("tutor1", "thor", "CG1", "CONSULTA", "2027-03-02 09:00").ok).toBe(false);
      expect(agendar("tutor2", "rex", "CG1", "CONSULTA", "2027-03-02 09:00").ok).toBe(false);
    });

    test("tutor não pode agendar com menos de 2 horas de antecedência", () => {
      expect(agendar("tutor1", "rex", "CG1", "CONSULTA", "2027-03-01 09:30").ok).toBe(false);
    });

    test("tutor pode agendar com exatamente 2 horas de antecedência", () => {
      expect(agendar("tutor1", "rex", "CG1", "CONSULTA", "2027-03-01 10:00").ok).toBe(true);
    });

    test("tutor não pode agendar a mais de 60 dias", () => {
      expect(agendar("tutor1", "rex", "CG1", "CONSULTA", "2027-05-03 09:00").ok).toBe(false);
    });

    test("tutor pode agendar dentro de 60 dias", () => {
      expect(agendar("tutor1", "rex", "CG1", "CONSULTA", "2027-04-29 09:00").ok).toBe(true);
    });

    test("usuário inexistente não agenda", () => {
      expect(agendar("fantasma", "rex", "CG1", "CONSULTA", "2027-03-02 09:00").ok).toBe(false);
    });

    test("animal ou veterinário inexistente não agenda", () => {
      expect(agendar("recepcao", "nada", "CG1", "CONSULTA", "2027-03-02 09:00").ok).toBe(false);
      expect(agendar("recepcao", "rex", "NADA", "CONSULTA", "2027-03-02 09:00").ok).toBe(false);
    });
  });

  // -------------------------------------------------------------------------
  describe("HU02 - Agendamento pela recepção", () => {
    test("recepção agenda para qualquer animal", () => {
      expect(agendar("recepcao", "thor", "CG1", "CONSULTA", "2027-03-02 09:00").ok).toBe(true);
      expect(agendar("recepcao", "rex", "CG2", "CONSULTA", "2027-03-02 09:00").ok).toBe(true);
    });

    test("recepção pode agendar com menos de 2 horas de antecedência", () => {
      expect(agendar("recepcao", "thor", "CG1", "CONSULTA", "2027-03-01 09:00").ok).toBe(true);
    });

    test("recepção não pode agendar em horário que já passou", () => {
      agora = d("2027-03-01 10:00");
      expect(agendar("recepcao", "thor", "CG1", "CONSULTA", "2027-03-01 09:00").ok).toBe(false);
    });

    test("recepção não pode agendar a mais de 60 dias", () => {
      expect(agendar("recepcao", "thor", "CG1", "CONSULTA", "2027-05-03 09:00").ok).toBe(false);
    });
  });

  // -------------------------------------------------------------------------
  describe("HU03 - Duração definida pelo tipo", () => {
    test("consulta dura 30 minutos", () => {
      const a = valorDe(agendar("recepcao", "rex", "CG1", "CONSULTA", "2027-03-02 09:00"));
      expect(duracaoMin(a)).toBe(30);
      expect(a.fim.getTime()).toBe(d("2027-03-02 09:30").getTime());
    });

    test("vacina dura 15 minutos", () => {
      const a = valorDe(agendar("recepcao", "rex", "CG1", "VACINA", "2027-03-02 09:00"));
      expect(duracaoMin(a)).toBe(15);
    });

    test("retorno dura 20 minutos", () => {
      const a = valorDe(agendar("tutor1", "rex", "CG1", "RETORNO", "2027-03-02 09:00"));
      expect(duracaoMin(a)).toBe(20);
    });
  });

  // -------------------------------------------------------------------------
  describe("HU04 - Horário de funcionamento", () => {
    test("dia útil: aceita manhã e tarde dentro do expediente", () => {
      expect(agendar("recepcao", "rex", "CG1", "CONSULTA", "2027-03-02 08:00").ok).toBe(true);
      expect(agendar("recepcao", "thor", "CG1", "CONSULTA", "2027-03-02 17:30").ok).toBe(true);
    });

    test("dia útil: aceita consulta que termina exatamente às 12h e começa às 13h", () => {
      expect(agendar("recepcao", "rex", "CG1", "CONSULTA", "2027-03-02 11:30").ok).toBe(true);
      expect(agendar("recepcao", "thor", "CG1", "CONSULTA", "2027-03-02 13:00").ok).toBe(true);
    });

    test("dia útil: recusa consulta às 11h45 (terminaria 12h15)", () => {
      expect(agendar("recepcao", "rex", "CG1", "CONSULTA", "2027-03-02 11:45").ok).toBe(false);
    });

    test("dia útil: recusa no horário de almoço", () => {
      expect(agendar("recepcao", "rex", "CG1", "VACINA", "2027-03-02 12:00").ok).toBe(false);
      expect(agendar("recepcao", "rex", "CG1", "VACINA", "2027-03-02 12:30").ok).toBe(false);
      expect(agendar("recepcao", "rex", "CG1", "CONSULTA", "2027-03-02 12:45").ok).toBe(false);
    });

    test("dia útil: recusa antes das 8h e que passe das 18h", () => {
      expect(agendar("recepcao", "rex", "CG1", "VACINA", "2027-03-02 07:45").ok).toBe(false);
      expect(agendar("recepcao", "rex", "CG1", "CONSULTA", "2027-03-02 17:45").ok).toBe(false);
      expect(agendar("recepcao", "rex", "CG1", "VACINA", "2027-03-02 18:00").ok).toBe(false);
    });

    test("sábado: aceita entre 8h e 12h", () => {
      expect(agendar("recepcao", "rex", "CG1", "CONSULTA", "2027-03-06 09:00").ok).toBe(true);
      expect(agendar("recepcao", "thor", "CG1", "CONSULTA", "2027-03-06 11:30").ok).toBe(true);
    });

    test("sábado: recusa depois das 12h", () => {
      expect(agendar("recepcao", "rex", "CG1", "CONSULTA", "2027-03-06 11:45").ok).toBe(false);
      expect(agendar("recepcao", "rex", "CG1", "CONSULTA", "2027-03-06 13:00").ok).toBe(false);
      expect(agendar("recepcao", "rex", "CG1", "CONSULTA", "2027-03-06 15:00").ok).toBe(false);
    });

    test("domingo: recusa", () => {
      expect(agendar("recepcao", "rex", "CG1", "CONSULTA", "2027-03-07 09:00").ok).toBe(false);
      expect(agendar("tutor1", "rex", "CG1", "CONSULTA", "2027-03-07 14:00").ok).toBe(false);
    });
  });

  // -------------------------------------------------------------------------
  describe("HU05 - Regras por especialidade", () => {
    test("vacina com clínico geral é aceita", () => {
      expect(agendar("recepcao", "rex", "CG2", "VACINA", "2027-03-02 09:00").ok).toBe(true);
    });

    test("vacina com dermatologista ou ortopedista é recusada", () => {
      expect(agendar("recepcao", "rex", "DERM", "VACINA", "2027-03-02 09:00").ok).toBe(false);
      expect(agendar("recepcao", "rex", "ORTO", "VACINA", "2027-03-02 09:00").ok).toBe(false);
    });

    test("consulta com especialista em dia útil é aceita", () => {
      expect(agendar("recepcao", "rex", "DERM", "CONSULTA", "2027-03-02 09:00").ok).toBe(true);
      expect(agendar("recepcao", "thor", "ORTO", "CONSULTA", "2027-03-02 09:00").ok).toBe(true);
    });

    test("sábado com dermatologista ou ortopedista é recusado", () => {
      expect(agendar("recepcao", "rex", "DERM", "CONSULTA", "2027-03-06 09:00").ok).toBe(false);
      expect(agendar("recepcao", "rex", "ORTO", "CONSULTA", "2027-03-06 09:00").ok).toBe(false);
      expect(agendar("tutor1", "rex", "DERM", "RETORNO", "2027-03-06 10:00").ok).toBe(false);
    });
  });

  // -------------------------------------------------------------------------
  describe("HU06 - Sem conflito de horário", () => {
    test("recusa sobreposição com atendimento do mesmo veterinário", () => {
      valorDe(agendar("recepcao", "rex", "CG1", "CONSULTA", "2027-03-02 09:30"));
      expect(agendar("recepcao", "thor", "CG1", "CONSULTA", "2027-03-02 09:45").ok).toBe(false);
      expect(agendar("recepcao", "thor", "CG1", "CONSULTA", "2027-03-02 09:15").ok).toBe(false);
      expect(agendar("recepcao", "thor", "CG1", "CONSULTA", "2027-03-02 09:30").ok).toBe(false);
    });

    test("aceita atendimento que começa exatamente quando o anterior termina", () => {
      valorDe(agendar("recepcao", "rex", "CG1", "CONSULTA", "2027-03-02 09:30"));
      expect(agendar("recepcao", "thor", "CG1", "CONSULTA", "2027-03-02 10:00").ok).toBe(true);
    });

    test("aceita atendimento que termina exatamente quando o próximo começa", () => {
      valorDe(agendar("recepcao", "rex", "CG1", "CONSULTA", "2027-03-02 09:30"));
      expect(agendar("recepcao", "thor", "CG1", "CONSULTA", "2027-03-02 09:00").ok).toBe(true);
    });

    test("outro veterinário no mesmo horário, com outro animal, é aceito", () => {
      valorDe(agendar("recepcao", "rex", "CG1", "CONSULTA", "2027-03-02 09:30"));
      expect(agendar("recepcao", "thor", "CG2", "CONSULTA", "2027-03-02 09:30").ok).toBe(true);
    });

    test("recusa o mesmo animal em horários sobrepostos com outro veterinário", () => {
      valorDe(agendar("recepcao", "rex", "CG1", "CONSULTA", "2027-03-02 09:00"));
      expect(agendar("recepcao", "rex", "CG2", "CONSULTA", "2027-03-02 09:15").ok).toBe(false);
    });

    test("agendamento cancelado não bloqueia o horário", () => {
      const a = valorDe(agendar("recepcao", "rex", "CG1", "CONSULTA", "2027-03-02 09:30"));
      expect(sistema.cancelarAtendimento("recepcao", a.id).ok).toBe(true);
      expect(agendar("recepcao", "thor", "CG1", "CONSULTA", "2027-03-02 09:45").ok).toBe(true);
    });

    test("agendamento cancelado do animal não bloqueia o animal", () => {
      const a = valorDe(agendar("recepcao", "rex", "CG1", "CONSULTA", "2027-03-02 09:00"));
      expect(sistema.cancelarAtendimento("recepcao", a.id).ok).toBe(true);
      expect(agendar("recepcao", "rex", "CG2", "CONSULTA", "2027-03-02 09:15").ok).toBe(true);
    });
  });

  // -------------------------------------------------------------------------
  describe("HU07 - Limite de 2 agendamentos futuros por animal", () => {
    test("tutor não pode marcar um terceiro agendamento futuro", () => {
      valorDe(agendar("tutor1", "rex", "CG1", "CONSULTA", "2027-03-02 09:00"));
      valorDe(agendar("tutor1", "rex", "CG1", "CONSULTA", "2027-03-03 09:00"));
      expect(agendar("tutor1", "rex", "CG1", "CONSULTA", "2027-03-04 09:00").ok).toBe(false);
    });

    test("recepção também não pode marcar um terceiro agendamento futuro", () => {
      valorDe(agendar("recepcao", "rex", "CG1", "CONSULTA", "2027-03-02 09:00"));
      valorDe(agendar("recepcao", "rex", "CG1", "CONSULTA", "2027-03-03 09:00"));
      expect(agendar("recepcao", "rex", "CG2", "VACINA", "2027-03-04 09:00").ok).toBe(false);
    });

    test("o limite é por animal: outro animal do mesmo tutor pode agendar", () => {
      valorDe(agendar("tutor1", "rex", "CG1", "CONSULTA", "2027-03-02 09:00"));
      valorDe(agendar("tutor1", "rex", "CG1", "CONSULTA", "2027-03-03 09:00"));
      expect(agendar("tutor1", "mimi", "CG1", "CONSULTA", "2027-03-04 09:00").ok).toBe(true);
    });

    test("após cancelar um dos agendamentos, aceita outro", () => {
      const a = valorDe(agendar("recepcao", "rex", "CG1", "CONSULTA", "2027-03-02 09:00"));
      valorDe(agendar("recepcao", "rex", "CG1", "CONSULTA", "2027-03-03 09:00"));
      expect(sistema.cancelarAtendimento("recepcao", a.id).ok).toBe(true);
      expect(agendar("recepcao", "rex", "CG1", "CONSULTA", "2027-03-04 09:00").ok).toBe(true);
    });

    test("após um dos agendamentos já ter começado, aceita outro", () => {
      valorDe(agendar("recepcao", "rex", "CG1", "CONSULTA", "2027-03-02 09:00"));
      valorDe(agendar("recepcao", "rex", "CG1", "CONSULTA", "2027-03-03 09:00"));
      agora = d("2027-03-02 09:10");
      expect(agendar("recepcao", "rex", "CG1", "CONSULTA", "2027-03-04 09:00").ok).toBe(true);
    });
  });

  // -------------------------------------------------------------------------
  describe("HU08 - Cancelamento pelo tutor", () => {
    test("tutor cancela com 24h ou mais de antecedência, sem envio de e-mail", () => {
      const a = valorDe(agendar("tutor1", "rex", "CG1", "CONSULTA", "2027-03-03 09:00"));
      notificador.notificar.mockClear();
      const r = sistema.cancelarAtendimento("tutor1", a.id);
      expect(r.ok).toBe(true);
      if (r.ok) expect(r.valor.status).toBe("CANCELADO");
      expect(notificador.notificar).not.toHaveBeenCalled();
    });

    test("tutor cancela com exatamente 24h de antecedência", () => {
      const a = valorDe(agendar("tutor1", "rex", "CG1", "CONSULTA", "2027-03-02 09:00"));
      agora = d("2027-03-01 09:00");
      expect(sistema.cancelarAtendimento("tutor1", a.id).ok).toBe(true);
    });

    test("tutor não pode cancelar com menos de 24h de antecedência", () => {
      const a = valorDe(agendar("tutor1", "rex", "CG1", "CONSULTA", "2027-03-02 09:00"));
      agora = d("2027-03-01 10:00");
      expect(sistema.cancelarAtendimento("tutor1", a.id).ok).toBe(false);
    });

    test("após recusa por prazo, o agendamento continua ativo na agenda", () => {
      const a = valorDe(agendar("tutor1", "rex", "CG1", "CONSULTA", "2027-03-02 09:00"));
      agora = d("2027-03-01 10:00");
      expect(sistema.cancelarAtendimento("tutor1", a.id).ok).toBe(false);
      const agenda = sistema.listarAgenda("CG1", d("2027-03-02 00:00"));
      expect(agenda.map((x) => x.id)).toContain(a.id);
    });

    test("tutor não pode cancelar agendamento de animal de outro tutor", () => {
      const a = valorDe(agendar("tutor1", "rex", "CG1", "CONSULTA", "2027-03-05 09:00"));
      expect(sistema.cancelarAtendimento("tutor2", a.id).ok).toBe(false);
    });

    test("cancelar atendimento inexistente falha", () => {
      expect(sistema.cancelarAtendimento("tutor1", "inexistente").ok).toBe(false);
      expect(sistema.cancelarAtendimento("recepcao", "inexistente").ok).toBe(false);
    });
  });

  // -------------------------------------------------------------------------
  describe("HU09 - Cancelamento pela recepção", () => {
    test("recepção cancela em cima da hora", () => {
      const a = valorDe(agendar("tutor1", "rex", "CG1", "CONSULTA", "2027-03-02 09:00"));
      agora = d("2027-03-02 08:50");
      const r = sistema.cancelarAtendimento("recepcao", a.id);
      expect(r.ok).toBe(true);
      if (r.ok) expect(r.valor.status).toBe("CANCELADO");
    });

    test("recepção cancela agendamento de qualquer tutor", () => {
      const a = valorDe(agendar("tutor2", "thor", "CG1", "CONSULTA", "2027-03-05 09:00"));
      expect(sistema.cancelarAtendimento("recepcao", a.id).ok).toBe(true);
    });

    test("cancelamento pela recepção envia e-mail ao tutor do animal", () => {
      const a = valorDe(agendar("recepcao", "rex", "CG1", "CONSULTA", "2027-03-02 09:00"));
      notificador.notificar.mockClear();
      expect(sistema.cancelarAtendimento("recepcao", a.id).ok).toBe(true);
      expect(notificador.notificar).toHaveBeenCalledWith("carla@email.com", expect.any(String));
      expect(notificador.notificar).not.toHaveBeenCalledWith("diego@email.com", expect.anything());
    });
  });

  // -------------------------------------------------------------------------
  describe("HU10 - Agenda do dia do veterinário", () => {
    test("lista apenas os atendimentos do veterinário, em ordem de início", () => {
      const a2 = valorDe(agendar("recepcao", "thor", "CG1", "CONSULTA", "2027-03-02 14:00"));
      const a1 = valorDe(agendar("recepcao", "rex", "CG1", "CONSULTA", "2027-03-02 09:00"));
      valorDe(agendar("recepcao", "mimi", "CG2", "CONSULTA", "2027-03-02 10:00"));
      const agenda = sistema.listarAgenda("CG1", d("2027-03-02 00:00"));
      expect(agenda.map((x) => x.id)).toEqual([a1.id, a2.id]);
      agenda.forEach((x) => expect(x.veterinarioId).toBe("CG1"));
    });

    test("não lista atendimentos de outras datas", () => {
      valorDe(agendar("recepcao", "rex", "CG1", "CONSULTA", "2027-03-03 09:00"));
      const a = valorDe(agendar("recepcao", "thor", "CG1", "CONSULTA", "2027-03-02 09:00"));
      const agenda = sistema.listarAgenda("CG1", d("2027-03-02 00:00"));
      expect(agenda.map((x) => x.id)).toEqual([a.id]);
    });

    test("não lista atendimentos cancelados", () => {
      const a = valorDe(agendar("recepcao", "rex", "CG1", "CONSULTA", "2027-03-02 09:00"));
      const b = valorDe(agendar("recepcao", "thor", "CG1", "CONSULTA", "2027-03-02 10:00"));
      expect(sistema.cancelarAtendimento("recepcao", a.id).ok).toBe(true);
      const agenda = sistema.listarAgenda("CG1", d("2027-03-02 00:00"));
      expect(agenda.map((x) => x.id)).toEqual([b.id]);
    });

    test("agenda vazia quando não há atendimentos", () => {
      expect(sistema.listarAgenda("DERM", d("2027-03-02 00:00"))).toEqual([]);
    });

    test("itens da agenda não expõem telefone nem endereço do tutor", () => {
      valorDe(agendar("recepcao", "rex", "CG1", "CONSULTA", "2027-03-02 09:00"));
      const agenda = sistema.listarAgenda("CG1", d("2027-03-02 00:00"));
      expect(agenda.length).toBe(1);
      agenda.forEach((x) => {
        expect(x).not.toHaveProperty("telefone");
        expect(x).not.toHaveProperty("endereco");
        expect(JSON.stringify(x)).not.toContain("carla@email.com");
      });
    });
  });
});
```
