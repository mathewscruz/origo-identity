# Link das revisões de acesso com endereço e identidade da Órigo

## O que encontrei

- Os e-mails de revisão saem com o link `origo-identity.lovable.app/revisao-externa/...`. Conferi os envios de hoje (18:16 a 18:27) e todos foram assim. Por isso o revisor vê "lovable" no link.
- O endereço oficial `iam.origoenergia.com.br` está no ar, com certificado válido até 28/02/2027, e o endereço antigo já redireciona para ele. Ou seja, os links já enviados continuam funcionando e terminam no endereço da Órigo.
- O mesmo endereço antigo é usado nos outros e-mails do IAM: lembretes de revisão, avisos e convite/senha de usuários do painel.
- No painel, o botão "Copiar link" da revisão copia o endereço de onde a pessoa está no momento, então pode sair um link de pré-visualização.
- A tela de revisão já mostra logo e nome da Órigo, e o selo da Lovable já está desligado. A imagem de pré-visualização do link (a que aparece no Teams/WhatsApp) ainda está hospedada fora do domínio da Órigo.
- Aviso de "conexão não segura": não consegui reproduzir abrindo o endereço oficial nem o antigo, os dois abrem com cadeado. A causa mais provável é o rastreamento de cliques do serviço de e-mail, que troca o link do botão por um endereço intermediário sem cadeado antes de chegar à tela. Isso só se confirma olhando um e-mail recebido.

## O que vou fazer

1. Todos os e-mails do IAM passam a usar sempre `https://iam.origoenergia.com.br` nos botões e no link escrito por extenso: revisão de acesso, revalidação de terceiros, lembretes, avisos e convites do painel.
2. Desligar o rastreamento de cliques e de abertura nos e-mails do IAM, para o botão levar direto ao endereço da Órigo, sem passar por endereço intermediário.
3. "Copiar link" e "Abrir como revisor" no painel passam a usar sempre o endereço oficial.
4. Trocar a imagem de pré-visualização do link por uma com a marca da Órigo, servida do próprio endereço oficial, e informar o endereço oficial como o endereço principal da página.
5. Remetente dos e-mails passa a se chamar "Órigo Access & Identity" (hoje aparece "Origo Identity").
6. Publicar as funções de e-mail e conferir: gerar o e-mail de uma revisão de teste para o seu próprio endereço, abrir o link e confirmar cadeado, endereço da Órigo e logo. Depois, publicar o app.

## O que não muda

- Os links já enviados continuam válidos; não reenvio nada para os revisores sem você pedir.
- Conteúdo, prazos e regras das revisões ficam como estão.

## Detalhes técnicos

- `supabase/functions/_shared/`: nova constante única `APP_URL = "https://iam.origoenergia.com.br"` (com `SITE_URL` como substituição opcional, aceita só se for https e fora de `lovable.app`), usada em `send-review-email`, `send-notification-email`, `auto-recertification` e `admin-users`, removendo o fallback `origo-identity.lovable.app`.
- `_shared/sendgrid.ts`: `tracking_settings: { click_tracking: { enable: false, enable_text: false }, open_tracking: { enable: false } }` e `fromName` padrão "Órigo Access & Identity".
- `src/lib/appUrl.ts`: `PUBLIC_APP_URL`, usado em `RevisaoDetalhePage.tsx` no lugar de `window.location.origin`.
- `index.html`: `og:image`/`twitter:image` apontando para arquivo em `public/`, `og:url` e `link rel="canonical"`.
- Teste pequeno para a regra do endereço (nunca gerar link `lovable.app` nem `http://`).
- Registrar a regra no `AGENTS.md`.

## Se o aviso continuar depois disso

Se algum revisor ainda vir "conexão não segura" após a mudança, preciso do print do aviso com o endereço que aparece na barra do navegador; aí o ajuste é na configuração do domínio de envio do serviço de e-mail, que só a conta da Órigo nesse serviço altera.
