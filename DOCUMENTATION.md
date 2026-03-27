# 🚀 BarberBoss - SaaS Multitenant para Barbearias

## 📌 Visão Geral (O que é?)
O **BarberBoss** é uma plataforma SaaS (Software as a Service) voltada exclusivamente para o mercado de barbearias. Construído com uma arquitetura moderna **multitenant** (multilocatário), o sistema isola os dados de cada barbearia, proporcionando a experiência de um "aplicativo e sistema próprio" por uma mensalidade fixa de **R$ 50,00/mês**. 

O sistema não exige o desenvolvimento de múltiplos aplicativos, pois atua de forma dual (híbrido):
- **Visão Admin:** O dono da barbearia gerencia toda a sua estrutura corporativa e financeira pelo computador ou tablet.
- **Visão Cliente (App PWA):** Os clientes da barbearia agendam cortes ou compram produtos através das páginas com as cores e nomes da barbearia favorita pelo celular.

---

## ⚙️ O que ele faz e quais Módulos oferece?

### 👑 Módulo Administrador (O Barbeiro / Dono)
- **Dashboard e Analytics Avançado:** Visão global com gráficos nativos (recharts) mostrando faturamento, pico de horários da loja e profissionais mais eficientes (conectados em tempo real às RPCs do banco Postgres).
- **Agenda Inteligente:** Calendário interativo de agendamentos. Mostra o status ("Aguardando", "Concluído" etc) para todos os profissionais.
- **Gestão de Equipe:** Controle completo dos barbeiros da loja, turnos, repasses percentuais de comissão.
- **Ecossistema Financeiro:** Entradas e contas a pagar. Módulo de despesas categorizadas.
- **Configurações White-Label:** Capacidade do dono enviar sua própria Logomarca (Bucket Storage), Carrossel de Fotos, Slogan, Instagram, Horários de Funcionamento para expor na página de Agendamento.
- **Ecommerce B2C Integrado:** Além dos cortes de cabelo, o Barbeiro pode cadastrar Pomadas, Óleos, Shampoos no sistema e vender direto para o cliente final. O módulo relatórios de vendas captura tudo.

### 📱 Módulo Cliente (App do Usuário Final)
- **Página de Entrada (Home):** O cliente acessa link e cai numa tela linda mobile-first com a logo, as fotos, Whatsapp e localização da **sua** barbearia.
- **Agendamento Prático:** O cliente navega por "Serviços", visualiza as fotos dos cortes, escolhe o barbeiro pelo nome e seleciona a data disponível no calendário.
- **Catálogo de Loja (Ecommerce):** Os clientes podem adicionar ao carrinho os produtos pós-barba ou combos enquanto aguardam a vez.
- **Histórico e Perfil Privado:** Cada cliente loga com seu e-mail/telefone exclusivo (Supabase Auth) e tem acesso apenas aos *Seus* pedidos pendentes, seus futuros horários de corte e recibos.

---

## 🛠️ Tecnologias Utilizadas (A Pilha)
- **Frontend / Cliente:** React.js, TailwindCSS, Framer Motion (para fluidez das telas), ShadCN UI (para os blocos visuais, tabelas e janelas suspensas).
- **Backend / BaaS:** Supabase (PostgreSQL para Banco de Dados Relacional), Row Level Security (RLS para total isolamento entre as Barbearias).
- **Armazenamento de Arquivos:** Supabase Storage (Buckets para Logos e Fotos).
- **Autenticação:** Supabase Auth protegendo as Sessões em Contextos de React.

---

## 🔮 Plano de Ação para Futuras Implementações (Próximos Passos)

Agora que a migração técnica de dados e telas está completa e validada, o sistema ruma para o modelo de Monetização e Expansão.

### 💳 Etapa 1: O Portal de Pagamento SaaS (Imediato)
1. **Integração com a API do Stripe:**
   - Criar Produtos/Planos de R$ 50,00 por mês no Dashboard do Stripe.
   - Criar as `Supabase Edge Functions` para gerar botões de "Assinar Agora" e para processar os pagamentos via `Webhooks`.
   - Modificar o fluxo de login Admin: se a coluna `subscription_status` do DB não constar como pago, travar o acesso da Barbearia e exibir a página de checkout.
2. **Gateways para Ecommerce dos Clientes:**
   - Integrar um checkout de pagamento (Mercado Pago, Stripe, PagSeguro) direto no Carrinho de Produtos do app, para o cliente pagar a pomada e agendar o corte logo pelo celular via PIX/Cartão de Crédito.

### 🤖 Etapa 2: Engajamento e Automação Mensageria (Médio Prazo)
1. **Disparo de Lembretes pelo WhatsApp (via API Oficial Meta ou Evolution API):**
   - Alertar o cliente dizendo: *"Olá [Cliente], seu agendamento está confirmado para as 14h com o barbeiro [Nome] na [Barbearia]"*.
   - Lembrar o dono da barbearia se uma conta vencer ou faltar produto no estoque.

### 🚀 Etapa 3: Expansão Robusta e Multi-lojas (Longo Prazo)
1. **Filiais / Multi-unidades:** Donos de franquias poderem gerenciar múltiplas localidades ("Matriz", "Filial Centro") na mesma tela.
2. **Programas de Fidelidade Inteligente:** Se o cliente corta o cabelo 10 vezes em 6 meses, o sistema gera automaticamente um Voucher digital que desconta do 11º corte sem intervenção manual.
