// MINIGAME
// Platformer minigame
import { id, tn } from "./shorthand_functions";
import { startSom2048 } from "./som2048";
import { startTheEscape } from "./the_escape";

export function chooseGame() {
    if (
        document.getElementById("mod-game-picker") ||
        document.getElementById("legacy-game") ||
        document.getElementById("mod-som2048")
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
        #mod-game-picker .game-grid { display:grid; grid-template-columns:minmax(0,1fr) minmax(0,1.35fr) minmax(0,1fr); align-items:center; gap:14px; }
        #mod-game-picker .game-card { display:flex; flex-direction:column; gap:16px; align-items:center; padding:12px 12px 20px; border:1px solid var(--border-neutral-normal,#dce1e6); border-radius:18px; background:var(--bg-elevated-none,#fff); color:inherit; font:inherit; cursor:pointer; box-shadow:0 2px 6px #00000012; transition:transform .2s,box-shadow .2s,border-color .2s; min-width:0; }
        #mod-game-picker .game-card:hover { transform:translateY(-4px); box-shadow:0 8px 18px #0002; border-color:var(--fg-primary-normal,#0067c2); }
        #mod-game-picker .game-card:active { transform:scale(.98); }
        #mod-game-picker .game-card:focus-visible,#mod-game-picker .game-cancel:focus-visible { outline:2px solid var(--fg-primary-normal,#0067c2); outline-offset:3px; }
        #mod-game-picker .game-cover { width:100%; aspect-ratio:1; border-radius:12px; overflow:hidden; display:block; object-fit:cover; background:#dce4ea; }
        #mod-game-picker .game-card-featured { justify-self:center; width:100%; box-sizing:border-box; position:relative; border:3px solid #22b85c; gap:10px; box-shadow:0 0 0 3px #22b85c26,0 5px 18px #16994b35; }
        #mod-game-picker .game-card-featured:hover { border-color:#16c75b; box-shadow:0 0 0 4px #22b85c35,0 8px 24px #16994b55; }
        #mod-game-picker .game-card-featured .game-cover { aspect-ratio:1; background:radial-gradient(circle at 50% 40%,#285b48,#102d25); display:grid; place-items:center; }
        #mod-game-picker .game-card-featured .rollscape-mark { width:68%; height:68%; filter:drop-shadow(0 6px 12px #0005); }
        #mod-game-picker .game-popular { position:absolute; top:18px; right:18px; z-index:1; padding:7px 12px; border:1px solid #a5f5bd; border-radius:8px; background:#087c36; color:#fff; font-size:14px; font-weight:800; box-shadow:0 3px 10px #0006; }
        #mod-game-picker .game-name { font-size:18px; font-weight:600; }
        #mod-game-picker .game-cancel { margin-top:18px; border:0; border-radius:8px; padding:9px 20px; background:transparent; color:inherit; font:inherit; cursor:pointer; transition:background .18s; }
        #mod-game-picker .game-cancel:hover { background:var(--bg-neutral-weakest,#edf2f6); }
        @keyframes mod-picker-enter { from { opacity:0; transform:translateY(10px) scale(.97); } to { opacity:1; transform:none; } }
        @media(max-width:560px) { #mod-game-picker .game-grid { grid-template-columns:repeat(2,minmax(0,1fr)); } #mod-game-picker .game-card-featured { grid-column:1/-1; grid-row:1; max-width:240px; } #mod-game-picker { padding:16px; } #mod-game-picker .game-grid { gap:8px; } #mod-game-picker .game-card { padding:8px 8px 14px; } #mod-game-picker .game-name { font-size:15px; } }
        @media(prefers-reduced-motion:reduce) { #mod-game-picker,#mod-game-picker * { animation:none!important; transition:none!important; } }
    </style><h2 id="mod-game-picker-title">Kies een game</h2><div class="game-grid">
        <button type="button" class="game-card" data-game="the-escape"><img class="game-cover" alt=""><span class="game-name">The Escape</span></button>
        <button type="button" class="game-card game-card-featured" data-game="rollscape" aria-label="RollScape openen in een nieuw tabblad"><span class="game-popular">★ Populair</span><span class="game-cover"><svg class="rollscape-mark" viewBox="0 0 64 64" aria-hidden="true"><path d="M7 53 24 30h16l17 23H7Z" fill="#285b48"/><path d="m7 53 17-23m8 23V30m25 23L40 30M15 42h34" fill="none" stroke="#a7e6bc" stroke-width="2.5"/><circle cx="32" cy="21" r="15" fill="#f3b84e"/><circle cx="28" cy="17" r="7" fill="#ffe5a0" opacity=".65"/></svg></span><span class="game-name">RollScape</span></button>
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
    </div><button type="button" class="game-cancel" data-game="close">Annuleren</button>`;
    const cover = picker.querySelector<HTMLImageElement>('[data-game="the-escape"] img.game-cover');
    if (cover) cover.src = window.getResource("images/the-escape.webp");
    picker.querySelectorAll<HTMLButtonElement>("button").forEach((button) => {
        button.addEventListener("click", () => {
            picker.close();
            picker.remove();
            if (button.dataset.game === "som2048") startSom2048();
            else if (button.dataset.game === "the-escape") startTheEscape();
            else if (button.dataset.game === "rollscape") window.open("https://cozynxis.github.io/RollScape/", "_blank", "noopener,noreferrer");
        });
    });
    picker.addEventListener("close", () => picker.remove(), { once: true });
    document.body.append(picker);
    picker.showModal();
}

export function errorPage(): void {
    const button = tn("hmy-button", 0) as HTMLElement | null;
    if (button && !id("mod-play-game")) {
        button.insertAdjacentHTML(
            "afterend",
            '<a id="mod-play-game">Of speel een game</a>',
        );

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
