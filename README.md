# Taskflow: Accessible Kanban Board

A responsive Kanban board built with Next.js, React and Redux Toolkit. It is designed so that every feature works with a mouse, a touch screen, a keyboard and a screen reader.

**Live demo:** _add your Vercel URL here_

## Features

- **Four columns**: To do, In progress, In review and Done. Each column shows its task count.
- **Drag and drop** with a mouse or touch (long-press on touch screens), powered by [dnd-kit](https://dndkit.com).
- **Keyboard drag and drop**: focus a card's handle, press <kbd>Space</kbd> to pick it up, use the arrow keys to move it within a column or across columns, press <kbd>Space</kbd> to drop it, or press <kbd>Esc</kbd> to cancel.
- **Create, edit and delete tasks** with a title, description, priority, tag and due date. Deleting asks for confirmation.
- **Search and filter** by text, priority and tag.
- **Due-date status**: overdue tasks and tasks due today are flagged in text as well as colour.
- **Dark mode**: follows your system setting by default and remembers your choice.
- **Saved automatically** in the browser with `localStorage`.

## Accessibility

- Screen-reader announcements during drag and drop describe the column and position, for example "In progress, position 2 of 3".
- The task form uses the native `<dialog>` element. Focus is trapped inside it, <kbd>Esc</kbd> closes it, and focus returns to the button that opened it.
- Form validation errors are linked to their fields with `aria-describedby` and `aria-invalid`.
- A skip link, a logical heading structure, labelled landmarks and lists.
- A visible focus outline on every interactive element.
- Status changes such as "Task added to In review" are announced through a polite live region.
- Respects `prefers-reduced-motion` and Windows high-contrast mode (`forced-colors`).
- Colour contrast meets WCAG 2.2 AA in both light and dark themes. The app has **0 axe-core violations** (WCAG 2.2 A/AA and best-practice rules) at mobile and desktop sizes.

## Tech stack

Next.js 16 (App Router) · React 19 · JavaScript · Redux Toolkit · Tailwind CSS v4 · dnd-kit

## Running locally

```bash
npm install
npm run dev
```

To build for production:

```bash
npm run build
npm start
```

Deploying on Vercel needs no configuration: import the repo and click **Deploy**.

## State management

The board lives in a **Redux Toolkit** slice (`src/store/boardSlice.js`). Its reducers are `taskAdded`, `taskUpdated`, `taskDeleted`, `taskMoved` and `boardReset`, and they use Immer for safe updates. `StoreProvider` loads the saved board from `localStorage` after the page loads in the browser, which avoids server/client hydration mismatches. It then saves the board on every change.

## Project structure

```
src/
  app/
    layout.js             Root layout, metadata, theme script, Redux provider
    page.js               Home page
    globals.css           Tailwind and global styles
  components/
    KanbanBoard.jsx       Board layout, drag-and-drop logic and announcements
    Column.jsx            A droppable, sortable column
    TaskCard.jsx          A sortable card with its drag handle
    TaskDialog.jsx        Accessible create/edit dialog
    Toolbar.jsx           Search and filters
  store/
    boardSlice.js         Redux slice: all board state changes
    StoreProvider.jsx     Store setup, saving and loading
  lib/                    Types, dates, storage, theme helpers
```
