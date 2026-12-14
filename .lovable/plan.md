# Aplicar a correção de vínculo de contas do Entra

## O que o arquivo enviado faz
O arquivo `correcao-vinculo-entra.patch` (gerado pelo Órigo Agente em 14/12/2026) impede que um cadastro seja ligado à conta do Entra de outra pessoa quando a matrícula ou o login foram reaproveitados pelo RH. Sem isso, um desligado antigo pode "herdar" a conta de um colaborador ativo e gerar um pedido para desabilitá-la.

## O que muda
- **Conferência de dono da conta:** antes de ligar um cadastro a uma conta do Entra, o sistema confere se o e-mail é o mesmo; se não for, exige nome compatível, mesmo domínio e que a conta não seja de convidado externo.
- **Reconciliação:** um desligado nunca gera desabilitação de uma conta que está ligada a outro colaborador ativo. Esses casos passam a ser contados no resultado da rotina.
- **Importação do RH:** uma admissão só herda uma conta existente pelo login se o nome da conta for compatível.
- **Testes:** 9 casos novos, incluindo os casos reais citados no arquivo (matrícula 1008, contas de loja `usr.*`, convidados externos).

## Situação atual conferida
- O arquivo encaixa sem conflito no código atual (simulação feita, nada gravado).
- Hoje não há nenhuma conta do Entra ligada a dois cadastros, nem desligado apontando para a conta de um ativo. A correção é preventiva; não há dados a consertar.

## Passos
1. Aplicar o arquivo exatamente como veio, sem editar o conteúdo.
2. Rodar os testes novos e o conjunto de testes existente.
3. Publicar as funções que usam esse código: importação do RH, reconciliação de identidades e as demais que compartilham a mesma biblioteca do Entra.
4. Registrar a regra no `AGENTS.md`.

## O que não será feito
- Não rodar a reconciliação nem a importação do RH manualmente; o Hermes executa no ciclo normal.
- Não alterar cadastros, vínculos nem itens da fila.
- Sem mudança de banco.

## Detalhes técnicos
- Arquivos: `supabase/functions/_shared/graph.ts` (`namesCompatible`, `accountBelongsTo`, `matchEntraUser` validando toda chave), `supabase/functions/_shared/csvColabSync.ts` (cópia de `namesCompatible`, `displayName` na pré-checagem), `supabase/functions/reconcile-identities/index.ts` (`ownerByEntra`, contador `desligados_conta_de_outro`), `src/test/entra-link-integrity.test.ts` (novo).
- A segunda chamada de `matchEntraUser` em `reconcile-identities` (itens da fila, sem nome) continua funcionando: sem nome a comparação não bloqueia, valendo e-mail/domínio.
- Deploy: `sync-sharepoint-csv`, `reconcile-identities` e todas as funções que importam `_shared/graph.ts` (lista levantada por busca no momento da aplicação).
- Dois testes antigos da linha de status do Início já falhavam antes e não fazem parte desta mudança.
