# Henri · Personal CFO (Demo Interativa)

> **Versão pública de demonstração** (sem tela de login, 100% com dados fictícios) do **Henri**, um aplicativo PWA de gestão financeira pessoal com **Open Finance**, **Inteligência Artificial (Gemini)**, **Agentes Autônomos** e arquitetura **Zero-Trust**.

🔗 **Demo ao vivo:** [henri-cfo-demo.vercel.app](https://henri-cfo-demo.vercel.app)  
👤 **Portfólio:** [portfolio-ariell.vercel.app](https://portfolio-ariell.vercel.app)

---

## Principais Funcionalidades

- **Visão Geral estilo Bento Dark (#000 + #CCFF00):** Saldo consolidado agrupado por instituição única (**Banco Inter** unificando Conta Corrente + Cartão Inter Gold, **Nubank** e **Swile**), curva de gastos do mês, fluxo de caixa e limite usado.
- **Triagem Interativa (Pop-up do Henri):** Detecta automaticamente compras sem categoria clara ou transações do **Swile** sem carteira definida (*Alimentação vs. Saldo Livre*), atualiza os subsaldos na hora e aprende regras por estabelecimento.
- **Assinaturas (CRUD Completo + Motor Financeiro):** Adicionar, pausar, marcar como paga e excluir assinaturas com recálculo imediato do *Livre para Gastar Hoje* e custo anual.
- **Parcelamentos Sincronizados:** Rastreia cada parcelamento ativo (`X/Y`), barra de progresso, parcelas restantes e previsão de quitação.
- **Gerenciador & Filtros de Categorias:** Criar/excluir categorias personalizadas com migração segura de transações e filtros combináveis (instituição + período + categoria + busca).
- **Assessor IA & 5 Agentes Especialistas:** Chat financeiro fundamentado nos dados reais, simulador *"Posso comprar?"* e 5 agentes autônomos (*Galileu, Marie, Albert, Tio Patinhas e Sofia*).
- **Navegação Mobile iOS Glassmorphism:** Cabeçalho e rodapé flutuantes em vidro fosco com seletor deslizante que acompanha o arraste do dedo.

## Arquitetura da Versão de Produção

- **Frontend:** Next.js 15 (App Router), React 19, TypeScript strict, Tailwind CSS v4, PWA com Web Push (VAPID).
- **Backend & Segurança Zero-Trust:** Supabase Postgres com Row Level Security (RLS), criptografia AES-256-GCM em repouso para segredos, trava de dono único, comparação em tempo constante (`timingSafeEqual`), proteção CSRF (`Sec-Fetch-Site` + `Origin`), allowlist SSRF em Web Push e rate limit persistente.
- **Integrações:** Open Finance (Pluggy v2 + Webhooks em tempo real), Apple Pay Shortcuts Webhook (Swile), Google Gemini API (Tool Calling + Streaming SSE) e Resumo Semanal no WhatsApp.

## Rodando localmente

```bash
npm install
npm run dev
```
