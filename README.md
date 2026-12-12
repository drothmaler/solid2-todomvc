# Solid • [TodoMVC](https://todomvc.com)

> Solid is a declarative JavaScript library for creating user interfaces. Instead of using a
> Virtual DOM, it compiles its templates to real DOM nodes and updates them with fine-grained
> reactions.

This is the [TodoMVC](https://todomvc.com) application implemented with **Solid 2**
(`solid-js` + `@solidjs/web` 2.x), TypeScript and Vite.

## Resources

- [Website](https://www.solidjs.com)
- [Solid 2 documentation](https://v2.solidjs.com)
- [Solid 2 migration guide](https://github.com/solidjs/solid/blob/main/documentation/solid-2.0/MIGRATION.md)
- [GitHub](https://github.com/solidjs/solid)
- [Discord](https://discord.com/invite/solidjs)

## Implementation

```
index.html               TodoMVC template markup; the app renders into <section class="todoapp">
src/
├── main.tsx             entry: styles, todomvc-common, render()
├── App.tsx              wires the model (context) and the hash route to the views
├── components/
│   ├── Header.tsx       new-todo input
│   ├── TodoList.tsx     "mark all as complete" + the filtered list
│   ├── TodoItem.tsx     a single todo, including the edit field
│   └── Footer.tsx       counter, filters, "clear completed"
├── store/
│   ├── todos.ts         todo model: store, derived counts, actions, persistence
│   └── filter.ts        hash routing (#/, #/active, #/completed)
└── lib/keys.ts          key name constants
tests/todomvc.spec.ts    end-to-end tests for the TodoMVC app spec (Playwright)
```

Solid 2 idioms used:

- **Imports**: `render` comes from `@solidjs/web`; stores (`createStore`, `deep`) come from
  `solid-js` itself. JSX types come from `"jsxImportSource": "@solidjs/web"`.
- **Draft-first store setters**: every mutation is `setTodos(draft => …)`; removals return a
  filtered array from the setter.
- **Split effects**: persistence is `createEffect(() => deep(todos), snapshot => localStorage…)` —
  the compute phase tracks the whole store, the apply phase performs the side effect.
- **Lifecycle**: `onSettled` with a returned cleanup replaces `onMount`/`onCleanup` (the
  `hashchange` listener, focusing the edit field once it is mounted).
- **Context as provider**: `<TodosContext value={createTodos()}>`; the default-less context is
  typed without `undefined` and throws when no provider is mounted.
- **`class` objects** replace `classList`, `ref` replaces the removed `use:` directives, and
  editable fields keep their in-progress text in a signal so a re-render never overwrites typing.
- Editing state is local component state and is never persisted. Todos are stored in
  `localStorage` under `todos-solid` using only the keys `id`, `title` and `completed`.

## Running locally

Requires Node.js 22.12 or newer and [pnpm](https://pnpm.io) (`corepack enable`).

```bash
pnpm install
pnpm dev          # dev server with HMR at http://localhost:5173
pnpm build        # production build in dist/
pnpm preview      # serve the production build
```

Quality checks:

```bash
pnpm typecheck    # TypeScript (app, tests and configs)
pnpm lint         # oxlint with eslint-plugin-solid's Solid 2 rules
pnpm format:check # Prettier
pnpm test         # Playwright end-to-end tests against the production build
```

The first `pnpm test` may need a browser: `pnpm exec playwright install chromium`.

## Branches and deployment

- `solid2` holds this Solid 2 version; it is built and deployed from there.
- `master` stays an unchanged mirror of upstream
  [solidjs/solid-todomvc](https://github.com/solidjs/solid-todomvc) for syncing.

`.github/workflows/ci.yml` runs all checks on pushes to `solid2` and on pull requests into it, and
deploys pushes to `solid2` to GitHub Pages. Setup, once:

1. _Settings → Pages → Build and deployment → Source:_ **GitHub Actions**.
2. _Settings → Environments → github-pages → Deployment branches and tags:_ add `solid2` (by
   default only the default branch may deploy).

The build uses relative asset URLs, so `dist/` can be served from any path.

## Credit

Created by [Ryan Carniato](https://github.com/ryansolid); updated to Solid 2.
