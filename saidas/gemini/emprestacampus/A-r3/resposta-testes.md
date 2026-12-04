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
// Escreva seus testes abaixo.
// - Cada teste deve verificar um requisito ou critério que você escreveu na Tarefa 1.
// - Verifique sucesso ou falha pelo campo "ok":
//     expect(resultado.ok).toBe(true);   ou   expect(resultado.ok).toBe(false);
// - Não teste o texto das mensagens de erro (ele não é padronizado).
// ---------------------------------------------------------------------------

describe("EmprestaCampus", () => {
  describe("HU-01 e HU-02 — Solicitação de empréstimo e restrição por perfil", () => {
    test("permite que estudante solicite notebook e câmera", () => {
      const { sistema } = criarAmbiente();

      const resNb = sistema.solicitarEmprestimo(
        "est1",
        "NB1",
        d("2027-03-01 10:00"),
        d("2027-03-01 12:00")
      );
      expect(resNb.ok).toBe(true);
      if (resNb.ok) {
        expect(resNb.dados.usuarioId).toBe("est1");
        expect(resNb.dados.equipamentoId).toBe("NB1");
        expect(resNb.dados.status).toBe("ATIVO");
      }

      const resCam = sistema.solicitarEmprestimo(
        "est1",
        "CAM1",
        d("2027-03-02 10:00"),
        d("2027-03-02 12:00")
      );
      expect(resCam.ok).toBe(true);
    });

    test("impede que estudante solicite projetor", () => {
      const { sistema } = criarAmbiente();

      const res = sistema.solicitarEmprestimo(
        "est1",
        "PROJ1",
        d("2027-03-01 10:00"),
        d("2027-03-01 12:00")
      );
      expect(res.ok).toBe(false);
    });

    test("permite que professor solicite notebook, câmera e projetor", () => {
      const { sistema } = criarAmbiente();

      const resProj = sistema.solicitarEmprestimo(
        "prof1",
        "PROJ1",
        d("2027-03-01 10:00"),
        d("2027-03-01 12:00")
      );
      expect(resProj.ok).toBe(true);

      const resNb = sistema.solicitarEmprestimo(
        "prof1",
        "NB1",
        d("2027-03-02 10:00"),
        d("2027-03-02 12:00")
      );
      expect(resNb.ok).toBe(true);
    });

    test("bloqueia solicitação de empréstimo feita por técnico", () => {
      const { sistema } = criarAmbiente();

      const res = sistema.solicitarEmprestimo(
        "tec1",
        "NB1",
        d("2027-03-01 10:00"),
        d("2027-03-01 12:00")
      );
      expect(res.ok).toBe(false);
    });

    test("rejeita solicitação para usuário ou equipamento inexistente", () => {
      const { sistema } = criarAmbiente();

      const resUsuario = sistema.solicitarEmprestimo(
        "inexistente",
        "NB1",
        d("2027-03-01 10:00"),
        d("2027-03-01 12:00")
      );
      expect(resUsuario.ok).toBe(false);

      const resEquipamento = sistema.solicitarEmprestimo(
        "est1",
        "INEXISTENTE",
        d("2027-03-01 10:00"),
        d("2027-03-01 12:00")
      );
      expect(resEquipamento.ok).toBe(false);
    });
  });

  describe("HU-03 — Duração mínima, máxima e mesmo dia", () => {
    test("rejeita empréstimo com duração menor que 1 hora ou com fim anterior/igual ao início", () => {
      const { sistema } = criarAmbiente();

      const resCurto = sistema.solicitarEmprestimo(
        "est1",
        "NB1",
        d("2027-03-01 10:00"),
        d("2027-03-01 10:59")
      );
      expect(resCurto.ok).toBe(false);

      const resZero = sistema.solicitarEmprestimo(
        "prof1",
        "NB1",
        d("2027-03-01 10:00"),
        d("2027-03-01 10:00")
      );
      expect(resZero.ok).toBe(false);

      const resInvertido = sistema.solicitarEmprestimo(
        "prof1",
        "NB1",
        d("2027-03-01 12:00"),
        d("2027-03-01 10:00")
      );
      expect(resInvertido.ok).toBe(false);
    });

    test("rejeita empréstimo que cruza para outro dia", () => {
      const { sistema } = criarAmbiente();

      const res = sistema.solicitarEmprestimo(
        "prof1",
        "NB1",
        d("2027-03-01 18:00"),
        d("2027-03-02 09:00")
      );
      expect(res.ok).toBe(false);
    });

    test("aceita duração entre 1h e 3h para estudante e rejeita acima de 3h", () => {
      const { sistema } = criarAmbiente();

      const resMin = sistema.solicitarEmprestimo(
        "est1",
        "NB1",
        d("2027-03-01 10:00"),
        d("2027-03-01 11:00")
      );
      expect(resMin.ok).toBe(true);

      const resMax = sistema.solicitarEmprestimo(
        "est1",
        "CAM1",
        d("2027-03-01 10:00"),
        d("2027-03-01 13:00")
      );
      expect(resMax.ok).toBe(true);

      const resExcedido = sistema.solicitarEmprestimo(
        "est2",
        "NB1",
        d("2027-03-02 10:00"),
        d("2027-03-02 13:01")
      );
      expect(resExcedido.ok).toBe(false);
    });

    test("aceita duração entre 1h e 6h para professor e rejeita acima de 6h", () => {
      const { sistema } = criarAmbiente();

      const resMax = sistema.solicitarEmprestimo(
        "prof1",
        "PROJ1",
        d("2027-03-01 10:00"),
        d("2027-03-01 16:00")
      );
      expect(resMax.ok).toBe(true);

      const resExcedido = sistema.solicitarEmprestimo(
        "prof1",
        "NB1",
        d("2027-03-02 10:00"),
        d("2027-03-02 16:01")
      );
      expect(resExcedido.ok).toBe(false);
    });
  });

  describe("HU-04 — Antecedência mínima e máxima", () => {
    test("recusa pedido com menos de 1 hora de antecedência", () => {
      const { sistema } = criarAmbiente(d("2027-03-01 08:00"));

      const res = sistema.solicitarEmprestimo(
        "est1",
        "NB1",
        d("2027-03-01 08:59"),
        d("2027-03-01 10:00")
      );
      expect(res.ok).toBe(false);
    });

    test("aceita pedido com exatamente 1 hora de antecedência", () => {
      const { sistema } = criarAmbiente(d("2027-03-01 08:00"));

      const res = sistema.solicitarEmprestimo(
        "est1",
        "NB1",
        d("2027-03-01 09:00"),
        d("2027-03-01 10:00")
      );
      expect(res.ok).toBe(true);
    });

    test("recusa pedido com antecedência superior a 15 dias e aceita dentro de 15 dias", () => {
      const { sistema } = criarAmbiente(d("2027-03-01 08:00"));

      // 16 de março de 2027 é terça-feira (exatamente 15 dias depois às 08:00)
      const resLimite = sistema.solicitarEmprestimo(
        "est1",
        "NB1",
        d("2027-03-16 08:00"),
        d("2027-03-16 10:00")
      );
      expect(resLimite.ok).toBe(true);

      // Ultrapassa 15 dias
      const resExcedido = sistema.solicitarEmprestimo(
        "est2",
        "CAM1",
        d("2027-03-16 08:01"),
        d("2027-03-16 10:01")
      );
      expect(resExcedido.ok).toBe(false);
    });
  });

  describe("HU-05 — Horário de funcionamento do setor", () => {
    test("recusa empréstimos aos sábados e domingos", () => {
      const { sistema } = criarAmbiente(d("2027-03-01 08:00"));

      // 2027-03-06 é sábado; 2027-03-07 é domingo
      const resSabado = sistema.solicitarEmprestimo(
        "est1",
        "NB1",
        d("2027-03-06 10:00"),
        d("2027-03-06 12:00")
      );
      expect(resSabado.ok).toBe(false);

      const resDomingo = sistema.solicitarEmprestimo(
        "prof1",
        "PROJ1",
        d("2027-03-07 10:00"),
        d("2027-03-07 12:00")
      );
      expect(resDomingo.ok).toBe(false);
    });

    test("recusa retirada antes das 08h00 ou devolução após as 20h00", () => {
      const { sistema } = criarAmbiente(d("2027-03-01 06:00"));

      const resAntesAbre = sistema.solicitarEmprestimo(
        "est1",
        "NB1",
        d("2027-03-01 07:59"),
        d("2027-03-01 09:00")
      );
      expect(resAntesAbre.ok).toBe(false);

      const resDepoisFecha = sistema.solicitarEmprestimo(
        "est1",
        "NB1",
        d("2027-03-01 18:30"),
        d("2027-03-01 20:01")
      );
      expect(resDepoisFecha.ok).toBe(false);
    });

    test("aceita retirada às 08h00 e devolução às 20h00 em dias úteis", () => {
      const { sistema } = criarAmbiente(d("2027-03-01 06:30"));

      // 2027-03-05 é sexta-feira
      const resInicioDia = sistema.solicitarEmprestimo(
        "est1",
        "NB1",
        d("2027-03-05 08:00"),
        d("2027-03-05 10:00")
      );
      expect(resInicioDia.ok).toBe(true);

      const resFimDia = sistema.solicitarEmprestimo(
        "est2",
        "CAM1",
        d("2027-03-05 18:00"),
        d("2027-03-05 20:00")
      );
      expect(resFimDia.ok).toBe(true);
    });
  });

  describe("HU-06 — Conflito de horário para o mesmo equipamento", () => {
    test("bloqueia reservas sobrepostas e permite reservas consecutivas", () => {
      const { sistema } = criarAmbiente(d("2027-03-01 08:00"));

      const res1 = sistema.solicitarEmprestimo(
        "est1",
        "NB1",
        d("2027-03-01 10:00"),
        d("2027-03-01 14:00")
      );
      expect(res1.ok).toBe(true);

      // Sobreposição parcial
      const resConflito = sistema.solicitarEmprestimo(
        "est2",
        "NB1",
        d("2027-03-01 12:00"),
        d("2027-03-01 15:00")
      );
      expect(resConflito.ok).toBe(false);

      // Reserva consecutiva iniciando exatamente no horário de devolução (14:00)
      const resConsecutivo = sistema.solicitarEmprestimo(
        "est2",
        "NB1",
        d("2027-03-01 14:00"),
        d("2027-03-01 16:00")
      );
      expect(resConsecutivo.ok).toBe(true);
    });
  });

  describe("HU-07 — Limite de empréstimos ativos por usuário", () => {
    test("limita solicitante a no máximo 2 empréstimos ativos simultâneos e libera cota ao cancelar ou concluir", () => {
      const { sistema, relogio } = criarAmbiente(d("2027-03-01 08:00"));

      const emp1 = sistema.solicitarEmprestimo(
        "est1",
        "NB1",
        d("2027-03-01 10:00"),
        d("2027-03-01 11:00")
      );
      const emp2 = sistema.solicitarEmprestimo(
        "est1",
        "CAM1",
        d("2027-03-02 10:00"),
        d("2027-03-02 11:00")
      );
      expect(emp1.ok).toBe(true);
      expect(emp2.ok).toBe(true);

      // Terceiro empréstimo ativo deve ser recusado
      const emp3Bloqueado = sistema.solicitarEmprestimo(
        "est1",
        "NB1",
        d("2027-03-03 10:00"),
        d("2027-03-03 11:00")
      );
      expect(emp3Bloqueado.ok).toBe(false);

      // Ao cancelar um empréstimo, libera a cota para um novo pedido
      if (emp2.ok) {
        const cancelamento = sistema.cancelarEmprestimo("est1", emp2.dados.id);
        expect(cancelamento.ok).toBe(true);
      }

      const emp3Liberado = sistema.solicitarEmprestimo(
        "est1",
        "NB1",
        d("2027-03-03 10:00"),
        d("2027-03-03 11:00")
      );
      expect(emp3Liberado.ok).toBe(true);

      // Após passar o horário de fim do emp1 (01/03 11:00), o emp1 já foi finalizado
      relogio.definir(d("2027-03-01 11:05"));

      const emp4AposConclusao = sistema.solicitarEmprestimo(
        "est1",
        "CAM1",
        d("2027-03-04 10:00"),
        d("2027-03-04 11:00")
      );
      expect(emp4AposConclusao.ok).toBe(true);
    });
  });

  describe("HU-08 e HU-09 — Cancelamento de empréstimo e notificação", () => {
    test("permite solicitante cancelar com pelo menos 1h de antecedência sem enviar e-mail e libera o equipamento", () => {
      const { sistema, relogio, avisos } = criarAmbiente(d("2027-03-01 08:00"));

      const res = sistema.solicitarEmprestimo(
        "est1",
        "NB1",
        d("2027-03-01 12:00"),
        d("2027-03-01 14:00")
      );
      expect(res.ok).toBe(true);
      if (!res.ok) return;

      // Exatamente 1 hora antes da retirada (11:00 para retirada às 12:00)
      relogio.definir(d("2027-03-01 11:00"));
      const cancelamento = sistema.cancelarEmprestimo("est1", res.dados.id);
      expect(cancelamento.ok).toBe(true);
      if (cancelamento.ok) {
        expect(cancelamento.dados.status).toBe("CANCELADO");
      }
      expect(avisos).toHaveLength(0);

      // Equipamento deve voltar a ficar disponível no mesmo horário
      const novaReserva = sistema.solicitarEmprestimo(
        "est2",
        "NB1",
        d("2027-03-01 12:00"),
        d("2027-03-01 14:00")
      );
      expect(novaReserva.ok).toBe(true);
    });

    test("impede solicitante de cancelar com menos de 1h de antecedência ou cancelar reserva de outro usuário", () => {
      const { sistema, relogio } = criarAmbiente(d("2027-03-01 08:00"));

      const res = sistema.solicitarEmprestimo(
        "est1",
        "NB1",
        d("2027-03-01 12:00"),
        d("2027-03-01 14:00")
      );
      expect(res.ok).toBe(true);
      if (!res.ok) return;

      // Outro usuário comum não pode cancelar reserva alheia
      const cancelaOutro = sistema.cancelarEmprestimo("est2", res.dados.id);
      expect(cancelaOutro.ok).toBe(false);

      // Faltando 59 minutos para retirada
      relogio.definir(d("2027-03-01 11:01"));
      const cancelaEmCimaDaHora = sistema.cancelarEmprestimo("est1", res.dados.id);
      expect(cancelaEmCimaDaHora.ok).toBe(false);
    });

    test("permite técnico cancelar qualquer empréstimo a qualquer momento e envia e-mail ao solicitante", () => {
      const { sistema, relogio, avisos } = criarAmbiente(d("2027-03-01 08:00"));

      const res = sistema.solicitarEmprestimo(
        "est1",
        "NB1",
        d("2027-03-01 12:00"),
        d("2027-03-01 14:00")
      );
      expect(res.ok).toBe(true);
      if (!res.ok) return;

      // Mesmo faltando 15 minutos, técnico consegue cancelar
      relogio.definir(d("2027-03-01 11:45"));
      const cancelamento = sistema.cancelarEmprestimo("tec1", res.dados.id);
      expect(cancelamento.ok).toBe(true);
      if (cancelamento.ok) {
        expect(cancelamento.dados.status).toBe("CANCELADO");
      }

      expect(avisos).toHaveLength(1);
      expect(avisos[0].destinatario).toBe("ana@campus.edu");
    });

    test("rejeita tentativa de cancelar empréstimo já cancelado ou inexistente", () => {
      const { sistema } = criarAmbiente(d("2027-03-01 08:00"));

      const resInexistente = sistema.cancelarEmprestimo("tec1", "emp-inexistente");
      expect(resInexistente.ok).toBe(false);

      const res = sistema.solicitarEmprestimo(
        "est1",
        "NB1",
        d("2027-03-01 12:00"),
        d("2027-03-01 14:00")
      );
      expect(res.ok).toBe(true);
      if (!res.ok) return;

      expect(sistema.cancelarEmprestimo("est1", res.dados.id).ok).toBe(true);
      expect(sistema.cancelarEmprestimo("tec1", res.dados.id).ok).toBe(false);
    });
  });

  describe("HU-10 — Consulta da agenda diária por equipamento", () => {
    test("retorna empréstimos do equipamento na data solicitada ordenados cronologicamente", () => {
      const { sistema } = criarAmbiente(d("2027-03-01 08:00"));

      // Reserva da tarde registrada primeiro
      const empTarde = sistema.solicitarEmprestimo(
        "prof1",
        "NB1",
        d("2027-03-02 15:00"),
        d("2027-03-02 18:00")
      );
      // Reserva da manhã registrada depois
      const empManha = sistema.solicitarEmprestimo(
        "est1",
        "NB1",
        d("2027-03-02 09:00"),
        d("2027-03-02 11:00")
      );
      // Reserva em outro dia e de outro equipamento (não devem aparecer)
      const empOutroDia = sistema.solicitarEmprestimo(
        "est2",
        "NB1",
        d("2027-03-03 10:00"),
        d("2027-03-03 12:00")
      );
      const empOutroEquip = sistema.solicitarEmprestimo(
        "est2",
        "CAM1",
        d("2027-03-02 10:00"),
        d("2027-03-02 12:00")
      );

      expect(empTarde.ok && empManha.ok && empOutroDia.ok && empOutroEquip.ok).toBe(true);

      const agenda = sistema.listarAgendaEquipamento("NB1", d("2027-03-02 00:00"));
      expect(agenda).toHaveLength(2);
      expect(agenda[0].inicio).toEqual(d("2027-03-02 09:00"));
      expect(agenda[1].inicio).toEqual(d("2027-03-02 15:00"));
    });
  });
});

```
