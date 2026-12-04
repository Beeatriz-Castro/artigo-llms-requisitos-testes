```ts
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
// Testes automatizados — EmprestaCampus
// ---------------------------------------------------------------------------

describe("EmprestaCampus", () => {
  describe("HU-01 — Solicitar empréstimo de equipamento", () => {
    test("aceita solicitação válida de estudante e registra empréstimo como ATIVO", () => {
      const { sistema } = criarAmbiente();
      const resultado = sistema.solicitarEmprestimo(
        "est1",
        "NB1",
        d("2027-03-01 10:00"),
        d("2027-03-01 12:00")
      );

      expect(resultado.ok).toBe(true);
      if (resultado.ok) {
        expect(resultado.dados.usuarioId).toBe("est1");
        expect(resultado.dados.equipamentoId).toBe("NB1");
        expect(resultado.dados.status).toBe("ATIVO");
        expect(resultado.dados.inicio).toEqual(d("2027-03-01 10:00"));
        expect(resultado.dados.fim).toEqual(d("2027-03-01 12:00"));
      }
    });

    test("aceita solicitação válida de professor e registra empréstimo como ATIVO", () => {
      const { sistema } = criarAmbiente();
      const resultado = sistema.solicitarEmprestimo(
        "prof1",
        "PROJ1",
        d("2027-03-01 10:00"),
        d("2027-03-01 14:00")
      );

      expect(resultado.ok).toBe(true);
      if (resultado.ok) {
        expect(resultado.dados.status).toBe("ATIVO");
      }
    });

    test("recusa solicitação feita por técnico", () => {
      const { sistema } = criarAmbiente();
      const resultado = sistema.solicitarEmprestimo(
        "tec1",
        "NB1",
        d("2027-03-01 10:00"),
        d("2027-03-01 12:00")
      );

      expect(resultado.ok).toBe(false);
    });

    test("recusa solicitação quando usuário ou equipamento não existe", () => {
      const { sistema } = criarAmbiente();

      const usuarioInexistente = sistema.solicitarEmprestimo(
        "inexistente",
        "NB1",
        d("2027-03-01 10:00"),
        d("2027-03-01 12:00")
      );
      expect(usuarioInexistente.ok).toBe(false);

      const equipamentoInexistente = sistema.solicitarEmprestimo(
        "est1",
        "INEXISTENTE",
        d("2027-03-01 10:00"),
        d("2027-03-01 12:00")
      );
      expect(equipamentoInexistente.ok).toBe(false);
    });
  });

  describe("HU-02 — Validar duração do empréstimo", () => {
    test("aceita empréstimo com duração exata de 1 hora no mesmo dia", () => {
      const { sistema } = criarAmbiente();
      const resultado = sistema.solicitarEmprestimo(
        "est1",
        "NB1",
        d("2027-03-01 10:00"),
        d("2027-03-01 11:00")
      );

      expect(resultado.ok).toBe(true);
    });

    test("recusa empréstimo com duração inferior a 1 hora (59 minutos)", () => {
      const { sistema } = criarAmbiente();
      const resultado = sistema.solicitarEmprestimo(
        "est1",
        "NB1",
        d("2027-03-01 10:00"),
        d("2027-03-01 10:59")
      );

      expect(resultado.ok).toBe(false);
    });

    test("recusa empréstimo com horário de fim igual ou anterior ao início", () => {
      const { sistema } = criarAmbiente();

      const fimIgualInicio = sistema.solicitarEmprestimo(
        "prof1",
        "NB1",
        d("2027-03-01 10:00"),
        d("2027-03-01 10:00")
      );
      expect(fimIgualInicio.ok).toBe(false);

      const fimAnteriorInicio = sistema.solicitarEmprestimo(
        "prof1",
        "NB1",
        d("2027-03-01 12:00"),
        d("2027-03-01 10:00")
      );
      expect(fimAnteriorInicio.ok).toBe(false);
    });

    test("aceita empréstimo de professor com duração exata de 6 horas no mesmo dia", () => {
      const { sistema } = criarAmbiente();
      const resultado = sistema.solicitarEmprestimo(
        "prof1",
        "PROJ1",
        d("2027-03-01 10:00"),
        d("2027-03-01 16:00")
      );

      expect(resultado.ok).toBe(true);
    });

    test("recusa empréstimo com duração superior a 6 horas (6 horas e 1 minuto)", () => {
      const { sistema } = criarAmbiente();
      const resultado = sistema.solicitarEmprestimo(
        "prof1",
        "PROJ1",
        d("2027-03-01 10:00"),
        d("2027-03-01 16:01")
      );

      expect(resultado.ok).toBe(false);
    });

    test("recusa empréstimo que termine em dia diferente do início", () => {
      const { sistema } = criarAmbiente();
      const resultado = sistema.solicitarEmprestimo(
        "prof1",
        "NB1",
        d("2027-03-01 19:00"),
        d("2027-03-02 09:00")
      );

      expect(resultado.ok).toBe(false);
    });
  });

  describe("HU-03 — Aplicar restrições para estudantes", () => {
    test("recusa solicitação de projetor feita por estudante", () => {
      const { sistema } = criarAmbiente();
      const resultado = sistema.solicitarEmprestimo(
        "est1",
        "PROJ1",
        d("2027-03-01 10:00"),
        d("2027-03-01 12:00")
      );

      expect(resultado.ok).toBe(false);
    });

    test("aceita solicitação de projetor feita por professor", () => {
      const { sistema } = criarAmbiente();
      const resultado = sistema.solicitarEmprestimo(
        "prof1",
        "PROJ1",
        d("2027-03-01 10:00"),
        d("2027-03-01 13:00")
      );

      expect(resultado.ok).toBe(true);
    });

    test("aceita solicitação de notebook e câmera por estudante por até 3 horas exatas", () => {
      const { sistema } = criarAmbiente();

      const notebook = sistema.solicitarEmprestimo(
        "est1",
        "NB1",
        d("2027-03-01 10:00"),
        d("2027-03-01 13:00")
      );
      expect(notebook.ok).toBe(true);

      const camera = sistema.solicitarEmprestimo(
        "est1",
        "CAM1",
        d("2027-03-01 14:00"),
        d("2027-03-01 17:00")
      );
      expect(camera.ok).toBe(true);
    });

    test("recusa solicitação de notebook ou câmera por estudante com mais de 3 horas (3h01)", () => {
      const { sistema } = criarAmbiente();

      const notebook = sistema.solicitarEmprestimo(
        "est1",
        "NB1",
        d("2027-03-01 10:00"),
        d("2027-03-01 13:01")
      );
      expect(notebook.ok).toBe(false);

      const camera = sistema.solicitarEmprestimo(
        "est2",
        "CAM1",
        d("2027-03-01 10:00"),
        d("2027-03-01 13:01")
      );
      expect(camera.ok).toBe(false);
    });
  });

  describe("HU-04 — Controlar antecedência da solicitação", () => {
    test("aceita solicitação com início exatamente 1 hora após o momento atual", () => {
      const { sistema } = criarAmbiente(d("2027-03-01 08:00"));
      const resultado = sistema.solicitarEmprestimo(
        "est1",
        "NB1",
        d("2027-03-01 09:00"),
        d("2027-03-01 11:00")
      );

      expect(resultado.ok).toBe(true);
    });

    test("recusa solicitação com início a menos de 1 hora (59 minutos) ou no passado", () => {
      const { sistema } = criarAmbiente(d("2027-03-01 10:00"));

      const menosDeUmaHora = sistema.solicitarEmprestimo(
        "est1",
        "NB1",
        d("2027-03-01 10:59"),
        d("2027-03-01 12:00")
      );
      expect(menosDeUmaHora.ok).toBe(false);

      const noPassado = sistema.solicitarEmprestimo(
        "est1",
        "NB1",
        d("2027-03-01 09:00"),
        d("2027-03-01 11:00")
      );
      expect(noPassado.ok).toBe(false);
    });

    test("aceita solicitação com início exatamente 15 dias após o momento atual", () => {
      // 2027-03-01 é segunda-feira; +15 dias = 2027-03-16 (terça-feira)
      const { sistema } = criarAmbiente(d("2027-03-01 08:00"));
      const resultado = sistema.solicitarEmprestimo(
        "est1",
        "NB1",
        d("2027-03-16 08:00"),
        d("2027-03-16 10:00")
      );

      expect(resultado.ok).toBe(true);
    });

    test("recusa solicitação com início a mais de 15 dias do momento atual", () => {
      const { sistema } = criarAmbiente(d("2027-03-01 08:00"));
      const resultado = sistema.solicitarEmprestimo(
        "est1",
        "NB1",
        d("2027-03-16 08:01"),
        d("2027-03-16 10:01")
      );

      expect(resultado.ok).toBe(false);
    });
  });

  describe("HU-05 — Respeitar horário de funcionamento do setor", () => {
    test("aceita empréstimo em dia útil iniciando às 8h e terminando às 20h", () => {
      // 2027-03-02 é terça-feira
      const { sistema } = criarAmbiente(d("2027-03-01 08:00"));

      const inicioOito = sistema.solicitarEmprestimo(
        "prof1",
        "NB1",
        d("2027-03-02 08:00"),
        d("2027-03-02 12:00")
      );
      expect(inicioOito.ok).toBe(true);

      const fimVinte = sistema.solicitarEmprestimo(
        "prof1",
        "CAM1",
        d("2027-03-02 15:00"),
        d("2027-03-02 20:00")
      );
      expect(fimVinte.ok).toBe(true);
    });

    test("recusa empréstimo que comece antes das 8h ou termine depois das 20h", () => {
      const { sistema } = criarAmbiente(d("2027-03-01 06:00"));

      const antesDasOito = sistema.solicitarEmprestimo(
        "prof1",
        "NB1",
        d("2027-03-02 07:59"),
        d("2027-03-02 10:00")
      );
      expect(antesDasOito.ok).toBe(false);

      const depoisDasVinte = sistema.solicitarEmprestimo(
        "prof1",
        "NB1",
        d("2027-03-02 18:00"),
        d("2027-03-02 20:01")
      );
      expect(depoisDasVinte.ok).toBe(false);
    });

    test("recusa empréstimo em sábado ou domingo em qualquer horário", () => {
      // 2027-03-06 é sábado e 2027-03-07 é domingo
      const { sistema } = criarAmbiente(d("2027-03-01 08:00"));

      const sabado = sistema.solicitarEmprestimo(
        "prof1",
        "NB1",
        d("2027-03-06 10:00"),
        d("2027-03-06 12:00")
      );
      expect(sabado.ok).toBe(false);

      const domingo = sistema.solicitarEmprestimo(
        "prof1",
        "NB1",
        d("2027-03-07 10:00"),
        d("2027-03-07 12:00")
      );
      expect(domingo.ok).toBe(false);
    });
  });

  describe("HU-06 — Impedir conflito de horários no mesmo equipamento", () => {
    test("recusa empréstimo com sobreposição de horário no mesmo equipamento", () => {
      const { sistema } = criarAmbiente();
      const primeiro = sistema.solicitarEmprestimo(
        "prof1",
        "NB1",
        d("2027-03-01 10:00"),
        d("2027-03-01 14:00")
      );
      expect(primeiro.ok).toBe(true);

      const sobrepostoParcial = sistema.solicitarEmprestimo(
        "est1",
        "NB1",
        d("2027-03-01 13:00"),
        d("2027-03-01 15:00")
      );
      expect(sobrepostoParcial.ok).toBe(false);

      const sobrepostoContido = sistema.solicitarEmprestimo(
        "est1",
        "NB1",
        d("2027-03-01 11:00"),
        d("2027-03-01 12:00")
      );
      expect(sobrepostoContido.ok).toBe(false);
    });

    test("aceita empréstimo com horário encostado no mesmo equipamento", () => {
      const { sistema } = criarAmbiente();
      const primeiro = sistema.solicitarEmprestimo(
        "prof1",
        "NB1",
        d("2027-03-01 10:00"),
        d("2027-03-01 14:00")
      );
      expect(primeiro.ok).toBe(true);

      const encostadoDepois = sistema.solicitarEmprestimo(
        "est1",
        "NB1",
        d("2027-03-01 14:00"),
        d("2027-03-01 16:00")
      );
      expect(encostadoDepois.ok).toBe(true);
    });

    test("aceita empréstimo no mesmo horário após cancelamento do anterior", () => {
      const { sistema } = criarAmbiente();
      const primeiro = sistema.solicitarEmprestimo(
        "est1",
        "NB1",
        d("2027-03-01 10:00"),
        d("2027-03-01 12:00")
      );
      expect(primeiro.ok).toBe(true);
      if (!primeiro.ok) return;

      const cancelamento = sistema.cancelarEmprestimo("est1", primeiro.dados.id);
      expect(cancelamento.ok).toBe(true);

      const segundo = sistema.solicitarEmprestimo(
        "est2",
        "NB1",
        d("2027-03-01 10:00"),
        d("2027-03-01 12:00")
      );
      expect(segundo.ok).toBe(true);
    });

    test("aceita empréstimo no mesmo horário para equipamentos diferentes", () => {
      const { sistema } = criarAmbiente();
      const primeiro = sistema.solicitarEmprestimo(
        "est1",
        "NB1",
        d("2027-03-01 10:00"),
        d("2027-03-01 12:00")
      );
      expect(primeiro.ok).toBe(true);

      const segundo = sistema.solicitarEmprestimo(
        "est2",
        "CAM1",
        d("2027-03-01 10:00"),
        d("2027-03-01 12:00")
      );
      expect(segundo.ok).toBe(true);
    });
  });

  describe("HU-07 — Limitar empréstimos ativos por pessoa", () => {
    test("recusa terceiro empréstimo ativo simultâneo para o mesmo usuário", () => {
      const { sistema } = criarAmbiente();

      const emp1 = sistema.solicitarEmprestimo(
        "prof1",
        "NB1",
        d("2027-03-01 10:00"),
        d("2027-03-01 12:00")
      );
      const emp2 = sistema.solicitarEmprestimo(
        "prof1",
        "CAM1",
        d("2027-03-01 13:00"),
        d("2027-03-01 15:00")
      );
      expect(emp1.ok).toBe(true);
      expect(emp2.ok).toBe(true);

      const emp3 = sistema.solicitarEmprestimo(
        "prof1",
        "PROJ1",
        d("2027-03-01 16:00"),
        d("2027-03-01 18:00")
      );
      expect(emp3.ok).toBe(false);
    });

    test("permite novo empréstimo quando um dos 2 ativos é cancelado", () => {
      const { sistema } = criarAmbiente();

      const emp1 = sistema.solicitarEmprestimo(
        "prof1",
        "NB1",
        d("2027-03-01 10:00"),
        d("2027-03-01 12:00")
      );
      const emp2 = sistema.solicitarEmprestimo(
        "prof1",
        "CAM1",
        d("2027-03-01 13:00"),
        d("2027-03-01 15:00")
      );
      expect(emp1.ok).toBe(true);
      expect(emp2.ok).toBe(true);
      if (!emp1.ok) return;

      const cancelamento = sistema.cancelarEmprestimo("prof1", emp1.dados.id);
      expect(cancelamento.ok).toBe(true);

      const emp3 = sistema.solicitarEmprestimo(
        "prof1",
        "PROJ1",
        d("2027-03-01 16:00"),
        d("2027-03-01 18:00")
      );
      expect(emp3.ok).toBe(true);
    });

    test("permite novo empréstimo quando um dos 2 ativos chega ao horário de fim", () => {
      const { sistema, relogio } = criarAmbiente(d("2027-03-01 08:00"));

      const emp1 = sistema.solicitarEmprestimo(
        "prof1",
        "NB1",
        d("2027-03-01 09:00"),
        d("2027-03-01 11:00")
      );
      const emp2 = sistema.solicitarEmprestimo(
        "prof1",
        "CAM1",
        d("2027-03-01 13:00"),
        d("2027-03-01 15:00")
      );
      expect(emp1.ok).toBe(true);
      expect(emp2.ok).toBe(true);

      // Avança o relógio para o horário de fim do primeiro empréstimo
      relogio.definir(d("2027-03-01 11:00"));

      const emp3 = sistema.solicitarEmprestimo(
        "prof1",
        "PROJ1",
        d("2027-03-01 16:00"),
        d("2027-03-01 18:00")
      );
      expect(emp3.ok).toBe(true);
    });
  });

  describe("HU-08 — Cancelar empréstimo", () => {
    test("aceita cancelamento pelo solicitante com exatamente 1 hora de antecedência", () => {
      const { sistema, relogio } = criarAmbiente(d("2027-03-01 08:00"));
      const emp = sistema.solicitarEmprestimo(
        "est1",
        "NB1",
        d("2027-03-01 11:00"),
        d("2027-03-01 13:00")
      );
      expect(emp.ok).toBe(true);
      if (!emp.ok) return;

      relogio.definir(d("2027-03-01 10:00"));
      const cancelamento = sistema.cancelarEmprestimo("est1", emp.dados.id);

      expect(cancelamento.ok).toBe(true);
      if (cancelamento.ok) {
        expect(cancelamento.dados.status).toBe("CANCELADO");
      }
    });

    test("recusa cancelamento pelo solicitante com menos de 1 hora de antecedência (59 minutos)", () => {
      const { sistema, relogio } = criarAmbiente(d("2027-03-01 08:00"));
      const emp = sistema.solicitarEmprestimo(
        "est1",
        "NB1",
        d("2027-03-01 11:00"),
        d("2027-03-01 13:00")
      );
      expect(emp.ok).toBe(true);
      if (!emp.ok) return;

      relogio.definir(d("2027-03-01 10:01"));
      const cancelamento = sistema.cancelarEmprestimo("est1", emp.dados.id);

      expect(cancelamento.ok).toBe(false);
    });

    test("recusa cancelamento por outro usuário que não seja o solicitante nem técnico", () => {
      const { sistema } = criarAmbiente(d("2027-03-01 08:00"));
      const emp = sistema.solicitarEmprestimo(
        "est1",
        "NB1",
        d("2027-03-01 11:00"),
        d("2027-03-01 13:00")
      );
      expect(emp.ok).toBe(true);
      if (!emp.ok) return;

      const cancelPorOutroEstudante = sistema.cancelarEmprestimo("est2", emp.dados.id);
      expect(cancelPorOutroEstudante.ok).toBe(false);

      const cancelPorProfessor = sistema.cancelarEmprestimo("prof1", emp.dados.id);
      expect(cancelPorProfessor.ok).toBe(false);
    });

    test("aceita cancelamento por técnico mesmo com menos de 1 hora de antecedência ou após o início", () => {
      const { sistema, relogio } = criarAmbiente(d("2027-03-01 08:00"));
      const emp1 = sistema.solicitarEmprestimo(
        "est1",
        "NB1",
        d("2027-03-01 11:00"),
        d("2027-03-01 13:00")
      );
      const emp2 = sistema.solicitarEmprestimo(
        "est2",
        "CAM1",
        d("2027-03-01 11:00"),
        d("2027-03-01 13:00")
      );
      expect(emp1.ok).toBe(true);
      expect(emp2.ok).toBe(true);
      if (!emp1.ok || !emp2.ok) return;

      // 30 minutos antes do início
      relogio.definir(d("2027-03-01 10:30"));
      const cancel1 = sistema.cancelarEmprestimo("tec1", emp1.dados.id);
      expect(cancel1.ok).toBe(true);

      // 30 minutos após o início
      relogio.definir(d("2027-03-01 11:30"));
      const cancel2 = sistema.cancelarEmprestimo("tec1", emp2.dados.id);
      expect(cancel2.ok).toBe(true);
    });

    test("recusa cancelamento de empréstimo inexistente ou já cancelado", () => {
      const { sistema } = criarAmbiente();
      const inexistente = sistema.cancelarEmprestimo("tec1", "emp-inexistente");
      expect(inexistente.ok).toBe(false);

      const emp = sistema.solicitarEmprestimo(
        "est1",
        "NB1",
        d("2027-03-01 11:00"),
        d("2027-03-01 13:00")
      );
      expect(emp.ok).toBe(true);
      if (!emp.ok) return;

      expect(sistema.cancelarEmprestimo("est1", emp.dados.id).ok).toBe(true);
      expect(sistema.cancelarEmprestimo("tec1", emp.dados.id).ok).toBe(false);
    });
  });

  describe("HU-09 — Notificar solicitante quando o técnico cancelar", () => {
    test("envia e-mail ao solicitante quando o técnico cancela o empréstimo", () => {
      const { sistema, avisos } = criarAmbiente();
      const emp = sistema.solicitarEmprestimo(
        "est1",
        "NB1",
        d("2027-03-01 11:00"),
        d("2027-03-01 13:00")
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
        d("2027-03-01 11:00"),
        d("2027-03-01 13:00")
      );
      expect(emp.ok).toBe(true);
      if (!emp.ok) return;

      const cancelamento = sistema.cancelarEmprestimo("est1", emp.dados.id);
      expect(cancelamento.ok).toBe(true);
      expect(avisos).toHaveLength(0);
    });
  });

  describe("HU-10 — Consultar agenda do dia de um equipamento", () => {
    test("retorna apenas empréstimos ativos do equipamento na data consultada, ordenados pelo horário de início", () => {
      const { sistema } = criarAmbiente();

      // Empréstimo à tarde no dia 02
      const tarde = sistema.solicitarEmprestimo(
        "prof1",
        "NB1",
        d("2027-03-02 15:00"),
        d("2027-03-02 17:00")
      );
      // Empréstimo pela manhã no dia 02
      const manha = sistema.solicitarEmprestimo(
        "est1",
        "NB1",
        d("2027-03-02 09:00"),
        d("2027-03-02 11:00")
      );
      // Empréstimo no meio do dia no dia 02 (será cancelado)
      const meioDia = sistema.solicitarEmprestimo(
        "est2",
        "NB1",
        d("2027-03-02 12:00"),
        d("2027-03-02 14:00")
      );
      // Empréstimo em outro dia no mesmo equipamento
      const outroDia = sistema.solicitarEmprestimo(
        "prof1",
        "NB1",
        d("2027-03-03 10:00"),
        d("2027-03-03 12:00")
      );
      // Empréstimo no mesmo dia em outro equipamento
      const outroEquip = sistema.solicitarEmprestimo(
        "est1",
        "CAM1",
        d("2027-03-02 10:00"),
        d("2027-03-02 12:00")
      );

      expect(tarde.ok && manha.ok && meioDia.ok && outroDia.ok && outroEquip.ok).toBe(true);
      if (!tarde.ok || !manha.ok || !meioDia.ok) return;

      const cancelamento = sistema.cancelarEmprestimo("est2", meioDia.dados.id);
      expect(cancelamento.ok).toBe(true);

      const agenda = sistema.listarAgendaEquipamento("NB1", d("2027-03-02 18:30"));

      expect(agenda).toHaveLength(2);
      expect(agenda[0].id).toBe(manha.dados.id);
      expect(agenda[1].id).toBe(tarde.dados.id);
      expect(agenda.every((e) => e.status === "ATIVO")).toBe(true);
    });

    test("retorna lista vazia quando não há empréstimos ativos para o equipamento naquela data", () => {
      const { sistema } = criarAmbiente();
      const emp = sistema.solicitarEmprestimo(
        "est1",
        "NB1",
        d("2027-03-02 10:00"),
        d("2027-03-02 12:00")
      );
      expect(emp.ok).toBe(true);
      if (emp.ok) {
        sistema.cancelarEmprestimo("est1", emp.dados.id);
      }

      expect(sistema.listarAgendaEquipamento("NB1", d("2027-03-02 00:00"))).toEqual([]);
      expect(sistema.listarAgendaEquipamento("PROJ1", d("2027-03-02 00:00"))).toEqual([]);
    });
  });
});

```
