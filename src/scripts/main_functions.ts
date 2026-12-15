// MAIN FUNCTIONS
import {
    browserSettings,
    congratulations,
    consoleMessage,
    easterEggs,
    newYearCountdown,
    registerRecapTrigger,
    updateCheck,
} from "./features/extras";
import {
    editGrades,
    gradeChartTab,
    gradeReveal,
    insertGradeDownloadButton,
    subjectGradesPage,
                         gradeChartTab,
} from "./features/grades";
import { isRecapping, somtodayRecap } from "./features/recap";
import {
    checkNewUser,
    insertModSettingLink,
    openModSettingsDirectly,
    registerReloadCallback,
} from "./features/settings";
import {
    initTheme,
    setBackground,
    style,
    updateCssVariables,
} from "./features/theme";
import { christmasTheme } from "./features/theme/christmas";
import { winterTheme } from "./features/theme/winter";
import {
    modLogo,
    profilePicture,
    rosterSimplify,
    simpleApps,
    teacherNicknames,
    topMenu,
    userName,
} from "./features/ui";
import { absenceStatistics } from "./features/ui/absenceStatistics";
import { communityChangelog } from "./features/ui/communityChangelog";
import { communityIdeas } from "./features/ui/communityIdeas";
import { customStudyMaterials } from "./features/ui/customStudyMaterials";
import { homeWidgetPosition } from "./features/ui/homeWidgetPosition";
import { localPlanning } from "./features/ui/localPlanning";
import { planningColors } from "./features/ui/planningColors";
import { schoolDayCountdown } from "./features/ui/schoolDayCountdown";
import { somTools } from "./features/ui/somTools";
import { stickyNotes } from "./features/ui/stickyNotes";
import { errorPage } from "./minigame";
import { get, platform, version } from "./save_version_management";
import { cn, execute, id, n, tn, tryRemove } from "./shorthand_functions";

const glassScope = "sl-root, sl-header, sl-app, #mod-setting-panel";
const glassExcluded =
    ".cijfer, .weging, svg, i, input, textarea, select, [contenteditable], #legacy-game, #mod-som2048, #mod-grade-summary";
const glassInteractive =
    "button, [role=button], [role=tab], [role=menuitem], [role=option], summary";
const glassHeadings =
    "h1, h2, h3, h4, .titel, .title, .text-content-large-semi, .text-content-medium-semi";
let glassObserver: MutationObserver | undefined;
let glassFrame = 0;
const glassPending = new Set<Node>();

// Tags every element that directly holds visible text with data-mod-glass. Elements without
// a background of their own get "sheen": only those can take the moving shine, which needs
// background-clip: text and would otherwise hide button and card backgrounds.
function markGlassText(root: Node) {
    const parents = new Set<Element>();
    const add = (node: Node) => {
        if (node.parentElement && node.nodeValue?.trim())
            parents.add(node.parentElement);
    };
    if (root.nodeType === Node.TEXT_NODE) add(root);
    const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
    for (let node = walker.nextNode(); node; node = walker.nextNode())
        add(node);
    for (const el of parents) {
        if (
            el.hasAttribute("data-mod-glass") ||
            !el.closest(glassScope) ||
            el.closest(glassExcluded)
        )
            continue;
        const style = getComputedStyle(el);
        const plain =
            style.backgroundImage === "none" &&
            (style.backgroundColor === "transparent" ||
                style.backgroundColor === "rgba(0, 0, 0, 0)") &&
            !el.matches(glassInteractive);
        el.setAttribute("data-mod-glass", plain ? "sheen" : "");
    }
}

type GlassFilterOptions = {
    edge: number;
    rim: number;
    body: number;
    frost: number;
    light: number;
    shadow: number;
};

// An SVG filter that turns solid text into glass. The rim is the part of each letter near its
// edge (the letter minus a blurred copy of itself), so it works at any font size. Inside the
// rim the letter is see-through and frosted. A white highlight sits on the top-left edges,
// a fainter one on the bottom-right, and a very soft shadow lifts the letter off the page.
function glassFilter(id: string, o: GlassFilterOptions) {
    const light = (azimuth: number, slope: number, name: string) => `
        <feSpecularLighting in="bump" surfaceScale="2.5" specularConstant="1" specularExponent="22" lighting-color="#fff" result="${name}Raw">
            <feDistantLight azimuth="${azimuth}" elevation="40"/>
        </feSpecularLighting>
        <feComposite in="${name}Raw" in2="SourceAlpha" operator="in" result="${name}In"/>
        <feComponentTransfer in="${name}In" result="${name}"><feFuncA type="linear" slope="${slope}"/></feComponentTransfer>`;
    return `<filter id="${id}" x="-4%" y="-25%" width="108%" height="160%" color-interpolation-filters="sRGB">
        <feGaussianBlur in="SourceAlpha" stdDeviation="${o.edge}" result="core"/>
        <feComposite in="SourceAlpha" in2="core" operator="out" result="rimMask"/>
        <feComposite in="SourceGraphic" in2="rimMask" operator="in" result="rimRaw"/>
        <feComponentTransfer in="rimRaw" result="rim"><feFuncA type="linear" slope="${o.rim}"/></feComponentTransfer>
        <feComponentTransfer in="SourceGraphic" result="body"><feFuncA type="linear" slope="${o.body}"/></feComponentTransfer>
        <feFlood flood-color="#fff" flood-opacity="${o.frost}"/>
        <feComposite in2="SourceAlpha" operator="in" result="frost"/>
        <feGaussianBlur in="SourceAlpha" stdDeviation="${o.edge}" result="bump"/>
        ${light(235, o.light, "highlight")}
        ${light(55, o.light * 0.45, "glow")}
        <feGaussianBlur in="SourceAlpha" stdDeviation="${o.edge * 1.2}" result="shadowBlur"/>
        <feOffset in="shadowBlur" dy="${o.edge}" result="shadowOffset"/>
        <feComposite in="shadowOffset" in2="SourceAlpha" operator="out" result="shadowOut"/>
        <feFlood flood-color="#0a1830" flood-opacity="${o.shadow}"/>
        <feComposite in2="shadowOut" operator="in" result="shadow"/>
        <feMerge>
            <feMergeNode in="shadow"/><feMergeNode in="body"/><feMergeNode in="frost"/>
            <feMergeNode in="rim"/><feMergeNode in="glow"/><feMergeNode in="highlight"/>
        </feMerge>
    </filter>`;
}

function glassFilters() {
    const wrapper = document.createElement("div");
    wrapper.innerHTML = `<svg id="mod-glass-text-filters" width="0" height="0" aria-hidden="true" focusable="false" style="position:absolute;width:0;height:0;overflow:hidden">
        ${glassFilter("mod-glass-filter", { edge: 0.55, rim: 2.2, body: 0.55, frost: 0.16, light: 0.55, shadow: 0.08 })}
        ${glassFilter("mod-glass-filter-large", { edge: 1.3, rim: 2.4, body: 0.32, frost: 0.22, light: 0.8, shadow: 0.12 })}
    </svg>`;
    return wrapper.firstElementChild as SVGSVGElement;
}

function glassText() {
    const value = get("glassTextEnabled");
    const enabled =
        value === true || value === "true" || value === 1 || value === "1";
    const root = document.documentElement;
    root.classList.toggle("mod-glass-text", enabled);
    if (!enabled) {
        glassObserver?.disconnect();
        glassObserver = undefined;
        cancelAnimationFrame(glassFrame);
        glassFrame = 0;
        glassPending.clear();
        for (const el of document.querySelectorAll("[data-mod-glass]"))
            el.removeAttribute("data-mod-glass");
        document.getElementById("mod-glass-text-style")?.remove();
        document.getElementById("mod-glass-text-filters")?.remove();
        return;
    }
    if (!document.getElementById("mod-glass-text-filters"))
        (document.body ?? root).append(glassFilters());
    if (!glassObserver) {
        glassObserver = new MutationObserver((records) => {
            for (const record of records) {
                if (record.type === "characterData")
                    glassPending.add(record.target);
                else
                    for (const node of record.addedNodes)
                        glassPending.add(node);
            }
            if (glassFrame) return;
            glassFrame = requestAnimationFrame(() => {
                glassFrame = 0;
                const nodes = [...glassPending];
                glassPending.clear();
                for (const node of nodes)
                    if (node.isConnected) markGlassText(node);
            });
        });
        glassObserver.observe(root, {
            childList: true,
            subtree: true,
            characterData: true,
        });
        markGlassText(root);
    }
    if (document.getElementById("mod-glass-text-style")) return;
    const sheet = document.createElement("style");
    sheet.id = "mod-glass-text-style";
    const text = "html.mod-glass-text [data-mod-glass]";
    const sheen = 'html.mod-glass-text [data-mod-glass="sheen"]';
    // Text without its own background is drawn solid (text colour with a white-blue shine
    // on top) and then turned into glass by the SVG filters from glassFilters(). Text on
    // buttons, tabs and cards cannot take a filter without the filter also hitting the
    // background, so it only becomes bold and slightly see-through.
    sheet.textContent = `
        @media (forced-colors: none) {
            @supports (background-clip: text) and (color: color-mix(in srgb, black, white)) {
                @keyframes mod-glass-sheen {
                    0% { background-position: 100% 0, 0 0; }
                    40%, 100% { background-position: 0% 0, 0 0; }
                }
                ${text} {
                    font-weight: 700 !important;
                    -webkit-text-fill-color: color-mix(in srgb, currentColor 78%, transparent) !important;
                    -webkit-text-stroke: 0 currentColor !important;
                    text-shadow: none !important;
                }
                ${sheen} {
                    -webkit-text-fill-color: transparent !important;
                    background-image:
                        linear-gradient(110deg, transparent 40%, rgb(235 244 255 / .45) 47%, rgb(175 210 255 / .4) 50%, rgb(235 244 255 / .45) 53%, transparent 60%),
                        linear-gradient(currentColor, currentColor) !important;
                    background-size: 250vw 100vh, 100% 100% !important;
                    background-attachment: fixed, scroll !important;
                    background-repeat: no-repeat !important;
                    background-clip: text !important;
                    -webkit-background-clip: text !important;
                    filter: url(#mod-glass-filter) !important;
                    animation: mod-glass-sheen 9s ease-in-out infinite;
                }
                html.mod-glass-text :is(${glassHeadings})[data-mod-glass="sheen"] {
                    filter: url(#mod-glass-filter-large) !important;
                }
                html.mod-glass-text [data-mod-glass] :is(${glassExcluded}), html.mod-glass-text [data-mod-glass] :is(${glassExcluded}) * {
                    -webkit-text-fill-color: currentColor !important;
                }
                @media (prefers-reduced-motion: reduce) {
                    ${sheen} {
                        animation: none;
                        background-position: 50% 0, 0 0;
                    }
                }
                @media (prefers-reduced-transparency: reduce) {
                    html.mod-glass-text [data-mod-glass][data-mod-glass][data-mod-glass] {
                        -webkit-text-fill-color: currentColor !important;
                        background-image: none !important;
                        filter: none !important;
                    }
                }
            }
        }
    `;
    document.head.append(sheet);
}
window.addEventListener("somtoday-mod-glass-text-changed", glassText);

let christmasTimer: number | undefined;

function christmasBookmark() {
    const root = document.querySelector("sl-root");
    const heading =
        root &&
        Array.from(root.querySelectorAll<HTMLElement>("*")).find(
            (el) =>
                el.children.length === 0 &&
                el.textContent?.trim() === "Nieuwsberichten" &&
                el.getClientRects().length > 0,
        );
    const now = new Date();
    const parts = new Intl.DateTimeFormat("en-GB", {
        timeZone: "Europe/Amsterdam",
        year: "numeric",
        month: "numeric",
        day: "numeric",
    }).formatToParts(now);
    const part = (type: string) =>
        Number(parts.find((p) => p.type === type)?.value);
    const month = part("month");
    const day = part("day");
    const existing = document.getElementById("mod-christmas-bookmark");
    if (
        !heading ||
        document.documentElement.classList.contains("mod-apps-open") ||
        part("year") !== 2026 ||
        (month !== 12 && !(month === 11 && day >= 25)) ||
        (month === 12 && day > 26)
    ) {
        existing?.remove();
        if (christmasTimer !== undefined) window.clearInterval(christmasTimer);
        christmasTimer = undefined;
        return;
    }
    const { top, left, width } = homeWidgetPosition();
    if (existing) {
        existing.style.top = `${top}px`;
        existing.style.left = `${left}px`;
        existing.style.maxWidth = `${width}px`;
        return;
    }
    if (!document.getElementById("mod-christmas-bookmark-style")) {
        const style = document.createElement("style");
        style.id = "mod-christmas-bookmark-style";
        style.textContent = `
            #mod-christmas-bookmark { position:fixed;left:0;top:80px;z-index:20;display:flex;align-items:center;width:fit-content;max-width:100vw;margin:0;border-radius:0 10px 10px 0;background:var(--bg-primary-weakest,#e2f1fc);color:var(--fg-on-neutral-none,#123654);box-shadow:0 0 0 1px var(--border-neutral-normal,#d0d9e3);overflow:hidden; }
            :root.mod-apps-open #mod-christmas-bookmark { display:none!important; }
            #mod-christmas-bookmark button { border:0;background:var(--bg-elevated-none,#fff);color:#006bc9;font:inherit;font-size:17px;width:56px;height:56px;padding:0;display:grid;place-items:center;cursor:pointer;align-self:stretch;transition:background .2s;flex-shrink:0; }
            #mod-christmas-bookmark button:hover { background:var(--bg-primary-weakest,#e2f1fc); }
            #mod-christmas-bookmark button { overflow:hidden; }
            #mod-christmas-bookmark button svg { transform-origin:center; }
            #mod-christmas-bookmark button:hover svg { animation:christmas-hat-wiggle .55s ease-in-out; }
            @keyframes christmas-hat-wiggle { 0%,100% { transform:rotate(0); } 25% { transform:rotate(-10deg) scale(.96); } 65% { transform:rotate(9deg) scale(.96); } }
            #mod-christmas-bookmark.expanded .christmas-slide { cursor:pointer; }
            #mod-christmas-bookmark button:focus-visible { outline:2px solid #006bc9;outline-offset:-3px; }
            #mod-christmas-bookmark .christmas-slide { display:grid;grid-template-columns:0fr;opacity:0;transition:grid-template-columns .35s ease,opacity .25s ease;min-width:0; }
            #mod-christmas-bookmark.expanded .christmas-slide { grid-template-columns:1fr;opacity:1; }
            #mod-christmas-bookmark .christmas-inner { overflow:hidden;min-width:0;white-space:nowrap; }
            #mod-christmas-bookmark .christmas-content { padding:8px 18px;line-height:19px; }
            #mod-christmas-bookmark .christmas-label { font-size:12px;color:inherit;font-weight:600; }
            #mod-christmas-bookmark .christmas-value { font-size:16px;font-weight:700;font-variant-numeric:tabular-nums; }
            #mod-christmas-bookmark.celebrating .christmas-label { display:none; }
            #mod-christmas-bookmark.celebrating .christmas-value { color:#b6323d;background:linear-gradient(100deg,#b6323d,#23754b,#b6323d);background-size:200% 100%;background-clip:text;-webkit-background-clip:text;-webkit-text-fill-color:transparent;animation:christmas-greeting 3s ease-in-out infinite; }
            @keyframes christmas-greeting { 0%,100% { background-position:0% 50%; } 50% { background-position:100% 50%; } }
            @media(prefers-reduced-motion:reduce) { #mod-christmas-bookmark * { transition:none!important;animation:none!important; } }
        `;
        document.head.append(style);
    }
    const bookmark = document.createElement("div");
    bookmark.id = "mod-christmas-bookmark";
    bookmark.style.top = `${top}px`;
    bookmark.style.left = `${left}px`;
    bookmark.style.maxWidth = `${width}px`;
    bookmark.innerHTML =
        '<button type="button" aria-label="Kerstcountdown" aria-expanded="false" aria-controls="mod-christmas-slide"><svg width="40" height="40" viewBox="0 0 32 32" aria-hidden="true"><path d="M5 23C6 14 10.5 6 17.5 5c5.5-.8 9.5 3.5 10.5 10.5l-3 .8c-.8-3.8-2.4-5.8-4.4-5.6 1.6 3.6 2.4 7.6 2.4 12.3z" fill="#e53945" stroke="#ad2433" stroke-width=".7" stroke-linejoin="round"/><path d="M20.6 10.7c1.6 3.6 2.4 7.6 2.4 12.3h-3c0-4.6-.4-8.4.6-12.3z" fill="#c92d3a"/><circle cx="27" cy="17" r="3.4" fill="#fff" stroke="#c6d6e5" stroke-width=".7"/><rect x="3" y="21.5" width="22" height="6" rx="3" fill="#fff" stroke="#c6d6e5" stroke-width=".7"/></svg></button><div class="christmas-slide" id="mod-christmas-slide" aria-hidden="true"><div class="christmas-inner"><div class="christmas-content"><div class="christmas-label">Aftellen tot kerst</div><div class="christmas-value"></div></div></div></div>';
    const button = bookmark.querySelector("button") as HTMLElement;
    const slide = bookmark.querySelector(".christmas-slide") as HTMLElement;
    const value = bookmark.querySelector(".christmas-value") as HTMLElement;
    button.addEventListener("click", () => {
        const open = bookmark.classList.toggle("expanded");
        button.setAttribute("aria-expanded", String(open));
        slide.setAttribute("aria-hidden", String(!open));
    });
    slide.addEventListener("click", () => {
        if (bookmark.classList.contains("expanded")) button.click();
    });
    document.body.append(bookmark);
    const target = Date.UTC(part("year"), 11, 24, 23);
    const tick = () => {
        if (!bookmark.isConnected || Date.now() >= target + 2 * 86400000) {
            bookmark.remove();
            if (christmasTimer !== undefined)
                window.clearInterval(christmasTimer);
            christmasTimer = undefined;
            return;
        }
        const remaining = Math.max(0, Math.ceil((target - Date.now()) / 1000));
        const pad = (n: number) => String(n).padStart(2, "0");
        if (remaining === 0 && !bookmark.classList.contains("celebrating")) {
            bookmark.classList.add("celebrating", "expanded");
            button.setAttribute("aria-expanded", "true");
            slide.setAttribute("aria-hidden", "false");
        }
        const text =
            remaining === 0
                ? "Vrolijk kerstfeest! ✨"
                : `${Math.floor(remaining / 86400)}d · ${pad(Math.floor(remaining / 3600) % 24)}u · ${pad(Math.floor(remaining / 60) % 60)}m · ${pad(remaining % 60)}s`;
        if (value.textContent !== text) value.textContent = text;
    };
    tick();
    if (christmasTimer !== undefined) window.clearInterval(christmasTimer);
    christmasTimer = window.setInterval(tick, 1000);
}

window.addEventListener("resize", () => {
    if (document.getElementById("mod-christmas-bookmark")) christmasBookmark();
});

export function modInit() {
    // Make sure to have only one instance of Somtoday Mod CE active at a time
    if (id("somtoday-mod-ce-active")) {
        setTimeout(
            console.warn.bind(
                console,
                "SOMTODAY MOD:\nMultiple instances of Somtoday Mod CE are running.\nSomtoday Mod CE " +
                    platform +
                    " v" +
                    version +
                    " will not be working until the other instance is deleted or deactivated.",
            ),
        );
        return;
    }

    //! [GENERATION] APPLY_STYLES

    const mathQuestions = [
        "compose the formula of f'x() where f(x) = 2 * sin(9x + 3)",
        "rewrite 2 * log3(243) + 28 to the form of log(a)",
        "find the value(s) of x in the equation x^2 + 9 = -6x",
        "give the point(s) where  12 = 2y + 6x and y = x^2 - 5x intersect (round on 2 decimals)",
        "rewrite -sin(8x) to the form of cos(ax + b)",
    ];
    const mathAnswers = [
        "Answer: f'(x) = 18 * cos(9x + 3)",
        "Answer: log(10^38)",
        "Answer: x = -3",
        "Answer: (-1,65; 10,94), (3,65; -4,94)",
        "Answer: cos(8x + 0.5pi)",
    ];
    const selectedQuestion = Math.floor(Math.random() * mathQuestions.length);
    tn("body", 0).insertAdjacentHTML(
        "beforeend",
        '<div id="somtoday-mod"><div id="somtoday-mod-ce-active" data-platform="' +
            platform +
            '" data-version="' +
            version +
            '"><!-- Well hello there! Great work, detective. --><!-- Nothing better to do? Solve this math question: ' +
            mathQuestions[selectedQuestion] +
            ' --><div data-info="expand-to-view-answer"><!-- ' +
            mathAnswers[selectedQuestion] +
            " --></div></div></div>",
    );

    // Stop script if 502 error occurs
    if (cn("cf-error-details cf-error-502", 0)) {
        setTimeout(
            console.warn.bind(console, "SOMTODAY MOD: Bad gateway (502)"),
        );
        return;
    }

    // Stop script if any other error occurs
    if (tn("sl-error", 0)) {
        setTimeout(console.warn.bind(console, "SOMTODAY MOD: Unknown error"));
        execute([errorPage]);
        return;
    }

    // Stop script if Somtoday has outage
    if (cn("titlewrap", 0)) {
        // Since https://som.today and the error page are very similar, check if the word 'storing' is present on the page
        if (
            cn("titlewrap", 0).parentElement.parentElement.innerHTML.indexOf(
                "storing",
            ) != -1
        ) {
            setTimeout(
                console.warn.bind(
                    console,
                    "Somtoday Mod ERROR\nSomtoday is down.",
                ),
            );
            return;
        }
    }

    let busy = false;

    registerRecapTrigger(() => {
        somtodayRecap(true);
    });

    // Make sure to remove inert on click if needed
    registerReloadCallback(() => {
        execute([
            updateCssVariables,
            setBackground,
            initTheme,
            glassText,
            modLogo,
            style,
            topMenu,
            simpleApps,
        ]);
    });

    document.addEventListener("click", () => {
        if (n(id("mod-message")) && tn("sl-root", 0).inert) {
            tn("sl-root", 0).inert = false;
            if (tn("sl-modal", 0)) {
                tn("sl-modal", 0).inert = false;
            }
        }
    });

    // Executes when page changes
    let deferredUpdate = false;
    function pageUpdate(updateStyle = true, updateLogo = true) {
        if (busy || isRecapping) return;
        busy = true;
        try {
            execute([
                gradeReveal,
                userName,
                teacherNicknames,
                insertModSettingLink,
                winterTheme,
                christmasTheme,
                topMenu,
                editGrades,
                browserSettings,
                initTheme,
                glassText,
            ]);
            if (updateStyle) execute([updateCssVariables]);
            if (updateLogo) execute([modLogo]);
        } finally {
            queueMicrotask(() => {
                busy = false;
            });
        }
        if (deferredUpdate) return;
        deferredUpdate = true;
        // Give the browser a paint opportunity before running page enhancements.
        requestAnimationFrame(() => {
            window.setTimeout(() => {
                deferredUpdate = false;
                if (isRecapping) return;
                busy = true;
                try {
                    execute([
                        insertGradeDownloadButton,
                        subjectGradesPage,
                        somtodayRecap,
                        schoolDayCountdown,
                        christmasBookmark,
                        stickyNotes,
                        somTools,
                        customStudyMaterials,
                        rosterSimplify,
                        planningColors,
                        localPlanning,
                        absenceStatistics,
                        communityIdeas,
                        communityChangelog,
                        newYearCountdown,
                        easterEggs,
                    ]);
                } finally {
                    window.setTimeout(() => {
                        busy = false;
                    }, 0);
                }
            }, 0);
        });
    }

    // Execute pageUpdate when page changes
    function addMutationObserver() {
        // If the page panel changes, do pageUpdate.
        let pending = false;
        const scheduleUpdate = () => {
            if (pending) return;
            pending = true;
            requestAnimationFrame(() => {
                pending = false;
                execute([pageUpdate]);
            });
        };
        const pageobserver = new MutationObserver((records) => {
            if (busy) return;
            if (
                records.some(
                    ({ target }) =>
                        !(
                            target instanceof Element
                                ? target
                                : target.parentElement
                        )?.closest(
                            "#mod-christmas-bookmark, #mod-christmas-room, #mod-winter-snow, #mod-sticky-notes, #mod-som-tools",
                        ),
                )
            )
                scheduleUpdate();
        });
        pageobserver.observe(tn("html", 0), {
            attributes: false,
            subtree: true,
            childList: true,
        });
        let themeClass = document.documentElement.className;
        const darkModeObserver = new MutationObserver(() => {
            const next = document.documentElement.className;
            if (next === themeClass) return;
            themeClass = next;
            execute([updateCssVariables]);
        });
        darkModeObserver.observe(tn("html", 0), {
            attributes: true,
            subtree: false,
            childList: false,
        });
        const navigationStyle = document.createElement("style");
        navigationStyle.textContent = `:root.mod-theme-navigating #mod-christmas-room *, :root.mod-theme-navigating #mod-winter-snow span { animation-play-state:paused!important; } #mod-christmas-room, #mod-winter-snow { contain:strict; }`;
        document.head.append(navigationStyle);
        let navigationTimer: number | undefined;
        window.addEventListener(
            "click",
            (event) => {
                const target = event.target;
                if (!(target instanceof Element)) return;
                if (!target.closest("sl-header, #mod-top-menu, sl-tab-item")) {
                    scheduleUpdate();
                    return;
                }
                document.documentElement.classList.add("mod-theme-navigating");
                window.clearTimeout(navigationTimer);
                navigationTimer = window.setTimeout(() => {
                    document.documentElement.classList.remove(
                        "mod-theme-navigating",
                    );
                    scheduleUpdate();
                }, 650);
                scheduleUpdate();
            },
            true,
        );
    }

    // Execute everything
    execute([
        updateCheck,
        checkNewUser,
        setBackground,
        updateCssVariables,
        style,
        addMutationObserver,
        browserSettings,
        congratulations,
        openModSettingsDirectly,
        profilePicture,
        initTheme,
        glassText,
        consoleMessage,
        pageUpdate,
        simpleApps,
    ]);

    // Allow transitions after 0.4s
    setTimeout(() => {
        tryRemove(id("transitions-disabled"));
    }, 400);
}

(window as any).modInit = modInit;
