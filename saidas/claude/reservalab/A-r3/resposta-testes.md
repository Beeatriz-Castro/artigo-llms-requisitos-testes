```typescript
// arquivo: testes/sistema-reservas.test.ts
import { SistemaReservas } from "../src/sistema-reservas";
import { Laboratorio, Notificador, Reserva, Resultado, Usuario } from "../src/tipos";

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
// Auxiliares
// ---------------------------------------------------------------------------

function valorDe(r: Resultado<Reserva>): Reserva {
  expect(r.ok).toBe(true);
  if (!r.ok) throw new Error("esperava sucesso");
  return r.valor;
}

function reservar(usuarioId: string, labId: string, inicio: string, fim: string) {
  return sistema.solicitarReserva(usuarioId, labId, d(inicio), d(fim));
}

// ---------------------------------------------------------------------------
// Testes
// ---------------------------------------------------------------------------

describe("ReservaLab", () => {
  describe("HU01 - Fazer reserva (professor)", () => {
    test("aceita reserva em horário livre e dentro das regras, registrando como ATIVA", () => {
      const r = reservar("prof1", "INF1", "2027-03-03 14:00", "2027-03-03 16:00");
      const reserva = valorDe(r);
      expect(reserva.status).toBe("ATIVA");
      expect(reserva.laboratorioId).toBe("INF1");
      expect(reserva.usuarioId).toBe("prof1");
    });

    test("recusa reserva que se sobrepõe a uma reserva ativa no mesmo laboratório", () => {
      valorDe(reservar("prof1", "INF1", "2027-03-03 14:00", "2027-03-03 16:00"));
      const r = reservar("prof2", "INF1", "2027-03-03 15:00", "2027-03-03 17:00");
      expect(r.ok).toBe(false);
    });

    test("recusa reserva contida dentro de outra reserva ativa", () => {
      valorDe(reservar("prof1", "INF1", "2027-03-03 14:00", "2027-03-03 18:00"));
      const r = reservar("prof2", "INF1", "2027-03-03 15:00", "2027-03-03 16:00");
      expect(r.ok).toBe(false);
    });

    test("recusa reserva com o mesmo horário exato de uma reserva ativa", () => {
      valorDe(reservar("prof1", "INF1", "2027-03-03 14:00", "2027-03-03 16:00"));
      const r = reservar("prof2", "INF1", "2027-03-03 14:00", "2027-03-03 16:00");
      expect(r.ok).toBe(false);
    });

    test("aceita reserva encostada logo após outra (termina 10h, nova começa 10h)", () => {
      valorDe(reservar("prof1", "INF1", "2027-03-03 08:00", "2027-03-03 10:00"));
      const r = reservar("prof2", "INF1", "2027-03-03 10:00", "2027-03-03 12:00");
      expect(r.ok).toBe(true);
    });

    test("aceita reserva encostada logo antes de outra", () => {
      valorDe(reservar("prof1", "INF1", "2027-03-03 10:00", "2027-03-03 12:00"));
      const r = reservar("prof2", "INF1", "2027-03-03 08:00", "2027-03-03 10:00");
      expect(r.ok).toBe(true);
    });

    test("aceita mesmo horário em laboratório diferente", () => {
      valorDe(reservar("prof1", "INF1", "2027-03-03 14:00", "2027-03-03 16:00"));
      const r = reservar("prof2", "INF2", "2027-03-03 14:00", "2027-03-03 16:00");
      expect(r.ok).toBe(true);
    });

    test("aceita horário que era ocupado por uma reserva cancelada", () => {
      const reserva = valorDe(reservar("prof1", "INF1", "2027-03-03 14:00", "2027-03-03 16:00"));
      expect(sistema.cancelarReserva("prof1", reserva.id).ok).toBe(true);
      const r = reservar("prof2", "INF1", "2027-03-03 14:00", "2027-03-03 16:00");
      expect(r.ok).toBe(true);
    });

    test("recusa reserva em laboratório inexistente", () => {
      const r = reservar("prof1", "XYZ", "2027-03-03 14:00", "2027-03-03 16:00");
      expect(r.ok).toBe(false);
    });

    test("recusa reserva com fim antes do início", () => {
      const r = reservar("prof1", "INF1", "2027-03-03 16:00", "2027-03-03 14:00");
      expect(r.ok).toBe(false);
    });

    test("recusa reserva com fim igual ao início", () => {
      const r = reservar("prof1", "INF1", "2027-03-03 14:00", "2027-03-03 14:00");
      expect(r.ok).toBe(false);
    });
  });

  describe("HU02 - Duração máxima de 4 horas", () => {
    test("aceita reserva de exatamente 4h", () => {
      const r = reservar("prof1", "INF1", "2027-03-03 08:00", "2027-03-03 12:00");
      expect(r.ok).toBe(true);
    });

    test("recusa reserva de mais de 4h", () => {
      const r = reservar("prof1", "INF1", "2027-03-03 08:00", "2027-03-03 12:01");
      expect(r.ok).toBe(false);
    });

    test("recusa reserva bem maior que 4h", () => {
      const r = reservar("prof1", "INF1", "2027-03-03 08:00", "2027-03-03 18:00");
      expect(r.ok).toBe(false);
    });
  });

  describe("HU03 - Antecedência", () => {
    test("recusa início a menos de 24h do pedido", () => {
      const r = reservar("prof1", "INF1", "2027-03-02 07:30", "2027-03-02 09:30");
      expect(r.ok).toBe(false);
    });

    test("recusa início no mesmo dia do pedido", () => {
      const r = reservar("prof1", "INF1", "2027-03-01 14:00", "2027-03-01 16:00");
      expect(r.ok).toBe(false);
    });

    test("recusa início no passado", () => {
      agora = d("2027-03-05 08:00");
      const r = reservar("prof1", "INF1", "2027-03-03 14:00", "2027-03-03 16:00");
      expect(r.ok).toBe(false);
    });

    test("aceita início com pouco mais de 24h de antecedência", () => {
      const r = reservar("prof1", "INF1", "2027-03-02 09:00", "2027-03-02 11:00");
      expect(r.ok).toBe(true);
    });

    test("recusa início a mais de 30 dias do pedido", () => {
      const r = reservar("prof1", "INF1", "2027-03-31 09:00", "2027-03-31 11:00");
      expect(r.ok).toBe(false);
    });

    test("recusa início muito distante (meses à frente)", () => {
      const r = reservar("prof1", "INF1", "2027-05-05 09:00", "2027-05-05 11:00");
      expect(r.ok).toBe(false);
    });

    test("aceita início entre 24h e 30 dias (perto dos 30 dias)", () => {
      const r = reservar("prof1", "INF1", "2027-03-30 14:00", "2027-03-30 16:00");
      expect(r.ok).toBe(true);
    });

    test("antecedência é contada a partir da hora do pedido (relógio)", () => {
      agora = d("2027-03-10 08:00");
      const r = reservar("prof1", "INF1", "2027-04-08 14:00", "2027-04-08 16:00");
      expect(r.ok).toBe(true);
    });
  });

  describe("HU04 - Horário de funcionamento", () => {
    test("aceita reserva em dia útil dentro do horário", () => {
      const r = reservar("prof1", "INF1", "2027-03-03 14:00", "2027-03-03 16:00");
      expect(r.ok).toBe(true);
    });

    test("aceita reserva começando exatamente às 7h em dia útil", () => {
      const r = reservar("prof1", "INF1", "2027-03-03 07:00", "2027-03-03 09:00");
      expect(r.ok).toBe(true);
    });

    test("aceita reserva terminando exatamente às 22h em dia útil", () => {
      const r = reservar("prof1", "INF1", "2027-03-03 20:00", "2027-03-03 22:00");
      expect(r.ok).toBe(true);
    });

    test("recusa reserva que começa antes das 7h em dia útil", () => {
      const r = reservar("prof1", "INF1", "2027-03-03 06:30", "2027-03-03 08:30");
      expect(r.ok).toBe(false);
    });

    test("recusa reserva que termina depois das 22h em dia útil", () => {
      const r = reservar("prof1", "INF1", "2027-03-03 20:30", "2027-03-03 22:30");
      expect(r.ok).toBe(false);
    });

    test("aceita reserva no sábado que termina até as 12h", () => {
      const r = reservar("prof1", "INF1", "2027-03-06 08:00", "2027-03-06 12:00");
      expect(r.ok).toBe(true);
    });

    test("recusa reserva no sábado que termina depois das 12h", () => {
      const r = reservar("prof1", "INF1", "2027-03-06 10:00", "2027-03-06 13:00");
      expect(r.ok).toBe(false);
    });

    test("recusa reserva no sábado à tarde", () => {
      const r = reservar("prof1", "INF1", "2027-03-06 14:00", "2027-03-06 16:00");
      expect(r.ok).toBe(false);
    });

    test("recusa reserva no sábado que começa antes das 7h", () => {
      const r = reservar("prof1", "INF1", "2027-03-06 06:00", "2027-03-06 08:00");
      expect(r.ok).toBe(false);
    });

    test("recusa reserva no domingo", () => {
      const r = reservar("prof1", "INF1", "2027-03-07 09:00", "2027-03-07 11:00");
      expect(r.ok).toBe(false);
    });
  });

  describe("HU05 - Limite de 3 reservas futuras por pessoa", () => {
    function criarTresReservas() {
      return [
        valorDe(reservar("prof1", "INF1", "2027-03-03 10:00", "2027-03-03 12:00")),
        valorDe(reservar("prof1", "INF1", "2027-03-04 10:00", "2027-03-04 12:00")),
        valorDe(reservar("prof1", "INF1", "2027-03-05 10:00", "2027-03-05 12:00")),
      ];
    }

    test("recusa a quarta reserva futura ativa", () => {
      criarTresReservas();
      const r = reservar("prof1", "INF2", "2027-03-08 10:00", "2027-03-08 12:00");
      expect(r.ok).toBe(false);
    });

    test("o limite é por pessoa: outro usuário ainda pode reservar", () => {
      criarTresReservas();
      const r = reservar("prof2", "INF2", "2027-03-08 10:00", "2027-03-08 12:00");
      expect(r.ok).toBe(true);
    });

    test("aceita nova reserva depois que uma das três é cancelada", () => {
      const [primeira] = criarTresReservas();
      expect(sistema.cancelarReserva("prof1", primeira.id).ok).toBe(true);
      const r = reservar("prof1", "INF2", "2027-03-08 10:00", "2027-03-08 12:00");
      expect(r.ok).toBe(true);
    });

    test("aceita nova reserva depois que uma das três já começou", () => {
      criarTresReservas();
      agora = d("2027-03-03 10:30");
      const r = reservar("prof1", "INF2", "2027-03-08 10:00", "2027-03-08 12:00");
      expect(r.ok).toBe(true);
    });
  });

  describe("HU06 - Reserva por monitor", () => {
    test("monitor pode reservar laboratório de informática por até 2h", () => {
      const r = reservar("mon1", "INF1", "2027-03-03 14:00", "2027-03-03 16:00");
      expect(r.ok).toBe(true);
    });

    test("monitor não pode reservar laboratório que não é de informática", () => {
      const r = reservar("mon1", "QUI", "2027-03-03 14:00", "2027-03-03 16:00");
      expect(r.ok).toBe(false);
    });

    test("monitor não pode reservar mais de 2h", () => {
      const r = reservar("mon1", "INF1", "2027-03-03 14:00", "2027-03-03 16:30");
      expect(r.ok).toBe(false);
    });

    test("usuário não cadastrado (aluno que não é monitor) não pode reservar", () => {
      const r = reservar("aluno1", "INF1", "2027-03-03 14:00", "2027-03-03 16:00");
      expect(r.ok).toBe(false);
    });
  });

  describe("RNF06 - Coordenação não reserva", () => {
    test("coordenação não pode fazer reservas", () => {
      const r = reservar("coord", "INF1", "2027-03-03 14:00", "2027-03-03 16:00");
      expect(r.ok).toBe(false);
    });
  });

  describe("HU07 - Cancelar a própria reserva", () => {
    test("autor cancela com 2h ou mais de antecedência e a reserva fica CANCELADA", () => {
      const reserva = valorDe(reservar("prof1", "INF1", "2027-03-03 14:00", "2027-03-03 16:00"));
      const r = sistema.cancelarReserva("prof1", reserva.id);
      const cancelada = valorDe(r);
      expect(cancelada.status).toBe("CANCELADA");
    });

    test("autor cancela faltando exatamente 2h", () => {
      const reserva = valorDe(reservar("prof1", "INF1", "2027-03-03 14:00", "2027-03-03 16:00"));
      agora = d("2027-03-03 12:00");
      const r = sistema.cancelarReserva("prof1", reserva.id);
      expect(r.ok).toBe(true);
    });

    test("autor não pode cancelar faltando menos de 2h", () => {
      const reserva = valorDe(reservar("prof1", "INF1", "2027-03-03 14:00", "2027-03-03 16:00"));
      agora = d("2027-03-03 13:00");
      const r = sistema.cancelarReserva("prof1", reserva.id);
      expect(r.ok).toBe(false);
    });

    test("cancelamento recusado mantém a reserva na agenda", () => {
      const reserva = valorDe(reservar("prof1", "INF1", "2027-03-03 14:00", "2027-03-03 16:00"));
      agora = d("2027-03-03 13:00");
      sistema.cancelarReserva("prof1", reserva.id);
      const agenda = sistema.listarReservas("INF1", d("2027-03-03 00:00"));
      expect(agenda.map((x) => x.id)).toContain(reserva.id);
    });

    test("outro professor (não autor, não coordenação) não pode cancelar", () => {
      const reserva = valorDe(reservar("prof1", "INF1", "2027-03-03 14:00", "2027-03-03 16:00"));
      const r = sistema.cancelarReserva("prof2", reserva.id);
      expect(r.ok).toBe(false);
    });

    test("monitor não autor não pode cancelar reserva de outra pessoa", () => {
      const reserva = valorDe(reservar("prof1", "INF1", "2027-03-03 14:00", "2027-03-03 16:00"));
      const r = sistema.cancelarReserva("mon1", reserva.id);
      expect(r.ok).toBe(false);
    });

    test("recusa cancelamento de reserva inexistente", () => {
      const r = sistema.cancelarReserva("prof1", "nao-existe");
      expect(r.ok).toBe(false);
    });
  });

  describe("HU08 - Cancelar como coordenação", () => {
    test("coordenação cancela reserva de outra pessoa com antecedência", () => {
      const reserva = valorDe(reservar("prof1", "INF1", "2027-03-03 14:00", "2027-03-03 16:00"));
      const cancelada = valorDe(sistema.cancelarReserva("coord", reserva.id));
      expect(cancelada.status).toBe("CANCELADA");
    });

    test("coordenação cancela faltando menos de 2h para o início", () => {
      const reserva = valorDe(reservar("prof1", "INF1", "2027-03-03 14:00", "2027-03-03 16:00"));
      agora = d("2027-03-03 13:30");
      const cancelada = valorDe(sistema.cancelarReserva("coord", reserva.id));
      expect(cancelada.status).toBe("CANCELADA");
    });

    test("coordenação cancela reserva já em andamento", () => {
      const reserva = valorDe(reservar("prof1", "INF1", "2027-03-03 14:00", "2027-03-03 16:00"));
      agora = d("2027-03-03 15:00");
      const r = sistema.cancelarReserva("coord", reserva.id);
      expect(r.ok).toBe(true);
    });
  });

  describe("HU09 - Aviso ao técnico sobre cancelamentos", () => {
    test("cancelamento pelo autor notifica o e-mail do técnico do laboratório", () => {
      const reserva = valorDe(reservar("prof1", "INF1", "2027-03-03 14:00", "2027-03-03 16:00"));
      expect(sistema.cancelarReserva("prof1", reserva.id).ok).toBe(true);
      expect(notificador.notificar).toHaveBeenCalledWith("tec.inf1@ufc.br", expect.any(String));
    });

    test("cancelamento pela coordenação notifica o e-mail do técnico do laboratório", () => {
      const reserva = valorDe(reservar("prof1", "QUI", "2027-03-03 14:00", "2027-03-03 16:00"));
      expect(sistema.cancelarReserva("coord", reserva.id).ok).toBe(true);
      expect(notificador.notificar).toHaveBeenCalledWith("tec.qui@ufc.br", expect.any(String));
    });

    test("o aviso vai para o técnico do laboratório certo, não de outro", () => {
      const reserva = valorDe(reservar("prof1", "INF2", "2027-03-03 14:00", "2027-03-03 16:00"));
      expect(sistema.cancelarReserva("prof1", reserva.id).ok).toBe(true);
      expect(notificador.notificar).toHaveBeenCalledWith("tec.inf2@ufc.br", expect.any(String));
      expect(notificador.notificar).not.toHaveBeenCalledWith("tec.inf1@ufc.br", expect.anything());
    });
  });

  describe("HU10 - Agenda do dia", () => {
    test("lista as reservas ativas do laboratório na data em ordem crescente de início", () => {
      const c = valorDe(reservar("prof1", "INF1", "2027-03-03 18:00", "2027-03-03 20:00"));
      const a = valorDe(reservar("prof2", "INF1", "2027-03-03 08:00", "2027-03-03 10:00"));
      const b = valorDe(reservar("mon1", "INF1", "2027-03-03 13:00", "2027-03-03 15:00"));

      const agenda = sistema.listarReservas("INF1", d("2027-03-03 00:00"));
      expect(agenda.map((x) => x.id)).toEqual([a.id, b.id, c.id]);
      agenda.forEach((x) => expect(x.status).toBe("ATIVA"));
    });

    test("não mostra reservas canceladas", () => {
      const a = valorDe(reservar("prof1", "INF1", "2027-03-03 08:00", "2027-03-03 10:00"));
      const b = valorDe(reservar("prof2", "INF1", "2027-03-03 13:00", "2027-03-03 15:00"));
      expect(sistema.cancelarReserva("prof1", a.id).ok).toBe(true);

      const agenda = sistema.listarReservas("INF1", d("2027-03-03 00:00"));
      expect(agenda.map((x) => x.id)).toEqual([b.id]);
    });

    test("não mostra reservas de outros laboratórios nem de outros dias", () => {
      const a = valorDe(reservar("prof1", "INF1", "2027-03-03 08:00", "2027-03-03 10:00"));
      valorDe(reservar("prof2", "INF2", "2027-03-03 08:00", "2027-03-03 10:00"));
      valorDe(reservar("prof2", "INF1", "2027-03-04 08:00", "2027-03-04 10:00"));

      const agenda = sistema.listarReservas("INF1", d("2027-03-03 00:00"));
      expect(agenda.map((x) => x.id)).toEqual([a.id]);
    });

    test("retorna lista vazia para dia sem reservas", () => {
      const agenda = sistema.listarReservas("INF1", d("2027-03-03 00:00"));
      expect(agenda).toEqual([]);
    });

    test("a consulta funciona com qualquer horário dentro da data informada", () => {
      const a = valorDe(reservar("prof1", "INF1", "2027-03-03 08:00", "2027-03-03 10:00"));
      const agenda = sistema.listarReservas("INF1", d("2027-03-03 15:45"));
      expect(agenda.map((x) => x.id)).toEqual([a.id]);
    });
  });
});
```
