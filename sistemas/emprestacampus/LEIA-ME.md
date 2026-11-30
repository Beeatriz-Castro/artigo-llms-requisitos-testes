# EmprestaCampus

Empréstimo de equipamentos (notebooks, projetores). Responsável: Membro 4. Revisão: Maria Beatriz + orientador.

Use `../reservalab/` como modelo em tudo.

- [ ] `materiais/gabarito.md`: 10 RF, 3 RNF, 4 ambiguidades, com a forma de pontuar cada item (T18)
- [ ] `materiais/entrevista.md`: só a conversa, sem marcações (T19)
- [ ] `materiais/requisitos-referencia.md`: o gabarito em histórias com critérios de aceitação, sem as ambiguidades (T20)
- [ ] `interface/` e `referencia/src/`: tipos, assinaturas e implementação, com cada regra marcada (`// RF04: ...`) (T21)
- [ ] `referencia/testes-referencia/`: 100% em `npm run referencia`; mutantes equivalentes anotados com o motivo (T22)
- [ ] Revisão do gabarito e da entrevista (T23)

## Para começar o código

```
cp -r ../reservalab/interface ../reservalab/referencia .
rm -rf referencia/testes-gerados/P00-exemplo
echo "[]" > referencia/mutantes-equivalentes.json
```

Depois troque `src/tipos.ts`, `src/sistema-reservas.ts` (renomeie para o seu sistema), os testes e o `"name"` nos dois `package.json`. Se renomear o arquivo da classe, ajuste também o `"mutate"` em `referencia/stryker.config.json`.
