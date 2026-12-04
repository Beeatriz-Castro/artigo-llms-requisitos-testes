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

const valor = (r: Resultado<Atendimento>): Atendimento => {
  if (!r.ok) throw new Error("Esperava sucesso na preparação do teste");
  return r.valor;
};

const MIN = 60 * 1000;

// Datas de referência (2027):
// 01/03 segunda, 02/03 terça, 03/03 quarta, 06/03 sábado, 07/03 domingo.

describe("VetAgenda", () => {
  // -------------------------------------------------------------------------
  describe("HU-01: quem pode agendar", () => {
    test("tutor agenda para o próprio animal", () => {
      const r = agendar("tutor1", "rex", "CG1", "CONSULTA", "2027-03-02 10:00");
      expect(r.ok).toBe(true);
    });

    test("tutor não agenda para animal de outro tutor", () => {
      const r = agendar("tutor1", "thor", "CG1", "CONSULTA", "2027-03-02 10:00");
      expect(r.ok).toBe(false);
    });

    test("recepção agenda para animal de qualquer tutor", () => {
      expect(agendar("recepcao", "thor", "CG1", "CONSULTA", "2027-03-02 10:00").ok).toBe(true);
      expect(agendar("recepcao", "rex", "CG2", "CONSULTA", "2027-03-02 10:00").ok).toBe(true);
    });
  });

  // -------------------------------------------------------------------------
  describe("HU-02: duração pelo tipo", () => {
    test("consulta dura 30 minutos", () => {
      const a = valor(agendar("tutor1", "rex", "CG1", "CONSULTA", "2027-03-02 10:00"));
      expect(a.fim.getTime() - a.inicio.getTime()).toBe(30 * MIN);
      expect(a.fim.getTime()).toBe(d("2027-03-02 10:30").getTime());
    });

    test("vacina dura 15 minutos", () => {
      const a = valor(agendar("tutor1", "rex", "CG1", "VACINA", "2027-03-02 10:00"));
      expect(a.fim.getTime()).toBe(d("2027-03-02 10:15").getTime());
    });

    test("retorno dura 20 minutos", () => {
      const a = valor(agendar("tutor1", "rex", "CG1", "RETORNO", "2027-03-02 10:00"));
      expect(a.fim.getTime()).toBe(d("2027-03-02 10:20").getTime());
    });

    test("atendimento agendado tem status AGENDADO", () => {
      const a = valor(agendar("tutor1", "rex", "CG1", "CONSULTA", "2027-03-02 10:00"));
      expect(a.status).toBe("AGENDADO");
    });
  });

  // -------------------------------------------------------------------------
  describe("HU-03: especialistas", () => {
    test("dermatologista não aplica vacina", () => {
      expect(agendar("tutor1", "rex", "DERM", "VACINA", "2027-03-02 10:00").ok).toBe(false);
    });

    test("ortopedista não aplica vacina", () => {
      expect(agendar("tutor1", "rex", "ORTO", "VACINA", "2027-03-02 10:00").ok).toBe(false);
    });

    test("clínico geral aplica vacina", () => {
      expect(agendar("tutor1", "rex", "CG1", "VACINA", "2027-03-02 10:00").ok).toBe(true);
    });

    test("especialista não atende no sábado", () => {
      expect(agendar("tutor1", "rex", "DERM", "CONSULTA", "2027-03-06 10:00").ok).toBe(false);
      expect(agendar("tutor1", "mimi", "ORTO", "CONSULTA", "2027-03-06 10:00").ok).toBe(false);
    });

    test("clínico geral atende no sábado", () => {
      expect(agendar("tutor1", "rex", "CG1", "CONSULTA", "2027-03-06 10:00").ok).toBe(true);
    });

    test("especialista atende consulta de segunda a sexta", () => {
      expect(agendar("tutor1", "rex", "DERM", "CONSULTA", "2027-03-02 10:00").ok).toBe(true);
      expect(agendar("tutor1", "mimi", "ORTO", "CONSULTA", "2027-03-05 10:00").ok).toBe(true);
    });
  });

  // -------------------------------------------------------------------------
  describe("HU-04: antecedência", () => {
    test("tutor com exatamente 2 horas de antecedência é aceito", () => {
      expect(agendar("tutor1", "rex", "CG1", "CONSULTA", "2027-03-01 10:00").ok).toBe(true);
    });

    test("tutor com menos de 2 horas de antecedência é recusado", () => {
      expect(agendar("tutor1", "rex", "CG1", "CONSULTA", "2027-03-01 09:59").ok).toBe(false);
      expect(agendar("tutor1", "rex", "CG1", "CONSULTA", "2027-03-01 09:30").ok).toBe(false);
    });

    test("recepção agenda com 10 minutos de antecedência", () => {
      expect(agendar("recepcao", "rex", "CG1", "CONSULTA", "2027-03-01 08:10").ok).toBe(true);
    });

    test("recepção agenda com início exatamente no momento atual", () => {
      agora = d("2027-03-01 09:00");
      expect(agendar("recepcao", "rex", "CG1", "CONSULTA", "2027-03-01 09:00").ok).toBe(true);
    });

    test("recepção não agenda horário que já passou", () => {
      agora = d("2027-03-01 10:00");
      expect(agendar("recepcao", "rex", "CG1", "CONSULTA", "2027-03-01 09:30").ok).toBe(false);
    });

    test("tutor não agenda horário que já passou", () => {
      agora = d("2027-03-01 10:00");
      expect(agendar("tutor1", "rex", "CG1", "CONSULTA", "2027-03-01 09:30").ok).toBe(false);
    });

    test("tutor com exatamente 60 dias de antecedência é aceito", () => {
      agora = d("2027-03-01 10:00");
      // 01/03 + 60 dias = 30/04 (sexta-feira)
      expect(agendar("tutor1", "rex", "CG1", "CONSULTA", "2027-04-30 10:00").ok).toBe(true);
    });

    test("tutor com mais de 60 dias de antecedência é recusado", () => {
      agora = d("2027-03-01 10:00");
      expect(agendar("tutor1", "rex", "CG1", "CONSULTA", "2027-04-30 10:30").ok).toBe(false);
      expect(agendar("tutor1", "rex", "CG1", "CONSULTA", "2027-05-03 10:00").ok).toBe(false);
    });

    test("recepção com mais de 60 dias de antecedência é recusada", () => {
      agora = d("2027-03-01 10:00");
      expect(agendar("recepcao", "rex", "CG1", "CONSULTA", "2027-04-30 10:30").ok).toBe(false);
      expect(agendar("recepcao", "thor", "CG1", "CONSULTA", "2027-05-03 10:00").ok).toBe(false);
    });
  });

  // -------------------------------------------------------------------------
  describe("HU-05: horário de funcionamento", () => {
    // Usa terça-feira 02/03 e a recepção para isolar a regra de antecedência.
    test("consulta às 8h em dia útil é aceita", () => {
      expect(agendar("recepcao", "rex", "CG1", "CONSULTA", "2027-03-02 08:00").ok).toBe(true);
    });

    test("atendimento que começa antes das 8h é recusado", () => {
      expect(agendar("recepcao", "rex", "CG1", "VACINA", "2027-03-02 07:45").ok).toBe(false);
      expect(agendar("recepcao", "rex", "CG1", "CONSULTA", "2027-03-02 07:59").ok).toBe(false);
    });

    test("consulta às 11h30 (termina ao meio-dia) é aceita", () => {
      expect(agendar("recepcao", "rex", "CG1", "CONSULTA", "2027-03-02 11:30").ok).toBe(true);
    });

    test("consulta às 11h45 (entraria no almoço) é recusada", () => {
      expect(agendar("recepcao", "rex", "CG1", "CONSULTA", "2027-03-02 11:45").ok).toBe(false);
    });

    test("atendimento que começa durante o almoço é recusado", () => {
      expect(agendar("recepcao", "rex", "CG1", "VACINA", "2027-03-02 12:00").ok).toBe(false);
      expect(agendar("recepcao", "rex", "CG1", "CONSULTA", "2027-03-02 12:30").ok).toBe(false);
      expect(agendar("recepcao", "rex", "CG1", "VACINA", "2027-03-02 12:45").ok).toBe(false);
    });

    test("consulta às 13h é aceita", () => {
      expect(agendar("recepcao", "rex", "CG1", "CONSULTA", "2027-03-02 13:00").ok).toBe(true);
    });

    test("consulta às 17h30 (termina às 18h) é aceita", () => {
      expect(agendar("recepcao", "rex", "CG1", "CONSULTA", "2027-03-02 17:30").ok).toBe(true);
    });

    test("consulta às 17h45 (terminaria às 18h15) é recusada", () => {
      expect(agendar("recepcao", "rex", "CG1", "CONSULTA", "2027-03-02 17:45").ok).toBe(false);
    });

    test("vacina às 17h45 (termina às 18h) é aceita", () => {
      expect(agendar("recepcao", "rex", "CG1", "VACINA", "2027-03-02 17:45").ok).toBe(true);
    });

    test("atendimento que começa depois das 18h é recusado", () => {
      expect(agendar("recepcao", "rex", "CG1", "VACINA", "2027-03-02 18:00").ok).toBe(false);
      expect(agendar("recepcao", "rex", "CG1", "VACINA", "2027-03-02 18:15").ok).toBe(false);
    });

    test("sábado: consulta às 11h30 com clínico geral é aceita", () => {
      expect(agendar("recepcao", "rex", "CG1", "CONSULTA", "2027-03-06 11:30").ok).toBe(true);
    });

    test("sábado: consulta às 8h com clínico geral é aceita", () => {
      expect(agendar("recepcao", "rex", "CG1", "CONSULTA", "2027-03-06 08:00").ok).toBe(true);
    });

    test("sábado: consulta às 11h45 é recusada", () => {
      expect(agendar("recepcao", "rex", "CG1", "CONSULTA", "2027-03-06 11:45").ok).toBe(false);
    });

    test("sábado: qualquer atendimento à tarde é recusado", () => {
      expect(agendar("recepcao", "rex", "CG1", "VACINA", "2027-03-06 13:00").ok).toBe(false);
      expect(agendar("recepcao", "rex", "CG1", "CONSULTA", "2027-03-06 14:00").ok).toBe(false);
    });

    test("domingo: qualquer horário é recusado", () => {
      expect(agendar("recepcao", "rex", "CG1", "CONSULTA", "2027-03-07 08:00").ok).toBe(false);
      expect(agendar("recepcao", "rex", "CG1", "VACINA", "2027-03-07 10:00").ok).toBe(false);
      expect(agendar("recepcao", "rex", "CG1", "RETORNO", "2027-03-07 15:00").ok).toBe(false);
    });
  });

  // -------------------------------------------------------------------------
  describe("HU-06: conflitos de horário", () => {
    let consultaRex: Atendimento;

    beforeEach(() => {
      consultaRex = valor(agendar("tutor1", "rex", "CG1", "CONSULTA", "2027-03-02 10:00"));
    });

    test("outro animal com o mesmo veterinário às 10h15 é recusado", () => {
      expect(agendar("tutor2", "thor", "CG1", "CONSULTA", "2027-03-02 10:15").ok).toBe(false);
    });

    test("outro animal com o mesmo veterinário das 9h45 às 10h15 é recusado", () => {
      expect(agendar("tutor2", "thor", "CG1", "CONSULTA", "2027-03-02 09:45").ok).toBe(false);
    });

    test("outro animal com o mesmo veterinário no mesmo horário é recusado", () => {
      expect(agendar("tutor2", "thor", "CG1", "CONSULTA", "2027-03-02 10:00").ok).toBe(false);
    });

    test("outro animal com o mesmo veterinário às 10h30 é aceito", () => {
      expect(agendar("tutor2", "thor", "CG1", "CONSULTA", "2027-03-02 10:30").ok).toBe(true);
    });

    test("vacina das 9h45 às 10h com o mesmo veterinário é aceita", () => {
      expect(agendar("tutor2", "thor", "CG1", "VACINA", "2027-03-02 09:45").ok).toBe(true);
    });

    test("outro animal com outro veterinário às 10h é aceito", () => {
      expect(agendar("tutor2", "thor", "CG2", "CONSULTA", "2027-03-02 10:00").ok).toBe(true);
    });

    test("mesmo animal com outro veterinário às 10h15 é recusado", () => {
      expect(agendar("tutor1", "rex", "CG2", "CONSULTA", "2027-03-02 10:15").ok).toBe(false);
    });

    test("mesmo animal com outro veterinário às 10h30 é aceito", () => {
      expect(agendar("tutor1", "rex", "CG2", "CONSULTA", "2027-03-02 10:30").ok).toBe(true);
    });

    test("horário de consulta cancelada fica livre", () => {
      expect(sistema.cancelarAtendimento("recepcao", consultaRex.id).ok).toBe(true);
      expect(agendar("tutor2", "thor", "CG1", "CONSULTA", "2027-03-02 10:00").ok).toBe(true);
    });
  });

  // -------------------------------------------------------------------------
  describe("HU-07: limite de dois atendimentos futuros por animal", () => {
    let primeiro: Atendimento;

    beforeEach(() => {
      primeiro = valor(agendar("tutor1", "rex", "CG1", "CONSULTA", "2027-03-02 10:00"));
      valor(agendar("recepcao", "rex", "CG1", "CONSULTA", "2027-03-03 10:00"));
    });

    test("tutor não agenda um terceiro", () => {
      expect(agendar("tutor1", "rex", "CG1", "CONSULTA", "2027-03-04 10:00").ok).toBe(false);
    });

    test("recepção não agenda um terceiro", () => {
      expect(agendar("recepcao", "rex", "CG1", "CONSULTA", "2027-03-04 10:00").ok).toBe(false);
    });

    test("limite é por animal: outro animal do mesmo tutor é aceito", () => {
      expect(agendar("tutor1", "mimi", "CG1", "CONSULTA", "2027-03-04 10:00").ok).toBe(true);
    });

    test("após cancelar um, o tutor agenda outro", () => {
      expect(sistema.cancelarAtendimento("tutor1", primeiro.id).ok).toBe(true);
      expect(agendar("tutor1", "rex", "CG1", "CONSULTA", "2027-03-04 10:00").ok).toBe(true);
    });

    test("atendimento já iniciado não conta para o limite", () => {
      agora = d("2027-03-02 10:10"); // o primeiro já começou
      expect(agendar("tutor1", "rex", "CG1", "CONSULTA", "2027-03-04 10:00").ok).toBe(true);
    });
  });

  // -------------------------------------------------------------------------
  describe("HU-08: cancelamento", () => {
    let atendimento: Atendimento;

    beforeEach(() => {
      atendimento = valor(agendar("tutor1", "rex", "CG1", "CONSULTA", "2027-03-03 10:00"));
    });

    test("tutor cancela com exatamente 24 horas de antecedência", () => {
      agora = d("2027-03-02 10:00");
      const r = sistema.cancelarAtendimento("tutor1", atendimento.id);
      expect(r.ok).toBe(true);
      if (r.ok) expect(r.valor.status).toBe("CANCELADO");
    });

    test("tutor não cancela com menos de 24 horas de antecedência", () => {
      agora = d("2027-03-02 10:01");
      expect(sistema.cancelarAtendimento("tutor1", atendimento.id).ok).toBe(false);
    });

    test("tutor não cancela atendimento do animal de outro tutor", () => {
      expect(sistema.cancelarAtendimento("tutor2", atendimento.id).ok).toBe(false);
    });

    test("tutor cancela atendimento do seu animal marcado pela recepção", () => {
      const marcadoPelaRecepcao = valor(agendar("recepcao", "mimi", "CG2", "CONSULTA", "2027-03-04 10:00"));
      expect(sistema.cancelarAtendimento("tutor1", marcadoPelaRecepcao.id).ok).toBe(true);
    });

    test("recepção cancela com menos de 24 horas de antecedência", () => {
      agora = d("2027-03-03 09:00");
      const r = sistema.cancelarAtendimento("recepcao", atendimento.id);
      expect(r.ok).toBe(true);
      if (r.ok) expect(r.valor.status).toBe("CANCELADO");
    });

    test("cancelamento de atendimento inexistente é recusado", () => {
      expect(sistema.cancelarAtendimento("recepcao", "nao-existe").ok).toBe(false);
    });
  });

  // -------------------------------------------------------------------------
  describe("HU-09: aviso de cancelamento", () => {
    let atendimento: Atendimento;

    beforeEach(() => {
      atendimento = valor(agendar("tutor1", "rex", "CG1", "CONSULTA", "2027-03-03 10:00"));
      notificador.notificar.mockClear();
    });

    test("cancelamento pela recepção avisa o tutor por e-mail", () => {
      expect(sistema.cancelarAtendimento("recepcao", atendimento.id).ok).toBe(true);
      expect(notificador.notificar).toHaveBeenCalled();
      expect(notificador.notificar.mock.calls.map((c) => c[0])).toContain("carla@email.com");
    });

    test("cancelamento pelo próprio tutor não avisa ninguém", () => {
      expect(sistema.cancelarAtendimento("tutor1", atendimento.id).ok).toBe(true);
      expect(notificador.notificar).not.toHaveBeenCalled();
    });

    test("cancelamento recusado não avisa ninguém", () => {
      expect(sistema.cancelarAtendimento("tutor2", atendimento.id).ok).toBe(false);
      agora = d("2027-03-03 09:00");
      expect(sistema.cancelarAtendimento("tutor1", atendimento.id).ok).toBe(false);
      expect(notificador.notificar).not.toHaveBeenCalled();
    });
  });

  // -------------------------------------------------------------------------
  describe("HU-10: agenda do veterinário", () => {
    test("atendimentos aparecem em ordem de horário de início", () => {
      const a3 = valor(agendar("recepcao", "rex", "CG1", "CONSULTA", "2027-03-02 15:00"));
      const a1 = valor(agendar("recepcao", "thor", "CG1", "CONSULTA", "2027-03-02 08:00"));
      const a2 = valor(agendar("recepcao", "mimi", "CG1", "VACINA", "2027-03-02 10:00"));

      const agenda = sistema.listarAgenda("CG1", d("2027-03-02 00:00"));
      expect(agenda.map((a) => a.id)).toEqual([a1.id, a2.id, a3.id]);
    });

    test("atendimento cancelado não aparece", () => {
      const a1 = valor(agendar("recepcao", "rex", "CG1", "CONSULTA", "2027-03-02 09:00"));
      const a2 = valor(agendar("recepcao", "thor", "CG1", "CONSULTA", "2027-03-02 10:00"));
      expect(sistema.cancelarAtendimento("recepcao", a1.id).ok).toBe(true);

      const agenda = sistema.listarAgenda("CG1", d("2027-03-02 00:00"));
      expect(agenda.map((a) => a.id)).toEqual([a2.id]);
    });

    test("atendimentos de outros veterinários ou outros dias não aparecem", () => {
      const doDia = valor(agendar("recepcao", "rex", "CG1", "CONSULTA", "2027-03-02 09:00"));
      valor(agendar("recepcao", "thor", "CG2", "CONSULTA", "2027-03-02 09:00"));
      valor(agendar("recepcao", "mimi", "CG1", "CONSULTA", "2027-03-03 09:00"));

      const agenda = sistema.listarAgenda("CG1", d("2027-03-02 00:00"));
      expect(agenda.map((a) => a.id)).toEqual([doDia.id]);
    });

    test("agenda de dia sem atendimentos é vazia", () => {
      expect(sistema.listarAgenda("CG1", d("2027-03-02 00:00"))).toEqual([]);
    });
  });
});
```
