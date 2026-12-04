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

const MIN = 60 * 1000;
const HORA = 60 * MIN;
const DIA = 24 * HORA;

function agendar(
  usuarioId: string,
  animalId: string,
  veterinarioId: string,
  tipo: TipoAtendimento,
  inicio: Date,
): Resultado<Atendimento> {
  return sistema.agendarAtendimento(usuarioId, animalId, veterinarioId, tipo, inicio);
}

function agendarOk(
  usuarioId: string,
  animalId: string,
  veterinarioId: string,
  tipo: TipoAtendimento,
  inicio: Date,
): Atendimento {
  const r = agendar(usuarioId, animalId, veterinarioId, tipo, inicio);
  expect(r.ok).toBe(true);
  if (!r.ok) throw new Error("agendamento de preparação falhou");
  return r.valor;
}

// Datas de referência (março de 2027):
// 01 seg, 02 ter, 03 qua, 04 qui, 05 sex, 06 sáb, 07 dom

describe("VetAgenda", () => {
  // -------------------------------------------------------------------------
  describe("HU-01: quem pode agendar", () => {
    test("tutor agenda para o próprio animal", () => {
      const r = agendar("tutor1", "rex", "CG1", "CONSULTA", d("2027-03-02 10:00"));
      expect(r.ok).toBe(true);
    });

    test("tutor não agenda para animal de outro tutor", () => {
      const r = agendar("tutor1", "thor", "CG1", "CONSULTA", d("2027-03-02 10:00"));
      expect(r.ok).toBe(false);
    });

    test("recepção agenda para animal de qualquer tutor", () => {
      expect(agendar("recepcao", "thor", "CG1", "CONSULTA", d("2027-03-02 10:00")).ok).toBe(true);
      expect(agendar("recepcao", "rex", "CG2", "CONSULTA", d("2027-03-02 10:00")).ok).toBe(true);
    });

    test("atendimento agendado tem status AGENDADO e dados corretos", () => {
      const a = agendarOk("tutor1", "rex", "CG1", "CONSULTA", d("2027-03-02 10:00"));
      expect(a.status).toBe("AGENDADO");
      expect(a.animalId).toBe("rex");
      expect(a.veterinarioId).toBe("CG1");
      expect(a.tipo).toBe("CONSULTA");
      expect(a.inicio.getTime()).toBe(d("2027-03-02 10:00").getTime());
    });
  });

  // -------------------------------------------------------------------------
  describe("HU-02: duração por tipo", () => {
    test("consulta dura 30 minutos", () => {
      const a = agendarOk("tutor1", "rex", "CG1", "CONSULTA", d("2027-03-02 10:00"));
      expect(a.fim.getTime() - a.inicio.getTime()).toBe(30 * MIN);
    });

    test("vacina dura 15 minutos", () => {
      const a = agendarOk("tutor1", "rex", "CG1", "VACINA", d("2027-03-02 10:00"));
      expect(a.fim.getTime() - a.inicio.getTime()).toBe(15 * MIN);
    });

    test("retorno dura 20 minutos", () => {
      const a = agendarOk("tutor1", "rex", "CG1", "RETORNO", d("2027-03-02 10:00"));
      expect(a.fim.getTime() - a.inicio.getTime()).toBe(20 * MIN);
    });
  });

  // -------------------------------------------------------------------------
  describe("HU-03: especialistas", () => {
    test("vacina com dermatologista é recusada", () => {
      expect(agendar("tutor1", "rex", "DERM", "VACINA", d("2027-03-02 10:00")).ok).toBe(false);
    });

    test("vacina com ortopedista é recusada", () => {
      expect(agendar("recepcao", "rex", "ORTO", "VACINA", d("2027-03-02 10:00")).ok).toBe(false);
    });

    test("vacina com clínico geral é aceita", () => {
      expect(agendar("tutor1", "rex", "CG1", "VACINA", d("2027-03-02 10:00")).ok).toBe(true);
    });

    test("atendimento com especialista no sábado é recusado", () => {
      expect(agendar("tutor1", "rex", "DERM", "CONSULTA", d("2027-03-06 09:00")).ok).toBe(false);
      expect(agendar("recepcao", "thor", "ORTO", "RETORNO", d("2027-03-06 09:00")).ok).toBe(false);
    });

    test("atendimento com clínico geral no sábado é aceito", () => {
      expect(agendar("tutor1", "rex", "CG1", "CONSULTA", d("2027-03-06 09:00")).ok).toBe(true);
    });

    test("consulta com especialista em dia útil é aceita", () => {
      expect(agendar("tutor1", "rex", "DERM", "CONSULTA", d("2027-03-02 10:00")).ok).toBe(true);
      expect(agendar("tutor2", "thor", "ORTO", "CONSULTA", d("2027-03-05 14:00")).ok).toBe(true);
    });
  });

  // -------------------------------------------------------------------------
  describe("HU-04: antecedência", () => {
    test("tutor com exatamente 2 horas de antecedência é aceito", () => {
      expect(agendar("tutor1", "rex", "CG1", "CONSULTA", d("2027-03-01 10:00")).ok).toBe(true);
    });

    test("tutor com menos de 2 horas de antecedência é recusado", () => {
      expect(agendar("tutor1", "rex", "CG1", "CONSULTA", d("2027-03-01 09:59")).ok).toBe(false);
      expect(agendar("tutor1", "rex", "CG1", "CONSULTA", d("2027-03-01 08:10")).ok).toBe(false);
    });

    test("recepção com 10 minutos de antecedência é aceita", () => {
      expect(agendar("recepcao", "rex", "CG1", "CONSULTA", d("2027-03-01 08:10")).ok).toBe(true);
    });

    test("recepção com início exatamente no momento atual é aceita", () => {
      expect(agendar("recepcao", "rex", "CG1", "CONSULTA", d("2027-03-01 08:00")).ok).toBe(true);
    });

    test("recepção com início no passado é recusada", () => {
      agora = d("2027-03-01 09:00");
      expect(agendar("recepcao", "rex", "CG1", "CONSULTA", d("2027-03-01 08:30")).ok).toBe(false);
    });

    test("tutor com início no passado é recusado", () => {
      agora = d("2027-03-01 09:00");
      expect(agendar("tutor1", "rex", "CG1", "CONSULTA", d("2027-03-01 08:30")).ok).toBe(false);
    });

    test("tutor com exatamente 60 dias de antecedência é aceito", () => {
      const inicio = new Date(agora.getTime() + 60 * DIA);
      expect(agendar("tutor1", "rex", "CG1", "CONSULTA", inicio).ok).toBe(true);
    });

    test("tutor com mais de 60 dias de antecedência é recusado", () => {
      const inicio = new Date(agora.getTime() + 60 * DIA + HORA);
      expect(agendar("tutor1", "rex", "CG1", "CONSULTA", inicio).ok).toBe(false);
    });

    test("recepção com mais de 60 dias de antecedência é recusada", () => {
      const inicio = new Date(agora.getTime() + 60 * DIA + HORA);
      expect(agendar("recepcao", "rex", "CG1", "CONSULTA", inicio).ok).toBe(false);
    });
  });

  // -------------------------------------------------------------------------
  describe("HU-05: horário de funcionamento", () => {
    test("consulta às 8h em dia útil é aceita", () => {
      expect(agendar("recepcao", "rex", "CG1", "CONSULTA", d("2027-03-02 08:00")).ok).toBe(true);
    });

    test("atendimento antes das 8h em dia útil é recusado", () => {
      expect(agendar("recepcao", "rex", "CG1", "CONSULTA", d("2027-03-02 07:45")).ok).toBe(false);
      expect(agendar("recepcao", "rex", "CG1", "VACINA", d("2027-03-02 07:50")).ok).toBe(false);
    });

    test("consulta às 11h30 em dia útil é aceita", () => {
      expect(agendar("recepcao", "rex", "CG1", "CONSULTA", d("2027-03-02 11:30")).ok).toBe(true);
    });

    test("consulta às 11h45 em dia útil é recusada (entra no almoço)", () => {
      expect(agendar("recepcao", "rex", "CG1", "CONSULTA", d("2027-03-02 11:45")).ok).toBe(false);
    });

    test("atendimento começando durante o almoço é recusado", () => {
      expect(agendar("recepcao", "rex", "CG1", "CONSULTA", d("2027-03-02 12:00")).ok).toBe(false);
      expect(agendar("recepcao", "rex", "CG1", "VACINA", d("2027-03-02 12:30")).ok).toBe(false);
    });

    test("consulta às 13h em dia útil é aceita", () => {
      expect(agendar("recepcao", "rex", "CG1", "CONSULTA", d("2027-03-02 13:00")).ok).toBe(true);
    });

    test("consulta às 17h30 em dia útil é aceita", () => {
      expect(agendar("recepcao", "rex", "CG1", "CONSULTA", d("2027-03-02 17:30")).ok).toBe(true);
    });

    test("consulta às 17h45 em dia útil é recusada", () => {
      expect(agendar("recepcao", "rex", "CG1", "CONSULTA", d("2027-03-02 17:45")).ok).toBe(false);
    });

    test("vacina às 17h45 em dia útil é aceita", () => {
      expect(agendar("recepcao", "rex", "CG1", "VACINA", d("2027-03-02 17:45")).ok).toBe(true);
    });

    test("atendimento depois das 18h em dia útil é recusado", () => {
      expect(agendar("recepcao", "rex", "CG1", "VACINA", d("2027-03-02 18:00")).ok).toBe(false);
      expect(agendar("recepcao", "rex", "CG1", "CONSULTA", d("2027-03-02 19:00")).ok).toBe(false);
    });

    test("consulta às 11h30 no sábado com clínico geral é aceita", () => {
      expect(agendar("recepcao", "rex", "CG1", "CONSULTA", d("2027-03-06 11:30")).ok).toBe(true);
    });

    test("consulta às 11h45 no sábado é recusada", () => {
      expect(agendar("recepcao", "rex", "CG1", "CONSULTA", d("2027-03-06 11:45")).ok).toBe(false);
    });

    test("atendimento à tarde no sábado é recusado", () => {
      expect(agendar("recepcao", "rex", "CG1", "CONSULTA", d("2027-03-06 13:00")).ok).toBe(false);
      expect(agendar("recepcao", "rex", "CG1", "VACINA", d("2027-03-06 15:00")).ok).toBe(false);
    });

    test("atendimento no domingo é recusado em qualquer horário", () => {
      expect(agendar("recepcao", "rex", "CG1", "CONSULTA", d("2027-03-07 08:00")).ok).toBe(false);
      expect(agendar("recepcao", "rex", "CG1", "VACINA", d("2027-03-07 10:00")).ok).toBe(false);
      expect(agendar("recepcao", "rex", "CG1", "RETORNO", d("2027-03-07 14:00")).ok).toBe(false);
    });
  });

  // -------------------------------------------------------------------------
  describe("HU-06: conflitos de horário", () => {
    beforeEach(() => {
      // CG1 com rex das 10h às 10h30 de terça
      agendarOk("recepcao", "rex", "CG1", "CONSULTA", d("2027-03-02 10:00"));
    });

    test("outro animal com o mesmo veterinário às 10h15 é recusado", () => {
      expect(agendar("recepcao", "thor", "CG1", "CONSULTA", d("2027-03-02 10:15")).ok).toBe(false);
    });

    test("outro animal com o mesmo veterinário das 9h45 às 10h15 é recusado", () => {
      expect(agendar("recepcao", "thor", "CG1", "CONSULTA", d("2027-03-02 09:45")).ok).toBe(false);
    });

    test("outro animal com o mesmo veterinário às 10h30 é aceito", () => {
      expect(agendar("recepcao", "thor", "CG1", "CONSULTA", d("2027-03-02 10:30")).ok).toBe(true);
    });

    test("vacina das 9h45 às 10h com o mesmo veterinário é aceita", () => {
      expect(agendar("recepcao", "thor", "CG1", "VACINA", d("2027-03-02 09:45")).ok).toBe(true);
    });

    test("outro animal com outro veterinário às 10h é aceito", () => {
      expect(agendar("recepcao", "thor", "CG2", "CONSULTA", d("2027-03-02 10:00")).ok).toBe(true);
    });

    test("mesmo animal com outro veterinário às 10h15 é recusado", () => {
      expect(agendar("recepcao", "rex", "CG2", "CONSULTA", d("2027-03-02 10:15")).ok).toBe(false);
    });

    test("mesmo animal com outro veterinário às 10h30 é aceito", () => {
      expect(agendar("recepcao", "rex", "CG2", "CONSULTA", d("2027-03-02 10:30")).ok).toBe(true);
    });
  });

  test("HU-06: horário de consulta cancelada fica livre", () => {
    const a = agendarOk("recepcao", "rex", "CG1", "CONSULTA", d("2027-03-02 10:00"));
    expect(sistema.cancelarAtendimento("recepcao", a.id).ok).toBe(true);
    expect(agendar("recepcao", "thor", "CG1", "CONSULTA", d("2027-03-02 10:00")).ok).toBe(true);
  });

  // -------------------------------------------------------------------------
  describe("HU-07: limite de dois atendimentos futuros por animal", () => {
    beforeEach(() => {
      agendarOk("tutor1", "rex", "CG1", "CONSULTA", d("2027-03-02 10:00"));
      agendarOk("recepcao", "rex", "CG1", "CONSULTA", d("2027-03-03 10:00"));
    });

    test("tutor não agenda terceiro atendimento", () => {
      expect(agendar("tutor1", "rex", "CG1", "CONSULTA", d("2027-03-04 10:00")).ok).toBe(false);
    });

    test("recepção não agenda terceiro atendimento", () => {
      expect(agendar("recepcao", "rex", "CG2", "VACINA", d("2027-03-04 10:00")).ok).toBe(false);
    });

    test("tutor agenda para outro animal dele", () => {
      expect(agendar("tutor1", "mimi", "CG1", "CONSULTA", d("2027-03-04 10:00")).ok).toBe(true);
    });
  });

  test("HU-07: após cancelar um dos dois, novo agendamento é aceito", () => {
    const a = agendarOk("tutor1", "rex", "CG1", "CONSULTA", d("2027-03-05 10:00"));
    agendarOk("tutor1", "rex", "CG1", "CONSULTA", d("2027-03-04 10:00"));
    expect(sistema.cancelarAtendimento("tutor1", a.id).ok).toBe(true);
    expect(agendar("tutor1", "rex", "CG1", "CONSULTA", d("2027-03-05 14:00")).ok).toBe(true);
  });

  test("HU-07: atendimento já iniciado não conta no limite", () => {
    agendarOk("tutor1", "rex", "CG1", "CONSULTA", d("2027-03-02 10:00"));
    agendarOk("tutor1", "rex", "CG1", "CONSULTA", d("2027-03-03 10:00"));
    agora = d("2027-03-02 10:05");
    expect(agendar("tutor1", "rex", "CG1", "CONSULTA", d("2027-03-04 10:00")).ok).toBe(true);
  });

  // -------------------------------------------------------------------------
  describe("HU-08: cancelamento", () => {
    test("tutor cancela com exatamente 24 horas de antecedência", () => {
      const a = agendarOk("tutor1", "rex", "CG1", "CONSULTA", d("2027-03-03 10:00"));
      agora = d("2027-03-02 10:00");
      const r = sistema.cancelarAtendimento("tutor1", a.id);
      expect(r.ok).toBe(true);
      if (r.ok) expect(r.valor.status).toBe("CANCELADO");
    });

    test("tutor não cancela com menos de 24 horas", () => {
      const a = agendarOk("tutor1", "rex", "CG1", "CONSULTA", d("2027-03-03 10:00"));
      agora = d("2027-03-02 10:01");
      expect(sistema.cancelarAtendimento("tutor1", a.id).ok).toBe(false);
    });

    test("tutor não cancela atendimento do animal de outro tutor", () => {
      const a = agendarOk("tutor2", "thor", "CG1", "CONSULTA", d("2027-03-05 10:00"));
      expect(sistema.cancelarAtendimento("tutor1", a.id).ok).toBe(false);
    });

    test("tutor cancela atendimento do seu animal marcado pela recepção", () => {
      const a = agendarOk("recepcao", "rex", "CG1", "CONSULTA", d("2027-03-05 10:00"));
      expect(sistema.cancelarAtendimento("tutor1", a.id).ok).toBe(true);
    });

    test("recepção cancela com menos de 24 horas", () => {
      const a = agendarOk("tutor1", "rex", "CG1", "CONSULTA", d("2027-03-03 10:00"));
      agora = d("2027-03-03 09:30");
      expect(sistema.cancelarAtendimento("recepcao", a.id).ok).toBe(true);
    });

    test("cancelado não aparece mais na agenda", () => {
      const a = agendarOk("tutor1", "rex", "CG1", "CONSULTA", d("2027-03-05 10:00"));
      sistema.cancelarAtendimento("tutor1", a.id);
      expect(sistema.listarAgenda("CG1", d("2027-03-05 00:00")).map((x) => x.id)).not.toContain(a.id);
    });
  });

  // -------------------------------------------------------------------------
  describe("HU-09: notificações", () => {
    test("cancelamento pela recepção avisa o tutor por e-mail", () => {
      const a = agendarOk("tutor1", "rex", "CG1", "CONSULTA", d("2027-03-05 10:00"));
      expect(sistema.cancelarAtendimento("recepcao", a.id).ok).toBe(true);
      expect(notificador.notificar).toHaveBeenCalledTimes(1);
      expect(notificador.notificar.mock.calls[0][0]).toBe("carla@email.com");
    });

    test("cancelamento pelo próprio tutor não avisa ninguém", () => {
      const a = agendarOk("tutor1", "rex", "CG1", "CONSULTA", d("2027-03-05 10:00"));
      expect(sistema.cancelarAtendimento("tutor1", a.id).ok).toBe(true);
      expect(notificador.notificar).not.toHaveBeenCalled();
    });

    test("cancelamento recusado não avisa ninguém", () => {
      const a = agendarOk("tutor2", "thor", "CG1", "CONSULTA", d("2027-03-05 10:00"));
      expect(sistema.cancelarAtendimento("tutor1", a.id).ok).toBe(false);
      expect(notificador.notificar).not.toHaveBeenCalled();
    });

    test("cancelamento recusado por prazo não avisa ninguém", () => {
      const a = agendarOk("tutor1", "rex", "CG1", "CONSULTA", d("2027-03-02 10:00"));
      agora = d("2027-03-02 08:00");
      expect(sistema.cancelarAtendimento("tutor1", a.id).ok).toBe(false);
      expect(notificador.notificar).not.toHaveBeenCalled();
    });
  });

  // -------------------------------------------------------------------------
  describe("HU-10: agenda do veterinário", () => {
    test("atendimentos aparecem em ordem de horário de início", () => {
      const a3 = agendarOk("recepcao", "rex", "CG1", "CONSULTA", d("2027-03-02 15:00"));
      const a1 = agendarOk("recepcao", "thor", "CG1", "VACINA", d("2027-03-02 08:30"));
      const a2 = agendarOk("recepcao", "mimi", "CG1", "RETORNO", d("2027-03-02 10:00"));
      const lista = sistema.listarAgenda("CG1", d("2027-03-02 00:00"));
      expect(lista.map((x) => x.id)).toEqual([a1.id, a2.id, a3.id]);
    });

    test("atendimento cancelado não aparece", () => {
      const a1 = agendarOk("recepcao", "rex", "CG1", "CONSULTA", d("2027-03-02 09:00"));
      const a2 = agendarOk("recepcao", "thor", "CG1", "CONSULTA", d("2027-03-02 10:00"));
      expect(sistema.cancelarAtendimento("recepcao", a1.id).ok).toBe(true);
      const lista = sistema.listarAgenda("CG1", d("2027-03-02 00:00"));
      expect(lista.map((x) => x.id)).toEqual([a2.id]);
    });

    test("atendimentos de outros veterinários ou de outros dias não aparecem", () => {
      const alvo = agendarOk("recepcao", "rex", "CG1", "CONSULTA", d("2027-03-02 09:00"));
      agendarOk("recepcao", "thor", "CG2", "CONSULTA", d("2027-03-02 09:00"));
      agendarOk("recepcao", "mimi", "CG1", "CONSULTA", d("2027-03-03 09:00"));
      const lista = sistema.listarAgenda("CG1", d("2027-03-02 00:00"));
      expect(lista.map((x) => x.id)).toEqual([alvo.id]);
    });

    test("agenda de dia sem atendimentos é vazia", () => {
      expect(sistema.listarAgenda("CG1", d("2027-03-04 00:00"))).toEqual([]);
    });
  });
});
```
