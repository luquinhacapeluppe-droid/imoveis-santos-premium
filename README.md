# Santos Imóveis (Grife) — pronto para Netlify

**WhatsApp:** +55 13 98106-4921

## Rodar local
1) Instale Node.js (LTS)
2) No terminal, dentro da pasta do projeto:
   - `npm install`
   - `npm run dev`
3) Abra o endereço mostrado (geralmente http://localhost:8080)

## Deploy no Netlify
- Build command: `npm run build`
- Publish directory: `_site`

## Dashboard (Admin)
- Após deploy, acesse: `/admin/`
- No Netlify: habilite **Identity** + **Git Gateway**
- Convide seu usuário (email) em Identity

## Cadastrar imóveis
- Faça pelo `/admin/`
- As páginas e listagens atualizam automaticamente após salvar.

## Ajustar nome e identidade
- Edite `src/_data/site.json`:
  - brandName
  - links de Instagram/email (opcional)

## Observação
Substitua as imagens vazias em `src/uploads/` por fotos reais.
