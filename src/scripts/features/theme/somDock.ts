import { get, set } from "../../save_version_management";
import { safeDataUrl } from "../../shorthand_functions";
import { getHighlightColor, getMenuColor } from "./themeManager";

let observer: MutationObserver | undefined;
let frame = 0;
let styleSignature = "";
let persistentBar: HTMLElement | undefined;
let hideTimer: ReturnType<typeof setTimeout> | undefined;
function revealDock() {
    clearTimeout(hideTimer);
    persistentBar?.classList.add("mod-dock-revealed");
}
function scheduleHide() {
    clearTimeout(hideTimer);
    hideTimer = setTimeout(() => {
        if (!persistentBar?.matches(":hover,:focus-within") && !dragged)
            persistentBar?.classList.remove("mod-dock-revealed");
    }, 350);
}
let dragged: HTMLElement | undefined;
function clearDrag() {
    dragged = undefined;
    document
        .querySelectorAll(".mod-dock-dragging,.mod-dock-drop-target")
        .forEach((node) => {
            node.classList.remove("mod-dock-dragging", "mod-dock-drop-target");
        });
}
const wired = new WeakSet<HTMLElement>();
const enabled = (key: string) => get(key) === true || get(key) === "true";
const number = (key: string, fallback: number, min: number, max: number) => {
    const value = parseFloat(get(key));
    return Number.isFinite(value)
        ? Math.min(max, Math.max(min, value))
        : fallback;
};
function key(item: HTMLElement) {
    return (
        item.querySelector(".item span")?.textContent?.trim() ||
        item.textContent?.trim() ||
        ""
    );
}
export function dockList(name: string): string[] {
    try {
        const value = JSON.parse(get(name) || "[]");
        return Array.isArray(value)
            ? value.filter((v) => typeof v === "string")
            : [];
    } catch {
        return [];
    }
}
function pinnedApps(): {
    id: string;
    name: string;
    url: string;
    icon?: string;
}[] {
    if (
        !enabled("dockApps") ||
        get("appsEnabled") === false ||
        get("appsEnabled") === "false"
    )
        return [];
    try {
        const raw = get("simpleApps");
        const apps = typeof raw === "string" ? JSON.parse(raw || "[]") : raw;
        return Array.isArray(apps)
            ? apps
                  .filter(
                      (a) =>
                          a?.pinned &&
                          typeof a.id === "string" &&
                          typeof a.name === "string" &&
                          typeof a.url === "string" &&
                          /^https?:\/\//i.test(a.url),
                  )
                  .slice(0, 8)
            : [];
    } catch {
        return [];
    }
}
function isNavigationBar(bar: HTMLElement) {
    const names = Array.from(
        bar.querySelectorAll<HTMLElement>("sl-tab-item"),
    ).map((item) => key(item).toLowerCase());
    return (
        names.includes("start") &&
        names.includes("rooster") &&
        names.includes("cijfers")
    );
}
function selectedSource() {
    return Array.from(document.querySelectorAll<HTMLElement>("sl-tab-bar"))
        .filter(isNavigationBar)
        .sort(
            (a, b) =>
                b.querySelectorAll("sl-tab-item").length -
                a.querySelectorAll("sl-tab-item").length,
        )[0];
}
function sync() {
    frame = 0;
    if (Number(get("layout")) !== 6) return;
    let order: string[] = [];
    try {
        const saved = JSON.parse(get("dockOrder") || "[]");
        if (Array.isArray(saved)) order = saved;
    } catch {}
    const bars = Array.from(
        document.querySelectorAll<HTMLElement>(
            "sl-header sl-tab-bar, sl-tab-bar:first-of-type",
        ),
    ).filter(isNavigationBar);
    document
        .querySelectorAll<HTMLElement>(".mod-dock-duplicate")
        .forEach((bar) => {
            if (!bars.includes(bar)) bar.classList.remove("mod-dock-duplicate");
        });
    const selected =
        bars
            .filter((bar) => {
                for (
                    let node = bar.parentElement;
                    node;
                    node = node.parentElement
                ) {
                    if (
                        getComputedStyle(node).display === "none" ||
                        getComputedStyle(node).visibility === "hidden"
                    )
                        return false;
                }
                return true;
            })
            .sort(
                (a, b) =>
                    b.querySelectorAll("sl-tab-item").length -
                    a.querySelectorAll("sl-tab-item").length,
            )[0] || bars[0];
    if (!selected) return;
    if (!persistentBar?.isConnected) {
        persistentBar = document.createElement("div");
        persistentBar.id = "mod-persistent-dock";
        persistentBar.className = "mod-dock-bar";
        document.body.append(persistentBar);
        persistentBar.addEventListener("pointerenter", revealDock);
        persistentBar.addEventListener("pointerleave", scheduleHide);
        persistentBar.addEventListener("focusin", revealDock);
        persistentBar.addEventListener("focusout", scheduleHide);
    }
    if (
        enabled("dockAutoHide") &&
        !document.getElementById("mod-dock-hover-zone")
    ) {
        const zone = document.createElement("div");
        zone.id = "mod-dock-hover-zone";
        zone.addEventListener("pointerenter", revealDock);
        zone.addEventListener("pointerleave", scheduleHide);
        document.body.append(zone);
    } else if (!enabled("dockAutoHide"))
        document.getElementById("mod-dock-hover-zone")?.remove();
    const header = document.querySelector<HTMLElement>(
        "sl-header:has(.menu-avatar)",
    );
    document.querySelectorAll(".mod-dock-header-source").forEach((node) => {
        if (node !== header) node.classList.remove("mod-dock-header-source");
    });
    const avatar = header?.querySelector<HTMLElement>(".menu-avatar");
    const controls =
        avatar?.closest<HTMLElement>("sl-header > div") ||
        header?.querySelector<HTMLElement>(":scope > div:first-of-type");
    let group = persistentBar.querySelector<HTMLElement>(
        ".mod-dock-header-controls",
    );
    if (header && controls && !controls.contains(selected)) {
        if (!group) {
            group = document.createElement("div");
            group.className = "mod-dock-header-controls";
            group.innerHTML =
                '<button type="button" class="mod-dock-menu" aria-label="Menu" title="Menu"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M4 6h16M4 12h16M4 18h16"/></svg></button><button type="button" class="mod-dock-profile" aria-label="Profiel" title="Profiel"></button>';
            persistentBar.prepend(group);
            group.addEventListener("click", (event) => {
                const button = (event.target as Element).closest("button");
                if (!button) return;
                revealDock();
                const nativeHeader = document.querySelector<HTMLElement>(
                    ".mod-dock-header-source",
                );
                const nativeControls = nativeHeader?.querySelector<HTMLElement>(
                    ".mod-dock-native-controls",
                );
                const nativeAvatar =
                    nativeHeader?.querySelector<HTMLElement>(".menu-avatar");
                if (button.classList.contains("mod-dock-profile")) {
                    (
                        nativeAvatar?.querySelector<HTMLElement>(
                            "button:not(.hamburger), hmy-avatar, .avatar",
                        ) || nativeAvatar
                    )?.click();
                } else {
                    const candidates = Array.from(
                        nativeControls?.querySelectorAll<HTMLElement>(
                            "button,[role=button],i",
                        ) || [],
                    );
                    const menu =
                        nativeHeader?.querySelector<HTMLElement>(
                            ".hamburger",
                        ) ||
                        candidates.find(
                            (node) =>
                                !nativeAvatar?.contains(node) &&
                                !node.contains(nativeAvatar || null),
                        );
                    menu?.click();
                }
            });
        }
        header.classList.add("mod-dock-header-source");
        controls.classList.add("mod-dock-native-controls");
        const profile = group.querySelector<HTMLElement>(".mod-dock-profile")!;
        const image = avatar?.querySelector<HTMLImageElement>("img");
        const initials = avatar?.textContent?.trim().slice(0, 2) || "•";
        const storedPicture = get("profilepic");
        const customPicture = typeof storedPicture === "string" && storedPicture ? safeDataUrl(storedPicture) : "";
        const source = customPicture || image?.src || "";
        const signature = source || initials;
        if (profile.dataset.avatar !== signature) {
            profile.dataset.avatar = signature;
            profile.textContent = initials;
            if (source) {
                const copy = document.createElement("img");
                copy.src = source;
                copy.alt = "";
                profile.replaceChildren(copy);
            }
        }
    } else {
        group?.remove();
        group = null;
        document
            .querySelectorAll(
                ".mod-dock-header-source,.mod-dock-native-controls",
            )
            .forEach((node) => {
                node.classList.remove(
                    "mod-dock-header-source",
                    "mod-dock-native-controls",
                );
            });
    }
    const sourceItems = Array.from(
        selected.querySelectorAll<HTMLElement>("sl-tab-item"),
    );
    const names = sourceItems.map(key);
    const existing = Array.from(
        persistentBar.querySelectorAll<HTMLElement>("sl-tab-item"),
    );
    if (JSON.stringify(existing.map(key)) !== JSON.stringify(names)) {
        existing.forEach((node) => {
            node.remove();
        });
        for (const source of sourceItems) {
            const clone = source.cloneNode(true) as HTMLElement;
            clone.removeAttribute("id");
            clone.querySelectorAll("[id]").forEach((node) => {
                node.removeAttribute("id");
            });
            clone.dataset.sourceName = key(source);
            clone.addEventListener("click", (event) => {
                event.preventDefault();
                const target = Array.from(
                    document.querySelectorAll<HTMLElement>(
                        "sl-tab-bar sl-tab-item",
                    ),
                ).find(
                    (node) =>
                        key(node) === clone.dataset.sourceName &&
                        node.closest("sl-tab-bar") === selectedSource(),
                );
                (
                    target?.querySelector<HTMLElement>("a,.item") || target
                )?.click();
            });
            persistentBar.append(clone);
        }
    }
    for (const bar of bars) {
        bar.classList.remove("mod-dock-bar");
        bar.classList.add("mod-dock-duplicate");
    }
    for (const bar of [persistentBar]) {
        bar.classList.remove("mod-dock-duplicate");
        if (!bar.isConnected) {
            bar.classList.remove("mod-dock-bar");
            bar.querySelectorAll(".mod-dock-app").forEach((node) => {
                node.remove();
            });
            delete bar.dataset.dockApps;
            continue;
        }
        const items = Array.from(
            bar.querySelectorAll<HTMLElement>("sl-tab-item"),
        );
        if (!items.length) continue;
        bar.classList.add("mod-dock-bar");
        const appsActive = document
            .getElementById("mod-simple-apps-launcher")
            ?.classList.contains("active");
        const activeSource = sourceItems.find((item) =>
            appsActive
                ? item.id === "mod-simple-apps-launcher"
                : item.id !== "mod-simple-apps-launcher" &&
                  (item.matches(".active,[aria-selected=true]") ||
                      !!item.querySelector(
                          ".active,[aria-selected=true],a[aria-current=page]",
                      ) ||
                      Array.from(item.querySelectorAll("a[href]")).some((a) => {
                          try {
                              return (
                                  new URL((a as HTMLAnchorElement).href)
                                      .pathname === location.pathname
                              );
                          } catch {
                              return false;
                          }
                      })),
        );
        const activeItem = items.find(
            (item) => key(item) === (activeSource ? key(activeSource) : ""),
        );
        for (const item of items)
            item.classList.toggle("mod-dock-current", item === activeItem);
        for (const item of items) {
            const source = sourceItems.find((node) => key(node) === key(item));
            if (!source) continue;
            const badge = source.querySelector(
                "hmy-badge,.badge,.notification-badge,.unread-count,[class*=badge]",
            );
            const value = badge?.textContent?.trim() || "";
            let copy = item.querySelector<HTMLElement>(".mod-dock-count");
            if (value && /^\d+\+?$/.test(value)) {
                if (!copy) {
                    copy = document.createElement("span");
                    copy.className = "mod-dock-count";
                    item.append(copy);
                }
                if (copy.textContent !== value) copy.textContent = value;
            } else copy?.remove();
        }
        const hidden = dockList("dockHidden");
        const apps = pinnedApps();
        const signature = JSON.stringify(apps);
        if (bar.dataset.dockApps !== signature) {
            bar.querySelectorAll(".mod-dock-app").forEach((node) => {
                node.remove();
            });
            bar.dataset.dockApps = signature;
            for (const app of apps) {
                const link = document.createElement("a");
                link.className = "mod-dock-app";
                link.href = app.url;
                link.target = "_blank";
                link.rel = "noopener noreferrer";
                link.title = app.name;
                link.setAttribute("aria-label", app.name);
                link.textContent = app.name.slice(0, 2).toUpperCase();
                const img = document.createElement("img");
                img.alt = "";
                img.draggable = false;
                img.src =
                    app.icon && /^https?:\/\//i.test(app.icon)
                        ? app.icon
                        : "https://www.google.com/s2/favicons?domain=" +
                          encodeURIComponent(new URL(app.url).hostname) +
                          "&sz=64";
                img.onload = () => {
                    link.replaceChildren(img);
                };
                link.append(img);
                bar.append(link);
            }
        }
        for (const item of items) {
            const name = key(item);
            const index = order.indexOf(name);
            item.style.order = String(
                index < 0 ? order.length + items.indexOf(item) : index,
            );
            if (name) item.dataset.dockLabel = name;
            item.classList.toggle(
                "mod-dock-hidden",
                hidden.includes(name) &&
                    items.some((other) => !hidden.includes(key(other))),
            );
            item.draggable = enabled("dockReorder");
            if (wired.has(item)) continue;
            wired.add(item);
            item.addEventListener("dragstart", (event) => {
                if (
                    !enabled("dockReorder") ||
                    Number(get("layout")) !== 6 ||
                    !event.dataTransfer
                )
                    return;
                clearDrag();
                dragged = item;
                event.dataTransfer.setData("text/plain", key(item));
                event.dataTransfer.effectAllowed = "move";
                const rect = item.getBoundingClientRect();
                const preview = document.createElement("div");
                preview.className = "mod-dock-drag-preview";
                preview.style.width = rect.width + "px";
                preview.style.height = rect.height + "px";
                const icon = item.querySelector(".item svg")?.cloneNode(true) as
                    | SVGElement
                    | undefined;
                if (icon) {
                    icon.removeAttribute("style");
                    preview.append(icon);
                } else preview.textContent = key(item).slice(0, 1);
                document.body.append(preview);
                event.dataTransfer.setDragImage(
                    preview,
                    rect.width / 2,
                    rect.height / 2,
                );
                requestAnimationFrame(() => {
                    preview.remove();
                    if (dragged === item)
                        item.classList.add("mod-dock-dragging");
                });
            });
            item.addEventListener("dragover", (event) => {
                if (
                    !dragged ||
                    dragged === item ||
                    dragged.parentElement !== item.parentElement
                )
                    return;
                event.preventDefault();
                if (event.dataTransfer) event.dataTransfer.dropEffect = "move";
                document
                    .querySelectorAll(".mod-dock-drop-target")
                    .forEach((node) => {
                        if (node !== item)
                            node.classList.remove("mod-dock-drop-target");
                    });
                item.classList.add("mod-dock-drop-target");
            });
            item.addEventListener("dragleave", (event) => {
                if (
                    event.relatedTarget instanceof Node &&
                    item.contains(event.relatedTarget)
                )
                    return;
                item.classList.remove("mod-dock-drop-target");
            });
            item.addEventListener("drop", (event) => {
                if (
                    !dragged ||
                    dragged === item ||
                    dragged.parentElement !== item.parentElement
                )
                    return;
                event.preventDefault();
                event.stopPropagation();
                const sorted = Array.from(
                    bar.querySelectorAll<HTMLElement>("sl-tab-item"),
                ).sort((a, b) => Number(a.style.order) - Number(b.style.order));
                const from = sorted.indexOf(dragged),
                    to = sorted.indexOf(item);
                clearDrag();
                if (from >= 0 && to >= 0) {
                    const before = new Map(
                        sorted.map((node) => [
                            node,
                            node.getBoundingClientRect(),
                        ]),
                    );
                    const moved = sorted.splice(from, 1)[0];
                    sorted.splice(to, 0, moved);
                    set("dockOrder", JSON.stringify(sorted.map(key)));
                    sync();
                    if (
                        !window.matchMedia("(prefers-reduced-motion: reduce)")
                            .matches
                    ) {
                        for (const node of sorted) {
                            const previous = before.get(node);
                            if (!previous) continue;
                            const next = node.getBoundingClientRect();
                            const x = previous.left - next.left;
                            if (x)
                                node.animate(
                                    [
                                        {
                                            transform:
                                                "translateX(" + x + "px)",
                                        },
                                        { transform: "none" },
                                    ],
                                    {
                                        duration: 260,
                                        easing: "cubic-bezier(.2,.8,.2,1)",
                                    },
                                );
                        }
                    }
                }
            });
            item.addEventListener("dragend", clearDrag);
        }
    }
    if (group && header?.classList.contains("mod-dock-header-source")) {
        const rect = group.getBoundingClientRect();
        header.style.setProperty("--dock-controls-left", rect.left + "px");
        document.documentElement.style.setProperty(
            "--dock-controls-left",
            rect.left + "px",
        );
    }
}
window.addEventListener("resize", () => {
    if (Number(get("layout")) === 6 && !frame)
        frame = requestAnimationFrame(sync);
});

export function somDock() {
    const signature = JSON.stringify(
        [
            "layout",
            "dockSize",
            "dockOpacity",
            "dockLabels",
            "dockFull",
            "dockAutoHide",
            "dockGlass",
            "primarycolor",
            "secondarycolor",
            "theme",
        ].map((name) => get(name)),
    );
    if (
        Number(get("layout")) === 6 &&
        signature === styleSignature &&
        document.getElementById("mod-dock-style")
    ) {
        if (!frame) frame = requestAnimationFrame(sync);
        return;
    }
    styleSignature = signature;
    observer?.disconnect();
    cancelAnimationFrame(frame);
    frame = 0;
    document.getElementById("mod-dock-style")?.remove();
    document.documentElement.classList.toggle(
        "mod-dock",
        Number(get("layout")) === 6,
    );
    if (Number(get("layout")) !== 6) {
        clearTimeout(hideTimer);
        document.getElementById("mod-dock-hover-zone")?.remove();
        document
            .querySelectorAll(
                ".mod-dock-header-source,.mod-dock-native-controls",
            )
            .forEach((node) => {
                node.classList.remove(
                    "mod-dock-header-source",
                    "mod-dock-native-controls",
                );
            });
        persistentBar?.remove();
        persistentBar = undefined;
        for (const bar of document.querySelectorAll(
            ".mod-dock-bar, .mod-dock-duplicate",
        )) {
            bar.classList.remove("mod-dock-bar", "mod-dock-duplicate");
            bar.querySelectorAll(".mod-dock-app").forEach((node) => {
                node.remove();
            });
            delete (bar as HTMLElement).dataset.dockApps;
            for (const item of bar.querySelectorAll<HTMLElement>(
                "sl-tab-item",
            )) {
                item.style.removeProperty("order");
                item.classList.remove("mod-dock-hidden");
                item.removeAttribute("draggable");
                delete item.dataset.dockLabel;
            }
        }
        return;
    }
    const size = number("dockSize", 48, 36, 64);
    const opacity = number("dockOpacity", 95, 40, 100);
    const labels = enabled("dockLabels");
    const full = enabled("dockFull");
    const hide = enabled("dockAutoHide");
    const glass = get("dockGlass") !== false && get("dockGlass") !== "false";
    const primary = /^#[0-9a-f]{3}([0-9a-f]{3})?$/i.test(get("primarycolor"))
        ? get("primarycolor")
        : "#0067c2";
    const secondary = /^#[0-9a-f]{3}([0-9a-f]{3})?$/i.test(
        get("secondarycolor"),
    )
        ? get("secondarycolor")
        : "#e69b22";
    const height = size + (labels ? 38 : 24);
    const style = document.createElement("style");
    style.id = "mod-dock-style";
    style.textContent = `
        html.mod-dock { --dock-surface:${primary}; --dock-ink:${getMenuColor()}; --dock-hover:${getHighlightColor()}; --dock-accent:${secondary}; --safe-area-inset-bottom: ${hide ? 12 : height + 12}px !important; --min-content-vh:calc(100vh - var(--safe-area-inset-top) - var(--safe-area-inset-bottom)) !important; }
        html.mod-dock body { padding-bottom:var(--safe-area-inset-bottom); }
        html.mod-dock sl-header { overflow:visible !important; }
        html.mod-dock:has(.mod-dock-header-source) { --safe-area-inset-top:0px !important; }
        html.mod-dock .mod-dock-header-source:has(.mod-dock-native-controls) { position:fixed!important;left:0!important;right:0!important;height:0!important;min-height:0!important;padding:0!important;margin:0!important;border:0!important;background:transparent!important;box-shadow:none!important;overflow:visible!important; }
        html.mod-dock:has(.mod-dock-header-source) :is(.headers-container,sl-studiewijzer-weken-header,sl-dagen-header) { top:0!important; }
        html.mod-dock .mod-dock-header-controls {order:-9999;flex:0 0 auto;display:flex;align-items:center;gap:8px;height:100%;padding:0 12px 0 2px;margin-right:6px;border-right:1px solid color-mix(in srgb,var(--dock-ink) 35%,transparent)}
        html.mod-dock .mod-dock-header-controls button {width:${Math.round(size * 0.72)}px;height:${Math.round(size * 0.72)}px;display:grid;place-items:center;border:0;border-radius:10px;background:transparent;color:var(--dock-ink);cursor:pointer;transition:transform .2s,background .2s}
        html.mod-dock .mod-dock-header-controls button:hover {transform:translateY(-5px);background:var(--dock-hover)}
        html.mod-dock .mod-dock-header-controls svg {width:22px;height:22px}
        html.mod-dock .mod-dock-header-controls .mod-dock-menu:hover svg {transform:scale(1.08)}
        html.mod-dock .mod-dock-header-controls svg {transition:transform .2s}
        html.mod-dock .mod-dock-header-controls .mod-dock-profile {border-radius:50%;background:var(--dock-ink);color:var(--dock-surface);overflow:hidden;font-weight:600;box-shadow:0 0 0 2px color-mix(in srgb,var(--dock-ink) 35%,transparent);padding:0}
        html.mod-dock .mod-dock-profile img {width:100%;height:100%;object-fit:cover}
        html.mod-dock .mod-dock-header-source .mod-dock-native-controls {position:fixed!important;top:auto!important;left:var(--dock-controls-left)!important;bottom:${height + 12}px!important;opacity:0!important;pointer-events:none!important;height:1px!important;overflow:visible!important}
        html.mod-dock:has(.mod-dock-header-source) hmy-popup:has(sl-leerling-menu-acties) {position:fixed!important;top:auto!important;bottom:${height + 20}px!important;left:var(--dock-controls-left,20px)!important;right:auto!important;z-index:100!important}
        html.mod-dock:has(hmy-popup sl-leerling-menu-acties) .mod-dock-bar{transform:translateX(-50%)!important}
        html.mod-dock .mod-dock-duplicate { display:none !important; }
        html.mod-dock .mod-dock-bar {
            position:fixed !important; top:auto !important; bottom:${full ? 0 : 10}px !important;
            left:50% !important; right:auto !important; transform:translateX(-50%);
            width:${full ? "100%" : "max-content"} !important; max-width:calc(100vw - ${full ? 0 : 20}px);
            height:${height}px !important; box-sizing:border-box; display:flex !important;
            align-items:center; justify-content:center; gap:4px; padding:8px 12px;
            border:1px solid color-mix(in srgb,var(--dock-ink) 24%,transparent); border-radius:${full ? "0" : "20px"};
            background:color-mix(in srgb,var(--dock-surface) ${opacity}%,transparent) !important;
            backdrop-filter:${glass ? "blur(18px) saturate(1.3)" : "none"};
            box-shadow:0 6px 28px #0002; overflow:visible !important; z-index:40 !important;
            color:var(--dock-ink) !important; --action-neutral-normal:var(--dock-ink); --action-primary-normal:var(--dock-ink); transition:transform .28s cubic-bezier(.2,.8,.2,1), background .2s;
        }
        html.mod-dock .mod-dock-bar sl-tab-item { position:relative !important; display:block !important; flex:0 1 ${size + 12}px; width:${size + 12}px !important; min-width:0; height:100% !important; }
        html.mod-dock .mod-dock-bar sl-tab-item .item { position:relative; display:flex !important; flex-direction:column; justify-content:center; align-items:center; gap:3px; height:100% !important; padding:4px !important; box-sizing:border-box; border-radius:12px; transition:transform .22s cubic-bezier(.2,.8,.2,1),background .2s; }
        html.mod-dock .mod-dock-bar .item:hover,html.mod-dock .mod-dock-bar .item:focus-visible { transform:translateY(-8px) scale(1.12); background:var(--dock-hover); }
        html.mod-dock .mod-dock-bar .item:active { transform:translateY(-3px) scale(.93); }
        html.mod-dock .mod-dock-bar .item i { padding:0 !important; margin:0 !important; height:${Math.round(size * 0.55)}px !important; width:${Math.round(size * 0.55)}px !important; }
        html.mod-dock .mod-dock-bar .item { color:var(--dock-ink) !important; }
        html.mod-dock .mod-dock-bar .item i,html.mod-dock .mod-dock-bar .item svg { fill:var(--dock-ink) !important; color:var(--dock-ink) !important; }
        html.mod-dock .mod-dock-bar .item svg { width:100%; height:100%; }
        html.mod-dock .mod-dock-bar .item > span { display:${labels ? "block" : "none"} !important; font-size:11px; max-width:100%; overflow:hidden; text-overflow:ellipsis; white-space:nowrap; }
        html.mod-dock .mod-dock-bar .active-border,html.mod-dock .mod-dock-bar .active-border-top,html.mod-dock .mod-dock-bar .active-border-bottom { display:none !important; }
        html.mod-dock .mod-dock-bar sl-tab-item.mod-dock-current::after { content:""; position:absolute; bottom:2px; left:35%; width:30%; height:3px; border-radius:3px; background:var(--dock-accent); pointer-events:none; }
        html.mod-dock .mod-dock-bar sl-tab-item[data-dock-label]::before { content:attr(data-dock-label); position:absolute; bottom:calc(100% + 12px); left:50%; transform:translate(-50%,5px); opacity:0; pointer-events:none; padding:6px 10px; white-space:nowrap; border-radius:6px; background:var(--dock-surface); color:var(--dock-ink); box-shadow:0 3px 14px #0002; font-size:12px; transition:opacity .15s,transform .15s; }
        html.mod-dock .mod-dock-bar sl-tab-item:hover::before,html.mod-dock .mod-dock-bar sl-tab-item:focus-within::before { opacity:1; transform:translate(-50%,0); }
        ${hide ? `html.mod-dock #mod-dock-hover-zone{position:fixed;bottom:0;left:0;right:0;height:12px;z-index:39;} html.mod-dock #mod-dock-hover-zone::after{content:'';position:absolute;bottom:0;left:50%;transform:translateX(-50%);width:${full ? "100%" : "min(160px,40vw)"};height:5px;border-radius:5px 5px 0 0;background:var(--dock-surface);box-shadow:0 -1px 8px color-mix(in srgb,var(--dock-surface) 40%,transparent);transition:opacity .2s,height .2s;pointer-events:none;} html.mod-dock #mod-dock-hover-zone:hover::after{height:8px;} html.mod-dock:has(.mod-dock-revealed) #mod-dock-hover-zone::after{opacity:0;} html.mod-dock .mod-dock-bar:not(.mod-dock-revealed):not(:focus-within){transform:translate(-50%,calc(100% + 12px));}` : ""}
        html.mod-dock .mod-dock-bar,html.mod-dock .mod-dock-bar * { user-select:none !important; -webkit-user-select:none !important; }
        html.mod-dock .mod-dock-bar sl-tab-item[draggable="true"] { cursor:grab; }
        html.mod-dock .mod-dock-bar .mod-dock-dragging { opacity:.35; }
        html.mod-dock .mod-dock-bar .mod-dock-drop-target .item { transform:perspective(400px) translateY(-9px) scale(1.13) rotateX(10deg); background:var(--dock-hover); box-shadow:0 7px 16px #0003; }
        html.mod-dock .mod-dock-bar .mod-dock-dragging::before,html.mod-dock .mod-dock-bar .mod-dock-drop-target::before { opacity:0 !important; }
        .mod-dock-drag-preview { position:fixed;left:-1000px;top:0;display:grid;place-items:center;box-sizing:border-box;border-radius:12px;background:var(--dock-hover);color:var(--dock-ink);box-shadow:0 8px 18px #0004;transform:scale(1.08) rotate(-5deg);pointer-events:none;user-select:none; }
        .mod-dock-drag-preview svg { width:28px;height:28px;fill:var(--dock-ink) !important; }
        html.mod-dock .mod-dock-bar [data-source-name="Apps"] { display:block !important; color:var(--dock-ink) !important; --mod-app-nav-highlight:var(--dock-ink) !important; }
        html.mod-dock .mod-dock-bar [data-source-name="Apps"] .item { display:flex !important; flex-direction:column !important; align-items:center !important; justify-content:center !important; gap:3px !important; padding:4px !important; width:100% !important; }
        html.mod-dock .mod-dock-bar [data-source-name="Apps"] .mod-app-nav-icon { width:${Math.round(size * 0.55)}px !important; height:${Math.round(size * 0.55)}px !important; margin:0 !important; }
        html.mod-dock .mod-dock-bar [data-source-name="Apps"] .mod-app-nav-icon svg { width:100% !important; height:100% !important; }
        html.mod-dock .mod-dock-bar [data-source-name="Apps"] .mod-app-nav-label { display:${labels ? "block" : "none"} !important; font-size:11px !important; font-weight:inherit !important; margin:0 !important; }
        html.mod-dock .mod-dock-count { position:absolute;top:2px;right:5px;min-width:16px;height:16px;padding:0 3px;border-radius:10px;background:var(--dock-accent);color:#fff;font-size:10px;display:grid;place-items:center;pointer-events:none;z-index:3; }
        html.mod-dock .mod-dock-bar sl-tab-item.mod-dock-hidden { display:none !important; }
        html.mod-dock .mod-dock-app { order:9999; flex:0 1 36px; min-width:24px; height:36px; display:grid; place-items:center; border-radius:9px; background:var(--bg-primary-weakest,#e5f3ff); color:var(--dock-ink); font-size:12px; font-weight:700; text-decoration:none; transition:transform .2s; }
        html.mod-dock .mod-dock-app img { width:24px;height:24px;object-fit:contain;border-radius:4px; }
        html.mod-dock .mod-dock-app:hover { transform:translateY(-7px); }
        @media(max-width:600px){html.mod-dock .mod-dock-bar{gap:0;padding:5px;max-width:100vw;}html.mod-dock .mod-dock-bar sl-tab-item{flex:1 1 0;min-width:28px;}html.mod-dock .mod-dock-bar .item:hover{transform:none;}}
        @media(prefers-reduced-motion:reduce){html.mod-dock .mod-dock-bar,html.mod-dock .mod-dock-bar *{transition:none !important;animation:none !important;}}
    `;
    document.head.append(style);
    sync();
    observer = new MutationObserver((records) => {
        if (
            records.some(
                (record) =>
                    record.type === "childList" ||
                    record.type === "characterData" ||
                    (record.target instanceof Element &&
                        record.target.closest("sl-tab-item") &&
                        !record.target.classList.contains("mod-dock-current")),
            )
        ) {
            if (!frame) frame = requestAnimationFrame(sync);
        }
    });
    observer.observe(document.head, { childList: true, subtree: true });
    observer.observe(document.body, {
        childList: true,
        subtree: true,
        characterData: true,
        attributes: true,
        attributeFilter: ["aria-selected", "class"],
    });
}
