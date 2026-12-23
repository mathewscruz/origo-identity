# Roadmap

- [x] Padronizar os indicadores de exceções vencendo em 15 dias e abrir a lista correspondente (verificado com sessão real)
- [x] Corrigir os caracteres corrompidos nas atividades recentes usando nomes anteriores verificados, sem alterar identidades; proteger a leitura do CSV RH (27 testes aprovados, tela sem símbolos)

- [x] Verificar recusas de autenticação: heartbeat recente e pedidos concluídos; logs não identificam o chamador rejeitado
- [ ] Identificar chamador recusado e confirmar configuração no servidor Hermes (bloqueado: sem acesso ao processo/configuração externa; não alterar credenciais por hipótese)
- [x] Corrigir e validar filtro Super Admins em Usuários do painel (4 administradores reais exibidos; teste de regressão aprovado)

- [x] Remover botões de sincronização/“Executar agora”; atualização automática ao abrir páginas
- [x] Triagem automática da quarentena RH + página "Precisa de você"
- [x] Avisos por Telegram via Hermes (configurar HERMES_NOTIFY_CMD no servidor)
- [x] Alerta agente sem sinal (10 min)
- [x] Atividade recente em linguagem de negócio
- [x] Dashboard moderno
- [ ] Executor Hermes atualizado no servidor (bloqueado: depende de vocês levarem a versão ao servidor)

## Visual "Lista com painel" (opção C)
- [x] Faixa de números + painel lateral em Colaboradores
- [x] Mesmo padrão em Terceiros e Contas de serviço
- [x] Fila, Licenças, Aplicações
- [x] Privilegiados, SoD, Exceções, Revisões, Auditoria

## Análise geral 14/12 (plano aprovado)
- [x] 1.1 Avisos sem repetição + indicador de último envio em Configurações > Hermes (acumulado antigo já estava fora do envio: lido ou com mais de 2 dias)
- [x] 1.2 Remoção de sistema / usuário não encontrado não travam o desligamento
- [x] 1.3 Itens esquecidos: teste de 20/10 cancelado, remoção de sistema de 07/12 liberada, quadro de itens parados na Fila
- [x] 1.3b Desligamento de ana.terceira (27/11) cancelado por decisão do usuário em 14/12 (os dois passos da fila encerrados, nada desativado)
- [x] 1.4 Encerrar falhas antigas de reativação sem aprovação
- [x] 1.5 Funções de comando livre restritas ao servidor (canal do Hermes confere Super Admin)
- [x] 1.5b Publicação do app solicitada em 14/12 (canal do Hermes volta a usar as ferramentas administrativas quando ela concluir)
- [x] 1.6 Atualizar os 2 testes da antiga linha de status
- [x] 2.1 Cópias de segurança sem ruído de sincronização + limpeza diária das vencidas; quarentena sem regravar o mesmo caso (fila cancelada já fica oculta por padrão)
- [x] 2.2 Indicadores no Início + filtros para contas de serviço sem dono e cargos em uso sem perfil
- [x] 2.2b Dono em lote e cargos sem perfil ordenados por uso (ver R2/R3)
- [x] 2.3 Passos 7 e 13 já executados pelo Hermes do servidor; selo enganoso removido
- [x] 2.4 Pedidos de acesso individual vão para o Hermes (decisão do usuário 14/12; conferido que a reserva da fila não os exclui)
- [x] 2.5 Central "Precisa de você" única (R1)
- [x] 3.1 Lista com painel nas telas restantes (R5)
- [x] 3.2 Carregamento e atualização automática nas telas restantes (R6)
- [x] 3.3 Formulários como painel lateral e popups com impacto (R7, R7b)
- [x] 3.4 Dividir Aprovações e detalhe de Aplicação (R8)
- [x] 3.5 Avaliado e não aplicado (R9)
- [x] 3.6 Ícones de licenças (R10, R10b)

## Itens restantes (plano aprovado 14/12, 2ª parte)
- [x] R1 Central única "Precisa de você"
- [x] R2 Dono em lote para contas de serviço
- [x] R3 Cargos sem perfil: pessoas ativas por cargo e ordenação
- [x] R4 Passos 7 e 13: conferido que o Hermes do servidor já envia a senha pelo Teams (5 registros) e trata os chamados do GLPI; nada a escrever no executor do repositório
- [x] R5 Faixa de números em Terceiros, Contas de serviço, Privilegiados, SoD, Exceções e Revisões; painel lateral em Contas de serviço, Privilegiados e Auditoria
- [x] R6 Carregamento em Conectar sistema e Integrações; atualização automática em Perfis de acesso (demais telas não têm rotina do Hermes: leem direto do banco)
- [x] R7 Formulários como painel lateral (terceiro, conta de serviço, exceção, usuário do painel); confirmação com impacto em excluir cargo e pausar Hermes
- [x] R7b Confirmação com impacto em desativar conta de serviço e excluir revisão/perfil
- [x] R8 Aprovações e detalhe de Aplicação divididos em arquivos menores (sem mudança visível)
- [x] R9 Avaliado e não aplicado: toda coluna ocultável também é usada na busca, na edição ou no painel, então não há o que deixar de carregar
- [x] R10 Ícones oficiais: Power BI, Power Apps, Power Automate, Exchange, Entra, Defender, Windows
- [x] R10b Ícones oficiais de Dynamics e Intune
- [ ] R10c Ícone oficial colorido do Copilot (fonte pública só tem a versão de uma cor; precisa do arquivo)

## Celular e tablet (plano aprovado 14/12)
- [x] M1 Menu vira botão + gaveta no celular
- [x] M2 Revisão externa em cartões, 50 por vez, barra de envio; e-mail flexível
- [x] M3 Indicadores 2×2, cabeçalhos, abas, filtros
- [x] M4 Tabelas só com colunas essenciais no celular
- [x] M5 Detalhes, painéis laterais e janelas
- [x] M6 Sobras no tablet
- [x] M7 Varredura final 390 / 820 / deitado

## Revisões sem corte e exportação para auditoria (23/12)
- [x] Recuperar todos os itens e execuções das campanhas, inclusive acima de 1.000 linhas
- [x] Exportar cada campanha em PDF e Excel com resumo, decisões e execução
- [x] Validar arquivos, permissões e campanha real de 1.235 itens (PDF completo; Excel com 1.235 decisões; Leitor bloqueado)

## Relatórios executivos de revisão (23/12)
- [x] Retirar justificativas dos arquivos e fixar criação pelo IAM
- [x] Criar resumo executivo no PDF e Excel, com nota de SSO somente no CMS
- [x] Validar visualmente os arquivos reais do CMS e GLPI e publicar a função

## Filtros de busca do IAM (plano aprovado 23/12)
- [x] F1 Base compartilhada: busca sem acentos, seletor pesquisável, filtros ativos e URL
- [x] F2 Aprovações/Fila: criticidade antes da paginação, totais e filtros na URL
- [x] F3 Auditoria: opções completas, período/ação e CSV integral com os mesmos filtros
- [x] F4 Colaboradores, Terceiros e Contas de serviço
- [x] F5 Aplicações, Licenças, Revisões e revisão externa
- [x] F6 Alertas, JML, Perfis, Exceções, Privilegiados e Usuários do painel
- [x] F7 Validação funcional, visual e responsiva
