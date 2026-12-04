```typescript
// arquivo: testes/sistema-reservas.test.ts
import { SistemaReservas } from "../src/sistema-reservas";
import { Laboratorio, Notificador, Usuario } from "../src/tipos";

// ---------------------------------------------------------------------------
// Preparação (pode usar e adaptar à vontade)
// ---------------------------------------------------------------------------

// Cria datas no horário local: d("2027-03-03 14:30") = 3 de março de 2027, 14h30.
const d = (texto: string) => new Date(texto.replace(" ", "T"));

const laboratorios: Laboratorio[] = [
  { id: "INF1", nome: "Informática 1", tipo: "INFORMATICA", emailTecnico: "tec.inf1@ufc.br" },
  { id: "INF2", nome: "Informática 2", tipo: "INFORMATICA", emailTecnico: "tec.inf2@ufc.br" },
  { id: "QUI", nome: "Química", tipo: "QUIMICA", emailTecnico: "tec.qui@ufc.br" },
];

const usuarios: Usuario[] = [
  { id: "prof1", nome: "Prof. Ana", perfil: "PROFESSOR" },
  { id: "prof2", nome: "Prof. Bruno", perfil: "PROFESSOR" },
  { id: "mon1", nome: "Carla (monitora)", perfil: "MONITOR" },
  { id: "coord", nome: "Profa. Helena", perfil: "COORDENACAO" },
];

// Momento atual para o sistema. Para "avançar o tempo" dentro de um teste,
// basta mudar esta variável (ex.: agora = d("2027-03-02 10:00");).
let agora: Date;
let notificador: { notificar: jest.Mock };
let sistema: SistemaReservas;

beforeEach(() => {
  agora = d("2027-03-01 08:00"); // segunda-feira, 1º de março de 2027, 8h
  notificador = { notificar: jest.fn() }; // registra as notificações enviadas
  sistema = new SistemaReservas({
    laboratorios,
    usuarios,
    notificador: notificador as Notificador,
    relogio: { agora: () => agora },
  });
});

// ---------------------------------------------------------------------------
// Escreva seus testes abaixo.
// - Cada teste deve verificar um requisito ou critério que você escreveu na Tarefa 1.
// - Verifique sucesso ou falha pelo campo "ok":
//     expect(resultado.ok).toBe(true);   ou   expect(resultado.ok).toBe(false);
// - Não teste o texto das mensagens de erro (ele não é padronizado).
// ---------------------------------------------------------------------------

describe("ReservaLab", () => {
  describe("HU01 — Realizar reserva de laboratório (Professor)", () => {
    test("Cenário 1: permite reserva válida de professor com duração de até 4h, dentro da janela de antecedência e horário de funcionamento", () => {
      const resultado = sistema.solicitarReserva(
        "prof1",
        "QUI",
        d("2027-03-03 08:00"),
        d("2027-03-03 12:00"),
      );

      expect(resultado.ok).toBe(true);
      if (resultado.ok) {
        expect(resultado.valor.usuarioId).toBe("prof1");
        expect(resultado.valor.laboratorioId).toBe("QUI");
        expect(resultado.valor.status).toBe("ATIVA");
        expect(resultado.valor.inicio).toEqual(d("2027-03-03 08:00"));
        expect(resultado.valor.fim).toEqual(d("2027-03-03 12:00"));
      }
    });

    test("Cenário 1 (limites): permite reserva no sábado entre 07h e 12h e nos limites de antecedência (24h e 30 dias)", () => {
      // 2027-03-06 é sábado; antecedência >= 24h
      const resSabado = sistema.solicitarReserva(
        "prof1",
        "INF1",
        d("2027-03-06 07:00"),
        d("2027-03-06 11:00"),
      );
      expect(resSabado.ok).toBe(true);

      // Exatamente 24h de antecedência
      const res24h = sistema.solicitarReserva(
        "prof1",
        "INF1",
        d("2027-03-02 08:00"),
        d("2027-03-02 10:00"),
      );
      expect(res24h.ok).toBe(true);

      // Exatamente 30 dias de antecedência (2027-03-31 08:00)
      const res30d = sistema.solicitarReserva(
        "prof1",
        "INF1",
        d("2027-03-31 08:00"),
        d("2027-03-31 10:00"),
      );
      expect(res30d.ok).toBe(true);
    });

    test("Cenário 2: recusa reserva de professor com duração superior a 4 horas ou inválida (fim <= início)", () => {
      const acimaDe4h = sistema.solicitarReserva(
        "prof1",
        "INF1",
        d("2027-03-03 08:00"),
        d("2027-03-03 12:01"),
      );
      expect(acimaDe4h.ok).toBe(false);

      const duracaoZero = sistema.solicitarReserva(
        "prof1",
        "INF1",
        d("2027-03-03 10:00"),
        d("2027-03-03 10:00"),
      );
      expect(duracaoZero.ok).toBe(false);

      const fimAntesInicio = sistema.solicitarReserva(
        "prof1",
        "INF1",
        d("2027-03-03 11:00"),
        d("2027-03-03 10:00"),
      );
      expect(fimAntesInicio.ok).toBe(false);
    });

    test("Cenário 3: recusa reserva com menos de 24 horas ou mais de 30 dias de antecedência", () => {
      const menosDe24h = sistema.solicitarReserva(
        "prof1",
        "INF1",
        d("2027-03-02 07:59"),
        d("2027-03-02 09:59"),
      );
      expect(menosDe24h.ok).toBe(false);

      const maisDe30Dias = sistema.solicitarReserva(
        "prof1",
        "INF1",
        d("2027-03-31 08:01"),
        d("2027-03-31 10:01"),
      );
      expect(maisDe30Dias.ok).toBe(false);
    });

    test("Cenário 4: recusa reserva aos domingos ou fora do horário de funcionamento (seg-sex 07h-22h, sáb 07h-12h)", () => {
      // Domingo (2027-03-07)
      const domingo = sistema.solicitarReserva(
        "prof1",
        "INF1",
        d("2027-03-07 09:00"),
        d("2027-03-07 11:00"),
      );
      expect(domingo.ok).toBe(false);

      // Dia útil antes das 07h
      const antesDas7 = sistema.solicitarReserva(
        "prof1",
        "INF1",
        d("2027-03-03 06:59"),
        d("2027-03-03 08:59"),
      );
      expect(antesDas7.ok).toBe(false);

      // Dia útil passando das 22h
      const depoisDas22 = sistema.solicitarReserva(
        "prof1",
        "INF1",
        d("2027-03-03 20:00"),
        d("2027-03-03 22:01"),
      );
      expect(depoisDas22.ok).toBe(false);

      // Sábado passando das 12h (2027-03-06)
      const sabadoDepoisDas12 = sistema.solicitarReserva(
        "prof1",
        "INF1",
        d("2027-03-06 10:00"),
        d("2027-03-06 12:01"),
      );
      expect(sabadoDepoisDas12.ok).toBe(false);
    });

    test("Cenário 5: recusa reserva quando há conflito (sobreposição total ou parcial) no mesmo laboratório", () => {
      const primeira = sistema.solicitarReserva(
        "prof1",
        "INF1",
        d("2027-03-03 10:00"),
        d("2027-03-03 12:00"),
      );
      expect(primeira.ok).toBe(true);

      // Sobreposição parcial no início
      const conflitoParcial1 = sistema.solicitarReserva(
        "prof2",
        "INF1",
        d("2027-03-03 09:00"),
        d("2027-03-03 10:30"),
      );
      expect(conflitoParcial1.ok).toBe(false);

      // Sobreposição parcial no fim
      const conflitoParcial2 = sistema.solicitarReserva(
        "prof2",
        "INF1",
        d("2027-03-03 11:30"),
        d("2027-03-03 13:00"),
      );
      expect(conflitoParcial2.ok).toBe(false);

      // Contida dentro da existente
      const conflitoInterno = sistema.solicitarReserva(
        "prof2",
        "INF1",
        d("2027-03-03 10:30"),
        d("2027-03-03 11:30"),
      );
      expect(conflitoInterno.ok).toBe(false);
    });

    test("Cenário 6: permite reservas consecutivas sem sobreposição no mesmo laboratório", () => {
      const primeira = sistema.solicitarReserva(
        "prof1",
        "INF1",
        d("2027-03-03 08:00"),
        d("2027-03-03 10:00"),
      );
      expect(primeira.ok).toBe(true);

      const consecutiva = sistema.solicitarReserva(
        "prof2",
        "INF1",
        d("2027-03-03 10:00"),
        d("2027-03-03 12:00"),
      );
      expect(consecutiva.ok).toBe(true);
    });

    test("Cenário 7: limita a 3 reservas futuras ativas por usuário e libera vaga após início ou cancelamento", () => {
      const r1 = sistema.solicitarReserva("prof1", "INF1", d("2027-03-03 08:00"), d("2027-03-03 10:00"));
      const r2 = sistema.solicitarReserva("prof1", "INF1", d("2027-03-04 08:00"), d("2027-03-04 10:00"));
      const r3 = sistema.solicitarReserva("prof1", "INF1", d("2027-03-05 08:00"), d("2027-03-05 10:00"));
      expect(r1.ok).toBe(true);
      expect(r2.ok).toBe(true);
      expect(r3.ok).toBe(true);

      // Quarta reserva futura deve ser bloqueada
      const r4Bloqueada = sistema.solicitarReserva(
        "prof1",
        "INF1",
        d("2027-03-08 08:00"),
        d("2027-03-08 10:00"),
      );
      expect(r4Bloqueada.ok).toBe(false);

      // Avança o tempo para depois do início de r1 -> r1 deixa de ser futura
      agora = d("2027-03-03 08:30");

      const r4Liberada = sistema.solicitarReserva(
        "prof1",
        "INF1",
        d("2027-03-08 08:00"),
        d("2027-03-08 10:00"),
      );
      expect(r4Liberada.ok).toBe(true);
    });

    test("Validação de entidades inexistentes: recusa reserva para usuário ou laboratório inexistente", () => {
      const usuarioInvalido = sistema.solicitarReserva(
        "inexistente",
        "INF1",
        d("2027-03-03 08:00"),
        d("2027-03-03 10:00"),
      );
      expect(usuarioInvalido.ok).toBe(false);

      const labInvalido = sistema.solicitarReserva(
        "prof1",
        "LAB_INEXISTENTE",
        d("2027-03-03 08:00"),
        d("2027-03-03 10:00"),
      );
      expect(labInvalido.ok).toBe(false);
    });
  });

  describe("HU02 — Realizar reserva de laboratório de informática (Monitor)", () => {
    test("Cenário 1: permite reserva válida de monitor em laboratório de informática com duração de até 2 horas", () => {
      const resultado = sistema.solicitarReserva(
        "mon1",
        "INF2",
        d("2027-03-03 14:00"),
        d("2027-03-03 16:00"),
      );

      expect(resultado.ok).toBe(true);
      if (resultado.ok) {
        expect(resultado.valor.usuarioId).toBe("mon1");
        expect(resultado.valor.laboratorioId).toBe("INF2");
        expect(resultado.valor.status).toBe("ATIVA");
      }
    });

    test("Cenário 2: bloqueia tentativa de monitor reservar laboratório que não seja de informática", () => {
      const resultado = sistema.solicitarReserva(
        "mon1",
        "QUI",
        d("2027-03-03 14:00"),
        d("2027-03-03 15:00"),
      );

      expect(resultado.ok).toBe(false);
    });

    test("Cenário 3: recusa reserva de monitor com duração superior a 2 horas", () => {
      const resultado = sistema.solicitarReserva(
        "mon1",
        "INF1",
        d("2027-03-03 14:00"),
        d("2027-03-03 16:01"),
      );

      expect(resultado.ok).toBe(false);
    });
  });

  describe("HU03 & HU06 — Cancelar própria reserva e notificar técnico", () => {
    test("Cenário 1: permite cancelar própria reserva com mais de 2 horas de antecedência, libera limite e notifica técnico", () => {
      const r1 = sistema.solicitarReserva("prof1", "INF1", d("2027-03-03 10:00"), d("2027-03-03 12:00"));
      const r2 = sistema.solicitarReserva("prof1", "INF1", d("2027-03-04 10:00"), d("2027-03-04 12:00"));
      const r3 = sistema.solicitarReserva("prof1", "INF1", d("2027-03-05 10:00"), d("2027-03-05 12:00"));
      expect(r1.ok && r2.ok && r3.ok).toBe(true);
      if (!r1.ok) return;

      // Avança para 2h01min antes de r1 (2027-03-03 07:59)
      agora = d("2027-03-03 07:59");

      const cancelamento = sistema.cancelarReserva("prof1", r1.valor.id);
      expect(cancelamento.ok).toBe(true);
      if (cancelamento.ok) {
        expect(cancelamento.valor.status).toBe("CANCELADA");
      }

      // Verifica notificação ao técnico do INF1 (HU06)
      expect(notificador.notificar).toHaveBeenCalledTimes(1);
      expect(notificador.notificar).toHaveBeenCalledWith("tec.inf1@ufc.br", expect.any(String));

      // Verifica que o limite de 3 reservas ativas foi liberado
      const novaReserva = sistema.solicitarReserva(
        "prof1",
        "INF1",
        d("2027-03-08 10:00"),
        d("2027-03-08 12:00"),
      );
      expect(novaReserva.ok).toBe(true);

      // Verifica que o horário da reserva cancelada ficou livre para outro usuário
      const reservaNoMesmoHorario = sistema.solicitarReserva(
        "prof2",
        "INF1",
        d("2027-03-04 10:00"),
        d("2027-03-04 12:00"),
      );
      expect(reservaNoMesmoHorario.ok).toBe(false);

      const reservaNoHorarioCancelado = sistema.solicitarReserva(
        "prof2",
        "INF1",
        d("2027-03-05 10:00"),
        d("2027-03-05 12:00"),
      );
      expect(reservaNoHorarioCancelado.ok).toBe(false);
    });

    test("Cenário 2: impede solicitante de cancelar reserva faltando 2 horas ou menos para o início", () => {
      const reserva = sistema.solicitarReserva(
        "mon1",
        "INF2",
        d("2027-03-03 10:00"),
        d("2027-03-03 11:00"),
      );
      expect(reserva.ok).toBe(true);
      if (!reserva.ok) return;

      // Exatamente 2 horas antes (2027-03-03 08:00)
      agora = d("2027-03-03 08:00");

      const tentativa = sistema.cancelarReserva("mon1", reserva.valor.id);
      expect(tentativa.ok).toBe(false);
      expect(notificador.notificar).not.toHaveBeenCalled();
    });

    test("Impede usuário de cancelar reserva de outro usuário e impede cancelar reserva já cancelada ou inexistente", () => {
      const reserva = sistema.solicitarReserva(
        "prof1",
        "QUI",
        d("2027-03-03 14:00"),
        d("2027-03-03 16:00"),
      );
      expect(reserva.ok).toBe(true);
      if (!reserva.ok) return;

      // Outro professor tenta cancelar
      const outroUsuario = sistema.cancelarReserva("prof2", reserva.valor.id);
      expect(outroUsuario.ok).toBe(false);

      // Reserva inexistente
      const inexistente = sistema.cancelarReserva("prof1", "reserva-inexistente");
      expect(inexistente.ok).toBe(false);

      // Cancelamento válido seguido de tentativa duplicada
      const primeiroCancelamento = sistema.cancelarReserva("prof1", reserva.valor.id);
      expect(primeiroCancelamento.ok).toBe(true);

      const segundoCancelamento = sistema.cancelarReserva("prof1", reserva.valor.id);
      expect(segundoCancelamento.ok).toBe(false);
    });
  });

  describe("HU04 & HU06 — Cancelar qualquer reserva a qualquer momento (Coordenação)", () => {
    test("Cenário 1: permite que a coordenação cancele reserva mesmo com menos de 2 horas de antecedência e notifica o técnico", () => {
      const reserva = sistema.solicitarReserva(
        "prof1",
        "QUI",
        d("2027-03-03 10:00"),
        d("2027-03-03 12:00"),
      );
      expect(reserva.ok).toBe(true);
      if (!reserva.ok) return;

      // Faltando 30 minutos para o início
      agora = d("2027-03-03 09:30");

      const cancelamentoCoord = sistema.cancelarReserva("coord", reserva.valor.id);
      expect(cancelamentoCoord.ok).toBe(true);
      if (cancelamentoCoord.ok) {
        expect(cancelamentoCoord.valor.status).toBe("CANCELADA");
      }

      expect(notificador.notificar).toHaveBeenCalledTimes(1);
      expect(notificador.notificar).toHaveBeenCalledWith("tec.qui@ufc.br", expect.any(String));
    });
  });

  describe("HU05 — Consultar agenda diária por laboratório", () => {
    test("Cenário 1: exibe apenas reservas ativas do laboratório e data solicitados, ordenadas cronologicamente pelo início", () => {
      // Reservas no INF1 no dia 2027-03-04 criadas fora de ordem cronológica
      const rTarde = sistema.solicitarReserva(
        "prof1",
        "INF1",
        d("2027-03-04 14:00"),
        d("2027-03-04 16:00"),
      );
      const rManha = sistema.solicitarReserva(
        "prof2",
        "INF1",
        d("2027-03-04 08:00"),
        d("2027-03-04 10:00"),
      );
      const rMeioDiaCancelada = sistema.solicitarReserva(
        "mon1",
        "INF1",
        d("2027-03-04 10:00"),
        d("2027-03-04 12:00"),
      );

      // Reserva em outro laboratório no mesmo dia
      const rOutroLab = sistema.solicitarReserva(
        "prof1",
        "INF2",
        d("2027-03-04 09:00"),
        d("2027-03-04 11:00"),
      );

      // Reserva no mesmo laboratório em outro dia
      const rOutroDia = sistema.solicitarReserva(
        "prof1",
        "INF1",
        d("2027-03-05 08:00"),
        d("2027-03-05 10:00"),
      );

      expect(rTarde.ok && rManha.ok && rMeioDiaCancelada.ok && rOutroLab.ok && rOutroDia.ok).toBe(true);
      if (!rTarde.ok || !rManha.ok || !rMeioDiaCancelada.ok) return;

      // Cancela a reserva das 10h
      const canc = sistema.cancelarReserva("mon1", rMeioDiaCancelada.valor.id);
      expect(canc.ok).toBe(true);

      const agenda = sistema.listarReservas("INF1", d("2027-03-04 18:00"));

      expect(agenda).toHaveLength(2);
      expect(agenda[0].id).toBe(rManha.valor.id);
      expect(agenda[1].id).toBe(rTarde.valor.id);
      expect(agenda.every((r) => r.status === "ATIVA")).toBe(true);
    });
  });

  describe("RNF05 — Restrição de Perfil / Controle de Acesso", () => {
    test("Impede que a coordenação realize reservas de laboratório", () => {
      const resultado = sistema.solicitarReserva(
        "coord",
        "INF1",
        d("2027-03-03 08:00"),
        d("2027-03-03 10:00"),
      );

      expect(resultado.ok).toBe(false);
    });
  });
});

```
