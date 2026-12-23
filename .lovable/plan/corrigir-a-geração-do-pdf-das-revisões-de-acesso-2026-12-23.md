# Corrigir a geração do PDF das revisões de acesso

## O que está acontecendo

O PDF deixou de ser gerado depois que o logotipo da Órigo foi incluído no relatório (alteração das 13:22 UTC de hoje). A última exportação em PDF registrada na Auditoria é das 13:18 UTC, antes dessa alteração. O Excel continua funcionando.

Reproduzi a geração fora do sistema, sem alterar nada: o PDF falha em qualquer campanha, exatamente no momento de inserir o logotipo, e o Excel é gerado normalmente. Como a alteração do logotipo foi publicada sem testes, a falha não foi percebida.

## O que será feito

1. Corrigir a forma como o logotipo é entregue ao gerador do PDF (capa e cabeçalho das páginas internas). Em uma cópia temporária, essa correção já gerou o PDF com sucesso.
2. Publicar a exportação corrigida.
3. Gerar o PDF real da campanha do CMS (1.235 itens) e de uma campanha pequena, abrir os arquivos e conferir logotipo, resumo, tabela de decisões e numeração das páginas.
4. Conferir que o Excel continua igual.
5. Adicionar um teste que gera o PDF com o logotipo, para que essa falha não volte a passar despercebida.

Nada muda no conteúdo ou no visual do relatório, nas permissões nem nos dados.

## Detalhes técnicos

- Causa: em `supabase/functions/export-review-report/generators.ts`, `doc.image(ORIGO_LOGO_BYTES, ...)` recebe um `Uint8Array`. O PDFKit só aceita `Buffer`, `ArrayBuffer` ou data URI; qualquer outro valor é tratado como caminho de arquivo e cai em `fs.readFileSync`, que lança `ERR_INVALID_ARG_VALUE: The argument 'path' must be a string or Uint8Array without null bytes`.
- Correção: passar `ORIGO_LOGO_BYTES.buffer` (ArrayBuffer) nas duas chamadas de `doc.image` (`drawExecutiveSummary` e `addSectionTitle`). O uso do logotipo no Excel (`workbook.addImage`) não muda.
- A função devolve 500 com a mensagem genérica "Não foi possível gerar o relatório completo. Tente novamente."; manter, pois o erro detalhado já vai para o log da função.
- Publicar `export-review-report` e validar pelo painel com Playwright (download real), mais leitura do PDF com pypdf.
- Teste: um caso em `src/test/review-export.test.ts` (ou arquivo vizinho) que garanta que o logotipo é entregue ao PDF em formato aceito; a geração completa é validada pelo download real.
