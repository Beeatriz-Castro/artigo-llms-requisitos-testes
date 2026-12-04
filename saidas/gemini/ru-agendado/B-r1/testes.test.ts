  expect(r1.ok).toBe(true);
  expect(r2.ok).toBe(true);
  expect(r3.ok).toBe(true);
  expect(r4.ok).toBe(true);
  expect(r5.ok).toBe(false);
});

test("ter quatro reservas ativas não bloqueia outra pessoa de reservar", () => {
  sistema.reservarRefeicao("est1", dia("2027-03-01"), "ALMOCO", "TRADICIONAL");
  sistema.reservarRefeicao("est1", dia("2027-03-01"), "JANTAR", "TRADICIONAL");
  sistema.reservarRefeicao("est1", dia("2027-03-02"), "ALMOCO", "TRADICIONAL");
  sistema.reservarRefeicao("est1", dia("2027-03-02"), "JANTAR", "TRADICIONAL");

  const outraPessoa = sistema.reservarRefeicao(
    "est2",
    dia("2027-03-03"),
    "ALMOCO",
    "TRADICIONAL",
  );
  expect(outraPessoa.ok).toBe(true);
});

test("cancelar uma das quatro reservas futuras permite fazer outra", () => {
  const r1 = sistema.reservarRefeicao("est1", dia("2027-03-01"), "ALMOCO", "TRADICIONAL");
  sistema.reservarRefeicao("est1", dia("2027-03-01"), "JANTAR", "TRADICIONAL");
  sistema.reservarRefeicao("est1", dia("2027-03-02"), "ALMOCO", "TRADICIONAL");
  sistema.reservarRefeicao("est1", dia("2027-03-02"), "JANTAR", "TRADICIONAL");

  expect(r1.ok).toBe(true);
  if (!r1.ok) return;

  const cancelamento = sistema.cancelarReserva("est1", r1.valor.id);
  expect(cancelamento.ok).toBe(true);

  const r5 = sistema.reservarRefeicao("est1", dia("2027-03-03"), "ALMOCO", "TRADICIONAL");
  expect(r5.ok).toBe(true);
});

test("reserva deixa de contar no limite de 4 quando a refeição começa a ser servida", () => {
  sistema.reservarRefeicao("est1", dia("2027-03-01"), "ALMOCO", "TRADICIONAL");
  sistema.reservarRefeicao("est1", dia("2027-03-01"), "JANTAR", "TRADICIONAL");
  sistema.reservarRefeicao("est1", dia("2027-03-02"), "ALMOCO", "TRADICIONAL");
  sistema.reservarRefeicao("est1", dia("2027-03-02"), "JANTAR", "TRADICIONAL");

  // Almoço de 2027-03-01 começa às 11h00
  agora = d("2027-03-01 11:00");

  const novaReserva = sistema.reservarRefeicao(
    "est1",
    dia("2027-03-03"),
    "ALMOCO",
    "TRADICIONAL",
  );
  expect(novaReserva.ok).toBe(true);
});
