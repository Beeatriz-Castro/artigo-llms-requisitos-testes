// arquivo: testes/sistema-vetagenda.test.ts
import { SistemaVetAgenda } from "../src/sistema-vetagenda";
import { Animal, Atendimento, Notificador, Usuario, Veterinario } from "../src/tipos";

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
  // Auxiliares -------------------------------------------------------------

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
    if (!r.ok) throw new Error("esperava sucesso ao agendar");
    return r.valor;
  }

  /** Agenda e exige falha. */
  function agendarFalha(
    usuarioId: string,
    animalId: string,
    veterinarioId: string,
    tipo: "CONSULTA" | "VACINA" | "RETORNO",
    inicio: Date,
  ): void {
    const r = sistema.agendarAtendimento(usuarioId, animalId, veterinarioId, tipo, inicio);
    expect(r.ok).toBe(false);
  }

  // HU-01 -------------------------------------------------------------------

  describe("HU-01 — agendamento e permissões", () => {
    test("tutor agenda para o próprio animal", () => {
      agendarOk("tutor1", "rex", "CG1", "CONSULTA", d("2027-03-02 10:00"));
    });

    test("tutor não pode agendar para animal de outro tutor", () => {
      agendarFalha("tutor1", "thor", "CG1", "CONSULTA", d("2027-03-02 10:00"));
    });

    test("recepção agenda para animal de qualquer tutor", () => {
      agendarOk("recepcao", "thor", "CG1", "CONSULTA", d("2027-03-02 10:00"));
      agendarOk("recepcao", "rex", "CG1", "CONSULTA", d("2027-03-02 11:00"));
    });
  });

  // HU-02 -------------------------------------------------------------------

  describe("HU-02 — duração por tipo", () => {
    test("consulta termina 30 minutos depois", () => {
      const a = agendarOk("tutor1", "rex", "CG1", "CONSULTA", d("2027-03-02 10:00"));
      expect(a.inicio.getTime()).toBe(d("2027-03-02 10:00").getTime());
      expect(a.fim.getTime()).toBe(d("2027-03-02 10:30").getTime());
    });

    test("vacina termina 15 minutos depois", () => {
      const a = agendarOk("tutor1", "rex", "CG1", "VACINA", d("2027-03-02 10:00"));
      expect(a.fim.getTime()).toBe(d("2027-03-02 10:15").getTime());
    });

    test("retorno termina 20 minutos depois", () => {
      const a = agendarOk("tutor1", "rex", "CG1", "RETORNO", d("2027-03-02 10:00"));
      expect(a.fim.getTime()).toBe(d("2027-03-02 10:20").getTime());
    });
  });

  // HU-03 -------------------------------------------------------------------

  describe("HU-03 — especialistas e sábado", () => {
    test("especialista não aplica vacina", () => {
      agendarFalha("tutor1", "rex", "DERM", "VACINA", d("2027-03-02 10:00"));
      agendarFalha("tutor1", "rex", "ORTO", "VACINA", d("2027-03-02 10:00"));
    });

    test("clínico geral aplica vacina", () => {
      agendarOk("tutor1", "rex", "CG1", "VACINA", d("2027-03-02 10:00"));
    });

    test("sábado especialista é recusado", () => {
      // 6 de março de 2027 é sábado
      agendarFalha("recepcao", "rex", "DERM", "CONSULTA", d("2027-03-06 09:00"));
      agendarFalha("recepcao", "rex", "ORTO", "CONSULTA", d("2027-03-06 09:00"));
    });

    test("sábado clínico geral é aceito", () => {
      agendarOk("recepcao", "rex", "CG1", "CONSULTA", d("2027-03-06 09:00"));
    });

    test("segunda a sexta consulta com especialista é aceita", () => {
      agendarOk("tutor1", "rex", "DERM", "CONSULTA", d("2027-03-02 09:00"));
      agendarOk("tutor1", "mimi", "ORTO", "CONSULTA", d("2027-03-02 09:00"));
    });
  });

  // HU-04 -------------------------------------------------------------------

  describe("HU-04 — antecedência e horizonte", () => {
    // agora = 2027-03-01 08:00 (segunda)
    test("tutor com exatamente 2h de antecedência é aceito", () => {
      agendarOk("tutor1", "rex", "CG1", "CONSULTA", d("2027-03-01 10:00"));
    });

    test("tutor com menos de 2h de antecedência é recusado", () => {
      agendarFalha("tutor1", "rex", "CG1", "CONSULTA", d("2027-03-01 09:59"));
    });

    test("recepção com 10 minutos de antecedência é aceita", () => {
      agendarOk("recepcao", "rex", "CG1", "CONSULTA", d("2027-03-01 08:10"));
    });

    test("recepção no momento atual é aceita", () => {
      agendarOk("recepcao", "rex", "CG1", "CONSULTA", d("2027-03-01 08:00"));
    });

    test("início no passado é recusado mesmo para recepção", () => {
      agendarFalha("recepcao", "rex", "CG1", "CONSULTA", d("2027-03-01 07:59"));
    });

    test("tutor com exatamente 60 dias é aceito", () => {
      // 60 dias a partir de 01/03 08:00 -> 30/04/2027 08:00 (sexta)
      agendarOk("tutor1", "rex", "CG1", "CONSULTA", d("2027-04-30 08:00"));
    });

    test("mais de 60 dias é recusado para tutor e recepção", () => {
      agendarFalha("tutor1", "rex", "CG1", "CONSULTA", d("2027-04-30 08:01"));
      agendarFalha("recepcao", "rex", "CG1", "CONSULTA", d("2027-04-30 08:01"));
    });
  });

  // HU-05 -------------------------------------------------------------------

  describe("HU-05 — horário de funcionamento", () => {
    // 2027-03-02 é terça-feira
    test("consulta às 8h é aceita", () => {
      agendarOk("tutor1", "rex", "CG1", "CONSULTA", d("2027-03-02 08:00"));
    });

    test("início antes das 8h é recusado", () => {
      agendarFalha("recepcao", "rex", "CG1", "CONSULTA", d("2027-03-02 07:59"));
    });

    test("consulta às 11h30 é aceita (termina ao meio-dia)", () => {
      agendarOk("tutor1", "rex", "CG1", "CONSULTA", d("2027-03-02 11:30"));
    });

    test("consulta às 11h45 é recusada (entra no almoço)", () => {
      agendarFalha("tutor1", "rex", "CG1", "CONSULTA", d("2027-03-02 11:45"));
    });

    test("início durante o almoço é recusado", () => {
      agendarFalha("recepcao", "rex", "CG1", "CONSULTA", d("2027-03-02 12:00"));
      agendarFalha("recepcao", "rex", "CG1", "CONSULTA", d("2027-03-02 12:30"));
    });

    test("consulta às 13h é aceita", () => {
      agendarOk("tutor1", "rex", "CG1", "CONSULTA", d("2027-03-02 13:00"));
    });

    test("consulta às 17h30 é aceita (termina às 18h)", () => {
      agendarOk("tutor1", "rex", "CG1", "CONSULTA", d("2027-03-02 17:30"));
    });

    test("consulta às 17h45 é recusada (terminaria após 18h)", () => {
      agendarFalha("tutor1", "rex", "CG1", "CONSULTA", d("2027-03-02 17:45"));
    });

    test("vacina às 17h45 é aceita (termina às 18h)", () => {
      agendarOk("tutor1", "rex", "CG1", "VACINA", d("2027-03-02 17:45"));
    });

    test("início depois das 18h é recusado", () => {
      agendarFalha("recepcao", "rex", "CG1", "CONSULTA", d("2027-03-02 18:00"));
    });

    test("sábado consulta às 11h30 com clínico geral é aceita", () => {
      agendarOk("recepcao", "rex", "CG1", "CONSULTA", d("2027-03-06 11:30"));
    });

    test("sábado 11h45 ou à tarde é recusado", () => {
      agendarFalha("recepcao", "rex", "CG1", "CONSULTA", d("2027-03-06 11:45"));
      agendarFalha("recepcao", "rex", "CG1", "CONSULTA", d("2027-03-06 14:00"));
    });

    test("domingo é recusado", () => {
      // 7 de março de 2027 é domingo
      agendarFalha("recepcao", "rex", "CG1", "CONSULTA", d("2027-03-07 09:00"));
      agendarFalha("recepcao", "rex", "CG1", "VACINA", d("2027-03-07 09:00"));
    });
  });

  // HU-06 -------------------------------------------------------------------

  describe("HU-06 — conflitos de agenda", () => {
    // 2027-03-02 terça; consulta existente 10:00-10:30 com CG1 para rex
    beforeEach(() => {
      agendarOk("tutor1", "rex", "CG1", "CONSULTA", d("2027-03-02 10:00"));
    });

    test("veterinário ocupado em sobreposição é recusado", () => {
      agendarFalha("recepcao", "thor", "CG1", "CONSULTA", d("2027-03-02 10:15"));
    });

    test("sobreposição começando antes é recusada", () => {
      // retorno 9:45-10:05 sobrepõe 10:00-10:30
      agendarFalha("recepcao", "thor", "CG1", "RETORNO", d("2027-03-02 09:45"));
    });

    test("começar exatamente quando o outro termina é aceito", () => {
      agendarOk("recepcao", "thor", "CG1", "CONSULTA", d("2027-03-02 10:30"));
    });

    test("terminar exatamente quando o outro começa é aceito", () => {
      // vacina 9:45-10:00
      agendarOk("recepcao", "thor", "CG1", "VACINA", d("2027-03-02 09:45"));
    });

    test("outro veterinário no mesmo horário é aceito", () => {
      agendarOk("recepcao", "thor", "CG2", "CONSULTA", d("2027-03-02 10:00"));
    });

    test("mesmo animal com outro veterinário em sobreposição é recusado", () => {
      agendarFalha("recepcao", "rex", "CG2", "CONSULTA", d("2027-03-02 10:15"));
    });

    test("mesmo animal emendando horário é aceito", () => {
      agendarOk("recepcao", "rex", "CG2", "CONSULTA", d("2027-03-02 10:30"));
    });

    test("após cancelamento o horário fica livre", () => {
      const cancel = sistema.cancelarAtendimento("tutor1", "qualquer-id-nao-usado");
      // O id do atendimento existente deve ser obtido da agenda; usamos listarAgenda.
      const agenda = sistema.listarAgenda("CG1", d("2027-03-02 00:00"));
      expect(agenda.length).toBe(1);
      const id = agenda[0].id;
      const r = sistema.cancelarAtendimento("tutor1", id);
      expect(r.ok).toBe(true);
      agendarOk("recepcao", "thor", "CG1", "CONSULTA", d("2027-03-02 10:00"));
    });
  });

  // HU-07 -------------------------------------------------------------------

  describe("HU-07 — limite de dois futuros por animal", () => {
    // Dois atendimentos futuros para rex (terça e quarta)
    beforeEach(() => {
      agendarOk("tutor1", "rex", "CG1", "CONSULTA", d("2027-03-02 10:00"));
      agendarOk("tutor1", "rex", "CG1", "CONSULTA", d("2027-03-03 10:00"));
    });

    test("terceiro agendamento pelo tutor é recusado", () => {
      agendarFalha("tutor1", "rex", "CG1", "CONSULTA", d("2027-03-04 10:00"));
    });

    test("terceiro agendamento pela recepção é recusado", () => {
      agendarFalha("recepcao", "rex", "CG1", "CONSULTA", d("2027-03-04 10:00"));
    });

    test("outro animal do mesmo tutor é aceito", () => {
      agendarOk("tutor1", "mimi", "CG1", "CONSULTA", d("2027-03-04 10:00"));
    });

    test("após cancelar um, novo agendamento é aceito", () => {
      const agenda = sistema.listarAgenda("CG1", d("2027-03-02 00:00"));
      expect(agenda.length).toBe(1);
      const r = sistema.cancelarAtendimento("tutor1", agenda[0].id);
      expect(r.ok).toBe(true);
      agendarOk("tutor1", "rex", "CG1", "CONSULTA", d("2027-03-04 10:00"));
    });

    test("atendimento já iniciado não conta no limite futuro", () => {
      // Avança o tempo para depois do primeiro atendimento (terça 10:30)
      agora = d("2027-03-02 10:30");
      // Agora apenas o de quarta conta como futuro -> um terceiro é aceito
      agendarOk("tutor1", "rex", "CG1", "CONSULTA", d("2027-03-04 10:00"));
    });
  });

  // HU-08 -------------------------------------------------------------------

  describe("HU-08 — cancelamento", () => {
    let atendimentoId: string;
    // Agendamento: quarta 2027-03-03 10:00 (agora = segunda 01/03 08:00)
    beforeEach(() => {
      const a = agendarOk("tutor1", "rex", "CG1", "CONSULTA", d("2027-03-03 10:00"));
      atendimentoId = a.id;
    });

    test("tutor cancela com exatamente 24h de antecedência", () => {
      agora = d("2027-03-02 10:00");
      const r = sistema.cancelarAtendimento("tutor1", atendimentoId);
      expect(r.ok).toBe(true);
    });

    test("tutor cancela com menos de 24h é recusado", () => {
      agora = d("2027-03-02 10:01");
      const r = sistema.cancelarAtendimento("tutor1", atendimentoId);
      expect(r.ok).toBe(false);
    });

    test("tutor não cancela atendimento de animal de outro tutor", () => {
      agora = d("2027-03-01 09:00");
      const r = sistema.cancelarAtendimento("tutor2", atendimentoId);
      expect(r.ok).toBe(false);
    });

    test("tutor cancela atendimento marcado pela recepção", () => {
      // Recepção agenda para rex em outro horário
      const a2 = agendarOk("recepcao", "rex", "CG2", "CONSULTA", d("2027-03-04 10:00"));
      agora = d("2027-03-02 09:00"); // mais de 24h de antecedência
      const r = sistema.cancelarAtendimento("tutor1", a2.id);
      expect(r.ok).toBe(true);
    });

    test("recepção cancela com menos de 24h", () => {
      agora = d("2027-03-03 09:00"); // 1h antes
      const r = sistema.cancelarAtendimento("recepcao", atendimentoId);
      expect(r.ok).toBe(true);
    });
  });

  // HU-09 -------------------------------------------------------------------

  describe("HU-09 — notificações no cancelamento", () => {
    let atendimentoId: string;

    beforeEach(() => {
      const a = agendarOk("tutor1", "rex", "CG1", "CONSULTA", d("2027-03-03 10:00"));
      atendimentoId = a.id;
      notificador.notificar.mockClear();
    });

    test("recepção cancela e tutor recebe e-mail", () => {
      const r = sistema.cancelarAtendimento("recepcao", atendimentoId);
      expect(r.ok).toBe(true);
      expect(notificador.notificar).toHaveBeenCalled();
      const chamadas = notificador.notificar.mock.calls;
      const avisouTutor = chamadas.some((c) => c[0] === "carla@email.com");
      expect(avisouTutor).toBe(true);
    });

    test("tutor cancela e ninguém é avisado", () => {
      agora = d("2027-03-01 09:00");
      const r = sistema.cancelarAtendimento("tutor1", atendimentoId);
      expect(r.ok).toBe(true);
      expect(notificador.notificar).not.toHaveBeenCalled();
    });

    test("cancelamento recusado não notifica", () => {
      agora = d("2027-03-03 09:00"); // menos de 24h, tutor
      const r = sistema.cancelarAtendimento("tutor1", atendimentoId);
      expect(r.ok).toBe(false);
      expect(notificador.notificar).not.toHaveBeenCalled();
    });
  });

  // HU-10 -------------------------------------------------------------------

  describe("HU-10 — listagem da agenda", () => {
    test("atendimentos aparecem em ordem de início", () => {
      // Agenda CG1 na terça 02/03
      const a1 = agendarOk("tutor1", "rex", "CG1", "CONSULTA", d("2027-03-02 14:00"));
      const a2 = agendarOk("tutor1", "mimi", "CG1", "CONSULTA", d("2027-03-02 09:00"));
      const a3 = agendarOk("recepcao", "thor", "CG1", "CONSULTA", d("2027-03-02 11:00"));
      const agenda = sistema.listarAgenda("CG1", d("2027-03-02 00:00"));
      expect(agenda.map((a) => a.id)).toEqual([a2.id, a3.id, a1.id]);
      // verificar ordem pelos horários
      expect(agenda[0].inicio.getTime()).toBeLessThan(agenda[1].inicio.getTime());
      expect(agenda[1].inicio.getTime()).toBeLessThan(agenda[2].inicio.getTime());
    });

    test("atendimento cancelado não aparece", () => {
      const a = agendarOk("tutor1", "rex", "CG1", "CONSULTA", d("2027-03-02 10:00"));
      const b = agendarOk("tutor1", "mimi", "CG1", "CONSULTA", d("2027-03-02 11:00"));
      const r = sistema.cancelarAtendimento("tutor1", a.id);
      expect(r.ok).toBe(true);
      const agenda = sistema.listarAgenda("CG1", d("2027-03-02 00:00"));
      const ids = agenda.map((x) => x.id);
      expect(ids).not.toContain(a.id);
      expect(ids).toContain(b.id);
    });

    test("não inclui atendimentos de outros veterinários ou outros dias", () => {
      const a = agendarOk("tutor1", "rex", "CG1", "CONSULTA", d("2027-03-02 10:00"));
      const outroVet = agendarOk("tutor1", "mimi", "CG2", "CONSULTA", d("2027-03-02 10:00"));
      const outroDia = agendarOk("recepcao", "thor", "CG1", "CONSULTA", d("2027-03-03 10:00"));
      const agenda = sistema.listarAgenda("CG1", d("2027-03-02 00:00"));
      const ids = agenda.map((x) => x.id);
      expect(ids).toContain(a.id);
      expect(ids).not.toContain(outroVet.id);
      expect(ids).not.toContain(outroDia.id);
    });
  });
});
