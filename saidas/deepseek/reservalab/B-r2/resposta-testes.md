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
  // HU-01: Somente professores e monitores fazem reservas
  test("HU-01: professor com laboratório livre e reserva válida tem reserva aceita e ativa", () => {
    const r = sistema.solicitarReserva("prof1", "INF1", d("2027-03-02 10:00"), d("2027-03-02 12:00"));
    expect(r.ok).toBe(true);
    if (r.ok) {
      expect(r.valor.status).toBe("ATIVA");
      expect(r.valor.laboratorioId).toBe("INF1");
      expect(r.valor.usuarioId).toBe("prof1");
    }
  });

  test("HU-01: coordenação não pode fazer reserva", () => {
    const r = sistema.solicitarReserva("coord", "INF1", d("2027-03-02 10:00"), d("2027-03-02 12:00"));
    expect(r.ok).toBe(false);
  });

  // HU-02: Máximo de 4 horas
  test("HU-02: professor pode reservar exatamente 4 horas", () => {
    const r = sistema.solicitarReserva("prof1", "INF1", d("2027-03-02 10:00"), d("2027-03-02 14:00"));
    expect(r.ok).toBe(true);
  });

  test("HU-02: professor não pode reservar mais de 4 horas", () => {
    const r = sistema.solicitarReserva("prof1", "INF1", d("2027-03-02 10:00"), d("2027-03-02 14:01"));
    expect(r.ok).toBe(false);
  });

  // HU-03: Monitor — até 2 horas apenas em laboratório de informática
  test("HU-03: monitor pode reservar exatamente 2 horas em laboratório de informática", () => {
    const r = sistema.solicitarReserva("mon1", "INF1", d("2027-03-02 10:00"), d("2027-03-02 12:00"));
    expect(r.ok).toBe(true);
  });

  test("HU-03: monitor não pode reservar mais de 2 horas", () => {
    const r = sistema.solicitarReserva("mon1", "INF1", d("2027-03-02 10:00"), d("2027-03-02 12:01"));
    expect(r.ok).toBe(false);
  });

  test("HU-03: monitor não pode reservar laboratório que não seja de informática", () => {
    const r = sistema.solicitarReserva("mon1", "QUI", d("2027-03-02 10:00"), d("2027-03-02 12:00"));
    expect(r.ok).toBe(false);
  });

  test("HU-03: professor pode reservar 3 horas em laboratório que não é de informática", () => {
    const r = sistema.solicitarReserva("prof1", "QUI", d("2027-03-02 10:00"), d("2027-03-02 13:00"));
    expect(r.ok).toBe(true);
  });

  // HU-04: Antecedência mínima de 24h e máxima de 30 dias
  test("HU-04: reserva com exatamente 24 horas de antecedência é aceita", () => {
    // agora = 2027-03-01 08:00; início = 2027-03-02 08:00
    const r = sistema.solicitarReserva("prof1", "INF1", d("2027-03-02 08:00"), d("2027-03-02 10:00"));
    expect(r.ok).toBe(true);
  });

  test("HU-04: reserva com menos de 24 horas de antecedência é recusada", () => {
    // agora = 2027-03-01 08:00; início = 2027-03-02 07:59
    const r = sistema.solicitarReserva("prof1", "INF1", d("2027-03-02 07:59"), d("2027-03-02 09:59"));
    expect(r.ok).toBe(false);
  });

  test("HU-04: reserva com exatamente 30 dias de antecedência é aceita", () => {
    // agora = 2027-03-01 08:00; início = 2027-03-31 08:00
    const r = sistema.solicitarReserva("prof1", "INF1", d("2027-03-31 08:00"), d("2027-03-31 10:00"));
    expect(r.ok).toBe(true);
  });

  test("HU-04: reserva com mais de 30 dias de antecedência é recusada", () => {
    // agora = 2027-03-01 08:00; início = 2027-03-31 08:01
    const r = sistema.solicitarReserva("prof1", "INF1", d("2027-03-31 08:01"), d("2027-03-31 10:01"));
    expect(r.ok).toBe(false);
  });

  // HU-05: Horário de funcionamento
  test("HU-05: segunda a sexta, reserva das 7h às 9h é aceita", () => {
    const r = sistema.solicitarReserva("prof1", "INF1", d("2027-03-02 07:00"), d("2027-03-02 09:00"));
    expect(r.ok).toBe(true);
  });

  test("HU-05: segunda a sexta, reserva das 20h às 22h é aceita", () => {
    const r = sistema.solicitarReserva("prof1", "INF1", d("2027-03-02 20:00"), d("2027-03-02 22:00"));
    expect(r.ok).toBe(true);
  });

  test("HU-05: segunda a sexta, reserva que começa antes das 7h é recusada", () => {
    const r = sistema.solicitarReserva("prof1", "INF1", d("2027-03-02 06:59"), d("2027-03-02 09:00"));
    expect(r.ok).toBe(false);
  });

  test("HU-05: segunda a sexta, reserva que termina depois das 22h é recusada", () => {
    const r = sistema.solicitarReserva("prof1", "INF1", d("2027-03-02 20:00"), d("2027-03-02 22:01"));
    expect(r.ok).toBe(false);
  });

  test("HU-05: sábado, reserva das 8h ao meio-dia é aceita", () => {
    // 2027-03-06 é sábado
    const r = sistema.solicitarReserva("prof1", "INF1", d("2027-03-06 08:00"), d("2027-03-06 12:00"));
    expect(r.ok).toBe(true);
  });

  test("HU-05: sábado, reserva que termina depois do meio-dia é recusada", () => {
    const r = sistema.solicitarReserva("prof1", "INF1", d("2027-03-06 10:00"), d("2027-03-06 12:01"));
    expect(r.ok).toBe(false);
  });

  test("HU-05: domingo, reserva em qualquer horário é recusada", () => {
    // 2027-03-07 é domingo
    const r = sistema.solicitarReserva("prof1", "INF1", d("2027-03-07 10:00"), d("2027-03-07 12:00"));
    expect(r.ok).toBe(false);
  });

  test("HU-05: reserva que começa em um dia e termina no dia seguinte é recusada", () => {
    const r = sistema.solicitarReserva("prof1", "INF1", d("2027-03-02 20:00"), d("2027-03-03 09:00"));
    expect(r.ok).toBe(false);
  });

  // HU-06: Conflito de horários no mesmo laboratório
  test("HU-06: reserva sobreposta no início é recusada", () => {
    sistema.solicitarReserva("prof1", "INF1", d("2027-03-02 10:00"), d("2027-03-02 12:00"));
    const r = sistema.solicitarReserva("prof2", "INF1", d("2027-03-02 11:00"), d("2027-03-02 13:00"));
    expect(r.ok).toBe(false);
  });

  test("HU-06: reserva sobreposta no fim é recusada", () => {
    sistema.solicitarReserva("prof1", "INF1", d("2027-03-02 10:00"), d("2027-03-02 12:00"));
    const r = sistema.solicitarReserva("prof2", "INF1", d("2027-03-02 09:00"), d("2027-03-02 11:00"));
    expect(r.ok).toBe(false);
  });

  test("HU-06: reserva que começa exatamente quando a outra termina é aceita", () => {
    sistema.solicitarReserva("prof1", "INF1", d("2027-03-02 10:00"), d("2027-03-02 12:00"));
    const r = sistema.solicitarReserva("prof2", "INF1", d("2027-03-02 12:00"), d("2027-03-02 13:00"));
    expect(r.ok).toBe(true);
  });

  test("HU-06: reserva que termina exatamente quando a outra começa é aceita", () => {
    sistema.solicitarReserva("prof1", "INF1", d("2027-03-02 10:00"), d("2027-03-02 12:00"));
    const r = sistema.solicitarReserva("prof2", "INF1", d("2027-03-02 08:00"), d("2027-03-02 10:00"));
    expect(r.ok).toBe(true);
  });

  test("HU-06: reserva em outro laboratório no mesmo horário é aceita", () => {
    sistema.solicitarReserva("prof1", "INF1", d("2027-03-02 10:00"), d("2027-03-02 12:00"));
    const r = sistema.solicitarReserva("prof2", "INF2", d("2027-03-02 10:00"), d("2027-03-02 12:00"));
    expect(r.ok).toBe(true);
  });

  test("HU-06: reserva em horário de reserva cancelada é aceita", () => {
    const reserva = sistema.solicitarReserva("prof1", "INF1", d("2027-03-02 10:00"), d("2027-03-02 12:00"));
    expect(reserva.ok).toBe(true);
    if (reserva.ok) {
      const cancelamento = sistema.cancelarReserva("prof1", reserva.valor.id);
      expect(cancelamento.ok).toBe(true);
    }
    const r = sistema.solicitarReserva("prof2", "INF1", d("2027-03-02 10:00"), d("2027-03-02 12:00"));
    expect(r.ok).toBe(true);
  });

  // HU-07: Limite de três reservas futuras por pessoa
  test("HU-07: professor com três reservas futuras não pode pedir a quarta", () => {
    expect(sistema.solicitarReserva("prof1", "INF1", d("2027-03-02 08:00"), d("2027-03-02 10:00")).ok).toBe(true);
    expect(sistema.solicitarReserva("prof1", "INF2", d("2027-03-02 10:00"), d("2027-03-02 12:00")).ok).toBe(true);
    expect(sistema.solicitarReserva("prof1", "QUI", d("2027-03-02 12:00"), d("2027-03-02 14:00")).ok).toBe(true);
    const r = sistema.solicitarReserva("prof1", "INF1", d("2027-03-02 14:00"), d("2027-03-02 16:00"));
    expect(r.ok).toBe(false);
  });

  test("HU-07: limite é por pessoa; outro professor ainda pode reservar", () => {
    expect(sistema.solicitarReserva("prof1", "INF1", d("2027-03-02 08:00"), d("2027-03-02 10:00")).ok).toBe(true);
    expect(sistema.solicitarReserva("prof1", "INF2", d("2027-03-02 10:00"), d("2027-03-02 12:00")).ok).toBe(true);
    expect(sistema.solicitarReserva("prof1", "QUI", d("2027-03-02 12:00"), d("2027-03-02 14:00")).ok).toBe(true);
    const r = sistema.solicitarReserva("prof2", "INF1", d("2027-03-02 14:00"), d("2027-03-02 16:00"));
    expect(r.ok).toBe(true);
  });

  test("HU-07: após cancelar uma reserva, professor pode pedir outra", () => {
    const r1 = sistema.solicitarReserva("prof1", "INF1", d("2027-03-02 08:00"), d("2027-03-02 10:00"));
    expect(r1.ok).toBe(true);
    expect(sistema.solicitarReserva("prof1", "INF2", d("2027-03-02 10:00"), d("2027-03-02 12:00")).ok).toBe(true);
    expect(sistema.solicitarReserva("prof1", "QUI", d("2027-03-02 12:00"), d("2027-03-02 14:00")).ok).toBe(true);
    if (r1.ok) {
      expect(sistema.cancelarReserva("prof1", r1.valor.id).ok).toBe(true);
    }
    const r = sistema.solicitarReserva("prof1", "INF1", d("2027-03-02 14:00"), d("2027-03-02 16:00"));
    expect(r.ok).toBe(true);
  });

  test("HU-07: reserva que já começou não conta para o limite de futuras", () => {
    const r1 = sistema.solicitarReserva("prof1", "INF1", d("2027-03-02 08:00"), d("2027-03-02 10:00"));
    expect(r1.ok).toBe(true);
    expect(sistema.solicitarReserva("prof1", "INF2", d("2027-03-02 10:00"), d("2027-03-02 12:00")).ok).toBe(true);
    expect(sistema.solicitarReserva("prof1", "QUI", d("2027-03-02 12:00"), d("2027-03-02 14:00")).ok).toBe(true);
    // avança o tempo para depois do início da primeira reserva
    agora = d("2027-03-02 09:00");
    const r = sistema.solicitarReserva("prof1", "INF1", d("2027-03-02 14:00"), d("2027-03-02 16:00"));
    expect(r.ok).toBe(true);
  });

  // HU-08: Cancelamento
  test("HU-08: quem fez a reserva pode cancelar com exatamente 2 horas de antecedência", () => {
    const reserva = sistema.solicitarReserva("prof1", "INF1", d("2027-03-02 10:00"), d("2027-03-02 12:00"));
    expect(reserva.ok).toBe(true);
    agora = d("2027-03-02 08:00");
    if (reserva.ok) {
      const r = sistema.cancelarReserva("prof1", reserva.valor.id);
      expect(r.ok).toBe(true);
      if (r.ok) expect(r.valor.status).toBe("CANCELADA");
    }
  });

  test("HU-08: quem fez a reserva não pode cancelar com menos de 2 horas de antecedência", () => {
    const reserva = sistema.solicitarReserva("prof1", "INF1", d("2027-03-02 10:00"), d("2027-03-02 12:00"));
    expect(reserva.ok).toBe(true);
    agora = d("2027-03-02 08:01");
    if (reserva.ok) {
      const r = sistema.cancelarReserva("prof1", reserva.valor.id);
      expect(r.ok).toBe(false);
    }
  });

  test("HU-08: professor não pode cancelar reserva de outro professor", () => {
    const reserva = sistema.solicitarReserva("prof1", "INF1", d("2027-03-02 10:00"), d("2027-03-02 12:00"));
    expect(reserva.ok).toBe(true);
    if (reserva.ok) {
      const r = sistema.cancelarReserva("prof2", reserva.valor.id);
      expect(r.ok).toBe(false);
    }
  });

  test("HU-08: coordenação pode cancelar reserva com menos de 2 horas de antecedência", () => {
    const reserva = sistema.solicitarReserva("prof1", "INF1", d("2027-03-02 10:00"), d("2027-03-02 12:00"));
    expect(reserva.ok).toBe(true);
    agora = d("2027-03-02 09:30");
    if (reserva.ok) {
      const r = sistema.cancelarReserva("coord", reserva.valor.id);
      expect(r.ok).toBe(true);
      if (r.ok) expect(r.valor.status).toBe("CANCELADA");
    }
  });

  test("HU-08: coordenação pode cancelar reserva que já começou", () => {
    const reserva = sistema.solicitarReserva("prof1", "INF1", d("2027-03-02 10:00"), d("2027-03-02 12:00"));
    expect(reserva.ok).toBe(true);
    agora = d("2027-03-02 10:30");
    if (reserva.ok) {
      const r = sistema.cancelarReserva("coord", reserva.valor.id);
      expect(r.ok).toBe(true);
      if (r.ok) expect(r.valor.status).toBe("CANCELADA");
    }
  });

  // HU-09: Notificação ao técnico no cancelamento
  test("HU-09: ao cancelar, o técnico do laboratório recebe aviso no seu e-mail", () => {
    const reserva = sistema.solicitarReserva("prof1", "INF1", d("2027-03-02 10:00"), d("2027-03-02 12:00"));
    expect(reserva.ok).toBe(true);
    if (reserva.ok) {
      notificador.notificar.mockClear();
      const r = sistema.cancelarReserva("prof1", reserva.valor.id);
      expect(r.ok).toBe(true);
      expect(notificador.notificar).toHaveBeenCalled();
      const destinatarios = notificador.notificar.mock.calls.map((c) => c[0]);
      expect(destinatarios).toContain("tec.inf1@ufc.br");
    }
  });

  test("HU-09: cancelamento recusado não gera notificação", () => {
    const reserva = sistema.solicitarReserva("prof1", "INF1", d("2027-03-02 10:00"), d("2027-03-02 12:00"));
    expect(reserva.ok).toBe(true);
    agora = d("2027-03-02 08:01"); // menos de 2h
    if (reserva.ok) {
      notificador.notificar.mockClear();
      const r = sistema.cancelarReserva("prof1", reserva.valor.id);
      expect(r.ok).toBe(false);
      expect(notificador.notificar).not.toHaveBeenCalled();
    }
  });

  // HU-10: Listagem de reservas por laboratório e dia
  test("HU-10: listagem retorna reservas em ordem de horário de início", () => {
    expect(sistema.solicitarReserva("prof1", "INF1", d("2027-03-02 12:00"), d("2027-03-02 14:00")).ok).toBe(true);
    expect(sistema.solicitarReserva("prof2", "INF1", d("2027-03-02 08:00"), d("2027-03-02 10:00")).ok).toBe(true);
    expect(sistema.solicitarReserva("prof1", "INF1", d("2027-03-02 10:00"), d("2027-03-02 12:00")).ok).toBe(true);
    const lista = sistema.listarReservas("INF1", d("2027-03-02 00:00"));
    expect(lista).toHaveLength(3);
    const inicios = lista.map((r) => r.inicio.getTime());
    expect(inicios).toEqual([...inicios].sort((a, b) => a - b));
  });

  test("HU-10: reserva cancelada não aparece na listagem", () => {
    const r1 = sistema.solicitarReserva("prof1", "INF1", d("2027-03-02 08:00"), d("2027-03-02 10:00"));
    expect(r1.ok).toBe(true);
    expect(sistema.solicitarReserva("prof2", "INF1", d("2027-03-02 10:00"), d("2027-03-02 12:00")).ok).toBe(true);
    if (r1.ok) {
      expect(sistema.cancelarReserva("prof1", r1.valor.id).ok).toBe(true);
    }
    const lista = sistema.listarReservas("INF1", d("2027-03-02 00:00"));
    expect(lista).toHaveLength(1);
    expect(lista[0].id).not.toBe(r1.ok ? r1.valor.id : "");
  });

  test("HU-10: listagem não inclui reservas de outros laboratórios ou outros dias", () => {
    expect(sistema.solicitarReserva("prof1", "INF1", d("2027-03-02 08:00"), d("2027-03-02 10:00")).ok).toBe(true);
    expect(sistema.solicitarReserva("prof1", "INF2", d("2027-03-02 08:00"), d("2027-03-02 10:00")).ok).toBe(true);
    expect(sistema.solicitarReserva("prof2", "INF1", d("2027-03-03 08:00"), d("2027-03-03 10:00")).ok).toBe(true);
    const lista = sistema.listarReservas("INF1", d("2027-03-02 00:00"));
    expect(lista).toHaveLength(1);
    expect(lista[0].laboratorioId).toBe("INF1");
    expect(lista[0].inicio.getDate()).toBe(2);
  });
});
```
