# Risk App

React + TypeScript + Vite + Tailwind CSS v4 + [shadcn/ui](https://ui.shadcn.com).

## Запуск

```bash
npm install
npm run dev
```

## Добавить компонент shadcn

```bash
npx shadcn@latest add card
```

Компоненты попадают в `src/components/ui`, импорт — через алиас `@/`:

```tsx
import { Button } from '@/components/ui/button'
```
