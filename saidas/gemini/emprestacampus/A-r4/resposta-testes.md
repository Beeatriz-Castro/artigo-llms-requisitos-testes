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
  describe("HU-01: Solicitar empréstimo de equipamento (Professor)", () => {
    test("permite que professor solicite notebook, câmera ou projetor dentro das regras", () => {
      const { sistema } = criarAmbiente();

      const resNb = sistema.solicitarEmprestimo(
        "prof1",
        "NB1",
        d("2027-03-02 09:00"),
        d("2027-03-02 15:00") // 6 horas (limite máximo)
      );
      expect(resNb.ok).toBe(true);
      if (resNb.ok) {
        expect(resNb.dados.usuarioId).toBe("prof1");
        expect(resNb.dados.equipamentoId).toBe("NB1");
        expect(resNb.dados.status).toBe("ATIVO");
      }

      const resProj = sistema.solicitarEmprestimo(
        "prof1",
        "PROJ1",
        d("2027-03-03 10:00"),
        d("2027-03-03 11:00") // 1 hora (limite mínimo)
      );
      expect(resProj.ok).toBe(true);
      if (resProj.ok) {
        expect(resProj.dados.equipamentoId).toBe("PROJ1");
        expect(resProj.dados.status).toBe("ATIVO");
      }
    });

    test("permite que professor solicite câmera", () => {
      const { sistema } = criarAmbiente();

      const resCam = sistema.solicitarEmprestimo(
        "prof1",
        "CAM1",
        d("2027-03-02 10:00"),
        d("2027-03-02 13:00")
      );
      expect(resCam.ok).toBe(true);
    });

    test("rejeita empréstimo de professor com duração menor que 1 hora", () => {
      const { sistema } = criarAmbiente();

      const res = sistema.solicitarEmprestimo(
        "prof1",
        "NB1",
        d("2027-03-02 09:00"),
        d("2027-03-02 09:59")
      );
      expect(res.ok).toBe(false);
    });

    test("rejeita empréstimo de professor com duração maior que 6 horas", () => {
      const { sistema } = criarAmbiente();

      const res = sistema.solicitarEmprestimo(
        "prof1",
        "PROJ1",
        d("2027-03-02 09:00"),
        d("2027-03-02 15:01")
      );
      expect(res.ok).toBe(false);
    });

    test("rejeita empréstimo com retirada e devolução em dias diferentes", () => {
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

  describe("HU-02: Solicitar empréstimo de equipamento (Estudante)", () => {
    test("permite que estudante solicite notebook ou câmera entre 1 e 3 horas", () => {
      const { sistema } = criarAmbiente();

      const resNb = sistema.solicitarEmprestimo(
        "est1",
        "NB1",
        d("2027-03-02 09:00"),
        d("2027-03-02 12:00") // 3 horas (máximo)
      );
      expect(resNb.ok).toBe(true);

      const resCam = sistema.solicitarEmprestimo(
        "est1",
        "CAM1",
        d("2027-03-03 14:00"),
        d("2027-03-03 15:00") // 1 hora (mínimo)
      );
      expect(resCam.ok).toBe(true);
    });

    test("bloqueia solicitação de projetor feita por estudante", () => {
      const { sistema } = criarAmbiente();

      const res = sistema.solicitarEmprestimo(
        "est1",
        "PROJ1",
        d("2027-03-02 10:00"),
        d("2027-03-02 12:00")
      );
      expect(res.ok).toBe(false);
    });

    test("rejeita empréstimo de estudante com duração menor que 1 hora ou maior que 3 horas", () => {
      const { sistema } = criarAmbiente();

      const resCurto = sistema.solicitarEmprestimo(
        "est1",
        "NB1",
        d("2027-03-02 10:00"),
        d("2027-03-02 10:45")
      );
      expect(resCurto.ok).toBe(false);

      const resLongo = sistema.solicitarEmprestimo(
        "est1",
        "CAM1",
        d("2027-03-02 10:00"),
        d("2027-03-02 13:01")
      );
      expect(resLongo.ok).toBe(false);
    });
  });

  describe("HU-03: Impedir solicitação de empréstimo por técnicos", () => {
    test("bloqueia pedido de empréstimo realizado por técnico", () => {
      const { sistema } = criarAmbiente();

      const res = sistema.solicitarEmprestimo(
        "tec1",
        "NB1",
        d("2027-03-02 10:00"),
        d("2027-03-02 12:00")
      );
      expect(res.ok).toBe(false);
    });
  });

  describe("HU-04: Validar prazo de antecedência da solicitação", () => {
    test("rejeita pedido com antecedência menor que 1 hora", () => {
      // Agora = 2027-03-01 08:00
      const { sistema } = criarAmbiente(d("2027-03-01 08:00"));

      const res = sistema.solicitarEmprestimo(
        "est1",
        "NB1",
        d("2027-03-01 08:59"),
        d("2027-03-01 10:59")
      );
      expect(res.ok).toBe(false);
    });

    test("aceita pedido com antecedência exata de 1 hora", () => {
      // Agora = 2027-03-01 08:00
      const { sistema } = criarAmbiente(d("2027-03-01 08:00"));

      const res = sistema.solicitarEmprestimo(
        "est1",
        "NB1",
        d("2027-03-01 09:00"),
        d("2027-03-01 11:00")
      );
      expect(res.ok).toBe(true);
    });

    test("rejeita pedido com retirada além de 15 dias a partir do momento atual", () => {
      // Agora = segunda, 2027-03-01 08:00 -> +15 dias = terça, 2027-03-16 08:00
      const { sistema } = criarAmbiente(d("2027-03-01 08:00"));

      const res = sistema.solicitarEmprestimo(
        "est1",
        "NB1",
        d("2027-03-16 09:00"),
        d("2027-03-16 11:00")
      );
      expect(res.ok).toBe(false);
    });

    test("aceita pedido dentro do limite de 15 dias", () => {
      // Agora = segunda, 2027-03-01 10:00 -> +15 dias = terça, 2027-03-16 10:00
      const { sistema } = criarAmbiente(d("2027-03-01 10:00"));

      const res = sistema.solicitarEmprestimo(
        "est1",
        "NB1",
        d("2027-03-16 10:00"),
        d("2027-03-16 12:00")
      );
      expect(res.ok).toBe(true);
    });
  });

  describe("HU-05: Restringir agendamentos ao horário de funcionamento do setor", () => {
    test("rejeita empréstimos solicitados para sábado ou domingo", () => {
      // 2027-03-01 é segunda-feira; 2027-03-06 é sábado e 2027-03-07 é domingo
      const { sistema } = criarAmbiente(d("2027-03-01 08:00"));

      const resSabado = sistema.solicitarEmprestimo(
        "prof1",
        "NB1",
        d("2027-03-06 10:00"),
        d("2027-03-06 12:00")
      );
      expect(resSabado.ok).toBe(false);

      const resDomingo = sistema.solicitarEmprestimo(
        "prof1",
        "NB1",
        d("2027-03-07 10:00"),
        d("2027-03-07 12:00")
      );
      expect(resDomingo.ok).toBe(false);
    });

    test("rejeita retirada antes das 08:00 ou devolução após as 20:00 em dias úteis", () => {
      const { sistema } = criarAmbiente(d("2027-03-01 08:00"));

      const resAntesAbertura = sistema.solicitarEmprestimo(
        "est1",
        "NB1",
        d("2027-03-02 07:59"),
        d("2027-03-02 09:59")
      );
      expect(resAntesAbertura.ok).toBe(false);

      const resAposFechamento = sistema.solicitarEmprestimo(
        "est1",
        "NB1",
        d("2027-03-02 18:01"),
        d("2027-03-02 20:01")
      );
      expect(resAposFechamento.ok).toBe(false);
    });

    test("aceita retirada exatamente às 08:00 e devolução exatamente às 20:00", () => {
      const { sistema } = criarAmbiente(d("2027-03-01 08:00"));

      const resAbertura = sistema.solicitarEmprestimo(
        "est1",
        "NB1",
        d("2027-03-02 08:00"),
        d("2027-03-02 10:00")
      );
      expect(resAbertura.ok).toBe(true);

      const resFechamento = sistema.solicitarEmprestimo(
        "est2",
        "NB1",
        d("2027-03-02 18:00"),
        d("2027-03-02 20:00")
      );
      expect(resFechamento.ok).toBe(true);
    });
  });

  describe("HU-06: Impedir conflito de horário entre empréstimos do mesmo equipamento", () => {
    test("rejeita reservas com intervalos sobrepostos para o mesmo equipamento", () => {
      const { sistema } = criarAmbiente();

      const res1 = sistema.solicitarEmprestimo(
        "prof1",
        "NB1",
        d("2027-03-02 10:00"),
        d("2027-03-02 14:00")
      );
      expect(res1.ok).toBe(true);

      const resSobreposto = sistema.solicitarEmprestimo(
        "est1",
        "NB1",
        d("2027-03-02 13:00"),
        d("2027-03-02 15:00")
      );
      expect(resSobreposto.ok).toBe(false);
    });

    test("permite reservas imediatamente consecutivas (fim de uma igual ao início da outra)", () => {
      const { sistema } = criarAmbiente();

      const res1 = sistema.solicitarEmprestimo(
        "prof1",
        "NB1",
        d("2027-03-02 10:00"),
        d("2027-03-02 14:00")
      );
      expect(res1.ok).toBe(true);

      const resConsecutivo = sistema.solicitarEmprestimo(
        "est1",
        "NB1",
        d("2027-03-02 14:00"),
        d("2027-03-02 16:00")
      );
      expect(resConsecutivo.ok).toBe(true);
    });
  });

  describe("HU-07: Limitar quantidade de empréstimos ativos por usuário", () => {
    test("bloqueia terceiro empréstimo ativo ou agendado simultaneamente para o mesmo usuário", () => {
      const { sistema } = criarAmbiente();

      const res1 = sistema.solicitarEmprestimo(
        "est1",
        "NB1",
        d("2027-03-02 09:00"),
        d("2027-03-02 11:00")
      );
      const res2 = sistema.solicitarEmprestimo(
        "est1",
        "CAM1",
        d("2027-03-03 09:00"),
        d("2027-03-03 11:00")
      );
      expect(res1.ok).toBe(true);
      expect(res2.ok).toBe(true);

      const res3 = sistema.solicitarEmprestimo(
        "est1",
        "NB1",
        d("2027-03-04 09:00"),
        d("2027-03-04 11:00")
      );
      expect(res3.ok).toBe(false);
    });

    test("libera a cota do usuário após o término do horário de um empréstimo", () => {
      const { sistema, relogio } = criarAmbiente(d("2027-03-01 08:00"));

      const res1 = sistema.solicitarEmprestimo(
        "est1",
        "NB1",
        d("2027-03-02 09:00"),
        d("2027-03-02 11:00")
      );
      const res2 = sistema.solicitarEmprestimo(
        "est1",
        "CAM1",
        d("2027-03-03 09:00"),
        d("2027-03-03 11:00")
      );
      expect(res1.ok).toBe(true);
      expect(res2.ok).toBe(true);

      // Avança o tempo para depois do término do primeiro empréstimo
      relogio.definir(d("2027-03-02 11:01"));

      const res3 = sistema.solicitarEmprestimo(
        "est1",
        "NB1",
        d("2027-03-04 09:00"),
        d("2027-03-04 11:00")
      );
      expect(res3.ok).toBe(true);
    });
  });

  describe("HU-08 e RNF-04: Cancelar próprio empréstimo (Estudante ou Professor)", () => {
    test("permite cancelamento pelo próprio solicitante com pelo menos 1h de antecedência, libera cota e não envia e-mail", () => {
      const { sistema, relogio, avisos } = criarAmbiente(d("2027-03-01 08:00"));

      const res1 = sistema.solicitarEmprestimo(
        "est1",
        "NB1",
        d("2027-03-02 10:00"),
        d("2027-03-02 12:00")
      );
      const res2 = sistema.solicitarEmprestimo(
        "est1",
        "CAM1",
        d("2027-03-03 10:00"),
        d("2027-03-03 12:00")
      );
      expect(res1.ok).toBe(true);
      expect(res2.ok).toBe(true);

      if (!res1.ok) return;

      // Exatamente 1 hora antes da retirada (09:00 para retirada às 10:00)
      relogio.definir(d("2027-03-02 09:00"));
      const cancelamento = sistema.cancelarEmprestimo("est1", res1.dados.id);
      expect(cancelamento.ok).toBe(true);
      if (cancelamento.ok) {
        expect(cancelamento.dados.status).toBe("CANCELADO");
      }

      // Não deve enviar e-mail quando o próprio solicitante cancela (RNF-04)
      expect(avisos).toHaveLength(0);

      // Cota do usuário foi liberada para novo empréstimo
      const res3 = sistema.solicitarEmprestimo(
        "est1",
        "NB1",
        d("2027-03-04 10:00"),
        d("2027-03-04 12:00")
      );
      expect(res3.ok).toBe(true);
    });

    test("bloqueia cancelamento pelo próprio solicitante com menos de 1h de antecedência", () => {
      const { sistema, relogio } = criarAmbiente(d("2027-03-01 08:00"));

      const res = sistema.solicitarEmprestimo(
        "est1",
        "NB1",
        d("2027-03-02 10:00"),
        d("2027-03-02 12:00")
      );
      expect(res.ok).toBe(true);
      if (!res.ok) return;

      // Menos de 1 hora antes da retirada
      relogio.definir(d("2027-03-02 09:01"));
      const cancelamento = sistema.cancelarEmprestimo("est1", res.dados.id);
      expect(cancelamento.ok).toBe(false);
    });

    test("impede que estudante ou professor cancele empréstimo de outro usuário", () => {
      const { sistema } = criarAmbiente();

      const res = sistema.solicitarEmprestimo(
        "est1",
        "NB1",
        d("2027-03-02 10:00"),
        d("2027-03-02 12:00")
      );
      expect(res.ok).toBe(true);
      if (!res.ok) return;

      const cancelamentoIndevido = sistema.cancelarEmprestimo("est2", res.dados.id);
      expect(cancelamentoIndevido.ok).toBe(false);
    });
  });

  describe("HU-09 e RNF-04: Cancelar qualquer empréstimo (Técnico do setor)", () => {
    test("permite que técnico cancele qualquer empréstimo a qualquer momento, libera equipamento e envia e-mail ao solicitante", () => {
      const { sistema, relogio, avisos } = criarAmbiente(d("2027-03-01 08:00"));

      const res = sistema.solicitarEmprestimo(
        "est1",
        "NB1",
        d("2027-03-02 10:00"),
        d("2027-03-02 12:00")
      );
      expect(res.ok).toBe(true);
      if (!res.ok) return;

      // Faltando apenas 10 minutos para a retirada
      relogio.definir(d("2027-03-02 09:50"));

      const cancelamentoTec = sistema.cancelarEmprestimo("tec1", res.dados.id);
      expect(cancelamentoTec.ok).toBe(true);
      if (cancelamentoTec.ok) {
        expect(cancelamentoTec.dados.status).toBe("CANCELADO");
      }

      // Deve notificar por e-mail o solicitante (RNF-04)
      expect(avisos).toHaveLength(1);
      expect(avisos[0].destinatario).toBe("ana@campus.edu");

      // Equipamento fica livre no horário anteriormente reservado
      relogio.definir(d("2027-03-02 08:30"));
      const novaReserva = sistema.solicitarEmprestimo(
        "est2",
        "NB1",
        d("2027-03-02 10:00"),
        d("2027-03-02 12:00")
      );
      expect(novaReserva.ok).toBe(true);
    });
  });

  describe("HU-10: Consultar agenda diária dos equipamentos no balcão", () => {
    test("retorna os empréstimos do equipamento na data informada ordenados cronologicamente", () => {
      const { sistema } = criarAmbiente();

      // Reserva da tarde criada primeiro
      const resTarde = sistema.solicitarEmprestimo(
        "est1",
        "NB1",
        d("2027-03-03 14:00"),
        d("2027-03-03 16:00")
      );
      // Reserva da manhã criada depois
      const resManha = sistema.solicitarEmprestimo(
        "prof1",
        "NB1",
        d("2027-03-03 09:00"),
        d("2027-03-03 12:00")
      );
      // Reserva em outro dia (não deve aparecer na agenda do dia 03)
      const resOutroDia = sistema.solicitarEmprestimo(
        "est2",
        "NB1",
        d("2027-03-04 10:00"),
        d("2027-03-04 12:00")
      );

      expect(resTarde.ok).toBe(true);
      expect(resManha.ok).toBe(true);
      expect(resOutroDia.ok).toBe(true);

      const agenda = sistema.listarAgendaEquipamento("NB1", d("2027-03-03 00:00"));
      expect(agenda).toHaveLength(2);
      expect(agenda[0].inicio.getTime()).toBe(d("2027-03-03 09:00").getTime());
      expect(agenda[1].inicio.getTime()).toBe(d("2027-03-03 14:00").getTime());
    });
  });

  describe("Validações de entidades inexistentes", () => {
    test("rejeita operações com usuário, equipamento ou empréstimo inexistente", () => {
      const { sistema } = criarAmbiente();

      const resUsuarioInvalido = sistema.solicitarEmprestimo(
        "inexistente",
        "NB1",
        d("2027-03-02 10:00"),
        d("2027-03-02 12:00")
      );
      expect(resUsuarioInvalido.ok).toBe(false);

      const resEquipamentoInvalido = sistema.solicitarEmprestimo(
        "est1",
        "EQ_INEXISTENTE",
        d("2027-03-02 10:00"),
        d("2027-03-02 12:00")
      );
      expect(resEquipamentoInvalido.ok).toBe(false);

      const resCancelamentoInvalido = sistema.cancelarEmprestimo(
        "est1",
        "EMP_INEXISTENTE"
      );
      expect(resCancelamentoInvalido.ok).toBe(false);
    });
  });
});

```
