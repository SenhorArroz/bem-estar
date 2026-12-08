# Bem-estar

MVP de saúde e bem-estar com agendamento de consultas, gestão familiar e painel profissional. A mesma consulta pode ser marcada pelo cliente e acompanhada, reagendada ou concluída pelo profissional.

## Como executar

Use Node.js 24 e npm. Na raiz do repositório, execute os comandos abaixo.

```bash
npm ci
npm run dev
```

Escolha **Cliente** ou **Profissional** no login ou cadastro para abrir a demonstração. O cadastro profissional já traz dados de exemplo e pode seguir até o painel sem digitar informações pessoais. [Abrir Bem-estar em localhost:3000](http://localhost:3000)

## Design e telas

O verde-esmeralda identifica o produto e destaca as ações principais. O fundo verde-claro, os painéis brancos com bordas finas e os cantos arredondados se repetem nas duas áreas. A tipografia **Geist** diferencia títulos, rótulos e detalhes em telas densas, como a agenda.

Ícones acompanham rótulos nas abas e nos estados da agenda. Os controles têm indicação de foco visível, e as animações de entrada do chat e dos modais respeitam a preferência por movimento reduzido. [Estilos globais](app/globals.css)

### Acesso

A entrada usa um seletor de perfil e uma ação principal. O mesmo layout reúne a página inicial, o login, o cadastro e a página de privacidade.

![Tela de login com as opções Cliente e Profissional e o botão Entrar na demonstração](docs/prints/01-acesso.jpg)

### Área do cliente

A barra inferior dá acesso a **Início**, **Buscar**, **Consultas**, **Família** e **Perfil**. A busca encontra profissionais por nome, serviço ou especialidade. O chat flutuante oferece respostas simuladas e pode ser aberto em qualquer tela da área do cliente.

![Tela inicial do cliente com a barra inferior, os cards de especialidades e o chat aberto](docs/prints/02-area-do-cliente.jpg)

O agendamento divide a decisão em quatro etapas. Primeiro vem o paciente, que pode ser o titular ou um familiar autorizado. Depois vêm o serviço, a modalidade e o profissional, seguidos da escolha do horário e da revisão com pagamento de teste. A tela **Consultas** reúne as próximas, realizadas e canceladas.

![Primeira etapa do agendamento e a barra de progresso com Paciente, Serviço, Data e hora e Pagamento](docs/prints/03-agendamento.jpg)

### Área profissional

O painel mostra indicadores, próximo atendimento e pendências. A agenda reúne calendário, horários e atendimentos do período. O profissional pode configurar expediente e intervalos por dia, bloquear faixas de horário, editar serviços e acompanhar cada consulta.

![Painel profissional com menu lateral, indicadores, próximo atendimento e agenda do dia](docs/prints/04-painel-profissional.jpg)

![Agenda semanal no desktop com menu à esquerda e painéis de horários e atendimentos lado a lado](docs/prints/05-agenda-profissional.jpg)

No celular, o menu principal passa para a barra inferior e os painéis da agenda ficam empilhados. Os atalhos secundários ficam em **Mais opções**.

<img src="docs/prints/06-agenda-mobile.jpg" width="320" alt="Agenda profissional no celular, com o calendário acima dos horários e navegação na barra inferior">

## Composição da aplicação

O projeto usa **Next.js 16** com App Router, **React 19**, **TypeScript** e **Tailwind CSS 4**. As rotas ficam em `app/`. Os layouts de cada área mantêm o cabeçalho e a navegação enquanto a tela muda.

| Parte | Rotas principais | Código |
| --- | --- | --- |
| Acesso | `/`, `/login`, `/registro`, `/privacidade` | [Layout de acesso](app/access-shell.tsx) e [seletor de perfil](app/access-options.tsx) |
| Cliente | `/cliente`, `/cliente/profissionais`, `/cliente/consultas`, `/cliente/familia`, `/cliente/perfil` | [Layout do cliente](app/cliente/layout.tsx) |
| Profissional | `/profissional/inicio`, `/profissional/agenda`, `/profissional/atendimentos`, `/profissional/servicos`, `/profissional/perfil` | [Layout profissional](app/profissional/layout.tsx) e [componentes de interface](app/profissional/ui.tsx) |
| Cadastro profissional | `/profissional/cadastro`, `/profissional/documentacao` | [Formulário de perfil](app/profissional/profile-form.tsx) e [verificação simulada](app/profissional/documentacao/page.tsx) |

### Como as áreas se conectam

- **Serviços e disponibilidade.** O catálogo e o agendamento leem os serviços ativos do profissional. Expediente, intervalos, bloqueios e consultas existentes determinam os horários oferecidos. [Dados profissionais](app/profissional/professional-store.ts)
- **Consultas.** A confirmação cria um registro compartilhado entre as duas áreas. Mudanças de horário e status feitas pelo profissional aparecem na lista do cliente. [Estado das consultas](app/cliente/consultas/appointments.ts)
- **Família.** O grupo tem anfitrião, membros e convites. As permissões de cada integrante definem quem pode marcar consultas para outra pessoa. [Estado da família](app/cliente/familia/family-store.ts)

Os dados iniciais são fictícios, e as alterações ficam no `localStorage` do navegador. Um adaptador com `useSyncExternalStore` avisa os componentes quando o estado muda. Autenticação, pagamentos, mensagens e verificação de documentos são simulações. A página de privacidade exibe uma receita de strogonoff como conteúdo de exemplo. [Armazenamento de demonstração](app/cliente/demo-storage.ts)

## Comandos

| Comando | Uso |
| --- | --- |
| `npm run dev` | Inicia o servidor de desenvolvimento |
| `npm run lint` | Executa o ESLint |
| `npm run build` | Gera a versão de produção |
| `npm start` | Serve a versão gerada pelo build |
