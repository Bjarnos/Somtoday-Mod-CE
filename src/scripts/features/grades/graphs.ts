import { Chart } from "chart.js/auto";
import { n } from "../../shorthand_functions";
import { formatGrade, readSubjectGrades } from "./average";

export function gradeGraphs(recapData: any) {
    if (!n(recapData)) {
        let recapChart = Chart.getChart("recap-chart");
        if (recapChart) {
            recapChart.destroy();
        }
        Chart.defaults.color = "#fff";
        const recapCanvas = document.getElementById(
            "recap-chart",
        ) as HTMLCanvasElement;
        const recapCtx = recapCanvas?.getContext("2d");
        if (!recapCtx) return;
        const recapGradient = recapCtx.createLinearGradient(0, 0, 0, 300);
        recapGradient.addColorStop(0, "#fff");
        recapGradient.addColorStop(1, "rgba(255, 255, 255, 0)");
        const recapPoints = [];
        const recapDates = [];
        for (const grade of recapData.grades) {
            if (!Number.isNaN(grade.cijfer)) {
                recapPoints.unshift(grade.cijfer);
                recapDates.push("Mysterieus vak");
            }
        }
        const recapChartData = {
            labels: recapDates,
            datasets: [
                {
                    label: "Mysterieus vak",
                    lineTension: 0,
                    backgroundColor: recapGradient,
                    fill: true,
                    borderColor: "#fff",
                    data: recapPoints.reverse(),
                    pointStyle: "circle",
                    pointRadius: 3,
                    pointHoverRadius: 7,
                    hitRadius: 500,
                },
            ],
        };
        recapChart = new Chart(recapCtx, {
            type: "line",
            data: recapChartData,
            options: {
                scales: {
                    y: {
                        beginAtZero: true,
                        max: 11,
                        ticks: {
                            autoSkip: true,
                            callback: (value: any, index: any, values: any) =>
                                index == values.length - 1 ? undefined : value,
                        },
                    },
                    x: {
                        ticks: {
                            display: false,
                        },
                    },
                },
                plugins: {
                    legend: {
                        display: false,
                    },
                },
            },
        });
        return;
    }
    const canvas = document.getElementById(
        "mod-chart-1",
    ) as HTMLCanvasElement | null;
    if (!canvas) return;
    Chart.getChart(canvas)?.destroy();
    Chart.getChart("mod-chart-2")?.destroy();
    const grades = readSubjectGrades();
    const months = [
        "jan",
        "feb",
        "mrt",
        "apr",
        "mei",
        "jun",
        "jul",
        "aug",
        "sep",
        "okt",
        "nov",
        "dec",
    ];
    const timestamp = (date: string) => {
        const now = new Date();
        if (/vandaag/i.test(date)) return now.getTime();
        if (/gisteren/i.test(date)) return now.getTime() - 86400000;
        const match = date
            .toLowerCase()
            .match(/(\d{1,2})\s+([a-z]{3})\w*(?:\s+(\d{4}))?/);
        if (!match) return NaN;
        const month = months.indexOf(match[2]);
        if (month < 0) return NaN;
        let year = match[3] ? Number(match[3]) : now.getFullYear();
        if (!match[3] && month > now.getMonth()) year--;
        return new Date(year, month, Number(match[1])).getTime();
    };
    const ordered = grades
        .map((g) => ({ ...g, time: timestamp(g.date) }))
        .reverse();
    if (ordered.every((g) => Number.isFinite(g.time)))
        ordered.sort((a, b) => a.time - b.time);
    let total = 0,
        weight = 0;
    const averages = ordered.map((g) => {
        total += g.grade * g.weight;
        weight += g.weight;
        return total / weight;
    });
    const suggestion = document.getElementById("mod-grade-suggestions");
    if (suggestion) {
        const sufficient = grades.filter((g) => g.grade >= 5.5).length;
        const average = weight ? total / weight : 0;
        const needed = Math.max(
            1,
            Math.ceil((5.5 * (weight + 1) - total) * 10 - 1e-9) / 10,
        );
        const advice =
            average >= 5.5
                ? "Je gemiddelde is voldoende."
                : needed > 10
                  ? `Met één toets (1×) is een 5,5 nog niet haalbaar. Maximaal gemiddelde: ${formatGrade((total + 10) / (weight + 1))}.`
                  : `Voor een gemiddelde van 5,5 heb je bij een volgende toets (1×) minimaal een ${formatGrade(needed)} nodig.`;
        suggestion.innerHTML = grades.length
            ? `<div style="display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:12px;margin-bottom:12px"><div>Gemiddelde<br><strong>${formatGrade(average)}</strong></div><div>Voldoendes<br><strong>${sufficient}</strong></div><div>Onvoldoendes<br><strong>${grades.length - sufficient}</strong></div></div><div>${advice}</div>`
            : "Nog geen meetellende cijfers.";
    }
    if (!ordered.length) return;
    const css = getComputedStyle(document.documentElement);
    const color =
        css.getPropertyValue("--fg-primary-normal").trim() || "#006bc9";
    const textColor =
        css.getPropertyValue("--fg-neutral-normal").trim() || "#68778a";
    new Chart(canvas, {
        type: "line",
        data: {
            labels: ordered.map((g, i) =>
                Number.isFinite(g.time)
                    ? new Date(g.time).toLocaleDateString("nl-NL", {
                          day: "numeric",
                          month: "short",
                      })
                    : g.date || String(i + 1),
            ),
            datasets: [
                {
                    label: "Cijfers",
                    data: ordered.map((g) => g.grade),
                    borderColor: color,
                    backgroundColor: color,
                    pointRadius: 4,
                    tension: 0,
                    borderWidth: 2,
                },
                {
                    label: "Gewogen gemiddelde",
                    data: averages,
                    borderColor: "#24966b",
                    backgroundColor: "#24966b",
                    borderDash: [6, 4],
                    pointRadius: 3,
                    tension: 0,
                    borderWidth: 2,
                },
            ],
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            interaction: { mode: "index", intersect: false },
            scales: {
                y: {
                    min: 0,
                    max: 10,
                    ticks: { stepSize: 2, color: textColor },
                },
                x: { ticks: { color: textColor }, grid: { display: false } },
            },
            plugins: {
                legend: { labels: { color: textColor, usePointStyle: true } },
                tooltip: {
                    callbacks: {
                        label: (ctx) =>
                            `${ctx.dataset.label}: ${formatGrade(ctx.parsed.y ?? 0)}`,
                    },
                },
            },
        },
    });
}
