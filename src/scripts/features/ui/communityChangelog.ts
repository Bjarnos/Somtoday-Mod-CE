import changelog from "../../../changelog.json";
import {
    data,
    get,
    isExtension,
    set,
    storageMethod,
    version,
} from "../../save_version_management";

const seenKey = "communityChangelogSeenVersion";
type Release = {
    title: string;
    intro: string;
    changes: {
        icon: string;
        title: string;
        description: string;
        communitySuggestion?: boolean;
        renewed?: boolean;
        discord?: boolean;
    }[];
};
const releases: Record<string, Release> = changelog;

const icons: Record<string, string> = {
    rollscape:
        '<path d="M3 21 9 12h6l6 9Z" fill="#285b48" stroke="#a7e6bc"/><path d="m8 21 2-9m6 9-2-9M6 17h12" stroke="#a7e6bc"/><circle cx="12" cy="8" r="5.5" fill="#f3b84e" stroke="none"/><circle cx="10.5" cy="6.5" r="2" fill="#ffe5a0" stroke="none"/>',
    folder: '<path d="M3 5h7l2 3h9v12H3z"/><path d="M3 11h18"/>',
    gamepad:
        '<path d="M7 7h10c3 0 4 3 5 8l.5 2a2 2 0 0 1-3.5 2L15 15H9l-4 4a2 2 0 0 1-3.5-2L2 15c1-5 2-8 5-8Z"/><path d="M7 10v5m-2.5-2.5h5m7-1h.01m3 2h.01"/>',
    som2048:
        '<rect x="3" y="3" width="8" height="8" rx="2" fill="currentColor" fill-opacity=".22"/><rect x="13" y="3" width="8" height="8" rx="2"/><rect x="3" y="13" width="8" height="8" rx="2"/><path d="m17 12.8 1.25 2.95L21.2 17l-2.95 1.25L17 21.2l-1.25-2.95L12.8 17l2.95-1.25Z" fill="currentColor" stroke="none"/>',
    dock: '<rect x="2.5" y="3.5" width="19" height="17" rx="3"/><path d="M6.5 8h7M6.5 11h4"/><rect x="6" y="14.5" width="12" height="3" rx="1.5" fill="currentColor" stroke="none"/>',
    search: '<circle cx="10.5" cy="10.5" r="6.5"/><path d="m16 16 5 5"/>',
    settings: '<path d="M4 20 10 4h4l6 16M7 14h10M15 4l4 4m0-4-4 4"/>',

    bug: '<rect x="7" y="7" width="10" height="14" rx="5"/><path d="M9 7V5a3 3 0 0 1 6 0v2M9 3 7 1m8 2 2-2M3 9l4 2m10 0 4-2M3 15h4m10 0h4M4 21l4-3m8 0 4 3M12 12v9"/>',
    wifi: '<path d="M2 8a16 16 0 0 1 20 0M5 12a11 11 0 0 1 14 0M8 16a6 6 0 0 1 8 0"/><circle cx="12" cy="20" r="1" fill="currentColor" stroke="none"/>',
    christmasCountdown:
        '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2M8 2h8"/>',
    sticky: '<path d="M4 3h16a1 1 0 0 1 1 1v11l-6 6H4a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1Z"/><path d="M15 21v-6h6M7 8h10M7 12h6"/>',
    christmas:
        '<path d="m12 2-5 7h3l-6 7h5l-6 5h18l-6-5h5l-6-7h3L12 2ZM12 21v2"/>',
    gear: '<path d="M10 3h4l.6 2.5 2 .9 2.2-1.3 2.1 3.5-1.9 1.8v2.2l1.9 1.8-2.1 3.5-2.2-1.3-2 .9L14 20h-4l-.6-2.5-2-.9-2.2 1.3-2.1-3.5L5 12.6v-2.2L3.1 8.6l2.1-3.5 2.2 1.3 2-.9L10 3Z"/><circle cx="12" cy="11.5" r="3"/>',
    reload: '<path d="M17 11V6a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2h7M6 2v4m7-4v4M2 9h15M6 13h3m-3 4h3"/><path d="M21 15a5 5 0 1 0 .3 5M21 11v4h-4"/>',
    clock: '<circle cx="12" cy="12" r="9"/><path d="M12 6v6l4 3"/>',
    eye: '<path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12Z"/><circle cx="12" cy="12" r="3"/>',
    calendar:
        '<rect x="3" y="5" width="18" height="16" rx="3"/><path d="M7 3v4m10-4v4M3 10h18m-13 5h3m3 0h3"/>',
    chart: '<path d="M12 3v9h9A9 9 0 1 1 12 3Z"/><path d="M16 3a9 9 0 0 1 5 5h-5Z"/>',
    idea: '<path d="M9 18h6m-5 3h4M8 15c0-2-3-3-3-7a7 7 0 0 1 14 0c0 4-3 5-3 7Z"/>',
    snowflake:
        '<path d="M12 2v20M3.34 7l17.32 10M3.34 17 20.66 7M9 4l3 3 3-3M9 20l3-3 3 3M3.5 10l4.1-1.1-1.1-4.1M17.5 19.2l-1.1-4.1 4.1-1.1M3.5 14l4.1 1.1-1.1 4.1M17.5 4.8l-1.1 4.1 4.1 1.1"/>',
    spark: '<path d="m12 2 2.5 7.5L22 12l-7.5 2.5L12 22l-2.5-7.5L2 12l7.5-2.5Z"/>',
};

function icon(name: string) {
    return `<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${Object.hasOwn(icons, name) ? icons[name] : icons.spark}</svg>`;
}

let pending = false;
let shown = false;

export function showChangelog(manual = false) {
    if (!version || document.getElementById("mod-ce-changelog")) return;
    if (!manual && (shown || get(seenKey) === version)) return;
    if (
        !manual &&
        document.querySelector(
            "#mod-welcome, #mod-message, sl-modal, dialog[open]",
        )
    ) {
        window.setTimeout(showChangelog, 500);
        return;
    }
    const dark =
        document.documentElement.classList.contains("dark") ||
        document.documentElement.classList.contains("night");
    const dialog = document.createElement("dialog");
    dialog.id = "mod-ce-changelog";
    dialog.setAttribute("aria-labelledby", "mod-ce-changelog-title");
    const release = releases[version];
    const entries = release?.changes ?? [];
    dialog.innerHTML = `
        <style>
            #mod-ce-changelog { --cl-bg:var(--bg-elevated-none, ${dark ? "#20262d" : "#ffffff"}); --cl-border:var(--border-neutral-normal, ${dark ? "#39434d" : "#d8e0e8"}); --cl-text:${dark ? "#e1e6eb" : "#263746"}; --cl-muted:${dark ? "#b6c0cb" : "#566777"}; --cl-card:var(--bg-neutral-weakest, ${dark ? "#252d35" : "#f5f7f9"}); --cl-accent:var(--action-primary-normal, var(--fg-primary-normal, ${dark ? "#66b2fa" : "#006bc9"})); --cl-icon:color-mix(in srgb, var(--cl-accent) ${dark ? "18%" : "12%"}, transparent); box-sizing:border-box; width:432px; max-width:calc(100% - 32px); max-height:calc(100% - 32px); margin:auto; padding:16px 16px 24px; border:1px solid var(--cl-border); border-radius:12px; background:var(--cl-bg); color:var(--cl-text); color-scheme:${dark ? "dark" : "light"}; font:inherit; overflow:auto; user-select:none; -webkit-user-select:none; animation:cl-enter .3s cubic-bezier(.2,.8,.2,1); }
            #mod-ce-changelog { scrollbar-width:thin; scrollbar-color:var(--cl-border) var(--cl-bg); overscroll-behavior:contain; }
            #mod-ce-changelog::-webkit-scrollbar { width:8px; }
            #mod-ce-changelog::-webkit-scrollbar-track { background:var(--cl-bg); border-radius:12px; }
            #mod-ce-changelog::-webkit-scrollbar-thumb { background:var(--cl-border); border:2px solid var(--cl-bg); border-radius:12px; }
            #mod-ce-changelog::-webkit-scrollbar-thumb:hover { background:var(--cl-muted); }
            #mod-ce-changelog::-webkit-scrollbar-corner { background:var(--cl-bg); }
            #mod-ce-changelog * { user-select:none; -webkit-user-select:none; }
            #mod-ce-changelog::backdrop { background:#0009; animation:cl-backdrop .25s ease both; }
            #mod-ce-changelog .content { display:flex; flex-direction:column; gap:16px; }
            #mod-ce-changelog .cl-header { display:flex; flex-direction:column; align-items:center; gap:8px; text-align:center; }
            #mod-ce-changelog .titel { font-size:16px; font-weight:600; color:inherit; }
            #mod-ce-changelog .cl-logo { display:grid; place-items:center; width:112px; height:100px; margin:6px 0; background:transparent; color:var(--cl-accent); animation:cl-logo .55s cubic-bezier(.2,.8,.2,1) both; }
            #mod-ce-changelog .cl-logo svg { width:100px; height:100px; }
            #mod-ce-changelog .cl-version { display:inline-block; border-radius:6px; padding:4px 10px; background:var(--cl-icon); color:var(--cl-accent); font-size:13px; font-weight:600; animation:cl-row .3s .12s both; }
            #mod-ce-changelog .omschrijving { margin:0; color:inherit; font-size:14px; line-height:1.4; animation:cl-row .3s .1s both; }
            #mod-ce-changelog .cl-holiday { display:flex; align-items:center; justify-content:center; gap:7px; text-align:center; font-size:14px; font-weight:600; color:var(--cl-text); animation:cl-row .45s .15s both; }
            #mod-ce-changelog .cl-holiday[hidden] { display:none; }
            #mod-ce-changelog .cl-holiday span { display:inline-block; animation:cl-holiday-spark 2.8s ease-in-out infinite; }
            #mod-ce-changelog .cl-holiday span:last-child { animation-delay:.4s; }
            @keyframes cl-holiday-spark { 0%,100% { transform:scale(1) rotate(-8deg); opacity:.8; } 50% { transform:scale(1.18) rotate(8deg); opacity:1; } }
            #mod-ce-changelog .cl-entry strong:only-child { margin-bottom:0; }
            #mod-ce-changelog .cl-entry a { color:inherit; font-weight:600; text-decoration:underline; }
            #mod-ce-changelog .cl-entries { display:flex; flex-direction:column; gap:8px; }
            #mod-ce-changelog .cl-entry { display:flex; align-items:center; gap:12px; padding:12px; border:1px solid var(--cl-border); border-radius:6px; background:var(--cl-card); animation:cl-row .35s both; animation-delay:calc(100ms + var(--cl-index) * 65ms); transition:background .18s, border-color .18s, translate .18s; }
            #mod-ce-changelog .cl-entry:hover { translate:0 -2px; border-color:var(--cl-accent); }
            #mod-ce-changelog .cl-icon { display:grid; place-items:center; flex:0 0 40px; height:40px; border-radius:6px; background:var(--cl-icon); color:var(--cl-accent); transition:transform .2s; }
            #mod-ce-changelog .cl-entry:hover .cl-icon { transform:scale(1.09) rotate(-4deg); }
            #mod-ce-changelog .cl-entry strong { display:block; font-size:14px; margin-bottom:4px; color:inherit; }
            #mod-ce-changelog .cl-entry p { margin:0; font-size:13px; line-height:1.4; color:var(--cl-muted); }
            #mod-ce-changelog .cl-entry.cl-community { position:relative; isolation:isolate; overflow:hidden; align-items:flex-start; border-color:#d5a72e; border-left-width:4px; background:linear-gradient(115deg,#fff0b5,#ffe09a,#fff8d9,#ffd77a,#fff0b5); background-size:300% 100%; color:#513700; animation:cl-row .35s both,cl-gold 7s ease-in-out infinite; animation-delay:calc(100ms + var(--cl-index) * 65ms),0s; }
            #mod-ce-changelog .cl-community::before { content:""; position:absolute; inset:0; z-index:-1; pointer-events:none; background:radial-gradient(circle at 20% 30%,#ffffffbb 0 1px,transparent 2px),radial-gradient(circle at 75% 65%,#ffffff99 0 1.5px,transparent 2.5px); background-size:49px 53px,79px 71px; animation:cl-snow 12s linear infinite; }
            #mod-ce-changelog .cl-community .cl-icon { background:#f6c95d; color:#694500; box-shadow:0 0 12px #d5a72e55; }
            #mod-ce-changelog .cl-community p { color:#604614; }
            @keyframes cl-gold { 0%,100% { background-position:0% 50%; } 50% { background-position:100% 50%; } }
            #mod-ce-changelog .cl-community-tag { display:inline-flex; align-items:center; gap:5px; margin-bottom:8px; padding:4px 8px; border:1px solid #d5a72e; border-radius:5px; background:#fff5ce; color:#694500; font-size:11px; font-weight:700; }
            #mod-ce-changelog .cl-community-tag svg { width:14px; height:14px; }
            #mod-ce-changelog .cl-entry.cl-rollscape { border:2px solid #53b67e; background:linear-gradient(120deg,#153b32,#28644b,#193d32); background-size:250% 100%; color:#f1fff5; animation:cl-row .35s both,cl-gold 6s ease-in-out infinite; box-shadow:0 3px 12px #24985a30; }
            #mod-ce-changelog .cl-rollscape .cl-icon { background:#ffffff18; }
            #mod-ce-changelog .cl-rollscape p { color:#d5f3df; }
            #mod-ce-changelog .cl-entry.cl-discord {border:2px solid #818bff;background:linear-gradient(120deg,#23243c,#353a80);color:#fff;animation:cl-discord-glow 3s ease-in-out infinite; }
            #mod-ce-changelog .cl-discord p {color:#e3e5ff}
            #mod-ce-changelog .cl-discord a {display:inline-block;margin-top:8px;color:#c9ceff;text-decoration:underline;overflow-wrap:anywhere}
            #mod-ce-changelog .cl-discord .cl-icon {background:#5865f2}
            @keyframes cl-discord-glow {0%,100%{box-shadow:0 0 5px #5865f255}50%{box-shadow:0 0 15px #818bff99}}
            @media(prefers-reduced-motion:reduce){#mod-ce-changelog .cl-entry.cl-discord{animation:none}}
            #mod-ce-changelog .cl-entry.cl-renewed { border-color:${dark ? "#397c59" : "#8bc9a0"}; border-left-width:4px; background:${dark ? "#203d30" : "#eaf8ee"}; color:${dark ? "#d9f5e3" : "#245b39"}; }
            #mod-ce-changelog .cl-renewed .cl-icon { background:${dark ? "#315b43" : "#c9ebd4"}; color:${dark ? "#b8efc9" : "#247342"}; }
            #mod-ce-changelog .cl-renewed p { color:${dark ? "#c0ddca" : "#38654a"}; }
            #mod-ce-changelog .cl-renewed strong { display:flex; flex-wrap:wrap; align-items:center; gap:6px; }
            #mod-ce-changelog .cl-renewed-tag { display:inline-block; margin-left:auto; padding:2px 7px; border:1px solid ${dark ? "#508e68" : "#9bd3ad"}; border-radius:5px; background:${dark ? "#315b43" : "#d1efda"}; color:${dark ? "#c9f5d6" : "#23643b"}; font-size:10px; font-weight:600; line-height:1.4; }
            #mod-ce-changelog .cl-feedback { margin:0; padding:4px 4px 0; text-align:center; font-size:13px; line-height:1.5; color:var(--cl-muted); animation:cl-row .35s .2s both; }
            #mod-ce-changelog .cl-feedback a { color:var(--cl-accent); font-weight:600; text-decoration:underline; text-underline-offset:2px; }
            #mod-ce-changelog .cl-feedback a:hover { opacity:.8; }
            #mod-ce-changelog .buttons { display:flex; animation:cl-row .3s .2s both; }
            #mod-ce-changelog .buttons hmy-button { flex:1; min-width:0; }
            #mod-ce-changelog .cl-done { width:100%; min-height:40px; padding:8px; border:1px solid transparent; border-radius:6px; background:var(--cl-accent); color:#ffffff; font:inherit; font-size:14px; font-weight:600; cursor:pointer; transition:filter .15s,transform .15s; }
            #mod-ce-changelog .cl-done:disabled { opacity:1!important; background:#9ca3af!important; color:#fff!important; cursor:default!important; filter:none; transform:none; }
            #mod-ce-changelog .cl-done:hover:not(:disabled) { filter:brightness(1.1); }
            #mod-ce-changelog .cl-done:active:not(:disabled) { transform:scale(.98); }
            #mod-ce-changelog.cl-closing { animation:cl-exit .18s ease both; pointer-events:none; }
            #mod-ce-changelog.cl-closing::backdrop { animation:cl-backdrop .18s reverse both; }
            @keyframes cl-enter { from { opacity:0; transform:translateY(12px) scale(.97); } to { opacity:1; transform:none; } }
            @keyframes cl-exit { to { opacity:0; transform:translateY(8px) scale(.98); } }
            @keyframes cl-backdrop { from { opacity:0; } to { opacity:1; } }
            @keyframes cl-logo { from { opacity:0; transform:scale(.75) rotate(-12deg); } 70% { transform:scale(1.05) rotate(2deg); } to { opacity:1; transform:none; } }
            @keyframes cl-row { from { opacity:0; transform:translateY(8px); } to { opacity:1; transform:none; } }
            #mod-ce-changelog .cl-entry.cl-winter { position:relative; isolation:isolate; overflow:hidden; border-color:#79bde9; background:linear-gradient(115deg,#18354d,#315e7e,#203e5b,#18354d); background-size:300% 100%; animation:cl-row .35s both, cl-frost 8s ease-in-out infinite; animation-delay:calc(100ms + var(--cl-index) * 65ms),0s; }
            #mod-ce-changelog .cl-winter::before { content:""; position:absolute; inset:0; z-index:-1; pointer-events:none; background:radial-gradient(circle at 15% 25%,#d7f4ff99 0 1px,transparent 2px),radial-gradient(circle at 75% 65%,#d7f4ff88 0 1.5px,transparent 2.5px); background-size:57px 51px,83px 71px; animation:cl-snow 9s linear infinite; opacity:.55; }
            #mod-ce-changelog .cl-winter .cl-icon { background:#173a55; color:#d9f5ff; box-shadow:0 0 12px #8bd8ff44; }
            #mod-ce-changelog .cl-winter strong { display:flex; flex-wrap:wrap; align-items:center; gap:6px; color:#f4fbff; }
            #mod-ce-changelog .cl-winter p { color:#e0effa; }
            #mod-ce-changelog .cl-winter-tag { display:inline-block; padding:2px 7px; border:1px solid #9edaff88; border-radius:5px; background:#b9e7ff; color:#18354d; font-size:10px; font-weight:600; line-height:1.4; }
            @keyframes cl-frost { 0%,100% { background-position:0% 50%; } 50% { background-position:100% 50%; } }
            #mod-ce-changelog .cl-entry.cl-christmas-countdown { position:relative; isolation:isolate; overflow:hidden; border:1px solid #e3a1a7; background:linear-gradient(115deg,#fff,#ffe0e3,#fff5f5,#fff); background-size:300% 100%; color:#812332; animation:cl-row .35s both,cl-gold 7s ease-in-out infinite; animation-delay:calc(100ms + var(--cl-index) * 65ms),0s; }
            #mod-ce-changelog .cl-christmas-countdown::before { content:""; position:absolute; inset:0; z-index:-1; pointer-events:none; background:radial-gradient(circle,#fff 0 2px,transparent 3px); background-size:35px 39px; animation:cl-snow 12s linear infinite; }
            #mod-ce-changelog .cl-christmas-countdown .cl-icon { background:#b6323d; color:#fff; }
            #mod-ce-changelog .cl-christmas-countdown p { color:#812332; }
            #mod-ce-changelog .cl-entry.cl-christmas { position:relative; isolation:isolate; overflow:hidden; border:2px solid #c6a65e; background:linear-gradient(120deg,#193d30,#285940,#793b3e,#193d30); background-size:300% 100%; color:#fff5df; animation:cl-row .35s both,cl-gold 8s ease-in-out infinite; animation-delay:calc(100ms + var(--cl-index) * 65ms),0s; }
            #mod-ce-changelog .cl-christmas::before { content:""; position:absolute; inset:0; z-index:-1; pointer-events:none; background:radial-gradient(circle at 15% 25%,#fff9 0 1px,transparent 2px),radial-gradient(circle at 75% 65%,#ffe2a0aa 0 1.5px,transparent 2.5px); background-size:57px 51px,83px 71px; animation:cl-snow 9s linear infinite; }
            #mod-ce-changelog .cl-christmas .cl-icon { background:#f4dfaa; color:#28543a; }
            #mod-ce-changelog .cl-christmas p { color:#fff1d8; }
            @keyframes cl-snow { from { background-position:0 0,0 0; } to { background-position:57px 102px,-83px 142px; } }
            @media(prefers-reduced-motion:reduce) { #mod-ce-changelog, #mod-ce-changelog *, #mod-ce-changelog::backdrop { animation:none !important; transition:none !important; } }
        </style>
        <div class="content">
            <div class="cl-header"><span class="titel" id="mod-ce-changelog-title" tabindex="-1" autofocus>Nieuw in Somtoday Mod CE</span><div class="cl-logo"><svg viewBox="0 0 112 112" aria-hidden="true"><rect x="14" y="30" width="84" height="72" rx="9" fill="#59a9e5"/><rect x="24" y="10" width="64" height="74" rx="7" fill="#d0eaff"/><path d="M36 30h40M36 43h40M36 56h24" stroke="#4289c1" stroke-width="5" stroke-linecap="round"/><circle cx="80" cy="81" r="22" fill="#19354c"/><path d="m70 81 7 7 13-15" stroke="#8dcaff" stroke-width="5" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg></div><span class="cl-version"></span></div>
            <span class="omschrijving cl-intro"></span>
            <div class="cl-holiday" hidden><span aria-hidden="true">🎄</span>Somtoday Mod CE wenst je fijne feestdagen!<span aria-hidden="true">✨</span></div>
            <div class="cl-entries"></div>
            <p class="cl-feedback">Heb je zelf nog ideeën voor Somtoday Mod CE? Deel je suggestie op ons <a href="https://smce.bjarnos.dev/" target="_blank" rel="noopener noreferrer">ideeënbord</a>!</p>
            <div class="buttons"><hmy-button mode="secondary"><button type="button" class="secondary normal center cl-done">Verder naar Somtoday</button></hmy-button></div>
        </div>`;
    const versionEl = dialog.querySelector(".cl-version");
    if (versionEl) versionEl.textContent = `Versie ${version}`;
    const titleEl = dialog.querySelector("#mod-ce-changelog-title");
    if (titleEl)
        titleEl.textContent = release?.title ?? "Nieuw in Somtoday Mod CE";
    const introEl = dialog.querySelector(".cl-intro");
    if (introEl) {
        introEl.textContent =
            release?.intro ??
            "Bedankt dat je Somtoday Mod Community Edition gebruikt!";
    }
    const holiday = dialog.querySelector<HTMLElement>(".cl-holiday");
    if (holiday) holiday.hidden = version !== "6.4.7";
    const list = dialog.querySelector(".cl-entries");
    if (list) {
        entries.forEach((entry, index) => {
            const row = document.createElement("div");
            row.className = "cl-entry";
            row.style.setProperty("--cl-index", String(index));

            const iconWrap = document.createElement("div");
            iconWrap.className = "cl-icon";
            iconWrap.innerHTML = icon(entry.icon);

            const body = document.createElement("div");
            const strong = document.createElement("strong");
            strong.textContent = entry.title;
            if (entry.icon === "rollscape") row.classList.add("cl-rollscape");
            if (entry.icon === "christmasCountdown")
                row.classList.add("cl-christmas-countdown");
            if (entry.icon === "christmas") row.classList.add("cl-christmas");
            if (entry.icon === "snowflake") {
                row.classList.add("cl-winter");
                const tag = document.createElement("span");
                tag.className = "cl-winter-tag";
                tag.textContent = "Tijdelijk";
                strong.append(tag);
            }
            if (entry.renewed) {
                if (!entry.communitySuggestion) row.classList.add("cl-renewed");
                const tag = document.createElement("span");
                tag.className = "cl-renewed-tag";
                tag.textContent = "Vernieuwd";
                strong.append(tag);
            }
            const desc = document.createElement("p");
            desc.textContent = entry.description;
            const feedbackText = "ideeënbord!";
            if (entry.description.endsWith(feedbackText)) {
                desc.textContent = entry.description.slice(0, -feedbackText.length);
                const feedbackLink = document.createElement("a");
                feedbackLink.href = "https://smce.bjarnos.dev/";
                feedbackLink.target = "_blank";
                feedbackLink.rel = "noopener noreferrer";
                feedbackLink.textContent = "ideeënbord";
                desc.append(feedbackLink, "!");
            }
            if (entry.discord) {
                row.classList.add("cl-discord");
                iconWrap.innerHTML = `<img src="${window.getResource("discord.png")}" alt="" style="width:24px;height:24px">`;
                const link = document.createElement("a");
                link.href = "https://discord.gg/FmwAYCBaDW";
                link.textContent = link.href;
                link.target = "_blank";
                link.rel = "noopener noreferrer";
                desc.append(document.createElement("br"), link);
            }
            if (entry.communitySuggestion) {
                row.classList.add("cl-community");
                const tag = document.createElement("span");
                tag.className = "cl-community-tag";
                tag.innerHTML = icon("idea");
                tag.append("Idee van het ideeënbord");
                body.append(tag);
            }
            body.append(strong);
            if (entry.description || entry.discord) body.append(desc);

            row.append(iconWrap, body);
            list.append(row);
        });
        if (!entries.length) {
            list.textContent =
                "Voor deze versie zijn nog geen release-notities toegevoegd.";
        }
    }
    dialog.addEventListener("close", () => {
        dialog.remove();
    });
    const close = () => {
        if (dialog.classList.contains("cl-closing")) return;
        if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
            dialog.close();
            return;
        }
        dialog.classList.add("cl-closing");
        window.setTimeout(() => dialog.close(), 180);
    };
    dialog.querySelector(".cl-done")?.addEventListener("click", close);
    dialog.addEventListener("cancel", (event) => {
        event.preventDefault();
        close();
    });
    document.body.append(dialog);
    dialog.showModal();
    const doneButton = dialog.querySelector<HTMLButtonElement>(".cl-done");
    if (doneButton) {
        doneButton.textContent = manual ? "Sluiten" : "Verder naar Somtoday";
    }
    dialog
        .querySelector<HTMLElement>("#mod-ce-changelog-title")
        ?.focus({ preventScroll: true });
    dialog.scrollTop = 0;
    shown = true;
    set(seenKey, version);
}

export function communityChangelog() {
    if (!isExtension || pending || !version) return;
    if (
        (storageMethod === "extension" || storageMethod === "indexedDB") &&
        !data
    )
        return;
    if (get(seenKey) === version) return;
    pending = true;
    window.setTimeout(showChangelog, 700);
}
