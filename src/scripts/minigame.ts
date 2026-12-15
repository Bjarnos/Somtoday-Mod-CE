// MINIGAME
// Platformer minigame
import { id, tn } from "./shorthand_functions";
import { startSom2048 } from "./som2048";
import { startTheEscape } from "./the_escape";

export function chooseGame() {
    if (
        document.getElementById("mod-game-picker") ||
        document.getElementById("legacy-game") ||
        document.getElementById("mod-som2048") ||
        document.getElementById("mod-escape-menu")
    )
        return;
    const picker = document.createElement("dialog");
    picker.id = "mod-game-picker";
    picker.setAttribute("aria-labelledby", "mod-game-picker-title");
    picker.innerHTML = `<style>
        #mod-game-picker { width:min(900px,calc(100vw - 32px)); max-height:calc(100dvh - 32px); box-sizing:border-box; border:0; border-radius:14px; padding:24px; background:var(--bg-elevated-none,#fff); color:var(--fg-on-neutral-none,#18334b); font:inherit; text-align:center; }
        #mod-game-picker::backdrop { background:#0008; }
        #mod-game-picker[open] { animation:mod-picker-enter .28s cubic-bezier(.2,.8,.2,1); }
        #mod-game-picker h2 { margin:0 0 20px; font-size:24px; }
        #mod-game-picker .game-grid { display:grid; grid-template-columns:repeat(3,minmax(0,1fr)); align-items:center; gap:14px; }
        #mod-game-picker .game-card { display:flex; flex-direction:column; gap:16px; align-items:center; padding:12px 12px 20px; border:1px solid var(--border-neutral-normal,#dce1e6); border-radius:18px; background:var(--bg-elevated-none,#fff); color:inherit; font:inherit; cursor:pointer; box-shadow:0 2px 6px #00000012; transition:transform .2s,box-shadow .2s,border-color .2s; min-width:0; }
        #mod-game-picker .game-card:hover { transform:translateY(-4px); box-shadow:0 8px 18px #0002; border-color:var(--fg-primary-normal,#0067c2); }
        #mod-game-picker .game-card:active { transform:scale(.98); }
        #mod-game-picker .game-card:focus-visible,#mod-game-picker .game-cancel:focus-visible { outline:2px solid var(--fg-primary-normal,#0067c2); outline-offset:3px; }
        #mod-game-picker .game-cover { width:100%; aspect-ratio:1; border-radius:12px; overflow:hidden; display:block; object-fit:cover; background:#dce4ea; }
        #mod-game-picker .game-card-featured .game-cover { aspect-ratio:1; background:radial-gradient(circle at 50% 40%,#285b48,#102d25); display:grid; place-items:center; }
        #mod-game-picker .game-card-featured .rollscape-mark { width:68%; height:68%; filter:drop-shadow(0 6px 12px #0005); }
        #mod-game-picker .game-name { font-size:18px; font-weight:600; }
        #mod-game-picker .game-cancel { margin-top:18px; border:0; border-radius:8px; padding:9px 20px; background:transparent; color:inherit; font:inherit; cursor:pointer; transition:background .18s; }
        #mod-game-picker .game-cancel:hover { background:var(--bg-neutral-weakest,#edf2f6); }
        @keyframes mod-picker-enter { from { opacity:0; transform:translateY(10px) scale(.97); } to { opacity:1; transform:none; } }
        @media(max-width:560px) { #mod-game-picker .game-grid { grid-template-columns:repeat(2,minmax(0,1fr)); } #mod-game-picker { padding:16px; } #mod-game-picker .game-grid { gap:8px; } #mod-game-picker .game-card { padding:8px 8px 14px; } #mod-game-picker .game-name { font-size:15px; } }
        @media(prefers-reduced-motion:reduce) { #mod-game-picker,#mod-game-picker * { animation:none!important; transition:none!important; } }
    </style><h2 id="mod-game-picker-title">Kies een game</h2><div class="game-grid">
        <button type="button" class="game-card" data-game="the-escape"><img class="game-cover" alt=""><span class="game-name">The Escape</span></button>
        <button type="button" class="game-card" data-game="som2048"><svg class="game-cover" viewBox="0 0 240 240" aria-hidden="true"><rect width="240" height="240" fill="#a7bacb"/>${[
            2, 4, 0, 0, 8, 16, 2, 0, 32, 64, 4, 0, 128, 256, 512, 2048,
        ]
            .map((n, i) => {
                const x = 8 + (i % 4) * 58,
                    y = 8 + Math.floor(i / 4) * 58;
                const colors = [
                    "#e8f2fc",
                    "#d0e7fc",
                    "#a8d4fa",
                    "#79baf3",
                    "#4299e6",
                    "#1976c9",
                    "#0960a9",
                    "#07518d",
                    "#124474",
                    "#233c77",
                    "#4b3b8c",
                ];
                return `<rect x="${x}" y="${y}" width="50" height="50" rx="6" fill="${n ? colors[Math.log2(n) - 1] : "#ffffff40"}"/>${n ? `<text x="${x + 25}" y="${y + 26}" dominant-baseline="middle" text-anchor="middle" font-family="sans-serif" font-weight="bold" font-size="${n >= 1000 ? 17 : 22}" fill="${n >= 32 ? "white" : "#18334b"}">${n}</text>` : ""}`;
            })
            .join("")}</svg><span class="game-name">Som2048</span></button>
        <button type="button" class="game-card game-card-featured" data-game="rollscape" aria-label="RollScape openen in een nieuw tabblad"><span class="game-cover"><svg class="rollscape-mark" viewBox="0 0 64 64" aria-hidden="true"><path d="M7 53 24 30h16l17 23H7Z" fill="#285b48"/><path d="m7 53 17-23m8 23V30m25 23L40 30M15 42h34" fill="none" stroke="#a7e6bc" stroke-width="2.5"/><circle cx="32" cy="21" r="15" fill="#f3b84e"/><circle cx="28" cy="17" r="7" fill="#ffe5a0" opacity=".65"/></svg></span><span class="game-name">RollScape</span></button>
    </div><button type="button" class="game-cancel" data-game="close">Annuleren</button>`;
    const cover = picker.querySelector<HTMLImageElement>(
        '[data-game="the-escape"] img.game-cover',
    );
    if (cover) cover.src = window.getResource("images/the-escape.webp");
    picker.querySelectorAll<HTMLButtonElement>("button").forEach((button) => {
        button.addEventListener("click", () => {
            picker.close();
            picker.remove();
            if (button.dataset.game === "som2048") startSom2048();
            else if (button.dataset.game === "the-escape") startTheEscape();
            else if (button.dataset.game === "rollscape")
                window.open(
                    "https://cozynxis.github.io/RollScape/",
                    "_blank",
                    "noopener,noreferrer",
                );
        });
    });
    picker.addEventListener("close", () => picker.remove(), { once: true });
    document.body.append(picker);
    picker.showModal();
}

export function errorPage(): void {
    const button = tn("hmy-button", 0) as HTMLElement | null;
    if (button && !id("mod-play-game")) {
        const card = document.createElement("section");
        card.id = "mod-error-card";
        card.innerHTML = `<style>
            #mod-error-card{position:fixed;inset:0;z-index:100;display:grid;place-items:center;padding:24px;box-sizing:border-box;background:var(--bg-neutral-weakest,#f2f6fa);color:var(--fg-on-neutral-none,#18334b);font:inherit}
            #mod-error-card .error-card{width:min(420px,100%);box-sizing:border-box;padding:32px;border:1px solid var(--border-neutral-normal,#dce5ed);border-radius:20px;background:var(--bg-elevated-none,#fff);box-shadow:0 12px 40px #173a5812;text-align:center;animation:mod-error-in .28s ease}
            #mod-error-card .error-icon{display:grid;place-items:center;width:76px;height:76px;margin:0 auto 22px;border-radius:22px;background:var(--bg-primary-weakest,#e2f1fc);color:var(--fg-primary-normal,#0067c2)}
            #mod-error-card h1{font-size:23px;margin:0 0 10px;color:inherit}
            #mod-error-card p{font-size:14px;line-height:1.6;margin:0 0 24px;opacity:.8}
            #mod-error-card button{display:flex;align-items:center;justify-content:center;gap:10px;width:100%;min-height:48px;border:1px solid transparent;border-radius:10px;padding:12px;font:inherit;font-weight:600;cursor:pointer;transition:filter .15s,transform .15s}
            #mod-error-card button:hover{filter:brightness(.94)}#mod-error-card button:active{transform:scale(.98)}
            #mod-error-card button:focus-visible{outline:2px solid var(--fg-primary-normal,#0067c2);outline-offset:3px}
            #mod-error-card .error-retry{background:var(--action-primary-normal,#0067c2);color:white}
            #mod-play-game{margin-top:10px;background:var(--bg-primary-weakest,#e2f1fc);color:var(--fg-primary-normal,#0067c2)}
            #mod-error-card small{display:block;margin-top:22px;opacity:.6;font-size:12px}
            @keyframes mod-error-in{from{opacity:0;transform:translateY(8px) scale(.98)}to{opacity:1;transform:none}}
            @media(prefers-reduced-motion:reduce){#mod-error-card *{animation:none!important;transition:none!important}}
        </style><div class="error-card"><div class="error-icon"><svg width="38" height="38" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"><circle cx="12" cy="12" r="9"/><path d="M12 7v6m0 4h.01"/></svg></div><h1>Er gaat iets niet goed</h1><p>Er is een onverwachte fout opgetreden.<br>Probeer het opnieuw of speel ondertussen een game.</p><button type="button" class="error-retry"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M20 7v5h-5M20 12a8 8 0 1 0-2 6"/></svg>Opnieuw proberen</button><button type="button" id="mod-play-game"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="6" width="18" height="12" rx="4"/><path d="M7 12h6m-3-3v6m6-4h.01m2 3h.01"/></svg>Speel een game</button><small>Somtoday Mod CE</small></div>`;
        card.querySelector(".error-retry")?.addEventListener("click", () => button.click());
        document.body.append(card);

        id("mod-play-game")?.addEventListener("click", () => {
            chooseGame();
        });

        const hashGame = window.location.hash.startsWith("#mod-play=")
            ? window.location.hash.slice("#mod-play=".length)
            : "";
        const params = new URLSearchParams(window.location.search);
        const queryGame = params.get("mod-play");
        const autoGame = hashGame || queryGame;

        if (autoGame || window.location.hash === "#mod-play") {
            if (autoGame === "som2048") startSom2048();
            else if (autoGame === "the-escape") startTheEscape();
            else chooseGame();
            if (window.location.hash === "#mod-play") {
                history.replaceState(
                    "",
                    document.title,
                    window.location.pathname + window.location.search,
                );
            }
        }
    }
}
