// SUÍTE DE REFERÊNCIA — escrita a partir do gabarito do VetAgenda.
// Serve para: (1) confirmar que a implementação segue o gabarito;
// (2) mostrar o escore de mutação máximo possível; (3) identificar mutantes equivalentes.
// Cada "describe" corresponde a um requisito do gabarito (RF01–RF10).

import { SistemaVetAgenda } from "../src/sistema-vetagenda";
import { Animal, Atendimento, Notificador, TipoAtendimento, Usuario, Veterinario } from "../src/tipos";

// "2027-03-01 08:00" -> Date no fuso local. 01/03/2027 é uma segunda-feira;
// 03/03 é quarta, 06/03 é sábado e 07/03 é domingo.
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

// rex e mimi são da Carla (tutor1); thor é do Diego (tutor2).
const animais: Animal[] = [
  { id: "rex", nome: "Rex", especie: "cão", tutorId: "tutor1" },
  { id: "mimi", nome: "Mimi", especie: "gato", tutorId: "tutor1" },
  { id: "thor", nome: "Thor", especie: "cão", tutorId: "tutor2" },
];

let agora: Date;
let notificador: Notificador & { notificar: jest.Mock };
let sistema: SistemaVetAgenda;

beforeEach(() => {
  agora = d("2027-03-01 08:00"); // segunda-feira
  notificador = { notificar: jest.fn() };
  sistema = new SistemaVetAgenda({
    usuarios,
    veterinarios,
    animais,
    notificador,
    relogio: { agora: () => agora },
  });
});

function agendar(
  usuarioId: string,
  animalId: string,
  veterinarioId: string,
  tipo: TipoAtendimento,
  inicio: string,
) {
  return sistema.agendarAtendimento(usuarioId, animalId, veterinarioId, tipo, d(inicio));
}

// Agenda e exige sucesso; devolve o atendimento criado.
function agendado(
  usuarioId: string,
  animalId: string,
  veterinarioId: string,
  tipo: TipoAtendimento,
  inicio: string,
): Atendimento {
  const r = agendar(usuarioId, animalId, veterinarioId, tipo, inicio);
  if (!r.ok) throw new Error(`Preparação falhou: ${r.erro}`);
  return r.valor;
}

describe("RF01 - agendar atendimento", () => {
  test("tutor agenda para o próprio animal; o atendimento fica agendado com os dados pedidos", () => {
    const r = agendar("tutor1", "rex", "CG1", "CONSULTA", "2027-03-03 10:00");
    expect(r.ok).toBe(true);
    if (!r.ok) return;
    expect(r.valor.id).toEqual(expect.any(String));
    expect(r.valor.animalId).toBe("rex");
    expect(r.valor.veterinarioId).toBe("CG1");
    expect(r.valor.tipo).toBe("CONSULTA");
    expect(r.valor.inicio).toEqual(d("2027-03-03 10:00"));
    expect(r.valor.status).toBe("AGENDADO");
  });

  test("tutor não agenda para o animal de outro tutor", () => {
    expect(agendar("tutor1", "thor", "CG1", "CONSULTA", "2027-03-03 10:00").ok).toBe(false);
    expect(agendar("tutor2", "rex", "CG1", "CONSULTA", "2027-03-03 10:00").ok).toBe(false);
  });

  test("a recepção agenda para o animal de qualquer tutor", () => {
    expect(agendar("recepcao", "thor", "CG1", "CONSULTA", "2027-03-03 10:00").ok).toBe(true);
    expect(agendar("recepcao", "rex", "CG2", "CONSULTA", "2027-03-03 10:00").ok).toBe(true);
  });

  test("recusa usuário, animal ou veterinário inexistente", () => {
    expect(agendar("x", "rex", "CG1", "CONSULTA", "2027-03-03 10:00").ok).toBe(false);
    expect(agendar("tutor1", "x", "CG1", "CONSULTA", "2027-03-03 10:00").ok).toBe(false);
    expect(agendar("tutor1", "rex", "x", "CONSULTA", "2027-03-03 10:00").ok).toBe(false);
  });
});

describe("RF02 - duração pelo tipo de atendimento", () => {
  test("consulta dura 30 minutos", () => {
    expect(agendado("tutor1", "rex", "CG1", "CONSULTA", "2027-03-03 10:00").fim).toEqual(
      d("2027-03-03 10:30"),
    );
  });

  test("vacina dura 15 minutos", () => {
    expect(agendado("tutor1", "rex", "CG1", "VACINA", "2027-03-03 10:00").fim).toEqual(
      d("2027-03-03 10:15"),
    );
  });

  test("retorno dura 20 minutos", () => {
    expect(agendado("tutor1", "rex", "CG1", "RETORNO", "2027-03-03 10:00").fim).toEqual(
      d("2027-03-03 10:20"),
    );
  });
});

describe("RF03 - restrições dos especialistas", () => {
  test("especialista não aplica vacina", () => {
    expect(agendar("tutor1", "rex", "DERM", "VACINA", "2027-03-03 10:00").ok).toBe(false);
    expect(agendar("tutor1", "rex", "ORTO", "VACINA", "2027-03-03 10:00").ok).toBe(false);
  });

  test("clínico geral aplica vacina", () => {
    expect(agendar("tutor1", "rex", "CG1", "VACINA", "2027-03-03 10:00").ok).toBe(true);
  });

  test("especialista não atende no sábado", () => {
    expect(agendar("tutor1", "rex", "DERM", "CONSULTA", "2027-03-06 09:00").ok).toBe(false);
    expect(agendar("tutor1", "rex", "ORTO", "RETORNO", "2027-03-06 09:00").ok).toBe(false);
  });

  test("clínico geral atende no sábado", () => {
    expect(agendar("tutor1", "rex", "CG1", "CONSULTA", "2027-03-06 09:00").ok).toBe(true);
  });

  test("especialista atende consulta e retorno de segunda a sexta", () => {
    expect(agendar("tutor1", "rex", "DERM", "CONSULTA", "2027-03-03 10:00").ok).toBe(true);
    expect(agendar("tutor1", "mimi", "ORTO", "RETORNO", "2027-03-03 10:00").ok).toBe(true);
  });
});

describe("RF04 - antecedência", () => {
  test("tutor com exatamente 2 horas de antecedência: aceito", () => {
    expect(agendar("tutor1", "rex", "CG1", "CONSULTA", "2027-03-01 10:00").ok).toBe(true);
  });

  test("tutor com menos de 2 horas de antecedência: recusado", () => {
    expect(agendar("tutor1", "rex", "CG1", "CONSULTA", "2027-03-01 09:59").ok).toBe(false);
  });

  test("recepção encaixa com menos de 2 horas de antecedência", () => {
    expect(agendar("recepcao", "rex", "CG1", "CONSULTA", "2027-03-01 08:10").ok).toBe(true);
  });

  test("recepção agenda para o momento atual, mas não para um horário que já passou", () => {
    agora = d("2027-03-01 10:00");
    expect(agendar("recepcao", "rex", "CG1", "CONSULTA", "2027-03-01 10:00").ok).toBe(true);
    expect(agendar("recepcao", "thor", "CG2", "CONSULTA", "2027-03-01 09:30").ok).toBe(false);
  });

  test("exatamente 60 dias de antecedência: aceito", () => {
    expect(agendar("tutor1", "rex", "CG1", "CONSULTA", "2027-04-30 08:00").ok).toBe(true);
  });

  test("mais de 60 dias de antecedência: recusado para o tutor e para a recepção", () => {
    expect(agendar("tutor1", "rex", "CG1", "CONSULTA", "2027-04-30 08:01").ok).toBe(false);
    expect(agendar("recepcao", "rex", "CG1", "CONSULTA", "2027-04-30 08:01").ok).toBe(false);
  });
});

describe("RF05 - horário de atendimento", () => {
  test("segunda a sexta: consulta às 8h é aceita", () => {
    expect(agendar("tutor1", "rex", "CG1", "CONSULTA", "2027-03-03 08:00").ok).toBe(true);
  });

  test("segunda a sexta: atendimento que começa antes das 8h é recusado", () => {
    expect(agendar("tutor1", "rex", "CG1", "VACINA", "2027-03-03 07:45").ok).toBe(false);
  });

  test("consulta das 11h30 ao meio-dia é aceita", () => {
    expect(agendar("tutor1", "rex", "CG1", "CONSULTA", "2027-03-03 11:30").ok).toBe(true);
  });

  test("consulta que entraria no almoço (11h45) é recusada", () => {
    expect(agendar("tutor1", "rex", "CG1", "CONSULTA", "2027-03-03 11:45").ok).toBe(false);
  });

  test("atendimento que começa durante o almoço é recusado", () => {
    expect(agendar("tutor1", "rex", "CG1", "VACINA", "2027-03-03 12:00").ok).toBe(false);
    expect(agendar("tutor1", "rex", "CG1", "VACINA", "2027-03-03 12:30").ok).toBe(false);
  });

  test("consulta às 13h é aceita", () => {
    expect(agendar("tutor1", "rex", "CG1", "CONSULTA", "2027-03-03 13:00").ok).toBe(true);
  });

  test("consulta das 17h30 às 18h é aceita", () => {
    expect(agendar("tutor1", "rex", "CG1", "CONSULTA", "2027-03-03 17:30").ok).toBe(true);
  });

  test("consulta às 17h45 (terminaria às 18h15) é recusada", () => {
    expect(agendar("tutor1", "rex", "CG1", "CONSULTA", "2027-03-03 17:45").ok).toBe(false);
  });

  test("vacina às 17h45 (termina às 18h) é aceita", () => {
    expect(agendar("tutor1", "rex", "CG1", "VACINA", "2027-03-03 17:45").ok).toBe(true);
  });

  test("atendimento que começa às 18h ou depois é recusado", () => {
    expect(agendar("tutor1", "rex", "CG1", "VACINA", "2027-03-03 18:00").ok).toBe(false);
    expect(agendar("tutor1", "rex", "CG1", "VACINA", "2027-03-03 21:00").ok).toBe(false);
  });

  test("sábado: consulta das 11h30 ao meio-dia é aceita", () => {
    expect(agendar("tutor1", "rex", "CG1", "CONSULTA", "2027-03-06 11:30").ok).toBe(true);
  });

  test("sábado: consulta às 11h45 é recusada", () => {
    expect(agendar("tutor1", "rex", "CG1", "CONSULTA", "2027-03-06 11:45").ok).toBe(false);
  });

  test("sábado à tarde é recusado", () => {
    expect(agendar("tutor1", "rex", "CG1", "CONSULTA", "2027-03-06 13:00").ok).toBe(false);
  });

  test("domingo é recusado", () => {
    expect(agendar("tutor1", "rex", "CG1", "CONSULTA", "2027-03-07 10:00").ok).toBe(false);
  });
});

describe("RF06 - conflito de horário (veterinário e animal)", () => {
  // Rex com o CG1 na quarta, das 10h às 10h30.
  let primeiro: Atendimento;
  beforeEach(() => {
    primeiro = agendado("tutor1", "rex", "CG1", "CONSULTA", "2027-03-03 10:00");
  });

  test("outro animal com o mesmo veterinário em horário sobreposto: recusado", () => {
    expect(agendar("tutor2", "thor", "CG1", "CONSULTA", "2027-03-03 10:15").ok).toBe(false);
    expect(agendar("tutor2", "thor", "CG1", "CONSULTA", "2027-03-03 09:45").ok).toBe(false);
  });

  test("atendimento que começa quando o outro termina: aceito", () => {
    expect(agendar("tutor2", "thor", "CG1", "CONSULTA", "2027-03-03 10:30").ok).toBe(true);
  });

  test("atendimento que termina quando o outro começa: aceito", () => {
    expect(agendar("tutor2", "thor", "CG1", "VACINA", "2027-03-03 09:45").ok).toBe(true);
  });

  test("outro veterinário no mesmo horário: aceito", () => {
    expect(agendar("tutor2", "thor", "CG2", "CONSULTA", "2027-03-03 10:00").ok).toBe(true);
  });

  test("o mesmo animal com outro veterinário em horário sobreposto: recusado", () => {
    expect(agendar("tutor1", "rex", "CG2", "CONSULTA", "2027-03-03 10:15").ok).toBe(false);
  });

  test("o mesmo animal com outro veterinário logo depois: aceito", () => {
    expect(agendar("tutor1", "rex", "CG2", "CONSULTA", "2027-03-03 10:30").ok).toBe(true);
  });

  test("atendimento cancelado não bloqueia o horário", () => {
    expect(sistema.cancelarAtendimento("tutor1", primeiro.id).ok).toBe(true);
    expect(agendar("tutor2", "thor", "CG1", "CONSULTA", "2027-03-03 10:00").ok).toBe(true);
  });
});

describe("RF07 - no máximo 2 atendimentos futuros por animal", () => {
  let primeiro: Atendimento;
  beforeEach(() => {
    primeiro = agendado("tutor1", "rex", "CG1", "CONSULTA", "2027-03-03 10:00");
    agendado("tutor1", "rex", "CG1", "CONSULTA", "2027-03-04 10:00");
  });

  test("terceiro atendimento futuro do mesmo animal: recusado", () => {
    expect(agendar("tutor1", "rex", "CG1", "CONSULTA", "2027-03-05 10:00").ok).toBe(false);
  });

  test("o limite vale também quando a recepção agenda", () => {
    expect(agendar("recepcao", "rex", "CG2", "VACINA", "2027-03-05 10:00").ok).toBe(false);
  });

  test("o limite é por animal: outro animal do mesmo tutor é aceito", () => {
    expect(agendar("tutor1", "mimi", "CG1", "CONSULTA", "2027-03-05 10:00").ok).toBe(true);
  });

  test("cancelar um dos atendimentos libera o limite", () => {
    expect(sistema.cancelarAtendimento("tutor1", primeiro.id).ok).toBe(true);
    expect(agendar("tutor1", "rex", "CG1", "CONSULTA", "2027-03-05 10:00").ok).toBe(true);
  });

  test("um atendimento que já começou deixa de contar", () => {
    agora = d("2027-03-03 10:00"); // exatamente o início do primeiro
    expect(agendar("tutor1", "rex", "CG1", "CONSULTA", "2027-03-05 10:00").ok).toBe(true);
  });
});

describe("RF08 - cancelamento", () => {
  let consulta: Atendimento; // rex (da Carla) com o CG1, quarta às 10h
  beforeEach(() => {
    consulta = agendado("tutor1", "rex", "CG1", "CONSULTA", "2027-03-03 10:00");
  });

  test("tutor cancela com exatamente 24 horas de antecedência", () => {
    agora = d("2027-03-02 10:00");
    const r = sistema.cancelarAtendimento("tutor1", consulta.id);
    expect(r.ok).toBe(true);
    if (!r.ok) return;
    expect(r.valor.id).toBe(consulta.id);
    expect(r.valor.status).toBe("CANCELADO");
  });

  test("tutor não cancela com menos de 24 horas de antecedência", () => {
    agora = d("2027-03-02 10:01");
    expect(sistema.cancelarAtendimento("tutor1", consulta.id).ok).toBe(false);
  });

  test("tutor não cancela atendimento do animal de outro tutor", () => {
    expect(sistema.cancelarAtendimento("tutor2", consulta.id).ok).toBe(false);
  });

  test("tutor cancela atendimento do próprio animal marcado pela recepção", () => {
    const outro = agendado("recepcao", "mimi", "CG2", "CONSULTA", "2027-03-04 10:00");
    expect(sistema.cancelarAtendimento("tutor1", outro.id).ok).toBe(true);
  });

  test("recepção cancela a qualquer momento, mesmo em cima da hora", () => {
    agora = d("2027-03-03 09:50");
    expect(sistema.cancelarAtendimento("recepcao", consulta.id).ok).toBe(true);
  });

  test("não cancela duas vezes o mesmo atendimento", () => {
    expect(sistema.cancelarAtendimento("tutor1", consulta.id).ok).toBe(true);
    expect(sistema.cancelarAtendimento("recepcao", consulta.id).ok).toBe(false);
  });

  test("recusa usuário ou atendimento inexistente", () => {
    expect(sistema.cancelarAtendimento("x", consulta.id).ok).toBe(false);
    expect(sistema.cancelarAtendimento("recepcao", "A999").ok).toBe(false);
  });
});

describe("RF09 - aviso ao tutor quando a recepção cancela", () => {
  test("a recepção cancela: o tutor do animal recebe um e-mail", () => {
    const consulta = agendado("tutor1", "rex", "CG1", "CONSULTA", "2027-03-03 10:00");
    sistema.cancelarAtendimento("recepcao", consulta.id);
    expect(notificador.notificar).toHaveBeenCalledTimes(1);
    expect(notificador.notificar.mock.calls[0][0]).toBe("carla@email.com");
  });

  test("o aviso vai para o tutor do animal, não para um e-mail fixo", () => {
    const consulta = agendado("recepcao", "thor", "CG1", "CONSULTA", "2027-03-03 10:00");
    sistema.cancelarAtendimento("recepcao", consulta.id);
    expect(notificador.notificar).toHaveBeenCalledTimes(1);
    expect(notificador.notificar.mock.calls[0][0]).toBe("diego@email.com");
  });

  test("o próprio tutor cancela: ninguém é avisado", () => {
    const consulta = agendado("tutor1", "rex", "CG1", "CONSULTA", "2027-03-03 10:00");
    expect(sistema.cancelarAtendimento("tutor1", consulta.id).ok).toBe(true);
    expect(notificador.notificar).not.toHaveBeenCalled();
  });

  test("cancelamento recusado: ninguém é avisado", () => {
    const consulta = agendado("tutor1", "rex", "CG1", "CONSULTA", "2027-03-03 10:00");
    agora = d("2027-03-03 09:00");
    expect(sistema.cancelarAtendimento("tutor1", consulta.id).ok).toBe(false);
    expect(notificador.notificar).not.toHaveBeenCalled();
  });
});

describe("RF10 - agenda do dia do veterinário", () => {
  // Criados fora de ordem; ids esperados A1..A6 na ordem de criação.
  beforeEach(() => {
    agendado("recepcao", "rex", "CG1", "CONSULTA", "2027-03-03 14:00"); // A1
    agendado("recepcao", "thor", "CG1", "CONSULTA", "2027-03-03 08:30"); // A2
    agendado("recepcao", "mimi", "CG1", "VACINA", "2027-03-03 11:00"); // A3
    agendado("recepcao", "rex", "CG2", "CONSULTA", "2027-03-03 08:30"); // A4: outro veterinário
    agendado("recepcao", "thor", "CG1", "CONSULTA", "2027-03-04 08:30"); // A5: outro dia
    agendado("recepcao", "mimi", "CG1", "RETORNO", "2027-03-03 16:00"); // A6: será cancelado
    sistema.cancelarAtendimento("recepcao", "A6");
  });

  test("mostra só os atendimentos agendados do veterinário no dia, em ordem de horário", () => {
    const agenda = sistema.listarAgenda("CG1", d("2027-03-03 00:00"));
    expect(agenda.map((a) => a.id)).toEqual(["A2", "A3", "A1"]);
    expect(agenda.map((a) => a.inicio)).toEqual([
      d("2027-03-03 08:30"),
      d("2027-03-03 11:00"),
      d("2027-03-03 14:00"),
    ]);
  });

  test("a hora da data consultada não importa, só o dia", () => {
    expect(sistema.listarAgenda("CG1", d("2027-03-03 17:00")).map((a) => a.id)).toEqual([
      "A2",
      "A3",
      "A1",
    ]);
  });

  test("outro veterinário vê só a agenda dele", () => {
    expect(sistema.listarAgenda("CG2", d("2027-03-03 00:00")).map((a) => a.id)).toEqual(["A4"]);
    expect(sistema.listarAgenda("DERM", d("2027-03-03 00:00"))).toEqual([]);
  });

  test("mesmo dia em outro mês ou outro ano não aparece", () => {
    expect(sistema.listarAgenda("CG1", d("2027-04-03 00:00"))).toEqual([]);
    expect(sistema.listarAgenda("CG1", d("2028-03-03 00:00"))).toEqual([]);
  });
});
