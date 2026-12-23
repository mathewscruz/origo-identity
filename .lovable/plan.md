# Relatórios executivos de revisão de acesso

## Objetivo
Transformar o PDF e o Excel em evidências executivas para auditorias, mantendo todos os registros das campanhas, com identidade visual da Órigo, rastreabilidade e leitura mais clara.

## Conteúdo e regras
- Retirar a coluna **Justificativa** do PDF e da planilha, sem remover justificativas da tela, do banco ou das trilhas internas.
- Exibir **Criado por: IAM** em todos os relatórios, independentemente de quem cadastrou a campanha.
- Manter **Gerado por** com o usuário que exportou e **Gerado em** com data e hora, preservando a rastreabilidade do arquivo.
- Manter ID da campanha, nome, tipo, aplicação, responsável, status, período, totais de decisões e resultados da execução técnica.
- Para campanhas ligadas à aplicação **CMS**, incluir na página inicial do PDF e no resumo do Excel a nota: “O CMS é integrado ao SSO da Microsoft. Sempre que um usuário é desligado, o acesso ao CMS é automaticamente desabilitado em decorrência do desligamento da identidade Microsoft.”
- Identificar o CMS pela aplicação vinculada à campanha, e não pelo título, para não exibir a nota em outros sistemas.

## Visual executivo
### PDF
- Primeira página com cabeçalho da Órigo, título da campanha, status e identificação de “Evidência de revisão de acesso”.
- Cartões de indicadores para pessoas, acessos, mantidos, revogados/desligados e execuções concluídas ou pendentes.
- Bloco compacto de identificação com responsável, aplicação, período, criação pelo IAM, geração e ID da campanha.
- Nota do CMS em destaque discreto, com fundo e borda na cor da marca, somente quando aplicável.
- Tabelas de decisões e execução com mais espaço, linhas alternadas, cabeçalho repetido, cores consistentes para decisões e status e larguras redistribuídas após a retirada da justificativa.
- Rodapé em todas as páginas com Órigo Access & Identity, ID da campanha e numeração “Página X de Y”.

### Excel
- Aba **Resumo executivo** com título, cartões de indicadores, identificação da campanha, data de geração e nota do CMS quando aplicável.
- Abas **Decisões** e **Execução** sem justificativa, com cabeçalho fixo, filtros, linhas alternadas, larguras adequadas e formatação de status.
- Configuração de impressão em paisagem, cabeçalho repetido e ajuste à largura para facilitar o uso da planilha como evidência.
- Propriedades dos arquivos identificando IAM / Órigo Access & Identity como origem.

## Detalhes técnicos
- Atualizar `supabase/functions/_shared/reviewExport.ts` para remover a justificativa das linhas exportadas, fixar a criação pelo IAM e centralizar a regra e o texto da nota do CMS.
- Atualizar `supabase/functions/export-review-report/generators.ts` com os novos layouts de PDF e Excel, sem adicionar outra biblioteca.
- Retirar `justificativa` da consulta feita por `export-review-report`, já que o arquivo não precisará mais desse campo.
- Manter paginação completa, permissões atuais, registro da exportação na Auditoria e conteúdo da execução sem expor o payload inteiro.
- Atualizar os testes existentes e acrescentar cobertura para ausência da justificativa, criação pelo IAM e exibição da nota apenas no CMS.
- Publicar a função `export-review-report` depois das validações.

## Validação
- Executar testes, verificação da função e build.
- Gerar PDF e Excel da campanha real do CMS com 1.235 itens; conferir contagem integral, ausência da justificativa, “Criado por: IAM”, nota do CMS, paginação, acentos e ausência de cortes visuais.
- Gerar uma campanha de outra aplicação e confirmar que a nota do CMS não aparece.
- Abrir os arquivos gerados, renderizar páginas do PDF e conferir as abas, filtros, cabeçalhos e propriedades do Excel.
- Confirmar que Leitor continua sem exportar e que a exportação não altera decisões nem cria tarefas para o Hermes.

## Fora do escopo
- Nenhuma mudança de schema, nas decisões, na tela de revisão, nas permissões ou no fluxo do Hermes.
