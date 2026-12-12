import { createSignal, onSettled, Show, useContext } from "solid-js";
import { ENTER_KEY, ESCAPE_KEY } from "../lib/keys";
import { TodosContext, type Todo } from "../store/todos";

type InputEvent<E extends Event> = E & { currentTarget: HTMLInputElement };

/**
 * The edit field. It is a separate component so it can focus itself once it
 * has been mounted (`onSettled` runs after the element is in the document).
 */
function TodoEditor(props: {
  value: string;
  onInput: (value: string) => void;
  onCommit: (value: string) => void;
  onCancel: () => void;
}) {
  let input!: HTMLInputElement;

  onSettled(() => {
    input.focus();
    // Place the caret at the end of the current title.
    input.setSelectionRange(input.value.length, input.value.length);
  });

  const onKeyDown = (event: InputEvent<KeyboardEvent>) => {
    if (event.isComposing) return;
    if (event.key === ENTER_KEY) props.onCommit(event.currentTarget.value);
    else if (event.key === ESCAPE_KEY) props.onCancel();
  };

  return (
    <input
      ref={input}
      class="edit"
      aria-label="Edit todo"
      value={props.value}
      onInput={(event) => props.onInput(event.currentTarget.value)}
      onKeyDown={onKeyDown}
      onFocusOut={(event) => props.onCommit(event.currentTarget.value)}
    />
  );
}

export function TodoItem(props: { todo: Todo }) {
  const { toggle, remove, rename } = useContext(TodosContext);

  // Editing state is local UI state: it is never persisted.
  const [editing, setEditing] = createSignal(false);
  // The in-progress title. Keeping it in a signal means the `value` binding
  // always mirrors what is in the box, so a re-render never clobbers typing.
  const [draft, setDraft] = createSignal("");

  const startEditing = () => {
    setDraft(props.todo.title);
    setEditing(true);
  };

  const commit = (value: string) => {
    // Enter and the blur caused by unmounting the field can both commit;
    // only the first one counts.
    if (!editing()) return;
    setEditing(false);
    const title = value.trim();
    if (title) rename(props.todo.id, title);
    else remove(props.todo.id);
  };

  return (
    <li class={{ completed: props.todo.completed, editing: editing() }}>
      <div class="view">
        <input
          class="toggle"
          type="checkbox"
          aria-label="Toggle todo"
          checked={props.todo.completed}
          onChange={(event) => toggle(props.todo.id, event.currentTarget.checked)}
        />
        <label onDblClick={startEditing}>{props.todo.title}</label>
        <button class="destroy" aria-label="Delete todo" onClick={() => remove(props.todo.id)} />
      </div>
      <Show when={editing()}>
        <TodoEditor
          value={draft()}
          onInput={setDraft}
          onCommit={commit}
          onCancel={() => setEditing(false)}
        />
      </Show>
    </li>
  );
}
