// MINIGAME
// Platformer minigame
import { id, tn } from "./shorthand_functions";
import { startTheEscape } from "./the_escape";
import { startSom2048 } from "./som2048";

export function chooseGame() {
    if (document.getElementById("mod-game-picker") || document.getElementById("legacy-game") || document.getElementById("mod-som2048")) return;
    const picker = document.createElement("dialog");
    picker.id = "mod-game-picker";
    picker.innerHTML = `<style>#mod-game-picker{width:min(440px,calc(100vw - 32px));box-sizing:border-box;border:1px solid var(--border-neutral-normal,#d0d9e3);border-radius:16px;padding:24px;background:var(--bg-elevated-none,#fff);color:var(--fg-on-neutral-none,#18334b);font:inherit}#mod-game-picker::backdrop{background:#14283d99}#mod-game-picker button{display:block;width:100%;text-align:left;padding:14px;margin-top:12px;border:1px solid var(--border-neutral-normal,#d0d9e3);border-radius:10px;background:var(--bg-primary-weakest,#e2f1fc);color:inherit;font:inherit;cursor:pointer;transition:transform .18s}#mod-game-picker button:hover{transform:translateY(-2px)}#mod-game-picker small{display:block;margin-top:5px}#mod-game-picker h2{margin:0 0 16px}</style><h2>Kies een game</h2><button type="button" data-game="the-escape"><strong>The Escape</strong><small>De originele Somtoday-platformer</small></button><button type="button" data-game="som2048"><strong>Som2048</strong><small>Combineer tegels en bereik 2048</small></button><button type="button" data-game="close">Sluiten</button>`;
    picker.querySelectorAll<HTMLButtonElement>("button").forEach(button => button.addEventListener("click", () => {
        picker.close();
        picker.remove();
        if (button.dataset.game === "som2048") startSom2048();
        else if (button.dataset.game === "the-escape") startTheEscape();
    }));
    picker.addEventListener("close", () => picker.remove(), {once:true});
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
