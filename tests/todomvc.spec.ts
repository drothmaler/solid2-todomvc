import { expect, test, type Page } from "@playwright/test";

// Covers the TodoMVC application specification:
// https://github.com/tastejs/todomvc/blob/master/app-spec.md

const STORAGE_KEY = "todos-solid";
const TODOS = ["buy some cheese", "feed the cat", "book a doctors appointment"];

const newTodo = (page: Page) => page.getByPlaceholder("What needs to be done?");
const items = (page: Page) => page.locator(".todo-list li");

async function addTodos(page: Page, ...titles: string[]) {
  for (const title of titles) {
    await newTodo(page).fill(title);
    await newTodo(page).press("Enter");
  }
}

async function storedTodos(page: Page) {
  return page.evaluate((key) => JSON.parse(localStorage.getItem(key) ?? "null"), STORAGE_KEY);
}

test.beforeEach(async ({ page }) => {
  await page.goto("./");
});

test.describe("No todos", () => {
  test("hides main and footer", async ({ page }) => {
    await expect(page.locator(".main")).toHaveCount(0);
    await expect(page.locator(".footer")).toHaveCount(0);
  });
});

test.describe("New todo", () => {
  test("focuses the input on load", async ({ page }) => {
    await expect(newTodo(page)).toBeFocused();
  });

  test("appends trimmed todos and clears the input", async ({ page }) => {
    await addTodos(page, TODOS[0], `   ${TODOS[1]}   `);
    await expect(items(page)).toHaveText([TODOS[0], TODOS[1]]);
    await expect(newTodo(page)).toHaveValue("");
    await expect(page.locator(".main")).toBeVisible();
    await expect(page.locator(".footer")).toBeVisible();
  });

  test("ignores empty input", async ({ page }) => {
    await addTodos(page, "   ");
    await expect(items(page)).toHaveCount(0);
  });
});

test.describe("Mark all as complete", () => {
  test.beforeEach(async ({ page }) => addTodos(page, ...TODOS));

  test("toggles all todos to its own state", async ({ page }) => {
    const toggleAll = page.locator(".toggle-all");
    await toggleAll.check({ force: true });
    await expect(items(page)).toHaveClass(["completed", "completed", "completed"]);
    await toggleAll.uncheck({ force: true });
    await expect(items(page)).toHaveClass(["", "", ""]);
  });

  test("follows the state of individual items", async ({ page }) => {
    const toggleAll = page.locator(".toggle-all");
    for (const toggle of await page.locator(".todo-list .toggle").all()) await toggle.check();
    await expect(toggleAll).toBeChecked();
    await page.locator(".todo-list .toggle").first().uncheck();
    await expect(toggleAll).not.toBeChecked();
  });

  test("is cleared after clearing completed todos", async ({ page }) => {
    await page.locator(".toggle-all").check({ force: true });
    await page.getByRole("button", { name: "Clear completed" }).click();
    await addTodos(page, "another one");
    await expect(page.locator(".toggle-all")).not.toBeChecked();
  });
});

test.describe("Item", () => {
  test.beforeEach(async ({ page }) => addTodos(page, TODOS[0], TODOS[1]));

  test("marks items as complete and back", async ({ page }) => {
    const first = items(page).first();
    await first.locator(".toggle").check();
    await expect(first).toHaveClass("completed");
    await first.locator(".toggle").uncheck();
    await expect(first).not.toHaveClass("completed");
  });

  test("shows the destroy button on hover and removes the item", async ({ page }) => {
    const first = items(page).first();
    await expect(first.locator(".destroy")).toBeHidden();
    await first.hover();
    await first.locator(".destroy").click();
    await expect(items(page)).toHaveText([TODOS[1]]);
  });
});

test.describe("Editing", () => {
  test.beforeEach(async ({ page }) => addTodos(page, ...TODOS));

  const edit = (page: Page) => items(page).nth(1).locator(".edit");

  test("double-click enters editing mode with a focused input", async ({ page }) => {
    await items(page).nth(1).locator("label").dblclick();
    await expect(items(page).nth(1)).toHaveClass("editing");
    await expect(edit(page)).toBeFocused();
    await expect(edit(page)).toHaveValue(TODOS[1]);
    await expect(items(page).nth(1).locator(".toggle")).toBeHidden();
  });

  test("saves on enter, trimmed", async ({ page }) => {
    await items(page).nth(1).locator("label").dblclick();
    await edit(page).fill("   buy some sausages   ");
    await edit(page).press("Enter");
    await expect(items(page)).toHaveText([TODOS[0], "buy some sausages", TODOS[2]]);
    await expect(items(page).nth(1)).not.toHaveClass("editing");
  });

  test("saves on blur", async ({ page }) => {
    await items(page).nth(1).locator("label").dblclick();
    await edit(page).fill("buy some sausages");
    await edit(page).blur();
    await expect(items(page)).toHaveText([TODOS[0], "buy some sausages", TODOS[2]]);
  });

  test("removes the item when saved empty", async ({ page }) => {
    await items(page).nth(1).locator("label").dblclick();
    await edit(page).fill("   ");
    await edit(page).press("Enter");
    await expect(items(page)).toHaveText([TODOS[0], TODOS[2]]);
  });

  test("discards changes on escape", async ({ page }) => {
    await items(page).nth(1).locator("label").dblclick();
    await edit(page).fill("something else");
    await edit(page).press("Escape");
    await expect(items(page)).toHaveText(TODOS);
    await expect(items(page).nth(1)).not.toHaveClass("editing");
  });

  test("starts from the saved title after a cancelled edit", async ({ page }) => {
    await items(page).nth(1).locator("label").dblclick();
    await edit(page).fill("something else");
    await edit(page).press("Escape");
    await items(page).nth(1).locator("label").dblclick();
    await expect(edit(page)).toHaveValue(TODOS[1]);
  });
});

test.describe("Counter", () => {
  test("pluralizes the remaining count inside <strong>", async ({ page }) => {
    const count = page.locator(".todo-count");
    await addTodos(page, TODOS[0]);
    await expect(count).toHaveText("1 item left");
    await expect(count.locator("strong")).toHaveText("1");
    await addTodos(page, TODOS[1]);
    await expect(count).toHaveText("2 items left");
    await page.locator(".toggle-all").check({ force: true });
    await expect(count).toHaveText("0 items left");
  });
});

test.describe("Clear completed", () => {
  test.beforeEach(async ({ page }) => addTodos(page, ...TODOS));

  test("is hidden without completed todos", async ({ page }) => {
    await expect(page.locator(".clear-completed")).toHaveCount(0);
  });

  test("removes completed todos", async ({ page }) => {
    await items(page).nth(1).locator(".toggle").check();
    await page.getByRole("button", { name: "Clear completed" }).click();
    await expect(items(page)).toHaveText([TODOS[0], TODOS[2]]);
    await expect(page.locator(".clear-completed")).toHaveCount(0);
  });
});

test.describe("Persistence", () => {
  test("persists todos with id, title and completed only", async ({ page }) => {
    await addTodos(page, TODOS[0], TODOS[1]);
    await items(page).first().locator(".toggle").check();
    await items(page).nth(1).locator("label").dblclick();

    await expect
      .poll(() => storedTodos(page))
      .toEqual([
        { id: expect.any(String), title: TODOS[0], completed: true },
        { id: expect.any(String), title: TODOS[1], completed: false }
      ]);

    await page.reload();
    await expect(items(page)).toHaveText([TODOS[0], TODOS[1]]);
    await expect(items(page).first()).toHaveClass("completed");
    // Editing mode is not persisted.
    await expect(page.locator(".todo-list li.editing")).toHaveCount(0);
  });

  test("survives corrupted storage", async ({ page }) => {
    await page.evaluate((key) => localStorage.setItem(key, "{not json"), STORAGE_KEY);
    await page.reload();
    await addTodos(page, TODOS[0]);
    await expect(items(page)).toHaveText([TODOS[0]]);
  });
});

test.describe("Routing", () => {
  test.beforeEach(async ({ page }) => {
    await addTodos(page, ...TODOS);
    await items(page).nth(1).locator(".toggle").check();
  });

  test("filters active and completed items", async ({ page }) => {
    await page.getByRole("link", { name: "Active" }).click();
    await expect(page).toHaveURL(/#\/active$/);
    await expect(items(page)).toHaveText([TODOS[0], TODOS[2]]);

    await page.getByRole("link", { name: "Completed" }).click();
    await expect(items(page)).toHaveText([TODOS[1]]);

    await page.getByRole("link", { name: "All" }).click();
    await expect(items(page)).toHaveText(TODOS);
  });

  test("highlights the selected filter", async ({ page }) => {
    await expect(page.getByRole("link", { name: "All" })).toHaveClass("selected");
    await page.getByRole("link", { name: "Active" }).click();
    await expect(page.getByRole("link", { name: "Active" })).toHaveClass("selected");
    await expect(page.getByRole("link", { name: "All" })).not.toHaveClass("selected");
  });

  test("updates the filtered list when an item changes", async ({ page }) => {
    await page.getByRole("link", { name: "Active" }).click();
    // click(), not check(): the item leaves the filtered list once completed.
    await items(page).first().locator(".toggle").click();
    await expect(items(page)).toHaveText([TODOS[2]]);
  });

  test("supports the back button", async ({ page }) => {
    await page.getByRole("link", { name: "Active" }).click();
    await page.getByRole("link", { name: "Completed" }).click();
    await page.goBack();
    await expect(items(page)).toHaveText([TODOS[0], TODOS[2]]);
  });

  test("keeps the active filter on reload", async ({ page }) => {
    await page.getByRole("link", { name: "Completed" }).click();
    await page.reload();
    await expect(items(page)).toHaveText([TODOS[1]]);
    await expect(page.getByRole("link", { name: "Completed" })).toHaveClass("selected");
  });

  test("accepts the #!/ route form", async ({ page }) => {
    await page.goto("./#!/active");
    await expect(items(page)).toHaveText([TODOS[0], TODOS[2]]);
  });
});

test("logs no errors or warnings", async ({ page }) => {
  const problems: string[] = [];
  page.on("pageerror", (error) => problems.push(error.message));
  page.on("console", (message) => {
    if (message.type() === "error" || message.type() === "warning") problems.push(message.text());
  });
  await page.reload();
  await addTodos(page, ...TODOS);
  await items(page).first().locator(".toggle").check();
  await items(page).nth(1).locator("label").dblclick();
  await items(page).nth(1).locator(".edit").fill("changed");
  await items(page).nth(1).locator(".edit").press("Enter");
  await page.getByRole("link", { name: "Active" }).click();
  await page.getByRole("link", { name: "All" }).click();
  await page.getByRole("button", { name: "Clear completed" }).click();
  // base.js asks for todomvc.com's learn.json, which does not exist locally.
  expect(problems.filter((p) => !p.includes("404"))).toEqual([]);
});
