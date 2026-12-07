import { get, set } from "./save_version_management";

type Tile = { id: number; value: number; row: number; col: number };
type Direction = "left" | "right" | "up" | "down";

export function startSom2048() {
    if (document.getElementById("mod-som2048") || document.getElementById("legacy-game")) return;
    const dialog = document.createElement("dialog");
    dialog.id = "mod-som2048";
    dialog.innerHTML = `<style>
    #mod-som2048 { border:1px solid var(--border-neutral-normal,#d0d9e3); border-radius:20px; padding:24px; width:min(510px,calc(100vw - 32px)); max-height:calc(100dvh - 32px); box-sizing:border-box; background:var(--bg-elevated-none,#fff); color:var(--fg-on-neutral-none,#18334b); font:inherit; overflow:auto; }
    #mod-som2048::backdrop { background:#14283d99; }
    #mod-som2048[open] { animation:s2048-in .24s ease-out; }
    #mod-som2048 .s-head,#mod-som2048 .s-stats { display:flex; align-items:center; justify-content:space-between; gap:12px; }
    #mod-som2048 h2 { margin:0; font-size:30px; color:var(--fg-primary-normal,#0067c2); }
    #mod-som2048 button { font:inherit; cursor:pointer; border:0; border-radius:9px; padding:10px 14px; background:var(--bg-primary-weakest,#e2f1fc); color:var(--fg-primary-normal,#0067c2); transition:transform .15s,filter .15s; }
    #mod-som2048 button:hover { filter:brightness(.94); } #mod-som2048 button:active { transform:scale(.96); }
    #mod-som2048 .s-stats { margin:18px 0 12px; }
    #mod-som2048 .s-stat { flex:1; padding:8px; border-radius:9px; background:var(--bg-neutral-weakest,#edf2f6); text-align:center; font-size:12px; }
    #mod-som2048 .s-stat strong { display:block; font-size:21px; font-variant-numeric:tabular-nums; }
    #mod-som2048 .s-board { position:relative; aspect-ratio:1; background:#a7bacb; border-radius:12px; touch-action:none; user-select:none; overflow:hidden; }
    #mod-som2048 .s-cell,#mod-som2048 .s-tile { position:absolute; width:21.5%; height:21.5%; border-radius:8px; display:grid; place-items:center; }
    #mod-som2048 .s-cell { background:#ffffff40; }
    #mod-som2048 .s-tile { font-weight:800; font-size:clamp(16px,5vw,32px); transition:left .13s ease-out,top .13s ease-out; }
    #mod-som2048 .s-tile.s-new { animation:s2048-pop .18s ease-out; }
    #mod-som2048 .s-tile.s-merged { animation:s2048-merge .2s ease-out; }
    #mod-som2048 .s-status { min-height:22px; margin:12px 0 0; font-weight:600; }
    #mod-som2048 .s-help { font-size:13px; opacity:.75; margin:8px 0 0; }
    #mod-som2048 .s-actions {display:flex;gap:8px;margin:0 0 12px;}
    #mod-som2048 .s-actions button {flex:1;font-size:13px;}
    #mod-som2048 button:disabled {opacity:.45;cursor:default;}
    #mod-som2048 .s-selecting .s-tile {cursor:pointer;outline:2px solid #fff;outline-offset:-3px;animation:s2048-glow 1s infinite alternate;}
    #mod-som2048 .s-selecting .s-tile:hover {filter:brightness(1.15);z-index:2;}
    #mod-som2048 .s-tile.s-picked {outline:3px solid #e69b22;outline-offset:-3px;}
    @keyframes s2048-glow {to {box-shadow:inset 0 0 16px #fff8;}}
    @keyframes s2048-in { from { opacity:0; transform:translateY(8px) scale(.98); } to { opacity:1; transform:none; } }
    @keyframes s2048-pop { from { opacity:0; transform:scale(.5); } to { opacity:1; transform:scale(1); } }
    @keyframes s2048-merge { 50% { transform:scale(1.13); } }
    @media(prefers-reduced-motion:reduce) { #mod-som2048,#mod-som2048 * { animation:none!important; transition:none!important; } }
    #mod-som2048 [hidden]{display:none!important}
#mod-som2048 .s-menu,#mod-som2048 .s-profile{display:grid;gap:12px;padding:24px 0}
#mod-som2048 .s-menu button{min-height:44px;font-weight:600}
#mod-som2048 .s-newgame{background:#0067c2;color:white}
#mod-som2048 .s-panel{padding:20px 0;animation:s2048-in .24s ease}
#mod-som2048.s-playing{width:min(900px,calc(100vw - 32px))}
#mod-som2048 .s-layout{display:grid;grid-template-columns:250px minmax(0,1fr);gap:20px}
#mod-som2048 .s-leader{border:1px solid var(--border-neutral-normal,#d0d9e3);border-radius:12px;padding:14px;align-self:start}
#mod-som2048 .s-empty{font-size:13px;opacity:.75}
#mod-som2048 .s-name{width:100%;box-sizing:border-box;padding:10px;border:1px solid #a7bacb;border-radius:8px;font:inherit;color:inherit;background:transparent}
#mod-som2048 .s-avatar{width:80px;height:80px;border-radius:50%;background:#d0e7fc;margin:auto;display:grid;place-items:center;color:#0067c2;font-size:32px}
#mod-som2048 .s-avatar img{width:100%;height:100%;border-radius:50%;object-fit:cover}
@media(max-width:680px){#mod-som2048 .s-layout{grid-template-columns:1fr}#mod-som2048 .s-leader{order:2}}
#mod-som2048 .s-menu{gap:10px;padding:24px 0 8px}
#mod-som2048 .s-menu button{display:flex;align-items:center;gap:14px;text-align:left;padding:15px 18px;min-height:58px;border:1px solid var(--border-neutral-normal,#d0d9e3);border-radius:12px}
#mod-som2048 .s-menu button svg{width:22px;height:22px;flex-shrink:0}
#mod-som2048 .s-menu button span{flex:1}
#mod-som2048 .s-menu button:disabled{filter:grayscale(1);opacity:.45}
#mod-som2048 .s-menu .s-newgame{border-color:transparent}
#mod-som2048 .s-profile{gap:16px;padding:8px 0}
#mod-som2048 .s-profile label{display:grid;gap:7px;font-size:13px;font-weight:600}
#mod-som2048 .s-avatar{width:104px;height:104px;border:3px solid var(--bg-primary-weakest,#e2f1fc);box-shadow:0 3px 12px #0001}
#mod-som2048 .s-photo{max-width:100%;font:inherit;font-weight:400}
#mod-som2048 .s-photo::file-selector-button{border:0;border-radius:8px;padding:9px 12px;margin-right:8px;background:var(--bg-primary-weakest,#e2f1fc);color:var(--fg-primary-normal,#0067c2);cursor:pointer}
#mod-som2048 .s-saveprofile{background:#0067c2;color:white;font-weight:600}
#mod-som2048 .s-profile-actions{display:flex;gap:8px}
#mod-som2048 .s-profile-actions button{flex:1}
#mod-som2048 .s-message:empty{display:none}
#mod-som2048 .s-leader{background:var(--bg-neutral-weakest,#edf2f6)}
#mod-som2048 .s-leader h3{margin:0 0 12px}
#mod-som2048 .s-menu-art{display:grid;grid-template-columns:repeat(4,1fr);gap:7px;width:210px;margin:0 auto 12px;transform:rotate(-3deg)}
#mod-som2048 .s-menu-art span{display:grid;place-items:center;aspect-ratio:1;border-radius:8px;font-size:19px;font-weight:800}
#mod-som2048.s-playing{display:grid;grid-template-columns:250px minmax(0,510px);gap:18px;align-items:start;justify-content:center;width:min(830px,calc(100vw - 32px));padding:0;border:0;border-radius:0;background:transparent;overflow:auto}
#mod-som2048.s-playing .s-main-frame{min-width:0;background:var(--bg-elevated-none,#fff);border:1px solid var(--border-neutral-normal,#d0d9e3);border-radius:20px;padding:24px;box-sizing:border-box}
#mod-som2048.s-playing .s-layout{display:block}
#mod-som2048.s-playing .s-leader{background:var(--bg-elevated-none,#fff);border-radius:20px;padding:20px;box-sizing:border-box;min-height:180px;animation:s2048-in .24s ease-out}
#mod-som2048.s-playing .s-leader .s-home{width:100%;margin-top:12px}
@media(max-width:720px){#mod-som2048.s-playing{grid-template-columns:minmax(0,510px)}#mod-som2048.s-playing .s-leader{grid-row:2}}
</style><div class="s-head"><h2>Som2048</h2><button type="button" class="s-close" aria-label="Spel sluiten">✕</button></div><div class="s-menu"><div class="s-menu-art" aria-hidden="true"><span style="background:#e8f2fc;color:#18334b">2</span><span style="background:#d0e7fc;color:#18334b">4</span><span style="background:#a8d4fa;color:#18334b">8</span><span style="background:#79baf3;color:#18334b">16</span><span style="background:#4299e6;color:white">32</span><span style="background:#1976c9;color:white">64</span><span style="background:#0960a9;color:white">128</span><span style="background:#4b3b8c;color:white;font-size:15px">2048</span></div><button class="s-newgame"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m8 5 12 7-12 7z"/></svg><span>Nieuw spel</span></button><button class="s-load"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 4h12l3 3v13H4V4zM8 4v6h8V4M8 20v-6h8v6"/></svg><span>Laad spel</span></button><button class="s-rank"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M8 3h8v7a4 4 0 0 1-8 0zM8 5H4v3a4 4 0 0 0 4 4m8-7h4v3a4 4 0 0 1-4 4M12 14v5m-5 2h10"/></svg><span>Leaderboards</span></button><button class="s-editprofile"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="8" r="4"/><path d="M4 21v-2a8 8 0 0 1 16 0v2"/></svg><span>Profiel</span></button></div><section class="s-panel s-rankpage" hidden><h3>Weekklassement</h3><p class="s-empty">Het online weekklassement is nog niet beschikbaar.</p><button class="s-back">Terug</button></section><section class="s-panel s-profilepage" hidden><h3>Profiel</h3><div class="s-profile"><div class="s-avatar">?</div><label>Spelersnaam<input class="s-name" type="text" maxlength="24"></label><label>Profielfoto<input class="s-photo" type="file" accept="image/png,image/jpeg,image/webp"></label><div class="s-profile-actions"><button class="s-removephoto">Foto verwijderen</button><button class="s-saveprofile">Opslaan</button></div><p class="s-message" aria-live="polite"></p><button class="s-back">Terug</button></div></section><div class="s-layout" hidden><aside class="s-leader"><h3>Weekklassement</h3><p class="s-empty">Het online weekklassement is nog niet beschikbaar.</p><button class="s-home">Menu</button></aside><div class="s-game"><div class="s-stats"><div class="s-stat">Score<strong class="s-score">0</strong></div><div class="s-stat">Record<strong class="s-best">0</strong></div><button type="button" class="s-reset">Nieuw spel</button></div><div class="s-actions"><button type="button" class="s-revert">↶ Revert · 1</button><button type="button" class="s-power">Power-up</button></div><div class="s-board" aria-label="2048 speelveld"></div><p class="s-status" aria-live="polite"></p><p class="s-help">Gebruik de pijltjestoetsen, WASD of veeg over het speelveld. Combineer gelijke tegels tot 2048.</p></div></div>`;
    const mainFrame=document.createElement("div");
    mainFrame.className="s-main-frame";
    const leader=dialog.querySelector<HTMLElement>(".s-leader")!;
    leader.hidden=true;
    for(const child of Array.from(dialog.children)) {
        if(child.tagName!=="STYLE") mainFrame.append(child);
    }
    dialog.append(leader,mainFrame);
    document.body.append(dialog);
    const board = dialog.querySelector<HTMLElement>(".s-board")!;
    const scoreEl = dialog.querySelector<HTMLElement>(".s-score")!;
    const bestEl = dialog.querySelector<HTMLElement>(".s-best")!;
    const status = dialog.querySelector<HTMLElement>(".s-status")!;
    const listeners = new AbortController();
    const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
    let tiles: Tile[] = [], nextId = 0, score = 0, busy = false, won = false;
    let timer: number | undefined;
    type Power = "remove" | "double" | "swap";
    let power: Power | null = null, selecting = false, picked: number | null = null, revertLeft = true;
    type Snapshot = {tiles:Tile[];score:number;won:boolean};
    let previous: Snapshot | null = null;
    type Run = {tiles:Tile[];nextId:number;score:number;won:boolean;power:Power|null;revertLeft:boolean;previous:Snapshot|null};
    const read = <T>(key:string,fallback:T):T => {try{return JSON.parse(localStorage.getItem(key)||"null") ?? fallback;}catch{return fallback;}};
    const write = (key:string,value:unknown) => {try{localStorage.setItem(key,JSON.stringify(value));return true;}catch{return false;}};
    let run=read<Run|null>("som2048-run",null);
    let profile=read("som2048-profile",{name:"",photo:""});
    let active=false;
    let pending:(()=>void)|null=null;
    function saveRun(){if(active){run={tiles:tiles.map(t=>({...t})),nextId,score,won,power,revertLeft,previous};write("som2048-run",run);}}
    function settle(){if(pending){window.clearTimeout(timer);const finish=pending;pending=null;finish();}}
    const revertButton = dialog.querySelector<HTMLButtonElement>(".s-revert")!;
    const powerButton = dialog.querySelector<HTMLButtonElement>(".s-power")!;
    const powerNames = {remove:"Verwijderen",double:"Verdubbelen",swap:"Verwisselen"};
    function controls() {
        revertButton.disabled = busy || !revertLeft || !previous || selecting;
        revertButton.textContent = "↶ Revert · " + (revertLeft ? 1 : 0);
        powerButton.disabled = busy || !power;
        powerButton.textContent = selecting ? "Annuleren" : power ? powerNames[power] + " · 1" : "Geen power-up";
        board.classList.toggle("s-selecting",selecting);
    }
    function snapshot() { previous = {tiles:tiles.map(t=>({...t})),score,won}; }
    function cancelSelection() { selecting=false; picked=null; nodes.forEach(node=>node.classList.remove("s-picked")); controls(); }
    revertButton.onclick = () => {
        if (!previous || !revertLeft || busy || selecting) return;
        tiles=previous.tiles.map(t=>({...t})); score=previous.score; won=previous.won;
        previous=null; revertLeft=false; status.textContent="Laatste zet ongedaan gemaakt.";
        render();
        if (!reduced) board.animate([{transform:"scale(.97)",opacity:.75},{transform:"none",opacity:1}],{duration:260});
    };
    powerButton.onclick = () => {
        if (!power || busy) return;
        if (selecting) { cancelSelection(); status.textContent=""; return; }
        selecting=true; picked=null;
        status.textContent=power==="swap"?"Kies twee blokjes om te verwisselen.":power==="remove"?"Kies een blokje om definitief te verwijderen.":"Kies een blokje om te verdubbelen.";
        controls();
    };
    function usePower(id:number) {
        if (!selecting || !power || busy) return;
        const tile=tiles.find(t=>t.id===id);
        if (!tile) return;
        if (power==="swap" && picked===null) { picked=id; nodes.get(id)?.classList.add("s-picked"); return; }
        if (power==="swap" && picked===id) { picked=null; nodes.get(id)?.classList.remove("s-picked"); return; }
        const used=power;
        const other=tiles.find(t=>t.id===picked);
        if (used==="swap" && !other) return;
        power=null; cancelSelection(); previous=null;
        if (used==="remove") {
            busy=true; controls();
            const finish=()=>{pending=null;tiles=tiles.filter(t=>t.id!==id);busy=false;status.textContent="Blokje verwijderd!";render();};
            if (reduced) finish(); else { nodes.get(id)?.animate([{transform:"scale(1)",opacity:1},{transform:"scale(.15) rotate(15deg)",opacity:0}],{duration:250,fill:"forwards"});pending=finish;timer=window.setTimeout(finish,250); }
        } else {
            if (used==="double") tile.value*=2;
            else if(other) { const row=tile.row,col=tile.col;tile.row=other.row;tile.col=other.col;other.row=row;other.col=col; }
            status.textContent="Power-up gebruikt!";
            render(new Set([id]));
        }
    }
    let best = Math.max(0, Number(get("som2048Best")) || 0);
    const nodes = new Map<number, HTMLElement>();
    const colors = ["#e8f2fc","#d0e7fc","#a8d4fa","#79baf3","#4299e6","#1976c9","#0960a9","#07518d","#124474","#233c77","#4b3b8c"];
    const position = (node: HTMLElement, row: number, col: number) => {
        node.style.left = (3 + col * 24.2) + "%";
        node.style.top = (3 + row * 24.2) + "%";
    };
    for (let row=0; row<4; row++) for (let col=0; col<4; col++) {
        const cell = document.createElement("div");
        cell.className = "s-cell";
        position(cell,row,col);
        board.append(cell);
    }
    function spawn() {
        const empty: [number,number][] = [];
        for (let row=0; row<4; row++) for (let col=0; col<4; col++)
            if (!tiles.some(t => t.row===row && t.col===col)) empty.push([row,col]);
        if (!empty.length) return;
        const [row,col] = empty[Math.floor(Math.random()*empty.length)];
        tiles.push({id:nextId++,value:Math.random()<.9?2:4,row,col});
    }
    function render(merged = new Set<number>()) {
        for (const [id,node] of nodes) if (!tiles.some(t=>t.id===id)) { node.remove(); nodes.delete(id); }
        for (const tile of tiles) {
            let node = nodes.get(tile.id);
            if (!node) {
                node = document.createElement("div");
                node.className = "s-tile s-new";
                node.addEventListener("click",()=>usePower(tile.id));
                nodes.set(tile.id,node);
                board.append(node);
            } else node.className = "s-tile" + (merged.has(tile.id)?" s-merged":"");
            position(node,tile.row,tile.col);
            node.textContent = String(tile.value);
            const level = Math.log2(tile.value)-1;
            node.style.background = colors[Math.min(level,colors.length-1)];
            node.style.color = level>=4?"#fff":"#18334b";
        }
        if (scoreEl.textContent !== String(score) && !reduced) scoreEl.animate([{transform:"scale(1.18)"},{transform:"scale(1)"}],{duration:230});
        scoreEl.textContent = String(score);
        if (score>best) { best=score; set("som2048Best",best); }
        bestEl.textContent = String(best);
        if (!won && tiles.some(t=>t.value>=2048)) { won=true; status.textContent="2048 bereikt! Je kunt verder spelen."; }
        if (tiles.length===16 && !tiles.some(t=>tiles.some(u=>u.value===t.value && Math.abs(u.row-t.row)+Math.abs(u.col-t.col)===1))) status.textContent="Geen zetten meer. Gebruik een beschikbare hulp of begin opnieuw.";
        controls(); saveRun();
    }
    function reset() {
        window.clearTimeout(timer); pending=null;
        busy=false; won=false; score=0; tiles=[]; status.textContent="";
        previous=null; revertLeft=true; selecting=false; picked=null;
        const powers:Power[]=["remove","double","swap"];
        power=Math.random()<.75?powers[Math.floor(Math.random()*powers.length)]:null;
        spawn(); spawn(); render();
    }
    function move(direction: Direction) {
        if (!active || busy || selecting) return;
        const next: Tile[] = [], merged = new Set<number>();
        const destinations = new Map<number,Tile>();
        let gained=0, changed=false;
        for (let line=0;line<4;line++) {
            const horizontal=direction==="left"||direction==="right";
            const reverse=direction==="right"||direction==="down";
            const group=tiles.filter(t=>(horizontal?t.row:t.col)===line).sort((a,b)=>(reverse?-1:1)*((horizontal?a.col:a.row)-(horizontal?b.col:b.row)));
            let slot=0;
            for(let i=0;i<group.length;i++) {
                const tile=group[i], index=reverse?3-slot:slot;
                const target={...tile,row:horizontal?line:index,col:horizontal?index:line};
                if(target.row!==tile.row||target.col!==tile.col) changed=true;
                destinations.set(tile.id,target);
                if(group[i+1]?.value===tile.value) {
                    const other=group[++i];
                    destinations.set(other.id,target);
                    target.value*=2; gained+=target.value; merged.add(target.id); changed=true;
                }
                next.push(target); slot++;
            }
        }
        if(!changed) return;
        snapshot(); busy=true; controls();
        for(const [id,target] of destinations) { const node=nodes.get(id); if(node) position(node,target.row,target.col); }
        const finish=()=>{ pending=null;tiles=next; score+=gained; spawn(); busy=false; render(merged); };
        if(reduced) finish(); else {pending=finish;timer=window.setTimeout(finish,140);}
    }
    dialog.querySelector(".s-reset")?.addEventListener("click",reset);
    dialog.querySelector(".s-close")?.addEventListener("click",()=>dialog.close());
    dialog.addEventListener("close",()=>{ settle();saveRun();listeners.abort(); window.clearTimeout(timer); dialog.remove(); },{once:true});
    const keys: Record<string,Direction>={ArrowLeft:"left",ArrowRight:"right",ArrowUp:"up",ArrowDown:"down",a:"left",d:"right",w:"up",s:"down"};
    window.addEventListener("keydown",event=>{
        if(typeof event.key!=="string") return;
        const direction=keys[event.key]||keys[event.key.toLowerCase()];
        if(!active||!direction||!dialog.open||event.ctrlKey||event.metaKey||event.altKey) return;
        event.preventDefault(); event.stopPropagation(); move(direction);
    },{signal:listeners.signal,capture:true});
    let start: {x:number;y:number;id:number}|null=null;
    board.addEventListener("pointerdown",event=>{ if(selecting)return; start={x:event.clientX,y:event.clientY,id:event.pointerId}; board.setPointerCapture(event.pointerId); });
    board.addEventListener("pointercancel",()=>{start=null;});
    board.addEventListener("pointerup",event=>{
        if(!start||start.id!==event.pointerId)return;
        const x=event.clientX-start.x,y=event.clientY-start.y; start=null;
        if(Math.max(Math.abs(x),Math.abs(y))<20)return;
        move(Math.abs(x)>Math.abs(y)?(x>0?"right":"left"):(y>0?"down":"up"));
    });
    const q = <T extends HTMLElement = HTMLElement>(selector:string) => dialog.querySelector<T>(selector)!;
    const menu=q(".s-menu"),layout=q(".s-layout"),rank=q(".s-rankpage"),profilePage=q(".s-profilepage");
    const load=q<HTMLButtonElement>(".s-load"),name=q<HTMLInputElement>(".s-name"),photo=q<HTMLInputElement>(".s-photo"),avatar=q(".s-avatar");
    let draftPhoto=profile.photo;
    function previewPhoto(){avatar.replaceChildren();if(draftPhoto){const img=document.createElement("img");img.src=draftPhoto;img.alt="Profielfoto";avatar.append(img);}else avatar.textContent=(name.value.trim()[0]||"?").toUpperCase();}
    function showPage(page:string){
        if(active){settle();cancelSelection();saveRun();}
        active=page==="game";dialog.classList.toggle("s-playing",active);leader.hidden=!active;
        menu.hidden=page!=="menu";layout.hidden=!active;rank.hidden=page!=="rank";profilePage.hidden=page!=="profile";
        load.disabled=!run||!Array.isArray(run.tiles)||!run.tiles.length;
        if(page==="profile"){name.value=profile.name;draftPhoto=profile.photo;photo.value="";previewPhoto();}
    }
    q(".s-newgame").onclick=()=>{if(run&&!confirm("Je opgeslagen spel vervangen?"))return;showPage("game");reset();};
    load.onclick=()=>{if(!run)return;showPage("game");tiles=run.tiles.map(t=>({...t}));nextId=run.nextId;score=run.score;won=run.won;power=run.power;revertLeft=run.revertLeft;previous=run.previous;busy=false;selecting=false;picked=null;status.textContent="";render();};
    q(".s-rank").onclick=()=>showPage("rank");
    q(".s-editprofile").onclick=()=>showPage("profile");
    q(".s-home").onclick=()=>showPage("menu");
    dialog.querySelectorAll<HTMLButtonElement>(".s-back").forEach(b=>b.onclick=()=>showPage("menu"));
    name.oninput=previewPhoto;
    photo.onchange=()=>{const file=photo.files?.[0];if(!file)return;if(file.size>5*1024*1024){q(".s-message").textContent="Kies een afbeelding kleiner dan 5 MB.";return;}const url=URL.createObjectURL(file);const img=new Image();img.onload=()=>{const canvas=document.createElement("canvas");canvas.width=128;canvas.height=128;const size=Math.min(img.width,img.height);canvas.getContext("2d")?.drawImage(img,(img.width-size)/2,(img.height-size)/2,size,size,0,0,128,128);draftPhoto=canvas.toDataURL("image/jpeg",.85);URL.revokeObjectURL(url);previewPhoto();};img.onerror=()=>{URL.revokeObjectURL(url);q(".s-message").textContent="Afbeelding kan niet worden geopend.";};img.src=url;};
    q(".s-removephoto").onclick=()=>{draftPhoto="";photo.value="";previewPhoto();};
    q(".s-saveprofile").onclick=()=>{profile={name:name.value.trim(),photo:draftPhoto};q(".s-message").textContent=write("som2048-profile",profile)?"Profiel lokaal opgeslagen.":"Opslaan is niet gelukt.";};
    showPage("menu");
    dialog.showModal();
}
