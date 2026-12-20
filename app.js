(function () {
  "use strict";

  // ---------- Saved state (localStorage) ----------
  const STORE_KEY = "xmas-dinner-2026";
  const state = Object.assign(
    { tab: null, checked: {}, steps: {}, shopping: [], wake: true },
    safeParse(localStorage.getItem(STORE_KEY))
  );
  function safeParse(s) { try { return JSON.parse(s) || {}; } catch { return {}; } }
  function save() { localStorage.setItem(STORE_KEY, JSON.stringify(state)); }

  const key = (recipeId, ingId) => recipeId + "/" + ingId;
  const $ = (sel, root = document) => root.querySelector(sel);
  function el(tag, attrs = {}, ...children) {
    const n = document.createElement(tag);
    for (const [k, v] of Object.entries(attrs)) {
      if (k === "class") n.className = v;
      else if (k.startsWith("on")) n.addEventListener(k.slice(2), v);
      else if (v === true) n.setAttribute(k, "");
      else if (v !== false && v != null) n.setAttribute(k, v);
    }
    for (const c of children.flat()) if (c != null) n.append(c);
    return n;
  }

  // ---------- Header ----------
  document.title = DINNER.title;
  $("#dinner-title").textContent = DINNER.title + " · " + DINNER.guests + " guests";

  // ---------- Tabs ----------
  const tabsEl = $("#tabs");
  const panelsEl = $("#panels");
  const tabIds = ["overview", "schedule"].concat(RECIPES.map((r) => r.id), "shopping");

  function renderTabs() {
    tabsEl.replaceChildren(
      el("button", { class: "tab", role: "tab", id: "tab-overview", "aria-controls": "panel-overview",
        onclick: () => selectTab("overview") }, "🎄 Overview"),
      el("button", { class: "tab", role: "tab", id: "tab-schedule", "aria-controls": "panel-schedule",
        onclick: () => selectTab("schedule") }, "🕒 Schedule"),
      ...RECIPES.map((r) =>
        el("button", { class: "tab", role: "tab", id: "tab-" + r.id, "aria-controls": "panel-" + r.id,
          onclick: () => selectTab(r.id) }, r.title)
      ),
      el("button", { class: "tab shop", role: "tab", id: "tab-shopping", "aria-controls": "panel-shopping",
        onclick: () => selectTab("shopping") }, "🛒 Shopping list", el("span", { class: "badge", id: "shop-count" }))
    );
  }

  // Each tab switch is a browser history entry (#tab-id), and each entry remembers
  // its scroll position, so Back/Forward return to the same spot on the page.
  if ("scrollRestoration" in history) history.scrollRestoration = "manual";

  function rememberScroll() {
    if (state.tab) history.replaceState({ tab: state.tab, scroll: window.scrollY }, "", "#" + state.tab);
  }

  // how: "push" (a new history entry, the default), "replace" (swap the current entry)
  // or "none" (Back/Forward or a redraw). scroll: where to put the page afterwards.
  function selectTab(id, { how = "push", scroll = 0 } = {}) {
    if (!tabIds.includes(id)) id = tabIds[0];
    if (how === "push" && id !== state.tab) {
      rememberScroll();
      history.pushState({ tab: id, scroll: 0 }, "", "#" + id);
    } else if (how === "replace") {
      history.replaceState({ tab: id, scroll: 0 }, "", "#" + id);
    }
    state.tab = id;
    save();
    for (const t of tabIds) {
      $("#tab-" + t).setAttribute("aria-selected", t === id ? "true" : "false");
      $("#panel-" + t).hidden = t !== id;
    }
    $("#tab-" + id).scrollIntoView({ block: "nearest", inline: "nearest" });
    window.scrollTo(0, scroll);
  }

  window.addEventListener("popstate", (e) => {
    const id = (e.state && e.state.tab) || location.hash.slice(1);
    selectTab(id, { how: "none", scroll: (e.state && e.state.scroll) || 0 });
  });
  // Save the spot shortly after scrolling stops (so Forward can return to it too),
  // and when the page is left or reloaded.
  let scrollTimer = null;
  window.addEventListener("scroll", () => {
    clearTimeout(scrollTimer);
    scrollTimer = setTimeout(rememberScroll, 250);
  }, { passive: true });
  window.addEventListener("pagehide", rememberScroll);
  document.addEventListener("visibilitychange", () => { if (document.hidden) rememberScroll(); });

  // Left/right arrow keys switch tabs (ignored while typing).
  document.addEventListener("keydown", (e) => {
    if (e.target.matches("input[type=text], textarea")) return;
    if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") return;
    const i = tabIds.indexOf(state.tab);
    const next = (i + (e.key === "ArrowRight" ? 1 : -1) + tabIds.length) % tabIds.length;
    selectTab(tabIds[next], { how: "replace" });
    $("#tab-" + tabIds[next]).focus();
  });

  // ---------- Recipe panels ----------
  function renderRecipe(r) {
    const ingList = el("ul", { class: "ingredients" },
      r.ingredients.map((ing) => {
        if (ing.section) return el("li", { class: "ing-section", role: "presentation" }, ing.section);
        const k = key(r.id, ing.id);
        const cb = el("input", { type: "checkbox", id: "cb-" + k });
        cb.checked = !!state.checked[k];
        const row = el("li", { class: "ing" + (cb.checked ? " done" : ""), "data-key": k },
          el("label", { for: "cb-" + k }, cb,
            el("span", { class: "text" }, el("span", { class: "amount" }, ing.amount), " ", ing.item)),
          el("button", { class: "add-shop", type: "button", "data-key": k,
            onclick: () => toggleShopping(r, ing) })
        );
        cb.addEventListener("change", () => {
          state.checked[k] = cb.checked;
          row.classList.toggle("done", cb.checked);
          save();
        });
        return row;
      })
    );

    const stepList = el("ol", { class: "steps" },
      r.steps.map((text, i) => {
        if (typeof text === "object" && text.section) {
          return el("li", { class: "step-section", role: "presentation" }, text.section);
        }
        const k = key(r.id, "step" + i);
        const li = el("li", { class: "step" + (state.steps[k] ? " done" : ""), tabindex: "0", role: "checkbox",
          "aria-checked": state.steps[k] ? "true" : "false" }, text);
        const toggle = () => {
          state.steps[k] = !state.steps[k];
          li.classList.toggle("done", state.steps[k]);
          li.setAttribute("aria-checked", state.steps[k] ? "true" : "false");
          save();
        };
        li.addEventListener("click", toggle);
        li.addEventListener("keydown", (e) => { if (e.key === " " || e.key === "Enter") { e.preventDefault(); toggle(); } });
        return li;
      })
    );

    const resetBtn = (label, fn) => el("button", { class: "link-btn", type: "button", onclick: fn }, label);

    return el("section", { class: "panel", id: "panel-" + r.id, role: "tabpanel", "aria-labelledby": "tab-" + r.id },
      el("div", { class: "recipe-head" },
        el("h2", {}, r.title),
        el("p", { class: "meta" }, "Makes " + r.yield,
          r.source ? [" · Source: ", el("a", { href: r.source.url, target: "_blank", rel: "noopener" }, r.source.name)] : null),
        r.scaleNote ? el("div", { class: "scale-note" }, r.scaleNote) : null,
        el("ul", { class: "times" }, (r.times || []).map(([k, v]) => el("li", {}, el("b", {}, k), v)))
      ),
      el("div", { class: "card" },
        el("div", { class: "card-head" }, el("h3", {}, "Ingredients"),
          el("div", {},
            resetBtn("Add all to list", () => { r.ingredients.forEach((ing) => { if (!ing.section) addShopping(r, ing); }); refreshShopping(); }),
            resetBtn("Uncheck all", () => {
              r.ingredients.forEach((ing) => { if (!ing.section) delete state.checked[key(r.id, ing.id)]; });
              save(); rerender();
            }))),
        ingList),
      el("div", { class: "card" },
        el("div", { class: "card-head" }, el("h3", {}, "Directions"),
          resetBtn("Reset steps", () => {
            r.steps.forEach((_, i) => delete state.steps[key(r.id, "step" + i)]);
            save(); rerender();
          })),
        el("p", { class: "meta" }, "Tap a step to mark it done."),
        stepList),
      r.tips && r.tips.length
        ? el("div", { class: "card" }, el("h3", {}, "Tips"), el("ul", { class: "tips" }, r.tips.map((t) => el("li", {}, t))))
        : null
    );
  }

  // ---------- Overview & schedule ----------
  const recipeById = (id) => RECIPES.find((r) => r.id === id);
  function tagLabel(tag) {
    const r = recipeById(tag);
    if (r) return r.title;
    return { charcuterie: "Charcuterie", rolls: "Rolls", out: "Away from home", home: "At home", all: "Everyone" }[tag] || tag;
  }
  function tagChip(tag) {
    const r = recipeById(tag);
    return r
      ? el("button", { class: "chip tag-" + tag, type: "button", onclick: () => selectTab(tag) }, tagLabel(tag))
      : el("span", { class: "chip tag-" + tag }, tagLabel(tag));
  }

  function renderOverview() {
    const dishes = MENU.dishes.map((d) => {
      const r = d.recipe && recipeById(d.recipe);
      const note = r ? "Makes " + r.yield : d.noRecipe ? "No recipe" : "Recipe not added yet";
      return el("li", { class: "dish" + (r || d.noRecipe ? "" : " pending") },
        el("div", { class: "dish-course" }, d.course),
        el("div", { class: "dish-main" },
          el("div", { class: "dish-title" }, r ? r.title : d.title),
          el("div", { class: "dish-plan" }, d.plan),
          el("div", { class: "dish-yield" }, note)),
        r ? el("button", { class: "btn", type: "button", onclick: () => selectTab(r.id) }, "Recipe →") : null);
    });

    const keyTimes = SCHEDULE.map((day) =>
      el("div", { class: "keyday" },
        el("h4", {}, day.day, el("span", { class: "muted" }, " · " + day.subtitle)),
        el("ul", { class: "keylist" },
          day.items.filter((it) => it.key).map((it) =>
            el("li", {}, el("span", { class: "time" }, it.time), " ", it.text.split(". ")[0].replace(/\.$/, "") + ".")))));

    const toBuy = state.shopping.filter((s) => !s.got).length;

    return el("section", { class: "panel", id: "panel-overview", role: "tabpanel", "aria-labelledby": "tab-overview" },
      el("div", { class: "hero" },
        el("h2", {}, "The menu"),
        el("p", { class: "hero-meta" }, "🍽️ " + MENU.when + " · " + DINNER.guests + " guests, plus leftovers")),
      el("div", { class: "card" }, el("ul", { class: "menu" }, dishes)),
      el("div", { class: "card" },
        el("div", { class: "card-head" }, el("h3", {}, "Key times"),
          el("button", { class: "link-btn", type: "button", onclick: () => selectTab("schedule") }, "Full schedule →")),
        keyTimes),
      el("p", { class: "meta" },
        toBuy ? toBuy + " item" + (toBuy === 1 ? "" : "s") + " on the shopping list. " : "Shopping list is empty. ",
        el("button", { class: "link-btn", type: "button", onclick: () => selectTab("shopping") }, "Open it →")));
  }

  function renderSchedule() {
    const days = SCHEDULE.map((day) => {
      const items = el("ol", { class: "timeline" },
        day.items.map((it, i) => {
          const k = key("schedule", day.id + i);
          const li = el("li", { class: "tl" + (state.steps[k] ? " done" : ""), tabindex: "0", role: "checkbox",
              "aria-checked": state.steps[k] ? "true" : "false" },
            el("div", { class: "tl-time" }, it.time),
            el("div", { class: "tl-body" },
              el("div", { class: "tl-tags" }, tagChip(it.tag), it.oven ? el("span", { class: "oven-badge" }, "🔥 " + it.oven) : null),
              el("div", { class: "tl-text" }, it.text)));
          const toggle = (e) => {
            if (e.target.closest("button")) return; // let recipe chips navigate
            state.steps[k] = !state.steps[k];
            li.classList.toggle("done", state.steps[k]);
            li.setAttribute("aria-checked", state.steps[k] ? "true" : "false");
            save();
          };
          li.addEventListener("click", toggle);
          li.addEventListener("keydown", (e) => { if (e.key === " " || e.key === "Enter") { e.preventDefault(); toggle(e); } });
          return li;
        }));

      return el("div", { class: "card day", id: "day-" + day.id },
        el("div", { class: "card-head" },
          el("h3", {}, day.day, el("span", { class: "muted" }, " · " + day.subtitle)),
          el("button", { class: "link-btn", type: "button", onclick: () => {
            day.items.forEach((_, i) => delete state.steps[key("schedule", day.id + i)]);
            save(); rerender();
          } }, "Reset")),
        day.note ? el("p", { class: "meta" }, day.note) : null,
        items,
        day.backup ? el("p", { class: "meta backup" }, "Backup plan: " + day.backup) : null);
    });

    return el("section", { class: "panel", id: "panel-schedule", role: "tabpanel", "aria-labelledby": "tab-schedule" },
      el("div", { class: "recipe-head" }, el("h2", {}, "Schedule"),
        el("p", { class: "meta" }, "Tap a step to mark it done. Tap a dish name to open its recipe.")),
      el("nav", { class: "day-jump", "aria-label": "Jump to a day" },
        SCHEDULE.map((day) => el("button", { class: "day-jump-btn", type: "button",
          onclick: () => document.getElementById("day-" + day.id).scrollIntoView({ behavior: "smooth", block: "start" }) },
          day.day + " ↓"))),
      el("div", { class: "oven-box oven-top" },
        el("div", { class: "oven-title" }, "Oven at a glance"),
        SCHEDULE.map((day) => el("div", { class: "oven-day" },
          el("div", { class: "oven-day-name" }, day.day),
          el("table", { class: "oven-table" },
            el("tbody", {}, day.oven.map(([t, what]) => el("tr", {}, el("td", {}, t), el("td", {}, what)))))))),
      days);
  }

  // ---------- Shopping list ----------
  function findShopping(k) { return state.shopping.find((s) => s.key === k); }

  function addShopping(r, ing) {
    const k = key(r.id, ing.id);
    if (!findShopping(k)) state.shopping.push({ key: k, text: ing.amount + " " + ing.item, from: r.title, got: false });
  }

  function toggleShopping(r, ing) {
    const k = key(r.id, ing.id);
    if (findShopping(k)) state.shopping = state.shopping.filter((s) => s.key !== k);
    else addShopping(r, ing);
    refreshShopping();
  }

  function renderShoppingPanel() {
    const items = state.shopping;
    const list = items.length
      ? el("ul", { class: "shoplist" },
          items.map((s) => {
            const cb = el("input", { type: "checkbox", id: "shop-" + s.key });
            cb.checked = s.got;
            cb.addEventListener("change", () => { s.got = cb.checked; refreshShopping(); });
            return el("li", { class: "shop-item" + (s.got ? " done" : "") },
              el("label", { for: "shop-" + s.key }, cb,
                el("span", { class: "text" }, s.text, el("span", { class: "from" }, s.from))),
              el("button", { class: "remove", type: "button", title: "Remove", "aria-label": "Remove " + s.text,
                onclick: () => { state.shopping = state.shopping.filter((x) => x !== s); refreshShopping(); } }, "×"));
          }))
      : el("p", { class: "empty" }, "Nothing here yet. Tap “+ List” next to an ingredient to add it.");

    const copyBtn = el("button", { class: "btn primary", type: "button", onclick: async () => {
      const text = items.filter((s) => !s.got).map((s) => "• " + s.text).join("\n");
      try { await navigator.clipboard.writeText(text); copyBtn.textContent = "Copied!"; }
      catch { copyBtn.textContent = "Copy failed"; }
      setTimeout(() => (copyBtn.textContent = "Copy list"), 1500);
    } }, "Copy list");

    return el("section", { class: "panel", id: "panel-shopping", role: "tabpanel", "aria-labelledby": "tab-shopping" },
      el("div", { class: "recipe-head" }, el("h2", {}, "Shopping list")),
      el("div", { class: "card" },
        list,
        items.length
          ? el("div", { class: "shop-actions" }, copyBtn,
              el("button", { class: "btn", type: "button", onclick: () => {
                state.shopping = state.shopping.filter((s) => !s.got); refreshShopping(); } }, "Remove bought"),
              el("button", { class: "btn", type: "button", onclick: () => {
                if (confirm("Clear the whole shopping list?")) { state.shopping = []; refreshShopping(); } } }, "Clear all"))
          : null));
  }

  function refreshShopping() {
    save();
    const old = $("#panel-shopping");
    const fresh = renderShoppingPanel();
    fresh.hidden = old ? old.hidden : true;
    old ? old.replaceWith(fresh) : panelsEl.append(fresh);

    // The overview shows the shopping count, so redraw it too.
    const ov = $("#panel-overview");
    if (ov) { const f = renderOverview(); f.hidden = ov.hidden; ov.replaceWith(f); }

    const open = state.shopping.filter((s) => !s.got).length;
    const badge = $("#shop-count");
    badge.textContent = open || "";
    badge.hidden = !open;

    document.querySelectorAll(".add-shop").forEach((b) => {
      const on = !!findShopping(b.dataset.key);
      b.classList.toggle("on", on);
      b.textContent = on ? "✓ On list" : "+ List";
      b.setAttribute("aria-pressed", on ? "true" : "false");
    });
  }

  // ---------- Render everything ----------
  function rerender() {
    renderTabs();
    panelsEl.replaceChildren(renderOverview(), renderSchedule(), ...RECIPES.map(renderRecipe));
    refreshShopping();
    selectTab(state.tab || tabIds[0], { how: "none", scroll: window.scrollY });
  }
  rerender();

  // On load: a #tab in the address wins (a link, Back into the site, or a reload);
  // otherwise open the last tab used. Restore the scroll position saved with this entry.
  (function openFromAddress() {
    const fromHash = location.hash.slice(1);
    const id = tabIds.includes(fromHash) ? fromHash : state.tab || tabIds[0];
    const saved = history.state && history.state.tab === id ? history.state.scroll || 0 : 0;
    selectTab(id, { how: "none", scroll: saved });
    history.replaceState({ tab: id, scroll: saved }, "", "#" + id);
  })();

  // ---------- Keep screen awake ----------
  const wakeBtn = $("#wake-toggle");
  const wakeLabel = $("#wake-label");
  let lock = null;

  function showWake(text, on) {
    wakeLabel.textContent = text;
    wakeBtn.setAttribute("aria-pressed", on ? "true" : "false");
  }

  async function acquireWake() {
    if (!("wakeLock" in navigator)) { showWake("Stay-awake not supported", false); return; }
    try {
      lock = await navigator.wakeLock.request("screen");
      showWake("Screen stays on", true);
      lock.addEventListener("release", () => { lock = null; if (!state.wake) showWake("Screen: normal", false); });
    } catch (err) {
      showWake("Tap to keep screen on", false);
    }
  }

  wakeBtn.addEventListener("click", async () => {
    // If we wanted the lock but the browser refused it (e.g. no tap yet), a tap retries.
    state.wake = state.wake && !lock ? true : !state.wake;
    save();
    if (state.wake) await acquireWake();
    else { if (lock) await lock.release(); showWake("Screen: normal", false); }
  });

  // The browser drops the lock when the tab is hidden; take it back when we return.
  document.addEventListener("visibilitychange", () => {
    if (document.visibilityState === "visible" && state.wake && !lock) acquireWake();
  });

  if (state.wake) acquireWake(); else showWake("Screen: normal", false);
})();
