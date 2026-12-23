# Campanhas sem corte de usuários e exportação para auditoria

## Situação confirmada

- A criação das campanhas já insere todos os usuários e acessos elegíveis, sem um limite máximo. Existe hoje uma campanha concluída com 1.235 pessoas e 1.235 itens gravados.
- O detalhe interno da campanha lê `revisao_itens` em uma única consulta, sujeita ao limite de 1.000 linhas por resposta; assim, uma campanha grande pode aparecer incompleta no painel.
- A revisão externa já recebe todos os itens e mostra 50 por vez na tela; esse valor é apenas paginação visual, não um limite da campanha.
- Ainda não existe exportação em PDF ou Excel no detalhe da revisão.

## 1. Garantir a campanha completa em qualquer tamanho

- Substituir a leitura única do detalhe interno por paginação completa no banco, com ordenação estável e desempate por ID, até recuperar todos os itens.
- Manter criação, busca, decisões individuais e ações em massa válidas para toda a campanha, sem limite artificial de usuários ou acessos.
- Manter a apresentação em partes na revisão externa para não renderizar milhares de cartões de uma vez, preservando busca, seleção e envio sobre a lista completa.
- Aplicar a mesma leitura paginada às ações do Hermes exibidas no detalhe, evitando que o histórico de execução também seja cortado.
- Exibir separadamente o total de pessoas e o total de itens de acesso, pois uma pessoa pode aparecer em mais de um item.

## 2. Exportar o resultado no detalhe da campanha

Adicionar a ação **Exportar**, com duas opções:

- **PDF (.pdf)**: relatório formal da Órigo, pronto para anexar a uma auditoria.
- **Excel (.xlsx)**: arquivo editável com filtros e dados detalhados.

A exportação ficará disponível para Super Admin e Suporte. O Leitor continua sem ações operacionais. A permissão será validada também na função do backend, não apenas escondendo o botão.

Campanhas em andamento, concluídas ou canceladas poderão ser exportadas; o relatório mostrará claramente o status e a data/hora em que o retrato foi gerado.

## 3. Conteúdo dos arquivos

### Identificação e resumo

- Marca Órigo Access & Identity, nome e ID da campanha.
- Tipo, aplicação/equipe/responsável, status, criador, revisor e responsável pelo encerramento.
- Datas de início, prazo, conclusão e geração do arquivo, em horário de São Paulo.
- Totais de pessoas, acessos, mantidos, revogados/desligados e sem decisão.
- Totais das ações enviadas ao Hermes: concluídas, pendentes, falhas e ignoradas/canceladas.

### Detalhe das decisões

Uma linha por item, contendo:

- Nome da pessoa e indicação de colaborador ou terceiro.
- Cargo/empresa e área, quando existirem.
- Perfil ou recurso, tipo de acesso e origem da concessão.
- Decisão, justificativa, quem decidiu e data/hora da decisão.
- Situação do envio para execução.

### Evidência de execução

- Ação, conta de destino, recurso, status, resultado/erro e data de processamento das ações da fila originadas pela revisão.
- No Excel, separar em três abas: **Resumo**, **Decisões** e **Execução**.
- No PDF, usar resumo inicial, tabela completa de decisões e anexo de execução, com cabeçalhos repetidos, numeração de páginas e fonte compatível com acentos.

## 4. Geração e segurança

- Criar uma função protegida no backend para gerar os dois formatos no momento do clique, lendo todas as páginas do banco sem truncamento.
- Validar ID da campanha e formato com Zod; não aceitar consultas ou campos arbitrários.
- Usar os dados existentes em `revisoes`, `revisao_itens` e `iam_queue`; nenhuma alteração de estrutura do banco é necessária.
- Registrar na Auditoria quem exportou, campanha, formato, data e quantidade de itens.
- Não alterar decisões, não reabrir/concluir campanhas, não criar itens na fila e não enviar novas tarefas ao Hermes.
- Entregar os arquivos como download real, com nome seguro contendo campanha e data; oferecer fallback de compartilhamento/salvar em arquivos no celular quando disponível.

## 5. Validação

- Testar a campanha real de 1.235 itens e confirmar que o painel e os dois arquivos contêm as 1.235 linhas, sem corte em 1.000.
- Conferir totais contra consultas agregadas no banco e validar decisões sem resposta, justificativas vazias, acentos e textos longos.
- Testar PDF e Excel em campanhas de aplicação, gestor e terceiros, incluindo campanha sem ações de execução.
- Baixar os arquivos pelo navegador, verificar extensão, tipo e tamanho; abrir o Excel para conferir abas, filtros e número de linhas; renderizar páginas do PDF para conferir acentos, quebras, cortes e legibilidade.
- Testar acesso negado ao Leitor e a chamadas sem autenticação.
- Acrescentar testes para paginação, totais e montagem dos dados de exportação; rodar a suíte existente e verificar o build.
- Conferir em celular e desktop que a ação Exportar não provoca rolagem lateral nem bloqueia as demais ações da revisão.
