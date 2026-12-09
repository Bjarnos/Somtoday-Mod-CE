import { get } from "../../save_version_management";
import { homeWidgetPosition } from "./homeWidgetPosition";

type Tool = "menu" | "calc" | "watch" | "clock";
type State = { open: boolean; tool: Tool; expression: string; elapsed: number; started: number };
const state: State = { open: false, tool: "menu", expression: "", elapsed: 0, started: 0 };
try { Object.assign(state, JSON.parse(sessionStorage.getItem("mod-som-tools") || "{}")); } catch {}
const save = () => { try { sessionStorage.setItem("mod-som-tools", JSON.stringify(state)); } catch {} };
const icons = {
    menu: '<path d="M4 4h6V3a2 2 0 0 1 4 0v1h6v6h-1a2 2 0 0 0 0 4h1v6h-6v-1a2 2 0 0 0-4 0v1H4v-6h1a2 2 0 0 0 0-4H4z"/>',
    calc: '<rect x="5" y="2" width="14" height="20" rx="2"/><path d="M8 6h8M8 11h1m6 0h1m-8 4h1m6 0h1m-8 4h1m6 0h1"/>',
    watch: '<circle cx="12" cy="14" r="8"/><path d="M12 10v4l3 2M9 2h6m-3 0v4m6 1 2-2"/>',
    clock: '<circle cx="12" cy="12" r="9"/><path d="M12 6v6l4 2"/>',
};
const icon = (tool: Tool) => '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + icons[tool] + '</svg>';
let ticker: number | undefined;
function calculate(input: string): string {
    const tokens = input.match(/(?:\d+(?:\.\d*)?|\.\d+)|[+*/-]/g) || [];
    if (tokens.join("") !== input || !tokens.length) throw Error();
    let i = 0;
    const number = (): number => {
        let sign = 1;
        if (tokens[i] === "-") { sign = -1; i++; }
        const token = tokens[i++];
        if (!token || !/^\d|^\.\d/.test(token)) throw Error();
        return sign * Number(token);
    };
    const term = (): number => {
        let value = number();
        while (tokens[i] === "*" || tokens[i] === "/") {
            const op = tokens[i++], next = number();
            value = op === "*" ? value * next : value / next;
        }
        return value;
    };
    let value = term();
    while (tokens[i] === "+" || tokens[i] === "-") {
        const op = tokens[i++], next = term();
        value = op === "+" ? value + next : value - next;
    }
    if (i !== tokens.length || !Number.isFinite(value)) throw Error();
    return String(Number(value.toPrecision(12)));
}
export function somTools(): void {
    const existing = document.getElementById("mod-som-tools");
    const home = document.querySelector("sl-home, sl-start");
    const roster = document.querySelector("sl-rooster") && (get("somToolsOnRoster") === true || get("somToolsOnRoster") === "true");
    if (get("somToolsEnabled") === false || get("somToolsEnabled") === "false" || (!home && !roster) || location.pathname.startsWith("/error")) { if(existing) existing.hidden=true; document.documentElement.classList.remove("mod-tools-open"); return; }
    const { left, width } = homeWidgetPosition();
    if (existing) { existing.hidden=false; document.documentElement.classList.toggle("mod-tools-open",state.open); existing.style.left=left+"px"; existing.style.maxWidth=width+"px"; return; }
    if (ticker !== undefined) window.clearInterval(ticker);
    const root = document.createElement("aside");
    root.id = "mod-som-tools";
    root.style.left=left+"px";
    root.style.maxWidth=width+"px";
    root.innerHTML = `<style>
    #mod-som-tools{position:fixed;bottom:calc(max(0px,var(--safe-area-inset-bottom,0px)) + 18px);z-index:25;display:flex;align-items:flex-end;filter:drop-shadow(0 3px 12px #0002);color:var(--fg-on-neutral-none,#18334b);font:inherit}
    #mod-som-tools[hidden],:root.mod-apps-open #mod-som-tools{display:none!important}
    #mod-som-tools button{border:0;border-radius:8px;background:var(--bg-primary-weakest,#e2f1fc);color:var(--fg-primary-normal,#0067c2);font:inherit;cursor:pointer;transition:background .18s,transform .18s}
    #mod-som-tools button:hover{filter:brightness(.95)}#mod-som-tools button:active{transform:scale(.96)}
    #mod-som-tools button:focus-visible{outline:2px solid currentColor;outline-offset:-3px}
    #mod-som-tools .st-toggle{width:54px;height:54px;flex-shrink:0;border-radius:0 10px 10px 0;display:grid;place-items:center;background:var(--bg-elevated-none,#fff);border:1px solid var(--border-neutral-normal,#d0d9e3)}
    #mod-som-tools .st-slide{display:grid;grid-template-columns:0fr;opacity:0;transition:grid-template-columns .3s ease,opacity .2s;min-width:0}
    #mod-som-tools.open .st-slide{grid-template-columns:1fr;opacity:1}
    #mod-som-tools .st-inner{overflow:hidden;min-width:0}
    #mod-som-tools .st-panel{width:min(330px,calc(100vw - 80px));box-sizing:border-box;padding:14px;border:1px solid var(--border-neutral-normal,#d0d9e3);border-radius:12px;background:var(--bg-elevated-none,#fff);margin-left:6px}
    #mod-som-tools .st-head{display:flex;align-items:center;justify-content:space-between;margin-bottom:12px;font-weight:600}
    #mod-som-tools .st-head button{padding:6px 10px}
    #mod-som-tools .st-cards{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:7px}
    #mod-som-tools .st-cards button{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:8px;min-height:84px;font-size:11px;padding:5px}
    #mod-som-tools .st-display{padding:14px 8px;text-align:right;font-size:24px;font-weight:600;font-variant-numeric:tabular-nums;overflow-wrap:anywhere;background:var(--bg-neutral-weakest,#edf2f6);border-radius:8px;margin-bottom:10px}
    #mod-som-tools .st-keys{display:grid;grid-template-columns:repeat(4,1fr);gap:6px}
    #mod-som-tools .st-keys button{min-height:36px}
    #mod-som-tools .st-actions{display:flex;gap:8px}#mod-som-tools .st-actions button{flex:1;padding:10px}
    #mod-som-tools .st-primary{background:var(--action-primary-normal,#0067c2);color:white}
    #mod-som-tools .st-time{text-align:center;font-size:32px;font-variant-numeric:tabular-nums;font-weight:600;padding:18px 0}
    #mod-som-tools .st-date{text-align:center;font-size:13px;padding-bottom:12px}
    @media(prefers-reduced-motion:reduce){#mod-som-tools *{transition:none!important}}
    #mod-som-tools{align-items:flex-end}
    #mod-som-tools .st-panel{width:min(280px,calc(100vw - 80px));padding:16px;margin-left:8px;box-shadow:0 4px 16px #0001}
    #mod-som-tools .st-cards{grid-template-columns:repeat(2,minmax(0,1fr));gap:10px}
    #mod-som-tools .st-cards button{aspect-ratio:1;min-height:0;font-size:12px;border:1px solid var(--border-neutral-normal,#d0d9e3);background:var(--bg-elevated-none,#fff)}
    #mod-som-tools .st-cards button:hover{background:var(--bg-primary-weakest,#e2f1fc)}
    #mod-som-tools .st-cards svg{width:32px;height:32px}
    #mod-som-tools .st-head{padding-bottom:10px;border-bottom:1px solid var(--border-neutral-normal,#d0d9e3)}
    @media(min-width:1000px){sl-root{transition:padding-left .3s ease;box-sizing:border-box}:root.mod-tools-open:not(.mod-apps-open) sl-root{padding-left:290px}}
    @media(prefers-reduced-motion:reduce){sl-root{transition:none!important}}
    #mod-som-tools .st-toggle{transition:background .2s ease,color .2s ease}
    #mod-som-tools .st-toggle svg{transition:transform .24s cubic-bezier(.2,.8,.2,1)}
    #mod-som-tools .st-toggle:hover{background:#dff3e5;color:#247348}
    #mod-som-tools .st-toggle:hover svg{transform:rotate(-12deg) scale(1.12)}
    #mod-som-tools .st-panel:has(.st-keys){width:min(330px,calc(100vw - 80px))}
    #mod-som-tools .st-keys{gap:8px}
    #mod-som-tools .st-keys button{min-height:46px;font-size:18px;border:1px solid var(--border-neutral-normal,#d0d9e3)}
    #mod-som-tools .st-keys button[data-key="0"]{grid-column:span 2}
    #mod-som-tools .st-keys button[data-key="="]{grid-column:4;grid-row:4 / span 2}
    #mod-som-tools .st-keys button[data-key="C"]{grid-column:span 1}
    #mod-som-tools .st-keys button[data-key=":"] ,#mod-som-tools .st-keys button[data-key="×"],#mod-som-tools .st-keys button[data-key="−"],#mod-som-tools .st-keys button[data-key="+"]{font-weight:600;background:var(--bg-primary-weakest,#dceefa)}
    #mod-som-tools .st-display{min-height:54px;display:flex;align-items:center;justify-content:flex-end;font-size:30px;padding:12px;border:1px solid var(--border-neutral-normal,#d0d9e3)}
    #mod-som-tools .st-keys .st-primary{background:var(--action-primary-normal,#0067c2);color:white}
    @media(min-width:1000px){:root.mod-tools-open:has(#mod-som-tools .st-keys):not(.mod-apps-open) sl-root{padding-left:340px}}
    @media(prefers-reduced-motion:reduce){#mod-som-tools .st-toggle:hover svg{transform:none}}
    </style><button class="st-toggle" type="button" aria-label="Tools" title="Tools">${icon("menu")}</button><div class="st-slide"><div class="st-inner"><div class="st-panel"></div></div></div>`;
    document.body.append(root);
    const panel = root.querySelector<HTMLElement>(".st-panel")!;
    const toggle = root.querySelector<HTMLButtonElement>(".st-toggle")!;
    const inner = root.querySelector<HTMLElement>(".st-inner")!;
    const updateTime = () => {
        const display = panel.querySelector(".st-time");
        if (!display || !state.open || root.hidden) return;
        if (state.tool === "clock") {
            const now = new Date();
            display.textContent = now.toLocaleTimeString("nl-NL");
            const date = panel.querySelector(".st-date");
            if(date) date.textContent = now.toLocaleDateString("nl-NL",{weekday:"long",day:"numeric",month:"long"});
        } else if (state.tool === "watch") {
            const ms = state.elapsed + (state.started ? Math.max(0, Date.now()-state.started) : 0);
            const pad = (n:number) => String(n).padStart(2,"0");
            display.textContent = pad(Math.floor(ms/3600000))+":"+pad(Math.floor(ms/60000)%60)+":"+pad(Math.floor(ms/1000)%60)+"."+Math.floor(ms/100)%10;
        }
    };
    const render = () => {
        root.classList.toggle("open",state.open);
        document.documentElement.classList.toggle("mod-tools-open",state.open);
        toggle.setAttribute("aria-expanded",String(state.open));
        inner.inert = !state.open;
        const title = {menu:"Tools",calc:"Rekenmachine",watch:"Stopwatch",clock:"Klok"}[state.tool];
        panel.innerHTML = '<div class="st-head"><span>'+title+'</span><button type="button" data-action="'+(state.tool==="menu"?"close":"back")+'">'+(state.tool==="menu"?"×":"‹ Terug")+'</button></div>';
        if(state.tool==="menu") panel.innerHTML += '<div class="st-cards">'+(["calc","watch","clock"] as const).map(t=>'<button type="button" data-action="'+t+'">'+icon(t)+'<span>'+({calc:"Rekenmachine",watch:"Stopwatch",clock:"Klok"}[t])+'</span></button>').join("")+'</div>';
        if(state.tool==="calc"){
            panel.innerHTML += '<div class="st-display" aria-live="polite"></div><div class="st-keys">'+["C","⌫",":","×","7","8","9","−","4","5","6","+","1","2","3","0",",","="].map(k=>'<button type="button" data-key="'+k+'" '+(k==="="?'class="st-primary"':'')+'>'+k+'</button>').join("")+'</div>';
            panel.querySelector(".st-display")!.textContent=state.expression.replaceAll("*","×").replaceAll("/",":").replaceAll("-","−").replaceAll(".",",")||"0";
        }
        if(state.tool==="watch") panel.innerHTML += '<div class="st-time"></div><div class="st-actions"><button type="button" class="st-primary" data-action="start">'+(state.started?"Pauze":"Start")+'</button><button type="button" data-action="reset">Reset</button></div>';
        if(state.tool==="clock") panel.innerHTML += '<div class="st-time"></div><div class="st-date"></div>';
        updateTime();save();
    };
    toggle.onclick=()=>{state.open=!state.open;render();};
    panel.onclick=(event)=>{
        const button=(event.target as HTMLElement).closest<HTMLButtonElement>("button");
        if(!button)return;
        const action=button.dataset.action;
        const key=button.dataset.key;
        if(action==="close")state.open=false;
        else if(action==="back")state.tool="menu";
        else if(action==="calc"||action==="watch"||action==="clock")state.tool=action;
        else if(action==="start"){if(state.started){state.elapsed+=Math.max(0,Date.now()-state.started);state.started=0;}else state.started=Date.now();}
        else if(action==="reset"){state.elapsed=0;state.started=0;}
        if(key){
            if(key==="C")state.expression="";
            else if(key==="⌫")state.expression=state.expression.slice(0,-1);
            else if(key==="="){try{state.expression=calculate(state.expression);}catch{state.expression="Fout";}}
            else {if(state.expression==="Fout")state.expression="";if(state.expression.length<80)state.expression+=({":":"/","×":"*","−":"-",",":"."} as Record<string,string>)[key]||key;}
        }
        render();
    };
    render();
    ticker=window.setInterval(updateTime,100);
}

window.addEventListener("somtoday-mod-tools-setting-changed", somTools);
