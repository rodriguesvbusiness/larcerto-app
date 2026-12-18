# LARCERTO Digital — protótipo

Protótipo interativo da plataforma de gestão de obras e acompanhamento da construção pelo cliente da LARCERTO Construtora & Incorporadora.

**Sua conquista, acompanhada de perto.**

> Protótipo demonstrativo. Todos os nomes, valores, endereços e imagens são fictícios. Não há autenticação real nem backend: o seletor de perfil e as permissões existem apenas para apresentar o produto.

## Ambientes

- **Gestão (equipe):** dashboard executivo, obras (cards/tabela, cadastro), painel da obra com 10 abas (visão geral, cronograma Gantt/timeline, checklist com progresso automático, diário, câmeras simuladas, galeria, financeiro interno, documentos, equipe, cliente), câmeras, financeiro, documentos, clientes e matriz de permissões.
- **App do cliente (mobile-first):** início, minha obra, jornada da construção, atividades (somente leitura), câmeras, evolução fotográfica com antes/depois, documentos, notificações, atendimento e o "Momento da conquista".

Os dois ambientes compartilham uma única base demonstrativa (`src/data.js`). Alterações da equipe aparecem no app do cliente. Os dados ficam salvos no `localStorage` do navegador; use "Restaurar dados de demonstração" na tela de login para voltar ao estado original.

## Rodar localmente

```bash
npm install
npm run dev
```

## Build

```bash
npm run build   # gera dist/
```

## Deploy na Vercel

Importe o repositório na Vercel. O framework **Vite** é detectado automaticamente (build `npm run build`, saída `dist`). Nenhuma variável de ambiente é necessária.

## Estrutura

```
src/
  main.jsx      app, login, estado central e persistência
  data.js       base demonstrativa e regras de progresso
  admin.jsx     ambiente de gestão
  obra.jsx      painel individual da obra (10 abas)
  client.jsx    app do cliente
  shared.jsx    câmeras, documentos, galeria, comparação
  art.jsx       logotipo oficial (vetores) e ilustrações da residência
  ui.jsx        componentes reutilizáveis
  styles.css    design system (tokens claro/escuro)
```

## Para produção (próximas etapas)

Autenticação segura, banco relacional, controle de acesso por função e por obra validado no servidor, armazenamento privado de documentos com links temporários, streaming protegido de câmeras, auditoria, backups e adequação à LGPD.

Stack: React 18, Vite, Recharts, Lucide.
