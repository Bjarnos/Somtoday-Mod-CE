import { get, set } from "../../save_version_management";
import {
    BOOL_INDEX,
    cn,
    execute,
    id,
    n,
    sanitizeString,
    setHTML,
    tn,
} from "../../shorthand_functions";
import { closeModMessage, modMessage } from "../extras/modMessage";

let homeworkBusy = false;
let homework: any;
export function customHomework() {
    if (n(get("homework"))) {
        set("homework", "[]");
    }
    if (
        get("bools").charAt(BOOL_INDEX.CUSTOM_HOMEWORK) == "1" &&
        !homeworkBusy
    ) {
        if (document.documentElement.clientWidth <= 767) {
            homeworkBusy = true;
            document.querySelectorAll(".mod-huiswerk").forEach((e) => {
                e.remove();
            });
            document.querySelectorAll(".mod-placeholder").forEach((e) => {
                e.remove();
            });
            homeworkBusy = false;
        }
        homework = JSON.parse(get("homework"));
        // STUDIEWIJZER
        // Loop through days on computer
        let index = 0;
        for (const element of tn("sl-studiewijzer-dag")) {
            index = customHomeworkInner(element, index);
        }
        // Loop through days on mobile
        index = 0;
        for (const element of tn("sl-studiewijzer-lijst-dag")) {
            index = customHomeworkInner(element, index);
        }
        // Loop through week tasks
        index = 0;
        for (const element of tn("sl-studiewijzer-week")) {
            if (element.getElementsByClassName("week")[0]) {
                index = customHomeworkInner(
                    element.getElementsByClassName("week")[0],
                    index,
                );
            }
        }
        // ROOSTER
        if (tn("sl-rooster-week-header", 0)) {
            for (const element of tn(
                "sl-rooster-week-header",
                0,
            ).getElementsByClassName("dag")) {
                customHomeworkInner(element, 0);
                integrateDayTasks(element);
            }
        }
    } else if (!homeworkBusy) {
        homeworkBusy = true;
        document.querySelectorAll(".mod-huiswerk").forEach((e) => {
            e.remove();
        });
        document.querySelectorAll(".mod-add-homework").forEach((e) => {
            e.remove();
        });
        document.querySelectorAll(".mod-placeholder").forEach((e) => {
            e.remove();
        });
        homeworkBusy = false;
    }
}

function sortByDate(a: any, b: any) {
    // If weekly or monthly task, position it in the front of the array
    if (a.returning != "0" && b.returning != "0") {
        return 0;
    }
    if (a.returning != "0") {
        return -1;
    }
    if (b.returning != "0") {
        return 1;
    }
    // Non-reoccurring tasks are sorted by time after the weekly and monthly tasks
    if (Date.parse(a.date) < Date.parse(b.date)) {
        return -1;
    }
    if (Date.parse(a.date) > Date.parse(b.date)) {
        return 1;
    }
    return 0;
}

export function ariaLabelToDate(element: any) {
    let dateString: string;
    if (n(element.children[0])) {
        return undefined;
    }
    if (element.getElementsByClassName("header")[0]) {
        element = element.getElementsByClassName("header")[0];
        dateString = `${
            n(element.children[0].ariaLabel) ||
            !element.children[0].ariaLabel.match(/ (\d*? [a-z]*?)$/, "")
                ? ""
                : element.children[0].ariaLabel.match(/ (\d*? [a-z]*?)$/, "")[1]
        } `;
    } else {
        dateString = `${
            n(element.children[0].ariaLabel) ||
            !element.children[0].ariaLabel.match(
                /^[A-Za-z]+? ([0-9]+?[ -][A-Za-z]+)/,
                "",
            )
                ? ""
                : element.children[0].ariaLabel.match(
                      /^[A-Za-z]+? ([0-9]+?[ -][A-Za-z]+)/,
                      "",
                  )[1]
        } `;
    }
    // Datestring does not include the current year. So we have to reason which year it is based on the current month and datestring month
    if (dateString == " ") {
        return undefined;
    }
    const now = new Date();
    const month = now.getMonth();
    const year = now.getFullYear();

    if (
        dateString.indexOf("januari") != -1 ||
        dateString.indexOf("februari") != -1 ||
        dateString.indexOf("maart") != -1 ||
        dateString.indexOf("april") != -1 ||
        dateString.indexOf("mei") != -1 ||
        dateString.indexOf("juni") != -1 ||
        dateString.indexOf("juli") != -1
    ) {
        // Viewing Jan-Jul while in Jan-Jul, user is looking at current year
        if (month + 1 <= 7) {
            dateString += year;
        }
        // Viewing Jan-Jul while in Aug-Dec, user is looking at next year (same school year)
        else {
            dateString += (year + 1).toString();
        }
    } else {
        // Viewing Aug-Dec while in Jan-Jul, user is looking at previous year
        if (month + 1 <= 7) {
            dateString += (year - 1).toString();
        }
        // Viewing Aug-Dec while in Aug-Dec, user is looking at current year
        else {
            dateString += year;
        }
    }
    const englishDateString = dateString
        .replace("januari", "january")
        .replace("februari", "february")
        .replace("maart", "march")
        .replace("mei", "may")
        .replace("juni", "june")
        .replace("juli", "july")
        .replace("augustus", "august")
        .replace("oktober", "october");
    return new Date(Date.parse(englishDateString));
}

function customHomeworkIcons(activeIcon?: any, activeColor?: any) {
    const icons = [
        {
            name: "edit",
            color: "--fg-warning-normal",
        },
        {
            name: "homework",
            color: "--fg-primary-normal",
        },
        {
            name: "assignment",
            color: "--fg-alternative-normal",
        },
        {
            name: "test",
            color: "--fg-warning-normal",
        },
        {
            name: "test",
            color: "--fg-negative-normal",
        },
        {
            name: "book",
            color: "--fg-warning-normal",
        },
        {
            name: "clock",
            color: "--fg-warning-normal",
        },
        {
            name: "palm",
            color: "--fg-on-positive-weak",
        },
    ];
    let iconHTML = "";
    for (const icon of icons) {
        iconHTML += window.getIcon(
            icon.name,
            "mod-homework-icon" +
                (activeIcon == icon.name ? " mod-active" : ""),
            `var(${icon.color})`,
            `data-icon="${icon.name}" `,
        );
    }
    const col = window
        .getComputedStyle(document.documentElement)
        .getPropertyValue("--fg-warning-normal");
    return (
        '<div style="display:flex;margin-top:20px;align-items:center;gap:10px;flex-wrap:wrap;">' +
        iconHTML +
        '<label tabindex="0" for="homeworkcolor" style="margin-left:auto;cursor:pointer;">Kleur kiezen</label><input style="display:none;" value="' +
        (activeColor?.startsWith("#") ? activeColor : col) +
        '" id="homeworkcolor" type="color"></div>'
    );
}

// Called for each day/week in the roster
function customHomeworkInner(element: any, startIndex: any) {
    if (homeworkBusy) {
        return startIndex;
    }
    const currentStudiewijzerDate = ariaLabelToDate(
        element.classList.contains("week")
            ? element.nextElementSibling
            : element,
    );
    const inRoster = !!element.closest("sl-rooster-week-header");
    const isWeek = !inRoster && element.classList.contains("week");
    if (n(element.getElementsByClassName("mod-add-homework")[0])) {
        element.insertAdjacentHTML(
            "beforeend",
            '<div class="mod-add-homework">' +
                window.getIcon("plus") +
                "Taak toevoegen</div>",
        );
        element
            .getElementsByClassName("mod-add-homework")[0]
            .addEventListener("click", () => {
                modMessage(
                    "Taak toevoegen",
                    "Voeg je eigen taak toe aan de kalender. De taak wordt alleen in deze browser opgeslagen.</p>" +
                        '<input id="mod-homework-subject" type="text" placeholder="Vul een vak in"><div class="br"></div><textarea id="mod-homework-description" placeholder="Vul een taak in"></textarea>' +
                        '<div class="mod-multi-choice" id="studiewijzer-afspraak-toevoegen-select"><span class="active" tabindex="0">Eenmalig</span><span tabindex="0">Wekelijks</span>' +
                        (isWeek
                            ? ""
                            : '<span tabindex="0">Maandelijks</span>') +
                        "</div>" +
                        customHomeworkIcons("edit") +
                        "<p>",
                    "Toevoegen",
                    "Annuleren",
                );
                for (const element of cn("mod-homework-icon")) {
                    element.addEventListener(
                        "click",
                        function (this: HTMLElement) {
                            cn(
                                "mod-homework-icon mod-active",
                                0,
                            ).classList.remove("mod-active");
                            this.classList.add("mod-active");
                        },
                    );
                }
                id("homeworkcolor").addEventListener(
                    "input",
                    function (this: HTMLInputElement) {
                        for (const element of cn("mod-homework-icon")) {
                            element.children[0].setAttribute(
                                "fill",
                                this.value,
                            );
                        }
                    },
                );
                id("mod-message-action1").addEventListener("click", () => {
                    const dateObject = ariaLabelToDate(
                        element.classList.contains("week")
                            ? element.nextElementSibling
                            : element,
                    );
                    homework.push({
                        id: (
                            Math.random() +
                            "" +
                            window.performance.now()
                        ).replaceAll(".", ""),
                        date: dateObject,
                        subject: id("mod-homework-subject").value,
                        description: id("mod-homework-description").value,
                        done: id(
                            "studiewijzer-afspraak-toevoegen-select",
                        ).children[0].classList.contains("active")
                            ? false
                            : {},
                        returning: id(
                            "studiewijzer-afspraak-toevoegen-select",
                        ).children[1].classList.contains("active")
                            ? "1"
                            : id(
                                    "studiewijzer-afspraak-toevoegen-select",
                                ).children[0].classList.contains("active")
                              ? "0"
                              : "2",
                        week: isWeek,
                        icon: cn("mod-homework-icon mod-active", 0).dataset
                            .icon,
                        color: cn(
                            "mod-homework-icon mod-active",
                            0,
                        ).children[0].getAttribute("fill"),
                    });
                    // Mostly sort by date
                    homework.sort(sortByDate);
                    // Remove old homework
                    for (let i = 0; i < homework.length; i++) {
                        if (
                            homework[i].returning == "0" &&
                            new Date().getFullYear() -
                                new Date(
                                    Date.parse(homework[i].date),
                                ).getFullYear() >=
                                2
                        ) {
                            homework.splice(i, 1);
                            i--;
                        }
                    }
                    set("homework", JSON.stringify(homework));
                    execute([customHomework]);
                    closeModMessage();
                });
                id("mod-message-action2").addEventListener(
                    "click",
                    closeModMessage,
                );
                for (const element of cn("mod-multi-choice")) {
                    for (const child of element.children) {
                        child.addEventListener(
                            "click",
                            function (this: HTMLElement) {
                                this.parentElement
                                    ?.getElementsByClassName("active")[0]
                                    ?.classList.remove("active");
                                this.classList.add("active");
                            },
                        );
                    }
                }
            });
    }
    let lastShown = 0;
    if (
        currentStudiewijzerDate &&
        !Number.isNaN(Number(currentStudiewijzerDate))
    ) {
        const curDate = currentStudiewijzerDate;
        function addHomework(j: number) {
            let i = j;
            let lastRecurring = homework[i].returning;
            const taskId = homework[i].id;
            function updateIndex() {
                i = 0;
                for (const homeworkObject of homework) {
                    if (homeworkObject.id == taskId) {
                        break;
                    } else if (i > homework.length) {
                        return;
                    } else {
                        i++;
                    }
                }
            }
            const homeworkDate = new Date(Date.parse(homework[i].date));
            const showIfOnce =
                curDate.getFullYear() == homeworkDate.getFullYear() &&
                curDate.getMonth() == homeworkDate.getMonth() &&
                curDate.getDate() == homeworkDate.getDate();
            const showIfWeekly =
                homework[i].returning == "1" &&
                curDate.getTime() >= homeworkDate.getTime() &&
                curDate.getDay() == homeworkDate.getDay();
            const showIfMonthly =
                homework[i].returning == "2" &&
                curDate.getTime() >= homeworkDate.getTime() &&
                curDate.getDate() == homeworkDate.getDate() &&
                !isWeek;
            if (
                (showIfOnce || showIfWeekly || showIfMonthly) &&
                n(
                    element.getElementsByClassName(
                        `mod-homework-${homework[i].id}`,
                    )[0],
                ) &&
                ((isWeek && homework[i].week) || (!isWeek && !homework[i].week))
            ) {
                lastShown = i;
                let insertElement: any;
                const studiewijzerItems = element.getElementsByTagName(
                    "sl-studiewijzer-items",
                )[0];
                if (
                    studiewijzerItems &&
                    !studiewijzerItems.classList.contains("mod-added") &&
                    studiewijzerItems.childElementCount == 0
                ) {
                    studiewijzerItems.classList.add("mod-added");
                } else if (n(studiewijzerItems)) {
                    if (element.getElementsByClassName("header")[0]) {
                        element
                            .getElementsByClassName("header")[0]
                            .insertAdjacentHTML(
                                "afterend",
                                '<sl-studiewijzer-items class="mod-added"></sl-studiewijzer-items>',
                            );
                    } else if (
                        element.getElementsByClassName("dag-header")[0]
                    ) {
                        element
                            .getElementsByClassName("dag-header")[0]
                            .insertAdjacentHTML(
                                "afterend",
                                '<sl-studiewijzer-items class="mod-added"></sl-studiewijzer-items>',
                            );
                    } else {
                        element.insertAdjacentHTML(
                            "beforeend",
                            '<sl-studiewijzer-items class="mod-added mod-rooster"></sl-studiewijzer-items>',
                        );
                    }
                }
                let done: any;
                // Weekly/monthly task
                if (typeof homework[i].done === "object") {
                    done = homework[i].done[curDate.getTime()] == true;
                } else {
                    done = homework[i].done;
                }
                if (done) {
                    insertElement = element.getElementsByTagName(
                        "sl-studiewijzer-items",
                    )[0];
                } else {
                    insertElement = element.getElementsByClassName("header")[0]
                        ? element.getElementsByClassName("header")[0]
                        : element.getElementsByClassName("dag-header")[0]
                          ? element.getElementsByClassName("dag-header")[0]
                          : element.getElementsByTagName(
                                "sl-studiewijzer-items",
                            )[0];
                }
                if (!n(insertElement)) {
                    const noMoving =
                        inRoster ||
                        element
                            .getElementsByTagName("sl-studiewijzer-items")[0]
                            ?.classList.contains("mod-rooster");
                    insertElement.insertAdjacentHTML(
                        "afterend",
                        '<div class="mod-huiswerk ' +
                            (done
                                ? "mod-huiswerk-done"
                                : noMoving
                                  ? ""
                                  : "mod-before") +
                            " mod-homework-" +
                            homework[i].id +
                            '"' +
                            (homework[i].color
                                ? ' style="border-left-color:' +
                                  homework[i].color +
                                  '"'
                                : "") +
                            ">" +
                            window.getIcon(
                                homework[i].icon ? homework[i].icon : "edit",
                                null,
                                homework[i].color,
                            ) +
                            "<strong>" +
                            sanitizeString(homework[i].subject) +
                            "</strong><p>" +
                            sanitizeString(homework[i].description) +
                            '</p><div><svg xmlns="http://www.w3.org/2000/svg" width="12px" height="12px" viewBox="0 0 24 24" display="block"><path fill-rule="evenodd" d="m9.706 21.576 13.876-14.05c.538-.55.56-1.43.044-1.998l-2.769-3.06a1.41 1.41 0 0 0-2.076-.025L9.83 11.858a1.41 1.41 0 0 1-2.06-.01L5.424 9.342a1.414 1.414 0 0 0-2.041-.032l-2.96 2.982a1.45 1.45 0 0 0 .003 2.052l7.27 7.242c.56.555 1.455.552 2.01-.01"></path></svg></div></div>',
                    );
                    const homeworkItem = insertElement.nextElementSibling;
                    const homeworkClassName = `mod-homework-${homework[i].id}`;
                    function saveAdjustedHomework(e: Event) {
                        updateIndex();
                        e.stopPropagation();
                        homework[i].subject = id("mod-homework-subject").value;
                        homework[i].description = id(
                            "mod-homework-description",
                        ).value;
                        homework[i].returning = id(
                            "studiewijzer-afspraak-toevoegen-select",
                        ).children[1].classList.contains("active")
                            ? "1"
                            : id(
                                    "studiewijzer-afspraak-toevoegen-select",
                                ).children[0].classList.contains("active")
                              ? "0"
                              : "2";
                        homework[i].icon = cn(
                            "mod-homework-icon mod-active",
                            0,
                        ).dataset.icon;
                        homework[i].color = cn(
                            "mod-homework-icon mod-active",
                            0,
                        ).children[0].getAttribute("fill");
                        const isRecurringAdjusted =
                            lastRecurring != homework[i].returning;
                        // One-off tasks store done as a boolean, recurring
                        // tasks per date in an object; convert when switching
                        if (isRecurringAdjusted) {
                            if (homework[i].returning == "0") {
                                if (typeof homework[i].done === "object") {
                                    homework[i].done = false;
                                }
                            } else if (typeof homework[i].done !== "object") {
                                homework[i].done = {};
                            }
                        }
                        lastRecurring = homework[i].returning;
                        for (const element of cn(homeworkClassName)) {
                            element.getElementsByTagName(
                                "strong",
                            )[0].innerHTML = sanitizeString(
                                homework[i].subject,
                            );
                            element.getElementsByTagName("p")[0].innerHTML =
                                sanitizeString(homework[i].description);
                            element.getElementsByTagName("svg")[0].outerHTML =
                                window.getIcon(
                                    homework[i].icon
                                        ? homework[i].icon
                                        : "edit",
                                    null,
                                    homework[i].color,
                                );
                            element.style.borderLeftColor = homework[i].color;
                        }
                        set("homework", JSON.stringify(homework));
                        if (isRecurringAdjusted) {
                            homeworkBusy = true;
                            document
                                .querySelectorAll(`.${homeworkClassName}`)
                                .forEach((e) => {
                                    e.remove();
                                });
                            homeworkBusy = false;
                        }
                        if (inRoster) integrateDayTasks(element);
                        closeModMessage();
                    }
                    homeworkItem.addEventListener("click", () => {
                        updateIndex();
                        modMessage(
                            "",
                            "</p>" +
                                '<input id="mod-homework-subject" type="text" value="' +
                                sanitizeString(homework[i].subject) +
                                '" style="font-weight:700;font-size:20px;margin-top:-20px;"><div class="br"></div>' +
                                "<textarea id=\"mod-homework-description\" oninput=\"document.getElementById('mod-message-action1').innerHTML = 'Opslaan';\">" +
                                sanitizeString(homework[i].description) +
                                "</textarea>" +
                                '<div class="mod-multi-choice" id="studiewijzer-afspraak-toevoegen-select"><span' +
                                (homework[i].returning == "0"
                                    ? ' class="active"'
                                    : "") +
                                ' tabindex="0">Eenmalig</span><span' +
                                (homework[i].returning == "1"
                                    ? ' class="active"'
                                    : "") +
                                ' tabindex="0">Wekelijks</span>' +
                                (isWeek
                                    ? ""
                                    : "<span" +
                                      (homework[i].returning == "2"
                                          ? ' class="active"'
                                          : "") +
                                      ' tabindex="0">Maandelijks</span>') +
                                "</div>" +
                                customHomeworkIcons(
                                    homework[i].icon,
                                    homework[i].color,
                                ) +
                                "<p>",
                            "Sluiten",
                            "Taak verwijderen",
                            null,
                            true,
                            true,
                        );
                        for (const element of cn("mod-homework-icon")) {
                            element.addEventListener(
                                "click",
                                function (this: HTMLElement) {
                                    cn(
                                        "mod-homework-icon mod-active",
                                        0,
                                    ).classList.remove("mod-active");
                                    this.classList.add("mod-active");
                                },
                            );
                        }
                        id("homeworkcolor").addEventListener(
                            "input",
                            function (this: HTMLInputElement) {
                                for (const element of cn("mod-homework-icon")) {
                                    element.children[0].setAttribute(
                                        "fill",
                                        this.value,
                                    );
                                }
                            },
                        );
                        id("mod-message-action1").addEventListener(
                            "click",
                            saveAdjustedHomework,
                        );
                        id("mod-message-action2").addEventListener(
                            "click",
                            (e: Event) => {
                                updateIndex();
                                e.stopPropagation();
                                homework.splice(i, 1);
                                set("homework", JSON.stringify(homework));
                                homeworkBusy = true;
                                document
                                    .querySelectorAll(`.${homeworkClassName}`)
                                    .forEach((e) => {
                                        e.remove();
                                    });
                                homeworkBusy = false;
                                if (inRoster) integrateDayTasks(element);
                                closeModMessage();
                            },
                        );
                        id("mod-message").addEventListener("click", () => {
                            closeModMessage();
                            tn("sl-root", 0).inert = false;
                            if (tn("sl-modal", 0)) {
                                tn("sl-modal", 0).inert = false;
                            }
                        });
                        for (const element of cn("mod-multi-choice")) {
                            for (const child of element.children) {
                                child.addEventListener(
                                    "click",
                                    function (this: HTMLElement) {
                                        this.parentElement
                                            ?.getElementsByClassName(
                                                "active",
                                            )[0]
                                            ?.classList.remove("active");
                                        this.classList.add("active");
                                    },
                                );
                            }
                            setHTML(id("mod-message-action1"), "Opslaan");
                        }
                    });
                    homeworkItem
                        .getElementsByTagName("div")[0]
                        .addEventListener("click", (e: Event) => {
                            updateIndex();
                            e.stopPropagation();
                            const noMoving =
                                inRoster ||
                                element
                                    .getElementsByTagName(
                                        "sl-studiewijzer-items",
                                    )[0]
                                    ?.classList.contains("mod-rooster");
                            // Unchecking homework
                            // We place the item above native homework, and above checked Somtoday Mod homework
                            if (
                                homeworkItem.classList.contains(
                                    "mod-huiswerk-done",
                                )
                            ) {
                                homeworkItem.classList.remove(
                                    "mod-huiswerk-done",
                                );
                                homeworkItem.classList.remove(
                                    "mod-huiswerk-animation",
                                );
                                // Weekly/monthly task
                                if (typeof homework[i].done === "object") {
                                    homework[i].done[curDate.getTime()] = false;
                                }
                                // Single task
                                else {
                                    homework[i].done = false;
                                }
                                if (!noMoving) {
                                    if (
                                        n(
                                            element.getElementsByTagName(
                                                "sl-studiewijzer-items",
                                            )[0],
                                        ) &&
                                        element.getElementsByClassName(
                                            "dag-header",
                                        )[0]
                                    ) {
                                        element.insertBefore(
                                            homeworkItem,
                                            element.getElementsByClassName(
                                                "dag-header",
                                            )[0].nextSibling,
                                        );
                                    } else {
                                        element.insertBefore(
                                            homeworkItem,
                                            element.getElementsByTagName(
                                                "sl-studiewijzer-items",
                                            )[0],
                                        );
                                    }
                                    homeworkItem.classList.add("mod-before");
                                }
                            }
                            // Checking homework
                            // We always want to place the item as low as possible, since checked items always move to the bottom
                            else {
                                homeworkItem.classList.add("mod-huiswerk-done");
                                if (!noMoving) {
                                    let nextElement =
                                        homeworkItem.nextElementSibling;
                                    let isOnSamePosition = true;
                                    // If there is native Somtoday homework, we know that the item can't be at
                                    if (
                                        element.getElementsByTagName(
                                            "sl-studiewijzer-item",
                                        ).length > 0
                                    ) {
                                        isOnSamePosition = false;
                                    } else {
                                        // If there is "fake" Somtoday Mod homework, we also check
                                        let loopBreak = 0;
                                        while (
                                            loopBreak < 100 &&
                                            !nextElement.classList.contains(
                                                "mod-add-homework",
                                            )
                                        ) {
                                            if (
                                                nextElement.classList.contains(
                                                    "mod-huiswerk",
                                                )
                                            ) {
                                                isOnSamePosition = false;
                                                break;
                                            }
                                            nextElement =
                                                nextElement.nextElementSibling;
                                            loopBreak++;
                                        }
                                    }
                                    let hoursToMove =
                                        element.getElementsByClassName(
                                            "mod-huiswerk",
                                        ).length - 1;
                                    hoursToMove += element.getElementsByTagName(
                                        "sl-studiewijzer-item",
                                    ).length;
                                    if (hoursToMove > 0 && !isOnSamePosition) {
                                        homeworkItem.style.setProperty(
                                            "--mod-hours-to-move",
                                            hoursToMove,
                                        );
                                        homeworkItem.classList.add(
                                            "mod-huiswerk-animation",
                                        );
                                        element
                                            .getElementsByClassName(
                                                "mod-add-homework",
                                            )[0]
                                            .insertAdjacentHTML(
                                                "beforebegin",
                                                '<div class="mod-huiswerk mod-placeholder" style="visibility:hidden;"></div>',
                                            );
                                        homeworkItem.addEventListener(
                                            "animationend",
                                            () => {
                                                if (
                                                    element.getElementsByClassName(
                                                        "mod-placeholder",
                                                    )[0]
                                                ) {
                                                    element
                                                        .getElementsByClassName(
                                                            "mod-placeholder",
                                                        )[0]
                                                        .remove();
                                                }
                                            },
                                        );
                                    }
                                }
                                // Weekly/monthly task
                                if (typeof homework[i].done === "object") {
                                    homework[i].done[curDate.getTime()] = true;
                                }
                                // Single task
                                else {
                                    homework[i].done = true;
                                }
                                if (!noMoving) {
                                    element.insertBefore(
                                        homeworkItem,
                                        element.getElementsByClassName(
                                            "mod-add-homework",
                                        )[0],
                                    );
                                    homeworkItem.classList.remove("mod-before");
                                }
                            }
                            set("homework", JSON.stringify(homework));
                            if (inRoster) integrateDayTasks(element);
                        });
                }
            }
        }
        // Check every task for every day: recurring tasks can match any day and
        // old one-off tasks may precede today's, so no index can be skipped.
        for (let j = 0; j < homework.length; j++) {
            addHomework(j);
        }
    }
    return lastShown;
}

const dayTaskCards = new WeakMap<HTMLElement, HTMLElement>();
let activeTaskDay: HTMLElement | null = null;
let taskObserver: MutationObserver | undefined;

function integrateDayTasks(day: HTMLElement) {
    let store = dayTaskCards.get(day);
    if (!store) {
        store = document.createElement("div");
        store.hidden = true;
        store.className = "mod-day-task-store";
        day.append(store);
        dayTaskCards.set(day, store);
    }
    for (const card of day.querySelectorAll<HTMLElement>(
        ".mod-huiswerk:not(.mod-placeholder)",
    )) {
        if (store.contains(card))
            day.insertBefore(card, day.querySelector(".mod-add-homework"));
    }
    const label = day.querySelector<HTMLElement>(
        ".card.dagitems .content p.text",
    );
    if (!label) return;
    const counter = Array.from(label.childNodes).find(
        (node) =>
            node.nodeType === Node.TEXT_NODE &&
            /\d+\s*\/\s*\d+/.test(node.textContent || ""),
    );
    if (!counter) return;
    const current = label.textContent?.trim() ?? "";
    if (label.dataset.modTaskLabel !== current)
        label.dataset.modNativeTaskLabel = current;
    const match = label.dataset.modNativeTaskLabel?.match(/(\d+)\s*\/\s*(\d+)/);
    if (match) {
        const cards = day.querySelectorAll(
            ".mod-huiswerk:not(.mod-placeholder)",
        );
        const done = day.querySelectorAll(".mod-huiswerk-done").length;
        const total = Number(match[2]) + cards.length;
        const next = `${Number(match[1]) + done}/${total}${total === 1 ? " taak" : " taken"}`;
        label.dataset.modTaskLabel = next;
        if (current !== next) {
            counter.textContent = ` ${Number(match[1]) + done}/${total}`;
            const postfix = label.querySelector(".taken-postfix");
            if (postfix) postfix.textContent = total === 1 ? " taak" : " taken";
        }
    }
    if (!label.dataset.modTaskBound) {
        label.dataset.modTaskBound = "1";
        const trigger =
            label.closest(".card.dagitems") || label.parentElement || label;
        trigger.addEventListener(
            "click",
            () => {
                activeTaskDay = day;
                syncNativeTaskPanel();
                queueMicrotask(syncNativeTaskPanel);
            },
            true,
        );
    }
    if (!taskObserver) {
        taskObserver = new MutationObserver(syncNativeTaskPanel);
        taskObserver.observe(document.body, { childList: true, subtree: true });
    }
    syncNativeTaskPanel();
}

function syncNativeTaskPanel() {
    if (
        !activeTaskDay?.isConnected ||
        get("bools").charAt(BOOL_INDEX.CUSTOM_HOMEWORK) !== "1"
    ) {
        for (const node of document.querySelectorAll(".mod-native-day-tasks"))
            node.remove();
        return;
    }
    const store = dayTaskCards.get(activeTaskDay);
    if (!store) return;
    const heading = document.querySelector<HTMLElement>(".dagtaken-titel");
    const container = heading?.closest(".container");
    if (!container) return;
    const panel =
        container.querySelector<HTMLElement>(
            "sl-rooster-huiswerk-dropdown-items .dagitems",
        ) || container;
    const previous = container.querySelector<HTMLElement>(
        ".mod-native-day-tasks",
    );
    if (previous && previous.parentElement !== panel) panel.append(previous);
    let list = panel.querySelector<HTMLElement>(".mod-native-day-tasks");
    const cards = Array.from(
        activeTaskDay.querySelectorAll<HTMLElement>(
            ".mod-huiswerk:not(.mod-placeholder)",
        ),
    );
    const newList = !list && cards.length > 0;
    if (newList) {
        list = document.createElement("div");
        list.className = "mod-native-day-tasks";
    }
    if (!list) return;
    for (const card of cards) {
        const copy = card.cloneNode(true) as HTMLElement;
        const key = card.className
            .split(" ")
            .find((name) => name.startsWith("mod-homework-"));
        if (!key) continue;
        const existing = list.querySelector<HTMLElement>(`.${key}`);
        if (existing) {
            if (existing.innerHTML !== card.innerHTML)
                existing.innerHTML = card.innerHTML;
            existing.classList.toggle(
                "mod-huiswerk-done",
                card.classList.contains("mod-huiswerk-done"),
            );
            existing.style.borderLeftColor = (
                card as HTMLElement
            ).style.borderLeftColor;
            continue;
        }
        copy.addEventListener("click", (event) => {
            event.stopPropagation();
            if ((event.target as Element).closest(".mod-huiswerk > div")) {
                card.querySelector("div")?.click();
                copy.classList.toggle(
                    "mod-huiswerk-done",
                    card.classList.contains("mod-huiswerk-done"),
                );
            } else (card as HTMLElement).click();
        });
        list.append(copy);
    }
    if (newList) {
        panel.append(list);
        // Angular can measure the dropdown before the observer runs. Refresh its
        // opening height if it is currently using a fixed animation height.
        for (
            let parent = panel as HTMLElement | null;
            parent && parent !== document.body;
            parent = parent.parentElement
        ) {
            if (
                !parent.matches(
                    "sl-rooster-huiswerk-dropdown-items, .container, sl-rooster-huiswerk-dropdown",
                )
            )
                continue;
            const height = parent.style.height;
            if (
                /^\d+(?:\.\d+)?px$/.test(height) &&
                parseFloat(height) > 0 &&
                parent.scrollHeight > parseFloat(height)
            ) {
                parent.style.height = `${parent.scrollHeight}px`;
            }
        }
    }
    for (const copy of Array.from(list.children)) {
        const key = copy.className
            .split(" ")
            .find((name) => name.startsWith("mod-homework-"));
        if (!key || !cards.some((card) => card.classList.contains(key)))
            copy.remove();
    }
}
