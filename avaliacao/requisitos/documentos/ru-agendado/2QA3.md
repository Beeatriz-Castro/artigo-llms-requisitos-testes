# RU Agendado: análise de requisitos

## (1) Histórias de usuário

**Papéis citados na entrevista:** Estudante, Servidor (professor ou técnico), Administração do RU e Cozinha. Quando uma história usa "Usuário", ela vale para Estudante e Servidor.

---

**HU01: Reservar refeição**
Como usuário, quero escolher o dia, a refeição (almoço ou jantar) e o prato (tradicional ou vegetariano), para garantir minha refeição no RU.

- Dado que estou dentro do prazo e há vagas, quando reservo o almoço de um dia de funcionamento escolhendo o prato vegetariano, então a reserva é registrada com o dia, a refeição e o prato.
- Dado que escolhi um domingo, quando tento reservar, então o sistema não permite, porque o RU está fechado.
- Dado que escolhi um sábado, quando tento reservar o jantar, então o sistema não permite, porque aos sábados só há almoço.

**HU02: Respeitar o prazo de reserva**
Como administração, quero que as reservas só sejam aceitas dentro do prazo, para que a cozinha feche a conta a tempo.

- Dado que são 9h01 do dia, quando um usuário tenta reservar o almoço desse dia, então a reserva é recusada.
- Dado que são 14h59 do dia, quando um estudante tenta reservar o jantar desse dia, então a reserva é aceita, se houver vaga e os demais limites forem respeitados.
- Dado que são 15h01, quando um estudante tenta reservar o jantar desse dia, então a reserva é recusada.

**HU03: Limitar a antecedência a 7 dias**
Como administração, quero que só seja possível reservar com até 7 dias de antecedência, para planejar o estoque com previsibilidade.

- Dado que hoje é segunda-feira, quando tento reservar para a segunda-feira seguinte, então a reserva é aceita.
- Dado que hoje é segunda-feira, quando tento reservar para a terça-feira da semana seguinte, então a reserva é recusada.

**HU04: Restringir as refeições de servidores**
Como administração, quero que os servidores só possam reservar almoço de segunda a sexta, porque o jantar é subsidiado apenas para estudantes e o sábado é exclusivo deles.

- Dado que sou servidor, quando tento reservar um jantar, então a reserva é recusada.
- Dado que sou servidor, quando tento reservar o almoço de sábado, então a reserva é recusada.
- Dado que sou servidor, quando reservo o almoço de uma quarta-feira dentro do prazo e com vaga, então a reserva é aceita.

**HU05: Impedir reserva duplicada**
Como administração, quero que cada pessoa tenha no máximo uma reserva por refeição, para evitar que alguém retire a comida de outra pessoa.

- Dado que já tenho reserva para o almoço de um dia, quando tento reservar outro almoço no mesmo dia, então a reserva é recusada.
- Dado que, sendo estudante, já tenho reserva para o almoço de um dia útil, quando reservo o jantar do mesmo dia, então a reserva é aceita.

**HU06: Controlar vagas por refeição**
Como administração, quero definir o número de vagas de cada refeição, de acordo com a equipe e o estoque, para não servir mais do que conseguimos.

- Dado que sou da administração, quando defino 500 vagas para o almoço de um dia, então o sistema passa a aceitar no máximo 500 reservas para esse almoço.
- Dado que todas as vagas de uma refeição foram ocupadas, quando um usuário tenta reservá-la, então a reserva é recusada com o aviso de que não há vagas.
- Dado que uma reserva foi cancelada, quando outro usuário tenta reservar essa refeição, então a vaga liberada pode ser ocupada.

**HU07: Limitar as reservas futuras a 4**
Como administração, quero que cada pessoa tenha no máximo 4 refeições reservadas para a frente, para evitar reservas da semana inteira sem comparecimento.

- Dado que tenho 4 reservas futuras, quando tento fazer a 5ª, então a reserva é recusada.
- Dado que tenho 4 reservas futuras e uma delas é o almoço de hoje, quando o almoço começa a ser servido (11h), então posso fazer uma nova reserva.
- Dado que tenho 4 reservas futuras, quando cancelo uma delas, então posso fazer uma nova reserva.

**HU08: Cancelar minha reserva**
Como usuário, quero cancelar uma reserva, para liberar a vaga se eu não puder ir.

- Dado que são 8h59, quando cancelo minha reserva de almoço do dia, então o cancelamento é aceito e a vaga volta a ficar disponível.
- Dado que são 9h01, quando tento cancelar minha reserva de almoço do dia, então o cancelamento é recusado.
- Dado que são 14h59, quando cancelo minha reserva de jantar do dia, então o cancelamento é aceito.

**HU09: Cancelar uma refeição pela administração**
Como administração, quero cancelar uma refeição a qualquer momento, até em cima da hora, para lidar com imprevistos como a falta de gás.

- Dado que sou da administração e são 10h30, quando cancelo o almoço do dia, então o cancelamento é aceito mesmo fora do prazo dos usuários e as reservas dessa refeição ficam canceladas.

**HU10: Receber confirmação por e-mail**
Como usuário, quero receber por e-mail a confirmação de cada reserva, para ter o registro do que reservei.

- Dado que concluí uma reserva, quando ela é registrada, então recebo um e-mail com o dia, a refeição e o prato.

**HU11: Consultar minhas reservas**
Como usuário, quero ver as minhas reservas, para acompanhar o que tenho agendado.

- Dado que estou logado, quando acesso minhas reservas, então vejo apenas as reservas feitas por mim.

**HU12: Ver a lista de quem reservou**
Como administração, quero ver a lista com os nomes de quem reservou cada refeição, para acompanhar a demanda.

- Dado que sou da administração, quando acesso uma refeição, então vejo a lista com os nomes de quem a reservou.
- Dado que sou estudante ou servidor, quando tento acessar essa lista, então o acesso é negado.

**HU13: Ver a quantidade de pratos por refeição**
Como cozinha, quero saber, para cada refeição de cada dia, quantos pratos tradicionais e quantos vegetarianos vão sair, para preparar a quantidade certa.

- Dado que o prazo de reserva do almoço de hoje se encerrou às 9h, quando consulto esse almoço, então vejo o total de pratos tradicionais e o total de vegetarianos.

**HU14: Dar prioridade a estudantes da assistência estudantil**
Como estudante da assistência estudantil, quero ter prioridade nas reservas, porque dependo do RU.

- *Os critérios de aceitação ficam pendentes: a cliente não definiu como a prioridade funciona (ver as dúvidas 1 a 3).*

**HU15: Atender restrições alimentares**
Como usuário com restrição alimentar ou alergia, quero que minha restrição seja considerada, para comer com segurança.

- *Os critérios de aceitação ficam pendentes: não foi definido como a restrição é registrada nem como ela é atendida (ver as dúvidas 6 e 7).*

**HU16: Aplicar consequência para quem não comparece**
Como administração, quero que quem reserva e não comparece sofra alguma consequência, para que as reservas sejam levadas a sério.

- *Os critérios de aceitação ficam pendentes: não foi definido qual é a consequência nem como o comparecimento é registrado (ver as dúvidas 4 e 5).*

**HU17: Ajustar o funcionamento em feriados e eventos**
Como administração, quero alterar o funcionamento em feriados e semanas de evento, para que as reservas reflitam o calendário real.

- *Os critérios de aceitação ficam pendentes (ver a dúvida 9).*

---

## (2) Requisitos não funcionais

| # | Tipo | Requisito |
|---|---|---|
| RNF01 | Desempenho e disponibilidade | Suportar pelo menos 1.000 usuários simultâneos sem queda, principalmente no pico perto das 9h. |
| RNF02 | Confiabilidade e consistência | Nunca aceitar reservas acima do número de vagas, mesmo com acessos simultâneos. A mesma regra vale para o limite de 1 reserva por refeição e de 4 reservas futuras. |
| RNF03 | Privacidade e controle de acesso | A lista com os nomes de quem reservou é visível apenas para a administração. Cada usuário vê somente as próprias reservas. |
| RNF04 | Acessibilidade | Funcionar com leitores de tela no celular, para atender alunos cegos. |
| RNF05 | Portabilidade e usabilidade | Funcionar no celular. |
| RNF06 | Exatidão de horário | Aplicar os prazos (9h, 15h, início do serviço às 11h e às 17h) pelo horário oficial do servidor, e não pelo relógio do aparelho do usuário. |
| RNF07 | Comunicação | Enviar o e-mail de confirmação de cada reserva. |

---

## (3) Dúvidas para a próxima reunião

**Prioridade da assistência estudantil**

1. Como funciona a prioridade? Pode ser uma cota de vagas reservada, uma janela de reserva antecipada, isenção do limite de 4 reservas ou um prazo maior, por exemplo.
2. Como o sistema identifica quem é da assistência estudantil? Os dados vêm de outro sistema ou de cadastro manual?
3. Se as vagas da cota não forem usadas, a partir de quando ficam livres para os demais?

**Não comparecimento**

4. Qual será a consequência de não comparecer? Pode ser bloqueio temporário, redução do limite de reservas ou advertência. A partir de quantas faltas ela se aplica?
5. Como o comparecimento é registrado no RU? Há catraca, QR code, conferência de nome ou outro meio? Isso hoje não existe.

**Restrições alimentares**

6. Como a restrição é informada? Fica no cadastro do usuário ou é indicada em cada reserva? É preciso comprovação, como um laudo?
7. Como a restrição é atendida? Seria um terceiro tipo de prato, uma observação para a cozinha, ou ela deve aparecer no relatório da cozinha?

**Cancelamento pela administração**

8. Quando a administração cancela uma refeição, os usuários devem ser avisados pelo sistema, por e-mail, ou só pelo Instagram? As reservas canceladas liberam o limite de 4?

**Feriados e eventos**

9. Quem altera o funcionamento em feriados e eventos, e o que pode mudar? Podem ser os dias, os horários, os prazos ou os públicos atendidos. Isso é feito no sistema ou apenas avisado?

**Vagas**

10. O número de vagas é único por refeição ou separado para o prato tradicional e o vegetariano?
11. Existe um valor padrão de vagas, ou a administração precisa definir cada refeição? E se não definir?
12. Se as vagas forem reduzidas depois que já houver reservas acima do novo número, o que acontece com as reservas excedentes?

**Usuários e acesso**

13. Como os usuários se identificam? Pode ser pela matrícula ou SIAPE, por login institucional ou por cadastro próprio. De onde vem o e-mail usado nas confirmações?
14. Quem da administração usa o sistema, e a cozinha tem um acesso próprio ou recebe o relatório da administração?

**Reservas**

15. O usuário pode trocar o prato de uma reserva já feita? Se sim, até quando?
16. O cancelamento feito pelo usuário também gera e-mail?
17. Em "7 dias de antecedência", o próprio dia de hoje conta?
18. Existe lista de espera quando as vagas acabam?
19. O estudante tem mesmo direito a duas refeições reservadas no mesmo dia, ainda dentro do limite de 4?

**Relatórios**

20. A administração precisa de outros relatórios, como histórico de reservas, faltas ou comparação entre previsto e servido, para medir se o desperdício diminuiu?
