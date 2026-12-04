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
  describe("HU-01: Criação de reserva e perfis permitidos", () => {
    test("aceita reserva de professor quando cumpre todas as regras e a deixa ativa", () => {
      const res = sistema.solicitarReserva("prof1", "INF1", d("2027-03-03 10:00"), d("2027-03-03 12:00"));
      expect(res.ok).toBe(true);
      if (res.ok) {
        expect(res.valor.usuarioId).toBe("prof1");
        expect(res.valor.laboratorioId).toBe("INF1");
        expect(res.valor.status).toBe("ATIVA");
      }
    });

    test("recusa reserva solicitada por membro da coordenação", () => {
      const res = sistema.solicitarReserva("coord", "INF1", d("2027-03-03 10:00"), d("2027-03-03 12:00"));
      expect(res.ok).toBe(false);
    });

    test("recusa reserva para usuário inexistente ou laboratório inexistente", () => {
      const resUsuario = sistema.solicitarReserva("inexistente", "INF1", d("2027-03-03 10:00"), d("2027-03-03 12:00"));
      expect(resUsuario.ok).toBe(false);

      const resLab = sistema.solicitarReserva("prof1", "LAB_INEXISTENTE", d("2027-03-03 10:00"), d("2027-03-03 12:00"));
      expect(resLab.ok).toBe(false);
    });

    test("recusa reserva quando o horário de fim é igual ou anterior ao de início", () => {
      const resIgual = sistema.solicitarReserva("prof1", "INF1", d("2027-03-03 10:00"), d("2027-03-03 10:00"));
      expect(resIgual.ok).toBe(false);

      const resAnterior = sistema.solicitarReserva("prof1", "INF1", d("2027-03-03 12:00"), d("2027-03-03 10:00"));
      expect(resAnterior.ok).toBe(false);
    });
  });

  describe("HU-02: Duração máxima da reserva para professores", () => {
    test("aceita reserva de professor com duração de exatamente 4 horas", () => {
      const res = sistema.solicitarReserva("prof1", "INF1", d("2027-03-03 08:00"), d("2027-03-03 12:00"));
      expect(res.ok).toBe(true);
    });

    test("recusa reserva de professor com duração maior que 4 horas", () => {
      const res = sistema.solicitarReserva("prof1", "INF1", d("2027-03-03 08:00"), d("2027-03-03 12:01"));
      expect(res.ok).toBe(false);
    });
  });

  describe("HU-03: Regras específicas para monitores", () => {
    test("aceita reserva de monitor de exatamente 2 horas em laboratório de informática", () => {
      const res = sistema.solicitarReserva("mon1", "INF1", d("2027-03-03 14:00"), d("2027-03-03 16:00"));
      expect(res.ok).toBe(true);
    });

    test("recusa reserva de monitor com duração maior que 2 horas", () => {
      const res = sistema.solicitarReserva("mon1", "INF1", d("2027-03-03 14:00"), d("2027-03-03 16:01"));
      expect(res.ok).toBe(false);
    });

    test("recusa reserva de monitor em laboratório que não seja de informática", () => {
      const res = sistema.solicitarReserva("mon1", "QUI", d("2027-03-03 14:00"), d("2027-03-03 15:00"));
      expect(res.ok).toBe(false);
    });

    test("aceita reserva de professor por 3 horas em laboratório que não é de informática", () => {
      const res = sistema.solicitarReserva("prof1", "QUI", d("2027-03-03 14:00"), d("2027-03-03 17:00"));
      expect(res.ok).toBe(true);
    });
  });

  describe("HU-04: Antecedência mínima e máxima", () => {
    test("aceita reserva quando faltam exatamente 24 horas para o início", () => {
      // agora = 2027-03-01 08:00
      const res = sistema.solicitarReserva("prof1", "INF1", d("2027-03-02 08:00"), d("2027-03-02 10:00"));
      expect(res.ok).toBe(true);
    });

    test("recusa reserva quando faltam menos de 24 horas para o início", () => {
      // agora = 2027-03-01 08:00
      const res = sistema.solicitarReserva("prof1", "INF1", d("2027-03-02 07:59"), d("2027-03-02 10:00"));
      expect(res.ok).toBe(false);
    });

    test("aceita reserva quando faltam exatamente 30 dias para o início", () => {
      // agora = 2027-03-01 08:00 -> +30 dias = 2027-03-31 08:00
      const res = sistema.solicitarReserva("prof1", "INF1", d("2027-03-31 08:00"), d("2027-03-31 10:00"));
      expect(res.ok).toBe(true);
    });

    test("recusa reserva quando faltam mais de 30 dias para o início", () => {
      // agora = 2027-03-01 08:00 -> +30 dias + 1 min = 2027-03-31 08:01
      const res = sistema.solicitarReserva("prof1", "INF1", d("2027-03-31 08:01"), d("2027-03-31 10:00"));
      expect(res.ok).toBe(false);
    });
  });

  describe("HU-05: Horário de funcionamento dos laboratórios", () => {
    test("aceita reserva de segunda a sexta no início (7h) e no fim (22h) do expediente", () => {
      // 2027-03-03 é quarta-feira
      const resManha = sistema.solicitarReserva("prof1", "INF1", d("2027-03-03 07:00"), d("2027-03-03 09:00"));
      expect(resManha.ok).toBe(true);

      const resNoite = sistema.solicitarReserva("prof1", "INF1", d("2027-03-03 20:00"), d("2027-03-03 22:00"));
      expect(resNoite.ok).toBe(true);
    });

    test("recusa reserva de segunda a sexta que inicia antes das 7h ou termina após as 22h", () => {
      // 2027-03-03 é quarta-feira
      const resAntes = sistema.solicitarReserva("prof1", "INF1", d("2027-03-03 06:59"), d("2027-03-03 09:00"));
      expect(resAntes.ok).toBe(false);

      const resDepois = sistema.solicitarReserva("prof1", "INF1", d("2027-03-03 20:00"), d("2027-03-03 22:01"));
      expect(resDepois.ok).toBe(false);
    });

    test("aceita reserva no sábado até meio-dia e recusa se terminar depois do meio-dia", () => {
      // 2027-03-06 é sábado
      const resSabadoOk = sistema.solicitarReserva("prof1", "INF1", d("2027-03-06 08:00"), d("2027-03-06 12:00"));
      expect(resSabadoOk.ok).toBe(true);

      const resSabadoTarde = sistema.solicitarReserva("prof1", "INF1", d("2027-03-06 10:00"), d("2027-03-06 12:01"));
      expect(resSabadoTarde.ok).toBe(false);
    });

    test("recusa reserva no domingo em qualquer horário", () => {
      // 2027-03-07 é domingo
      const resDomingo = sistema.solicitarReserva("prof1", "INF1", d("2027-03-07 08:00"), d("2027-03-07 10:00"));
      expect(resDomingo.ok).toBe(false);
    });

    test("recusa reserva que começa em um dia e termina no dia seguinte", () => {
      const resVirada = sistema.solicitarReserva("prof1", "INF1", d("2027-03-03 23:00"), d("2027-03-04 01:00"));
      expect(resVirada.ok).toBe(false);
    });
  });

  describe("HU-06: Conflito de horários no mesmo laboratório", () => {
    test("recusa reserva com sobreposição parcial ou total no mesmo laboratório", () => {
      const base = sistema.solicitarReserva("prof1", "INF1", d("2027-03-03 10:00"), d("2027-03-03 12:00"));
      expect(base.ok).toBe(true);

      const conflitoDepois = sistema.solicitarReserva("prof2", "INF1", d("2027-03-03 11:00"), d("2027-03-03 13:00"));
      expect(conflitoDepois.ok).toBe(false);

      const conflitoAntes = sistema.solicitarReserva("prof2", "INF1", d("2027-03-03 09:00"), d("2027-03-03 11:00"));
      expect(conflitoAntes.ok).toBe(false);
    });

    test("aceita reserva adjacente (começando exatamente quando outra termina ou vice-versa)", () => {
      const base = sistema.solicitarReserva("prof1", "INF1", d("2027-03-03 10:00"), d("2027-03-03 12:00"));
      expect(base.ok).toBe(true);

      const logoDepois = sistema.solicitarReserva("prof2", "INF1", d("2027-03-03 12:00"), d("2027-03-03 13:00"));
      expect(logoDepois.ok).toBe(true);

      const logoAntes = sistema.solicitarReserva("prof2", "INF1", d("2027-03-03 08:00"), d("2027-03-03 10:00"));
      expect(logoAntes.ok).toBe(true);
    });

    test("aceita reserva no mesmo horário em outro laboratório", () => {
      const lab1 = sistema.solicitarReserva("prof1", "INF1", d("2027-03-03 10:00"), d("2027-03-03 12:00"));
      expect(lab1.ok).toBe(true);

      const lab2 = sistema.solicitarReserva("prof2", "INF2", d("2027-03-03 10:00"), d("2027-03-03 12:00"));
      expect(lab2.ok).toBe(true);
    });

    test("aceita reserva em horário que pertencia a uma reserva cancelada", () => {
      const res1 = sistema.solicitarReserva("prof1", "INF1", d("2027-03-03 10:00"), d("2027-03-03 12:00"));
      expect(res1.ok).toBe(true);

      if (res1.ok) {
        const cancelamento = sistema.cancelarReserva("prof1", res1.valor.id);
        expect(cancelamento.ok).toBe(true);
      }

      const res2 = sistema.solicitarReserva("prof2", "INF1", d("2027-03-03 10:00"), d("2027-03-03 12:00"));
      expect(res2.ok).toBe(true);
    });
  });

  describe("HU-07: Limite máximo de três reservas futuras por pessoa", () => {
    test("recusa a quarta reserva futura para o mesmo usuário, mas permite para outro usuário", () => {
      const r1 = sistema.solicitarReserva("prof1", "INF1", d("2027-03-03 08:00"), d("2027-03-03 10:00"));
      const r2 = sistema.solicitarReserva("prof1", "INF1", d("2027-03-04 08:00"), d("2027-03-04 10:00"));
      const r3 = sistema.solicitarReserva("prof1", "INF1", d("2027-03-05 08:00"), d("2027-03-05 10:00"));
      expect(r1.ok && r2.ok && r3.ok).toBe(true);

      const r4 = sistema.solicitarReserva("prof1", "INF1", d("2027-03-08 08:00"), d("2027-03-08 10:00"));
      expect(r4.ok).toBe(false);

      const outroProf = sistema.solicitarReserva("prof2", "INF1", d("2027-03-08 08:00"), d("2027-03-08 10:00"));
      expect(outroProf.ok).toBe(true);
    });

    test("permite nova reserva após cancelar uma das três reservas futuras", () => {
      const r1 = sistema.solicitarReserva("prof1", "INF1", d("2027-03-03 08:00"), d("2027-03-03 10:00"));
      const r2 = sistema.solicitarReserva("prof1", "INF1", d("2027-03-04 08:00"), d("2027-03-04 10:00"));
      const r3 = sistema.solicitarReserva("prof1", "INF1", d("2027-03-05 08:00"), d("2027-03-05 10:00"));
      expect(r1.ok && r2.ok && r3.ok).toBe(true);

      if (r1.ok) {
        const cancel = sistema.cancelarReserva("prof1", r1.valor.id);
        expect(cancel.ok).toBe(true);
      }

      const r4 = sistema.solicitarReserva("prof1", "INF1", d("2027-03-08 08:00"), d("2027-03-08 10:00"));
      expect(r4.ok).toBe(true);
    });

    test("não contabiliza reservas que já começaram no limite de reservas futuras", () => {
      const r1 = sistema.solicitarReserva("prof1", "INF1", d("2027-03-03 08:00"), d("2027-03-03 10:00"));
      const r2 = sistema.solicitarReserva("prof1", "INF1", d("2027-03-04 08:00"), d("2027-03-04 10:00"));
      const r3 = sistema.solicitarReserva("prof1", "INF1", d("2027-03-05 08:00"), d("2027-03-05 10:00"));
      expect(r1.ok && r2.ok && r3.ok).toBe(true);

      // Avança o tempo para o momento em que r1 já começou
      agora = d("2027-03-03 08:00");

      const r4 = sistema.solicitarReserva("prof1", "INF1", d("2027-03-08 08:00"), d("2027-03-08 10:00"));
      expect(r4.ok).toBe(true);
    });
  });

  describe("HU-08: Cancelamento de reservas", () => {
    test("permite que o autor da reserva cancele até exatamente 2 horas antes do início", () => {
      const res = sistema.solicitarReserva("prof1", "INF1", d("2027-03-03 10:00"), d("2027-03-03 12:00"));
      expect(res.ok).toBe(true);

      agora = d("2027-03-03 08:00"); // exatamente 2 horas antes
      if (res.ok) {
        const cancel = sistema.cancelarReserva("prof1", res.valor.id);
        expect(cancel.ok).toBe(true);
        if (cancel.ok) {
          expect(cancel.valor.status).toBe("CANCELADA");
        }
      }
    });

    test("recusa cancelamento pelo autor quando faltam menos de 2 horas para o início", () => {
      const res = sistema.solicitarReserva("prof1", "INF1", d("2027-03-03 10:00"), d("2027-03-03 12:00"));
      expect(res.ok).toBe(true);

      agora = d("2027-03-03 08:01"); // 1h59 antes
      if (res.ok) {
        const cancel = sistema.cancelarReserva("prof1", res.valor.id);
        expect(cancel.ok).toBe(false);
      }
    });

    test("recusa cancelamento feito por outro professor ou monitor que não seja o autor", () => {
      const res = sistema.solicitarReserva("prof1", "INF1", d("2027-03-03 10:00"), d("2027-03-03 12:00"));
      expect(res.ok).toBe(true);

      if (res.ok) {
        const cancelOutroProf = sistema.cancelarReserva("prof2", res.valor.id);
        expect(cancelOutroProf.ok).toBe(false);

        const cancelMonitor = sistema.cancelarReserva("mon1", res.valor.id);
        expect(cancelMonitor.ok).toBe(false);
      }
    });

    test("permite que a coordenação cancele a qualquer momento, mesmo com menos de 2 horas ou já iniciada", () => {
      const res1 = sistema.solicitarReserva("prof1", "INF1", d("2027-03-03 10:00"), d("2027-03-03 12:00"));
      const res2 = sistema.solicitarReserva("prof2", "INF2", d("2027-03-03 10:00"), d("2027-03-03 12:00"));
      expect(res1.ok && res2.ok).toBe(true);

      // Menos de 2h antes
      agora = d("2027-03-03 09:30");
      if (res1.ok) {
        const cancel1 = sistema.cancelarReserva("coord", res1.valor.id);
        expect(cancel1.ok).toBe(true);
      }

      // Reserva já em andamento
      agora = d("2027-03-03 10:30");
      if (res2.ok) {
        const cancel2 = sistema.cancelarReserva("coord", res2.valor.id);
        expect(cancel2.ok).toBe(true);
      }
    });
  });

  describe("HU-09: Notificação ao técnico em caso de cancelamento", () => {
    test("notifica o técnico do laboratório correspondente quando uma reserva é cancelada", () => {
      const res = sistema.solicitarReserva("prof1", "QUI", d("2027-03-03 10:00"), d("2027-03-03 12:00"));
      expect(res.ok).toBe(true);

      notificador.notificar.mockClear();

      if (res.ok) {
        const cancel = sistema.cancelarReserva("prof1", res.valor.id);
        expect(cancel.ok).toBe(true);
      }

      expect(notificador.notificar).toHaveBeenCalledTimes(1);
      expect(notificador.notificar).toHaveBeenCalledWith("tec.qui@ufc.br", expect.any(String));
    });

    test("não envia notificação quando o cancelamento é recusado", () => {
      const res = sistema.solicitarReserva("prof1", "INF1", d("2027-03-03 10:00"), d("2027-03-03 12:00"));
      expect(res.ok).toBe(true);

      notificador.notificar.mockClear();

      if (res.ok) {
        const cancelRecusado = sistema.cancelarReserva("prof2", res.valor.id);
        expect(cancelRecusado.ok).toBe(false);
      }

      expect(notificador.notificar).not.toHaveBeenCalled();
    });
  });

  describe("HU-10: Listagem de reservas por laboratório e data", () => {
    test("retorna as reservas ativas do laboratório no dia especificado ordenadas pelo horário de início", () => {
      const rTarde = sistema.solicitarReserva("prof1", "INF1", d("2027-03-03 14:00"), d("2027-03-03 16:00"));
      const rManha = sistema.solicitarReserva("prof2", "INF1", d("2027-03-03 08:00"), d("2027-03-03 10:00"));
      const rNoite = sistema.solicitarReserva("prof1", "INF1", d("2027-03-03 19:00"), d("2027-03-03 21:00"));
      expect(rTarde.ok && rManha.ok && rNoite.ok).toBe(true);

      const lista = sistema.listarReservas("INF1", d("2027-03-03 00:00"));
      expect(lista).toHaveLength(3);
      expect(lista[0].inicio).toEqual(d("2027-03-03 08:00"));
      expect(lista[1].inicio).toEqual(d("2027-03-03 14:00"));
      expect(lista[2].inicio).toEqual(d("2027-03-03 19:00"));
    });

    test("não inclui reservas canceladas, de outros laboratórios ou de outros dias", () => {
      const rAtiva = sistema.solicitarReserva("prof1", "INF1", d("2027-03-03 08:00"), d("2027-03-03 10:00"));
      const rCancelada = sistema.solicitarReserva("prof2", "INF1", d("2027-03-03 10:00"), d("2027-03-03 12:00"));
      const rOutroLab = sistema.solicitarReserva("prof1", "INF2", d("2027-03-03 08:00"), d("2027-03-03 10:00"));
      const rOutroDia = sistema.solicitarReserva("prof1", "INF1", d("2027-03-04 08:00"), d("2027-03-04 10:00"));
      expect(rAtiva.ok && rCancelada.ok && rOutroLab.ok && rOutroDia.ok).toBe(true);

      if (rCancelada.ok) {
        expect(sistema.cancelarReserva("prof2", rCancelada.valor.id).ok).toBe(true);
      }

      const lista = sistema.listarReservas("INF1", d("2027-03-03 15:30"));
      expect(lista).toHaveLength(1);
      if (rAtiva.ok) {
        expect(lista[0].id).toBe(rAtiva.valor.id);
      }
    });
  });
});

```
