# Protocolo da busca de trabalhos relacionados

## Quando e como

- **Data:** 04/12/2026, das 20h59 às 21h16 (horário de Fortaleza, UTC−3).
- **Período coberto:** publicações de 2022 a 2026, pelo filtro de ano de cada base.
- **Como:** pelo navegador (Chrome), direto no site de cada base, sem login.
  - O acesso pelo CAPES Café só muda o que dá para abrir: o texto completo dos artigos.
  - A busca e as contagens são as mesmas com ou sem login.
- **Quem rodou:** Claude (assistente de IA), a pedido da autora. Veja a seção "Utilização de IA" do artigo.

## Expressões

**E1 — LLMs no levantamento de requisitos**

```
("large language model" OR "large language models" OR LLM OR LLMs OR ChatGPT)
AND ("requirements elicitation" OR "user story" OR "user stories")
```

**E2 — geração de testes a partir de requisitos**

```
("large language model" OR "large language models" OR LLM OR LLMs OR ChatGPT)
AND ("test generation" OR "test case" OR "test cases" OR "acceptance test" OR "acceptance tests")
AND (requirements OR "user story" OR "user stories")
```

As expressões não usam curingas (`*`). Na ACM DL, um curinga dentro de aspas (`"user stor*"`) deixava de encontrar artigos: a E1 com curinga trouxe 15 resultados; a E1 sem curinga trouxe 34.

## Resultados por base

| Base | Campo pesquisado | E1 | E2 | Observação |
|---|---|---|---|---|
| IEEE Xplore | "All Metadata" (título, resumo e termos de indexação), Command Search | 120 | 143 | |
| ACM Digital Library | Abstract (`Abstract:(...)`) | 34 | 159 | |
| SpringerLink | texto completo (é a única busca que o site oferece) | 794 | 3.836 | Examinados os 100 primeiros de cada expressão, por relevância |
| ScienceDirect | "Title, abstract, keywords" | 11 | 12 | E2 encurtada (abaixo) |
| SOL (SBC OpenLib) | busca nos anais de cada evento | 22 | 10 | SBES 15/4, SBQS 4/1, SAST 1/5, CIbSE 2/0 |

**ScienceDirect, E2.** O site aceita no máximo 8 conectores booleanos por campo. A expressão usada foi esta, e o site junta singular e plural sozinho:

```
("large language model" OR LLM OR ChatGPT) AND ("test generation" OR "test case" OR "acceptance test") AND (requirements OR "user story")
```

**SOL.** A busca geral da SOL (todos os anais de uma vez) pede login. Por isso, a busca foi feita nos anais de quatro eventos de engenharia de software: SBES, SBQS, SAST e CIbSE.

As expressões da SOL juntam os termos em inglês e em português:

```
E1: (LLM OR LLMs OR ChatGPT OR "large language model" OR "large language models" OR "modelos de linguagem" OR "IA generativa")
    AND ("requirements elicitation" OR "user story" OR "user stories" OR "elicitação de requisitos" OR "história de usuário" OR "histórias de usuário")
E2: (mesmo primeiro bloco)
    AND ("test generation" OR "test case" OR "test cases" OR "acceptance test" OR "acceptance tests" OR "casos de teste" OR "geração de testes" OR "testes de aceitação")
    AND (requirements OR "user story" OR "user stories" OR requisitos OR "histórias de usuário")
```

## Triagem

**Critérios.** Ficam os estudos que usam LLMs para:

- (a) levantar, gerar ou avaliar requisitos ou histórias de usuário;
- (b) gerar testes a partir de requisitos ou histórias;
- (c) cobrir a cadeia de requisitos a testes.

Saem os outros usos: classificação de requisitos, geração de modelos UML, estimativa de esforço e ensino sem avaliação dos artefatos.

**Como os títulos foram lidos:**

- Na E1, foram lidos todos os títulos do IEEE, da ACM, da ScienceDirect e da SOL, mais os 100 primeiros da SpringerLink.
- Na E2, no IEEE, na ACM e na SpringerLink, os títulos foram filtrados antes da leitura. Ficaram os que citam requisitos, histórias de usuário, aceitação, especificação, cenários ou BDD.
- Os resumos não foram lidos nesta etapa.

## Referências citadas no artigo: onde apareceram

| Chave | Apareceu em | Origem |
|---|---|---|
| ronanki2023 | IEEE, E1 | busca |
| quattrocchi2025 | IEEE, E1 | busca |
| ferreira2025 | IEEE, E1 e E2 | busca |
| arora2024rag | IEEE, E2 | busca |
| santos2025sbes | SOL (SBES), E1 | busca |
| santos2025sbqs | SOL (SBQS), E1 | busca |
| garcia2025 | não encontrado (nem na SOL, nem no Crossref, nem na ACM DL) | versão dos autores; conferir onde foi publicado |
| travassos2025 | SOL (SBQS), mas fora das duas expressões | referências |
| santos2025iceis, ataei2024 | publicados fora das cinco bases (SciTePress, ASME) | referências |
| hess2026 | SpringerLink, fora dos 100 primeiros da E1 | referências |
| tang2024, schafer2024, pan2025aster, ouedraogo2024, alshahwan2024 | testes gerados a partir do código: fora das expressões | referências |
| zadenoori2025, bhatia2024 | só no arXiv | referências; ficam como preprint |

## Referências do arXiv trocadas pela versão publicada

Os DOIs foram conferidos no Crossref em 04/12/2026, e nenhum tem retratação ou errata registrada.

| Chave | Antes | Agora |
|---|---|---|
| quattrocchi2025 | arXiv:2507.15157 | IEEE TSE 52(5):1773–1790, 2026, doi:10.1109/TSE.2026.3670612 |
| pan2025aster | url do arXiv | ICSE-SEIP 2025, p. 413–424, doi:10.1109/ICSE-SEIP66354.2025.00042 |
| ouedraogo2024 | arXiv:2407.00225 | Empirical Software Engineering 31(4):103, 2026, doi:10.1007/s10664-026-10840-4 (veja a observação abaixo) |
| alshahwan2024 | url do arXiv | FSE Companion 2024, p. 185–196, doi:10.1145/3663529.3663839 |
| travassos2025 | nota com arXiv:2511.00658 | SBQS 2025, p. 278–288, doi:10.5753/sbqs.2025.15015 |
| ramos2025 | url do arXiv | LLM4Code 2025, p. 1–8, doi:10.1109/LLM4Code66737.2025.00005 |
| baltes2025 | arXiv:2508.15503 | Empirical Software Engineering 32(2):64, 2027 (on-line em 2026), doi:10.1007/s10664-026-10922-3 |
| ataei2024 | arXiv:2404.16045 | J. Comput. Inf. Sci. Eng. 25(2):021012, 2025, doi:10.1115/1.4067388 |
| schafer2024 | url do arXiv | IEEE TSE 50(1):85–105, 2024, doi:10.1109/TSE.2023.3334955 |
| ferreira2025 | url do arXiv | AST 2025, p. 1–11, doi:10.1109/AST66626.2025.00007 |
| zadenoori2025 | arXiv:2509.11446 | sem versão publicada; continua como preprint |
| bhatia2024 | arXiv:2412.03693 | sem versão publicada; continua como preprint |

**Observação sobre ouedraogo2024.** A versão publicada mudou de título, mas são os mesmos oito autores e o mesmo estudo. O OpenAlex liga o DOI ao arXiv:2407.00225, e o resumo publicado fala dos mesmos quatro LLMs contra o EvoSuite, em cerca de 216 mil testes.

**Outras entradas corrigidas com o Crossref:**

- DOI e páginas: santos2025sbqs, santos2025sbes, wang2024testing, hou2024, sallou2024, tian2024, ronanki2023, arora2024rag, zowghi2005.
- Título: hess2026 ("in RE", não "on RE"); também ganhou páginas.
- Nome de autor: alshahwan2024 ("Finogenova").

## Trabalhos encontrados que o artigo ainda não cita

Todos foram vistos só pelo título; nenhum foi lido na íntegra. Os mais próximos deste estudo (cadeia requisitos→testes, ou efeito da qualidade dos requisitos) estão primeiro.

**Cadeia requisitos→testes ou efeito dos requisitos nos testes**
- Korn 2025, *Smells Like Trouble: Investigating the Impact of Requirements Quality on LLM-Supported…*, RE 2025. https://doi.org/10.1109/RE63999.2025.00075
- Oțelea et al. 2025, *Evaluating LLMs for Automated Requirement and Test Case Generation in Railway Signalling*, RoEduNet 2025. https://doi.org/10.1109/RoEduNet68395.2025.11208370
- Brockenbrough, Feild e Salinas 2025, *Exploring LLMs Impact on Student-Created User Stories and Acceptance Testing*, ACM. https://doi.org/10.1145/3641555.3705183
- Shrestha, Schlingloff e Großmann 2025, *LESS is More: Guiding LLMs for Formal Requirement and Test Case Generation*, Springer. https://doi.org/10.1007/978-3-032-07244-3_22

**Testes gerados a partir de requisitos ou histórias**
- Masuda et al. 2026, *Generating High-Level Test Cases from Requirements Using LLM: an Industry Study*, ACDSA 2026. https://doi.org/10.1109/ACDSA67686.2026.11467785
- Varpe et al. 2025, *User Acceptance Test Case Generation Using LLMs*, CASCON 2025. https://doi.org/10.1109/CASCON66301.2025.00084
- França e Benitti 2026, *Req2Test: An Approach for the Automatic Generation of Unit Tests from User Stories*, ACM. https://doi.org/10.1145/3748522.3780013
- Korraprolu et al. 2025, *Test Case Generation for Requirements in Natural Language — An LLM Comparison Study*, ACM. https://doi.org/10.1145/3717383.3717389
- Boukhlif et al. 2026, *Evaluating Agentic Large Language Models for Requirements-Based Test Case Generation*, Springer. https://doi.org/10.1007/978-3-032-30563-3_49
- Karmouda et al. 2025, *Automated Test Case Generation from Natural Language Requirements Using Large Language Models*, Springer. https://doi.org/10.1007/978-3-032-07995-4_18
- França et al. 2026, *Utilizando a IA Generativa para Apoiar a Especificação de Casos de Teste Funcionais*, SAST 2026. https://doi.org/10.5753/sast.2026.31417

**Métrica de mutação com testes de LLM** (útil em Ameaças à Validade)
- Matos, Souza e Delamaro 2026, *Fidelity Is Not Effectiveness: Limits of the Mutation Score in LLM-Inferred…*, SAST 2026. https://doi.org/10.5753/sast.2026.31210

**LLMs no levantamento de requisitos**
- Korn, Gorsch e Vogelsang 2025, *LLMREI: Automating Requirements Elicitation Interviews with LLMs*, RE 2025. https://doi.org/10.1109/RE63999.2025.00013
- Curto et al. 2026, *Evaluating multi-LLM pipelines for early-stage software requirements elicitation*, Empirical Software Engineering. https://doi.org/10.1007/s10664-026-10981-6
- Rahman et al. 2024, *Take Loads Off Your Developers: Automated User Story Generation using Large Language Model*, ICSME 2024. https://doi.org/10.1109/ICSME58944.2024.00082
- Sharma e Kumar Tripathi 2025, *Evaluating user story quality with LLMs: a comparative study*, J. Intelligent Information Systems. https://doi.org/10.1007/s10844-025-00939-3
- Pasquale et al. 2025, *Exploring the Use of LLMs for Requirements Specification in an IT Consulting Company*, RE 2025. https://doi.org/10.1109/RE63999.2025.00045

**Revisões publicadas** (podem substituir os preprints)
- Ciano et al. 2026, *LLMs for Requirements Engineering: A Meta-Analysis on Trends and Challenges*, Springer. https://doi.org/10.1007/978-3-032-23335-6_14 (candidato a substituir zadenoori2025)
- Tasarsu, Tokmak e Catal 2026, *Test case generation using large language models: a systematic literature review*, Cluster Computing. https://doi.org/10.1007/s10586-026-06021-z

## Limitações da busca

- **SpringerLink:** busca no texto completo, por isso só os 100 primeiros resultados de cada expressão foram examinados.
- **SOL:** quatro eventos. A busca geral exige login; com a conta da SBC, dá para repetir as duas expressões em todos os anais.
- **Campos diferentes por base:** metadados no IEEE, resumo na ACM, título/resumo/palavras-chave na ScienceDirect, texto completo na SpringerLink e o índice de cada evento na SOL. As contagens não são comparáveis entre bases.
- **ScienceDirect:** a E2 é a versão encurtada.
