# Melhoria dos filtros de busca do IAM

## Objetivo

Deixar as buscas mais rápidas, previsíveis e consistentes em todo o IAM, sem recriar a busca global do topo ou do menu. O usuário deve entender quais filtros estão ativos, conseguir limpá-los facilmente e manter a mesma consulta ao voltar, compartilhar o link ou navegar entre as telas.

## Diagnóstico confirmado

- Os filtros não seguem um padrão: alguns ficam na URL, outros existem apenas na memória da tela e se perdem ao navegar.
- Em Colaboradores, a busca considera somente nome e e-mail, embora matrícula e login já estejam carregados. Área e cargo não ficam na URL.
- As buscas locais usam comparações simples, sem um padrão único para acentos e maiúsculas/minúsculas.
- Há 893 cargos e 157 áreas, mas esses filtros usam listas simples sem busca interna.
- Na Auditoria, as opções são extraídas somente dos 2.000 registros mais recentes: hoje aparecem 27 de 116 operadores e 16 de 52 entidades. Também não há filtro de período.
- Em Aprovações, “Só ações críticas” é aplicado depois da paginação e filtra somente os 50 itens carregados; contagem e páginas não representam todo o resultado.
- Vários indicadores parecem acionáveis, mas não filtram: contratos de Terceiros, divergências de Contas de serviço e indicadores de Exceções.
- A exportação da Auditoria limita o resultado a 5.000 linhas, em vez de garantir o mesmo recorte completo dos filtros.

## Experiência proposta

1. **Busca principal consistente**
   - Campo com ícone, texto que informa os campos pesquisáveis e botão para limpar.
   - Busca sem distinguir maiúsculas, minúsculas ou acentos.
   - Atualização suave durante a digitação, sem travar a tabela nem consultar o banco a cada tecla.
   - Mensagem de nenhum resultado com ação “Limpar filtros”.

2. **Filtros organizados e discretos**
   - Busca e filtros mais usados na primeira linha.
   - Filtros secundários em “Mais filtros”, com indicação da quantidade ativa.
   - Marcadores removíveis para os filtros aplicados e ação “Limpar tudo”.
   - Total de resultados sempre visível e coerente com o recorte.
   - Indicadores clicáveis somente quando realmente aplicam o filtro correspondente.

3. **Consulta preservada**
   - Guardar busca, situação, tipo, período e filtros avançados na URL.
   - Voltar do detalhe deve restaurar a lista, os filtros e a paginação.
   - Manter os padrões já definidos: Colaboradores e Terceiros abrem ativos; Licenças nunca abre somente com críticas.

4. **Celular e tablet**
   - Mostrar busca e botão “Filtros” com quantidade ativa.
   - Abrir os demais filtros em painel próprio, sem rolagem lateral.
   - Manter os filtros aplicados visíveis em uma linha compacta após fechar o painel.

## Melhorias por tela

### Prioridade alta — correção de resultados

- **Aprovações e Fila:** aplicar “Só ações críticas” antes da paginação, corrigir totais e sincronizar busca, ação, origem e criticidade na URL nas duas abas. Traduzir origens técnicas nos seletores.
- **Auditoria:** adicionar período (hoje, 7 dias, 30 dias e intervalo personalizado), ação, entidade e operador; usar listas completas com busca interna. A exportação deve repetir exatamente todos os filtros e percorrer todas as páginas, informando qualquer falha sem entregar arquivo parcial como completo.
- **Colaboradores:** pesquisar nome, e-mail, matrícula e login; transformar área e cargo em seleção com busca; persistir todos os filtros. Empresa e gestor entram em “Mais filtros”.

### Prioridade média — ganho operacional

- **Terceiros:** filtros de empresa, responsável, criticidade, contrato e revalidação; tornar os indicadores de vencimento, vencidos e críticos acionáveis.
- **Contas de serviço:** tornar “Divergentes no Entra” acionável e incluir filtros por dono e criticidade.
- **Aplicações:** pesquisar também por dono e revisor; adicionar filtros de responsáveis ausentes e manter tipo e situação na URL.
- **Licenças:** filtros de disponibilidade, uso crítico e excedente, além das abas de origem e do controle de trials já existentes.
- **Revisões:** filtro por tipo e período na lista; no detalhe e na revisão externa, filtros “Sem decisão”, “Mantidos” e “Revogados/Desligados”, com contagens.
- **Alertas, Eventos JML, Perfis, Exceções, Privilegiados e Usuários do painel:** adotar a mesma barra, persistência e limpeza de filtros, sem acrescentar opções desnecessárias.

## Ordem de entrega

1. Criar a base compartilhada de busca, filtros ativos, seleção com pesquisa e estado na URL.
2. Corrigir Aprovações e Auditoria, incluindo contagens e exportação completa.
3. Aplicar o padrão em Colaboradores, Terceiros e Contas de serviço.
4. Estender às demais telas e aos filtros da revisão externa.
5. Revisar desktop e celular, navegação de ida/volta e links compartilhados.

## Detalhes técnicos

- Criar utilitário único de normalização e correspondência de texto, reutilizando o comportamento já existente em `ColaboradorPicker`.
- Criar componentes compartilhados de campo de busca, barra de filtros, filtros ativos e seletor pesquisável com `Command`, sem introduzir outra biblioteca visual.
- Criar hook para sincronizar filtros com `useSearchParams` e reiniciar a paginação quando o recorte mudar.
- Manter filtros locais em catálogos pequenos; manter Fila, Aprovações e Auditoria paginados no banco.
- Para pesquisas no banco sem distinção de acentos, habilitar a extensão `unaccent`, já disponível no Lovable Cloud, e concentrar as consultas em funções `SECURITY INVOKER`, preservando RLS e os papéis atuais.
- Substituir a leitura das opções de Auditoria baseada nos últimos 2.000 registros por valores distintos completos ou por busca paginada.
- Não alterar provisionamento, aprovações, agenda do Hermes, regras de acesso ou contadores do dashboard.

## Validação

- Testes do normalizador, da sincronização com a URL e das regras de criticidade.
- Conferir que “Só ações críticas” encontra resultados fora da primeira página e que os totais acompanham o filtro.
- Conferir operadores e entidades antigas na Auditoria e a igualdade entre tela e CSV.
- Testar buscas com e sem acentos, limpeza individual/geral, voltar do detalhe e links com filtros.
- Verificar as principais telas em celular, tablet e desktop, sem rolagem lateral.
