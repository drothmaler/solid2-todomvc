import { Footer } from "./components/Footer";
import { Header } from "./components/Header";
import { TodoList } from "./components/TodoList";
import { createHashFilter } from "./store/filter";
import { createTodos, TodosContext } from "./store/todos";

export function App() {
  const filter = createHashFilter();

  return (
    <TodosContext value={createTodos()}>
      <Header />
      <TodoList filter={filter()} />
      <Footer filter={filter()} />
    </TodosContext>
  );
}
