import { createSignal, onSettled } from "solid-js";
import type { Todo } from "./todos";

export type Filter = "all" | "active" | "completed";

export const FILTERS: readonly { filter: Filter; href: string; label: string }[] = [
  { filter: "all", href: "#/", label: "All" },
  { filter: "active", href: "#/active", label: "Active" },
  { filter: "completed", href: "#/completed", label: "Completed" }
];

/** Maps `#/active`, `#!/active`, … to a filter; anything unknown means "all". */
export function parseHash(hash: string): Filter {
  const route = hash.replace(/^#!?\/?/, "");
  return route === "active" || route === "completed" ? route : "all";
}

export function applyFilter(todos: readonly Todo[], filter: Filter): readonly Todo[] {
  if (filter === "active") return todos.filter((todo) => !todo.completed);
  if (filter === "completed") return todos.filter((todo) => todo.completed);
  return todos;
}

/**
 * Mirrors the URL hash (`#/`, `#/active`, `#/completed`) into a reactive
 * filter. The route lives in the URL, so the active filter survives reloads.
 */
export function createHashFilter() {
  const [filter, setFilter] = createSignal<Filter>(parseHash(location.hash));
  onSettled(() => {
    const onHashChange = () => setFilter(parseHash(location.hash));
    window.addEventListener("hashchange", onHashChange);
    return () => window.removeEventListener("hashchange", onHashChange);
  });
  return filter;
}
