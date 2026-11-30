# ReservaLab

Reserva de laboratórios do campus. Responsável: Maria Beatriz. Revisão: Membro 2 + orientador.

- [x] `materiais/gabarito.md`: 10 RF, 3 RNF, 4 ambiguidades
- [x] `materiais/entrevista.md`: só a conversa, sem marcações
- [x] `materiais/requisitos-referencia.md` (tarefa T04)
- [x] `interface/`: tipos, assinaturas sem regras e arquivo-base de testes
- [x] `referencia/`: implementação, 41 testes de referência, 193 mutantes (1 equivalente), 100% em `npm run referencia`
- [x] Revisão do gabarito e da entrevista (tarefa T05): pré-revisão feita em `revisao-T05.md`;

`referencia/testes-gerados/P00-exemplo/` é um conjunto de testes fictício, só para testar o script de avaliação.


# VetAgenda

Agendamento de consultas numa clínica veterinária. Responsável: Membro 2. Revisão: Membro 3 + orientador.

Use `../reservalab/` como modelo em tudo.

- [ ] `materiais/gabarito.md`: 10 RF, 3 RNF, 4 ambiguidades, com a forma de pontuar cada item (T06)
- [ ] `materiais/entrevista.md`: só a conversa, sem marcações (T07)
- [ ] `materiais/requisitos-referencia.md`: o gabarito em histórias com critérios de aceitação, sem as ambiguidades (T08)
- [ ] `interface/` e `referencia/src/`: tipos, assinaturas e implementação, com cada regra marcada (`// RF04: ...`) (T09)
- [ ] `referencia/testes-referencia/`: 100% em `npm run referencia`; mutantes equivalentes anotados com o motivo (T10)
- [ ] Revisão do gabarito e da entrevista (T11)

## Para começar o código

```
cp -r ../reservalab/interface ../reservalab/referencia .
rm -rf referencia/testes-gerados/P00-exemplo
echo "[]" > referencia/mutantes-equivalentes.json
```

Depois troque `src/tipos.ts`, `src/sistema-reservas.ts` (renomeie para o seu sistema), os testes e o `"name"` nos dois `package.json`. Se renomear o arquivo da classe, ajuste também o `"mutate"` em `referencia/stryker.config.json`.
