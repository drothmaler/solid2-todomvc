import { createMemo, For, Show, useContext } from "solid-js";
import { applyFilter, type Filter } from "../store/filter";
import { TodosContext } from "../store/todos";
import { TodoItem } from "./TodoItem";

export function TodoList(props: { filter: Filter }) {
  const { todos, remainingCount, toggleAll } = useContext(TodosContext);

  // Filtering happens on the model level, so toggling an item while a filter
  // is active moves it in or out of the visible list immediately.
  const visibleTodos = createMemo(() => applyFilter(todos, props.filter));

  return (
    <Show when={todos.length > 0}>
      <section class="main">
        <input
          id="toggle-all"
          class="toggle-all"
          type="checkbox"
          checked={remainingCount() === 0}
          onChange={(event) => toggleAll(event.currentTarget.checked)}
        />
        <label for="toggle-all">Mark all as complete</label>
        <ul class="todo-list">
          <For each={visibleTodos()}>{(todo) => <TodoItem todo={todo} />}</For>
        </ul>
      </section>
    </Show>
  );
}
