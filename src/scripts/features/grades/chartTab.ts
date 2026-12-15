import { Chart } from "chart.js/auto";

// De grafiek gebruikt alleen cijfers die Somtoday in de pagina heeft geladen.
// De sessiecache blijft in deze browsertab; er zijn geen externe verzoeken.
interface GradePoint {
    key: string;
    subject: string;
    description: string;
    kind: string;
    dateText: string;
    timestamp: number | null;
    grade: number;
    weight: number;
}
type GraphMode = "combined" | "subjects";

const MONTHS = ["jan", "feb", "mrt", "apr", "mei", "jun", "jul", "aug", "sep", "okt", "nov", "dec"];
const COLORS = ["#1685d0", "#ee6b52", "#26a477", "#ae75d6", "#e7a43c", "#e15e9b", "#6395a8", "#8ba94b", "#db7772", "#737dcb"];
let entries = new Map<string, GradePoint>();
let chart: Chart<"line"> | null = null;
let active = false;
let currentPath = "";
let lastSignature = "";
let clickListenerBound = false;
let refreshTimer = 0;

function dateValue(text: string): number | null {
    const clean = text.toLowerCase().trim();
    const now = new Date();
    if (clean.startsWith("vandaag")) return new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
    if (clean.startsWith("gisteren")) return new Date(now.getFullYear(), now.getMonth(), now.getDate() - 1).getTime();
    const matched = clean.match(/(\d{1,2})\s+([a-zé]+)(?:\s+(\d{4}))?/);
    if (!matched) return null;
    const month = MONTHS.findIndex((value) => matched[2].startsWith(value));
    if (month < 0) return null;
    const year = matched[3] ? Number(matched[3]) : now.getFullYear() - (month > now.getMonth() ? 1 : 0);
    const date = new Date(year, month, Number(matched[1]));
    return date.getMonth() === month && date.getDate() === Number(matched[1]) ? date.getTime() : null;
}

function readText(element: ParentNode, selector: string): string {
    return element.querySelector(selector)?.textContent?.trim().replace(/\s+/g, " ") || "";
}

function getKind(text: string): string {
    const normalized = text.toLowerCase();
    if (/proefwerk|\bpw\b/.test(normalized)) return "Proefwerk";
    if (/schriftelijke overhoring|\bso\b/.test(normalized)) return "SO";
    if (/mondeling|presentatie/.test(normalized)) return "Mondeling / presentatie";
    if (/praktijk|practicum/.test(normalized)) return "Praktijk";
    if (/huiswerk|opdracht|werkstuk/.test(normalized)) return "Opdracht";
    if (/toets|tentamen/.test(normalized)) return "Toets";
    return "Overig";
}

function collectGrades(): boolean {
    const latest = document.querySelector("sl-laatsteresultaten");
    if (!latest) return false;
    const next = new Map<string, GradePoint>();
    const occurrences = new Map<string, number>();
    for (const item of latest.querySelectorAll<HTMLElement>("sl-resultaat-item")) {
        if (item.closest("#mod-grade-chart-panel")) continue;
        const raw = readText(item, ".cijfer").replace(",", ".");
        if (!/^\d+(?:\.\d+)?$/.test(raw)) continue;
        const grade = Number(raw);
        if (!Number.isFinite(grade) || grade < 1 || grade > 10) continue;
        const rawWeight = readText(item, ".weging").replace(",", ".");
        const weightMatch = rawWeight.match(/(\d+(?:\.\d+)?)/);
        const weight = weightMatch ? Number(weightMatch[1]) : 1;
        if (!Number.isFinite(weight) || weight <= 0) continue;
        const subtitle = readText(item, ".subtitel");
        const dateText = subtitle.split("•")[0].trim();
        const description = subtitle.split("•").slice(1).join("•").trim() || readText(item, ".omschrijving, .beschrijving");
        const subjectPage = item.closest("sl-vakresultaten");
        const pageTitle = readText(document, "sl-scrollable-title .titel, sl-scrollable-title h1, sl-scrollable-title h2");
        const subject = (subjectPage ? pageTitle : readText(item, ".titel")) ||
            readText(item, ".vaknaam, .vak") || (subjectPage ? "Vakresultaten" : "Onbekend vak");
        const kind = getKind([description, readText(item, ".type, .toetssoort, .titel")].join(" "));
        const base = [subject, dateText, description, weight].join("|");
        const occurrence = (occurrences.get(base) || 0) + 1;
        occurrences.set(base, occurrence);
        const key = `${base}|${occurrence}`;
        next.set(key, {
            key, subject, description: description || "Geen toetsomschrijving",
            kind, dateText: dateText || "Datum onbekend",
            timestamp: dateValue(dateText), grade, weight,
        });
    }
    if (!next.size) return false;
    const changed = JSON.stringify(Array.from(next.values())) !== JSON.stringify(Array.from(entries.values()));
    entries = next;
    return changed;
}

function installStyle(): void {
    if (document.getElementById("mod-grade-chart-style")) return;
    const style = document.createElement("style");
    style.id = "mod-grade-chart-style";
    style.textContent = `
        .mod-grade-chart-tab { appearance:none; border:0; border-radius:5px; background:transparent; color:var(--fg-on-neutral-none,#334155)!important; font:inherit; font-weight:500; cursor:pointer; padding:8px 12px; white-space:nowrap; margin:0 3px; align-self:center; flex:0 0 auto; height:36px; line-height:20px; opacity:1!important; }
        .mod-grade-chart-tab:hover { background:var(--bg-neutral-weakest,rgba(60,130,190,.08)); }
        .mod-grade-chart-tab[aria-pressed="true"] { color:var(--fg-primary-normal,#0078c9)!important; background:var(--bg-primary-weakest,#e8f4fc); font-weight:650; }
        .mod-grade-chart-tab:focus-visible, #mod-grade-chart-panel :is(button,select):focus-visible { outline:2px solid var(--fg-primary-normal,#0078c9); outline-offset:2px; }
        #mod-grade-chart-panel { box-sizing:border-box; width:min(1100px,100%); margin:22px auto 36px; border:1px solid var(--border-neutral-weak,#d8dfe6); border-radius:12px; background:var(--bg-neutral-none,#fff); color:var(--fg-on-neutral-none,inherit); padding:22px; min-width:0; }
        #mod-grade-chart-panel[hidden] { display:none!important; }
        #mod-grade-chart-panel .mg-heading { display:flex; flex-wrap:wrap; align-items:center; justify-content:space-between; gap:12px; margin-bottom:16px; }
        #mod-grade-chart-panel h2 { font-size:21px; margin:0; color:inherit; }
        #mod-grade-chart-panel .mg-modes { display:flex; flex-wrap:wrap; gap:5px; border-radius:8px; background:var(--bg-neutral-weakest,rgba(70,110,140,.08)); padding:4px; }
        #mod-grade-chart-panel .mg-modes button { border:0; background:transparent; color:inherit; padding:9px 13px; font:inherit; cursor:pointer; border-radius:6px; }
        #mod-grade-chart-panel .mg-modes button[aria-pressed="true"] { background:var(--bg-primary-weakest,#e0f1fc); color:var(--fg-primary-normal,#0079c9); font-weight:650; }
        #mod-grade-chart-panel .mg-filters { display:grid; grid-template-columns:repeat(3,minmax(0,1fr)); gap:12px; margin-bottom:20px; }
        #mod-grade-chart-panel label { display:grid; gap:6px; font-size:13px; font-weight:600; }
        #mod-grade-chart-panel select { min-width:0; width:100%; box-sizing:border-box; padding:10px 12px; background:var(--bg-neutral-none,#fff); color:inherit; border:1px solid var(--border-neutral-weak,#cbd5df); border-radius:7px; font:inherit; }
        #mod-grade-chart-panel .mg-plot { height:360px; position:relative; }
        #mod-grade-chart-panel canvas { width:100%!important; height:100%!important; }
        #mod-grade-chart-panel .mg-stats { display:flex; flex-wrap:wrap; gap:12px; margin-top:16px; }
        #mod-grade-chart-panel .mg-stats span { flex:1; min-width:110px; background:var(--bg-neutral-weakest,rgba(100,130,150,.06)); border-radius:8px; padding:12px; }
        #mod-grade-chart-panel .mg-stats strong { display:block; font-size:22px; color:var(--fg-primary-normal,#0081cc); margin-top:4px; }
        #mod-grade-chart-panel .mg-note { font-size:12px; margin:14px 0 0; opacity:.72; }
        #mod-grade-chart-panel .mg-empty { padding:55px 12px; text-align:center; color:var(--fg-neutral-normal,#667788); }
        html.mod-grade-chart-active .mod-chart-hidden { display:none!important; }
        html.mod-grade-chart-active .mod-grade-summary-tabs { padding-inline-start:0!important; }
        html.mod-grade-chart-active .mod-grade-summary-host { width:100%!important; margin-inline-start:0!important; }
        .mod-chart-nav { align-items:center!important; flex-wrap:wrap; }
        html.mod-grade-chart-active .mod-chart-nav :is(.active,.selected):not(.mod-grade-chart-tab) { background:transparent!important; color:inherit!important; }
        html.mod-grade-chart-active #mod-grade-summary { display:none!important; }
        html.mod-grade-privacy #mod-grade-chart-panel .mg-private:not(:hover) { filter:blur(12px) grayscale(1); }
        #mod-grade-chart-panel .mg-private { transition:filter 200ms ease; }
        @media(max-width:700px) { #mod-grade-chart-panel { padding:14px; margin-top:12px; } #mod-grade-chart-panel .mg-filters { grid-template-columns:1fr; } #mod-grade-chart-panel .mg-plot { height:300px; } }
        @media(prefers-reduced-motion:reduce) { #mod-grade-chart-panel * { transition:none!important; } }
    `;
    document.head.append(style);
}

function filteredGrades(panel: HTMLElement): GradePoint[] {
    const subject = (panel.querySelector("#mg-subject") as HTMLSelectElement).value;
    const kind = (panel.querySelector("#mg-kind") as HTMLSelectElement).value;
    const period = (panel.querySelector("#mg-period") as HTMLSelectElement).value;
    const now = Date.now();
    const days = period === "30" ? 30 : period === "90" ? 90 : period === "365" ? 365 : 0;
    return Array.from(entries.values()).filter((item) =>
        (subject === "all" || item.subject === subject) &&
        (kind === "all" || item.kind === kind) &&
        (!days || (item.timestamp !== null && item.timestamp >= now - days * 86400000))
    ).sort((a,b) => (a.timestamp ?? 0) - (b.timestamp ?? 0) || a.key.localeCompare(b.key));
}

function syncSelect(select: HTMLSelectElement, values: string[], allLabel: string): void {
    const previous = select.value;
    const sorted = values.sort((a,b)=>a.localeCompare(b,"nl"));
    if (JSON.stringify(Array.from(select.options).map(o=>o.value)) === JSON.stringify(["all",...sorted])) return;
    select.replaceChildren();
    const all = document.createElement("option");
    all.value = "all";
    all.textContent = allLabel;
    select.append(all);
    for (const value of sorted) {
        const option = document.createElement("option");
        option.value = value;
        option.textContent = value;
        select.append(option);
    }
    select.value = values.includes(previous) ? previous : "all";
}

function updateFilters(panel: HTMLElement): void {
    syncSelect(panel.querySelector("#mg-subject") as HTMLSelectElement,
        Array.from(new Set(Array.from(entries.values()).map((p) => p.subject))), "Alle vakken");
    syncSelect(panel.querySelector("#mg-kind") as HTMLSelectElement,
        Array.from(new Set(Array.from(entries.values()).map((p) => p.kind))), "Alle toetssoorten");
}

function render(): void {
    const panel = document.getElementById("mod-grade-chart-panel");
    if (!active || !panel) return;
    const grades = filteredGrades(panel);
    const mode: GraphMode = (panel.querySelector<HTMLButtonElement>('.mg-modes button[aria-pressed="true"]')?.dataset.mode as GraphMode) || "combined";
    const canvas = panel.querySelector("canvas") as HTMLCanvasElement;
    chart?.destroy();
    chart = null;
    const empty = panel.querySelector(".mg-empty") as HTMLElement;
    const plot = panel.querySelector(".mg-plot") as HTMLElement;
    empty.hidden = grades.length > 0;
    plot.hidden = grades.length === 0;
    (panel.querySelector('[data-mg="count"]') as HTMLElement).textContent = String(grades.length);
    (panel.querySelector('[data-mg="good"]') as HTMLElement).textContent = String(grades.filter((g)=>g.grade>=5.5).length);
    const avg = grades.reduce((sum,g)=>sum+g.grade,0)/grades.length;
    (panel.querySelector('[data-mg="average"]') as HTMLElement).textContent = grades.length ? avg.toFixed(1).replace(".",",") : "–";
    if (!grades.length) return;
    const css = getComputedStyle(document.documentElement);
    const textColor = getComputedStyle(panel).color;
    const primary = css.getPropertyValue("--fg-primary-normal").trim() || COLORS[0];
    const labels = grades.map((g,i) => g.timestamp !== null ?
        new Date(g.timestamp).toLocaleDateString("nl-NL",{day:"numeric",month:"short"}) : g.dateText || String(i+1));
    const subjects = Array.from(new Set(grades.map((g)=>g.subject)));
    const datasets = mode === "combined" ?
        [{label:"Alle cijfers",data:grades.map((g)=>g.grade),borderColor:primary,backgroundColor:primary,pointRadius:3,pointHoverRadius:6,borderWidth:2,tension:0,spanGaps:true}] :
        subjects.map((subject,i)=>({
            label:subject, data:grades.map((g)=>g.subject===subject ? g.grade : null),
            borderColor:COLORS[i%COLORS.length],backgroundColor:COLORS[i%COLORS.length],
            pointRadius:3,pointHoverRadius:6,borderWidth:2,tension:0,spanGaps:true,
        }));
    chart = new Chart(canvas,{
        type:"line",data:{labels,datasets},
        options:{
            responsive:true,maintainAspectRatio:false,animation:false,
            interaction:{mode:"nearest",intersect:true},
            scales:{
                y:{min:1,max:10,ticks:{stepSize:1,color:textColor}},
                x:{ticks:{color:textColor,maxTicksLimit:12},grid:{display:false}},
            },
            plugins:{
                legend:{display:mode==="subjects",position:"bottom",labels:{color:textColor,usePointStyle:true,padding:16,boxWidth:10}},
                tooltip:{
                    callbacks:{
                        title:(items)=> {
                            const grade = grades[items[0]?.dataIndex ?? 0];
                            return grade ? grade.subject+" · "+grade.dateText : "";
                        },
                        label:(item)=> {
                            const grade = grades[item.dataIndex];
                            return grade ? [
                                "Cijfer: "+grade.grade.toFixed(1).replace(".",","),
                                "Stof: "+grade.description,
                                "Toetssoort: "+grade.kind,
                                "Weging: "+grade.weight+"×",
                            ] : [];
                        },
                    },
                },
            },
        },
    });
}

function setActive(enabled: boolean): void {
    if (enabled) collectGrades();
    active = enabled;
    document.querySelectorAll(".mod-chart-hidden").forEach(el=>{el.classList.remove("mod-chart-hidden");});
    if (enabled) {
        const panel = document.getElementById("mod-grade-chart-panel");
        const nav = document.querySelector(".mod-chart-nav");
        for (const el of document.querySelectorAll("sl-laatsteresultaten,sl-vakgemiddelden,sl-cijfer-overzicht")) {
            if (!el.contains(nav) && !el.contains(panel)) el.classList.add("mod-chart-hidden");
        }
        const host = panel?.parentElement;
        if (host) for (const el of Array.from(host.children)) {
            if (el !== panel && el !== nav && !el.contains(nav) && !el.matches("style,script")) el.classList.add("mod-chart-hidden");
        }
    }
    document.documentElement.classList.toggle("mod-grade-chart-active",enabled);
    const panel = document.getElementById("mod-grade-chart-panel");
    if (panel) panel.hidden = !enabled;
    document.querySelectorAll<HTMLButtonElement>(".mod-grade-chart-tab").forEach((tab) =>
        tab.setAttribute("aria-pressed",String(enabled)));
    if (enabled) {
        if (panel) updateFilters(panel);
        requestAnimationFrame(render);
    } else {
        chart?.destroy();
        chart = null;
    }
}

function makePanel(): HTMLElement {
    const panel = document.createElement("section");
    panel.id = "mod-grade-chart-panel";
    panel.hidden = !active;
    panel.setAttribute("aria-label","Cijfergrafiek");
    panel.innerHTML = `
      <div class="mg-heading"><h2>Cijfergrafiek</h2>
      <div class="mg-modes" role="group" aria-label="Grafiekweergave">
      <button type="button" data-mode="combined" aria-pressed="true">Alle cijfers</button>
      <button type="button" data-mode="subjects" aria-pressed="false">Lijnen per vak</button></div></div>
      <div class="mg-filters">
      <label>Vak<select id="mg-subject"></select></label>
      <label>Toetssoort<select id="mg-kind"></select></label>
      <label>Periode<select id="mg-period"><option value="all">Alle periodes</option><option value="30">Laatste 30 dagen</option><option value="90">Laatste 90 dagen</option><option value="365">Laatste 12 maanden</option></select></label></div>
      <div class="mg-plot mg-private"><canvas aria-label="Grafiek met cijfers per datum" role="img"></canvas></div>
      <div class="mg-empty" hidden>Er zijn nog geen cijfers voor deze filters. Open eerst Laatste cijfers om cijfers in te laden.</div>
      <div class="mg-stats mg-private"><span>Aantal cijfers<strong data-mg="count">0</strong></span><span>Voldoendes<strong data-mg="good">0</strong></span><span>Gemiddelde<strong data-mg="average">–</strong></span></div>
      <p class="mg-note">Gebaseerd op de laatste cijfers die Somtoday toont. Toetssoorten worden afgeleid uit de omschrijving.</p>`;
    panel.querySelectorAll<HTMLButtonElement>(".mg-modes button").forEach((button)=>{
        button.addEventListener("click",()=>{
            panel.querySelectorAll(".mg-modes button").forEach((item)=>
                item.setAttribute("aria-pressed",String(item===button)));
            render();
        });
    });
    panel.querySelectorAll("select").forEach((select)=>select.addEventListener("change",render));
    return panel;
}

export function gradeChartTab(): void {
    const path = location.pathname;
    if (currentPath && currentPath !== path) setActive(false);
    currentPath = path;
    const changed = collectGrades();
    if (changed) {
        window.clearTimeout(refreshTimer);
        refreshTimer = window.setTimeout(() => { if (collectGrades() && active) { const panel = document.getElementById("mod-grade-chart-panel"); if (panel) updateFilters(panel); render(); } }, 3800);
    }
    const tabs = Array.from(document.querySelectorAll<HTMLElement>("hmy-switch-group, .tabs"))
        .find((element)=> element.isConnected && element.getClientRects().length > 0 &&
            element.textContent?.includes("Laatste cijfers") &&
            element.textContent?.includes("Vakgemiddelden"));
    if (!tabs || document.documentElement.classList.contains("mod-apps-open") ||
        document.querySelector("sl-vakresultaten")) {
        if (active) setActive(false);
        document.getElementById("mod-grade-chart-panel")?.remove();
        document.querySelectorAll(".mod-grade-chart-tab").forEach((item)=>item.remove());
        return;
    }
    installStyle();
    let tab = tabs.querySelector<HTMLButtonElement>(".mod-grade-chart-tab");
    if (!tab) {
        document.querySelectorAll(".mod-grade-chart-tab").forEach((item)=>item.remove());
        tab = document.createElement("button");
        tab.type = "button";
        tab.className = "mod-grade-chart-tab";
        tab.textContent = "Cijfergrafiek";
        tab.setAttribute("aria-pressed",String(active));
        tab.addEventListener("click",(event)=>{
            event.preventDefault();
            event.stopPropagation();
            setActive(!active);
        });
        const anchor = Array.from(tabs.children).find(el=>el.matches(".filler,.mod-grades-download,.mod-grade-privacy-button"));
        tabs.insertBefore(tab,anchor || null);
        tabs.classList.add("mod-chart-nav");
    }
    let panel = document.getElementById("mod-grade-chart-panel");
    if (!panel) {
        panel = makePanel();
        const native = document.querySelector("sl-laatsteresultaten,sl-vakgemiddelden,sl-cijfer-overzicht");
        let anchor: Element = tabs;
        while (anchor.parentElement && anchor.parentElement !== document.body && !anchor.parentElement.contains(native)) anchor = anchor.parentElement;
        if (native && !native.contains(tabs) && (tabs.compareDocumentPosition(native) & Node.DOCUMENT_POSITION_FOLLOWING)) native.insertAdjacentElement("beforebegin",panel);
        else anchor.insertAdjacentElement("afterend",panel);
        updateFilters(panel);
    }
    if (!clickListenerBound) {
        clickListenerBound = true;
        document.addEventListener("click",(event)=>{
            if (!active || !(event.target instanceof Element)) return;
            const nativeTabs = event.target.closest("hmy-switch-group, .tabs");
            if (nativeTabs && !event.target.closest(".mod-grade-chart-tab")) {
                setActive(false);
            }
        },true);
    }
    const signature = JSON.stringify(Array.from(entries.values()));
    if (changed || signature !== lastSignature) {
        lastSignature = signature;
        updateFilters(panel);
        if (active) requestAnimationFrame(render);
    }
}
