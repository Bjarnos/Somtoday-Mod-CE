import { get } from "../../save_version_management";

type Lesson = { start: number; end: number; cancelled: boolean };
let lessons: Lesson[] | null = null;
let loadedDate = "";
let initialized = false;
const cacheKey = "mod-school-day-countdown-v3";
let cacheChecked = "";

function enabled() {
    const value = get("schoolDayCountdownEnabled");
    return value !== false && value !== "false";
}

function dateKey() {
    return new Date().toDateString();
}

function restoreCache() {
    const date = dateKey();
    if (cacheChecked === date) return;
    cacheChecked = date;
    try {
        const cached = JSON.parse(sessionStorage.getItem(cacheKey) || "null");
        if (
            cached?.date === date &&
            Array.isArray(cached.lessons) &&
            cached.lessons.every(
                (lesson: Lesson) =>
                    Number.isFinite(lesson.start) &&
                    Number.isFinite(lesson.end) &&
                    lesson.start >= 0 &&
                    lesson.end > lesson.start &&
                    lesson.end <= 1440 &&
                    typeof lesson.cancelled === "boolean",
            )
        ) {
            lessons = cached.lessons;
            loadedDate = date;
        }
    } catch {}
}

function saveCache() {
    if (lessons === null || loadedDate !== dateKey()) return;
    try {
        const value = JSON.stringify({ date: loadedDate, lessons });
        if (sessionStorage.getItem(cacheKey) !== value)
            sessionStorage.setItem(cacheKey, value);
    } catch {}
}

function readRoster(doc: Document): boolean {
    const week = doc.querySelector("sl-rooster-week:not([aria-hidden='true'])");
    if (!week) return false;
    const days = Array.from(
        week.querySelectorAll<HTMLElement>("sl-rooster-dag"),
    );
    const today = days.find(
        (day) =>
            day.querySelector(".tijdlijn,.datum.vandaag") ||
            day.matches(".vandaag,.today"),
    );
    if (!today) {
        const weekday = new Date().getDay();
        if (weekday !== 0 && weekday !== 6) return false;
        if (days.length === 0) return false;
        lessons = [];
        loadedDate = dateKey();
        return true;
    }
    const items = Array.from(
        today.querySelectorAll<HTMLElement>("sl-rooster-item"),
    );
    const result: Lesson[] = [];
    for (const item of items) {
        const pills = Array.from(item.querySelectorAll("hmy-pill"));
        const unselected = pills.some((pill) =>
            /^(?:keuze|\d+\s+opties?|inschrijven|niet ingeschreven)$/i.test(
                pill.textContent?.trim() || "",
            ),
        );
        if (unselected) continue;
        if (
            item.querySelector(".bovenregel hmy-pill[color='positive']") &&
            !item.querySelector(".opacity-80") &&
            !pills.some((pill) =>
                /^(?:ingeschreven|\d+e\s+\d{1,2}:\d{2})$/i.test(
                    pill.textContent?.trim() || "",
                ),
            )
        )
            continue;
        const label = item.getAttribute("aria-label") || "";
        const match = label.match(
            /\b(\d{1,2}):(\d{2})\s*(?:tot|–|-)\s*(\d{1,2}):(\d{2})\b/i,
        );
        if (!match) return false;
        const start = Number(match[1]) * 60 + Number(match[2]);
        const end = Number(match[3]) * 60 + Number(match[4]);
        if (end <= start || end > 1440) return false;
        const cancelled =
            /\b(valt uit|uitval|vervallen)\b/i.test(label) ||
            Array.from(item.querySelectorAll("hmy-pill")).some((pill) =>
                /^(valt uit|uitval|vervallen)$/i.test(
                    pill.textContent?.trim() || "",
                ),
            );
        result.push({ start, end, cancelled });
    }
    lessons = result;
    loadedDate = dateKey();
    return true;
}

function formatRemaining(minutes: number) {
    const remaining = Math.max(0, Math.ceil(minutes));
    const hours = Math.floor(remaining / 60);
    const rest = remaining % 60;
    return (
        [
            hours ? `${hours} uur` : "",
            rest ? rest + (rest === 1 ? " minuut" : " minuten") : "",
        ]
            .filter(Boolean)
            .join(" ") || "0 minuten"
    );
}

function updateCountdown() {
    const bar = document.getElementById("mod-school-day-countdown");
    if (!bar) return;
    const label = bar.querySelector(".mod-school-day-label");
    const value = bar.querySelector(".mod-school-day-value");
    if (!label || !value) return;
    let progress: number | null = null;
    const dateLabel = bar.querySelector(".mod-school-day-date");
    const today = new Date();
    const weekday = today.toLocaleDateString("nl-NL", { weekday: "long" });
    const date = today.toLocaleDateString("nl-NL", {
        day: "2-digit",
        month: "2-digit",
        year: "numeric",
    });
    const dateText = `${weekday.charAt(0).toUpperCase() + weekday.slice(1)}, ${date}`;
    if (dateLabel && dateLabel.textContent !== dateText)
        dateLabel.textContent = dateText;
    let title = "Schooldag";
    let text = "Open eerst je rooster om de timer te laden.";
    if (loadedDate !== dateKey()) {
        lessons = null;
        restoreCache();
    }
    if (lessons !== null) {
        const now = new Date();
        const minute =
            now.getHours() * 60 +
            now.getMinutes() +
            (now.getSeconds() + now.getMilliseconds() / 1000) / 60;
        const active = lessons.filter((lesson) => !lesson.cancelled);
        const end = Math.max(0, ...active.map((lesson) => lesson.end));
        const start = Math.min(...active.map((lesson) => lesson.start));
        const inLesson = active.some(
            (lesson) => minute >= lesson.start && minute < lesson.end,
        );
        const inCancellation = lessons.some(
            (lesson) =>
                lesson.cancelled &&
                minute >= lesson.start &&
                minute < lesson.end,
        );
        const nextStart = Math.min(
            ...active
                .filter((lesson) => lesson.start > minute)
                .map((lesson) => lesson.start),
        );
        const weekend = now.getDay() === 0 || now.getDay() === 6;
        if (active.length) {
            progress = Math.max(
                0,
                Math.min(100, ((minute - start) / (end - start)) * 100),
            );
        }
        if (!active.length) {
            title = weekend ? "Het is weekend!" : "Je hebt geen lessen vandaag";
            text = weekend ? "Fijn weekend!" : "";
        } else if (minute >= end) {
            title = now.getDay() === 5 ? "Het is weekend!" : "Je bent uit!";
            text = now.getDay() === 5 ? "Fijn weekend!" : "Fijne dag!";
        } else if (!inLesson && inCancellation && Number.isFinite(nextStart)) {
            title = "Je hebt nu uitval";
            text = `Nog ${formatRemaining(nextStart - minute)}`;
        } else if (minute < start) {
            title = "Je schooldag begint over";
            text = formatRemaining(start - minute);
        } else if (!inLesson && Number.isFinite(nextStart)) {
            title = "Je hebt nu pauze";
            text = `Nog ${formatRemaining(nextStart - minute)}`;
        } else {
            title = "Je bent uit over";
            text = formatRemaining(end - minute);
        }
    }
    const progressRow = bar.querySelector<HTMLElement>(
        ".mod-school-day-progress",
    );
    const track = bar.querySelector<HTMLElement>(".mod-school-day-track");
    const fill = bar.querySelector<HTMLElement>(".mod-school-day-fill");
    const percentage = bar.querySelector<HTMLElement>(
        ".mod-school-day-percent",
    );
    if (progressRow && track && fill && percentage) {
        progressRow.hidden = progress === null;
        const phase =
            progress === null
                ? "blue"
                : progress >= 90
                  ? "green"
                  : progress >= 75
                    ? "yellow"
                    : progress >= 50
                      ? "orange"
                      : "blue";
        if (bar.dataset.phase !== phase) bar.dataset.phase = phase;
        if (progress !== null) {
            const formatted = (
                progress === 100 ? 100 : Math.floor(progress * 100) / 100
            ).toFixed(2);
            const width = `${progress}%`;
            if (fill.style.width !== width) fill.style.width = width;
            const display = `${formatted.replace(".", ",")}%`;
            if (percentage.textContent !== display)
                percentage.textContent = display;
            if (track.getAttribute("aria-valuenow") !== formatted)
                track.setAttribute("aria-valuenow", formatted);
        }
    }
    if (label.textContent !== title) label.textContent = title;
    if (value.textContent !== text) value.textContent = text;
}

export function schoolDayCountdown() {
    if (window.top !== window) return;
    if (!enabled()) {
        document.getElementById("mod-school-day-countdown")?.remove();
        lessons = null;
        cacheChecked = "";
        try {
            sessionStorage.removeItem(cacheKey);
        } catch {}
        return;
    }
    restoreCache();
    if (readRoster(document)) saveCache();
    const root = document.querySelector("sl-root") || document.body;
    const heading = Array.from(root.querySelectorAll<HTMLElement>("*")).find(
        (el) =>
            el.children.length === 0 &&
            el.textContent?.trim() === "Nieuwsberichten" &&
            el.getClientRects().length > 0,
    );
    if (!heading) {
        document.getElementById("mod-school-day-countdown")?.remove();
        return;
    }
    let anchor: Element = heading;
    while (
        anchor.parentElement &&
        anchor.parentElement !== root &&
        !anchor.parentElement.textContent?.includes("Volgende les") &&
        !anchor.parentElement.textContent?.includes("Laatste cijfer")
    ) {
        anchor = anchor.parentElement;
    }
    if (!document.getElementById("mod-school-day-countdown")) {
        const bar = document.createElement("div");
        bar.id = "mod-school-day-countdown";
        bar.innerHTML =
            '<svg viewBox="0 0 24 24" width="28" height="28" fill="none" stroke="currentColor" stroke-width="2" class="mod-school-day-clock" role="button" tabindex="0" aria-label="Draai de klokwijzers"><circle cx="12" cy="12" r="9"/><path class="mod-school-day-hands" d="M12 6v6l4 3" stroke-linecap="round" stroke-linejoin="round"/></svg><span class="mod-school-day-label"></span><strong class="mod-school-day-value"></strong><span class="mod-school-day-date"></span><div class="mod-school-day-progress" hidden><div class="mod-school-day-track" role="progressbar" aria-label="Voortgang schooldag" aria-valuemin="0" aria-valuemax="100"><div class="mod-school-day-fill"></div></div><span class="mod-school-day-percent"></span></div>';
        const clock = bar.querySelector<SVGSVGElement>(".mod-school-day-clock");
        const hands = clock?.querySelector<SVGPathElement>(
            ".mod-school-day-hands",
        );
        if (clock && hands) {
            let spin: Animation | null = null;
            const spinHands = () => {
                if (
                    spin?.playState === "running" ||
                    window.matchMedia("(prefers-reduced-motion: reduce)")
                        .matches
                )
                    return;
                spin = hands.animate(
                    [
                        { transform: "rotate(0deg)" },
                        { transform: "rotate(360deg)" },
                    ],
                    { duration: 850, easing: "cubic-bezier(.45,0,.2,1)" },
                );
            };
            clock.addEventListener("click", spinHands);
            clock.addEventListener("keydown", (event) => {
                if (event.key === "Enter" || event.key === " ") {
                    event.preventDefault();
                    spinHands();
                }
            });
        }
        anchor.before(bar);
    }
    if (!initialized) {
        initialized = true;
        const style = document.createElement("style");
        style.textContent = `
            #mod-school-day-countdown { --countdown-accent:var(--action-primary-normal,#0067c2);display:flex;align-items:center;gap:16px;flex-wrap:wrap;padding:12px 22px;margin:4px 0 24px;border-radius:10px;background:var(--bg-neutral-none,#fff);color:var(--text-strong,#172b3b);border:1px solid var(--border-neutral-normal,#d8dfe6);width:100%;font-weight:600;box-sizing:border-box; }
            #mod-school-day-countdown svg {color:var(--countdown-accent);flex-shrink:0;padding-right:20px;border-right:1px solid color-mix(in srgb,var(--countdown-accent) 25%,transparent);box-sizing:content-box;}
            #mod-school-day-countdown .mod-school-day-clock {cursor:pointer;}
            #mod-school-day-countdown .mod-school-day-clock:focus-visible {outline:2px solid currentColor;outline-offset:3px;border-radius:4px;}
            #mod-school-day-countdown .mod-school-day-hands {transform-box:view-box;transform-origin:12px 12px;}
            .mod-school-day-value {background:color-mix(in srgb,var(--countdown-accent,#0067c2) 14%,#fff);color:inherit;border-radius:12px;padding:6px 14px;font-size:1.15em;}
            :root.dark #mod-school-day-countdown {background:var(--bg-elevated-none,var(--bg-neutral-none,#20262d));color:var(--text-strong,#e1e6eb);border:1px solid var(--border-neutral-normal,#39434d);}
            :root.dark #mod-school-day-countdown .mod-school-day-value {background:color-mix(in srgb,var(--countdown-accent) 18%,var(--bg-elevated-none,var(--bg-neutral-none,#20262d)));color:inherit;}
            :root.night #mod-school-day-countdown {background:var(--bg-elevated-none,var(--bg-neutral-none,#000));color:var(--text-strong,#e1e6eb);border:1px solid var(--border-neutral-normal,#2a2f35);}
            :root.night #mod-school-day-countdown .mod-school-day-value {background:color-mix(in srgb,var(--countdown-accent) 18%,var(--bg-elevated-none,var(--bg-neutral-none,#000)));color:inherit;}
            :root.mod-winter #mod-school-day-countdown {background:linear-gradient(110deg,#edf7ff,#dceefa);color:#18384e;border:1px solid #a9cbe3;}
            :root.mod-winter #mod-school-day-countdown .mod-school-day-value {background:#c3dff3;color:#18384e;}
            :root.mod-winter #mod-school-day-countdown svg {color:#246fa8;border-color:#a9cbe3;}
        
            #mod-school-day-countdown {width:100%; min-height:56px; flex-shrink:0;}
            .mod-school-day-value:empty {display:none;}
            #mod-school-day-countdown {--countdown-fill:var(--countdown-accent);row-gap:10px;}
            :root:is(.dark,.night) #mod-school-day-countdown {--countdown-fill:#1683db;}
            #mod-school-day-countdown .mod-school-day-date {margin-left:auto;align-self:flex-start;font-size:13px;font-weight:500;white-space:nowrap;color:inherit;opacity:.85;}
            @media(max-width:600px) { #mod-school-day-countdown .mod-school-day-date {flex-basis:100%;text-align:right;} }
            #mod-school-day-countdown .mod-school-day-progress {display:flex;align-items:center;gap:12px;flex:0 0 100%;min-width:0;}
            #mod-school-day-countdown .mod-school-day-progress[hidden] {display:none;}
            .mod-school-day-track {height:7px;flex:1;min-width:0;border-radius:99px;overflow:hidden;background:color-mix(in srgb,currentColor 12%,transparent);}
            .mod-school-day-fill {height:100%;width:0;border-radius:inherit;background:var(--countdown-fill);transition:width 1s linear,background-color .5s ease;}
            .mod-school-day-percent {font-size:12px;min-width:62px;text-align:right;font-variant-numeric:tabular-nums;}
            #mod-school-day-countdown .mod-school-day-value {transition:background-color .5s ease,color .5s ease;}
            #mod-school-day-countdown[data-phase="orange"] {--countdown-fill:#e58a25;--countdown-pill:#ffdfb5;--countdown-text:#754008;}
            #mod-school-day-countdown[data-phase="yellow"] {--countdown-fill:#c99f0c;--countdown-pill:#fff0aa;--countdown-text:#685000;}
            #mod-school-day-countdown[data-phase="green"] {--countdown-fill:#32a565;--countdown-pill:#ccefd9;--countdown-text:#185c35;}
            :root #mod-school-day-countdown:is([data-phase="orange"],[data-phase="yellow"],[data-phase="green"]) .mod-school-day-value {background:var(--countdown-pill);color:var(--countdown-text);}
            :root:is(.dark,.night):not(.mod-winter) #mod-school-day-countdown[data-phase="orange"] {--countdown-pill:#69441f;--countdown-text:#ffe1b9;}
            :root:is(.dark,.night):not(.mod-winter) #mod-school-day-countdown[data-phase="yellow"] {--countdown-pill:#62531c;--countdown-text:#fff0aa;}
            :root:is(.dark,.night):not(.mod-winter) #mod-school-day-countdown[data-phase="green"] {--countdown-pill:#244f39;--countdown-text:#ccefd9;}
            @media(prefers-reduced-motion:reduce) { .mod-school-day-fill,#mod-school-day-countdown .mod-school-day-value {transition:none;} }
        `;
        document.head.append(style);
        window.setInterval(() => {
            if (
                enabled() &&
                document.getElementById("mod-school-day-countdown")
            ) {
                updateCountdown();
            }
        }, 1000);
    }
    updateCountdown();
}

window.addEventListener(
    "somtoday-mod-countdown-setting-changed",
    schoolDayCountdown,
);
