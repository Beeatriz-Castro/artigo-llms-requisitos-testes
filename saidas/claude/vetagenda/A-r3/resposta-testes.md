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

const MIN = 60 * 1000;

function valor(r: Resultado<Atendimento>): Atendimento {
  expect(r.ok).toBe(true);
  if (!r.ok) throw new Error("esperava sucesso");
  return r.valor;
}

// Datas de referência (março de 2027):
// 01 = segunda, 02 = terça, 03 = quarta, 04 = quinta, 05 = sexta, 06 = sábado, 07 = domingo

describe("VetAgenda", () => {
  // -------------------------------------------------------------------------
  describe("HU01: agendamento pelo tutor", () => {
    test("tutor agenda para o próprio animal em horário livre e válido", () => {
      const r = sistema.agendarAtendimento("tutor1", "rex", "CG1", "CONSULTA", d("2027-03-03 09:00"));
      const a = valor(r);
      expect(a.animalId).toBe("rex");
      expect(a.veterinarioId).toBe("CG1");
      expect(a.tipo).toBe("CONSULTA");
      expect(a.inicio.getTime()).toBe(d("2027-03-03 09:00").getTime());
      expect(a.status).toBe("AGENDADO");
    });

    test("tutor não pode agendar para animal de outro tutor", () => {
      const r = sistema.agendarAtendimento("tutor1", "thor", "CG1", "CONSULTA", d("2027-03-03 09:00"));
      expect(r.ok).toBe(false);
    });

    test("tutor não pode agendar horário que começa em menos de 2 horas", () => {
      const r = sistema.agendarAtendimento("tutor1", "rex", "CG1", "CONSULTA", d("2027-03-01 09:00"));
      expect(r.ok).toBe(false);
    });

    test("tutor pode agendar horário que começa bem depois de 2 horas", () => {
      const r = sistema.agendarAtendimento("tutor1", "rex", "CG1", "CONSULTA", d("2027-03-01 11:00"));
      expect(r.ok).toBe(true);
    });
  });

  // -------------------------------------------------------------------------
  describe("HU02: agendamento pela recepção", () => {
    test("recepção agenda para animal de qualquer tutor", () => {
      expect(sistema.agendarAtendimento("recepcao", "thor", "CG1", "CONSULTA", d("2027-03-03 09:00")).ok).toBe(true);
      expect(sistema.agendarAtendimento("recepcao", "rex", "CG2", "CONSULTA", d("2027-03-03 09:00")).ok).toBe(true);
    });

    test("recepção pode agendar horário que começa em menos de 2 horas", () => {
      const r = sistema.agendarAtendimento("recepcao", "rex", "CG1", "CONSULTA", d("2027-03-01 09:00"));
      expect(r.ok).toBe(true);
    });

    test("recepção também respeita o horário de funcionamento", () => {
      const r = sistema.agendarAtendimento("recepcao", "rex", "CG1", "CONSULTA", d("2027-03-03 11:45"));
      expect(r.ok).toBe(false);
    });

    test("recepção também respeita conflitos de horário", () => {
      valor(sistema.agendarAtendimento("recepcao", "rex", "CG1", "CONSULTA", d("2027-03-03 09:30")));
      const r = sistema.agendarAtendimento("recepcao", "thor", "CG1", "CONSULTA", d("2027-03-03 09:45"));
      expect(r.ok).toBe(false);
    });

    test("recepção também respeita o prazo de 60 dias", () => {
      const r = sistema.agendarAtendimento("recepcao", "rex", "CG1", "CONSULTA", d("2027-05-05 09:00"));
      expect(r.ok).toBe(false);
    });
  });

  // -------------------------------------------------------------------------
  describe("HU03: duração definida pelo tipo", () => {
    test("consulta ocupa 30 minutos", () => {
      const a = valor(sistema.agendarAtendimento("tutor1", "rex", "CG1", "CONSULTA", d("2027-03-03 09:00")));
      expect(a.fim.getTime() - a.inicio.getTime()).toBe(30 * MIN);
    });

    test("vacina ocupa 15 minutos", () => {
      const a = valor(sistema.agendarAtendimento("tutor1", "rex", "CG1", "VACINA", d("2027-03-03 09:00")));
      expect(a.fim.getTime() - a.inicio.getTime()).toBe(15 * MIN);
    });

    test("retorno ocupa 20 minutos", () => {
      const a = valor(sistema.agendarAtendimento("tutor1", "rex", "CG1", "RETORNO", d("2027-03-03 09:00")));
      expect(a.fim.getTime() - a.inicio.getTime()).toBe(20 * MIN);
    });

    test("a duração do tipo é usada na verificação de conflitos (vacina 9h-9h15 libera 9h15)", () => {
      valor(sistema.agendarAtendimento("tutor1", "rex", "CG1", "VACINA", d("2027-03-03 09:00")));
      expect(sistema.agendarAtendimento("tutor2", "thor", "CG1", "CONSULTA", d("2027-03-03 09:15")).ok).toBe(true);
    });
  });

  // -------------------------------------------------------------------------
  describe("HU04: horário de funcionamento", () => {
    test("dia útil: consulta às 8h é permitida", () => {
      expect(sistema.agendarAtendimento("recepcao", "rex", "CG1", "CONSULTA", d("2027-03-03 08:00")).ok).toBe(true);
    });

    test("dia útil: consulta às 11h30 (termina às 12h) é permitida", () => {
      expect(sistema.agendarAtendimento("tutor1", "rex", "CG1", "CONSULTA", d("2027-03-03 11:30")).ok).toBe(true);
    });

    test("dia útil: consulta às 11h45 é recusada (terminaria no almoço)", () => {
      expect(sistema.agendarAtendimento("tutor1", "rex", "CG1", "CONSULTA", d("2027-03-03 11:45")).ok).toBe(false);
    });

    test("dia útil: atendimento no horário de almoço é recusado", () => {
      expect(sistema.agendarAtendimento("tutor1", "rex", "CG1", "VACINA", d("2027-03-03 12:15")).ok).toBe(false);
    });

    test("dia útil: consulta às 13h é permitida", () => {
      expect(sistema.agendarAtendimento("tutor1", "rex", "CG1", "CONSULTA", d("2027-03-03 13:00")).ok).toBe(true);
    });

    test("dia útil: consulta às 17h30 (termina às 18h) é permitida", () => {
      expect(sistema.agendarAtendimento("tutor1", "rex", "CG1", "CONSULTA", d("2027-03-03 17:30")).ok).toBe(true);
    });

    test("dia útil: consulta às 17h45 é recusada (terminaria depois das 18h)", () => {
      expect(sistema.agendarAtendimento("tutor1", "rex", "CG1", "CONSULTA", d("2027-03-03 17:45")).ok).toBe(false);
    });

    test("dia útil: atendimento antes das 8h é recusado", () => {
      expect(sistema.agendarAtendimento("tutor1", "rex", "CG1", "VACINA", d("2027-03-03 07:30")).ok).toBe(false);
    });

    test("dia útil: atendimento depois das 18h é recusado", () => {
      expect(sistema.agendarAtendimento("tutor1", "rex", "CG1", "VACINA", d("2027-03-03 18:30")).ok).toBe(false);
    });

    test("sábado: consulta às 11h30 com clínico geral é permitida", () => {
      expect(sistema.agendarAtendimento("tutor1", "rex", "CG1", "CONSULTA", d("2027-03-06 11:30")).ok).toBe(true);
    });

    test("sábado: atendimento à tarde é recusado", () => {
      expect(sistema.agendarAtendimento("tutor1", "rex", "CG1", "CONSULTA", d("2027-03-06 14:00")).ok).toBe(false);
    });

    test("sábado: consulta às 11h45 é recusada (passaria do meio-dia)", () => {
      expect(sistema.agendarAtendimento("tutor1", "rex", "CG1", "CONSULTA", d("2027-03-06 11:45")).ok).toBe(false);
    });

    test("domingo: qualquer agendamento é recusado", () => {
      expect(sistema.agendarAtendimento("tutor1", "rex", "CG1", "CONSULTA", d("2027-03-07 09:00")).ok).toBe(false);
      expect(sistema.agendarAtendimento("recepcao", "thor", "CG2", "VACINA", d("2027-03-07 10:00")).ok).toBe(false);
    });
  });

  // -------------------------------------------------------------------------
  describe("HU05: restrições por veterinário", () => {
    test("vacina com clínico geral é permitida", () => {
      expect(sistema.agendarAtendimento("tutor1", "rex", "CG2", "VACINA", d("2027-03-03 09:00")).ok).toBe(true);
    });

    test("vacina com dermatologista é recusada", () => {
      expect(sistema.agendarAtendimento("tutor1", "rex", "DERM", "VACINA", d("2027-03-03 09:00")).ok).toBe(false);
    });

    test("vacina com ortopedista é recusada", () => {
      expect(sistema.agendarAtendimento("tutor1", "rex", "ORTO", "VACINA", d("2027-03-03 09:00")).ok).toBe(false);
    });

    test("consulta com especialista em dia útil é permitida", () => {
      expect(sistema.agendarAtendimento("tutor1", "rex", "DERM", "CONSULTA", d("2027-03-03 09:00")).ok).toBe(true);
      expect(sistema.agendarAtendimento("tutor2", "thor", "ORTO", "CONSULTA", d("2027-03-03 09:00")).ok).toBe(true);
    });

    test("sábado com dermatologista é recusado", () => {
      expect(sistema.agendarAtendimento("tutor1", "rex", "DERM", "CONSULTA", d("2027-03-06 09:00")).ok).toBe(false);
    });

    test("sábado com ortopedista é recusado", () => {
      expect(sistema.agendarAtendimento("recepcao", "thor", "ORTO", "CONSULTA", d("2027-03-06 09:00")).ok).toBe(false);
    });
  });

  // -------------------------------------------------------------------------
  describe("HU06: conflitos de horário", () => {
    test("não permite sobreposição com atendimento do mesmo veterinário", () => {
      valor(sistema.agendarAtendimento("tutor1", "rex", "CG1", "CONSULTA", d("2027-03-03 09:30")));
      expect(sistema.agendarAtendimento("tutor2", "thor", "CG1", "CONSULTA", d("2027-03-03 09:45")).ok).toBe(false);
    });

    test("não permite atendimento que começa antes e termina durante outro do mesmo veterinário", () => {
      valor(sistema.agendarAtendimento("tutor1", "rex", "CG1", "CONSULTA", d("2027-03-03 09:30")));
      expect(sistema.agendarAtendimento("tutor2", "thor", "CG1", "CONSULTA", d("2027-03-03 09:15")).ok).toBe(false);
    });

    test("permite atendimento começando exatamente quando o anterior termina", () => {
      valor(sistema.agendarAtendimento("tutor1", "rex", "CG1", "CONSULTA", d("2027-03-03 09:30")));
      expect(sistema.agendarAtendimento("tutor2", "thor", "CG1", "CONSULTA", d("2027-03-03 10:00")).ok).toBe(true);
    });

    test("permite o mesmo horário com outro veterinário para outro animal", () => {
      valor(sistema.agendarAtendimento("tutor1", "rex", "CG1", "CONSULTA", d("2027-03-03 09:30")));
      expect(sistema.agendarAtendimento("tutor2", "thor", "CG2", "CONSULTA", d("2027-03-03 09:30")).ok).toBe(true);
    });

    test("não permite o mesmo animal em dois atendimentos sobrepostos com veterinários diferentes", () => {
      valor(sistema.agendarAtendimento("tutor1", "rex", "CG1", "CONSULTA", d("2027-03-03 09:00")));
      expect(sistema.agendarAtendimento("tutor1", "rex", "CG2", "CONSULTA", d("2027-03-03 09:15")).ok).toBe(false);
    });

    test("atendimento cancelado não ocupa o horário", () => {
      const a = valor(sistema.agendarAtendimento("tutor1", "rex", "CG1", "CONSULTA", d("2027-03-03 09:30")));
      expect(sistema.cancelarAtendimento("tutor1", a.id).ok).toBe(true);
      expect(sistema.agendarAtendimento("tutor2", "thor", "CG1", "CONSULTA", d("2027-03-03 09:30")).ok).toBe(true);
    });

    test("atendimento cancelado não bloqueia o mesmo animal", () => {
      const a = valor(sistema.agendarAtendimento("tutor1", "rex", "CG1", "CONSULTA", d("2027-03-03 09:00")));
      expect(sistema.cancelarAtendimento("recepcao", a.id).ok).toBe(true);
      expect(sistema.agendarAtendimento("tutor1", "rex", "CG2", "CONSULTA", d("2027-03-03 09:15")).ok).toBe(true);
    });
  });

  // -------------------------------------------------------------------------
  describe("HU07: limites de quantidade e de prazo", () => {
    test("tutor não consegue um terceiro agendamento futuro para o mesmo animal", () => {
      valor(sistema.agendarAtendimento("tutor1", "rex", "CG1", "CONSULTA", d("2027-03-03 09:00")));
      valor(sistema.agendarAtendimento("tutor1", "rex", "CG1", "CONSULTA", d("2027-03-04 09:00")));
      expect(sistema.agendarAtendimento("tutor1", "rex", "CG1", "CONSULTA", d("2027-03-05 09:00")).ok).toBe(false);
    });

    test("recepção também não consegue um terceiro agendamento futuro para o mesmo animal", () => {
      valor(sistema.agendarAtendimento("recepcao", "thor", "CG1", "CONSULTA", d("2027-03-03 09:00")));
      valor(sistema.agendarAtendimento("recepcao", "thor", "CG1", "CONSULTA", d("2027-03-04 09:00")));
      expect(sistema.agendarAtendimento("recepcao", "thor", "CG1", "CONSULTA", d("2027-03-05 09:00")).ok).toBe(false);
    });

    test("o limite é por animal: outro animal do mesmo tutor pode agendar", () => {
      valor(sistema.agendarAtendimento("tutor1", "rex", "CG1", "CONSULTA", d("2027-03-03 09:00")));
      valor(sistema.agendarAtendimento("tutor1", "rex", "CG1", "CONSULTA", d("2027-03-04 09:00")));
      expect(sistema.agendarAtendimento("tutor1", "mimi", "CG1", "CONSULTA", d("2027-03-05 09:00")).ok).toBe(true);
    });

    test("depois de cancelar um dos dois, o animal pode agendar de novo", () => {
      const a = valor(sistema.agendarAtendimento("tutor1", "rex", "CG1", "CONSULTA", d("2027-03-03 09:00")));
      valor(sistema.agendarAtendimento("tutor1", "rex", "CG1", "CONSULTA", d("2027-03-04 09:00")));
      expect(sistema.cancelarAtendimento("tutor1", a.id).ok).toBe(true);
      expect(sistema.agendarAtendimento("tutor1", "rex", "CG1", "CONSULTA", d("2027-03-05 09:00")).ok).toBe(true);
    });

    test("depois que um dos dois já começou, o animal pode agendar de novo", () => {
      valor(sistema.agendarAtendimento("tutor1", "rex", "CG1", "CONSULTA", d("2027-03-02 09:00")));
      valor(sistema.agendarAtendimento("tutor1", "rex", "CG1", "CONSULTA", d("2027-03-04 09:00")));
      agora = d("2027-03-02 09:10");
      expect(sistema.agendarAtendimento("tutor1", "rex", "CG1", "CONSULTA", d("2027-03-05 09:00")).ok).toBe(true);
    });

    test("agendamento a mais de 60 dias é recusado", () => {
      expect(sistema.agendarAtendimento("tutor1", "rex", "CG1", "CONSULTA", d("2027-05-05 09:00")).ok).toBe(false);
    });

    test("agendamento dentro de 60 dias é permitido", () => {
      expect(sistema.agendarAtendimento("tutor1", "rex", "CG1", "CONSULTA", d("2027-04-14 09:00")).ok).toBe(true);
    });

    test("o prazo de 60 dias é contado a partir do momento atual", () => {
      agora = d("2027-03-20 08:00");
      expect(sistema.agendarAtendimento("tutor1", "rex", "CG1", "CONSULTA", d("2027-05-05 09:00")).ok).toBe(true);
    });
  });

  // -------------------------------------------------------------------------
  describe("HU08: cancelamento pelo tutor", () => {
    test("tutor cancela com pelo menos 24h de antecedência e nenhum e-mail é enviado", () => {
      const a = valor(sistema.agendarAtendimento("tutor1", "rex", "CG1", "CONSULTA", d("2027-03-04 09:00")));
      notificador.notificar.mockClear();
      const r = sistema.cancelarAtendimento("tutor1", a.id);
      const c = valor(r);
      expect(c.id).toBe(a.id);
      expect(c.status).toBe("CANCELADO");
      expect(notificador.notificar).not.toHaveBeenCalled();
    });

    test("tutor não consegue cancelar com menos de 24h de antecedência", () => {
      const a = valor(sistema.agendarAtendimento("tutor1", "rex", "CG1", "CONSULTA", d("2027-03-02 09:00")));
      agora = d("2027-03-01 15:00");
      expect(sistema.cancelarAtendimento("tutor1", a.id).ok).toBe(false);
    });

    test("cancelamento recusado mantém o horário ocupado", () => {
      const a = valor(sistema.agendarAtendimento("tutor1", "rex", "CG1", "CONSULTA", d("2027-03-02 09:00")));
      agora = d("2027-03-01 15:00");
      expect(sistema.cancelarAtendimento("tutor1", a.id).ok).toBe(false);
      expect(sistema.agendarAtendimento("recepcao", "thor", "CG1", "CONSULTA", d("2027-03-02 09:00")).ok).toBe(false);
    });

    test("tutor não consegue cancelar agendamento de animal de outro tutor", () => {
      const a = valor(sistema.agendarAtendimento("tutor2", "thor", "CG1", "CONSULTA", d("2027-03-04 09:00")));
      expect(sistema.cancelarAtendimento("tutor1", a.id).ok).toBe(false);
    });

    test("cancelar atendimento inexistente falha", () => {
      expect(sistema.cancelarAtendimento("tutor1", "nao-existe").ok).toBe(false);
    });
  });

  // -------------------------------------------------------------------------
  describe("HU09: cancelamento pela recepção", () => {
    test("recepção cancela atendimento que começa logo", () => {
      const a = valor(sistema.agendarAtendimento("tutor1", "rex", "CG1", "CONSULTA", d("2027-03-01 11:00")));
      agora = d("2027-03-01 10:30");
      const c = valor(sistema.cancelarAtendimento("recepcao", a.id));
      expect(c.status).toBe("CANCELADO");
    });

    test("recepção cancela atendimento de qualquer tutor", () => {
      const a = valor(sistema.agendarAtendimento("tutor2", "thor", "CG1", "CONSULTA", d("2027-03-04 09:00")));
      expect(sistema.cancelarAtendimento("recepcao", a.id).ok).toBe(true);
    });

    test("cancelamento pela recepção envia e-mail ao tutor do animal", () => {
      const a = valor(sistema.agendarAtendimento("tutor1", "rex", "CG1", "CONSULTA", d("2027-03-04 09:00")));
      notificador.notificar.mockClear();
      expect(sistema.cancelarAtendimento("recepcao", a.id).ok).toBe(true);
      expect(notificador.notificar).toHaveBeenCalledWith("carla@email.com", expect.any(String));
    });

    test("e-mail do cancelamento vai ao tutor correto (outro tutor)", () => {
      const a = valor(sistema.agendarAtendimento("recepcao", "thor", "CG1", "CONSULTA", d("2027-03-04 09:00")));
      notificador.notificar.mockClear();
      expect(sistema.cancelarAtendimento("recepcao", a.id).ok).toBe(true);
      expect(notificador.notificar).toHaveBeenCalledWith("diego@email.com", expect.any(String));
      expect(notificador.notificar).not.toHaveBeenCalledWith("carla@email.com", expect.anything());
    });
  });

  // -------------------------------------------------------------------------
  describe("HU10: agenda do dia do veterinário", () => {
    test("mostra só os atendimentos do veterinário naquele dia, em ordem e sem cancelados", () => {
      const a3 = valor(sistema.agendarAtendimento("recepcao", "thor", "CG1", "CONSULTA", d("2027-03-03 14:00")));
      const a1 = valor(sistema.agendarAtendimento("recepcao", "rex", "CG1", "CONSULTA", d("2027-03-03 09:00")));
      const cancelado = valor(sistema.agendarAtendimento("recepcao", "mimi", "CG1", "VACINA", d("2027-03-03 10:00")));
      const a2 = valor(sistema.agendarAtendimento("recepcao", "mimi", "CG1", "RETORNO", d("2027-03-03 11:00")));
      valor(sistema.agendarAtendimento("recepcao", "rex", "CG2", "CONSULTA", d("2027-03-03 10:00")));
      valor(sistema.agendarAtendimento("recepcao", "thor", "CG1", "CONSULTA", d("2027-03-04 09:00")));
      expect(sistema.cancelarAtendimento("recepcao", cancelado.id).ok).toBe(true);

      const agenda = sistema.listarAgenda("CG1", d("2027-03-03 00:00"));
      expect(agenda.map((a) => a.id)).toEqual([a1.id, a2.id, a3.id]);
      agenda.forEach((a) => {
        expect(a.veterinarioId).toBe("CG1");
        expect(a.status).toBe("AGENDADO");
      });
    });

    test("agenda de dia sem atendimentos é vazia", () => {
      valor(sistema.agendarAtendimento("recepcao", "rex", "CG1", "CONSULTA", d("2027-03-03 09:00")));
      expect(sistema.listarAgenda("CG1", d("2027-03-05 00:00"))).toEqual([]);
      expect(sistema.listarAgenda("DERM", d("2027-03-03 00:00"))).toEqual([]);
    });
  });
});
```
