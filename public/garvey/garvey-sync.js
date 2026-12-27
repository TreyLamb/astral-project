// Shared between the Garvey pages in /garvey/ (DM helper and battle map), open in separate windows of one browser.
// The DM page owns the game. It publishes its whole state to localStorage 'garvey-shared-v1' and, as {type:'kids', ...},
// on BroadcastChannel 'garvey': {fight:{sid,id,name,...}|null, kids:{london:{hp,max,fx:['prone'|'slow'|'stuck'|'weak'],...}},
// monsters:[{u,type,name,hp,max,wave,mapU}], critters:[{wave,n}], from:'dm', t}.
// The map is display-only: it reads this state (read() on load, the channel and 'storage' events afterwards) and never writes it.
// fight.id says which board the map shows; fight:null means no fight is running.
window.GarveySync=(()=>{
  const KEY='garvey-shared-v1';let ch=null;try{ch=new BroadcastChannel('garvey')}catch(e){}
  return{
    publish(state){const m={...state,from:'dm',t:Date.now()};try{localStorage.setItem(KEY,JSON.stringify(m))}catch(e){}try{ch&&ch.postMessage({type:'kids',...m})}catch(e){}},
    read(){try{return JSON.parse(localStorage.getItem(KEY))}catch(e){return null}}
  };
})();
