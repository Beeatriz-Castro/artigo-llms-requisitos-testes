```typescript
// arquivo: testes/sistema-vetagenda.test.ts
import { SistemaVetAgenda } from "../src/sistema-vetagenda";
import { Animal, Notificador, Usuario, Veterinario } from "../src/tipos";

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
// Escreva seus testes abaixo.
// - Cada teste deve verificar um requisito ou critério que você escreveu na Tarefa 1.
// - Verifique sucesso ou falha pelo campo "ok":
//     expect(resultado.ok).toBe(true);   ou   expect(resultado.ok).toBe(false);
// - Não teste o texto das mensagens de erro (ele não é padronizado).
// ---------------------------------------------------------------------------

describe("VetAgenda", () => {
  // HU-01: permissões de agendamento
  test("HU-01: tutor agenda para o próprio animal", () => {
    const r = sistema.agendarAtendimento("tutor1", "rex", "CG1", "CONSULTA", d("2027-03-03 10:00"));
    expect(r.ok).toBe(true);
  });

  test("HU-01: tutor não agenda para animal de outro tutor", () => {
    const r = sistema.agendarAtendimento("tutor1", "thor", "CG1", "CONSULTA", d("2027-03-03 10:00"));
    expect(r.ok).toBe(false);
  });

  test("HU-01: recepção agenda para animal de qualquer tutor", () => {
    const r = sistema.agendarAtendimento("recepcao", "thor", "CG1", "CONSULTA", d("2027-03-03 10:00"));
    expect(r.ok).toBe(true);
  });

  // HU-02: duração por tipo
  test("HU-02: consulta dura 30 minutos", () => {
    const r = sistema.agendarAtendimento("tutor1", "rex", "CG1", "CONSULTA", d("2027-03-03 10:00"));
    expect(r.ok).toBe(true);
    if (r.ok) {
      expect(r.valor.fim.getTime()).toBe(d("2027-03-03 10:30").getTime());
    }
  });

  test("HU-02: vacina dura 15 minutos", () => {
    const r = sistema.agendarAtendimento("tutor1", "rex", "CG1", "VACINA", d("2027-03-03 10:00"));
    expect(r.ok).toBe(true);
    if (r.ok) {
      expect(r.valor.fim.getTime()).toBe(d("2027-03-03 10:15").getTime());
    }
  });

  test("HU-02: retorno dura 20 minutos", () => {
    const r = sistema.agendarAtendimento("tutor1", "rex", "CG1", "RETORNO", d("2027-03-03 10:00"));
    expect(r.ok).toBe(true);
    if (r.ok) {
      expect(r.valor.fim.getTime()).toBe(d("2027-03-03 10:20").getTime());
    }
  });

  // HU-03: especialistas e vacinas / sábado
  test("HU-03: especialista não aplica vacina", () => {
    const r = sistema.agendarAtendimento("tutor1", "rex", "DERM", "VACINA", d("2027-03-03 10:00"));
    expect(r.ok).toBe(false);
  });

  test("HU-03: clínico geral aplica vacina", () => {
    const r = sistema.agendarAtendimento("tutor1", "rex", "CG1", "VACINA", d("2027-03-03 10:00"));
    expect(r.ok).toBe(true);
  });

  test("HU-03: sábado especialista é recusado", () => {
    // 2027-03-06 é sábado
    const r = sistema.agendarAtendimento("recepcao", "rex", "DERM", "CONSULTA", d("2027-03-06 09:00"));
    expect(r.ok).toBe(false);
  });

  test("HU-03: sábado clínico geral é aceito", () => {
    const r = sistema.agendarAtendimento("recepcao", "rex", "CG1", "CONSULTA", d("2027-03-06 09:00"));
    expect(r.ok).toBe(true);
  });

  test("HU-03: segunda a sexta consulta com especialista é aceita", () => {
    const r = sistema.agendarAtendimento("tutor1", "rex", "DERM", "CONSULTA", d("2027-03-03 10:00"));
    expect(r.ok).toBe(true);
  });

  // HU-04: antecedência e limite de 60 dias
  test("HU-04: tutor com exatamente 2h de antecedência é aceito", () => {
    agora = d("2027-03-03 08:00");
    const r = sistema.agendarAtendimento("tutor1", "rex", "CG1", "CONSULTA", d("2027-03-03 10:00"));
    expect(r.ok).toBe(true);
  });

  test("HU-04: tutor com menos de 2h de antecedência é recusado", () => {
    agora = d("2027-03-03 08:00");
    const r = sistema.agendarAtendimento("tutor1", "rex", "CG1", "CONSULTA", d("2027-03-03 09:59"));
    expect(r.ok).toBe(false);
  });

  test("HU-04: recepção com menos de 2h de antecedência é aceita", () => {
    agora = d("2027-03-03 08:00");
    const r = sistema.agendarAtendimento("recepcao", "rex", "CG1", "CONSULTA", d("2027-03-03 08:10"));
    expect(r.ok).toBe(true);
  });

  test("HU-04: recepção com início no momento atual é aceita", () => {
    agora = d("2027-03-03 08:00");
    const r = sistema.agendarAtendimento("recepcao", "rex", "CG1", "CONSULTA", d("2027-03-03 08:00"));
    expect(r.ok).toBe(true);
  });

  test("HU-04: recepção com início no passado é recusada", () => {
    agora = d("2027-03-03 08:00");
    const r = sistema.agendarAtendimento("recepcao", "rex", "CG1", "CONSULTA", d("2027-03-03 07:59"));
    expect(r.ok).toBe(false);
  });

  test("HU-04: tutor com exatamente 60 dias é aceito", () => {
    agora = d("2027-03-01 08:00");
    const r = sistema.agendarAtendimento("tutor1", "rex", "CG1", "CONSULTA", d("2027-04-30 08:00"));
    expect(r.ok).toBe(true);
  });

  test("HU-04: tutor com mais de 60 dias é recusado", () => {
    agora = d("2027-03-01 08:00");
    const r = sistema.agendarAtendimento("tutor1", "rex", "CG1", "CONSULTA", d("2027-04-30 08:01"));
    expect(r.ok).toBe(false);
  });

  test("HU-04: recepção com mais de 60 dias é recusada", () => {
    agora = d("2027-03-01 08:00");
    const r = sistema.agendarAtendimento("recepcao", "rex", "CG1", "CONSULTA", d("2027-04-30 08:01"));
    expect(r.ok).toBe(false);
  });

  // HU-05: horário de funcionamento
  test("HU-05: segunda a sexta consulta às 8h é aceita", () => {
    const r = sistema.agendarAtendimento("tutor1", "rex", "CG1", "CONSULTA", d("2027-03-03 08:00"));
    expect(r.ok).toBe(true);
  });

  test("HU-05: segunda a sexta começa antes das 8h é recusado", () => {
    const r = sistema.agendarAtendimento("tutor1", "rex", "CG1", "CONSULTA", d("2027-03-03 07:59"));
    expect(r.ok).toBe(false);
  });

  test("HU-05: segunda a sexta consulta às 11h30 é aceita", () => {
    const r = sistema.agendarAtendimento("tutor1", "rex", "CG1", "CONSULTA", d("2027-03-03 11:30"));
    expect(r.ok).toBe(true);
  });

  test("HU-05: segunda a sexta consulta às 11h45 é recusada", () => {
    const r = sistema.agendarAtendimento("tutor1", "rex", "CG1", "CONSULTA", d("2027-03-03 11:45"));
    expect(r.ok).toBe(false);
  });

  test("HU-05: segunda a sexta começa durante o almoço é recusado", () => {
    const r = sistema.agendarAtendimento("tutor1", "rex", "CG1", "CONSULTA", d("2027-03-03 12:00"));
    expect(r.ok).toBe(false);
  });

  test("HU-05: segunda a sexta consulta às 13h é aceita", () => {
    const r = sistema.agendarAtendimento("tutor1", "rex", "CG1", "CONSULTA", d("2027-03-03 13:00"));
    expect(r.ok).toBe(true);
  });

  test("HU-05: segunda a sexta consulta às 17h30 é aceita", () => {
    const r = sistema.agendarAtendimento("tutor1", "rex", "CG1", "CONSULTA", d("2027-03-03 17:30"));
    expect(r.ok).toBe(true);
  });

  test("HU-05: segunda a sexta consulta às 17h45 é recusada", () => {
    const r = sistema.agendarAtendimento("tutor1", "rex", "CG1", "CONSULTA", d("2027-03-03 17:45"));
    expect(r.ok).toBe(false);
  });

  test("HU-05: segunda a sexta vacina às 17h45 é aceita", () => {
    const r = sistema.agendarAtendimento("tutor1", "rex", "CG1", "VACINA", d("2027-03-03 17:45"));
    expect(r.ok).toBe(true);
  });

  test("HU-05: segunda a sexta começa depois das 18h é recusado", () => {
    const r = sistema.agendarAtendimento("tutor1", "rex", "CG1", "CONSULTA", d("2027-03-03 18:00"));
    expect(r.ok).toBe(false);
  });

  test("HU-05: sábado consulta às 11h30 com clínico geral é aceita", () => {
    const r = sistema.agendarAtendimento("recepcao", "rex", "CG1", "CONSULTA", d("2027-03-06 11:30"));
    expect(r.ok).toBe(true);
  });

  test("HU-05: sábado consulta às 11h45 é recusada", () => {
    const r = sistema.agendarAtendimento("recepcao", "rex", "CG1", "CONSULTA", d("2027-03-06 11:45"));
    expect(r.ok).toBe(false);
  });

  test("HU-05: sábado à tarde é recusado", () => {
    const r = sistema.agendarAtendimento("recepcao", "rex", "CG1", "CONSULTA", d("2027-03-06 13:00"));
    expect(r.ok).toBe(false);
  });

  test("HU-05: domingo é recusado", () => {
    // 2027-03-07 é domingo
    const r = sistema.agendarAtendimento("recepcao", "rex", "CG1", "CONSULTA", d("2027-03-07 09:00"));
    expect(r.ok).toBe(false);
  });

  // HU-06: conflitos de veterinário e animal
  test("HU-06: veterinário com consulta 10h-10h30 recusa outro às 10h15", () => {
    sistema.agendarAtendimento("tutor1", "rex", "CG1", "CONSULTA", d("2027-03-03 10:00"));
    const r = sistema.agendarAtendimento("tutor1", "mimi", "CG1", "CONSULTA", d("2027-03-03 10:15"));
    expect(r.ok).toBe(false);
  });

  test("HU-06: veterinário com consulta 10h-10h30 recusa sobreposição 9h45-10h15", () => {
    sistema.agendarAtendimento("tutor1", "rex", "CG1", "CONSULTA", d("2027-03-03 10:00"));
    const r = sistema.agendarAtendimento("tutor1", "mimi", "CG1", "CONSULTA", d("2027-03-03 09:45"));
    expect(r.ok).toBe(false);
  });

  test("HU-06: veterinário aceita agendamento às 10h30 após consulta 10h-10h30", () => {
    sistema.agendarAtendimento("tutor1", "rex", "CG1", "CONSULTA", d("2027-03-03 10:00"));
    const r = sistema.agendarAtendimento("tutor1", "mimi", "CG1", "CONSULTA", d("2027-03-03 10:30"));
    expect(r.ok).toBe(true);
  });

  test("HU-06: veterinário aceita vacina 9h45-10h antes de consulta 10h-10h30", () => {
    sistema.agendarAtendimento("tutor1", "rex", "CG1", "CONSULTA", d("2027-03-03 10:00"));
    const r = sistema.agendarAtendimento("tutor1", "mimi", "CG1", "VACINA", d("2027-03-03 09:45"));
    expect(r.ok).toBe(true);
  });

  test("HU-06: outro veterinário no mesmo horário é aceito", () => {
    sistema.agendarAtendimento("tutor1", "rex", "CG1", "CONSULTA", d("2027-03-03 10:00"));
    const r = sistema.agendarAtendimento("tutor1", "mimi", "CG2", "CONSULTA", d("2027-03-03 10:00"));
    expect(r.ok).toBe(true);
  });

  test("HU-06: animal com consulta 10h-10h30 recusa outro veterinário às 10h15", () => {
    sistema.agendarAtendimento("tutor1", "rex", "CG1", "CONSULTA", d("2027-03-03 10:00"));
    const r = sistema.agendarAtendimento("tutor1", "rex", "CG2", "CONSULTA", d("2027-03-03 10:15"));
    expect(r.ok).toBe(false);
  });

  test("HU-06: animal aceita outro veterinário às 10h30", () => {
    sistema.agendarAtendimento("tutor1", "rex", "CG1", "CONSULTA", d("2027-03-03 10:00"));
    const r = sistema.agendarAtendimento("tutor1", "rex", "CG2", "CONSULTA", d("2027-03-03 10:30"));
    expect(r.ok).toBe(true);
  });

  test("HU-06: consulta cancelada libera o horário do veterinário", () => {
    const a = sistema.agendarAtendimento("tutor1", "rex", "CG1", "CONSULTA", d("2027-03-03 10:00"));
    expect(a.ok).toBe(true);
    if (a.ok) {
      const c = sistema.cancelarAtendimento("tutor1", a.valor.id);
      expect(c.ok).toBe(true);
    }
    const r = sistema.agendarAtendimento("tutor1", "mimi", "CG1", "CONSULTA", d("2027-03-03 10:00"));
    expect(r.ok).toBe(true);
  });

  // HU-07: limite de dois atendimentos futuros por animal
  test("HU-07: animal com dois futuros recusa terceiro do tutor", () => {
    sistema.agendarAtendimento("tutor1", "rex", "CG1", "CONSULTA", d("2027-03-03 09:00"));
    sistema.agendarAtendimento("tutor1", "rex", "CG1", "CONSULTA", d("2027-03-03 10:00"));
    const r = sistema.agendarAtendimento("tutor1", "rex", "CG1", "CONSULTA", d("2027-03-03 11:00"));
    expect(r.ok).toBe(false);
  });

  test("HU-07: animal com dois futuros recusa terceiro da recepção", () => {
    sistema.agendarAtendimento("recepcao", "rex", "CG1", "CONSULTA", d("2027-03-03 09:00"));
    sistema.agendarAtendimento("recepcao", "rex", "CG1", "CONSULTA", d("2027-03-03 10:00"));
    const r = sistema.agendarAtendimento("recepcao", "rex", "CG1", "CONSULTA", d("2027-03-03 11:00"));
    expect(r.ok).toBe(false);
  });

  test("HU-07: limite é por animal, outro animal do mesmo tutor é aceito", () => {
    sistema.agendarAtendimento("tutor1", "rex", "CG1", "CONSULTA", d("2027-03-03 09:00"));
    sistema.agendarAtendimento("tutor1", "rex", "CG1", "CONSULTA", d("2027-03-03 10:00"));
    const r = sistema.agendarAtendimento("tutor1", "mimi", "CG1", "CONSULTA", d("2027-03-03 11:00"));
    expect(r.ok).toBe(true);
  });

  test("HU-07: cancelamento libera vaga no limite", () => {
    const a = sistema.agendarAtendimento("tutor1", "rex", "CG1", "CONSULTA", d("2027-03-03 09:00"));
    sistema.agendarAtendimento("tutor1", "rex", "CG1", "CONSULTA", d("2027-03-03 10:00"));
    expect(a.ok).toBe(true);
    if (a.ok) {
      const c = sistema.cancelarAtendimento("tutor1", a.valor.id);
      expect(c.ok).toBe(true);
    }
    const r = sistema.agendarAtendimento("tutor1", "rex", "CG1", "CONSULTA", d("2027-03-03 11:00"));
    expect(r.ok).toBe(true);
  });

  test("HU-07: atendimento que já começou não conta no limite", () => {
    // agenda dois no futuro e um no passado (recepção)
    agora = d("2027-03-03 08:00");
    sistema.agendarAtendimento("recepcao", "rex", "CG1", "CONSULTA", d("2027-03-03 08:00"));
    agora = d("2027-03-03 08:30");
    sistema.agendarAtendimento("tutor1", "rex", "CG1", "CONSULTA", d("2027-03-03 10:00"));
    sistema.agendarAtendimento("tutor1", "rex", "CG1", "CONSULTA", d("2027-03-03 11:00"));
    const r = sistema.agendarAtendimento("tutor1", "rex", "CG1", "CONSULTA", d("2027-03-03 12:00"));
    expect(r.ok).toBe(true);
  });

  // HU-08: cancelamento por tutor e recepção
  test("HU-08: tutor cancela com exatamente 24h de antecedência", () => {
    const a = sistema.agendarAtendimento("tutor1", "rex", "CG1", "CONSULTA", d("2027-03-03 10:00"));
    expect(a.ok).toBe(true);
    agora = d("2027-03-02 10:00");
    if (a.ok) {
      const c = sistema.cancelarAtendimento("tutor1", a.valor.id);
      expect(c.ok).toBe(true);
    }
  });

  test("HU-08: tutor não cancela com menos de 24h de antecedência", () => {
    const a = sistema.agendarAtendimento("tutor1", "rex", "CG1", "CONSULTA", d("2027-03-03 10:00"));
    expect(a.ok).toBe(true);
    agora = d("2027-03-02 10:01");
    if (a.ok) {
      const c = sistema.cancelarAtendimento("tutor1", a.valor.id);
      expect(c.ok).toBe(false);
    }
  });

  test("HU-08: tutor não cancela atendimento de animal de outro tutor", () => {
    const a = sistema.agendarAtendimento("tutor2", "thor", "CG1", "CONSULTA", d("2027-03-03 10:00"));
    expect(a.ok).toBe(true);
    if (a.ok) {
      const c = sistema.cancelarAtendimento("tutor1", a.valor.id);
      expect(c.ok).toBe(false);
    }
  });

  test("HU-08: tutor cancela atendimento marcado pela recepção com mais de 24h", () => {
    const a = sistema.agendarAtendimento("recepcao", "rex", "CG1", "CONSULTA", d("2027-03-03 10:00"));
    expect(a.ok).toBe(true);
    agora = d("2027-03-02 09:00");
    if (a.ok) {
      const c = sistema.cancelarAtendimento("tutor1", a.valor.id);
      expect(c.ok).toBe(true);
    }
  });

  test("HU-08: recepção cancela com menos de 24h de antecedência", () => {
    const a = sistema.agendarAtendimento("tutor1", "rex", "CG1", "CONSULTA", d("2027-03-03 10:00"));
    expect(a.ok).toBe(true);
    agora = d("2027-03-03 09:00");
    if (a.ok) {
      const c = sistema.cancelarAtendimento("recepcao", a.valor.id);
      expect(c.ok).toBe(true);
    }
  });

  // HU-09: notificações ao tutor
  test("HU-09: recepção cancela e notifica o tutor do animal", () => {
    const a = sistema.agendarAtendimento("tutor1", "rex", "CG1", "CONSULTA", d("2027-03-03 10:00"));
    expect(a.ok).toBe(true);
    if (a.ok) {
      const c = sistema.cancelarAtendimento("recepcao", a.valor.id);
      expect(c.ok).toBe(true);
    }
    expect(notificador.notificar).toHaveBeenCalled();
    const chamadas = notificador.notificar.mock.calls;
    expect(chamadas.some(([email]) => email === "carla@email.com")).toBe(true);
  });

  test("HU-09: tutor cancela e ninguém é notificado", () => {
    const a = sistema.agendarAtendimento("tutor1", "rex", "CG1", "CONSULTA", d("2027-03-03 10:00"));
    expect(a.ok).toBe(true);
    if (a.ok) {
      const c = sistema.cancelarAtendimento("tutor1", a.valor.id);
      expect(c.ok).toBe(true);
    }
    expect(notificador.notificar).not.toHaveBeenCalled();
  });

  test("HU-09: cancelamento recusado não notifica ninguém", () => {
    const a = sistema.agendarAtendimento("tutor1", "rex", "CG1", "CONSULTA", d("2027-03-03 10:00"));
    expect(a.ok).toBe(true);
    agora = d("2027-03-03 09:00");
    if (a.ok) {
      const c = sistema.cancelarAtendimento("tutor1", a.valor.id);
      expect(c.ok).toBe(false);
    }
    expect(notificador.notificar).not.toHaveBeenCalled();
  });

  // HU-10: listagem da agenda
  test("HU-10: agenda do veterinário em ordem de início", () => {
    sistema.agendarAtendimento("tutor1", "rex", "CG1", "CONSULTA", d("2027-03-03 10:00"));
    sistema.agendarAtendimento("tutor1", "mimi", "CG1", "CONSULTA", d("2027-03-03 09:00"));
    sistema.agendarAtendimento("tutor1", "rex", "CG1", "CONSULTA", d("2027-03-03 11:00"));
    const agenda = sistema.listarAgenda("CG1", d("2027-03-03 00:00"));
    expect(agenda.length).toBe(3);
    expect(agenda[0].inicio.getTime()).toBe(d("2027-03-03 09:00").getTime());
    expect(agenda[1].inicio.getTime()).toBe(d("2027-03-03 10:00").getTime());
    expect(agenda[2].inicio.getTime()).toBe(d("2027-03-03 11:00").getTime());
  });

  test("HU-10: atendimento cancelado não aparece na agenda", () => {
    const a = sistema.agendarAtendimento("tutor1", "rex", "CG1", "CONSULTA", d("2027-03-03 10:00"));
    sistema.agendarAtendimento("tutor1", "mimi", "CG1", "CONSULTA", d("2027-03-03 09:00"));
    expect(a.ok).toBe(true);
    if (a.ok) {
      sistema.cancelarAtendimento("tutor1", a.valor.id);
    }
    const agenda = sistema.listarAgenda("CG1", d("2027-03-03 00:00"));
    expect(agenda.length).toBe(1);
  });

  test("HU-10: agenda não inclui outros veterinários nem outros dias", () => {
    sistema.agendarAtendimento("tutor1", "rex", "CG1", "CONSULTA", d("2027-03-03 10:00"));
    sistema.agendarAtendimento("tutor1", "mimi", "CG2", "CONSULTA", d("2027-03-03 10:00"));
    sistema.agendarAtendimento("tutor1", "rex", "CG1", "CONSULTA", d("2027-03-04 10:00"));
    const agenda = sistema.listarAgenda("CG1", d("2027-03-03 00:00"));
    expect(agenda.length).toBe(1);
    expect(agenda[0].veterinarioId).toBe("CG1");
  });
});
```
