# Revisão T05 — ReservaLab (gabarito e entrevista)

**Pré-revisão** feita em 30/11/2026 com apoio do Claude, que também escreveu o material. Por isso ela **não substitui** a revisão independente do Membro 2 e do orientador: o artigo afirma que o gabarito foi validado por dois especialistas.

## O que foi conferido

| Verificação | Resultado |
|---|---|
| Todas as falas citadas no gabarito existem na entrevista | OK (22 de 22) |
| Os valores do gabarito batem com o código (4 h; monitor 2 h; 24 h e 30 dias; 7h–22h; sábado 7h–12h; 3 reservas; cancelamento até 2 h antes) | OK |
| Cada RF tem testes de referência | OK (10 blocos, 41 testes, 100% no Stryker) |
| Os requisitos de referência cobrem todos os limites do gabarito, sem ambiguidades, marcações ou nomes do código | OK |
| As 4 ambiguidades aparecem na entrevista sem resposta | OK |
| A entrevista enviada às LLMs não tem marcações (RF, AMB) | OK |

## Problemas encontrados

1. **Corrigido: "já passou" no RF07.** A entrevista dizia "Quando uma já passou ou foi cancelada, libera para fazer outra", mas o código libera o limite assim que a reserva **começa**, e "já passou" pode ser lido como "já terminou". A entrevista passou a dizer "Quando uma já começou ou foi cancelada", e o gabarito foi ajustado. Como a entrevista ainda não foi enviada às LLMs, a mudança é segura.

2. **Para o grupo decidir: validações que a cliente não pediu.** O código recusa usuário, laboratório ou reserva inexistente, fim antes do início e cancelamento de reserva já cancelada. Nada disso está na entrevista nem nos requisitos de referência, mas esses trechos geram **20 dos 193 mutantes** (cerca de 10%), que só são mortos se a LLM inventar esses casos por conta própria.
   **Sugestão:** na T27, marcar essas linhas como "fora do escopo", para não entrarem na cobertura de requisitos, e reportar no artigo dois escores de mutação: o geral e o só das regras da entrevista.
   **Feito na T27:** as linhas estão marcadas com `// Fora da entrevista` (20 dos 196 mutantes, depois da reorganização do código), e a avaliação calcula os dois escores.

3. **Observação: aluno comum.** A entrevista diz que aluno comum não reserva, mas o sistema não tem perfil de aluno. O gabarito já trata isso: conta para a nota do RF01 e não gera teste. Nada a mudar.

4. **Observação: RNF01, "funcionar bem no celular".** É ao mesmo tempo um requisito e uma fala vaga. O gabarito dá nota 2 a quem tornar a frase verificável ou registrar a dúvida. Nada a mudar, mas os revisores precisam concordar.

5. **Corrigido depois do piloto (04/12/2026): contagem dos 30 dias e dois trechos.** No piloto, os modelos tiveram dúvida sobre como contar os dias de antecedência (até o mesmo horário ou até o fim do último dia?), e um deles escreveu um teste inválido por isso. A fala passou a ser "no máximo trinta dias antes, contando da hora do pedido", que é como o código conta. O gabarito e os requisitos de referência foram ajustados. Dois trechos do gabarito (RF06 e RF08) também foram completados para ficarem iguais à fala da entrevista.

## Revisão independente (Membro 2 e orientador)

Leiam primeiro **só a entrevista** (`materiais/entrevista.md`), como se fossem analistas, e anotem as regras e as dúvidas que encontrarem. Só depois abram o gabarito e comparem:

- [ ] Há alguma regra na entrevista que não está no gabarito?
- [ ] Alguma regra do gabarito ficou difícil ou fácil demais de encontrar?
- [ ] As 4 ambiguidades são de fato ambíguas? Alguma outra fala ficou ambígua sem querer?
- [ ] Concordam com a pontuação 2/1/0 de cada item?
- [ ] Concordam com a sugestão do item 2?

Anotem as respostas e as mudanças pedidas abaixo.

### Comentários

-

### Aprovação

- Membro 2: ____________________ Data: ________
- Orientador: ____________________ Data: ________
