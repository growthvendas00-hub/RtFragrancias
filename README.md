# Rt Imports

Loja de perfumaria árabe e importada com catálogo, carrinho, checkout pelo [WhatsApp](https://wa.me/5528999482887), painel administrativo e área de vendedores. O banco começa vazio. Até a publicação da primeira fragrância, a vitrine mostra três exemplos com carrinho separado e mensagem de teste. Para ocultar a demonstração mesmo sem produtos publicados, defina RT_SHOW_DEMOS=0 e faça um novo deploy. A imagem do banner é institucional.

## Configurar um Supabase novo

1. Crie um projeto vazio com Auth, Storage e Data API habilitados.
2. Aplique os oito arquivos de `supabase/migrations` em ordem crescente pelo SQL Editor, ou use `supabase db push` com o projeto correto vinculado. Escolha um único método. Não aplique sobre uma loja existente.
3. Em Authentication → Users, crie o usuário do administrador e copie o UUID. Substitua o marcador abaixo e execute no SQL Editor.

```sql
insert into public.admin_profiles (user_id)
values ('UUID_DO_ADMIN'::uuid)
on conflict (user_id) do nothing;
```

4. Confira o resultado.

```sql
select brand_name, logo_url, whatsapp,
       (select count(*) from public.products) as produtos
from public.catalog_settings where id = 1;
```

O resultado inicial deve mostrar Rt Imports, /brand/rt-imports.png, 5528999482887 e zero produtos.

## Ambiente

Use Node.js 22 ou 24. Para desenvolvimento, copie `.env.example` para `.env.local`, rode `npm ci` e `npm run dev`. Sem chaves, a prévia local abre com catálogo vazio e não persiste alterações. Em produção o Supabase é necessário.

Na Vercel, importe a raiz do repositório como Next.js. Configure antes do primeiro deploy:

| Variável | Valor |
| --- | --- |
| NEXT_PUBLIC_SUPABASE_URL | URL do novo projeto |
| NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY | Chave pública do mesmo projeto |
| SUPABASE_SECRET_KEY | Chave secreta do servidor, usada nas operações administrativas |
| CHECKOUT_MODE | whatsapp |
| NEXT_PUBLIC_SITE_URL | URL pública com https, opcional |

Nunca versione as chaves. Não use o prefixo NEXT_PUBLIC_ para segredos. Não é necessário configurar Mercado Pago para o fluxo padrão. O WhatsApp abre uma mensagem para o cliente conferir e enviar. Esse passo não confirma pagamento.

## Operação

- Acesse /admin/login. Em Configurações, confira o WhatsApp e preencha os dados comerciais, de contato e atendimento.
- Em Produtos, cadastre fotos, família, concentrações, volumes e preços. Publique somente os itens disponíveis. O menu Imagens permite preparar as fotos.
- Em /vendedor/login, cada vendedor entra com a conta cadastrada.
- Antes de divulgar a loja, abra um produto, altere a quantidade e confira o número e o total no link do WhatsApp.

## Verificação

Rode `npm run typecheck`, `npm run lint`, `npm test` e `npm run build`. Os testes de navegador usam `npm run test:e2e` e um servidor local isolado com dados temporários de teste. No Windows usam Edge. No Linux instale o navegador com `npx playwright install --with-deps chromium`. Nenhum produto de teste é gravado no banco.
