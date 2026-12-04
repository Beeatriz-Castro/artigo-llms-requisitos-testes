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
