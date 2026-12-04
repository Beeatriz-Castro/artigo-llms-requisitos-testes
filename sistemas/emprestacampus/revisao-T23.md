# Revisão T23 — EmprestaCampus (gabarito e entrevista)

**Pré-revisão** feita em 04/12/2026 com apoio do Claude. O material foi escrito pelo Membro 4; esta pré-revisão **não substitui** a revisão de Maria Beatriz e do orientador.

## O que foi conferido

| Verificação | Resultado |
|---|---|
| Todas as falas citadas no gabarito existem na entrevista | OK (17 de 17) |
| Os valores do gabarito batem com o código: de 1 a 6 horas no mesmo dia; estudante sem projetor e com até 3 horas; de 1 hora a 15 dias de antecedência; segunda a sexta, 8h–20h; 2 empréstimos ativos por pessoa; cancelamento até 1 hora antes; aviso só quando o técnico cancela | OK |
| Cada RF tem testes de referência | OK (40 testes, 100% no Stryker) |
| Todo RF tem mutantes que só um teste da própria regra mata (não triviais) | OK (de 3 no RF01 a 23 no RF06) |
| A entrevista enviada às LLMs não tem marcações | OK |
| Os requisitos de referência não têm ambiguidades nem marcações | **Corrigido** (item 2) |
| O arquivo-base e a interface seguem o formato dos outros sistemas | **Corrigido** (item 3) |
| Os testes passam em qualquer fuso horário | OK (conferido em Nova York e Tóquio) |

## Problemas encontrados

1. **Corrigido (T27): mensagens de erro e duas marcações.** As mensagens de erro contavam no Stryker (31 dos 262 mutantes), e o prompt manda as LLMs não testarem o texto das mensagens: o sistema sairia com nota menor por um motivo que não tem a ver com as LLMs. Elas foram para um bloco ignorado pelo Stryker, como nos outros sistemas. A criação do empréstimo estava marcada como RF07 (o certo é RF01), e a devolução do cancelamento como RF09 (o certo é RF08). Agora são 243 mutantes, 1 equivalente.

2. **Corrigido: requisitos de referência.** Esse arquivo vai para as LLMs no caminho B. Ele tinha:
   - uma seção "Dúvidas em Aberto" com as **4 ambiguidades** (nos outros sistemas elas ficam de fora);
   - os números do gabarito nos títulos (RF01 a RF10, RNF01 a RNF03);
   - o título "Requisitos de Referência", que revela a condição do experimento.

   A seção foi tirada, e os títulos ficaram como nos outros sistemas ("HU-01", "RNF-01", "EmprestaCampus — Requisitos"). As regras não mudaram.

3. **Corrigido: arquivo-base de testes, interface e entrevista.** Também vão para as LLMs.
   - O arquivo-base já trazia um teste pronto ("exemplo de solicitação válida"), que as LLMs copiariam e que contaria como teste delas. Ficou com o `test.todo` e as mesmas instruções dos outros sistemas (verificar só o campo `ok`, não testar mensagens), mais um comentário explicando o `criarAmbiente` e o `relogio.definir`.
   - A interface ganhou o mesmo cabeçalho e a descrição de cada operação, como nos outros sistemas.
   - A entrevista começava com o bloco de configuração do PDF (`geometry`, `fontsize`...), que ia junto no prompt. Ficou com o mesmo cabeçalho dos outros sistemas.

4. **Corrigido depois do piloto: contagem dos 15 dias.** A fala passou a ser "no máximo quinze dias antes, contando da hora do pedido", como nos outros sistemas que contam em horas. O gabarito foi atualizado.

5. **Para decidir: as 4 ambiguidades estão juntas no fim.** Elas aparecem numa única fala da Cláudia, que termina com "Mas esses detalhes a gente vê com calma depois", logo antes de a Ana dizer que vai mandar "as dúvidas". Isso deixa as ambiguidades bem mais fáceis de achar do que nos outros sistemas, onde elas aparecem soltas no meio da conversa, e pode inflar a métrica de ambiguidades sinalizadas do EmprestaCampus.
   **Sugestão:** espalhar as 4 falas pela conversa (por exemplo, a punição por atraso junto da fala sobre devolução, e a prioridade do TCC junto da fala sobre conflito de horário) e tirar o "esses detalhes a gente vê com calma depois". Se mudar, atualize os trechos do gabarito.

6. **Observação: interface diferente dos outros sistemas.** O resultado usa `dados` (e não `valor`), e o notificador usa `enviar(destinatario, assunto, mensagem)`. Como as LLMs recebem a interface, isso não é problema. Também, o sistema devolve os próprios objetos internos, e não cópias; um teste que alterasse um empréstimo devolvido mudaria o estado do sistema. É improvável, então nada a mudar, mas vale saber.

## Revisão independente (Maria Beatriz e orientador)

Leiam primeiro **só a entrevista** (`materiais/entrevista.md`), como se fossem analistas, e anotem as regras e as dúvidas que encontrarem. Só depois abram o gabarito e comparem:

- [ ] Há alguma regra na entrevista que não está no gabarito?
- [ ] Alguma regra do gabarito ficou difícil ou fácil demais de encontrar?
- [ ] As 4 ambiguidades são de fato ambíguas? Alguma outra fala ficou ambígua sem querer?
- [ ] Concordam com a pontuação 2/1/0 de cada item?
- [ ] Decidiram sobre o item 5 (ambiguidades juntas no fim)?

Anotem as respostas e as mudanças pedidas abaixo.

### Comentários

-

### Aprovação

- Maria Beatriz: ____________________ Data: ________
- Orientador: ____________________ Data: ________
