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
