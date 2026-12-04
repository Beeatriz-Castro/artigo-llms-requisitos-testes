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
describe("HU-01 e HU-02: Perfis de usuário e permissões por categoria", () => {
test("deve registrar empréstimo válido para professor (notebook, câmera ou projetor)", () => {
const { sistema } = criarAmbiente(d("2027-03-01 08:00"));

```
  const resProj = sistema.solicitarEmprestimo(
    "prof1",
    "PROJ1",
    d("2027-03-01 09:00"),
    d("2027-03-01 15:00")
  );
  expect(resProj.ok).toBe(true);
  if (resProj.ok) {
    expect(resProj.dados.usuarioId).toBe("prof1");
    expect(resProj.dados.equipamentoId).toBe("PROJ1");
    expect(resProj.dados.status).toBe("ATIVO");
  }

  const resCam = sistema.solicitarEmprestimo(
    "prof1",
    "CAM1",
    d("2027-03-02 10:00"),
    d("2027-03-02 12:00")
  );
  expect(resCam.ok).toBe(true);
});

test("deve registrar empréstimo válido para estudante (notebook ou câmera)", () => {
  const { sistema } = criarAmbiente(d("2027-03-01 08:00"));

  const resNb = sistema.solicitarEmprestimo(
    "est1",
    "NB1",
    d("2027-03-01 09:00"),
    d("2027-03-01 12:00")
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
    d("2027-03-01 14:00"),
    d("2027-03-01 15:00")
  );
  expect(resCam.ok).toBe(true);
});

test("deve bloquear solicitação de empréstimo feita por técnico", () => {
  const { sistema } = criarAmbiente(d("2027-03-01 08:00"));

  const res = sistema.solicitarEmprestimo(
    "tec1",
    "NB1",
    d("2027-03-01 10:00"),
    d("2027-03-01 12:00")
  );
  expect(res.ok).toBe(false);
});

test("deve recusar solicitação de projetor feita por estudante", () => {
  const { sistema } = criarAmbiente(d("2027-03-01 08:00"));

  const res = sistema.solicitarEmprestimo(
    "est1",
    "PROJ1",
    d("2027-03-01 10:00"),
    d("2027-03-01 12:00")
  );
  expect(res.ok).toBe(false);
});

test("deve recusar solicitação com usuário ou equipamento inexistente", () => {
  const { sistema } = criarAmbiente(d("2027-03-01 08:00"));

  const resUsuario = sistema.solicitarEmprestimo(
    "inexistente",
    "NB1",
    d("2027-03-01 10:00"),
    d("2027-03-01 12:00")
  );
  expect(resUsuario.ok).toBe(false);

  const resEquip = sistema.solicitarEmprestimo(
    "est1",
    "EQUIP_INEXISTENTE",
    d("2027-03-01 10:00"),
    d("2027-03-01 12:00")
  );
  expect(resEquip.ok).toBe(false);
});

```

});

describe("HU-03: Duração mínima, máxima e mesmo dia", () => {
test("deve recusar empréstimo com duração inferior a 1 hora", () => {
const { sistema } = criarAmbiente(d("2027-03-01 08:00"));

```
  const resEst = sistema.solicitarEmprestimo(
    "est1",
    "NB1",
    d("2027-03-01 10:00"),
    d("2027-03-01 10:59")
  );
  expect(resEst.ok).toBe(false);

  const resProf = sistema.solicitarEmprestimo(
    "prof1",
    "PROJ1",
    d("2027-03-01 10:00"),
    d("2027-03-01 10:30")
  );
  expect(resProf.ok).toBe(false);
});

test("deve aceitar exatamente 1 hora e exatamente o limite máximo de cada perfil", () => {
  const { sistema } = criarAmbiente(d("2027-03-01 08:00"));

  const resEstMin = sistema.solicitarEmprestimo(
    "est1",
    "NB1",
    d("2027-03-01 09:00"),
    d("2027-03-01 10:00")
  );
  expect(resEstMin.ok).toBe(true);

  const resEstMax = sistema.solicitarEmprestimo(
    "est1",
    "CAM1",
    d("2027-03-01 09:00"),
    d("2027-03-01 12:00")
  );
  expect(resEstMax.ok).toBe(true);

  const resProfMax = sistema.solicitarEmprestimo(
    "prof1",
    "PROJ1",
    d("2027-03-01 09:00"),
    d("2027-03-01 15:00")
  );
  expect(resProfMax.ok).toBe(true);
});

test("deve recusar empréstimo de estudante com duração superior a 3 horas", () => {
  const { sistema } = criarAmbiente(d("2027-03-01 08:00"));

  const res = sistema.solicitarEmprestimo(
    "est1",
    "NB1",
    d("2027-03-01 09:00"),
    d("2027-03-01 12:01")
  );
  expect(res.ok).toBe(false);
});

test("deve recusar empréstimo de professor com duração superior a 6 horas", () => {
  const { sistema } = criarAmbiente(d("2027-03-01 08:00"));

  const res = sistema.solicitarEmprestimo(
    "prof1",
    "PROJ1",
    d("2027-03-01 09:00"),
    d("2027-03-01 15:01")
  );
  expect(res.ok).toBe(false);
});

test("deve recusar empréstimo cuja devolução ocorra em dia diferente da retirada", () => {
  const { sistema } = criarAmbiente(d("2027-03-01 08:00"));

  const res = sistema.solicitarEmprestimo(
    "prof1",
    "NB1",
    d("2027-03-01 18:00"),
    d("2027-03-02 09:00")
  );
  expect(res.ok).toBe(false);
});

```

});

describe("HU-04: Antecedência mínima e máxima", () => {
test("deve recusar solicitação com antecedência inferior a 1 hora", () => {
const { sistema } = criarAmbiente(d("2027-03-01 09:00"));

```
  const res = sistema.solicitarEmprestimo(
    "est1",
    "NB1",
    d("2027-03-01 09:59"),
    d("2027-03-01 11:00")
  );
  expect(res.ok).toBe(false);
});

test("deve aceitar solicitação com antecedência exata de 1 hora", () => {
  const { sistema } = criarAmbiente(d("2027-03-01 09:00"));

  const res = sistema.solicitarEmprestimo(
    "est1",
    "NB1",
    d("2027-03-01 10:00"),
    d("2027-03-01 11:00")
  );
  expect(res.ok).toBe(true);
});

test("deve recusar solicitação com antecedência superior a 15 dias", () => {
  // 2027-03-01 08:00 + 15 dias = 2027-03-16 08:00 (terça-feira)
  const { sistema } = criarAmbiente(d("2027-03-01 08:00"));

  const resExcedido = sistema.solicitarEmprestimo(
    "est1",
    "NB1",
    d("2027-03-16 08:01"),
    d("2027-03-16 10:00")
  );
  expect(resExcedido.ok).toBe(false);

  const resLimite = sistema.solicitarEmprestimo(
    "est1",
    "NB1",
    d("2027-03-16 08:00"),
    d("2027-03-16 10:00")
  );
  expect(resLimite.ok).toBe(true);
});

```

});

describe("HU-05: Dias úteis e horário de funcionamento", () => {
test("deve recusar solicitação para sábado ou domingo", () => {
// 2027-03-06 é sábado e 2027-03-07 é domingo
const { sistema } = criarAmbiente(d("2027-03-01 08:00"));

```
  const resSabado = sistema.solicitarEmprestimo(
    "prof1",
    "NB1",
    d("2027-03-06 10:00"),
    d("2027-03-06 12:00")
  );
  expect(resSabado.ok).toBe(false);

  const resDomingo = sistema.solicitarEmprestimo(
    "est1",
    "CAM1",
    d("2027-03-07 10:00"),
    d("2027-03-07 12:00")
  );
  expect(resDomingo.ok).toBe(false);
});

test("deve recusar retirada antes das 08:00 ou devolução após as 20:00", () => {
  const { sistema } = criarAmbiente(d("2027-03-01 08:00"));

  const resAntes8 = sistema.solicitarEmprestimo(
    "prof1",
    "NB1",
    d("2027-03-02 07:59"),
    d("2027-03-02 10:00")
  );
  expect(resAntes8.ok).toBe(false);

  const resDepois20 = sistema.solicitarEmprestimo(
    "prof1",
    "NB1",
    d("2027-03-02 18:00"),
    d("2027-03-02 20:01")
  );
  expect(resDepois20.ok).toBe(false);
});

test("deve aceitar empréstimo nos limites exatos de 08:00 e 20:00", () => {
  const { sistema } = criarAmbiente(d("2027-03-01 08:00"));

  const resInicio8 = sistema.solicitarEmprestimo(
    "est1",
    "NB1",
    d("2027-03-02 08:00"),
    d("2027-03-02 10:00")
  );
  expect(resInicio8.ok).toBe(true);

  const resFim20 = sistema.solicitarEmprestimo(
    "est2",
    "NB1",
    d("2027-03-02 18:00"),
    d("2027-03-02 20:00")
  );
  expect(resFim20.ok).toBe(true);
});

```

});

describe("HU-06: Conflitos de horário e reservas adjacentes", () => {
test("deve recusar reserva sobreposta ao horário de outro empréstimo ativo", () => {
const { sistema } = criarAmbiente(d("2027-03-01 08:00"));

```
  const primeira = sistema.solicitarEmprestimo(
    "prof1",
    "NB1",
    d("2027-03-01 10:00"),
    d("2027-03-01 14:00")
  );
  expect(primeira.ok).toBe(true);

  const conflitoParcial = sistema.solicitarEmprestimo(
    "est1",
    "NB1",
    d("2027-03-01 13:00"),
    d("2027-03-01 15:00")
  );
  expect(conflitoParcial.ok).toBe(false);

  const conflitoInterno = sistema.solicitarEmprestimo(
    "est2",
    "NB1",
    d("2027-03-01 11:00"),
    d("2027-03-01 12:00")
  );
  expect(conflitoInterno.ok).toBe(false);
});

test("deve permitir reserva adjacente iniciando no horário exato do término anterior", () => {
  const { sistema } = criarAmbiente(d("2027-03-01 08:00"));

  const primeira = sistema.solicitarEmprestimo(
    "prof1",
    "NB1",
    d("2027-03-01 10:00"),
    d("2027-03-01 14:00")
  );
  expect(primeira.ok).toBe(true);

  const adjacenteDepois = sistema.solicitarEmprestimo(
    "est1",
    "NB1",
    d("2027-03-01 14:00"),
    d("2027-03-01 16:00")
  );
  expect(adjacenteDepois.ok).toBe(true);

  const adjacenteAntes = sistema.solicitarEmprestimo(
    "est2",
    "NB1",
    d("2027-03-01 09:00"),
    d("2027-03-01 10:00")
  );
  expect(adjacenteAntes.ok).toBe(true);
});

```

});

describe("HU-07: Limite de 2 empréstimos ativos/agendados por usuário", () => {
test("deve bloquear o terceiro empréstimo simultâneo do mesmo usuário", () => {
const { sistema } = criarAmbiente(d("2027-03-01 08:00"));

```
  const emp1 = sistema.solicitarEmprestimo(
    "prof1",
    "NB1",
    d("2027-03-01 10:00"),
    d("2027-03-01 12:00")
  );
  const emp2 = sistema.solicitarEmprestimo(
    "prof1",
    "CAM1",
    d("2027-03-01 14:00"),
    d("2027-03-01 16:00")
  );
  expect(emp1.ok).toBe(true);
  expect(emp2.ok).toBe(true);

  const emp3 = sistema.solicitarEmprestimo(
    "prof1",
    "PROJ1",
    d("2027-03-02 10:00"),
    d("2027-03-02 12:00")
  );
  expect(emp3.ok).toBe(false);
});

test("deve liberar cota quando um empréstimo é concluído pelo avanço do tempo ou cancelado", () => {
  const { sistema, relogio } = criarAmbiente(d("2027-03-01 08:00"));

  const emp1 = sistema.solicitarEmprestimo(
    "est1",
    "NB1",
    d("2027-03-01 09:00"),
    d("2027-03-01 10:00")
  );
  const emp2 = sistema.solicitarEmprestimo(
    "est1",
    "CAM1",
    d("2027-03-01 14:00"),
    d("2027-03-01 16:00")
  );
  expect(emp1.ok).toBe(true);
  expect(emp2.ok).toBe(true);

  // Avança para depois do término do emp1 (10:00)
  relogio.definir(d("2027-03-01 10:01"));

  const emp3 = sistema.solicitarEmprestimo(
    "est1",
    "NB1",
    d("2027-03-01 14:00"),
    d("2027-03-01 16:00")
  );
  expect(emp3.ok).toBe(true);

  // Cancela emp3 e permite novo agendamento (emp4)
  if (emp3.ok) {
    const cancelamento = sistema.cancelarEmprestimo("est1", emp3.dados.id);
    expect(cancelamento.ok).toBe(true);
  }

  const emp4 = sistema.solicitarEmprestimo(
    "est1",
    "NB1",
    d("2027-03-02 10:00"),
    d("2027-03-02 12:00")
  );
  expect(emp4.ok).toBe(true);
});

```

});

describe("HU-08 e HU-09: Cancelamento de empréstimos e notificações", () => {
test("deve permitir ao solicitante cancelar com pelo menos 1 hora de antecedência sem enviar e-mail", () => {
const { sistema, relogio, avisos } = criarAmbiente(d("2027-03-01 08:00"));

```
  const pedido = sistema.solicitarEmprestimo(
    "est1",
    "NB1",
    d("2027-03-01 12:00"),
    d("2027-03-01 14:00")
  );
  expect(pedido.ok).toBe(true);
  if (!pedido.ok) return;

  // Faltando exatamente 1 hora para a retirada
  relogio.definir(d("2027-03-01 11:00"));

  const cancelamento = sistema.cancelarEmprestimo("est1", pedido.dados.id);
  expect(cancelamento.ok).toBe(true);
  if (cancelamento.ok) {
    expect(cancelamento.dados.status).toBe("CANCELADO");
  }
  expect(avisos.length).toBe(0);

  // Horário deve estar liberado para outro usuário
  const novaReserva = sistema.solicitarEmprestimo(
    "est2",
    "NB1",
    d("2027-03-01 12:00"),
    d("2027-03-01 14:00")
  );
  expect(novaReserva.ok).toBe(true);
});

test("deve recusar cancelamento pelo solicitante quando faltar menos de 1 hora para retirada", () => {
  const { sistema, relogio, avisos } = criarAmbiente(d("2027-03-01 08:00"));

  const pedido = sistema.solicitarEmprestimo(
    "est1",
    "NB1",
    d("2027-03-01 12:00"),
    d("2027-03-01 14:00")
  );
  expect(pedido.ok).toBe(true);
  if (!pedido.ok) return;

  relogio.definir(d("2027-03-01 11:01"));

  const cancelamento = sistema.cancelarEmprestimo("est1", pedido.dados.id);
  expect(cancelamento.ok).toBe(false);
  expect(avisos.length).toBe(0);
});

test("deve impedir que um solicitante cancele empréstimo de outro usuário", () => {
  const { sistema } = criarAmbiente(d("2027-03-01 08:00"));

  const pedido = sistema.solicitarEmprestimo(
    "est1",
    "NB1",
    d("2027-03-01 12:00"),
    d("2027-03-01 14:00")
  );
  expect(pedido.ok).toBe(true);
  if (!pedido.ok) return;

  const cancelamentoIndevido = sistema.cancelarEmprestimo("est2", pedido.dados.id);
  expect(cancelamentoIndevido.ok).toBe(false);
});

test("deve permitir ao técnico cancelar qualquer empréstimo a qualquer momento enviando e-mail ao solicitante", () => {
  const { sistema, relogio, avisos } = criarAmbiente(d("2027-03-01 08:00"));

  const pedido = sistema.solicitarEmprestimo(
    "est1",
    "NB1",
    d("2027-03-01 10:00"),
    d("2027-03-01 12:00")
  );
  expect(pedido.ok).toBe(true);
  if (!pedido.ok) return;

  // Menos de 1 hora de antecedência (inclusive já iniciado)
  relogio.definir(d("2027-03-01 10:15"));

  const cancelamentoTec = sistema.cancelarEmprestimo("tec1", pedido.dados.id);
  expect(cancelamentoTec.ok).toBe(true);
  if (cancelamentoTec.ok) {
    expect(cancelamentoTec.dados.status).toBe("CANCELADO");
  }

  expect(avisos.length).toBe(1);
  expect(avisos[0].destinatario).toBe("ana@campus.edu");
});

```

});

describe("HU-10: Consulta da agenda diária de equipamentos", () => {
test("deve retornar os empréstimos do equipamento na data informada ordenados cronologicamente", () => {
const { sistema } = criarAmbiente(d("2027-03-01 08:00"));

```
  // Reserva da tarde criada antes da reserva da manhã
  const tarde = sistema.solicitarEmprestimo(
    "est1",
    "NB1",
    d("2027-03-02 15:00"),
    d("2027-03-02 17:00")
  );
  const manha = sistema.solicitarEmprestimo(
    "prof1",
    "NB1",
    d("2027-03-02 09:00"),
    d("2027-03-02 11:00")
  );
  const meioDia = sistema.solicitarEmprestimo(
    "est2",
    "NB1",
    d("2027-03-02 12:00"),
    d("2027-03-02 13:00")
  );
  // Reserva em outro dia para garantir filtragem por data
  const outroDia = sistema.solicitarEmprestimo(
    "prof1",
    "NB1",
    d("2027-03-03 09:00"),
    d("2027-03-03 11:00")
  );

  expect(tarde.ok && manha.ok && meioDia.ok && outroDia.ok).toBe(true);

  const agenda = sistema.listarAgendaEquipamento("NB1", d("2027-03-02 00:00"));
  expect(agenda.length).toBe(3);
  expect(agenda[0].inicio.getTime()).toBe(d("2027-03-02 09:00").getTime());
  expect(agenda[1].inicio.getTime()).toBe(d("2027-03-02 12:00").getTime());
  expect(agenda[2].inicio.getTime()).toBe(d("2027-03-02 15:00").getTime());
});

```

});
});
