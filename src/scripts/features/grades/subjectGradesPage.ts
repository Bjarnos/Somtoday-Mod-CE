import { get, set } from "../../save_version_management";
import {
    BOOL_INDEX,
    cn,
    execute,
    id,
    n,
    tn,
    tryRemove,
} from "../../shorthand_functions";
import {
    insertCalculationTool,
    subjectGradesPageContainsNumberGrades,
} from "./average";
import { downloadGrades } from "./download";
import { gradeGraphs } from "./graphs";

// Check if latest grades page or average grades page is open
export function insertGradeDownloadButton() {
    highlightPerfectGrades();
    if (
        (tn("sl-resultaat-item", 0) ||
            tn("sl-vakgemiddelde-item", 0) ||
            tn("sl-cijfer-overzicht", 0)) &&
        n(tn("sl-vakresultaten", 0)) &&
        get("bools").charAt(BOOL_INDEX.GRADE_DOWNLOAD_BTN) == "1"
    ) {
        if (
            n(id("mod-grades-download-computer")) &&
            tn("hmy-switch-group", 0)
        ) {
            tn("hmy-switch-group", 0).insertAdjacentHTML(
                "beforeend",
                '<a id="mod-grades-download-computer" class="mod-grades-download">' +
                    window.getIcon(
                        "download",
                        null,
                        "var(--fg-primary-normal)",
                    ) +
                    "</a>",
            );
            id("mod-grades-download-computer").addEventListener(
                "click",
                downloadGrades,
            );
        }
        if (
            n(id("mod-grades-download-mobile")) &&
            cn("tabs ng-star-inserted", 0)
        ) {
            if (document.documentElement.clientWidth > 767) {
                cn("tabs ng-star-inserted", 0)
                    .getElementsByClassName("filler")[0]
                    .insertAdjacentHTML(
                        "beforeend",
                        '<a id="mod-grades-download-mobile" class="mod-grades-download">' +
                            window.getIcon(
                                "download",
                                null,
                                "var(--fg-primary-normal)",
                            ) +
                            "</a>",
                    );
                id("mod-grades-download-mobile").addEventListener(
                    "click",
                    downloadGrades,
                );
            } else {
                tn("sl-scrollable-title", 0).insertAdjacentHTML(
                    "beforeend",
                    '<a id="mod-grades-download-mobile" class="mod-grades-download">' +
                        window.getIcon(
                            "download",
                            null,
                            "var(--fg-primary-normal)",
                        ) +
                        "</a>",
                );
                id("mod-grades-download-mobile").addEventListener(
                    "click",
                    downloadGrades,
                );
            }
        }
    }
    insertGradePrivacyButton();
    updateGradeSummary();
}

// Manage calculation tool and graph on subject grades page
export function subjectGradesPage() {
    highlightPerfectGrades();
    insertGradePrivacyButton();
    if (tn("sl-vakresultaten", 0)) {
        execute([insertCalculationTool]);
        const examPage = !n(tn("sl-examenresultaten", 0));
        // Insert graphs + analyse at subject grades page when enabled (2 or more grades need to be present)
        const firstCondition =
            n(id("mod-grades-graphs")) &&
            get("bools").charAt(BOOL_INDEX.SUBJECT_GRAPHS) == "1";
        const secondCondition =
            id("mod-grades-graphs") &&
            ((examPage && id("mod-grades-graphs").dataset.exams == "false") ||
                (!examPage && id("mod-grades-graphs").dataset.exams == "true"));
        if (firstCondition || secondCondition) {
            if (secondCondition) {
                tryRemove(id("mod-cijferanalyse"));
                tryRemove(id("mod-grades-graphs"));
            }
            if (!subjectGradesPageContainsNumberGrades()) {
                return;
            }

            tn("sl-vakresultaten", 0).insertAdjacentHTML(
                "beforeend",
                '<div id="mod-cijferanalyse">' +
                    (get("bools").charAt(BOOL_INDEX.GRADE_ANALYSIS) == "1"
                        ? '<h3 style="margin-top: 40px;">Cijferanalyse</h3>' +
                          '<div id="mod-grade-suggestions" style="padding: 15px; margin: 15px 0; background: var(--bg-neutral-none); border-radius: 8px; border: 1px solid var(--border-neutral-weak);">Even geduld, je cijfers worden geanalyseerd...</div>'
                        : "") +
                    "</div>" +
                    '<div id="mod-grades-graphs" data-exams="' +
                    (examPage ? "true" : "false") +
                    '">' +
                    '<h3>Mijn cijferontwikkeling</h3><div style="position:relative;height:280px;margin:12px 0 24px"><canvas id="mod-chart-1"></canvas></div>' +
                    "</div>",
            );
            setTimeout(() => {
                execute([gradeGraphs]);
            }, 500);
        }
    }
}

const privacyKey = "gradePrivacyEnabled";
const privacySelector = [
    "sl-laatsteresultaten .cijfer",
    "sl-resultaat-item .cijfer",
    "sl-vakgemiddelde-item .cijfer",
    "sl-vakresultaten .cijfer",
    "sl-examenresultaten .cijfer",
    "sl-cijfer-overzicht .vak-row td:not(:first-child)",
    "#mod-grade-suggestions",
    "#mod-grades-graphs canvas",
].join(", ");

let privacyShortcutBound = false;

function gradePrivacyFeatureActive(): boolean {
    const featureEnabled = get("gradePrivacyFeatureEnabled");
    return (
        featureEnabled === true ||
        featureEnabled === "true" ||
        featureEnabled == null ||
        featureEnabled === ""
    );
}

function gradePrivacyEnabled(): boolean {
    const value = get(privacyKey);
    return value === true || value === "true";
}

function toggleGradePrivacy() {
    set(privacyKey, !gradePrivacyEnabled());
    updateGradePrivacy();
}

function bindGradePrivacyShortcut() {
    if (privacyShortcutBound) return;
    privacyShortcutBound = true;
    document.addEventListener("keydown", (event) => {
        if (
            event.defaultPrevented ||
            event.ctrlKey ||
            event.metaKey ||
            event.altKey ||
            (typeof event.key === "string" ? event.key.toLowerCase() : "") !==
                "p"
        ) {
            return;
        }
        const target = event.target;
        if (
            target instanceof Element &&
            (target.closest("input, textarea, select, [contenteditable]") ||
                (target instanceof HTMLElement && target.isContentEditable))
        ) {
            return;
        }
        if (
            document.querySelector(
                "dialog[open], sl-modal, #mod-settings-modal",
            ) ||
            !gradePrivacyFeatureActive() ||
            !document.querySelector(".mod-grade-privacy-button")
        ) {
            return;
        }
        event.preventDefault();
        toggleGradePrivacy();
    });
}

function updateGradePrivacy() {
    const enabled = gradePrivacyEnabled();
    document.documentElement.classList.toggle("mod-grade-privacy", enabled);
    document
        .querySelectorAll<HTMLButtonElement>(".mod-grade-privacy-button")
        .forEach((button) => {
            const label = enabled ? "Cijfers tonen" : "Cijfers verbergen";
            button.setAttribute("aria-pressed", String(enabled));
            button.setAttribute("aria-label", label);
            button.title = label;
            const slash = button.querySelector(".mod-grade-privacy-slash");
            if (slash) slash.setAttribute("opacity", enabled ? "1" : "0");
        });
}

window.addEventListener(
    "somtoday-mod-grade-privacy-setting-changed",
    insertGradePrivacyButton,
);

function insertGradePrivacyButton() {
    bindGradePrivacyShortcut();
    if (!gradePrivacyFeatureActive()) {
        document.documentElement.classList.remove("mod-grade-privacy");
        document
            .querySelectorAll(".mod-grade-privacy-button")
            .forEach((button) => {
                button.remove();
            });
        document.getElementById("mod-grade-privacy-style")?.remove();
        return;
    }

    if (!document.getElementById("mod-grade-privacy-style")) {
        const style = document.createElement("style");
        style.id = "mod-grade-privacy-style";
        style.textContent = `
            .mod-grade-privacy-button {
                display: inline-flex;
                align-items: center;
                justify-content: center;
                flex-shrink: 0;
                width: 44px;
                height: 44px;
                padding: 8px;
                margin-inline: 2px 0;
                border: 0;
                border-radius: 8px;
                background: transparent;
                color: var(--fg-primary-normal);
                cursor: pointer;
                vertical-align: middle;
            }
            .mod-grades-download:has(+ .mod-grade-privacy-button) {
                right: 76px;
            }
            .mod-grades-download + .mod-grade-privacy-button {
                position: absolute;
                right: 20px;
                align-self: center;
                margin: 0;
            }
            sl-laatsteresultaten {
                position: relative;
            }
            sl-laatsteresultaten > .mod-grade-privacy-button {
                position: absolute;
                top: 6px;
                right: 8px;
                margin: 0;
            }
            sl-resultaat-item:has(> .mod-grade-privacy-button) {
                display: flex !important;
                flex-direction: row !important;
                flex-wrap: nowrap !important;
                align-items: center !important;
                gap: 4px;
            }
            sl-resultaat-item:has(> .mod-grade-privacy-button) > .root {
                flex: 1 1 0% !important;
                width: auto !important;
                min-width: 0;
            }
            sl-resultaat-item > .mod-grade-privacy-button {
                margin: 0;
            }
            .mod-grade-privacy-heading {
                display: inline-flex !important;
                align-items: center;
                justify-content: space-between;
                width: 100%;
                gap: 8px;
            }
            .mod-grade-privacy-button:hover,
            .mod-grade-privacy-button[aria-pressed="true"] {
                background: var(--bg-neutral-weakest);
            }
            .mod-grade-privacy-button:focus-visible {
                outline: 2px solid currentColor;
                outline-offset: 2px;
            }
            .mod-grade-privacy-button {
                transition: background-color 180ms ease, transform 180ms ease;
            }
            .mod-grade-privacy-button:active {
                transform: scale(.92);
            }
            .mod-grade-privacy-button svg {
                transition: transform 220ms cubic-bezier(.2,.75,.25,1);
            }
            .mod-grade-privacy-button[aria-pressed="true"] svg {
                transform: scale(.94);
            }
            .mod-grade-privacy-slash {
                stroke-dasharray: 26;
                stroke-dashoffset: 26;
                transition: opacity 180ms ease, stroke-dashoffset 220ms ease;
            }
            .mod-grade-privacy-button[aria-pressed="true"] .mod-grade-privacy-slash {
                stroke-dashoffset: 0;
            }
            .mod-grade-privacy-button:hover svg {
                transform: scale(1.08);
            }
            :is(${privacySelector}, #mod-grade-calculate input[type="submit"]) {
                transition: filter 220ms cubic-bezier(.2,.75,.25,1) !important;
            }
            html.mod-grade-privacy :is(${privacySelector}, #mod-grade-calculate input[type="submit"]) {
                filter: blur(12px) grayscale(1) !important;
                transition: filter 140ms cubic-bezier(.2,.75,.25,1) !important;
            }
            html.mod-grade-privacy :is(${privacySelector}, #mod-grade-calculate input[type="submit"]):hover {
                filter: blur(0px) grayscale(0) !important;
                transition: filter 180ms cubic-bezier(.2,.75,.25,1) 200ms !important;
            }
            @media (prefers-reduced-motion: reduce) {
                .mod-grade-privacy-button,
                .mod-grade-privacy-button svg,
                .mod-grade-privacy-slash,
                :is(${privacySelector}, #mod-grade-calculate input[type="submit"]) {
                    transition: none !important;
                }
                html.mod-grade-privacy :is(${privacySelector}, #mod-grade-calculate input[type="submit"]) {
                    transition: none !important;
                }
                html.mod-grade-privacy :is(${privacySelector}, #mod-grade-calculate input[type="submit"]):hover {
                    transition: filter 0s linear 200ms !important;
                }
            }
        `;
        document.head.append(style);
    }

    const gradePage = document.querySelector(
        "sl-laatsteresultaten, sl-resultaat-item, sl-vakgemiddelde-item, sl-cijfer-overzicht, sl-vakresultaten, sl-examenresultaten",
    );
    if (!gradePage) {
        document
            .querySelectorAll(".mod-grade-privacy-button")
            .forEach((button) => {
                button.remove();
            });
        return;
    }

    const downloads = document.querySelectorAll<HTMLElement>(
        ".mod-grades-download",
    );
    const hosts = new Set<Element>();
    downloads.forEach((download) => {
        if (download.parentElement) hosts.add(download.parentElement);
    });
    if (!hosts.size) {
        const host = document.querySelector(
            "hmy-switch-group, sl-scrollable-title",
        );
        if (host) hosts.add(host);
        else if (gradePage instanceof HTMLElement) {
            const heading = gradePage.querySelector(
                ":scope > :is(h1, h2, h3, .titel, .title, .header)",
            );
            if (heading instanceof HTMLElement) {
                heading.classList.add("mod-grade-privacy-heading");
                hosts.add(heading);
            } else {
                hosts.add(gradePage);
            }
        }
    }
    document.querySelectorAll(".mod-grade-privacy-button").forEach((button) => {
        if (!button.parentElement || !hosts.has(button.parentElement))
            button.remove();
    });
    for (const host of hosts) {
        let button = host.querySelector<HTMLButtonElement>(
            ":scope > .mod-grade-privacy-button",
        );
        if (!button) {
            button = document.createElement("button");
            button.type = "button";
            button.className = "mod-grade-privacy-button";
            button.innerHTML =
                '<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7-10-7-10-7Z"/><circle cx="12" cy="12" r="3"/><path class="mod-grade-privacy-slash" d="M3 3l18 18" opacity="0"/></svg>';
            button.addEventListener("click", (event) => {
                event.preventDefault();
                event.stopPropagation();
                toggleGradePrivacy();
            });
        }
        const download = host.querySelector(".mod-grades-download");
        if (download) {
            if (download.nextElementSibling !== button) {
                download.insertAdjacentElement("afterend", button);
            }
        } else if (button.parentElement !== host) {
            host.append(button);
        }
    }
    updateGradePrivacy();
}

let summaryHost: HTMLElement | null = null;
let summarySignature = "";

function removeGradeSummary() {
    document.getElementById("mod-grade-summary")?.remove();
    summaryHost?.classList.remove("mod-grade-summary-host");
    document.querySelectorAll(".mod-grade-summary-wide").forEach((el) => {
        el.classList.remove(
            "mod-grade-summary-wide",
            "mod-grade-summary-shell",
        );
    });
    document.querySelectorAll(".mod-grade-summary-tabs").forEach((el) => {
        el.classList.remove("mod-grade-summary-tabs");
    });
    summaryHost = null;
    summarySignature = "";
}

function updateGradeSummary() {
    if (!document.getElementById("mod-grade-summary-style")) {
        const style = document.createElement("style");
        style.id = "mod-grade-summary-style";
        style.textContent = `
            #mod-grade-summary { box-sizing:border-box; border:1px solid var(--border-neutral-normal,#d8dfe6); border-radius:12px; background:var(--bg-elevated-none,#fff); color:var(--fg-on-neutral-none,#172b3b); overflow:hidden; min-width:0; animation:gs-enter .42s cubic-bezier(.2,.8,.2,1); }
            #mod-grade-summary header { display:flex; align-items:center; gap:12px; padding:16px 20px; background:var(--bg-primary-weakest,#eff7fc); font-size:18px; }
            #mod-grade-summary header svg,.gs-chart { color:var(--fg-primary-normal,#006bc9); }
            #mod-grade-summary .gs-body { padding:18px; }
            #mod-grade-summary .gs-overview { display:flex; align-items:center; gap:14px; }
            #mod-grade-summary .gs-ring { position:relative; flex:0 0 40%; max-width:150px; }
            #mod-grade-summary .gs-ring svg { display:block; width:100%; }
            #mod-grade-summary .gs-ring>div { position:absolute; inset:0; display:flex; flex-direction:column; align-items:center; justify-content:center; }
            #mod-grade-summary .gs-ring strong { font-size:30px; }
            #mod-grade-summary .gs-good-ring { transition:stroke-dasharray .7s cubic-bezier(.2,.8,.2,1); }
            #mod-grade-summary .gs-legend { flex:1; min-width:0; display:grid; gap:14px; font-size:13px; }
            #mod-grade-summary .gs-legend>div { display:flex; align-items:center; gap:6px; }
            #mod-grade-summary .gs-legend i { width:10px; height:10px; border-radius:50%; flex-shrink:0; }
            #mod-grade-summary .gs-legend strong { margin-left:auto; }
            #mod-grade-summary .gs-trend { border-top:1px solid var(--border-neutral-normal,#d8dfe6); margin-top:20px; padding-top:18px; }
            #mod-grade-summary .gs-trend>div { display:flex; justify-content:space-between; gap:8px; font-weight:600; }
            #mod-grade-summary .gs-chart { width:100%; height:65px; margin-top:14px; }
            #mod-grade-summary small { display:block; font-size:11px; opacity:.7; margin-top:8px; }
            .mod-grade-summary-host { position:relative; overflow:visible!important; }
            #mod-grade-summary .gs-chart { overflow:visible; }
            #mod-grade-summary .gs-trend>div { font-size:14px; }
            #mod-grade-summary .gs-legend { font-size:14px; }
            #mod-grade-summary .gs-chart { animation:gs-chart-in .55s cubic-bezier(.2,.8,.2,1); transform-origin:bottom; }
            #mod-grade-summary .gs-legend>div { transition:background-color .2s, transform .2s; border-radius:5px; }
            #mod-grade-summary .gs-legend>div:hover { transform:translateX(2px); background:var(--bg-neutral-weakest,transparent); }
            @keyframes gs-chart-in { from { opacity:0; transform:scaleY(.75); } to { opacity:1; transform:scaleY(1); } }
            @media(min-width:1050px) {
                .mod-grade-summary-wide { max-width:1440px!important; width:100%!important; box-sizing:border-box; margin-inline:auto!important; }
                .mod-grade-summary-wide.mod-grade-summary-shell { width:calc(100% - 48px)!important; }
                .mod-grade-summary-tabs { padding-inline-start:calc(clamp(290px,24vw,390px) + 24px)!important; box-sizing:border-box; }
                .mod-grade-summary-host { --gs-side:clamp(290px,24vw,390px); max-width:none!important; width:calc(100% - var(--gs-side) - 24px)!important; margin-inline-start:calc(var(--gs-side) + 24px)!important; margin-inline-end:0!important; box-sizing:border-box; }
                .mod-grade-summary-host>#mod-grade-summary { position:absolute; top:0; right:calc(100% + 24px); width:var(--gs-side); }
            }
            @media(max-width:1049px) { #mod-grade-summary { margin-bottom:16px; } }
            html.mod-grade-privacy #mod-grade-summary .gs-body:not(:hover) { filter:blur(12px) grayscale(1); }
            #mod-grade-summary .gs-body { transition:filter .2s ease; }
            @keyframes gs-enter { from { opacity:0; transform:translateY(6px); } to { opacity:1; transform:translateY(0); } }
            @media(prefers-reduced-motion:reduce) { #mod-grade-summary,#mod-grade-summary * { animation:none!important; transition:none!important; } }
`;
        document.head.append(style);
    }
    const enabled = get("gradeSummaryEnabled");
    const root = document.querySelector("sl-root");
    const visible = (el: Element) => el.getClientRects().length > 0;
    const tabs = Array.from(
        root?.querySelectorAll<HTMLElement>("hmy-switch-group, .tabs") || [],
    ).find(
        (el) =>
            visible(el) &&
            el.textContent?.includes("Laatste cijfers") &&
            el.textContent?.includes("Vakgemiddelden"),
    );
    if (
        enabled === false ||
        enabled === "false" ||
        !tabs ||
        document.documentElement.classList.contains("mod-apps-open") ||
        Array.from(
            root?.querySelectorAll("sl-vakresultaten, sl-cijfer-overzicht") ||
                [],
        ).some(visible)
    ) {
        removeGradeSummary();
        return;
    }
    const averages = Array.from(
        root?.querySelectorAll<HTMLElement>("sl-vakgemiddelde-item") || [],
    ).filter(visible);
    const items = averages.length
        ? averages
        : Array.from(
              root?.querySelectorAll<HTMLElement>("sl-resultaat-item") || [],
          ).filter(visible);
    const first = items[0];
    let host = first?.parentElement;
    while (host && !items.every((item) => host?.contains(item)))
        host = host.parentElement;
    if (!host || host === root || host.contains(tabs)) {
        removeGradeSummary();
        return;
    }
    const grades = items.flatMap((item) => {
        const cells = item.querySelectorAll(".cijfer");
        const cell = cells[averages.length ? cells.length - 1 : 0];
        const raw = cell?.textContent?.trim().replace(",", ".") || "";
        if (!/^\d+(?:\.\d+)?$/.test(raw)) return [];
        const grade = Number(raw);
        return grade >= 1 && grade <= 10 ? [grade] : [];
    });
    if (!grades.length) {
        removeGradeSummary();
        return;
    }
    if (summaryHost !== host) removeGradeSummary();
    summaryHost = host;
    let panel = document.getElementById("mod-grade-summary");
    if (!panel) {
        panel = document.createElement("aside");
        panel.id = "mod-grade-summary";
        panel.setAttribute("aria-label", "Jouw cijfers");
        panel.innerHTML =
            '<header><svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><rect x="3" y="12" width="4" height="9" rx="1"/><rect x="10" y="3" width="4" height="18" rx="1"/><rect x="17" y="8" width="4" height="13" rx="1"/></svg><strong>Jouw cijfers</strong></header><div class="gs-body"><div class="gs-overview"><div class="gs-ring"><svg viewBox="0 0 120 120" aria-hidden="true"><circle cx="60" cy="60" r="48" fill="none" stroke="#e35b55" stroke-width="15"/><circle class="gs-good-ring" cx="60" cy="60" r="48" fill="none" stroke="#59ae49" stroke-width="15" pathLength="100" stroke-dasharray="0 100" transform="rotate(-90 60 60)"/></svg><div><strong data-gs="count"></strong><span>cijfers</span></div></div><div class="gs-legend"><div><i style="background:#59ae49"></i>Voldoendes<strong data-gs="good"></strong></div><div><i style="background:#e35b55"></i>Onvoldoendes<strong data-gs="bad"></strong></div><div><i style="background:#aab8c5"></i>Gemiddelde<strong data-gs="average"></strong></div></div></div><div class="gs-trend"><div><span>↗ &nbsp; Gemiddelde ontwikkeling</span><strong data-gs="trend"></strong></div><svg class="gs-chart" viewBox="0 0 320 65" preserveAspectRatio="none" aria-hidden="true"></svg></div><small>Gebaseerd op de getoonde laatste cijfers</small></div>';
        host.prepend(panel);
        host.classList.add("mod-grade-summary-host");
        let parent = host.parentElement;
        while (parent && parent !== root && !parent.contains(tabs)) {
            parent.classList.add("mod-grade-summary-wide");
            parent = parent.parentElement;
        }
        if (parent && parent !== root)
            parent.classList.add(
                "mod-grade-summary-wide",
                "mod-grade-summary-shell",
            );
        summarySignature = "";
    }
    if (!tabs.classList.contains("mod-grade-summary-tabs")) {
        document.querySelectorAll(".mod-grade-summary-tabs").forEach((el) => {
            el.classList.remove("mod-grade-summary-tabs");
        });
        tabs.classList.add("mod-grade-summary-tabs");
    }
    const signature =
        (averages.length ? "average:" : "latest:") + grades.join(",");
    if (signature === summarySignature) return;
    summarySignature = signature;
    const good = grades.filter((grade) => grade >= 5.5).length;
    const average =
        grades.reduce((sum, grade) => sum + grade, 0) / grades.length;
    const format = (value: number) => value.toFixed(1).replace(".", ",");
    const values = {
        count: String(grades.length),
        good: String(good),
        bad: String(grades.length - good),
        average: format(average),
        trend: format(average),
    };
    for (const [key, value] of Object.entries(values)) {
        const element = panel.querySelector(`[data-gs="${key}"]`);
        if (element && element.textContent !== value) {
            element.textContent = value;
            if (!matchMedia("(prefers-reduced-motion: reduce)").matches) {
                element.getAnimations().forEach((animation) => {
                    animation.cancel();
                });
                element.animate(
                    [
                        { opacity: 0.35, transform: "translateY(3px)" },
                        { opacity: 1, transform: "translateY(0)" },
                    ],
                    { duration: 300, easing: "ease-out" },
                );
            }
        }
    }
    const ring = panel.querySelector(".gs-good-ring");
    ring?.setAttribute(
        "stroke-dasharray",
        `${(good / grades.length) * 100} 100`,
    );
    let sum = 0;
    const trend = panel.querySelector<HTMLElement>(".gs-trend");
    if (trend) trend.hidden = averages.length > 0;
    const note = panel.querySelector("small");
    if (note)
        note.textContent = averages.length
            ? "Gebaseerd op de getoonde vakgemiddelden"
            : "Gebaseerd op de getoonde laatste cijfers";
    const chronological = grades.slice().reverse();
    const points = chronological.map((grade, index) => {
        sum += grade;
        return [
            chronological.length === 1
                ? 160
                : 5 + (index * 310) / (chronological.length - 1),
            60 - ((sum / (index + 1) - 1) * 55) / 9,
        ];
    });
    const line = points.map((point) => point.join(",")).join(" ");
    const chart = panel.querySelector(".gs-chart");
    if (chart)
        chart.innerHTML = `<polygon points="${points[0][0]},65 ${line} ${points[points.length - 1][0]},65" fill="currentColor" opacity=".09"/><polyline points="${line}" fill="none" stroke="currentColor" stroke-width="2.3" vector-effect="non-scaling-stroke"/>${points.map(([x, y]) => `<circle cx="${x}" cy="${y}" r="2.7" fill="var(--bg-elevated-none,#fff)" stroke="currentColor" stroke-width="1.3"/>`).join("")}`;
    if (chart && !matchMedia("(prefers-reduced-motion: reduce)").matches) {
        chart.getAnimations().forEach((animation) => {
            animation.cancel();
        });
        chart.animate(
            [
                { opacity: 0.2, transform: "scaleY(.8)" },
                { opacity: 1, transform: "scaleY(1)" },
            ],
            { duration: 450, easing: "ease-out" },
        );
    }
}

window.addEventListener(
    "somtoday-mod-grade-summary-setting-changed",
    updateGradeSummary,
);

function highlightPerfectGrades() {
    if (!document.getElementById("mod-perfect-grade-style")) {
        const style = document.createElement("style");
        style.id = "mod-perfect-grade-style";
        style.textContent = `
            .mod-perfect-grade {
                color: #b8860b !important;
                font-weight: 750;
                background-image: linear-gradient(110deg,#a66b00 15%,#d49a16 38%,#fff0a0 50%,#d49a16 62%,#a66b00 85%);
                background-size: 250% 100%;
                background-clip: text;
                -webkit-background-clip: text;
                -webkit-text-fill-color: transparent;
                animation: mod-perfect-shine 3.5s ease-in-out infinite;
            }
            html.mod-grade-privacy .mod-perfect-grade:not(:hover) {
                animation: none !important;
                background-image: none !important;
                color: var(--fg-on-neutral-none, #172b3b) !important;
                -webkit-text-fill-color: currentColor !important;
                font-weight: inherit;
            }
            @keyframes mod-perfect-shine {
                0%, 20% { background-position: 100% 50%; }
                65%, 100% { background-position: 0% 50%; }
            }
            @media (prefers-reduced-motion: reduce) {
                .mod-perfect-grade { animation: none; background-image: none; -webkit-text-fill-color: currentColor; }
            }
        `;
        document.head.append(style);
    }
    document
        .querySelectorAll<HTMLElement>(
            "sl-resultaat-item .cijfer, sl-vakgemiddelde-item .cijfer, sl-vakresultaten .cijfer, sl-examenresultaten .cijfer, sl-cijfer-overzicht .vak-row td:not(:first-child)",
        )
        .forEach((cell) => {
            const perfect = /^10(?:[,.]0+)?$/.test(
                cell.textContent?.trim() || "",
            );
            if (cell.classList.contains("mod-perfect-grade") !== perfect)
                cell.classList.toggle("mod-perfect-grade", perfect);
        });
}
