import { get } from "../../save_version_management";
import { homeWidgetPosition } from "./homeWidgetPosition";

const storageKey = "mod-sticky-notes-v1";
const colors = {
    yellow: ["#fff7df", "#eab308"],
    blue: ["#e6f3fd", "#3598dc"],
    purple: ["#f1e8fc", "#a363df"],
    green: ["#e5f5e8", "#46a66b"],
    pink: ["#fce8ef", "#df719a"],
    orange: ["#fff0df", "#e69b45"],
};
type Color = keyof typeof colors;
type Note = {
    id: string;
    title: string;
    description: string;
    color: Color;
    pinned: boolean;
};
let notes: Note[] = [];
let loaded = false;
let anchor: HTMLElement | null = null;
let expanded = false;

let editor: HTMLDialogElement | null = null;
let draggedId: string | null = null;

function load() {
    if (loaded) return;
    loaded = true;
    try {
        const value = JSON.parse(localStorage.getItem(storageKey) || "[]");
        if (Array.isArray(value))
            notes = value
                .filter(
                    (n): n is Note =>
                        n &&
                        typeof n.id === "string" &&
                        typeof n.title === "string" &&
                        typeof n.description === "string" &&
                        Object.hasOwn(colors, n.color),
                )
                .slice(0, 5);
    } catch {}
}
function save(next: Note[]) {
    try {
        localStorage.setItem(storageKey, JSON.stringify(next));
        notes = next;
        render();
        return true;
    } catch {
        window.alert("De notities konden niet worden opgeslagen.");
        return false;
    }
}
function button(label: string, text: string, action: () => void) {
    const b = document.createElement("button");
    b.type = "button";
    b.textContent = text;
    b.title = label;
    b.setAttribute("aria-label", label);
    b.addEventListener("click", action);
    return b;
}
function closeMenus() {
    document.querySelectorAll("#mod-sticky-notes .sn-menu").forEach((el) => {
        el.remove();
    });
}
function openEditor(note?: Note) {
    if (editor || (!note && notes.length >= 5)) return;
    closeMenus();
    const dialog = document.createElement("dialog");
    editor = dialog;
    dialog.id = "mod-sticky-editor";
    dialog.innerHTML =
        '<form><h2></h2><label>Titel<input name="title" maxlength="80" required></label><label>Beschrijving<textarea name="description" maxlength="600" rows="4"></textarea></label><label>Kleur</label><div class="sn-colors"></div><div class="sn-actions"></div></form>';
    const form = dialog.querySelector("form") as HTMLFormElement;
    (form.querySelector("h2") as HTMLElement).textContent = note
        ? "Notitie bewerken"
        : "Notitie toevoegen";
    const title = form.querySelector("input") as HTMLInputElement;
    const description = form.querySelector("textarea") as HTMLTextAreaElement;
    title.value = note?.title || "";
    description.value = note?.description || "";
    let color: Color =
        note?.color === "orange" ? "yellow" : note?.color || "yellow";
    const palette = form.querySelector(".sn-colors") as HTMLElement;
    const labels = {
        yellow: "Geel",
        blue: "Blauw",
        purple: "Paars",
        green: "Groen",
        pink: "Roze",
        orange: "Oranje",
    };
    for (const key of Object.keys(colors) as Color[]) {
        if (key === "orange") continue;
        const swatch = button(labels[key], "", () => {
            color = key;
            palette.querySelectorAll("button").forEach((b) => {
                b.setAttribute(
                    "aria-pressed",
                    String(b.dataset.color === color),
                );
            });
        });
        swatch.innerHTML =
            '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.5"><path d="m5 12 4 4 10-10"/></svg>';
        swatch.dataset.color = key;
        swatch.style.background = colors[key][1];
        swatch.style.borderColor = "transparent";
        swatch.setAttribute("aria-pressed", String(key === color));
        palette.append(swatch);
    }
    const actions = form.querySelector(".sn-actions") as HTMLElement;
    const submit = button("Opslaan", "Opslaan", () => {});
    submit.type = "submit";
    actions.append(
        button("Annuleren", "Annuleren", () => dialog.close()),
        submit,
    );
    form.addEventListener("submit", (event) => {
        event.preventDefault();
        if (!title.value.trim()) {
            title.focus();
            return;
        }
        if (!note && notes.length >= 5) return;
        const updated: Note = {
            id: note?.id || crypto.randomUUID(),
            title: title.value.trim(),
            description: description.value.trim(),
            color,
            pinned: note?.pinned || false,
        };
        if (
            save(
                note
                    ? notes.map((n) => (n.id === note.id ? updated : n))
                    : [...notes, updated],
            )
        )
            dialog.close();
    });
    dialog.addEventListener("close", () => {
        dialog.remove();
        editor = null;
    });
    document.body.append(dialog);
    dialog.showModal();
    title.focus();
}
function clearDrag() {
    draggedId = null;
    document
        .querySelectorAll(
            "#mod-sticky-notes .sn-dragging,#mod-sticky-notes .sn-drop-before,#mod-sticky-notes .sn-drop-after",
        )
        .forEach((el) => {
            el.classList.remove(
                "sn-dragging",
                "sn-drop-before",
                "sn-drop-after",
            );
        });
}
function render() {
    const panel = document.getElementById("mod-sticky-notes");
    if (!panel) return;
    const list = panel.querySelector(".sn-list") as HTMLElement;
    const previous = new Map(
        Array.from(list.querySelectorAll<HTMLElement>(".sn-card")).map(
            (card) => [card.dataset.id, card.getBoundingClientRect()],
        ),
    );
    list.replaceChildren();
    const add = panel.querySelector(".sn-add") as HTMLButtonElement;
    add.disabled = notes.length >= 5;
    add.title = add.disabled ? "Maximaal 5 notities" : "Notitie toevoegen";
    if (!notes.length) {
        const empty = document.createElement("p");
        empty.className = "sn-empty";
        empty.textContent =
            "Nog geen notities. Klik op + om er een toe te voegen.";
        list.append(empty);
    }
    for (const note of [...notes].sort(
        (a, b) => Number(b.pinned) - Number(a.pinned),
    )) {
        const card = document.createElement("article");
        card.className = "sn-card";
        card.dataset.id = note.id;
        card.draggable = true;
        card.addEventListener("dragstart", (event) => {
            if (!event.dataTransfer) return;
            closeMenus();
            draggedId = note.id;
            event.dataTransfer.effectAllowed = "move";
            event.dataTransfer.setData("text/plain", note.id);
            requestAnimationFrame(() => {
                if (draggedId === note.id) card.classList.add("sn-dragging");
            });
        });
        card.addEventListener("dragend", () => {
            if (draggedId !== note.id) return;
            clearDrag();
            render();
        });
        card.addEventListener("dragover", (event) => {
            const source = notes.find((n) => n.id === draggedId);
            if (!source || Boolean(source.pinned) !== Boolean(note.pinned))
                return;
            event.preventDefault();
            if (event.dataTransfer) event.dataTransfer.dropEffect = "move";
            if (source.id === note.id) return;
            const moving = Array.from(
                list.querySelectorAll<HTMLElement>(".sn-card"),
            ).find((el) => el.dataset.id === source.id);
            if (!moving) return;
            const rect = card.getBoundingClientRect();
            const after = event.clientY >= rect.top + rect.height / 2;
            if (
                after
                    ? card.nextElementSibling === moving
                    : moving.nextElementSibling === card
            )
                return;
            const cards = Array.from(
                list.querySelectorAll<HTMLElement>(".sn-card"),
            );
            const positions = cards.map((el) => el.getBoundingClientRect().top);
            if (after) card.after(moving);
            else card.before(moving);
            if (
                !window.matchMedia("(prefers-reduced-motion: reduce)").matches
            ) {
                cards.forEach((el, i) => {
                    if (el === moving) return;
                    el.getAnimations().forEach((animation) => {
                        animation.cancel();
                    });
                    const delta = positions[i] - el.getBoundingClientRect().top;
                    if (Math.abs(delta) > 1)
                        el.animate(
                            [
                                { transform: `translateY(${delta}px)` },
                                { transform: "none" },
                            ],
                            {
                                duration: 200,
                                easing: "cubic-bezier(.2,.8,.2,1)",
                            },
                        );
                });
            }
        });
        card.addEventListener("drop", (event) => {
            const source = notes.find((n) => n.id === draggedId);
            if (!source || Boolean(source.pinned) !== Boolean(note.pinned))
                return;
            event.preventDefault();
            const ordered = Array.from(
                list.querySelectorAll<HTMLElement>(".sn-card"),
            )
                .map((el) => notes.find((n) => n.id === el.dataset.id))
                .filter((n): n is Note => !!n);
            clearDrag();
            if (ordered.length === notes.length) save(ordered);
            else render();
        });
        card.style.setProperty("--sn-color", colors[note.color][0]);
        card.style.setProperty("--sn-accent", colors[note.color][1]);
        const header = document.createElement("div");
        header.className = "sn-card-header";
        const title = document.createElement("strong");
        title.textContent = note.title;
        const menu = button("Notitieopties", "⋯", () => {
            const wasOpen = !!card.querySelector(".sn-menu");
            closeMenus();
            if (wasOpen) return;
            const popup = document.createElement("div");
            popup.className = "sn-menu";
            popup.append(
                button(
                    note.pinned ? "Losmaken" : "Vastpinnen",
                    note.pinned ? "Losmaken" : "Vastpinnen",
                    () =>
                        save(
                            notes.map((n) =>
                                n.id === note.id
                                    ? { ...n, pinned: !n.pinned }
                                    : n,
                            ),
                        ),
                ),
                button("Bewerken", "Bewerken", () => openEditor(note)),
                button("Verwijderen", "Verwijderen", () => {
                    if (window.confirm("Deze notitie verwijderen?"))
                        save(notes.filter((n) => n.id !== note.id));
                    else closeMenus();
                }),
            );
            card.append(popup);
        });
        menu.className = "sn-more";
        header.append(title);
        if (note.pinned) {
            const pin = document.createElement("span");
            pin.className = "sn-pin";
            pin.title = "Vastgepind";
            pin.innerHTML =
                '<svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor"><path d="M8 3h8v2l-2 2v5l4 4v2h-5v4h-2v-4H6v-2l4-4V7L8 5z"/></svg>';
            header.append(pin);
        }
        header.append(menu);
        const description = document.createElement("p");
        description.textContent = note.description;
        card.append(header, description);
        list.append(card);
    }
    const count = document.createElement("div");
    count.className = "sn-count";
    count.textContent = `${notes.length}/5`;
    count.setAttribute("aria-label", `${notes.length} van 5 notities`);
    list.append(count);
    if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
        list.querySelectorAll<HTMLElement>(".sn-card").forEach((card) => {
            const old = previous.get(card.dataset.id);
            if (!old) return;
            const delta = old.top - card.getBoundingClientRect().top;
            if (Math.abs(delta) > 1) {
                card.style.animation = "none";
                card.animate(
                    [
                        { transform: `translateY(${delta}px)` },
                        { transform: "none" },
                    ],
                    { duration: 240, easing: "cubic-bezier(.2,.8,.2,1)" },
                );
            }
        });
    }
}
function setExpanded(open: boolean) {
    expanded = open;
    const panel = document.getElementById("mod-sticky-notes");
    const toggle = document.getElementById("mod-sticky-toggle");
    panel?.classList.toggle("sn-open", open);
    panel?.toggleAttribute("inert", !open);
    panel?.setAttribute("aria-hidden", String(!open));
    toggle?.setAttribute("aria-expanded", String(open));
    anchor?.classList.toggle("sn-dashboard-open", open);
    if (!open) closeMenus();
}
function remove() {
    clearDrag();
    anchor?.classList.remove("sn-dashboard", "sn-dashboard-open");
    anchor?.style.removeProperty("--sn-shift");
    document.getElementById("mod-sticky-notes")?.remove();
    document.getElementById("mod-sticky-toggle")?.remove();
    anchor = null;
    editor?.close();
}
function position() {
    const panel = document.getElementById("mod-sticky-notes");
    if (!panel || !anchor?.isConnected) return;
    const { top, right, left, width } = homeWidgetPosition();
    const toggle = document.getElementById("mod-sticky-toggle");
    for (const element of [panel, toggle]) {
        element?.style.setProperty("--sn-right", `${right}px`);
        element?.style.setProperty("--sn-available", `${width}px`);
    }
    panel.style.setProperty("--sn-top", `${top}px`);
    document
        .getElementById("mod-sticky-toggle")
        ?.style.setProperty("--sn-top", `${top}px`);
    anchor.classList.add("sn-dashboard");
    const bounds = anchor.getBoundingClientRect();
    const viewport = document.documentElement.clientWidth;
    const shift = Math.min(
        Math.max(0, bounds.left - left - 64),
        Math.min(210, viewport * 0.111),
    );
    if (!anchor.classList.contains("sn-dashboard-open"))
        anchor.style.setProperty("--sn-shift", `${shift}px`);
}
export function stickyNotes() {
    if (window.top !== window) return;
    const enabled = get("stickyNotesEnabled");
    const root = document.querySelector("sl-root");
    const heading =
        root &&
        Array.from(root.querySelectorAll<HTMLElement>("*")).find(
            (el) =>
                el.children.length === 0 &&
                el.textContent?.trim() === "Nieuwsberichten" &&
                el.getClientRects().length > 0,
        );
    if (
        enabled === false ||
        enabled === "false" ||
        (!heading &&
            !(
                document.querySelector("sl-rooster") &&
                (get("stickyNotesOnRoster") === true ||
                    get("stickyNotesOnRoster") === "true")
            )) ||
        !root ||
        !document.querySelector("sl-header") ||
        location.pathname.startsWith("/error") ||
        document.documentElement.classList.contains("mod-apps-open")
    ) {
        remove();
        return;
    }
    load();
    let panel = document.getElementById("mod-sticky-notes");
    if (panel && !anchor?.isConnected) {
        remove();
        panel = null;
    }
    if (!panel) {
        let target = heading?.parentElement;
        while (
            target?.parentElement &&
            target.parentElement !== root &&
            !target.parentElement.textContent?.includes("Volgende les") &&
            !target.parentElement.textContent?.includes("Laatste cijfer")
        )
            target = target.parentElement;
        const dashboard =
            target?.parentElement ||
            root.querySelector<HTMLElement>(
                "main, sl-rooster, sl-cijfers, sl-studiewijzer, sl-berichten",
            ) ||
            (root as HTMLElement);
        if (!dashboard) return;
        anchor = dashboard;
        const lesson = dashboard.querySelector(
            "sl-volgendeles, sl-laatsteresultaten",
        );
        if (lesson) {
            let candidate = lesson.parentElement;
            while (
                candidate &&
                candidate !== dashboard &&
                !candidate.textContent?.includes("Nieuwsberichten")
            )
                candidate = candidate.parentElement;
            if (candidate) anchor = candidate;
        }
        panel = document.createElement("aside");
        panel.id = "mod-sticky-notes";
        panel.setAttribute("aria-label", "Sticky Notes");
        panel.innerHTML =
            '<div class="sn-heading"><span><svg width="20" height="20" viewBox="0 0 24 24" fill="#f5c542"><path d="M3 3h18v13l-5 5H3z"/><path d="M16 21v-5h5" fill="#dca51d"/></svg>Sticky Notes</span></div><div class="sn-list"></div>';
        const add = button("Notitie toevoegen", "+", () => openEditor());
        add.className = "sn-add";
        (panel.querySelector(".sn-heading") as HTMLElement).append(add);
        const toggle = button("Sticky Notes", "", () => setExpanded(!expanded));
        toggle.id = "mod-sticky-toggle";
        toggle.setAttribute("aria-controls", panel.id);
        toggle.innerHTML =
            '<svg width="32" height="32" viewBox="0 0 24 24" aria-hidden="true"><path fill="#f5c542" d="M3 3h18v13l-5 5H3z"/><path fill="#dca51d" d="M16 21v-5h5"/><path stroke="#b48b18" stroke-linecap="round" d="M7 8h10M7 12h7"/></svg>';
        document.body.append(panel, toggle);
        position();
        setExpanded(expanded);
        render();
    }
    if (!heading && anchor) {
        anchor.classList.remove("sn-dashboard-open");
    }
    position();
}
window.addEventListener("resize", position);
// Another tab changed the notes: reload them, so this tab's next save doesn't
// overwrite those changes with its stale copy
window.addEventListener("storage", (event) => {
    if (event.key !== storageKey) return;
    loaded = false;
    notes = [];
    load();
    render();
});
window.addEventListener(
    "somtoday-mod-sticky-notes-setting-changed",
    stickyNotes,
);
document.addEventListener("pointerdown", (event) => {
    if (
        event.target instanceof Element &&
        !event.target.closest(".sn-menu,.sn-more")
    )
        closeMenus();
});
document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") closeMenus();
});
const style = document.createElement("style");
style.textContent = `
:root { --sn-width: clamp(270px,22vw,420px); }
#mod-sticky-notes { position:fixed; top:var(--sn-top,80px); right:var(--sn-right,0px); bottom:0; width:var(--sn-width); z-index:20; box-sizing:border-box; padding:16px; border-left:1px solid var(--border-neutral-normal,#d8dfe6); background:var(--bg-elevated-none,#fff); color:var(--fg-on-neutral-none,#172b3b); display:flex; flex-direction:column; gap:14px; animation:sn-in .22s ease-out; }
#mod-sticky-notes .sn-heading,#mod-sticky-notes .sn-heading span,#mod-sticky-notes .sn-card-header { display:flex; align-items:center; gap:10px; }
#mod-sticky-notes .sn-heading { justify-content:space-between; font-size:18px; font-weight:600; }
#mod-sticky-notes button,#mod-sticky-editor button { font:inherit; cursor:pointer; border:0; border-radius:7px; color:inherit; background:transparent; }
#mod-sticky-notes .sn-add { width:36px; height:36px; font-size:26px; font-weight:400; line-height:1; background:var(--bg-primary-weakest,#e3f2fd); color:var(--fg-primary-normal,#0067c2); transition:transform .18s,filter .18s; }
#mod-sticky-notes .sn-add:hover { transform:scale(1.06); filter:brightness(.95); }
#mod-sticky-notes .sn-add:disabled { opacity:.4; cursor:default; transform:none; }
#mod-sticky-notes .sn-list { overflow:auto; min-height:0; display:flex; flex-direction:column; gap:14px; padding-bottom:12px; scrollbar-width:thin; overscroll-behavior:contain; }
#mod-sticky-notes .sn-card { position:relative; flex-shrink:0; border:1px solid color-mix(in srgb,var(--sn-accent) 28%,transparent); border-left:4px solid var(--sn-accent); border-radius:8px; background:var(--sn-color); color:#1f2a33; padding:12px 14px; box-shadow:0 1px 2px #1f2a330d; animation:sn-in .2s ease-out; }
#mod-sticky-notes .sn-card-header strong { flex:1; min-width:0; overflow-wrap:anywhere; font-size:17px; font-weight:600; }
#mod-sticky-notes .sn-card p { margin:5px 0 0; color:#3a4753; font-size:14px; line-height:1.5; white-space:pre-wrap; overflow-wrap:anywhere; }
#mod-sticky-notes .sn-more { font-size:22px; line-height:1; padding:2px 6px; }
#mod-sticky-notes .sn-more:hover { background:color-mix(in srgb,currentColor 10%,transparent); }
#mod-sticky-notes .sn-pin { color:color-mix(in srgb,var(--sn-accent) 70%,#000); display:flex; }
#mod-sticky-notes .sn-menu { position:relative; margin-top:8px; padding:4px; background:var(--bg-elevated-none,#fff); color:var(--fg-on-neutral-none,#172b3b); border:1px solid var(--border-neutral-normal,#d8dfe6); border-radius:8px; box-shadow:0 4px 12px #0002; display:flex; flex-direction:column; animation:sn-in .15s ease-out; }
#mod-sticky-notes .sn-menu button { text-align:left; padding:8px; }
#mod-sticky-notes .sn-menu button:hover { background:var(--bg-primary-weakest,#e3f2fd); }
#mod-sticky-notes .sn-menu button:last-child { color:#b63838; }
#mod-sticky-notes .sn-empty { font-size:14px; opacity:.7; line-height:1.5; }
:root:is(.dark,.night) #mod-sticky-notes .sn-card { background:color-mix(in srgb,var(--sn-color) 20%,#20262d); color:#f1f5f9; border-color:transparent; border-left-color:var(--sn-accent); box-shadow:none; }
:root:is(.dark,.night) #mod-sticky-notes .sn-card p { color:inherit; }
:root:is(.dark,.night) #mod-sticky-notes .sn-pin { color:var(--sn-accent); }
:root:is(.dark,.night) #mod-sticky-notes .sn-menu button:last-child { color:#ff8a8a; }
#mod-sticky-editor { width:400px; max-width:calc(100vw - 32px); padding:22px; border:1px solid var(--border-neutral-normal,#d8dfe6); border-radius:12px; background:var(--bg-elevated-none,#fff); color:var(--fg-on-neutral-none,#172b3b); margin:auto; animation:sn-in .2s ease-out; }
#mod-sticky-editor::backdrop { background:#0006; }
#mod-sticky-editor form,#mod-sticky-editor label { display:flex; flex-direction:column; gap:8px; }
#mod-sticky-editor form { gap:14px; }
#mod-sticky-editor h2 { margin:0; font-size:20px; }
#mod-sticky-editor input,#mod-sticky-editor textarea { width:100%; box-sizing:border-box; padding:10px; border:1px solid var(--border-neutral-normal,#cbd5df); border-radius:7px; font:inherit; color:inherit; background:transparent; }
#mod-sticky-editor input:focus-visible,#mod-sticky-editor textarea:focus-visible { outline:2px solid var(--action-primary-normal,#0067c2); outline-offset:-1px; border-color:transparent; }
#mod-sticky-editor textarea { resize:vertical; }
#mod-sticky-editor .sn-colors,#mod-sticky-editor .sn-actions { display:flex; gap:8px; flex-wrap:wrap; }
#mod-sticky-editor .sn-colors button { width:34px; height:34px; border:2px solid; }
#mod-sticky-editor .sn-colors button[aria-pressed=true] { outline:2px solid currentColor; outline-offset:2px; }
#mod-sticky-editor .sn-actions { justify-content:flex-end; }
#mod-sticky-editor .sn-actions button { padding:9px 14px; border:1px solid var(--border-neutral-normal,#cbd5df); }
#mod-sticky-editor .sn-actions button[type=submit] { background:var(--action-primary-normal,#0067c2); color:white; }
#mod-sticky-notes .sn-card { cursor:grab; transition:opacity .18s ease, box-shadow .18s ease; }
#mod-sticky-notes .sn-card:hover { box-shadow:0 3px 10px #1f2a331a; }
#mod-sticky-notes .sn-card.sn-dragging { opacity:.55; cursor:grabbing; transform:rotate(2deg) scale(.98); }
#mod-sticky-notes .sn-count { text-align:center; font-size:12px; opacity:.65; margin-top:-4px; font-variant-numeric:tabular-nums; }
#mod-sticky-editor .sn-colors { gap:12px; padding:4px 2px; }
#mod-sticky-editor .sn-colors button { width:38px; height:38px; border-radius:50%; display:grid; place-items:center; color:#263746; transition:transform .18s ease, box-shadow .18s ease; }
#mod-sticky-editor .sn-colors button svg { opacity:0; transform:scale(.6); transition:opacity .18s, transform .18s; }
#mod-sticky-editor .sn-colors button[aria-pressed=true] svg { opacity:1; transform:scale(1); }
#mod-sticky-editor .sn-colors button[aria-pressed=true] { outline:2px solid var(--action-primary-normal,#0067c2); outline-offset:3px; }
#mod-sticky-editor .sn-colors button:hover { transform:translateY(-2px); box-shadow:0 3px 8px #0002; }
#mod-sticky-editor .sn-actions button,#mod-sticky-notes .sn-more { transition:background .18s,transform .18s; }
#mod-sticky-editor .sn-actions button:active,#mod-sticky-notes .sn-more:active { transform:scale(.96); }
#mod-sticky-notes .sn-list { scrollbar-width:thin; scrollbar-color: #9aa8b366 transparent; }
#mod-sticky-notes .sn-list::-webkit-scrollbar { width:5px; }
#mod-sticky-notes .sn-list::-webkit-scrollbar-track { background:transparent; }
#mod-sticky-notes .sn-list::-webkit-scrollbar-thumb { background:#9aa8b366; border-radius:10px; }
#mod-sticky-editor .sn-colors button { border:0; color:#fff; }
#mod-sticky-editor .sn-colors button[data-color=yellow] { color:#3d2f00; }
#mod-sticky-editor .sn-colors button[aria-pressed=true] { outline:none; box-shadow:0 0 0 3px var(--bg-elevated-none,#fff),0 0 0 5px #9aa8b388; }
#mod-sticky-notes .sn-card { transition:opacity .18s ease, box-shadow .18s ease, transform .2s ease; }
@keyframes sn-in { from { opacity:0; transform:translateY(5px); } to { opacity:1; transform:none; } }
#mod-sticky-notes.sn-inline { position:relative; top:auto; right:auto; bottom:auto; width:auto; max-width:760px; margin:16px auto; border:1px solid var(--border-neutral-normal,#d8dfe6); border-radius:10px; }
@media(prefers-reduced-motion:reduce) { #mod-sticky-notes,#mod-sticky-notes *,#mod-sticky-editor { animation:none!important; transition:none!important; } }
`;
style.textContent += `
#mod-sticky-notes { width:min(var(--sn-width),calc(var(--sn-available,100vw) - 56px)); transform:translateX(100%); visibility:hidden; pointer-events:none; animation:none; transition:transform .35s cubic-bezier(.2,.8,.2,1),visibility 0s .35s; }
#mod-sticky-notes.sn-open { transform:translateX(0); visibility:visible; pointer-events:auto; transition:transform .35s cubic-bezier(.2,.8,.2,1),visibility 0s; }
#mod-sticky-toggle { position:fixed; right:var(--sn-right,0px); top:var(--sn-top,80px); z-index:21; width:56px; height:56px; display:grid; place-items:center; padding:0; border:0; border-radius:10px 0 0 10px; background:var(--bg-elevated-none,#fff); box-shadow:0 0 0 1px var(--border-neutral-normal,#d0d9e3); cursor:pointer; transition:right .35s cubic-bezier(.2,.8,.2,1),background .2s; }
#mod-sticky-toggle[aria-expanded=true] { right:calc(var(--sn-right,0px) + min(var(--sn-width),calc(var(--sn-available,100vw) - 56px))); }
#mod-sticky-toggle:hover { background:color-mix(in srgb,#f5c542 12%,var(--bg-elevated-none,#fff)); }
#mod-sticky-toggle svg { transition:transform .2s; }
#mod-sticky-toggle:hover svg { transform:rotate(-8deg); }
.sn-dashboard { box-sizing:border-box; transition:translate .35s cubic-bezier(.2,.8,.2,1); translate:0 0; }
@media(min-width:900px) { .sn-dashboard.sn-dashboard-open { translate:calc(-1 * var(--sn-shift, 0px)) 0; } }
@media(prefers-reduced-motion:reduce) { #mod-sticky-notes,#mod-sticky-toggle,.sn-dashboard { transition:none!important; } }
`;
document.head.append(style);
