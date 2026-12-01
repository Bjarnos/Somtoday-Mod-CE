import { get } from "../../save_version_management";
import { id, n, safeDataUrl, tn, tryRemove } from "../../shorthand_functions";
import { christmasEnabled } from "./christmas";
import { startLiveWallpaper, stopLiveWallpaper } from "./liveWallpaper";
import { winterEnabled } from "./winter";

export function getBackgroundFilters(fromSavedSettings = true) {
    let filter = "";
    const properties = [
        "brightness",
        "contrast",
        "saturate",
        "opacity",
        "huerotate",
        "grayscale",
        "sepia",
        "invert",
        "blur",
    ];
    for (const filterProperty of properties) {
        const value = fromSavedSettings
            ? get(filterProperty)
            : id(filterProperty).value + id(filterProperty).dataset.unit;
        if (value != null) {
            // Add to filter
            // Extensions can't save data with "hue-rotate" as key because it contains a hyphen
            filter +=
                " " +
                (filterProperty == "huerotate"
                    ? "hue-rotate"
                    : filterProperty) +
                "(" +
                value +
                ")";
        }
    }
    if (fromSavedSettings) {
        if (!n(filter)) {
            filter = `filter:${filter};`;
        }
    }
    return filter;
}

// Insert the background
export function setBackground() {
    tryRemove(id("mod-background"));
    tryRemove(id("mod-backgroundcolor"));
    tryRemove(id("mod-backgroundslide"));
    tryRemove(id("mod-backgroundslide-style"));
    tryRemove(id("mod-background-style"));
    stopLiveWallpaper();
    if (winterEnabled() || christmasEnabled()) return;
    if (
        (n(get("backgroundtype")) || get("backgroundtype") == "image") &&
        !n(get("background"))
    ) {
        // Unfortunately, localStorage can only save strings, so check for 'false' too
        if (get("isbackgroundvideo") && get("isbackgroundvideo") != "false") {
            id("somtoday-mod", 0).insertAdjacentHTML(
                "beforeend",
                '<video id="mod-background" src="' +
                    safeDataUrl(get("background")) +
                    '" style="' +
                    getBackgroundFilters() +
                    '" autoplay muted loop></video>',
            );
        } else {
            id("somtoday-mod", 0).insertAdjacentHTML(
                "beforeend",
                '<img id="mod-background" src="' +
                    safeDataUrl(get("background")) +
                    '" style="' +
                    getBackgroundFilters() +
                    '">',
            );
        }
        tn("head", 0).insertAdjacentHTML(
            "beforeend",
            '<style id="mod-background-style">#mod-background{' +
                (get("layout") == 5
                    ? "--safe-area-inset-top: 0px !important;"
                    : "") +
                "pointer-events:none;user-select:none;position:fixed;left:calc(var(--safe-area-inset-left) - " +
                get("blur") +
                ");top:calc(var(--safe-area-inset-top) - " +
                get("blur") +
                ");width:calc(100% - var(--safe-area-inset-left) - var(--safe-area-inset-right) - 2 * " +
                get("blur") +
                ");height:calc(100% - var(--safe-area-inset-top) - 2 * " +
                get("blur") +
                ");margin:" +
                get("blur") +
                ";object-fit:cover;z-index:-1;}</style>",
        );
    } else if (get("backgroundtype") == "color" && !n(get("backgroundcolor"))) {
        tn("head", 0).insertAdjacentHTML(
            "beforeend",
            '<style id="mod-backgroundcolor">body{background:' +
                get("backgroundcolor") +
                " !important;}</style>",
        );
    } else if (get("backgroundtype") == "slideshow" && !n(get("background0"))) {
        let count = 0;
        let images = "";
        while (!n(get(`background${count}`))) {
            images += `<img src="${safeDataUrl(get(`background${count}`))}" style="${getBackgroundFilters()}">`;
            count++;
        }
        let slides = "";
        for (let i = 0; i < count; i++) {
            const startPct = (100 / (count * 2)) * (i * 2);
            const holdPct = (100 / (count * 2)) * (i * 2 + 1);
            slides +=
                (i == 0 ? "0%, " : "") +
                `${startPct}% {transform:translateX(${i * -100}vw);} ` +
                `${holdPct}% {transform:translateX(${i * -100}vw);} `;
        }
        const blur = get("blur") || "0px";
        tn("head", 0).insertAdjacentHTML(
            "beforeend",
            `<style id="mod-backgroundslide-style">#mod-backgroundslide{pointer-events:none;user-select:none;position:fixed;left:0;top:0;height:100%;display:flex;flex-wrap:nowrap;z-index:-1;animation:${count * 10}s infinite slide ease;}#mod-backgroundslide img{${
                get("layout") == 5
                    ? "--safe-area-inset-top: 0px !important;"
                    : ""
            }flex-shrink:0;object-fit:cover;width:calc(100vw - var(--safe-area-inset-left, 0px) - var(--safe-area-inset-right, 0px) - 2 * ${blur});height:calc(100% - var(--safe-area-inset-top, 0px) - 2 * ${blur});margin:${blur};margin-left:calc(var(--safe-area-inset-left, 0px) + ${blur});margin-right:calc(var(--safe-area-inset-right, 0px) + ${blur});margin-top:calc(var(--safe-area-inset-top, 0px) + ${blur});}@keyframes slide{${slides}100%{transform:translateX(0vw);}}</style>`,
        );
        id("somtoday-mod", 0).insertAdjacentHTML(
            "beforeend",
            `<div id="mod-backgroundslide">${images}</div>`,
        );
    } else if (get("backgroundtype") == "live") {
        startLiveWallpaper();
    }
}
