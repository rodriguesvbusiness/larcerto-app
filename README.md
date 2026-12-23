# LARCERTO Digital — protótipo

Protótipo interativo da plataforma de gestão de obras e acompanhamento da construção pelo cliente da LARCERTO Construtora & Incorporadora.

**Sua conquista, acompanhada de perto.**

> Protótipo demonstrativo. Todos os nomes, valores, endereços e imagens são fictícios. Não há autenticação real nem backend: o seletor de perfil e as permissões existem apenas para apresentar o produto.

## Ambientes (três perfis demonstrativos)

- **Administração:** dashboard executivo integrado, obras (painel com 10 abas), câmeras, CRM comercial, clientes, gestão financeira, central de documentos, equipe e configurações. O seletor "Visualizar como" simula as funções internas (Administrador, Gestor de obras, Engenheiro, Colaborador operacional, Atendimento, Comercial, Financeiro).
- **Corretor — LARCERTO Parceiros:** dashboard individual, meu pipeline, catálogo de imóveis, propostas e reservas, comissões, materiais comerciais, documentos autorizados e perfil. Otimizado para celular.
- **Cliente:** app mobile-first com início, minha obra, jornada, câmeras, evolução fotográfica, documentos da obra e pessoais, financeiro individual, notificações e atendimento.

## Módulos

| Módulo | Onde | O que faz |
| --- | --- | --- |
| CRM comercial | `src/crm.jsx` | Dashboard comercial (VGV, ticket, conversão, origem, meta), pipeline Kanban de 8 etapas com arrastar e soltar, cadastro e edição de oportunidades, painel lateral com atividades, reserva, documentação e confirmação de venda, cadastro de imóveis, gestão de corretores e regras de comissão, fila de aprovações |
| Gestão financeira | `src/finance.jsx` | Dashboard com filtros, contas a pagar e a receber, fluxo de caixa projetado, orçamentos de obras, centros de custo, fornecedores, comissões, DRE gerencial (PDF/CSV) e visão financeira por obra |
| Central de documentos | `src/docs.jsx` | 8 categorias, pastas por categoria/obra/cliente, lista e grade, pesquisa e filtros, upload, versões, histórico, status (pendente, recebido, em análise, aprovado), visibilidade por perfil e vínculo com obra, imóvel, cliente ou oportunidade |
| Central do Corretor | `src/corretor.jsx` | Visão do corretor sobre a mesma base comercial |
| Regras de negócio | `src/biz.js` | Base comercial/financeira/documental, fluxo lead → venda, cancelamento, permissões de documentos, indicadores e migração dos dados salvos |

## Fluxo integrado (uma única base)

1. O corretor cadastra um lead → aparece no pipeline dele e no CRM da administração.
2. A oportunidade é vinculada a um imóvel e avança no funil.
3. A partir de "Proposta e negociação", o corretor solicita a reserva.
4. A administração aprova a reserva (imóvel fica **Reservado**) e valida a documentação do comprador.
5. A administração confirma a venda: imóvel **Vendido**; recebimentos previstos (sinal, entrada parcelada, repasse) e comissão "em aprovação" lançados no financeiro; comprador recebe acesso ao portal; obra vinculada (ou criada em planejamento).
6. O comprador passa a acompanhar obra, cronograma, documentos e financeiro individual.
7. Cancelamento (venda ou reserva) exige motivo e autorização digitada e reverte imóvel, recebimentos em aberto, comissão não paga e acesso ao portal.

Para testar: entre como **Equipe → CRM comercial → Aprovações**: a reserva de Henrique Matos (OP-011) aguarda aprovação e a oportunidade de Larissa e Bruno (OP-012) está pronta para validar documentos e confirmar a venda. Depois abra o app do cliente e selecione o novo comprador.

## O que funciona e o que depende de backend

**Funcional no protótipo (navegador):** todas as telas, formulários validados, Kanban, cálculos de indicadores, fluxo comercial completo, financeiro gerencial, versões e histórico de documentos, geração de PDFs demonstrativos (fichas, propostas, DRE) e CSV, pré-visualização de PDFs e imagens enviados na sessão, persistência local (`localStorage`) com migração não destrutiva da versão anterior.

**Depende de backend/integrações:** autenticação real e controle de acesso validado no servidor (hoje as permissões são estados de demonstração no frontend e **não protegem dados**), banco de dados compartilhado entre usuários, armazenamento privado de arquivos com links temporários (arquivos enviados não persistem após recarregar), envio de convites/e-mails/WhatsApp, streaming de câmeras, integração bancária, emissão fiscal e processamento de pagamentos (o financeiro é gerencial), auditoria e LGPD.

## Rodar localmente

```bash
npm install
npm run dev
```

## Build e testes

```bash
npm run build   # gera dist/
npm test        # testes das regras de negócio (fluxo lead → venda → cancelamento, permissões, migração)
```

## Deploy na Vercel

Importe o repositório na Vercel. O framework **Vite** é detectado automaticamente (build `npm run build`, saída `dist`). Nenhuma variável de ambiente é necessária.

## Estrutura

```
src/
  main.jsx      app, login (3 perfis), estado central e persistência
  data.js       base de obras e regras de progresso; perfis e permissões
  biz.js        base comercial, financeira e documental; fluxo de vendas
  admin.jsx     ambiente de gestão e dashboard executivo
  crm.jsx       CRM comercial, imóveis e corretores
  finance.jsx   gestão financeira e financeiro por obra
  docs.jsx      central de documentos
  corretor.jsx  Central do Corretor (LARCERTO Parceiros)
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

## Histórico

- **v2 (dez/2026):** CRM comercial, gestão financeira gerencial, central de documentos, Central do Corretor, fluxo integrado lead → venda → portal, dashboard executivo integrado, financeiro individual do comprador, terceiro perfil no login. Data-âncora da demonstração: 23/12/2026.
- **v1 (dez/2026):** protótipo de gestão de obras e app do cliente.
