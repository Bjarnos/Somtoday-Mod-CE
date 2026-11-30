import { get } from "../../save_version_management";

type Appointment = { id: string; title: string; date: string; start: string; end: string; location: string; description: string; color: string };
const key = "mod-local-appointments";
const palette = ["#df6262","#e99845","#d9bd45","#49a873","#39aaa9","#528de0","#986bd7","#d779ad"];
let dialog: HTMLDialogElement | null = null;
let signature = "";
function read(): Appointment[] {
    try { const data = JSON.parse(localStorage.getItem(key) || "[]"); return Array.isArray(data) ? data.filter(a => a && typeof a.id === "string" && typeof a.date === "string") : []; } catch { return []; }
}
function dateKey(date: Date) {
    return [date.getFullYear(), String(date.getMonth()+1).padStart(2,"0"), String(date.getDate()).padStart(2,"0")].join("-");
}
function button(label: string, action: () => void) {
    const b = document.createElement("button");
    b.type = "button"; b.textContent = label; b.addEventListener("click", action); return b;
}
function persist(items: Appointment[]) {
    try { localStorage.setItem(key, JSON.stringify(items)); signature = ""; localPlanning(); return true; }
    catch { alert("De afspraak kon niet worden opgeslagen."); return false; }
}
function openEditor(item?: Appointment) {
    if (dialog) return;
    const d = document.createElement("dialog"); dialog = d; d.id = "mod-local-planning-dialog";
    d.innerHTML = '<header><h2>Afspraak inplannen</h2></header><form><div class="lp-fields"><label>Titel <span class="lp-required">*</span><input name="title" placeholder="Vul een titel in" required maxlength="120"></label><label>Datum<input name="date" type="date" required></label><div class="lp-times"></div><label>Locatie<input name="location" placeholder="Waar vindt dit plaats?" maxlength="120"></label><label>Kleur</label><div class="mod-planning-choices"></div><label>Omschrijving<textarea name="description" placeholder="Wat is belangrijk om te weten?" rows="5"></textarea></label><p class="lp-error" role="alert"></p></div><footer></footer></form>';
    const form = d.querySelector("form")!;
    const field = (name: string) => form.elements.namedItem(name) as HTMLInputElement;
    field("title").value = item?.title || ""; field("date").value = item?.date || dateKey(new Date()); field("location").value = item?.location || ""; field("description").value = item?.description || "";
    const times = form.querySelector(".lp-times")!;
    for (const [name,label,value] of [["start","Begintijd",item?.start || "08:00"],["end","Eindtijd",item?.end || "09:00"]]) {
        const group = document.createElement("div"); const caption = document.createElement("label"); caption.textContent = label; group.append(caption);
        const row = document.createElement("div"); row.className = "lp-time-row";
        for (const [part,count] of [["hour",24],["minute",60]] as const) {
            if (part === "minute") row.append(":");
            const select = document.createElement("select"); select.name = name + part; select.setAttribute("aria-label",label+" "+(part==="hour"?"uur":"minuut"));
            for (let i=0;i<count;i++) { const v=String(i).padStart(2,"0"); select.add(new Option(v,v)); }
            select.value=value.split(":")[part==="hour"?0:1]; row.append(select);
        }
        group.append(row); times.append(group);
    }
    let color = item?.color || "";
    const choices = form.querySelector(".mod-planning-choices")!;
    const custom = document.createElement("input"); custom.type="color"; custom.value=color || "#528de0";
    function select(value: string) { color=value; if(value) custom.value=value; choices.querySelectorAll<HTMLButtonElement>("button").forEach(b=>b.setAttribute("aria-pressed",String(b.dataset.color===color))); }
    for (const value of ["",...palette]) {
        const b=button(value?"":"↺",()=>select(value)); b.className="mod-planning-swatch"; b.dataset.color=value; b.title=value || "Standaardkleur"; b.setAttribute("aria-label",b.title); if(value)b.style.backgroundColor=value; choices.append(b);
    }
    const customLabel=document.createElement("label"); customLabel.className="mod-planning-custom"; customLabel.append(custom,"+ Eigen kleur"); custom.addEventListener("input",()=>select(custom.value)); choices.append(customLabel); select(color);
    const close=button("×",()=>d.close()); close.setAttribute("aria-label","Sluiten"); d.querySelector("header")!.append(close);
    const footer=form.querySelector("footer")!;
    if(item) footer.append(button("Verwijderen",()=>{if(confirm("Deze afspraak verwijderen?")&&persist(read().filter(a=>a.id!==item.id)))d.close();}));
    const submit=button("Opslaan",()=>{}); submit.type="submit"; submit.disabled=!field("title").value.trim();
    field("title").addEventListener("input",()=>{submit.disabled=!field("title").value.trim();});
    footer.append(button("Annuleren",()=>d.close()),submit);
    form.addEventListener("submit",event=>{
        event.preventDefault();
        const time=(name:string)=>field(name+"hour").value+":"+field(name+"minute").value;
        const start=time("start"),end=time("end");
        if(end<=start){form.querySelector(".lp-error")!.textContent="De eindtijd moet na de begintijd liggen.";return;}
        const appointment={id:item?.id||crypto.randomUUID(),title:field("title").value.trim(),date:field("date").value,start,end,location:field("location").value.trim(),description:field("description").value.trim(),color};
        if(!appointment.title)return;
        if(persist([...read().filter(a=>a.id!==appointment.id),appointment]))d.close();
    });
    d.addEventListener("close",()=>{d.remove();dialog=null;}); document.body.append(d); d.showModal(); field("title").focus();
}
function dayDate(day: Element): string {
    for(const attr of ["data-date","data-datum","datetime"]) {
        const value=day.getAttribute(attr)||day.querySelector("["+attr+"]")?.getAttribute(attr)||"";
        if(/^\d{4}-\d{2}-\d{2}/.test(value))return value.slice(0,10);
    }
    const label=day.querySelector(".datum")?.textContent?.toLowerCase()||"";
    const months=["januari","februari","maart","april","mei","juni","juli","augustus","september","oktober","november","december"];
    const match=label.match(/\b(\d{1,2})\s+([a-z]+)(?:\s+(\d{4}))?/);
    if(!match)return "";
    const month=months.findIndex(m=>m===match[2]||m.slice(0,3)===match[2]); if(month<0)return "";
    const now=new Date(); let year=match[3]?Number(match[3]):now.getFullYear();
    if(!match[3]&&month-now.getMonth()>6)year--; if(!match[3]&&now.getMonth()-month>6)year++;
    return dateKey(new Date(year,month,Number(match[1])));
}
function clear() { document.querySelectorAll(".mod-local-appointment,#mod-local-planning-add,#mod-local-planning-list").forEach(e=>e.remove()); signature=""; }
export function localPlanning() {
    const roster=document.querySelector("sl-rooster-weken");
    const enabled=get("localPlanningEnabled");
    const native=Array.from(document.querySelectorAll("button,hmy-button")).some(b=>b.id!=="mod-local-planning-add"&&!b.closest("#mod-local-planning-dialog")&&/^(zelf plannen|afspraak aanmaken|afspraak inplannen)$/i.test((b.getAttribute("label")||b.textContent||"").trim()));
    if(!roster||(enabled!==true&&enabled!=="true")||native){clear();dialog?.close();return;}
    if(!document.getElementById("mod-local-planning-add")){
        const add=button("+ Afspraak aanmaken",()=>openEditor());add.id="mod-local-planning-add";add.className="mod-button";
        const reload=document.getElementById("mod-roster-reload"); if(reload)reload.before(add);else roster.before(add);
    }
    const days=Array.from(roster.querySelectorAll<HTMLElement>("sl-rooster-week:not([aria-hidden=true]) sl-rooster-dag")).filter(d=>d.getClientRects().length);
    const times=Array.from(roster.querySelectorAll<HTMLElement>("sl-rooster-tijden span")).map(s=>({text:s.textContent?.trim()||"",y:s.getBoundingClientRect().top})).filter(s=>/^\d{1,2}:\d{2}$/.test(s.text));
    const minute=(s:string)=>{const [h,m]=s.split(":").map(Number);return h*60+m;};
    const items=read();
    const next=JSON.stringify([items,days.map(dayDate),times.map(t=>[t.text,t.y-(days[0]?.getBoundingClientRect().top||0)]),days.map(d=>d.clientWidth)]);
    if(signature===next&&document.getElementById("mod-local-planning-list"))return;
    signature=next;
    document.querySelectorAll(".mod-local-appointment,#mod-local-planning-list").forEach(e=>e.remove());
    const list=document.createElement("div");list.id="mod-local-planning-list";list.hidden=true;roster.after(list);
    for(const item of items){
        const day=days.find(d=>dayDate(d)===item.date);
        const first=times[0],last=times[times.length-1];
        const card=button(item.title,()=>openEditor(item));card.className="mod-local-appointment";card.style.setProperty("--lp-color",/^#[0-9a-f]{6}$/i.test(item.color)?item.color:"#49a873");
        const detail=document.createElement("span");detail.textContent=item.start+" – "+item.end+(item.location?" · "+item.location:"");card.append(detail);card.title=item.description||item.title;
        if(day&&first&&last&&minute(last.text)>minute(first.text)&&minute(item.start)>=minute(first.text)&&minute(item.end)<=minute(last.text)){
            const host=day.querySelector<HTMLElement>("sl-rooster-item")?.parentElement||day;
            const scale=(last.y-first.y)/(minute(last.text)-minute(first.text));
            if(scale>0&&getComputedStyle(host).position!=="static"){
                card.style.position="absolute";card.style.top=(first.y-host.getBoundingClientRect().top+host.scrollTop+(minute(item.start)-minute(first.text))*scale)+"px";card.style.height=Math.max(24,(minute(item.end)-minute(item.start))*scale)+"px";host.append(card);continue;
            }
        }
        const label=document.createElement("span");label.textContent=item.date+" · ";card.prepend(label);list.append(card);list.hidden=false;
    }
}
window.addEventListener("somtoday-mod-local-planning-changed",localPlanning);
window.addEventListener("resize",()=>{signature="";localPlanning();});
const style=document.createElement("style");style.textContent=`
#mod-local-planning-add { margin:0 8px; cursor:pointer; }
#mod-local-planning-dialog { width:600px; max-width:calc(100vw - 24px); max-height:calc(100vh - 24px); padding:0; border:1px solid var(--border-neutral-normal,#cbd5df); border-radius:8px; color:var(--fg-on-neutral-none,#34404b); background:var(--bg-neutral-none,#fff); margin:auto; }
#mod-local-planning-dialog::backdrop { background:#0006; }
#mod-local-planning-dialog header,#mod-local-planning-dialog footer { display:flex; align-items:center; gap:12px; padding:16px; }
#mod-local-planning-dialog header { justify-content:space-between; border-bottom:1px solid var(--border-neutral-normal,#cbd5df); }
#mod-local-planning-dialog h2 { margin:0; font-size:20px; }
#mod-local-planning-dialog form { display:flex; flex-direction:column; max-height:calc(100vh - 110px); }
#mod-local-planning-dialog .lp-fields { padding:16px; overflow:auto; display:flex; flex-direction:column; gap:16px; }
#mod-local-planning-dialog label { display:block; font-weight:500; }
#mod-local-planning-dialog input:not([type=color]),#mod-local-planning-dialog select,#mod-local-planning-dialog textarea { display:block; width:100%; box-sizing:border-box; margin-top:8px; padding:10px 12px; border:1px solid var(--border-neutral-normal,#cbd5df); border-radius:6px; background:transparent; color:inherit; font:inherit; }
#mod-local-planning-dialog .lp-times,#mod-local-planning-dialog .lp-time-row { display:flex; gap:8px; align-items:center; }
#mod-local-planning-dialog .lp-times>div { flex:1; min-width:0; }
#mod-local-planning-dialog .lp-time-row select { flex:1; min-width:0; }
#mod-local-planning-dialog footer { border-top:1px solid var(--border-neutral-normal,#cbd5df); }
#mod-local-planning-dialog footer button { flex:1; padding:10px; border:1px solid var(--border-neutral-normal,#cbd5df); border-radius:6px; background:transparent; color:inherit; font:inherit; cursor:pointer; }
#mod-local-planning-dialog footer button[type=submit] { background:var(--action-primary-normal,#0067c2); color:white; }
#mod-local-planning-dialog footer button:disabled { opacity:.45; cursor:default; }
#mod-local-planning-dialog header button { border:0; background:transparent; color:inherit; font-size:28px; cursor:pointer; }
#mod-local-planning-dialog .lp-error,#mod-local-planning-dialog .lp-required { color:#c43c36; }
#mod-local-planning-dialog .lp-error:empty { display:none; }
.mod-local-appointment { box-sizing:border-box; left:3px; right:3px; z-index:3; overflow:hidden; text-align:left; padding:5px 8px; border:1px solid var(--lp-color); border-left:4px solid var(--lp-color); border-radius:5px; background:color-mix(in srgb,var(--lp-color) 20%,var(--bg-neutral-none,#fff)); color:var(--fg-on-neutral-none,#34404b); font:inherit; cursor:pointer; }
.mod-local-appointment span { display:block; font-size:12px; }
#mod-local-planning-list:not([hidden]) { display:flex; flex-wrap:wrap; gap:8px; padding:8px; }
`;document.head.append(style);
