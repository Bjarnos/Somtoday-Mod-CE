import { get } from "../../save_version_management";
import {
    BOOL_INDEX,
    cn,
    execute,
    n,
    setHTML,
    tn,
} from "../../shorthand_functions";
import { customHomework } from "./customHomework";

export let timeIndicatorTop = 0;
export let normalRosterHeight = 0;

export function rosterSimplify() {
    // Every time the roster is modified, the week may have changed, so update custom homework as well
    execute([customHomework, rosterReloadButton, rosterAutoScroll]);
    // Only execute roster simplify when enabled and on roster page
    if (
        get("bools").charAt(BOOL_INDEX.ROSTER_SIMPLIFY) == "1" &&
        tn("sl-rooster-weken", 0)
    ) {
        if (
            cn("tertiary normal action-primary-normal center", 0) &&
            !cn(
                "tertiary normal action-primary-normal center",
                0,
            ).classList.contains("mod-vandaag-button-event-listener-added")
        ) {
            // If "Vandaag" button is clicked Somtoday will load all weeks from scratch with js, within the pageUpdate timeout
            // This means rosterSimplify has to be called again with a delay
            cn(
                "tertiary normal action-primary-normal center",
                0,
            ).addEventListener("click", () => {
                setTimeout(rosterSimplify, 5000);
                setTimeout(rosterSimplify, 10000);
            });
            cn("tertiary normal action-primary-normal center", 0).classList.add(
                "mod-vandaag-button-event-listener-added",
            );
        }
        tn("sl-rooster-weken", 0).style.minHeight = "calc(100vh - 175px)";
        // Get the height the roster takes up normally
        normalRosterHeight = Math.max(
            tn("sl-rooster-weken", 0).clientHeight,
            normalRosterHeight,
        );
        // Loop through all loaded weeks and simplify them
        const today = new Date();
        const currentTime = today.getHours() + today.getMinutes() / 60;
        for (const parent of tn("sl-rooster-week")) {
            const isWeekShown = !parent.ariaHidden;
            let shouldUpdate = true;
            // Check if this week contains lessons without an hour number, if so just leave it like it is to prevent confusion (overlapping/aligning with different hour)
            // Local planning appointments are clones without an hour number;
            // they are positioned by localPlanning and must be ignored here
            for (const element of parent.querySelectorAll(
                "sl-rooster-item:not(.mod-local-appointment)",
            )) {
                if (
                    n(element.getElementsByClassName("opacity-80")[0]) ||
                    element.getElementsByClassName("opacity-80")[0].innerHTML
                        .length == 0 ||
                    Number.isNaN(
                        parseInt(
                            element
                                .getElementsByClassName("opacity-80")[0]
                                .innerHTML.charAt(0),
                            10,
                        ),
                    )
                ) {
                    if (isWeekShown) {
                        tn("sl-rooster-weken", 0).style.height =
                            `${normalRosterHeight}px`;
                        tn("sl-rooster-weken", 0).style.overflowY = "visible";
                        // Update the time text at the left to display 'hh:mm' instead of 'nth hour'
                        if (tn("sl-rooster-tijden", 0)) {
                            for (const element of tn("sl-rooster-tijden", 0)
                                .children) {
                                const span =
                                    element.getElementsByTagName("span")[0];
                                if (
                                    !n(span) &&
                                    !n(span.dataset.modOriginalContent)
                                ) {
                                    setHTML(
                                        span,
                                        span.dataset.modOriginalContent,
                                    );
                                }
                            }
                        }
                    }
                    shouldUpdate = false;
                }
            }
            if (shouldUpdate) {
                let timeIndicatorPositioned = false;
                // Position time indicator at end if it is past the last lesson
                if (isWeekShown && cn("tijdlijn", 0)) {
                    const elements = cn(
                        "tijdlijn",
                        0,
                    ).parentElement.querySelectorAll(
                        "sl-rooster-item:not(.mod-local-appointment)",
                    );
                    if (
                        !n(elements[0]) &&
                        !n(
                            elements[
                                elements.length - 1
                            ].getElementsByClassName("opacity-80")[0],
                        )
                    ) {
                        // Get hour number from last hour
                        let hour =
                            elements[
                                elements.length - 1
                            ].getElementsByClassName("opacity-80")[0].innerHTML;
                        hour = parseInt(hour.substring(0, hour.length - 1), 10);
                        // Get top value of last hour
                        let lastHourTop =
                            elements[elements.length - 1].style.top;
                        lastHourTop = parseInt(
                            lastHourTop.substring(0, lastHourTop.length - 2),
                            10,
                        );
                        // Get top value of time indicator
                        const rawTimeIndicatorTop = cn("tijdlijn", 0).style.top;
                        timeIndicatorTop = parseInt(
                            rawTimeIndicatorTop.substring(
                                0,
                                rawTimeIndicatorTop.length - 2,
                            ),
                            10,
                        );
                        // If the top value of the last hour is less than the top value of the time indicator the time indicator should be repositioned
                        if (
                            !Number.isNaN(hour) &&
                            !Number.isNaN(lastHourTop) &&
                            !Number.isNaN(timeIndicatorTop) &&
                            lastHourTop < timeIndicatorTop
                        ) {
                            cn("tijdlijn", 0).style.top = `${hour * 84}px`;
                            timeIndicatorTop = hour * 84;
                            timeIndicatorPositioned = true;
                        }
                    }
                }
                // Loop through every lesson in the week and reposition it
                let prevHour = 1;
                let prevHeight = 0;
                let lastHour = 1;
                for (const element of parent.querySelectorAll(
                    "sl-rooster-item:not(.mod-local-appointment)",
                )) {
                    if (
                        !n(element.getElementsByClassName("opacity-80")[0]) &&
                        !n(
                            element.getElementsByClassName("opacity-80")[0]
                                .parentElement.children[1],
                        )
                    ) {
                        let hour =
                            element.getElementsByClassName("opacity-80")[0]
                                .innerHTML;
                        hour = parseInt(hour.substring(0, hour.length - 1), 10);
                        let lessonTime = element
                            .getElementsByClassName("opacity-80")[0]
                            .parentElement.children[1].innerHTML.split(":");
                        lessonTime =
                            parseFloat(lessonTime[0]) +
                            parseFloat(lessonTime[1]) / 60;
                        let top: number | undefined;
                        if (Number.isNaN(hour)) {
                            top = prevHour * 84 + prevHeight - 84;
                            prevHour++;
                            if (prevHour > lastHour) {
                                lastHour = prevHour;
                            }
                        } else {
                            prevHour = hour;
                            top = hour * 84 - 84;
                            if (hour > lastHour) {
                                lastHour = hour;
                            }
                        }
                        element.style.top = `${top}px`;
                        if (
                            isWeekShown &&
                            !Number.isNaN(lessonTime) &&
                            cn("tijdlijn", 0) &&
                            currentTime < lessonTime &&
                            !timeIndicatorPositioned &&
                            !n(
                                element.parentElement.getElementsByClassName(
                                    "tijdlijn",
                                )[0],
                            )
                        ) {
                            if (cn("tijdlijn", 0)) {
                                cn("tijdlijn", 0).style.top = `${top}px`;
                            }
                            timeIndicatorTop = top;
                            timeIndicatorPositioned = true;
                        }
                        prevHeight = element.clientHeight;
                    }
                }
                if (isWeekShown) {
                    tn("sl-rooster-weken", 0).style.height =
                        `${Math.max(lastHour + 2, 5) * 84 - 54}px`;
                    tn("sl-rooster-weken", 0).style.overflowY = "hidden";
                }
                if (tn("sl-vakantie-header", 0)) {
                    tn("sl-vakantie-header", 0).style.borderTop = "none";
                }
                // Update the time text at the left to display 'nth hour' instead of 'hh:mm'
                if (isWeekShown && tn("sl-rooster-tijden", 0)) {
                    let i = 1;
                    for (const element of tn("sl-rooster-tijden", 0).children) {
                        let span = element.getElementsByTagName("span")[0];
                        if (n(span)) {
                            if (tn("sl-rooster-tijden", 0).children[1]) {
                                setHTML(
                                    element,
                                    tn("sl-rooster-tijden", 0).children[1]
                                        .innerHTML,
                                );
                                span = element.getElementsByTagName("span")[0];
                                setHTML(span, " ");
                            }
                        }
                        if (!n(span)) {
                            if (span.innerHTML.indexOf("uur") == -1) {
                                span.dataset.modOriginalContent =
                                    span.innerHTML;
                            }
                            setHTML(span, `${i.toString()}e uur`);
                        }
                        i++;
                    }
                }
            }
        }
    }
}

let rosterRefreshActive = false;

function rosterReloadButton() {
    const roster = document.querySelector("sl-rooster-weken");
    if (!roster) return;
    const buttons = Array.from(
        document.querySelectorAll<HTMLButtonElement>("button"),
    );
    const weekend = buttons.find((button) =>
        [
            button.textContent,
            button.getAttribute("aria-label"),
            button.title,
            button.closest("hmy-button")?.getAttribute("label"),
        ].some((label) =>
            /(?:toon|verberg|show|hide)\s+(?:het\s+)?weekend/i.test(
                label || "",
            ),
        ),
    );
    const today = buttons.find((button) =>
        [
            button.textContent,
            button.getAttribute("aria-label"),
            button.title,
            button.closest("hmy-button")?.getAttribute("label"),
        ].some((label) => /^(vandaag|today)$/i.test(label?.trim() || "")),
    );
    const reference = weekend || today;
    const anchor = reference?.closest("hmy-button") || reference || roster;
    const syncButtonStyle = (target: HTMLButtonElement) => {
        if (!reference) return;
        const native = getComputedStyle(reference);
        const styles = {
            color: native.color,
            backgroundColor: native.backgroundColor,
            border: native.border,
            borderRadius: native.borderRadius,
            boxShadow: native.boxShadow,
            height: `${reference.getBoundingClientRect().height || 36}px`,
        };
        for (const [key, value] of Object.entries(styles)) {
            const property = key.replace(
                /[A-Z]/g,
                (letter) => `-${letter.toLowerCase()}`,
            );
            if (target.style.getPropertyValue(property) !== value) {
                target.style.setProperty(property, value);
            }
        }
    };
    const existing =
        document.querySelector<HTMLButtonElement>("#mod-roster-reload");
    if (existing) {
        if (existing.nextElementSibling !== anchor) anchor.before(existing);
        if (reference && !reference.matches(":hover,:active"))
            syncButtonStyle(existing);
        return;
    }

    const button = document.createElement("button");
    button.id = "mod-roster-reload";
    button.type = "button";
    button.className = "mod-roster-reload-button";
    button.title = "Rooster vernieuwen";
    button.setAttribute("aria-label", "Rooster vernieuwen");
    button.style.cssText =
        "appearance:none;box-sizing:border-box;display:inline-flex;align-items:center;justify-content:center;min-width:42px;height:36px;padding:0 9px;margin-right:8px;flex-shrink:0;cursor:pointer;vertical-align:middle;";
    button.innerHTML =
        '<svg style="display:block;flex-shrink:0;overflow:visible" width="24" height="24" viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><defs><mask id="mod-roster-calendar-mask"><rect width="32" height="32" fill="white"/><circle cx="24" cy="24" r="9.5" fill="black"/></mask></defs><g mask="url(#mod-roster-calendar-mask)"><rect x="3" y="5" width="22" height="23" rx="3"/><path d="M9 2v6M19 2v6M3 12h22"/><path d="M8 17h2m4 0h2m4 0h1M8 22h2m4 0h2"/></g><g class="mod-roster-reload-icon" style="transform-box:view-box;transform-origin:24px 24px"><path d="M29.5 21a6.3 6.3 0 1 0 .4 5.5M29.5 16.5V21H25" fill="none"/></g></svg>';
    if (!document.getElementById("mod-roster-reload-style")) {
        const style = document.createElement("style");
        style.id = "mod-roster-reload-style";
        style.textContent = `
            #mod-roster-reload {transition:transform .18s ease,filter .18s ease; background-image:none!important;}
            #mod-roster-reload:hover:not(:disabled) {transform:translateY(-2px);filter:brightness(.97);}
            #mod-roster-reload:active:not(:disabled) {transform:translateY(0);}
            #mod-roster-reload:disabled {opacity:1;cursor:wait;}
            sl-rooster-weken {transition:opacity .16s ease,filter .16s ease;}
            sl-rooster-weken.mod-roster-refreshing {opacity:.5!important;filter:blur(4px)!important;}
            #mod-roster-reload:focus-visible {outline:2px solid currentColor;outline-offset:2px;}
            @media(prefers-reduced-motion:reduce) {
                #mod-roster-reload {transition:none;}
                sl-rooster-weken.mod-roster-refreshing {transition:none;opacity:.5!important;filter:blur(4px)!important;}
                #mod-roster-reload:hover:not(:disabled) {transform:none;}
            }
        `;
        document.head.append(style);
    }
    if (!reference)
        button.style.cssText +=
            "color:#006bc9;background:var(--bg-primary-weakest,#e2f1fc);border:1px solid currentColor;border-radius:6px;margin-bottom:8px;";
    syncButtonStyle(button);
    anchor.before(button);

    button.addEventListener("click", (event) => {
        event.preventDefault();
        event.stopPropagation();
        if (button.disabled || rosterRefreshActive) return;
        const today = Array.from(
            document.querySelectorAll<HTMLButtonElement>("button"),
        ).find((candidate) =>
            [
                candidate.textContent,
                candidate.getAttribute("aria-label"),
                candidate.title,
                candidate.closest("hmy-button")?.getAttribute("label"),
            ].some((label) => /^(vandaag|today)$/i.test(label?.trim() || "")),
        );
        document.getElementById("mod-roster-refresh-status")?.remove();
        button.disabled = true;
        rosterRefreshActive = true;
        button.setAttribute("aria-busy", "true");
        const icon = button.querySelector<SVGElement>(
            ".mod-roster-reload-icon",
        );
        if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
            icon?.animate(
                [
                    { transform: "rotate(0deg)" },
                    { transform: "rotate(360deg)" },
                ],
                {
                    duration: 450,
                    easing: "cubic-bezier(.4,0,.2,1)",
                },
            );
        }
        const roster = document.querySelector("sl-rooster-weken");
        const status = document.createElement("div");
        status.id = "mod-roster-refresh-status";
        status.setAttribute("role", "status");
        status.textContent = "Rooster vernieuwen…";
        status.style.cssText =
            "position:fixed!important;bottom:24px!important;left:50%!important;top:auto!important;right:auto!important;transform:translateX(-50%);z-index:2147483647!important;display:block!important;visibility:visible!important;opacity:1!important;padding:12px 20px;border-radius:10px;background:#075da8!important;color:#fff!important;font:600 14px/20px system-ui,sans-serif;box-shadow:0 5px 24px #0004;pointer-events:none;max-width:calc(100vw - 32px);box-sizing:border-box;";
        const positionStatus = () => {
            document
                .querySelector("sl-rooster-weken")
                ?.classList.add("mod-roster-refreshing");
        };
        positionStatus();
        roster?.classList.add("mod-roster-refreshing");
        window.addEventListener("resize", positionStatus);
        window.addEventListener("scroll", positionStatus, true);
        let quietTimer: ReturnType<typeof setTimeout>;
        let timeout: ReturnType<typeof setTimeout>;
        let finished = false;
        const started = performance.now();
        const finish = () => {
            if (finished) return;
            finished = true;
            observer.disconnect();
            clearTimeout(quietTimer);
            clearTimeout(timeout);
            window.removeEventListener("resize", positionStatus);
            window.removeEventListener("scroll", positionStatus, true);
            if (document.querySelector("sl-rooster-weken")) {
                status.textContent = "Rooster bijgewerkt";
                document.getElementById("mod-roster-refresh-status")?.remove();
                document.documentElement.append(status);
                if (
                    !window.matchMedia("(prefers-reduced-motion: reduce)")
                        .matches
                )
                    status.animate(
                        [
                            { opacity: 0, transform: "translate(-50%,10px)" },
                            { opacity: 1, transform: "translate(-50%,0)" },
                        ],
                        { duration: 200, easing: "ease-out" },
                    );
                setTimeout(() => status.remove(), 2500);
            }
            roster?.classList.remove("mod-roster-refreshing");
            document
                .querySelector("sl-rooster-weken")
                ?.classList.remove("mod-roster-refreshing");
            rosterRefreshActive = false;
            button.disabled = false;
            button.removeAttribute("aria-busy");
            execute([rosterSimplify]);
        };
        const observer = new MutationObserver((records) => {
            const changed = records.some((record) =>
                Array.from(record.addedNodes)
                    .concat(Array.from(record.removedNodes))
                    .some(
                        (node) =>
                            node instanceof Element &&
                            (node.matches(
                                "sl-rooster-weken,sl-rooster-week,sl-rooster-item",
                            ) ||
                                !!node.querySelector(
                                    "sl-rooster-week,sl-rooster-item",
                                )),
                    ),
            );
            if (!changed) return;
            positionStatus();
            clearTimeout(quietTimer);
            quietTimer = setTimeout(
                () => finish(),
                Math.max(150, 600 - (performance.now() - started)),
            );
        });
        observer.observe(document.body, { childList: true, subtree: true });
        timeout = setTimeout(() => finish(), 2000);
        requestAnimationFrame(() =>
            requestAnimationFrame(() => {
                if (finished) return;
                if (!today?.isConnected || today.disabled) {
                    setTimeout(() => finish(), 600);
                    return;
                }
                try {
                    today.click();
                } catch (error) {
                    console.warn("Rooster vernieuwen mislukt", error);
                    finish();
                }
            }),
        );
    });
}

let autoScrolledRoster: Element | null = null;
let autoScrollFrame = 0;
let autoScrollSession: AbortController | undefined;

function rosterAutoScroll() {
    const roster = document.querySelector("sl-rooster-weken");
    if (!roster) {
        autoScrolledRoster = null;
        autoScrollSession?.abort();
        autoScrollSession = undefined;
        cancelAnimationFrame(autoScrollFrame);
        autoScrollFrame = 0;
        return;
    }
    if (
        get("rosterAutoScrollEnabled") !== true &&
        get("rosterAutoScrollEnabled") !== "true"
    )
        return;
    if (
        autoScrolledRoster === roster ||
        autoScrollFrame ||
        (autoScrollSession && !autoScrollSession.signal.aborted)
    )
        return;
    autoScrollSession?.abort();
    const session = new AbortController();
    autoScrollSession = session;
    const { signal } = session;
    const stop = () => {
        autoScrolledRoster = roster;
        session.abort();
    };
    for (const event of ["wheel", "touchstart", "pointerdown", "keydown"]) {
        window.addEventListener(event, stop, { signal, passive: true });
    }
    const deadline = performance.now() + 2200;
    const attempt = (retry = false) => {
        autoScrollFrame = 0;
        if (signal.aborted || !roster.isConnected) return;
        if (performance.now() > deadline) {
            session.abort();
            return;
        }
        const again = () => {
            autoScrollFrame = requestAnimationFrame(() => attempt(retry));
        };
        autoScrollFrame = 0;
        if (!roster.isConnected) return;
        const times =
            roster.querySelector("sl-rooster-tijden") ||
            document.querySelector("sl-rooster-tijden");
        if (!times) {
            again();
            return;
        }
        const toMinutes = (value: string) => {
            const match = /^(\d{1,2}):(\d{2})$/.exec(value.trim());
            return match ? Number(match[1]) * 60 + Number(match[2]) : NaN;
        };
        const markers = Array.from(times.querySelectorAll("span"))
            .map((span) => ({
                minute: toMinutes(span.textContent || ""),
                y: span.getBoundingClientRect().top,
                visible: span.getBoundingClientRect().height > 0,
            }))
            .filter(
                (marker) => marker.visible && Number.isFinite(marker.minute),
            )
            .sort((a, b) => a.minute - b.minute);
        if (markers.length < 2) {
            again();
            return;
        }
        const first = markers[0];
        const last = markers[markers.length - 1];
        if (last.y <= first.y) {
            again();
            return;
        }
        const target = toMinutes(
            String(get("rosterAutoScrollTime") || "08:00"),
        );
        if (!Number.isFinite(target)) return;
        const minute = Math.max(first.minute, Math.min(last.minute, target));
        const upperIndex = markers.findIndex(
            (marker) => marker.minute >= minute,
        );
        const upper = markers[upperIndex];
        const lower = markers[Math.max(0, upperIndex - 1)];
        const fraction =
            upper.minute === lower.minute
                ? 0
                : (minute - lower.minute) / (upper.minute - lower.minute);
        const y = lower.y + (upper.y - lower.y) * fraction;

        let scroller: HTMLElement | null = times.parentElement;
        while (scroller) {
            const overflow = getComputedStyle(scroller).overflowY;
            if (
                /^(auto|scroll|overlay)$/.test(overflow) &&
                scroller.scrollHeight > scroller.clientHeight + 1
            )
                break;
            scroller = scroller.parentElement;
        }
        const container = scroller || document.scrollingElement;
        if (!container) {
            again();
            return;
        }
        const viewportTop = scroller
            ? scroller.getBoundingClientRect().top + scroller.clientTop
            : 0;
        let visibleTop = viewportTop;
        const x =
            times.getBoundingClientRect().left +
            times.getBoundingClientRect().width / 2;
        const bottom = Math.min(
            window.innerHeight,
            scroller?.getBoundingClientRect().bottom ?? window.innerHeight,
        );
        for (
            let probe = Math.max(0, viewportTop + 1);
            probe < bottom;
            probe += 4
        ) {
            const hit = document.elementFromPoint(x, probe);
            if (hit && times.contains(hit)) {
                visibleTop = probe;
                break;
            }
        }
        const inset = Math.max(0, visibleTop - viewportTop);
        const top = Math.max(
            0,
            Math.min(
                container.scrollHeight - container.clientHeight,
                container.scrollTop + y - viewportTop - inset,
            ),
        );
        autoScrolledRoster = roster;
        const start = container.scrollTop;
        const started = performance.now();
        const reduced = window.matchMedia(
            "(prefers-reduced-motion: reduce)",
        ).matches;
        const verify = () => {
            if (signal.aborted) return;
            if (performance.now() < deadline) {
                window.setTimeout(() => attempt(true), 120);
            } else {
                session.abort();
            }
        };
        if (retry || Math.abs(top - start) < 3) {
            if (Math.abs(top - start) >= 3)
                container.scrollTo({ top, behavior: "instant" });
            verify();
            return;
        }
        const animate = (now: number) => {
            if (signal.aborted || !roster.isConnected) return;
            const progress = reduced ? 1 : Math.min(1, (now - started) / 220);
            container.scrollTo({
                top: start + (top - start) * (1 - (1 - progress) ** 3),
                behavior: "instant",
            });
            if (progress < 1) requestAnimationFrame(animate);
            else verify();
        };
        requestAnimationFrame(animate);
    };
    autoScrollFrame = requestAnimationFrame(() => attempt());
}
