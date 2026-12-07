const levels = [
    { name: "Eerste les", color: "#087bc4", stars: 1, speed: 280, count: 24 },
    { name: "Pauze", color: "#168a78", stars: 2, speed: 310, count: 32 },
    { name: "Huiswerk", color: "#b84365", stars: 3, speed: 340, count: 40 },
];
type Save = { best: number[]; practice: number[]; attempts: number[]; color: string; hat: string; sound: boolean; theme?: string };
export function startSomDash(): void {
    if (document.getElementById("mod-somdash")) return;
    const save: Save = { best: [], practice: [], attempts: [], color: "#168de2", hat: "Geen", sound: true };
    try { Object.assign(save, JSON.parse(localStorage.getItem("somdash-save") || "{}")); } catch {}
    const logo = (color: string) => window.logo("", null, color);
    const logoImage = new Image();
    const refreshLogo = () => { const svg = logo(save.color); logoImage.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg); };
    refreshLogo();
    const persist = () => { try { localStorage.setItem("somdash-save", JSON.stringify(save)); } catch {} };
    const dialog = document.createElement("dialog");
    dialog.id = "mod-somdash";
    dialog.innerHTML = `<style>
    #mod-somdash{position:fixed;inset:0;margin:0;width:100vw;height:100dvh;max-width:none;max-height:none;box-sizing:border-box;padding:0;border:0;border-radius:0;color:white;background:#123553;font:inherit;overflow:auto;box-shadow:0 24px 80px #0005}
    #mod-somdash::backdrop{background:#0009} #mod-somdash[open]{animation:sd-in .3s ease}
    #mod-somdash .sd-shell{position:relative;min-height:100dvh;padding:clamp(16px,3vw,40px);box-sizing:border-box;background:radial-gradient(ellipse at 50% 0%,#3389bc66,transparent 70%),linear-gradient(145deg,#16466d,#10283f);overflow:hidden}
    #mod-somdash .sd-shell:before{content:"";position:absolute;inset:-60px;background-image:linear-gradient(#ffffff08 1px,transparent 1px),linear-gradient(90deg,#ffffff08 1px,transparent 1px);background-size:48px 48px;animation:sd-grid 8s linear infinite;pointer-events:none}
    #mod-somdash .sd-top,#mod-somdash .sd-page{position:relative} #mod-somdash .sd-top{display:flex;justify-content:space-between;align-items:center;gap:8px} #mod-somdash .sd-page{text-align:center;padding:24px 0;max-width:1200px;margin:auto;animation:sd-in .25s ease}
    #mod-somdash button{font:inherit;color:white;border:1px solid #ffffff35;background:#ffffff16;border-radius:12px;padding:12px 20px;cursor:pointer;transition:transform .16s,background .16s} #mod-somdash button:hover{background:#ffffff30;transform:translateY(-3px)} #mod-somdash button:active{transform:scale(.96)} #mod-somdash button:disabled{opacity:.35;cursor:not-allowed;transform:none}
    #mod-somdash .sd-primary{background:#0067c2;font-weight:600;box-shadow:0 2px 6px #0002;padding:16px 38px} #mod-somdash h1{font-size:clamp(32px,5vw,52px);margin:28px 0 8px;letter-spacing:-1px;font-weight:700;text-shadow:none} #mod-somdash h2{margin:12px 0} #mod-somdash p{opacity:.8} #mod-somdash .sd-row{display:flex;justify-content:center;align-items:center;gap:12px;flex-wrap:wrap}
    #mod-somdash .sd-level{border-radius:18px;padding:24px;flex:1;min-width:160px;box-shadow:inset 0 0 0 1px #fff3,0 8px 20px #0002} #mod-somdash progress{width:min(420px,90%);height:12px;accent-color:#58dba5} #mod-somdash canvas{display:block;width:100%;max-height:calc(100dvh - 180px);object-fit:contain;aspect-ratio: 2/1;background:#10283f;border-radius:12px;touch-action:none} #mod-somdash .sd-avatar{width:80px;height:80px;margin:28px auto;display:grid;place-items:center;border:3px solid white;border-radius:16px;font-size:52px;font-weight:900;position:relative;box-shadow:0 8px 20px #0004} #mod-somdash .sd-hat{position:absolute;top:-29px;font-size:35px} #mod-somdash .sd-swatch{width:42px;height:42px;padding:0} #mod-somdash .sd-selected{outline:3px solid white;outline-offset:3px} @keyframes sd-in{from{opacity:0;transform:translateY(8px) scale(.98)}to{opacity:1;transform:none}} @keyframes sd-grid{to{transform:translate(48px,48px)}} @media(prefers-reduced-motion:reduce){#mod-somdash *{animation:none!important;transition:none!important}}
    #mod-somdash .sd-page:has(h1){min-height:65vh;display:flex;flex-direction:column;justify-content:center;align-items:center}
    #mod-somdash .sd-level{max-width:680px;min-height:220px;display:flex;flex-direction:column;align-items:center;justify-content:center}
    #mod-somdash .sd-avatar{width:128px;height:128px;background:#ffffff12!important;border:1px solid #ffffff30}
    #mod-somdash .sd-avatar svg{width:100px;height:100px}
    #mod-somdash .sd-cosmetic{width:100px;min-height:100px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:8px;padding:10px;font-size:12px}
    #mod-somdash .sd-cosmetic svg{width:48px;height:48px}
    #mod-somdash .sd-hat{top:-22px;z-index:1}
    #mod-somdash .sd-primary{min-width:150px}
    #mod-somdash .sd-shell[data-theme="light"]{background:linear-gradient(145deg,#e7f3ff,#b9d8ee);color:#18334b}
    #mod-somdash .sd-shell[data-theme="light"] button:not(.sd-primary):not(.sd-cosmetic){color:#18334b;background:#ffffff90;border-color:#7899b455}
    #mod-somdash .sd-shell[data-theme="purple"]{background:linear-gradient(145deg,#514177,#211c3b)}
    #mod-somdash .sd-shell[data-theme="dark"]{background:linear-gradient(145deg,#263746,#101820)}
    #mod-somdash .sd-cover{position:relative;overflow:hidden;isolation:isolate;background:radial-gradient(ellipse at 50% 0%,#ffffff38,transparent 65%),linear-gradient(145deg,var(--level-color),#10283f);min-height:280px}
    #mod-somdash .sd-cover:before{content:"";position:absolute;inset:-70px;z-index:-1;background:repeating-linear-gradient(0deg,transparent 0 46px,#ffffff18 47px 48px),repeating-linear-gradient(90deg,transparent 0 46px,#ffffff18 47px 48px);transform:rotate(-12deg);animation:sd-grid 6s linear infinite}
    #mod-somdash .sd-cover:after{content:"";position:absolute;bottom:0;left:0;right:0;height:65px;z-index:-1;background:linear-gradient(transparent,#0006);border-bottom:3px solid #ffffff80}
    #mod-somdash .sd-dot{padding:0;width:10px;height:10px;border-radius:50%;margin:16px 3px;background:#ffffff55}
    #mod-somdash .sd-dot.sd-selected{background:white;outline:none}
    </style><div class="sd-shell"><div class="sd-top"><button data-act="home">SomDash</button><span class="sd-stars"></span><button data-act="close" aria-label="Sluiten">✕</button></div><div class="sd-page"></div></div>`;
    document.body.append(dialog);
    const page = dialog.querySelector<HTMLElement>(".sd-page")!;
    let selected = 0, raf = 0, running = false, practice = false, audio: AudioContext | undefined;
    let screen = "home";
    const stars = () => levels.reduce((n, l, i) => n + ((save.best[i] || 0) >= 100 ? l.stars : 0), 0);
    const completed = () => levels.filter((_,i) => (save.best[i] || 0) >= 100).length;
    const sound = (frequency: number, duration = .12) => {
        if (!save.sound) return;
        try {
            audio ||= new AudioContext();
            void audio.resume();
            const osc = audio.createOscillator(), gain = audio.createGain();
            osc.frequency.value = frequency; gain.gain.setValueAtTime(.035, audio.currentTime);
            gain.gain.exponentialRampToValueAtTime(.001, audio.currentTime + duration);
            osc.connect(gain); gain.connect(audio.destination); osc.start(); osc.stop(audio.currentTime + duration);
        } catch {}
    };
    const stop = () => { running = false; cancelAnimationFrame(raf); };
    const show = (name: string) => {
        stop(); screen = name;
        (dialog.querySelector(".sd-shell") as HTMLElement).dataset.theme = "blue";
        dialog.querySelector(".sd-stars")!.textContent = "★ " + stars();
        const l = levels[selected] || levels[0];
        if (name === "home") page.innerHTML = '<h1>SomDash</h1><p>Kies een level en probeer het uit te spelen.</p><div class="sd-row"><button data-act="locker">Avatar</button><button class="sd-primary" data-act="levels">Spelen</button><button data-act="settings">Instellingen</button></div><p>Somtoday Mod CE</p>';
        if (name === "levels") {
            const upcoming = selected === levels.length;
            page.innerHTML = `<h2>Kies een level</h2><div class="sd-row"><button data-act="prev" aria-label="Vorig level">❮</button><div class="sd-level sd-cover" style="--level-color:${upcoming?"#6353a5":l.color}"><small>LEVEL ${selected+1} / 4</small><h2>${upcoming?"Binnenkort":l.name}</h2><p>${upcoming?"Een nieuw level is in ontwikkeling.":"★ "+l.stars+" · "+["Makkelijk","Gemiddeld","Moeilijk"][selected]}</p><button class="sd-primary" data-act="play" ${upcoming?"disabled":""}>${upcoming?"Binnenkort":"▶ Spelen"}</button></div><button data-act="next" aria-label="Volgend level">❯</button></div>${upcoming?"<p>Meer levels volgen later.</p>":`<p>Normaal · ${save.best[selected]||0}%</p><progress max="100" value="${save.best[selected]||0}"></progress><p>Oefenmodus · ${save.practice[selected]||0}%</p><progress max="100" value="${save.practice[selected]||0}"></progress>`}<div class="sd-row">${Array.from({length:4},(_,i)=>`<button class="sd-dot ${i===selected?"sd-selected":""}" data-act="level:${i}" aria-label="Level ${i+1}"></button>`).join("")}</div><div class="sd-row"><button data-act="practice" ${upcoming?"disabled":""}>Oefenen</button><button data-act="home">Terug</button></div>`;
        }
        if (name === "locker") {
            const colors = ["#168de2","#e65364","#43bd83","#a779ed","#f5bf42","#eeeeee"];
            const requirements = [0,1,2,3,5,6];
            const hats = ["Geen","Pet","Kerstmuts","Kroon"];
            page.innerHTML = `<h2>Avatar aanpassen</h2><div class="sd-avatar" style="background:${colors.includes(save.color) ? save.color : colors[0]}"><span class="sd-hat">${({"Pet":"🧢","Kerstmuts":"🎅","Kroon":"👑"} as Record<string,string>)[save.hat] || ""}</span>${logo(colors.includes(save.color) ? save.color : colors[0])}</div><p>Kleuren</p><div class="sd-row">${colors.map((c,i)=>`<button class="sd-cosmetic ${save.color===c?"sd-selected":""}" data-act="color:${i}" title="${requirements[i]} sterren" ${stars()<requirements[i]?"disabled":""}>${logo(c)}<span>${stars()<requirements[i]?requirements[i]+" sterren":"Beschikbaar"}</span></button>`).join("")}</div><p>Hoofddeksels</p><div class="sd-row">${hats.map((h,i)=>`<button data-act="hat:${i}" ${completed()<[0,1,2,3][i]?"disabled":""} class="sd-cosmetic ${save.hat===h?"sd-selected":""}"><span style="font-size:32px">${["–","🧢","🎅","👑"][i]}</span><span>${h}</span></button>`).join("")}</div><p>Voltooide levels: ${completed()} / 3</p><button data-act="home">Terug</button>`;
        }
        if (name === "settings") page.innerHTML = `<h2>Instellingen</h2><button data-act="sound">Geluid: ${save.sound?"Aan":"Uit"}</button><p>Spatie, pijltje omhoog of klik om te springen.</p><button data-act="home">Terug</button>`;
    };
    let jump = () => {};
    const play = (isPractice: boolean) => {
        stop(); screen = "game"; practice = isPractice;
        const l = levels[selected];
        if (!l) { show("levels"); return; }
        save.attempts[selected] = (save.attempts[selected] || 0) + 1; persist();
        page.innerHTML = '<div class="sd-row"><button data-act="levels">❮ Levels</button><b class="sd-percent">0%</b><button data-act="retry">Opnieuw</button></div><canvas width="840" height="420" tabindex="0" aria-label="SomDash speelveld"></canvas><p>Spatie / klik om te springen</p>';
        const canvas = page.querySelector("canvas")!, ctx = canvas.getContext("2d")!;
        const label = page.querySelector(".sd-percent")!;
        const ground = 330, size = 32;
        let x = 0, y = ground-size, vy = 0, angle = 0, last = 0, checkpoint = 0, held = false, grounded = true;
        const platforms: {x:number;w:number;h:number}[] = [];
        const obstacles: {x:number;w:number;h:number}[] = [];
        for(let i=0;i<l.count;i++){
            const start = 620+i*(l.speed*.94+65);
            if(i%6===2 || i%6===3){platforms.push({x:start,w: i%6===2?150:110,h:i%6===2?48:78});}
            else {obstacles.push({x:start,w:30,h:30}); if(i%5===3) obstacles.push({x:start+32,w:30,h:30});}
        }
        const finish = 620+l.count*(l.speed*.94+65)+300;
        const particles: {x:number;y:number;vx:number;vy:number;life:number}[] = [];
        const burst = (px:number,py:number) => { for(let i=0;i<14;i++) particles.push({x:px,y:py,vx:(Math.random()-.5)*180,vy:-Math.random()*160,life:.45}); };
        jump = () => { if(running && grounded){grounded=false;vy=-650;burst(155,y+size);sound(440,.08);} };
        canvas.addEventListener("pointerdown",()=>{held=true;jump();});
        canvas.addEventListener("pointerup",()=>{held=false;});
        canvas.addEventListener("pointercancel",()=>{held=false;});
        canvas.addEventListener("pointerleave",()=>{held=false;});
        const end = (win:boolean) => {
            stop(); const percent=win?100:Math.min(99,Math.floor(x/finish*100));
            const list=practice?save.practice:save.best;
            list[selected]=Math.max(list[selected]||0,percent);persist();sound(win?880:130,.3);
            page.innerHTML=`<h1>${win?"Level voltooid!":"Opnieuw?"}</h1><p>${l.name} · ${percent}% · Poging ${save.attempts[selected]}</p><p>${win&&!practice?"★ "+l.stars+" sterren voor dit level":""}</p><div class="sd-row"><button data-act="levels">Levels</button><button class="sd-primary" data-act="retry">Opnieuw spelen</button></div>`;
        };
        const frame = (t:number) => {
            if(!running)return;
            const dt=Math.min(.025,(t-last)/1000||.016);last=t;
            const oldY=y;
            x+=l.speed*dt;vy+=1900*dt;y+=vy*dt;grounded=false;
            let floor=ground;
            for(const p of platforms){const px=p.x-x;if(px<172 && px+p.w>140 && oldY+size<=ground-p.h+5 && vy>=0)floor=Math.min(floor,ground-p.h);}
            if(y+size>=floor){y=floor-size;vy=0;grounded=true;angle=Math.round(angle/(Math.PI/2))*Math.PI/2;if(held)jump();}else angle+=dt*6;
            for(const p of platforms){const px=p.x-x;if(px<168&&px+p.w>144&&y+size>ground-p.h+5){if(practice){x=checkpoint;y=ground-size;vy=0;grounded=true;break;}end(false);return;}}
            if(practice && x-checkpoint>1000 && y===ground-size && !obstacles.some(o=>Math.abs(o.x-x-140)<180) && !platforms.some(p=>Math.abs(p.x-x-140)<220))checkpoint=x;
            for(const o of obstacles){
                const ox=o.x-x;
                if(ox<140+size-5 && ox+o.w>145 && y+size-4>ground-o.h+8){
                    if(practice){x=checkpoint;y=ground-size;vy=0;angle=0;held=false;break;}end(false);return;
                }
            }
            if(x>=finish){end(true);return;}
            const progress=x/finish;
            const hue=(205+selected*32+progress*250+Math.sin(progress*Math.PI*4)*18)%360;
            const glow="hsl("+hue+", 85%, 70%)";
            const gradient=ctx.createLinearGradient(0,0,0,420);gradient.addColorStop(0,"hsl("+hue+", 72%, 32%)");gradient.addColorStop(1,"hsl("+hue+", 85%, 13%)");ctx.fillStyle=gradient;ctx.fillRect(0,0,840,420);
            ctx.fillStyle="hsla("+hue+", 85%, 70%, .09)";
            for(let i=0;i<8;i++){const bx=i*145-(x*.18%145);ctx.fillRect(bx,35+(i%3)*55,125,155);}
            ctx.strokeStyle="#ffffff15";ctx.lineWidth=1;
            for(let i=-(x*.35%60);i<840;i+=60){ctx.beginPath();ctx.moveTo(i,0);ctx.lineTo(i,ground);ctx.stroke();}
            for(let i=30;i<ground;i+=60){ctx.beginPath();ctx.moveTo(0,i);ctx.lineTo(840,i);ctx.stroke();}
            ctx.fillStyle="hsl("+hue+", 70%, 12%)";ctx.fillRect(0,ground,840,90);ctx.shadowColor=glow;ctx.shadowBlur=12;ctx.fillStyle=glow;ctx.fillRect(0,ground,840,3);ctx.shadowBlur=0;
            ctx.fillStyle="#ffffff20";for(let i=-(x%48);i<840;i+=48)ctx.fillRect(i,ground+12,44,44);
            for(const p of platforms){const px=p.x-x;if(px+p.w<0||px>840)continue;ctx.fillStyle="hsl("+hue+", 65%, 18%)";ctx.fillRect(px,ground-p.h,p.w,p.h);ctx.strokeStyle=glow;ctx.lineWidth=2;ctx.strokeRect(px,ground-p.h,p.w,p.h);ctx.fillStyle="#ffffff30";ctx.fillRect(px,ground-p.h,p.w,5);}
            for(const o of obstacles){const ox=o.x-x;if(ox<-40||ox>840)continue;ctx.beginPath();ctx.moveTo(ox,ground);ctx.lineTo(ox+o.w/2,ground-o.h);ctx.lineTo(ox+o.w,ground);ctx.closePath();ctx.fillStyle="hsl("+hue+", 70%, 9%)";ctx.fill();ctx.strokeStyle=glow;ctx.shadowColor=glow;ctx.shadowBlur=9;ctx.lineWidth=2;ctx.stroke();ctx.shadowBlur=0;}
            if(Math.random()<.7)particles.push({x:140,y:y+size*.7,vx:-120,vy:0,life:.25});
            for(let i=particles.length-1;i>=0;i--){const p=particles[i];p.life-=dt;if(p.life<=0){particles.splice(i,1);continue;}p.x+=p.vx*dt;p.y+=p.vy*dt;ctx.globalAlpha=Math.min(1,p.life*3);ctx.fillStyle=save.color;ctx.fillRect(p.x,p.y,5,5);}ctx.globalAlpha=1;
            ctx.save();ctx.translate(140+size/2,y+size/2);ctx.rotate(angle);ctx.shadowColor=save.color;ctx.shadowBlur=15;ctx.fillStyle="#10283f";ctx.fillRect(-16,-16,32,32);ctx.shadowBlur=0;ctx.strokeStyle="white";ctx.lineWidth=2;ctx.strokeRect(-16,-16,32,32);ctx.fillStyle="white";ctx.font="bold 24px sans-serif";ctx.textAlign="center";ctx.textBaseline="middle";if(logoImage.complete&&logoImage.naturalWidth)ctx.drawImage(logoImage,-16,-16,32,32);else ctx.fillText("S",0,1);ctx.font="20px sans-serif";ctx.fillText(({"Pet":"🧢","Kerstmuts":"🎅","Kroon":"👑"} as Record<string,string>)[save.hat]||"",0,-23);ctx.restore();
            const percent=Math.floor(x/finish*100);label.textContent=percent+"%";ctx.fillStyle="#ffffff30";ctx.fillRect(20,15,800,5);ctx.fillStyle="#fff";ctx.fillRect(20,15,8*percent,5);
            raf=requestAnimationFrame(frame);
        };
        running=true;canvas.focus();raf=requestAnimationFrame(frame);
    };
    dialog.addEventListener("click",e=>{
        const button=(e.target as HTMLElement).closest<HTMLButtonElement>("button[data-act]");if(!button)return;
        const act=button.dataset.act||"";sound(520,.05);
        if(act==="close"){dialog.close();return;}
        if(act==="prev"||act==="next"){selected=(selected+(act==="next"?1:levels.length))%(levels.length+1);show("levels");}
        else if(act.startsWith("level:")){selected=Number(act.slice(6));show("levels");}
        else if(act==="play"||act==="practice"||act==="retry")play(act==="practice"||(act==="retry"&&practice));
        else if(act==="sound"){save.sound=!save.sound;persist();show("settings");}
        else if(act.startsWith("color:")){const i=Number(act.split(":")[1]);if(stars()>=[0,1,2,3,5,6][i])save.color=["#168de2","#e65364","#43bd83","#a779ed","#f5bf42","#eeeeee"][i];refreshLogo();persist();show("locker");}
        else if(act.startsWith("hat:")){const i=Number(act.split(":")[1]);if(completed()>=[0,1,2,3][i])save.hat=["Geen","Pet","Kerstmuts","Kroon"][i];persist();show("locker");}
        else show(act);
    });
    dialog.addEventListener("keydown",e=>{if(screen==="game"&&(e.code==="Space"||e.code==="ArrowUp")){e.preventDefault();jump();}});
    dialog.addEventListener("close",()=>{stop();void audio?.close();dialog.remove();},{once:true});
    show("home");dialog.showModal();
}
