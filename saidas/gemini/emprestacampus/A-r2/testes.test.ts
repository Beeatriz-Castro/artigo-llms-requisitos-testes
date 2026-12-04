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
