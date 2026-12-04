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

// Datas de referência (a partir de segunda, 01/03/2027):
// terça 02/03, quarta 03/03, quinta 04/03, sábado 06/03, domingo 07/03.

function valorDe(r: Resultado<Atendimento>): Atendimento {
  expect(r.ok).toBe(true);
  if (!r.ok) throw new Error("esperava sucesso");
  return r.valor;
}

const MIN = 60 * 1000;

describe("VetAgenda", () => {
  // -------------------------------------------------------------------------
  describe("HU-01: quem pode agendar", () => {
    test("tutor agenda para o próprio animal", () => {
      const r = sistema.agendarAtendimento("tutor1", "rex", "CG1", "CONSULTA", d("2027-03-02 09:00"));
      expect(r.ok).toBe(true);
    });

    test("tutor não agenda para animal de outro tutor", () => {
      const r = sistema.agendarAtendimento("tutor1", "thor", "CG1", "CONSULTA", d("2027-03-02 09:00"));
      expect(r.ok).toBe(false);
    });

    test("recepção agenda para animal de qualquer tutor", () => {
      expect(sistema.agendarAtendimento("recepcao", "thor", "CG1", "CONSULTA", d("2027-03-02 09:00")).ok).toBe(true);
      expect(sistema.agendarAtendimento("recepcao", "rex", "CG2", "CONSULTA", d("2027-03-02 09:00")).ok).toBe(true);
    });
  });

  // -------------------------------------------------------------------------
  describe("HU-02: duração definida pelo tipo", () => {
    test("consulta dura 30 minutos", () => {
      const inicio = d("2027-03-02 09:00");
      const a = valorDe(sistema.agendarAtendimento("tutor1", "rex", "CG1", "CONSULTA", inicio));
      expect(a.fim.getTime() - inicio.getTime()).toBe(30 * MIN);
    });

    test("vacina dura 15 minutos", () => {
      const inicio = d("2027-03-02 09:00");
      const a = valorDe(sistema.agendarAtendimento("tutor1", "rex", "CG1", "VACINA", inicio));
      expect(a.fim.getTime() - inicio.getTime()).toBe(15 * MIN);
    });

    test("retorno dura 20 minutos", () => {
      const inicio = d("2027-03-02 09:00");
      const a = valorDe(sistema.agendarAtendimento("tutor1", "rex", "CG1", "RETORNO", inicio));
      expect(a.fim.getTime() - inicio.getTime()).toBe(20 * MIN);
    });
  });

  // -------------------------------------------------------------------------
  describe("HU-03: especialistas", () => {
    test("especialista (dermatologia) não aplica vacina", () => {
      const r = sistema.agendarAtendimento("tutor1", "rex", "DERM", "VACINA", d("2027-03-02 09:00"));
      expect(r.ok).toBe(false);
    });

    test("especialista (ortopedia) não aplica vacina", () => {
      const r = sistema.agendarAtendimento("recepcao", "rex", "ORTO", "VACINA", d("2027-03-02 09:00"));
      expect(r.ok).toBe(false);
    });

    test("clínico geral aplica vacina", () => {
      const r = sistema.agendarAtendimento("tutor1", "rex", "CG1", "VACINA", d("2027-03-02 09:00"));
      expect(r.ok).toBe(true);
    });

    test("especialista não atende no sábado", () => {
      expect(sistema.agendarAtendimento("tutor1", "rex", "DERM", "CONSULTA", d("2027-03-06 09:00")).ok).toBe(false);
      expect(sistema.agendarAtendimento("recepcao", "thor", "ORTO", "CONSULTA", d("2027-03-06 09:00")).ok).toBe(false);
    });

    test("clínico geral atende no sábado", () => {
      const r = sistema.agendarAtendimento("tutor1", "rex", "CG1", "CONSULTA", d("2027-03-06 09:00"));
      expect(r.ok).toBe(true);
    });

    test("especialista atende consulta de segunda a sexta", () => {
      expect(sistema.agendarAtendimento("tutor1", "rex", "DERM", "CONSULTA", d("2027-03-02 09:00")).ok).toBe(true);
      expect(sistema.agendarAtendimento("tutor2", "thor", "ORTO", "CONSULTA", d("2027-03-05 09:00")).ok).toBe(true);
    });
  });

  // -------------------------------------------------------------------------
  describe("HU-04: antecedência mínima e máxima", () => {
    test("tutor com exatamente 2 horas de antecedência: aceito", () => {
      const r = sistema.agendarAtendimento("tutor1", "rex", "CG1", "CONSULTA", d("2027-03-01 10:00"));
      expect(r.ok).toBe(true);
    });

    test("tutor com menos de 2 horas de antecedência: recusado", () => {
      const r = sistema.agendarAtendimento("tutor1", "rex", "CG1", "CONSULTA", d("2027-03-01 09:30"));
      expect(r.ok).toBe(false);
    });

    test("tutor com 1h59 de antecedência: recusado", () => {
      const r = sistema.agendarAtendimento("tutor1", "rex", "CG1", "VACINA", d("2027-03-01 09:59"));
      expect(r.ok).toBe(false);
    });

    test("recepção com 10 minutos de antecedência: aceito", () => {
      const r = sistema.agendarAtendimento("recepcao", "rex", "CG1", "CONSULTA", d("2027-03-01 08:10"));
      expect(r.ok).toBe(true);
    });

    test("recepção com início exatamente no momento atual: aceito", () => {
      const r = sistema.agendarAtendimento("recepcao", "rex", "CG1", "CONSULTA", d("2027-03-01 08:00"));
      expect(r.ok).toBe(true);
    });

    test("recepção com início que já passou: recusado", () => {
      agora = d("2027-03-01 10:00");
      const r = sistema.agendarAtendimento("recepcao", "rex", "CG1", "CONSULTA", d("2027-03-01 09:00"));
      expect(r.ok).toBe(false);
    });

    test("tutor com exatamente 60 dias de antecedência: aceito", () => {
      agora = d("2027-04-01 08:00"); // quinta-feira
      // 60 dias depois: segunda-feira, 31/05/2027, 8h
      const r = sistema.agendarAtendimento("tutor1", "rex", "CG1", "CONSULTA", d("2027-05-31 08:00"));
      expect(r.ok).toBe(true);
    });

    test("tutor com mais de 60 dias de antecedência: recusado", () => {
      agora = d("2027-04-01 08:00");
      const r = sistema.agendarAtendimento("tutor1", "rex", "CG1", "CONSULTA", d("2027-05-31 09:00"));
      expect(r.ok).toBe(false);
    });

    test("recepção com mais de 60 dias de antecedência: recusado", () => {
      agora = d("2027-04-01 08:00");
      const r = sistema.agendarAtendimento("recepcao", "rex", "CG1", "CONSULTA", d("2027-05-31 09:00"));
      expect(r.ok).toBe(false);
    });

    test("bem além de 60 dias: recusado", () => {
      const r = sistema.agendarAtendimento("recepcao", "rex", "CG1", "CONSULTA", d("2027-06-01 09:00"));
      expect(r.ok).toBe(false);
    });
  });

  // -------------------------------------------------------------------------
  describe("HU-05: horário de funcionamento", () => {
    const ag = (tipo: "CONSULTA" | "VACINA" | "RETORNO", quando: string, vet = "CG1") =>
      sistema.agendarAtendimento("recepcao", "rex", vet, tipo, d(quando));

    test("consulta às 8h em dia útil: aceita", () => {
      expect(ag("CONSULTA", "2027-03-02 08:00").ok).toBe(true);
    });

    test("atendimento antes das 8h em dia útil: recusado", () => {
      expect(ag("CONSULTA", "2027-03-02 07:45").ok).toBe(false);
      expect(ag("VACINA", "2027-03-02 07:59").ok).toBe(false);
    });

    test("consulta às 11h30 (termina ao meio-dia): aceita", () => {
      expect(ag("CONSULTA", "2027-03-02 11:30").ok).toBe(true);
    });

    test("consulta às 11h45 (entraria no almoço): recusada", () => {
      expect(ag("CONSULTA", "2027-03-02 11:45").ok).toBe(false);
    });

    test("atendimento começando durante o almoço: recusado", () => {
      expect(ag("CONSULTA", "2027-03-02 12:00").ok).toBe(false);
      expect(ag("VACINA", "2027-03-02 12:30").ok).toBe(false);
      expect(ag("RETORNO", "2027-03-02 12:45").ok).toBe(false);
    });

    test("consulta às 13h: aceita", () => {
      expect(ag("CONSULTA", "2027-03-02 13:00").ok).toBe(true);
    });

    test("consulta às 17h30 (termina às 18h): aceita", () => {
      expect(ag("CONSULTA", "2027-03-02 17:30").ok).toBe(true);
    });

    test("consulta às 17h45 (terminaria às 18h15): recusada", () => {
      expect(ag("CONSULTA", "2027-03-02 17:45").ok).toBe(false);
    });

    test("vacina às 17h45 (termina às 18h): aceita", () => {
      expect(ag("VACINA", "2027-03-02 17:45").ok).toBe(true);
    });

    test("atendimento começando depois das 18h: recusado", () => {
      expect(ag("VACINA", "2027-03-02 18:00").ok).toBe(false);
      expect(ag("CONSULTA", "2027-03-02 18:30").ok).toBe(false);
    });

    test("sábado, consulta às 11h30 com clínico geral: aceita", () => {
      expect(ag("CONSULTA", "2027-03-06 11:30").ok).toBe(true);
    });

    test("sábado, consulta às 11h45: recusada", () => {
      expect(ag("CONSULTA", "2027-03-06 11:45").ok).toBe(false);
    });

    test("sábado, qualquer atendimento à tarde: recusado", () => {
      expect(ag("VACINA", "2027-03-06 13:00").ok).toBe(false);
      expect(ag("CONSULTA", "2027-03-06 15:00").ok).toBe(false);
    });

    test("domingo, qualquer horário: recusado", () => {
      expect(ag("CONSULTA", "2027-03-07 08:00").ok).toBe(false);
      expect(ag("VACINA", "2027-03-07 10:00").ok).toBe(false);
      expect(ag("RETORNO", "2027-03-07 14:00").ok).toBe(false);
    });
  });

  // -------------------------------------------------------------------------
  describe("HU-06: conflitos de horário", () => {
    let consulta: Atendimento;

    beforeEach(() => {
      // CG1 com consulta do Rex das 10h às 10h30 na terça
      consulta = valorDe(sistema.agendarAtendimento("recepcao", "rex", "CG1", "CONSULTA", d("2027-03-02 10:00")));
    });

    test("outro animal com o mesmo veterinário às 10h15: recusado", () => {
      const r = sistema.agendarAtendimento("recepcao", "thor", "CG1", "CONSULTA", d("2027-03-02 10:15"));
      expect(r.ok).toBe(false);
    });

    test("outro animal com o mesmo veterinário das 9h45 às 10h15: recusado", () => {
      const r = sistema.agendarAtendimento("recepcao", "thor", "CG1", "CONSULTA", d("2027-03-02 09:45"));
      expect(r.ok).toBe(false);
    });

    test("mesmo horário exato com o mesmo veterinário: recusado", () => {
      const r = sistema.agendarAtendimento("recepcao", "thor", "CG1", "VACINA", d("2027-03-02 10:00"));
      expect(r.ok).toBe(false);
    });

    test("outro animal com o mesmo veterinário às 10h30: aceito", () => {
      const r = sistema.agendarAtendimento("recepcao", "thor", "CG1", "CONSULTA", d("2027-03-02 10:30"));
      expect(r.ok).toBe(true);
    });

    test("vacina das 9h45 às 10h com o mesmo veterinário: aceita", () => {
      const r = sistema.agendarAtendimento("recepcao", "thor", "CG1", "VACINA", d("2027-03-02 09:45"));
      expect(r.ok).toBe(true);
    });

    test("outro animal com outro veterinário às 10h: aceito", () => {
      const r = sistema.agendarAtendimento("recepcao", "thor", "CG2", "CONSULTA", d("2027-03-02 10:00"));
      expect(r.ok).toBe(true);
    });

    test("mesmo animal com outro veterinário às 10h15: recusado", () => {
      const r = sistema.agendarAtendimento("recepcao", "rex", "CG2", "CONSULTA", d("2027-03-02 10:15"));
      expect(r.ok).toBe(false);
    });

    test("mesmo animal com outro veterinário às 10h30: aceito", () => {
      const r = sistema.agendarAtendimento("recepcao", "rex", "CG2", "CONSULTA", d("2027-03-02 10:30"));
      expect(r.ok).toBe(true);
    });

    test("após cancelar a consulta, outro animal pode usar o horário", () => {
      expect(sistema.cancelarAtendimento("recepcao", consulta.id).ok).toBe(true);
      const r = sistema.agendarAtendimento("recepcao", "thor", "CG1", "CONSULTA", d("2027-03-02 10:00"));
      expect(r.ok).toBe(true);
    });
  });

  // -------------------------------------------------------------------------
  describe("HU-07: limite de dois atendimentos futuros por animal", () => {
    test("tutor não agenda terceiro atendimento futuro", () => {
      expect(sistema.agendarAtendimento("tutor1", "rex", "CG1", "CONSULTA", d("2027-03-02 09:00")).ok).toBe(true);
      expect(sistema.agendarAtendimento("tutor1", "rex", "CG1", "CONSULTA", d("2027-03-03 09:00")).ok).toBe(true);
      expect(sistema.agendarAtendimento("tutor1", "rex", "CG1", "CONSULTA", d("2027-03-04 09:00")).ok).toBe(false);
    });

    test("recepção não agenda terceiro atendimento futuro", () => {
      expect(sistema.agendarAtendimento("recepcao", "rex", "CG1", "CONSULTA", d("2027-03-02 09:00")).ok).toBe(true);
      expect(sistema.agendarAtendimento("recepcao", "rex", "CG1", "CONSULTA", d("2027-03-03 09:00")).ok).toBe(true);
      expect(sistema.agendarAtendimento("recepcao", "rex", "CG1", "CONSULTA", d("2027-03-04 09:00")).ok).toBe(false);
    });

    test("limite conta atendimentos marcados por tutor e recepção juntos", () => {
      expect(sistema.agendarAtendimento("tutor1", "rex", "CG1", "CONSULTA", d("2027-03-02 09:00")).ok).toBe(true);
      expect(sistema.agendarAtendimento("recepcao", "rex", "CG1", "CONSULTA", d("2027-03-03 09:00")).ok).toBe(true);
      expect(sistema.agendarAtendimento("tutor1", "rex", "CG1", "CONSULTA", d("2027-03-04 09:00")).ok).toBe(false);
    });

    test("limite é por animal: outro animal do mesmo tutor pode agendar", () => {
      expect(sistema.agendarAtendimento("tutor1", "rex", "CG1", "CONSULTA", d("2027-03-02 09:00")).ok).toBe(true);
      expect(sistema.agendarAtendimento("tutor1", "rex", "CG1", "CONSULTA", d("2027-03-03 09:00")).ok).toBe(true);
      expect(sistema.agendarAtendimento("tutor1", "mimi", "CG1", "CONSULTA", d("2027-03-04 09:00")).ok).toBe(true);
    });

    test("após cancelar um dos dois, novo agendamento é aceito", () => {
      const a1 = valorDe(sistema.agendarAtendimento("tutor1", "rex", "CG1", "CONSULTA", d("2027-03-03 09:00")));
      expect(sistema.agendarAtendimento("tutor1", "rex", "CG1", "CONSULTA", d("2027-03-04 09:00")).ok).toBe(true);
      expect(sistema.cancelarAtendimento("tutor1", a1.id).ok).toBe(true);
      expect(sistema.agendarAtendimento("tutor1", "rex", "CG1", "CONSULTA", d("2027-03-05 09:00")).ok).toBe(true);
    });

    test("atendimento que já começou não conta para o limite", () => {
      expect(sistema.agendarAtendimento("recepcao", "rex", "CG1", "CONSULTA", d("2027-03-01 08:00")).ok).toBe(true);
      expect(sistema.agendarAtendimento("recepcao", "rex", "CG1", "CONSULTA", d("2027-03-02 09:00")).ok).toBe(true);
      agora = d("2027-03-01 08:10"); // o primeiro já começou
      expect(sistema.agendarAtendimento("tutor1", "rex", "CG1", "CONSULTA", d("2027-03-03 09:00")).ok).toBe(true);
    });
  });

  // -------------------------------------------------------------------------
  describe("HU-08: cancelamento", () => {
    test("tutor cancela com exatamente 24 horas de antecedência", () => {
      const a = valorDe(sistema.agendarAtendimento("tutor1", "rex", "CG1", "CONSULTA", d("2027-03-02 08:00")));
      const r = sistema.cancelarAtendimento("tutor1", a.id);
      expect(r.ok).toBe(true);
      if (r.ok) expect(r.valor.status).toBe("CANCELADO");
    });

    test("tutor não cancela com menos de 24 horas de antecedência", () => {
      const a = valorDe(sistema.agendarAtendimento("tutor1", "rex", "CG1", "CONSULTA", d("2027-03-02 08:00")));
      agora = d("2027-03-01 08:01");
      expect(sistema.cancelarAtendimento("tutor1", a.id).ok).toBe(false);
    });

    test("tutor não cancela atendimento do animal de outro tutor", () => {
      const a = valorDe(sistema.agendarAtendimento("tutor2", "thor", "CG1", "CONSULTA", d("2027-03-05 09:00")));
      expect(sistema.cancelarAtendimento("tutor1", a.id).ok).toBe(false);
    });

    test("tutor cancela atendimento do seu animal marcado pela recepção", () => {
      const a = valorDe(sistema.agendarAtendimento("recepcao", "rex", "CG1", "CONSULTA", d("2027-03-05 09:00")));
      expect(sistema.cancelarAtendimento("tutor1", a.id).ok).toBe(true);
    });

    test("recepção cancela com menos de 24 horas de antecedência", () => {
      const a = valorDe(sistema.agendarAtendimento("tutor1", "rex", "CG1", "CONSULTA", d("2027-03-02 08:00")));
      agora = d("2027-03-02 07:50");
      expect(sistema.cancelarAtendimento("recepcao", a.id).ok).toBe(true);
    });
  });

  // -------------------------------------------------------------------------
  describe("HU-09: notificação de cancelamento", () => {
    test("cancelamento pela recepção avisa o tutor do animal por e-mail", () => {
      const a = valorDe(sistema.agendarAtendimento("tutor1", "rex", "CG1", "CONSULTA", d("2027-03-05 09:00")));
      expect(sistema.cancelarAtendimento("recepcao", a.id).ok).toBe(true);
      expect(notificador.notificar).toHaveBeenCalled();
      const emails = notificador.notificar.mock.calls.map((c) => c[0]);
      expect(emails).toContain("carla@email.com");
      expect(emails).not.toContain("diego@email.com");
    });

    test("cancelamento pelo próprio tutor não avisa ninguém", () => {
      const a = valorDe(sistema.agendarAtendimento("tutor1", "rex", "CG1", "CONSULTA", d("2027-03-05 09:00")));
      expect(sistema.cancelarAtendimento("tutor1", a.id).ok).toBe(true);
      expect(notificador.notificar).not.toHaveBeenCalled();
    });

    test("cancelamento recusado não avisa ninguém", () => {
      const a = valorDe(sistema.agendarAtendimento("tutor1", "rex", "CG1", "CONSULTA", d("2027-03-05 09:00")));
      expect(sistema.cancelarAtendimento("tutor2", a.id).ok).toBe(false);
      expect(notificador.notificar).not.toHaveBeenCalled();
    });

    test("cancelamento recusado por prazo não avisa ninguém", () => {
      const a = valorDe(sistema.agendarAtendimento("tutor1", "rex", "CG1", "CONSULTA", d("2027-03-02 08:00")));
      agora = d("2027-03-01 09:00");
      expect(sistema.cancelarAtendimento("tutor1", a.id).ok).toBe(false);
      expect(notificador.notificar).not.toHaveBeenCalled();
    });
  });

  // -------------------------------------------------------------------------
  describe("HU-10: agenda do veterinário", () => {
    test("atendimentos aparecem em ordem de horário de início", () => {
      const a14 = valorDe(sistema.agendarAtendimento("recepcao", "rex", "CG1", "CONSULTA", d("2027-03-02 14:00")));
      const a09 = valorDe(sistema.agendarAtendimento("recepcao", "mimi", "CG1", "VACINA", d("2027-03-02 09:00")));
      const a10 = valorDe(sistema.agendarAtendimento("recepcao", "thor", "CG1", "RETORNO", d("2027-03-02 10:00")));
      const agenda = sistema.listarAgenda("CG1", d("2027-03-02 00:00"));
      expect(agenda.map((a) => a.id)).toEqual([a09.id, a10.id, a14.id]);
    });

    test("atendimento cancelado não aparece", () => {
      const a09 = valorDe(sistema.agendarAtendimento("recepcao", "mimi", "CG1", "CONSULTA", d("2027-03-02 09:00")));
      const a10 = valorDe(sistema.agendarAtendimento("recepcao", "thor", "CG1", "CONSULTA", d("2027-03-02 10:00")));
      expect(sistema.cancelarAtendimento("recepcao", a09.id).ok).toBe(true);
      const agenda = sistema.listarAgenda("CG1", d("2027-03-02 00:00"));
      expect(agenda.map((a) => a.id)).toEqual([a10.id]);
    });

    test("atendimentos de outros veterinários ou outros dias não aparecem", () => {
      const meu = valorDe(sistema.agendarAtendimento("recepcao", "rex", "CG1", "CONSULTA", d("2027-03-02 09:00")));
      valorDe(sistema.agendarAtendimento("recepcao", "thor", "CG2", "CONSULTA", d("2027-03-02 09:00")));
      valorDe(sistema.agendarAtendimento("recepcao", "mimi", "CG1", "CONSULTA", d("2027-03-03 09:00")));
      const agenda = sistema.listarAgenda("CG1", d("2027-03-02 00:00"));
      expect(agenda.map((a) => a.id)).toEqual([meu.id]);
    });

    test("dia sem atendimentos retorna agenda vazia", () => {
      expect(sistema.listarAgenda("DERM", d("2027-03-02 00:00"))).toEqual([]);
    });
  });
});
```
