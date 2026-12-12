import "todomvc-common/base.css";
import "todomvc-app-css/index.css";
import "todomvc-common/base.js";

import { render } from "@solidjs/web";
import { App } from "./App";

render(() => <App />, document.querySelector<HTMLElement>(".todoapp")!);
