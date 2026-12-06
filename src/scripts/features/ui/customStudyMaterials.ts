type Material = {
    id: string;
    parent: string;
    name: string;
    kind: "folder" | "link" | "file";
    url?: string;
    blob?: Blob;
};
let database: Promise<IDBDatabase> | undefined;
function db() {
    database ??= new Promise<IDBDatabase>((resolve, reject) => {
        const request = indexedDB.open("somtoday-mod-materials", 1);
        request.onupgradeneeded = () =>
            request.result.createObjectStore("materials", { keyPath: "id" });
        request.onsuccess = () => resolve(request.result);
        request.onerror = () => {
            database = undefined;
            reject(request.error);
        };
    });
    return database;
}
async function records(): Promise<Material[]> {
    const store = (await db())
        .transaction("materials")
        .objectStore("materials");
    return new Promise((resolve, reject) => {
        const request = store.getAll();
        request.onsuccess = () => resolve(request.result);
        request.onerror = () => reject(request.error);
    });
}
async function write(items: Material[], deleted: string[] = []) {
    const tx = (await db()).transaction("materials", "readwrite");
    const store = tx.objectStore("materials");
    return new Promise<void>((resolve, reject) => {
        tx.oncomplete = () => resolve();
        tx.onerror = tx.onabort = () => reject(tx.error);
        deleted.forEach((id) => {
            store.delete(id);
        });
        items.forEach((item) => {
            store.put(item);
        });
    });
}
function button(text: string, action: () => void) {
    const el = document.createElement("button");
    el.type = "button";
    el.textContent = text;
    el.addEventListener("click", (event) => {
        event.stopPropagation();
        action();
    });
    return el;
}
const opened = new Set<string>();
let active: HTMLElement | null = null;
let generation = 0;
function error(message: unknown) {
    window.alert(
        `Studiemateriaal: ${message instanceof Error ? message.message : String(message)}`,
    );
}
function safeLink(value: string) {
    const url = new URL(/^www\./i.test(value) ? `https://${value}` : value);
    if (!["https:", "http:"].includes(url.protocol))
        throw new Error("Gebruik een geldige http- of https-link.");
    return url.href;
}
async function edit(
    parent: string,
    existing?: Material,
    initial: Material["kind"] = "link",
) {
    if (document.getElementById("mod-material-editor")) return;
    const dialog = document.createElement("dialog");
    dialog.id = "mod-material-editor";
    dialog.innerHTML =
        '<form><h3></h3><label>Type<select><option value="folder">Map</option><option value="link">Website</option><option value="file">Bestand</option></select></label><label>Titel<input maxlength="120" required></label><label class="mm-url">Link<input type="text" placeholder="https://quizlet.com/…"></label><label class="mm-file">Bestand<input type="file"></label><div class="mm-actions"></div><p role="alert"></p></form>';
    const form = dialog.querySelector("form") as HTMLFormElement;
    const kind = form.querySelector("select") as HTMLSelectElement;
    const inputs = form.querySelectorAll("input");
    const name = inputs[0],
        url = inputs[1],
        file = inputs[2];
    (form.querySelector("h3") as HTMLElement).textContent = existing
        ? "Materiaal bewerken"
        : initial === "folder"
          ? "Map toevoegen"
          : "Link toevoegen";
    kind.value = initial;
    kind.disabled = true;
    (kind.parentElement as HTMLElement).hidden = true;
    if (existing) {
        kind.value = existing.kind;
        kind.disabled = true;
        name.value = existing.name;
        url.value = existing.url || "";
    }
    const sync = () => {
        (form.querySelector(".mm-url") as HTMLElement).hidden =
            kind.value !== "link";
        (form.querySelector(".mm-file") as HTMLElement).hidden =
            kind.value !== "file";
        url.required = kind.value === "link";
        file.required = kind.value === "file" && !existing;
    };
    kind.addEventListener("change", sync);
    file.addEventListener("change", () => {
        if (!name.value) name.value = file.files?.[0]?.name || "";
    });
    sync();
    const save = document.createElement("button");
    save.type = "submit";
    save.textContent = "Opslaan";
    save.className = "mm-primary";
    form.querySelector(".mm-actions")?.append(
        button("Annuleren", () => dialog.close()),
        save,
    );
    form.addEventListener("submit", async (event) => {
        event.preventDefault();
        save.disabled = true;
        try {
            const type = kind.value as Material["kind"];
            const title = name.value.trim();
            if (!title) throw new Error("Vul een naam in.");
            const selected = file.files?.[0];
            if (selected && selected.size > 100 * 1024 * 1024)
                throw new Error("Maximaal 100 MB per bestand.");
            await write([
                {
                    id: existing?.id || crypto.randomUUID(),
                    parent,
                    name: title,
                    kind: type,
                    url:
                        type === "link"
                            ? safeLink(url.value.trim())
                            : undefined,
                    blob:
                        type === "file"
                            ? selected || existing?.blob
                            : undefined,
                },
            ]);
            opened.add(parent);
            dialog.close();
            await refresh();
        } catch (e) {
            (form.querySelector("p") as HTMLElement).textContent = String(e);
            save.disabled = false;
        }
    });
    dialog.addEventListener("close", () => dialog.remove(), { once: true });
    document.body.append(dialog);
    dialog.showModal();
}
function upload(parent: string) {
    const input = document.createElement("input");
    input.type = "file";
    input.addEventListener(
        "change",
        async () => {
            const file = input.files?.[0];
            if (!file) return;
            try {
                if (file.size > 100 * 1024 * 1024)
                    throw new Error("Maximaal 100 MB per bestand.");
                await write([
                    {
                        id: crypto.randomUUID(),
                        parent,
                        name: file.name,
                        kind: "file",
                        blob: file,
                    },
                ]);
                opened.add(parent);
                await refresh();
            } catch (e) {
                error(e);
            }
        },
        { once: true },
    );
    input.click();
}
function menu(anchor: HTMLElement, choices: [string, () => void][]) {
    document.getElementById("mod-material-menu")?.remove();
    const popup = document.createElement("div");
    popup.id = "mod-material-menu";
    popup.setAttribute("role", "menu");
    for (const [label, action] of choices)
        popup.append(
            button(label, () => {
                popup.remove();
                action();
            }),
        );
    document.body.append(popup);
    const rect = anchor.getBoundingClientRect();
    popup.style.left = `${Math.max(4, Math.min(rect.right - popup.offsetWidth, innerWidth - popup.offsetWidth - 4))}px`;
    popup.style.top = `${Math.max(4, Math.min(rect.bottom + 4, innerHeight - popup.offsetHeight - 4))}px`;
    const controller = new AbortController();
    document.addEventListener(
        "pointerdown",
        (event) => {
            if (!popup.contains(event.target as Node)) {
                popup.remove();
                controller.abort();
            }
        },
        { signal: controller.signal },
    );
    document.addEventListener(
        "keydown",
        (event) => {
            if (event.key === "Escape") {
                popup.remove();
                controller.abort();
            }
        },
        { signal: controller.signal },
    );
    popup.addEventListener("click", () => controller.abort());
}
function addControls(parent: string) {
    const controls = document.createElement("span");
    controls.className = "mm-controls";
    const add = button("", () =>
        menu(add, [
            [
                "Link toevoegen",
                () => void edit(parent, undefined, "link").catch(error),
            ],
            ["Bestand uploaden", () => upload(parent)],
        ]),
    );
    add.innerHTML =
        '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M10 13l4-4M8 16l-2 2a4 4 0 0 1-6-6l4-4a4 4 0 0 1 6 0M14 6l2-2a4 4 0 0 1 6 6l-3 3M19 15v8m-4-4h8"/></svg>';
    add.title = "Link of bestand toevoegen";
    add.setAttribute("aria-label", add.title);
    const folder = button(
        "",
        () => void edit(parent, undefined, "folder").catch(error),
    );
    folder.innerHTML =
        '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><path d="M2 5h8l2 3h10v13H2zM12 11v7m-3-3.5h6"/></svg>';
    folder.title = "Map toevoegen";
    folder.setAttribute("aria-label", folder.title);
    controls.append(add, folder);
    return controls;
}
async function refresh() {
    const host = active;
    const token = ++generation;
    if (!host?.isConnected) return;
    const items = await records();
    if (token !== generation || host !== active || !host.isConnected) return;
    const root = host.querySelector<HTMLElement>(".mm-root");
    if (!root) return;
    function tree(parent: string, depth = 0): HTMLElement {
        const list = document.createElement("div");
        list.className = "mm-list";
        if (depth > 20) return list;
        for (const item of items.filter((i) => i.parent === parent)) {
            const row = document.createElement("div");
            row.className = `mm-row mm-${item.kind}`;
            const label = button(item.name, () => {
                if (item.kind === "folder") {
                    if (opened.has(item.id)) opened.delete(item.id);
                    else opened.add(item.id);
                    void refresh().catch(error);
                } else if (item.kind === "link" && item.url)
                    window.open(item.url, "_blank", "noopener,noreferrer");
                else if (item.blob) {
                    const href = URL.createObjectURL(item.blob);
                    const a = document.createElement("a");
                    a.href = href;
                    a.download =
                        item.blob instanceof File ? item.blob.name : item.name;
                    a.click();
                    window.setTimeout(() => URL.revokeObjectURL(href), 30000);
                }
            });
            label.className = "mm-label";
            if (item.kind === "folder") {
                label.insertAdjacentHTML(
                    "afterbegin",
                    '<svg aria-hidden="true" viewBox="0 0 24 24" width="24" height="24" fill="currentColor"><path d="M2 5h8l2 3h10v13H2z"/></svg>',
                );
                label.setAttribute(
                    "aria-expanded",
                    String(opened.has(item.id)),
                );
            }
            row.append(label);
            if (item.kind === "folder") row.append(addControls(item.id));
            else {
                const tag = document.createElement("hmy-pill");
                tag.setAttribute("color", "primary");
                tag.setAttribute("type", "light");
                tag.className = "mm-tag";
                tag.textContent =
                    item.kind === "link"
                        ? "URL"
                        : item.blob instanceof File
                          ? item.blob.name.split(".").pop()?.toUpperCase() ||
                            "BESTAND"
                          : "BESTAND";
                row.append(tag);
            }
            const more = button("⋯", () => {
                const choices: [string, () => void][] = [];
                if (item.kind !== "file")
                    choices.push([
                        "Bewerken",
                        () => void edit(parent, item).catch(error),
                    ]);
                choices.push([
                    "Verwijderen",
                    () => {
                        if (
                            !window.confirm(
                                "Dit materiaal en eventuele inhoud verwijderen?",
                            )
                        )
                            return;
                        const ids = new Set([item.id]);
                        let previous = 0;
                        while (previous !== ids.size) {
                            previous = ids.size;
                            items.forEach((i) => {
                                if (ids.has(i.parent)) ids.add(i.id);
                            });
                        }
                        void write([], [...ids])
                            .then(refresh)
                            .catch(error);
                    },
                ]);
                menu(more, choices);
            });
            more.className = "mm-more";
            more.setAttribute("aria-label", "Meer opties");
            row.append(more);
            list.append(row);
            if (item.kind === "folder" && opened.has(item.id))
                list.append(tree(item.id, depth + 1));
        }
        return list;
    }
    root.replaceChildren(tree(host.dataset.parent || "root"));
}
export function customStudyMaterials() {
    const pages = Array.from(
        document.querySelectorAll<HTMLElement>("sl-sidebar-page"),
    );
    const panel = pages
        .filter(
            (page) =>
                page.getClientRects().length &&
                getComputedStyle(page).visibility !== "hidden" &&
                page.querySelector(
                    "sl-studiemateriaal-vakselectie, sl-studiemateriaal",
                ),
        )
        .sort(
            (a, b) =>
                Number(getComputedStyle(b).zIndex || 0) -
                Number(getComputedStyle(a).zIndex || 0),
        )[0];
    if (!panel) {
        active?.remove();
        active = null;
        document.querySelectorAll(".mm-header-controls").forEach((el) => {
            el.remove();
        });
        document.getElementById("mod-material-menu")?.remove();
        return;
    }
    const header = panel.querySelector("sl-sidebar-header");
    const subject = panel.querySelector("sl-studiemateriaal");
    const selection = panel.querySelector("sl-studiemateriaal-vakselectie");
    const name = header
        ?.querySelector(".title-container .title")
        ?.textContent?.trim();
    if (!header || !name) return;
    const parent = subject ? `subject:${name}` : "root";
    if (
        active?.isConnected &&
        panel.contains(active) &&
        active.dataset.parent === parent
    ) {
        const nativeContainer = subject?.querySelector(
            "sl-jaarbijlagen .container",
        );
        if (nativeContainer && active.parentElement !== nativeContainer)
            nativeContainer.append(active);
        return;
    }
    active?.remove();
    document.querySelectorAll(".mm-header-controls").forEach((el) => {
        el.remove();
    });
    const host = document.createElement("section");
    host.id = "mod-study-materials";
    host.dataset.parent = parent;
    const controls = addControls(parent);
    controls.classList.add("mm-header-controls");
    const close = header.querySelector(".sluiten");
    if (close) close.before(controls);
    else header.append(controls);
    const root = document.createElement("div");
    root.className = "mm-root";
    host.append(root);
    const container = subject?.querySelector("sl-jaarbijlagen .container");
    if (container) container.append(host);
    else if (subject) subject.prepend(host);
    else if (selection) selection.after(host);
    else panel.append(host);
    active = host;
    if (!document.getElementById("mod-study-materials-style")) {
        const style = document.createElement("style");
        style.id = "mod-study-materials-style";
        style.textContent = `
.mm-controls { display:inline-flex; align-items:center; gap:var(--spacing-4,4px); margin-left:auto; flex-shrink:0; }
.mm-header-controls { margin-right:var(--spacing-8,8px); }
.mm-controls button, #mod-study-materials .mm-more { display:inline-grid; place-items:center; flex-shrink:0; width:var(--sizing-32,32px); height:var(--sizing-32,32px); padding:0; border:0; border-radius:var(--border-radius-normal,6px); background:var(--bg-primary-weakest); color:var(--action-primary-normal); cursor:pointer; transition:background .16s,transform .16s; }
.mm-controls button:hover,#mod-study-materials .mm-more:hover { background:var(--bg-primary-weak); }
.mm-controls button:active,#mod-study-materials .mm-more:active { transform:scale(.94); }
#mod-study-materials:has(.mm-root > .mm-list:empty) { display:none; }
#mod-study-materials { color:var(--text-strong); min-width:0; }
#mod-study-materials .mm-row { display:flex; align-items:center; gap:var(--spacing-8,8px); padding:var(--spacing-8,8px) var(--spacing-16,16px); min-height:48px; box-sizing:border-box; background:var(--bg-elevated-none); border-bottom:var(--thinnest-solid-neutral-normal); font:var(--body-content-small-regular); animation:mm-in .18s ease-out; }
#mod-study-materials .mm-folder { background:var(--bg-elevated-weakest); }
#mod-study-materials .mm-label { display:flex; align-items:center; gap:var(--spacing-16,16px); flex:1; min-width:0; text-align:left; overflow-wrap:anywhere; border:0; padding:0; background:transparent; color:var(--action-primary-normal); font:inherit; cursor:pointer; }
#mod-study-materials .mm-folder .mm-label { color:var(--text-strong); font:var(--body-content-semi); }
#mod-study-materials .mm-label svg { flex-shrink:0; color:var(--bg-primary-normal); }
#mod-study-materials .mm-folder .mm-label::after { content:""; width:7px; height:7px; border-right:2px solid var(--action-neutral-weak); border-bottom:2px solid var(--action-neutral-weak); transform:rotate(-45deg); margin-left:auto; transition:transform .18s; }
#mod-study-materials .mm-folder .mm-label[aria-expanded=true]::after { transform:rotate(45deg); }
#mod-study-materials .mm-label:hover { color:var(--action-primary-strong); }
#mod-study-materials .mm-list .mm-list { padding-left:var(--spacing-40,40px); }
#mod-study-materials .mm-tag { flex-shrink:0; font:var(--body-content-smallest-semi); border-radius:var(--border-radius-max,50px); padding:var(--spacing-4,4px) var(--spacing-8,8px); background:var(--bg-neutral-weak); color:var(--fg-on-neutral-weak); }
#mod-material-menu { position:fixed; z-index:10001; display:grid; gap:2px; padding:var(--spacing-4,4px); min-width:176px; border:var(--thinnest-solid-neutral-normal); border-radius:var(--border-radius-normal); background:var(--bg-elevated-none); color:var(--text-strong); box-shadow:var(--shadow-raised-strong); animation:mm-in .16s ease-out; }
#mod-material-menu button { text-align:left; border:0; background:transparent; color:inherit; font:var(--body-content-small-regular); padding:var(--spacing-12,12px); border-radius:var(--border-radius-normal); cursor:pointer; }
#mod-material-menu button:hover { background:var(--bg-neutral-weakest); color:var(--action-primary-normal); }
#mod-material-editor { box-sizing:border-box; margin:auto; border:var(--thinnest-solid-neutral-normal); border-radius:var(--border-radius-large); padding:var(--spacing-24,24px); width:min(432px,calc(100vw - 32px)); background:var(--bg-elevated-none); color:var(--text-strong); font:var(--body-content-regular); box-shadow:var(--shadow-raised-max); }
#mod-material-editor[open] { animation:mm-in .18s ease-out; }
#mod-material-editor::backdrop { background:var(--bg-mask-normal); }
#mod-material-editor h3 { margin:0; font:var(--heading-2); }
#mod-material-editor form,#mod-material-editor label { display:grid; gap:var(--spacing-8,8px); }
#mod-material-editor form { gap:var(--spacing-16,16px); }
#mod-material-editor label { font:var(--body-content-small-semi); }
#mod-material-editor label[hidden],#mod-material-editor p:empty { display:none; }
#mod-material-editor p { margin:0; color:var(--fg-negative-normal); font:var(--body-content-small-regular); }
#mod-material-editor input,#mod-material-editor select { box-sizing:border-box; font:var(--body-content-regular); padding:var(--spacing-12,12px); border:var(--thinnest-solid-neutral-normal); border-radius:var(--border-radius-normal); background:var(--bg-neutral-none); color:inherit; min-width:0; width:100%; }
#mod-material-editor input:focus { outline:2px solid var(--action-primary-normal); outline-offset:-2px; }
#mod-material-editor .mm-actions { display:flex; justify-content:flex-end; gap:var(--spacing-8,8px); }
#mod-material-editor button { min-height:40px; padding:8px 16px; border:var(--thinnest-solid-neutral-normal); border-radius:var(--border-radius-normal); background:var(--bg-elevated-none); color:var(--action-primary-normal); font:var(--body-content-small-semi); cursor:pointer; }
#mod-material-editor .mm-primary { background:var(--action-primary-normal); color:var(--fg-on-primary-normal); border-color:transparent; }
#mod-material-editor .mm-primary:hover { background:var(--action-primary-strong); }
#mod-material-editor button:disabled { opacity:.5; cursor:default; }
#mod-study-materials .mm-row:not(.mm-folder) { min-height:44px; padding:8px 16px 8px 40px; gap:8px; font:var(--body-content-small-semi,600 14px/1.4 "Open Sans"); }
#mod-study-materials .mm-row:not(.mm-folder) .mm-label { font:var(--body-content-small-semi,600 14px/1.4 "Open Sans"); color:var(--action-primary-normal); display:block; white-space:nowrap; overflow:hidden; text-overflow:ellipsis; }
#mod-study-materials .mm-row:not(.mm-folder):hover { background:var(--bg-elevated-weakest); }
#mod-study-materials hmy-pill.mm-tag { display:inline-flex; align-items:center; justify-content:center; width:auto; min-width:0; height:auto; padding:3px 8px; font:var(--body-content-smallest-regular,400 12px/1.4 "Open Sans"); background:var(--bg-primary-weakest); color:var(--fg-on-primary-weakest); border:0; border-radius:var(--border-radius-max,50px); }
#mod-study-materials .mm-more { width:24px; height:24px; background:transparent; color:var(--action-neutral-normal); font-size:18px; }
#mod-study-materials .mm-more:hover { background:var(--bg-primary-weakest); color:var(--action-primary-normal); }
#mod-study-materials .mm-list .mm-list { padding-left:0; }
#mod-study-materials .mm-folder { min-height:48px; padding:12px 16px; }
@keyframes mm-in { from { opacity:0; transform:translateY(-5px); } to { opacity:1; transform:none; } }
@media(prefers-reduced-motion:reduce) { #mod-study-materials .mm-row,#mod-material-menu,#mod-material-editor[open] { animation:none; } .mm-controls button { transition:none; } }
`;
        document.head.append(style);
    }
    void refresh().catch(error);
}
