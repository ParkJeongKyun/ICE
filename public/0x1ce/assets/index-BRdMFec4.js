const __vite__mapDeps=(i,m=__vite__mapDeps,d=(m.f||(m.f=["./bundler-BVrr8Hdq.js","./rolldown-runtime-BLXQ4ufn.js","./Board-Dpn14xrD.js","./vendor-CM7FbQQI.js","./pixel-Cuzd6V4G.js","./view3d-0blHXvBJ.js","./boardKit-71aFjvYD.js","./BattleBoard-DR9IrLyd.js","./ChessBoard-gXOtCpIv.js","./JanggiBoard-BO8TjmBL.js","./OthelloBoard-DFPKNse7.js","./BaseballBoard-CkW7pLRu.js","./TetrisGame-RFKDwNXW.js","./OgCard-CyvNbqvY.js","./Room-DhKP3pRC.js","./Connect-mRd5ZbAn.js"])))=>i.map(i=>d[i]);
import{r as e}from"./rolldown-runtime-BLXQ4ufn.js";import{i as t,o as n,r,s as i,t as a}from"./vendor-CM7FbQQI.js";import{$ as o,$t as s,A as c,An as l,Bn as u,C as d,Cn as f,Ct as p,Dt as m,E as h,En as g,F as _,Fn as v,Ft as y,G as b,Gt as x,H as S,Hn as C,Ht as w,I as T,In as ee,It as E,J as D,Jt as O,K as te,Kt as k,L as ne,Ln as re,Lt as ie,M as ae,Mn as A,Mt as oe,Nt as j,O as M,On as se,Ot as N,P as ce,Pn as le,Pt as ue,Q as P,Qt as de,R as fe,Rn as pe,Rt as me,S as he,Sn as ge,St as _e,T as ve,Tn as ye,Tt as be,U as xe,Un as Se,Ut as Ce,Vn as we,W as Te,Wt as Ee,X as De,Xt as Oe,Y as ke,Yt as Ae,Z as F,Zt as je,_ as Me,_n as Ne,_t as Pe,a as Fe,an as Ie,at as Le,bn as Re,cn as ze,ct as Be,dn as I,dt as Ve,en as L,fn as He,ft as Ue,g as We,gt as Ge,h as Ke,ht as qe,i as Je,in as Ye,it as Xe,j as Ze,jn as Qe,k as $e,kn as et,kt as tt,ln as nt,lt as rt,m as it,mn as at,mt as ot,nn as st,on as ct,ot as R,p as lt,pn as ut,pt as dt,q as ft,r as pt,rn as mt,rt as ht,sn as gt,st as z,t as B,tn as _t,tt as vt,un as yt,ut as bt,v as xt,vn as St,w as Ct,wt as V,x as wt,xn as Tt,y as Et,yn as Dt,z as Ot,zn as kt,zt as At}from"./pixel-Cuzd6V4G.js";(function(){let e=document.createElement(`link`).relList;if(e&&e.supports&&e.supports(`modulepreload`))return;for(let e of document.querySelectorAll(`link[rel="modulepreload"]`))n(e);new MutationObserver(e=>{for(let t of e)if(t.type===`childList`)for(let e of t.addedNodes)e.tagName===`LINK`&&e.rel===`modulepreload`&&n(e)}).observe(document,{childList:!0,subtree:!0});function t(e){let t={};return e.integrity&&(t.integrity=e.integrity),e.referrerPolicy&&(t.referrerPolicy=e.referrerPolicy),t.credentials=e.crossOrigin===`use-credentials`?`include`:e.crossOrigin===`anonymous`?`omit`:`same-origin`,t}function n(e){if(e.ep)return;e.ep=!0;let n=t(e);fetch(e.href,n)}})();var H=e(i(),1),jt=n(),Mt={iceServers:[{urls:`stun:stun.l.google.com:19302`},{urls:`stun:stun.cloudflare.com:3478`}]},Nt=`modulepreload`,Pt=function(e,t){return new URL(e,t).href},Ft={},It={},Lt=function(e){return e.pathname.endsWith(`.css`)},Rt=function(e,t,n){if(t in e)return e[t];let r=n();if(!r){e[t]=void 0;return}let i=r.then(()=>{e[t]=void 0},n=>{throw delete e[t],n});return e[t]=i,i},U=function(e,t,n){let r=Promise.resolve();if(t&&t.length>0){let e,i=document.querySelector(`meta[property=csp-nonce]`),a=i?.nonce||i?.getAttribute(`nonce`);function o(e){return Promise.all(e.map(e=>Promise.resolve(e).then(e=>({status:`fulfilled`,value:e}),e=>({status:`rejected`,reason:e}))))}function s(e){return import.meta.resolve?new URL(import.meta.resolve(e)):new URL(e,import.meta.url)}r=o(t.map(t=>{t=Pt(t,n);let r=s(t),i=Lt(r);return Rt(Ft,r.href,()=>{if(e===void 0){e={all:new Set,styles:new Set};let t=document.getElementsByTagName(`link`);for(let n=t.length-1;n>=0;n--){let r=t[n];e.all.add(r.href),r.rel===`stylesheet`&&e.styles.add(r.href)}}let t=i?e.styles:e.all,n=i?It[r.href]:void 0;if(!n&&t.has(r.href))return;let o=document.createElement(`link`);if(o.rel=i?`stylesheet`:Nt,i||(o.as=`script`),o.crossOrigin=``,o.href=r.href,a&&o.setAttribute(`nonce`,a),n&&delete It[r.href],n?.isConnected?n.replaceWith(o):document.head.appendChild(o),i)return new Promise((e,t)=>{let n=i=>{o.removeEventListener(`load`,n),o.removeEventListener(`error`,n),i.type===`error`?(It[r.href]=o,t(Error(`Unable to preload CSS for ${r}`))):e(i)};o.addEventListener(`load`,n),o.addEventListener(`error`,n)})})}).filter(e=>e!==void 0))}function i(e){let t=new Event(`vite:preloadError`,{cancelable:!0});if(t.payload=e,window.dispatchEvent(t),!t.defaultPrevented)throw e}return r.then(t=>{for(let e of t||[])e.status===`rejected`&&i(e.reason);return e().catch(i)})},zt=`23456789ABCDEFGHJKMNPQRSTUVWXYZ`,Bt=`ice-board-0x1ce-`,Vt=3e4,Ht=18e4,Ut=1e4,Wt=6e3,Gt=`\0bye`,Kt=()=>Array.from(crypto.getRandomValues(new Uint8Array(6)),e=>zt[e%31]).join(``);function qt(e,t=!1){let n=e=>e.length===6&&[...e].every(e=>zt.includes(e)),r=e.match(RegExp(`#room=([A-Za-z0-9]{6})`)),i=(r?r[1]:e).replace(/[\s-]/g,``).toUpperCase();if(n(i))return i;if(!t||/#(join|answer)=/.test(e))return null;for(let t of e.toUpperCase().match(/[A-Z0-9]+/g)??[])if(n(t))return t;return null}function Jt(e){return e===`peer-unavailable`?z(`방을 찾지 못했어요. 방 번호를 확인하거나 방장에게 새 방을 만들어 달라고 해 주세요`,`Room not found. Check the room code or ask the host to create a new room.`):e===`browser-incompatible`?z(`이 브라우저에서는 직접 연결을 쓸 수 없어요. 다른 브라우저로 열어 주세요`,`This browser doesn't support direct connections. Please open it in another browser.`):z(`연결 서버에 닿지 못했어요. 잠시 뒤 다시 하거나 아래 [코드로 연결]을 써 주세요`,`Couldn't reach the connection server. Try again later or use [Connect with codes] below.`)}var Yt=15e3,Xt=new Set([`network`,`socket-error`,`socket-closed`,`disconnected`]);async function Zt(e){let{Peer:t}=await U(async()=>{let{Peer:e}=await import(`./bundler-BVrr8Hdq.js`);return{Peer:e}},__vite__mapDeps([0,1]),import.meta.url),n=e?new t(e,{config:Mt,debug:0}):new t({config:Mt,debug:0});try{await new Promise((e,t)=>{let r=setTimeout(()=>t({type:`timeout`}),Yt);n.once(`open`,()=>{clearTimeout(r),e()}),n.once(`error`,e=>{clearTimeout(r),t(e)})})}catch(e){throw n.destroy(),e}return n}var Qt=class e{peer;code;room;state=`waiting`;onState=()=>{};problem=null;conn=null;lastPc=null;inbox=[];handler=null;opened=!1;token;timer;deadline;tries=0;grace;backoff=1e3;again;constructor(e,t,n=null){this.peer=e,this.code=t,this.room=n,this.token=n?Kt()+Kt():null,globalThis.__iceLinks?.push(this),e.on(`error`,e=>{if(this.opened)return;let t=e.type??``;Xt.has(t)||t!==`webrtc`&&t!==`negotiation-failed`&&(this.problem=Jt(t),this.set(`failed`))}),e.on(`disconnected`,()=>this.rejoin()),e.on(`open`,()=>{this.backoff=1e3,this.room&&this.state===`unstable`&&!this.conn&&this.retry()}),addEventListener(`online`,this.wake),document.addEventListener(`visibilitychange`,this.wake),addEventListener(`pagehide`,this.farewell)}get done(){return this.state===`closed`||this.state===`failed`}rejoin(){this.done||this.peer.destroyed||(clearTimeout(this.again),this.again=setTimeout(()=>{this.peer.disconnected&&!this.peer.destroyed&&!this.done&&this.peer.reconnect()},this.backoff),this.backoff=Math.min(15e3,this.backoff*2))}wake=()=>{document.visibilityState===`hidden`||this.done||(this.peer.disconnected&&!this.peer.destroyed?(this.backoff=1e3,clearTimeout(this.again),this.peer.reconnect()):this.room&&this.state===`unstable`&&!this.conn&&this.retry())};farewell=()=>{this.conn?.open&&this.conn.send(Gt)};get pc(){return this.conn?.peerConnection??this.lastPc}static async host(){for(let t=0;;t++){let n=Kt();try{let t=new e(await Zt(Bt+n),n);return t.peer.on(`connection`,e=>t.incoming(e)),t}catch(e){if(e.type!==`unavailable-id`||t>=4)throw Error(Jt(e.type??``))}}}static async join(t){let n;try{n=await Zt()}catch(e){throw Error(Jt(e.type??``))}let r=new e(n,null,t);return r.use(r.dial()),r}dial(){return this.peer.connect(Bt+this.room,{reliable:!0,serialization:`raw`,metadata:{token:this.token}})}incoming(e){if(this.done)return void e.close();let t=e.metadata?.token;if(!this.opened)return this.conn?.close(),this.token=typeof t==`string`?t:null,this.use(e);if(!this.token||t!==this.token)return void e.close();let n=this.conn;this.conn=null,n?.close(),this.set(`unstable`),this.deadline===void 0&&(this.deadline=setTimeout(()=>{this.state===`unstable`&&this.set(`closed`)},Ht)),this.use(e)}retry(){if(!(this.done||!this.room||this.conn)){if(this.peer.disconnected)return this.wake();this.use(this.dial())}}use(e){this.conn=e;let t=()=>{e.peerConnection&&(this.lastPc=e.peerConnection)};t(),e.on(`iceStateChanged`,t);let n=this.opened;n||this.set(`connecting`),clearTimeout(this.timer),this.timer=setTimeout(()=>{this.conn!==e||e.open||(n?(this.conn=null,e.close(),this.redial()):this.code?this.backToWaiting(e):this.set(`failed`))},n?Ut:Vt),e.on(`open`,()=>{if(this.conn!==e)return;this.opened=!0,clearTimeout(this.timer),clearTimeout(this.deadline),this.deadline=void 0,this.tries=0,clearTimeout(this.grace),this.set(`open`);let t=e.peerConnection;t?.addEventListener(`connectionstatechange`,()=>{if(this.conn!==e)return;let n=t.connectionState;n===`failed`?this.lost(e):n===`disconnected`?(this.set(`unstable`),clearTimeout(this.grace),this.grace=setTimeout(()=>this.lost(e),Wt)):n===`connected`&&(clearTimeout(this.grace),this.set(`open`))})}),e.on(`data`,t=>{if(this.conn!==e)return;if(t===Gt){this.conn=null,this.set(`closed`);return}let n=typeof t==`string`?dt(t):null;n&&(this.handler?this.handler(n):this.inbox.push(n))}),e.on(`close`,()=>{this.conn===e&&(this.opened?this.lost(e):this.code||this.set(`closed`))}),e.on(`error`,()=>{if(this.conn===e){if(this.opened)return this.lost(e);this.code?this.backToWaiting(e):this.set(`failed`)}})}lost(e){this.conn!==e||this.done||(this.conn=null,clearTimeout(this.grace),clearTimeout(this.timer),e.close(),this.set(`unstable`),this.deadline===void 0&&(this.deadline=setTimeout(()=>{this.state===`unstable`&&this.set(`closed`)},Ht)),this.redial())}redial(){this.room&&!this.done&&(clearTimeout(this.timer),this.timer=setTimeout(()=>this.retry(),this.tries++===0?0:2e3))}backToWaiting(e){clearTimeout(this.timer),e.close(),this.conn===e&&(this.conn=null),this.done||(this.state=`waiting`,this.onState(`waiting`))}set(e){this.state===e||this.done||(this.state=e,this.onState(e),this.done&&this.cleanup())}cleanup(){clearTimeout(this.timer),clearTimeout(this.deadline),clearTimeout(this.grace),clearTimeout(this.again),removeEventListener(`online`,this.wake),document.removeEventListener(`visibilitychange`,this.wake),removeEventListener(`pagehide`,this.farewell)}listen(e){if(this.handler=e,!e)return;let t=this.inbox;this.inbox=[],t.forEach(e)}send(e){this.conn?.open&&this.conn.send(JSON.stringify(e))}close(){let e=this.conn;this.conn=null,this.state=`closed`,this.cleanup(),e?.open&&e.send(Gt),setTimeout(()=>{e?.close(),this.peer.destroy()},e?.open?150:0)}},$t=(e,t,n)=>n?`${new URL(`.`,location.href).href}i/${n}.html#${e}=${t}`:`${location.href.split(`#`)[0]}#${e}=${t}`,en=()=>location.hash.startsWith(`#join=`)?location.hash.slice(6):null,tn=()=>location.hash.startsWith(`#answer=`)?location.hash.slice(8):null,nn=()=>location.hash.startsWith(`#room=`)?qt(location.hash):null;function rn(){(0,H.useEffect)(()=>{let e=null,t=!0,n=async()=>{try{let n=await navigator.wakeLock?.request(`screen`);t?e=n??null:n?.release()}catch{}},r=()=>document.visibilityState===`visible`&&void n();return n(),document.addEventListener(`visibilitychange`,r),()=>{t=!1,document.removeEventListener(`visibilitychange`,r),e?.release()}},[])}var W=a(),an=`ice-board/reloaded`;function on(){try{let e=Number(sessionStorage.getItem(an))||0;if(Date.now()-e<1e4)return!1;sessionStorage.setItem(an,String(Date.now()))}catch{return!1}return location.reload(),!0}function G(e){let t=null,n=()=>t??=e().catch(e=>{throw t=null,e}),r=(0,H.lazy)(()=>n().catch(e=>{if(on())return new Promise(()=>{});throw e}));return Object.assign(r,{preload:()=>void n().catch(()=>{})})}function sn(e){let t=window;t.requestIdleCallback?t.requestIdleCallback(e,{timeout:4e3}):setTimeout(e,1500)}var cn=class extends H.Component{state={failed:!1};static getDerivedStateFromError(){return{failed:!0}}render(){return this.state.failed?(0,W.jsxs)(`div`,{role:`alert`,style:{display:`flex`,flexDirection:`column`,alignItems:`center`,justifyContent:`center`,gap:`1em`,minHeight:`100dvh`,padding:`1em`,textAlign:`center`,color:P.text},children:[(0,W.jsx)(`p`,{style:{margin:0},children:z(`화면을 불러오지 못했어요. 연결을 확인하고 새로 고침해 주세요`,`Couldn't load this screen. Check your connection and refresh.`)}),(0,W.jsx)(F,{$tone:`ice`,onClick:()=>location.reload(),children:z(`새로 고침`,`Refresh`)})]}):this.props.children}},ln=e=>e===0?z(`선공`,`1st`):z(`후공`,`2nd`),un=e=>{let t=Ye(e);return t===`흑백 조커`?z(t,`Black joker`):t===`컬러 조커`?z(t,`Color joker`):t},dn=(e,t)=>(ct(e)?100+e:I(e)*20+nt(e))-(ct(t)?100+t:I(t)*20+nt(t)),fn=new Map;function pn(e=0){let t=fn.get(e);if(t)return t;let n=document.createElement(`canvas`);n.width=10,n.height=14;let r=n.getContext(`2d`);r.fillStyle=e===0?`#9fd4f5`:`#f5b0b8`,r.fillRect(0,0,10,14),r.fillStyle=e===0?`#1b3a63`:`#6a1f2c`,r.fillRect(1,1,8,12),r.fillStyle=e===0?`#bfe8ff`:`#ffd6dc`;for(let[e,t]of[[4,3],[5,3],[3,6],[6,6],[4,9],[5,9],[4,6],[5,6]])r.fillRect(e,t,1,1);let i=n.toDataURL();return fn.set(e,i),i}function mn({c:e,back:t=!1,small:n=!1}){return t||e===void 0?(0,W.jsx)(yn,{"data-back":!0,"data-small":n,"aria-label":z(`뒷면`,`Card back`),children:(0,W.jsx)(`i`,{children:`❄`})}):ct(e)?(0,W.jsxs)(yn,{"data-joker":e===53?`color`:`black`,"data-small":n,children:[(0,W.jsx)(`span`,{className:`corner`,children:`JK`}),(0,W.jsx)(`b`,{children:`❄`}),(0,W.jsx)(`span`,{className:`name`,children:e===53?`COLOR`:`JOKER`})]}):(0,W.jsxs)(yn,{"data-red":gt(e),"data-small":n,children:[(0,W.jsxs)(`span`,{className:`corner`,children:[de[nt(e)-1],(0,W.jsx)(`br`,{}),L[I(e)]]}),(0,W.jsx)(`b`,{children:L[I(e)]}),(0,W.jsxs)(`span`,{className:`corner end`,children:[de[nt(e)-1],(0,W.jsx)(`br`,{}),L[I(e)]]})]})}function hn({game:e,playable:t,me:n,onMove:r}){let i=+(n===0),a=(0,H.useMemo)(()=>e.hands[n].slice().sort(dn),[e,n]),o=t&&e.turn===n&&e.dealt&&e.result===null,[c,l]=(0,H.useState)(null),[u,d,f]=De();(0,H.useEffect)(()=>{o||l(null)},[o]);let p=(0,H.useRef)(null);(0,H.useEffect)(()=>{!e.dealt&&t&&e.turn===n&&p.current!==e&&(p.current=e,r(Oe+Math.floor(Math.random()*s)))},[e,t,n,r]);let m=(0,H.useRef)(e.moves.length);(0,H.useEffect)(()=>{l(null);let t=m.current;if(m.current=e.moves.length,e.moves.length!==t+1)return f();let n=e.moves.at(-1);if(n===1e3||n>=2048)return;let r=Ie(n);st(r)?d(z(`공격 +${e.attack}!`,`Attack +${e.attack}!`),e.attack>=5):nt(r)===7?d(z(`${L[yt(n)]}로 바꿈`,`Suit changed to ${L[yt(n)]}`)):_t(r)&&e.result===null&&d(z(`한 번 더!`,`One more!`))},[e,d,f]);let h=`${e.hands[0].length===1}${e.hands[1].length===1}`;(0,H.useEffect)(()=>{e.dealt&&e.result===null&&h.includes(`true`)&&d(z(`원카드!`,`One card!`),!0)},[h]);let g=t=>{if(o&&mt(e,t)){if(nt(t)===7)return l(t);r(t)}},_=e.dealt?He(e):void 0,v=e.suit;return(0,W.jsxs)(xn,{children:[(0,W.jsx)(`div`,{className:`stage`,children:(0,W.jsxs)(`div`,{className:`felt`,children:[(0,W.jsxs)(`div`,{className:`opp`,"aria-label":z(`상대 패 ${e.hands[i].length}장`,`Opponent hand: ${e.hands[i].length} cards`),children:[(0,W.jsx)(`div`,{className:`fan`,children:e.hands[i].slice(0,24).map((e,t)=>(0,W.jsx)(mn,{back:!0,small:!0},t))}),(0,W.jsxs)(`small`,{children:[ln(i),` ·`,` `,z(`${e.hands[i].length}장`,`${e.hands[i].length} cards`)]})]}),(0,W.jsxs)(`div`,{className:`mid`,children:[(0,W.jsxs)(`div`,{className:`deck`,"aria-label":z(`더미 ${e.deck.length}장`,`Deck: ${e.deck.length} cards`),children:[e.deck.length?(0,W.jsx)(`div`,{className:`stack`,style:{"--n":Math.min(8,Math.ceil(e.deck.length/6))},children:(0,W.jsx)(mn,{back:!0})}):(0,W.jsx)(`div`,{className:`empty`}),(0,W.jsx)(`small`,{children:z(`${e.deck.length}장`,`${e.deck.length} cards`)})]}),(0,W.jsxs)(`div`,{className:`pile`,"aria-label":z(`바닥 카드`,`Discard pile`),children:[e.pile.slice(-3,-1).map((e,t)=>(0,W.jsx)(`div`,{className:`under`,style:{transform:`rotate(${gn(e)}deg)`},children:(0,W.jsx)(mn,{c:e})},`${e}-${t}`)),_!==void 0&&(0,W.jsx)(vn,{style:{"--r":`${gn(_)/3}deg`},children:(0,W.jsx)(mn,{c:_})},e.moves.filter(e=>e<1e3).length)]}),(0,W.jsxs)(`div`,{className:`info`,children:[e.attack>0&&(0,W.jsxs)(bn,{"data-tone":`red`,children:[z(`공격`,`Attack`),` +`,e.attack]}),v!==null&&(0,W.jsx)(bn,{"data-red":v===1||v===2,children:z(`${L[v]} 만`,`${L[v]} only`)}),e.free&&e.attack===0&&(0,W.jsx)(bn,{children:z(`아무 카드나`,`Any card`)})]})]})]})}),(0,W.jsxs)(`div`,{className:`mine`,children:[(0,W.jsx)(`div`,{className:`hand`,"aria-label":z(`내 패`,`My hand`),children:a.map((t,n)=>{let r=o&&mt(e,t),i=n-(a.length-1)/2,s=Math.min(4,40/Math.max(1,a.length));return(0,W.jsx)(`button`,{className:`cardBtn`,style:{"--r":`${i*s}deg`,"--y":`${i*i*s/40}em`},"data-ok":r,disabled:!r,onClick:()=>g(t),"aria-label":un(t),children:(0,W.jsx)(mn,{c:t})},`${t}-${n}`)})}),(0,W.jsxs)(`div`,{className:`act`,children:[(0,W.jsx)(F,{$tone:e.attack>0?`red`:void 0,disabled:!o,onClick:()=>r(je),children:e.attack>0?z(`공격 받기 +${e.attack}`,`Take attack +${e.attack}`):z(`카드 받기`,`Draw card`)}),(0,W.jsx)(`small`,{children:z(`내 패 ${a.length}장`,`My hand: ${a.length} cards`)})]})]}),c!==null&&(0,W.jsxs)(Sn,{role:`dialog`,"aria-label":z(`바꿀 무늬`,`Choose suit`),children:[(0,W.jsx)(`span`,{children:z(`바꿀 무늬`,`Choose suit`)}),L.map((e,t)=>(0,W.jsx)(F,{"data-red":t===1||t===2,onClick:()=>{l(null),r(c|t+1<<6)},children:e},e)),(0,W.jsx)(F,{onClick:()=>l(null),children:z(`취소`,`Cancel`)})]}),u]})}var gn=e=>e*37%17-8,_n=r`
  0% { transform: translateY(-60%) scale(1.3) rotate(-14deg); opacity: 0.2; }
  60% { transform: translateY(4%) scale(0.96) rotate(var(--r, 0deg)); opacity: 1; }
  100% { transform: rotate(var(--r, 0deg)); }
`,vn=t.div`
  position: relative;
  animation: ${_n} 0.28s steps(6) both;
  @media (prefers-reduced-motion: reduce) {
    animation: none;
  }
`,yn=t.div`
  position: relative;
  display: flex;
  align-items: center;
  justify-content: center;
  width: 3.6em;
  height: 5.1em;
  flex: none;
  color: #1b3557;
  background: linear-gradient(160deg, #ffffff 0%, #e6f4fd 55%, #c9e5f7 100%);
  /* 도트 테두리 + 아래로 카드 두께 (얼음 옆면) + 바닥 그림자 */
  box-shadow:
    0 -2px 0 0 #6f9cc0,
    -2px 0 0 0 #6f9cc0,
    2px 0 0 0 #6f9cc0,
    0 2px 0 0 #6f9cc0,
    0 4px 0 0 #a9c8e0,
    -2px 4px 0 0 #6f9cc0,
    2px 4px 0 0 #6f9cc0,
    0 6px 0 0 #0a1c33,
    4px 10px 0 0 rgba(2, 8, 20, 0.35);
  &[data-red='true'] {
    color: #cf2f45;
  }
  b {
    font-size: 1.7em;
    font-weight: normal;
  }
  .corner {
    position: absolute;
    left: 0.3em;
    top: 0.25em;
    font-size: 0.72em;
    line-height: 1.05;
    text-align: center;
  }
  .corner.end {
    left: auto;
    top: auto;
    right: 0.3em;
    bottom: 0.25em;
    transform: rotate(180deg);
  }
  .name {
    position: absolute;
    bottom: 0.35em;
    font-size: 0.55em;
    letter-spacing: 0.05em;
  }
  &[data-joker] b {
    font-size: 2em;
  }
  &[data-joker='black'] {
    color: #1b3557;
  }
  &[data-joker='color'] {
    color: #cf2f45;
    background: linear-gradient(
      160deg,
      #ffffff 0%,
      #ffe3ea 35%,
      #e2f4ff 65%,
      #d8ffe9 100%
    );
  }
  &[data-back] {
    color: #bfe8ff;
    background:
      repeating-linear-gradient(
        45deg,
        rgba(191, 232, 255, 0.14) 0 3px,
        transparent 3px 9px
      ),
      repeating-linear-gradient(
        -45deg,
        rgba(191, 232, 255, 0.14) 0 3px,
        transparent 3px 9px
      ),
      #1b3a63;
    i {
      font-style: normal;
      font-size: 1.4em;
    }
  }
  &[data-small='true'] {
    width: 2.1em;
    height: 3em;
    font-size: 0.8em;
  }
`,bn=t.span`
  padding: 0.2em 0.55em;
  font-size: 0.85em;
  color: ${P.text};
  background: ${P.panel};
  ${R(P.line)}
  &[data-tone='red'] {
    color: #ffd6dc;
    background: #5a1a2a;
  }
  &[data-red='true'] {
    color: #ff8a9a;
  }
`,xn=t.div`
  position: relative;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 1.1em;
  width: min(100%, 44rem);
  padding: 0.6em 0 0.2em;

  /* 큰 글은 상대 패 쪽 (가운데 더미·바닥을 가리지 않게) */
  > [role='status'] {
    top: 6%;
  }
  small {
    font-size: 0.8em;
    color: ${P.sub};
  }
  .stage {
    width: 100%;
    perspective: 900px;
    perspective-origin: 50% 0%;
  }
  /* 얼음 탁자: 서리 무늬 + 눕힌 원근 + 앞면 두께 */
  .felt {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 1em;
    padding: 1.1em 1em 1.4em;
    transform: rotateX(28deg);
    transform-origin: 50% 100%;
    background:
      radial-gradient(
          circle at 20% 30%,
          rgba(255, 255, 255, 0.5) 0 1px,
          transparent 2px
        )
        0 0 / 23px 19px,
      radial-gradient(
          circle at 70% 60%,
          rgba(120, 170, 210, 0.35) 0 1px,
          transparent 2px
        )
        0 0 / 31px 27px,
      linear-gradient(180deg, #d3ecfa 0%, #bddff3 100%);
    box-shadow:
      0 -2px 0 0 #ffffff,
      -2px 0 0 0 #ffffff,
      2px 0 0 0 #a6d0ea,
      0 8px 0 0 #82b5d8,
      0 14px 0 0 #5585b0,
      0 18px 0 0 #43709a,
      0 30px 24px rgba(2, 8, 20, 0.6);
    small {
      color: #2f5f8a;
    }
  }
  .stack {
    /* 더미 두께: 아래로 겹겹이 */
    filter: drop-shadow(0 calc(var(--n) * 1px) 0 #9cc3df)
      drop-shadow(0 calc(var(--n) * 1px) 0 #0a1c33);
  }
  .pile {
    position: relative;
    display: grid;
    > * {
      grid-area: 1 / 1;
    }
    .under {
      opacity: 0.9;
    }
  }
  .opp {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 0.35em;
  }
  .fan {
    display: flex;
    min-height: 2.5em;
    > * + * {
      margin-left: -1.15em;
    }
  }
  .mid {
    display: flex;
    align-items: center;
    gap: 1.4em;
  }
  .deck {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 0.3em;
  }
  .empty {
    width: 3.6em;
    height: 5.1em;
    border: 2px dashed ${P.line};
  }
  .pile > div > div {
    font-size: 1.25em;
  }
  .info {
    display: flex;
    flex-direction: column;
    gap: 0.4em;
    min-width: 6em;
  }
  .mine {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 0.7em;
    width: 100%;
  }
  .hand {
    display: flex;
    flex-wrap: wrap;
    justify-content: center;
    gap: 0.35em 0;
    padding-top: 0.6em;
    > * + * {
      margin-left: -0.9em;
    }
  }
  .cardBtn {
    padding: 0;
    border: 0;
    background: none;
    font: inherit;
    cursor: default;
    transform-origin: 50% 120%;
    transform: translateY(var(--y, 0)) rotate(var(--r, 0deg));
    transition: transform 0.08s steps(2);
    &[data-ok='true'] {
      cursor: pointer;
      transform: translateY(calc(var(--y, 0em) - 0.55em)) rotate(var(--r, 0deg));
      filter: drop-shadow(0 0 3px #9fe0ff);
    }
    &[data-ok='true']:hover,
    &[data-ok='true']:focus-visible {
      transform: translateY(calc(var(--y, 0em) - 1em)) rotate(var(--r, 0deg))
        scale(1.06);
      outline: none;
      z-index: 2;
    }
    &:disabled {
      opacity: 1;
    }
    &[data-ok='false'] > div {
      filter: saturate(0.6) brightness(0.86);
    }
  }
  .act {
    display: flex;
    align-items: center;
    gap: 0.8em;
  }
`,Sn=t.div`
  position: absolute;
  left: 50%;
  top: 45%;
  transform: translate(-50%, -50%);
  z-index: 10;
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 10px 12px;
  background: ${P.panel};
  ${R(P.accent,`#040a16`)}
  span {
    margin-right: 4px;
    color: ${P.ice};
  }
  button {
    padding: 0 0.6em;
    font-size: 1.2em;
  }
  button[data-red='true'] {
    color: #ff8a9a;
  }
`;function Cn(e){return t=>{if(t<e[0][0]||t>e[e.length-1][0])return-1;for(let n=1;n<e.length;n++){let[r,i]=e[n];if(t<=r){let[a,o]=e[n-1];return o+(i-o)*(t-a)/Math.max(1e-6,r-a)}}return-1}}function K(e,t,n,r){let i=Math.hypot(e[0],e[2])-t(Math.min(r,Math.max(n,e[1]))),a=Math.max(n-e[1],e[1]-r);return a>0?Math.hypot(Math.max(i,0),a):i}var wn=(e,t,n)=>Math.hypot(e[0]-t[0],e[1]-t[1],e[2]-t[2])-n;function Tn(e,t,n){let r=[Math.abs(e[0]-t[0])-n[0],Math.abs(e[1]-t[1])-n[1],Math.abs(e[2]-t[2])-n[2]];return Math.hypot(Math.max(r[0],0),Math.max(r[1],0),Math.max(r[2],0))+Math.min(Math.max(r[0],r[1],r[2]),0)}function En(e,t,n){let r=1/0,i=!1;for(let a=0,o=n.length-1;a<n.length;o=a++){let[s,c]=n[a],[l,u]=n[o],d=s-l,f=c-u,p=Math.min(1,Math.max(0,((e-l)*d+(t-u)*f)/(d*d+f*f)));r=Math.min(r,Math.hypot(e-l-d*p,t-u-f*p)),c>t!=u>t&&e<(l-s)*(t-c)/(u-c)+s&&(i=!i)}return i?-r:r}var Dn=[[0,.44],[.07,.44],[.09,.39],[.12,.36],[.15,.38],[.19,.31]],On=Cn([[0,.37],[.06,.37],[.08,.32],[.11,.3],[.14,.32],[.18,.25],[.5,.12],[.53,.21],[.58,.21],[.61,.1],[.66,.1]]),kn=Cn([...Dn,[.24,.28],[.82,.24],[.86,.32],[1.12,.32]]),An=Cn([...Dn,[.26,.28],[.3,.27]]),jn=Cn([...Dn,[.24,.26],[.74,.14],[.79,.23],[.83,.23],[.87,.13],[.9,.13]]),Mn=Cn([...Dn,[.24,.27],[.9,.15],[.94,.25],[.98,.25],[1.02,.16],[1.1,.19],[1.32,.31]]),Nn=Cn([...Dn,[.24,.27],[.92,.15],[.96,.26],[1,.26],[1.04,.17],[1.14,.21],[1.34,.28],[1.4,.27],[1.43,.17]]),Pn=[[.28,.3],[.31,.55],[.31,.8],[.25,.98],[.16,1.12],[.15,1.35],[.05,1.22],[-.02,1.2],[-.14,1.14],[-.3,1],[-.42,.88],[-.47,.8],[-.45,.74],[-.36,.73],[-.41,.68],[-.32,.63],[-.16,.67],[-.06,.6],[-.12,.5],[-.25,.3]],Fn={p:{h:.98,sdf:e=>Math.min(K(e,On,0,.66),wn(e,[0,.8,0],.17))},r:{h:1.12,sdf(e){let t=K(e,kn,0,1.12);return t=Math.max(t,-K(e,()=>.22,1.04,1.3)),e[1]>.98&&(t=Math.max(t,-Math.min(Tn(e,[0,1.15,0],[.07,.17,.5]),Tn(e,[0,1.15,0],[.5,.17,.07])))),t}},n:{h:1.36,sdf(e){let t=Math.min(1,Math.max(0,(e[0]+.45)/.7)),n=.035*Math.exp(-((e[0]+.1)**2+(e[1]-.86)**2)/.012),r=.075+.07*t+n;e[1]>1.2&&(r*=.55);let i=Math.max(En(e[0],e[1],Pn),Math.abs(e[2])-r)-.03;return Math.min(K(e,An,0,.3),i)},mark(e){if(Math.abs(e[2])>.04&&Math.hypot(e[0]+.42,e[1]-.83)<.026)return!0;if(e[0]>.12&&e[1]>.5&&e[1]<1.1&&En(e[0],e[1],Pn)>-.06){let t=(e[1]-e[0]*.5)*8;return t-Math.floor(t)<.22}return!1}},b:{h:1.4,sdf(e){let t=K(e,e=>.19*Math.max(0,Math.sin(Math.PI*(e-.88)/.46))**.75,.88,1.32);return Math.min(K(e,jn,0,.9),t,wn(e,[0,1.36,0],.07))},mark:e=>e[2]>.04&&e[1]>.98&&e[1]<1.22&&Math.abs(e[0]*.9+(e[1]-1.1))<.05},q:{h:1.52,sdf(e){let t=K(e,Mn,0,1.32);if(e[1]>1.18){let n=Math.atan2(e[2],e[0])+Math.PI/6;Math.abs((n/(Math.PI/3)%1+1)%1-.5)*2>1-(e[1]-1.18)/.15&&(t=Math.max(t,.02))}for(let n=0;n<6;n++){let r=n*Math.PI/3-Math.PI/6;t=Math.min(t,wn(e,[Math.cos(r)*.28,1.36,Math.sin(r)*.28],.065))}return Math.min(t,wn(e,[0,1.28,0],.17),wn(e,[0,1.47,0],.07))}},k:{h:1.72,sdf(e){let t=Math.min(K(e,Nn,0,1.43),wn(e,[0,1.42,0],.13)),n=Math.min(Tn(e,[0,1.6,0],[.07,.13,.06]),Tn(e,[0,1.63,0],[.16,.055,.06]));return Math.min(t,n)}}},In=28*Math.PI/180,Ln=Math.sin(In),Rn=Math.cos(In),q=[0,-Ln,-Rn],zn=(()=>{let e=[-.55,.75,.45],t=Math.hypot(...e);return e.map(e=>e/t)})(),Bn=(()=>{let e=[zn[0]-q[0],zn[1]-q[1],zn[2]-q[2]],t=Math.hypot(...e);return e.map(e=>e/t)})(),Vn=[0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5].map(e=>(e+.5)/16),Hn={w:[`#2b4e6c`,`#4f7898`,`#7499b8`,`#9cbdd6`,`#c4dcee`,`#e6f2fb`,`#ffffff`,`#ffffff`],b:[`#02050b`,`#060e1b`,`#0c1a2f`,`#142946`,`#1d3b63`,`#2a5585`,`#3d77b3`,`#9fe6ff`]};function Un(e,t,n,r){let i=[t,n*Rn+2*Ln,-n*Ln+2*Rn],a=0;for(let t=0;t<90;t++){let t=[i[0]+q[0]*a,i[1]+q[1]*a,i[2]+q[2]*a];if(t[1]<-.02||a>4+r)return null;let n=e(t);if(n<.0015)return t;a+=Math.max(n*.8,.003)}return null}function Wn(e,t){let n=.004,r=[e([t[0]+n,t[1],t[2]])-e([t[0]-n,t[1],t[2]]),e([t[0],t[1]+n,t[2]])-e([t[0],t[1]-n,t[2]]),e([t[0],t[1],t[2]+n])-e([t[0],t[1],t[2]-n])],i=Math.hypot(...r)||1;return[r[0]/i,r[1]/i,r[2]/i]}var Gn=new Map;function Kn(e,t,n){let r=`${e}${t}${n}`,i=Gn.get(r);if(i)return i;let a=Fn[t],o=(n-2)/.92,s=Math.ceil((a.h*Rn+.9*Ln)*o)+3,c=document.createElement(`canvas`);c.width=n,c.height=s;let l=c.getContext(`2d`),u=l.createImageData(n,s),d=Hn[e].map(e=>[1,3,5].map(t=>parseInt(e.slice(t,t+2),16))),f=new Int8Array(n*s),p=new Float32Array(n*s).fill(1/0);for(let t=0;t<s;t++)for(let r=0;r<n;r++){let i=(r+.5-n/2)/o,c=(s-1.5-t)/o-.44*Ln,l=Un(a.sdf,i,c,a.h);if(!l)continue;let u=t*n+r;if(p[u]=l[0]*q[0]+l[1]*q[1]+l[2]*q[2],a.mark?.(l)){f[u]=-1;continue}let d=Wn(a.sdf,l),m=Math.max(0,d[0]*zn[0]+d[1]*zn[1]+d[2]*zn[2]),h=Math.max(0,d[0]*Bn[0]+d[1]*Bn[1]+d[2]*Bn[2])**28,g=(1-Math.abs(d[0]*q[0]+d[1]*q[1]+d[2]*q[2]))**3,_=.75+.25*Math.min(1,l[1]/.18),v=(.1+.9*m)*_+(e===`b`?g*.35:g*.08),y=Math.min(5.999,Math.max(0,v*5.6)),b=1+Math.floor(y),x=y-Math.floor(y);(Math.abs(x-.5)<.22&&x>Vn[t%4*4+r%4]&&b<6||x>=.72&&b<6)&&b++,h>.55&&(b=7),f[u]=b}let m=(e,t)=>e<0||t<0||e>=n||t>=s?0:f[t*n+e];for(let e=0;e<s;e++)for(let t=0;t<n;t++){let r=e*n+t,i=f[r];if(i===0)continue;let a=!m(t-1,e)||!m(t+1,e)||!m(t,e-1)||!m(t,e+1),o=!1;for(let[i,a]of[[1,0],[0,1]]){let c=(e+a)*n+t+i;t+i<n&&e+a<s&&f[c]!==0&&Math.abs(p[c]-p[r])>.09&&p[c]<p[r]&&(o=!0)}i===-1||a?i=0:o&&(i=Math.max(1,i-3));let c=r*4,l=d[i];u.data[c]=l[0],u.data[c+1]=l[1],u.data[c+2]=l[2],u.data[c+3]=255}return l.putImageData(u,0,0),Gn.set(r,c),c}var qn=8;function Jn(e){let t=e?20:15,n=e?4:12,r={x:4,y:10,w:176,h:t*8+16};return{cw:20,ch:t,x0:r.x+qn,y0:r.y+qn,top:r,depth:n,w:r.w+8,h:10+r.h+n+14}}var Yn=(e,t,n)=>n?(7-e)*8+(7-t):e*8+t,Xn=(e,t)=>{let n=e>>3,r=e&7;return t?{row:7-n,col:7-r}:{row:n,col:r}};function Zn(e,t,n,r){let i=Math.floor((t-e.x0)/e.cw),a=Math.floor((n-e.y0)/e.ch);return i<0||a<0||i>7||a>7?null:Yn(a,i,r)}var J=(e,t,n,r,i=1,a=1)=>{e.fillStyle=r,e.fillRect(Math.round(t),Math.round(n),i,a)},Qn={a:[`.#.`,`#.#`,`###`,`#.#`,`#.#`],b:[`##.`,`#.#`,`##.`,`#.#`,`##.`],c:[`.##`,`#..`,`#..`,`#..`,`.##`],d:[`##.`,`#.#`,`#.#`,`#.#`,`##.`],e:[`###`,`#..`,`##.`,`#..`,`###`],f:[`###`,`#..`,`##.`,`#..`,`#..`],g:[`.##`,`#..`,`#.#`,`#.#`,`.##`],h:[`#.#`,`#.#`,`###`,`#.#`,`#.#`],1:[`.#.`,`##.`,`.#.`,`.#.`,`###`],2:[`##.`,`..#`,`.#.`,`#..`,`###`],3:[`##.`,`..#`,`.#.`,`..#`,`##.`],4:[`#.#`,`#.#`,`###`,`..#`,`..#`],5:[`###`,`#..`,`##.`,`..#`,`##.`],6:[`.##`,`#..`,`###`,`#.#`,`###`],7:[`###`,`..#`,`.#.`,`.#.`,`.#.`],8:[`###`,`#.#`,`###`,`#.#`,`###`]};function $n(e,t,n,r,i){Qn[t]?.forEach((t,a)=>[...t].forEach((t,o)=>t===`#`&&J(e,n+o,r+a,i)))}var er=`#e2f3fc`,tr=`#9ccbe7`;function nr(e,t,n=!0){let r=document.createElement(`canvas`);r.width=e.w,r.height=e.h;let i=r.getContext(`2d`),a=lt(64),{x:o,y:s,w:c,h:l}=e.top;for(let t=0;t<4;t++)i.globalAlpha=.18+t*.08,J(i,o+4+t*2,s+l+e.depth+3+t,`#020810`,c-8-t*4,4-t);i.globalAlpha=1;for(let t=0;t<e.depth;t++)J(i,o,s+l+t,B.face[Math.min(B.face.length-1,Math.floor(t/e.depth*B.face.length))],c,1);for(let t=0;t<c;t+=3+Math.floor(a()*5))J(i,o+t,s+l+1+Math.floor(a()*3),`rgba(255,255,255,0.18)`,1,2+Math.floor(a()*Math.max(1,e.depth-3)));J(i,o,s+l,`#c4e4f6`,c,1);for(let t=3;t<c-3;t+=4+Math.floor(a()*7)){let n=2+Math.floor(a()*6);for(let r=0;r<n;r++)J(i,o+t,s+l+e.depth+r,r<n-1?B.icicleDark:B.icicle,r<n-2?2:1,1)}J(i,o,s,B.ice2,c,l);for(let e=0;e<c*l/10;e++){let e=a();J(i,o+Math.floor(a()*c),s+Math.floor(a()*l),e<.5?B.ice0:B.ice3)}J(i,o,s,`#ffffff`,c,1),J(i,o,s,`#ffffff`,1,l),J(i,o+c-1,s,B.ice3,1,l);for(let t=0;t<8;t++)for(let n=0;n<8;n++){let r=(t+n)%2==0,o=e.x0+n*e.cw,s=e.y0+t*e.ch;J(i,o,s,r?er:tr,e.cw,e.ch);for(let t=0;t<6;t++)J(i,o+Math.floor(a()*e.cw),s+Math.floor(a()*e.ch),r?`#f4fbff`:`#b4d9ef`);J(i,o,s+e.ch-1,r?`#cbe5f4`:`#89bcdb`,e.cw,1)}J(i,e.x0-1,e.y0-1,B.groove,e.cw*8+2,1),J(i,e.x0-1,e.y0+e.ch*8,B.grooveLight,e.cw*8+2,1),J(i,e.x0-1,e.y0-1,B.groove,1,e.ch*8+2),J(i,e.x0+e.cw*8,e.y0-1,B.grooveLight,1,e.ch*8+2);for(let r=0;r<8&&n;r++){let n=`abcdefgh`[t?7-r:r],a=String(t?r+1:8-r);$n(i,n,e.x0+r*e.cw+e.cw/2-1,e.y0+e.ch*8+2,B.groove),$n(i,a,o+2,e.y0+r*e.ch+Math.floor(e.ch/2)-2,B.groove)}let u=(e,t,n)=>{J(i,e,t,B.snow,n,2),J(i,e+1,t-1,B.snow,n-2,1),J(i,e,t+2,B.snowShade,n,1)};return u(o-1,s-1,9),u(o+c-8,s-1,9),r}function rr(e,t,n,r,i,a,o=0,s=`all`,c=!0,l=.45){let u=Kn(t,n,Math.max(8,Math.round(19*a))),d=u.width,f=u.height,p=Math.round(r-d/2),m=Math.round(i),h=m-f+1-Math.round(o);if(s!==`piece`){c&&(e.save(),e.globalAlpha=.11*Math.max(.3,1-o/(14*a)),e.translate(p,m+1+Math.round(o*.6)),e.scale(1,-.45),e.drawImage(u,0,-f),e.restore());let t=Math.max(.55,1-o/(26*a)),n=d*.44*t,i=Math.max(1,n*l);it(e,r+d*.08,m-i*.15,n,i,Math.max(.12,.32-o/(28*a)))}return s!==`under`&&e.drawImage(u,p,h),{left:p,top:h,w:d,h:f,sprite:u}}var ir=new Map,ar=(e,t)=>{let n=e+t,r=ir.get(n);return r||ir.set(n,r=Kn(e,t,18).toDataURL()),r},or=e=>ar(e,`k`),sr=(e,t)=>ar(e,t);function cr(){let e={x:6,y:12,w:232,h:248};return{cw:25,ch:24,x0:e.x+16,y0:e.y+16,top:e,depth:4,w:244,h:278}}var lr=(e,t,n)=>({x:e.x0+n*e.cw,y:e.y0+t*e.ch});function ur(e,t,n){let r=(e,t)=>lr(n,e,t);for(let t=0;t<10;t++){let n=r(t,0),i=r(t,8);e(n.x,n.y,i.x,i.y)}for(let t=0;t<9;t++){let n=r(0,t),i=r(9,t);e(n.x,n.y,i.x,i.y)}for(let[t,n]of[[0,2],[7,9]]){let i=r(t,3),a=r(n,5);e(i.x,i.y,a.x,a.y);let o=r(t,5),s=r(n,3);e(o.x,o.y,s.x,s.y)}let i=[[2,1],[2,7],[7,1],[7,7]];for(let e of[0,2,4,6,8])i.push([3,e],[6,e]);for(let[e,n]of i)for(let i of[-1,1])for(let a of[-1,1]){if(n===0&&i<0||n===8&&i>0)continue;let o=r(e,n);t(o.x,o.y,i,a)}}function dr(e,t){let n=pt(e,!1);if(!t)return n;let r=n.getContext(`2d`),i=(e,t,n,i=1,a=1)=>{r.fillStyle=n,r.fillRect(Math.round(e),Math.round(t),i,a)};return ur((e,t,n,r)=>{let a=Math.max(Math.abs(n-e),Math.abs(r-t));for(let o=0;o<=a;o++){let s=e+(n-e)*o/a,c=t+(r-t)*o/a;t===r&&i(s,c+1,B.grooveLight),i(s,c,B.groove)}},(e,t,n,r)=>{i(e+n*3,t+r*3,B.groove,1,1),i(e+n*3,t+r*4,B.groove,1,1),i(e+n*4,t+r*3,B.groove,1,1)},e),n}var fr={k:25,r:22,c:22,h:22,e:22,a:19,p:19},pr={k:21,r:19,c:19,h:19,e:19,a:17,p:17},mr={c:{k:`楚`,a:`士`,e:`象`,h:`馬`,r:`車`,c:`包`,p:`卒`},h:{k:`漢`,a:`士`,e:`象`,h:`馬`,r:`車`,c:`包`,p:`兵`}},hr=[`#22446a`,`#36608a`,`#5582ad`,`#79a6cb`,`#9fc6e2`,`#c4def0`,`#e2f0fa`,`#f7fcff`],gr=`#142b45`,_r={c:{text:`#1452a6`,band:`#4f8fd6`,bandDark:`#2d64a8`},h:{text:`#c0202f`,band:`#e0606e`,bandDark:`#a83442`}},vr=(()=>{let e=[-.5,.72,.3],t=Math.hypot(e[0],e[1],e[2]);return e.map(e=>e/t)})(),yr=[0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5],br=!1,xr=()=>br;function Sr(e){br||typeof document>`u`||document.fonts?.load(`12px Galmuri11`,`楚漢車包馬象士卒兵`).then(()=>{br=!0,Er.clear(),e()}).catch(()=>{})}var Cr=new Map;function wr(e,t){let n=`${e}${t}${br}`,r=Cr.get(n);if(r)return r;let i=document.createElement(`canvas`);i.width=16,i.height=16;let a=i.getContext(`2d`);a.font=`12px Galmuri11`,a.textBaseline=`top`,a.fillStyle=t,a.fillText(e,2,2);let o=a.getImageData(0,0,16,16),s=16,c=-1,l=16,u=-1;for(let e=0;e<16;e++)for(let t=0;t<16;t++){let n=(e*16+t)*4+3;o.data[n]=o.data[n]>=110?255:0,o.data[n]&&(s=Math.min(s,t),c=Math.max(c,t),l=Math.min(l,e),u=Math.max(u,e))}a.putImageData(o,0,0);let d=document.createElement(`canvas`);return c<0?d.width=d.height=1:(d.width=c-s+1,d.height=u-l+1,d.getContext(`2d`).drawImage(i,-s,-l)),Cr.set(n,d),d}function Tr(e,t){let n=document.createElement(`canvas`);n.width=e.width,n.height=e.height;let r=n.getContext(`2d`);return r.drawImage(e,0,0),r.globalCompositeOperation=`source-in`,r.fillStyle=t,r.fillRect(0,0,n.width,n.height),n}var Er=new Map,Dr=(e,t)=>Math.max(pr[e],Math.round(fr[e]*t))|1;function Or(e,t){let n=Math.abs(e),r=Math.abs(t),i=(n+r)/1.58;return i>=n&&i>=r?{r:i,n:[Math.sign(e)*Math.SQRT1_2,Math.sign(t)*Math.SQRT1_2]}:n>=r?{r:n,n:[Math.sign(e),0]}:{r,n:[0,Math.sign(t)]}}function kr(e,t,n){let r=Math.max(.76,Math.round(n*20)/20),i=`${e}${t}x${r}${br}`,a=Er.get(i);if(a)return a;let o=l(e),s=f(e),c=_r[o],u=Math.round(t*r),d=Math.sqrt(1-r*r),p=Math.max(3,Math.round(t*.42*d)),m=u+p,h=document.createElement(`canvas`);h.width=t,h.height=m;let g=h.getContext(`2d`),_=g.createImageData(t,m),v=(e,n,r)=>{let i=(n*t+e)*4;_.data[i]=parseInt(r.slice(1,3),16),_.data[i+1]=parseInt(r.slice(3,5),16),_.data[i+2]=parseInt(r.slice(5,7),16),_.data[i+3]=255},y=(e,t,n)=>{let r=Math.max(0,Math.min(.999,n))*(hr.length-1),i=Math.floor(r),a=yr[(t&3)*4+(e&3)]/16;return hr[Math.min(hr.length-1,i+ +(r-i>a))]},b=e=>.28+.72*Math.max(0,e[0]*vr[0]+e[1]*vr[1]+e[2]*vr[2]),x=(e,n)=>Or((e+.5-t/2)/(t/2),(n+.5-u/2)/(u/2)),S=[];for(let e=0;e<t;e++){S[e]=-1;for(let t=u-1;t>=0;t--)if(x(e,t).r<=1){S[e]=t;break}}let C=(e,n)=>e>=0&&e<t&&n>=0&&n<u&&x(e,n).r<=1,w=(e,n)=>e>=0&&e<t&&S[e]>=0&&n>S[e]&&n<=S[e]+p&&n<m,T=(e,t)=>C(e,t)||w(e,t),ee=2/(t/2),E=Math.round(p*.42);for(let e=0;e<m;e++)for(let n=0;n<t;n++){if(!T(n,e))continue;if(!T(n-1,e)||!T(n+1,e)||!T(n,e-1)||!T(n,e+1)){v(n,e,gr);continue}if(C(n,e)){let r=x(n,e);if(r.r>1-ee){let t=[r.n[0]*.75,.66,r.n[1]*.75];v(n,e,y(n,e,b(t)+.05))}else{let r=(n+.5-t/2)/(t/2),i=(e+.5-u/2)/(u/2);v(n,e,y(n,e,b([0,1,0])-.03-.06*(r+i)))}continue}let r=(n+.5-t/2)/(t/2),i=Math.abs(r)<=.5800000000000001?[0,0,1]:[Math.sign(r)*Math.SQRT1_2,0,Math.SQRT1_2],a=(e-S[n])/p;if(e-S[n]===E){v(n,e,b(i)>.5?c.band:c.bandDark);continue}let o=e-S[n]===1?.16:0;v(n,e,y(n,e,b(i)*(1-.38*a)+o))}g.putImageData(_,0,0),g.fillStyle=`#ffffff`;let D=Math.round(t*.26),O=Math.round(u*.16);C(D,O)&&g.fillRect(D,O,Math.max(2,Math.round(t*.12)),1);let te=wr(mr[o][s],c.text),k=Math.round((t-te.width)/2),ne=Math.round((u-te.height)/2);return g.drawImage(Tr(te,hr[7]),k+1,ne+1),g.drawImage(te,k,ne),Er.set(i,h),h}function Ar(e,t,n,r,i,a,o=0,s=`all`,c=!0,l=1){let u=Dr(f(t),i),d=kr(t,u,a),p=Math.round(n-u/2),m=Math.round(r+u*Math.max(.76,a)/2+1),h=m-d.height-Math.round(o);if(s!==`piece`&&l===1){c&&(e.save(),e.globalAlpha=.11*Math.max(.3,1-o/(12*i)),e.translate(p,m+Math.round(o*.6)),e.scale(1,-.5),e.drawImage(d,0,-d.height),e.restore());let t=Math.max(.55,1-o/(24*i)),r=u/2*.98*t;it(e,n+u*.08,m-u*a/2,r,Math.max(1,r*a),Math.max(.12,.32-o/(25*i)))}return s!==`under`&&(e.globalAlpha=l,e.drawImage(d,p,h),e.globalAlpha=1),{left:p,top:h,w:u,h:d.height,sprite:d}}var jr=new Map;function Mr(e){let t=e+br,n=jr.get(t);return n||(n=kr(e,Dr(f(e),.85),.9).toDataURL(),br&&jr.set(t,n)),n}var Nr=G(()=>U(()=>import(`./Board-Dpn14xrD.js`),__vite__mapDeps([2,1,3,4,5,6]),import.meta.url)),Pr=G(()=>U(()=>import(`./BattleBoard-DR9IrLyd.js`),__vite__mapDeps([7,1,3,4,5,6]),import.meta.url)),Fr=G(()=>U(()=>import(`./ChessBoard-gXOtCpIv.js`),__vite__mapDeps([8,1,3,4,6,5]),import.meta.url)),Ir=G(()=>U(()=>import(`./JanggiBoard-BO8TjmBL.js`),__vite__mapDeps([9,1,3,4,6,5]),import.meta.url)),Lr=G(()=>U(()=>import(`./OthelloBoard-DFPKNse7.js`),__vite__mapDeps([10,1,3,4,6,5]),import.meta.url)),Rr=G(()=>U(()=>import(`./BaseballBoard-CkW7pLRu.js`),__vite__mapDeps([11,1,3,4,6]),import.meta.url)),zr=()=>[Nr,Pr,Fr,Ir,Lr,Rr].forEach(e=>e.preload()),Br={omok:`Gomoku`,othello:`Othello`,chess:`Chess`,janggi:`Janggi`,onecard:`One Card`,battle:`Battleship`,baseball:`Baseball`},Y=e=>e===`tetris`?z(`테트리스`,`Tetris`):z(ot[e].name,Br[e]),Vr={흑:`Black`,백:`White`,초:`Cho`,한:`Han`,선공:`1st`,후공:`2nd`,홈:`Home`,원정:`Away`},X=(e,t)=>{let n=ot[e].sides[t];return z(n,Vr[n]??n)},Hr=[`omok`,`othello`,`chess`,`janggi`,`onecard`,`battle`,`baseball`],Ur=[...Hr,`tetris`],Wr={easy:`쉬움`,normal:`보통`,hard:`어려움`},Gr={easy:`Easy`,normal:`Normal`,hard:`Hard`},Kr=e=>z(Wr[e],Gr[e]),qr=(e,t)=>e>t?e-t:void 0,Jr={p:1,n:3,b:3,r:5,q:9,k:0},Yr=e=>Ke(e===0?`black`:`white`),Xr=e=>{let t=x(e,`black`),n=x(e,`white`);return z(`흑 ${t} : 백 ${n}`,`Black ${t} : White ${n}`)},Zr={omok:{icon:Yr,Board:({game:e,playable:t,flat:n,onMove:r})=>(0,W.jsx)(Nr,{game:e,playable:t,onPlace:r,flat:n}),views3d:!0,hotSeat:!0,note:()=>``,reason:e=>e.result===`draw`?z(`판이 가득 찼어요`,`Board is full`):z(`다섯 줄 완성`,`Five in a row`),cpuDelay:()=>380+Math.random()*320},othello:{icon:Yr,Board:({game:e,playable:t,flat:n,onMove:r})=>(0,W.jsx)(Lr,{game:e,playable:t,onMove:r,flat:n}),views3d:!0,hotSeat:!0,note:e=>` · ${Xr(e)}`,reason:e=>Xr(e),cpuDelay:()=>300},chess:{icon:e=>or(e===0?`w`:`b`),Board:({game:e,playable:t,me:n,hotSeat:r,flat:i,onMove:a})=>(0,W.jsx)(Fr,{game:e,playable:t,me:r?e.turn:n===0?`w`:`b`,onMove:a,flat:i,flip:!r&&n===1}),views3d:!0,hotSeat:!0,note:e=>!e.result&&re(e)?z(` · 체크!`,` · Check!`):``,reason:e=>bt(e.reason??``),took:(e,t)=>{let n=le(e),r=t===0?n.b:n.w,i=t===0?n.w:n.b,a=e=>e.reduce((e,t)=>e+Jr[t],0);return{took:r.map(e=>sr(t===0?`b`:`w`,e)),lead:qr(a(r),a(i))}},cpuDelay:()=>300},janggi:{icon:e=>Mr(e===0?`K`:`k`),Board:({game:e,playable:t,me:n,hotSeat:r,flat:i,onMove:a})=>(0,W.jsx)(Ir,{game:e,playable:t,me:r?e.turn:n===0?`c`:`h`,onMove:a,flat:i,flip:!r&&n===1}),views3d:!0,hotSeat:!0,note:e=>{let t=e;return et(t)?z(` · 상차림`,` · Setup`):!t.result&&ge(t)?z(` · 장군!`,` · Check!`):``},reason:e=>{let t=e,n=bt(t.reason??``);return t.score?z(`${n} · 초 ${t.score[0]} : 한 ${t.score[1]}`,`${n} · Cho ${t.score[0]} : Han ${t.score[1]}`):n},took:(e,t)=>{let n=St(e),r=t===0?n.h:n.c,i=t===0?n.c:n.h,a=e=>e.reduce((e,t)=>e+Ne[t],0);return{took:r.map(e=>Mr(t===0?e:e.toUpperCase())),lead:qr(a(r),a(i))}},cpuDelay:()=>300,extra:{label:`한수쉼`,move:ut}},onecard:{icon:pn,Board:({game:e,playable:t,me:n,onMove:r})=>(0,W.jsx)(hn,{game:e,playable:t,me:n,onMove:r}),views3d:!1,hotSeat:!1,note:()=>``,reason:e=>bt(e.reason??``),cpuDelay:()=>450},battle:{icon:pn,Board:({game:e,playable:t,me:n,onMove:r})=>(0,W.jsx)(Pr,{game:e,playable:t,me:n,onMove:r}),views3d:!1,hotSeat:!1,note:e=>w(e)?z(` · 배 놓기`,` · Placing ships`):``,reason:()=>z(`배를 모두 가라앉혔어요`,`All ships sunk`),cpuDelay:()=>420},baseball:{icon:pn,Board:({game:e,playable:t,me:n,onMove:r})=>(0,W.jsx)(Rr,{game:e,playable:t,me:n,onMove:r}),views3d:!1,hotSeat:!1,note:e=>{let t=e;return t.result===null?z(` · ${t.inning+1}회 ${t.half===0?`초`:`말`} · ${t.outs}아웃`,` · ${t.half===0?`Top`:`Bot`} ${t.inning+1} · ${t.outs} out`):``},reason:e=>{let t=e;return z(`${bt(t.reason??``)} · 원정 ${t.runs[1]} : 홈 ${t.runs[0]}`,`${bt(t.reason??``)} · Away ${t.runs[1]} : Home ${t.runs[0]}`)},cpuDelay:e=>e.pending===null?2200+Math.random()*2800:550}},Qr=[],$r=!1;function ei(e){e.key===`Escape`&&Qr.length&&(e.preventDefault(),Qr[Qr.length-1].current())}function ti(e,t=!0){let n=(0,H.useRef)(e);n.current=e;let r=(0,H.useRef)(null);(0,H.useLayoutEffect)(()=>{t&&(r.current=document.activeElement)},[t]),(0,H.useEffect)(()=>{if(!t)return;$r||=(addEventListener(`keydown`,ei),!0),Qr.push(n);let e=r.current;return()=>{let t=Qr.lastIndexOf(n);t>=0&&Qr.splice(t,1);let r=document.activeElement;e?.isConnected&&e!==document.body&&(!r||r===document.body)&&e.focus({preventScroll:!0})}},[t])}function ni(){let[e,t]=(0,H.useState)(null),n=(0,H.useRef)(null),r=(0,H.useCallback)((e,n=z(`확인`,`OK`),r=!1)=>new Promise(i=>t({text:e,ok:n,danger:r,done:i})),[]),i=n=>{e?.done(n),t(null)};return(0,H.useEffect)(()=>{e&&n.current?.focus()},[e]),ti(()=>{e?.done(!1),t(null)},!!e),[e?(0,W.jsx)(ri,{onClick:()=>i(!1),children:(0,W.jsxs)(`div`,{className:`card`,role:`alertdialog`,"aria-modal":`true`,"aria-label":e.text,onClick:e=>e.stopPropagation(),children:[(0,W.jsx)(`p`,{children:e.text}),(0,W.jsxs)(`div`,{className:`row`,children:[(0,W.jsx)(F,{onClick:()=>i(!1),children:z(`취소`,`Cancel`)}),(0,W.jsx)(F,{ref:n,$tone:e.danger?`red`:`ice`,onClick:()=>i(!0),children:e.ok})]})]})}):null,r]}var ri=t.div`
  ${ht}

  .card {
    display: flex;
    flex-direction: column;
    gap: 1em;
    min-width: min(18rem, 100%);
    padding: 1.3em 1.2em 1em;
    text-align: center;
    ${Xe}
  }
  p {
    margin: 0;
    font-size: 1.05em;
    color: ${P.text};
  }
  .row {
    display: flex;
    justify-content: center;
    gap: 0.6em;
    > * {
      flex: 1;
    }
  }
`,ii=40,ai=30,oi=new Map;function si(){let e=document.createElement(`canvas`);e.width=ii,e.height=ai;let t=e.getContext(`2d`);return t.imageSmoothingEnabled=!1,[e,t]}function ci(e,t,n,r){if(e.fillStyle=`#0a1c33`,e.fillRect(t-1,n-1,15,21),e.fillStyle=r?`#eaf6fd`:`#1b3a63`,e.fillRect(t,n,13,19),e.fillStyle=r?`#c9e5f7`:`#2c5486`,e.fillRect(t,n+16,13,3),r){e.fillStyle=`#cf2f45`;for(let[r,i,a]of[[3,6,3],[7,6,3],[3,7,7],[4,8,5],[5,9,3],[6,10,1]])e.fillRect(t+r,n+i,a,1);e.fillRect(t+2,n+2,1,2)}else{e.fillStyle=`#bfe8ff`;for(let[r,i]of[[6,5],[4,8],[8,8],[6,8],[6,11]])e.fillRect(t+r,n+i,1,1)}}function li(e,t){let n=`${e}${e===`janggi`?t:``}`,r=oi.get(n);if(r)return r;let[i,a]=si();if(e===`omok`)a.drawImage(Fe(`black`,17,.62),3,9),a.drawImage(Fe(`white`,17,.62),19,5);else if(e===`othello`){let e=Fe(`black`,13,.7),t=Fe(`white`,13,.7);a.drawImage(t,7,4),a.drawImage(e,20,4),a.drawImage(e,7,15),a.drawImage(t,20,15)}else if(e===`tetris`){let e=(e,t,n)=>{a.fillStyle=n[2],a.fillRect(e,t,6,6),a.fillStyle=n[0],a.fillRect(e,t,5,5),a.fillStyle=n[1],a.fillRect(e,t,5,1),a.fillRect(e,t,1,5)},t=[`#b08ef0`,`#e0d0ff`,`#6e4cb8`],n=[`#f0a86e`,`#ffdcc0`,`#b86a2e`],r=[`#5fd0f0`,`#bff0ff`,`#2a8ab8`],i=[`#6ee0a8`,`#c8ffe2`,`#2e9a6a`];for(let[n,r]of[[8,22],[14,22],[20,22],[14,16]])e(n,r,t);for(let[t,r]of[[26,22],[26,16],[26,10],[32,22]])e(t,r,n);for(let[t,n]of[[2,22],[2,16],[2,10],[2,4]])e(t,n,r);for(let[t,n]of[[14,4],[20,4],[8,10],[14,10]])e(t,n,i)}else if(e===`baseball`){let[e,t,n,r]=[3,27,36,4],i=Math.hypot(n-e,r-t),[o,s]=[(n-e)/i,(r-t)/i],c=e=>e<.05?2.4:e<.36?1.1:e<.66?1.1+(e-.36)/.3*1.5:e<.96?2.6+(e-.66)/.3*.5:3.1*Math.sqrt(Math.max(0,1-((e-.96)/.04)**2)),l=(n,r)=>{let a=n+.5-e,l=r+.5-t,u=(a*o+l*s)/i,d=a*-s+l*o;if(u<-.03||u>1)return null;let f=c(Math.max(0,u));return Math.abs(d)<=f?[u,d,f]:null};for(let e=0;e<30;e++)for(let t=0;t<40;t++){let n=l(t,e),r=!n&&[[1,0],[-1,0],[0,1],[0,-1]].some(([n,r])=>l(t+n,e+r));if(!n&&!r)continue;let o=`#0b2440`;if(n){let[e,t,r]=n,a=t<-r*.3;o=e<.05?a?`#6a7080`:`#2e3240`:e<.32?Math.floor(e*i)%3==0?`#16182a`:a?`#5a6074`:`#363a48`:a?e>.55?`#f6d8a8`:`#e2b882`:t>r*.4?`#8a5a30`:e>.55?`#d4a268`:`#c08c56`}a.fillStyle=o,a.fillRect(t,e,1,1)}a.fillStyle=`#fff4dc`,a.fillRect(27,10,1,1),a.fillRect(29,8,2,1),a.fillStyle=`#0b2440`,a.beginPath(),a.arc(31,22,6.5,0,Math.PI*2),a.fill(),a.fillStyle=`#f4fbff`,a.beginPath(),a.arc(31,22,5.5,0,Math.PI*2),a.fill(),a.fillStyle=`#c8dcec`,a.fillRect(33,24,2,2),a.fillRect(35,22,1,2),a.fillStyle=`#e04050`;for(let[e,t]of[[27,19],[28,21],[28,23],[27,25],[34,19],[33,21],[33,23],[34,25]])a.fillRect(e,t,1,1)}else if(e===`battle`){for(let e=0;e<4;e++)for(let t=0;t<6;t++)a.fillStyle=`#18406b`,a.fillRect(3+t*6,4+e*6,5,5);for(let e=1;e<5;e++)a.fillStyle=`#e8f4fc`,a.fillRect(3+e*6,10,5,5),a.fillStyle=`#9cc3df`,a.fillRect(3+e*6,14,5,1);a.fillStyle=`#c8323c`,a.fillRect(21,10,5,5),a.fillStyle=`#ffe0e4`,a.fillRect(23,12,1,1),a.fillStyle=`#ffffff`,a.fillRect(29,24,1,1)}else if(e===`chess`){let e=Kn(`b`,`q`,16),t=Kn(`w`,`k`,18);a.drawImage(e,22,ai-e.height-1),a.drawImage(t,4,ai-t.height)}else if(e===`janggi`){let e=kr(`k`,17,.8),t=kr(`K`,19,.8);a.drawImage(e,21,2),a.drawImage(t,2,ai-t.height)}else ci(a,6,5,!1),ci(a,20,8,!0);let o=i.toDataURL();return(e!==`janggi`||t)&&oi.set(n,o),o}var ui={close:[`#.......#`,`##.....##`,`.##...##.`,`..##.##..`,`...###...`,`..##.##..`,`.##...##.`,`##.....##`,`#.......#`],cube:[`...###...`,`.##...##.`,`#.......#`,`###...###`,`#..###..#`,`#...#...#`,`#...#...#`,`.##.#.##.`,`...###...`],flat:[`#########`,`#...#...#`,`#...#...#`,`#...#...#`,`#########`,`#...#...#`,`#...#...#`,`#...#...#`,`#########`],chat:[`.#######.`,`#.......#`,`#.#.#.#.#`,`#.......#`,`.######.#`,`......#.#`,`.......##`,`........#`,`.........`],send:[`#........`,`###......`,`#.###....`,`#...###..`,`#.....###`,`#...###..`,`#.###....`,`###......`,`#........`]};function di({name:e,size:t=`1.1em`}){let n=ui[e];return(0,W.jsx)(`svg`,{viewBox:`0 0 9 9`,width:t,height:t,shapeRendering:`crispEdges`,"aria-hidden":`true`,fill:`currentColor`,children:n.flatMap((e,t)=>[...e].map((e,n)=>e===`#`?(0,W.jsx)(`rect`,{x:n,y:t,width:1,height:1},`${n}-${t}`):null))})}function fi({icon:e,label:t,onClick:n,className:r,children:i,ref:a}){return(0,W.jsxs)(pi,{ref:a,className:r,onClick:n,"aria-label":t,title:t,children:[(0,W.jsx)(di,{name:e}),i]})}var pi=t(F)`
  min-width: 2.6em;
  padding: 0 0.6em;
`,mi=new Map,hi=(e,t)=>{let n=mi.get(e+t);return n||mi.set(e+t,n=Kn(e,t,28).toDataURL()),n},gi=(e,t)=>({icons:()=>[hi(`w`,e),hi(`b`,e)],text:t}),_i=(e,t)=>({icons:()=>[Mr(e.toUpperCase()),Mr(e)],text:t}),vi=e=>{let t=Y(e);switch(e){case`omok`:return{title:t,items:[z(`흑이 먼저, 번갈아 한 수씩 교차점에 돌을 둬요.`,`Black goes first; players take turns placing a stone on an intersection.`),z(`가로·세로·대각선으로 내 돌 다섯 개를 잇달아 놓으면 이겨요.`,`Get five of your stones in a row — horizontally, vertically or diagonally — to win.`),z(`여섯 개 이상 이어져도 이겨요 (금수 없는 자유 규칙).`,`Six or more in a row also wins (free-style, no forbidden moves).`),z(`판이 다 차도 다섯이 없으면 비겨요.`,`If the board fills up with no five in a row, it is a draw.`)]};case`chess`:return{title:t,items:[z(`백이 먼저, 번갈아 기물 하나씩 움직여요.`,`White goes first; players take turns moving one piece.`),gi(`k`,z(`킹: 모든 방향으로 한 칸.`,`King: one square in any direction.`)),gi(`q`,z(`퀸: 가로·세로·대각선으로 막힘 없이 몇 칸이든.`,`Queen: any number of squares straight or diagonally, if unblocked.`)),gi(`r`,z(`룩: 가로·세로로 몇 칸이든.`,`Rook: any number of squares horizontally or vertically.`)),gi(`b`,z(`비숍: 대각선으로 몇 칸이든.`,`Bishop: any number of squares diagonally.`)),gi(`n`,z(`나이트: L자 (두 칸 + 옆 한 칸), 다른 말을 넘어가요.`,`Knight: an L-shape (two squares + one sideways); jumps over pieces.`)),gi(`p`,z(`폰: 앞으로 한 칸 (처음엔 두 칸까지), 잡을 때는 대각선 앞으로. 끝 줄에 닿으면 승진.`,`Pawn: one square forward (two on its first move), captures diagonally forward. Promotes on reaching the last rank.`)),z(`캐슬링·앙파상도 돼요.`,`Castling and en passant are allowed.`),z(`킹이 잡힐 상황 (체크)에서 피할 수 없으면 체크메이트로 져요.`,`If your king is in check and cannot escape, it is checkmate and you lose.`),z(`스테일메이트 · 50수 · 같은 판 세 번 · 기물 부족이면 비겨요.`,`Stalemate, the 50-move rule, threefold repetition or insufficient material is a draw.`)]};case`othello`:return{title:t,items:[z(`흑이 먼저, 번갈아 한 칸씩 돌을 둬요. 가운데 네 돌에서 시작해요.`,`Black goes first; players take turns placing one disc. The game starts with four discs in the center.`),z(`상대 돌을 내 돌 사이에 (가로·세로·대각선) 끼우게 두면, 끼인 돌이 모두 내 돌로 뒤집혀요.`,`Trap opponent discs between yours (in any line) and all trapped discs flip to your color.`),z(`뒤집을 수 있는 칸에만 둘 수 있어요 (판에 작은 점으로 보여요).`,`You may only play where you flip something (shown as small dots on the board).`),z(`둘 곳이 없으면 저절로 차례가 넘어가요.`,`If you have no legal move, your turn passes automatically.`),z(`둘 다 둘 곳이 없으면 끝, 돌이 많은 쪽이 이겨요. 귀퉁이를 잡으면 절대 뒤집히지 않아요.`,`When neither side can move, the game ends and the one with more discs wins. Corner discs can never be flipped.`)]};case`tetris`:return{title:t,items:[z(`떨어지는 블록을 돌리고 옮겨 가로줄을 꽉 채우면 그 줄이 사라져요. 블록이 위까지 쌓이면 끝.`,`Move and rotate falling blocks to fill rows; full rows clear. The game ends when blocks reach the top.`),z(`점수: 1·2·3·4줄 한 번에 100·300·500·800 × 레벨, 잇달아 지우면 보너스, 내리면 칸마다 1~2점.`,`Score: 1/2/3/4 lines = 100/300/500/800 × level, combo bonus, 1–2 points per cell dropped.`),z(`10줄마다 레벨이 오르고 더 빨리 떨어져요.`,`Every 10 lines the level rises and blocks fall faster.`),z(`보관: 지금 블록을 넣어 두고 꺼내 써요 (블록이 놓일 때까지 한 번). 오른쪽에 다음 블록 3개.`,`Hold: stash the current block and swap later (once per block). The next 3 blocks are shown on the right.`),z(`키보드: ←→ 이동, ↓ 천천히, Space 바로 떨어뜨리기, ↑·X 회전, Z 반대 회전, C·Shift 보관, P·Esc 멈춤.`,`Keyboard: ←→ move, ↓ soft drop, Space hard drop, ↑/X rotate, Z rotate back, C/Shift hold, P/Esc pause.`),z(`휴대폰: 판을 좌우로 밀어 이동, 톡 치면 회전, 아래로 빠르게 쓸면 바로 떨어뜨리기, 아래 단추로도 돼요.`,`Phone: swipe left/right to move, tap to rotate, flick down to hard drop, or use the buttons below.`)]};case`baseball`:return{title:t,items:[z(`투수와 타자의 승부만 하는 1회 야구예요 (수비·주루 없음). 홈이 먼저 던지고, 원정이 먼저 쳐요.`,`Pitcher vs batter only, one inning (no fielding or running). Home pitches first, Away bats first.`),z(`투수: 구종 (직구 · 커브 · 슬라이더)과 코스 (5×5 칸: 가운데 존 9칸 + 둘레 볼 16칸)를 골라 던져요. 2분 안에 안 던지면 볼 하나 (피치 클락).`,`Pitcher: pick a pitch (Fastball · Curve · Slider) and a location (5×5: 9 zone cells + 16 ball cells around). No pitch within 2 minutes = a ball (pitch clock).`),z(`직구는 빠르고 곧게, 커브는 느리게 떠올랐다 떨어지고, 슬라이더는 늦게 옆으로 휘어요.`,`Fastballs are quick and straight, curves float then drop, sliders break sideways late.`),z(`타자: 공이 존에 닿는 순간 위·가운데·아래 중 노릴 높이를 눌러 쳐요. 안 누르면 지켜봐요.`,`Batter: tap high, middle or low as the ball reaches the zone. Do nothing to take the pitch.`),z(`타이밍과 높이가 잘 맞을수록 장타·홈런, 빗나가면 파울·아웃·헛스윙. 볼을 치면 잘 맞기 어려워요.`,`Better timing and height means extra bases and homers; off means fouls, outs or whiffs. Swinging at balls is weaker.`),z(`안 친 공: 존 안은 스트라이크, 밖은 볼. 4볼 볼넷, 3스트라이크 삼진, 2스트라이크 뒤 파울은 그대로.`,`Taken pitches: in the zone is a strike, outside a ball. 4 balls walk, 3 strikes out, fouls with 2 strikes do nothing.`),z(`안타 종류만큼 주자가 진루해요. 3아웃이면 공수 교대, 한 공격 10점이면 그 공격은 끝 (콜드).`,`Runners advance by the hit. 3 outs switch sides; 10 runs in a half ends it (mercy rule).`),z(`1회 말에 홈이 앞서면 바로 끝 (끝내기). 같으면 3회까지 연장, 그래도 같으면 무승부.`,`Home wins as soon as it leads in the bottom (walk-off). Ties go to extras up to 3 innings, then a draw.`)]};case`battle`:return{title:t,items:[z(`10×10 바다에 배 다섯 척 (5·4·3·3·2칸)을 놓아요. [다시 섞기]로 마음에 드는 배치를 고른 뒤 확정해요.`,`Place five ships (5, 4, 3, 3, 2 cells) on a 10×10 sea. Use [Shuffle] until you like the layout, then confirm.`),z(`번갈아 상대 바다의 한 칸을 쏴요. 맞으면 붉은 얼음, 빗나가면 눈송이가 남아요.`,`Take turns firing at one cell of the enemy sea. A hit leaves red ice; a miss leaves a snowflake.`),z(`배의 모든 칸이 맞으면 가라앉아요 (격침). 배끼리는 서로 닿지 않게 놓여요.`,`A ship sinks when every cell is hit. Ships never touch each other.`),z(`상대 배를 먼저 모두 가라앉히면 이겨요.`,`Sink all enemy ships first to win.`),z(`온라인에서는 배치를 두 쪽이 같이 알아야 해서, 마음먹으면 상대 배치를 볼 수 있어요 (친구끼리 즐기는 용).`,`Online, both sides must share the layouts, so a determined player could peek at yours (meant for playing with friends).`)]};case`onecard`:return{title:t,items:[z(`카드 54장 (조커 2장 포함), 7장씩 나누고 한 장을 뒤집어 시작해요.`,`54 cards (2 jokers). Each player gets 7, and one card is turned up to start.`),z(`바닥 카드와 무늬나 숫자가 같은 카드를 내요. 조커는 언제나 낼 수 있어요.`,`Play a card matching the top card in suit or rank. Jokers can be played anytime.`),z(`낼 카드가 없거나 내기 싫으면 [카드 받기]로 한 장 받고 차례가 넘어가요.`,`If you can't or don't want to play, [Draw card] and your turn ends.`),z(`공격: 2 = +2, A = +3 (♠A = +5), 흑백 조커 = +5, 컬러 조커 = +7. 공격을 받으면 공격 카드로 맞받거나 쌓인 만큼 받아요.`,`Attacks: 2 = +2, A = +3 (♠A = +5), black joker = +5, color joker = +7. When attacked, counter with an attack card or draw the stacked total.`),z(`7: 무늬 바꾸기 · J·Q·K: 한 번 더 내기 · 조커 다음에는 아무 카드나.`,`7: change suit · J/Q/K: play again · after a joker, any card.`),z(`먼저 다 내면 이겨요. 20장을 넘게 들면 파산으로 져요.`,`Empty your hand first to win. Holding more than 20 cards means bust and you lose.`),z(`온라인에서는 섞은 순서를 두 쪽이 같이 알아야 해서, 마음먹으면 상대 패를 볼 수 있어요 (친구끼리 즐기는 용).`,`Online, both sides must share the shuffle order, so a determined player could peek at your hand (meant for playing with friends).`)]};case`janggi`:return{title:t,items:[z(`처음에 초 → 한 순서로 상차림 (마·상 자리)을 골라요. 그다음 초가 먼저 둬요.`,`First Cho, then Han picks a setup (Horse/Elephant positions). Then Cho moves first.`),_i(`k`,z(`궁 (楚·漢): 궁성 안에서 줄을 따라 한 칸 (궁성 대각선 포함).`,`General (楚·漢): one step along the lines inside the palace (palace diagonals included).`)),_i(`a`,z(`사 (士): 궁과 같이 궁성 안에서 한 칸.`,`Guard (士): one step inside the palace, like the General.`)),_i(`r`,z(`차 (車): 가로·세로로 막힘 없이 몇 칸이든, 궁성 안에서는 대각선 줄로도.`,`Chariot (車): any distance straight if unblocked; also along diagonals in the palace.`)),_i(`c`,z(`포 (包): 꼭 하나를 넘어서 움직여요. 포는 넘지도 잡지도 못해요.`,`Cannon (包): must jump exactly one piece to move. It cannot jump over or capture a Cannon.`)),_i(`h`,z(`마 (馬): 한 칸 곧게 + 한 칸 대각선. 가는 길 (멱)이 막히면 못 가요.`,`Horse (馬): one step straight + one diagonal. Blocked if the path is occupied.`)),_i(`e`,z(`상 (象): 한 칸 곧게 + 두 칸 대각선. 멱 두 곳 중 하나라도 막히면 못 가요.`,`Elephant (象): one step straight + two diagonal. Blocked if either point on the path is occupied.`)),_i(`p`,z(`졸·병 (卒·兵): 앞이나 옆으로 한 칸 (뒤로는 못 감), 상대 궁성 안에서는 대각선 앞으로도.`,`Soldier (卒·兵): one step forward or sideways (never back); also diagonally forward inside the enemy palace.`)),z(`장군을 피할 수 없으면 외통으로 져요. 장군이 아닐 때는 한수쉼을 할 수 있어요.`,`If you can't escape check, it's checkmate and you lose. When not in check, you may pass.`),z(`두 궁이 사이에 아무것도 없이 마주 보면 (빅장) 비겨요.`,`If the two Generals face each other with nothing between (bikjang), it is a draw.`),z(`같은 판 세 번 · 200수 · 둘 다 잇달아 쉼이면 남은 기물 점수로 가려요 (차 13 · 포 7 · 마 5 · 상 3 · 사 3 · 졸 2, 한은 덤 1.5).`,`Threefold repetition, 200 moves or both passing in a row is decided by remaining material (Chariot 13 · Cannon 7 · Horse 5 · Elephant 3 · Guard 3 · Soldier 2; Han gets +1.5).`)]}}};function yi({kind:e,onClose:t}){let n=(0,H.useRef)(null),r=(0,H.useRef)(t);r.current=t,(0,H.useEffect)(()=>n.current?.focus(),[]),ti(()=>r.current());let[,i]=(0,H.useState)(0);(0,H.useEffect)(()=>Sr(()=>i(e=>e+1)),[]);let a=vi(e);return(0,W.jsx)(bi,{onClick:t,children:(0,W.jsxs)(`div`,{className:`card`,role:`dialog`,"aria-modal":`true`,"aria-label":z(`${a.title} 규칙`,`${a.title} rules`),onClick:e=>e.stopPropagation(),children:[(0,W.jsxs)(`header`,{children:[(0,W.jsx)(`h2`,{children:z(`${a.title} 규칙`,`${a.title} rules`)}),(0,W.jsx)(fi,{ref:n,icon:`close`,label:z(`닫기`,`Close`),onClick:t})]}),(0,W.jsx)(`ul`,{children:a.items.map(e=>typeof e==`string`?(0,W.jsx)(`li`,{children:e},e):(0,W.jsxs)(`li`,{className:`piece`,children:[(0,W.jsx)(`span`,{className:`icons`,children:e.icons().map((e,t)=>(0,W.jsx)(`img`,{src:e,alt:``},t))}),(0,W.jsx)(`span`,{children:e.text})]},e.text))})]})})}var bi=t.div`
  ${ht}

  .card {
    display: flex;
    flex-direction: column;
    gap: 0.8em;
    width: min(30rem, 100%);
    max-height: 85vh;
    overflow-y: auto;
    padding: 1.1em 1.2em 1em;
    ${Xe}
  }
  h2 {
    margin: 0;
    font-size: 1.1em;
    color: ${P.ice};
  }
  li.piece {
    display: flex;
    align-items: center;
    gap: 0.6em;
    list-style: none;
    margin-left: -1.1em;
  }
  .icons {
    display: flex;
    flex: none;
    gap: 2px;
    min-width: 4.4em;
    img {
      height: 1.9em;
      width: auto;
      image-rendering: pixelated;
    }
  }
  ul {
    margin: 0;
    padding-left: 1.1em;
    display: flex;
    flex-direction: column;
    gap: 0.45em;
    font-size: 0.88em;
    line-height: 1.55;
    color: ${P.text};
    @media (min-width: 700px) {
      font-size: 0.95em;
    }
  }
  header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 0.6em;
    > button {
      margin: 0;
    }
  }
`,xi=`ice-board/music`,Si=`ice-board/musicVol`,Ci=e=>{try{return localStorage.getItem(e)}catch{return null}},wi=(e,t)=>{try{localStorage.setItem(e,t)}catch{}},Ti=()=>Ci(xi)===`1`,Ei=()=>{let e=Number(Ci(Si));return Number.isFinite(e)&&e>0&&e<=1?e:.5},Di=1,Oi=[[38,[62,66,69,73]],[35,[62,66,69,73]],[31,[59,62,66,69]],[33,[61,64,69,71]],[30,[61,64,66,69]],[35,[62,66,69,71]],[28,[62,66,67,71]],[33,[62,64,67,69]]],ki=[69,71,73,74,76,78,79,81,83,85,86],Ai=e=>440*2**((e-69)/12),ji=new class{ctx=null;master=null;wet=null;dry=null;timer;next=0;beat=0;melody=76;seed=1;volume=Ei();on=!1;rnd(){return this.seed=this.seed*16807%0x7fffffff,this.seed/0x7fffffff}setup(){if(this.ctx)return this.ctx;let e=new(window.AudioContext??window.webkitAudioContext),t=e.createGain();t.gain.value=0;let n=e.createBiquadFilter();n.type=`lowpass`,n.frequency.value=5200;let r=e.createConvolver(),i=Math.floor(e.sampleRate*2.8),a=e.createBuffer(2,i,e.sampleRate);for(let e=0;e<2;e++){let t=a.getChannelData(e);for(let e=0;e<i;e++)t[e]=(Math.random()*2-1)*(1-e/i)**3}r.buffer=a;let o=e.createGain();return o.gain.value=.42,r.connect(o).connect(n),n.connect(t).connect(e.destination),this.ctx=e,this.master=t,this.wet=r,this.dry=n,document.addEventListener(`visibilitychange`,this.onVisible),e}onVisible=()=>{if(!this.ctx||!this.on)return;let e=this.ctx;document.visibilityState===`hidden`?e.suspend():e.resume()};note(e,t,n,r){let i=this.ctx,a=i.createGain();a.gain.setValueAtTime(1e-4,t),a.gain.exponentialRampToValueAtTime(r,t+.008),a.gain.exponentialRampToValueAtTime(r*.35,t+.25),a.gain.exponentialRampToValueAtTime(1e-4,t+n),a.connect(this.dry),a.connect(this.wet);let o=[[1,1,`sine`,n],[2,.28,`sine`,n*.7],[3,.08,`triangle`,n*.45],[6.02,.035,`sine`,.35]];for(let[n,r,s,c]of o){let o=i.createOscillator(),l=i.createGain();o.type=s,o.frequency.value=Ai(e)*n,l.gain.setValueAtTime(r,t),l.gain.exponentialRampToValueAtTime(1e-4,t+c),o.connect(l).connect(a),o.start(t),o.stop(t+c+.05)}}playBeat(e){let t=Math.floor(this.beat/3)%Oi.length,n=this.beat%3,[r,i]=Oi[t];if(n===0)this.note(r,e,3.2,.32),this.note(r+12,e,2.6,.12);else{let[t,r]=n===1?[i[0],i[1]]:[i[2],i[3]];this.note(t,e,1.8,.1),this.note(r,e+.015,1.8,.09)}if(n===0?this.rnd()<.85:this.rnd()<.35){let t=i.map(e=>e+12).filter(e=>e>=69&&e<=86),r;if(this.rnd()<.7&&t.length)t.sort((e,t)=>Math.abs(e-this.melody)-Math.abs(t-this.melody)),r=t[Math.floor(this.rnd()*Math.min(2,t.length))];else{let e=ki.indexOf(ki.reduce((e,t)=>Math.abs(t-this.melody)<Math.abs(e-this.melody)?t:e)),t=this.rnd()<.5?-1:1;r=ki[Math.min(ki.length-1,Math.max(0,e+t))]}this.melody=r,this.note(r,e+.02,n===0?3:2,.2),this.rnd()<.12&&this.note(r+12,e+Di*.5,1.6,.06)}this.beat++}tick=()=>{let e=this.ctx;if(e)for(;this.next<e.currentTime+.6;)this.playBeat(this.next),this.next+=Di};start(){this.on=!0;let e=this.setup();e.resume(),this.seed=1+Math.floor(Math.random()*1e5),this.next=e.currentTime+.15,this.beat=0,clearInterval(this.timer),this.timer=setInterval(this.tick,120),this.tick();let t=this.master.gain;t.cancelScheduledValues(e.currentTime),t.setValueAtTime(t.value,e.currentTime),t.linearRampToValueAtTime(this.volume*.55,e.currentTime+1.5)}stop(){this.on=!1;let e=this.ctx;if(!e)return;let t=this.master.gain;t.cancelScheduledValues(e.currentTime),t.setValueAtTime(t.value,e.currentTime),t.linearRampToValueAtTime(0,e.currentTime+.6),clearInterval(this.timer),setTimeout(()=>!this.on&&void e.suspend(),700)}setVolume(e){this.volume=e;let t=this.ctx;if(!t||!this.on)return;let n=this.master.gain;n.cancelScheduledValues(t.currentTime),n.setValueAtTime(n.value,t.currentTime),n.linearRampToValueAtTime(e*.55,t.currentTime+.2)}get running(){return this.ctx?.state===`running`}resume(){this.ctx?.resume()}};function Mi(e){wi(xi,e?`1`:`0`),e?ji.start():ji.stop()}function Ni(e){wi(Si,String(e)),ji.setVolume(e)}function Pi(){if(!Ti()||typeof window>`u`)return;let e=[`pointerup`,`click`,`touchend`,`keydown`],t=()=>e.forEach(e=>removeEventListener(e,n)),n=()=>{if(!Ti())return t();ji.on?ji.resume():ji.start(),setTimeout(()=>ji.running&&t(),50)};e.forEach(e=>addEventListener(e,n))}function Fi({name:e,onName:t,onClose:n}){let[r,i]=(0,H.useState)(Me),[a,o]=(0,H.useState)(Ti),[s,l]=(0,H.useState)(Ei),u=typeof navigator<`u`&&`vibrate`in navigator,d=(0,H.useRef)(null),f=Ve(),p=(0,H.useRef)(n);return p.current=n,(0,H.useEffect)(()=>d.current?.focus(),[]),ti(()=>p.current()),(0,W.jsx)(Ii,{onClick:n,children:(0,W.jsxs)(`div`,{className:`card`,role:`dialog`,"aria-modal":`true`,"aria-label":z(`설정`,`Settings`),onClick:e=>e.stopPropagation(),children:[(0,W.jsxs)(`header`,{children:[(0,W.jsx)(`h2`,{children:z(`설정`,`Settings`)}),(0,W.jsx)(fi,{icon:`close`,label:z(`닫기`,`Close`),onClick:n,ref:d})]}),(0,W.jsxs)(`div`,{className:`row`,children:[(0,W.jsx)(`span`,{children:z(`언어`,`Language`)}),(0,W.jsx)(`div`,{className:`seg`,role:`radiogroup`,"aria-label":`Language`,children:[[`ko`,`한국어`],[`en`,`English`]].map(([e,t])=>(0,W.jsx)(`button`,{role:`radio`,"aria-checked":f===e,onClick:()=>rt(e),children:t},e))})]}),t&&(0,W.jsxs)(`label`,{className:`row`,children:[(0,W.jsx)(`span`,{children:z(`온라인 이름`,`Online name`)}),(0,W.jsx)(`input`,{value:e??``,maxLength:16,placeholder:z(`이름`,`Name`),onChange:e=>t(e.target.value)})]}),(0,W.jsxs)(`div`,{className:`row`,children:[(0,W.jsx)(`span`,{children:z(`배경 음악`,`Music`)}),(0,W.jsxs)(`button`,{className:`switch`,role:`switch`,"aria-checked":a,onClick:()=>{Mi(!a),o(!a)},children:[(0,W.jsx)(`i`,{className:`track`,"aria-hidden":`true`,children:(0,W.jsx)(`i`,{className:`knob`})}),a?z(`켜짐`,`On`):z(`꺼짐`,`Off`)]}),a&&(0,W.jsx)(`input`,{className:`vol`,type:`range`,min:.05,max:1,step:.05,value:s,"aria-label":z(`음악 크기`,`Music volume`),onChange:e=>{let t=Number(e.target.value);l(t),Ni(t)}})]}),(0,W.jsxs)(`div`,{className:`row`,children:[(0,W.jsx)(`span`,{children:z(`진동`,`Vibration`)}),u?(0,W.jsxs)(`button`,{className:`switch`,role:`switch`,"aria-checked":r,onClick:()=>{c(!r),i(!r)},children:[(0,W.jsx)(`i`,{className:`track`,"aria-hidden":`true`,children:(0,W.jsx)(`i`,{className:`knob`})}),r?z(`켜짐`,`On`):z(`꺼짐`,`Off`)]}):(0,W.jsx)(`small`,{children:z(`이 기기는 진동을 지원하지 않아요`,`This device doesn't support vibration`)})]})]})})}var Ii=t.div`
  ${ht}

  .card {
    display: flex;
    flex-direction: column;
    gap: 1em;
    width: min(22rem, 100%);
    padding: 1.1em 1.2em 1em;
    ${Xe}
  }
  header {
    display: flex;
    align-items: center;
    justify-content: space-between;
  }
  /* 언어: 둘 중 하나 */
  .seg {
    display: flex;
    gap: 4px;
    button {
      min-height: 36px;
      padding: 0 0.8em;
      border: 0;
      font: inherit;
      cursor: pointer;
      color: ${P.sub};
      background: ${P.panelDeep};
      ${R(P.line)}
    }
    button[aria-checked='true'] {
      color: ${P.ice};
      ${R(P.accent)}
    }
  }
  h2 {
    margin: 0;
    font-size: 1.1em;
    color: ${P.ice};
  }
  .row {
    display: flex;
    align-items: center;
    gap: 0.8em;
    font-size: 0.9em;
    color: ${P.sub};
    > span {
      min-width: 5.5em;
    }
  }
  input {
    flex: 1;
    min-width: 0;
    padding: 0.5em 0.7em;
    border: 0;
    font: inherit;
    color: ${P.text};
    background: ${P.panelDeep};
    ${R(P.line)}
  }
  /* 켜고 끄는 단추: 칸 안 네모가 오른쪽 (켜짐)·왼쪽 (꺼짐) */
  /* 음악 크기: 도트 막대 */
  .vol {
    flex: 1;
    min-width: 0;
    accent-color: ${P.accent};
  }
  .switch {
    display: inline-flex;
    align-items: center;
    gap: 0.6em;
    min-height: 44px;
    padding: 0 0.2em;
    border: 0;
    font: inherit;
    cursor: pointer;
    color: ${P.sub};
    background: none;
  }
  .track {
    position: relative;
    width: 2.8em;
    height: 1.4em;
    background: ${P.panelDeep};
    ${R(P.line)}
  }
  .knob {
    position: absolute;
    top: 0.2em;
    left: 0.2em;
    width: 1em;
    height: 1em;
    background: ${P.faint};
    transition: left 0.12s steps(3);
  }
  .switch[aria-checked='true'] {
    color: ${P.ice};
    .track {
      background: #15305a;
      ${R(P.accent)}
    }
    .knob {
      left: 1.6em;
      background: ${P.ice};
    }
  }
  small {
    color: ${P.faint};
  }
`;function Li({name:e,onName:t,level:n,onLevel:r,side:i,onSide:a,kind:o,onKind:s,onPick:c,onResume:l}){let[u,d]=(0,H.useState)(!1),f=o===`tetris`?null:o,p=(0,H.useMemo)(M,[]),m=(0,H.useRef)(null),h=(0,H.useRef)(!0);(0,H.useEffect)(()=>{(m.current?.querySelector(`[data-game="${o}"]`))?.scrollIntoView({inline:`center`,block:`nearest`,behavior:h.current?`instant`:`smooth`}),h.current=!1},[o]);let g=(e,t=!1)=>{let n=Ur[(Ur.indexOf(o)+e+Ur.length)%Ur.length];s(n),t&&requestAnimationFrame(()=>m.current?.querySelector(`[data-game="${n}"]`)?.focus())},[_,v]=(0,H.useState)(!1),[y,b]=(0,H.useState)(xr);(0,H.useEffect)(()=>Sr(()=>b(!0)),[]);let x=(0,H.useMemo)(()=>{let e=We();return e&&ot[e.kind].winner(e.game)===null&&e.game.moves.length>0?e:null},[]),S=(0,H.useMemo)(()=>{let e=Ct();return e&&!D(e)?e:null},[]),[C,w]=ni(),T=async e=>{let t=e===`ai`?x?.kind:e===`host`||e===`guest`?S?.kind:null;(!t||await w(z(`이어하던 ${Y(t)} 판은 사라져요. 새로 시작할까요?`,`Your unfinished ${Y(t)} game will be lost. Start a new one?`),z(`새로 시작`,`Start new`)))&&c(e)};return(0,W.jsxs)(zi,{children:[(0,W.jsxs)(`header`,{children:[(0,W.jsx)(`h1`,{children:`ICE BOARD`}),(0,W.jsxs)(`div`,{className:`tools`,children:[(0,W.jsx)(F,{onClick:()=>d(!0),children:z(`규칙`,`Rules`)}),(0,W.jsx)(F,{onClick:()=>v(!0),children:z(`설정`,`Settings`)})]})]}),(x||S)&&(0,W.jsxs)(`section`,{className:`resume`,"aria-label":z(`이어하기`,`Continue`),children:[x&&(0,W.jsxs)(F,{$tone:`ice`,onClick:()=>l({t:`ai`,save:x}),children:[z(`이어하기`,`Continue`),` · `,Y(x.kind),` (`,z(`컴퓨터`,`CPU`),` `,Kr(x.level),`)`]}),S&&S.kind&&(0,W.jsxs)(F,{onClick:()=>l({t:`online`,session:S}),children:[z(`다시 연결`,`Reconnect`),` · `,Y(S.kind),` `,z(`온라인`,`online`),S.peerName?` (${S.peerName})`:``]})]}),(0,W.jsx)(`h2`,{className:`label`,children:z(`게임`,`Game`)}),(0,W.jsxs)(`div`,{className:`carousel`,children:[(0,W.jsx)(`button`,{className:`nav`,"aria-label":z(`이전 게임`,`Previous game`),onClick:()=>g(-1),children:`‹`}),(0,W.jsx)(`section`,{className:`games`,ref:m,role:`radiogroup`,"aria-label":z(`게임`,`Game`),onKeyDown:e=>{(e.key===`ArrowLeft`||e.key===`ArrowRight`)&&(e.preventDefault(),g(e.key===`ArrowLeft`?-1:1,!0))},children:Ur.map(e=>(0,W.jsxs)(`button`,{className:`game`,role:`radio`,"aria-checked":e===o,tabIndex:e===o?0:-1,"data-on":e===o,"data-game":e,onClick:()=>s(e),children:[(0,W.jsx)(`img`,{src:li(e,y),alt:``}),(0,W.jsx)(`b`,{children:Y(e)})]},e))}),(0,W.jsx)(`button`,{className:`nav`,"aria-label":z(`다음 게임`,`Next game`),onClick:()=>g(1),children:`›`})]}),(0,W.jsx)(`div`,{className:`pager`,"aria-hidden":`true`,children:Ur.map(e=>(0,W.jsx)(`i`,{"data-on":e===o},e))}),f?(0,W.jsxs)(W.Fragment,{children:[(0,W.jsx)(`h2`,{className:`label`,children:z(`누구와 둘까요`,`Who to play with`)}),(0,W.jsxs)(`section`,{className:`modes`,"aria-label":z(`${Y(f)} 시작`,`Start ${Y(f)}`),children:[(0,W.jsxs)(`div`,{className:`cpu`,children:[(0,W.jsx)(F,{$tone:`ice`,onClick:()=>T(`ai`),children:z(`컴퓨터와 하기`,`Play vs computer`)}),(0,W.jsx)(Ri,{label:z(`난이도`,`Level`),value:n,options:Object.keys(Wr).map(e=>[e,Kr(e)]),onPick:r}),(0,W.jsx)(Ri,{label:z(`내 쪽`,`My side`),value:i,options:[[0,f===`baseball`?z(`홈 (먼저 던짐)`,`Home (pitch first)`):ot[f].sides[0]===`선공`?X(f,0):z(`${X(f,0)} (선공)`,`${X(f,0)} (1st)`)],[1,f===`baseball`?z(`원정 (먼저 침)`,`Away (bat first)`):X(f,1)],[`random`,z(`무작위`,`Random`)]],onPick:a})]}),(0,W.jsxs)(F,{disabled:!Zr[f].hotSeat,onClick:()=>c(`local`),children:[z(`한 화면에서 둘이`,`2 players, one screen`),!Zr[f].hotSeat&&(0,W.jsx)(`small`,{children:z(`(온라인에서만)`,`(online only)`)})]}),(0,W.jsxs)(`div`,{className:`online`,children:[(0,W.jsx)(F,{onClick:()=>T(`host`),children:z(`온라인 방 만들기`,`Create online room`)}),(0,W.jsx)(F,{onClick:()=>T(`guest`),children:z(`방 들어가기`,`Join room`)})]})]})]}):(0,W.jsxs)(W.Fragment,{children:[(0,W.jsx)(`h2`,{className:`label`,children:z(`혼자 하기`,`Solo`)}),(0,W.jsxs)(`section`,{className:`modes solo`,"aria-label":z(`테트리스 시작`,`Start Tetris`),children:[(0,W.jsx)(F,{$tone:`ice`,onClick:()=>c(`solo`),children:z(`테트리스 시작`,`Start Tetris`)}),(0,W.jsxs)(`p`,{className:`best`,children:[z(`최고 점수`,`Best score`),` `,(0,W.jsx)(`b`,{children:p.toLocaleString()})]})]})]}),(0,W.jsxs)(`footer`,{children:[`v`,`0.6.0`]}),u&&(0,W.jsx)(yi,{kind:o,onClose:()=>d(!1)}),_&&(0,W.jsx)(Fi,{name:e,onName:t,onClose:()=>v(!1)}),C]})}function Ri({label:e,value:t,options:n,onPick:r}){return(0,W.jsxs)(`div`,{className:`chips`,role:`radiogroup`,"aria-label":e,children:[(0,W.jsx)(`span`,{children:e}),n.map(([e,n])=>(0,W.jsx)(`button`,{role:`radio`,"aria-checked":t===e,"data-on":t===e,onClick:()=>r(e),children:n},String(e)))]})}var zi=t.main`
  display: flex;
  flex-direction: column;
  justify-content: center;
  gap: 0.9em;
  width: min(34rem, 100%);
  min-height: 100dvh;
  margin: 0 auto;
  padding: max(1.4em, env(safe-area-inset-top)) 1.2em 1.4em;

  header {
    display: flex;
    align-items: flex-end;
    justify-content: space-between;
    gap: 0.6em;
    margin-bottom: 0.4em;
    h1 {
      margin: 0;
      font-size: 3.2em;
      font-weight: 400;
      line-height: 1;
      color: ${P.ice};
      /* 도트 글자 그림자: 아래로 두 칸 짙은 얼음색 (얼음 덩어리처럼) */
      text-shadow:
        0 3px 0 ${P.iceDeep},
        0 6px 0 #2f6591;
    }
    .tools {
      display: flex;
      gap: 0.3em;
      font-size: 0.85em;
    }
  }
  .label {
    margin: 0.4em 0 -0.3em;
    font-size: 0.8em;
    font-weight: normal;
    color: ${P.sub};
  }

  .resume {
    display: flex;
    flex-direction: column;
    gap: 0.4em;
    > button {
      min-height: 2.8em;
    }
  }
  /* 한 줄 캐러셀: 옆으로 밀어 보고 (칸마다 멈춤), 양옆 화살표 */
  .carousel {
    display: flex;
    align-items: stretch;
    gap: 0.35em;
  }
  .nav {
    flex: none;
    width: 1.6em;
    padding: 0;
    border: 0;
    font: inherit;
    font-size: 1.2em;
    cursor: pointer;
    color: ${P.sub};
    background: ${P.panelDeep};
    ${R(P.line)}
    &:hover {
      color: ${P.ice};
      ${R(P.accent)}
    }
  }
  .games {
    flex: 1;
    display: flex;
    gap: 0.5em;
    min-width: 0;
    padding: 4px;
    overflow-x: auto;
    scroll-snap-type: x mandatory;
    scrollbar-width: none;
    &::-webkit-scrollbar {
      display: none;
    }
  }
  .pager {
    display: flex;
    justify-content: center;
    gap: 5px;
    margin-top: -0.2em;
    i {
      width: 6px;
      height: 6px;
      background: ${P.line};
    }
    i[data-on='true'] {
      background: ${P.ice};
    }
  }
  .game {
    flex: 0 0 7.2rem;
    scroll-snap-align: center;
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 0.4em;
    padding: 0.7em 0.2em 0.6em;
    border: 0;
    font: inherit;
    cursor: pointer;
    color: ${P.sub};
    ${Le}
    img {
      width: 80px;
      height: 60px;
      image-rendering: pixelated;
      opacity: 0.75;
    }
    b {
      font-size: 0.95em;
      font-weight: normal;
    }
  }
  .game[data-on='true'] {
    color: ${P.text};
    ${R(P.accent)}
    img {
      opacity: 1;
    }
  }

  .solo .best {
    margin: 0;
    text-align: center;
    color: ${P.sub};
    b {
      color: ${P.ice};
      font-weight: 400;
    }
  }
  .modes {
    display: flex;
    flex-direction: column;
    gap: 0.5em;
    > button {
      min-height: 3em;
    }
    small {
      font-size: 0.8em;
    }
  }
  /* 컴퓨터와: 시작 단추 + 난이도·내 쪽을 한 상자에 */
  .cpu {
    display: flex;
    flex-direction: column;
    gap: 0.5em;
    padding: 0.6em 0.6em 0.4em;
    ${Le}
    > button {
      min-height: 3em;
    }
  }
  .chips {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 6px;
    > span {
      min-width: 3.4em;
      font-size: 0.8em;
      color: ${P.sub};
    }
    button {
      min-height: 44px;
      padding: 0 0.9em;
      border: 0;
      font: inherit;
      font-size: 0.9em;
      cursor: pointer;
      color: ${P.sub};
      background: ${P.panelDeep};
      ${R(P.line)}
    }
    /* 고른 것: 테두리·글자만 밝게 (시작 단추처럼 칠하지 않음) */
    button[data-on='true'] {
      color: ${P.ice};
      ${R(P.accent)}
    }
  }
  .online {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 0.5em;
    > button {
      min-height: 3em;
    }
  }

  footer {
    margin-top: 0.6em;
    text-align: right;
    font-size: 0.75em;
    color: ${P.faint};
  }

  ${vt} {
    justify-content: flex-start;
    header h1 {
      font-size: 2.4em;
    }
    .game img {
      width: 60px;
      height: 45px;
    }
  }
`,Bi={p:100,n:320,b:330,r:500,q:900,k:0},Vi={p:[0,0,0,0,0,0,0,0,50,50,50,50,50,50,50,50,10,10,20,30,30,20,10,10,5,5,10,25,25,10,5,5,0,0,0,20,20,0,0,0,5,-5,-10,0,0,-10,-5,5,5,10,10,-20,-20,10,10,5,0,0,0,0,0,0,0,0],n:[-50,-40,-30,-30,-30,-30,-40,-50,-40,-20,0,0,0,0,-20,-40,-30,0,10,15,15,10,0,-30,-30,5,15,20,20,15,5,-30,-30,0,15,20,20,15,0,-30,-30,5,10,15,15,10,5,-30,-40,-20,0,5,5,0,-20,-40,-50,-40,-30,-30,-30,-30,-40,-50],b:[-20,-10,-10,-10,-10,-10,-10,-20,-10,0,0,0,0,0,0,-10,-10,0,5,10,10,5,0,-10,-10,5,5,10,10,5,5,-10,-10,0,10,10,10,10,0,-10,-10,10,10,10,10,10,10,-10,-10,5,0,0,0,0,5,-10,-20,-10,-10,-10,-10,-10,-10,-20],r:[0,0,0,0,0,0,0,0,5,10,10,10,10,10,10,5,-5,0,0,0,0,0,0,-5,-5,0,0,0,0,0,0,-5,-5,0,0,0,0,0,0,-5,-5,0,0,0,0,0,0,-5,-5,0,0,0,0,0,0,-5,0,0,0,5,5,0,0,0],q:[-20,-10,-10,-5,-5,-10,-10,-20,-10,0,0,0,0,0,0,-10,-10,0,5,5,5,5,0,-10,-5,0,5,5,5,5,0,-5,0,0,5,5,5,5,0,-5,-10,5,5,5,5,5,0,-10,-10,0,5,0,0,0,0,-10,-20,-10,-10,-5,-5,-10,-10,-20],k:[-30,-40,-40,-50,-50,-40,-40,-30,-30,-40,-40,-50,-50,-40,-40,-30,-30,-40,-40,-50,-50,-40,-40,-30,-30,-40,-40,-50,-50,-40,-40,-30,-20,-30,-30,-40,-40,-30,-30,-20,-10,-20,-20,-20,-20,-20,-20,-10,20,20,0,0,0,0,20,20,20,30,10,0,0,10,30,20]};function Hi(e){let t=0;for(let n=0;n<64;n++){let r=e.b[n];if(!r)continue;let i=pe(r),a=v(r)===`w`,o=Bi[i]+Vi[i][a?n:(7-(n>>3))*8+(n&7)];t+=a?o:-o}return e.turn===`w`?t:-t}function Ui(e,t){let n=t=>{let n=e.b[C(t)],r=we(t)*1e3;return n&&(r+=Bi[pe(n)]*10-Bi[pe(e.b[ee(t)])]),r};return t.map(e=>[e,n(e)]).sort((e,t)=>t[1]-e[1]).map(([e])=>e)}function Wi(e,t,n,r,i){r.nodes++;let a=Hi(e);if(a>=n||i===0)return a;a>t&&(t=a);for(let a of Ui(e,kt(e,!0))){let o=u(e,a),s=-Wi(e,-n,-t,r,i-1);if(Se(e,a,o),s>=n)return s;s>t&&(t=s)}return t}function Gi(e,t,n,r,i,a){if(!(++i.nodes&1023)&&performance.now()>i.deadline&&(i.stop=!0),i.stop)return 0;let o=kt(e);if(!o.length)return re(e)?-1e5+a:0;if(e.half>=100)return 0;if(t===0)return Wi(e,n,r,i,4);let s=-1/0;for(let c of Ui(e,o)){let o=u(e,c),l=-Gi(e,t-1,-r,-n,i,a+1);if(Se(e,c,o),i.stop)return s===-1/0?0:s;if(l>s&&(s=l),l>n&&(n=l),n>=r)break}return s}var Ki={easy:{depth:1,ms:300},normal:{depth:2,ms:600},hard:{depth:4,ms:1400}};function qi(e,t,n=Math.random){let r={b:e.b.slice(),turn:e.turn,castle:e.castle,ep:e.ep,half:e.half},i=kt(r);if(t!==`hard`)for(let e=i.length-1;e>0;e--){let t=Math.floor(n()*(e+1));[i[e],i[t]]=[i[t],i[e]]}let a=Ui(r,i);if(!a.length)return-1;if(t===`easy`&&n()<.3)return a[Math.floor(n()*a.length)];let{depth:o,ms:s}=Ki[t],c={nodes:0,deadline:performance.now()+s,stop:!1},l=a[0];for(let e=1;e<=o;e++){let t=a[0],n=-1/0,i=-1/0,o=[l,...a.filter(e=>e!==l)];for(let a of o){let o=u(r,a),s=-Gi(r,e-1,-1/0,-i,c,1);if(Se(r,a,o),c.stop)break;s>n&&(n=s,t=a),s>i&&(i=s)}if(c.stop)break;l=t}return l}function Ji(e,t,n,r){let i=9-t,a=4-Math.abs(n-4);switch(e){case`p`:return(i>=4?15+(i-4)*8:0)+(i>=7&&n>=3&&n<=5?20:0);case`h`:return a*6-(n===0||n===8?15:0)+(i>=2?10:0);case`e`:return a*4+(i>=2?6:0);case`r`:return(i>=5?15:0)+(n===4?5:0);case`c`:return(r-20)*3+(i>=1?8:0);default:return 0}}function Yi(e){let t=0;for(let n of e.b)n&&t++;let n=0;for(let r=0;r<e.b.length;r++){let i=e.b[r];if(!i)continue;let a=f(i),o=l(i)===`c`,s=o?se(r):9-se(r),c=Ne[a]*100+Ji(a,s,Dt(r),t);n+=o?c:-c}return n-=150,e.turn===`c`?n:-n}function Xi(e,t){let n=t=>{let n=e.b[Qe(t)];return n?Ne[f(n)]*100-Ne[f(e.b[Tt(t)])]:0};return t.map(e=>[e,n(e)]).sort((e,t)=>t[1]-e[1]).map(([e])=>e)}function Zi(e,t,n,r,i){r.nodes++;let a=Yi(e);if(a>=n||i===0)return a;a>t&&(t=a);for(let a of Xi(e,ye(e,!0))){let o=g(e,a),s=Re(e)?0:-Zi(e,-n,-t,r,i-1);if(A(e,a,o),s>=n)return s;s>t&&(t=s)}return t}function Qi(e,t,n,r,i,a){if(!(++i.nodes&1023)&&performance.now()>i.deadline&&(i.stop=!0),i.stop)return 0;let o=ye(e);if(!o.length)return ge(e)?-1e5+a:Yi(e);if(t===0)return Zi(e,n,r,i,4);let s=-1/0;for(let c of Xi(e,o)){let o=g(e,c),l=Re(e)?0:-Qi(e,t-1,-r,-n,i,a+1);if(A(e,c,o),i.stop)return s===-1/0?0:s;if(l>s&&(s=l),l>n&&(n=l),n>=r)break}return s}var $i={easy:{depth:1,ms:300},normal:{depth:2,ms:700},hard:{depth:4,ms:1600}};function ea(e,t,n=Math.random){if(et(e))return at+Math.floor(n()*4);let r={b:e.b.slice(),turn:e.turn},i=ye(r);if(!i.length)return ut;if(t!==`hard`)for(let e=i.length-1;e>0;e--){let t=Math.floor(n()*(e+1));[i[e],i[t]]=[i[t],i[e]]}let a=Xi(r,i);if(t===`easy`&&n()<.3)return a[Math.floor(n()*a.length)];let{depth:o,ms:s}=$i[t],c={nodes:0,deadline:performance.now()+s,stop:!1},l=a[0];for(let e=1;e<=o;e++){let t=a[0],n=-1/0,i=-1/0,o=[l,...a.filter(e=>e!==l)];for(let a of o){let o=g(r,a),s=Re(r)?0:-Qi(r,e-1,-1/0,-i,c,1);if(A(r,a,o),c.stop)break;s>n&&(n=s,t=a),s>i&&(i=s)}if(c.stop)break;l=t}return l}var ta=[120,-20,20,5,5,20,-20,120,-20,-40,-5,-5,-5,-5,-40,-20,20,-5,15,3,3,15,-5,20,5,-5,3,3,3,3,-5,5,5,-5,3,3,3,3,-5,5,20,-5,15,3,3,15,-5,20,-20,-40,-5,-5,-5,-5,-40,-20,120,-20,20,5,5,20,-20,120];function na(e,t){let n=0,r=0,i=0,a=0;for(let o=0;o<64;o++){let s=e[o];s?s===t?(r++,a+=ta[o]):(i++,a-=ta[o]):n++}if(n<=12)return(r-i)*10+a/4;let o=Ae(e,t).length-Ae(e,O(t)).length;return a+o*8}var ra=1e5;function ia(e,t,n,r,i,a,o){if(!(++a.nodes&255)&&performance.now()>a.deadline&&(a.stop=!0),a.stop)return 0;let s=Ae(e,t);if(!s.length){if(o){let n=e.filter(e=>e===t).length-e.filter(e=>e===O(t)).length;return n>0?ra+n:n<0?-1e5+n:0}return-ia(e,O(t),n,-i,-r,a,!0)}if(n===0)return na(e,t);s.sort((e,t)=>ta[t]-ta[e]);let c=-1/0;for(let o of s){let s=k(e,t,o);e[o]=t;for(let n of s)e[n]=t;let l=-ia(e,O(t),n-1,-i,-r,a,!1);e[o]=null;for(let n of s)e[n]=O(t);if(a.stop)return c===-1/0?0:c;if(l>c&&(c=l),l>r&&(r=l),r>=i)break}return c}var aa={easy:{depth:1,ms:200},normal:{depth:3,ms:500},hard:{depth:6,ms:900}};function oa(e,t,n=Math.random){let r=Ae(e.board,e.turn);if(!r.length)return 64;if(t===`easy`&&n()<.35)return r[Math.floor(n()*r.length)];let{depth:i,ms:a}=aa[t],o={nodes:0,deadline:performance.now()+a,stop:!1},s=e.board.slice(),c=r.slice().sort(()=>n()-.5),l=c[0];for(let t=1;t<=i;t++){let n=c[0],r=-1/0,i=-1/0;for(let a of[l,...c.filter(e=>e!==l)]){let c=k(s,e.turn,a);s[a]=e.turn;for(let t of c)s[t]=e.turn;let l=-ia(s,O(e.turn),t-1,-1/0,-i,o,!1);s[a]=null;for(let t of c)s[t]=O(e.turn);if(o.stop)break;l>r&&(r=l,n=a),l>i&&(i=l)}if(o.stop)break;l=n}return l}var sa=[0,1,12,160,3e3,1e6],Z=sa[5],ca=[[1,0],[0,1],[1,1],[1,-1]];function la(e,t,n){let r=t%15,i=Math.floor(t/15),a=0;for(let[t,o]of ca)for(let s=-4;s<=0;s++){let c=0,l=!1;for(let a=0;a<5;a++){let u=r+(s+a)*t,d=i+(s+a)*o;if(!y(u,d)){l=!0;break}let f=u===r&&d===i?n:e[d*15+u];if(f===n)c++;else if(f){l=!0;break}}l||(a+=sa[c])}return a}function ua(e){let t=[],n=!1;for(let r=0;r<e.length;r++){if(e[r]){n=!0;continue}let i=r%15,a=Math.floor(r/15),o=!1;for(let t=-2;t<=2&&!o;t++)for(let n=-2;n<=2&&!o;n++){let r=i+n,s=a+t;y(r,s)&&e[s*15+r]&&(o=!0)}o&&t.push(r)}return n?t:[112]}function da(e,t,n=.92){let r=E(t);return ua(e).map(i=>{let a=la(e,i,t),o=la(e,i,r);return{i,v:a>=Z?Z*2:a+o*n}}).sort((e,t)=>t.v-e.v)}function fa(e,t,n=2){let r=0;for(let i of ua(e))if(la(e,i,t)>=Z&&++r>=n)break;return r}function pa(e,t,n){let r=E(t);e[n]=t;let i=0,a=fa(e,t);if(a>=2)i=Z;else{let n=a===1?ua(e).find(n=>la(e,n,t)>=Z):da(e,r)[0]?.i;if(n!==void 0){if(e[n]=r,fa(e,r)>=2)i-=Z/2;else if(fa(e,r,1)===1)i-=sa[4];else for(let n of da(e,t).slice(0,5)){e[n.i]=t;let r=fa(e,t)>=2;if(e[n.i]=null,r){i+=Z/4;break}}e[n]=null}}return e[n]=null,i}function ma(e,t,n=Math.random){let r=e.turn,i=e.board.slice(),a=da(i,r).filter(t=>ue(e,t.i));if(!a.length)return-1;if(a[0].v>=Z*2)return a[0].i;let o=a.find(e=>la(i,e.i,E(r))>=Z);if(o&&!(t===`easy`&&n()<.35))return o.i;if(t===`easy`){let e=a.slice(0,6);return e[Math.floor(n()*e.length)].i}if(t===`normal`)return a[0].i;let s=a[0],c=-1/0;for(let e of a.slice(0,10)){let t=e.v+pa(i,r,e.i);t>c&&(c=t,s=e)}return s.i}function ha(e,t,n=Math.random){if(!e.dealt)return Oe+Math.floor(n()*s);let r=ze(e).filter(e=>e!==je);if(!r.length)return je;if(t===`easy`&&n()<.35)return r[Math.floor(n()*r.length)];let i=e.hands[e.turn],a=e.hands[+(e.turn===0)].length,o=[0,0,0,0];for(let e of i)ct(e)||o[I(e)]++;let c=r=>{let s=Ie(r),c=i.filter((e,t)=>t!==i.indexOf(s)),l=0;if(e.attack>0)return 100-st(s);if(_t(s)&&(l+=c.some(e=>!ct(e))?6:-2),nt(s)===7?l+=o[yt(r)]*2-3:ct(s)||(l+=o[I(s)]-1),st(s)){let e=a<=2?8:a<=4?3:-2;l+=t===`hard`?e:e/2,ct(s)&&t===`hard`&&a>3&&(l-=6)}return i.length===1&&(l+=100),l+n()*.5};return r.map(e=>[e,c(e)]).sort((e,t)=>t[1]-e[1])[0][0]}var Q=e=>[Math.floor(e/10),e%10],ga=(e,t)=>e>=0&&e<10&&t>=0&&t<10?e*10+t:-1;function _a(e,t,n=Math.random){if(w(e))return ie+Math.floor(n()*me);let r=e.turn,i=+(r===0),a=t=>Ce(e,r,t),o=Array.from({length:100},(e,t)=>t).filter(e=>a(e)===null),s=e=>e[Math.floor(n()*e.length)],c=Ee(e,i).flatMap(t=>e.fleets[i][t]),l=new Set(c),u=new Set;for(let e of c){let[t,n]=Q(e);for(let e=-1;e<=1;e++)for(let r=-1;r<=1;r++)u.add(ga(t+e,n+r))}let d=o.filter(e=>!u.has(e)),f=d.length?d:o,p=e.shots[r].filter(e=>a(e)===`hit`&&!l.has(e));if(p.length&&!(t===`easy`&&n()<.5)){let e=new Set;if(p.length>=2){let t=new Set(p.map(e=>Q(e)[0])),n=new Set(p.map(e=>Q(e)[1]));if(t.size===1||n.size===1){let n=p.slice().sort((e,t)=>e-t),r=t.size===1?1:10,i=n[0]-r,a=n[n.length-1]+r;for(let t of[i,a])t>=0&&t<100&&(r===10||Q(t)[0]===Q(n[0])[0])&&e.add(t)}}if(![...e].some(e=>f.includes(e)))for(let t of p){let[n,r]=Q(t);for(let[t,i]of[[-1,0],[1,0],[0,-1],[0,1]])e.add(ga(n+t,r+i))}let t=[...e].filter(e=>f.includes(e));if(t.length)return s(t)}if(t===`easy`)return s(f);if(t===`normal`){let e=f.filter(e=>(Q(e)[0]+Q(e)[1])%2==0);return s(e.length?e:f)}let m=At.filter((t,n)=>!Ee(e,i).includes(n)),h=new Set(o.filter(e=>u.has(e)));for(let t of e.shots[r])(a(t)===`miss`||l.has(t))&&h.add(t);let g=Array(100).fill(0);for(let e of m)for(let t=0;t<10;t++)for(let n=0;n<10;n++)for(let r of[!0,!1]){let i=[];for(let a=0;a<e;a++){let e=r?ga(t,n+a):ga(t+a,n);if(e<0||h.has(e))break;i.push(e)}if(i.length===e)for(let e of i)a(e)===null&&g[e]++}let _=-1,v=[];for(let e of f)g[e]>_?(_=g[e],v=[e]):g[e]===_&&v.push(e);return s(v.length?v:f)}var va=e=>e[Math.floor(Math.random()*e.length)],ya=e=>((Math.random()+Math.random()+Math.random())/3-.5)*e*3.4,ba=V(2,2),xa=[V(1,1),V(1,3),V(3,1),V(3,3)],Sa=[V(1,2),V(2,1),V(2,3),V(3,2)],Ca=[...[1,2,3].map(e=>V(0,e)),...[1,2,3].map(e=>V(4,e)),...[1,2,3].map(e=>V(e,0)),...[1,2,3].map(e=>V(e,4))],wa=e=>{let t=p(e),n=_e(e);return+(t<1||t>3)+ +(n<1||n>3)};function Ta(e,t){let n=e.last?oe(e.last.pitch):-1,r=va([0,1,2].filter(e=>e!==n||Math.random()<.3)),i=e.strikes>e.balls,a=e.balls>=3||e.balls>e.strikes+1,o;return o=va(t===`easy`?Math.random()<.75?[ba,...Sa]:Ca:a?t===`hard`?[...Sa,...xa]:[ba,...Sa]:i?Math.random()<(t===`hard`?.55:.4)?Ca:xa:Math.random()<.2?Ca:[...xa,...Sa,...t===`hard`?[]:[ba]]),r===1&&p(o)<=1&&(o=V(p(o)===0?4:3,_e(o))),r===2&&_e(o)<=1&&Math.random()<.6&&(o=V(p(o),_e(o)===0?4:3)),m(r,o)}var Ea={easy:{judge:.7,aim:.55,sd:70,chase:.5},normal:{judge:.84,aim:.72,sd:42,chase:.35},hard:{judge:.93,aim:.86,sd:26,chase:.2}};function Da(e,t){let n=e.pending,r=j(n),i=oe(n),a=Ea[t],o=i!==0,s=be(r)?r===ba?0:xa.includes(r)?.12:.06:wa(r)===1?.12:-.08,c=Math.max(.4,Math.min(.98,a.judge-s-(o?.08:0)));if(!((Math.random()<c?be(r):!be(r))||e.strikes===2&&Math.random()<a.chase)||e.balls===3&&e.strikes<2&&Math.random()<.35)return 0;let l=Math.max(0,Math.min(2,N(r))),u=Math.random()<a.aim-(o?.12:0)?l:Math.max(0,Math.min(2,l+(Math.random()<.5?-1:1))),d=i===1?-18:0,f=a.sd*(o?1.3:1),p=Math.round(9+(d+ya(f))/20);return tt(u,Math.max(0,Math.min(18,p)))}function Oa(e,t){return e.pending===null?Ta(e,t):Da(e,t)}var $=null,ka=!1,Aa=new Map,ja=(e,t,n)=>e===`janggi`?ea(t,n):e===`othello`?oa(t,n):qi(t,n),Ma=0,Na=new Map;function Pa(){if($||ka||typeof Worker>`u`)return $;try{$=new Worker(new URL(new URL(`chessWorker-BPbjtjk8.js`,import.meta.url).href,``+import.meta.url),{type:`module`}),$.onmessage=e=>{Na.get(e.data.id)?.(e.data.move),Na.delete(e.data.id)},$.onerror=()=>{$?.terminate(),$=null,ka=!0;for(let[e,t]of Na){let n=Aa.get(e);n&&t(ja(n.kind,n.game,n.level))}Na.clear(),Aa.clear()}}catch{$=null}return $}function Fa(){$&&Na.size&&($.terminate(),$=null,Na.clear(),Aa.clear())}function Ia(e,t,n){if(e===`omok`)return Promise.resolve(ma(t,n));if(e===`onecard`)return Promise.resolve(ha(t,n));if(e===`battle`)return Promise.resolve(_a(t,n));if(e===`baseball`)return Promise.resolve(Oa(t,n));let r=Pa();if(!r)return Promise.resolve(ja(e,t,n));let i=++Ma;return new Promise(a=>{Na.set(i,e=>{Aa.delete(i),a(e)}),Aa.set(i,{kind:e,game:t,level:n}),r.postMessage({id:i,kind:e,game:t,level:n})})}var La=32,Ra=()=>[z(`좋은 수!`,`Nice move!`),z(`흠…`,`Hmm…`),z(`잘 부탁해요`,`Good luck!`),z(`잠깐만요`,`One sec`),z(`한 판 더?`,`Rematch?`),`GG`];function za(e){let[t,n]=(0,H.useState)(0);return(0,H.useEffect)(()=>{let t=typeof visualViewport<`u`?visualViewport:null;if(!e||!t)return;let r=()=>n(Math.max(0,innerHeight-t.height-t.offsetTop));return r(),t.addEventListener(`resize`,r),t.addEventListener(`scroll`,r),()=>{t.removeEventListener(`resize`,r),t.removeEventListener(`scroll`,r),n(0)}},[e]),t}function Ba({log:e,peer:t,onSend:n,disabled:r=!1}){let[i,a]=(0,H.useState)(!1),[o,s]=(0,H.useState)(``),c=(0,H.useRef)(null),l=(0,H.useRef)(null),u=za(i),d=e.at(-1),[f,p]=(0,H.useState)(d);(0,H.useEffect)(()=>{i&&p(d)},[i,d]);let m=i?0:e.slice(f?e.lastIndexOf(f)+1:0).filter(e=>e.by===`peer`).length;ti(()=>a(!1),i),(0,H.useEffect)(()=>{i&&l.current?.focus()},[i]),(0,H.useEffect)(()=>{c.current?.scrollTo({top:c.current.scrollHeight})},[d,i,u]);let h=()=>{let e=o.trim();e&&!r&&(n(e),s(``),l.current?.focus())};return(0,W.jsxs)(W.Fragment,{children:[(0,W.jsxs)(Va,{onClick:()=>a(e=>!e),"aria-haspopup":`dialog`,"aria-expanded":i,"aria-label":m>0?z(`채팅, 새 글 ${m}개`,`Chat, ${m} new`):z(`채팅`,`Chat`),children:[(0,W.jsx)(di,{name:`chat`}),z(`채팅`,`Chat`),m>0&&(0,W.jsx)(`b`,{className:`badge`,children:m})]}),i&&(0,W.jsx)(Ua,{onClick:()=>a(!1),style:{paddingBottom:u||void 0},children:(0,W.jsxs)(Wa,{role:`dialog`,"aria-label":z(`채팅`,`Chat`),onClick:e=>e.stopPropagation(),children:[(0,W.jsxs)(`header`,{children:[(0,W.jsxs)(`h3`,{children:[z(`채팅`,`Chat`),` `,(0,W.jsxs)(`small`,{children:[`· `,t]})]}),(0,W.jsx)(Ha,{className:`x`,onClick:()=>a(!1),"aria-label":z(`닫기`,`Close`),title:z(`닫기`,`Close`),children:(0,W.jsx)(di,{name:`close`,size:`0.9em`})})]}),(0,W.jsxs)(`ol`,{ref:c,"aria-live":`polite`,"aria-label":z(`채팅 글`,`Messages`),children:[e.length===0&&(0,W.jsx)(`li`,{className:`empty`,children:z(`아직 글이 없어요. 인사해 보세요`,`No messages yet. Say hi!`)}),e.map((e,n)=>(0,W.jsxs)(`li`,{"data-me":e.by===`me`,children:[e.by===`peer`&&(0,W.jsx)(`small`,{children:t}),(0,W.jsx)(`span`,{children:e.text})]},`${e.at}-${n}`))]}),(0,W.jsx)(`div`,{className:`quick`,"aria-label":z(`빠른 말`,`Quick messages`),children:Ra().map(e=>(0,W.jsx)(Ha,{type:`button`,disabled:r,onClick:()=>{n(e),l.current?.focus()},children:e},e))}),(0,W.jsxs)(`form`,{onSubmit:e=>{e.preventDefault(),h()},children:[(0,W.jsx)(`input`,{ref:l,value:o,maxLength:120,placeholder:r?z(`연결을 기다리는 중`,`Waiting for connection`):z(`메시지 보내기`,`Message`),disabled:r,onChange:e=>s(e.target.value),"aria-label":z(`채팅 메시지`,`Chat message`),enterKeyHint:`send`,autoComplete:`off`}),(0,W.jsx)(Ha,{className:`send`,type:`submit`,disabled:r||!o.trim(),"aria-label":z(`보내기`,`Send`),title:z(`보내기`,`Send`),children:(0,W.jsx)(di,{name:`send`,size:`0.95em`})})]})]})})]})}var Va=t(F)`
  .badge {
    min-width: 1.4em;
    padding: 0 0.35em;
    font-weight: normal;
    color: ${P.ink};
    background: ${P.accent};
  }
`,Ha=t.button`
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex: none;
  height: ${La}px;
  padding: 0 0.65em;
  border: 0;
  font: inherit;
  font-size: 0.8em;
  white-space: nowrap;
  cursor: pointer;
  color: ${P.text};
  background: ${P.panelDeep};
  ${R(P.line)}
  &:hover:not(:disabled) {
    color: ${P.ice};
    ${R(P.accent)}
  }
  &:disabled {
    cursor: default;
    color: ${P.faint};
  }
`,Ua=t.div`
  position: fixed;
  inset: 0;
  z-index: 50;
  display: flex;
  align-items: flex-end;
  justify-content: center;
  background: rgba(4, 8, 18, 0.25);
  @media (min-width: 700px) {
    justify-content: flex-end;
    padding: 1em;
    background: none;
    pointer-events: none;
  }
`,Wa=t.div`
  display: flex;
  flex-direction: column;
  gap: 6px;
  width: 100%;
  height: min(40dvh, 19rem);
  padding: 8px 8px max(8px, env(safe-area-inset-bottom));
  pointer-events: auto;
  background: ${P.panel};
  ${R(P.lineStrong,`#040a16`)}
  @media (min-width: 700px) {
    width: 18rem;
    height: 21rem;
  }

  header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    min-height: ${La}px;
  }
  .x {
    width: ${La}px;
    padding: 0;
  }
  h3 {
    margin: 0;
    font-size: 0.85em;
    font-weight: normal;
    color: ${P.text};
    small {
      color: ${P.faint};
    }
  }
  ol {
    flex: 1;
    display: flex;
    flex-direction: column;
    gap: 6px;
    min-height: 0;
    margin: 0;
    padding: 8px;
    overflow-y: auto;
    overscroll-behavior: contain;
    list-style: none;
    background: ${P.panelDeep};
    ${R(P.line)}
  }
  li {
    display: flex;
    flex-direction: column;
    align-items: flex-start;
    gap: 2px;
    max-width: 82%;
    font-size: 0.82em;
    line-height: 1.4;
    word-break: break-word;
    small {
      font-size: 0.8em;
      color: ${P.faint};
    }
    span {
      padding: 3px 8px;
      color: ${P.text};
      background: ${P.panel};
      ${R(P.line)}
    }
  }
  li[data-me='true'] {
    align-self: flex-end;
    align-items: flex-end;
    span {
      color: ${P.ink};
      background: ${P.ice};
      ${R(P.ice)}
    }
  }
  li.empty {
    align-self: center;
    max-width: none;
    margin: auto 0;
    color: ${P.faint};
  }
  /* 빠른 말: 옆으로 밀어 보는 한 줄 (테두리가 잘리지 않게 위아래 1칸 여유) */
  .quick {
    display: flex;
    gap: 6px;
    overflow-x: auto;
    padding: 2px;
    margin: -2px;
    scrollbar-width: none;
    > button {
      height: 26px;
      font-size: 0.75em;
    }
  }
  form {
    display: flex;
    gap: 6px;
  }
  input {
    flex: 1;
    min-width: 0;
    height: ${La}px;
    padding: 0 8px;
    border: 0;
    font: inherit;
    font-size: 16px; /* 휴대폰에서 누를 때 화면이 커지지 않게 */
    color: ${P.text};
    background: ${P.panelDeep};
    ${R(P.line)}
    &:focus {
      outline: none;
      ${R(P.accent)}
    }
  }
  .send {
    width: ${36}px;
    padding: 0;
  }
`;function Ga(){let[e,t]=(0,H.useState)(xt);return[e,()=>t(e=>(Ze(!e),!e))]}function Ka(e,t=!1){let[n,r]=(0,H.useState)({sig:e,show:!0,wait:!1});n.sig!==e&&r({sig:e,show:t,wait:!t}),(0,H.useEffect)(()=>{if(!n.wait)return;let e=setTimeout(()=>r(e=>e.sig===n.sig?{...e,show:!0,wait:!1}:e),1600);return()=>clearTimeout(e)},[n.wait,n.sig]);let i=(0,H.useCallback)(e=>r(t=>({...t,show:e,wait:!1})),[]);return[n.sig===e?n.show:t,i]}function qa(e,t,n,r){let i=(0,H.useRef)(r);i.current=r;let a=n&&e&&t?e.auto?.(t)??null:null;(0,H.useEffect)(()=>{if(a===null)return;let e=setTimeout(()=>i.current(a),900);return()=>clearTimeout(e)},[a,t])}var Ja=(e,t)=>({text:e.length>22?e.slice(0,21)+`…`:e,key:t});function Ya(e,t){let[n,r]=(0,H.useState)(null),i=(0,H.useRef)(e);return(0,H.useEffect)(()=>{if(!e||e===i.current)return;r(e);let n=setTimeout(()=>r(null),t);return()=>clearTimeout(n)},[e,t]),n}function Xa(){let[e,t]=(0,H.useState)([]),n=Ya(e.at(-1),3200);return{log:e,send:e=>{let n=Ue(e);n&&t(e=>[...e,{text:n,by:`me`,at:Date.now()}].slice(-30))},bubble:n?Ja(n.text,n.at):void 0}}var Za=(e,t,n)=>t.sides[n]===`선공`||t.sides[n]===`후공`?z(`내 차례`,`Your turn`):z(`내 차례 (${t.sides[n]})`,`Your turn (${X(e,n)})`);function Qa({current:e,onPick:t,onClose:n}){let[r,i]=(0,H.useState)(xr);(0,H.useEffect)(()=>Sr(()=>i(!0)),[]),ti(n);let a=(0,H.useRef)(null);(0,H.useEffect)(()=>a.current?.focus(),[]);let o=Hr.filter(t=>t!==e);return(0,W.jsx)($a,{onClick:n,children:(0,W.jsxs)(`div`,{className:`card`,role:`dialog`,"aria-modal":`true`,"aria-label":z(`게임 바꾸기`,`Switch game`),onClick:e=>e.stopPropagation(),children:[(0,W.jsx)(fi,{className:`x`,icon:`close`,label:z(`닫기`,`Close`),onClick:n}),(0,W.jsx)(`h2`,{children:z(`게임 바꾸기`,`Switch game`)}),(0,W.jsx)(`p`,{children:z(`상대가 받으면 같은 방에서 바로 시작해요`,`Starts right away in this room once your opponent accepts`)}),(0,W.jsx)(`div`,{className:`grid`,children:Hr.map(n=>(0,W.jsxs)(`button`,{ref:n===o[0]?a:void 0,disabled:n===e,"aria-current":n===e,onClick:()=>t(n),children:[(0,W.jsx)(`img`,{src:li(n,r),alt:``}),(0,W.jsx)(`span`,{children:Y(n)}),n===e&&(0,W.jsx)(`small`,{children:z(`지금`,`Now`)})]},n))})]})})}var $a=t.div`
  /* 결과 창 (55)보다 위, 확인 창 (60)보다 아래 */
  ${ht}
  z-index: 58;

  .card {
    position: relative;
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 0.5em;
    width: min(24rem, 100%);
    padding: 1.2em 1em 1em;
    text-align: center;
    ${Xe}
  }
  .x {
    position: absolute;
    top: 0.3em;
    right: 0.3em;
  }
  h2 {
    margin: 0;
    font-size: 1.3em;
    font-weight: 400;
    color: ${P.ice};
  }
  p {
    margin: 0 0 0.4em;
    font-size: 0.85em;
    color: ${P.sub};
  }
  .grid {
    display: grid;
    grid-template-columns: repeat(3, 1fr);
    gap: 0.5em;
    width: 100%;
  }
  button {
    position: relative;
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 0.25em;
    padding: 0.6em 0.2em 0.5em;
    border: 0;
    font: inherit;
    font-size: 0.85em;
    color: ${P.text};
    cursor: pointer;
    background: ${P.panelDeep};
    ${R(P.line)}
    img {
      width: 60px;
      height: 45px;
      image-rendering: pixelated;
    }
    &:hover:not(:disabled),
    &:focus-visible {
      background: #17305a;
      ${R(P.lineStrong)}
    }
    &:disabled {
      cursor: default;
      opacity: 0.5;
    }
    small {
      position: absolute;
      top: 0.2em;
      right: 0.35em;
      font-size: 0.75em;
      color: ${P.ice};
    }
  }
`;function eo({kind:e,pending:t=!1,mode:n,onExit:r,online:i,players:a,status:o,notice:s,prompt:c,board:l,flat:u,extra:d,actions:f,newGame:p,resign:m,switchGame:h,chat:g,result:_}){let[v,y]=ni(),[b,x]=(0,H.useState)(!1),S=!!h?.enabled;(0,H.useEffect)(()=>{S||x(!1)},[S]);let C=async e=>{x(!1),h&&(!h.ask||await y(h.ask(e),z(`바꾸자고 청하기`,`Ask to switch`)))&&h.onPick(e)},[w,T]=(0,H.useState)(!1),[ee,E]=(0,H.useState)(!1),D=Zr[e];return(0,W.jsxs)(io,{children:[(0,W.jsxs)(`section`,{className:`side`,children:[(0,W.jsxs)(ao,{children:[(0,W.jsx)(F,{onClick:async()=>{(i!==`on`||await y(z(`대전에서 나갈까요? 연결이 끊겨요`,`Leave the match? You will be disconnected`),z(`나가기`,`Leave`),!0))&&r()},"aria-label":z(`나가기`,`Leave`),children:`←`}),(0,W.jsxs)(`div`,{className:`title`,children:[(0,W.jsx)(`b`,{children:t?z(`온라인 대전`,`Online match`):Y(e)}),(0,W.jsxs)(`small`,{children:[i&&(0,W.jsx)(`i`,{className:`dot`,"data-on":i===`on`}),n]})]}),D.views3d&&!t&&(0,W.jsx)(fi,{className:`view`,icon:u.on?`cube`:`flat`,label:u.on?z(`3D로 보기`,`3D view`):z(`평면으로 보기`,`Flat view`),onClick:u.toggle}),(0,W.jsx)(F,{className:D.views3d&&!t?`small`:`rules`,disabled:t,onClick:()=>T(!0),children:z(`규칙`,`Rules`)}),(0,W.jsx)(F,{className:`small`,onClick:()=>E(!0),children:z(`설정`,`Settings`)})]}),w&&(0,W.jsx)(yi,{kind:e,onClose:()=>T(!1)}),ee&&(0,W.jsx)(Fi,{onClose:()=>E(!1)}),(0,W.jsx)(oo,{children:a.map((e,t)=>(0,W.jsxs)(`div`,{className:`p`,"data-active":e.active,children:[(0,W.jsx)(`img`,{className:`chip`,src:e.icon,alt:``}),(0,W.jsxs)(`div`,{className:`who`,children:[(0,W.jsx)(`span`,{children:e.name}),(e.took?.length||e.lead)&&(0,W.jsxs)(`span`,{className:`took`,"aria-label":z(`잡은 기물 ${e.took?.length??0}개`,`${e.took?.length??0} captured`),children:[e.took?.map((e,t)=>(0,W.jsx)(`img`,{src:e,alt:``},t)),!!e.lead&&(0,W.jsxs)(`b`,{children:[`+`,e.lead]})]})]}),e.bubble&&(0,W.jsx)(`em`,{children:e.bubble.text},e.bubble.key)]},t))}),(0,W.jsx)(`p`,{className:`status`,role:`status`,children:o}),s&&(0,W.jsx)(`p`,{className:`notice`,children:s}),!_&&c]}),(0,W.jsx)(`section`,{className:`stage`,children:(0,W.jsx)(H.Suspense,{fallback:null,children:l})}),(0,W.jsx)(`section`,{className:`bar`,children:(0,W.jsxs)(so,{children:[D.extra&&d&&(0,W.jsx)(F,{disabled:!d.enabled,onClick:d.onPress,children:bt(D.extra.label)}),f,(0,W.jsx)(F,{disabled:!p.enabled,onClick:async()=>(!p.ask||await y(p.ask,z(`새 판`,`New game`)))&&p.onNew(),children:p.label}),h&&(0,W.jsx)(F,{disabled:!h.enabled,onClick:()=>x(!0),children:h.label}),m&&(0,W.jsx)(F,{$tone:`red`,disabled:!m.enabled,onClick:async()=>await y(z(`기권할까요?`,`Resign?`),z(`기권`,`Resign`),!0)&&m.onResign(),children:z(`기권`,`Resign`)}),g]})}),_&&!b&&!v&&!w&&!ee&&(0,W.jsx)(to,{..._,other:h&&{label:z(`다른 게임`,`Other game`),disabled:!h.enabled,onClick:()=>x(!0)}}),b&&h&&(0,W.jsx)(Qa,{current:e,onPick:C,onClose:()=>x(!1)}),v]})}function to({title:e,sub:t,again:n,other:r,onView:i,prompt:a}){let o=(0,H.useRef)(null);return(0,H.useEffect)(()=>{let e=document.activeElement;e&&(e.tagName===`INPUT`||e.tagName===`TEXTAREA`)||matchMedia(`(pointer: coarse)`).matches||o.current?.focus()},[]),ti(i),(0,W.jsx)(lo,{role:`dialog`,"aria-modal":`true`,"aria-label":e,children:(0,W.jsxs)(`div`,{className:`card`,children:[(0,W.jsx)(fi,{className:`x`,icon:`close`,label:z(`닫기`,`Close`),onClick:i}),(0,W.jsx)(`h2`,{children:e}),t&&(0,W.jsx)(`p`,{children:t}),a,(0,W.jsxs)(`div`,{className:`row`,children:[(0,W.jsx)(F,{ref:o,$tone:`ice`,disabled:n.disabled,onClick:n.onClick,children:n.label}),r&&(0,W.jsx)(F,{disabled:r.disabled,onClick:r.onClick,children:r.label})]})]})})}var no=r`
  0% { opacity: 0; transform: translate(-50%, 0.3em) scale(0.9); }
  15%, 85% { opacity: 1; transform: translate(-50%, 0) scale(1); }
  100% { opacity: 0; transform: translate(-50%, -0.3em); }
`,ro=r`
  from { opacity: 0; transform: translateY(0.6em); }
  to { opacity: 1; transform: none; }
`,io=t.main`
  position: relative;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0.6em;
  min-height: 100dvh;
  padding: max(0.8em, env(safe-area-inset-top)) 0.8em 0;
  overflow-x: hidden;
  user-select: none;

  .side,
  .bar {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 0.6em;
    width: min(40rem, 100%);
  }
  /* 판: 남은 자리 가운데 */
  .stage {
    flex: 1;
    display: flex;
    align-items: center;
    justify-content: center;
    width: 100%;
    min-height: 0;
  }
  /* 단추 줄: 아래 (휴대폰은 화면 아래에 붙여 엄지로) */
  .bar {
    padding-bottom: max(1em, env(safe-area-inset-bottom));
  }
  ${vt} {
    .bar {
      position: sticky;
      bottom: 0;
      z-index: 5;
      padding-top: 0.5em;
      background: ${P.bg};
    }
  }
  /* 휴대폰 가로: 판은 왼쪽, 나머지는 오른쪽 */
  @media (orientation: landscape) and (max-height: 540px) {
    display: grid;
    grid-template-columns: 1fr minmax(14rem, 38%);
    grid-template-rows: auto 1fr;
    grid-template-areas: 'stage side' 'stage bar';
    align-items: start;
    padding: max(0.5em, env(safe-area-inset-top))
      max(0.8em, env(safe-area-inset-right)) 0.5em
      max(0.8em, env(safe-area-inset-left));
    .side {
      grid-area: side;
      width: 100%;
    }
    .stage {
      grid-area: stage;
      height: 100%;
    }
    .bar {
      grid-area: bar;
      position: static;
      width: 100%;
      align-self: end;
    }
  }

  .status {
    margin: 0;
    font-size: 0.95em;
    font-weight: 650;
    color: ${P.ice};
  }
  .notice {
    margin: 0;
    padding: 0.4em 0.8em;
    font-size: 0.85em;
    color: ${P.sub};
    background: ${P.panelDeep};
  }
`,ao=t.header`
  display: flex;
  align-items: center;
  gap: 0.8em;
  width: min(40rem, 100%);

  .title {
    display: flex;
    flex-direction: column;
    b {
      font-size: 1.15em;
    }
    small {
      display: flex;
      align-items: center;
      gap: 0.35em;
      font-size: 0.75em;
      color: ${P.sub};
    }
  }
  .rules,
  .view {
    margin-left: auto;
    font-size: 0.85em;
  }
  .small {
    font-size: 0.85em;
  }
  .dot {
    width: 0.5em;
    height: 0.5em;
    border-radius: 50%;
    background: ${P.red};
  }
  .dot[data-on='true'] {
    background: #5fd39a;
  }
`,oo=t.div`
  display: flex;
  gap: 0.5em;
  width: min(40rem, 100%);

  .p {
    position: relative;
    flex: 1;
    display: flex;
    align-items: center;
    gap: 0.55em;
    min-width: 0;
    padding: 0.6em 0.8em;
    ${Le}
    color: ${P.sub};
    transition:
      box-shadow 0.2s,
      color 0.2s;
  }
  .who {
    display: flex;
    flex-direction: column;
    min-width: 0;
    > span:first-child {
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
    }
  }
  /* 잡은 기물: 작은 그림 줄 + 점수 차 */
  .took {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 1px;
    min-height: 14px;
    img {
      height: 14px;
      width: auto;
      image-rendering: pixelated;
    }
    b {
      margin-left: 4px;
      font-weight: 400;
      font-size: 0.8em;
      color: ${P.ice};
    }
  }
  .p[data-active='true'] {
    color: ${P.text};
    background: #15305a;
    ${R(P.accent)}
  }
  .chip {
    flex-shrink: 0;
    width: auto;
    height: 28px;
    image-rendering: pixelated;
  }
  em {
    position: absolute;
    left: 50%;
    bottom: calc(100% + 0.3em);
    z-index: 5;
    padding: 0.3em 0.7em;
    font-style: normal;
    font-size: 0.85em;
    white-space: nowrap;
    color: ${P.ink};
    background: ${P.ice};
    animation: ${no} 2.2s ease forwards;
    pointer-events: none;
  }
`,so=t.div`
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 0.5em;

  ${vt} {
    width: 100%;
    > * {
      flex: 1;
      padding: 0 0.6em;
    }
  }
`,co=t.div`
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: center;
  gap: 0.5em;
  padding: 0.5em 0.6em 0.5em 1em;
  background: ${P.panel};
  ${R(P.accent)}
  span {
    font-size: 0.9em;
  }
`,lo=t.div`
  position: fixed;
  inset: 0;
  /* 채팅 창 (50)보다 위: 결과 창이 보이는 맨 위 창이라 Esc도 이것부터 닫힘 */
  z-index: 55;
  display: flex;
  align-items: flex-end;
  justify-content: center;
  padding: 1em 1em max(14dvh, 1em + env(safe-area-inset-bottom));
  background: rgba(6, 11, 22, 0.4);

  .card {
    position: relative;
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 0.6em;
    min-width: min(20rem, 100%);
    padding: 1.4em 1.4em 1.2em;
    text-align: center;
    background: ${P.panel};
    ${R(P.lineStrong,`#040a16`)}
    animation: ${ro} 0.3s ease-out;
  }
  .x {
    position: absolute;
    top: 0.3em;
    right: 0.3em;
  }
  h2 {
    margin: 0;
    font-size: 2em;
    font-weight: 400;
    color: ${P.ice};
  }
  p {
    margin: 0 0 0.5em;
    color: ${P.sub};
  }
  .row {
    display: flex;
    flex-wrap: wrap;
    justify-content: center;
    gap: 0.5em;
  }
`;function uo({kind:e,level:t,side:n=0,resume:r,onExit:i}){let a=Xa(),o=ot[e],s=Zr[e],c=()=>n===`random`?Math.random()<.5?0:1:n,[l,u]=(0,H.useState)(()=>r?.game??o.init()),[d,f]=(0,H.useState)(()=>r?.me??c()),[p,m]=Ga(),h=o.winner(l),[g,_]=Ka(`${h}`),v=h===null&&o.toMove(l)===d,y=h===null&&!v,b=1-d;(0,H.useEffect)(()=>$e({kind:e,level:t,me:d,game:l}),[e,t,d,l]),(0,H.useEffect)(()=>{if(!y)return;let n=!0,r,i=performance.now(),a=s.cpuDelay(l);return Ia(e,l,t).then(e=>{n&&(r=setTimeout(()=>{u(t=>t===l?o.play(t,e)??o.play(t,o.legal(t)[0])??t:t),Je()},Math.max(0,a-(performance.now()-i))))}),()=>{n=!1,clearTimeout(r),Fa()}},[y,l,t,e,o,s]);let x=(0,H.useCallback)(e=>u(t=>o.toMove(t)===d?o.play(t,e)??t:t),[o,d]);qa(o,l,v,x);let S=()=>{f(c()),u(o.init())},C=(0,H.useMemo)(()=>qe(o,l,d),[o,l,d]),w=(0,H.useMemo)(()=>!!s.extra&&v&&o.play(l,s.extra.move)!==null,[s,o,l,v]);return(0,W.jsx)(eo,{kind:e,mode:z(`컴퓨터 · ${Kr(t)}`,`Computer · ${Kr(t)}`),onExit:i,players:[{icon:s.icon(d),name:z(`나 (${X(e,d)})`,`You (${X(e,d)})`),active:v,bubble:a.bubble,...s.took?.(l,d)},{icon:s.icon(b),name:z(`컴퓨터 (${X(e,b)})`,`Computer (${X(e,b)})`),active:y,...s.took?.(l,b)}],status:h===null?y?z(`컴퓨터가 생각하는 중…`,`Computer is thinking…`):`${Za(e,o,d)}${s.note(l)}`:z(`판이 끝났어요`,`Game over`),board:(0,W.jsx)(s.Board,{game:l,playable:v,me:d,hotSeat:!1,flat:p,onMove:x}),flat:{on:p,toggle:m},extra:{enabled:w,onPress:()=>s.extra&&x(s.extra.move)},actions:(0,W.jsx)(W.Fragment,{children:(0,W.jsx)(F,{disabled:!C,onClick:()=>u(e=>Pe(o,e,d)),children:z(`무르기`,`Undo`)})}),newGame:{label:z(`새 판`,`New game`),enabled:l.moves.length>0,ask:h===null?z(`새 판을 시작할까요? 지금 판은 사라져요`,`Start a new game? The current game will be lost`):null,onNew:S},chat:(0,W.jsx)(Ba,{log:a.log,peer:z(`컴퓨터`,`Computer`),onSend:a.send}),result:h!==null&&g?{title:h===`draw`?z(`무승부`,`Draw`):h===d?z(`이겼어요`,`You won`):z(`졌어요`,`You lost`),sub:s.reason(l),again:{label:z(`한 판 더`,`Rematch`),onClick:S},onView:()=>_(!1)}:null})}function fo({kind:e,onExit:t}){let n=Xa(),r=ot[e],i=Zr[e],[a,o]=(0,H.useState)(()=>he(e)??r.init());(0,H.useEffect)(()=>_(e,a),[e,a]);let[s,c]=Ga(),l=r.winner(a),[u,d]=Ka(`${l}`),f=r.toMove(a),p=l===null,m=(0,H.useCallback)(e=>o(t=>r.play(t,e)??t),[r]);qa(r,a,p,m);let h=()=>o(r.init()),g=t=>({icon:i.icon(t),name:X(e,t),active:p&&f===t,...i.took?.(a,t)});return(0,W.jsx)(eo,{kind:e,mode:z(`한 화면 2인`,`Two players, one screen`),onExit:t,players:[{...g(0),bubble:n.bubble},g(1)],status:p?z(`${r.sides[f]} 차례${i.note(a)}`,`${X(e,f)} to move${i.note(a)}`):z(`판이 끝났어요`,`Game over`),board:(0,W.jsx)(i.Board,{game:a,playable:p,me:0,hotSeat:!0,flat:s,onMove:m}),flat:{on:s,toggle:c},extra:{enabled:!!i.extra&&p&&r.play(a,i.extra.move)!==null,onPress:()=>i.extra&&m(i.extra.move)},actions:(0,W.jsx)(W.Fragment,{children:(0,W.jsx)(F,{disabled:!qe(r,a,null),onClick:()=>o(e=>Pe(r,e,null)),children:z(`무르기`,`Undo`)})}),newGame:{label:z(`새 판`,`New game`),enabled:a.moves.length>0,ask:p?z(`새 판을 시작할까요? 지금 판은 사라져요`,`Start a new game? The current game will be lost`):null,onNew:h},chat:(0,W.jsx)(Ba,{log:n.log,peer:z(`상대`,`Opponent`),onSend:n.send}),result:!p&&u?{title:l===`draw`?z(`무승부`,`Draw`):z(`${r.sides[l]} 승리`,`${X(e,l)} wins`),sub:i.reason(a),again:{label:z(`한 판 더`,`Rematch`),onClick:h},onView:()=>d(!1)}:null})}function po(e){if(!e)return!1;if(e.endsWith(`.local`))return!0;let t=e.match(/^(\d+)\.(\d+)\./);if(t){let[e,n]=[+t[1],+t[2]];return e===10||e===172&&n>=16&&n<=31||e===192&&n===168||e===169&&n===254}return/^f[cd]|^fe80/i.test(e)}async function mo(e){let t=await e.getStats(),n;if(t.forEach(e=>{e.type===`transport`&&e.selectedCandidatePairId&&(n=t.get(e.selectedCandidatePairId))}),n||t.forEach(e=>{e.type===`candidate-pair`&&e.state===`succeeded`&&(e.nominated||e.selected)&&(n=e)}),!n)return null;let r=t.get(n.localCandidateId),i=t.get(n.remoteCandidateId);if(!r||!i)return null;let a=typeof n.currentRoundTripTime==`number`?Math.round(n.currentRoundTripTime*1e3):null;if(r.candidateType===`relay`||i.candidateType===`relay`)return{kind:`relay`,rtt:a};let o=e=>e.candidateType===`host`||po(e.address??e.ip);return{kind:o(r)&&o(i)?`lan`:`direct`,rtt:a}}function ho(e,t){let[n,r]=(0,H.useState)(null);return(0,H.useEffect)(()=>{if(!t)return r(null);let n=!0,i=async()=>{let t=e.pc;if(t)try{let e=await mo(t);n&&r(e)}catch{}};i();let a=setInterval(i,3e3);return()=>{n=!1,clearInterval(a)}},[e,t]),n}function go({link:e,role:t,kind:n,name:r,resume:i,onExit:a,onReconnect:o}){let s=(0,H.useRef)(i??ft(t,t===`host`?n:null)),[,c]=(0,H.useReducer)(e=>e+1,0),l=(0,H.useCallback)(t=>{let n=t(s.current);s.current=n.s,n.send.forEach(t=>e.send(t)),c()},[e]),u=s.current,[d,f]=(0,H.useState)(e.state),[p,m]=Ga();rn(),(0,H.useEffect)(()=>{let t=e.state;return e.onState=n=>{n===`open`&&t===`unstable`&&e.send(Te(r)),t=n,f(n)},f(e.state),e.listen(e=>l(t=>ke(t,e))),e.send(Te(r)),()=>{e.listen(null),e.onState=()=>{}}},[e,r,l]);let h=te(u),g=u.game?.moves.length??0,_=(0,H.useRef)(g);(0,H.useEffect)(()=>{h&&g>_.current&&Je(),_.current=g},[h,g]),(0,H.useEffect)(()=>ne(u),[u]);let v=D(u),[y,x]=Ka(`${v}|${u.round}`,!!u.resigned);(0,H.useEffect)(()=>{if(!u.notice)return;let e=setTimeout(()=>l(e=>S(e,{t:`dismiss`})),2600);return()=>clearTimeout(e)},[u.notice,l]);let C=Ya(u.chat.at(-1),3200),w=e=>C?.by===e?Ja(C.text,C.at):void 0,T=b(u),ee=1-T,E=u.peerName||z(`상대`,`Opponent`),O=d===`closed`||d===`failed`,k=d===`unstable`,re=ho(e,d===`open`),ie=re?` · ${re.kind===`lan`?z(`같은 와이파이`,`Same Wi-Fi`):re.kind===`direct`?z(`인터넷 직접`,`Direct`):z(`중계`,`Relayed`)}${re.rtt===null?``:` ${re.rtt}ms`}`:``,ae=!O&&!k,A=(0,H.useCallback)(e=>l(t=>S(t,e)),[l]),oe=(0,H.useCallback)(e=>A({t:`place`,i:e}),[A]),j=u.game,M=u.kind?ot[u.kind]:null,se=u.kind??`omok`,N=Zr[se],ce=j&&M?M.winner(j):null,le=j&&M?M.toMove(j):0,ue=xe(u)&&!O&&!k;qa(M,j,ue&&!u.ask,oe);let P=(0,H.useMemo)(()=>!!(M&&j&&qe(M,j,T)),[M,j,T]),de=u.resigned?u.resigned===`me`?{title:z(`기권했어요`,`You resigned`),sub:``}:{title:z(`이겼어요`,`You won`),sub:z(`상대 기권`,`Opponent resigned`)}:ce===null||!j?null:{title:ce===`draw`?z(`무승부`,`Draw`):ce===T?z(`이겼어요`,`You won`):z(`졌어요`,`You lost`),sub:N.reason(j)},fe=O?z(`연결이 끊겼어요`,`Disconnected`):k?z(`연결이 잠깐 끊겼어요. 다시 잇는 중…`,`Connection lost. Reconnecting…`):u.mismatch?z(`판본이 달라요. 새로 고침해 주세요`,`Version mismatch. Please refresh`):!u.started||!j||!M?z(`상대를 기다리는 중…`,`Waiting for opponent…`):v?z(`판이 끝났어요`,`Game over`):h?`${Za(se,M,T)}${N.note(j)}`:z(`${E} 차례`,`${E}'s turn`),pe=u.ask?.by===`me`,me=pe&&u.ask?.what===`rematch`&&!!u.ask.game,he=z(`바꾸기 청함…`,`Switch requested…`),ge=u.ask?.by===`peer`?(0,W.jsxs)(co,{role:`alertdialog`,"aria-label":z(`상대의 요청`,`Opponent request`),children:[(0,W.jsx)(`span`,{children:u.ask.game&&u.ask.game!==u.kind?z(`${Be(E,`이가`)} ${Be(Y(u.ask.game),`으로`)} 바꾸자고 해요${v?``:` (지금 판은 사라져요)`}`,`${E} wants to switch to ${Y(u.ask.game)}${v?``:` (this game will be lost)`}`):z(`${Be(E,`이가`)} ${u.ask.what===`undo`?`무르기를`:`새 판을`} 청했어요`,`${E} requested ${u.ask.what===`undo`?`an undo`:`a new game`}`)}),(0,W.jsx)(F,{$tone:`ice`,onClick:()=>A({t:`reply`,ok:!0}),children:z(`받기`,`Accept`)}),(0,W.jsx)(F,{onClick:()=>A({t:`reply`,ok:!1}),children:z(`거절`,`Decline`)})]}):null,_e=e=>u.kind?X(u.kind,e):`?`;return(0,W.jsx)(eo,{kind:se,pending:!u.kind,mode:(t===`host`?z(`온라인 · 방장`,`Online · Host`):z(`온라인`,`Online`))+ie,onExit:a,online:O?`off`:`on`,players:[{icon:N.icon(T),name:z(`나 (${_e(T)})`,`You (${_e(T)})`),active:u.started&&!v&&le===T,bubble:w(`me`),...j?N.took?.(j,T):{}},{icon:N.icon(ee),name:`${E} (${_e(ee)})`,active:u.started&&!v&&le!==T,bubble:w(`peer`),...j?N.took?.(j,ee):{}}],status:fe,notice:u.notice&&bt(u.notice),prompt:O?(0,W.jsxs)(co,{role:`alert`,children:[(0,W.jsx)(`span`,{children:u.started?z(`판은 저장돼 있어요. 새 코드로 다시 연결하면 이어서 둬요`,`The game is saved. Reconnect with a new code to continue`):z(`연결이 끊겼어요`,`Disconnected`)}),u.started&&(0,W.jsx)(F,{$tone:`ice`,onClick:()=>o(u),children:z(`다시 연결`,`Reconnect`)})]}):ge,board:j?(0,W.jsx)(N.Board,{game:j,playable:ue,me:T,hotSeat:!1,flat:p,onMove:oe}):null,flat:{on:p,toggle:m},extra:{enabled:!!N.extra&&!!M&&!!j&&ue&&M.play(j,N.extra.move)!==null,onPress:()=>N.extra&&oe(N.extra.move)},actions:(0,W.jsx)(F,{disabled:!ae||v||!!u.ask||!P,onClick:()=>A({t:`ask`,what:`undo`}),children:pe&&u.ask?.what===`undo`?z(`무르기 청함…`,`Undo requested…`):z(`무르기`,`Undo`)}),newGame:{label:pe&&u.ask?.what===`rematch`&&!me?z(`새 판 청함…`,`New game requested…`):z(`새 판`,`New game`),enabled:ae&&!u.ask&&u.started,ask:v?null:z(`상대에게 새 판을 청할까요? 받으면 지금 판은 사라져요`,`Ask your opponent for a new game? The current game will be lost if accepted`),onNew:()=>A({t:`ask`,what:`rematch`})},switchGame:{label:me?he:z(`다른 게임`,`Other game`),enabled:ae&&!u.ask&&u.started,ask:v?null:e=>z(`상대에게 ${Be(Y(e),`으로`)} 바꾸자고 청할까요? 받으면 지금 판은 사라져요`,`Ask your opponent to switch to ${Y(e)}? The current game will be lost if accepted`),onPick:e=>A({t:`ask`,what:`rematch`,game:e})},resign:{enabled:ae&&!v&&u.started,onResign:()=>A({t:`resign`})},chat:(0,W.jsx)(Ba,{log:u.chat,peer:E,disabled:!ae,onSend:e=>A({t:`chat`,text:e})}),result:de&&y&&!O?{...de,again:{label:me?he:pe?z(`새 판 청함…`,`New game requested…`):z(`한 판 더 (순서 바꿔서)`,`Rematch (swap sides)`),disabled:!!u.ask,onClick:()=>A({t:`ask`,what:`rematch`})},onView:()=>x(!1),prompt:ge}:null})}var _o=G(()=>U(()=>import(`./TetrisGame-RFKDwNXW.js`),__vite__mapDeps([12,1,3,4,6]),import.meta.url)),vo=G(()=>U(()=>import(`./OgCard-CyvNbqvY.js`),__vite__mapDeps([13,1,3,4]),import.meta.url)),yo=G(()=>U(()=>import(`./Room-DhKP3pRC.js`),__vite__mapDeps([14,1,3,15,4]),import.meta.url)),bo=G(()=>U(()=>import(`./Connect-mRd5ZbAn.js`).then(e=>e.t),__vite__mapDeps([15,1,3,4]),import.meta.url)),xo=G(()=>U(()=>import(`./Connect-mRd5ZbAn.js`).then(e=>e.t).then(e=>({default:e.AnswerRelay})),__vite__mapDeps([15,1,3,4]),import.meta.url));function So(){let e=location.hash.match(/^#og=(\w+)$/)?.[1];if(e&&(e===`home`||Ge(e)))return{t:`og`,kind:e};let t=en();if(t)return{t:`connect`,role:`guest`,kind:null,code:t};let n=nn();if(n)return{t:`room`,role:`guest`,kind:null,code:n};let r=tn();if(r)return{t:`relay`,code:r};let i=ve();if(i?.t===`local`&&Zr[i.kind].hotSeat)return{t:`local`,kind:i.kind};if(i?.t===`ai`){let e=We();if(e)return{t:`ai`,kind:e.kind,level:e.level,resume:e}}return{t:`home`}}function Co(){Ve();let[e,t]=(0,H.useState)(So);(0,H.useEffect)(()=>{(en()||tn()||nn())&&history.replaceState(null,``,location.pathname+location.search);let e=()=>{if(!(en()||tn()||nn()))return;let e=So();history.replaceState(null,``,location.pathname+location.search),t(t=>t.t===`home`?e:t)};return addEventListener(`hashchange`,e),()=>removeEventListener(`hashchange`,e)},[]);let[n,r]=(0,H.useState)(d),[i,a]=(0,H.useState)(wt),[s,c]=(0,H.useState)(Et),[l,u]=(0,H.useState)(h);(0,H.useEffect)(()=>{fe(e.t===`local`?{t:`local`,kind:e.kind}:e.t===`ai`?{t:`ai`}:null)},[e]);let f=(0,H.useCallback)(()=>{location.hash&&history.replaceState(null,``,location.pathname+location.search),t(e=>(e.t===`online`&&e.link.close(),{t:`home`}))},[]),p=(0,H.useCallback)((e,n,r)=>i=>t({t:`online`,role:e,kind:n,link:i,resume:r}),[]),m=(0,H.useCallback)(e=>{t(t=>(t.t===`online`&&t.link.close(),{t:`room`,role:e.role,kind:e.kind,resume:e}))},[]);return(0,H.useEffect)(()=>sn(()=>{zr(),[_o,yo,bo].forEach(e=>e.preload())}),[]),(0,W.jsxs)(W.Fragment,{children:[(0,W.jsx)(o,{}),(0,W.jsx)(cn,{children:(0,W.jsxs)(H.Suspense,{fallback:null,children:[e.t===`home`&&(0,W.jsx)(Li,{name:n,onName:e=>{r(e),T(e)},level:i,onLevel:e=>{a(e),ce(e)},side:l,onSide:e=>{u(e),Ot(e)},kind:s,onKind:e=>{c(e),ae(e)},onPick:e=>{if(e===`solo`)return t({t:`solo`});s!==`tetris`&&(e===`ai`?($e(null),t({t:`ai`,kind:s,level:i})):e===`local`?t({t:`local`,kind:s}):(ne(null),t({t:`room`,role:e,kind:e===`host`?s:null})))},onResume:e=>t(e.t===`ai`?{t:`ai`,kind:e.save.kind,level:e.save.level,resume:e.save}:{t:`room`,role:e.session.role,kind:e.session.kind,resume:e.session})}),e.t===`local`&&(0,W.jsx)(fo,{kind:e.kind,onExit:f},e.kind),e.t===`ai`&&(0,W.jsx)(uo,{kind:e.kind,level:e.level,side:l,resume:e.resume,onExit:f}),e.t===`solo`&&(0,W.jsx)(_o,{onExit:f}),e.t===`og`&&(0,W.jsx)(vo,{kind:e.kind}),e.t===`relay`&&(0,W.jsx)(xo,{code:e.code,onHome:f}),e.t===`room`&&(0,W.jsx)(yo,{role:e.role,kind:e.kind,initial:e.code,resuming:!!e.resume,onReady:p(e.role,e.kind,e.resume),onManual:()=>t({t:`connect`,role:e.role,kind:e.kind,resume:e.resume}),onBack:f}),e.t===`connect`&&(0,W.jsx)(bo,{role:e.role,kind:e.kind,initial:e.code,resuming:!!e.resume,onReady:p(e.role,e.kind,e.resume),onBack:f}),e.t===`online`&&(0,W.jsx)(go,{link:e.link,role:e.role,kind:e.kind,name:n.trim(),resume:e.resume,onExit:f,onReconnect:m})]})})]})}Pi(),(0,jt.createRoot)(document.getElementById(`root`)).render((0,W.jsx)(H.StrictMode,{children:(0,W.jsx)(Co,{})}));export{Yn as C,qt as D,Qt as E,U as O,sr as S,rn as T,nr as _,Hr as a,$n as b,Ar as c,dr as d,Mr as f,Xn as g,Sr as h,ni as i,Mt as k,xr as l,ur as m,yi as n,Ur as o,cr as p,li as r,Y as s,Fi as t,lr as u,Jn as v,$t as w,Zn as x,rr as y};