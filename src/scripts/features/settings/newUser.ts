import {
    data,
    get,
    hasSettingsHash,
    set,
    storageLoadFailed,
    storageMethod,
} from "../../save_version_management";
import { cn, execute, id, n, tn, tryRemove } from "../../shorthand_functions";
import { reset } from "./backup";
import {
    closeSettings,
    discordIcon,
    discordInvite,
    openSettings,
} from "./modal";

export function checkNewUser() {
    if (
        (storageMethod === "extension" || storageMethod === "indexedDB") &&
        (storageLoadFailed || data == null)
    ) {
        return;
    }
    if (n(get("firstused")) && !id("mod-welcome")) {
        set("birthday", "00-00-0000");
        set("lastjubileum", 0);
        execute([reset]);
        tn("head", 0).insertAdjacentHTML(
            "afterbegin",
            `<style>
                #mod-welcome {position:fixed;inset:0;background:#0006;z-index:1000;display:flex;align-items:center;justify-content:center;transition:opacity .3s ease;}
                #mod-welcome > div {width:400px;max-width:calc(100% - 32px);max-height:calc(100% - 32px);overflow:auto;box-sizing:border-box;background:#fff;color:#18334b;border-radius:20px;padding:30px;box-shadow:0 16px 60px #0002;animation:mod-welcome-in .35s ease both;text-align:center;}
                #mod-welcome-logo {width:84px;height:84px;object-fit:contain;border-radius:10px;cursor:pointer;transition:transform .3s ease;}
                #mod-welcome h2 {font-size:21px;font-weight:650;margin:18px 0 10px;}
                #mod-welcome p {font-size:14px;line-height:1.6;margin:0 0 16px;color:#536579;}
                #mod-welcome label {display:flex;align-items:center;gap:10px;text-align:left;font-size:13px;margin:20px 0; padding-top:18px;border-top:1px solid #e8edf2;cursor:pointer;}
                #mod-welcome input {width:18px;height:18px;flex-shrink:0;accent-color:#087bd1;}
                #mod-welcome button {display:flex;align-items:center;justify-content:center;gap:8px;width:100%;padding:12px;border-radius:10px;font:inherit;font-size:14px;font-weight:600;cursor:pointer;transition:background .2s,transform .2s;border:1px solid #d7e0e8;}
                #mod-welcome button svg {width:16px;height:16px;flex-shrink:0;}
                #mod-welcome button:focus-visible,#mod-welcome-logo:focus-visible {outline:2px solid #087bd1;outline-offset:3px;}
                #mod-welcome.mod-welcome-closing > div {animation:mod-welcome-out .3s ease both;}
                @keyframes mod-welcome-out {to {opacity:0;transform:translateY(8px) scale(.97);}}
                #mod-welcome button:active {transform:scale(.98);}
                #mod-welcome-open-settings {background:#087bd1;color:white;border-color:#087bd1!important;margin-bottom:8px;}
                #mod-welcome-open-settings:hover {background:#066ab5;}
                #mod-welcome-close {background:white;color:#18334b;}
                #mod-welcome-close:hover {background:#f0f5fa;}
                @keyframes mod-welcome-in {from {opacity:0;transform:translateY(10px) scale(.97);}to {opacity:1;transform:none;}}
                @media(prefers-reduced-motion:reduce) {#mod-welcome,#mod-welcome > div,#mod-welcome button,#mod-welcome-logo {animation:none;transition:none;}}
            </style>`,
        );
        const logoUrl =
            typeof chrome !== "undefined" && chrome.runtime?.getURL
                ? chrome.runtime.getURL("icon128.png")
                : "";
        id("somtoday-mod").insertAdjacentHTML(
            "afterbegin",
            '<div id="mod-welcome"><div role="dialog" aria-modal="true" aria-labelledby="mod-welcome-title">' +
                (logoUrl
                    ? `<img id="mod-welcome-logo" src="${logoUrl}" alt="Somtoday Mod CE" tabindex="0" role="button" aria-label="Draai het logo">`
                    : window.logo("mod-welcome-logo", null, "#087bd1")) +
                '<h2 id="mod-welcome-title">Welkom bij Somtoday Mod CE!</h2><p>Bedankt voor het installeren van Somtoday Mod Community Edition.</p><p>Maak Somtoday helemaal van jou. Pas je voorkeuren aan of ga direct aan de slag.</p>' +
                '<label for="errordata"><input type="checkbox" id="errordata">Anonieme foutmeldingen delen (optioneel)</label>' +
                (hasSettingsHash
                    ? ""
                    : `<button type="button" id="mod-welcome-open-settings">${window.getIcon("gear", null, "#fff")}Naar Mod-instellingen</button>`) +
                '<button type="button" id="mod-welcome-close">Doorgaan naar Somtoday<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M5 12h14m-6-6 6 6-6 6" stroke-linecap="round" stroke-linejoin="round"/></svg></button></div></div>',
        );
        let closing = false;
        function closeWelcomeDialog() {
            if (closing) return;
            closing = true;
            id("mod-welcome").classList.add("mod-welcome-closing");
            id("mod-welcome").style.pointerEvents = "none";
            const now = new Date();
            set(
                "firstused",
                `${now.getFullYear()}-${now.getMonth() + 1}-${now.getDate()}`,
            );
            id("mod-welcome").style.opacity = "0";
            if (id("errordata").checked) {
                // Permission for sending debug-data
                set("bools", get("bools").replaceAt(4, "1"));
            }
            setTimeout(() => {
                tryRemove(id("mod-welcome"));
            }, 400);
        }
        if (!hasSettingsHash) {
            id("mod-welcome-open-settings").addEventListener("click", () => {
                closeWelcomeDialog();
                openModSettingsDirectly(true);
            });
        }
        id("mod-welcome-close").addEventListener("click", () => {
            closeWelcomeDialog();
            if (hasSettingsHash) {
                execute([openSettings]);
            }
        });
        const logo = id("mod-welcome-logo");
        let spin: Animation | null = null;
        const animateLogo = () => {
            if (
                spin?.playState === "running" ||
                window.matchMedia("(prefers-reduced-motion: reduce)").matches
            )
                return;
            spin = logo.animate(
                [
                    { transform: "rotate(0deg)" },
                    { transform: "rotate(360deg)" },
                ],
                { duration: 700, easing: "cubic-bezier(.45,0,.2,1)" },
            );
        };
        logo.addEventListener("click", animateLogo);
        logo.addEventListener("keydown", (event: KeyboardEvent) => {
            if (event.key === "Enter" || event.key === " ") {
                event.preventDefault();
                animateLogo();
            }
        });
    }
}

// Open modsettings directly when hash is #mod-settings
export async function openModSettingsDirectly(forceOpen = false) {
    if (
        window.location.hash == "#mod-settings" ||
        get("opensettingsIntention") == "1" ||
        forceOpen
    ) {
        if (tn("sl-modal", 0)) {
            return;
        }

        if (!forceOpen) {
            await new Promise((resolve) => setTimeout(resolve, 1500));
        }

        tn("sl-header", 0).getElementsByTagName("div")[0].click();

        let i = 0,
            j = 0;
        while (n(cn("selector-option instellingen", 0))) {
            await new Promise((resolve) => setTimeout(resolve, 100));
            // Wait on popup for 20 x 100 = 2000ms, then try clicking element again
            if (i > 20) {
                i = 0;
                j++;
                // Stop after 3 retries
                if (j > 3) {
                    set("opensettingsIntention", "0");
                    return;
                }
                tn("sl-header", 0).getElementsByTagName("div")[0].click();
            }
            i++;
        }

        cn("selector-option instellingen", 0).click();

        i = 0;
        while (n(id("mod-setting-button"))) {
            await new Promise((resolve) => setTimeout(resolve, 500));
            if (i > 20) {
                set("opensettingsIntention", "0");
                return;
            }
            i++;
        }

        id("mod-setting-button").click();
        set("opensettingsIntention", "0");
        history.replaceState(
            "",
            document.title,
            window.location.pathname + window.location.search,
        );
    }
}

// Insert modsettings link in the setting menu
export function insertModSettingLink() {
    const isDarkMode =
        tn("html", 0)?.classList.contains("dark") ||
        tn("html", 0)?.classList.contains("night");
    if (
        tn("sl-account-modal", 0)?.getElementsByTagName(
            "sl-account-modal-tab",
        )[0] &&
        n(id("mod-setting-button"))
    ) {
        const modbtn = tn("sl-account-modal", 0)
            .getElementsByTagName("sl-account-modal-tab")
            [
                tn("sl-account-modal", 0).getElementsByTagName(
                    "sl-account-modal-tab",
                ).length - 1
            ].cloneNode(true) as HTMLElement;
        modbtn.id = "mod-setting-button";
        modbtn.classList.remove("active");
        modbtn.ariaSelected = "false";
        modbtn.addEventListener("click", openSettings);
        modbtn.getElementsByTagName("span")[0].innerHTML = "Mod-instellingen";
        modbtn.getElementsByTagName("i")[0].style.background = isDarkMode
            ? "#49335f"
            : "#f0e5ff";
        modbtn.getElementsByTagName("i")[0].style.paddingBottom = "2px";
        modbtn.getElementsByTagName("i")[0].innerHTML = window.getIcon(
            "gear",
            null,
            isDarkMode ? "#d6b4ff" : "#8142c4",
            'style="width:16px;height:16px;"',
        );
        tn("sl-account-modal", 0)
            .getElementsByTagName("nav")[0]
            .appendChild(modbtn);
        const discordTab = modbtn.cloneNode(true) as HTMLElement;
        discordTab.id = "mod-discord-tab";
        discordTab.getElementsByTagName("span")[0].textContent = "Mod Discord";
        discordTab.getElementsByTagName("i")[0].style.background = "#5865f222";
        // Match the 16px gear icon of the Mod-instellingen tab; the 2px bottom
        // padding copied from that tab is only there to center the gear.
        discordTab.getElementsByTagName("i")[0].style.paddingBottom = "";
        // Same structure as Somtoday's own tab icons (<div><svg display="block">):
        // an inline <img> would size the icon circle to the text line height.
        discordTab.getElementsByTagName("i")[0].innerHTML =
            `<div>${discordIcon(16).replace('style="', 'style="display:block;')}</div>`;
        modbtn.after(discordTab);
        discordTab.addEventListener("click", () => {
            closeSettings(discordTab);
            const modal = document.querySelector("sl-account-modal");
            const host = modal?.querySelector(".content")?.firstElementChild;
            if (!host) return;
            modal
                ?.querySelectorAll("sl-account-modal-tab.active")
                .forEach((tab) => {
                    tab.classList.remove("active");
                });
            discordTab.classList.add("active");
            const native = host.firstElementChild as HTMLElement | null;
            if (native) native.inert = true;
            const panel = document.createElement("section");
            panel.id = "mod-discord-panel";
            panel.style.cssText =
                "position:absolute;inset:0;z-index:2;overflow:auto;padding:28px;box-sizing:border-box;background:var(--bg-elevated-none,#fff);color:var(--fg-on-neutral-none,#18334b)";
            panel.innerHTML = `<style>
sl-account-modal:has(#mod-discord-panel) footer,sl-account-modal:has(#mod-discord-panel) sl-account-modal-footer,sl-account-modal:has(#mod-discord-panel) .footer{display:none!important}
#mod-discord-panel .dc-wrap{max-width:850px;margin:12px auto}
#mod-discord-panel .dc-hero{position:relative;overflow:hidden;border-radius:18px;padding:32px;background:linear-gradient(125deg,#23243c,#353a80 65%,#5865f2);color:#fff}
#mod-discord-panel .dc-hero:after{content:"";position:absolute;width:260px;height:260px;border:35px solid #ffffff0b;border-radius:50%;right:-65px;top:-95px;pointer-events:none}
#mod-discord-panel .dc-logo img{width:64px!important;height:64px!important}
#mod-discord-panel .dc-join{display:inline-flex;align-items:center;gap:10px;background:#5865f2;color:#fff;padding:13px 22px;border-radius:9px;text-decoration:none;font-weight:600;transition:background .2s,transform .2s}
#mod-discord-panel .dc-join:hover{background:#4752c4;transform:translateY(-2px)}
#mod-discord-panel .dc-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:12px;margin:18px 0}
#mod-discord-panel .dc-card{border:1px solid var(--border-neutral-normal,#d8dfe6);border-radius:12px;padding:18px;background:var(--bg-elevated-none,#fff)}
#mod-discord-panel .dc-card-head{display:flex;align-items:center;gap:10px}
#mod-discord-panel .dc-card svg{flex:0 0 26px;color:#5865f2;width:26px;height:26px}
#mod-discord-panel .dc-card p{font-size:13px;line-height:1.5;margin:8px 0 0}
#mod-discord-panel .dc-note{border-radius:10px;background:var(--bg-primary-weakest,#edf0ff);padding:14px;font-size:12px;line-height:1.6}
@media(prefers-reduced-motion:reduce){#mod-discord-panel .dc-join{transition:none;transform:none}}
</style><div class="dc-wrap"><div class="dc-hero"><div class="dc-logo">${discordIcon()}</div><p style="font-size:12px;letter-spacing:1px;margin:16px 0 6px">SOMTODAY MOD CE</p><h2 style="font-size:28px;color:white;margin:0 0 12px">Onze Discord-community</h2><p style="max-width:480px;line-height:1.6;color:#e3e5ff">Blijf op de hoogte van de laatste ontwikkelingen, praat met de developers en denk mee over de toekomst van de mod.</p><a class="dc-join" href="${discordInvite}" target="_blank" rel="noopener noreferrer">${discordIcon()} Join de Discord-server ↗</a></div><div class="dc-grid">${[
                {
                    title: "Nieuws & updates",
                    desc: "Volg nieuwe versies en aankondigingen.",
                    path: "M3 10.5A1.5 1.5 0 0 1 4.5 9H8l7-4.5v15L8 15H4.5A1.5 1.5 0 0 1 3 13.5ZM8 9v6m0 0 1.6 4.6a1 1 0 0 0 .95.65h1.2a.8.8 0 0 0 .75-1.07L11.2 15.9M18.5 9.5a3.5 3.5 0 0 1 0 5M20.8 7a7 7 0 0 1 0 10",
                },
                {
                    title: "Hulp & support",
                    desc: "Stel vragen en meld problemen met de mod.",
                    path: "M4 4h16v12H9l-5 4zM8 9h8m-8 3h5",
                },
                {
                    title: "Ideeën & feedback",
                    desc: "Deel suggesties voor nieuwe functies.",
                    path: "M9 18h6m-5 3h4M8 14a6 6 0 1 1 8 0l-1 2H9z",
                },
            ]
                .map(
                    (item) =>
                        '<div class="dc-card"><div class="dc-card-head"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="' +
                        item.path +
                        '"/></svg><strong>' +
                        item.title +
                        "</strong></div><p>" +
                        item.desc +
                        "</p></div>",
                )
                .join(
                    "",
                )}</div><div class="dc-note"><strong>Externe website</strong><br>Je wordt doorgestuurd naar Discord. Deel nooit persoonlijke gegevens of schoolgegevens.</div></div>`;
            (host as HTMLElement).style.position = "relative";
            host.append(panel);
            const footerButton = Array.from(
                modal?.querySelectorAll<HTMLElement>("button,hmy-button") ?? [],
            ).find((button) => button.textContent?.trim() === "Aan de slag");
            if (footerButton) {
                const marker = document.createElement("style");
                footerButton.classList.add("mod-discord-native-action");
                marker.textContent =
                    "sl-account-modal:has(#mod-discord-panel) .mod-discord-native-action{display:none!important}";
                panel.append(marker);
            }
        });
        setTimeout(() => {
            // Save username and birthday
            if (
                cn("data-container", 1)?.getElementsByClassName(
                    "ng-star-inserted",
                )[0] &&
                n(get("realname"))
            ) {
                set(
                    "realname",
                    cn("data-container", 1).getElementsByClassName(
                        "ng-star-inserted",
                    )[0].innerHTML,
                );
            }
            for (const parent of cn("data-container")) {
                for (const element of parent.children) {
                    if (!n(element.getAttribute("aria-label"))) {
                        if (
                            element
                                .getAttribute("aria-label")
                                .toLowerCase()
                                .indexOf("geboortedatum") != -1
                        ) {
                            set("birthday", element.innerHTML);
                        }
                    }
                }
            }
        }, 200);
    }
    // Update background of modsetting link in settings menu
    else if (id("mod-setting-button")) {
        id("mod-setting-button").getElementsByTagName("i")[0].style.background =
            isDarkMode ? "#49335f" : "#f0e5ff";
    }
}
