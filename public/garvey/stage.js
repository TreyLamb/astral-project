// The stage both views draw: the world map, one place (picture + the local map with its exits), or the battle map.
// GarveyStage.mount(el,{dm,base}) -> {render(world,shared)}. The DM version adds DM-only marks; the player version has no controls.
window.GarveyStage=(()=>{
const Wd=window.GarveyWorld,G=window.GARVEY,BY=G.byId,esc=Wd.esc;
function mount(el,opt){const dm=!!opt.dm,base=opt.base||'../';
  el.innerHTML=`<section class="pane world" data-s="world"></section>
<section class="pane place" data-s="place"><header class="ptitle"><h1></h1><span class="ptime"></span></header><div class="pbody"><div class="pic"></div><div class="local"></div></div></section>
<section class="pane battle" data-s="battle"><div class="turntop"></div><iframe title="Battle map" src="${base}map/index.html?embed=1${dm?'&dm=1':''}"></iframe></section>
<aside class="railbox"><div class="railk"></div><div class="cluebar"></div></aside>`;
  const $=s=>el.querySelector(s);let last={};
  let args=null;try{new ResizeObserver(()=>{if(args)render(...args)}).observe(el.querySelector('.local'))}catch(e){}
  function render(ws,sh){args=[ws,sh];const st=ws.stage||'place',p=BY[ws.place]||BY.intro;
    el.querySelectorAll('.pane').forEach(x=>x.classList.toggle('on',x.dataset.s===st));el.dataset.stage=st;
    const found={};if(sh&&sh.kids)for(const k in sh.kids)if(sh.kids[k].itemOn)found[k]=1;
    const mapKey=JSON.stringify([ws.seen,ws.party,dm]);
    if(st==='world'&&last.world!==mapKey){$('.world').innerHTML=Wd.mapSVG(ws,{dm,uid:'w'});last.world=mapKey}
    if(st==='place'){const i=(ws.pic||{})[p.id]||0,pk=JSON.stringify([p.id,i,found,dm]);
      $('.ptitle h1').textContent=p.name;$('.ptime').textContent=p.time||'';
      const nk=p.id==='cave'?JSON.stringify(ws.needs||{}):'';if(last.pic!==pk+nk){$('.pic').innerHTML=Wd.picHTML(base,p,i,found,dm)+(p.id==='cave'?Wd.needsHTML(ws,dm):'');last.pic=pk+nk}
      const lc=$('.local'),asp=lc.clientWidth&&lc.clientHeight?lc.clientWidth/lc.clientHeight:1.4,lk=mapKey+p.id+asp.toFixed(2);if(last.local!==lk){const here=Wd.onMap(p)?p:BY[ws.party]||BY.cabin;
        lc.innerHTML=Wd.onMap(p)||p.kind==='end'?Wd.mapSVG({...ws,party:Wd.onMap(p)?p.id:ws.party},{dm,uid:'l',view:Wd.localView(here,asp),signs:true}):'';last.local=lk}
      el.querySelector('.place').classList.toggle('nolocal',!(Wd.onMap(p)||p.kind==='end'))}
    const ck=JSON.stringify(ws.clues||[]);if(last.clues!==ck){$('.cluebar').innerHTML=Wd.clueBar(ws);el.classList.toggle('hasclues',!!(ws.clues||[]).length);last.clues=ck}
    const sk=JSON.stringify([sh&&sh.kids,ws.kid,Math.floor(Date.now()/300000)]);if(last.rail!==sk){$('.railk').innerHTML=Wd.rail(base,ws,sh,dm);last.rail=sk}
    const f=sh&&sh.fight,tk=JSON.stringify(f&&[f.round,f.turn,f.turnKid,f.cd&&f.turnKid&&f.cd[f.turnKid]]);if(last.turn!==tk){$('.turntop').innerHTML=turnHTML(sh);el.querySelector('.battle').classList.toggle('fighting',!!f);last.turn=tk}}
  return{render,el}}
// the strip across the top of the battle map: whose turn it is and, on a kid's turn, how long until their big move
function turnHTML(sh){const f=sh&&sh.fight;if(!f)return'';const k=f.turnKid,kid=k&&sh.kids&&sh.kids[k],cd=(k&&f.cd&&f.cd[k])||[];
  return`<span class="tround">Round ${f.round}</span><b class="twho">${esc(kid?kid.name:f.turn||'')}${f.turn?"'s turn":''}</b>${cd.map(x=>`<span class="tcd${x.left?'':' rdy'}">${x.left?`${x.left} ${x.unit}${x.left>1?'s':''} until ${esc(x.n)}`:`${esc(x.n)} ready!`}</span>`).join('')}`}
return{mount};
})();
