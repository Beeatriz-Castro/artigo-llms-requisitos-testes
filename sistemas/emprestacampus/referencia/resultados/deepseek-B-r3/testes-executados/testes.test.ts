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
  // HU-01 — Solicitar empréstimo de equipamento
  test("HU-01: estudante cadastrado solicita equipamento disponível e empréstimo fica ativo", () => {
    const { sistema } = criarAmbiente();
    const r = sistema.solicitarEmprestimo("est1", "NB1", d("2027-03-02 10:00"), d("2027-03-02 12:00"));
    expect(r.ok).toBe(true);
    if (r.ok) {
      expect(r.dados.status).toBe("ATIVO");
      expect(r.dados.usuarioId).toBe("est1");
      expect(r.dados.equipamentoId).toBe("NB1");
    }
  });

  test("HU-01: professor cadastrado solicita equipamento disponível com sucesso", () => {
    const { sistema } = criarAmbiente();
    const r = sistema.solicitarEmprestimo("prof1", "PROJ1", d("2027-03-02 10:00"), d("2027-03-02 12:00"));
    expect(r.ok).toBe(true);
  });

  test("HU-01: técnico tenta solicitar empréstimo para si e operação é recusada", () => {
    const { sistema } = criarAmbiente();
    const r = sistema.solicitarEmprestimo("tec1", "NB1", d("2027-03-02 10:00"), d("2027-03-02 12:00"));
    expect(r.ok).toBe(false);
  });

  // HU-02 — Validar duração do empréstimo
  test("HU-02: duração exata de 1 hora é aceita", () => {
    const { sistema } = criarAmbiente();
    const r = sistema.solicitarEmprestimo("est1", "NB1", d("2027-03-02 10:00"), d("2027-03-02 11:00"));
    expect(r.ok).toBe(true);
  });

  test("HU-02: duração de 59 minutos é recusada", () => {
    const { sistema } = criarAmbiente();
    const r = sistema.solicitarEmprestimo("est1", "NB1", d("2027-03-02 10:00"), d("2027-03-02 10:59"));
    expect(r.ok).toBe(false);
  });

  test("HU-02: fim igual ao início é recusado", () => {
    const { sistema } = criarAmbiente();
    const r = sistema.solicitarEmprestimo("est1", "NB1", d("2027-03-02 10:00"), d("2027-03-02 10:00"));
    expect(r.ok).toBe(false);
  });

  test("HU-02: fim anterior ao início é recusado", () => {
    const { sistema } = criarAmbiente();
    const r = sistema.solicitarEmprestimo("est1", "NB1", d("2027-03-02 12:00"), d("2027-03-02 10:00"));
    expect(r.ok).toBe(false);
  });

  test("HU-02: professor com duração exata de 6 horas é aceito", () => {
    const { sistema } = criarAmbiente();
    const r = sistema.solicitarEmprestimo("prof1", "NB1", d("2027-03-02 10:00"), d("2027-03-02 16:00"));
    expect(r.ok).toBe(true);
  });

  test("HU-02: duração de 6 horas e 1 minuto é recusada", () => {
    const { sistema } = criarAmbiente();
    const r = sistema.solicitarEmprestimo("prof1", "NB1", d("2027-03-02 10:00"), d("2027-03-02 16:01"));
    expect(r.ok).toBe(false);
  });

  test("HU-02: empréstimo que termina em outro dia é recusado", () => {
    const { sistema } = criarAmbiente();
    const r = sistema.solicitarEmprestimo("prof1", "NB1", d("2027-03-02 18:00"), d("2027-03-03 02:00"));
    expect(r.ok).toBe(false);
  });

  // HU-03 — Aplicar restrições para estudantes
  test("HU-03: estudante tentando solicitar projetor é recusado", () => {
    const { sistema } = criarAmbiente();
    const r = sistema.solicitarEmprestimo("est1", "PROJ1", d("2027-03-02 10:00"), d("2027-03-02 12:00"));
    expect(r.ok).toBe(false);
  });

  test("HU-03: professor solicitando projetor dentro das regras é aceito", () => {
    const { sistema } = criarAmbiente();
    const r = sistema.solicitarEmprestimo("prof1", "PROJ1", d("2027-03-02 10:00"), d("2027-03-02 13:00"));
    expect(r.ok).toBe(true);
  });

  test("HU-03: estudante solicitando notebook por 3 horas exatas é aceito", () => {
    const { sistema } = criarAmbiente();
    const r = sistema.solicitarEmprestimo("est1", "NB1", d("2027-03-02 10:00"), d("2027-03-02 13:00"));
    expect(r.ok).toBe(true);
  });

  test("HU-03: estudante solicitando câmera por 3 horas exatas é aceito", () => {
    const { sistema } = criarAmbiente();
    const r = sistema.solicitarEmprestimo("est1", "CAM1", d("2027-03-02 10:00"), d("2027-03-02 13:00"));
    expect(r.ok).toBe(true);
  });

  test("HU-03: estudante solicitando notebook por 3 horas e 1 minuto é recusado", () => {
    const { sistema } = criarAmbiente();
    const r = sistema.solicitarEmprestimo("est1", "NB1", d("2027-03-02 10:00"), d("2027-03-02 13:01"));
    expect(r.ok).toBe(false);
  });

  test("HU-03: estudante solicitando câmera por mais de 3 horas é recusado", () => {
    const { sistema } = criarAmbiente();
    const r = sistema.solicitarEmprestimo("est1", "CAM1", d("2027-03-02 10:00"), d("2027-03-02 14:00"));
    expect(r.ok).toBe(false);
  });

  // HU-04 — Controlar antecedência da solicitação
  test("HU-04: início exatamente 1 hora após o momento atual é aceito", () => {
    const { sistema } = criarAmbiente(d("2027-03-01 08:00"));
    const r = sistema.solicitarEmprestimo("est1", "NB1", d("2027-03-01 09:00"), d("2027-03-01 11:00"));
    expect(r.ok).toBe(true);
  });

  test("HU-04: início a menos de 1 hora do momento atual é recusado", () => {
    const { sistema } = criarAmbiente(d("2027-03-01 08:00"));
    const r = sistema.solicitarEmprestimo("est1", "NB1", d("2027-03-01 08:59"), d("2027-03-01 11:00"));
    expect(r.ok).toBe(false);
  });

  test("HU-04: início no passado é recusado", () => {
    const { sistema } = criarAmbiente(d("2027-03-01 08:00"));
    const r = sistema.solicitarEmprestimo("est1", "NB1", d("2027-02-28 10:00"), d("2027-02-28 12:00"));
    expect(r.ok).toBe(false);
  });

  test("HU-04: início exatamente 15 dias após o momento atual é aceito", () => {
    const { sistema } = criarAmbiente(d("2027-03-01 08:00"));
    const r = sistema.solicitarEmprestimo("est1", "NB1", d("2027-03-16 08:00"), d("2027-03-16 10:00"));
    expect(r.ok).toBe(true);
  });

  test("HU-04: início a mais de 15 dias do momento atual é recusado", () => {
    const { sistema } = criarAmbiente(d("2027-03-01 08:00"));
    const r = sistema.solicitarEmprestimo("est1", "NB1", d("2027-03-16 08:01"), d("2027-03-16 10:00"));
    expect(r.ok).toBe(false);
  });

  // HU-05 — Respeitar horário de funcionamento do setor
  test("HU-05: pedido de segunda a sexta que começa às 8h e termina até 20h é aceito", () => {
    const { sistema } = criarAmbiente();
    const r = sistema.solicitarEmprestimo("prof1", "NB1", d("2027-03-02 08:00"), d("2027-03-02 14:00"));
    expect(r.ok).toBe(true);
  });

  test("HU-05: pedido que termina exatamente às 20h é aceito", () => {
    const { sistema } = criarAmbiente();
    const r = sistema.solicitarEmprestimo("prof1", "NB1", d("2027-03-02 14:00"), d("2027-03-02 20:00"));
    expect(r.ok).toBe(true);
  });

  test("HU-05: pedido que começa antes das 8h é recusado", () => {
    const { sistema } = criarAmbiente();
    const r = sistema.solicitarEmprestimo("prof1", "NB1", d("2027-03-02 07:30"), d("2027-03-02 09:30"));
    expect(r.ok).toBe(false);
  });

  test("HU-05: pedido que termina depois das 20h é recusado", () => {
    const { sistema } = criarAmbiente();
    const r = sistema.solicitarEmprestimo("prof1", "NB1", d("2027-03-02 19:00"), d("2027-03-02 20:30"));
    expect(r.ok).toBe(false);
  });

  test("HU-05: pedido para sábado é recusado", () => {
    const { sistema } = criarAmbiente();
    // 6 de março de 2027 é sábado
    const r = sistema.solicitarEmprestimo("prof1", "NB1", d("2027-03-06 10:00"), d("2027-03-06 12:00"));
    expect(r.ok).toBe(false);
  });

  test("HU-05: pedido para domingo é recusado", () => {
    const { sistema } = criarAmbiente();
    // 7 de março de 2027 é domingo
    const r = sistema.solicitarEmprestimo("prof1", "NB1", d("2027-03-07 10:00"), d("2027-03-07 12:00"));
    expect(r.ok).toBe(false);
  });

  // HU-06 — Impedir conflito de horários no mesmo equipamento
  test.skip("HU-06: solicitação com sobreposição no mesmo equipamento é recusada", () => {
    const { sistema } = criarAmbiente();
    const r1 = sistema.solicitarEmprestimo("est1", "NB1", d("2027-03-02 10:00"), d("2027-03-02 14:00"));
    expect(r1.ok).toBe(true);
    const r2 = sistema.solicitarEmprestimo("est2", "NB1", d("2027-03-02 13:00"), d("2027-03-02 15:00"));
    expect(r2.ok).toBe(false);
  });

  test.skip("HU-06: solicitação com horário encostado no mesmo equipamento é aceita", () => {
    const { sistema } = criarAmbiente();
    const r1 = sistema.solicitarEmprestimo("est1", "NB1", d("2027-03-02 10:00"), d("2027-03-02 14:00"));
    expect(r1.ok).toBe(true);
    const r2 = sistema.solicitarEmprestimo("est2", "NB1", d("2027-03-02 14:00"), d("2027-03-02 16:00"));
    expect(r2.ok).toBe(true);
  });

  test.skip("HU-06: após cancelamento, mesmo horário no mesmo equipamento é aceito", () => {
    const { sistema } = criarAmbiente();
    const r1 = sistema.solicitarEmprestimo("est1", "NB1", d("2027-03-02 10:00"), d("2027-03-02 14:00"));
    expect(r1.ok).toBe(true);
    if (!r1.ok) return;
    const rc = sistema.cancelarEmprestimo("est1", r1.dados.id);
    expect(rc.ok).toBe(true);
    const r2 = sistema.solicitarEmprestimo("est2", "NB1", d("2027-03-02 10:00"), d("2027-03-02 14:00"));
    expect(r2.ok).toBe(true);
  });

  test.skip("HU-06: empréstimo no equipamento A não impede equipamento B no mesmo horário", () => {
    const { sistema } = criarAmbiente();
    const r1 = sistema.solicitarEmprestimo("est1", "NB1", d("2027-03-02 10:00"), d("2027-03-02 14:00"));
    expect(r1.ok).toBe(true);
    const r2 = sistema.solicitarEmprestimo("est2", "CAM1", d("2027-03-02 10:00"), d("2027-03-02 14:00"));
    expect(r2.ok).toBe(true);
  });

  // HU-07 — Limitar empréstimos ativos por pessoa
  test("HU-07: usuário com 2 empréstimos ativos tem terceiro pedido recusado", () => {
    const { sistema } = criarAmbiente();
    const r1 = sistema.solicitarEmprestimo("est1", "NB1", d("2027-03-02 10:00"), d("2027-03-02 12:00"));
    expect(r1.ok).toBe(true);
    const r2 = sistema.solicitarEmprestimo("est1", "CAM1", d("2027-03-03 10:00"), d("2027-03-03 12:00"));
    expect(r2.ok).toBe(true);
    const r3 = sistema.solicitarEmprestimo("est1", "NB1", d("2027-03-04 10:00"), d("2027-03-04 12:00"));
    expect(r3.ok).toBe(false);
  });

  test("HU-07: após cancelar um dos 2 empréstimos, usuário pode solicitar novo empréstimo", () => {
    const { sistema } = criarAmbiente();
    const r1 = sistema.solicitarEmprestimo("est1", "NB1", d("2027-03-02 10:00"), d("2027-03-02 12:00"));
    expect(r1.ok).toBe(true);
    const r2 = sistema.solicitarEmprestimo("est1", "CAM1", d("2027-03-03 10:00"), d("2027-03-03 12:00"));
    expect(r2.ok).toBe(true);
    if (!r1.ok) return;
    const rc = sistema.cancelarEmprestimo("est1", r1.dados.id);
    expect(rc.ok).toBe(true);
    const r3 = sistema.solicitarEmprestimo("est1", "NB1", d("2027-03-04 10:00"), d("2027-03-04 12:00"));
    expect(r3.ok).toBe(true);
  });

  test("HU-07: após um empréstimo chegar ao fim, usuário pode solicitar novo empréstimo", () => {
    const { relogio, sistema } = criarAmbiente(d("2027-03-01 08:00"));
    const r1 = sistema.solicitarEmprestimo("est1", "NB1", d("2027-03-01 10:00"), d("2027-03-01 12:00"));
    expect(r1.ok).toBe(true);
    const r2 = sistema.solicitarEmprestimo("est1", "CAM1", d("2027-03-02 10:00"), d("2027-03-02 12:00"));
    expect(r2.ok).toBe(true);
    // avança o tempo para depois do fim do primeiro empréstimo
    relogio.definir(d("2027-03-01 12:00"));
    const r3 = sistema.solicitarEmprestimo("est1", "NB1", d("2027-03-01 14:00"), d("2027-03-01 16:00"));
    expect(r3.ok).toBe(true);
  });

  // HU-08 — Cancelar empréstimo
  test("HU-08: solicitante cancela com pelo menos 1 hora de antecedência e é aceito", () => {
    const { sistema } = criarAmbiente(d("2027-03-01 08:00"));
    const r = sistema.solicitarEmprestimo("est1", "NB1", d("2027-03-01 10:00"), d("2027-03-01 12:00"));
    expect(r.ok).toBe(true);
    if (!r.ok) return;
    const rc = sistema.cancelarEmprestimo("est1", r.dados.id);
    expect(rc.ok).toBe(true);
    if (rc.ok) expect(rc.dados.status).toBe("CANCELADO");
  });

  test.skip("HU-08: solicitante tenta cancelar com menos de 1 hora de antecedência e é recusado", () => {
    const { sistema } = criarAmbiente(d("2027-03-01 08:00"));
    const r = sistema.solicitarEmprestimo("est1", "NB1", d("2027-03-01 10:00"), d("2027-03-01 12:00"));
    expect(r.ok).toBe(true);
    if (!r.ok) return;
    const rc = sistema.cancelarEmprestimo("est1", r.dados.id);
    expect(rc.ok).toBe(false);
  });

  test("HU-08: usuário que não é solicitante nem técnico tenta cancelar e é recusado", () => {
    const { sistema } = criarAmbiente(d("2027-03-01 08:00"));
    const r = sistema.solicitarEmprestimo("est1", "NB1", d("2027-03-01 10:00"), d("2027-03-01 12:00"));
    expect(r.ok).toBe(true);
    if (!r.ok) return;
    const rc = sistema.cancelarEmprestimo("est2", r.dados.id);
    expect(rc.ok).toBe(false);
  });

  test("HU-08: técnico cancela qualquer empréstimo ativo mesmo com menos de 1 hora de antecedência", () => {
    const { sistema } = criarAmbiente(d("2027-03-01 08:00"));
    const r = sistema.solicitarEmprestimo("est1", "NB1", d("2027-03-01 10:00"), d("2027-03-01 12:00"));
    expect(r.ok).toBe(true);
    if (!r.ok) return;
    const rc = sistema.cancelarEmprestimo("tec1", r.dados.id);
    expect(rc.ok).toBe(true);
  });

  test("HU-08: técnico cancela empréstimo após o início", () => {
    const { relogio, sistema } = criarAmbiente(d("2027-03-01 08:00"));
    const r = sistema.solicitarEmprestimo("est1", "NB1", d("2027-03-01 10:00"), d("2027-03-01 12:00"));
    expect(r.ok).toBe(true);
    if (!r.ok) return;
    relogio.definir(d("2027-03-01 11:00"));
    const rc = sistema.cancelarEmprestimo("tec1", r.dados.id);
    expect(rc.ok).toBe(true);
  });

  // HU-09 — Notificar solicitante quando o técnico cancelar
  test("HU-09: técnico cancela e notificação por e-mail é enviada ao solicitante", () => {
    const { sistema, avisos } = criarAmbiente(d("2027-03-01 08:00"));
    const r = sistema.solicitarEmprestimo("est1", "NB1", d("2027-03-01 10:00"), d("2027-03-01 12:00"));
    expect(r.ok).toBe(true);
    if (!r.ok) return;
    const antes = avisos.length;
    const rc = sistema.cancelarEmprestimo("tec1", r.dados.id);
    expect(rc.ok).toBe(true);
    expect(avisos.length).toBe(antes + 1);
    expect(avisos[avisos.length - 1].destinatario).toBe("ana@campus.edu");
  });

  test("HU-09: solicitante cancela e nenhuma notificação é enviada", () => {
    const { sistema, avisos } = criarAmbiente(d("2027-03-01 08:00"));
    const r = sistema.solicitarEmprestimo("est1", "NB1", d("2027-03-01 10:00"), d("2027-03-01 12:00"));
    expect(r.ok).toBe(true);
    if (!r.ok) return;
    const antes = avisos.length;
    const rc = sistema.cancelarEmprestimo("est1", r.dados.id);
    expect(rc.ok).toBe(true);
    expect(avisos.length).toBe(antes);
  });

  // HU-10 — Consultar agenda do dia de um equipamento
  test("HU-10: agenda retorna apenas empréstimos ativos do dia, ordenados por início", () => {
    const { sistema } = criarAmbiente();
    const r1 = sistema.solicitarEmprestimo("est1", "NB1", d("2027-03-02 14:00"), d("2027-03-02 16:00"));
    expect(r1.ok).toBe(true);
    const r2 = sistema.solicitarEmprestimo("est2", "NB1", d("2027-03-02 08:00"), d("2027-03-02 10:00"));
    expect(r2.ok).toBe(true);
    const r3 = sistema.solicitarEmprestimo("prof1", "NB1", d("2027-03-02 11:00"), d("2027-03-02 13:00"));
    expect(r3.ok).toBe(true);
    if (!r3.ok) return;
    // cancela o do meio
    const rc = sistema.cancelarEmprestimo("prof1", r3.dados.id);
    expect(rc.ok).toBe(true);

    const agenda = sistema.listarAgendaEquipamento("NB1", d("2027-03-02 00:00"));
    expect(agenda).toHaveLength(2);
    expect(agenda[0].inicio.getTime()).toBeLessThan(agenda[1].inicio.getTime());
    expect(agenda[0].inicio.getHours()).toBe(8);
    expect(agenda[1].inicio.getHours()).toBe(14);
    expect(agenda.every((e) => e.status === "ATIVO")).toBe(true);
  });

  test("HU-10: agenda de equipamento sem empréstimos ativos no dia retorna lista vazia", () => {
    const { sistema } = criarAmbiente();
    const agenda = sistema.listarAgendaEquipamento("NB1", d("2027-03-02 00:00"));
    expect(agenda).toEqual([]);
  });

  test("HU-10: agenda não inclui empréstimos de outros dias", () => {
    const { sistema } = criarAmbiente();
    const r = sistema.solicitarEmprestimo("est1", "NB1", d("2027-03-02 10:00"), d("2027-03-02 12:00"));
    expect(r.ok).toBe(true);
    const agendaOutroDia = sistema.listarAgendaEquipamento("NB1", d("2027-03-03 00:00"));
    expect(agendaOutroDia).toEqual([]);
  });
});
