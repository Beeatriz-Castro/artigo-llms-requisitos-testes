  const resSegunda = sistema.reservarRefeicao("est1", segunda, "ALMOCO", "TRADICIONAL");
  const resSabado = sistema.reservarRefeicao("est1", sabado, "ALMOCO", "VEGETARIANO");

  expect(resSegunda.ok).toBe(true);
  if (resSegunda.ok) {
    expect(resSegunda.valor.usuarioId).toBe("est1");
    expect(resSegunda.valor.refeicao).toBe("ALMOCO");
    expect(resSegunda.valor.prato).toBe("TRADICIONAL");
    expect(resSegunda.valor.status).toBe("ATIVA");
  }
  expect(resSabado.ok).toBe(true);
});

test("estudante consegue reservar jantar de segunda a sexta", () => {
  const sexta = dia("2027-03-05");
  const res = sistema.reservarRefeicao("est1", sexta, "JANTAR", "VEGETARIANO");

  expect(res.ok).toBe(true);
  if (res.ok) {
    expect(res.valor.refeicao).toBe("JANTAR");
    expect(res.valor.prato).toBe("VEGETARIANO");
  }
});

test("não permite reservar jantar no sábado", () => {
  const sabado = dia("2027-03-06");
  const res = sistema.reservarRefeicao("est1", sabado, "JANTAR", "TRADICIONAL");

  expect(res.ok).toBe(false);
});

test("servidor consegue reservar almoço de segunda a sexta-feira", () => {
  const quarta = dia("2027-03-03");
  const res = sistema.reservarRefeicao("srv1", quarta, "ALMOCO", "TRADICIONAL");

  expect(res.ok).toBe(true);
  if (res.ok) {
    expect(res.valor.usuarioId).toBe("srv1");
  }
});

test("servidor não pode reservar jantar nem almoço aos sábados", () => {
  const segunda = dia("2027-03-01");
  const sabado = dia("2027-03-06");

  const resJantar = sistema.reservarRefeicao("srv1", segunda, "JANTAR", "TRADICIONAL");
  const resSabado = sistema.reservarRefeicao("srv1", sabado, "ALMOCO", "TRADICIONAL");

  expect(resJantar.ok).toBe(false);
  expect(resSabado.ok).toBe(false);
});

test("não permite reservar nenhuma refeição aos domingos", () => {
  const domingo = dia("2027-03-07");

  const resAlmoco = sistema.reservarRefeicao("est1", domingo, "ALMOCO", "TRADICIONAL");
  const resJantar = sistema.reservarRefeicao("est1", domingo, "JANTAR", "VEGETARIANO");

  expect(resAlmoco.ok).toBe(false);
  expect(resJantar.ok).toBe(false);
});

test("administração não pode realizar reservas de refeição", () => {
  const segunda = dia("2027-03-01");
  const res = sistema.reservarRefeicao("adm", segunda, "ALMOCO", "TRADICIONAL");

  expect(res.ok).toBe(false);
});

test("ignora o horário informado no parâmetro data, considerando apenas o dia", () => {
  const segundaComHorario = d("2027-03-01 23:45");
  const res = sistema.reservarRefeicao("est1", segundaComHorario, "ALMOCO", "TRADICIONAL");

  expect(res.ok).toBe(true);
});

test("rejeita reserva para usuário inexistente", () => {
  const segunda = dia("2027-03-01");
  const res = sistema.reservarRefeicao("inexistente", segunda, "ALMOCO", "TRADICIONAL");

  expect(res.ok).toBe(false);
});
