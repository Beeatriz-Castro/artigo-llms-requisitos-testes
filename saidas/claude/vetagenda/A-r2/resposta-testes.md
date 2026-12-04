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

const MINUTO = 60 * 1000;

/** Agenda e exige sucesso, devolvendo o atendimento criado. */
function agendarOk(
  usuarioId: string,
  animalId: string,
  veterinarioId: string,
  tipo: "CONSULTA" | "VACINA" | "RETORNO",
  inicio: Date,
): Atendimento {
  const r = sistema.agendarAtendimento(usuarioId, animalId, veterinarioId, tipo, inicio);
  expect(r.ok).toBe(true);
  if (!r.ok) throw new Error("agendamento deveria ter sido aceito");
  return r.valor;
}

function valorDe<T>(r: Resultado<T>): T {
  if (!r.ok) throw new Error("resultado deveria ser sucesso");
  return r.valor;
}

function duracaoMin(a: Atendimento): number {
  return (a.fim.getTime() - a.inicio.getTime()) / MINUTO;
}

describe("VetAgenda", () => {
  // -------------------------------------------------------------------------
  describe("HU01 – Tutor agenda atendimento pelo site", () => {
    test("tutor agenda para o próprio animal em horário livre e válido", () => {
      const r = sistema.agendarAtendimento("tutor1", "rex", "CG1", "CONSULTA", d("2027-03-02 09:00"));
      expect(r.ok).toBe(true);
      const a = valorDe(r);
      expect(a.animalId).toBe("rex");
      expect(a.veterinarioId).toBe("CG1");
      expect(a.tipo).toBe("CONSULTA");
      expect(a.inicio.getTime()).toBe(d("2027-03-02 09:00").getTime());
      expect(a.status).toBe("AGENDADO");
    });

    test("tutor não pode agendar para animal de outro tutor", () => {
      const r = sistema.agendarAtendimento("tutor1", "thor", "CG1", "CONSULTA", d("2027-03-02 09:00"));
      expect(r.ok).toBe(false);
    });

    test("tutor não pode agendar com menos de 2 horas de antecedência", () => {
      const r = sistema.agendarAtendimento("tutor1", "rex", "CG1", "CONSULTA", d("2027-03-01 09:30"));
      expect(r.ok).toBe(false);
    });

    test("tutor não pode agendar para o momento atual", () => {
      const r = sistema.agendarAtendimento("tutor1", "rex", "CG1", "CONSULTA", d("2027-03-01 08:00"));
      expect(r.ok).toBe(false);
    });

    test("tutor pode agendar com exatamente 2 horas de antecedência", () => {
      const r = sistema.agendarAtendimento("tutor1", "rex", "CG1", "CONSULTA", d("2027-03-01 10:00"));
      expect(r.ok).toBe(true);
    });

    test("tutor pode agendar com mais de 2 horas de antecedência no mesmo dia", () => {
      const r = sistema.agendarAtendimento("tutor1", "rex", "CG1", "CONSULTA", d("2027-03-01 14:00"));
      expect(r.ok).toBe(true);
    });

    test("não é possível agendar no passado", () => {
      agora = d("2027-03-02 10:00");
      const r = sistema.agendarAtendimento("tutor1", "rex", "CG1", "CONSULTA", d("2027-03-01 14:00"));
      expect(r.ok).toBe(false);
    });

    test("usuário, animal ou veterinário inexistente é recusado", () => {
      expect(
        sistema.agendarAtendimento("ninguem", "rex", "CG1", "CONSULTA", d("2027-03-02 09:00")).ok,
      ).toBe(false);
      expect(
        sistema.agendarAtendimento("recepcao", "fantasma", "CG1", "CONSULTA", d("2027-03-02 09:00")).ok,
      ).toBe(false);
      expect(
        sistema.agendarAtendimento("recepcao", "rex", "VET_X", "CONSULTA", d("2027-03-02 09:00")).ok,
      ).toBe(false);
    });
  });

  // -------------------------------------------------------------------------
  describe("HU02 – Recepção agenda para qualquer animal", () => {
    test("recepção agenda para animal de qualquer tutor", () => {
      expect(
        sistema.agendarAtendimento("recepcao", "thor", "CG1", "CONSULTA", d("2027-03-02 09:00")).ok,
      ).toBe(true);
      expect(
        sistema.agendarAtendimento("recepcao", "rex", "CG2", "CONSULTA", d("2027-03-02 09:00")).ok,
      ).toBe(true);
    });

    test("recepção pode agendar com menos de 2 horas de antecedência", () => {
      const r = sistema.agendarAtendimento("recepcao", "rex", "CG1", "CONSULTA", d("2027-03-01 08:30"));
      expect(r.ok).toBe(true);
    });

    test("recepção pode agendar para o momento atual", () => {
      const r = sistema.agendarAtendimento("recepcao", "rex", "CG1", "CONSULTA", d("2027-03-01 08:00"));
      expect(r.ok).toBe(true);
    });
  });

  // -------------------------------------------------------------------------
  describe("HU03 – Duração definida pelo tipo", () => {
    test("consulta dura 30 minutos", () => {
      const a = agendarOk("tutor1", "rex", "CG1", "CONSULTA", d("2027-03-02 09:00"));
      expect(duracaoMin(a)).toBe(30);
      expect(a.fim.getTime()).toBe(d("2027-03-02 09:30").getTime());
    });

    test("vacina dura 15 minutos", () => {
      const a = agendarOk("tutor1", "rex", "CG1", "VACINA", d("2027-03-02 09:00"));
      expect(duracaoMin(a)).toBe(15);
    });

    test("retorno dura 20 minutos", () => {
      const a = agendarOk("tutor1", "rex", "CG1", "RETORNO", d("2027-03-02 09:00"));
      expect(duracaoMin(a)).toBe(20);
    });
  });

  // -------------------------------------------------------------------------
  describe("HU04 – Horário de funcionamento", () => {
    test("aceita atendimento que termina exatamente às 12h", () => {
      expect(
        sistema.agendarAtendimento("recepcao", "rex", "CG1", "CONSULTA", d("2027-03-02 11:30")).ok,
      ).toBe(true);
    });

    test("recusa consulta às 11h45 (invade o almoço)", () => {
      expect(
        sistema.agendarAtendimento("recepcao", "rex", "CG1", "CONSULTA", d("2027-03-02 11:45")).ok,
      ).toBe(false);
    });

    test("recusa atendimento começando no horário de almoço", () => {
      expect(
        sistema.agendarAtendimento("recepcao", "rex", "CG1", "VACINA", d("2027-03-02 12:00")).ok,
      ).toBe(false);
      expect(
        sistema.agendarAtendimento("recepcao", "rex", "CG1", "VACINA", d("2027-03-02 12:30")).ok,
      ).toBe(false);
    });

    test("aceita atendimento começando às 13h", () => {
      expect(
        sistema.agendarAtendimento("recepcao", "rex", "CG1", "CONSULTA", d("2027-03-02 13:00")).ok,
      ).toBe(true);
    });

    test("aceita atendimento começando às 8h", () => {
      expect(
        sistema.agendarAtendimento("recepcao", "rex", "CG1", "CONSULTA", d("2027-03-02 08:00")).ok,
      ).toBe(true);
    });

    test("aceita atendimento que termina exatamente às 18h", () => {
      expect(
        sistema.agendarAtendimento("recepcao", "rex", "CG1", "CONSULTA", d("2027-03-02 17:30")).ok,
      ).toBe(true);
    });

    test("recusa atendimento que termina depois das 18h", () => {
      expect(
        sistema.agendarAtendimento("recepcao", "rex", "CG1", "CONSULTA", d("2027-03-02 17:45")).ok,
      ).toBe(false);
    });

    test("recusa atendimento antes das 8h", () => {
      expect(
        sistema.agendarAtendimento("recepcao", "rex", "CG1", "VACINA", d("2027-03-02 07:45")).ok,
      ).toBe(false);
    });

    test("recusa atendimento depois das 18h", () => {
      expect(
        sistema.agendarAtendimento("recepcao", "rex", "CG1", "VACINA", d("2027-03-02 18:00")).ok,
      ).toBe(false);
    });

    test("sábado: aceita atendimento que termina até 12h", () => {
      expect(
        sistema.agendarAtendimento("recepcao", "rex", "CG1", "CONSULTA", d("2027-03-06 11:30")).ok,
      ).toBe(true);
    });

    test("sábado: recusa atendimento que termina depois das 12h", () => {
      expect(
        sistema.agendarAtendimento("recepcao", "rex", "CG1", "CONSULTA", d("2027-03-06 11:45")).ok,
      ).toBe(false);
    });

    test("sábado: recusa atendimento à tarde", () => {
      expect(
        sistema.agendarAtendimento("recepcao", "rex", "CG1", "CONSULTA", d("2027-03-06 14:00")).ok,
      ).toBe(false);
    });

    test("domingo: recusa qualquer atendimento", () => {
      expect(
        sistema.agendarAtendimento("recepcao", "rex", "CG1", "CONSULTA", d("2027-03-07 09:00")).ok,
      ).toBe(false);
      expect(
        sistema.agendarAtendimento("tutor1", "rex", "CG1", "VACINA", d("2027-03-07 10:00")).ok,
      ).toBe(false);
    });
  });

  // -------------------------------------------------------------------------
  describe("HU05 – Especialidade e dia", () => {
    test("dermatologista não aplica vacina", () => {
      expect(
        sistema.agendarAtendimento("recepcao", "rex", "DERM", "VACINA", d("2027-03-02 09:00")).ok,
      ).toBe(false);
    });

    test("ortopedista não aplica vacina", () => {
      expect(
        sistema.agendarAtendimento("recepcao", "rex", "ORTO", "VACINA", d("2027-03-02 09:00")).ok,
      ).toBe(false);
    });

    test("clínico geral aplica vacina", () => {
      expect(
        sistema.agendarAtendimento("recepcao", "rex", "CG2", "VACINA", d("2027-03-02 09:00")).ok,
      ).toBe(true);
    });

    test("especialistas fazem consulta em dia útil", () => {
      expect(
        sistema.agendarAtendimento("recepcao", "rex", "DERM", "CONSULTA", d("2027-03-02 09:00")).ok,
      ).toBe(true);
      expect(
        sistema.agendarAtendimento("recepcao", "thor", "ORTO", "CONSULTA", d("2027-03-02 09:00")).ok,
      ).toBe(true);
    });

    test("sábado: recusa agendamento com dermatologista", () => {
      expect(
        sistema.agendarAtendimento("recepcao", "rex", "DERM", "CONSULTA", d("2027-03-06 09:00")).ok,
      ).toBe(false);
    });

    test("sábado: recusa agendamento com ortopedista", () => {
      expect(
        sistema.agendarAtendimento("recepcao", "rex", "ORTO", "CONSULTA", d("2027-03-06 09:00")).ok,
      ).toBe(false);
    });
  });

  // -------------------------------------------------------------------------
  describe("HU06 – Sem conflito de horário", () => {
    beforeEach(() => {
      // CG1 ocupado das 9h30 às 10h com o Rex
      agendarOk("recepcao", "rex", "CG1", "CONSULTA", d("2027-03-02 09:30"));
    });

    test("recusa atendimento do mesmo veterinário que começa durante outro", () => {
      expect(
        sistema.agendarAtendimento("recepcao", "thor", "CG1", "VACINA", d("2027-03-02 09:45")).ok,
      ).toBe(false);
    });

    test("recusa atendimento do mesmo veterinário que termina durante outro", () => {
      expect(
        sistema.agendarAtendimento("recepcao", "thor", "CG1", "CONSULTA", d("2027-03-02 09:15")).ok,
      ).toBe(false);
    });

    test("recusa atendimento no mesmo horário exato", () => {
      expect(
        sistema.agendarAtendimento("recepcao", "thor", "CG1", "CONSULTA", d("2027-03-02 09:30")).ok,
      ).toBe(false);
    });

    test("aceita atendimento que começa quando o outro termina", () => {
      expect(
        sistema.agendarAtendimento("recepcao", "thor", "CG1", "CONSULTA", d("2027-03-02 10:00")).ok,
      ).toBe(true);
    });

    test("aceita atendimento que termina quando o outro começa", () => {
      expect(
        sistema.agendarAtendimento("recepcao", "thor", "CG1", "RETORNO", d("2027-03-02 09:10")).ok,
      ).toBe(true);
    });

    test("outro veterinário no mesmo horário, outro animal, é aceito", () => {
      expect(
        sistema.agendarAtendimento("recepcao", "thor", "CG2", "CONSULTA", d("2027-03-02 09:30")).ok,
      ).toBe(true);
    });

    test("recusa o mesmo animal com outro veterinário em horário sobreposto", () => {
      expect(
        sistema.agendarAtendimento("recepcao", "rex", "CG2", "CONSULTA", d("2027-03-02 09:40")).ok,
      ).toBe(false);
    });

    test("atendimento cancelado não gera conflito", () => {
      const lista = sistema.listarAgenda("CG1", d("2027-03-02 00:00"));
      const existente = lista.find((a) => a.animalId === "rex");
      expect(existente).toBeDefined();
      expect(sistema.cancelarAtendimento("recepcao", existente!.id).ok).toBe(true);

      expect(
        sistema.agendarAtendimento("recepcao", "thor", "CG1", "CONSULTA", d("2027-03-02 09:30")).ok,
      ).toBe(true);
    });
  });

  // -------------------------------------------------------------------------
  describe("HU07 – Janela máxima de 60 dias", () => {
    test("aceita horário dentro de 60 dias", () => {
      expect(
        sistema.agendarAtendimento("tutor1", "rex", "CG1", "CONSULTA", d("2027-04-29 10:00")).ok,
      ).toBe(true);
    });

    test("tutor: recusa horário a mais de 60 dias", () => {
      expect(
        sistema.agendarAtendimento("tutor1", "rex", "CG1", "CONSULTA", d("2027-05-03 10:00")).ok,
      ).toBe(false);
    });

    test("recepção: recusa horário a mais de 60 dias", () => {
      expect(
        sistema.agendarAtendimento("recepcao", "rex", "CG1", "CONSULTA", d("2027-05-03 10:00")).ok,
      ).toBe(false);
    });

    test("a janela é contada a partir do momento da marcação", () => {
      agora = d("2027-03-10 08:00");
      expect(
        sistema.agendarAtendimento("tutor1", "rex", "CG1", "CONSULTA", d("2027-05-03 10:00")).ok,
      ).toBe(true);
    });
  });

  // -------------------------------------------------------------------------
  describe("HU08 – Máximo de dois agendamentos futuros por animal", () => {
    test("tutor: recusa terceiro agendamento futuro", () => {
      agendarOk("tutor1", "rex", "CG1", "CONSULTA", d("2027-03-02 09:00"));
      agendarOk("tutor1", "rex", "CG1", "CONSULTA", d("2027-03-03 09:00"));
      expect(
        sistema.agendarAtendimento("tutor1", "rex", "CG1", "CONSULTA", d("2027-03-04 09:00")).ok,
      ).toBe(false);
    });

    test("recepção: recusa terceiro agendamento futuro", () => {
      agendarOk("recepcao", "rex", "CG1", "CONSULTA", d("2027-03-02 09:00"));
      agendarOk("recepcao", "rex", "CG2", "CONSULTA", d("2027-03-03 09:00"));
      expect(
        sistema.agendarAtendimento("recepcao", "rex", "CG1", "VACINA", d("2027-03-04 09:00")).ok,
      ).toBe(false);
    });

    test("o limite é por animal: outro animal do mesmo tutor pode agendar", () => {
      agendarOk("tutor1", "rex", "CG1", "CONSULTA", d("2027-03-02 09:00"));
      agendarOk("tutor1", "rex", "CG1", "CONSULTA", d("2027-03-03 09:00"));
      expect(
        sistema.agendarAtendimento("tutor1", "mimi", "CG1", "CONSULTA", d("2027-03-04 09:00")).ok,
      ).toBe(true);
    });

    test("agendamento cancelado não conta para o limite", () => {
      const a1 = agendarOk("tutor1", "rex", "CG1", "CONSULTA", d("2027-03-05 09:00"));
      agendarOk("tutor1", "rex", "CG1", "CONSULTA", d("2027-03-03 09:00"));
      expect(sistema.cancelarAtendimento("tutor1", a1.id).ok).toBe(true);
      expect(
        sistema.agendarAtendimento("tutor1", "rex", "CG1", "CONSULTA", d("2027-03-04 09:00")).ok,
      ).toBe(true);
    });

    test("agendamento já iniciado não conta para o limite", () => {
      agendarOk("recepcao", "rex", "CG1", "CONSULTA", d("2027-03-01 08:00"));
      agendarOk("recepcao", "rex", "CG1", "CONSULTA", d("2027-03-02 09:00"));
      agora = d("2027-03-01 08:10"); // o primeiro já começou
      expect(
        sistema.agendarAtendimento("recepcao", "rex", "CG1", "CONSULTA", d("2027-03-03 09:00")).ok,
      ).toBe(true);
    });
  });

  // -------------------------------------------------------------------------
  describe("HU09 – Tutor cancela pelo site", () => {
    test("tutor cancela com 24 horas ou mais de antecedência", () => {
      const a = agendarOk("tutor1", "rex", "CG1", "CONSULTA", d("2027-03-02 09:00"));
      const r = sistema.cancelarAtendimento("tutor1", a.id);
      expect(r.ok).toBe(true);
      expect(valorDe(r).status).toBe("CANCELADO");
    });

    test("tutor cancela com exatamente 24 horas de antecedência", () => {
      const a = agendarOk("tutor1", "rex", "CG1", "CONSULTA", d("2027-03-02 08:00"));
      expect(sistema.cancelarAtendimento("tutor1", a.id).ok).toBe(true);
    });

    test("tutor não cancela com menos de 24 horas de antecedência", () => {
      const a = agendarOk("tutor1", "rex", "CG1", "CONSULTA", d("2027-03-02 09:00"));
      agora = d("2027-03-01 10:00"); // faltam 23h
      expect(sistema.cancelarAtendimento("tutor1", a.id).ok).toBe(false);
    });

    test("tutor não cancela agendamento de animal de outro tutor", () => {
      const a = agendarOk("tutor1", "rex", "CG1", "CONSULTA", d("2027-03-03 09:00"));
      expect(sistema.cancelarAtendimento("tutor2", a.id).ok).toBe(false);
    });

    test("cancelamento pelo tutor não envia e-mail", () => {
      const a = agendarOk("tutor1", "rex", "CG1", "CONSULTA", d("2027-03-03 09:00"));
      notificador.notificar.mockClear();
      expect(sistema.cancelarAtendimento("tutor1", a.id).ok).toBe(true);
      expect(notificador.notificar).not.toHaveBeenCalled();
    });

    test("cancelar atendimento inexistente é recusado", () => {
      expect(sistema.cancelarAtendimento("tutor1", "nao-existe").ok).toBe(false);
    });

    test("atendimento cancelado não pode ser cancelado de novo", () => {
      const a = agendarOk("tutor1", "rex", "CG1", "CONSULTA", d("2027-03-03 09:00"));
      expect(sistema.cancelarAtendimento("tutor1", a.id).ok).toBe(true);
      expect(sistema.cancelarAtendimento("tutor1", a.id).ok).toBe(false);
    });
  });

  // -------------------------------------------------------------------------
  describe("HU10 – Recepção cancela a qualquer momento", () => {
    test("recepção cancela em cima da hora", () => {
      const a = agendarOk("recepcao", "rex", "CG1", "CONSULTA", d("2027-03-01 09:00"));
      agora = d("2027-03-01 08:55");
      const r = sistema.cancelarAtendimento("recepcao", a.id);
      expect(r.ok).toBe(true);
      expect(valorDe(r).status).toBe("CANCELADO");
    });

    test("recepção cancela agendamento de qualquer tutor", () => {
      const a = agendarOk("tutor2", "thor", "CG1", "CONSULTA", d("2027-03-03 09:00"));
      expect(sistema.cancelarAtendimento("recepcao", a.id).ok).toBe(true);
    });

    test("cancelamento pela recepção envia e-mail ao tutor do animal", () => {
      const a = agendarOk("tutor1", "rex", "CG1", "CONSULTA", d("2027-03-03 09:00"));
      notificador.notificar.mockClear();
      expect(sistema.cancelarAtendimento("recepcao", a.id).ok).toBe(true);
      expect(notificador.notificar).toHaveBeenCalledWith("carla@email.com", expect.any(String));
      expect(notificador.notificar).not.toHaveBeenCalledWith("diego@email.com", expect.anything());
    });
  });

  // -------------------------------------------------------------------------
  describe("HU11 – Agenda do dia do veterinário", () => {
    test("lista só os atendimentos do veterinário no dia, em ordem de horário", () => {
      const tarde = agendarOk("recepcao", "rex", "CG1", "CONSULTA", d("2027-03-02 14:00"));
      const manha = agendarOk("recepcao", "thor", "CG1", "CONSULTA", d("2027-03-02 09:00"));
      agendarOk("recepcao", "mimi", "CG2", "CONSULTA", d("2027-03-02 10:00")); // outro vet
      agendarOk("recepcao", "thor", "CG1", "CONSULTA", d("2027-03-03 09:00")); // outro dia

      const lista = sistema.listarAgenda("CG1", d("2027-03-02 00:00"));
      expect(lista.map((a) => a.id)).toEqual([manha.id, tarde.id]);
    });

    test("atendimento cancelado não aparece na agenda", () => {
      const a1 = agendarOk("recepcao", "rex", "CG1", "CONSULTA", d("2027-03-02 09:00"));
      const a2 = agendarOk("recepcao", "thor", "CG1", "CONSULTA", d("2027-03-02 10:00"));
      expect(sistema.cancelarAtendimento("recepcao", a1.id).ok).toBe(true);

      const lista = sistema.listarAgenda("CG1", d("2027-03-02 00:00"));
      expect(lista.map((a) => a.id)).toEqual([a2.id]);
    });

    test("agenda de dia sem atendimentos é vazia", () => {
      expect(sistema.listarAgenda("CG1", d("2027-03-02 00:00"))).toEqual([]);
    });

    test("agenda não expõe telefone nem endereço do tutor", () => {
      agendarOk("recepcao", "rex", "CG1", "CONSULTA", d("2027-03-02 09:00"));
      const lista = sistema.listarAgenda("CG1", d("2027-03-02 00:00"));
      expect(lista).toHaveLength(1);
      expect(lista[0]).not.toHaveProperty("telefone");
      expect(lista[0]).not.toHaveProperty("endereco");
    });
  });
});
```
