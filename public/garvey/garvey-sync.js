// Shared between the Garvey pages in /garvey/ (DM helper and battle map), open in separate windows of one browser.
// localStorage 'garvey-shared-v1' and BroadcastChannel 'garvey' carry the same shape, written by whichever page changed:
//   {kids:{london:{hp, fx:['prone'|'slow'|'stuck'|'weak']}, ...}, from:'dm'|'map', t}
//   On the channel it is wrapped as {type:'kids', kids, from}. Each page ignores its own 'from'.
// The DM page also adds fight, monsters and critters, and per-kid name, hero, role, max, move, item, itemOn; the map ignores them.
window.GarveySync=(()=>{
  const KEY='garvey-shared-v1';let ch=null;try{ch=new BroadcastChannel('garvey')}catch(e){}
  return{
    publish(state){const m={...state,from:'dm',t:Date.now()};try{localStorage.setItem(KEY,JSON.stringify(m))}catch(e){}try{ch&&ch.postMessage({type:'kids',...m})}catch(e){}},
    read(){try{return JSON.parse(localStorage.getItem(KEY))}catch(e){return null}},
    on(fn){
      ch&&ch.addEventListener('message',e=>{const d=e.data;if(d&&d.type==='kids'&&d.from!=='dm')fn(d)});
      addEventListener('storage',e=>{if(e.key!==KEY||!e.newValue)return;try{const d=JSON.parse(e.newValue);if(d.from!=='dm')fn(d)}catch(x){}});
    }
  };
})();
