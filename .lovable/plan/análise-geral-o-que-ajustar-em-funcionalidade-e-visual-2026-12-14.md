# Análise geral: o que ajustar em funcionalidade e visual

Levantamento feito hoje (14/12) no código, no banco e nos testes. Está ordenado por prioridade; cada bloco pode ser aprovado ou cortado separadamente.

## 1. Corrigir primeiro (afeta a confiança no sistema)

**1.1 Avisos não chegam desde 17/11.**
Há 2.810 avisos gerados e nunca enviados; o último envio pelo Telegram do Hermes foi em 17/11. Os maiores volumes são avisos repetidos: licença crítica (1.281), privilegiado não vinculado (527), falha de conexão de sistema (312), colaborador reativado (236).
- Não repetir o mesmo aviso enquanto o problema continuar aberto (um aviso por assunto, atualizado em vez de duplicado).
- Arquivar o acumulado antigo para o Hermes não despejar milhares de mensagens de uma vez quando voltar a enviar.
- Mostrar em Configurações > Hermes quando foi o último aviso enviado e alertar se houver avisos parados há mais de 1 dia.

**1.2 Remoção de sistemas falhando no desligamento.**
28 remoções de sistema falharam na conferência final entre 17/11 e hoje, e 2 desativações falharam por "usuário não encontrado". Pela nova ordem fixa, uma falha segura os passos seguintes.
- Tratar "sistema que não pode ser removido / pessoa já sem o acesso" igual aos grupos: fecha como "Ignorado" e o desligamento segue.
- "Usuário não encontrado" ao desativar passa a contar como já desativado.

**1.3 Três itens esquecidos na fila.**
Um pedido de função privilegiada (20/10), uma desativação (27/11) e uma remoção de sistema (07/12) estão aguardando sem nunca terem sido pegos pelo Hermes. Primeiro passo: confirmar por que cada um não é entregue; depois, criar a regra "item aguardando há mais de 3 dias sem tentativa" → aparece em "Precisa de você" com a razão.

**1.4 Histórico de falhas antigas poluindo os números.**
52 reativações recusadas por falta de aprovação (18–25/11) continuam contando como falha. Marcar como encerradas/arquivadas, sem reexecutar.

**1.5 Segurança: duas funções de comando livre no banco.**
O scan aponta duas funções que executam qualquer comando no banco. Conferi: elas só aceitam Super Admin e registram em auditoria, mas podem ser chamadas pelo navegador de quem estiver logado como Super Admin. Recomendo restringir a chamada ao canal do Hermes (servidor) e retirar do navegador.

**1.6 Dois testes quebrados.**
Os testes da antiga linha de status do Início falham desde que a linha foi removida. Atualizar para o comportamento atual (126 de 128 passam hoje).

## 2. Funcionalidade recomendada

**2.1 Limpeza automática de dados acumulados.**
- Cópias de segurança de alterações: 353 mil registros, 675 MB, 172 mil só nos últimos 30 dias. Definir retenção (sugestão: 90 dias) executada pelo Hermes.
- Quarentena do RH: 10.990 registros, 1.006 novos em 7 dias. Conferir se o mesmo caso está sendo regravado a cada importação e, se sim, manter um registro por pessoa/motivo.
- Fila: 11.719 itens cancelados. Esconder por padrão e arquivar os com mais de 90 dias.

**2.2 Donos e cargos sem cobertura.**
- 30 contas de serviço ativas sem dono: lista em "Precisa de você" com atribuição em lote.
- 130 de 890 cargos sem perfil de acesso: quem entra nesses cargos não recebe nada automaticamente. Indicador no Início + filtro em Cargos; opcionalmente pedir ao Hermes uma sugestão de perfil com base nos colegas do mesmo cargo.

**2.3 Passos 7 e 13 da sequência.**
"Enviar senha pelo Teams" e "Responder chamado" já são criados pelo painel, mas o Hermes ainda não sabe executá-los. Enquanto isso, mostrar esses passos como "Aguardando atualização do Hermes" em vez de parecerem travados, e entregar o trecho pronto do executor para instalar no servidor.

**2.4 Pedidos feitos na tela de acesso individual.**
Ficam fora do que o Hermes pega (caso da licença da Energ.IA). Decisão sua, pendente desde a última conversa: liberar para o Hermes ou manter.

**2.5 Central "Precisa de você" única.**
Reunir num só lugar o que depende de pessoa: aprovações, tarefas manuais de sistemas, quarentena incerta, contas sem dono, itens parados, falhas definitivas. Hoje estão espalhados em 4 telas.

## 3. Visual

**3.1 Terminar o padrão "Lista com painel".**
Já aplicado em Colaboradores, Fila, Licenças e Aplicações. Faltam: Terceiros, Contas de serviço, Privilegiados, SoD, Exceções, Revisões e Auditoria (faixa de números no topo + painel lateral ao clicar, sem sair da lista).

**3.2 Carregamento e atualização automática nas telas restantes.**
- Sem esqueleto de carregamento: Conectar sistema, Hermes e conexões, Estrutura, Integrações, Eventos.
- Sem pedido automático ao Hermes ao abrir: Fila, SoD, Exceções, Revisões, Cargos, Perfis de acesso, Relatórios.
- Indicador de "processando" nos botões de ação e nas fichas/painéis laterais.

**3.3 Formulários e popups.**
Padronizar formulários longos (novo terceiro, nova conta de serviço, nova exceção, novo usuário do painel) como painel lateral; confirmações de ações com efeito real usando o popup com impacto já criado (hoje só em desligar, cancelar item e excluir).

**3.4 Telas grandes demais.**
Aprovações (910 linhas) e detalhe de Aplicação (803) concentram muita coisa numa tela só. Dividir em abas/blocos menores melhora leitura e velocidade.

**3.5 Colunas das tabelas.**
Ocultar coluna hoje só esconde na tela; terminar para que a lista carregue apenas o que está visível, também em Terceiros e Contas de serviço.

**3.6 Ícones de licenças restantes.**
Power BI, Power Apps, Power Automate, Exchange, Dynamics, Copilot, Entra, Defender, Windows e Intune ainda usam desenho genérico.

## Ordem sugerida de execução

1. Bloco 1 inteiro (1.1 a 1.6).
2. 2.1, 2.2 e 2.3.
3. 3.1 e 3.2.
4. 2.5, 3.3 a 3.6.
5. 2.4 quando você decidir.

## Detalhes técnicos

- 1.1: chave de deduplicação em `alertas` (tipo + entidade, aberta), upsert nos pontos que geram `licenca_critica`, `privilegiado_nao_vinculado`, `app_connection_failed`, `colaborador_reativado`; marcar o backlog anterior com um estado arquivado sem preencher `notificado_em` de forma enganosa; `/notifications` e `list_pending_notifications` ignoram arquivados.
- 1.2: estender o trigger `iam_queue_group_not_removable` para `remove_app` (`app_remove_postcheck_failed` quando a atribuição não existe mais) e `disable_entra`/`disable_ad` com `user_not_found` → success `not_applicable`; espelhar em `src/lib/iamSequence.ts` e `iam-sequence.test.ts`.
- 1.3: verificar allowlist de `claim_iam_queue_items` para `disable` (tipo legado) e `pim_assign_eligible_role`, e a trava de ordem para o `remove_app`.
- 1.5: `REVOKE EXECUTE ... FROM authenticated` em `admin_exec_ddl`/`admin_exec_sql`; as ferramentas MCP (`run-admin-sql`, `apply-migration`, `introspect-schema`) passam a chamar com credencial de servidor depois de validar o papel do chamador.
- 2.1: tarefas novas no SCHEDULE do Hermes (`purge-change-backups`, `archive-queue`), sem pg_cron, conforme AGENTS.md; `iam_change_backups` não é removida, só expurgada por idade.
- 3.1: reutilizar `MetricStrip`, `SplitListLayout`, `DetailPanel`, `StatusBadge`, `?sel=<id>`.
- 3.5: `useTerceirosLista`/`useContasServicoLista` com `select` montado a partir de `useColumnVisibility`.
- Nenhuma mudança reexecuta fila, reconciliação ou importação do RH.
