type Material = { id: string; parent: string; name: string; kind: "folder" | "link" | "file"; url?: string; blob?: Blob };
let database: Promise<IDBDatabase> | undefined;
function db() {
    return database ??= new Promise<IDBDatabase>((resolve, reject) => {
        const request = indexedDB.open("somtoday-mod-materials", 1);
        request.onupgradeneeded = () => request.result.createObjectStore("materials", { keyPath: "id" });
        request.onsuccess = () => resolve(request.result);
        request.onerror = () => { database = undefined; reject(request.error); };
    });
}
async function records(): Promise<Material[]> {
    const store = (await db()).transaction("materials").objectStore("materials");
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
        deleted.forEach(id => store.delete(id));
        items.forEach(item => store.put(item));
    });
}
function button(text: string, action: () => void) {
    const el = document.createElement("button");
    el.type = "button";
    el.textContent = text;
    el.addEventListener("click", event => { event.stopPropagation(); action(); });
    return el;
}
const opened = new Set<string>();
let active: HTMLElement | null = null;
let generation = 0;
function error(message: unknown) {
    window.alert("Studiemateriaal: " + (message instanceof Error ? message.message : String(message)));
}
function safeLink(value: string) {
    const url = new URL(/^www\./i.test(value) ? "https://" + value : value);
    if (!["https:", "http:"].includes(url.protocol)) throw new Error("Gebruik een geldige http- of https-link.");
    return url.href;
}
async function edit(parent: string, existing?: Material) {
    if (document.getElementById("mod-material-editor")) return;
    const dialog = document.createElement("dialog");
    dialog.id = "mod-material-editor";
    dialog.innerHTML = '<form><h3></h3><label>Type<select><option value="folder">Map</option><option value="link">Website</option><option value="file">Bestand</option></select></label><label>Naam<input maxlength="120" required></label><label class="mm-url">Website<input type="text" placeholder="https://quizlet.com/…"></label><label class="mm-file">Bestand<input type="file"></label><div class="mm-actions"></div><p role="alert"></p></form>';
    const form = dialog.querySelector("form")!;
    const kind = form.querySelector("select")!;
    const inputs = form.querySelectorAll("input");
    const name = inputs[0], url = inputs[1], file = inputs[2];
    form.querySelector("h3")!.textContent = existing ? "Materiaal bewerken" : "Materiaal toevoegen";
    if (existing) { kind.value = existing.kind; kind.disabled = true; name.value = existing.name; url.value = existing.url || ""; }
    const sync = () => {
        (form.querySelector(".mm-url") as HTMLElement).hidden = kind.value !== "link";
        (form.querySelector(".mm-file") as HTMLElement).hidden = kind.value !== "file";
        url.required = kind.value === "link";
        file.required = kind.value === "file" && !existing;
    };
    kind.addEventListener("change", sync);
    file.addEventListener("change", () => { if (!name.value) name.value = file.files?.[0]?.name || ""; });
    sync();
    const save = document.createElement("button");
    save.type = "submit"; save.textContent = "Opslaan";
    form.querySelector(".mm-actions")!.append(button("Annuleren", () => dialog.close()), save);
    form.addEventListener("submit", async event => {
        event.preventDefault();
        save.disabled = true;
        try {
            const type = kind.value as Material["kind"];
            const title = name.value.trim();
            if (!title) throw new Error("Vul een naam in.");
            const selected = file.files?.[0];
            if (selected && selected.size > 25 * 1024 * 1024) throw new Error("Maximaal 25 MB per bestand.");
            await write([{ id: existing?.id || crypto.randomUUID(), parent, name: title, kind: type,
                url: type === "link" ? safeLink(url.value.trim()) : undefined,
                blob: type === "file" ? selected || existing?.blob : undefined }]);
            opened.add(parent);
            dialog.close();
            await refresh();
        } catch (e) { form.querySelector("p")!.textContent = String(e); save.disabled = false; }
    });
    dialog.addEventListener("close", () => dialog.remove(), { once: true });
    document.body.append(dialog);
    dialog.showModal();
}
async function refresh() {
    const host = active;
    const token = ++generation;
    if (!host?.isConnected) return;
    const items = await records();
    if (token !== generation || host !== active || !host.isConnected) return;
    const root = host.querySelector<HTMLElement>(".mm-root");
    if (!root) return;
    const subjectNames = Array.from(host.parentElement?.querySelectorAll<HTMLElement>("sl-studiemateriaal-vak, sl-vak, [class*=vaknaam], [class*=vak-naam]") || [])
        .map(el => el.textContent?.trim() || "").filter(name => name && name.length < 80);
    const subjects = [...new Set([...subjectNames, ...items.filter(i => i.parent.startsWith("subject:")).map(i => i.parent.slice(8))])];
    function tree(parent: string, depth = 0): HTMLElement {
        const list = document.createElement("div");
        list.className = "mm-list";
        if (depth > 20) return list;
        for (const item of items.filter(i => i.parent === parent)) {
            const row = document.createElement("div"); row.className = "mm-row";
            const label = button((item.kind === "folder" ? (opened.has(item.id) ? "▾  📁 " : "▸  📁 ") : "") + item.name, () => {
                if (item.kind === "folder") { if (opened.has(item.id)) opened.delete(item.id); else opened.add(item.id); void refresh().catch(error); }
                else if (item.kind === "link" && item.url) window.open(item.url, "_blank", "noopener,noreferrer");
                else if (item.blob) {
                    const href = URL.createObjectURL(item.blob);
                    const a = document.createElement("a"); a.href = href; a.download = item.blob instanceof File ? item.blob.name : item.name; a.click();
                    window.setTimeout(() => URL.revokeObjectURL(href), 30000);
                }
            });
            label.className = "mm-label"; row.append(label);
            if (item.kind === "folder") row.append(button("+", () => void edit(item.id).catch(error)));
            else { const tag = document.createElement("span"); tag.className = "mm-tag"; tag.textContent = item.kind === "link" ? "WEBSITE" : (item.blob instanceof File ? item.blob.name.split(".").pop()?.toUpperCase() || "BESTAND" : "BESTAND"); row.append(tag); }
            row.append(button("Bewerken", () => void edit(parent, item).catch(error)));
            row.append(button("Verwijderen", () => {
                if (!window.confirm("Dit materiaal en eventuele inhoud verwijderen?")) return;
                const ids = new Set([item.id]);
                let previous = 0;
                while (previous !== ids.size) { previous = ids.size; items.forEach(i => { if (ids.has(i.parent)) ids.add(i.id); }); }
                void write([], [...ids]).then(refresh).catch(error);
            }));
            list.append(row);
            if (item.kind === "folder" && opened.has(item.id)) list.append(tree(item.id, depth + 1));
        }
        return list;
    }
    root.replaceChildren(tree("root"));
    for (const subject of subjects) {
        const parent = "subject:" + subject;
        const row = document.createElement("div"); row.className = "mm-row";
        row.append(button((opened.has(parent) ? "▾ " : "▸ ") + subject, () => { if (opened.has(parent)) opened.delete(parent); else opened.add(parent); void refresh().catch(error); }), button("+", () => void edit(parent).catch(error)));
        root.append(row);
        if (opened.has(parent)) root.append(tree(parent));
    }
}
export function customStudyMaterials() {
    const headings = Array.from(document.querySelectorAll<HTMLElement>("h1,h2,h3,h4,[role=heading],.titel,.title"));
    const heading = headings.find(el => el.textContent?.trim() === "Studiemateriaal" && el.getClientRects().length && el.getBoundingClientRect().width > 0);
    const panel = heading?.closest<HTMLElement>("sl-sidebar,sl-sidebar-page,sl-modal,dialog,[role=dialog],sl-studiemateriaal") || heading?.parentElement?.parentElement;
    if (!panel || !heading || panel === document.body || panel === document.documentElement) { active?.remove(); active = null; return; }
    if (active?.isConnected && panel.contains(active)) return;
    active?.remove();
    const host = document.createElement("section"); host.id = "mod-study-materials";
    const title = document.createElement("div"); title.className = "mm-row";
    const strong = document.createElement("strong"); strong.textContent = "Eigen studiemateriaal";
    title.append(strong, button("+ Toevoegen", () => void edit("root").catch(error)));
    const subject = button("+ Vakmap", () => {
        const name = window.prompt("Naam van het vak")?.trim();
        if (name) void edit("subject:" + name).catch(error);
    });
    title.append(subject);
    const root = document.createElement("div"); root.className = "mm-root";
    host.append(title, root); panel.append(host); active = host;
    if (!document.getElementById("mod-study-materials-style")) {
        const style = document.createElement("style"); style.id = "mod-study-materials-style";
        style.textContent = `
#mod-study-materials { padding:8px 0; border-top:1px solid var(--border-neutral-normal,#ddd); color:var(--fg-on-neutral-none); }
#mod-study-materials .mm-row { display:flex; align-items:center; gap:8px; padding:10px 12px; min-height:42px; background:var(--bg-neutral-weakest,transparent); }
#mod-study-materials .mm-row strong,#mod-study-materials .mm-label { flex:1; min-width:0; text-align:left; overflow-wrap:anywhere; }
#mod-study-materials button,#mod-material-editor button { font:inherit; border:0; border-radius:6px; padding:6px 8px; background:var(--bg-primary-weak, #e2f1fc); color:var(--action-primary-normal,#006bc9); cursor:pointer; }
#mod-study-materials .mm-label { background:transparent; }
#mod-study-materials button:hover,#mod-material-editor button:hover { filter:brightness(.9); }
#mod-study-materials .mm-list .mm-list { margin-left:16px; border-left:1px solid var(--border-neutral-normal,#ddd); }
#mod-study-materials .mm-tag { font-size:11px; border-radius:12px; padding:3px 7px; background:var(--bg-primary-weak,#e2f1fc); color:var(--action-primary-normal,#006bc9); }
#mod-material-editor { border:1px solid var(--border-neutral-normal,#ddd); border-radius:12px; padding:22px; width:min(440px,90vw); background:var(--bg-elevated-none,#fff); color:var(--fg-on-neutral-none,#172b3b); }
#mod-material-editor::backdrop { background:#0006; }
#mod-material-editor form,#mod-material-editor label { display:grid; gap:8px; }
#mod-material-editor form { gap:14px; }
#mod-material-editor label[hidden] { display:none; }
#mod-material-editor input,#mod-material-editor select { font:inherit; padding:8px; border:1px solid var(--border-neutral-normal,#ccc); border-radius:6px; background:var(--bg-neutral-none,#fff); color:inherit; min-width:0; }
#mod-material-editor .mm-actions { display:flex; justify-content:flex-end; gap:8px; }
`;
        document.head.append(style);
    }
    void refresh().catch(error);
}
