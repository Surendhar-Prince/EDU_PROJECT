# TypeScript to JavaScript Refactoring Plan

## Overview
Converting the Apex Academic Intelligence platform from TypeScript + Tailwind to JavaScript + External CSS while maintaining Next.js framework and all functionality.

## Goals
- ✅ Remove all TypeScript types, interfaces, and generics
- ✅ Convert all `.tsx` files to `.jsx`
- ✅ Convert all `.ts` files to `.js`
- ✅ Extract all Tailwind classes to external CSS files
- ✅ Maintain exact UI/UX and functionality
- ✅ Keep Next.js framework features (App Router, Server Components, etc.)

## Folder Structure

```
src/
├── app/                    # Next.js App Router (JSX)
├── components/             # React components (JSX)
├── lib/                    # Utilities (JS)
├── server/                 # Server actions (JS)
├── styles/                 # NEW: External CSS files
│   ├── components/         # Component-specific styles
│   ├── pages/              # Page-specific styles
│   └── shared/             # Shared/utility styles
└── middleware.js
```

## Conversion Steps

### Phase 1: Setup & Configuration
1. Create `/styles` directory structure
2. Update `package.json` - remove TypeScript deps
3. Update `next.config.ts` → `next.config.js`
4. Update `middleware.ts` → `middleware.js`

### Phase 2: Library Files (src/lib/)
Convert utility files:
- `utils.ts` → `utils.js`
- `auth.ts` → `auth.js`
- `prisma.ts` → `prisma.js`
- `redis.ts` → `redis.js`
- `storage.ts` → `storage.js`
- `ai.ts` → `ai.js`
- `gamification.ts` → `gamification.js`
- `schemas/assignment.ts` → `schemas/assignment.js`

### Phase 3: UI Components (src/components/ui/)
Convert and extract styles:
- `button.tsx` → `button.jsx` + `styles/components/button.css`
- `card.tsx` → `card.jsx` + `styles/components/card.css`
- `popover.tsx` → `popover.jsx` + `styles/components/popover.css`

### Phase 4: Shared Components (src/components/shared/)
Convert and extract styles:
- `Sidebar.tsx` → `Sidebar.jsx` + `styles/components/Sidebar.css`
- `TopBar.tsx` → `TopBar.jsx` + `styles/components/TopBar.css`
- `MetricCard.tsx` → `MetricCard.jsx` + `styles/components/MetricCard.css`
- `StatusBadge.tsx` → `StatusBadge.jsx` + `styles/components/StatusBadge.css`
- `NotificationBell.tsx` → `NotificationBell.jsx` + `styles/components/NotificationBell.css`
- `Skeleton.tsx` → `Skeleton.jsx` + `styles/components/Skeleton.css`

### Phase 5: Feature Components
Convert and extract styles:
- `auth/LoginForm.tsx` → `LoginForm.jsx` + `styles/components/LoginForm.css`
- `assignments/CreateAssignmentForm.tsx` → `CreateAssignmentForm.jsx` + CSS
- `grading/GradingInterface.tsx` → `GradingInterface.jsx` + CSS
- `submission/CodeEditor.tsx` → `CodeEditor.jsx` + CSS
- `submission/SubmissionInterface.tsx` → `SubmissionInterface.jsx` + CSS
- `analytics/Charts.tsx` → `Charts.jsx` + CSS

### Phase 6: Pages (src/app/)
Convert all page files:
- `layout.tsx` → `layout.jsx`
- `page.tsx` → `page.jsx`
- `(auth)/login/page.tsx` → `page.jsx` + `styles/pages/login.css`
- `(dashboard)/staff/dashboard/page.tsx` → `page.jsx` + `styles/pages/staff-dashboard.css`
- `(dashboard)/student/dashboard/page.tsx` → `page.jsx` + `styles/pages/student-dashboard.css`
- All other dashboard pages

### Phase 7: Server Actions & API Routes
Convert server-side files:
- `server/actions/*.ts` → `*.js`
- `server/data/*.ts` → `*.js`
- `app/api/**/*.ts` → `*.js`

### Phase 8: Configuration Files
- `next.config.ts` → `next.config.js`
- Remove `tsconfig.json`
- Update `package.json`

## CSS Architecture

### Design System (globals.css)
Keep existing CSS variables and base styles:
- Color system
- Typography
- Spacing
- Border radius
- Animations

### Component Styles
Each component gets its own CSS file with:
- BEM-like naming convention
- Scoped class names
- Responsive styles
- Hover/focus states

### Naming Convention
```css
/* Component: MetricCard */
.metric-card { }
.metric-card__header { }
.metric-card__value { }
.metric-card__trend { }
.metric-card--loading { }
```

## TypeScript Removal Checklist

### Remove from Code
- ❌ Type annotations (`: string`, `: number`, etc.)
- ❌ Interface definitions
- ❌ Type aliases
- ❌ Generics (`<T>`, `Array<string>`, etc.)
- ❌ `as` type assertions
- ❌ Enums
- ❌ `Readonly<>`, `Partial<>`, etc.

### Keep in Code
- ✅ All React hooks
- ✅ All business logic
- ✅ All event handlers
- ✅ All data fetching
- ✅ All state management
- ✅ PropTypes (optional, for runtime validation)

## Dependencies to Remove
```json
{
  "devDependencies": {
    "@types/bcryptjs": "REMOVE",
    "@types/node": "REMOVE",
    "@types/react": "REMOVE",
    "@types/react-dom": "REMOVE",
    "typescript": "REMOVE"
  }
}
```

## Testing Strategy
1. Convert files in small batches
2. Test each page after conversion
3. Verify all interactions work
4. Check responsive design
5. Validate forms and submissions
6. Test authentication flow

## Rollback Plan
- Keep original TypeScript files until full testing complete
- Git commit after each phase
- Can revert individual components if needed
