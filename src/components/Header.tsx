import { useContext } from "solid-js";
import { ENTER_KEY } from "../lib/keys";
import { TodosContext } from "../store/todos";

export function Header() {
  const { add } = useContext(TodosContext);

  const onKeyDown = (event: KeyboardEvent & { currentTarget: HTMLInputElement }) => {
    // Ignore Enter while an IME composition is still in progress.
    if (event.key !== ENTER_KEY || event.isComposing) return;
    const title = event.currentTarget.value.trim();
    if (!title) return;
    add(title);
    event.currentTarget.value = "";
  };

  return (
    <header class="header">
      <h1>todos</h1>
      <input
        class="new-todo"
        placeholder="What needs to be done?"
        aria-label="New todo"
        autofocus
        onKeyDown={onKeyDown}
      />
    </header>
  );
}
