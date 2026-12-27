// Draws the Garvey world map and the stage (world map, one place, or the battle map) for both views.
// The DM view owns the world state and publishes it; the player view only reads it.
// World state, localStorage 'garvey-world-v1' and BroadcastChannel 'garvey-world':
// {stage:'world'|'place'|'battle', place, party, pic:{placeId:index}, seen:{placeId:1}, shown:{itemKid:1}, tally:{base:n,kills:[...]}, t}
window.GarveyWorld=(()=>{
const G=window.GARVEY,BY=G.byId,KEY='garvey-world-v1',W=1600,H=1000;
let ch=null;try{ch=new BroadcastChannel('garvey-world')}catch(e){}
const fresh=()=>({v:1,stage:'place',place:'intro',party:'cabin',pic:{},seen:{cabin:1},tally:{adj:0,kills:[]},kid:{},clues:[],needs:{},t:0});
function read(){try{const s=JSON.parse(localStorage.getItem(KEY));if(s&&s.v===1)return Object.assign(fresh(),s)}catch(e){}return fresh()}
function publish(s){s.t=Date.now();try{localStorage.setItem(KEY,JSON.stringify(s))}catch(e){}try{ch&&ch.postMessage(s)}catch(e){}}
function listen(fn){ch&&(ch.onmessage=e=>e.data&&e.data.v===1&&fn(e.data));addEventListener('storage',e=>{if(e.key===KEY)fn(read())})}
function shared(){try{return JSON.parse(localStorage.getItem('garvey-shared-v1'))}catch(e){return null}}

// ---------- graph ----------
const onMap=p=>p.kind!=='intro'&&p.kind!=='end';
function exitsOf(p){
  if(p.exits)return p.exits.map(e=>({...e,dest:BY[e.to]}));if(p.kind!=='wrong')return[];
  const next=G.places.filter(q=>q.from===p.id&&q.kind==='wrong'),fork=root(p);
  return[...next.map(q=>({to:q.id,label:q.name,dest:q})),{to:fork.id,label:'Back to '+fork.name,dest:fork,back:1}]}
function root(p){let q=p;while(q.kind==='wrong')q=BY[q.from];return q}
const edges=[];
for(const p of G.places){if(!onMap(p))continue;if(p.exits)for(const e of p.exits){const q=BY[e.to];if(q&&onMap(q))edges.push([p.id,q.id])}
  if(p.kind==='wrong'&&p.from&&BY[p.from].kind==='wrong')edges.push([p.from,p.id])}
function rnd(seed){let a=seed>>>0;return()=>{a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
function hash(s){let h=2166136261;for(const c of s)h=Math.imul(h^c.charCodeAt(0),16777619);return h>>>0}
function curve(a,b){const r=rnd(hash(a.id+b.id)),mx=(a.x+b.x)/2,my=(a.y+b.y)/2,dx=b.x-a.x,dy=b.y-a.y,k=(r()-.5)*.5;
  return`M${a.x} ${a.y}Q${(mx-dy*k).toFixed(1)} ${(my+dx*k).toFixed(1)} ${b.x} ${b.y}`}
function midOf(a,b,t){const r=rnd(hash(a.id+b.id)),mx=(a.x+b.x)/2,my=(a.y+b.y)/2,dx=b.x-a.x,dy=b.y-a.y,k=(r()-.5)*.5,cx=mx-dy*k,cy=my+dx*k;
  return[(1-t)*(1-t)*a.x+2*(1-t)*t*cx+t*t*b.x,(1-t)*(1-t)*a.y+2*(1-t)*t*cy+t*t*b.y]}

// ---------- terrain (drawn once) ----------
let TERRAIN=null;
function terrain(){if(TERRAIN)return TERRAIN;const r=rnd(7);let s='';
  // land
  s+=`<rect width="${W}" height="${H}" fill="url(#land)"/><rect width="${W}" height="${H}" filter="url(#paper)" opacity=".5"/>`;
  // snow fields in the north
  s+=`<path d="M0 0H${W}V430C1400 470 1200 420 1000 450S600 400 400 430 120 400 0 420Z" fill="#eef3f8" opacity=".75"/>`;
  // lake and river
  s+=`<path d="M-20 540C120 555 260 560 420 588S700 600 820 604 980 612 1078 614" fill="none" stroke="#3f7fb8" stroke-width="22" stroke-linecap="round"/>`
   +`<path d="M-20 540C120 555 260 560 420 588S700 600 820 604 980 612 1078 614" fill="none" stroke="#7fb6e0" stroke-width="9" stroke-linecap="round" opacity=".8"/>`
   +`<path d="M1082 616C1130 640 1180 655 1230 668" fill="none" stroke="#3f7fb8" stroke-width="14" stroke-dasharray="3 5" opacity=".8"/>`
   +`<ellipse cx="1330" cy="700" rx="150" ry="70" fill="#4d8cc4"/><ellipse cx="1320" cy="692" rx="120" ry="48" fill="#79b0dc" opacity=".6"/>`
   +`<ellipse cx="700" cy="412" rx="60" ry="30" fill="#bfe3f5" stroke="#8cc2e0" stroke-width="3"/><path d="M670 405l18 6 10-10 14 14" stroke="#fff" stroke-width="2" fill="none"/>`;
  // swamp
  for(let i=0;i<26;i++){const x=1240+r()*200,y=250+r()*110;s+=`<ellipse cx="${x.toFixed(0)}" cy="${y.toFixed(0)}" rx="${(10+r()*22).toFixed(0)}" ry="${(5+r()*9).toFixed(0)}" fill="${r()<.5?'#5c6b33':'#3f5a3a'}" opacity=".8"/>`}
  // mountains: north band and the east range
  const peaks=[];for(let x=-30;x<1650;x+=48+r()*30){const big=x>950&&x<1500;peaks.push([x,40+r()*120,big?120+r()*70:70+r()*60])}
  for(let y=280;y<640;y+=50+r()*30)peaks.push([1480+r()*120,y,70+r()*50]);
  peaks.sort((a,b)=>a[1]-b[1]);
  for(const[x,y,h]of peaks){const w=h*1.1,b=y+h;s+=`<path d="M${x-w} ${b}L${x} ${y}L${x+w} ${b}Z" fill="#8b8f9e"/><path d="M${x} ${y}L${x+w} ${b}L${x+w*.2} ${b}Z" fill="#62677a"/><path d="M${x-w*.32} ${y+h*.32}L${x} ${y}L${x+w*.32} ${y+h*.32}L${x+w*.1} ${y+h*.24}L${x-w*.05} ${y+h*.36}Z" fill="#fff"/>`}
  // forests
  const forest=(cx,cy,rx,ry,n,kind)=>{for(let i=0;i<n;i++){const a=r()*6.283,d=Math.sqrt(r()),x=cx+Math.cos(a)*rx*d,y=cy+Math.sin(a)*ry*d;
    if(kind==='pine')s+=`<path d="M${x.toFixed(0)} ${(y-15).toFixed(0)}l9 18h-18z" fill="${r()<.5?'#1f4a35':'#2c5e42'}"/><path d="M${x.toFixed(0)} ${(y-15).toFixed(0)}l3.5 7h-7z" fill="#f4f8fb"/>`;
    else if(kind==='birch')s+=`<rect x="${x.toFixed(0)}" y="${(y-14).toFixed(0)}" width="3" height="16" fill="#f4f4f4"/><circle cx="${(x+1.5).toFixed(0)}" cy="${(y-15).toFixed(0)}" r="6" fill="#c9d6b0"/>`;
    else s+=`<circle cx="${x.toFixed(0)}" cy="${y.toFixed(0)}" r="${(8+r()*5).toFixed(1)}" fill="${r()<.5?'#3d6b2c':'#4e7f34'}"/><circle cx="${(x-2).toFixed(0)}" cy="${(y-3).toFixed(0)}" r="4" fill="#6f9e45" opacity=".8"/>`}};
  forest(700,700,170,70,140,'tree');forest(520,930,170,60,120,'pine');forest(650,525,80,40,60,'birch');forest(1000,300,110,55,90,'pine');
  forest(1150,350,90,40,60,'pine');forest(300,760,120,60,80,'tree');forest(1250,820,160,60,90,'tree');forest(420,480,120,40,50,'pine');forest(1450,450,80,30,40,'pine');
  forest(150,900,120,60,70,'tree');forest(1300,560,90,40,40,'tree');forest(860,250,60,30,30,'pine');
  // town road off the map
  s+=`<path d="M800 870C900 905 1000 930 1180 990" fill="none" stroke="#a98a62" stroke-width="7" opacity=".5"/>`;
  return TERRAIN=s}

const DEFS=`<defs>
<linearGradient id="land" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#d7dfe6"/><stop offset=".42" stop-color="#c7d3c4"/><stop offset=".56" stop-color="#9cbe68"/><stop offset="1" stop-color="#7fa653"/></linearGradient>
<filter id="paper"><feTurbulence type="fractalNoise" baseFrequency=".012" numOctaves="4" seed="3"/><feColorMatrix values="0 0 0 0 .25  0 0 0 0 .3  0 0 0 0 .15  0 0 0 -1.1 .9"/></filter>
<filter id="fogtex" x="0" y="0" width="1" height="1"><feTurbulence type="fractalNoise" baseFrequency=".006" numOctaves="3" seed="9"/><feColorMatrix values="0 0 0 0 .1  0 0 0 0 .12  0 0 0 0 .18  0 0 0 0 1"/><feComposite in2="SourceGraphic" operator="in"/></filter>
<filter id="soft"><feGaussianBlur stdDeviation="26"/></filter>
<radialGradient id="mk"><stop offset="0" stop-color="#7d8fc4"/><stop offset="1" stop-color="#3a4a7c"/></radialGradient>
</defs>`;

// ---------- map SVG ----------
// opt: {dm, view:[x,y,w,h], here, labels:true}
function mapSVG(ws,opt){const dm=!!opt.dm,seen=ws.seen||{},here=BY[ws.party]||BY.cabin,vb=opt.view||[0,0,W,H];
  const vis=id=>dm||!!seen[id];
  let tr='',mask='',mk='',lab='';
  // trails: drawn for every edge; fog hides what players haven't found
  for(const[a,b]of edges){if(!dm&&!seen[a]&&!seen[b])continue;const A=BY[a],B=BY[b],d=curve(A,B);
    tr+=`<path d="${d}" fill="none" stroke="#f3e3c3" stroke-width="9" stroke-linecap="round" opacity=".7"/><path d="${d}" fill="none" stroke="#7a5230" stroke-width="4.5" stroke-linecap="round"/>`;
    if(seen[a]&&seen[b])mask+=`<path d="${d}" fill="none" stroke="#000" stroke-width="70" stroke-linecap="round"/>`}
  // the party's exits show as stubs even when the place beyond is still hidden
  for(const e of exitsOf(here)){const B=e.dest;if(!B||!onMap(B)||seen[B.id])continue;const d=curve(here,B);
    mask+=`<path d="${d}" pathLength="100" stroke-dasharray="42 100" fill="none" stroke="#000" stroke-width="60" stroke-linecap="round"/>`}
  for(const p of G.places){if(!onMap(p))continue;
    // players get nothing about a place until they reach it: no dot, no name, even inside the cleared ring
    if(!dm&&!seen[p.id])continue;
    if(seen[p.id])mask+=`<circle cx="${p.x}" cy="${p.y}" r="${p.num?110:90}" fill="#000"/>`;
    const hid=!seen[p.id],dmk=dm?(p.kind==='wrong'?(p.stop?' stopk':' wrongk'):' rightk'):'';
    if(p.num)mk+=`<g class="mk${hid?' hid':''}${dmk}" data-id="${p.id}"><circle cx="${p.x}" cy="${p.y}" r="19" fill="url(#mk)" stroke="#fff" stroke-width="3"/><text x="${p.x}" y="${p.y+7}" text-anchor="middle" class="num">${p.num}</text></g>`;
    else mk+=`<g class="mk${hid?' hid':''}${dmk}" data-id="${p.id}"><circle cx="${p.x}" cy="${p.y}" r="10" fill="${dm&&p.kind==='wrong'?(p.stop?'#b0122a':'#a0601a'):'#5a4a32'}" stroke="#fff" stroke-width="3"/></g>`;
    if(opt.labels!==false&&!(opt.signs&&p.id===here.id)){const ly=p.y+(p.num?42:30);lab+=`<text x="${p.x}" y="${ly}" text-anchor="middle" class="lab${p.num?' big':''}${hid?' hid':''}" data-id="${p.id}">${esc(p.name)}</text>`;
      if(dm&&p.kind==='wrong')lab+=`<text x="${p.x}" y="${ly+18}" text-anchor="middle" class="dmtag">${p.stop?'HARD STOP':`wrong ${p.step}/${p.of}`}</text>`}}
  // exit signs on the local map
  let signs='';if(opt.signs)for(const e of exitsOf(here)){const B=e.dest;if(!B||!onMap(B)||e.back||seen[B.id])continue;const[x,y]=midOf(here,B,.55),dx=B.x-here.x,anc=dx<-40?'end':dx>40?'start':'middle',tx=x+(anc==='end'?-6:anc==='start'?6:0);
    const tag=dm?(B.kind==='wrong'?(B.stop&&!B.path?' (hard stop here)':` (wrong path, ${B.of} maps)`):B.kind==='right'?' (right path)':''):'';
    if(e.nameless&&!dm)continue;
    signs+=`<g class="sign"><rect x="${x-4}" y="${y-2}" width="8" height="26" fill="#5a3a1e"/><text x="${tx}" y="${y-8}" text-anchor="${anc}" class="signt">${esc(e.label)}${e.nameless?' (no sign for players)':''}</text>${tag?`<text x="${tx}" y="${y+40}" text-anchor="${anc}" class="dmtag ${B.kind==='right'?'ok':''}">${esc(tag.trim())}</text>`:''}</g>`}
  const party=`<g class="party" transform="translate(${here.x} ${here.y-(here.num?22:13)})"><path d="M0 0C-14-14-22-26-22-36a22 22 0 0 1 44 0c0 10-8 22-22 36z" fill="#ff7a1a" stroke="#fff" stroke-width="3"/><circle cy="-36" r="9" fill="#fff"/></g>`;
  return`<svg class="wmap" viewBox="${vb.join(' ')}" preserveAspectRatio="xMidYMid meet" xmlns="http://www.w3.org/2000/svg"${opt.signs?' aria-hidden="true"':' role="group" aria-label="World map"'}>${DEFS}
<mask id="fm${opt.uid||''}" maskUnits="userSpaceOnUse" x="${-W}" y="${-H}" width="${3*W}" height="${3*H}"><rect x="${-W}" y="${-H}" width="${3*W}" height="${3*H}" fill="#fff"/><g filter="url(#soft)">${mask}</g></mask>
${terrain()}<g>${tr}</g><g>${mk}</g><g>${lab}</g>
<rect x="${-W}" y="${-H}" width="${3*W}" height="${3*H}" fill="#1a1f2e" mask="url(#fm${opt.uid||''})" opacity="${dm?.42:1}" class="fog"/>${signs}${party}
${dm?'':''}</svg>`}
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function localView(p,aspect){const pts=[[p.x,p.y]];for(const e of exitsOf(p))if(e.dest&&onMap(e.dest))pts.push(midOf(p,e.dest,.6));
  let x0=Math.min(...pts.map(q=>q[0]))-250,x1=Math.max(...pts.map(q=>q[0]))+250,y0=Math.min(...pts.map(q=>q[1]))-110,y1=Math.max(...pts.map(q=>q[1]))+110;
  let w=Math.max(480,x1-x0),h=Math.max(330,y1-y0),cx=(x0+x1)/2,cy=(y0+y1)/2,a=aspect||1.4;
  if(w/h<a)w=h*a;else h=w/a;if(w>W){w=W;h=w/a}if(h>H){h=H;w=h*a}
  const x=cx-w/2,y=cy-h/2;return[x,y,w,h].map(v=>+v.toFixed(1))}

// ---------- pictures ----------
const ART={title:'r01',meet:'meet',cabin:'r03',lockbox:'r04',woods:'r07',footprint:'r08',stream:'r09',bridge:'r11',crabs:'r13',campfire:'r15',
 hill:'r18',mountain:'r19',fork:'fork',hollow:'r27',wolves:'r30',troll:'r31',door:'r33',dials:'r34',rest2:'r36',cave:'r38',tunnels:'r39',cage:'r40',free:'r41',king:'r43',
 bridgehome:'r45',home:'r47',theend:'r48',pines:'w03',eyes:'w04',brambles:'w06',crooked:'w08',cellar:'w10',upstairs:'w12',ogre:'w14',hall:'w16',swamp:'w20',witch:'w22',rabbit:'w24',
 pond:'r24',net:'r25'};
function artURL(base,k){return`${base}art/${ART[k]||k}.webp`}
function signsSVG(){const s=(x,txt,rot)=>`<g transform="translate(${x} 0)"><rect x="-9" y="150" width="18" height="300" rx="4" fill="#6a4524"/><g transform="rotate(${rot} 0 170)"><path d="M-130 120H110L150 170 110 220H-130Z" fill="#9c6a3a" stroke="#5a3a1e" stroke-width="6"/><text y="183" text-anchor="middle" font-family="Cinzel,Georgia,serif" font-size="36" font-weight="700" fill="#fff6e0">${txt}</text></g><ellipse cy="452" rx="70" ry="16" fill="#fff" opacity=".85"/></g>`;
  return`<svg viewBox="0 0 1200 520" class="signs"><rect width="1200" height="520" rx="24" fill="#f3ead6"/><text x="600" y="78" text-anchor="middle" font-family="Cinzel,Georgia,serif" font-size="48" font-weight="700" fill="#24402f">Three Paths</text>${s(230,'Windy Ridge',-6)}${s(600,'Frozen Pond',4)}${s(970,'Pine Hollow',-2)}<text x="600" y="505" text-anchor="middle" font-family="Georgia,serif" font-size="30" fill="#24402f">Which way did Garvey go?</text></svg>`}
function treasureHTML(base,p,found,dm){return`<div class="treasure">${(p.treasure||[]).map(k=>{const it=G.items[k],on=!!found[k];
  return`<figure class="tcard${on?'':' hidden'}${dm?' dmt':''}" ${dm?`data-item="${k}" role="button" tabindex="0" aria-pressed="${on}"`:''}>${on||dm?`<img src="${base}art/${it.pic}.webp" alt="">`:'<div class="q">?</div>'}<figcaption>${on||dm?esc(it.hear):'Keep searching!'}${dm?`<small>${on?'Found: '+esc(it.name):'Tap when found ('+esc(it.name)+')'}</small>`:''}</figcaption></figure>`}).join('')}</div>`}
function picHTML(base,p,i,found,dm){const pic=(p.pics||[])[i]||(p.pics||[])[0];if(!pic)return'';
  if(pic.k==='treasure')return treasureHTML(base,p,found,dm);if(pic.k==='signs')return signsSVG();
  return`<img class="scene" src="${artURL(base,pic.k)}" alt="">`}

// ---------- the kids' rail on the screen's edge ----------
// ws.kid[id] = {used: item used this fight, known: trail power found out, at: last time the trail power was used}
function ago(t){const m=Math.floor((Date.now()-t)/300000)*5;return m<5?'just now':m<60?`about ${m} min ago`:`about ${Math.round(m/60*2)/2} hr ago`}
function clock(t){return new Date(t).toLocaleTimeString([],{hour:'numeric',minute:'2-digit'})}
function rail(base,ws,sh,dm){const k=sh&&sh.kids;if(!k)return'<div class="rail wait">Waiting for the DM</div>';
  return`<div class="rail">${Object.keys(k).map(id=>{const x=k[id],pct=Math.max(0,Math.min(100,100*x.hp/(x.max||1))),it=G.items[id],kv=(ws.kid||{})[id]||{},
    item=x.itemOn&&it?`<div class="rit${kv.used?' used':''}"${dm?` data-a="iused" data-x="${id}" role="button" tabindex="0"`:''}><img src="${base}art/${it.pic}.webp" alt=""><span>${kv.used?'Used this fight':'Ready'}</span></div>`:`<div class="rit none">${dm?'No treasure yet':''}</div>`,
    trail=`<div class="rtr">${dm?`<button class="tk" data-a="tknow" data-x="${id}" title="${kv.known?'They have not found it yet':'They found out their trail power'}">${kv.known?'✓':'?'}</button>`:''}<span${dm?` data-a="tused" data-x="${id}" role="button" tabindex="0" title="Mark the trail power used now"`:''}><span class="lbl">Trail power</span> ${kv.known?(kv.at?`${clock(kv.at)} <span class="ago">(${ago(kv.at)})</span>`:'not used yet'):'???'}</span></div>`;
    return`<div class="rk${x.hp<=0?' down':pct<=34?' low':''}"><div class="rtop"><b${dm?` data-a="kid" data-x="${id}" role="button" tabindex="0" title="Open ${esc(x.name)}'s stats"`:''}>${esc(x.name)}</b><span class="hpn">${x.hp}/${x.max}</span></div><i class="hpb" style="--p:${pct}%"></i>${item}${trail}</div>`}).join('')}</div>`}

// ---------- clue board (DM types a name and picks a picture) and Garvey's needs (Echo Cave only) ----------
const CLUE_ICONS=['👣','🐾','🦖','🦕','🥚','📜','🗺️','✏️','🪵','🟠','⛓️','🔑','🗝️','🧭','🔦','🕯️','🪨','💎','🦴','📦','🔔','🎺','🪶','🍄','🌲','❄️','🔥','💧','⚡','🧣','🍪','🧸','🦉','🐈‍⬛','🐭','🏹','⚔️','🔨','👑','❓'];
const CLUE_PRESETS=[['Three-toed footprint','👣'],['Journal page','📜'],['Orange scale','🟠'],['Tally stick','🪵'],['Map with 3 X\'s','🗺️'],['Toe sketch','✏️'],['Chain links','⛓️'],['Goblin prints going in','🐾'],['Dino crackers','🍪'],['Garvey\'s toy','🧸'],['Wool blanket','🧣']];
function clueBar(ws){const c=ws.clues||[];return c.length?`<div class="clues"><span class="clt">Clues</span>${c.map(x=>`<span class="clue" data-id="${esc(x.id)}"><i>${esc(x.icon)}</i>${esc(x.name)}</span>`).join('')}</div>`:''}
const NEEDS=[['cold','Cold','🧣','Blanket'],['hungry','Hungry','🍪','Snack'],['scared','Scared','🧸','Toy or a song']];
function needsHTML(ws,dm){const n=ws.needs||{};return`<div class="needs"><b>Garvey needs</b>${NEEDS.map(([k,l,ic,fix])=>`<span class="need${n[k]?' met':''}"${dm?` data-a="need" data-x="${k}" role="button" tabindex="0"`:''}><i>${n[k]?ic:'❔'}</i><span>${l}${n[k]?`: ${fix}!`:''}</span></span>`).join('')}</div>`}

return{CLUE_ICONS,CLUE_PRESETS,NEEDS,clueBar,needsHTML,KEY,read,publish,listen,shared,fresh,mapSVG,localView,picHTML,rail,exitsOf,root,edges,onMap,esc,W,H};
})();
