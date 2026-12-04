// arquivo: testes/sistema-emprestacampus.test.ts
import { SistemaEmprestaCampus } from "../src/sistema-emprestacampus";
import { Equipamento, Notificador, Relogio, Usuario } from "../src/tipos";

// ---------------------------------------------------------------------------
// Preparação (pode usar e adaptar à vontade)
// ---------------------------------------------------------------------------

// Cria datas no horário local: d("2027-03-03 14:30") = 3 de março de 2027, 14h30.
export function d(texto: string): Date {
const [data, hora] = texto.split(" ");
const [ano, mes, dia] = data.split("-").map(Number);
const [h, m] = (hora ?? "00:00").split(":").map(Number);
return new Date(ano, mes - 1, dia, h, m, 0, 0);
}

// Monta o sistema com os dados de exemplo. O momento atual começa em segunda-feira,
// 1º de março de 2027, 8h. Para "avançar o tempo", use relogio.definir(d("2027-03-02 10:00")).
// Os e-mails enviados ficam registrados em "avisos".
export function criarAmbiente(agoraInicial: Date = d("2027-03-01 08:00")) {
let atual = new Date(agoraInicial.getTime());

const relogio: Relogio & { definir(novaData: Date): void } = {
agora: () => new Date(atual.getTime()),
definir: (novaData: Date) => {
atual = new Date(novaData.getTime());
},
};

const avisos: Array<{ destinatario: string; assunto: string; mensagem: string }> = [];
const notificador: Notificador = {
enviar: (destinatario, assunto, mensagem) => {
avisos.push({ destinatario, assunto, mensagem });
},
};

const usuarios: Usuario[] = [
{ id: "est1", nome: "Ana", perfil: "ESTUDANTE", email: "ana@campus.edu" },
{ id: "est2", nome: "Bruno", perfil: "ESTUDANTE", email: "bruno@campus.edu" },
{ id: "prof1", nome: "Carlos", perfil: "PROFESSOR", email: "carlos@campus.edu" },
{ id: "tec1", nome: "Diego", perfil: "TECNICO", email: "diego@campus.edu" },
];

const equipamentos: Equipamento[] = [
{ id: "NB1", nome: "Notebook Dell 01", categoria: "NOTEBOOK" },
{ id: "CAM1", nome: "Câmera Canon 01", categoria: "CAMERA" },
{ id: "PROJ1", nome: "Projetor Epson 01", categoria: "PROJETOR" },
];

const sistema = new SistemaEmprestaCampus({
usuarios,
equipamentos,
notificador,
relogio,
});

return { sistema, relogio, avisos };
}

// ---------------------------------------------------------------------------
// Escreva seus testes abaixo.
// - Cada teste deve verificar um requisito ou critério que você escreveu na Tarefa 1.
// - Verifique sucesso ou falha pelo campo "ok":
//     expect(resultado.ok).toBe(true);   ou   expect(resultado.ok).toBe(false);
// - Não teste o texto das mensagens de erro (ele não é padronizado).
// ---------------------------------------------------------------------------

describe("EmprestaCampus", () => {
describe("HU-01 e HU-02: Perfis e permissões de equipamentos", () => {
test("estudante consegue solicitar empréstimo de notebook e câmera", () => {
const { sistema } = criarAmbiente();

```
  const resNb = sistema.solicitarEmprestimo(
    "est1",
    "NB1",
    d("2027-03-02 09:00"),
    d("2027-03-02 11:00")
  );
  expect(resNb.ok).toBe(true);
  if (resNb.ok) {
    expect(resNb.dados.usuarioId).toBe("est1");
    expect(resNb.dados.equipamentoId).toBe("NB1");
    expect(resNb.dados.status).toBe("ATIVO");
  }

  const resCam = sistema.solicitarEmprestimo(
    "est1",
    "CAM1",
    d("2027-03-02 14:00"),
    d("2027-03-02 16:00")
  );
  expect(resCam.ok).toBe(true);
});

test("estudante não pode solicitar empréstimo de projetor", () => {
  const { sistema } = criarAmbiente();

  const res = sistema.solicitarEmprestimo(
    "est1",
    "PROJ1",
    d("2027-03-02 09:00"),
    d("2027-03-02 11:00")
  );
  expect(res.ok).toBe(false);
});

test("professor consegue solicitar empréstimo de projetor, notebook e câmera", () => {
  const { sistema } = criarAmbiente();

  const resProj = sistema.solicitarEmprestimo(
    "prof1",
    "PROJ1",
    d("2027-03-02 08:00"),
    d("2027-03-02 12:00")
  );
  expect(resProj.ok).toBe(true);

  const resNb = sistema.solicitarEmprestimo(
    "prof1",
    "NB1",
    d("2027-03-03 08:00"),
    d("2027-03-03 12:00")
  );
  expect(resNb.ok).toBe(true);

  const resCam = sistema.solicitarEmprestimo(
    "prof1",
    "CAM1",
    d("2027-03-04 08:00"),
    d("2027-03-04 12:00")
  );
  expect(resCam.ok).toBe(true);
});

test("técnico não pode solicitar empréstimo para si mesmo", () => {
  const { sistema } = criarAmbiente();

  const res = sistema.solicitarEmprestimo(
    "tec1",
    "NB1",
    d("2027-03-02 09:00"),
    d("2027-03-02 11:00")
  );
  expect(res.ok).toBe(false);
});

test("recusa solicitação quando usuário ou equipamento não existe", () => {
  const { sistema } = criarAmbiente();

  const resUsuarioInexistente = sistema.solicitarEmprestimo(
    "inexistente",
    "NB1",
    d("2027-03-02 09:00"),
    d("2027-03-02 11:00")
  );
  expect(resUsuarioInexistente.ok).toBe(false);

  const resEquipamentoInexistente = sistema.solicitarEmprestimo(
    "est1",
    "INEXISTENTE",
    d("2027-03-02 09:00"),
    d("2027-03-02 11:00")
  );
  expect(resEquipamentoInexistente.ok).toBe(false);
});

```

});

describe("HU-03: Duração mínima e máxima no mesmo dia", () => {
test("recusa empréstimo com retirada e devolução em dias diferentes", () => {
const { sistema } = criarAmbiente();

```
  const res = sistema.solicitarEmprestimo(
    "prof1",
    "NB1",
    d("2027-03-02 18:00"),
    d("2027-03-03 09:00")
  );
  expect(res.ok).toBe(false);
});

test("recusa empréstimo com duração inferior a 1 hora", () => {
  const { sistema } = criarAmbiente();

  const res = sistema.solicitarEmprestimo(
    "est1",
    "NB1",
    d("2027-03-02 10:00"),
    d("2027-03-02 10:59")
  );
  expect(res.ok).toBe(false);
});

test("aceita duração exata de 1 hora (mínimo)", () => {
  const { sistema } = criarAmbiente();

  const res = sistema.solicitarEmprestimo(
    "est1",
    "NB1",
    d("2027-03-02 10:00"),
    d("2027-03-02 11:00")
  );
  expect(res.ok).toBe(true);
});

test("aceita até 3 horas para estudante e recusa acima de 3 horas", () => {
  const { sistema } = criarAmbiente();

  const res3h = sistema.solicitarEmprestimo(
    "est1",
    "NB1",
    d("2027-03-02 09:00"),
    d("2027-03-02 12:00")
  );
  expect(res3h.ok).toBe(true);

  const res3h01 = sistema.solicitarEmprestimo(
    "est2",
    "CAM1",
    d("2027-03-02 09:00"),
    d("2027-03-02 12:01")
  );
  expect(res3h01.ok).toBe(false);
});

test("aceita até 6 horas para professor e recusa acima de 6 horas", () => {
  const { sistema } = criarAmbiente();

  const res6h = sistema.solicitarEmprestimo(
    "prof1",
    "PROJ1",
    d("2027-03-02 08:00"),
    d("2027-03-02 14:00")
  );
  expect(res6h.ok).toBe(true);

  const res6h01 = sistema.solicitarEmprestimo(
    "prof1",
    "NB1",
    d("2027-03-03 08:00"),
    d("2027-03-03 14:01")
  );
  expect(res6h01.ok).toBe(false);
});

```

});

describe("HU-04: Janela de antecedência (1 hora a 15 dias)", () => {
test("recusa solicitação com menos de 1 hora de antecedência", () => {
const { sistema } = criarAmbiente(d("2027-03-01 08:00"));

```
  const res = sistema.solicitarEmprestimo(
    "est1",
    "NB1",
    d("2027-03-01 08:59"),
    d("2027-03-01 10:00")
  );
  expect(res.ok).toBe(false);
});

test("aceita solicitação com exatamente 1 hora de antecedência", () => {
  const { sistema } = criarAmbiente(d("2027-03-01 08:00"));

  const res = sistema.solicitarEmprestimo(
    "est1",
    "NB1",
    d("2027-03-01 09:00"),
    d("2027-03-01 11:00")
  );
  expect(res.ok).toBe(true);
});

test("aceita solicitação dentro de 15 dias e recusa acima de 15 dias", () => {
  const { sistema } = criarAmbiente(d("2027-03-01 08:00"));

  // 15 dias depois: 2027-03-16 (terça-feira) às 08:00
  const resLimite = sistema.solicitarEmprestimo(
    "est1",
    "NB1",
    d("2027-03-16 08:00"),
    d("2027-03-16 10:00")
  );
  expect(resLimite.ok).toBe(true);

  // Mais de 15 dias depois: 2027-03-16 às 08:01
  const resExcedido = sistema.solicitarEmprestimo(
    "est2",
    "CAM1",
    d("2027-03-16 08:01"),
    d("2027-03-16 10:01")
  );
  expect(resExcedido.ok).toBe(false);
});

```

});

describe("HU-05: Horário e dias de funcionamento do setor", () => {
test("recusa solicitações em sábado ou domingo", () => {
const { sistema } = criarAmbiente(d("2027-03-01 08:00"));

```
  // 2027-03-06 é sábado, 2027-03-07 é domingo
  const resSabado = sistema.solicitarEmprestimo(
    "est1",
    "NB1",
    d("2027-03-06 10:00"),
    d("2027-03-06 12:00")
  );
  expect(resSabado.ok).toBe(false);

  const resDomingo = sistema.solicitarEmprestimo(
    "prof1",
    "PROJ1",
    d("2027-03-07 10:00"),
    d("2027-03-07 12:00")
  );
  expect(resDomingo.ok).toBe(false);
});

test("recusa retirada antes das 08:00 ou devolução após as 20:00", () => {
  const { sistema } = criarAmbiente(d("2027-03-01 08:00"));

  const resAntes08 = sistema.solicitarEmprestimo(
    "est1",
    "NB1",
    d("2027-03-02 07:59"),
    d("2027-03-02 09:59")
  );
  expect(resAntes08.ok).toBe(false);

  const resDepois20 = sistema.solicitarEmprestimo(
    "est1",
    "NB1",
    d("2027-03-02 18:30"),
    d("2027-03-02 20:01")
  );
  expect(resDepois20.ok).toBe(false);
});

test("aceita retirada exatamente às 08:00 e devolução exatamente às 20:00", () => {
  const { sistema } = criarAmbiente(d("2027-03-01 08:00"));

  const resInicioDia = sistema.solicitarEmprestimo(
    "est1",
    "NB1",
    d("2027-03-02 08:00"),
    d("2027-03-02 10:00")
  );
  expect(resInicioDia.ok).toBe(true);

  const resFimDia = sistema.solicitarEmprestimo(
    "est2",
    "NB1",
    d("2027-03-02 18:00"),
    d("2027-03-02 20:00")
  );
  expect(resFimDia.ok).toBe(true);
});

```

});

describe("HU-06: Conflito de horários e reservas consecutivas", () => {
test("recusa reserva com sobreposição parcial ou total no mesmo equipamento", () => {
const { sistema } = criarAmbiente();

```
  const resBase = sistema.solicitarEmprestimo(
    "prof1",
    "NB1",
    d("2027-03-02 10:00"),
    d("2027-03-02 14:00")
  );
  expect(resBase.ok).toBe(true);

  // Sobreposição parcial no final
  const resConflito1 = sistema.solicitarEmprestimo(
    "est1",
    "NB1",
    d("2027-03-02 13:00"),
    d("2027-03-02 15:00")
  );
  expect(resConflito1.ok).toBe(false);

  // Sobreposição parcial no início
  const resConflito2 = sistema.solicitarEmprestimo(
    "est1",
    "NB1",
    d("2027-03-02 09:00"),
    d("2027-03-02 11:00")
  );
  expect(resConflito2.ok).toBe(false);

  // Contida dentro do intervalo existente
  const resConflito3 = sistema.solicitarEmprestimo(
    "est1",
    "NB1",
    d("2027-03-02 11:00"),
    d("2027-03-02 12:00")
  );
  expect(resConflito3.ok).toBe(false);
});

test("permite reservas consecutivas (encostadas) no mesmo equipamento", () => {
  const { sistema } = criarAmbiente();

  const res1 = sistema.solicitarEmprestimo(
    "prof1",
    "NB1",
    d("2027-03-02 10:00"),
    d("2027-03-02 14:00")
  );
  expect(res1.ok).toBe(true);

  const res2 = sistema.solicitarEmprestimo(
    "est1",
    "NB1",
    d("2027-03-02 14:00"),
    d("2027-03-02 16:00")
  );
  expect(res2.ok).toBe(true);
});

```

});

describe("HU-07: Limite máximo de 2 empréstimos ativos simultâneos por usuário", () => {
test("bloqueia terceiro empréstimo ativo para o mesmo usuário", () => {
const { sistema } = criarAmbiente();

```
  const r1 = sistema.solicitarEmprestimo(
    "prof1",
    "NB1",
    d("2027-03-02 09:00"),
    d("2027-03-02 11:00")
  );
  const r2 = sistema.solicitarEmprestimo(
    "prof1",
    "CAM1",
    d("2027-03-03 09:00"),
    d("2027-03-03 11:00")
  );
  expect(r1.ok).toBe(true);
  expect(r2.ok).toBe(true);

  const r3 = sistema.solicitarEmprestimo(
    "prof1",
    "PROJ1",
    d("2027-03-04 09:00"),
    d("2027-03-04 11:00")
  );
  expect(r3.ok).toBe(false);
});

test("libera limite quando um empréstimo é concluído ou cancelado", () => {
  const { sistema, relogio } = criarAmbiente(d("2027-03-01 08:00"));

  const r1 = sistema.solicitarEmprestimo(
    "prof1",
    "NB1",
    d("2027-03-02 09:00"),
    d("2027-03-02 11:00")
  );
  const r2 = sistema.solicitarEmprestimo(
    "prof1",
    "CAM1",
    d("2027-03-04 09:00"),
    d("2027-03-04 11:00")
  );
  expect(r1.ok).toBe(true);
  expect(r2.ok).toBe(true);

  // Avança o tempo para depois do término do primeiro empréstimo (02/03 às 11:01)
  relogio.definir(d("2027-03-02 11:01"));

  const r3 = sistema.solicitarEmprestimo(
    "prof1",
    "PROJ1",
    d("2027-03-05 09:00"),
    d("2027-03-05 11:00")
  );
  expect(r3.ok).toBe(true);
});

```

});

describe("HU-08 e HU-09: Cancelamento de empréstimo e notificações", () => {
test("solicitante pode cancelar próprio empréstimo com 1h ou mais de antecedência sem enviar e-mail", () => {
const { sistema, relogio, avisos } = criarAmbiente(d("2027-03-01 08:00"));

```
  const pedido = sistema.solicitarEmprestimo(
    "est1",
    "NB1",
    d("2027-03-02 10:00"),
    d("2027-03-02 12:00")
  );
  expect(pedido.ok).toBe(true);
  if (!pedido.ok) return;

  // Exatamente 1 hora antes da retirada
  relogio.definir(d("2027-03-02 09:00"));

  const cancelamento = sistema.cancelarEmprestimo("est1", pedido.dados.id);
  expect(cancelamento.ok).toBe(true);
  if (cancelamento.ok) {
    expect(cancelamento.dados.status).toBe("CANCELADO");
  }
  expect(avisos).toHaveLength(0);

  // Equipamento volta a ficar disponível para outro usuário no mesmo horário
  const novoPedido = sistema.solicitarEmprestimo(
    "est2",
    "NB1",
    d("2027-03-02 10:00"),
    d("2027-03-02 12:00")
  );
  expect(novoPedido.ok).toBe(true);
});

test("solicitante não pode cancelar próprio empréstimo com menos de 1h de antecedência", () => {
  const { sistema, relogio, avisos } = criarAmbiente(d("2027-03-01 08:00"));

  const pedido = sistema.solicitarEmprestimo(
    "est1",
    "NB1",
    d("2027-03-02 10:00"),
    d("2027-03-02 12:00")
  );
  expect(pedido.ok).toBe(true);
  if (!pedido.ok) return;

  relogio.definir(d("2027-03-02 09:01"));

  const cancelamento = sistema.cancelarEmprestimo("est1", pedido.dados.id);
  expect(cancelamento.ok).toBe(false);
  expect(avisos).toHaveLength(0);
});

test("solicitante não pode cancelar empréstimo de outro usuário", () => {
  const { sistema } = criarAmbiente();

  const pedido = sistema.solicitarEmprestimo(
    "est1",
    "NB1",
    d("2027-03-02 10:00"),
    d("2027-03-02 12:00")
  );
  expect(pedido.ok).toBe(true);
  if (!pedido.ok) return;

  const cancelamento = sistema.cancelarEmprestimo("est2", pedido.dados.id);
  expect(cancelamento.ok).toBe(false);
});

test("técnico pode cancelar qualquer empréstimo a qualquer momento e envia e-mail ao solicitante", () => {
  const { sistema, relogio, avisos } = criarAmbiente(d("2027-03-01 08:00"));

  const pedido = sistema.solicitarEmprestimo(
    "est1",
    "NB1",
    d("2027-03-02 10:00"),
    d("2027-03-02 12:00")
  );
  expect(pedido.ok).toBe(true);
  if (!pedido.ok) return;

  // Faltando apenas 15 minutos para a retirada
  relogio.definir(d("2027-03-02 09:45"));

  const cancelamento = sistema.cancelarEmprestimo("tec1", pedido.dados.id);
  expect(cancelamento.ok).toBe(true);
  if (cancelamento.ok) {
    expect(cancelamento.dados.status).toBe("CANCELADO");
  }

  expect(avisos).toHaveLength(1);
  expect(avisos[0].destinatario).toBe("ana@campus.edu");
});

test("recusa cancelamento de empréstimo inexistente ou já cancelado", () => {
  const { sistema } = criarAmbiente();

  const resInexistente = sistema.cancelarEmprestimo("tec1", "emp-inexistente");
  expect(resInexistente.ok).toBe(false);

  const pedido = sistema.solicitarEmprestimo(
    "est1",
    "NB1",
    d("2027-03-02 10:00"),
    d("2027-03-02 12:00")
  );
  expect(pedido.ok).toBe(true);
  if (!pedido.ok) return;

  const primeiroCancelamento = sistema.cancelarEmprestimo("tec1", pedido.dados.id);
  expect(primeiroCancelamento.ok).toBe(true);

  const segundoCancelamento = sistema.cancelarEmprestimo("tec1", pedido.dados.id);
  expect(segundoCancelamento.ok).toBe(false);
});

```

});

describe("HU-10: Consultar agenda diária por equipamento", () => {
test("lista os empréstimos do equipamento na data solicitada em ordem cronológica", () => {
const { sistema } = criarAmbiente();

```
  // Inseridos fora de ordem cronológica
  const rTarde = sistema.solicitarEmprestimo(
    "est1",
    "NB1",
    d("2027-03-02 15:00"),
    d("2027-03-02 17:00")
  );
  const rManha = sistema.solicitarEmprestimo(
    "prof1",
    "NB1",
    d("2027-03-02 08:00"),
    d("2027-03-02 10:00")
  );
  const rMeioDia = sistema.solicitarEmprestimo(
    "est2",
    "NB1",
    d("2027-03-02 11:00"),
    d("2027-03-02 13:00")
  );
  // Outro equipamento no mesmo dia e mesmo equipamento em outro dia
  const rOutroEquip = sistema.solicitarEmprestimo(
    "est1",
    "CAM1",
    d("2027-03-02 09:00"),
    d("2027-03-02 11:00")
  );
  const rOutroDia = sistema.solicitarEmprestimo(
    "prof1",
    "NB1",
    d("2027-03-03 09:00"),
    d("2027-03-03 11:00")
  );

  expect(rTarde.ok && rManha.ok && rMeioDia.ok && rOutroEquip.ok && rOutroDia.ok).toBe(true);

  const agenda = sistema.listarAgendaEquipamento("NB1", d("2027-03-02 00:00"));
  expect(agenda).toHaveLength(3);
  expect(agenda[0].inicio.getTime()).toBe(d("2027-03-02 08:00").getTime());
  expect(agenda[1].inicio.getTime()).toBe(d("2027-03-02 11:00").getTime());
  expect(agenda[2].inicio.getTime()).toBe(d("2027-03-02 15:00").getTime());
});

test("retorna lista vazia quando não há empréstimos na data ou o equipamento não existe", () => {
  const { sistema } = criarAmbiente();

  expect(sistema.listarAgendaEquipamento("NB1", d("2027-03-05 00:00"))).toEqual([]);
  expect(sistema.listarAgendaEquipamento("INEXISTENTE", d("2027-03-02 00:00"))).toEqual([]);
});

```

});
});
