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
- [ ] Mesmo padrão em Terceiros e Contas de serviço
- [ ] Fila, Licenças, Aplicações
- [ ] Privilegiados, SoD, Exceções, Revisões, Auditoria

## Análise geral 14/12 (plano aprovado)
- [x] 1.1 Avisos sem repetição + indicador de último envio em Configurações > Hermes (acumulado antigo já estava fora do envio: lido ou com mais de 2 dias)
- [x] 1.2 Remoção de sistema / usuário não encontrado não travam o desligamento
- [x] 1.3 Itens esquecidos: teste de 20/10 cancelado, remoção de sistema de 07/12 liberada, quadro de itens parados na Fila
- [ ] 1.3b Desativação no AD de ana.terceira (27/11) parada atrás de "conta não encontrada no Entra" (aguarda decisão do usuário: liberar ou cancelar)
- [x] 1.4 Encerrar falhas antigas de reativação sem aprovação
- [x] 1.5 Funções de comando livre restritas ao servidor (canal do Hermes confere Super Admin)
- [ ] 1.5b Publicar o app para o canal do Hermes voltar a usar as ferramentas administrativas (depende do usuário publicar)
- [x] 1.6 Atualizar os 2 testes da antiga linha de status
- [x] 2.1 Cópias de segurança sem ruído de sincronização + limpeza diária das vencidas; quarentena sem regravar o mesmo caso (fila cancelada já fica oculta por padrão)
- [x] 2.2 Indicadores no Início + filtros para contas de serviço sem dono e cargos em uso sem perfil
- [ ] 2.2b Atribuição de dono em lote e sugestão de perfil pelo Hermes
- [ ] 2.3 Passos 7 e 13: selo "Aguardando atualização do Hermes" feito; falta o Hermes executar (depende de como ele acessa Teams e GLPI no servidor)
- [ ] 2.4 Pedidos de acesso individual para o Hermes (aguarda decisão do usuário)
- [ ] 2.5 Central "Precisa de você" única
- [ ] 3.1 Lista com painel nas telas restantes
- [ ] 3.2 Carregamento e atualização automática nas telas restantes
- [ ] 3.3 Formulários como painel lateral e popups com impacto
- [ ] 3.4 Dividir Aprovações e detalhe de Aplicação
- [ ] 3.5 Colunas visíveis definem o que é carregado
- [ ] 3.6 Ícones de licenças restantes
