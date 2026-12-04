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
describe("HU-01: Permissão para agendar", () => {
test("tutor agenda para o próprio animal quando cumpre todas as regras", () => {
const res = sistema.agendarAtendimento("tutor1", "rex", "CG1", "CONSULTA", d("2027-03-02 10:00"));
expect(res.ok).toBe(true);
if (res.ok) {
expect(res.valor.animalId).toBe("rex");
expect(res.valor.veterinarioId).toBe("CG1");
expect(res.valor.tipo).toBe("CONSULTA");
expect(res.valor.status).toBe("AGENDADO");
}
});

```
test("tutor não pode agendar para animal de outro tutor", () => {
  const res = sistema.agendarAtendimento("tutor1", "thor", "CG1", "CONSULTA", d("2027-03-02 10:00"));
  expect(res.ok).toBe(false);
});

test("recepção pode agendar para o animal de qualquer tutor", () => {
  const res1 = sistema.agendarAtendimento("recepcao", "rex", "CG1", "CONSULTA", d("2027-03-02 10:00"));
  const res2 = sistema.agendarAtendimento("recepcao", "thor", "CG2", "CONSULTA", d("2027-03-02 10:00"));
  expect(res1.ok).toBe(true);
  expect(res2.ok).toBe(true);
});

test("recusa agendamento quando usuário, animal ou veterinário não existem", () => {
  const resUsuario = sistema.agendarAtendimento("inexistente", "rex", "CG1", "CONSULTA", d("2027-03-02 10:00"));
  const resAnimal = sistema.agendarAtendimento("recepcao", "inexistente", "CG1", "CONSULTA", d("2027-03-02 10:00"));
  const resVet = sistema.agendarAtendimento("recepcao", "rex", "inexistente", "CONSULTA", d("2027-03-02 10:00"));
  expect(resUsuario.ok).toBe(false);
  expect(resAnimal.ok).toBe(false);
  expect(resVet.ok).toBe(false);
});

```

});

describe("HU-02: Duração dos atendimentos", () => {
test("consulta tem duração de 30 minutos", () => {
const inicio = d("2027-03-02 09:00");
const res = sistema.agendarAtendimento("tutor1", "rex", "CG1", "CONSULTA", inicio);
expect(res.ok).toBe(true);
if (res.ok) {
expect(res.valor.inicio).toEqual(inicio);
expect(res.valor.fim).toEqual(d("2027-03-02 09:30"));
}
});

```
test("vacina tem duração de 15 minutos", () => {
  const inicio = d("2027-03-02 09:00");
  const res = sistema.agendarAtendimento("tutor1", "rex", "CG1", "VACINA", inicio);
  expect(res.ok).toBe(true);
  if (res.ok) {
    expect(res.valor.inicio).toEqual(inicio);
    expect(res.valor.fim).toEqual(d("2027-03-02 09:15"));
  }
});

test("retorno tem duração de 20 minutos", () => {
  const inicio = d("2027-03-02 09:00");
  const res = sistema.agendarAtendimento("tutor1", "rex", "CG1", "RETORNO", inicio);
  expect(res.ok).toBe(true);
  if (res.ok) {
    expect(res.valor.inicio).toEqual(inicio);
    expect(res.valor.fim).toEqual(d("2027-03-02 09:20"));
  }
});

```

});

describe("HU-03: Regras dos especialistas", () => {
test("recusa vacina com especialista (dermatologia ou ortopedia)", () => {
const resDerm = sistema.agendarAtendimento("tutor1", "rex", "DERM", "VACINA", d("2027-03-02 10:00"));
const resOrto = sistema.agendarAtendimento("recepcao", "thor", "ORTO", "VACINA", d("2027-03-02 10:00"));
expect(resDerm.ok).toBe(false);
expect(resOrto.ok).toBe(false);
});

```
test("aceita vacina com clínico geral", () => {
  const res = sistema.agendarAtendimento("tutor1", "rex", "CG1", "VACINA", d("2027-03-02 10:00"));
  expect(res.ok).toBe(true);
});

test("recusa atendimento aos sábados com especialista", () => {
  // 2027-03-06 é sábado
  const resDerm = sistema.agendarAtendimento("tutor1", "rex", "DERM", "CONSULTA", d("2027-03-06 09:00"));
  const resOrto = sistema.agendarAtendimento("recepcao", "thor", "ORTO", "RETORNO", d("2027-03-06 10:00"));
  expect(resDerm.ok).toBe(false);
  expect(resOrto.ok).toBe(false);
});

test("aceita atendimento aos sábados com clínico geral", () => {
  // 2027-03-06 é sábado
  const res = sistema.agendarAtendimento("tutor1", "rex", "CG1", "CONSULTA", d("2027-03-06 09:00"));
  expect(res.ok).toBe(true);
});

test("aceita consulta com especialista de segunda a sexta", () => {
  const resDerm = sistema.agendarAtendimento("tutor1", "rex", "DERM", "CONSULTA", d("2027-03-02 10:00"));
  const resOrto = sistema.agendarAtendimento("tutor1", "mimi", "ORTO", "RETORNO", d("2027-03-03 14:00"));
  expect(resDerm.ok).toBe(true);
  expect(resOrto.ok).toBe(true);
});

```

});

describe("HU-04: Antecedência mínima e máxima", () => {
test("tutor agenda quando faltam exatamente 2 horas para o início", () => {
// agora = 2027-03-01 08:00
const res = sistema.agendarAtendimento("tutor1", "rex", "CG1", "CONSULTA", d("2027-03-01 10:00"));
expect(res.ok).toBe(true);
});

```
test("recusa agendamento do tutor quando faltam menos de 2 horas", () => {
  // agora = 2027-03-01 08:00
  const res = sistema.agendarAtendimento("tutor1", "rex", "CG1", "CONSULTA", d("2027-03-01 09:59"));
  expect(res.ok).toBe(false);
});

test("recepção agenda quando faltam menos de 2 horas (ex: 10 minutos)", () => {
  // agora = 2027-03-01 08:00
  const res = sistema.agendarAtendimento("recepcao", "rex", "CG1", "CONSULTA", d("2027-03-01 08:10"));
  expect(res.ok).toBe(true);
});

test("recepção agenda para exatamente o momento atual", () => {
  // agora = 2027-03-01 08:00
  const res = sistema.agendarAtendimento("recepcao", "rex", "CG1", "CONSULTA", d("2027-03-01 08:00"));
  expect(res.ok).toBe(true);
});

test("recusa horário de início que já passou, mesmo para recepção", () => {
  agora = d("2027-03-01 10:00");
  const res = sistema.agendarAtendimento("recepcao", "rex", "CG1", "CONSULTA", d("2027-03-01 09:59"));
  expect(res.ok).toBe(false);
});

test("aceita agendamento quando faltam exatamente 60 dias", () => {
  // 2027-03-01 08:00 + 60 dias = 2027-04-30 08:00 (sexta-feira)
  const res = sistema.agendarAtendimento("tutor1", "rex", "CG1", "CONSULTA", d("2027-04-30 08:00"));
  expect(res.ok).toBe(true);
});

test("recusa agendamento quando faltam mais de 60 dias para tutor ou recepção", () => {
  // 2027-04-30 08:01 passa de 60 dias a partir de 2027-03-01 08:00
  const resTutor = sistema.agendarAtendimento("tutor1", "rex", "CG1", "CONSULTA", d("2027-04-30 08:01"));
  const resRecepcao = sistema.agendarAtendimento("recepcao", "thor", "CG1", "CONSULTA", d("2027-04-30 09:00"));
  expect(resTutor.ok).toBe(false);
  expect(resRecepcao.ok).toBe(false);
});

```

});

describe("HU-05: Horário de funcionamento", () => {
test("aceita atendimento às 8h de segunda a sexta", () => {
const res = sistema.agendarAtendimento("tutor1", "rex", "CG1", "CONSULTA", d("2027-03-02 08:00"));
expect(res.ok).toBe(true);
});

```
test("recusa atendimento antes das 8h de segunda a sexta", () => {
  const res = sistema.agendarAtendimento("tutor1", "rex", "CG1", "CONSULTA", d("2027-03-02 07:59"));
  expect(res.ok).toBe(false);
});

test("aceita consulta às 11h30 (termina ao meio-dia)", () => {
  const res = sistema.agendarAtendimento("tutor1", "rex", "CG1", "CONSULTA", d("2027-03-02 11:30"));
  expect(res.ok).toBe(true);
});

test("recusa consulta às 11h45 por invadir a pausa do almoço", () => {
  const res = sistema.agendarAtendimento("tutor1", "rex", "CG1", "CONSULTA", d("2027-03-02 11:45"));
  expect(res.ok).toBe(false);
});

test("recusa atendimento que começa durante a pausa do almoço (12h às 13h)", () => {
  const res12h = sistema.agendarAtendimento("tutor1", "rex", "CG1", "VACINA", d("2027-03-02 12:00"));
  const res12h30 = sistema.agendarAtendimento("tutor1", "rex", "CG1", "VACINA", d("2027-03-02 12:30"));
  expect(res12h.ok).toBe(false);
  expect(res12h30.ok).toBe(false);
});

test("aceita consulta às 13h", () => {
  const res = sistema.agendarAtendimento("tutor1", "rex", "CG1", "CONSULTA", d("2027-03-02 13:00"));
  expect(res.ok).toBe(true);
});

test("aceita consulta às 17h30 (termina às 18h)", () => {
  const res = sistema.agendarAtendimento("tutor1", "rex", "CG1", "CONSULTA", d("2027-03-02 17:30"));
  expect(res.ok).toBe(true);
});

test("recusa consulta às 17h45 (terminaria às 18h15)", () => {
  const res = sistema.agendarAtendimento("tutor1", "rex", "CG1", "CONSULTA", d("2027-03-02 17:45"));
  expect(res.ok).toBe(false);
});

test("aceita vacina às 17h45 (termina às 18h)", () => {
  const res = sistema.agendarAtendimento("tutor1", "rex", "CG1", "VACINA", d("2027-03-02 17:45"));
  expect(res.ok).toBe(true);
});

test("recusa atendimento que começa às 18h ou depois", () => {
  const res = sistema.agendarAtendimento("tutor1", "rex", "CG1", "VACINA", d("2027-03-02 18:00"));
  expect(res.ok).toBe(false);
});

test("sábado: aceita consulta às 11h30 com clínico geral (termina às 12h)", () => {
  // 2027-03-06 é sábado
  const res = sistema.agendarAtendimento("tutor1", "rex", "CG1", "CONSULTA", d("2027-03-06 11:30"));
  expect(res.ok).toBe(true);
});

test("sábado: recusa consulta às 11h45 e qualquer atendimento à tarde", () => {
  // 2027-03-06 é sábado
  const res1145 = sistema.agendarAtendimento("tutor1", "rex", "CG1", "CONSULTA", d("2027-03-06 11:45"));
  const res1300 = sistema.agendarAtendimento("tutor1", "rex", "CG1", "VACINA", d("2027-03-06 13:00"));
  expect(res1145.ok).toBe(false);
  expect(res1300.ok).toBe(false);
});

test("domingo: recusa atendimento em qualquer horário", () => {
  // 2027-03-07 é domingo
  const res = sistema.agendarAtendimento("tutor1", "rex", "CG1", "CONSULTA", d("2027-03-07 10:00"));
  expect(res.ok).toBe(false);
});

```

});

describe("HU-06: Conflito de horários (veterinário e animal)", () => {
test("recusa conflito parcial durante atendimento do veterinário (10h15 durante 10h-10h30)", () => {
sistema.agendarAtendimento("tutor1", "rex", "CG1", "CONSULTA", d("2027-03-02 10:00"));
const res = sistema.agendarAtendimento("tutor2", "thor", "CG1", "CONSULTA", d("2027-03-02 10:15"));
expect(res.ok).toBe(false);
});

```
test("recusa conflito que termina no meio de outro atendimento do veterinário (9h45-10h15 vs 10h-10h30)", () => {
  sistema.agendarAtendimento("tutor1", "rex", "CG1", "CONSULTA", d("2027-03-02 10:00"));
  const res = sistema.agendarAtendimento("tutor2", "thor", "CG1", "CONSULTA", d("2027-03-02 09:45"));
  expect(res.ok).toBe(false);
});

test("aceita atendimento para o mesmo veterinário exatamente quando o anterior termina (10h30)", () => {
  sistema.agendarAtendimento("tutor1", "rex", "CG1", "CONSULTA", d("2027-03-02 10:00"));
  const res = sistema.agendarAtendimento("tutor2", "thor", "CG1", "CONSULTA", d("2027-03-02 10:30"));
  expect(res.ok).toBe(true);
});

test("aceita atendimento para o mesmo veterinário que termina exatamente quando o próximo começa (9h45-10h00)", () => {
  sistema.agendarAtendimento("tutor1", "rex", "CG1", "CONSULTA", d("2027-03-02 10:00"));
  const res = sistema.agendarAtendimento("tutor2", "thor", "CG1", "VACINA", d("2027-03-02 09:45"));
  expect(res.ok).toBe(true);
});

test("aceita atendimento no mesmo horário com outro veterinário e outro animal", () => {
  sistema.agendarAtendimento("tutor1", "rex", "CG1", "CONSULTA", d("2027-03-02 10:00"));
  const res = sistema.agendarAtendimento("tutor2", "thor", "CG2", "CONSULTA", d("2027-03-02 10:00"));
  expect(res.ok).toBe(true);
});

test("recusa agendar o mesmo animal com outro veterinário em horário sobreposto", () => {
  sistema.agendarAtendimento("tutor1", "rex", "CG1", "CONSULTA", d("2027-03-02 10:00"));
  const res = sistema.agendarAtendimento("tutor1", "rex", "CG2", "CONSULTA", d("2027-03-02 10:15"));
  expect(res.ok).toBe(false);
});

test("aceita agendar o mesmo animal com outro veterinário logo após o término do anterior", () => {
  sistema.agendarAtendimento("tutor1", "rex", "CG1", "CONSULTA", d("2027-03-02 10:00"));
  const res = sistema.agendarAtendimento("tutor1", "rex", "CG2", "CONSULTA", d("2027-03-02 10:30"));
  expect(res.ok).toBe(true);
});

test("aceita novo agendamento no horário de um atendimento cancelado", () => {
  const ag = sistema.agendarAtendimento("tutor1", "rex", "CG1", "CONSULTA", d("2027-03-03 10:00"));
  expect(ag.ok).toBe(true);
  if (ag.ok) {
    sistema.cancelarAtendimento("tutor1", ag.valor.id);
  }
  const res = sistema.agendarAtendimento("tutor2", "thor", "CG1", "CONSULTA", d("2027-03-03 10:00"));
  expect(res.ok).toBe(true);
});

```

});

describe("HU-07: Limite de dois atendimentos futuros por animal", () => {
test("recusa terceiro atendimento futuro pedido pelo tutor para o mesmo animal", () => {
expect(sistema.agendarAtendimento("tutor1", "rex", "CG1", "CONSULTA", d("2027-03-02 09:00")).ok).toBe(true);
expect(sistema.agendarAtendimento("tutor1", "rex", "CG1", "RETORNO", d("2027-03-04 09:00")).ok).toBe(true);
const terceiro = sistema.agendarAtendimento("tutor1", "rex", "CG1", "VACINA", d("2027-03-05 09:00"));
expect(terceiro.ok).toBe(false);
});

```
test("recusa terceiro atendimento futuro pedido pela recepção para o mesmo animal", () => {
  expect(sistema.agendarAtendimento("tutor1", "rex", "CG1", "CONSULTA", d("2027-03-02 09:00")).ok).toBe(true);
  expect(sistema.agendarAtendimento("recepcao", "rex", "CG1", "RETORNO", d("2027-03-04 09:00")).ok).toBe(true);
  const terceiro = sistema.agendarAtendimento("recepcao", "rex", "CG1", "VACINA", d("2027-03-05 09:00"));
  expect(terceiro.ok).toBe(false);
});

test("permite agendar para outro animal do mesmo tutor quando um animal já atingiu o limite", () => {
  expect(sistema.agendarAtendimento("tutor1", "rex", "CG1", "CONSULTA", d("2027-03-02 09:00")).ok).toBe(true);
  expect(sistema.agendarAtendimento("tutor1", "rex", "CG1", "RETORNO", d("2027-03-04 09:00")).ok).toBe(true);
  const outroAnimal = sistema.agendarAtendimento("tutor1", "mimi", "CG1", "CONSULTA", d("2027-03-05 09:00"));
  expect(outroAnimal.ok).toBe(true);
});

test("permite novo agendamento quando um dos dois atendimentos futuros é cancelado", () => {
  const ag1 = sistema.agendarAtendimento("tutor1", "rex", "CG1", "CONSULTA", d("2027-03-03 09:00"));
  expect(sistema.agendarAtendimento("tutor1", "rex", "CG1", "RETORNO", d("2027-03-04 09:00")).ok).toBe(true);

  if (ag1.ok) {
    expect(sistema.cancelarAtendimento("tutor1", ag1.valor.id).ok).toBe(true);
  }

  const novo = sistema.agendarAtendimento("tutor1", "rex", "CG1", "VACINA", d("2027-03-05 09:00"));
  expect(novo.ok).toBe(true);
});

test("permite novo agendamento quando um dos dois atendimentos já começou/passou", () => {
  expect(sistema.agendarAtendimento("tutor1", "rex", "CG1", "CONSULTA", d("2027-03-02 09:00")).ok).toBe(true);
  expect(sistema.agendarAtendimento("tutor1", "rex", "CG1", "RETORNO", d("2027-03-04 09:00")).ok).toBe(true);

  agora = d("2027-03-02 09:00");
  const novo = sistema.agendarAtendimento("tutor1", "rex", "CG1", "VACINA", d("2027-03-05 09:00"));
  expect(novo.ok).toBe(true);
});

```

});

describe("HU-08: Cancelamento de atendimentos", () => {
test("tutor cancela quando faltam exatamente 24 horas para o início", () => {
const ag = sistema.agendarAtendimento("tutor1", "rex", "CG1", "CONSULTA", d("2027-03-03 10:00"));
expect(ag.ok).toBe(true);
if (ag.ok) {
agora = d("2027-03-02 10:00");
const canc = sistema.cancelarAtendimento("tutor1", ag.valor.id);
expect(canc.ok).toBe(true);
if (canc.ok) {
expect(canc.valor.status).toBe("CANCELADO");
}
}
});

```
test("recusa cancelamento pelo tutor quando faltam menos de 24 horas", () => {
  const ag = sistema.agendarAtendimento("tutor1", "rex", "CG1", "CONSULTA", d("2027-03-03 10:00"));
  expect(ag.ok).toBe(true);
  if (ag.ok) {
    agora = d("2027-03-02 10:01");
    const canc = sistema.cancelarAtendimento("tutor1", ag.valor.id);
    expect(canc.ok).toBe(false);
  }
});

test("recusa cancelamento de atendimento do animal de outro tutor", () => {
  const ag = sistema.agendarAtendimento("tutor1", "rex", "CG1", "CONSULTA", d("2027-03-03 10:00"));
  expect(ag.ok).toBe(true);
  if (ag.ok) {
    const canc = sistema.cancelarAtendimento("tutor2", ag.valor.id);
    expect(canc.ok).toBe(false);
  }
});

test("tutor pode cancelar atendimento do seu animal marcado pela recepção com >= 24h", () => {
  const ag = sistema.agendarAtendimento("recepcao", "rex", "CG1", "CONSULTA", d("2027-03-03 10:00"));
  expect(ag.ok).toBe(true);
  if (ag.ok) {
    agora = d("2027-03-02 09:00");
    const canc = sistema.cancelarAtendimento("tutor1", ag.valor.id);
    expect(canc.ok).toBe(true);
  }
});

test("recepção pode cancelar atendimento mesmo faltando menos de 24 horas", () => {
  const ag = sistema.agendarAtendimento("tutor1", "rex", "CG1", "CONSULTA", d("2027-03-03 10:00"));
  expect(ag.ok).toBe(true);
  if (ag.ok) {
    agora = d("2027-03-03 09:50");
    const canc = sistema.cancelarAtendimento("recepcao", ag.valor.id);
    expect(canc.ok).toBe(true);
    if (canc.ok) {
      expect(canc.valor.status).toBe("CANCELADO");
    }
  }
});

test("recusa cancelar atendimento inexistente ou já cancelado", () => {
  const cancInexistente = sistema.cancelarAtendimento("recepcao", "id-inexistente");
  expect(cancInexistente.ok).toBe(false);

  const ag = sistema.agendarAtendimento("tutor1", "rex", "CG1", "CONSULTA", d("2027-03-03 10:00"));
  if (ag.ok) {
    expect(sistema.cancelarAtendimento("tutor1", ag.valor.id).ok).toBe(true);
    expect(sistema.cancelarAtendimento("recepcao", ag.valor.id).ok).toBe(false);
  }
});

```

});

describe("HU-09: Notificação por e-mail ao cancelar", () => {
test("envia notificação ao e-mail do tutor quando a recepção cancela um atendimento", () => {
const ag = sistema.agendarAtendimento("tutor1", "rex", "CG1", "CONSULTA", d("2027-03-03 10:00"));
expect(ag.ok).toBe(true);
if (ag.ok) {
const canc = sistema.cancelarAtendimento("recepcao", ag.valor.id);
expect(canc.ok).toBe(true);
expect(notificador.notificar).toHaveBeenCalledTimes(1);
expect(notificador.notificar).toHaveBeenCalledWith("carla@email.com", expect.any(String));
}
});

```
test("não envia notificação quando o próprio tutor cancela", () => {
  const ag = sistema.agendarAtendimento("tutor1", "rex", "CG1", "CONSULTA", d("2027-03-03 10:00"));
  expect(ag.ok).toBe(true);
  if (ag.ok) {
    const canc = sistema.cancelarAtendimento("tutor1", ag.valor.id);
    expect(canc.ok).toBe(true);
    expect(notificador.notificar).not.toHaveBeenCalled();
  }
});

test("não envia notificação quando o cancelamento é recusado", () => {
  const ag = sistema.agendarAtendimento("tutor1", "rex", "CG1", "CONSULTA", d("2027-03-03 10:00"));
  expect(ag.ok).toBe(true);
  if (ag.ok) {
    agora = d("2027-03-03 09:00");
    const canc = sistema.cancelarAtendimento("tutor1", ag.valor.id);
    expect(canc.ok).toBe(false);
    expect(notificador.notificar).not.toHaveBeenCalled();
  }
});

```

});

describe("HU-10: Consulta da agenda diária do veterinário", () => {
test("lista os atendimentos do veterinário no dia em ordem cronológica de início", () => {
sistema.agendarAtendimento("tutor1", "rex", "CG1", "CONSULTA", d("2027-03-02 15:00"));
sistema.agendarAtendimento("tutor1", "mimi", "CG1", "VACINA", d("2027-03-02 09:00"));
sistema.agendarAtendimento("tutor2", "thor", "CG1", "RETORNO", d("2027-03-02 11:00"));

```
  const agenda = sistema.listarAgenda("CG1", d("2027-03-02 00:00"));
  expect(agenda).toHaveLength(3);
  expect(agenda[0].inicio).toEqual(d("2027-03-02 09:00"));
  expect(agenda[1].inicio).toEqual(d("2027-03-02 11:00"));
  expect(agenda[2].inicio).toEqual(d("2027-03-02 15:00"));
});

test("não exibe atendimentos cancelados na agenda", () => {
  const ag1 = sistema.agendarAtendimento("tutor1", "rex", "CG1", "CONSULTA", d("2027-03-03 09:00"));
  sistema.agendarAtendimento("tutor2", "thor", "CG1", "CONSULTA", d("2027-03-03 10:00"));

  if (ag1.ok) {
    sistema.cancelarAtendimento("tutor1", ag1.valor.id);
  }

  const agenda = sistema.listarAgenda("CG1", d("2027-03-03 12:00"));
  expect(agenda).toHaveLength(1);
  expect(agenda[0].animalId).toBe("thor");
});

test("não exibe atendimentos de outros veterinários ou de outros dias", () => {
  sistema.agendarAtendimento("tutor1", "rex", "CG1", "CONSULTA", d("2027-03-02 09:00"));
  sistema.agendarAtendimento("tutor1", "mimi", "CG2", "CONSULTA", d("2027-03-02 10:00"));
  sistema.agendarAtendimento("tutor2", "thor", "CG1", "CONSULTA", d("2027-03-03 09:00"));

  const agenda = sistema.listarAgenda("CG1", d("2027-03-02 08:00"));
  expect(agenda).toHaveLength(1);
  expect(agenda[0].veterinarioId).toBe("CG1");
  expect(agenda[0].inicio).toEqual(d("2027-03-02 09:00"));
});

```

});
});
