import { createContext, createEffect, createMemo, createStore, deep } from "solid-js";

/** A single todo item, persisted with exactly the keys the TodoMVC spec asks for. */
export interface Todo {
  id: string;
  title: string;
  completed: boolean;
}

/** TodoMVC requires the `todos-[framework]` localStorage key. */
export const STORAGE_KEY = "todos-solid";

function isTodo(value: unknown): value is Todo {
  if (typeof value !== "object" || value === null) return false;
  const todo = value as Record<string, unknown>;
  return (
    typeof todo.id === "string" &&
    typeof todo.title === "string" &&
    typeof todo.completed === "boolean"
  );
}

function loadTodos(): Todo[] {
  try {
    const parsed: unknown = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? "[]");
    return Array.isArray(parsed) ? parsed.filter(isTodo) : [];
  } catch {
    // Corrupted or foreign data: start with an empty list instead of crashing.
    return [];
  }
}

function createId() {
  return typeof crypto.randomUUID === "function"
    ? crypto.randomUUID()
    : `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
}

/**
 * Creates the todo model: a store holding the list, derived counts, and the
 * actions that mutate it. Every write goes through a draft setter, and the
 * list is persisted to localStorage whenever any todo changes.
 */
export function createTodos() {
  const [todos, setTodos] = createStore<Todo[]>(loadTodos());

  // `deep()` subscribes to every nested field in the compute phase and hands a
  // plain snapshot to the apply phase, which performs the side effect.
  createEffect(
    () => deep(todos),
    (snapshot) => localStorage.setItem(STORAGE_KEY, JSON.stringify(snapshot))
  );

  const remainingCount = createMemo(() => todos.filter((todo) => !todo.completed).length);
  const completedCount = createMemo(() => todos.length - remainingCount());

  const actions = {
    add(title: string) {
      setTodos((draft) => {
        draft.push({ id: createId(), title, completed: false });
      });
    },
    remove(id: string) {
      setTodos((draft) => draft.filter((todo) => todo.id !== id));
    },
    rename(id: string, title: string) {
      setTodos((draft) => {
        const todo = draft.find((todo) => todo.id === id);
        if (todo) todo.title = title;
      });
    },
    toggle(id: string, completed: boolean) {
      setTodos((draft) => {
        const todo = draft.find((todo) => todo.id === id);
        if (todo) todo.completed = completed;
      });
    },
    toggleAll(completed: boolean) {
      setTodos((draft) => {
        for (const todo of draft) todo.completed = completed;
      });
    },
    clearCompleted() {
      setTodos((draft) => draft.filter((todo) => !todo.completed));
    }
  };

  return { todos, remainingCount, completedCount, ...actions } as const;
}

export type TodosModel = ReturnType<typeof createTodos>;

/** Default-less context: `useContext` is typed `TodosModel` and throws without a provider. */
export const TodosContext = createContext<TodosModel>();
