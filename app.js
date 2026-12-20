/**
 * Task list: groups as tabs, per-task status and notes, reset options.
 * State lives in localStorage: {tasks: [{id, g, t, status, notes, doneOn}]}.
 * status: "open" | "progress" | "done".
 */
(function () {
  const KEY = "oc-tasklist-v2";
  const BULLET = "\u2022 ";
  const D = window.TASKLIST;
  const STATUS = { open: "Open", progress: "In progress", done: "Done" };
  const groups = D.groups;
  const OPEN_TAB = "open";
  let seq = 0;
  const newId = () => `${Date.now()}-${seq++}`;
  const today = () => new Date().toISOString().slice(0, 10);
  const niceDate = (ds) => new Date(`${ds}T00:00:00`).toLocaleDateString("en-AU", { day: "numeric", month: "short" });

  /** Minimal element builder. */
  function h(tag, props, ...kids) {
    const n = document.createElement(tag);
    Object.entries(props || {}).forEach(([k, v]) => {
      if (v === undefined || v === null || v === false) return;
      if (k === "class") n.className = v;
      else if (k === "value") n.value = v;
      else if (k === "checked") n.checked = !!v;
      else if (k.startsWith("on")) n.addEventListener(k.slice(2), v);
      else n.setAttribute(k, v);
    });
    kids.flat().forEach((c) => {
      if (c !== null && c !== undefined && c !== false) n.append(c.nodeType ? c : document.createTextNode(String(c)));
    });
    return n;
  }

  /* ---------- State ---------- */
  function defaults() {
    const mk = (g, t, s) => ({ id: newId(), g, t, s: s || "", status: "open", notes: "", doneOn: "" });
    return D.tasks.map((x) => mk(x.g, x.t, x.s));
  }

  /**
   * Bring saved tasks in line with data.js: matched by title, so notes and status
   * survive when a task moves group, new default tasks are added, and the list
   * follows the default order. Tasks you added yourself stay at the end.
   */
  function syncWithDefaults(saved) {
    saved.forEach((t) => {
      t.t = D.renames[t.t] || t.t;
    });
    const byTitle = new Map(saved.map((t) => [t.t, t]));
    const merged = defaults().map((d) => {
      const old = byTitle.get(d.t);
      if (!old) return d;
      byTitle.delete(d.t);
      return Object.assign(old, { g: d.g, s: d.s });
    });
    const rest = [...byTitle.values()];
    const kept = rest.filter((t) => groups.some((g) => g.id === t.g));
    const archived = rest.filter((t) => !groups.some((g) => g.id === t.g));
    return { tasks: merged.concat(kept), archived };
  }

  /** Tasks from tabs that were removed are never deleted, they move to `archive` (not shown). */
  function load() {
    try {
      const raw = JSON.parse(localStorage.getItem(KEY) || "null");
      if (raw && Array.isArray(raw.tasks)) {
        const { tasks, archived } = syncWithDefaults(raw.tasks);
        return { tasks, archive: (raw.archive || []).concat(archived) };
      }
    } catch (e) {
      console.warn("Saved tasks were unreadable, starting from the default list", e);
    }
    return { tasks: defaults(), archive: [] };
  }

  const state = load();
  const save = () => {
    try {
      localStorage.setItem(KEY, JSON.stringify(state));
    } catch (e) {
      console.warn("Could not save", e);
    }
  };
  save();
  // Ask the browser not to evict saved data when storage is tight.
  if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => {});

  const inGroup = (g) => state.tasks.filter((t) => t.g === g);
  const notDone = (t) => t.status !== "done";

  function setStatus(task, status) {
    task.status = status;
    task.doneOn = status === "done" ? today() : "";
    save();
  }

  function resetToOpen(list) {
    list.forEach((t) => {
      t.status = "open";
      t.doneOn = "";
    });
    save();
  }

  /* ---------- Views ---------- */
  let current = location.hash.slice(1) || OPEN_TAB;
  let filter = "all";
  const panel = document.getElementById("panel");
  const tabsEl = document.getElementById("tabs");

  function buildTabs() {
    const all = [{ id: OPEN_TAB, label: "All open" }, ...groups];
    tabsEl.replaceChildren(
      ...all.map((g) => {
        const n = g.id === OPEN_TAB ? state.tasks.filter(notDone).length : inGroup(g.id).filter(notDone).length;
        return h(
          "button",
          { type: "button", role: "tab", "aria-selected": g.id === current ? "true" : "false", onclick: () => go(g.id) },
          g.label,
          h("span", { class: "count", title: "Open tasks" }, n)
        );
      })
    );
  }

  function go(id) {
    current = id;
    filter = "all";
    history.replaceState(null, "", `#${id}`);
    render();
    window.scrollTo(0, 0);
  }

  function rerender() {
    buildTabs();
    render(true);
  }

  /** Every line becomes a bullet; blank lines are dropped. */
  function toBullets(text) {
    return text
      .split("\n")
      .map((l) => l.replace(/^\s*[\u2022\-*]\s*/, "").trim())
      .filter(Boolean)
      .map((l) => BULLET + l)
      .join("\n");
  }

  /** Notes box: starts with a bullet, Enter adds the next bullet, saved as bullets. */
  function notesBox(t) {
    const fit = () => {
      ta.style.height = "auto";
      ta.style.height = `${Math.max(40, ta.scrollHeight + 2)}px`;
    };
    const ta = h("textarea", { placeholder: "Notes (each line becomes a bullet)", "aria-label": "Notes", value: t.notes });
    ta.addEventListener("focus", () => {
      if (!ta.value.trim()) ta.value = BULLET;
      fit();
    });
    ta.addEventListener("keydown", (e) => {
      if (e.key !== "Enter" || e.shiftKey || e.isComposing) return;
      e.preventDefault();
      const { selectionStart: a, selectionEnd: b, value } = ta;
      ta.value = `${value.slice(0, a)}\n${BULLET}${value.slice(b)}`;
      ta.selectionStart = ta.selectionEnd = a + 1 + BULLET.length;
      fit();
    });
    const commit = () => {
      ta.value = toBullets(ta.value);
      t.notes = ta.value;
      save();
      fit();
    };
    ta.addEventListener("input", () => {
      if (ta.value && !ta.value.startsWith(BULLET)) {
        const pos = ta.selectionStart;
        ta.value = BULLET + ta.value.replace(/^\s*[\u2022\-*]\s*/, "");
        ta.selectionStart = ta.selectionEnd = Math.min(ta.value.length, pos + BULLET.length);
      }
      t.notes = toBullets(ta.value);
      save();
      fit();
    });
    ta.addEventListener("blur", commit);
    ta.addEventListener("change", commit);
    setTimeout(fit, 0);
    return ta;
  }

  function taskRow(t) {
    const cls = t.status === "done" ? "s-done" : t.status === "progress" ? "s-progress" : "";
    return h(
      "tr",
      { class: cls },
      h("td", { class: "chk" }, h("input", { type: "checkbox", checked: t.status === "done", title: "Mark done", onchange: (e) => { setStatus(t, e.target.checked ? "done" : "open"); rerender(); } })),
      h("td", { class: "title" }, h("b", null, t.t), t.s ? h("small", null, t.s) : null, t.status === "done" && t.doneOn ? h("small", null, `Done ${niceDate(t.doneOn)}`) : null),
      h("td", { class: "status" }, h("select", { class: cls, "aria-label": "Status", onchange: (e) => { setStatus(t, e.target.value); rerender(); } },
        Object.entries(STATUS).map(([v, l]) => h("option", { value: v, selected: v === t.status ? "selected" : null }, l)))),
      h("td", { class: "notes" }, notesBox(t))
    );
  }

  function taskTable(list) {
    if (!list.length) return h("div", { class: "empty" }, "Nothing to show.");
    return h("div", { class: "table-wrap" }, h("table", null,
      h("thead", null, h("tr", null, ["", "Task", "Status", "Notes"].map((x) => h("th", null, x)))),
      h("tbody", null, list.map(taskRow))));
  }

  function addForm(fixedGroup) {
    const sel = fixedGroup ? null : h("select", { name: "g" }, groups.map((g) => h("option", { value: g.id }, g.label)));
    const form = h("form", { class: "toolbar", onsubmit: (e) => {
      e.preventDefault();
      const title = String(new FormData(form).get("title") || "").trim();
      if (!title) return;
      state.tasks.push({ id: newId(), g: fixedGroup || sel.value, t: title, status: "open", notes: "", doneOn: "" });
      save();
      rerender();
    } },
      h("input", { name: "title", class: "grow", placeholder: "Add a task" }), sel, h("button", { class: "btn primary", type: "submit" }, "Add"));
    return form;
  }

  function stats(list) {
    const c = (s) => list.filter((t) => t.status === s).length;
    return h("span", { class: "stats" }, `${c("open")} open · ${c("progress")} in progress · ${c("done")} done`);
  }

  function groupPanel(g) {
    const all = inGroup(g.id);
    const shown = all.filter((t) => filter === "all" || (filter === "open" ? notDone(t) : t.status === "done"));
    return [
      h("h2", null, g.label),
      h("div", { class: "toolbar" }, stats(all),
        h("select", { "aria-label": "Show", onchange: (e) => { filter = e.target.value; render(true); } },
          [["all", "Show all"], ["open", "Show open only"], ["done", "Show done only"]].map(([v, l]) => h("option", { value: v, selected: v === filter ? "selected" : null }, l))),
        h("button", { class: "btn", onclick: () => {
          if (confirm(`Reset every task in ${g.label} back to open? Notes are kept.`)) { resetToOpen(all); rerender(); }
        } }, "Reset this group to open")),
      addForm(g.id),
      taskTable(shown)
    ];
  }

  function openPanel() {
    const open = state.tasks.filter(notDone);
    const blocks = groups.map((g) => {
      const list = inGroup(g.id).filter(notDone);
      return list.length ? [h("h3", null, `${g.label} (${list.length})`), taskTable(list)] : null;
    });
    return [
      h("h2", null, "All open tasks"),
      h("div", { class: "toolbar" }, stats(state.tasks)),
      addForm(null),
      open.length ? blocks : h("div", { class: "empty" }, "Everything is done. Use a reset below to revisit."),
      h("h3", null, "Reset"),
      h("div", { class: "toolbar" },
        h("button", { class: "btn", onclick: () => {
          if (confirm("Reset every task in every group back to open? Notes are kept.")) { resetToOpen(state.tasks); rerender(); }
        } }, "Reset all tasks to open (keep notes)"),
        h("button", { class: "btn warn", onclick: () => {
          if (confirm("Delete ALL notes and progress, and any tasks you added? This cannot be undone.")) {
            state.tasks = defaults();
            save();
            rerender();
          }
        } }, "Reset everything and clear notes")),
      backupBlock()
    ];
  }

  /** Download or restore a copy of all saved progress and notes. */
  function backupBlock() {
    const file = h("input", { type: "file", accept: "application/json", hidden: "hidden" });
    file.addEventListener("change", () => {
      const f = file.files[0];
      if (!f || !confirm("Replace everything saved in this browser with the contents of this backup file?")) return;
      f.text()
        .then((txt) => {
          const data = JSON.parse(txt);
          if (!data || !Array.isArray(data.tasks)) throw new Error("This is not a task list backup");
          localStorage.setItem(KEY, JSON.stringify(data));
          location.reload();
        })
        .catch((e) => alert(`Restore failed: ${e.message}`));
    });
    return [
      h("h3", null, "Backup"),
      h("div", { class: "toolbar" },
        h("button", { class: "btn", onclick: () => {
          const a = h("a", { href: URL.createObjectURL(new Blob([JSON.stringify(state, null, 2)], { type: "application/json" })), download: `oc-task-list-backup-${today()}.json` });
          a.click();
          URL.revokeObjectURL(a.href);
        } }, "Download backup"),
        h("button", { class: "btn", onclick: () => file.click() }, "Restore from backup"),
        file,
        h("span", { class: "muted" }, "Progress is stored in this browser only. Download a backup now and then, and use it to move to another device.")
      )
    ];
  }

  function render(keepScroll) {
    const g = groups.find((x) => x.id === current);
    if (!g && current !== OPEN_TAB) current = OPEN_TAB;
    const y = window.scrollY;
    panel.replaceChildren(...(current === OPEN_TAB ? openPanel() : groupPanel(g)).flat(Infinity).filter(Boolean));
    buildTabs();
    if (keepScroll) window.scrollTo(0, y);
  }

  window.addEventListener("hashchange", () => {
    current = location.hash.slice(1) || OPEN_TAB;
    render();
  });
  render();
})();
