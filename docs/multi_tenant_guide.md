# Guia de Arquitetura Multi-Tenant - BarberBoss SaaS

O BarberBoss foi construído como um sistema **SaaS (Software as a Service)** multi-inquilino. Isso significa que uma única instalação do sistema pode servir a milhares de profissionais diferentes, garantindo que um nunca veja os dados do outro.

## 1. O Conceito de "Tenant" (Inquilino)
No banco de dados, cada item (Agendamento, Cliente, Serviço, Produto) possui um campo chamado `tenant_id`. 
- Quando o **Profissional A** se cadastra, ele recebe o `ID_1`.
- Quando o **Profissional B** se cadastra, ele recebe o `ID_2`.

O sistema filtra automaticamente todas as telas para mostrar apenas o que pertence ao `tenant_id` do usuário logado.

## 2. Como usar para múltiplos profissionais isolados?

Para que você e outro barbeiro usem o sistema sem que um veja nada do outro (clientes diferentes, serviços diferentes), sigam este fluxo:

### Passo A: Cadastro Individual
Cada profissional deve acessar a tela de **Registro** e criar sua própria conta como **"Dono de Barbearia" (Admin)**. 
- **Link**: `/register` (selecionando a opção Admin/Dono).

### Passo B: Isolamento Automático
Assim que o novo profissional fizer login:
- A lista de **Serviços** estará vazia (ele criará os dele).
- O **Financeiro** começará do zero.
- A **Agenda** mostrará apenas os agendamentos feitos através do link dele.

## 3. Como o Cliente sabe em qual barbeiro agendar?
Ao se cadastrar como cliente, o sistema pede o **Código da Barbearia** (Slug).
- Cada profissional tem um slug único (ex: `barbearia-do-joao`).
- O cliente que entrar com o código do João só verá os serviços e horários do João.

## 4. Diferença entre "Barbeiro da Equipe" vs "Barbeiro Independente"
- **Equipe (Mesmo Login/Shop)**: Se você quer que vários barbeiros trabalhem na **sua** loja, você os adiciona na aba "Equipe". Eles compartilham os mesmos clientes e o mesmo painel financeiro (com permissões limitadas).
- **Independente (SaaS)**: Se cada barbeiro é um "negócio próprio", cada um deve ter seu próprio cadastro de Admin.

> [!TIP]
> **Dica para Teste**: Saia da sua conta atual e crie uma nova conta com um e-mail diferente. Você verá que o sistema estará completamente limpo e pronto para uma nova configuração, provando que os dados estão protegidos e isolados.

> [!IMPORTANT]
> **Segurança**: Utilizamos regras de RLS (Row Level Security) diretamente no banco de dados Supabase. Mesmo que alguém tente burlar o código do site, o banco de dados recusa a entrega de dados que não pertençam ao `tenant_id` do usuário.
