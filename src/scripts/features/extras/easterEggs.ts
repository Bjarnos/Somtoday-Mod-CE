import { cn, id, n, tn } from "../../shorthand_functions";
import { toggleConfetti } from "./confetti";
import { newYearCountdown } from "./countdown";
import { closeModMessage, modMessage } from "./modMessage";

type TriggerCallback = () => void;
let onTriggerRecap: TriggerCallback | null = null;

export function registerRecapTrigger(callback: TriggerCallback): void {
    onTriggerRecap = callback;
}

export function easterEggs() {
    if (n(id("mod-easter-eggs"))) {
        tn("head", 0).insertAdjacentHTML(
            "beforeend",
            `
        <style id="mod-easter-eggs">
            #mod-spekkoek { position: fixed; inset: 0; overflow: hidden; pointer-events: none; z-index: 2147483647; }
            #mod-spekkoek .spekkoek-flight { position: absolute; left: 0; top: 0; width: clamp(150px, 23vw, 320px); animation: spekkoek-flight 5.5s cubic-bezier(.35,.05,.65,.95) both; }
            #mod-spekkoek .spekkoek-cake { width: 100%; filter: drop-shadow(0 12px 12px #42240b55); animation: spekkoek-spin 5.5s ease-in-out both; }
            #mod-spekkoek .spekkoek-crumb { position: absolute; left: 35%; top: 55%; width: var(--crumb-size); height: var(--crumb-size); border-radius: 35%; background: var(--crumb-color); animation: spekkoek-crumb .85s ease-out infinite; animation-delay: var(--crumb-delay); }
            @keyframes spekkoek-flight {
                0% { transform: translate(-340px, 65vh); }
                18% { transform: translate(7vw, 35vh); }
                36% { transform: translate(28vw, 12vh); }
                52% { transform: translate(46vw, 24vh); }
                68% { transform: translate(62vw, 49vh); }
                84% { transform: translate(82vw, 34vh); }
                100% { transform: translate(calc(100vw + 40px), 10vh); }
            }
            @keyframes spekkoek-spin {
                0% { transform: rotate(-28deg) scale(.8); }
                20% { transform: rotate(-12deg) scale(1); }
                40% { transform: rotate(12deg) scale(1.08); }
                65% { transform: rotate(24deg) scale(1.12); }
                85% { transform: rotate(-18deg) scale(.95); }
                100% { transform: rotate(-32deg) scale(.8); }
            }
            @keyframes spekkoek-crumb {
                from { opacity: .9; transform: translate(0,0) rotate(0); }
                to { opacity: 0; transform: translate(var(--crumb-x),var(--crumb-y)) rotate(150deg) scale(.3); }
            }
            @media (prefers-reduced-motion: reduce) {
                #mod-spekkoek .spekkoek-flight { animation: none; left: 50%; top: 50%; transform: translate(-50%,-50%); }
                #mod-spekkoek .spekkoek-cake, #mod-spekkoek .spekkoek-crumb { animation: none; }
                #mod-spekkoek .spekkoek-crumb { display: none; }
            }
            @media (max-width:767px) {
                #mod-logo-inserted,
                #mod-logo-hat {
                    display: none;
                }
            }
            #mod-ragmannetje {
                position: fixed;
                inset: 0;
                z-index: 2147483647;
                display: grid;
                place-items: center;
                padding: 24px;
                pointer-events: none;
                font-family: inherit;
                user-select: none;
            }
            #mod-ragmannetje > span {
                max-width: min(100%, 1000px);
                font: inherit;
                font-size: clamp(24px, 4.5vw, 60px);
                font-weight: 800;
                line-height: 1.35;
                text-align: center;
                text-wrap: balance;
                position: relative;
                isolation: isolate;
                overflow: hidden;
                box-sizing: border-box;
                padding: clamp(20px, 4vw, 48px);
                border: 1px solid #8edaff88;
                border-radius: 24px;
                background: linear-gradient(125deg, #10243b, #174b72, #174e54, #10243b);
                background-size: 300% 300%;
                box-shadow: 0 18px 60px #10243b55;
                animation: mod-ragmannetje-show 5s both,
                    mod-rag-background 5s ease-in-out infinite;
            }
            #mod-ragmannetje > span::before {
                content: "";
                position: absolute;
                inset: -50%;
                z-index: -1;
                background: radial-gradient(ellipse at 30% 40%, #54c9ff44, transparent 40%),
                    radial-gradient(ellipse at 70% 65%, #73ffd233, transparent 35%);
                animation: mod-rag-aurora 5s ease-in-out infinite alternate;
            }
            @keyframes mod-rag-background {
                0%, 100% { background-position: 0% 50%; }
                50% { background-position: 100% 50%; }
            }
            @keyframes mod-rag-aurora {
                from { transform: translate(-12%, -8%) rotate(-12deg); }
                to { transform: translate(12%, 8%) rotate(12deg); }
            }
            #mod-ragmannetje .rag-word {
                display: inline-block;
                white-space: nowrap;
            }
            #mod-ragmannetje .rag-letter {
                display: inline-block;
                color: #f8fcff;
                -webkit-text-stroke: 2px #10243b;
                paint-order: stroke fill;
                text-shadow: 0 2px 2px #10243b, 0 0 12px #10243b66;
                animation: mod-rag-letter 5s cubic-bezier(.22, 1, .36, 1) both;
                animation-delay: calc(var(--letter-index) * 18ms);
            }
            #mod-ragmannetje .rag-word:nth-child(2) .rag-letter {
                color: #7edbff;
            }
            #mod-ragmannetje .rag-word:nth-child(n+6) .rag-letter {
                color: #b8f5d5;
            }
            @keyframes mod-rag-letter {
                0% { opacity: 0; transform: translateY(30px) rotate(-8deg) scale(.75); }
                14% { opacity: 1; transform: translateY(-5px) scale(1.06); }
                22%, 42%, 66%, 100% { opacity: 1; transform: translateY(0) scale(1); }
                32%, 56% { opacity: 1; transform: translateY(-7px) scale(1.035); }
            }
            @keyframes mod-ragmannetje-show {
                0% { opacity: 0; transform: scale(.96); }
                9%, 80% { opacity: 1; transform: scale(1); }
                100% { opacity: 0; transform: translateY(-18px) scale(.98); }
            }
            @media (prefers-reduced-motion: reduce) {
                #mod-ragmannetje > span, #mod-ragmannetje > span::before,
                #mod-ragmannetje .rag-letter { animation: none; }
            }
        </style>
        `,
        );
        let i = 0;
        let j = 0;
        let k = 0;
        let l = 0;
        let m = 0;
        let nKey = 0;
        let p = 0;
        let ragmannetjeIndex = 0;
        let spekkoekKeys = "";
        document.addEventListener("keydown", (e) => {
            if (e == null || typeof e.key !== "string") {
                return;
            }

            if (!e.repeat && !e.ctrlKey && !e.metaKey && !e.altKey && e.key.length === 1) {
                spekkoekKeys = (spekkoekKeys + e.key.toLowerCase()).slice(-8);
                if (spekkoekKeys === "spekkoek") {
                    spekkoekKeys = "";
                    showSpekkoek();
                }
            }

            const konamikeys = [
                "arrowup",
                "arrowup",
                "arrowdown",
                "arrowdown",
                "arrowleft",
                "arrowright",
                "arrowleft",
                "arrowright",
                "b",
                "a",
            ];
            if (e.key.toLowerCase() == konamikeys[i]) {
                i++;
            } else {
                i = 0;
            }
            if (i == konamikeys.length) {
                tn("body", 0).classList.add("rainbow");
            }
            // Somtoday Mod
            const somtodaymodkeys = "somtoday mod shake";
            if (e.key.toLowerCase() == somtodaymodkeys.charAt(j)) {
                j++;
            } else {
                j = 0;
            }
            if (j == somtodaymodkeys.length) {
                tn("body", 0).classList.add("easter-egg-shaking");
                easterEggShake();
            }
            // Barrel roll
            const barrelrollkeys = "do a barrel roll";
            if (e.key.toLowerCase() == barrelrollkeys.charAt(k)) {
                k++;
            } else {
                k = 0;
            }
            if (k == barrelrollkeys.length) {
                tn("html", 0).classList.add("barrelroll");
                setTimeout(() => {
                    tn("html", 0).classList.remove("barrelroll");
                }, 2100);
            }
            // Barrel roll x times
            const barrelrollxkeys = "do a barrel roll x";
            if (e.key.toLowerCase() == barrelrollxkeys.charAt(l)) {
                l++;
            } else {
                l = 0;
            }
            if (l == barrelrollxkeys.length) {
                modMessage(
                    "BARREL ROLL",
                    'Hoeveel barrel rolls?<div class="br"></div><input id="mod-barrel-roll-amount" type="number" min="0" step="1" onkeyup="if (this.value != \'\') { this.value = Math.floor(this.value); } if (this.value < 1 && this.value != \'\') { this.value = 1; }"/>',
                    "Doorgaan",
                    "Annuleren",
                );
                id("mod-message-action1").addEventListener("click", () => {
                    closeModMessage();
                    tn("html", 0).classList.add("barrelroll");
                    setTimeout(
                        () => {
                            tn("html", 0).classList.remove("barrelroll");
                        },
                        ((id("mod-barrel-roll-amount") as HTMLInputElement)
                            .value as any) *
                            2000 +
                            100,
                    );
                });
                id("mod-message-action2").addEventListener(
                    "click",
                    closeModMessage,
                );
            }
            // Somtoday recap
            const recapkeys = "recap";
            if (e.key.toLowerCase() == recapkeys.charAt(m)) {
                m++;
            } else {
                m = 0;
            }
            if (m == recapkeys.length) {
                if (onTriggerRecap) {
                    onTriggerRecap();
                }
            }
            // New year countdown
            const countdownkeys = "countdown";
            if (e.key.toLowerCase() == countdownkeys.charAt(nKey)) {
                nKey++;
            } else {
                nKey = 0;
            }
            if (nKey == countdownkeys.length) {
                newYearCountdown(true);
            }
            const ragmannetjeKeys = "ragmannetje123";
            if (
                e.key.toLowerCase() === ragmannetjeKeys.charAt(ragmannetjeIndex)
            ) {
                ragmannetjeIndex++;
            } else {
                ragmannetjeIndex = e.key.toLowerCase() === "r" ? 1 : 0;
            }
            if (ragmannetjeIndex === ragmannetjeKeys.length) {
                ragmannetjeIndex = 0;
                showRagmannetje();
            }
            // Party mode
            const partykeys = "party";
            if (e.key.toLowerCase() == partykeys.charAt(p)) {
                p++;
            } else {
                p = 0;
            }
            if (p == partykeys.length) {
                const partyEnabled = toggleConfetti();
                try {
                    const sound = new Audio(
                        partyEnabled
                            ? window.getAudioUrl("tada")
                            : window
                                  .getAudioUrl("sadtrombone.swf")
                                  .replace(/\.opus$/, ".mp3"),
                    );
                    sound.volume = 0.5;
                    sound.play().catch(console.warn);
                } catch (e) {
                    console.warn(e);
                }
                p = 0;
            }
        });
    }
    if (
        id("somtoday-mod-version-easter-egg") &&
        !id("somtoday-mod-version-easter-egg").classList.contains(
            "mod-easter-egg",
        )
    ) {
        id("somtoday-mod-version-easter-egg").addEventListener("click", () => {
            tn("body", 0).insertAdjacentHTML(
                "beforeend",
                window.logo(
                    null,
                    'mod-easter-egg-logo mod-add-eventlistener" data-add-event-listener="true',
                    "#0099ff",
                ),
            );
            for (const element of cn(
                "mod-easter-egg-logo mod-add-eventlistener",
            )) {
                element.classList.remove("mod-add-eventlistener");
                element.addEventListener("click", function (this: HTMLElement) {
                    this.remove();
                });
            }
        });
        id("somtoday-mod-version-easter-egg").classList.add("mod-easter-egg");
    }
    if (tn("body", 0).classList.contains("easter-egg-shaking")) {
        easterEggShake();
    }
}

function showSpekkoek() {
    document.getElementById("mod-spekkoek")?.remove();
    const overlay = document.createElement("div");
    overlay.id = "mod-spekkoek";
    overlay.setAttribute("role", "img");
    overlay.setAttribute("aria-label", "Een vliegend stukje spekkoek");
    const flight = document.createElement("div");
    flight.className = "spekkoek-flight";
    const layers = Array.from({ length: 20 }, (_, i) => {
        const y = 52 + i * 4.9;
        const color = i % 2 ? "#9db64d" : "#d9c477";
        const side = i % 2 ? "#718b36" : "#b39b51";
        return `<path d="M22 ${y} L175 ${y + 22} V${y + 26.9} L22 ${y + 4.9}Z" fill="${color}"/><path d="M175 ${y + 22} L275 ${y - 19} V${y - 14.1} L175 ${y + 29}Z" fill="${side}"/>`;
    }).join("");
    flight.innerHTML = `<svg class="spekkoek-cake" viewBox="0 0 300 190" aria-hidden="true">
        <defs><linearGradient id="spekkoek-top" x2="0.8" y2="1"><stop stop-color="#e4c47d"/><stop offset="1" stop-color="#b88b43"/></linearGradient></defs>
        ${layers}
        <path d="M22 52 L120 10 Q205 12 275 33 L175 74Z" fill="url(#spekkoek-top)" stroke="#75431f" stroke-width="1.5"/>
        <path d="M30 52 L175 72 L267 34" fill="none" stroke="#f4d39b" stroke-opacity=".5" stroke-width="2"/>
        <path d="M22 150 L175 172 L275 131" fill="none" stroke="#4c2917" stroke-width="2"/>
        ${Array.from({ length: 36 }, (_, i) => `<circle cx="${35 + (i * 37 % 125)}" cy="${60 + (i * 19 % 84) + (i * 37 % 125) * .14}" r=".8" fill="#4a2718" opacity=".22"/>`).join("")}
    </svg>`;
    for (let i = 0; i < 16; i++) {
        const crumb = document.createElement("span");
        crumb.className = "spekkoek-crumb";
        crumb.style.setProperty("--crumb-size", `${3 + Math.random() * 5}px`);
        crumb.style.setProperty("--crumb-color", i % 2 ? "#91a84a" : "#dfc17a");
        crumb.style.setProperty("--crumb-x", `${-45 - Math.random() * 130}px`);
        crumb.style.setProperty("--crumb-y", `${-40 + Math.random() * 100}px`);
        crumb.style.setProperty("--crumb-delay", `${i * .06}s`);
        flight.prepend(crumb);
    }
    overlay.append(flight);
    document.body.append(overlay);
    window.setTimeout(() => overlay.remove(), 5600);
}

function showRagmannetje() {
    document.getElementById("mod-ragmannetje")?.remove();
    const overlay = document.createElement("div");
    overlay.id = "mod-ragmannetje";
    overlay.setAttribute("role", "status");
    const message = document.createElement("span");
    const greeting = "Het ragmannetje wenst je een fijne dag";
    message.setAttribute("aria-label", greeting);
    let index = 0;
    for (const word of greeting.split(" ")) {
        if (index > 0) message.appendChild(document.createTextNode(" "));
        const wordElement = document.createElement("span");
        wordElement.className = "rag-word";
        wordElement.setAttribute("aria-hidden", "true");
        for (const character of word) {
            const letter = document.createElement("span");
            letter.className = "rag-letter";
            letter.style.setProperty("--letter-index", String(index++));
            letter.textContent = character;
            wordElement.appendChild(letter);
        }
        message.appendChild(wordElement);
    }
    overlay.appendChild(message);
    document.body.appendChild(overlay);
    setTimeout(() => overlay.remove(), 5000);
}

function easterEggShake() {
    const shakingElements = [
        ...Array.from(cn("terug") as HTMLCollectionOf<Element>),
        ...Array.from(cn("sluiten") as HTMLCollectionOf<Element>),
        ...Array.from(tn("hmy-button") as HTMLCollectionOf<Element>),
        ...Array.from(tn("hmy-tab") as HTMLCollectionOf<Element>),
        ...Array.from(tn("hmy-switch") as HTMLCollectionOf<Element>),
    ];
    for (const element of shakingElements) {
        element.addEventListener("mouseover", function (this: HTMLElement) {
            shakeOnHover(this, -30, 30, -30, 30);
        });
    }
    for (const element of cn("afspraak-header")) {
        element.children[element.children.length - 1].addEventListener(
            "mouseover",
            function (this: HTMLElement) {
                shakeOnHover(this, -30, 30, -30, 30);
            },
        );
    }
    if (tn("sl-bericht-acties", 0)) {
        for (const element of tn("sl-bericht-acties", 0).children) {
            element.addEventListener("mouseover", function (this: HTMLElement) {
                shakeOnHover(this, -30, 30, -30, 30);
            });
        }
    }
    for (const element of tn("sl-studiewijzer-item")) {
        element.addEventListener("mouseover", function (this: HTMLElement) {
            shakeOnHover(this, -30, 30, -30, 30);
        });
    }
    for (const element of tn("sl-studiewijzer-filter-button")) {
        element.addEventListener("mouseover", function (this: HTMLElement) {
            shakeOnHover(this, -30, 30, -30, 30);
        });
    }
    for (const element of tn("sl-rooster-item")) {
        element.addEventListener("mouseover", function (this: HTMLElement) {
            shakeOnHover(this, -30, 30, -30, 30);
        });
    }
    for (const element of tn("sl-rooster-huiswerk-stack")) {
        element.addEventListener("mouseover", function (this: HTMLElement) {
            shakeOnHover(this, -30, 30, -30, 30);
        });
    }
    for (const element of tn("sl-bericht-samenvatting")) {
        element.addEventListener("mouseover", function (this: HTMLElement) {
            shakeOnHover(this, -30, 30, -30, 30);
        });
    }
    for (const element of tn("hmy-geen-data")) {
        element.addEventListener("mouseover", function (this: HTMLElement) {
            shakeOnHover(this, -30, 30, -30, 30);
        });
    }
    for (const element of cn("button")) {
        element.addEventListener("mouseover", function (this: HTMLElement) {
            shakeOnHover(this, -30, 30, -30, 30);
        });
    }
    for (const element of cn("nieuw-bericht")) {
        element.addEventListener("mouseover", function (this: HTMLElement) {
            shakeOnHover(this, -30, 30, -30, 30);
        });
    }
    tn("sl-header", 0).addEventListener(
        "mouseover",
        function (this: HTMLElement) {
            shakeOnHover(this, -20, 20, -20, 20);
        },
    );
}

function shakeOnHover(
    element: HTMLElement,
    xMin: number,
    xMax: number,
    yMin: number,
    yMax: number,
) {
    element.style.transform =
        "translate(" +
        (Math.random() * (xMax - xMin) + xMin).toString() +
        "px, " +
        (Math.random() * (yMax - yMin) + yMin).toString() +
        "px)";
}
