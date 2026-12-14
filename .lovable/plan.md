# Ajustar o IAM e a revisão de acesso para celular e tablet

## O que a validação mostrou

Abri 30 telas em tamanho de celular (390 px) e de tablet (820 px), incluindo a tela de revisão que chega para os revisores.

**Tablet:** está bom. Nenhuma tela quebra. Há sobras pequenas para o lado em Exceções, Licenças, Configurações (Geral, Hermes, Estrutura) e nas tabelas de Privilegiados, Auditoria, Perfis, Usuários do painel e Cargos.

**Celular:** não está ajustado. Nenhuma tela dá erro, mas:

- O menu lateral ocupa 92 px dos 390 px da tela (quase um quarto) em todas as páginas.
- 22 das 28 telas do painel precisam ser arrastadas para o lado. As piores: Exceções (o botão "Nova Exceção" fica cortado), Perfis, Aplicações, Revisões, Auditoria, Colaboradores e Terceiros.
- A faixa de indicadores (Ativos, Desligados, Sem cargo…) fica desalinhada, com os números empilhados em diagonal.
- As abas de Usuários e de Configurações não cabem ("Contas de serviço" quebra em três linhas).
- Tabelas mostram só a primeira coluna; o resto fica fora da tela.

**Tela de revisão de acesso (a que o revisor abre pelo link):**

- Cabeçalho, texto de orientação, contadores e busca estão bons no celular.
- A lista é uma tabela: os botões Manter / Revogar ficam fora da tela e o revisor precisa arrastar para o lado em cada linha.
- A barra "Enviar revisão" cobre a linha que está sendo lida.
- A campanha aberta hoje tem 1.235 acessos, todos carregados de uma vez, o que deixa o celular lento.
- O e-mail que leva o link tem largura fixa de 600 px e fica pequeno ou cortado no celular.

Não verificado ainda: tela de entrada (login), janelas de confirmação, painéis laterais e celular deitado.

## O que será feito

### 1. Menu no celular
Abaixo de 768 px o menu lateral some e vira um botão no topo que abre o menu por cima da tela, com os mesmos 10 itens, o Hermes e Sair. No tablet e no computador nada muda.

### 2. Tela de revisão de acesso no celular
- Cada acesso vira um cartão: nome e cargo em cima, acesso embaixo, e dois botões grandes Manter / Revogar na largura do cartão. O campo de motivo aparece abaixo quando Revogar é escolhido.
- "Selecionar todos", "Manter todos" e "Revogar todos" em uma linha só.
- Barra de envio fixa no rodapé, sem cobrir o último cartão.
- A lista carrega 50 por vez, com "Mostrar mais"; a busca e os botões em massa continuam valendo para a lista inteira.
- No tablet e no computador a tabela atual permanece.
- E-mail de revisão com largura flexível (até 600 px) e botão que ocupa a largura no celular.

### 3. Peças comuns do painel
- Faixa de indicadores: grade 2 × 2 no celular.
- Cabeçalho das páginas: botões de ação quebram linha em vez de sair da tela.
- Abas (Usuários, Fila, Configurações, Exceções): rolam dentro da própria faixa, sem quebrar o texto.
- Filtros: um por linha no celular, ocupando a largura.

### 4. Listas e tabelas no celular
Em Colaboradores, Terceiros, Contas de serviço, Perfis, Exceções, Revisões, Auditoria, Privilegiados, SoD, Relatórios, Usuários do painel, Cargos e Estrutura: no celular ficam só as colunas essenciais (nome, situação e ações); as demais continuam no detalhe do item. Nenhuma página arrasta para o lado.

### 5. Detalhes, painéis e janelas
- Detalhe de colaborador, terceiro, aplicação, perfil, revisão e item da fila: blocos em uma coluna no celular.
- Painéis laterais (formulários e "Lista com painel") abrem em tela cheia no celular.
- Janelas de confirmação com impacto: botões empilhados e conteúdo rolável.
- Grades de Licenças e Aplicações: um cartão por linha.
- Tela de entrada conferida e ajustada se necessário.

### 6. Sobras no tablet
Corrigir as sobras laterais listadas acima.

### 7. Conferência final
Repetir a mesma varredura em 390 px, 820 px e celular deitado. Critério: nenhuma tela arrasta para o lado, nenhum botão cortado. Abrir e olhar a tela de revisão, o Início, Colaboradores, Exceções, a Fila e uma janela de confirmação, sem gravar nada.

## Detalhes técnicos

- Menu: `Sheet` acionado no cabeçalho com `useIsMobile()`; o rail atual recebe `hidden md:flex`.
- `RevisaoExternaPage.tsx`: lista em cartões `md:hidden` e tabela `hidden md:block`; paginação local (`visibleCount`), sem mudar as RPCs `get_revisao_itens_by_token` nem `save-external-review`.
- `send-review-email/index.ts`: tabela externa `width="100%"` com `max-width:600px`; republicar a função.
- `MetricStrip`: `grid grid-cols-2 sm:flex`; abas com `overflow-x-auto` e `whitespace-nowrap` só na faixa de abas.
- Tabelas: classes `hidden md:table-cell` nas colunas secundárias; `ColumnToggle` continua valendo a partir de `md`.
- `DetailPanel` / `SplitListLayout`: painel em `Sheet` de largura total abaixo de `md`.
- Somente apresentação: nenhuma regra, consulta ou permissão muda.
- Regra de memória mantida: sem rolagem horizontal e sem rolagem no menu.

## Ideias opcionais
- Barra de navegação inferior no celular com os 4 itens mais usados, além do menu completo.
