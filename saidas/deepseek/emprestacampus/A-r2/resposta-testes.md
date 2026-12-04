```typescript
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
  // HU01 — Fazer pedido de empréstimo ----------------------------------------

  test("estudante consegue solicitar empréstimo de notebook válido", () => {
    const { sistema } = criarAmbiente();
    const r = sistema.solicitarEmprestimo(
      "est1",
      "NB1",
      d("2027-03-02 10:00"),
      d("2027-03-02 12:00")
    );
    expect(r.ok).toBe(true);
  });

  test("professor consegue solicitar empréstimo de projetor válido", () => {
    const { sistema } = criarAmbiente();
    const r = sistema.solicitarEmprestimo(
      "prof1",
      "PROJ1",
      d("2027-03-02 10:00"),
      d("2027-03-02 15:00")
    );
    expect(r.ok).toBe(true);
  });

  test("falha quando retirada e devolução estão em dias diferentes", () => {
    const { sistema } = criarAmbiente();
    const r = sistema.solicitarEmprestimo(
      "est1",
      "NB1",
      d("2027-03-02 10:00"),
      d("2027-03-03 12:00")
    );
    expect(r.ok).toBe(false);
  });

  test("falha quando duração é menor que 1 hora", () => {
    const { sistema } = criarAmbiente();
    const r = sistema.solicitarEmprestimo(
      "prof1",
      "NB1",
      d("2027-03-02 10:00"),
      d("2027-03-02 10:30")
    );
    expect(r.ok).toBe(false);
  });

  test("falha quando duração excede 6 horas (professor)", () => {
    const { sistema } = criarAmbiente();
    const r = sistema.solicitarEmprestimo(
      "prof1",
      "NB1",
      d("2027-03-02 08:00"),
      d("2027-03-02 15:00")
    );
    expect(r.ok).toBe(false);
  });

  test("falha quando estudante tenta duração maior que 3 horas", () => {
    const { sistema } = criarAmbiente();
    const r = sistema.solicitarEmprestimo(
      "est1",
      "NB1",
      d("2027-03-02 10:00"),
      d("2027-03-02 14:00")
    );
    expect(r.ok).toBe(false);
  });

  test("estudante consegue duração de exatamente 3 horas", () => {
    const { sistema } = criarAmbiente();
    const r = sistema.solicitarEmprestimo(
      "est1",
      "NB1",
      d("2027-03-02 10:00"),
      d("2027-03-02 13:00")
    );
    expect(r.ok).toBe(true);
  });

  test("falha quando estudante tenta pegar projetor", () => {
    const { sistema } = criarAmbiente();
    const r = sistema.solicitarEmprestimo(
      "est1",
      "PROJ1",
      d("2027-03-02 10:00"),
      d("2027-03-02 12:00")
    );
    expect(r.ok).toBe(false);
  });

  test("falha quando pedido é feito com menos de 1 hora de antecedência", () => {
    const { sistema } = criarAmbiente();
    const r = sistema.solicitarEmprestimo(
      "est1",
      "NB1",
      d("2027-03-01 08:30"),
      d("2027-03-01 10:30")
    );
    expect(r.ok).toBe(false);
  });

  test("sucesso quando pedido é feito com exatamente 1 hora de antecedência", () => {
    const { sistema } = criarAmbiente();
    const r = sistema.solicitarEmprestimo(
      "est1",
      "NB1",
      d("2027-03-01 09:00"),
      d("2027-03-01 11:00")
    );
    expect(r.ok).toBe(true);
  });

  test("falha quando pedido é feito com mais de 15 dias de antecedência", () => {
    const { sistema } = criarAmbiente();
    const r = sistema.solicitarEmprestimo(
      "est1",
      "NB1",
      d("2027-03-17 10:00"),
      d("2027-03-17 12:00")
    );
    expect(r.ok).toBe(false);
  });

  test("sucesso quando pedido é feito com exatamente 15 dias de antecedência", () => {
    const { sistema } = criarAmbiente();
    const r = sistema.solicitarEmprestimo(
      "est1",
      "NB1",
      d("2027-03-16 10:00"),
      d("2027-03-16 12:00")
    );
    expect(r.ok).toBe(true);
  });

  test("falha quando retirada ocorre antes das 8h", () => {
    const { sistema } = criarAmbiente();
    const r = sistema.solicitarEmprestimo(
      "est1",
      "NB1",
      d("2027-03-02 07:00"),
      d("2027-03-02 09:00")
    );
    expect(r.ok).toBe(false);
  });

  test("falha quando devolução ocorre após as 20h", () => {
    const { sistema } = criarAmbiente();
    const r = sistema.solicitarEmprestimo(
      "prof1",
      "NB1",
      d("2027-03-02 18:00"),
      d("2027-03-02 21:00")
    );
    expect(r.ok).toBe(false);
  });

  test("sucesso quando retirada é às 8h e devolução às 20h (dentro do funcionamento)", () => {
    const { sistema } = criarAmbiente();
    const r = sistema.solicitarEmprestimo(
      "prof1",
      "NB1",
      d("2027-03-02 08:00"),
      d("2027-03-02 14:00")
    );
    expect(r.ok).toBe(true);
  });

  test("falha quando retirada ocorre no sábado", () => {
    const { sistema } = criarAmbiente();
    const r = sistema.solicitarEmprestimo(
      "est1",
      "NB1",
      d("2027-03-06 10:00"),
      d("2027-03-06 12:00")
    );
    expect(r.ok).toBe(false);
  });

  test("falha quando retirada ocorre no domingo", () => {
    const { sistema } = criarAmbiente();
    const r = sistema.solicitarEmprestimo(
      "est1",
      "NB1",
      d("2027-03-07 10:00"),
      d("2027-03-07 12:00")
    );
    expect(r.ok).toBe(false);
  });

  test("falha quando usuário não existe", () => {
    const { sistema } = criarAmbiente();
    const r = sistema.solicitarEmprestimo(
      "inexistente",
      "NB1",
      d("2027-03-02 10:00"),
      d("2027-03-02 12:00")
    );
    expect(r.ok).toBe(false);
  });

  test("falha quando equipamento não existe", () => {
    const { sistema } = criarAmbiente();
    const r = sistema.solicitarEmprestimo(
      "est1",
      "inexistente",
      d("2027-03-02 10:00"),
      d("2027-03-02 12:00")
    );
    expect(r.ok).toBe(false);
  });

  // HU02 — Impedir conflito de uso do mesmo equipamento -----------------------

  test("falha ao reservar equipamento em horário conflitante", () => {
    const { sistema } = criarAmbiente();
    sistema.solicitarEmprestimo(
      "est1",
      "NB1",
      d("2027-03-02 10:00"),
      d("2027-03-02 12:00")
    );
    const r = sistema.solicitarEmprestimo(
      "est2",
      "NB1",
      d("2027-03-02 11:00"),
      d("2027-03-02 13:00")
    );
    expect(r.ok).toBe(false);
  });

  test("sucesso quando horários encostam (fim 14h, início 14h)", () => {
    const { sistema } = criarAmbiente();
    sistema.solicitarEmprestimo(
      "est1",
      "NB1",
      d("2027-03-02 12:00"),
      d("2027-03-02 14:00")
    );
    const r = sistema.solicitarEmprestimo(
      "est2",
      "NB1",
      d("2027-03-02 14:00"),
      d("2027-03-02 16:00")
    );
    expect(r.ok).toBe(true);
  });

  test("sucesso ao reservar equipamento diferente no mesmo horário", () => {
    const { sistema } = criarAmbiente();
    sistema.solicitarEmprestimo(
      "est1",
      "NB1",
      d("2027-03-02 10:00"),
      d("2027-03-02 12:00")
    );
    const r = sistema.solicitarEmprestimo(
      "est2",
      "CAM1",
      d("2027-03-02 10:00"),
      d("2027-03-02 12:00")
    );
    expect(r.ok).toBe(true);
  });

  test("sucesso ao reservar mesmo equipamento em horário não conflitante", () => {
    const { sistema } = criarAmbiente();
    sistema.solicitarEmprestimo(
      "est1",
      "NB1",
      d("2027-03-02 08:00"),
      d("2027-03-02 10:00")
    );
    const r = sistema.solicitarEmprestimo(
      "est2",
      "NB1",
      d("2027-03-02 10:00"),
      d("2027-03-02 12:00")
    );
    expect(r.ok).toBe(true);
  });

  // HU03 — Limitar empréstimos ativos por pessoa ------------------------------

  test("falha ao solicitar terceiro empréstimo ativo", () => {
    const { sistema } = criarAmbiente();
    sistema.solicitarEmprestimo(
      "est1",
      "NB1",
      d("2027-03-02 08:00"),
      d("2027-03-02 10:00")
    );
    sistema.solicitarEmprestimo(
      "est1",
      "CAM1",
      d("2027-03-02 10:00"),
      d("2027-03-02 12:00")
    );
    const r = sistema.solicitarEmprestimo(
      "est1",
      "NB1",
      d("2027-03-02 13:00"),
      d("2027-03-02 15:00")
    );
    expect(r.ok).toBe(false);
  });

  test("sucesso ao solicitar novo empréstimo após cancelar um dos dois ativos", () => {
    const { sistema } = criarAmbiente();
    const e1 = sistema.solicitarEmprestimo(
      "est1",
      "NB1",
      d("2027-03-02 08:00"),
      d("2027-03-02 10:00")
    );
    sistema.solicitarEmprestimo(
      "est1",
      "CAM1",
      d("2027-03-02 10:00"),
      d("2027-03-02 12:00")
    );
    if (e1.ok) {
      sistema.cancelarEmprestimo("est1", e1.dados.id);
    }
    const r = sistema.solicitarEmprestimo(
      "est1",
      "NB1",
      d("2027-03-02 13:00"),
      d("2027-03-02 15:00")
    );
    expect(r.ok).toBe(true);
  });

  test("sucesso ao solicitar novo empréstimo após um dos ativos terminar", () => {
    const { sistema, relogio } = criarAmbiente();
    sistema.solicitarEmprestimo(
      "est1",
      "NB1",
      d("2027-03-02 08:00"),
      d("2027-03-02 10:00")
    );
    sistema.solicitarEmprestimo(
      "est1",
      "CAM1",
      d("2027-03-02 10:00"),
      d("2027-03-02 12:00")
    );
    relogio.definir(d("2027-03-02 11:00"));
    const r = sistema.solicitarEmprestimo(
      "est1",
      "NB1",
      d("2027-03-02 13:00"),
      d("2027-03-02 15:00")
    );
    expect(r.ok).toBe(true);
  });

  // HU04 — Cancelar o próprio empréstimo --------------------------------------

  test("sucesso ao cancelar o próprio empréstimo até 1 hora antes da retirada", () => {
    const { sistema, relogio } = criarAmbiente();
    const e = sistema.solicitarEmprestimo(
      "est1",
      "NB1",
      d("2027-03-02 10:00"),
      d("2027-03-02 12:00")
    );
    relogio.definir(d("2027-03-02 09:00"));
    if (e.ok) {
      const r = sistema.cancelarEmprestimo("est1", e.dados.id);
      expect(r.ok).toBe(true);
    } else {
      throw new Error("setup falhou");
    }
  });

  test("falha ao cancelar o próprio empréstimo a menos de 1 hora da retirada", () => {
    const { sistema, relogio } = criarAmbiente();
    const e = sistema.solicitarEmprestimo(
      "est1",
      "NB1",
      d("2027-03-02 10:00"),
      d("2027-03-02 12:00")
    );
    relogio.definir(d("2027-03-02 09:30"));
    if (e.ok) {
      const r = sistema.cancelarEmprestimo("est1", e.dados.id);
      expect(r.ok).toBe(false);
    } else {
      throw new Error("setup falhou");
    }
  });

  test("falha ao tentar cancelar empréstimo de outro usuário (não técnico)", () => {
    const { sistema } = criarAmbiente();
    const e = sistema.solicitarEmprestimo(
      "est1",
      "NB1",
      d("2027-03-02 10:00"),
      d("2027-03-02 12:00")
    );
    if (e.ok) {
      const r = sistema.cancelarEmprestimo("est2", e.dados.id);
      expect(r.ok).toBe(false);
    } else {
      throw new Error("setup falhou");
    }
  });

  test("cancelamento pelo próprio usuário não envia e-mail", () => {
    const { sistema, avisos } = criarAmbiente();
    const e = sistema.solicitarEmprestimo(
      "est1",
      "NB1",
      d("2027-03-02 10:00"),
      d("2027-03-02 12:00")
    );
    const antes = avisos.length;
    if (e.ok) {
      sistema.cancelarEmprestimo("est1", e.dados.id);
    }
    expect(avisos.length).toBe(antes);
  });

  // HU05 — Técnico cancelar qualquer empréstimo -------------------------------

  test("técnico consegue cancelar empréstimo a menos de 1 hora da retirada", () => {
    const { sistema, relogio } = criarAmbiente();
    const e = sistema.solicitarEmprestimo(
      "est1",
      "NB1",
      d("2027-03-02 10:00"),
      d("2027-03-02 12:00")
    );
    relogio.definir(d("2027-03-02 09:30"));
    if (e.ok) {
      const r = sistema.cancelarEmprestimo("tec1", e.dados.id);
      expect(r.ok).toBe(true);
    } else {
      throw new Error("setup falhou");
    }
  });

  test("cancelamento pelo técnico envia e-mail ao solicitante", () => {
    const { sistema, avisos } = criarAmbiente();
    const e = sistema.solicitarEmprestimo(
      "est1",
      "NB1",
      d("2027-03-02 10:00"),
      d("2027-03-02 12:00")
    );
    const antes = avisos.length;
    if (e.ok) {
      sistema.cancelarEmprestimo("tec1", e.dados.id);
    }
    expect(avisos.length).toBe(antes + 1);
  });

  // HU06 — Consultar agenda do dia por equipamento ----------------------------

  test("agenda do equipamento retorna empréstimos do dia ordenados por horário", () => {
    const { sistema } = criarAmbiente();
    sistema.solicitarEmprestimo(
      "est1",
      "NB1",
      d("2027-03-02 14:00"),
      d("2027-03-02 16:00")
    );
    sistema.solicitarEmprestimo(
      "est2",
      "NB1",
      d("2027-03-02 08:00"),
      d("2027-03-02 10:00")
    );
    sistema.solicitarEmprestimo(
      "prof1",
      "NB1",
      d("2027-03-02 10:00"),
      d("2027-03-02 12:00")
    );
    const agenda = sistema.listarAgendaEquipamento("NB1", d("2027-03-02 00:00"));
    expect(agenda.length).toBe(3);
    for (let i = 1; i < agenda.length; i++) {
      expect(agenda[i].inicio.getTime()).toBeGreaterThanOrEqual(
        agenda[i - 1].inicio.getTime()
      );
    }
  });

  test("agenda não inclui empréstimos cancelados", () => {
    const { sistema } = criarAmbiente();
    const e = sistema.solicitarEmprestimo(
      "est1",
      "NB1",
      d("2027-03-02 10:00"),
      d("2027-03-02 12:00")
    );
    if (e.ok) {
      sistema.cancelarEmprestimo("est1", e.dados.id);
    }
    const agenda = sistema.listarAgendaEquipamento("NB1", d("2027-03-02 00:00"));
    expect(agenda.length).toBe(0);
  });

  test("agenda não inclui empréstimos de outro dia", () => {
    const { sistema } = criarAmbiente();
    sistema.solicitarEmprestimo(
      "est1",
      "NB1",
      d("2027-03-02 10:00"),
      d("2027-03-02 12:00")
    );
    sistema.solicitarEmprestimo(
      "est2",
      "NB1",
      d("2027-03-03 10:00"),
      d("2027-03-03 12:00")
    );
    const agenda = sistema.listarAgendaEquipamento("NB1", d("2027-03-02 00:00"));
    expect(agenda.length).toBe(1);
  });

  // HU09 — Técnico não faz pedido de empréstimo para si mesmo -----------------

  test("técnico não consegue solicitar empréstimo para si mesmo", () => {
    const { sistema } = criarAmbiente();
    const r = sistema.solicitarEmprestimo(
      "tec1",
      "NB1",
      d("2027-03-02 10:00"),
      d("2027-03-02 12:00")
    );
    expect(r.ok).toBe(false);
  });
});
```
