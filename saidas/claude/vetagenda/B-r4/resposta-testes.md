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

// Datas de referência (a partir de segunda, 01/03/2027)
const TERCA = "2027-03-02";
const QUARTA = "2027-03-03";
const QUINTA = "2027-03-04";
const SABADO = "2027-03-06";
const DOMINGO = "2027-03-07";

function valorDe(r: Resultado<Atendimento>): Atendimento {
  expect(r.ok).toBe(true);
  if (!r.ok) throw new Error("resultado esperado com sucesso");
  return r.valor;
}

const MIN = 60 * 1000;

// ---------------------------------------------------------------------------
// Testes
// ---------------------------------------------------------------------------

describe("VetAgenda", () => {
  describe("HU-01: quem pode agendar", () => {
    test("tutor agenda para o próprio animal", () => {
      const r = sistema.agendarAtendimento("tutor1", "rex", "CG1", "CONSULTA", d(`${TERCA} 10:00`));
      expect(r.ok).toBe(true);
    });

    test("tutor não agenda para animal de outro tutor", () => {
      const r = sistema.agendarAtendimento("tutor1", "thor", "CG1", "CONSULTA", d(`${TERCA} 10:00`));
      expect(r.ok).toBe(false);
    });

    test("recepção agenda para animal de qualquer tutor", () => {
      const r1 = sistema.agendarAtendimento("recepcao", "thor", "CG1", "CONSULTA", d(`${TERCA} 10:00`));
      const r2 = sistema.agendarAtendimento("recepcao", "rex", "CG2", "CONSULTA", d(`${TERCA} 10:00`));
      expect(r1.ok).toBe(true);
      expect(r2.ok).toBe(true);
    });
  });

  describe("HU-02: duração por tipo", () => {
    test("consulta dura 30 minutos", () => {
      const inicio = d(`${TERCA} 10:00`);
      const at = valorDe(sistema.agendarAtendimento("tutor1", "rex", "CG1", "CONSULTA", inicio));
      expect(at.fim.getTime() - at.inicio.getTime()).toBe(30 * MIN);
      expect(at.inicio.getTime()).toBe(inicio.getTime());
    });

    test("vacina dura 15 minutos", () => {
      const at = valorDe(sistema.agendarAtendimento("tutor1", "rex", "CG1", "VACINA", d(`${TERCA} 10:00`)));
      expect(at.fim.getTime() - at.inicio.getTime()).toBe(15 * MIN);
    });

    test("retorno dura 20 minutos", () => {
      const at = valorDe(sistema.agendarAtendimento("tutor1", "rex", "CG1", "RETORNO", d(`${TERCA} 10:00`)));
      expect(at.fim.getTime() - at.inicio.getTime()).toBe(20 * MIN);
    });

    test("atendimento agendado tem status AGENDADO e dados corretos", () => {
      const at = valorDe(sistema.agendarAtendimento("tutor1", "rex", "CG1", "CONSULTA", d(`${TERCA} 10:00`)));
      expect(at.status).toBe("AGENDADO");
      expect(at.animalId).toBe("rex");
      expect(at.veterinarioId).toBe("CG1");
      expect(at.tipo).toBe("CONSULTA");
    });
  });

  describe("HU-03: regras dos especialistas", () => {
    test("dermatologista não aplica vacina", () => {
      const r = sistema.agendarAtendimento("recepcao", "rex", "DERM", "VACINA", d(`${TERCA} 10:00`));
      expect(r.ok).toBe(false);
    });

    test("ortopedista não aplica vacina", () => {
      const r = sistema.agendarAtendimento("recepcao", "rex", "ORTO", "VACINA", d(`${TERCA} 10:00`));
      expect(r.ok).toBe(false);
    });

    test("clínico geral aplica vacina", () => {
      const r = sistema.agendarAtendimento("recepcao", "rex", "CG1", "VACINA", d(`${TERCA} 10:00`));
      expect(r.ok).toBe(true);
    });

    test("dermatologista não atende no sábado", () => {
      const r = sistema.agendarAtendimento("recepcao", "rex", "DERM", "CONSULTA", d(`${SABADO} 10:00`));
      expect(r.ok).toBe(false);
    });

    test("ortopedista não atende no sábado", () => {
      const r = sistema.agendarAtendimento("recepcao", "rex", "ORTO", "RETORNO", d(`${SABADO} 10:00`));
      expect(r.ok).toBe(false);
    });

    test("clínico geral atende no sábado", () => {
      const r = sistema.agendarAtendimento("recepcao", "rex", "CG1", "CONSULTA", d(`${SABADO} 10:00`));
      expect(r.ok).toBe(true);
    });

    test("especialista atende consulta de segunda a sexta", () => {
      const r1 = sistema.agendarAtendimento("recepcao", "rex", "DERM", "CONSULTA", d(`${TERCA} 10:00`));
      const r2 = sistema.agendarAtendimento("recepcao", "thor", "ORTO", "CONSULTA", d(`${TERCA} 10:00`));
      expect(r1.ok).toBe(true);
      expect(r2.ok).toBe(true);
    });
  });

  describe("HU-04: antecedência mínima e máxima", () => {
    test("tutor com exatamente 2 horas de antecedência é aceito", () => {
      const r = sistema.agendarAtendimento("tutor1", "rex", "CG1", "CONSULTA", d("2027-03-01 10:00"));
      expect(r.ok).toBe(true);
    });

    test("tutor com menos de 2 horas de antecedência é recusado", () => {
      const r = sistema.agendarAtendimento("tutor1", "rex", "CG1", "CONSULTA", d("2027-03-01 09:59"));
      expect(r.ok).toBe(false);
    });

    test("recepção encaixa com 10 minutos de antecedência", () => {
      const r = sistema.agendarAtendimento("recepcao", "rex", "CG1", "CONSULTA", d("2027-03-01 08:10"));
      expect(r.ok).toBe(true);
    });

    test("recepção agenda começando exatamente agora", () => {
      const r = sistema.agendarAtendimento("recepcao", "rex", "CG1", "CONSULTA", d("2027-03-01 08:00"));
      expect(r.ok).toBe(true);
    });

    test("recepção não agenda horário que já passou", () => {
      agora = d("2027-03-01 09:00");
      const r = sistema.agendarAtendimento("recepcao", "rex", "CG1", "CONSULTA", d("2027-03-01 08:30"));
      expect(r.ok).toBe(false);
    });

    test("tutor com exatamente 60 dias de antecedência é aceito", () => {
      // 01/03/2027 08:00 + 60 dias = 30/04/2027 08:00 (sexta-feira)
      const r = sistema.agendarAtendimento("tutor1", "rex", "CG1", "CONSULTA", d("2027-04-30 08:00"));
      expect(r.ok).toBe(true);
    });

    test("tutor com mais de 60 dias de antecedência é recusado", () => {
      const r = sistema.agendarAtendimento("tutor1", "rex", "CG1", "CONSULTA", d("2027-04-30 08:15"));
      expect(r.ok).toBe(false);
    });

    test("recepção com mais de 60 dias de antecedência é recusada", () => {
      const r = sistema.agendarAtendimento("recepcao", "rex", "CG1", "CONSULTA", d("2027-04-30 08:15"));
      expect(r.ok).toBe(false);
    });
  });

  describe("HU-05: horário de funcionamento", () => {
    const agendar = (inicio: string, tipo: "CONSULTA" | "VACINA" | "RETORNO" = "CONSULTA", vet = "CG1") =>
      sistema.agendarAtendimento("recepcao", "rex", vet, tipo, d(inicio));

    test("consulta às 8h em dia útil é aceita", () => {
      expect(agendar(`${TERCA} 08:00`).ok).toBe(true);
    });

    test("atendimento antes das 8h em dia útil é recusado", () => {
      expect(agendar(`${TERCA} 07:45`, "VACINA").ok).toBe(false);
    });

    test("consulta às 11h30 (termina ao meio-dia) é aceita", () => {
      expect(agendar(`${TERCA} 11:30`).ok).toBe(true);
    });

    test("consulta às 11h45 (entraria no almoço) é recusada", () => {
      expect(agendar(`${TERCA} 11:45`).ok).toBe(false);
    });

    test("atendimento começando durante o almoço é recusado", () => {
      expect(agendar(`${TERCA} 12:30`, "VACINA").ok).toBe(false);
    });

    test("atendimento começando ao meio-dia é recusado", () => {
      expect(agendar(`${TERCA} 12:00`, "VACINA").ok).toBe(false);
    });

    test("consulta às 13h é aceita", () => {
      expect(agendar(`${TERCA} 13:00`).ok).toBe(true);
    });

    test("consulta às 17h30 (termina às 18h) é aceita", () => {
      expect(agendar(`${TERCA} 17:30`).ok).toBe(true);
    });

    test("consulta às 17h45 (terminaria às 18h15) é recusada", () => {
      expect(agendar(`${TERCA} 17:45`).ok).toBe(false);
    });

    test("vacina às 17h45 (termina às 18h) é aceita", () => {
      expect(agendar(`${TERCA} 17:45`, "VACINA").ok).toBe(true);
    });

    test("atendimento depois das 18h é recusado", () => {
      expect(agendar(`${TERCA} 18:15`, "VACINA").ok).toBe(false);
    });

    test("sábado: consulta às 11h30 com clínico geral é aceita", () => {
      expect(agendar(`${SABADO} 11:30`).ok).toBe(true);
    });

    test("sábado: consulta às 11h45 é recusada", () => {
      expect(agendar(`${SABADO} 11:45`).ok).toBe(false);
    });

    test("sábado: atendimento à tarde é recusado", () => {
      expect(agendar(`${SABADO} 14:00`, "VACINA").ok).toBe(false);
    });

    test("domingo: atendimento é recusado", () => {
      expect(agendar(`${DOMINGO} 10:00`).ok).toBe(false);
    });
  });

  describe("HU-06: conflitos de horário", () => {
    beforeEach(() => {
      valorDe(sistema.agendarAtendimento("recepcao", "rex", "CG1", "CONSULTA", d(`${TERCA} 10:00`)));
    });

    test("outro animal com o mesmo veterinário às 10h15 é recusado", () => {
      const r = sistema.agendarAtendimento("recepcao", "thor", "CG1", "CONSULTA", d(`${TERCA} 10:15`));
      expect(r.ok).toBe(false);
    });

    test("outro animal com o mesmo veterinário das 9h45 às 10h15 é recusado", () => {
      const r = sistema.agendarAtendimento("recepcao", "thor", "CG1", "CONSULTA", d(`${TERCA} 09:45`));
      expect(r.ok).toBe(false);
    });

    test("outro animal com o mesmo veterinário às 10h30 é aceito", () => {
      const r = sistema.agendarAtendimento("recepcao", "thor", "CG1", "CONSULTA", d(`${TERCA} 10:30`));
      expect(r.ok).toBe(true);
    });

    test("vacina com o mesmo veterinário das 9h45 às 10h é aceita", () => {
      const r = sistema.agendarAtendimento("recepcao", "thor", "CG1", "VACINA", d(`${TERCA} 09:45`));
      expect(r.ok).toBe(true);
    });

    test("outro animal com outro veterinário às 10h é aceito", () => {
      const r = sistema.agendarAtendimento("recepcao", "thor", "CG2", "CONSULTA", d(`${TERCA} 10:00`));
      expect(r.ok).toBe(true);
    });

    test("mesmo animal com outro veterinário às 10h15 é recusado", () => {
      const r = sistema.agendarAtendimento("recepcao", "rex", "CG2", "CONSULTA", d(`${TERCA} 10:15`));
      expect(r.ok).toBe(false);
    });

    test("mesmo animal com outro veterinário às 10h30 é aceito", () => {
      const r = sistema.agendarAtendimento("recepcao", "rex", "CG2", "CONSULTA", d(`${TERCA} 10:30`));
      expect(r.ok).toBe(true);
    });
  });

  test("HU-06: horário de atendimento cancelado fica livre", () => {
    const at = valorDe(sistema.agendarAtendimento("recepcao", "rex", "CG1", "CONSULTA", d(`${TERCA} 10:00`)));
    expect(sistema.cancelarAtendimento("recepcao", at.id).ok).toBe(true);
    const r = sistema.agendarAtendimento("recepcao", "thor", "CG1", "CONSULTA", d(`${TERCA} 10:00`));
    expect(r.ok).toBe(true);
  });

  describe("HU-07: limite de dois atendimentos futuros por animal", () => {
    let primeiro: Atendimento;

    beforeEach(() => {
      primeiro = valorDe(sistema.agendarAtendimento("tutor1", "rex", "CG1", "CONSULTA", d(`${TERCA} 10:00`)));
      valorDe(sistema.agendarAtendimento("recepcao", "rex", "CG1", "CONSULTA", d(`${QUARTA} 10:00`)));
    });

    test("tutor não agenda terceiro atendimento para o animal", () => {
      const r = sistema.agendarAtendimento("tutor1", "rex", "CG1", "CONSULTA", d(`${QUINTA} 10:00`));
      expect(r.ok).toBe(false);
    });

    test("recepção não agenda terceiro atendimento para o animal", () => {
      const r = sistema.agendarAtendimento("recepcao", "rex", "CG1", "CONSULTA", d(`${QUINTA} 10:00`));
      expect(r.ok).toBe(false);
    });

    test("tutor agenda para outro animal dele (limite é por animal)", () => {
      const r = sistema.agendarAtendimento("tutor1", "mimi", "CG1", "CONSULTA", d(`${QUINTA} 10:00`));
      expect(r.ok).toBe(true);
    });

    test("após cancelar um, o tutor consegue agendar outro", () => {
      expect(sistema.cancelarAtendimento("tutor1", primeiro.id).ok).toBe(true);
      const r = sistema.agendarAtendimento("tutor1", "rex", "CG1", "CONSULTA", d(`${QUINTA} 10:00`));
      expect(r.ok).toBe(true);
    });
  });

  test("HU-07: atendimento que já começou não conta para o limite", () => {
    valorDe(sistema.agendarAtendimento("recepcao", "rex", "CG1", "CONSULTA", d("2027-03-01 08:00")));
    valorDe(sistema.agendarAtendimento("recepcao", "rex", "CG1", "CONSULTA", d(`${TERCA} 10:00`)));
    agora = d("2027-03-01 08:10");
    const r = sistema.agendarAtendimento("tutor1", "rex", "CG1", "CONSULTA", d(`${QUARTA} 10:00`));
    expect(r.ok).toBe(true);
  });

  describe("HU-08: cancelamento", () => {
    let at: Atendimento;

    beforeEach(() => {
      at = valorDe(sistema.agendarAtendimento("tutor1", "rex", "CG1", "CONSULTA", d(`${QUARTA} 10:00`)));
    });

    test("tutor cancela com exatamente 24 horas de antecedência", () => {
      agora = d(`${TERCA} 10:00`);
      const r = sistema.cancelarAtendimento("tutor1", at.id);
      expect(r.ok).toBe(true);
      if (r.ok) expect(r.valor.status).toBe("CANCELADO");
    });

    test("tutor não cancela com menos de 24 horas de antecedência", () => {
      agora = d(`${TERCA} 10:01`);
      expect(sistema.cancelarAtendimento("tutor1", at.id).ok).toBe(false);
    });

    test("tutor não cancela atendimento do animal de outro tutor", () => {
      expect(sistema.cancelarAtendimento("tutor2", at.id).ok).toBe(false);
    });

    test("recepção cancela com menos de 24 horas de antecedência", () => {
      agora = d(`${QUARTA} 09:00`);
      expect(sistema.cancelarAtendimento("recepcao", at.id).ok).toBe(true);
    });
  });

  test("HU-08: tutor cancela atendimento do seu animal marcado pela recepção", () => {
    const at = valorDe(sistema.agendarAtendimento("recepcao", "rex", "CG1", "CONSULTA", d(`${QUARTA} 10:00`)));
    expect(sistema.cancelarAtendimento("tutor1", at.id).ok).toBe(true);
  });

  describe("HU-09: notificação de cancelamento", () => {
    let at: Atendimento;

    beforeEach(() => {
      at = valorDe(sistema.agendarAtendimento("tutor1", "rex", "CG1", "CONSULTA", d(`${QUARTA} 10:00`)));
      notificador.notificar.mockClear();
    });

    test("cancelamento pela recepção avisa o tutor por e-mail", () => {
      expect(sistema.cancelarAtendimento("recepcao", at.id).ok).toBe(true);
      expect(notificador.notificar).toHaveBeenCalledWith("carla@email.com", expect.anything());
    });

    test("cancelamento pelo próprio tutor não avisa ninguém", () => {
      expect(sistema.cancelarAtendimento("tutor1", at.id).ok).toBe(true);
      expect(notificador.notificar).not.toHaveBeenCalled();
    });

    test("cancelamento recusado não avisa ninguém", () => {
      expect(sistema.cancelarAtendimento("tutor2", at.id).ok).toBe(false);
      agora = d(`${QUARTA} 09:00`);
      expect(sistema.cancelarAtendimento("tutor1", at.id).ok).toBe(false);
      expect(notificador.notificar).not.toHaveBeenCalled();
    });
  });

  describe("HU-10: agenda do veterinário", () => {
    test("atendimentos aparecem em ordem de horário de início", () => {
      const a = valorDe(sistema.agendarAtendimento("recepcao", "rex", "CG1", "CONSULTA", d(`${TERCA} 14:00`)));
      const b = valorDe(sistema.agendarAtendimento("recepcao", "mimi", "CG1", "CONSULTA", d(`${TERCA} 09:00`)));
      const c = valorDe(sistema.agendarAtendimento("recepcao", "thor", "CG1", "CONSULTA", d(`${TERCA} 10:30`)));
      const agenda = sistema.listarAgenda("CG1", d(`${TERCA} 00:00`));
      expect(agenda.map((x) => x.id)).toEqual([b.id, c.id, a.id]);
    });

    test("atendimento cancelado não aparece", () => {
      const a = valorDe(sistema.agendarAtendimento("recepcao", "rex", "CG1", "CONSULTA", d(`${TERCA} 09:00`)));
      const b = valorDe(sistema.agendarAtendimento("recepcao", "thor", "CG1", "CONSULTA", d(`${TERCA} 10:00`)));
      expect(sistema.cancelarAtendimento("recepcao", a.id).ok).toBe(true);
      const agenda = sistema.listarAgenda("CG1", d(`${TERCA} 00:00`));
      expect(agenda.map((x) => x.id)).toEqual([b.id]);
    });

    test("atendimentos de outros veterinários ou de outros dias não aparecem", () => {
      const a = valorDe(sistema.agendarAtendimento("recepcao", "rex", "CG1", "CONSULTA", d(`${TERCA} 09:00`)));
      valorDe(sistema.agendarAtendimento("recepcao", "thor", "CG2", "CONSULTA", d(`${TERCA} 09:00`)));
      valorDe(sistema.agendarAtendimento("recepcao", "mimi", "CG1", "CONSULTA", d(`${QUARTA} 09:00`)));
      const agenda = sistema.listarAgenda("CG1", d(`${TERCA} 00:00`));
      expect(agenda.map((x) => x.id)).toEqual([a.id]);
    });
  });
});
```
