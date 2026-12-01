import { get, storageReady } from "../../save_version_management";
import { ariaLabelToDate } from "./customHomework";

type Appointment = {
    id: string;
    title: string;
    date: string;
    start: string;
    end: string;
    location: string;
    description: string;
    color: string;
};

const storageKey = "mod-local-appointments";

const palette = [
    "#df6262",
    "#e99845",
    "#d9bd45",
    "#49a873",
    "#39aaa9",
    "#528de0",
    "#986bd7",
    "#d779ad",
];

let dialog: HTMLDialogElement | null = null;
let observer: MutationObserver | null = null;
let scheduled = false;
let signature = "";
let previousRoster: Element | null = null;

function enabled() {
    const value = get("localPlanningEnabled");

    return value === true || value === "true" || value === 1 || value === "1";
}

function readAppointments(): Appointment[] {
    try {
        const items = JSON.parse(localStorage.getItem(storageKey) || "[]");

        return Array.isArray(items)
            ? items.filter(
                  (item) =>
                      item &&
                      typeof item.id === "string" &&
                      typeof item.date === "string",
              )
            : [];
    } catch {
        return [];
    }
}

function saveAppointments(items: Appointment[]) {
    try {
        localStorage.setItem(storageKey, JSON.stringify(items));

        signature = "";
        scheduleUpdate();

        return true;
    } catch {
        alert("De afspraak kon niet worden opgeslagen.");
        return false;
    }
}

function dateKey(date: Date) {
    return [
        date.getFullYear(),
        String(date.getMonth() + 1).padStart(2, "0"),
        String(date.getDate()).padStart(2, "0"),
    ].join("-");
}

function createButton(text: string, action: () => void) {
    const button = document.createElement("button");

    button.type = "button";
    button.textContent = text;
    button.addEventListener("click", action);

    return button;
}

function visible(element: Element) {
    if (element.closest('[hidden], [aria-hidden="true"], [inert]')) {
        return false;
    }

    const style = getComputedStyle(element);

    return (
        style.display !== "none" &&
        style.visibility !== "hidden" &&
        element.getClientRects().length > 0
    );
}

function findRoster(): HTMLElement | null {
    const selectors = ["sl-rooster-weken", "sl-rooster-week", "sl-rooster"];

    for (const selector of selectors) {
        const elements = document.querySelectorAll<HTMLElement>(selector);

        for (const element of elements) {
            if (
                visible(element) ||
                Array.from(
                    element.querySelectorAll(
                        "sl-rooster-dag, sl-rooster-tijden",
                    ),
                ).some(visible)
            ) {
                return element;
            }
        }
    }

    const day = Array.from(
        document.querySelectorAll<HTMLElement>("sl-rooster-dag"),
    ).find(visible);

    if (day && visible(day)) {
        return (
            day.closest<HTMLElement>(
                "sl-rooster-weken, sl-rooster-week, sl-rooster",
            ) || day.parentElement
        );
    }

    return null;
}

function findNativePlanning(): HTMLElement | undefined {
    return Array.from(
        document.querySelectorAll<HTMLElement>(
            "hmy-button, button, [role='button']",
        ),
    ).find((button) => {
        if (
            button.closest(
                "#mod-local-planning-toolbar, #mod-local-planning-dialog, #mod-setting-panel, sl-account-modal",
            ) ||
            !visible(button)
        )
            return false;
        return [
            button.getAttribute("label"),
            button.textContent,
            button.getAttribute("aria-label"),
        ].some((label) =>
            /^(?:\+\s*)?(afspraak inplannen|afspraak aanmaken|zelf plannen)$/i.test(
                (label || "").trim(),
            ),
        );
    });
}

function closeAnimated(element: HTMLDialogElement, after?: () => void) {
    if (!element.open || element.classList.contains("lp-closing")) return;
    element.classList.add("lp-closing");
    window.setTimeout(
        () => {
            element.close();
            after?.();
        },
        window.matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : 180,
    );
}

function bindDismiss(element: HTMLDialogElement) {
    let outside = false;
    const isOutside = (event: MouseEvent) => {
        const rect = element.getBoundingClientRect();
        return (
            event.target === element &&
            (event.clientX < rect.left ||
                event.clientX > rect.right ||
                event.clientY < rect.top ||
                event.clientY > rect.bottom)
        );
    };
    element.addEventListener("pointerdown", (event) => {
        outside = isOutside(event);
    });
    element.addEventListener("click", (event) => {
        if (outside && isOutside(event)) closeAnimated(element);
        outside = false;
    });
    element.addEventListener("cancel", (event) => {
        event.preventDefault();
        closeAnimated(element);
    });
}

function openEditor(item?: Appointment) {
    if (dialog?.isConnected) {
        return;
    }

    const element = document.createElement("dialog");

    dialog = element;
    element.id = "mod-local-planning-dialog";

    element.innerHTML = `
        <header class="lp-header">
            <h2>${item ? "Afspraak bewerken" : "Afspraak inplannen"}</h2>
            <button type="button" class="lp-close" aria-label="Sluiten">×</button>
        </header>

        <form>
            <div class="lp-fields">
                <label>
                    Titel <span class="lp-required">*</span>
                    <input
                        name="title"
                        placeholder="Vul een titel in"
                        maxlength="120"
                        required
                    >
                </label>

                <label>
                    Datum
                    <input name="date" type="date" required>
                </label>

                <div class="lp-time-fields">
                    <label>
                        Begintijd
                        <input name="start" type="time" required>
                    </label>

                    <label>
                        Eindtijd
                        <input name="end" type="time" required>
                    </label>
                </div>

                <label>
                    Locatie
                    <input
                        name="location"
                        placeholder="Waar vindt dit plaats?"
                        maxlength="120"
                    >
                </label>

                <div>
                    <label>Kleur</label>
                    <div class="lp-colors"></div>
                </div>

                <label>
                    Omschrijving
                    <textarea
                        name="description"
                        placeholder="Wat is belangrijk om te weten?"
                        rows="5"
                    ></textarea>
                </label>

                <p class="lp-error" role="alert"></p>
            </div>

            <footer class="lp-footer"></footer>
        </form>
    `;

    const form = element.querySelector("form") as HTMLFormElement;

    const field = (name: string) =>
        form.elements.namedItem(name) as HTMLInputElement | HTMLTextAreaElement;

    field("title").value = item?.title || "";
    field("date").value = item?.date || dateKey(new Date());
    field("start").value = item?.start || "08:00";
    field("end").value = item?.end || "09:00";
    field("location").value = item?.location || "";
    field("description").value = item?.description || "";

    let color = item?.color || "";

    const colors = element.querySelector(".lp-colors") as HTMLElement;

    const custom = document.createElement("input");

    custom.type = "color";
    custom.value = color || "#528de0";

    function selectColor(value: string) {
        color = value;

        if (value) {
            custom.value = value;
        }

        colors
            .querySelectorAll<HTMLButtonElement>(".lp-swatch")
            .forEach((button) => {
                button.setAttribute(
                    "aria-pressed",
                    String(button.dataset.color === color),
                );
            });
    }

    for (const value of ["", ...palette]) {
        const swatch = createButton(value ? "" : "↺", () => selectColor(value));

        swatch.className = "lp-swatch";
        swatch.dataset.color = value;
        swatch.title = value || "Standaardkleur";

        swatch.setAttribute("aria-label", swatch.title);

        if (value) {
            swatch.style.backgroundColor = value;
        }

        colors.append(swatch);
    }

    const customLabel = document.createElement("label");

    customLabel.className = "lp-custom-color";
    customLabel.append(custom, "Eigen kleur");

    custom.addEventListener("input", () => {
        selectColor(custom.value);
    });

    colors.append(customLabel);

    selectColor(color);

    element.querySelector(".lp-close")?.addEventListener("click", () => {
        closeAnimated(element);
    });

    const footer = element.querySelector(".lp-footer") as HTMLElement;

    if (item) {
        const remove = createButton("Verwijderen", () => {
            if (
                confirm("Deze afspraak verwijderen?") &&
                saveAppointments(
                    readAppointments().filter(
                        (appointment) => appointment.id !== item.id,
                    ),
                )
            ) {
                closeAnimated(element);
            }
        });

        remove.className = "lp-delete";
        footer.append(remove);
    }

    footer.append(createButton("Annuleren", () => closeAnimated(element)));

    const submit = document.createElement("button");

    submit.type = "submit";
    submit.textContent = "Opslaan";
    submit.className = "lp-primary";
    submit.disabled = !field("title").value.trim();

    field("title").addEventListener("input", () => {
        submit.disabled = !field("title").value.trim();
    });

    footer.append(submit);

    form.addEventListener("submit", (event) => {
        event.preventDefault();

        const title = field("title").value.trim();
        const start = field("start").value;
        const end = field("end").value;
        const date = field("date").value;

        const error = element.querySelector(".lp-error") as HTMLElement;

        error.textContent = "";

        if (!title || !date || !start || !end) {
            error.textContent = "Vul alle verplichte velden in.";
            return;
        }

        if (end <= start) {
            error.textContent = "De eindtijd moet na de begintijd liggen.";
            return;
        }

        const appointment: Appointment = {
            id: item?.id || crypto.randomUUID(),
            title,
            date,
            start,
            end,
            location: field("location").value.trim(),
            description: field("description").value.trim(),
            color,
        };

        const items = readAppointments().filter(
            (existing) => existing.id !== appointment.id,
        );

        items.push(appointment);

        if (saveAppointments(items)) {
            closeAnimated(element);
        }
    });

    element.addEventListener("close", () => {
        element.remove();

        if (dialog === element) {
            dialog = null;
            signature = "";
            scheduleUpdate();
        }
    });

    document.body.append(element);

    bindDismiss(element);
    element.showModal();
    field("title").focus();
}

function getWeekDates(days: HTMLElement[]): string[] {
    // Day view / narrow screens: the visible day isn't necessarily Monday, so
    // read the real dates from the roster header. If that's not possible,
    // show nothing rather than appointments on the wrong day.
    if (days.length < 5) {
        const headers = Array.from(
            document.querySelectorAll<HTMLElement>(
                "sl-rooster-week-header .dag",
            ),
        ).filter(visible);
        if (headers.length === days.length) {
            const headerDates = headers.map((header) =>
                ariaLabelToDate(header),
            );
            if (
                headerDates.every(
                    (date) => date && !Number.isNaN(date.getTime()),
                )
            ) {
                return headerDates.map((date) => dateKey(date as Date));
            }
        }
        return days.map(() => "");
    }
    const labels = Array.from(
        document.querySelectorAll<HTMLElement>("span, div, h2, h3, button"),
    ).filter(visible);
    const weekLabel = labels
        .map((el) => el.textContent?.trim() || "")
        .find((t) => /^week\s+\d{1,2}$/i.test(t));
    const week = Number(weekLabel?.match(/\d+/)?.[0]);
    if (!week || week > 53) return days.map(() => "");
    const now = new Date();
    const candidates = [
        now.getFullYear() - 1,
        now.getFullYear(),
        now.getFullYear() + 1,
    ].map((year) => {
        const monday = new Date(year, 0, 4, 12);
        monday.setDate(
            monday.getDate() - ((monday.getDay() + 6) % 7) + (week - 1) * 7,
        );
        return monday;
    });
    candidates.sort(
        (a, b) =>
            Math.abs(a.getTime() - now.getTime()) -
            Math.abs(b.getTime() - now.getTime()),
    );
    return days.map((_, index) => {
        const date = new Date(candidates[0]);
        date.setDate(date.getDate() + index);
        return dateKey(date);
    });
}

function createToolbar(roster: HTMLElement) {
    let toolbar = document.getElementById("mod-local-planning-toolbar");

    if (!toolbar) {
        toolbar = document.createElement("div");
        toolbar.id = "mod-local-planning-toolbar";

        const add = createButton("+ Afspraak inplannen", () => openEditor());

        add.id = "mod-local-planning-add";
        const plus = document.createElement("span");
        plus.className = "lp-add-icon";
        plus.setAttribute("aria-hidden", "true");
        add.replaceChildren(
            plus,
            document.createTextNode("Afspraak inplannen"),
        );
        toolbar.append(add);
    }

    if (
        toolbar.isConnected &&
        toolbar.parentElement &&
        !toolbar.parentElement.closest(
            "dialog, [role=dialog], [aria-modal=true]",
        )
    )
        return;
    const native = findNativePlanning();
    const anchor = native?.closest("hmy-button") || native;
    if (anchor?.parentElement) {
        toolbar.classList.add("lp-inline");
        const add = toolbar.querySelector<HTMLElement>(
            "#mod-local-planning-add",
        );
        const nativeButton =
            anchor.querySelector<HTMLElement>("button") || anchor;
        if (add) {
            const style = getComputedStyle(nativeButton);
            for (const property of [
                "font-family",
                "font-size",
                "font-weight",
                "line-height",
                "border-radius",
                "padding-inline-start",
                "padding-inline-end",
                "box-shadow",
            ]) {
                add.style.setProperty(
                    property,
                    style.getPropertyValue(property),
                );
            }
            const height = nativeButton.getBoundingClientRect().height;
            if (height > 0) add.style.height = `${height}px`;
        }
        if (toolbar.previousElementSibling !== anchor) anchor.after(toolbar);
        return;
    }
    toolbar.classList.remove("lp-inline");
    const reload = document.getElementById("mod-rooster-reload");
    if (reload && visible(reload)) {
        if (toolbar.nextElementSibling !== reload) reload.before(toolbar);
    } else if (!toolbar.isConnected || toolbar.nextElementSibling !== roster) {
        roster.before(toolbar);
    }
}

function minutes(time: string) {
    const [hour, minute] = time.split(":").map(Number);

    return hour * 60 + minute;
}

const originalLayout = new Map<HTMLElement, { left: string; width: string }>();

function restoreLayout() {
    for (const [card, layout] of originalLayout) {
        card.style.left = layout.left;
        card.style.width = layout.width;
    }
    originalLayout.clear();
}

function layoutOverlaps(day: HTMLElement) {
    const cards = Array.from(
        day.querySelectorAll<HTMLElement>(
            ":scope > sl-rooster-item, :scope > .mod-local-appointment",
        ),
    )
        .filter(visible)
        .map((card) => ({
            card,
            start: card.offsetTop,
            end: card.offsetTop + card.offsetHeight,
            lane: 0,
        }))
        .filter((item) => item.end > item.start)
        .sort((a, b) => a.start - b.start || b.end - a.end);
    let group: typeof cards = [];
    let end = -1;
    function placeGroup() {
        if (
            !group.some((item) =>
                item.card.classList.contains("mod-local-appointment"),
            )
        )
            return;
        const lanes: number[] = [];
        for (const item of group) {
            let lane = lanes.findIndex((value) => value <= item.start + 1);
            if (lane === -1) lane = lanes.length;
            lanes[lane] = item.end;
            item.lane = lane;
        }
        const width = Math.max(0, day.clientWidth - 15);
        const gap = lanes.length > 1 ? 4 : 0;
        const column = Math.max(
            0,
            (width - gap * (lanes.length - 1)) / lanes.length,
        );
        for (const { card, lane } of group) {
            if (!card.classList.contains("mod-local-appointment")) {
                originalLayout.set(card, {
                    left: card.style.left,
                    width: card.style.width,
                });
            }
            card.style.left = `${lane * (column + gap)}px`;
            card.style.width = `${column}px`;
        }
    }
    for (const item of cards) {
        if (item.start >= end - 1) {
            placeGroup();
            group = [];
            end = -1;
        }
        group.push(item);
        end = Math.max(end, item.end);
    }
    placeGroup();
}

function renderAppointments(roster: HTMLElement) {
    const groups = Array.from(
        roster.querySelectorAll<HTMLElement>("sl-rooster-dag"),
    ).filter(visible);
    const viewport = roster.getBoundingClientRect();
    const center =
        Math.max(
            0,
            Math.min(window.innerWidth, viewport.right) +
                Math.max(0, viewport.left),
        ) / 2;
    const parents = Array.from(
        new Set(groups.map((day) => day.parentElement)),
    ).filter((p): p is HTMLElement => p !== null);
    parents.sort(
        (a, b) =>
            Math.abs(
                (a.getBoundingClientRect().left +
                    a.getBoundingClientRect().right) /
                    2 -
                    center,
            ) -
            Math.abs(
                (b.getBoundingClientRect().left +
                    b.getBoundingClientRect().right) /
                    2 -
                    center,
            ),
    );
    const days = groups
        .filter((day) => day.parentElement === parents[0])
        .sort(
            (a, b) =>
                a.getBoundingClientRect().left - b.getBoundingClientRect().left,
        );
    const dates = getWeekDates(days);
    const items = readAppointments()
        .filter((item) => dates.includes(item.date))
        .sort((a, b) =>
            `${a.date} ${a.start}`.localeCompare(`${b.date} ${b.start}`),
        );

    const next = JSON.stringify([
        items,
        dates,
        days.map((day) => day.clientWidth),
        days.map((day) => day.clientHeight),
        days.map((day) =>
            Array.from(
                day.querySelectorAll<HTMLElement>(
                    "sl-rooster-item:not(.mod-local-appointment)",
                ),
            ).map((card) => [
                card.offsetTop,
                card.offsetHeight,
                card.textContent,
            ]),
        ),
    ]);

    const oldList = document.getElementById("mod-local-planning-list");

    const renderedCount = document.querySelectorAll(
        ".mod-local-appointment",
    ).length;

    if (signature === next && oldList && renderedCount === items.length) {
        return;
    }

    signature = next;
    restoreLayout();

    document
        .querySelectorAll(".mod-local-appointment, #mod-local-planning-list")
        .forEach((element) => {
            element.remove();
        });

    const list = document.createElement("div");

    list.id = "mod-local-planning-list";
    list.hidden = true;

    const heading = document.createElement("h3");

    heading.textContent = "Eigen afspraken";
    list.append(heading);

    roster.after(list);

    for (const item of items) {
        const template =
            roster.querySelector<HTMLElement>(
                "sl-rooster-item.les:not(.mod-local-appointment)",
            ) ||
            document.querySelector<HTMLElement>(
                "sl-rooster-item.les:not(.mod-local-appointment)",
            );
        const card = template
            ? (template.cloneNode(true) as HTMLElement)
            : createButton("", () => {});
        card.className = template
            ? "les mod-local-appointment lp-native"
            : "mod-local-appointment";
        card.removeAttribute("data-gtm");
        card.removeAttribute("id");
        card.removeAttribute("style");
        card.tabIndex = 0;
        card.setAttribute("role", "button");
        card.setAttribute(
            "aria-label",
            `${item.title}, ${item.start} tot ${item.end}${item.location ? `, Locatie: ${item.location}` : ""}`,
        );
        card.setAttribute("aria-hidden", "false");
        const top =
            card.querySelector(".bovenregel") || document.createElement("div");
        const bottom =
            card.querySelector(".onderregel") || document.createElement("div");
        const title =
            top.querySelector(".titel") || document.createElement("span");
        const pill =
            top.querySelector("hmy-pill") || document.createElement("span");
        const location =
            bottom.querySelector(".locatie") || document.createElement("span");
        top.className = "bovenregel";
        bottom.className = "onderregel";
        title.className = "titel";
        title.textContent = item.title;
        location.className = "locatie";
        location.textContent = item.location;
        const pillText =
            pill.querySelector("span") || document.createElement("span");
        pillText.textContent = item.start;
        pill.replaceChildren(pillText);
        pill.setAttribute("color", "positive");
        pill.classList.add("lp-native-pill");
        top.replaceChildren(title, pill);
        bottom.replaceChildren(location);
        card.replaceChildren(top, bottom);
        card.style.setProperty(
            "--lp-color",
            /^#[0-9a-f]{6}$/i.test(item.color) ? item.color : "#49a873",
        );
        if (template) {
            for (const selector of [".titel", ".locatie", "hmy-pill"]) {
                const source = template.querySelector(selector);
                const target = card.querySelector<HTMLElement>(selector);
                if (source && target) {
                    const style = getComputedStyle(source);
                    for (const property of [
                        "font-family",
                        "font-size",
                        "font-weight",
                        "line-height",
                    ])
                        target.style.setProperty(
                            property,
                            style.getPropertyValue(property),
                            "important",
                        );
                }
            }
        }
        card.title = item.description || item.title;
        card.addEventListener("click", (event) => {
            event.stopPropagation();
            openDetails(item);
        });
        card.addEventListener("keydown", (event) => {
            if (event.key === "Enter" || event.key === " ") {
                event.preventDefault();
                event.stopPropagation();
                openEditor(item);
            }
        });

        const day = days.find((_, index) => dates[index] === item.date);

        if (day) {
            const hours = Array.from(
                day.querySelectorAll<HTMLElement>(":scope > .uur"),
            );
            const anchors = Array.from(
                day.querySelectorAll<HTMLElement>(
                    ":scope > sl-rooster-item:not(.mod-local-appointment)",
                ),
            )
                .filter(visible)
                .flatMap((lesson) => {
                    const time = lesson
                        .querySelector("hmy-pill")
                        ?.textContent?.match(/\b(\d{1,2}:\d{2})\b/);
                    return time
                        ? [{ time: minutes(time[1]), top: lesson.offsetTop }]
                        : [];
                })
                .sort((a, b) => a.time - b.time);
            const first = anchors[0];
            const last = anchors[anchors.length - 1];
            const scale =
                hours.length > 1
                    ? (hours[1].offsetTop - hours[0].offsetTop) / 60
                    : first && last && last.time > first.time
                      ? (last.top - first.top) / (last.time - first.time)
                      : day.clientHeight / (12 * 60);
            const origins = anchors
                .map((anchor) => anchor.top - anchor.time * scale)
                .sort((a, b) => a - b);
            const origin = origins.length
                ? origins[Math.floor(origins.length / 2)]
                : (hours[0]?.offsetTop || 0) - 7 * 60 * scale;
            const startTop = origin + minutes(item.start) * scale;
            const endTop = origin + minutes(item.end) * scale;
            if (
                scale > 0 &&
                startTop >= -2 &&
                startTop < day.clientHeight &&
                endTop <= day.clientHeight + 4
            ) {
                if (getComputedStyle(day).position === "static")
                    day.style.position = "relative";
                card.style.position = "absolute";
                card.style.left = "0px";
                card.style.right = "auto";
                card.style.width = `${Math.max(0, day.clientWidth - 15)}px`;
                card.style.top = `${Math.max(0, startTop)}px`;
                const height = Math.max(
                    20,
                    (minutes(item.end) - minutes(item.start)) * scale - 4,
                );
                card.style.height = `${height}px`;
                if (height < 48) {
                    card.classList.add("lp-compact");
                    if (height < 32) card.classList.add("lp-single-line");
                    card.style.setProperty(
                        "--lp-compact-font",
                        `${Math.min(14, Math.max(10, Math.floor((height - 6) / 2)))}px`,
                    );
                    for (const element of card.querySelectorAll<HTMLElement>(
                        ".titel, .locatie, .lp-native-pill, .lp-native-pill span",
                    )) {
                        element.style.setProperty(
                            "font-size",
                            "var(--lp-compact-font)",
                            "important",
                        );
                        element.style.setProperty(
                            "line-height",
                            "1.1",
                            "important",
                        );
                    }
                }
                day.append(card);
                continue;
            }
        }

        const date = document.createElement("span");

        date.className = "lp-card-date";
        date.textContent = item.date;

        card.prepend(date);
        list.append(card);

        list.hidden = false;
    }
    days.forEach(layoutOverlaps);
}

function openDetails(item: Appointment) {
    if (document.getElementById("lp-details")) return;
    const panel = document.createElement("dialog");
    panel.id = "lp-details";
    const header = document.createElement("header");
    const title = document.createElement("strong");
    title.textContent = item.title;
    const icon = document.createElement("span");
    icon.className = "lp-detail-icon";
    icon.textContent = "🗓️";
    icon.setAttribute("aria-hidden", "true");
    const close = createButton("×", () => closeAnimated(panel));
    close.className = "lp-detail-close";
    close.setAttribute("aria-label", "Sluiten");
    header.append(icon, title, close);
    const body = document.createElement("section");
    const fields = document.createElement("div");
    fields.className = "lp-detail-fields";
    for (const [label, value] of [
        ["Tijd", `${item.start} - ${item.end}`],
        ["Locatie", item.location || "—"],
        ["Omschrijving", item.description || "—"],
    ]) {
        const field = document.createElement("div");
        const name = document.createElement("span");
        const content = document.createElement("p");
        name.textContent = label;
        content.textContent = value;
        field.append(name, content);
        fields.append(field);
    }
    body.append(fields);
    const footer = document.createElement("footer");
    footer.append(
        createButton("Verwijderen", () => {
            if (
                confirm("Deze afspraak verwijderen?") &&
                saveAppointments(
                    readAppointments().filter((a) => a.id !== item.id),
                )
            )
                closeAnimated(panel);
        }),
        createButton("Bewerken", () => {
            closeAnimated(panel, () => openEditor(item));
        }),
    );
    panel.append(header, body, footer);
    panel.addEventListener("close", () => {
        panel.remove();
        signature = "";
        scheduleUpdate();
    });
    document.body.append(panel);
    bindDismiss(panel);
    panel.showModal();
}

function clearPlanning() {
    restoreLayout();
    document
        .querySelectorAll(
            "#mod-local-planning-toolbar, #mod-local-planning-add, #mod-local-planning-list, .mod-local-appointment",
        )
        .forEach((element) => {
            element.remove();
        });

    signature = "";
    previousRoster = null;

    if (dialog?.open) {
        dialog.close();
    }
}

function scheduleUpdate() {
    if (scheduled) {
        return;
    }

    scheduled = true;

    requestAnimationFrame(() => {
        scheduled = false;
        localPlanning();
    });
}

export function localPlanning() {
    installStyles();
    if (
        enabled() &&
        (dialog?.open ||
            document.querySelector("sl-zelfplannen-afspraak-formulier") ||
            document.getElementById("lp-details"))
    )
        return;
    if (!enabled()) {
        clearPlanning();
        return;
    }

    const toolbar = document.getElementById("mod-local-planning-toolbar");
    const overlay = Array.from(
        document.querySelectorAll(
            "dialog[open], [role=dialog], [aria-modal=true], sl-zelfplannen-afspraak-formulier",
        ),
    ).some((element) => element.getClientRects().length > 0);
    if (overlay && toolbar?.isConnected && previousRoster?.isConnected) return;

    const roster = findRoster();

    if (!roster) {
        if (
            previousRoster?.isConnected &&
            toolbar?.isConnected &&
            (overlay || previousRoster.closest("[inert], [aria-hidden=true]"))
        )
            return;
        clearPlanning();
        return;
    }

    if (previousRoster !== roster) {
        signature = "";
        previousRoster = roster;
    }

    createToolbar(roster);
    renderAppointments(roster);
}

function installStyles() {
    if (document.getElementById("mod-local-planning-css")) {
        return;
    }

    const style = document.createElement("style");

    style.id = "mod-local-planning-css";

    style.textContent = `
        #mod-local-planning-toolbar {
            display: flex;
            justify-content: flex-end;
            align-items: center;
            padding: 8px 0;
            flex-shrink: 0;
            min-height: 36px;
            position: relative;
            z-index: 4;
        }

        #mod-local-planning-toolbar.lp-inline {
            display: inline-flex;
            padding: 0;
            margin-inline-start: 0;
            flex: 0 0 auto;
            white-space: nowrap;
        }

        #mod-local-planning-add {
            display: inline-flex;
            align-items: center;
            justify-content: center;
            padding: 8px 12px;
            gap: 8px;
            box-sizing: border-box;
            box-shadow: 0 2px 4px #0002;
            border: 1px solid transparent;
            border-radius: 6px;
            background: #e2f1fc;
            color: #005eb8;
            font: inherit;
            font-weight: 600;
            white-space: nowrap;
            cursor: pointer;
            transition: background .15s, opacity .15s;
        }

        #mod-local-planning-add .lp-add-icon { position: relative; display: inline-block; width: 20px; height: 20px; flex-shrink: 0; }
        #mod-local-planning-add .lp-add-icon::before, #mod-local-planning-add .lp-add-icon::after { content: ""; position: absolute; background: currentColor; border-radius: 1px; }
        #mod-local-planning-add .lp-add-icon::before { width: 100%; height: 5px; top: 50%; transform: translateY(-50%); }
        #mod-local-planning-add .lp-add-icon::after { height: 100%; width: 5px; left: 50%; transform: translateX(-50%); }
        #mod-local-planning-add:hover {
            background: #cce6fa;
        }

        #mod-local-planning-dialog {
            width: 600px;
            max-width: calc(100vw - 24px);
            max-height: calc(100vh - 24px);
            margin: auto;
            padding: 0;
            border: 1px solid var(--border-neutral-normal, #cbd5df);
            border-radius: 8px;
            background: var(--bg-neutral-none, #fff);
            color: var(--fg-on-neutral-none, #34404b);
            box-shadow: 0 12px 40px #0003;
        }

        #mod-local-planning-dialog::backdrop {
            background: #0006;
        }

        #mod-local-planning-dialog .lp-header,
        #mod-local-planning-dialog .lp-footer {
            display: flex;
            align-items: center;
            gap: 12px;
            padding: 16px 20px;
        }

        #mod-local-planning-dialog .lp-header {
            justify-content: space-between;
            border-bottom: 1px solid var(--border-neutral-normal, #cbd5df);
        }

        #mod-local-planning-dialog h2 {
            margin: 0;
            font-size: 20px;
            font-weight: 600;
        }

        #mod-local-planning-dialog .lp-close {
            border: 0;
            background: transparent;
            color: inherit;
            font-size: 28px;
            cursor: pointer;
        }

        #mod-local-planning-dialog form {
            display: flex;
            flex-direction: column;
            max-height: calc(100vh - 110px);
        }

        #mod-local-planning-dialog .lp-fields {
            display: flex;
            flex-direction: column;
            gap: 16px;
            padding: 20px;
            overflow: auto;
        }

        #mod-local-planning-dialog label {
            display: block;
            font-weight: 500;
        }

        #mod-local-planning-dialog input:not([type=color]),
        #mod-local-planning-dialog textarea {
            display: block;
            box-sizing: border-box;
            width: 100%;
            margin-top: 7px;
            padding: 11px 12px;
            border: 1px solid var(--border-neutral-normal, #cbd5df);
            border-radius: 6px;
            background: transparent;
            color: inherit;
            font: inherit;
        }

        #mod-local-planning-dialog textarea {
            resize: vertical;
        }

        #mod-local-planning-dialog .lp-time-fields {
            display: flex;
            gap: 16px;
        }

        #mod-local-planning-dialog .lp-time-fields > label {
            flex: 1;
            min-width: 0;
        }

        #mod-local-planning-dialog .lp-colors {
            display: flex;
            align-items: center;
            flex-wrap: wrap;
            gap: 10px;
            margin-top: 10px;
        }

        #mod-local-planning-dialog .lp-swatch {
            width: 27px;
            height: 27px;
            border: 1px solid #8885;
            border-radius: 50%;
            background: transparent;
            color: inherit;
            cursor: pointer;
            transition: transform .15s;
        }

        #mod-local-planning-dialog .lp-swatch:hover {
            transform: scale(1.1);
        }

        #mod-local-planning-dialog .lp-swatch[aria-pressed=true] {
            outline: 2px solid currentColor;
            outline-offset: 3px;
        }

        #mod-local-planning-dialog .lp-custom-color {
            display: flex;
            align-items: center;
            gap: 6px;
            font-size: 12px;
            cursor: pointer;
        }

        #mod-local-planning-dialog input[type=color] {
            width: 30px;
            height: 30px;
            padding: 2px;
            border: 0;
            background: transparent;
            cursor: pointer;
        }

        #mod-local-planning-dialog .lp-footer {
            justify-content: flex-end;
            border-top: 1px solid var(--border-neutral-normal, #cbd5df);
        }

        #mod-local-planning-dialog .lp-footer button {
            padding: 10px 18px;
            border: 1px solid var(--border-neutral-normal, #cbd5df);
            border-radius: 6px;
            background: transparent;
            color: inherit;
            font: inherit;
            cursor: pointer;
        }

        #mod-local-planning-dialog .lp-footer .lp-primary {
            background: var(--action-primary-normal, #0067c2);
            border-color: transparent;
            color: white;
        }

        #mod-local-planning-dialog .lp-footer .lp-delete {
            margin-right: auto;
            color: #d34b4b;
        }

        #mod-local-planning-dialog button:disabled {
            opacity: .45;
            cursor: default;
        }

        #mod-local-planning-dialog .lp-required,
        #mod-local-planning-dialog .lp-error {
            color: #d34b4b;
        }

        #mod-local-planning-dialog .lp-error:empty {
            display: none;
        }

        .mod-local-appointment {
            box-sizing: border-box;
            left: 3px;
            right: 3px;
            z-index: 3;
            overflow: hidden;
            padding: 6px 9px;
            border: 1px solid var(--lp-color);
            border-left: 4px solid var(--lp-color);
            border-radius: 5px;
            background: color-mix(
                in srgb,
                var(--lp-color) 20%,
                var(--bg-neutral-none, #fff)
            );
            color: var(--fg-on-neutral-none, #34404b);
            font: inherit;
            text-align: left;
            cursor: pointer;
        }

        .mod-local-appointment span {
            display: block;
            font-size: 12px;
        }

        #mod-local-planning-list:not([hidden]) {
            display: flex;
            flex-wrap: wrap;
            gap: 10px;
            padding: 12px 0;
        }

        #mod-local-planning-list h3 {
            width: 100%;
            margin: 0;
            font-size: 15px;
        }

        #mod-local-planning-dialog[open] { animation: lp-enter 180ms ease-out; }
        #mod-local-planning-dialog[open]::backdrop { animation: lp-fade 180ms ease-out; }
        @keyframes lp-enter { from { opacity: 0; transform: translateY(10px) scale(.98); } to { opacity: 1; transform: none; } }
        @keyframes lp-fade { from { opacity: 0; } to { opacity: 1; } }
        .mod-local-appointment { border: 0; border-left: 4px solid var(--lp-color); border-radius: 6px; padding: 5px 10px; right: 12px; transition: filter 150ms ease; }
        .mod-local-appointment:hover { filter: brightness(.96); }
        .mod-local-appointment strong { font-weight: 600; }
        .mod-local-appointment .lp-time-pill { float: right; border-radius: 20px; padding: 2px 8px; background: var(--lp-color); color: #fff; font-weight: 600; }
        #mod-local-planning-dialog input[type=color] { display: block !important; visibility: visible !important; opacity: 1 !important; appearance: auto !important; position: static !important; clip-path: none !important; }
        @media (prefers-reduced-motion: reduce) { #mod-local-planning-dialog[open], #mod-local-planning-dialog[open]::backdrop { animation: none; } }
        sl-rooster-item.mod-local-appointment.lp-native { padding: 5px 8px !important; box-sizing: border-box; border-radius: 6px; border-left: 4px solid var(--lp-color) !important; background: color-mix(in srgb, var(--lp-color) 18%, var(--bg-neutral-none, #fff)) !important; cursor: pointer; }
        sl-rooster-item.lp-native .bovenregel { display: flex; align-items: center; justify-content: space-between; gap: 4px; }
        sl-rooster-item.lp-native .titel { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; min-width: 0; font-weight: 600; font-size: inherit; }
        sl-rooster-item.lp-native .lp-native-pill { flex-shrink: 0; background: var(--lp-color); color: #fff; border-radius: 20px; padding: 2px 8px; }
        sl-rooster-item.lp-native .onderregel { display: flex; }
        #lp-details { position: fixed; inset: 0 0 0 auto; margin: 0; width: min(520px, 100vw); height: 100dvh; max-height: none; max-width: none; border: 0; padding: 0; background: var(--bg-neutral-none, white); color: var(--fg-on-primary-weak, #34404b); box-shadow: -4px 0 20px #0002; }
        #lp-details[open] { display: flex; flex-direction: column; animation: lp-slide .2s ease-out; }
        @keyframes lp-slide { from { transform: translateX(100%); } to { transform: none; } }
        #lp-details::backdrop { background: #0008; }
        #lp-details header, #lp-details footer { display: flex; align-items: center; justify-content: space-between; gap: 12px; padding: 14px; border-bottom: 1px solid #cbd5df; }
        #lp-details header strong { font-size: 18px; }
        #lp-details section { flex: 1; overflow: auto; padding: 14px; }
        .lp-detail-fields { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; }
        .lp-detail-fields > div { border: 1px solid #cbd5df; border-radius: 6px; padding: 14px; }
        .lp-detail-fields > div:last-child { grid-column: 1 / -1; background: var(--bg-neutral-subtle, #f1f3f5); }
        .lp-detail-fields p { margin: 6px 0 0; white-space: pre-wrap; overflow-wrap: anywhere; }
        #lp-details footer { border-top: 1px solid #cbd5df; border-bottom: 0; }
        #lp-details button { border: 1px solid #cbd5df; border-radius: 6px; padding: 10px; color: #0067c2; background: transparent; cursor: pointer; font: inherit; }
        #lp-details footer button { flex: 1; }
        #lp-details footer button:first-child { color: #d32f00; }
        sl-rooster-item.lp-native { font-family: inherit; font-size: inherit; line-height: 1.4; }
        sl-rooster-item.lp-native .bovenregel { min-width: 0; }
        sl-rooster-item.lp-native .onderregel { margin-top: 3px; overflow: hidden; }
        sl-rooster-item.lp-native .locatie { font-size: inherit; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
        sl-rooster-item.lp-native .lp-native-pill { font-size: 12px; font-weight: 600; line-height: 1.2; padding: 3px 8px; }
        #lp-details { font: inherit; color: var(--fg-on-neutral-none, #18334c); }
        #lp-details header strong { font-weight: 700; }
        .lp-detail-fields > div > span { font-weight: 600; }
        .lp-detail-fields p { font-weight: 400; }
        #lp-details { width: min(600px, 100vw); font-family: inherit; font-size: 16px; line-height: 1.5; }
        #lp-details header { justify-content: flex-start; gap: 12px; padding: 16px; min-height: 64px; box-sizing: border-box; }
        .mod-local-appointment.lp-compact { box-sizing: border-box; padding: 2px 6px !important; display: flex !important; flex-direction: column; justify-content: center; gap: 1px !important; overflow: hidden; min-height: 0 !important; }
        .mod-local-appointment.lp-compact .bovenregel, .mod-local-appointment.lp-compact .onderregel { display: flex; align-items: center; min-height: 0 !important; margin: 0 !important; padding: 0 !important; line-height: 1.1; gap: 3px; }
        .mod-local-appointment.lp-compact .titel, .mod-local-appointment.lp-compact .locatie { min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
        .mod-local-appointment.lp-compact .lp-native-pill { flex-shrink: 0; min-height: 0 !important; height: auto !important; padding: 1px 5px !important; margin: 0 !important; }
        .mod-local-appointment.lp-single-line .onderregel { display: none !important; }
        #lp-details header strong { font-size: 20px; font-weight: 700; flex: 1; overflow-wrap: anywhere; }
        #lp-details .lp-detail-icon { display: grid; place-items: center; width: 32px; height: 32px; flex-shrink: 0; border-radius: 50%; background: var(--bg-neutral-subtle, #e8ebee); font-size: 20px; }
        #lp-details .lp-detail-close { border: 0; padding: 0 4px; font-size: 34px; font-weight: 800; line-height: 1; color: #a4b0bb; }
        #lp-details section { padding: 16px; }
        .lp-detail-fields { gap: 16px; }
        .lp-detail-fields > div { padding: 16px; min-width: 0; }
        .lp-detail-fields > div:not(:last-child) > span { font-weight: 500; color: var(--fg-on-neutral-weak, #526078); }
        .lp-detail-fields > div:not(:last-child) p { font-weight: 700; color: inherit; margin-top: 3px; }
        .lp-detail-fields > div:last-child > span { font-weight: 600; }
        .lp-detail-fields > div:last-child p { margin-top: 8px; }
        #lp-details footer { padding: 16px; gap: 12px; }
        #lp-details footer button { font-weight: 500; padding: 9px 12px; transition: background .15s ease; }
        #lp-details footer button:hover { background: var(--bg-neutral-subtle, #f1f3f5); }
        #mod-local-planning-add { display: inline-flex !important; align-items: center !important; justify-content: center; gap: 10px !important; white-space: nowrap; }
        #mod-local-planning-add .lp-add-icon { position: relative !important; inset: auto !important; margin: 0 !important; flex: 0 0 20px; }
        #mod-local-planning-add .lp-add-icon::before { left: 0; }
        #mod-local-planning-add .lp-add-icon::after { top: 0; }
        #mod-local-planning-dialog.lp-closing { animation: lp-enter 180ms ease-in reverse both; }
        #lp-details.lp-closing { animation: lp-slide 180ms ease-in reverse both; }
        #mod-local-planning-dialog.lp-closing::backdrop, #lp-details.lp-closing::backdrop { animation: lp-fade 180ms ease-in reverse both; }
        @media (prefers-reduced-motion: reduce) { #mod-local-planning-dialog.lp-closing, #lp-details.lp-closing, #mod-local-planning-dialog.lp-closing::backdrop, #lp-details.lp-closing::backdrop { animation: none; } }
        .lp-card-date {
            opacity: .7;
            margin-bottom: 4px;
        }
    `;

    document.head.append(style);
}

function initialize() {
    installStyles();

    if (!observer && document.body) {
        observer = new MutationObserver(() => {
            scheduleUpdate();
        });

        observer.observe(document.body, {
            childList: true,
            subtree: true,
            attributes: true,
            attributeFilter: [
                "hidden",
                "aria-hidden",
                "inert",
                "open",
                "aria-modal",
            ],
        });
    }

    scheduleUpdate();
}

window.addEventListener("somtoday-mod-local-planning-changed", scheduleUpdate);

window.addEventListener("resize", () => {
    signature = "";
    scheduleUpdate();
});

window.addEventListener("popstate", scheduleUpdate);
window.addEventListener("hashchange", scheduleUpdate);
window.addEventListener("storage", (event) => {
    if (event.key === storageKey) {
        signature = "";
        scheduleUpdate();
    }
});

void storageReady.then(() => {
    if (document.readyState === "loading") {
        document.addEventListener("DOMContentLoaded", initialize, {
            once: true,
        });
    } else {
        initialize();
    }
});
