(function(root,factory){if(typeof module==='object')module.exports=factory();else root.Band=factory()})(globalThis,function(){
'use strict';
const suits=['metall','fusta','percussió','llogats'];
const names=['Vent-metall','Vent-fusta','Percussió','Músics llogats'];
const deck=Array.from({length:67},(_,i)=>{let id=i+1;if(id<=52)return {id,art:id,type:'number',suit:suits[Math.floor(i/13)],rank:i%13+1,label:names[Math.floor(i/13)]+' '+(i%13+1)};let art=Math.min(id,63),type=id<=57?'cap':id===58?'mut':id<=61?'pro':id===62?'director':'silenci';return {id,art,type,label:{cap:'Cap de corda',mut:'Cap de corda mut',pro:'Música professional',director:'Director',silenci:'Silenci'}[type]}});
const card=id=>deck[id-1];
const type=e=>card(e.id).type==='mut'?e.mode:card(e.id).type;
function winner(trick){
  if(!trick.length)throw Error('Basa buida');
  let get=t=>trick.find(e=>type(e)===t);
  let director=get('director'),pro=get('pro');
  if(director&&pro)return pro;
  if(director)return director;
  let cap=get('cap');
  if(cap)return cap;
  if(pro)return pro;
  let n=trick.filter(e=>type(e)==='number');
  if(!n.length)return trick[0];
  let suit=n.some(e=>card(e.id).suit==='llogats')?'llogats':card(n[0].id).suit;
  return n.filter(e=>card(e.id).suit===suit).reduce((a,b)=>card(a.id).rank>card(b.id).rank?a:b)
}
function bonus(trick,w){if(type(w)==='director')return 30*trick.filter(e=>['cap','mut'].includes(card(e.id).type)).length;if(type(w)==='pro'&&trick.some(e=>type(e)==='director'))return 50;return 0}
function score(round,bid,won,extra){return (bid===0?(won===0?10:-10)*round:bid===won?20*won:-10*Math.abs(bid-won))+(bid===won?extra:0)}
function legal(s,p){
  const hand=s.players[p].hand;
  const lead=s.trick.find(e=>card(e.id).type==='number');
  if(!lead)return hand.slice();
  const suit=card(lead.id).suit;
  if(suit==='llogats'||!hand.some(id=>card(id).suit===suit))return hand.slice();
  return hand.filter(id=>{const c=card(id);return c.type!=='number'||c.suit===suit||c.suit==='llogats'});
}
function make(players){
  if(players.length<2||players.length>6)throw Error('Calen de 2 a 6 jugadors.');
  return {players:players.map(p=>({name:p.name,bot:!!p.bot,hand:[],bid:null,won:0,bonus:0,total:0,history:[]})),round:0,dealer:0,roundStarter:1,turn:null,phase:'new',trick:[],last:null,log:[],version:0}
}
function shuffled(){let a=deck.map(c=>c.id);for(let i=a.length-1;i>0;i--){let j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
function start(s){
  if(!['new','roundEnd'].includes(s.phase))throw Error('La mà encara no ha acabat.');
  if(s.round>=10)throw Error('Partida acabada.');
  if(s.round){
    s.dealer=(s.dealer+1)%s.players.length;
    s.roundStarter=(s.roundStarter+1)%s.players.length;
  }
  s.round++;
  let a=shuffled();
  s.players.forEach(p=>{p.hand=a.splice(0,s.round).sort((a,b)=>card(a).art-card(b).art);p.bid=null;p.won=0;p.bonus=0});
  s.phase='bid';
  s.trick=[];
  s.last=null;
  s.turn=null;
  s.log=[];
  s.trickStarter=s.roundStarter;
  s.version++;
  return s
}
function bid(s,p,n){if(s.phase!=='bid'||!s.players[p]||s.players[p].bid!==null||!Number.isInteger(n)||n<0||n>s.round)throw Error('Aposta no vàlida.');s.players[p].bid=n;if(s.players.every(p=>p.bid!==null)){s.phase='play';s.turn=s.trickStarter}s.version++}
function play(s,p,id,mode){
  if(s.phase!=='play'||s.turn!==p||!legal(s,p).includes(id))throw Error('No pots jugar aquesta carta ara.');
  if(card(id).type==='mut'&&!['cap','silenci'].includes(mode))throw Error('Tria cap de corda o silenci.');
  s.players[p].hand=s.players[p].hand.filter(x=>x!==id);
  s.trick.push({p,id,mode:card(id).type==='mut'?mode:null});
  if(s.trick.length===s.players.length){
    let w=winner(s.trick),b=bonus(s.trick,w),nextStarter=w.p;
    s.players[w.p].won++;
    s.players[w.p].bonus+=b;
    s.last={cards:s.trick.slice(),winner:w.p,bonus:b,nextStarter};
    s.log.push(s.last);
    s.turn=null;
    s.phase='trickEnd';
  }else s.turn=(p+1)%s.players.length;
  s.version++
}
function advance(s){
  if(s.phase!=='trickEnd')throw Error('La basa no ha acabat.');
  s.trick=[];
  if(s.players.every(p=>!p.hand.length)){
    s.players.forEach(p=>{let points=score(s.round,p.bid,p.won,p.bonus);p.total+=points;p.history.push({round:s.round,bid:p.bid,won:p.won,bonus:p.bid===p.won?p.bonus:0,points,total:p.total})});
    s.phase=s.round===10?'finished':'roundEnd';
    s.turn=null;
  }else {
    s.trickStarter=s.last.nextStarter;
    s.turn=s.trickStarter;
    s.phase='play';
  }
  s.version++
}
function strength(c){if(c.type==='number')return c.suit==='llogats'?35+c.rank:c.rank;if(c.type==='silenci')return 0;return {mut:75,cap:78,pro:66,director:95}[c.type]}
function botBid(s,i){let h=s.players[i].hand;let estimate=h.reduce((v,id)=>{let c=card(id);return v+(c.type==='director'?.82:c.type==='cap'?.68:c.type==='pro'?.47:c.type==='mut'?.55:c.type==='silenci'?0:c.suit==='llogats'?.38+c.rank/45:Math.max(0,c.rank-7)/24)},0);return Math.max(0,Math.min(s.round,Math.round(estimate+(Math.random()-.5)*.4)))}
function botPlay(s,i){let p=s.players[i],need=p.won<p.bid,choices=legal(s,i).flatMap(id=>card(id).type==='mut'?[{id,mode:'cap'},{id,mode:'silenci'}]:[{id}]);let val=e=>{let str=e.mode==='silenci'?0:strength(card(e.id));let wins=winner([...s.trick,{p:i,...e}]).p===i;let last=s.trick.length===s.players.length-1;return need?(wins?(last?200:110)+str*.3:str*.05):(wins?-200-str:-str*.2)};choices.sort((a,b)=>val(b)-val(a));return choices[0]}
function view(s,i){return {round:s.round,dealer:s.dealer,roundStarter:s.roundStarter,trickStarter:s.trickStarter,turn:s.turn,phase:s.phase,trick:s.trick,last:s.last,version:s.version,you:i,hand:s.players[i]?.hand||[],legal:s.phase==='play'&&s.turn===i?legal(s,i):[],players:s.players.map((p,j)=>({name:p.name,bot:p.bot,count:p.hand.length,bid:s.phase==='bid'&&j!==i?null:p.bid,ready:p.bid!==null,won:p.won,total:p.total,bonus:p.bonus,history:p.history}))}}
const paces=Object.freeze({rapid:Object.freeze({bid:2000,play:2500,trick:5000}),pausat:Object.freeze({bid:3500,play:4500,trick:8000}),lent:Object.freeze({bid:5000,play:6500,trick:10000})});
function pace(v){return Object.hasOwn(paces,v)?paces[v]:paces.pausat}
return {deck,card,type,winner,bonus,score,legal,make,start,bid,play,advance,botBid,botPlay,view,pace};
});
