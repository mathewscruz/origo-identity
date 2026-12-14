# Itens restantes da análise geral

Continuação do plano de 14/12. O bloco 1 e parte do bloco 2 já foram entregues; aqui está só o que falta, na ordem de execução.

## Etapa 1 — Funcionalidade que ficou pendente

**1. Central única "Precisa de você"**
Uma tela só reunindo o que depende de uma pessoa: aprovações da fila, tarefas manuais de sistemas, casos incertos da quarentena do RH, contas de serviço sem dono, itens parados há mais de 3 dias e falhas definitivas. Cada grupo mostra a quantidade e abre a lista já filtrada. O item "RH: precisa de você" do Início passa a apontar para ela.

**2. Dono em lote para contas de serviço**
Na tela de Contas de serviço, com o filtro "Sem dono": selecionar várias contas e atribuir o mesmo dono de uma vez (30 contas hoje).

**3. Cargos sem perfil de acesso**
Na tela de Cargos, com o filtro "Sem perfil de acesso": mostrar quantas pessoas ativas cada cargo tem e ordenar pelos mais usados (79 cargos em uso, 112 pessoas). A sugestão automática de perfil pelo Hermes fica como ideia opcional, não entra nesta etapa.

**4. Passos 7 e 13 (senha pelo Teams e resposta ao chamado)**
Entregar o trecho do executor do Hermes para esses dois passos e liberar a entrega deles na fila. Depende de uma informação sua: como o Hermes envia mensagem no Teams e responde no GLPI no servidor (comando próprio, como no Telegram, ou API). Sem isso, fica só o selo "Aguardando atualização do Hermes" que já existe.

## Etapa 2 — Visual

**5. "Lista com painel" nas telas restantes**
Mesmo padrão já aplicado em Colaboradores, Fila, Licenças e Aplicações (faixa de números no topo e painel lateral ao clicar, sem sair da lista), nesta ordem: Terceiros, Contas de serviço, Privilegiados, SoD, Exceções, Revisões, Auditoria.

**6. Carregamento e atualização automática**
- Esqueleto de carregamento em: Conectar sistema, Hermes e conexões, Estrutura, Integrações, Eventos.
- Pedido automático ao Hermes ao abrir, onde existe rotina correspondente: Fila, SoD, Exceções, Revisões, Cargos, Perfis de acesso, Relatórios. Onde não houver rotina do Hermes para a tela, ela só recarrega os dados do banco.
- Indicador de "processando" nos botões de ação e nos painéis laterais.

**7. Formulários e confirmações**
- Novo terceiro, nova conta de serviço, nova exceção e novo usuário do painel passam a abrir como painel lateral.
- Confirmações de ações com efeito real (desativar conta de serviço, excluir cargo/perfil, cancelar revisão, pausar o Hermes) usam o popup com impacto já criado.

**8. Telas grandes demais**
Dividir Aprovações e o detalhe de Aplicação em blocos menores, sem mudar o que cada uma faz.

**9. Colunas das tabelas**
A lista passa a carregar só as colunas visíveis, também em Terceiros e Contas de serviço.

**10. Ícones de licenças restantes**
Power BI, Power Apps, Power Automate, Exchange, Dynamics, Copilot, Entra, Defender, Windows e Intune com os ícones oficiais.

## Depende de você (não entra na execução)

- Publicar o app, para o canal do Hermes voltar a usar as ferramentas administrativas.
- Ana Terceira: liberar ou cancelar a desativação no AD parada desde 27/11.
- Pedidos feitos na tela de acesso individual: liberar para o Hermes ou manter fora.
- No Hermes: a remoção de sistemas não está tendo efeito (28 de 33) e nenhum aviso é enviado pelo Telegram desde 17/11.

## Detalhes técnicos

- Item 1: página nova `src/pages/pendencias/PrecisaDeVocePage.tsx` com rota própria, lendo `iam_queue_stats`, `iam_queue_parados`, `governance_gaps`, `colab_quarentena` (pendente) e itens `manual_access_task`/`manual_revoke_task`; sem tabela nova.
- Item 2: RPC nova `conta_servico_definir_dono_lote(p_ids uuid[], p_dono uuid)`, seguindo a regra de escrita só por RPC `conta_servico_*`, com auditoria por conta; teste da regra de permissão.
- Item 3: estender `governance_gaps` ou RPC nova retornando pessoas ativas por cargo sem perfil.
- Item 4: incluir `send_password_teams` e `reply_ticket` na allowlist de `claim_iam_queue_items` somente junto com o trecho do executor em `agent/origo_iam_agent_executor.py`.
- Item 5: reutilizar `MetricStrip`, `SplitListLayout`, `DetailPanel`, `StatusBadge` e `?sel=<id>`.
- Item 6: `useAutoRefresh`/`AutoUpdatedHint` apenas com tarefas já presentes na allowlist do Hermes; nada de execução pelo navegador.
- Item 9: `useTerceirosLista`/`useContasServicoLista` com `select` montado a partir de `useColumnVisibility`.
- Nenhuma etapa reexecuta fila, reconciliação ou importação do RH.
