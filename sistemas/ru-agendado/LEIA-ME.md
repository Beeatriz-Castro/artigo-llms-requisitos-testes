# RU Agendado

Reserva de refeições no restaurante universitário. Responsável: Membro 3. Revisão: Membro 4 + orientador.

Use `../reservalab/` como modelo em tudo.

- [x] `materiais/gabarito.md`: 10 RF, 3 RNF, 4 ambiguidades, com a forma de pontuar cada item e as falas sugeridas para a entrevista (T12)
- [ ] `materiais/entrevista.md`: só a conversa, sem marcações (T13)
- [ ] `materiais/requisitos-referencia.md`: o gabarito em histórias com critérios de aceitação, sem as ambiguidades (T14)
- [ ] `interface/` e `referencia/src/`: tipos, assinaturas e implementação, com cada regra marcada (`// RF04: ...`) (T15)
- [ ] `referencia/testes-referencia/`: 100% em `npm run referencia`; mutantes equivalentes anotados com o motivo (T16)
- [ ] Revisão do gabarito e da entrevista (T17)

## Para começar o código

```
cp -r ../reservalab/interface ../reservalab/referencia .
rm -rf referencia/testes-gerados/P00-exemplo referencia/node_modules
rm -f referencia/mutantes-triviais.json
echo "[]" > referencia/mutantes-equivalentes.json
```

Depois:

1. Troque `src/tipos.ts`, `src/sistema-reservas.ts` (renomeie para o seu sistema), os testes e o `"name"` nos dois `package.json`. Se renomear o arquivo da classe, ajuste também o `"mutate"` em `referencia/stryker.config.json`.
2. Marque o código com `// RFxx: ...`, `// Fora da entrevista: ...` e `// Geral: ...` (veja o README) e confira com `npm run mapa`.
3. Reescreva `referencia/testes-base/` para o seu sistema: cada operação uma vez, com dados válidos, conferindo só que deu certo.
4. Quando a suíte de referência chegar a 100%, rode `npm run triviais` e depois `npm run referencia` de novo. Todo RF precisa ter mutante não trivial.

O `../vetagenda/` também serve de exemplo: ele já foi feito assim.
