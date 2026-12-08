import { get, set } from "./save_version_management";

type Tile = { id: number; value: number; row: number; col: number };
type Direction = "left" | "right" | "up" | "down";

export function startSom2048() {
    if (
        document.getElementById("mod-som2048") ||
        document.getElementById("legacy-game")
    )
        return;
    const dialog = document.createElement("dialog");
    dialog.id = "mod-som2048";
    dialog.innerHTML = `<style>
    #mod-som2048 { border:1px solid var(--border-neutral-normal,#d0d9e3); border-radius:20px; padding:24px; width:min(440px,calc(100vw - 32px)); max-height:calc(100dvh - 32px); box-sizing:border-box; background:var(--bg-elevated-none,#fff); color:var(--fg-on-neutral-none,#18334b); font:inherit; overflow:auto; }
    #mod-som2048::backdrop { background:#14283d99; }
    #mod-som2048[open] { animation:s2048-in .24s ease-out; }
    #mod-som2048 .s-head,#mod-som2048 .s-stats { display:flex; align-items:center; justify-content:space-between; gap:12px; }
    #mod-som2048 h2 { margin:0; font-size:30px; color:var(--fg-primary-normal,#0067c2); }
    #mod-som2048 button { font:inherit; cursor:pointer; border:0; border-radius:9px; padding:10px 14px; background:var(--bg-primary-weakest,#e2f1fc); color:var(--fg-primary-normal,#0067c2); transition:transform .15s,filter .15s; }
    #mod-som2048 button:hover { filter:brightness(.94); } #mod-som2048 button:active { transform:scale(.96); }
    #mod-som2048 .s-stats { margin:18px 0 12px; }
    #mod-som2048 .s-stat { flex:1; padding:8px; border-radius:9px; background:var(--bg-neutral-weakest,#edf2f6); text-align:center; font-size:12px; }
    #mod-som2048 .s-stat strong { display:block; font-size:21px; font-variant-numeric:tabular-nums; }
    #mod-som2048 .s-board { position:relative; aspect-ratio:1; background:#a7bacb; border-radius:12px; touch-action:none; user-select:none; overflow:hidden; }
    #mod-som2048 .s-cell,#mod-som2048 .s-tile { position:absolute; width:21.5%; height:21.5%; border-radius:8px; display:grid; place-items:center; }
    #mod-som2048 .s-cell { background:#ffffff40; }
    #mod-som2048 .s-tile { font-weight:800; font-size:clamp(16px,5vw,32px); transition:left .13s ease-out,top .13s ease-out; }
    #mod-som2048 .s-tile.s-new { animation:s2048-pop .18s ease-out; }
    #mod-som2048 .s-tile.s-merged { animation:s2048-merge .2s ease-out; }
    #mod-som2048 .s-status { min-height:22px; margin:12px 0 0; font-weight:600; }
    #mod-som2048 .s-help { font-size:13px; opacity:.75; margin:8px 0 0; }
    #mod-som2048 .s-actions {display:flex;gap:8px;margin:0 0 12px;}
    #mod-som2048 .s-actions button {flex:1;font-size:13px;}
    #mod-som2048 button:disabled {opacity:.45;cursor:default;}
    #mod-som2048 .s-selecting .s-tile {cursor:pointer;outline:2px solid #fff;outline-offset:-3px;animation:s2048-glow 1s infinite alternate;}
    #mod-som2048 .s-selecting .s-tile:hover {filter:brightness(1.15);z-index:2;}
    #mod-som2048 .s-power.s-granted {animation:s2048-grant .6s ease-out;}
    @keyframes s2048-grant {30% {transform:scale(1.08);box-shadow:0 0 0 4px #e69b2266;} }
    #mod-som2048 .s-tile.s-picked {outline:3px solid #e69b22;outline-offset:-3px;}
    @keyframes s2048-glow {to {box-shadow:inset 0 0 16px #fff8;}}
    @keyframes s2048-in { from { opacity:0; transform:translateY(8px) scale(.98); } to { opacity:1; transform:none; } }
    @keyframes s2048-pop { from { opacity:0; transform:scale(.5); } to { opacity:1; transform:scale(1); } }
    @keyframes s2048-merge { 50% { transform:scale(1.13); } }
    @media(prefers-reduced-motion:reduce) { #mod-som2048,#mod-som2048 * { animation:none!important; transition:none!important; } }
    </style><div class="s-head"><h2>Som2048</h2><button type="button" class="s-close" aria-label="Spel sluiten">✕</button></div><div class="s-stats"><div class="s-stat">Score<strong class="s-score">0</strong></div><div class="s-stat">Record<strong class="s-best">0</strong></div><button type="button" class="s-reset">Nieuw spel</button></div><div class="s-actions"><button type="button" class="s-revert">↶ Revert · 1</button><button type="button" class="s-power">Power-up</button></div><div class="s-board" aria-label="2048 speelveld"></div><p class="s-status" aria-live="polite"></p><p class="s-help">Gebruik de pijltjestoetsen, WASD of veeg over het speelveld. Combineer gelijke tegels tot 2048. Maak je voor het eerst een blokje van 128 of hoger, dan krijg je een power-up.</p>`;
    document.body.append(dialog);
    const board = dialog.querySelector(".s-board") as HTMLElement;
    const scoreEl = dialog.querySelector(".s-score") as HTMLElement;
    const bestEl = dialog.querySelector(".s-best") as HTMLElement;
    const status = dialog.querySelector(".s-status") as HTMLElement;
    const listeners = new AbortController();
    const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
    let tiles: Tile[] = [],
        nextId = 0,
        score = 0,
        busy = false,
        won = false;
    let timer: number | undefined;
    type Power = "remove" | "double" | "swap";
    // Power-ups are earned: one for every first-time tile of 128 or higher
    // created by merging. `highest` is the largest tile that has earned one.
    const FIRST_POWER_TILE = 128;
    let powers: Power[] = [],
        highest = FIRST_POWER_TILE / 2;
    let selecting = false,
        picked: number | null = null,
        revertLeft = true;
    let previous: {
        tiles: Tile[];
        score: number;
        won: boolean;
        powers: Power[];
        highest: number;
    } | null = null;
    const revertButton = dialog.querySelector(".s-revert") as HTMLButtonElement;
    const powerButton = dialog.querySelector(".s-power") as HTMLButtonElement;
    const powerNames = {
        remove: "Verwijderen",
        double: "Verdubbelen",
        swap: "Verwisselen",
    };
    function controls() {
        revertButton.disabled = busy || !revertLeft || !previous || selecting;
        revertButton.textContent = "↶ Revert · " + (revertLeft ? 1 : 0);
        const power = powers[0];
        powerButton.disabled = busy || !power;
        powerButton.textContent = selecting
            ? "Annuleren"
            : power
              ? powerNames[power] +
                (powers.length > 1 ? ` (+${powers.length - 1})` : "")
              : "Geen power-up";
        powerButton.title = powers.length
            ? "Power-ups: " + powers.map((p) => powerNames[p]).join(", ")
            : "Maak een blokje van " +
              Math.max(FIRST_POWER_TILE, highest * 2) +
              " voor een power-up";
        board.classList.toggle("s-selecting", selecting);
    }
    function snapshot() {
        previous = {
            tiles: tiles.map((t) => ({ ...t })),
            score,
            won,
            powers: [...powers],
            highest,
        };
    }
    function cancelSelection() {
        selecting = false;
        picked = null;
        nodes.forEach((node) => {
            node.classList.remove("s-picked");
        });
        controls();
    }
    revertButton.onclick = () => {
        if (!previous || !revertLeft || busy || selecting) return;
        tiles = previous.tiles.map((t) => ({ ...t }));
        score = previous.score;
        won = previous.won;
        powers = [...previous.powers];
        highest = previous.highest;
        previous = null;
        revertLeft = false;
        status.textContent = "Laatste zet ongedaan gemaakt.";
        render();
        if (!reduced)
            board.animate(
                [
                    { transform: "scale(.97)", opacity: 0.75 },
                    { transform: "none", opacity: 1 },
                ],
                { duration: 260 },
            );
    };
    powerButton.onclick = () => {
        const power = powers[0];
        if (!power || busy) return;
        if (selecting) {
            cancelSelection();
            status.textContent = "";
            return;
        }
        selecting = true;
        picked = null;
        status.textContent =
            power === "swap"
                ? "Kies twee blokjes om te verwisselen."
                : power === "remove"
                  ? "Kies een blokje om definitief te verwijderen."
                  : "Kies een blokje om te verdubbelen.";
        controls();
    };
    function usePower(id: number) {
        const power = powers[0];
        if (!selecting || !power || busy) return;
        const tile = tiles.find((t) => t.id === id);
        if (!tile) return;
        if (power === "swap" && picked === null) {
            picked = id;
            nodes.get(id)?.classList.add("s-picked");
            return;
        }
        if (power === "swap" && picked === id) {
            picked = null;
            nodes.get(id)?.classList.remove("s-picked");
            return;
        }
        const used = power;
        const other = tiles.find((t) => t.id === picked);
        if (used === "swap" && !other) return;
        powers.shift();
        cancelSelection();
        previous = null;
        if (used === "remove") {
            busy = true;
            controls();
            const finish = () => {
                tiles = tiles.filter((t) => t.id !== id);
                busy = false;
                status.textContent = "Blokje verwijderd!";
                render();
            };
            if (reduced) finish();
            else {
                nodes.get(id)?.animate(
                    [
                        { transform: "scale(1)", opacity: 1 },
                        { transform: "scale(.15) rotate(15deg)", opacity: 0 },
                    ],
                    { duration: 250, fill: "forwards" },
                );
                timer = window.setTimeout(finish, 250);
            }
        } else {
            if (used === "double") tile.value *= 2;
            else if (other) {
                const row = tile.row,
                    col = tile.col;
                tile.row = other.row;
                tile.col = other.col;
                other.row = row;
                other.col = col;
            }
            status.textContent = "Power-up gebruikt!";
            render(new Set([id]));
        }
    }
    let best = Math.max(0, Number(get("som2048Best")) || 0);
    const nodes = new Map<number, HTMLElement>();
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
    const position = (node: HTMLElement, row: number, col: number) => {
        node.style.left = 3 + col * 24.2 + "%";
        node.style.top = 3 + row * 24.2 + "%";
    };
    for (let row = 0; row < 4; row++)
        for (let col = 0; col < 4; col++) {
            const cell = document.createElement("div");
            cell.className = "s-cell";
            position(cell, row, col);
            board.append(cell);
        }
    function spawn() {
        const empty: [number, number][] = [];
        for (let row = 0; row < 4; row++)
            for (let col = 0; col < 4; col++)
                if (!tiles.some((t) => t.row === row && t.col === col))
                    empty.push([row, col]);
        if (!empty.length) return;
        const [row, col] = empty[Math.floor(Math.random() * empty.length)];
        tiles.push({
            id: nextId++,
            value: Math.random() < 0.9 ? 2 : 4,
            row,
            col,
        });
    }
    function render(merged = new Set<number>()) {
        for (const [id, node] of nodes)
            if (!tiles.some((t) => t.id === id)) {
                node.remove();
                nodes.delete(id);
            }
        for (const tile of tiles) {
            let node = nodes.get(tile.id);
            if (!node) {
                node = document.createElement("div");
                node.className = "s-tile s-new";
                node.addEventListener("click", () => usePower(tile.id));
                nodes.set(tile.id, node);
                board.append(node);
            } else
                node.className =
                    "s-tile" + (merged.has(tile.id) ? " s-merged" : "");
            position(node, tile.row, tile.col);
            node.textContent = String(tile.value);
            const level = Math.log2(tile.value) - 1;
            node.style.background = colors[Math.min(level, colors.length - 1)];
            node.style.color = level >= 4 ? "#fff" : "#18334b";
        }
        if (scoreEl.textContent !== String(score) && !reduced)
            scoreEl.animate(
                [{ transform: "scale(1.18)" }, { transform: "scale(1)" }],
                { duration: 230 },
            );
        scoreEl.textContent = String(score);
        if (score > best) {
            best = score;
            set("som2048Best", best);
        }
        bestEl.textContent = String(best);
        if (!won && tiles.some((t) => t.value >= 2048)) {
            won = true;
            status.textContent = "2048 bereikt! Je kunt verder spelen.";
        }
        if (
            tiles.length === 16 &&
            !tiles.some((t) =>
                tiles.some(
                    (u) =>
                        u.value === t.value &&
                        Math.abs(u.row - t.row) + Math.abs(u.col - t.col) === 1,
                ),
            )
        )
            status.textContent =
                "Geen zetten meer. Gebruik een beschikbare hulp of begin opnieuw.";
        controls();
    }
    function reset() {
        window.clearTimeout(timer);
        busy = false;
        won = false;
        score = 0;
        tiles = [];
        status.textContent = "";
        previous = null;
        revertLeft = true;
        selecting = false;
        picked = null;
        powers = [];
        highest = FIRST_POWER_TILE / 2;
        spawn();
        spawn();
        render();
    }
    function move(direction: Direction) {
        if (busy || selecting) return;
        const next: Tile[] = [],
            merged = new Set<number>();
        const destinations = new Map<number, Tile>();
        let gained = 0,
            changed = false;
        for (let line = 0; line < 4; line++) {
            const horizontal = direction === "left" || direction === "right";
            const reverse = direction === "right" || direction === "down";
            const group = tiles
                .filter((t) => (horizontal ? t.row : t.col) === line)
                .sort(
                    (a, b) =>
                        (reverse ? -1 : 1) *
                        ((horizontal ? a.col : a.row) -
                            (horizontal ? b.col : b.row)),
                );
            let slot = 0;
            for (let i = 0; i < group.length; i++) {
                const tile = group[i],
                    index = reverse ? 3 - slot : slot;
                const target = {
                    ...tile,
                    row: horizontal ? line : index,
                    col: horizontal ? index : line,
                };
                if (target.row !== tile.row || target.col !== tile.col)
                    changed = true;
                destinations.set(tile.id, target);
                if (group[i + 1]?.value === tile.value) {
                    const other = group[++i];
                    destinations.set(other.id, target);
                    target.value *= 2;
                    gained += target.value;
                    merged.add(target.id);
                    changed = true;
                }
                next.push(target);
                slot++;
            }
        }
        if (!changed) return;
        snapshot();
        busy = true;
        controls();
        for (const [id, target] of destinations) {
            const node = nodes.get(id);
            if (node) position(node, target.row, target.col);
        }
        const finish = () => {
            tiles = next;
            score += gained;
            const largest = Math.max(
                0,
                ...next.filter((t) => merged.has(t.id)).map((t) => t.value),
            );
            const earned: Power[] = [];
            while (largest > highest) {
                highest *= 2;
                const types: Power[] = ["remove", "double", "swap"];
                earned.push(types[Math.floor(Math.random() * types.length)]);
            }
            if (earned.length) {
                powers.push(...earned);
                status.textContent = `${highest} gemaakt! Nieuwe power-up: ${earned.map((p) => powerNames[p]).join(", ")}.`;
                if (!reduced) {
                    powerButton.classList.remove("s-granted");
                    void powerButton.offsetWidth;
                    powerButton.classList.add("s-granted");
                }
            }
            spawn();
            busy = false;
            render(merged);
        };
        if (reduced) finish();
        else timer = window.setTimeout(finish, 140);
    }
    dialog.querySelector(".s-reset")?.addEventListener("click", reset);
    dialog
        .querySelector(".s-close")
        ?.addEventListener("click", () => dialog.close());
    dialog.addEventListener(
        "close",
        () => {
            listeners.abort();
            window.clearTimeout(timer);
            dialog.remove();
        },
        { once: true },
    );
    const keys: Record<string, Direction> = {
        ArrowLeft: "left",
        ArrowRight: "right",
        ArrowUp: "up",
        ArrowDown: "down",
        a: "left",
        d: "right",
        w: "up",
        s: "down",
    };
    window.addEventListener(
        "keydown",
        (event) => {
            if (typeof event.key !== "string") return;
            const direction = keys[event.key] || keys[event.key.toLowerCase()];
            if (
                !direction ||
                !dialog.open ||
                event.ctrlKey ||
                event.metaKey ||
                event.altKey
            )
                return;
            event.preventDefault();
            event.stopPropagation();
            move(direction);
        },
        { signal: listeners.signal, capture: true },
    );
    let start: { x: number; y: number; id: number } | null = null;
    board.addEventListener("pointerdown", (event) => {
        if (selecting) return;
        start = { x: event.clientX, y: event.clientY, id: event.pointerId };
        board.setPointerCapture(event.pointerId);
    });
    board.addEventListener("pointercancel", () => {
        start = null;
    });
    board.addEventListener("pointerup", (event) => {
        if (!start || start.id !== event.pointerId) return;
        const x = event.clientX - start.x,
            y = event.clientY - start.y;
        start = null;
        if (Math.max(Math.abs(x), Math.abs(y)) < 20) return;
        move(
            Math.abs(x) > Math.abs(y)
                ? x > 0
                    ? "right"
                    : "left"
                : y > 0
                  ? "down"
                  : "up",
        );
    });
    reset();
    dialog.showModal();
}
