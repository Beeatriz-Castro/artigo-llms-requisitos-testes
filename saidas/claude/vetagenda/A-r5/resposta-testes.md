```typescript
// arquivo: testes/sistema-vetagenda.test.ts
import { SistemaVetAgenda } from "../src/sistema-vetagenda";
import { Animal, Atendimento, Notificador, Resultado, Usuario, Veterinario } from "../src/tipos";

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

function valor<T>(r: Resultado<T>): T {
  expect(r.ok).toBe(true);
  if (!r.ok) throw new Error("operação deveria ter sucesso");
  return r.valor;
}

const minutos = (a: Atendimento) => (a.fim.getTime() - a.inicio.getTime()) / 60000;

// Datas de referência (março de 2027):
// 01 seg, 02 ter, 03 qua, 04 qui, 05 sex, 06 sáb, 07 dom.

describe("VetAgenda", () => {
  // -------------------------------------------------------------------------
  describe("HU01: agendamento pelo tutor", () => {
    test("tutor agenda para animal próprio em horário válido", () => {
      const r = sistema.agendarAtendimento("tutor1", "rex", "CG1", "CONSULTA", d("2027-03-02 09:00"));
      const a = valor(r);
      expect(a.animalId).toBe("rex");
      expect(a.veterinarioId).toBe("CG1");
      expect(a.tipo).toBe("CONSULTA");
      expect(a.status).toBe("AGENDADO");
      expect(a.inicio.getTime()).toBe(d("2027-03-02 09:00").getTime());
    });

    test("tutor não pode agendar para animal de outro tutor", () => {
      const r = sistema.agendarAtendimento("tutor1", "thor", "CG1", "CONSULTA", d("2027-03-02 09:00"));
      expect(r.ok).toBe(false);
    });

    test("tutor não pode agendar com menos de 2 horas de antecedência", () => {
      const r = sistema.agendarAtendimento("tutor1", "rex", "CG1", "CONSULTA", d("2027-03-01 09:30"));
      expect(r.ok).toBe(false);
    });

    test("tutor pode agendar com exatamente 2 horas de antecedência", () => {
      const r = sistema.agendarAtendimento("tutor1", "rex", "CG1", "CONSULTA", d("2027-03-01 10:00"));
      expect(r.ok).toBe(true);
    });

    test("tutor não pode agendar a mais de 60 dias", () => {
      const r = sistema.agendarAtendimento("tutor1", "rex", "CG1", "CONSULTA", d("2027-05-03 09:00"));
      expect(r.ok).toBe(false);
    });

    test("tutor pode agendar dentro de 60 dias", () => {
      const r = sistema.agendarAtendimento("tutor1", "rex", "CG1", "CONSULTA", d("2027-04-29 09:00"));
      expect(r.ok).toBe(true);
    });
  });

  // -------------------------------------------------------------------------
  describe("HU02: agendamento pela recepção", () => {
    test("recepção agenda para qualquer animal", () => {
      expect(sistema.agendarAtendimento("recepcao", "thor", "CG1", "CONSULTA", d("2027-03-02 09:00")).ok).toBe(true);
      expect(sistema.agendarAtendimento("recepcao", "rex", "CG2", "CONSULTA", d("2027-03-02 09:00")).ok).toBe(true);
    });

    test("recepção pode agendar começando agora", () => {
      const r = sistema.agendarAtendimento("recepcao", "rex", "CG1", "CONSULTA", d("2027-03-01 08:00"));
      expect(r.ok).toBe(true);
    });

    test("recepção pode agendar com menos de 2 horas de antecedência", () => {
      const r = sistema.agendarAtendimento("recepcao", "rex", "CG1", "CONSULTA", d("2027-03-01 09:00"));
      expect(r.ok).toBe(true);
    });

    test("recepção não pode agendar a mais de 60 dias", () => {
      const r = sistema.agendarAtendimento("recepcao", "rex", "CG1", "CONSULTA", d("2027-05-03 09:00"));
      expect(r.ok).toBe(false);
    });
  });

  // -------------------------------------------------------------------------
  describe("HU03: duração pelo tipo", () => {
    test("consulta dura 30 minutos", () => {
      const a = valor(sistema.agendarAtendimento("tutor1", "rex", "CG1", "CONSULTA", d("2027-03-02 09:00")));
      expect(minutos(a)).toBe(30);
    });

    test("vacina dura 15 minutos", () => {
      const a = valor(sistema.agendarAtendimento("tutor1", "rex", "CG1", "VACINA", d("2027-03-02 09:00")));
      expect(minutos(a)).toBe(15);
    });

    test("retorno dura 20 minutos", () => {
      const a = valor(sistema.agendarAtendimento("tutor1", "rex", "CG1", "RETORNO", d("2027-03-02 09:00")));
      expect(minutos(a)).toBe(20);
    });
  });

  // -------------------------------------------------------------------------
  describe("HU04: horário de funcionamento", () => {
    test("dia útil: aceita no início da manhã (8h)", () => {
      expect(sistema.agendarAtendimento("recepcao", "rex", "CG1", "CONSULTA", d("2027-03-02 08:00")).ok).toBe(true);
    });

    test("dia útil: recusa antes das 8h", () => {
      expect(sistema.agendarAtendimento("recepcao", "rex", "CG1", "CONSULTA", d("2027-03-02 07:45")).ok).toBe(false);
    });

    test("dia útil: aceita consulta que termina exatamente às 12h", () => {
      expect(sistema.agendarAtendimento("recepcao", "rex", "CG1", "CONSULTA", d("2027-03-02 11:30")).ok).toBe(true);
    });

    test("dia útil: recusa consulta às 11h45 (terminaria no almoço)", () => {
      expect(sistema.agendarAtendimento("recepcao", "rex", "CG1", "CONSULTA", d("2027-03-02 11:45")).ok).toBe(false);
    });

    test("dia útil: aceita vacina às 11h45 (termina às 12h)", () => {
      expect(sistema.agendarAtendimento("recepcao", "rex", "CG1", "VACINA", d("2027-03-02 11:45")).ok).toBe(true);
    });

    test("dia útil: recusa durante o almoço", () => {
      expect(sistema.agendarAtendimento("recepcao", "rex", "CG1", "CONSULTA", d("2027-03-02 12:00")).ok).toBe(false);
      expect(sistema.agendarAtendimento("recepcao", "mimi", "CG2", "VACINA", d("2027-03-02 12:30")).ok).toBe(false);
    });

    test("dia útil: aceita às 13h", () => {
      expect(sistema.agendarAtendimento("recepcao", "rex", "CG1", "CONSULTA", d("2027-03-02 13:00")).ok).toBe(true);
    });

    test("dia útil: aceita consulta que termina às 18h", () => {
      expect(sistema.agendarAtendimento("recepcao", "rex", "CG1", "CONSULTA", d("2027-03-02 17:30")).ok).toBe(true);
    });

    test("dia útil: recusa consulta que passaria das 18h", () => {
      expect(sistema.agendarAtendimento("recepcao", "rex", "CG1", "CONSULTA", d("2027-03-02 17:45")).ok).toBe(false);
    });

    test("dia útil: recusa após as 18h", () => {
      expect(sistema.agendarAtendimento("recepcao", "rex", "CG1", "VACINA", d("2027-03-02 18:00")).ok).toBe(false);
    });

    test("sábado: aceita entre 8h e 12h", () => {
      expect(sistema.agendarAtendimento("recepcao", "rex", "CG1", "CONSULTA", d("2027-03-06 08:00")).ok).toBe(true);
      expect(sistema.agendarAtendimento("recepcao", "thor", "CG1", "CONSULTA", d("2027-03-06 11:30")).ok).toBe(true);
    });

    test("sábado: recusa se passar das 12h", () => {
      expect(sistema.agendarAtendimento("recepcao", "rex", "CG1", "CONSULTA", d("2027-03-06 11:45")).ok).toBe(false);
    });

    test("sábado: recusa à tarde", () => {
      expect(sistema.agendarAtendimento("recepcao", "rex", "CG1", "CONSULTA", d("2027-03-06 13:00")).ok).toBe(false);
      expect(sistema.agendarAtendimento("recepcao", "thor", "CG1", "CONSULTA", d("2027-03-06 15:00")).ok).toBe(false);
    });

    test("domingo: recusa", () => {
      expect(sistema.agendarAtendimento("recepcao", "rex", "CG1", "CONSULTA", d("2027-03-07 09:00")).ok).toBe(false);
      expect(sistema.agendarAtendimento("tutor1", "rex", "CG1", "CONSULTA", d("2027-03-07 14:00")).ok).toBe(false);
    });
  });

  // -------------------------------------------------------------------------
  describe("HU05: regras por especialidade", () => {
    test("vacina com clínico geral é aceita", () => {
      expect(sistema.agendarAtendimento("tutor1", "rex", "CG2", "VACINA", d("2027-03-02 09:00")).ok).toBe(true);
    });

    test("vacina com dermatologista é recusada", () => {
      expect(sistema.agendarAtendimento("tutor1", "rex", "DERM", "VACINA", d("2027-03-02 09:00")).ok).toBe(false);
    });

    test("vacina com ortopedista é recusada", () => {
      expect(sistema.agendarAtendimento("tutor1", "rex", "ORTO", "VACINA", d("2027-03-02 09:00")).ok).toBe(false);
    });

    test("consulta com especialista em dia útil é aceita", () => {
      expect(sistema.agendarAtendimento("tutor1", "rex", "DERM", "CONSULTA", d("2027-03-02 09:00")).ok).toBe(true);
      expect(sistema.agendarAtendimento("tutor1", "mimi", "ORTO", "CONSULTA", d("2027-03-02 09:00")).ok).toBe(true);
    });

    test("sábado com dermatologista é recusado", () => {
      expect(sistema.agendarAtendimento("recepcao", "rex", "DERM", "CONSULTA", d("2027-03-06 09:00")).ok).toBe(false);
    });

    test("sábado com ortopedista é recusado", () => {
      expect(sistema.agendarAtendimento("recepcao", "rex", "ORTO", "CONSULTA", d("2027-03-06 09:00")).ok).toBe(false);
    });

    test("sábado com clínico geral segue as demais regras", () => {
      expect(sistema.agendarAtendimento("tutor1", "rex", "CG2", "VACINA", d("2027-03-06 09:00")).ok).toBe(true);
    });
  });

  // -------------------------------------------------------------------------
  describe("HU06: conflitos de horário", () => {
    beforeEach(() => {
      valor(sistema.agendarAtendimento("recepcao", "rex", "CG1", "CONSULTA", d("2027-03-02 09:30")));
    });

    test("recusa sobreposição com o mesmo veterinário", () => {
      expect(sistema.agendarAtendimento("recepcao", "thor", "CG1", "CONSULTA", d("2027-03-02 09:45")).ok).toBe(false);
    });

    test("recusa atendimento que termina dentro de outro do veterinário", () => {
      expect(sistema.agendarAtendimento("recepcao", "thor", "CG1", "CONSULTA", d("2027-03-02 09:15")).ok).toBe(false);
    });

    test("recusa mesmo horário de início com o mesmo veterinário", () => {
      expect(sistema.agendarAtendimento("recepcao", "thor", "CG1", "VACINA", d("2027-03-02 09:30")).ok).toBe(false);
    });

    test("aceita atendimento começando quando o outro termina", () => {
      expect(sistema.agendarAtendimento("recepcao", "thor", "CG1", "CONSULTA", d("2027-03-02 10:00")).ok).toBe(true);
    });

    test("aceita atendimento terminando quando o outro começa", () => {
      expect(sistema.agendarAtendimento("recepcao", "thor", "CG1", "CONSULTA", d("2027-03-02 09:00")).ok).toBe(true);
    });

    test("outro veterinário no mesmo horário com outro animal é aceito", () => {
      expect(sistema.agendarAtendimento("recepcao", "thor", "CG2", "CONSULTA", d("2027-03-02 09:30")).ok).toBe(true);
    });

    test("recusa o mesmo animal com outro veterinário em horário sobreposto", () => {
      expect(sistema.agendarAtendimento("recepcao", "rex", "CG2", "CONSULTA", d("2027-03-02 09:45")).ok).toBe(false);
    });

    test("atendimento cancelado não gera conflito", () => {
      const r = sistema.agendarAtendimento("recepcao", "thor", "CG2", "CONSULTA", d("2027-03-03 09:00"));
      const a = valor(r);
      valor(sistema.cancelarAtendimento("recepcao", a.id));
      expect(sistema.agendarAtendimento("recepcao", "mimi", "CG2", "CONSULTA", d("2027-03-03 09:00")).ok).toBe(true);
    });
  });

  // -------------------------------------------------------------------------
  describe("HU07: limite de 2 agendamentos futuros por animal", () => {
    test("tutor não pode marcar o terceiro agendamento futuro", () => {
      valor(sistema.agendarAtendimento("tutor1", "rex", "CG1", "CONSULTA", d("2027-03-02 09:00")));
      valor(sistema.agendarAtendimento("tutor1", "rex", "CG1", "CONSULTA", d("2027-03-03 09:00")));
      expect(sistema.agendarAtendimento("tutor1", "rex", "CG1", "CONSULTA", d("2027-03-04 09:00")).ok).toBe(false);
    });

    test("recepção também não pode marcar o terceiro agendamento futuro", () => {
      valor(sistema.agendarAtendimento("recepcao", "rex", "CG1", "CONSULTA", d("2027-03-02 09:00")));
      valor(sistema.agendarAtendimento("recepcao", "rex", "CG1", "CONSULTA", d("2027-03-03 09:00")));
      expect(sistema.agendarAtendimento("recepcao", "rex", "CG1", "CONSULTA", d("2027-03-04 09:00")).ok).toBe(false);
    });

    test("o limite é por animal: outro animal do mesmo tutor pode agendar", () => {
      valor(sistema.agendarAtendimento("tutor1", "rex", "CG1", "CONSULTA", d("2027-03-02 09:00")));
      valor(sistema.agendarAtendimento("tutor1", "rex", "CG1", "CONSULTA", d("2027-03-03 09:00")));
      expect(sistema.agendarAtendimento("tutor1", "mimi", "CG1", "CONSULTA", d("2027-03-04 09:00")).ok).toBe(true);
    });

    test("após cancelar um dos dois, novo agendamento é aceito", () => {
      const a1 = valor(sistema.agendarAtendimento("tutor1", "rex", "CG1", "CONSULTA", d("2027-03-03 09:00")));
      valor(sistema.agendarAtendimento("tutor1", "rex", "CG1", "CONSULTA", d("2027-03-04 09:00")));
      valor(sistema.cancelarAtendimento("tutor1", a1.id));
      expect(sistema.agendarAtendimento("tutor1", "rex", "CG1", "CONSULTA", d("2027-03-05 09:00")).ok).toBe(true);
    });

    test("após um dos dois já ter começado, novo agendamento é aceito", () => {
      valor(sistema.agendarAtendimento("recepcao", "rex", "CG1", "CONSULTA", d("2027-03-02 09:00")));
      valor(sistema.agendarAtendimento("recepcao", "rex", "CG1", "CONSULTA", d("2027-03-03 09:00")));
      agora = d("2027-03-02 09:10");
      expect(sistema.agendarAtendimento("recepcao", "rex", "CG1", "CONSULTA", d("2027-03-04 09:00")).ok).toBe(true);
    });
  });

  // -------------------------------------------------------------------------
  describe("HU08: cancelamento pelo tutor", () => {
    test("tutor cancela com 24 horas ou mais de antecedência", () => {
      const a = valor(sistema.agendarAtendimento("tutor1", "rex", "CG1", "CONSULTA", d("2027-03-03 09:00")));
      const c = valor(sistema.cancelarAtendimento("tutor1", a.id));
      expect(c.status).toBe("CANCELADO");
    });

    test("tutor cancela com exatamente 24 horas de antecedência", () => {
      const a = valor(sistema.agendarAtendimento("tutor1", "rex", "CG1", "CONSULTA", d("2027-03-02 08:00")));
      expect(sistema.cancelarAtendimento("tutor1", a.id).ok).toBe(true);
    });

    test("tutor não cancela com menos de 24 horas", () => {
      const a = valor(sistema.agendarAtendimento("tutor1", "rex", "CG1", "CONSULTA", d("2027-03-02 09:00")));
      agora = d("2027-03-01 10:00");
      expect(sistema.cancelarAtendimento("tutor1", a.id).ok).toBe(false);
    });

    test("tutor não cancela atendimento de animal de outro tutor", () => {
      const a = valor(sistema.agendarAtendimento("tutor2", "thor", "CG1", "CONSULTA", d("2027-03-03 09:00")));
      expect(sistema.cancelarAtendimento("tutor1", a.id).ok).toBe(false);
    });

    test("cancelamento recusado mantém o atendimento na agenda", () => {
      const a = valor(sistema.agendarAtendimento("tutor2", "thor", "CG1", "CONSULTA", d("2027-03-03 09:00")));
      sistema.cancelarAtendimento("tutor1", a.id);
      expect(sistema.listarAgenda("CG1", d("2027-03-03 00:00")).map((x) => x.id)).toContain(a.id);
    });

    test("cancelamento pelo próprio tutor não envia e-mail", () => {
      const a = valor(sistema.agendarAtendimento("tutor1", "rex", "CG1", "CONSULTA", d("2027-03-03 09:00")));
      notificador.notificar.mockClear();
      valor(sistema.cancelarAtendimento("tutor1", a.id));
      expect(notificador.notificar).not.toHaveBeenCalled();
    });
  });

  // -------------------------------------------------------------------------
  describe("HU09: cancelamento pela recepção", () => {
    test("recepção cancela mesmo com menos de 24 horas", () => {
      const a = valor(sistema.agendarAtendimento("tutor1", "rex", "CG1", "CONSULTA", d("2027-03-01 13:00")));
      const c = valor(sistema.cancelarAtendimento("recepcao", a.id));
      expect(c.status).toBe("CANCELADO");
    });

    test("recepção cancela com mais de 24 horas", () => {
      const a = valor(sistema.agendarAtendimento("tutor2", "thor", "CG1", "CONSULTA", d("2027-03-05 09:00")));
      expect(sistema.cancelarAtendimento("recepcao", a.id).ok).toBe(true);
    });

    test("cancelamento pela recepção envia e-mail ao tutor", () => {
      const a = valor(sistema.agendarAtendimento("tutor1", "rex", "CG1", "CONSULTA", d("2027-03-01 13:00")));
      notificador.notificar.mockClear();
      valor(sistema.cancelarAtendimento("recepcao", a.id));
      expect(notificador.notificar).toHaveBeenCalledWith("carla@email.com", expect.any(String));
    });

    test("e-mail vai para o tutor correto", () => {
      const a = valor(sistema.agendarAtendimento("recepcao", "thor", "CG1", "CONSULTA", d("2027-03-02 09:00")));
      notificador.notificar.mockClear();
      valor(sistema.cancelarAtendimento("recepcao", a.id));
      expect(notificador.notificar).toHaveBeenCalledWith("diego@email.com", expect.any(String));
      expect(notificador.notificar).not.toHaveBeenCalledWith("carla@email.com", expect.anything());
    });
  });

  // -------------------------------------------------------------------------
  describe("HU10: agenda do dia do veterinário", () => {
    test("lista só os atendimentos do veterinário naquele dia, em ordem crescente", () => {
      const a3 = valor(sistema.agendarAtendimento("recepcao", "thor", "CG1", "CONSULTA", d("2027-03-02 15:00")));
      const a1 = valor(sistema.agendarAtendimento("recepcao", "rex", "CG1", "CONSULTA", d("2027-03-02 09:00")));
      const a2 = valor(sistema.agendarAtendimento("recepcao", "mimi", "CG1", "VACINA", d("2027-03-02 10:00")));
      // outro veterinário, mesmo dia
      valor(sistema.agendarAtendimento("recepcao", "thor", "CG2", "CONSULTA", d("2027-03-02 09:00")));
      // mesmo veterinário, outro dia
      valor(sistema.agendarAtendimento("recepcao", "rex", "CG1", "CONSULTA", d("2027-03-03 09:00")));

      const agenda = sistema.listarAgenda("CG1", d("2027-03-02 00:00"));
      expect(agenda.map((x) => x.id)).toEqual([a1.id, a2.id, a3.id]);
    });

    test("atendimentos cancelados não aparecem", () => {
      const a1 = valor(sistema.agendarAtendimento("recepcao", "rex", "CG1", "CONSULTA", d("2027-03-02 09:00")));
      const a2 = valor(sistema.agendarAtendimento("recepcao", "thor", "CG1", "CONSULTA", d("2027-03-02 10:00")));
      valor(sistema.cancelarAtendimento("recepcao", a1.id));

      const agenda = sistema.listarAgenda("CG1", d("2027-03-02 00:00"));
      expect(agenda.map((x) => x.id)).toEqual([a2.id]);
    });

    test("dia sem atendimentos retorna lista vazia", () => {
      expect(sistema.listarAgenda("DERM", d("2027-03-02 00:00"))).toEqual([]);
    });
  });
});
```
