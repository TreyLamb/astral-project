// Shared between the Garvey pages in /garvey/ (DM helper and battle map), open in separate windows of one browser.
// The DM page owns the game. It publishes its whole state to localStorage 'garvey-shared-v1' and, as {type:'kids', ...},
// on BroadcastChannel 'garvey': {fight:{sid,id,...}, kids:{london:{hp,max,fx:['prone'|'slow'|'stuck'|'weak'],...}},
// monsters:[{u,type,name,hp,max,wave,mapU}], critters:[{wave,n}], from:'dm', t}. The map shows it and never writes it.
// The map sends what Trey did on it as events, never counts or snapshots, so a stale map can't overwrite the DM:
// appended to localStorage 'garvey-mapq-v1' (last 300, so the DM catches up when it opens) and posted as {type:'ev', evs}.
//   {id, sid, fight, e:'hp', kid, d}         kid HP change by d
//   {id, sid, fight, e:'fx', kid, fx:[...]}  kid's effects are now this list
//   {id, sid, fight, e:'down', u|mu, on}     DM monster u (or custom map piece mu) marked down / back up
//   {id, sid, fight, e:'crit', w, d}         critters of wave w change by d
//   {id, sid, fight, e:'add'|'del', type, mu, u}  custom fight: map added / removed a monster
// The DM applies events once (ids above 'garvey-mapseen-v1'), only fight events whose sid is its current fight, then republishes.
window.GarveySync=(()=>{
  const KEY='garvey-shared-v1',QKEY='garvey-mapq-v1';let ch=null;try{ch=new BroadcastChannel('garvey')}catch(e){}
  return{
    publish(state){const m={...state,from:'dm',t:Date.now()};try{localStorage.setItem(KEY,JSON.stringify(m))}catch(e){}try{ch&&ch.postMessage({type:'kids',...m})}catch(e){}},
    read(){try{return JSON.parse(localStorage.getItem(KEY))}catch(e){return null}},
    queue(){try{return JSON.parse(localStorage.getItem(QKEY))||[]}catch(e){return[]}},
    onEvents(fn){
      ch&&ch.addEventListener('message',e=>{const d=e.data;if(d&&d.type==='ev'&&Array.isArray(d.evs))fn(d.evs)});
      addEventListener('storage',e=>{if(e.key!==QKEY||!e.newValue)return;try{fn(JSON.parse(e.newValue))}catch(x){}});
    }
  };
})();
