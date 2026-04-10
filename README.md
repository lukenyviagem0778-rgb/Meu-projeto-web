# APATHANY Web App

Plataforma de música e vídeo para descoberta de artistas moçambicanos, músicas, vídeos, playlists e conteúdo editorial.

## Sobre o projecto

A **APATHANY** é uma aplicação web que permite aos utilizadores explorar músicas e vídeos de artistas, criar e gerir playlists, acompanhar novidades no blog e interagir com a biblioteca pessoal. A aplicação integra autenticação via Supabase, base de dados PostgreSQL com Prisma e players de áudio e vídeo globais.

## Stack tecnológica

| Tecnologia | Versão | Uso |
|------------|--------|-----|
| [Next.js](https://nextjs.org) | 16 | App Router, SSR, API Routes |
| [React](https://react.dev) | 19 | UI e componentes |
| [Prisma](https://prisma.io) | 7 | ORM e migrações |
| [Supabase](https://supabase.com) | - | Autenticação |
| [Tailwind CSS](https://tailwindcss.com) | 4 | Estilos |
| [@dnd-kit](https://dndkit.com) | - | Drag-and-drop (playlists) |

## Funcionalidades

- **Player de áudio** – reprodução global de músicas com fila e controlos
- **Player de vídeo** – vídeos integrados (YouTube) com overlay fullscreen
- **Playlists** – criar, editar e reordenar playlists (drag-and-drop)
- **Biblioteca** – filtros, ordenação e gestão de conteúdo
- **Blog** – posts editoriais com categorias
- **Notificações** – sistema de notificações in-app
- **Autenticação** – login, signup e sincronização com Supabase
- **Busca** – pesquisa por músicas, vídeos, playlists e posts
- **Perfil** – página de utilizador e perfil de artista
- **Importação WordPress** – script para migrar conteúdo do WordPress

## Estrutura do projecto

```
web-app/
├── prisma/
│   ├── schema.prisma      # Modelos e migrações
│   └── migrations/
├── scripts/
│   ├── import-from-wordpress.ts   # Importação de conteúdo
│   └── check-top-tracks.ts
├── src/
│   ├── app/               # App Router (rotas e páginas)
│   │   ├── page.tsx       # Home
│   │   ├── admin/         # Área administrativa
│   │   ├── blog/          # Blog e posts
│   │   ├── contacto/      # Contacto
│   │   ├── explorar/      # Explorar conteúdo
│   │   ├── login/         # Login
│   │   ├── musicas/       # Catálogo de músicas
│   │   ├── notificacoes/  # Notificações
│   │   ├── perfil/        # Perfil do utilizador
│   │   ├── playlist/      # Gestão de playlists
│   │   ├── playlists/     # Lista de playlists
│   │   ├── search/        # Busca
│   │   ├── signup/        # Registo
│   │   ├── track/[id]/    # Página de música
│   │   ├── video/[id]/    # Página de vídeo
│   │   ├── videos/        # Catálogo de vídeos
│   │   └── api/           # API Routes
│   ├── components/
│   │   ├── home/          # SearchBar, SectionHeader
│   │   ├── layout/        # MainLayout, Header, Sidebars, Footer
│   │   ├── library/       # LibraryPanel, filtros
│   │   ├── loops/         # ContentLoop, TrackLoop, VideoLoop, PostLoop
│   │   ├── media/         # TrackCard, VideoCard, PlaylistCard, BlogPostCard
│   │   ├── notifications/ # NotificationsModal, NotificationsTrigger
│   │   ├── player/        # AudioPlayer, VideoPlayer, QueuePanel
│   │   ├── playlist/      # AddToPlaylistButton, AddToPlaylistModal
│   │   ├── ui/            # Button, Input, Chip, Logo
│   │   └── widgets/       # SectionWidget
│   ├── contexts/          # MusicPlayerContext, VideoPlayerContext, LayoutContext
│   ├── lib/               # db, supabase, cn
│   ├── styles/            # design-tokens.css, design-system.md
│   ├── types/             # content.ts
│   └── generated/         # Prisma client (gerado)
├── conteudo/              # Exports WordPress para importação
└── public/                # Assets estáticos
```

## Pré-requisitos

- **Node.js** 20+
- **PostgreSQL** (ou conta [Supabase](https://supabase.com) com base de dados)
- **Conta Supabase** para autenticação

## Instalação

1. **Clonar e instalar dependências**

```bash
cd web-app
npm install
```

2. **Variáveis de ambiente**

Crie um ficheiro `.env` na raiz de `web-app/` com:

```env
# Base de dados (PostgreSQL / Supabase)
DATABASE_URL="postgresql://user:password@host:5432/database?sslmode=require"

# Supabase (autenticação)
NEXT_PUBLIC_SUPABASE_URL="https://seu-projeto.supabase.co"
NEXT_PUBLIC_SUPABASE_ANON_KEY="sua-chave-anon"
```

3. **Prisma**

```bash
npx prisma generate
npx prisma migrate deploy
```

4. **Desenvolvimento**

```bash
npm run dev
```

Aceda a [http://localhost:3000](http://localhost:3000).

## Scripts

| Script | Descrição |
|--------|-----------|
| `npm run dev` | Servidor de desenvolvimento (Next.js) |
| `npm run build` | Build de produção |
| `npm run start` | Servidor de produção |
| `npm run lint` | ESLint |
| `npm run import:wordpress` | Importar conteúdo do WordPress (ver abaixo) |

### Importação WordPress

```bash
npm run import:wordpress conteudo/apathany-export-2026-03-17-064430.json
```

Requer `DATABASE_URL` no `.env`. O script importa posts, utilizadores e termos do export JSON do WordPress para o banco Prisma.

## Modelo de dados (resumo)

| Modelo | Descrição |
|--------|-----------|
| `User` | Utilizadores (email, nome, avatar, role) |
| `ArtistProfile` | Perfil de artista (stageName, bio, redes sociais) |
| `Track` | Músicas (título, artista, género, áudio, capa) |
| `Video` | Vídeos (título, artista, URL, thumbnail) |
| `Playlist` | Playlists do utilizador |
| `PlaylistTrack` | Associação playlist ↔ track (com sortOrder) |
| `Genre` | Géneros musicais |
| `BlogPost` | Posts do blog |
| `BlogCategory` | Categorias do blog |
| `Notification` | Notificações do utilizador |
| `Follow` | Seguidores / seguindo |
| `PlayHistory` | Histórico de reprodução |

## Design system

Tokens e componentes documentados em [`src/styles/design-system.md`](src/styles/design-system.md).

- **Cores:** `--ap-bg-base`, `--ap-primary`, `--ap-secondary`, etc.
- **Componentes:** Button, Input, Chip com variantes (primary, secondary, ghost, outline, danger)

## API Routes

| Rota | Descrição |
|------|-----------|
| `/api/auth/sync` | Sincronização de autenticação |
| `/api/library` | Biblioteca do utilizador |
| `/api/notifications` | Notificações |
| `/api/playlists/[id]` | CRUD de playlists |
| `/api/playlists/[id]/tracks` | Tracks de uma playlist |
| `/api/search` | Busca global |
| `/api/track/[id]/play` | Registar reprodução |
| `/api/track/[id]/recently-played` | Tracks recentes |
| `/api/tracks/auto-queue` | Fila automática de músicas |
| `/api/video/[id]/view` | Registar visualização |
| `/api/videos/auto-queue` | Fila automática de vídeos |

## Licença

Proprietário – APATHANY.
