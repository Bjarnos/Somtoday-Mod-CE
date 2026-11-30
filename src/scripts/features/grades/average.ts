import { get, set } from "../../save_version_management";
import { BOOL_INDEX, cn, id, n, parseJSON } from "../../shorthand_functions";
import { closeModMessage, modMessage } from "../extras/modMessage";

export function showLetterbeoordelingenMessage(letter?: string) {
    const list: Record<string, any[]> = {
        U: ["Uitstekend", 10],
        ZG: ["Zeer goed", 9],
        G: ["Goed", 8],
        RV: ["Ruim voldoende", 7],
        V: ["Voldoende", 6],
        T: ["Twijfel", 5],
        M: ["Matig", 5],
        O: ["Onvoldoende", 4],
        RO: ["Ruim onvoldoende", 3],
        S: ["Slecht", 2],
        ZS: ["Zeer slecht", 1],
        A: ["Af", 10],
        B: ["Bijna", 5.5],
        N: ["Niet af", 1],
        L: ["Lopend", 1],
    };
    let letterbeoordelingen = parseJSON(get("letterbeoordelingen"));
    if (
        letter != null &&
        !n(letterbeoordelingen) &&
        letterbeoordelingen[letter] == "-"
    ) {
        return;
    }
    if (letterbeoordelingen) {
        for (const [key, value] of Object.entries(letterbeoordelingen)) {
            list[key] = [list[key] ? list[key][0] : key, value];
        }
    }
    if (letter != null && list[letter] == null) {
        list[letter] = [];
    }
    let listHTML = "";
    for (const [key, value] of Object.entries(list)) {
        listHTML +=
            "<div><label>" +
            key +
            (value[0] ? ` (${value[0]})` : "") +
            '</label><input class="mod-letterbeoordelingen-letter" value="' +
            value[1] +
            '" data-mod-letter="' +
            key +
            '" type="number" placeholder="' +
            (value[0] ? value[0] : key) +
            '"></div>';
    }
    modMessage(
        "Letterbeoordelingen",
        'Bij sommige scholen tellen letterbeoordelingen (O, V, G, etc) mee voor je gemiddelde. Helaas verschilt het per school hoeveel een letter als cijfer waard is. Vul hieronder in hoeveel elke letter waard is.</p><div id="mod-letterbeoordelingen">' +
            listHTML +
            "</div><p>",
        "Opslaan",
        "Sluiten",
    );
    id("mod-message-action1").addEventListener("click", () => {
        if (letterbeoordelingen == null) {
            letterbeoordelingen = {};
        }
        // Save letterbeoordelingen
        for (const element of cn("mod-letterbeoordelingen-letter")) {
            if (!Number.isNaN(parseFloat(element.value))) {
                letterbeoordelingen[element.dataset.modLetter] = element.value;
            } else {
                // Save "-" to indicate this letter should be ignored
                letterbeoordelingen[element.dataset.modLetter] = "-";
            }
        }
        console.log(letterbeoordelingen);
        set("letterbeoordelingen", JSON.stringify(letterbeoordelingen));
        closeModMessage();
    });
    id("mod-message-action2").addEventListener("click", () => {
        // Save letterbeoordelingen
        if (letterbeoordelingen == null) {
            letterbeoordelingen = {};
        }
        for (const element of cn("mod-letterbeoordelingen-letter")) {
            // Save "-" to indicate this letter should be ignored
            letterbeoordelingen[element.dataset.modLetter] = "-";
        }
        set("letterbeoordelingen", JSON.stringify(letterbeoordelingen));
        closeModMessage();
    });
}

export function readSubjectGrades() {
    const letters = parseJSON(get("letterbeoordelingen")) || {};
    const grades: { grade: number; weight: number; date: string }[] = [];
    const root = document.querySelector("sl-vakresultaten");
    for (const item of root?.querySelectorAll("sl-resultaat-item") || []) {
        const raw = item.querySelector(".cijfer")?.textContent?.trim() || "";
        const weightText =
            item.querySelector(".weging")?.textContent?.trim() || "";
        const match = weightText
            .replace(",", ".")
            .match(/^\s*(\d+(?:\.\d+)?)\s*[x×]?\s*$/i);
        if (!match || !raw || raw === "-") continue;
        const weight = Number(match[1]);
        const value = /^\d+(?:[.,]\d+)?$/.test(raw) ? raw : letters[raw];
        if (value == null || value === "-" || String(value).trim() === "")
            continue;
        const grade = Number(String(value).replace(",", "."));
        if (!Number.isFinite(grade) || grade < 1 || grade > 10 || weight <= 0)
            continue;
        grades.push({
            grade,
            weight,
            date: item.querySelector(".subtitel")?.textContent?.trim() || "",
        });
    }
    return grades;
}

export function calculateAverage() {
    return readSubjectGrades().reduce(
        (sum, item) => ({
            total: sum.total + item.grade * item.weight,
            weight: sum.weight + item.weight,
        }),
        { total: 0, weight: 0 },
    );
}

export function subjectGradesPageContainsNumberGrades(): boolean {
    return readSubjectGrades().length > 0;
}

export function formatGrade(value: number) {
    return (Math.round((value + 1e-10) * 10) / 10).toFixed(1).replace(".", ",");
}

export function insertCalculationTool() {
    const root = document.querySelector("sl-vakresultaten");
    if (!root || get("bools").charAt(BOOL_INDEX.CALCULATION_TOOL) !== "1") {
        id("mod-grade-calculate")?.remove();
        return;
    }
    const grades = readSubjectGrades();
    if (!grades.length) {
        id("mod-grade-calculate")?.remove();
        return;
    }
    const signature = JSON.stringify(grades);
    const existing = document.getElementById("mod-grade-calculate");
    if (
        existing?.parentElement === root &&
        existing.dataset.grades === signature
    )
        return;
    existing?.remove();
    const { total, weight } = calculateAverage();
    const panel = document.createElement("div");
    panel.id = "mod-grade-calculate";
    panel.dataset.grades = signature;
    panel.innerHTML = `<style>
        #mod-grade-calculate { margin:28px 0; }
        #mod-grade-calculate .gc-card { border:1px solid var(--border-neutral-weak); border-radius:8px; padding:16px; background:var(--bg-neutral-none); }
        #mod-grade-calculate .gc-stats,#mod-grade-calculate .gc-fields { display:grid; grid-template-columns:repeat(3,minmax(0,1fr)); gap:12px; }
        #mod-grade-calculate .gc-stats > div { padding:12px; border:1px solid var(--border-neutral-weak); border-radius:8px; }
        #mod-grade-calculate .gc-stats strong { display:block; font-size:24px; color:var(--fg-primary-normal); }
        #mod-grade-calculate .gc-tabs { display:flex; gap:8px; margin:16px 0; }
        #mod-grade-calculate button { font:inherit; border:0; border-radius:6px; padding:9px 12px; cursor:pointer; color:var(--fg-primary-normal); background:var(--bg-neutral-weakest); }
        #mod-grade-calculate button[aria-pressed=true] { background:var(--bg-primary-weakest); font-weight:600; }
        #mod-grade-calculate .gc-fields { grid-template-columns:repeat(2,minmax(0,1fr)); }
        #mod-grade-calculate label { display:grid; gap:6px; }
        #mod-grade-calculate input { box-sizing:border-box; width:100%; margin:0; font:inherit; padding:10px; border:1px solid var(--border-neutral-weak); border-radius:6px; color:inherit; background:var(--bg-neutral-none); }
        #mod-grade-calculate .gc-result { margin:16px 0; padding:12px; border:1px solid var(--border-neutral-weak); border-radius:8px; }
        #mod-grade-calculate .gc-result strong { display:block; font-size:24px; color:var(--fg-primary-normal); }
        #mod-grade-calculate .gc-row { display:flex; justify-content:space-between; padding:8px 0; border-bottom:1px solid var(--border-neutral-weak); }
        @media(max-width:600px) { #mod-grade-calculate .gc-stats { grid-template-columns:1fr; } }
        html.mod-grade-privacy #mod-grade-calculate .gc-private:not(:hover) { filter:blur(12px); }
        #mod-grade-calculate .gc-private { transition:filter .2s; }
    </style><h3>Gemiddelde berekenen</h3><div class="gc-card">
        <div class="gc-stats gc-private"><div>Huidig gemiddelde<strong>${formatGrade(total / weight)}</strong></div><div>Hoogste cijfer<strong>${formatGrade(Math.max(...grades.map((g) => g.grade)))}</strong></div><div>Aantal cijfers<strong>${grades.length}</strong></div></div>
        <div class="gc-tabs"><button type="button" data-mode="target" aria-pressed="true">Wat moet ik halen?</button><button type="button" data-mode="predict" aria-pressed="false">Wat ga ik staan?</button></div>
        <div class="gc-fields"><label><span class="gc-label">Gewenst gemiddelde</span><input class="gc-grade" inputmode="decimal" value="5,5"></label><label>Weging volgende toets<input class="gc-weight" inputmode="decimal" value="1"></label></div>
        <div class="gc-result gc-private" aria-live="polite"></div><strong>Mogelijke resultaten</strong><div class="gc-table gc-private"></div>
        <small>Indicatie op basis van de beschikbare cijfers en wegingen. Schoolregels kunnen afwijken.</small>
    </div>`;
    root.append(panel);
    let mode = "target";
    const gradeInput = panel.querySelector(".gc-grade") as HTMLInputElement;
    const weightInput = panel.querySelector(".gc-weight") as HTMLInputElement;
    const result = panel.querySelector(".gc-result") as HTMLElement;
    const table = panel.querySelector(".gc-table") as HTMLElement;
    const parse = (s: string) =>
        /^\d+(?:[.,]\d+)?$/.test(s.trim())
            ? Number(s.trim().replace(",", "."))
            : NaN;
    const update = () => {
        const grade = parse(gradeInput.value);
        const nextWeight = parse(weightInput.value);
        if (!Number.isFinite(nextWeight) || nextWeight <= 0) {
            result.textContent = "Vul een positieve weging in.";
            table.replaceChildren();
            return;
        }
        const average = (g: number) =>
            (total + g * nextWeight) / (weight + nextWeight);
        table.innerHTML = `<div class="gc-row"><b>Volgend cijfer</b><b>Nieuw gemiddelde</b></div>${[5, 5.5, 6, 7, 8, 9, 10].map((g) => `<div class="gc-row"><span>${formatGrade(g)}</span><span>${formatGrade(average(g))}</span></div>`).join("")}`;
        if (!Number.isFinite(grade) || grade < 1 || grade > 10) {
            result.textContent = "Vul een cijfer tussen 1 en 10 in.";
            return;
        }
        if (mode === "predict") {
            result.innerHTML = `Nieuw gemiddelde<strong>${formatGrade(average(grade))}</strong>`;
            return;
        }
        const needed = (grade * (weight + nextWeight) - total) / nextWeight;
        const rounded = Math.max(1, Math.ceil(needed * 10 - 1e-9) / 10);
        if (rounded > 10) {
            result.innerHTML = `Niet haalbaar met één toets<strong>Maximaal ${formatGrade(average(10))}</strong>Zelfs met een 10 bereik je het gewenste gemiddelde niet.`;
        } else {
            result.innerHTML = `Minimaal benodigd cijfer<strong>${formatGrade(rounded)}</strong>Nieuw gemiddelde: ${formatGrade(average(rounded))}`;
        }
    };
    panel
        .querySelectorAll<HTMLButtonElement>("[data-mode]")
        .forEach((button) => {
            button.addEventListener("click", () => {
                mode = button.dataset.mode || "target";
                panel.querySelectorAll("[data-mode]").forEach((b) => {
                    b.setAttribute("aria-pressed", String(b === button));
                });
                (panel.querySelector(".gc-label") as HTMLElement).textContent =
                    mode === "target" ? "Gewenst gemiddelde" : "Ik haal een";
                update();
            });
        });
    gradeInput.addEventListener("input", update);
    weightInput.addEventListener("input", update);
    update();
}
