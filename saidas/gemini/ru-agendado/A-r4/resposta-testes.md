// arquivo: testes/sistema-ru-agendado.test.ts
import { SistemaRU } from "../src/sistema-ru-agendado";
import { Notificador, Usuario } from "../src/tipos";

// ---------------------------------------------------------------------------
// Preparação (pode usar e adaptar à vontade)
// ---------------------------------------------------------------------------

// Momento no horário local: d("2027-03-01 08:00") = 1º de março de 2027, 8h.
const d = (texto: string) => new Date(texto.replace(" ", "T"));

// Só o dia, no horário local: dia("2027-03-03") = 3 de março de 2027.
// (Não use new Date("2027-03-03"): sem horário, o JavaScript lê como meia-noite UTC,
// que no Brasil ainda é o dia anterior.)
const dia = (texto: string) => {
const [ano, mes, numero] = texto.split("-").map(Number);
return new Date(ano, mes - 1, numero);
};

const usuarios: Usuario[] = [
{ id: "est1", nome: "Lucas", perfil: "ESTUDANTE", email: "lucas@alu.ufc.br" },
{ id: "est2", nome: "Bia", perfil: "ESTUDANTE", email: "bia@alu.ufc.br" },
{ id: "est3", nome: "Caio", perfil: "ESTUDANTE", email: "caio@alu.ufc.br" },
{ id: "est4", nome: "Duda", perfil: "ESTUDANTE", email: "duda@alu.ufc.br" },
{ id: "srv1", nome: "Prof. Marcos", perfil: "SERVIDOR", email: "marcos@ufc.br" },
{ id: "adm", nome: "Fátima (administração)", perfil: "ADMINISTRACAO", email: "ru@ufc.br" },
];

// Vagas pequenas para os testes: 3 no almoço e 2 no jantar de cada dia.
const vagas = { ALMOCO: 3, JANTAR: 2 };

// Momento atual para o sistema. Para "avançar o tempo" dentro de um teste,
// basta mudar esta variável (ex.: agora = d("2027-03-02 10:00");).
let agora: Date;
let notificador: { notificar: jest.Mock };
let sistema: SistemaRU;

beforeEach(() => {
agora = d("2027-03-01 08:00"); // segunda-feira, 1º de março de 2027, 8h
notificador = { notificar: jest.fn() }; // registra as notificações enviadas
sistema = new SistemaRU({
usuarios,
vagas,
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

describe("RU Agendado", () => {
describe("HU-01 — Realizar reserva de refeição (perfis, dias e turnos)", () => {
test("estudante consegue reservar almoço de segunda a sábado", () => {
const segunda = dia("2027-03-01");
const sabado = dia("2027-03-06");

```
  const resSegunda = sistema.reservarRefeicao("est1", segunda, "ALMOCO", "TRADICIONAL");
  const resSabado = sistema.reservarRefeicao("est1", sabado, "ALMOCO", "VEGETARIANO");

  expect(resSegunda.ok).toBe(true);
  if (resSegunda.ok) {
    expect(resSegunda.valor.usuarioId).toBe("est1");
    expect(resSegunda.valor.refeicao).toBe("ALMOCO");
    expect(resSegunda.valor.prato).toBe("TRADICIONAL");
    expect(resSegunda.valor.status).toBe("ATIVA");
  }
  expect(resSabado.ok).toBe(true);
});

test("estudante consegue reservar jantar de segunda a sexta", () => {
  const sexta = dia("2027-03-05");
  const res = sistema.reservarRefeicao("est1", sexta, "JANTAR", "VEGETARIANO");

  expect(res.ok).toBe(true);
  if (res.ok) {
    expect(res.valor.refeicao).toBe("JANTAR");
    expect(res.valor.prato).toBe("VEGETARIANO");
  }
});

test("não permite reservar jantar no sábado", () => {
  const sabado = dia("2027-03-06");
  const res = sistema.reservarRefeicao("est1", sabado, "JANTAR", "TRADICIONAL");

  expect(res.ok).toBe(false);
});

test("servidor consegue reservar almoço de segunda a sexta-feira", () => {
  const quarta = dia("2027-03-03");
  const res = sistema.reservarRefeicao("srv1", quarta, "ALMOCO", "TRADICIONAL");

  expect(res.ok).toBe(true);
  if (res.ok) {
    expect(res.valor.usuarioId).toBe("srv1");
  }
});

test("servidor não pode reservar jantar nem almoço aos sábados", () => {
  const segunda = dia("2027-03-01");
  const sabado = dia("2027-03-06");

  const resJantar = sistema.reservarRefeicao("srv1", segunda, "JANTAR", "TRADICIONAL");
  const resSabado = sistema.reservarRefeicao("srv1", sabado, "ALMOCO", "TRADICIONAL");

  expect(resJantar.ok).toBe(false);
  expect(resSabado.ok).toBe(false);
});

test("não permite reservar nenhuma refeição aos domingos", () => {
  const domingo = dia("2027-03-07");

  const resAlmoco = sistema.reservarRefeicao("est1", domingo, "ALMOCO", "TRADICIONAL");
  const resJantar = sistema.reservarRefeicao("est1", domingo, "JANTAR", "VEGETARIANO");

  expect(resAlmoco.ok).toBe(false);
  expect(resJantar.ok).toBe(false);
});

test("administração não pode realizar reservas de refeição", () => {
  const segunda = dia("2027-03-01");
  const res = sistema.reservarRefeicao("adm", segunda, "ALMOCO", "TRADICIONAL");

  expect(res.ok).toBe(false);
});

test("ignora o horário informado no parâmetro data, considerando apenas o dia", () => {
  const segundaComHorario = d("2027-03-01 23:45");
  const res = sistema.reservarRefeicao("est1", segundaComHorario, "ALMOCO", "TRADICIONAL");

  expect(res.ok).toBe(true);
});

test("rejeita reserva para usuário inexistente", () => {
  const segunda = dia("2027-03-01");
  const res = sistema.reservarRefeicao("inexistente", segunda, "ALMOCO", "TRADICIONAL");

  expect(res.ok).toBe(false);
});

```

});

describe("HU-02 — Validar prazos e antecedência máxima de reserva", () => {
test("aceita reserva de almoço do dia atual exatamente até as 09h00", () => {
agora = d("2027-03-01 09:00");
const res = sistema.reservarRefeicao("est1", dia("2027-03-01"), "ALMOCO", "TRADICIONAL");

```
  expect(res.ok).toBe(true);
});

test("rejeita reserva de almoço do dia atual após as 09h00", () => {
  agora = d("2027-03-01 09:01");
  const res = sistema.reservarRefeicao("est1", dia("2027-03-01"), "ALMOCO", "TRADICIONAL");

  expect(res.ok).toBe(false);
});

test("aceita reserva de jantar do dia atual exatamente até as 15h00", () => {
  agora = d("2027-03-01 15:00");
  const res = sistema.reservarRefeicao("est1", dia("2027-03-01"), "JANTAR", "VEGETARIANO");

  expect(res.ok).toBe(true);
});

test("rejeita reserva de jantar do dia atual após as 15h00", () => {
  agora = d("2027-03-01 15:01");
  const res = sistema.reservarRefeicao("est1", dia("2027-03-01"), "JANTAR", "VEGETARIANO");

  expect(res.ok).toBe(false);
});

test("rejeita reserva para data no passado", () => {
  agora = d("2027-03-03 08:00");
  const res = sistema.reservarRefeicao("est1", dia("2027-03-02"), "ALMOCO", "TRADICIONAL");

  expect(res.ok).toBe(false);
});

test("permite reserva com até 7 dias de antecedência", () => {
  // agora = segunda-feira, 2027-03-01 08:00; +7 dias = segunda-feira, 2027-03-08
  const proximaSegunda = dia("2027-03-08");
  const res = sistema.reservarRefeicao("est1", proximaSegunda, "ALMOCO", "TRADICIONAL");

  expect(res.ok).toBe(true);
});

test("bloqueia reserva com mais de 7 dias de antecedência", () => {
  // agora = segunda-feira, 2027-03-01 08:00; +8 dias = terça-feira, 2027-03-09
  const tercaSeguinte = dia("2027-03-09");
  const res = sistema.reservarRefeicao("est1", tercaSeguinte, "ALMOCO", "TRADICIONAL");

  expect(res.ok).toBe(false);
});

```

});

describe("HU-03 — Impedir reservas duplicadas na mesma refeição", () => {
test("bloqueia segunda reserva do mesmo usuário para a mesma refeição no mesmo dia", () => {
const segunda = dia("2027-03-01");
const primeira = sistema.reservarRefeicao("est1", segunda, "ALMOCO", "TRADICIONAL");
const duplicada = sistema.reservarRefeicao("est1", segunda, "ALMOCO", "VEGETARIANO");

```
  expect(primeira.ok).toBe(true);
  expect(duplicada.ok).toBe(false);
});

test("permite que o mesmo usuário reserve almoço e jantar no mesmo dia", () => {
  const segunda = dia("2027-03-01");
  const almoco = sistema.reservarRefeicao("est1", segunda, "ALMOCO", "TRADICIONAL");
  const jantar = sistema.reservarRefeicao("est1", segunda, "JANTAR", "VEGETARIANO");

  expect(almoco.ok).toBe(true);
  expect(jantar.ok).toBe(true);
});

test("permite reservar novamente após cancelar a reserva anterior na mesma refeição", () => {
  const segunda = dia("2027-03-01");
  const primeira = sistema.reservarRefeicao("est1", segunda, "ALMOCO", "TRADICIONAL");
  expect(primeira.ok).toBe(true);

  if (primeira.ok) {
    const cancelamento = sistema.cancelarReserva("est1", primeira.valor.id);
    expect(cancelamento.ok).toBe(true);
  }

  const novaReserva = sistema.reservarRefeicao("est1", segunda, "ALMOCO", "VEGETARIANO");
  expect(novaReserva.ok).toBe(true);
});

```

});

describe("HU-04 — Controlar limite de vagas por refeição", () => {
test("bloqueia novas reservas quando o limite de vagas da refeição é atingido", () => {
const segunda = dia("2027-03-01");
// vagas.ALMOCO = 3
expect(sistema.reservarRefeicao("est1", segunda, "ALMOCO", "TRADICIONAL").ok).toBe(true);
expect(sistema.reservarRefeicao("est2", segunda, "ALMOCO", "TRADICIONAL").ok).toBe(true);
expect(sistema.reservarRefeicao("est3", segunda, "ALMOCO", "VEGETARIANO").ok).toBe(true);

```
  const quartaReserva = sistema.reservarRefeicao("est4", segunda, "ALMOCO", "TRADICIONAL");
  expect(quartaReserva.ok).toBe(false);
});

test("respeita limites distintos entre almoço e jantar e entre dias diferentes", () => {
  const segunda = dia("2027-03-01");
  const terca = dia("2027-03-02");
  // vagas.JANTAR = 2
  expect(sistema.reservarRefeicao("est1", segunda, "JANTAR", "TRADICIONAL").ok).toBe(true);
  expect(sistema.reservarRefeicao("est2", segunda, "JANTAR", "VEGETARIANO").ok).toBe(true);
  expect(sistema.reservarRefeicao("est3", segunda, "JANTAR", "TRADICIONAL").ok).toBe(false);

  // Jantar de terça ainda possui vagas disponíveis
  expect(sistema.reservarRefeicao("est3", terca, "JANTAR", "TRADICIONAL").ok).toBe(true);
});

```

});

describe("HU-05 — Limitar reservas simultâneas futuras por pessoa", () => {
test("bloqueia a 5ª reserva futura simultânea de um mesmo usuário", () => {
expect(sistema.reservarRefeicao("est1", dia("2027-03-01"), "ALMOCO", "TRADICIONAL").ok).toBe(true);
expect(sistema.reservarRefeicao("est1", dia("2027-03-01"), "JANTAR", "TRADICIONAL").ok).toBe(true);
expect(sistema.reservarRefeicao("est1", dia("2027-03-02"), "ALMOCO", "TRADICIONAL").ok).toBe(true);
expect(sistema.reservarRefeicao("est1", dia("2027-03-02"), "JANTAR", "TRADICIONAL").ok).toBe(true);

```
  const quinta = sistema.reservarRefeicao("est1", dia("2027-03-03"), "ALMOCO", "TRADICIONAL");
  expect(quinta.ok).toBe(false);
});

test("libera saldo quando o horário de servir da refeição se inicia (11h00 almoço / 17h00 jantar)", () => {
  expect(sistema.reservarRefeicao("est1", dia("2027-03-01"), "ALMOCO", "TRADICIONAL").ok).toBe(true);
  expect(sistema.reservarRefeicao("est1", dia("2027-03-01"), "JANTAR", "TRADICIONAL").ok).toBe(true);
  expect(sistema.reservarRefeicao("est1", dia("2027-03-02"), "ALMOCO", "TRADICIONAL").ok).toBe(true);
  expect(sistema.reservarRefeicao("est1", dia("2027-03-02"), "JANTAR", "TRADICIONAL").ok).toBe(true);

  // Antes das 11h00 do dia 01/03, ainda está bloqueado
  agora = d("2027-03-01 10:59");
  expect(sistema.reservarRefeicao("est1", dia("2027-03-03"), "ALMOCO", "TRADICIONAL").ok).toBe(false);

  // Às 11h00 do dia 01/03, o almoço inicia e libera 1 vaga no limite de 4
  agora = d("2027-03-01 11:00");
  expect(sistema.reservarRefeicao("est1", dia("2027-03-03"), "ALMOCO", "TRADICIONAL").ok).toBe(true);

  // Agora está novamente com 4 reservas futuras até às 17h00
  agora = d("2027-03-01 16:59");
  expect(sistema.reservarRefeicao("est1", dia("2027-03-03"), "JANTAR", "TRADICIONAL").ok).toBe(false);

  // Às 17h00 do dia 01/03, o jantar inicia e libera mais 1 vaga no limite
  agora = d("2027-03-01 17:00");
  expect(sistema.reservarRefeicao("est1", dia("2027-03-03"), "JANTAR", "TRADICIONAL").ok).toBe(true);
});

test("libera saldo quando uma das 4 reservas futuras é cancelada", () => {
  const r1 = sistema.reservarRefeicao("est1", dia("2027-03-01"), "ALMOCO", "TRADICIONAL");
  expect(r1.ok).toBe(true);
  expect(sistema.reservarRefeicao("est1", dia("2027-03-01"), "JANTAR", "TRADICIONAL").ok).toBe(true);
  expect(sistema.reservarRefeicao("est1", dia("2027-03-02"), "ALMOCO", "TRADICIONAL").ok).toBe(true);
  expect(sistema.reservarRefeicao("est1", dia("2027-03-02"), "JANTAR", "TRADICIONAL").ok).toBe(true);

  expect(sistema.reservarRefeicao("est1", dia("2027-03-03"), "ALMOCO", "TRADICIONAL").ok).toBe(false);

  if (r1.ok) {
    expect(sistema.cancelarReserva("est1", r1.valor.id).ok).toBe(true);
  }

  expect(sistema.reservarRefeicao("est1", dia("2027-03-03"), "ALMOCO", "TRADICIONAL").ok).toBe(true);
});

```

});

describe("HU-06 — Cancelar própria reserva dentro do prazo", () => {
test("cancela reserva de almoço até as 09h00 e libera a vaga para outro usuário", () => {
const segunda = dia("2027-03-01");
const r1 = sistema.reservarRefeicao("est1", segunda, "ALMOCO", "TRADICIONAL");
expect(sistema.reservarRefeicao("est2", segunda, "ALMOCO", "TRADICIONAL").ok).toBe(true);
expect(sistema.reservarRefeicao("est3", segunda, "ALMOCO", "TRADICIONAL").ok).toBe(true);

```
  // Lotado (3/3)
  expect(sistema.reservarRefeicao("est4", segunda, "ALMOCO", "TRADICIONAL").ok).toBe(false);

  agora = d("2027-03-01 09:00");
  expect(r1.ok).toBe(true);
  if (r1.ok) {
    const cancelamento = sistema.cancelarReserva("est1", r1.valor.id);
    expect(cancelamento.ok).toBe(true);
    if (cancelamento.ok) {
      expect(cancelamento.valor.status).toBe("CANCELADA");
    }
  }

  // Vaga liberada para est4 antes de passar das 09h00
  expect(sistema.reservarRefeicao("est4", segunda, "ALMOCO", "TRADICIONAL").ok).toBe(true);
});

test("cancela reserva de jantar até as 15h00", () => {
  const segunda = dia("2027-03-01");
  const r1 = sistema.reservarRefeicao("est1", segunda, "JANTAR", "VEGETARIANO");
  expect(r1.ok).toBe(true);

  agora = d("2027-03-01 15:00");
  if (r1.ok) {
    const cancelamento = sistema.cancelarReserva("est1", r1.valor.id);
    expect(cancelamento.ok).toBe(true);
    if (cancelamento.ok) {
      expect(cancelamento.valor.status).toBe("CANCELADA");
    }
  }
});

test("impede cancelamento de almoço após as 09h00 e de jantar após as 15h00", () => {
  const segunda = dia("2027-03-01");
  const rAlmoco = sistema.reservarRefeicao("est1", segunda, "ALMOCO", "TRADICIONAL");
  const rJantar = sistema.reservarRefeicao("est1", segunda, "JANTAR", "TRADICIONAL");
  expect(rAlmoco.ok).toBe(true);
  expect(rJantar.ok).toBe(true);

  agora = d("2027-03-01 09:01");
  if (rAlmoco.ok) {
    expect(sistema.cancelarReserva("est1", rAlmoco.valor.id).ok).toBe(false);
  }

  agora = d("2027-03-01 15:01");
  if (rJantar.ok) {
    expect(sistema.cancelarReserva("est1", rJantar.valor.id).ok).toBe(false);
  }
});

test("impede que um usuário cancele a reserva de outro usuário ou uma reserva já cancelada", () => {
  const segunda = dia("2027-03-01");
  const r1 = sistema.reservarRefeicao("est1", segunda, "ALMOCO", "TRADICIONAL");
  expect(r1.ok).toBe(true);

  if (r1.ok) {
    // Outro estudante tentando cancelar
    expect(sistema.cancelarReserva("est2", r1.valor.id).ok).toBe(false);

    // Cancelamento legítimo
    expect(sistema.cancelarReserva("est1", r1.valor.id).ok).toBe(true);

    // Segundo cancelamento da mesma reserva
    expect(sistema.cancelarReserva("est1", r1.valor.id).ok).toBe(false);
  }

  // Reserva inexistente
  expect(sistema.cancelarReserva("est1", "reserva-inexistente").ok).toBe(false);
});

```

});

describe("HU-08 — Enviar confirmação de reserva por e-mail", () => {
test("envia e-mail de confirmação com dia, refeição e prato ao concluir reserva", () => {
const quarta = dia("2027-03-03");
const res = sistema.reservarRefeicao("est1", quarta, "JANTAR", "VEGETARIANO");

```
  expect(res.ok).toBe(true);
  expect(notificador.notificar).toHaveBeenCalledTimes(1);

  const [emailDestino, mensagem] = notificador.notificar.mock.calls[0];
  expect(emailDestino).toBe("lucas@alu.ufc.br");
  expect(mensagem.toLowerCase()).toContain("jantar");
  expect(mensagem.toLowerCase()).toContain("vegetariano");
  expect(mensagem).toMatch(/03\/03|2027-03-03|3 de mar/i);
});

test("não envia e-mail quando a reserva falha", () => {
  const domingo = dia("2027-03-07");
  const res = sistema.reservarRefeicao("est1", domingo, "ALMOCO", "TRADICIONAL");

  expect(res.ok).toBe(false);
  expect(notificador.notificar).not.toHaveBeenCalled();
});

```

});

describe("HU-09 — Visualizar quantitativo de pratos para a cozinha", () => {
test("contabiliza pratos tradicionais e vegetarianos ativos e desconsidera cancelados", () => {
const segunda = dia("2027-03-01");

```
  // Inicialmente zerado
  expect(sistema.resumoDaRefeicao(segunda, "ALMOCO")).toEqual({
    tradicional: 0,
    vegetariano: 0,
  });

  const r1 = sistema.reservarRefeicao("est1", segunda, "ALMOCO", "TRADICIONAL");
  const r2 = sistema.reservarRefeicao("est2", segunda, "ALMOCO", "TRADICIONAL");
  const r3 = sistema.reservarRefeicao("srv1", segunda, "ALMOCO", "VEGETARIANO");
  expect(r1.ok && r2.ok && r3.ok).toBe(true);

  expect(sistema.resumoDaRefeicao(segunda, "ALMOCO")).toEqual({
    tradicional: 2,
    vegetariano: 1,
  });

  // Outra refeição no mesmo dia continua independente
  expect(sistema.resumoDaRefeicao(segunda, "JANTAR")).toEqual({
    tradicional: 0,
    vegetariano: 0,
  });

  // Ao cancelar uma reserva tradicional, o resumo é atualizado
  if (r1.ok) {
    expect(sistema.cancelarReserva("est1", r1.valor.id).ok).toBe(true);
  }

  expect(sistema.resumoDaRefeicao(segunda, "ALMOCO")).toEqual({
    tradicional: 1,
    vegetariano: 1,
  });
});

```

});
});
