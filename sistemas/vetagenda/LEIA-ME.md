# VetAgenda

Agendamento de consultas numa clínica veterinária. Responsável: Membro 2. Revisão: Membro 3 + orientador.

- [x] `materiais/gabarito.md`: 10 RF, 3 RNF, 4 ambiguidades, com a forma de pontuar cada item (T06)
- [x] `materiais/entrevista.md`: só a conversa, sem marcações (T07)
- [x] `materiais/requisitos-referencia.md`: 10 histórias com critérios de aceitação e 3 RNF, sem as ambiguidades (T08)
- [x] `interface/` e `referencia/src/`: tipos, assinaturas e implementação, com cada regra marcada (`// RF04: ...`) (T09)
- [x] `referencia/testes-referencia/`: 59 testes, 234 mutantes (1 equivalente), 100% em `npm run referencia` (T10)
- [x] Mapeamento mutante → requisito (T27): todo RF com mutante não trivial; 19 mutantes "fora da entrevista"; suíte mínima em `referencia/testes-base/`
- [ ] Revisão do gabarito, da entrevista e dos requisitos de referência (T11): pré-revisão feita em `revisao-T11.md`; falta a aprovação do Membro 3 e do orientador

## O que vai para as LLMs

- Caminho A, conversa 1: só `materiais/entrevista.md` (no lugar de `{{ENTREVISTA}}` em `prompts/P-R.txt`).
- Caminho A, conversa 2, e caminho B: `interface/src/tipos.ts`, `interface/src/sistema-vetagenda.ts`, `interface/testes/sistema-vetagenda.test.ts` e os requisitos (os da LLM no caminho A; `materiais/requisitos-referencia.md` no caminho B).
- **Nunca** enviar `materiais/gabarito.md` nem nada de `referencia/`.

## Como conferir

```
cd referencia
npm ci
npm test               # 59 testes passando
npm run referencia     # 100% (1 equivalente descontado)
```

Para avaliar os testes gerados por uma LLM, coloque o arquivo em `referencia/testes-gerados/<execução>/` e rode `npm run avaliar -- <execução>`.
