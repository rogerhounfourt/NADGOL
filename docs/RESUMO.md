# RESUMO — Nadgol Academy (para o Caju)

Atualizado em 31/12/2026.

**Situação agora:** o app Android está em **teste interno** na Play Store (versão 1.0.1). **Não foi enviado para análise**: o envio está parado porque as telas vão mudar.

## Endereços

| O quê | Endereço |
|---|---|
| Site de apresentação | https://nadgolacademy.com.br |
| App (web) | https://app.nadgolacademy.com.br |
| Matrícula pública | https://cadastro.nadgolacademy.com.br |
| Privacidade / Termos | https://app.nadgolacademy.com.br/privacidade.html · /termos.html |
| Pedir exclusão da conta | https://app.nadgolacademy.com.br/excluir-conta.html |

## O que já foi feito

**No sistema (site e app web)**
- Página de apresentação da escola.
- Pré-matrícula no formato da Nadgol e rematrícula pública. As fichas ficam salvas no app, sem envio por WhatsApp.
- Aviso por e-mail a cada matrícula ou rematrícula.
- E-mail de "esqueci a senha" com a marca da Nadgol.
- Entrada com e-mail e senha. Os botões Google e Apple só aparecem quando forem ligados no servidor.
- Excluir conta, denunciar e bloquear no chat, política de privacidade e termos.
- Lista de presença melhorada no celular.

**App Android**
- App criado (`br.app.nadgol`), com login só por e-mail nesta primeira versão.
- Botão "voltar" do celular volta de tela em vez de fechar o app.
- Escudo novo e topo com "Nadgol Academy" (no app e no site).

**Play Store** (conta ConnectAi Automações)
- Textos, ícone e imagem de destaque preenchidos.
- Todas as declarações obrigatórias feitas. Classificação: Livre.
- Conta de demonstração para o avaliador da Google.
- Teste interno: https://play.google.com/apps/internaltest/4701368863457709397 (só para e-mails cadastrados como testadores).

## Aba Atletas igual ao projeto do Muse (31/12 — publicado no site)

- Lista nova: botão "Novo Atleta", busca, filtros de posição, categoria e status, cartão com foto, Presença, Jogos e NadScore.
- Ficha do atleta em tela cheia, com as abas Ficha, Performance Física, Boletim, Financeiro e Jornada.
- Cadastro em etapas: foto, dados, responsável, esporte, momento esportivo, perfil físico, objetivos e saúde, revisão.
- A tabela nova (`supabase/migrations/0015_ficha_atleta.sql`) já está criada no banco.
- O app Android ainda precisa de uma versão nova para mostrar isso.
- Ainda não existe aqui: Treino do dia, Treino, Controle de Carga, Fisiologia, as 9 categorias de testes físicos, bioimpedância e o "Modo Atleta" (o atleta lançar o próprio boletim).

## O que falta

**Antes de enviar para a Google**
1. Incluir as mudanças do Caju e ajustar as telas.
2. Gerar o app de novo (versão 3) e testar.
3. Tirar novas capturas de tela, com nomes inventados (nunca com alunos reais).
4. Revisar a "Segurança dos dados" se as mudanças passarem a guardar alguma informação nova.
5. Enviar para análise, com a autorização do Roger.

**Outras pendências**
- Guardar uma cópia da chave de assinatura do app e da senha dela. Sem isso, atualizar o app fica difícil.
- Revisar os textos de privacidade e termos.
- Apple (iPhone): fica para depois.

## Para o Caju: o que você quer incluir

Para cada item, escreva: em qual tela, o que deve aparecer e quem pode ver (administrador, professor, responsável ou aluno).

| # | Tela | O que incluir | Quem vê |
|---|---|---|---|
| 1 | | | |
| 2 | | | |
| 3 | | | |

## Ficha do atleta: treinos e testes físicos (31/12)

- Aba **Treino do dia**: cronômetro, marcar exercícios, descanso, finalizar com o esforço (0 a 10).
- Aba **Treino**: a equipe monta, edita e apaga os treinos de cada atleta.
- Aba **Carga**: histórico dos treinos finalizados (exercícios, minutos, esforço). Sem fórmula de carga: no projeto está como "decisão pendente".
- Aba **Performance Física**: 9 categorias de testes, IMC calculado e diferença para a avaliação anterior.
- Movimentos de entrada nas telas e abas e toque nos botões.
- Atletas de demonstração têm um treino de exemplo.
- Ainda falta do projeto do Muse: bioimpedância com anexo, biblioteca de exercícios com vídeo, gráficos, fisiologia, nutrição.
- O app Android precisa de nova versão para receber isso.

- A ficha do atleta abre direto no **Treino do dia**: um treino por dia (o de hoje é o seguinte ao último finalizado), exercícios em blocos e, ao tocar no exercício, o detalhe com carga, descanso, boneco com o músculo em vermelho e evolução de carga.
- Atleta sem treino: botão para a equipe montar Dia 1, 2 e 3 a partir de um modelo (é ponto de partida, não prescrição).
- O boneco é o desenho enviado pelo Kleyvison, com o músculo pintado por cima. A arte tem logos da Nike (tênis) e listras da Adidas (calção): vale pedir uma versão sem marcas antes de publicar nas lojas.
- Refinamentos: "Finalizar treino" fixo na tela, miniatura do vídeo (link do YouTube), "Minhas anotações" (equipe e família veem), "Trocar exercício" (equipe), gráfico de perfil atlético e de evolução dos testes.

### O que precisamos do Kleyvison
1. Versão do boneco sem logos da Nike e da Adidas (antes de ir para as lojas).
2. Links dos vídeos de cada exercício (YouTube).
3. Os treinos reais: exercícios, séries e blocos por categoria, no lugar do modelo de exemplo.
4. Aparelho de bioimpedância: quais números ele entrega (um laudo de exemplo sem nome serve).
5. Como calcular carga, prontidão e NadScore (no projeto está "decisão pendente").
