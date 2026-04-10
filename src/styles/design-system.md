# APATHANY Design System

## Tokens (CSS Variables)

Definidos em `styles/design-tokens.css`:

### Cores
- `--ap-bg-base` – Fundo principal (#07080c)
- `--ap-bg-elevated` – Superfícies elevadas
- `--ap-text-primary` – Texto principal
- `--ap-text-secondary` – Texto secundário (90% opacidade)
- `--ap-text-muted` – Texto discreto (65%)
- `--ap-text-faint` – Texto muito discreto (45%)
- `--ap-primary` – Brand primário (#ff0061)
- `--ap-secondary` – Brand secundário (#30b3a8)

### Componentes

| Componente | Ficheiro | Variantes |
|------------|----------|-----------|
| Button | `components/ui/Button.tsx` | primary, secondary, ghost, outline, danger |
| ButtonLink | `components/ui/Button.tsx` | Mesmas variantes |
| Input | `components/ui/Input.tsx` | default, compact |
| Chip | `components/ui/Chip.tsx` | Com/sem `href` |

### Padrões de uso

- **Botões primários:** acções principais (criar conta, submeter)
- **Botões secondary/outline:** acções secundárias
- **Botões ghost:** dentro de cards, links subtis
- **Input default:** formulários (login, signup)
- **Input compact:** header (pesquisa)
