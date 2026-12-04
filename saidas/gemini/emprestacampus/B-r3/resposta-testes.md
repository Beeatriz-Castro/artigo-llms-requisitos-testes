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
  describe("HU-01 — Solicitar empréstimo de equipamento", () => {
    test("aceita empréstimo válido solicitado por estudante e registra como ATIVO", () => {
      const { sistema } = criarAmbiente();
      const res = sistema.solicitarEmprestimo(
        "est1",
        "NB1",
        d("2027-03-02 10:00"),
        d("2027-03-02 12:00")
      );

      expect(res.ok).toBe(true);
      if (res.ok) {
        expect(res.dados.usuarioId).toBe("est1");
        expect(res.dados.equipamentoId).toBe("NB1");
        expect(res.dados.status).toBe("ATIVO");
        expect(res.dados.inicio.getTime()).toBe(d("2027-03-02 10:00").getTime());
        expect(res.dados.fim.getTime()).toBe(d("2027-03-02 12:00").getTime());
      }
    });

    test("aceita empréstimo válido solicitado por professor", () => {
      const { sistema } = criarAmbiente();
      const res = sistema.solicitarEmprestimo(
        "prof1",
        "PROJ1",
        d("2027-03-02 10:00"),
        d("2027-03-02 14:00")
      );

      expect(res.ok).toBe(true);
    });

    test("recusa solicitação de empréstimo feita por técnico", () => {
      const { sistema } = criarAmbiente();
      const res = sistema.solicitarEmprestimo(
        "tec1",
        "NB1",
        d("2027-03-02 10:00"),
        d("2027-03-02 12:00")
      );

      expect(res.ok).toBe(false);
    });

    test("recusa solicitação para usuário inexistente", () => {
      const { sistema } = criarAmbiente();
      const res = sistema.solicitarEmprestimo(
        "inexistente",
        "NB1",
        d("2027-03-02 10:00"),
        d("2027-03-02 12:00")
      );

      expect(res.ok).toBe(false);
    });

    test("recusa solicitação para equipamento inexistente", () => {
      const { sistema } = criarAmbiente();
      const res = sistema.solicitarEmprestimo(
        "est1",
        "INEXISTENTE",
        d("2027-03-02 10:00"),
        d("2027-03-02 12:00")
      );

      expect(res.ok).toBe(false);
    });
  });

  describe("HU-02 — Validar duração do empréstimo", () => {
    test("aceita empréstimo com duração exata de 1 hora no mesmo dia", () => {
      const { sistema } = criarAmbiente();
      const res = sistema.solicitarEmprestimo(
        "est1",
        "NB1",
        d("2027-03-02 10:00"),
        d("2027-03-02 11:00")
      );

      expect(res.ok).toBe(true);
    });

    test("recusa empréstimo com duração inferior a 1 hora (59 minutos)", () => {
      const { sistema } = criarAmbiente();
      const res = sistema.solicitarEmprestimo(
        "est1",
        "NB1",
        d("2027-03-02 10:00"),
        d("2027-03-02 10:59")
      );

      expect(res.ok).toBe(false);
    });

    test("recusa empréstimo com horário de fim igual ou anterior ao de início", () => {
      const { sistema } = criarAmbiente();
      const igual = sistema.solicitarEmprestimo(
        "est1",
        "NB1",
        d("2027-03-02 10:00"),
        d("2027-03-02 10:00")
      );
      const anterior = sistema.solicitarEmprestimo(
        "est1",
        "NB1",
        d("2027-03-02 11:00"),
        d("2027-03-02 10:00")
      );

      expect(igual.ok).toBe(false);
      expect(anterior.ok).toBe(false);
    });

    test("aceita empréstimo de professor com duração exata de 6 horas no mesmo dia", () => {
      const { sistema } = criarAmbiente();
      const res = sistema.solicitarEmprestimo(
        "prof1",
        "NB1",
        d("2027-03-02 09:00"),
        d("2027-03-02 15:00")
      );

      expect(res.ok).toBe(true);
    });

    test("recusa empréstimo de professor com duração superior a 6 horas (6h01min)", () => {
      const { sistema } = criarAmbiente();
      const res = sistema.solicitarEmprestimo(
        "prof1",
        "NB1",
        d("2027-03-02 09:00"),
        d("2027-03-02 15:01")
      );

      expect(res.ok).toBe(false);
    });

    test("recusa empréstimo que termine em outro dia", () => {
      const { sistema } = criarAmbiente();
      const res = sistema.solicitarEmprestimo(
        "prof1",
        "NB1",
        d("2027-03-02 18:00"),
        d("2027-03-03 09:00")
      );

      expect(res.ok).toBe(false);
    });
  });

  describe("HU-03 — Aplicar restrições para estudantes", () => {
    test("recusa solicitação de projetor feita por estudante", () => {
      const { sistema } = criarAmbiente();
      const res = sistema.solicitarEmprestimo(
        "est1",
        "PROJ1",
        d("2027-03-02 10:00"),
        d("2027-03-02 12:00")
      );

      expect(res.ok).toBe(false);
    });

    test("aceita solicitação de projetor feita por professor", () => {
      const { sistema } = criarAmbiente();
      const res = sistema.solicitarEmprestimo(
        "prof1",
        "PROJ1",
        d("2027-03-02 10:00"),
        d("2027-03-02 15:00")
      );

      expect(res.ok).toBe(true);
    });

    test("aceita notebook e câmera solicitados por estudante com duração exata de 3 horas", () => {
      const { sistema } = criarAmbiente();
      const resNotebook = sistema.solicitarEmprestimo(
        "est1",
        "NB1",
        d("2027-03-02 09:00"),
        d("2027-03-02 12:00")
      );
      const resCamera = sistema.solicitarEmprestimo(
        "est1",
        "CAM1",
        d("2027-03-02 14:00"),
        d("2027-03-02 17:00")
      );

      expect(resNotebook.ok).toBe(true);
      expect(resCamera.ok).toBe(true);
    });

    test("recusa notebook ou câmera solicitados por estudante com mais de 3 horas (3h01min)", () => {
      const { sistema } = criarAmbiente();
      const resNotebook = sistema.solicitarEmprestimo(
        "est1",
        "NB1",
        d("2027-03-02 09:00"),
        d("2027-03-02 12:01")
      );
      const resCamera = sistema.solicitarEmprestimo(
        "est2",
        "CAM1",
        d("2027-03-02 14:00"),
        d("2027-03-02 17:01")
      );

      expect(resNotebook.ok).toBe(false);
      expect(resCamera.ok).toBe(false);
    });
  });

  describe("HU-04 — Controlar antecedência da solicitação", () => {
    test("aceita pedido com início exatamente 1 hora após o momento atual", () => {
      const { sistema } = criarAmbiente(d("2027-03-01 08:00"));
      const res = sistema.solicitarEmprestimo(
        "est1",
        "NB1",
        d("2027-03-01 09:00"),
        d("2027-03-01 11:00")
      );

      expect(res.ok).toBe(true);
    });

    test("recusa pedido com início a menos de 1 hora do momento atual (59 minutos) ou no passado", () => {
      const { sistema } = criarAmbiente(d("2027-03-02 10:00"));
      const menosDeUmaHora = sistema.solicitarEmprestimo(
        "est1",
        "NB1",
        d("2027-03-02 10:59"),
        d("2027-03-02 12:00")
      );
      const noPassado = sistema.solicitarEmprestimo(
        "est1",
        "NB1",
        d("2027-03-02 09:00"),
        d("2027-03-02 11:00")
      );

      expect(menosDeUmaHora.ok).toBe(false);
      expect(noPassado.ok).toBe(false);
    });

    test("aceita pedido com início exatamente 15 dias após o momento atual", () => {
      // 2027-03-01 é segunda-feira; +15 dias = 2027-03-16 (terça-feira)
      const { sistema } = criarAmbiente(d("2027-03-01 08:00"));
      const res = sistema.solicitarEmprestimo(
        "est1",
        "NB1",
        d("2027-03-16 08:00"),
        d("2027-03-16 10:00")
      );

      expect(res.ok).toBe(true);
    });

    test("recusa pedido com início a mais de 15 dias do momento atual", () => {
      const { sistema } = criarAmbiente(d("2027-03-01 08:00"));
      const res = sistema.solicitarEmprestimo(
        "est1",
        "NB1",
        d("2027-03-16 08:01"),
        d("2027-03-16 10:01")
      );

      expect(res.ok).toBe(false);
    });
  });

  describe("HU-05 — Respeitar horário de funcionamento do setor", () => {
    test("aceita pedido de segunda a sexta-feira que começa às 8h e termina às 20h", () => {
      const { sistema } = criarAmbiente(d("2027-03-01 08:00"));
      const inicioAs8 = sistema.solicitarEmprestimo(
        "prof1",
        "NB1",
        d("2027-03-02 08:00"),
        d("2027-03-02 14:00")
      );
      const fimAs20 = sistema.solicitarEmprestimo(
        "prof1",
        "CAM1",
        d("2027-03-05 14:00"), // sexta-feira
        d("2027-03-05 20:00")
      );

      expect(inicioAs8.ok).toBe(true);
      expect(fimAs20.ok).toBe(true);
    });

    test("recusa pedido que comece antes das 8h ou termine depois das 20h", () => {
      const { sistema } = criarAmbiente(d("2027-03-01 08:00"));
      const antesDas8 = sistema.solicitarEmprestimo(
        "est1",
        "NB1",
        d("2027-03-02 07:30"),
        d("2027-03-02 09:30")
      );
      const depoisDas20 = sistema.solicitarEmprestimo(
        "est1",
        "NB1",
        d("2027-03-02 18:30"),
        d("2027-03-02 20:30")
      );

      expect(antesDas8.ok).toBe(false);
      expect(depoisDas20.ok).toBe(false);
    });

    test("recusa pedido para sábado ou domingo em qualquer horário", () => {
      const { sistema } = criarAmbiente(d("2027-03-01 08:00"));
      // 2027-03-06 é sábado; 2027-03-07 é domingo
      const sabado = sistema.solicitarEmprestimo(
        "est1",
        "NB1",
        d("2027-03-06 10:00"),
        d("2027-03-06 12:00")
      );
      const domingo = sistema.solicitarEmprestimo(
        "prof1",
        "PROJ1",
        d("2027-03-07 14:00"),
        d("2027-03-07 16:00")
      );

      expect(sabado.ok).toBe(false);
      expect(domingo.ok).toBe(false);
    });
  });

  describe("HU-06 — Impedir conflito de horários no mesmo equipamento", () => {
    test("recusa empréstimo com sobreposição de horário no mesmo equipamento", () => {
      const { sistema } = criarAmbiente();
      const primeiro = sistema.solicitarEmprestimo(
        "est1",
        "NB1",
        d("2027-03-02 10:00"),
        d("2027-03-02 13:00")
      );
      expect(primeiro.ok).toBe(true);

      const sobrepostoParcial = sistema.solicitarEmprestimo(
        "est2",
        "NB1",
        d("2027-03-02 12:00"),
        d("2027-03-02 14:00")
      );
      const sobrepostoInterno = sistema.solicitarEmprestimo(
        "est2",
        "NB1",
        d("2027-03-02 11:00"),
        d("2027-03-02 12:00")
      );

      expect(sobrepostoParcial.ok).toBe(false);
      expect(sobrepostoInterno.ok).toBe(false);
    });

    test("aceita empréstimo em horário encostado no mesmo equipamento", () => {
      const { sistema } = criarAmbiente();
      const primeiro = sistema.solicitarEmprestimo(
        "est1",
        "NB1",
        d("2027-03-02 10:00"),
        d("2027-03-02 13:00")
      );
      const encostadoDepois = sistema.solicitarEmprestimo(
        "est2",
        "NB1",
        d("2027-03-02 13:00"),
        d("2027-03-02 15:00")
      );
      const encostadoAntes = sistema.solicitarEmprestimo(
        "prof1",
        "NB1",
        d("2027-03-02 08:00"),
        d("2027-03-02 10:00")
      );

      expect(primeiro.ok).toBe(true);
      expect(encostadoDepois.ok).toBe(true);
      expect(encostadoAntes.ok).toBe(true);
    });

    test("aceita empréstimo no mesmo horário após cancelamento do empréstimo anterior", () => {
      const { sistema } = criarAmbiente();
      const primeiro = sistema.solicitarEmprestimo(
        "est1",
        "NB1",
        d("2027-03-02 10:00"),
        d("2027-03-02 12:00")
      );
      expect(primeiro.ok).toBe(true);
      if (!primeiro.ok) return;

      const cancelamento = sistema.cancelarEmprestimo("est1", primeiro.dados.id);
      expect(cancelamento.ok).toBe(true);

      const novo = sistema.solicitarEmprestimo(
        "est2",
        "NB1",
        d("2027-03-02 10:00"),
        d("2027-03-02 12:00")
      );
      expect(novo.ok).toBe(true);
    });

    test("aceita empréstimos simultâneos em equipamentos diferentes", () => {
      const { sistema } = criarAmbiente();
      const eqA = sistema.solicitarEmprestimo(
        "est1",
        "NB1",
        d("2027-03-02 10:00"),
        d("2027-03-02 12:00")
      );
      const eqB = sistema.solicitarEmprestimo(
        "est2",
        "CAM1",
        d("2027-03-02 10:00"),
        d("2027-03-02 12:00")
      );

      expect(eqA.ok).toBe(true);
      expect(eqB.ok).toBe(true);
    });
  });

  describe("HU-07 — Limitar empréstimos ativos por pessoa", () => {
    test("recusa terceiro empréstimo ativo para usuário que já possui 2 ativos", () => {
      const { sistema } = criarAmbiente();
      const e1 = sistema.solicitarEmprestimo(
        "prof1",
        "NB1",
        d("2027-03-02 09:00"),
        d("2027-03-02 11:00")
      );
      const e2 = sistema.solicitarEmprestimo(
        "prof1",
        "CAM1",
        d("2027-03-02 10:00"),
        d("2027-03-02 12:00")
      );
      const e3 = sistema.solicitarEmprestimo(
        "prof1",
        "PROJ1",
        d("2027-03-03 10:00"),
        d("2027-03-03 12:00")
      );

      expect(e1.ok).toBe(true);
      expect(e2.ok).toBe(true);
      expect(e3.ok).toBe(false);
    });

    test("permite novo empréstimo quando um dos 2 ativos é cancelado", () => {
      const { sistema } = criarAmbiente();
      const e1 = sistema.solicitarEmprestimo(
        "prof1",
        "NB1",
        d("2027-03-02 09:00"),
        d("2027-03-02 11:00")
      );
      const e2 = sistema.solicitarEmprestimo(
        "prof1",
        "CAM1",
        d("2027-03-02 10:00"),
        d("2027-03-02 12:00")
      );
      expect(e1.ok).toBe(true);
      expect(e2.ok).toBe(true);
      if (!e1.ok) return;

      const cancelamento = sistema.cancelarEmprestimo("prof1", e1.dados.id);
      expect(cancelamento.ok).toBe(true);

      const e3 = sistema.solicitarEmprestimo(
        "prof1",
        "PROJ1",
        d("2027-03-03 10:00"),
        d("2027-03-03 12:00")
      );
      expect(e3.ok).toBe(true);
    });

    test("permite novo empréstimo quando um dos 2 ativos já chegou ao horário de fim", () => {
      const { sistema, relogio } = criarAmbiente(d("2027-03-01 08:00"));
      const e1 = sistema.solicitarEmprestimo(
        "prof1",
        "NB1",
        d("2027-03-01 10:00"),
        d("2027-03-01 12:00")
      );
      const e2 = sistema.solicitarEmprestimo(
        "prof1",
        "CAM1",
        d("2027-03-02 10:00"),
        d("2027-03-02 12:00")
      );
      expect(e1.ok).toBe(true);
      expect(e2.ok).toBe(true);

      // Avança o tempo para exatamente o fim do primeiro empréstimo
      relogio.definir(d("2027-03-01 12:00"));

      const e3 = sistema.solicitarEmprestimo(
        "prof1",
        "PROJ1",
        d("2027-03-03 10:00"),
        d("2027-03-03 12:00")
      );
      expect(e3.ok).toBe(true);
    });
  });

  describe("HU-08 — Cancelar empréstimo", () => {
    test("aceita cancelamento pelo solicitante com pelo menos 1 hora de antecedência", () => {
      const { sistema, relogio } = criarAmbiente(d("2027-03-01 08:00"));
      const emp = sistema.solicitarEmprestimo(
        "est1",
        "NB1",
        d("2027-03-02 10:00"),
        d("2027-03-02 12:00")
      );
      expect(emp.ok).toBe(true);
      if (!emp.ok) return;

      relogio.definir(d("2027-03-02 09:00")); // exatamente 1h antes
      const res = sistema.cancelarEmprestimo("est1", emp.dados.id);

      expect(res.ok).toBe(true);
      if (res.ok) {
        expect(res.dados.status).toBe("CANCELADO");
      }
    });

    test("recusa cancelamento pelo solicitante com menos de 1 hora de antecedência (59 minutos)", () => {
      const { sistema, relogio } = criarAmbiente(d("2027-03-01 08:00"));
      const emp = sistema.solicitarEmprestimo(
        "est1",
        "NB1",
        d("2027-03-02 10:00"),
        d("2027-03-02 12:00")
      );
      expect(emp.ok).toBe(true);
      if (!emp.ok) return;

      relogio.definir(d("2027-03-02 09:01")); // 59 minutos antes
      const res = sistema.cancelarEmprestimo("est1", emp.dados.id);

      expect(res.ok).toBe(false);
    });

    test("recusa cancelamento por outro usuário que não seja o solicitante nem técnico", () => {
      const { sistema } = criarAmbiente(d("2027-03-01 08:00"));
      const emp = sistema.solicitarEmprestimo(
        "est1",
        "NB1",
        d("2027-03-02 10:00"),
        d("2027-03-02 12:00")
      );
      expect(emp.ok).toBe(true);
      if (!emp.ok) return;

      const porOutroEstudante = sistema.cancelarEmprestimo("est2", emp.dados.id);
      const porProfessor = sistema.cancelarEmprestimo("prof1", emp.dados.id);

      expect(porOutroEstudante.ok).toBe(false);
      expect(porProfessor.ok).toBe(false);
    });

    test("aceita cancelamento por técnico mesmo com menos de 1 hora de antecedência ou após o início", () => {
      const { sistema, relogio } = criarAmbiente(d("2027-03-01 08:00"));
      const emp1 = sistema.solicitarEmprestimo(
        "est1",
        "NB1",
        d("2027-03-02 10:00"),
        d("2027-03-02 12:00")
      );
      const emp2 = sistema.solicitarEmprestimo(
        "est2",
        "CAM1",
        d("2027-03-02 10:00"),
        d("2027-03-02 12:00")
      );
      expect(emp1.ok).toBe(true);
      expect(emp2.ok).toBe(true);
      if (!emp1.ok || !emp2.ok) return;

      // 30 minutos antes do início
      relogio.definir(d("2027-03-02 09:30"));
      const cancelAntes = sistema.cancelarEmprestimo("tec1", emp1.dados.id);
      expect(cancelAntes.ok).toBe(true);

      // Após o início do empréstimo
      relogio.definir(d("2027-03-02 10:30"));
      const cancelDepois = sistema.cancelarEmprestimo("tec1", emp2.dados.id);
      expect(cancelDepois.ok).toBe(true);
    });

    test("recusa cancelamento de empréstimo já cancelado ou inexistente", () => {
      const { sistema } = criarAmbiente();
      const emp = sistema.solicitarEmprestimo(
        "est1",
        "NB1",
        d("2027-03-02 10:00"),
        d("2027-03-02 12:00")
      );
      expect(emp.ok).toBe(true);
      if (!emp.ok) return;

      expect(sistema.cancelarEmprestimo("est1", emp.dados.id).ok).toBe(true);
      expect(sistema.cancelarEmprestimo("est1", emp.dados.id).ok).toBe(false);
      expect(sistema.cancelarEmprestimo("tec1", "id-inexistente").ok).toBe(false);
    });
  });

  describe("HU-09 — Notificar solicitante quando o técnico cancelar", () => {
    test("envia notificação por e-mail ao solicitante quando técnico cancela o empréstimo", () => {
      const { sistema, avisos } = criarAmbiente();
      const emp = sistema.solicitarEmprestimo(
        "est1",
        "NB1",
        d("2027-03-02 10:00"),
        d("2027-03-02 12:00")
      );
      expect(emp.ok).toBe(true);
      if (!emp.ok) return;

      const cancelamento = sistema.cancelarEmprestimo("tec1", emp.dados.id);
      expect(cancelamento.ok).toBe(true);

      expect(avisos).toHaveLength(1);
      expect(avisos[0].destinatario).toBe("ana@campus.edu");
    });

    test("não envia notificação quando o próprio solicitante cancela o empréstimo", () => {
      const { sistema, avisos } = criarAmbiente();
      const emp = sistema.solicitarEmprestimo(
        "est1",
        "NB1",
        d("2027-03-02 10:00"),
        d("2027-03-02 12:00")
      );
      expect(emp.ok).toBe(true);
      if (!emp.ok) return;

      const cancelamento = sistema.cancelarEmprestimo("est1", emp.dados.id);
      expect(cancelamento.ok).toBe(true);

      expect(avisos).toHaveLength(0);
    });
  });

  describe("HU-10 — Consultar agenda do dia de um equipamento", () => {
    test("retorna apenas empréstimos ativos do dia consultado ordenados por horário de início", () => {
      const { sistema } = criarAmbiente();

      // Empréstimos cadastrados fora de ordem cronológica no dia 2027-03-03
      const tarde = sistema.solicitarEmprestimo(
        "est1",
        "NB1",
        d("2027-03-03 15:00"),
        d("2027-03-03 17:00")
      );
      const manha = sistema.solicitarEmprestimo(
        "est2",
        "NB1",
        d("2027-03-03 08:30"),
        d("2027-03-03 10:30")
      );
      const meioDiaCancelado = sistema.solicitarEmprestimo(
        "prof1",
        "NB1",
        d("2027-03-03 11:00"),
        d("2027-03-03 14:00")
      );
      // Empréstimo em outro dia
      const outroDia = sistema.solicitarEmprestimo(
        "prof1",
        "NB1",
        d("2027-03-04 09:00"),
        d("2027-03-04 11:00")
      );
      // Empréstimo no mesmo dia para outro equipamento
      const outroEquipamento = sistema.solicitarEmprestimo(
        "est1",
        "CAM1",
        d("2027-03-03 10:00"),
        d("2027-03-03 12:00")
      );

      expect(tarde.ok && manha.ok && meioDiaCancelado.ok && outroDia.ok && outroEquipamento.ok).toBe(
        true
      );
      if (!tarde.ok || !manha.ok || !meioDiaCancelado.ok) return;

      sistema.cancelarEmprestimo("prof1", meioDiaCancelado.dados.id);

      const agenda = sistema.listarAgendaEquipamento("NB1", d("2027-03-03 00:00"));

      expect(agenda).toHaveLength(2);
      expect(agenda[0].id).toBe(manha.dados.id);
      expect(agenda[1].id).toBe(tarde.dados.id);
      expect(agenda.every((e) => e.status === "ATIVO")).toBe(true);
    });

    test("retorna lista vazia quando não há empréstimos ativos para o equipamento no dia", () => {
      const { sistema } = criarAmbiente();
      const emp = sistema.solicitarEmprestimo(
        "est1",
        "NB1",
        d("2027-03-03 10:00"),
        d("2027-03-03 12:00")
      );
      expect(emp.ok).toBe(true);
      if (emp.ok) {
        sistema.cancelarEmprestimo("est1", emp.dados.id);
      }

      const agendaDiaCancelado = sistema.listarAgendaEquipamento("NB1", d("2027-03-03 12:00"));
      const agendaDiaVazio = sistema.listarAgendaEquipamento("NB1", d("2027-03-05 12:00"));

      expect(agendaDiaCancelado).toEqual([]);
      expect(agendaDiaVazio).toEqual([]);
    });
  });
});

```
