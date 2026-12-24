// Shared between the Garvey pages in /garvey/ (DM helper and battle map), which run in separate windows of one browser.
// The DM page owns the game state and publishes a snapshot; any page may send absolute changes back:
//   {type:'kidHp', id:'calen', hp:4}   {type:'monHp', u:12, hp:30}   {type:'hello'} asks the DM page to publish again.
// Snapshot: {v:1, at, fight:{id,name,round,turn,arena}|null, kids:[{id,name,hero,role,hp,max,move,item,itemOn}],
//   (each kid also has effect:{type,name,text}|null, type one of down, slow, stuck, weak)
//   monsters:[{u,type,name,hp,max,target,wave}], critters:[{wave,n}]}
window.GarveySync=(()=>{
  const KEY='garvey-shared-v1',ch='BroadcastChannel' in window?new BroadcastChannel('garvey'):null;
  const put=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}};
  return{
    publish(state){put(KEY,state);if(ch)ch.postMessage({type:'state',state})},
    read(){try{return JSON.parse(localStorage.getItem(KEY))}catch(e){return null}},
    send(msg){if(ch)ch.postMessage(msg);else put(KEY+':msg',{...msg,at:Date.now()})},
    on(fn){
      if(ch)ch.addEventListener('message',e=>fn(e.data));
      else addEventListener('storage',e=>{if(!e.newValue)return;if(e.key===KEY)fn({type:'state',state:JSON.parse(e.newValue)});if(e.key===KEY+':msg')fn(JSON.parse(e.newValue))});
    }
  };
})();
