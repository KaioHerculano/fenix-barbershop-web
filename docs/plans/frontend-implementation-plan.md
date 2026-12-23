# Plano de Implementação do Frontend — Fenix BarberShop Web (Ciclo 1)

> **Status:** Aprovado para execução incremental por PRs encadeados
> **Repositório:** `fenix-barbershop-web`
> **Backend de referência:** `fenix-barbershop-api` (v0.2.0 — OpenAPI 3 via `drf-spectacular`)
> **Regra de ouro:** OpenAPI como única fonte de verdade de contratos; zero invenção de endpoints ou payloads; cada PR com **no máximo 1000 linhas alteradas**.

---

## 1. Objetivo, Visão do Produto e Escopo do Ciclo 1

O `fenix-barbershop-web` é a aplicação web oficial da plataforma multi-tenant **Fenix BarberShop**, atendendo três perfis de usuário sobre a API REST existente em `fenix-barbershop-api`:

- **Cliente (`CUSTOMER`):** descobre os serviços e barbeiros de uma barbearia via URL pública (`/{company_slug}`), consulta horários disponíveis, realiza agendamentos, gerencia sua agenda pessoal (consulta, cancelamento e reagendamento), efetua pagamentos via Pix e acompanha/resgata pontos de fidelidade.
- **Barbeiro (`BARBER`):** aceita convite de vínculo enviado pelo proprietário (`/invitations/{token}`) e executa a conclusão operacional de atendimentos (`PATCH .../appointments/{id}/complete/`).
- **Proprietário (`OWNER`):** registra sua conta e barbearia (`/register/owner`), convida barbeiros para sua equipe (`POST .../staff-invitations/`) e opera ações administrativas já expostas pela API v0.2.0.

### 1.1 Princípios Arquiteturais Inegociáveis

1. **Contract-First estrito:** todo cliente HTTP, tipo de request/response e mock de teste deriva diretamente do schema OpenAPI oficial (`GET /api/schema/`).
2. **BFF Next.js com Cookies `HttpOnly`:** tokens JWT nunca são persistidos em `localStorage`/`sessionStorage` nem expostos a JavaScript no navegador.
3. **Multi-tenancy explícito por `company_slug`:** rotas públicas e operacionais carregam `[companySlug]` na URL, refletindo fielmente o particionamento de rotas da API (`/api/v1/companies/{company_slug}/...`).
4. **Entregas pequenas e verificáveis:** evolução em branches/PRs encadeados, cada um com escopo coeso, testes automatizados próprios e teto rígido de **`<= 1000` linhas alteradas**.

### 1.2 Escopo Funcional Incluído no Ciclo 1

- Fundação do projeto Next.js App Router + TypeScript strict + Tailwind CSS + Design System editorial (Carvão & Cobre) + pipeline OpenAPI + camada BFF.
- **Landing Page SaaS (`src/app/(marketing)`):** experiência editorial orientada à conversão de donos de barbearia e portfólio técnico de alto nível, seguindo a skill `.agents/skills/barbershop-saas-landing/SKILL.md` (paleta `#0E0E10`/`#C88A4B`, pareamento tipográfico `Syne` + `Plus Jakarta Sans` + `JetBrains Mono`, smooth scroll `Lenis` + `GSAP`, Hero mascarado + Vitrine 3D interativa de cortes sincronizada ao painel de agendamento simulado, e scrollytelling `pin: true`).
- Autenticação completa: login, refresh automático via cookie `HttpOnly`, logout, cadastro de cliente, cadastro de proprietário + barbearia, recuperação/redefinição de senha e edição do próprio perfil (`/api/v1/accounts/me/`).
- Vitrine pública da barbearia (`/{company_slug}`): horários de funcionamento, catálogo de serviços, lista/detalhe de barbeiros, serviços habilitados por barbeiro e fluxo guiado de agendamento com consulta de disponibilidade real.
- Área autenticada do cliente: listagem e detalhe dos próprios agendamentos por barbearia, cancelamento, reagendamento, criação/acompanhamento de pagamento Pix com `Idempotency-Key` e painel de fidelidade (saldo, histórico e resgate de pontos).
- Operação administrativa compatível com a API v0.2.0: emissão de convite de barbeiro pelo proprietário, visualização/aceite de convite por token e conclusão de agendamento por staff autorizado.

---

## 2. Escopo Fora do Primeiro Ciclo (Out of Scope)

Para impedir acoplamento especulativo ou criação de contratos fictícios, os itens abaixo estão **explicitamente fora do Ciclo 1**.

### 2.1 Bloqueados por Ausência de Endpoint na `fenix-barbershop-api` (v0.2.0)

Estes recursos **não existem** no schema OpenAPI atual e só entrarão em ciclos futuros após implementação e publicação do contrato no backend:

| Domínio | Funcionalidade Ausente na API Atual | Estado Real na API v0.2.0 | Decisão no Ciclo 1 |
| :--- | :--- | :--- | :--- |
| **Empresas** | Diretório/busca global de barbearias (`GET /companies/`) | Não existe listagem pública de empresas | Acesso ocorre via link direto `/{company_slug}` ou slug informado pelo usuário |
| **Catálogo (`services`)** | CRUD administrativo de serviços (`POST`, `PATCH`, `DELETE`) | Apenas `GET .../services/` e `GET .../services/{id}/` | Somente leitura pública; sem telas falsas de criação/edição de serviço |
| **Equipe (`barbers`)** | Edição/remoção de barbeiros e vínculo de serviços pós-convite | Apenas `GET .../barbers/`, detalhe e `GET .../barbers/{id}/services/` | Gestão de entrada de staff restrita ao fluxo real de `staff-invitations` |
| **Expediente (`working-hours`)** | Configuração administrativa de horários (`POST`, `PUT`, `PATCH`, `DELETE`) | Apenas `GET .../working-hours/` | Exibição somente leitura na vitrine e no fluxo de agendamento |
| **Agenda Staff/Owner** | Listagem administrativa da agenda completa da barbearia ou por barbeiro | `GET .../appointments/` filtra exclusivamente `customer=request.user` | Sem calendário geral de staff; conclusão de atendimento opera via ID/link operacional |
| **Financeiro / BI** | Dashboard de faturamento, ticket médio e relatórios (`RF14`) | Nenhum endpoint analítico exposto | Fora do Ciclo 1; reservado para Ciclo 2 após contrato de métricas |
| **Identidade / RBAC em `/me`** | Retorno de `role` e lista de `companies` vinculadas em `GET /api/v1/accounts/me/` | Retorna apenas `{ id, email, full_name, phone }` | Sem inferência mágica de permissões; contexto de `company_slug` é explícito na rota e validado pela API |

### 2.2 Funcionalidades de Produto Pós-Ciclo 1

- Cobrança de assinatura SaaS da plataforma, planos e faturamento recorrente de barbearias.
- Notificações em tempo real via WebSockets/SSE, Web Push, WhatsApp ou SMS (acompanhamento de Pix no Ciclo 1 utiliza polling controlado).
- Upload e recorte de mídia (avatares, fotos de cortes, logotipo da barbearia).
- Tema claro (light mode) ou personalização dinâmica de paleta por tenant (Ciclo 1 adota exclusivamente a identidade editorial oficial Carvão & Cobre `#0E0E10` / `#C88A4B`, conforme a skill `barbershop-saas-landing`).
- Internacionalização multi-idioma (`i18n`): Ciclo 1 será 100% em `pt-BR` com formatação `Intl` (`America/Sao_Paulo` / moeda `BRL`).
- Aplicativos móveis nativos (iOS/Android) ou modo offline PWA com sincronização em background.

---

## 3. Stack Tecnológica e Matriz de Bibliotecas

### 3.1 Núcleo da Plataforma

- **Framework:** Next.js (App Router, React Server Components + Route Handlers para camada BFF) — versão LTS estável atual (`^15.x`).
- **UI Runtime:** React `^19.x` com separação rigorosa entre Server Components (páginas, layouts, leitura pública inicial) e Client Components (formulários, wizard de agendamento, mutações e polling).
- **Linguagem:** TypeScript `^5.x` com `strict: true`, `noUncheckedIndexedAccess: true`, `exactOptionalPropertyTypes: true` e `noImplicitOverride: true`.
- **Estilização:** Tailwind CSS + variáveis CSS semânticas mapeadas para os design tokens oficiais.
- **Gerenciador de pacotes e runtime:** `pnpm` (lockfile determinístico) + Node.js `>= 22 LTS`.

### 3.2 Bibliotecas Padronizadas e Regras de Uso

| Categoria | Biblioteca | Papel na Arquitetura | Regra de Uso |
| :--- | :--- | :--- | :--- |
| **Componentes Base & A11y** | `shadcn/ui` + Primitivos `@radix-ui/*` + `lucide-react` | Componentes acessíveis (Dialog, Select, Tabs, Toast/Sonner, Calendar) estilizados via Tailwind e biblioteca única de ícones (`strokeWidth={1.5}` padronizado) | Código copiado sob `src/shared/ui/`; proibido instalar kits de UI ou pacotes de ícones concorrentes |
| **Smooth Scroll & Motion (Landing)** | `lenis` + `gsap` (`ScrollTrigger`) | Smooth scroll sincronizado ao `gsap.ticker` (`lagSmoothing(0)`), reveals mascarados, scrollytelling `pin: true` e micro-interações a 60fps | Sempre em `"use client"` com `gsap.context()` e `gsap.matchMedia()`; animar apenas `transform`, `opacity` e `clip-path`; respeitar `prefers-reduced-motion: reduce` |
| **Vitrine 3D Interativa (Landing)** | `three` + `@types/three` (`GLTFLoader`, `DRACOLoader`, `OrbitControls`) | Busto escultórico fosco **frameless** (`alpha: true`, integrado ao fundo `#0E0E10` sem caixa/borda) em estúdio de 3 pontos com alternância leve de cortes (`hairStyles[meshKey]`) sincronizada à UI SaaS | Carregar via `next/dynamic(..., { ssr: false })`; setas `<`/`>` apenas no desktop + swipe `touch-action: pan-y` no mobile; placeholder procedural pronto para `.glb`; `devicePixelRatio <= 2`; pausa via `IntersectionObserver`; `dispose()` no unmount e fallback sem WebGL |
| **Contratos OpenAPI** | `openapi-typescript` + `openapi-fetch` | Geração de tipos TS estritos a partir de `/api/schema/` e cliente HTTP tipado por path/method | Proibido usar `fetch` manual não tipado para rotas de negócio da API |
| **Server State & Cache** | `@tanstack/react-query` | Cache declarativo, invalidação por query key, mutações, retry controlado e polling de Pix | Exclusivo para estado remoto; proibido duplicar payloads da API em stores globais |
| **Formulários & Validação** | `react-hook-form` + `zod` + `@hookform/resolvers` | Controle de formulários sem re-renders excessivos, validação client/BFF e mapeamento de erros da API | Schemas Zod validam formato/UX local e variáveis de ambiente; nunca contradizem o OpenAPI |
| **Datas & QR Code Pix** | `date-fns` + `qrcode.react` | Manipulação imutável de datas `YYYY-MM-DD` / slots `HH:mm` (`pt-BR`) e renderização local de payload Pix | Datas trafegam para a API sempre em formato ISO local esperado pelo contrato |
| **Testes Unitários/Integração** | `vitest` + `@testing-library/react` + `@testing-library/user-event` + `msw` | Testes de regras puras, hooks, formulários e fluxos de componentes com interceptação HTTP fiel ao OpenAPI | Asserções orientadas a papel acessível (`getByRole`, `getByLabelText`) |
| **Testes End-to-End & A11y** | `@playwright/test` + `@axe-core/playwright` | Validação de jornadas críticas no navegador real, fluxo de cookies `HttpOnly` no BFF e auditoria WCAG AA | Executado em CI contra build real ou servidor Next controlado |

---

## 4. Arquitetura de Pastas e Fronteiras de Módulo

A organização adota **Feature-Sliced Architecture adaptada ao Next.js App Router**, isolando roteamento (`src/app`), regras/UI de domínio (`src/features`), infraestrutura transversal (`src/shared`) e artefatos gerados (`src/generated`).

```text
fenix-barbershop-web/
├── .agents/
│   └── skills/
│       └── barbershop-saas-landing/
│           └── SKILL.md                 # Skill de direção de arte, motion e 3D da landing
├── docs/
│   └── plans/
│       └── frontend-implementation-plan.md
├── openapi/
│   └── schema.json                      # Snapshot versionado de GET /api/schema/
├── public/
│   └── models/                          # Modelos .glb otimizados com Draco (opcional; fallback procedural ativo)
├── src/
│   ├── app/
│   │   ├── (marketing)/                 # Landing page SaaS editorial, vitrine 3D e entrada de company_slug
│   │   │   ├── layout.tsx               # SmoothScrollProvider (Lenis + GSAP) + overlay de grain SVG
│   │   │   └── page.tsx
│   │   ├── (auth)/                      # Rotas públicas de identidade
│   │   │   ├── login/page.tsx
│   │   │   ├── register/customer/page.tsx
│   │   │   ├── register/owner/page.tsx
│   │   │   ├── password-reset/page.tsx
│   │   │   └── password-reset/confirm/page.tsx
│   │   ├── (public)/
│   │   │   └── [companySlug]/           # Vitrine pública e wizard de agendamento
│   │   │       ├── page.tsx
│   │   │       ├── barbers/[barberId]/page.tsx
│   │   │       └── book/page.tsx
│   │   ├── invitations/
│   │   │   └── [token]/page.tsx         # Visualização e aceite de convite de barbeiro
│   │   ├── (customer)/                  # Área autenticada do cliente
│   │   │   ├── layout.tsx
│   │   │   ├── profile/page.tsx
│   │   │   ├── loyalty/page.tsx
│   │   │   ├── payments/[paymentId]/page.tsx
│   │   │   └── [companySlug]/appointments/
│   │   │       ├── page.tsx
│   │   │       └── [appointmentId]/page.tsx
│   │   ├── (admin)/                     # Operação Owner/Barber compatível com API v0.2.0
│   │   │   └── [companySlug]/
│   │   │       ├── layout.tsx
│   │   │       ├── staff/invitations/page.tsx
│   │   │       └── appointments/complete/page.tsx
│   │   ├── api/                         # Camada BFF (Next.js Route Handlers)
│   │   │   ├── auth/
│   │   │   │   ├── login/route.ts
│   │   │   │   ├── logout/route.ts
│   │   │   │   ├── refresh/route.ts
│   │   │   │   └── session/route.ts
│   │   │   └── proxy/[...path]/route.ts # Proxy autenticado com refresh single-flight
│   │   ├── layout.tsx
│   │   ├── providers.tsx
│   │   ├── error.tsx
│   │   └── not-found.tsx
│   ├── features/
│   │   ├── marketing/                   # Hero mascarado, Vitrine 3D + painel SaaS, scrollytelling pin: true
│   │   ├── auth/                        # Login, cadastros, reset de senha, perfil /me
│   │   ├── catalog/                     # Serviços, barbeiros, serviços por barbeiro, horários
│   │   ├── booking/                     # Disponibilidade e criação de agendamento
│   │   ├── appointments/                # Agenda do cliente, detalhe, cancelar, reagendar, concluir
│   │   ├── payments/                    # Criação Pix (Idempotency-Key), QR Code, polling
│   │   ├── loyalty/                     # Resumo de pontos, extrato e resgate
│   │   └── staff/                       # Emissão e aceite de convites de barbeiros
│   ├── shared/
│   │   ├── api/                         # Cliente openapi-fetch, normalizador de erros, BFF helpers
│   │   ├── auth/                        # Cookies HttpOnly, mutex de refresh, proteção CSRF
│   │   ├── config/                      # Validação Zod de env vars, constantes e catálogo HaircutStyle (haircuts.ts)
│   │   ├── hooks/                       # Hooks utilitários agnósticos de domínio
│   │   ├── lib/                         # Formatadores BRL/datas, gerador UUID idempotência, cn()
│   │   └── ui/                          # Design System base (shadcn/ui customizado Carvão & Cobre)
│   ├── generated/
│   │   └── openapi.d.ts                 # Gerado automaticamente via openapi-typescript (somente leitura)
│   └── middleware.ts                    # Guarda otimista de sessão e headers de segurança
└── tests/
    ├── unit/
    ├── integration/
    │   └── msw/                         # Handlers MSW tipados pelo openapi.d.ts
    └── e2e/
```

### 4.1 Regras Estritas de Dependência entre Camadas

```mermaid
flowchart TD
    APP["src/app/* (Rotas, Layouts, BFF Route Handlers)"] --> FEAT["src/features/* (Casos de uso, Hooks Query, Componentes de Domínio)"]
    APP --> SHARED["src/shared/* (UI Kit, Cliente HTTP/BFF, Auth Helpers, Config, Utils)"]
    FEAT --> SHARED
    SHARED --> GEN["src/generated/openapi.d.ts (Tipos OpenAPI Gerados)"]
    FEAT --> GEN
```

- `src/app/*` atua apenas como composição de página/layout, leitura de parâmetros de rota e entrada dos Route Handlers BFF.
- `src/features/<dominio>` encapsula `api/` (queries e mutations keys), `components/`, `schemas/` e `types/` próprios; **uma feature não importa arquivos internos de outra feature** (comunicação ocorre por composição em `src/app` ou contratos públicos explícitos).
- `src/shared/*` **jamais** importa de `src/features/*` ou `src/app/*`.
- `src/generated/openapi.d.ts` **nunca é editado manualmente**; qualquer alteração manual falha no check `pnpm openapi:check`.

---

## 5. Governança OpenAPI e Integração Real com `fenix-barbershop-api`

### 5.1 Fluxo Determinístico de Geração e Verificação de Contratos

A `fenix-barbershop-api` publica seu contrato oficial via `drf-spectacular` em `GET /api/schema/`.

1. **Sincronização explícita (`pnpm openapi:sync`):** desenvolvedor com a API rodando localmente (`http://localhost:8000/api/schema/`) atualiza `openapi/schema.json` e regenera `src/generated/openapi.d.ts`.
2. **Geração offline/CI (`pnpm openapi:generate`):** executa `openapi-typescript ./openapi/schema.json -o ./src/generated/openapi.d.ts` sem exigir container Django ativo durante builds isolados de frontend.
3. **Verificação bloqueante (`pnpm openapi:check`):** regenera os tipos em memória/arquivo temporário e falha o CI caso `src/generated/openapi.d.ts` esteja dessincronizado com `openapi/schema.json`.

### 5.2 Protocolo Anti-Invenção de Contratos

- É **proibido** declarar interfaces TypeScript manuais para payloads HTTP que substituam `paths` ou `components["schemas"]` de `src/generated/openapi.d.ts`.
- Se uma tela precisar de campo ou rota inexistente em `openapi.d.ts`:
  1. A funcionalidade é bloqueada no frontend.
  2. Abre-se issue/PR primeiro em `fenix-barbershop-api` com atualização do schema `drf-spectacular`.
  3. Somente após merge na API e execução de `pnpm openapi:sync` o frontend implementa o consumo.
- Endpoints exclusivos de infraestrutura servidor-servidor (`POST /api/v1/payments/webhook/`) **nunca** são chamados pelo frontend.

### 5.3 Inventário Completo de Endpoints Reais Consumidos no Ciclo 1

Todas as 30 operações HTTP abaixo foram verificadas diretamente no roteamento real de `fenix-barbershop-api`:

| Domínio | Método e Path Real na API | Auth | Uso no Frontend / Fase |
| :--- | :--- | :--- | :--- |
| **Infra** | `GET /api/v1/health/` | Pública | Diagnóstico de conectividade BFF -> API (`feat/foundation`) |
| **Accounts** | `POST /api/v1/accounts/login/` | Pública | Consumido pelo BFF `POST /api/auth/login` para emitir cookies `HttpOnly` (`feat/auth`) |
| **Accounts** | `POST /api/v1/accounts/token/refresh/` | Refresh | Consumido exclusivamente pelo BFF para rotação single-flight (`feat/auth`) |
| **Accounts** | `POST /api/v1/accounts/register/customer/` | Pública | Cadastro de conta de cliente (`feat/auth`) |
| **Accounts** | `POST /api/v1/accounts/register/owner/` | Pública | Cadastro conjunto de proprietário + barbearia (`feat/auth`) |
| **Accounts** | `GET /api/v1/accounts/me/` | Bearer | Hidratação do usuário autenticado (`id`, `email`, `full_name`, `phone`) (`feat/auth`) |
| **Accounts** | `PATCH /api/v1/accounts/me/` | Bearer | Atualização parcial de dados cadastrais do perfil (`feat/auth`) |
| **Accounts** | `POST /api/v1/accounts/password-reset/` | Pública | Solicitação de link/token de recuperação de senha (`feat/auth`) |
| **Accounts** | `POST /api/v1/accounts/password-reset/confirm/` | Pública | Redefinição efetiva de senha com token (`feat/auth`) |
| **Services** | `GET /api/v1/companies/{company_slug}/services/` | Pública | Catálogo de serviços ativos na vitrine e wizard (`feat/public-booking`) |
| **Services** | `GET /api/v1/companies/{company_slug}/services/{service_id}/` | Pública | Detalhe de serviço selecionado (`feat/public-booking`) |
| **Barbers** | `GET /api/v1/companies/{company_slug}/barbers/` | Pública | Listagem de barbeiros ativos da barbearia (`feat/public-booking`) |
| **Barbers** | `GET /api/v1/companies/{company_slug}/barbers/{barber_id}/` | Pública | Perfil público do barbeiro (`feat/public-booking`) |
| **Barbers** | `GET /api/v1/companies/{company_slug}/barbers/{barber_id}/services/` | Pública | Filtro de serviços habilitados para o barbeiro (`feat/public-booking`) |
| **Scheduling** | `GET /api/v1/companies/{company_slug}/working-hours/` | Pública | Exibição dos horários de funcionamento da barbearia (`feat/public-booking`) |
| **Scheduling** | `GET /api/v1/companies/{company_slug}/scheduling/availability/` | Pública | Slots livres (`?service_id=&barber_id=&date=YYYY-MM-DD`) (`feat/public-booking`) |
| **Scheduling** | `POST /api/v1/companies/{company_slug}/appointments/` | Bearer | Confirmação de novo agendamento pelo cliente (`feat/public-booking`) |
| **Scheduling** | `GET /api/v1/companies/{company_slug}/appointments/` | Bearer | Lista agendamentos do cliente autenticado na barbearia (`feat/dashboard`) |
| **Scheduling** | `GET /api/v1/companies/{company_slug}/appointments/{appointment_id}/` | Bearer | Detalhe do agendamento do cliente (`feat/dashboard`) |
| **Scheduling** | `PATCH /api/v1/companies/{company_slug}/appointments/{appointment_id}/cancel/` | Bearer | Cancelamento de agendamento pelo cliente (`feat/dashboard`) |
| **Scheduling** | `PATCH /api/v1/companies/{company_slug}/appointments/{appointment_id}/reschedule/` | Bearer | Reagendamento pelo cliente para nova data/horário (`feat/dashboard`) |
| **Scheduling** | `PATCH /api/v1/companies/{company_slug}/appointments/{appointment_id}/complete/` | Bearer | Conclusão operacional do atendimento por Owner/Barber (`feat/admin`) |
| **Payments** | `POST /api/v1/payments/create/` | Bearer | Geração idempotente de cobrança Pix para `appointment_id` (`feat/dashboard`) |
| **Payments** | `GET /api/v1/payments/{payment_id}/` | Bearer | Consulta/polling de status e dados do pagamento Pix (`feat/dashboard`) |
| **Loyalty** | `GET /api/v1/loyalty/me/` | Bearer | Saldo e totais de fidelidade (suporta `?company_slug=`) (`feat/dashboard`) |
| **Loyalty** | `GET /api/v1/loyalty/transactions/` | Bearer | Extrato de transações de pontos (suporta `?company_slug=`) (`feat/dashboard`) |
| **Loyalty** | `POST /api/v1/loyalty/redeem/` | Bearer | Resgate de pontos (`company_slug`, `points`, `description`) (`feat/dashboard`) |
| **Company** | `POST /api/v1/companies/{company_slug}/staff-invitations/` | Bearer | Emissão de convite de barbeiro pelo `OWNER` da empresa (`feat/admin`) |
| **Company** | `GET /api/v1/invitations/{token}/` | Pública | Leitura pública dos dados do convite por token (`feat/admin`) |
| **Company** | `POST /api/v1/invitations/{token}/accept/` | Pública/Bearer | Aceite de convite de barbeiro (usuário novo ou autenticado) (`feat/admin`) |

### 5.4 Normalização de Erros, `X-Request-ID` e `Idempotency-Key`

1. **Envelope de Erro Padronizado (`ApiClientError`):**
   - O `custom_exception_handler` da API retorna `{ "error": { "code": "...", "message": "...", "details": ... } }` com códigos `validation_error`, `not_found`, `permission_denied`, `conflict`, `internal_server_error` (ou códigos específicos do SimpleJWT como `token_not_valid`).
   - Alguns endpoints de `accounts` (`register/owner`, `register/customer`, `PATCH /accounts/me/`) podem retornar diretamente mapas de erro de serializer em `400 Bad Request` (`{ campo: ["mensagem"] }`).
   - O normalizador central em `src/shared/api/error-normalizer.ts` converte **ambos** os formatos em uma estrutura uniforme `{ status, code, message, fieldErrors, requestId }`, permitindo binding automático com `form.setError(field, { message })` no React Hook Form e exibição de `conflict` (HTTP 409 — ex.: slot ocupado no agendamento) com CTA imediato para recarregar horários disponíveis.
2. **Rastreabilidade (`X-Request-ID`):**
   - Todo request encaminhado pelo BFF gera ou propaga `X-Request-ID` (UUID v4) para a API Django e devolve o mesmo header ao cliente, exibindo o código de correlação em telas/toasts de erro `5xx` para suporte rápido.
3. **Idempotência de Pagamentos (`Idempotency-Key`):**
   - Ao iniciar pagamento Pix (`POST /api/v1/payments/create/`), o frontend gera uma chave determinística por tentativa de intenção (`crypto.randomUUID()` mantida em estado/ref enquanto a tentativa para aquele `appointment_id` estiver pendente) e a envia no header `Idempotency-Key`, prevenindo cobranças duplicadas em cliques duplos ou retries de rede (tratando tanto `201 Created` quanto `200 OK` como sucesso idempotente).

---

## 6. Estratégia BFF Next.js, Autenticação e Autorização Segura

### 6.1 Por que BFF com Cookies `HttpOnly` é Obrigatório neste Projeto

A inspeção da `fenix-barbershop-api` revelou três características determinantes:
1. `SIMPLE_JWT` opera com `ACCESS_TOKEN_LIFETIME = 60 min`, `REFRESH_TOKEN_LIFETIME = 1 dia`, `ROTATE_REFRESH_TOKENS = True` e `BLACKLIST_AFTER_ROTATION = True`.
2. O backend **não** possui middleware `django-cors-headers` habilitado para chamadas cross-origin diretas do browser.
3. Armazenar tokens em `localStorage` exporia credenciais a exfiltração por qualquer vetor XSS.

Portanto, toda comunicação do browser ocorre **same-origin** contra Route Handlers do Next.js (`/api/auth/*` e `/api/proxy/[...path]`), que conversam servidor-a-servidor com `API_BASE_URL` injetando `Authorization: Bearer <access_token>`.

```mermaid
sequenceDiagram
    participant B as Browser (Client)
    participant N as Next.js BFF (/api/*)
    participant A as fenix-barbershop-api (Django)

    B->>N: POST /api/auth/login (email, password + X-Fenix-CSRF: 1)
    N->>A: POST /api/v1/accounts/login/
    A-->>N: 200 { access, refresh }
    N-->>B: 200 { authenticated: true } + Set-Cookie (HttpOnly: access & refresh)

    B->>N: GET /api/proxy/v1/loyalty/me/ (Cookies enviados automaticamente)
    N->>A: GET /api/v1/loyalty/me/ (Authorization: Bearer <access>)
    alt Access Token válido
        A-->>N: 200 Payload
        N-->>B: 200 Payload
    else 401 Token expirado
        N->>N: Single-Flight Refresh Lock (por hash do refresh token)
        N->>A: POST /api/v1/accounts/token/refresh/ { refresh }
        A-->>N: 200 { access: novo, refresh: rotacionado }
        N->>A: Replay GET /api/v1/loyalty/me/ (Bearer <novo access>)
        A-->>N: 200 Payload
        N-->>B: 200 Payload + Set-Cookie (novos access & refresh HttpOnly)
    end
```

### 6.2 Especificação dos Cookies de Sessão

| Cookie | Conteúdo | Flags Obrigatórias | `Max-Age` |
| :--- | :--- | :--- | :--- |
| `fenix_access_token` | JWT `access` | `HttpOnly; Path=/; SameSite=Lax; Secure` (em prod/HTTPS) | `3600` (60 min, alinhado à API) |
| `fenix_refresh_token` | JWT `refresh` | `HttpOnly; Path=/api; SameSite=Lax; Secure` (em prod/HTTPS) | `86400` (24h, alinhado à API) |

- **Restrição de escopo de `Path`:** `fenix_refresh_token` usa `Path=/api` para que nem mesmo requisições de navegação de páginas HTML precisem trafegá-lo desnecessariamente fora das rotas do BFF.
- **Logout (`POST /api/auth/logout`):** expira imediatamente ambos os cookies (`Max-Age=0`) e limpa o cache sensível do TanStack Query (`queryClient.clear()`).

### 6.3 Rotação Single-Flight / Prevenção de Race Condition no Refresh

Como a API usa `ROTATE_REFRESH_TOKENS = True` e `BLACKLIST_AFTER_ROTATION = True`, duas requisições concorrentes com access token expirado que tentassem dar refresh simultaneamente causariam falha `401` na segunda chamada (pois o refresh token anterior entra imediatamente na blacklist).

- O BFF implementa um **registro em memória de Promises de refresh em voo (`Map<refreshDigest, Promise<TokenPair>>`)** no processo Node:
  - A primeira requisição que detecta ausência/expiração do `access_token` inicia o `POST /api/v1/accounts/token/refresh/`.
  - Requisições concorrentes da mesma sessão aguardam a mesma Promise reutilizando o novo par `{ access, refresh }`.
  - No cliente (`TanStack Query`), falhas `401` definitivas vindas do BFF (após tentativa de refresh falhar) redirecionam de forma limpa para `/login?next=<rota-atual>`.

### 6.4 Proteção contra CSRF nas Mutações do BFF

Por utilizar cookies enviados automaticamente pelo navegador:
1. `SameSite=Lax` bloqueia envio de cookies em submissões cross-site via `POST`/`PATCH`/`DELETE`.
2. Todo Route Handler mutável do BFF (`POST`, `PUT`, `PATCH`, `DELETE`) valida obrigatoriamente:
   - Header `Origin` (ou `Referer` quando `Origin` ausente) estritamente igual a `NEXT_PUBLIC_APP_URL`.
   - Header customizado `X-Fenix-CSRF: 1` e `Content-Type: application/json`, impossibilitando ataques via `<form>` HTML cross-origin simples.

### 6.5 Guarda de Rotas (`middleware.ts`) e Contexto de Autorização

- `src/middleware.ts` faz **apenas verificação otimista de presença de sessão** para rotas sob `(customer)` e `(admin)` (redirecionando anônimos para `/login?next=...`) e redireciona usuários já autenticados que acessam `/login` para sua área principal.
- **A autorização real permanece 100% na API Django:** como `GET /api/v1/accounts/me/` retorna `{ id, email, full_name, phone }` sem `role` nem lista de `companies`, o frontend **não forja RBAC local inseguro**.
  - Nas rotas administrativas (`/{companySlug}/staff/invitations` e `/{companySlug}/appointments/complete`), o usuário opera sob o `companySlug` explícito da URL (com histórico local conveniente de últimos slugs acessados, não confiável para segurança).
  - Caso um usuário sem vínculo `OWNER`/`BARBER` tente executar ação restrita, a API responde `403 permission_denied`, e a UI renderiza estado dedicado de **"Acesso Restrito a Administradores/Equipe desta Barbearia"** com ação de retorno seguro.

---

## 7. Ambientes e Variáveis de Ambiente

Todas as variáveis são validadas na inicialização via Zod em `src/shared/config/env.ts` (separando rigorosamente variáveis `server-only` de `NEXT_PUBLIC_*`, falhando fast no boot caso inválidas).

| Variável | Escopo | Obrigatória | Exemplo (`local`) | Descrição |
| :--- | :--- | :--- | :--- | :--- |
| `API_BASE_URL` | Server-only | Sim | `http://localhost:8000` | URL base interna da `fenix-barbershop-api` consumida exclusivamente pelo BFF e RSC |
| `NEXT_PUBLIC_APP_URL` | Server + Client | Sim | `http://localhost:3000` | Origin canônica do frontend (usada em links absolutos, metadados e validação CSRF `Origin`) |
| `AUTH_COOKIE_SECURE` | Server-only | Não | `false` (`true` em staging/prod) | Controla flag `Secure` dos cookies `HttpOnly` (`false` apenas em HTTP `localhost`) |
| `API_TIMEOUT_MS` | Server-only | Não | `10000` | Timeout padrão (ms) das chamadas BFF -> API Django |
| `NEXT_PUBLIC_PIX_POLL_INTERVAL_MS` | Client | Não | `5000` | Intervalo de polling de status em `/payments/[paymentId]` (pausado quando aba oculta) |

### Matriz de Ambientes

- **Local (`development`):** Frontend em `http://localhost:3000` (alinhado ao `FRONTEND_URL=http://localhost:3000` configurado na API), API Django em `http://localhost:8000`, `AUTH_COOKIE_SECURE=false`.
- **Preview / Staging:** Deploy por PR apontando `API_BASE_URL` para ambiente de homologação HTTPS da API, `AUTH_COOKIE_SECURE=true`.
- **Production:** HTTPS estrito (`AUTH_COOKIE_SECURE=true`), headers de segurança HTTP configurados em `next.config.ts` (`X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin`, `X-Frame-Options: DENY`, `Permissions-Policy` restritiva).

---

## 8. Design System, Direção de Arte e Diretrizes de UI/UX

> Toda a interface — e especialmente a landing page em `src/app/(marketing)` — segue a skill [barbershop-saas-landing](file:///Users/admin/projetos_pessoais/fenix-barbershop-web/.agents/skills/barbershop-saas-landing/SKILL.md).

### 8.1 Paleta Oficial e Tokens Semânticos (Carvão & Cobre)

O `src/app/globals.css` define os tokens CSS editoriais consumidos pelo Tailwind v4 (`@theme inline`) e pelo `shadcn/ui`:

| Token Semântico | Hex Oficial | Uso na Interface | Contraste / Regra WCAG AA |
| :--- | :--- | :--- | :--- |
| `--background` (`--bg-base`) | `#0E0E10` | Fundo principal da aplicação (carvão profundo) | Contraste `> 16:1` com `#F4F2EE` (AAA) |
| `--surface` / `--card` (`--bg-surface`) | `#17171A` | Superfície de cards, painéis, modais e seções alternadas | Contraste `> 14:1` com `#F4F2EE` (AAA) |
| `--surface-elevated` (`--bg-elevated`) | `#202024` | Estados `hover`, dropdowns, popovers e linhas selecionadas | Diferenciação tátil sutil |
| `--border` (`--border-subtle`) | `#26262B` | Divisórias `1px solid` (hairlines) no lugar de sombras pesadas | Transição para `#C88A4B/50` em hover interativo |
| `--primary` (`--accent`) | `#C88A4B` | Destaque único quente (cobre/âmbar) para CTAs e indicadores ativos | **Texto sobre `#C88A4B` DEVE ser `#0E0E10`** (`--accent-fg`) |
| `--primary-hover` (`--accent-hover`) | `#D99B5C` | Hover de botões primários e links de destaque | Mantém legibilidade com `#0E0E10` |
| `--foreground` (`--text-primary`) | `#F4F2EE` | Títulos, valores principais e textos (off-white quente) | Leitura confortável sem halation de `#FFFFFF` puro |
| `--muted-foreground` (`--text-muted`) | `#9E9A93` | Textos auxiliares, durações, metadados e legendas | Contraste confortável sobre `#0E0E10` e `#17171A` |
| `--success` / `--destructive` | `#3E8E68` / `#C25450` | Estados funcionais sóbrios restritos à UI SaaS/operacional | Sempre acompanhados de ícone `Lucide` + rótulo textual |

### 8.2 Tipografia Editorial, Proibições (Anti-AI Look) e Acabamento

- **Pareamento Tipográfico Obrigatório (`next/font/google` + `@theme inline`):**
  - **Display (Hero e títulos):** `Syne` (preferencial), `Oswald` ou `Space Grotesk` (`tracking: -0.03em`, `line-height: 0.95`–`1.02`).
  - **Corpo (parágrafos, UI e formulários):** `Plus Jakarta Sans` ou `DM Sans` (`line-height: 1.6`, largura máxima `60ch`).
  - **Monospace (métricas, preços, durações, horários, índices `01/04` e status):** `JetBrains Mono` com `font-variant-numeric: tabular-nums`.
- **Proibições Estritas (Anti-AI Look):**
  - Proibido `Inter`, `Roboto` ou `Arial` como fonte principal.
  - Proibido gradientes roxo/azul-neon/ciano, glassmorphism exagerado (`backdrop-blur-xl` leitoso), glows coloridos em botões, sombras difusas pesadas (`shadow-2xl`) e emojis em títulos, badges ou botões.
  - Proibido centralizar todas as seções ou repetir grids simétricos de 3 cards iguais em sequência (alternar split `7/5`, `5/7`, lista editorial com hairlines, `pin: true` e bento assimétrico).
  - Proibido tentar gerar rosto humano hiper-realista em 3D.
- **Acabamento e Pre-Code Gate:**
  - Respiro generoso (`py-24 lg:py-36`), alinhamento predominante à esquerda, bordas `1px`, textura de *grain* SVG (`feTurbulence`, `opacity: 0.035`, `pointer-events-none`) e ícones exclusivamente de `lucide-react` com `strokeWidth={1.5}`.
  - **Fluxo Obrigatório Antes de Codar:** antes de gerar qualquer código de seção da landing page, registrar o resumo de 5 linhas (Estética, Fontes, Paleta em hex, Coreografia de animação, Comportamento no mobile).

### 8.3 Diretrizes de Experiência, Responsividade, Motion 60fps e Estados Obrigatórios

- **Mobile-First real (`360px` -> `1440px`):** jornada pública e vitrine 3D projetadas para polegar em telas móveis (`touch-action: pan-y` no canvas 3D, alvos de toque mínimos de `44x44px` e resumo fixo inferior no agendamento).
- **Coreografia 60fps:**
  - Animar **exclusivamente** `transform`, `opacity` e `clip-path` dentro de `gsap.context()` e `gsap.matchMedia()`.
  - Respeitar obrigatoriamente `prefers-reduced-motion: reduce` (desabilita Lenis, `pin: true` e deslocamentos) e simplificar no mobile (`< 1024px`: sem `pin: true`, sem efeito magnético).
- **Acessibilidade WCAG 2.1 AA:**
  - Navegação completa por teclado (`Tab`, `Shift+Tab`, `Enter`, `Escape`, `ArrowLeft`/`ArrowRight` na vitrine 3D e seletores).
  - `focus-visible` nítido em cobre (`ring-2 ring-[#C88A4B] ring-offset-2 ring-offset-[#0E0E10]`).
  - `aria-live="polite"` para atualização de slots disponíveis, corte ativo na vitrine, contagem de pontos e mudança de status do Pix; `role="alert"` para erros de submissão.
- **Quatro Estados Obrigatórios por Tela Assíncrona:**
  1. **Loading:** skeletons com geometria idêntica ao card final (zero layout shift / CLS).
  2. **Empty:** mensagem contextual clara + ação primária útil (ex.: *"Nenhum horário livre nesta data — testar próximo dia útil"*).
  3. **Error:** mensagem amigável traduzida do código da API + `request_id` discreto quando `5xx` + botão *"Tentar novamente"*.
  4. **Mutating / Pending:** botões com spinner embutido, `disabled` contra duplo envio e preservação dos dados preenchidos em caso de falha.

---

## 9. Fases de Implementação e Plano de Branches/PRs Encadeados

### 9.1 Governança Rígida do Limite `<= 1000` Linhas por PR

Todo PR deste repositório deve respeitar o teto absoluto de **no máximo 1000 linhas alteradas (`insertions + deletions <= 1000`)**.

- **Estratégia para evitar estouro na fundação:** um bootstrap único de Next.js + shadcn/ui + OpenAPI facilmente ultrapassaria 1000 linhas. Por isso, a Fase 1 é fatiada em **3 PRs pequenos e independentes** (`chore/foundation-scaffold`, `feat/foundation-openapi-ui` e `feat/foundation-bff-core`), mantendo cada diff enxuto e fácil de revisar.
- **Arquivos gerados e lockfiles:**
  - `pnpm-lock.yaml` e `openapi/schema.json` + `src/generated/openapi.d.ts` entram isolados em seus respectivos PRs de infra com `.gitattributes` marcando-os como `linguist-generated=true`.
  - O gate de CI verifica o tamanho do diff autoral (`git diff --numstat origin/main...HEAD -- . ':!pnpm-lock.yaml' ':!openapi/schema.json' ':!src/generated/openapi.d.ts'`) **e** recomenda que mesmo PRs com código gerado mantenham o código autoral abaixo de **600–800 linhas**.
- **Regra de fatiamento emergencial:** se durante o desenvolvimento qualquer branch atingir **800 linhas** antes de concluir seus testes, ela **deve** ser subdividida imediatamente em `<branch>-part-1` (camada de dados/hooks + testes) e `<branch>-part-2` (páginas/componentes + testes) antes de abrir PR.

### 9.2 Grafo de Dependências entre Branches Encadeadas

```mermaid
flowchart LR
    P0["docs/frontend-implementation-plan"] --> F1A["1A. chore/foundation-scaffold"]
    F1A --> F1B["1B. feat/foundation-openapi-ui"]
    F1B --> F1C["1C. feat/foundation-bff-core"]
    F1C --> F2["2. feat/auth"]
    F2 --> F3["3. feat/public-booking"]
    F3 --> F4A["4A. feat/dashboard-appointments"]
    F4A --> F4B["4B. feat/dashboard-payments-loyalty"]
    F2 --> F5["5. feat/admin"]
    F1A --> L1["L1. feat/landing-tokens-typography"]
    L1 --> L2["L2. feat/landing-motion-setup"]
    L2 --> L3["L3. feat/landing-hero-3d-showcase"]
    L3 --> L4["L4. feat/landing-scrollytelling-sections"]
    L4 --> L5["L5. feat/landing-mobile-perf-polish"]
    F4B --> F6["6. chore/quality-docs"]
    F5 --> F6
    L5 --> F6
```

> **Nota sobre nomes de referência de fase:** as fases macro de produto (`foundation`, `auth`, `public-booking`, `dashboard`, `admin`, `quality-docs`) preservam coesão funcional completa, subdividindo `foundation` (1A/1B/1C) e `dashboard` (4A/4B), enquanto a trilha da Landing Page (`L1`–`L5`) entrega a experiência editorial, motion e 3D em incrementos independentes abaixo de 1000 linhas por PR.

### 9.3 Detalhamento das Branches / PRs Encadeados

---

#### Fase 1A — `chore/foundation-scaffold` (Complexidade: **P** | Orçamento alvo: `~350–500` linhas autorais) [CONCLUÍDA]
- **Base:** `main` (após merge deste plano)
- **Objetivo:** Inicializar o projeto Next.js App Router com TypeScript strict, Tailwind CSS, tokens iniciais, validação de ambiente e ferramental de qualidade (ESLint, Prettier, Vitest, Playwright config e GitHub Actions base).
- **Entregáveis:**
  - `package.json`, `tsconfig.json` (`strict: true`, `noUncheckedIndexedAccess: true`), `next.config.ts`, `postcss.config.mjs`.
  - `src/app/globals.css`, `src/app/layout.tsx`, `src/app/(marketing)/page.tsx` minimalista e páginas globais `not-found.tsx` / `error.tsx`.
  - `src/shared/config/env.ts` (validação Zod), `.env.example` e `.gitattributes`.
  - Configuração de `vitest.config.ts`, `playwright.config.ts` e workflow `.github/workflows/ci.yml` (incluindo check de limite de linhas por PR).
- **Nota de migração:** os tokens iniciais da Fase 1A (`Inter`, `#0F0F0F`, `#D4AF37`) são substituídos integralmente na **Fase L1** pelos tokens editoriais Carvão & Cobre da skill `barbershop-saas-landing`.
- **Checklist de Validação:**
  - [x] `pnpm lint`, `pnpm typecheck`, `pnpm test` (smoke test inicial) e `pnpm build` passam sem avisos.
  - [x] Diff autoral verificado `<= 1000` linhas.

---

### Trilha Modular da Landing Page (`src/app/(marketing)`) — Alinhada à Skill `barbershop-saas-landing`

> **Regra obrigatória em todas as fases `L1`–`L5`:** antes de gerar código de qualquer seção, executar o **Pre-Code Gate de 5 linhas** (Estética, Fontes, Paleta hex, Coreografia de animação, Comportamento no mobile).

#### Fase L1 — `feat/landing-tokens-typography` (Complexidade: **P** | Orçamento alvo: `~200–350` linhas autorais)
- **Base:** `chore/foundation-scaffold`
- **Objetivo:** Substituir `Inter` e a paleta legada (`#0F0F0F` / `#D4AF37`) pelo sistema visual editorial Carvão & Cobre e pareamento tipográfico da skill `barbershop-saas-landing`.
- **Entregáveis:**
  - Instalação de `lucide-react` (padronizado em `strokeWidth={1.5}`).
  - `src/app/layout.tsx`: carregamento de fontes via `next/font/google` (`Syne` para display, `Plus Jakarta Sans` para corpo, `JetBrains Mono` para métricas/preços/horários com `tabular-nums`) e atualização de `themeColor` para `#0E0E10`.
  - `src/app/globals.css`: tokens exatos (`#0E0E10`, `#17171A`, `#202024`, `#26262B`, `#F4F2EE`, `#9E9A93`, `#C88A4B`, `#D99B5C`, `#3E8E68`, `#C25450`) mapeados em `@theme inline`, utilitário `tabular-nums`, `focus-visible` em cobre e overlay global sutil de *grain* SVG (`feTurbulence`, `opacity: 0.035`, `pointer-events-none`).
  - Atualização dos testes unitários em `tests/unit/layout.test.tsx` (removendo expectativas antigas de `Inter`/`#0F0F0F`).
- **Checklist de Validação:**
  - [ ] Zero ocorrências de `Inter`, `Roboto` ou `Arial` em `src/app/globals.css` e `layout.tsx`.
  - [ ] `pnpm lint`, `pnpm typecheck`, `pnpm test` e `pnpm build` verdes; diff `<= 1000` linhas.

#### Fase L2 — `feat/landing-motion-setup` (Complexidade: **P** | Orçamento alvo: `~250–400` linhas autorais)
- **Base:** `feat/landing-tokens-typography`
- **Objetivo:** Configurar `Lenis` + `GSAP` (`ScrollTrigger`) a 60fps e criar os primitivos reutilizáveis de animação e micro-interação.
- **Entregáveis:**
  - Instalação de `lenis` e `gsap`.
  - `src/features/marketing/components/smooth-scroll-provider.tsx` (`"use client"`) + `src/app/(marketing)/layout.tsx`: sincronização `lenis.on("scroll", ScrollTrigger.update)`, `gsap.ticker.add(...)` e `gsap.ticker.lagSmoothing(0)`, com cleanup completo (`gsap.ticker.remove`, `lenis.destroy()`).
  - Primitivos de motion sob `src/features/marketing/motion/`:
    - `MaskedReveal` (container `overflow: hidden` + `yPercent: 100 -> 0`, `ease: "power4.out"`).
    - `MagneticButton` (`gsap.quickTo`, deslocamento máx. `8px`) e/ou botão com preenchimento direcional via `clip-path`.
    - `CursorGlowCard` (brilho sutil seguindo o cursor via `--mouse-x`/`--mouse-y` em `rgba(200, 138, 75, 0.08)`).
  - Suporte obrigatório a `prefers-reduced-motion: reduce` e `gsap.matchMedia()` em todos os hooks/componentes.
- **Checklist de Validação:**
  - [ ] Nenhuma propriedade fora da whitelist (`transform`, `opacity`, `clip-path`) é animada.
  - [ ] `gsap.context()` com `ctx.revert()` verificado no unmount; `prefers-reduced-motion` desabilita Lenis e deslocamentos.
  - [ ] Diff `<= 1000` linhas.

#### Fase L3 — `feat/landing-hero-3d-showcase` (Complexidade: **G** | Orçamento alvo: `~650–850` linhas autorais)
- **Base:** `feat/landing-motion-setup`
- **Objetivo:** Entregar o Hero editorial assimétrico com entrada mascarada linha por linha e a **Vitrine 3D Interativa de Cortes** sincronizada ao painel de agendamento simulado do SaaS.
- **Entregáveis:**
  - Instalação de `three` e `@types/three`.
  - `src/shared/config/haircuts.ts`: contrato único `HaircutStyle[]` (`id`, `nome`, `duracao`, `preco`, `categoria`, `meshKey`).
  - `src/features/marketing/components/haircut-stage-3d.tsx` (carregado via `next/dynamic(..., { ssr: false })`):
    - **Integração 100% frameless (`alpha: true`):** zero card, borda, quadrado ou barras coladas ao canvas — o busto escultórico emerge direto do fundo `#0E0E10` no centro do Hero.
    - Busto/manequim escultórico minimalista em material grafite fosco (`#2A2A2F`, `roughness: 0.78`, `metalness: 0.12`) carregado **uma única vez**.
    - Iluminação de estúdio em 3 pontos (key light cobre `#E09F5A`, fill fria `#6E7F91`, rim light `#F4F2EE`/`#E8B886`).
    - Alternância leve de malhas/grupos `hairStyles[meshKey]` com pipeline `GLTFLoader` + `DRACOLoader` pronto para `.glb` em `public/models/` e **placeholder procedural estilizado** ativo enquanto os `.glb` não existirem.
    - Controles: apenas setas laterais discretas (`<` / `>`) + teclado (`ArrowLeft`/`ArrowRight`) + legenda minimalista abaixo no desktop; no mobile, setas ocultas e troca por **swipe horizontal** (`>= 40px`) com `touch-action: pan-y`; `OrbitControls` travado no eixo horizontal sem zoom/pan.
    - Performance e resiliência: `devicePixelRatio <= 2`, pausa automática do loop WebGL via `IntersectionObserver` + `visibilitychange`, `dispose()` completo no unmount e **fallback visual editorial** caso WebGL falhe ou esteja indisponível.
  - `src/features/marketing/components/hero-showcase-section.tsx`: composição editorial em 3 zonas no desktop (headline à esquerda com entrada linha por linha `overflow: hidden` + `yPercent: 100 -> 0`, busto 3D frameless no centro, painel de agendamento simulado compacto à direita atualizado em tempo real pelo corte ativo com preço/duração em `JetBrains Mono`, horários clicáveis e botão funcional para testar agendamento).
- **Checklist de Validação:**
  - [ ] Troca de corte via setas, teclado ou swipe atualiza o painel SaaS em tempo real sem recarregar o busto base.
  - [ ] Fallback sem WebGL e cleanup `dispose()` testados; `touch-action: pan-y` não trava scroll vertical no mobile.
  - [ ] Diff `<= 1000` linhas.

#### Fase L4 — `feat/landing-scrollytelling-sections` (Complexidade: **M** | Orçamento alvo: `~550–750` linhas autorais)
- **Base:** `feat/landing-hero-3d-showcase`
- **Objetivo:** Completar as seções de conversão da landing page com **scrollytelling (`pin: true`)**, variações de ritmo visual e entrada rápida por `company_slug`.
- **Entregáveis:**
  - `src/features/marketing/components/saas-scrollytelling.tsx`: seção split com `pin: true` no desktop (`>= 1024px` via `gsap.matchMedia()`) sincronizando blocos de benefícios da barbearia à esquerda com o preview interativo do painel SaaS à direita.
  - Seções complementares sem repetição de grids de 3 cards: lista editorial com hairlines `1px` (`#26262B`), métricas de negócio com contadores animados (`tabular-nums`, `once: true`), cards com brilho sutil seguindo o cursor, entrada rápida para barbearia existente (`/{companySlug}`) e CTA de cadastro para donos (`/register/owner`).
  - Footer editorial minimalista.
- **Checklist de Validação:**
  - [ ] Nenhuma seção viola as proibições Anti-AI Look (sem neon, sem emojis, sem `Inter`, sem 3 cards repetidos).
  - [ ] `pin: true` desativado automaticamente em `< 1024px` e em `prefers-reduced-motion: reduce`.
  - [ ] Diff `<= 1000` linhas.

#### Fase L5 — `feat/landing-mobile-perf-polish` (Complexidade: **P** | Orçamento alvo: `~300–450` linhas autorais)
- **Base:** `feat/landing-scrollytelling-sections`
- **Objetivo:** Auditar e refinar responsividade mobile, acessibilidade, performance 60fps e cobertura de testes da landing page.
- **Entregáveis:**
  - Ajustes responsivos finos de tipografia fluida, espaçamentos e targets `>= 44px` entre `360px` e `1440px`.
  - Testes unitários/integração em `tests/unit/` cobrindo: contrato `HaircutStyle`, fallback sem WebGL da vitrine 3D, controles de teclado/swipe e comportamento sob `prefers-reduced-motion: reduce`.
  - Atualização de `tests/unit/home-page.test.tsx` refletindo a nova landing page.
- **Checklist de Validação (Performance & Responsividade):**
  - [ ] Mobile (`360px`–`430px`): zero scroll horizontal, `touch-action: pan-y` preservando scroll vertical sobre a vitrine 3D, sem `pin: true` nem efeito magnético.
  - [ ] Performance: apenas `transform`, `opacity` e `clip-path` animados; `devicePixelRatio <= 2`; loop WebGL pausado fora do viewport (`IntersectionObserver`); zero layout shift (CLS).
  - [ ] Acessibilidade: navegação por teclado, `aria-live` na troca de cortes, contraste WCAG AA validado e `prefers-reduced-motion` funcional.
  - [ ] Diff `<= 1000` linhas.

---

#### Fase 1B — `feat/foundation-openapi-ui` (Complexidade: **M** | Orçamento alvo: `~550–750` linhas autorais)
- **Base:** `chore/foundation-scaffold`
- **Objetivo:** Incorporar o pipeline OpenAPI (`openapi-typescript` + `openapi-fetch`), normalizador de erros da API, `QueryClientProvider` e primitivos essenciais do Design System (`shadcn/ui`).
- **Entregáveis:**
  - Snapshot `openapi/schema.json` exportado da `fenix-barbershop-api` v0.2.0 + `src/generated/openapi.d.ts` + scripts `openapi:generate` e `openapi:check`.
  - `src/shared/api/error-normalizer.ts` (suporte ao envelope `{ error: { code, message, details } }` e fallback field-map DRF) + `src/shared/lib/formatters.ts` (moeda `BRL`, datas `pt-BR`, telefone).
  - `src/app/providers.tsx` (`QueryClientProvider` + Toaster acessível).
  - Primitivos `src/shared/ui/`: `button`, `input`, `label`, `card`, `badge`, `skeleton`, `alert`, `dialog`, `form` (com contraste `#0E0E10` sobre `#C88A4B` validado).
  - Testes unitários de `error-normalizer` e `formatters` + setup base do MSW tipado em `tests/integration/msw/`.
- **Checklist de Validação:**
  - [ ] `pnpm openapi:check` confirma sincronismo 100% com `openapi/schema.json`.
  - [ ] Testes unitários cobrindo 100% dos cenários de normalização de erro (`400`, `401`, `403`, `404`, `409`, `500`).
  - [ ] Diff autoral `<= 1000` linhas.

---

#### Fase 1C — `feat/foundation-bff-core` (Complexidade: **M** | Orçamento alvo: `~450–650` linhas)
- **Base:** `feat/foundation-openapi-ui`
- **Objetivo:** Implementar a infraestrutura BFF Next.js com cookies `HttpOnly`, proxy tipado para a API Django, single-flight de refresh token, validação CSRF e `middleware.ts` base.
- **Endpoints Reais Integrados:** `GET /api/v1/health/`, `POST /api/v1/accounts/login/`, `POST /api/v1/accounts/token/refresh/`.
- **Entregáveis:**
  - `src/shared/auth/cookies.ts`, `src/shared/auth/csrf.ts` e `src/shared/auth/refresh-mutex.ts` (single-flight em memória para `ROTATE_REFRESH_TOKENS=True`).
  - Route Handlers BFF: `/api/auth/login`, `/api/auth/logout`, `/api/auth/refresh`, `/api/auth/session` e `/api/proxy/[...path]`.
  - Cliente tipado `src/shared/api/client.ts` (`openapi-fetch` apontando para `/api/proxy` no browser e `API_BASE_URL` no servidor, injetando `X-Fenix-CSRF: 1` e propagando `X-Request-ID`).
  - `src/middleware.ts` para proteção otimista de rotas autenticadas.
  - Testes unitários e de integração dos Route Handlers BFF (incluindo teste de concorrência com 5 requests `401` simultâneos disparando apenas 1 refresh).
- **Checklist de Validação:**
  - [ ] Nenhum token JWT retornado no corpo JSON ao browser nem gravado em Web Storage.
  - [ ] Mutações sem `Origin` válido ou sem `X-Fenix-CSRF: 1` são rejeitadas com `403`.
  - [ ] Diff `<= 1000` linhas.

---

#### Fase 2 — `feat/auth` (Complexidade: **M** | Orçamento alvo: `~650–850` linhas)
- **Base:** `feat/foundation-bff-core`
- **Objetivo:** Entregar todas as jornadas de identidade e perfil do usuário sobre o BFF.
- **Endpoints Reais Integrados:**
  - `POST /api/v1/accounts/login/` (via BFF)
  - `POST /api/v1/accounts/register/customer/`
  - `POST /api/v1/accounts/register/owner/`
  - `POST /api/v1/accounts/password-reset/`
  - `POST /api/v1/accounts/password-reset/confirm/`
  - `GET /api/v1/accounts/me/` e `PATCH /api/v1/accounts/me/`
- **Entregáveis:**
  - `src/features/auth/`: hooks `useCurrentUser`, `useLogin`, `useLogout`, formulários validados com React Hook Form + Zod e mapeamento automático de erros de campo vindos da API (ex.: e-mail ou slug já existente).
  - Páginas: `/login` (com suporte seguro a `?next=` apenas para paths relativos internos), `/register/customer`, `/register/owner`, `/password-reset`, `/password-reset/confirm` e `/profile`.
  - Header de navegação responsivo com estado autenticado/anônimo e ação de logout.
  - Testes de integração RTL + MSW cobrindo login com sucesso/erro, cadastro de cliente, cadastro de proprietário, recuperação de senha e edição de perfil.
- **Checklist de Validação:**
  - [ ] Proteção contra Open Redirect em `?next=` testada unitariamente.
  - [ ] Formulários acessíveis por teclado com associação `label`/`aria-describedby` em todos os erros.
  - [ ] Diff `<= 1000` linhas.

---

#### Fase 3 — `feat/public-booking` (Complexidade: **G** | Orçamento alvo: `~700–900` linhas)
- **Base:** `feat/auth`
- **Objetivo:** Entregar a vitrine pública multi-tenant da barbearia (`/{companySlug}`) e o fluxo completo de agendamento online integrado à disponibilidade real.
- **Endpoints Reais Integrados:**
  - `GET /api/v1/companies/{company_slug}/working-hours/`
  - `GET /api/v1/companies/{company_slug}/services/` e `GET .../services/{service_id}/`
  - `GET /api/v1/companies/{company_slug}/barbers/`, `GET .../barbers/{barber_id}/` e `GET .../barbers/{barber_id}/services/`
  - `GET /api/v1/companies/{company_slug}/scheduling/availability/`
  - `POST /api/v1/companies/{company_slug}/appointments/`
- **Entregáveis:**
  - `src/features/catalog/` e `src/features/booking/`: queries tipadas, componentes de listagem de serviços (preço em `BRL`, duração em minutos), perfis de barbeiros e quadro de horários de funcionamento.
  - Wizard de agendamento em `/{companySlug}/book`:
    1. Seleção de barbeiro e serviço compatível (respeitando `barbers/{id}/services/`).
    2. Seleção de data e consulta reativa de slots livres em `scheduling/availability/`.
    3. Revisão e confirmação: se o cliente não estiver autenticado, preserva a seleção na URL/session state seguro e conduz ao login/cadastro com retorno direto à etapa de confirmação.
    4. Tratamento dedicado de conflito `409 conflict` (horário recém-ocupado), invalidando automaticamente a query de disponibilidade para nova escolha em 1 clique.
  - Testes de integração cobrindo catálogo vazio, barbearia inexistente (`404`), seleção de slots, redirecionamento de anônimo e conflito `409`.
- **Checklist de Validação:**
  - [ ] Zero chamadas a endpoints inexistentes (ex.: sem tentar `GET /companies/`).
  - [ ] Fluxo mobile (`360px`) validado sem scroll horizontal e com alvos `>= 44px`.
  - [ ] Diff `<= 1000` linhas.

---

#### Fase 4A — `feat/dashboard-appointments` (Complexidade: **M** | Orçamento alvo: `~550–750` linhas)
- **Base:** `feat/public-booking`
- **Objetivo:** Entregar a área autenticada de gestão de agendamentos do cliente por barbearia.
- **Endpoints Reais Integrados:**
  - `GET /api/v1/companies/{company_slug}/appointments/`
  - `GET /api/v1/companies/{company_slug}/appointments/{appointment_id}/`
  - `PATCH /api/v1/companies/{company_slug}/appointments/{appointment_id}/cancel/`
  - `PATCH /api/v1/companies/{company_slug}/appointments/{appointment_id}/reschedule/`
  - `GET /api/v1/companies/{company_slug}/scheduling/availability/` (reuso para reagendamento)
- **Entregáveis:**
  - `src/features/appointments/`: listagem segmentada (Próximos vs. Histórico/Cancelados), badges semânticos de status, página de detalhe do agendamento, modal de confirmação de cancelamento e modal/drawer de reagendamento com busca de slots livres.
  - Seletor/memória de `companySlug` recente na área do cliente para facilitar navegação entre barbearias frequentadas sem depender de endpoint global de empresas.
  - Testes de integração para listagem, empty state, cancelamento, reagendamento e tratamento de erro de regra de negócio (`400`/`409`).
- **Checklist de Validação:**
  - [ ] Invalidação automática de cache da lista, detalhe e disponibilidade após cancelar ou reagendar.
  - [ ] Diff `<= 1000` linhas.

---

#### Fase 4B — `feat/dashboard-payments-loyalty` (Complexidade: **M** | Orçamento alvo: `~600–800` linhas)
- **Base:** `feat/dashboard-appointments`
- **Objetivo:** Integrar pagamento Pix idempotente a partir do agendamento do cliente e entregar o painel completo de fidelidade.
- **Endpoints Reais Integrados:**
  - `POST /api/v1/payments/create/` (com header `Idempotency-Key`)
  - `GET /api/v1/payments/{payment_id}/`
  - `GET /api/v1/loyalty/me/`
  - `GET /api/v1/loyalty/transactions/`
  - `POST /api/v1/loyalty/redeem/`
- **Entregáveis:**
  - `src/features/payments/`: botão *"Pagar com Pix"* no detalhe do agendamento gerando `Idempotency-Key` estável por tentativa, tela `/payments/[paymentId]` com QR Code (`qrcode.react`), botão *"Copiar código Pix"* com feedback acessível e polling inteligente (`refetchInterval` ativo apenas enquanto status pendente, pausado em background/erro terminal).
  - `src/features/loyalty/`: página `/loyalty` com filtro opcional por `company_slug`, cards de saldo atual e pontos acumulados/resgatados, tabela/lista de extrato e formulário validado de resgate de pontos (`POST /api/v1/loyalty/redeem/`).
  - Testes unitários de geração/preservação de `Idempotency-Key` e testes de integração de polling Pix e resgate de pontos (incluindo saldo insuficiente).
- **Checklist de Validação:**
  - [ ] Duplo clique em *"Pagar com Pix"* envia exatamente a mesma `Idempotency-Key` e não cria cobrança duplicada.
  - [ ] Resgate de pontos atualiza imediatamente `loyalty/me` e `loyalty/transactions`.
  - [ ] Diff `<= 1000` linhas.

---

#### Fase 5 — `feat/admin` (Complexidade: **M** | Orçamento alvo: `~600–800` linhas)
- **Base:** `feat/auth` (ou encadeada após `feat/dashboard-payments-loyalty` na fila linear de merge)
- **Objetivo:** Entregar os fluxos operacionais de Proprietário (`OWNER`) e Barbeiro (`BARBER`) **estritamente aderentes ao que existe na API v0.2.0**, sem telas falsas para endpoints ausentes.
- **Endpoints Reais Integrados:**
  - `POST /api/v1/companies/{company_slug}/staff-invitations/`
  - `GET /api/v1/companies/{company_slug}/services/` (para seleção dos serviços atribuídos no convite do barbeiro)
  - `GET /api/v1/invitations/{token}/`
  - `POST /api/v1/invitations/{token}/accept/`
  - `PATCH /api/v1/companies/{company_slug}/appointments/{appointment_id}/complete/`
- **Entregáveis:**
  - `src/features/staff/`:
    - Tela do proprietário `/{companySlug}/staff/invitations`: formulário de emissão de convite de barbeiro com seleção dos serviços existentes da barbearia e exibição/cópia do link de convite quando aplicável.
    - Tela pública/híbrida `/invitations/[token]`: exibe dados da barbearia, serviços vinculados e status do convite (`GET`), permitindo aceite (`POST .../accept/`) com criação de credenciais ou vínculo de conta conforme schema OpenAPI.
  - Operação de atendimento `/{companySlug}/appointments/complete`: formulário/ação operacional para concluir atendimento via `appointment_id` (`PATCH .../complete/`), tratando `403 permission_denied`, `404 not_found` e `400/409` de estado inválido.
  - Painel informativo explícito na área `(admin)` sinalizando de forma transparente que *Gestão de Catálogo, Expediente e Relatórios Financeiros* pertencem ao Ciclo 2 da API (sem mocks enganosos).
  - Testes de integração cobrindo emissão de convite (`201` e `403` para não-owner), leitura/aceite de convite (token válido/expirado) e conclusão de agendamento.
- **Checklist de Validação:**
  - [ ] 100% das chamadas administrativas batem apenas nos endpoints reais documentados na Seção 5.3.
  - [ ] Tratamento claro de `403 permission_denied` quando cliente comum acessa rota administrativa.
  - [ ] Diff `<= 1000` linhas.

---

#### Fase 6 — `chore/quality-docs` (Complexidade: **M** | Orçamento alvo: `~500–750` linhas)
- **Base:** `feat/dashboard-payments-loyalty` + `feat/admin` + `feat/landing-mobile-perf-polish`
- **Objetivo:** Consolidar suíte Playwright E2E das jornadas críticas (incluindo landing page), auditoria automatizada de acessibilidade WCAG AA, endurecimento final de CI e documentação operacional no `README.md`.
- **Entregáveis:**
  - Suíte E2E Playwright em `tests/e2e/`:
    1. Landing Page (`/`): troca de corte na vitrine 3D/fallback + atualização do painel simulado + navegação para `/{companySlug}`.
    2. Cadastro de cliente -> Login (cookies `HttpOnly`) -> Consulta de vitrine `/{companySlug}` -> Agendamento de horário.
    3. Visualização de agendamento -> Cancelamento / Reagendamento -> Geração de pagamento Pix + atualização de status.
    4. Consulta e resgate de pontos de fidelidade.
    5. Emissão de convite de barbeiro pelo Owner -> Aceite em `/invitations/[token]` -> Conclusão de atendimento.
  - Verificação automatizada `@axe-core/playwright` nas páginas principais (garantindo zero violações críticas/sérias de contraste e semântica).
  - Atualização de `README.md` com instruções de setup local integrado à `fenix-barbershop-api`, comandos de sincronização OpenAPI, arquitetura BFF e troubleshooting.
- **Checklist de Validação:**
  - [ ] Todos os testes unitários, integração e E2E verdes em execução headless determinística.
  - [ ] Auditoria `axe-core` sem violações WCAG 2.1 AA nas rotas testadas.
  - [ ] Diff `<= 1000` linhas.

---

## 10. Estratégia de Testes, Quality Gates e Critérios de Aceite

### 10.1 Pirâmide de Testes

| Camada | Ferramenta | Alvo e Escopo | Meta Mínima |
| :--- | :--- | :--- | :--- |
| **Unitários** | Vitest | Normalizador de erros, mutex single-flight de refresh, validação CSRF, gerador de `Idempotency-Key`, formatadores `BRL`/datas e schemas Zod | `>= 90%` de cobertura em `src/shared/{api,auth,lib}` |
| **Integração de Features** | Vitest + React Testing Library + MSW | Páginas/componentes de domínio integrados com `QueryClientProvider` real e handlers MSW tipados por `openapi.d.ts` (sucesso, empty, `400`, `401`, `403`, `409`, `500`) | Cobertura global de linhas/branches `>= 80%` em `src/features/*` |
| **End-to-End & A11y** | Playwright + `@axe-core/playwright` | Fluxo real Browser <-> Next.js BFF (cookies `HttpOnly`, middleware, CSRF) + varredura WCAG 2.1 AA | 100% das 4 jornadas críticas passando sem flakiness |

### 10.2 Pipeline de Quality Gates Bloqueantes (CI em todo PR)

Nenhum PR pode ser mergeado em `main` sem aprovação integral dos 7 gates automatizados abaixo:

1. **PR Diff Size Gate:** falha automaticamente se o PR exceder **1000 linhas alteradas** (`insertions + deletions > 1000` no código autoral; lockfiles e tipos gerados auditados separadamente).
2. **Contract Sync Gate (`pnpm openapi:check`):** falha se `src/generated/openapi.d.ts` divergir de `openapi/schema.json` ou contiver edições manuais.
3. **Static Analysis & Lint (`pnpm lint`):** ESLint flat config (`eslint-config-next`, `typescript-eslint`, `eslint-plugin-jsx-a11y`) com **zero warnings/erros** e proibição de imports circulares entre features.
4. **Strict Typecheck (`pnpm typecheck`):** `tsc --noEmit` sob `strict: true` e `noUncheckedIndexedAccess: true`.
5. **Unit & Integration Tests (`pnpm test:coverage`):** execução determinística do Vitest cumprindo os limiares mínimos de cobertura configurados.
6. **Production Build (`pnpm build`):** compilação completa do Next.js App Router validando fronteiras Server/Client Components e validação de variáveis de ambiente.
7. **E2E & Accessibility Smoke (`pnpm test:e2e`):** suíte Playwright executada contra o build de produção do Next.js.

### 10.3 Critérios de Aceite Objetivos do Ciclo 1

O Ciclo 1 do `fenix-barbershop-web` será considerado concluído quando **todos** os critérios abaixo forem comprovadamente atendidos:

- [ ] **CA-01 (Fidelidade de Contrato):** 100% das integrações HTTP utilizam tipos gerados de `GET /api/schema/` da `fenix-barbershop-api`, sem nenhum endpoint inventado e com os itens da Seção 2.1 preservados fora de escopo.
- [ ] **CA-02 (Segurança de Sessão):** Tokens `access` e `refresh` trafegam exclusivamente via cookies `HttpOnly` gerenciados pelo BFF Next.js, sem presença em `localStorage`/`sessionStorage`, com rotação single-flight funcional e proteção CSRF ativa em mutações.
- [ ] **CA-03 (Jornada Pública e Agendamento):** Qualquer visitante acessa `/{companySlug}`, visualiza serviços, barbeiros e horários reais da barbearia, consulta slots livres em `scheduling/availability/` e conclui um agendamento após autenticar-se, com recuperação elegante em caso de conflito `409`.
- [ ] **CA-04 (Autoatendimento do Cliente):** O cliente autenticado visualiza seus agendamentos, cancela ou reagenda horários válidos, gera e acompanha pagamento Pix com `Idempotency-Key` e consulta/resgata pontos de fidelidade.
- [ ] **CA-05 (Operação Owner/Barber v0.2.0):** O proprietário cadastra barbearia (`/register/owner`) e emite convites de barbeiros (`staff-invitations`); o convidado visualiza e aceita o convite (`/invitations/{token}`); staff autorizado conclui atendimentos (`appointments/{id}/complete`).
- [ ] **CA-06 (Design System & Acessibilidade):** Interface adota integralmente os tokens Carvão & Cobre (`#0E0E10`, `#17171A`, `#C88A4B`, `#F4F2EE`) e pareamento tipográfico editorial (`Syne` + `Plus Jakarta Sans` + `JetBrains Mono`, sem `Inter`), é responsiva de `360px` a `1440px`, navegável por teclado e aprovada sem violações críticas/sérias no `@axe-core/playwright`.
- [ ] **CA-07 (Disciplina de Engenharia):** Todas as branches encadeadas foram entregues com **no máximo 1000 linhas por PR**, passando por todos os Quality Gates automatizados em CI.
- [ ] **CA-08 (Landing Page Editorial, Motion 60fps & Vitrine 3D):** A rota `src/app/(marketing)` cumpre 100% da skill `barbershop-saas-landing` (zero violações Anti-AI Look, Lenis + GSAP com `gsap.context()`/`gsap.matchMedia()` e `prefers-reduced-motion`, scrollytelling `pin: true` no desktop, vitrine 3D **frameless** (`alpha: true`, sem caixa/borda) com busto único + troca de `hairStyles[meshKey]` sincronizada ao `HaircutStyle`, setas apenas no desktop e swipe `touch-action: pan-y` no mobile, `IntersectionObserver`, `dispose()` e fallback sem WebGL).
