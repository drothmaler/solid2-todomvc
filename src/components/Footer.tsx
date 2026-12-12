import { For, Show, useContext } from "solid-js";
import { FILTERS, type Filter } from "../store/filter";
import { TodosContext } from "../store/todos";

export function Footer(props: { filter: Filter }) {
  const { todos, remainingCount, completedCount, clearCompleted } = useContext(TodosContext);

  return (
    <Show when={todos.length > 0}>
      <footer class="footer">
        <span class="todo-count">
          <strong>{remainingCount()}</strong> {remainingCount() === 1 ? "item" : "items"} left
        </span>
        <ul class="filters">
          <For each={FILTERS}>
            {(link) => (
              <li>
                <a href={link.href} class={{ selected: props.filter === link.filter }}>
                  {link.label}
                </a>
              </li>
            )}
          </For>
        </ul>
        <Show when={completedCount() > 0}>
          <button class="clear-completed" onClick={clearCompleted}>
            Clear completed
          </button>
        </Show>
      </footer>
    </Show>
  );
}
