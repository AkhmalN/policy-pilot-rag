# Frontend Architecture & Development Guidelines

## 1. Project Overview

This document defines the frontend architecture, folder structure, layout system, and development conventions for the application.

The application uses a **Feature-Based Architecture** combined with a **Three-Column Workspace Layout**.

### Core Principles

- Feature-based code organization.
- Separation of concerns.
- Reusable UI components.
- Scalable and maintainable architecture.
- Consistent UI/UX across modules.
- Responsive and adaptive workspace.
- Type-safe implementation.
- Avoid unnecessary abstraction and overengineering.

### Technology Assumptions

- Next.js (App Router)
- React
- TypeScript
- Tailwind CSS
- TanStack Query for server state
- Zustand for global client state
- React Hook Form for form management
- Zod for schema validation
- Axios for HTTP communication

Use existing project dependencies whenever possible. Do not introduce new libraries without a clear requirement.

---

# 2. Folder Structure

Use the following folder structure as the architectural baseline.

```text
src/
├── app/
│   ├── (auth)/
│   │   ├── login/
│   │   │   └── page.tsx
│   │   └── forgot-password/
│   │       └── page.tsx
│   │
│   ├── (dashboard)/
│   │   ├── layout.tsx
│   │   ├── page.tsx
│   │   ├── users/
│   │   │   └── page.tsx
│   │   ├── roles/
│   │   │   └── page.tsx
│   │   └── settings/
│   │       └── page.tsx
│   │
│   ├── api/
│   ├── layout.tsx
│   └── globals.css
│
├── components/
│   ├── ui/
│   │   ├── button.tsx
│   │   ├── input.tsx
│   │   ├── dialog.tsx
│   │   ├── table.tsx
│   │   └── dropdown.tsx
│   │
│   ├── layout/
│   │   ├── app-shell.tsx
│   │   ├── left-sidebar.tsx
│   │   ├── center-content.tsx
│   │   └── right-workspace/
│   │       ├── workspace-panel.tsx
│   │       ├── workspace-header.tsx
│   │       ├── workspace-tabs.tsx
│   │       └── panels/
│   │           ├── chat-panel.tsx
│   │           ├── details-panel.tsx
│   │           └── activity-panel.tsx
│   │
│   └── common/
│       ├── loading.tsx
│       ├── empty-state.tsx
│       └── error-state.tsx
│
├── features/
│   ├── auth/
│   │   ├── components/
│   │   ├── hooks/
│   │   ├── services/
│   │   ├── types/
│   │   └── utils/
│   │
│   ├── users/
│   │   ├── components/
│   │   ├── hooks/
│   │   ├── services/
│   │   ├── types/
│   │   └── utils/
│   │
│   ├── roles/
│   │   ├── components/
│   │   ├── hooks/
│   │   ├── services/
│   │   ├── types/
│   │   └── utils/
│   │
│   └── dashboard/
│       ├── components/
│       ├── hooks/
│       ├── services/
│       └── types/
│
├── hooks/
│   ├── use-debounce.ts
│   └── use-pagination.ts
│
├── lib/
│   ├── axios.ts
│   ├── query-client.ts
│   └── utils.ts
│
├── stores/
│   ├── auth.store.ts
│   ├── sidebar.store.ts
│   └── workspace.store.ts
│
├── providers/
│   ├── app-provider.tsx
│   └── query-provider.tsx
│
├── config/
│   ├── navigation.ts
│   └── app.config.ts
│
└── types/
    └── global.types.ts
```

This is a baseline structure. Create folders and files only when they are needed.

Do not create empty folders or unnecessary abstractions.

---

# 3. Architecture Responsibilities

Each directory has a specific responsibility.

| Directory            | Responsibility                               |
| -------------------- | -------------------------------------------- |
| `app/`               | Routing, layouts, and page composition       |
| `components/ui/`     | Reusable UI primitives                       |
| `components/layout/` | Application layout and structural components |
| `components/common/` | Shared components across multiple features   |
| `features/`          | Feature-specific business logic and UI       |
| `hooks/`             | Reusable hooks across features               |
| `lib/`               | Library configurations and infrastructure    |
| `stores/`            | Global client-side state                     |
| `providers/`         | React context and application providers      |
| `config/`            | Application configuration                    |
| `types/`             | Global TypeScript definitions                |

## Feature-Based Architecture

Organize application code around business domains rather than technical file types.

For example, User Management must keep its related components, hooks, services, and types inside `features/users/`.

Example:

```text
features/users/
├── components/
│   ├── user-table.tsx
│   ├── user-form.tsx
│   └── user-detail.tsx
│
├── hooks/
│   ├── use-users.ts
│   ├── use-create-user.ts
│   └── use-delete-user.ts
│
├── services/
│   └── user.service.ts
│
├── types/
│   └── user.types.ts
│
└── utils/
    └── user.utils.ts
```

### Feature Isolation Rules

1. Feature-specific components must stay inside their respective feature directory.
2. Feature-specific services must not be placed in the global `lib/` directory.
3. Shared components must be placed in `components/`.
4. Avoid unnecessary dependencies between features.
5. Extract shared logic only when it is genuinely reused.
6. Pages should compose features rather than implement business logic.

---

# 4. Three-Column Workspace Layout

The application must use a three-column layout consisting of:

1. Left Sidebar — Primary Navigation.
2. Center Content — Main Application Workspace.
3. Right Workspace — Contextual Workspace / AI Assistant.

## Layout Overview

```text
┌────────────────┬──────────────────────────────┬──────────────────┐
│                │                              │                  │
│                │                              │                  │
│  LEFT SIDEBAR  │       CENTER CONTENT         │ RIGHT WORKSPACE  │
│                │                              │                  │
│  Navigation    │       Main Application       │  AI Assistant    │
│                │       Content                 │                  │
│                │                              │  Details         │
│  Dashboard     │       Tables                 │                  │
│  Documents     │       Forms                  │  Activity        │
│  Users         │       Analytics              │                  │
│  Settings      │       Details                │                  │
│                │                              │                  │
│                │                              │                  │
└────────────────┴──────────────────────────────┴──────────────────┘
```

## 4.1 Left Sidebar — Primary Navigation

Purpose:

Provide the primary navigation for the entire application.

Responsibilities:

- Application branding and logo.
- Main navigation menu.
- Navigation active states.
- Workspace or organization selector, when needed.
- User profile.
- Application settings.
- Collapse and expand behavior.

Guidelines:

- Keep navigation simple and predictable.
- Use consistent icons.
- Highlight the currently active route.
- Provide tooltips when collapsed.
- Avoid excessive menu nesting.
- Navigation items should be configuration-driven when practical.

Recommended desktop width:

- Expanded: 240px.
- Collapsed: 64–72px.

Component:

`components/layout/left-sidebar.tsx`

## 4.2 Center Content — Main Application Workspace

Purpose:

Display the primary application content.

This is the most important visual area of the application.

Responsibilities:

- Dashboard overview.
- Data tables.
- Forms.
- Detail pages.
- Analytics and charts.
- Module-specific content.

Guidelines:

- Use flexible width.
- Set `min-width: 0` to prevent flex overflow.
- Keep content spacing consistent.
- Use clear page titles and descriptions.
- Use breadcrumbs when they improve navigation.
- Avoid unnecessary visual clutter.
- Support independent vertical scrolling.
- Ensure tables and forms remain usable at smaller widths.

Component:

`components/layout/center-content.tsx`

Example page composition:

```text
┌──────────────────────────────────────────┐
│ Breadcrumb                               │
│                                          │
│ Page Title                      Actions │
│ Page Description                         │
│                                          │
├──────────────────────────────────────────┤
│                                          │
│ Page-specific Content                    │
│                                          │
│ Tables / Forms / Cards / Analytics       │
│                                          │
└──────────────────────────────────────────┘
```

Pages should remain independent of the right workspace implementation.

## 4.3 Right Workspace — Contextual Workspace

Purpose:

Provide an additional workspace alongside the main application content.

This panel is not limited to chat functionality.

It must support multiple contextual views.

Initial workspace panels:

- AI Chat.
- Details.
- Activity.

Component structure:

```text
right-workspace/
├── workspace-panel.tsx
├── workspace-header.tsx
├── workspace-tabs.tsx
└── panels/
    ├── chat-panel.tsx
    ├── details-panel.tsx
    └── activity-panel.tsx
```

### Workspace Responsibilities

**Chat Panel**

- AI assistant conversations.
- Message history.
- User message input.
- Streaming response support when implemented.
- Conversation loading and error states.

**Details Panel**

- Contextual information.
- Selected record details.
- Document metadata.
- Relevant entity information.

**Activity Panel**

- Recent activities.
- Timeline.
- Audit events.
- Relevant system events.

### Workspace Interaction Rules

1. Users must be able to collapse and reopen the right workspace.
2. The active workspace panel must be clearly identifiable.
3. Switching panels must not unnecessarily reset unrelated state.
4. The right workspace must not interfere with center content scrolling.
5. Chat history and message state should be managed independently from layout state.
6. The workspace should be designed to support future panels without changing the overall application shell.

Recommended desktop width:

- Expanded: 360px.
- Flexible range: 340–400px.
- Collapsed: 0px, with a visible trigger to reopen it.

---

# 5. Layout Dimensions and Responsive Behavior

## Desktop

Recommended starting dimensions for a 1440px viewport:

| Element         |    Width |
| --------------- | -------: |
| Left Sidebar    |    240px |
| Center Content  | Flexible |
| Right Workspace |    360px |

The center content receives the remaining available width.

Use CSS Flexbox for the primary layout.

Example:

```tsx
<div className="flex h-dvh overflow-hidden">
  <LeftSidebar />

  <main className="min-w-0 flex-1 overflow-y-auto">{children}</main>

  <RightWorkspace />
</div>
```

The right workspace should be conditionally rendered or resized based on its collapsed state.

## Tablet

- Left sidebar may collapse into an icon rail.
- Right workspace should become an overlay drawer.
- Main content should remain the primary visible area.
- Avoid rendering all three panels at their desktop widths.

## Mobile

- Main content occupies the available viewport.
- Left navigation becomes a drawer.
- Right workspace becomes a full-screen or near-full-screen drawer.
- Avoid permanently displaying three columns.
- Ensure keyboard interactions and chat input remain usable.

Responsive behavior must be implemented as part of the layout architecture, not as an afterthought.

---

# 6. State Management Strategy

Use the appropriate state management solution based on the type of state.

| State                       | Recommended Solution   |
| --------------------------- | ---------------------- |
| API data                    | TanStack Query         |
| API caching                 | TanStack Query         |
| Global authentication state | Zustand, if needed     |
| Sidebar collapsed state     | Zustand or local state |
| Workspace visibility        | Zustand or local state |
| Workspace active tab        | Local state or Zustand |
| Form state                  | React Hook Form        |
| Form validation             | Zod                    |
| Temporary UI state          | React useState         |

### Important Rules

- Do not duplicate API responses in Zustand.
- Do not use global state for every UI interaction.
- Prefer local state when the state is only relevant to one component.
- Keep server state and client state separate.
- Persist state only when there is a clear product requirement.

---

# 7. API and Data Communication

Follow this communication flow:

```text
Page
  ↓
Feature Component
  ↓
Custom Hook
  ↓
Service Layer
  ↓
Axios Instance
  ↓
Backend API
```

Example:

**Service**

`features/users/services/user.service.ts`

```typescript
import { api } from "@/lib/axios";

export const getUsers = async () => {
  const response = await api.get("/users");
  return response.data;
};
```

**Hook**

`features/users/hooks/use-users.ts`

```typescript
import { useQuery } from "@tanstack/react-query";
import { getUsers } from "../services/user.service";

export function useUsers() {
  return useQuery({
    queryKey: ["users"],
    queryFn: getUsers,
  });
}
```

**Component**

`features/users/components/user-table.tsx`

```tsx
"use client";

import { useUsers } from "../hooks/use-users";

export function UserTable() {
  const { data, isLoading, isError } = useUsers();

  if (isLoading) return <div>Loading...</div>;
  if (isError) return <div>Failed to load users.</div>;

  return (
    <div>
      {data?.map((user) => (
        <div key={user.id}>{user.name}</div>
      ))}
    </div>
  );
}
```

The example is illustrative. Define proper response types and error handling in actual implementations.

---

# 8. UI/UX Design Guidelines

The application should maintain a consistent and professional dashboard experience.

### Visual Principles

- Clean and minimal interface.
- Consistent spacing.
- Clear visual hierarchy.
- Subtle borders and separators.
- Consistent typography.
- Neutral backgrounds.
- Limited accent colors.
- Avoid excessive shadows and gradients.

### Component Principles

- Reusable buttons, inputs, dialogs, dropdowns, and tables.
- Consistent border radius.
- Consistent component sizing.
- Clear loading states.
- Clear empty states.
- Clear error states.
- Accessible focus states.

### Workspace Principles

- Main content remains the primary focus.
- Right workspace is secondary and contextual.
- Workspace collapse/expand must feel natural.
- Panel transitions should be subtle.
- Avoid unnecessary layout shifts.
- Preserve user context when switching workspace tabs.

### Scrolling

Each panel must manage its own scrolling behavior.

```text
Application Shell
├── Left Sidebar
│   └── Independent navigation scroll, if needed
│
├── Center Content
│   └── Independent vertical scroll
│
└── Right Workspace
    └── Independent vertical scroll
```

Avoid making the entire application scroll when only one panel needs to scroll.

---

# 9. Coding Standards

All AI coding agents and developers must follow these rules.

## TypeScript

- Use TypeScript for all application code.
- Avoid `any`.
- Define explicit interfaces or types for API responses.
- Reuse types where appropriate.
- Avoid unnecessary type assertions.

## React

- Prefer functional components.
- Keep components focused on one responsibility.
- Extract complex business logic into custom hooks.
- Avoid unnecessarily large components.
- Use Server Components by default in Next.js.
- Use Client Components only when interactivity or browser-side state is required.
- Do not add `"use client"` to an entire page without a clear reason.

## Components

- Keep shared UI components generic.
- Keep feature-specific UI inside its feature directory.
- Avoid creating abstractions for one-time usage without a clear benefit.
- Use composition instead of excessive prop drilling when appropriate.

## Styling

- Use Tailwind CSS consistently.
- Avoid inline styles unless necessary.
- Reuse existing design tokens and theme variables.
- Avoid arbitrary values when an existing spacing or sizing token is suitable.
- Maintain consistent responsive behavior.

## Naming Conventions

| Type       | Convention         | Example           |
| ---------- | ------------------ | ----------------- |
| Components | PascalCase         | `UserTable.tsx`   |
| Hooks      | camelCase with use | `useUsers.ts`     |
| Services   | kebab-case         | `user.service.ts` |
| Types      | kebab-case         | `user.types.ts`   |
| Utilities  | kebab-case         | `user.utils.ts`   |
| Stores     | kebab-case         | `user.store.ts`   |

Follow the existing project naming convention if one has already been established.

---

# 10. Architectural Rules for AI Coding Agents

When implementing or modifying the application, follow these instructions strictly.

1. Inspect the existing project structure before making changes.
2. Respect existing dependencies and conventions.
3. Do not unnecessarily restructure existing code.
4. Follow the Feature-Based Architecture.
5. Keep business logic inside the relevant feature.
6. Keep reusable UI primitives inside `components/ui/`.
7. Keep application layout components inside `components/layout/`.
8. Keep API communication inside service layers.
9. Use TanStack Query for server state when available.
10. Use Zustand only for genuinely shared client state.
11. Preserve the Three-Column Workspace Layout.
12. Do not mix navigation logic with feature business logic.
13. Keep the right workspace modular and extensible.
14. Ensure responsive behavior for desktop, tablet, and mobile.
15. Implement proper loading, empty, and error states.
16. Do not introduce unnecessary dependencies.
17. Do not create unused components, hooks, utilities, or folders.
18. Do not duplicate existing functionality.
19. Prefer simple and maintainable solutions over unnecessary abstraction.
20. Verify TypeScript and build errors after implementation whenever possible.

### Before Implementing a New Feature

Follow this process:

```text
1. Understand the requirement
          ↓
2. Identify the relevant feature
          ↓
3. Define required types
          ↓
4. Implement service layer
          ↓
5. Implement custom hooks
          ↓
6. Build feature components
          ↓
7. Integrate into application page
          ↓
8. Verify UI and responsive behavior
          ↓
9. Check TypeScript and build errors
```

---

# 11. Final Architecture Principles

The application must maintain these architectural boundaries:

```text
APPLICATION
│
├── APP ROUTING
│   └── Pages and layouts
│
├── SHARED UI
│   ├── UI primitives
│   ├── Common components
│   └── Layout components
│
├── FEATURES
│   ├── Domain-specific UI
│   ├── Business logic
│   ├── Hooks
│   ├── Services
│   └── Types
│
├── INFRASTRUCTURE
│   ├── API client
│   ├── Providers
│   └── Libraries
│
└── GLOBAL STATE
    ├── Authentication
    ├── Navigation state
    └── Workspace state
```

**Core architectural principle:**

Organize code around business domains, separate UI from business logic, and keep the application shell independent from individual features.

The Three-Column Workspace Layout must remain consistent across the application while allowing the center content and right workspace to evolve independently.

The goal is not to build the most complicated architecture, but to build an architecture that remains easy to understand, extend, test, and maintain as the application grows.
