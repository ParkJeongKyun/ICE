const __vite__mapDeps=(i,m=__vite__mapDeps,d=(m.f||(m.f=["./bundler-BVrr8Hdq.js","./rolldown-runtime-BLXQ4ufn.js","./Board-08S0rLxQ.js","./vendor-CM7FbQQI.js","./store-DYWm7h47.js","./view3d-0blHXvBJ.js","./boardKit-C1_Wx7RL.js","./BattleBoard-CBptoVlj.js","./ChessBoard-B3vVB0Vj.js","./JanggiBoard-D0kMY22M.js","./OthelloBoard-ZpHFmv1H.js","./BaseballBoard-BJl3jUT-.js","./TetrisGame-DRmkAuKp.js","./Room-BL3z_iHh.js","./Connect-D5CdyBqx.js"])))=>i.map(i=>d[i]);
import{r as e}from"./rolldown-runtime-BLXQ4ufn.js";import{i as t,o as n,r,s as i,t as a}from"./vendor-CM7FbQQI.js";import{$ as o,A as s,Bt as c,C as l,Cn as u,D as d,Dt as f,En as p,Et as m,F as h,Ft as g,G as _,Gt as v,H as y,Ht as b,I as x,It as S,J as C,Jt as w,K as T,Kt as E,L as D,Lt as O,M as ee,Mt as k,N as te,Nt as A,O as ne,Ot as re,P as ie,Pt as j,Q as ae,Rt as M,S as oe,Sn as se,St as ce,Tn as le,Tt as ue,U as N,Ut as P,V as F,Vt as I,W as L,Wt as R,X as de,Xt as fe,Y as pe,Yt as me,Z as he,Zt as ge,_ as _e,_n as ve,_t as ye,an as be,at as xe,b as Se,bn as Ce,bt as we,c as Te,cn as Ee,ct as De,d as Oe,dn as ke,dt as Ae,en as je,et as Me,fn as Ne,ft as Pe,g as Fe,gt as Ie,h as Le,hn as Re,ht as ze,i as Be,in as Ve,j as He,jt as Ue,k as We,kt as Ge,l as Ke,ln as qe,m as Je,mn as Ye,n as Xe,nn as Ze,o as Qe,on as $e,ot as et,p as tt,pn as nt,q as rt,qt as it,r as at,rn as ot,s as st,st as z,t as ct,tn as lt,u as ut,ut as dt,vn as ft,vt as pt,w as mt,wn as ht,x as gt,xn as _t,xt as vt,y as yt,yn as bt,yt as xt,z as St,zt as Ct}from"./store-DYWm7h47.js";(function(){let e=document.createElement(`link`).relList;if(e&&e.supports&&e.supports(`modulepreload`))return;for(let e of document.querySelectorAll(`link[rel="modulepreload"]`))n(e);new MutationObserver(e=>{for(let t of e)if(t.type===`childList`)for(let e of t.addedNodes)e.tagName===`LINK`&&e.rel===`modulepreload`&&n(e)}).observe(document,{childList:!0,subtree:!0});function t(e){let t={};return e.integrity&&(t.integrity=e.integrity),e.referrerPolicy&&(t.referrerPolicy=e.referrerPolicy),t.credentials=e.crossOrigin===`use-credentials`?`include`:e.crossOrigin===`anonymous`?`omit`:`same-origin`,t}function n(e){if(e.ep)return;e.ep=!0;let n=t(e);fetch(e.href,n)}})();var B=e(i(),1),wt=n(),Tt={iceServers:[{urls:`stun:stun.l.google.com:19302`},{urls:`stun:stun.cloudflare.com:3478`}]},Et=`modulepreload`,Dt=function(e,t){return new URL(e,t).href},Ot={},kt={},At=function(e){return e.pathname.endsWith(`.css`)},jt=function(e,t,n){if(t in e)return e[t];let r=n();if(!r){e[t]=void 0;return}let i=r.then(()=>{e[t]=void 0},n=>{throw delete e[t],n});return e[t]=i,i},V=function(e,t,n){let r=Promise.resolve();if(t&&t.length>0){let e,i=document.querySelector(`meta[property=csp-nonce]`),a=i?.nonce||i?.getAttribute(`nonce`);function o(e){return Promise.all(e.map(e=>Promise.resolve(e).then(e=>({status:`fulfilled`,value:e}),e=>({status:`rejected`,reason:e}))))}function s(e){return import.meta.resolve?new URL(import.meta.resolve(e)):new URL(e,import.meta.url)}r=o(t.map(t=>{t=Dt(t,n);let r=s(t),i=At(r);return jt(Ot,r.href,()=>{if(e===void 0){e={all:new Set,styles:new Set};let t=document.getElementsByTagName(`link`);for(let n=t.length-1;n>=0;n--){let r=t[n];e.all.add(r.href),r.rel===`stylesheet`&&e.styles.add(r.href)}}let t=i?e.styles:e.all,n=i?kt[r.href]:void 0;if(!n&&t.has(r.href))return;let o=document.createElement(`link`);if(o.rel=i?`stylesheet`:Et,i||(o.as=`script`),o.crossOrigin=``,o.href=r.href,a&&o.setAttribute(`nonce`,a),n&&delete kt[r.href],n?.isConnected?n.replaceWith(o):document.head.appendChild(o),i)return new Promise((e,t)=>{let n=i=>{o.removeEventListener(`load`,n),o.removeEventListener(`error`,n),i.type===`error`?(kt[r.href]=o,t(Error(`Unable to preload CSS for ${r}`))):e(i)};o.addEventListener(`load`,n),o.addEventListener(`error`,n)})})}).filter(e=>e!==void 0))}function i(e){let t=new Event(`vite:preloadError`,{cancelable:!0});if(t.payload=e,window.dispatchEvent(t),!t.defaultPrevented)throw e}return r.then(t=>{for(let e of t||[])e.status===`rejected`&&i(e.reason);return e().catch(i)})},Mt=`23456789ABCDEFGHJKMNPQRSTUVWXYZ`,Nt=`ice-board-0x1ce-`,Pt=3e4,Ft=18e4,It=1e4,Lt=6e3,Rt=`\0bye`,zt=()=>Array.from(crypto.getRandomValues(new Uint8Array(6)),e=>Mt[e%31]).join(``);function Bt(e){let t=e.match(/#room=([A-Za-z0-9]+)/),n=(t?t[1]:e).replace(/[\s-]/g,``).toUpperCase();return n.length===6&&[...n].every(e=>Mt.includes(e))?n:null}function Vt(e){return e===`peer-unavailable`?_(`방을 찾지 못했어요. 방 번호를 확인하거나 방장에게 새 방을 만들어 달라고 해 주세요`,`Room not found. Check the room code or ask the host to create a new room.`):e===`browser-incompatible`?_(`이 브라우저에서는 직접 연결을 쓸 수 없어요. 다른 브라우저로 열어 주세요`,`This browser doesn't support direct connections. Please open it in another browser.`):_(`연결 서버에 닿지 못했어요. 잠시 뒤 다시 하거나 아래 [코드로 연결]을 써 주세요`,`Couldn't reach the connection server. Try again later or use [Connect with codes] below.`)}var Ht=15e3,Ut=new Set([`network`,`socket-error`,`socket-closed`,`disconnected`]);async function Wt(e){let{Peer:t}=await V(async()=>{let{Peer:e}=await import(`./bundler-BVrr8Hdq.js`);return{Peer:e}},__vite__mapDeps([0,1]),import.meta.url),n=e?new t(e,{config:Tt,debug:0}):new t({config:Tt,debug:0});try{await new Promise((e,t)=>{let r=setTimeout(()=>t({type:`timeout`}),Ht);n.once(`open`,()=>{clearTimeout(r),e()}),n.once(`error`,e=>{clearTimeout(r),t(e)})})}catch(e){throw n.destroy(),e}return n}var Gt=class e{peer;code;room;state=`waiting`;onState=()=>{};problem=null;conn=null;inbox=[];handler=null;opened=!1;token;timer;deadline;tries=0;grace;backoff=1e3;again;constructor(e,t,n=null){this.peer=e,this.code=t,this.room=n,this.token=n?zt()+zt():null,globalThis.__iceLinks?.push(this),e.on(`error`,e=>{if(this.opened)return;let t=e.type??``;Ut.has(t)||t!==`webrtc`&&t!==`negotiation-failed`&&(this.problem=Vt(t),this.set(`failed`))}),e.on(`disconnected`,()=>this.rejoin()),e.on(`open`,()=>{this.backoff=1e3,this.room&&this.state===`unstable`&&!this.conn&&this.retry()}),addEventListener(`online`,this.wake),document.addEventListener(`visibilitychange`,this.wake),addEventListener(`pagehide`,this.farewell)}get done(){return this.state===`closed`||this.state===`failed`}rejoin(){this.done||this.peer.destroyed||(clearTimeout(this.again),this.again=setTimeout(()=>{this.peer.disconnected&&!this.peer.destroyed&&!this.done&&this.peer.reconnect()},this.backoff),this.backoff=Math.min(15e3,this.backoff*2))}wake=()=>{document.visibilityState===`hidden`||this.done||(this.peer.disconnected&&!this.peer.destroyed?(this.backoff=1e3,clearTimeout(this.again),this.peer.reconnect()):this.room&&this.state===`unstable`&&!this.conn&&this.retry())};farewell=()=>{this.conn?.open&&this.conn.send(Rt)};get pc(){return this.conn?.peerConnection??null}static async host(){for(let t=0;;t++){let n=zt();try{let t=new e(await Wt(Nt+n),n);return t.peer.on(`connection`,e=>t.incoming(e)),t}catch(e){if(e.type!==`unavailable-id`||t>=4)throw Error(Vt(e.type??``))}}}static async join(t){let n;try{n=await Wt()}catch(e){throw Error(Vt(e.type??``))}let r=new e(n,null,t);return r.use(r.dial()),r}dial(){return this.peer.connect(Nt+this.room,{reliable:!0,serialization:`raw`,metadata:{token:this.token}})}incoming(e){if(this.done)return void e.close();let t=e.metadata?.token;if(!this.opened)return this.conn?.close(),this.token=typeof t==`string`?t:null,this.use(e);if(!this.token||t!==this.token)return void e.close();let n=this.conn;this.conn=null,n?.close(),this.set(`unstable`),this.deadline===void 0&&(this.deadline=setTimeout(()=>{this.state===`unstable`&&this.set(`closed`)},Ft)),this.use(e)}retry(){if(!(this.done||!this.room||this.conn)){if(this.peer.disconnected)return this.wake();this.use(this.dial())}}use(e){this.conn=e;let t=this.opened;t||this.set(`connecting`),clearTimeout(this.timer),this.timer=setTimeout(()=>{this.conn!==e||e.open||(t?(this.conn=null,e.close(),this.redial()):this.code?this.backToWaiting(e):this.set(`failed`))},t?It:Pt),e.on(`open`,()=>{if(this.conn!==e)return;this.opened=!0,clearTimeout(this.timer),clearTimeout(this.deadline),this.deadline=void 0,this.tries=0,clearTimeout(this.grace),this.set(`open`);let t=e.peerConnection;t?.addEventListener(`connectionstatechange`,()=>{if(this.conn!==e)return;let n=t.connectionState;n===`failed`?this.lost(e):n===`disconnected`?(this.set(`unstable`),clearTimeout(this.grace),this.grace=setTimeout(()=>this.lost(e),Lt)):n===`connected`&&(clearTimeout(this.grace),this.set(`open`))})}),e.on(`data`,t=>{if(this.conn!==e)return;if(t===Rt){this.conn=null,this.set(`closed`);return}let n=typeof t==`string`?he(t):null;n&&(this.handler?this.handler(n):this.inbox.push(n))}),e.on(`close`,()=>{this.conn===e&&(this.opened?this.lost(e):this.code||this.set(`closed`))}),e.on(`error`,()=>{if(this.conn===e){if(this.opened)return this.lost(e);this.code?this.backToWaiting(e):this.set(`failed`)}})}lost(e){this.conn!==e||this.done||(this.conn=null,clearTimeout(this.grace),clearTimeout(this.timer),e.close(),this.set(`unstable`),this.deadline===void 0&&(this.deadline=setTimeout(()=>{this.state===`unstable`&&this.set(`closed`)},Ft)),this.redial())}redial(){this.room&&!this.done&&(clearTimeout(this.timer),this.timer=setTimeout(()=>this.retry(),this.tries++===0?0:2e3))}backToWaiting(e){clearTimeout(this.timer),e.close(),this.conn===e&&(this.conn=null),this.done||(this.state=`waiting`,this.onState(`waiting`))}set(e){this.state===e||this.done||(this.state=e,this.onState(e),this.done&&this.cleanup())}cleanup(){clearTimeout(this.timer),clearTimeout(this.deadline),clearTimeout(this.grace),clearTimeout(this.again),removeEventListener(`online`,this.wake),document.removeEventListener(`visibilitychange`,this.wake),removeEventListener(`pagehide`,this.farewell)}listen(e){if(this.handler=e,!e)return;let t=this.inbox;this.inbox=[],t.forEach(e)}send(e){this.conn?.open&&this.conn.send(JSON.stringify(e))}close(){let e=this.conn;this.conn=null,this.state=`closed`,this.cleanup(),e?.open&&e.send(Rt),setTimeout(()=>{e?.close(),this.peer.destroy()},e?.open?150:0)}},Kt=(e,t)=>`${location.href.split(`#`)[0]}#${e}=${t}`,qt=()=>location.hash.startsWith(`#join=`)?location.hash.slice(6):null,Jt=()=>location.hash.startsWith(`#answer=`)?location.hash.slice(8):null,Yt=()=>Bt(location.hash);function Xt(){(0,B.useEffect)(()=>{let e=null,t=!0,n=async()=>{try{let n=await navigator.wakeLock?.request(`screen`);t?e=n??null:n?.release()}catch{}},r=()=>document.visibilityState===`visible`&&void n();return n(),document.addEventListener(`visibilitychange`,r),()=>{t=!1,document.removeEventListener(`visibilitychange`,r),e?.release()}},[])}var H=a(),Zt=`ice-board/reloaded`;function Qt(){try{let e=Number(sessionStorage.getItem(Zt))||0;if(Date.now()-e<1e4)return!1;sessionStorage.setItem(Zt,String(Date.now()))}catch{return!1}return location.reload(),!0}function U(e){let t=null,n=()=>t??=e().catch(e=>{throw t=null,e}),r=(0,B.lazy)(()=>n().catch(e=>{if(Qt())return new Promise(()=>{});throw e}));return Object.assign(r,{preload:()=>void n().catch(()=>{})})}function $t(e){let t=window;t.requestIdleCallback?t.requestIdleCallback(e,{timeout:4e3}):setTimeout(e,1500)}var en=class extends B.Component{state={failed:!1};static getDerivedStateFromError(){return{failed:!0}}render(){return this.state.failed?(0,H.jsxs)(`div`,{role:`alert`,style:{display:`flex`,flexDirection:`column`,alignItems:`center`,justifyContent:`center`,gap:`1em`,minHeight:`100dvh`,padding:`1em`,textAlign:`center`,color:x.text},children:[(0,H.jsx)(`p`,{style:{margin:0},children:_(`화면을 불러오지 못했어요. 연결을 확인하고 새로 고침해 주세요`,`Couldn't load this screen. Check your connection and refresh.`)}),(0,H.jsx)(h,{$tone:`ice`,onClick:()=>location.reload(),children:_(`새로 고침`,`Refresh`)})]}):this.props.children}};function tn(){let[e,t]=(0,B.useState)(null),n=(0,B.useCallback)((e,n=!1)=>t({text:e,big:n,key:performance.now()}),[]);return(0,B.useEffect)(()=>{if(!e)return;let n=setTimeout(()=>t(null),e.big?2400:1100);return()=>clearTimeout(n)},[e]),[e&&(0,H.jsx)(an,{"data-big":e.big,role:`status`,children:e.text},e.key),n,(0,B.useCallback)(()=>t(null),[])]}var nn=r`
  0% { opacity: 0; transform: translate(-50%, -50%) scale(1.8); }
  12% { opacity: 1; transform: translate(-50%, -50%) scale(0.92); }
  20% { transform: translate(-50%, -50%) scale(1.04); }
  28%, 80% { opacity: 1; transform: translate(-50%, -50%) scale(1); }
  100% { opacity: 0; transform: translate(-50%, -62%) scale(1); }
`,rn=r`
  0%, 100% { color: #e9f7ff; }
  50% { color: #ffffff; }
`,an=t.div`
  position: absolute;
  left: 50%;
  top: 30%;
  z-index: 9;
  pointer-events: none;
  white-space: nowrap;
  font-size: 2.2em;
  color: #e9f7ff;
  /* 짙은 테두리 (밝은 얼음판 위에서도 읽히게) + 아래로 두 겹 얼음 두께 */
  text-shadow:
    -2px 0 0 #0b2440,
    2px 0 0 #0b2440,
    0 -2px 0 #0b2440,
    0 2px 0 #0b2440,
    -2px 2px 0 #0b2440,
    2px 2px 0 #0b2440,
    -2px -2px 0 #0b2440,
    2px -2px 0 #0b2440,
    0 4px 0 #7cc4f2,
    0 6px 0 #2f6591,
    0 8px 0 #0b2440;
  animation:
    ${nn} 1.1s steps(18) forwards,
    ${rn} 0.4s steps(2) infinite;
  &[data-big='true'] {
    font-size: 3em;
    animation:
      ${nn} 2.4s steps(30) forwards,
      ${rn} 0.4s steps(2) infinite;
  }
  @media (prefers-reduced-motion: reduce) {
    &,
    &[data-big='true'] {
      animation: none;
    }
    transform: translate(-50%, -50%);
  }
`,on=e=>e===0?_(`선공`,`1st`):_(`후공`,`2nd`),sn=e=>{let t=I(e);return t===`흑백 조커`?_(t,`Black joker`):t===`컬러 조커`?_(t,`Color joker`):t},cn=(e,t)=>(P(e)?100+e:w(e)*20+E(e))-(P(t)?100+t:w(t)*20+E(t)),ln=new Map;function un(e=0){let t=ln.get(e);if(t)return t;let n=document.createElement(`canvas`);n.width=10,n.height=14;let r=n.getContext(`2d`);r.fillStyle=e===0?`#9fd4f5`:`#f5b0b8`,r.fillRect(0,0,10,14),r.fillStyle=e===0?`#1b3a63`:`#6a1f2c`,r.fillRect(1,1,8,12),r.fillStyle=e===0?`#bfe8ff`:`#ffd6dc`;for(let[e,t]of[[4,3],[5,3],[3,6],[6,6],[4,9],[5,9],[4,6],[5,6]])r.fillRect(e,t,1,1);let i=n.toDataURL();return ln.set(e,i),i}function dn({c:e,back:t=!1,small:n=!1}){return t||e===void 0?(0,H.jsx)(gn,{"data-back":!0,"data-small":n,"aria-label":_(`뒷면`,`Card back`),children:(0,H.jsx)(`i`,{children:`❄`})}):P(e)?(0,H.jsxs)(gn,{"data-joker":e===53?`color`:`black`,"data-small":n,children:[(0,H.jsx)(`span`,{className:`corner`,children:`JK`}),(0,H.jsx)(`b`,{children:`❄`}),(0,H.jsx)(`span`,{className:`name`,children:e===53?`COLOR`:`JOKER`})]}):(0,H.jsxs)(gn,{"data-red":R(e),"data-small":n,children:[(0,H.jsxs)(`span`,{className:`corner`,children:[g[E(e)-1],(0,H.jsx)(`br`,{}),O[w(e)]]}),(0,H.jsx)(`b`,{children:O[w(e)]}),(0,H.jsxs)(`span`,{className:`corner end`,children:[g[E(e)-1],(0,H.jsx)(`br`,{}),O[w(e)]]})]})}function fn({game:e,playable:t,me:n,onMove:r}){let i=+(n===0),a=(0,B.useMemo)(()=>e.hands[n].slice().sort(cn),[e,n]),o=t&&e.turn===n&&e.dealt&&e.result===null,[s,l]=(0,B.useState)(null),[u,d,f]=tn();(0,B.useEffect)(()=>{o||l(null)},[o]);let p=(0,B.useRef)(null);(0,B.useEffect)(()=>{!e.dealt&&t&&e.turn===n&&p.current!==e&&(p.current=e,r(A+Math.floor(Math.random()*S)))},[e,t,n,r]);let m=(0,B.useRef)(e.moves.length);(0,B.useEffect)(()=>{l(null);let t=m.current;if(m.current=e.moves.length,e.moves.length!==t+1)return f();let n=e.moves.at(-1);if(n===1e3||n>=2048)return;let r=b(n);Ct(r)?d(_(`공격 +${e.attack}!`,`Attack +${e.attack}!`),e.attack>=5):E(r)===7?d(_(`${O[it(n)]}로 바꿈`,`Suit changed to ${O[it(n)]}`)):M(r)&&e.result===null&&d(_(`한 번 더!`,`One more!`))},[e,d,f]);let g=`${e.hands[0].length===1}${e.hands[1].length===1}`;(0,B.useEffect)(()=>{e.dealt&&e.result===null&&g.includes(`true`)&&d(_(`원카드!`,`One card!`),!0)},[g]);let v=t=>{if(o&&c(e,t)){if(E(t)===7)return l(t);r(t)}},y=e.dealt?me(e):void 0,x=e.suit;return(0,H.jsxs)(vn,{children:[(0,H.jsx)(`div`,{className:`stage`,children:(0,H.jsxs)(`div`,{className:`felt`,children:[(0,H.jsxs)(`div`,{className:`opp`,"aria-label":_(`상대 패 ${e.hands[i].length}장`,`Opponent hand: ${e.hands[i].length} cards`),children:[(0,H.jsx)(`div`,{className:`fan`,children:e.hands[i].slice(0,24).map((e,t)=>(0,H.jsx)(dn,{back:!0,small:!0},t))}),(0,H.jsxs)(`small`,{children:[on(i),` ·`,` `,_(`${e.hands[i].length}장`,`${e.hands[i].length} cards`)]})]}),(0,H.jsxs)(`div`,{className:`mid`,children:[(0,H.jsxs)(`div`,{className:`deck`,"aria-label":_(`더미 ${e.deck.length}장`,`Deck: ${e.deck.length} cards`),children:[e.deck.length?(0,H.jsx)(`div`,{className:`stack`,style:{"--n":Math.min(8,Math.ceil(e.deck.length/6))},children:(0,H.jsx)(dn,{back:!0})}):(0,H.jsx)(`div`,{className:`empty`}),(0,H.jsx)(`small`,{children:_(`${e.deck.length}장`,`${e.deck.length} cards`)})]}),(0,H.jsxs)(`div`,{className:`pile`,"aria-label":_(`바닥 카드`,`Discard pile`),children:[e.pile.slice(-3,-1).map((e,t)=>(0,H.jsx)(`div`,{className:`under`,style:{transform:`rotate(${pn(e)}deg)`},children:(0,H.jsx)(dn,{c:e})},`${e}-${t}`)),y!==void 0&&(0,H.jsx)(hn,{style:{"--r":`${pn(y)/3}deg`},children:(0,H.jsx)(dn,{c:y})},e.moves.filter(e=>e<1e3).length)]}),(0,H.jsxs)(`div`,{className:`info`,children:[e.attack>0&&(0,H.jsxs)(_n,{"data-tone":`red`,children:[_(`공격`,`Attack`),` +`,e.attack]}),x!==null&&(0,H.jsx)(_n,{"data-red":x===1||x===2,children:_(`${O[x]} 만`,`${O[x]} only`)}),e.free&&e.attack===0&&(0,H.jsx)(_n,{children:_(`아무 카드나`,`Any card`)})]})]})]})}),(0,H.jsxs)(`div`,{className:`mine`,children:[(0,H.jsx)(`div`,{className:`hand`,"aria-label":_(`내 패`,`My hand`),children:a.map((t,n)=>{let r=o&&c(e,t),i=n-(a.length-1)/2,s=Math.min(4,40/Math.max(1,a.length));return(0,H.jsx)(`button`,{className:`cardBtn`,style:{"--r":`${i*s}deg`,"--y":`${i*i*s/40}em`},"data-ok":r,disabled:!r,onClick:()=>v(t),"aria-label":sn(t),children:(0,H.jsx)(dn,{c:t})},`${t}-${n}`)})}),(0,H.jsxs)(`div`,{className:`act`,children:[(0,H.jsx)(h,{$tone:e.attack>0?`red`:void 0,disabled:!o,onClick:()=>r(j),children:e.attack>0?_(`공격 받기 +${e.attack}`,`Take attack +${e.attack}`):_(`카드 받기`,`Draw card`)}),(0,H.jsx)(`small`,{children:_(`내 패 ${a.length}장`,`My hand: ${a.length} cards`)})]})]}),s!==null&&(0,H.jsxs)(yn,{role:`dialog`,"aria-label":_(`바꿀 무늬`,`Choose suit`),children:[(0,H.jsx)(`span`,{children:_(`바꿀 무늬`,`Choose suit`)}),O.map((e,t)=>(0,H.jsx)(h,{"data-red":t===1||t===2,onClick:()=>{l(null),r(s|t+1<<6)},children:e},e)),(0,H.jsx)(h,{onClick:()=>l(null),children:_(`취소`,`Cancel`)})]}),u]})}var pn=e=>e*37%17-8,mn=r`
  0% { transform: translateY(-60%) scale(1.3) rotate(-14deg); opacity: 0.2; }
  60% { transform: translateY(4%) scale(0.96) rotate(var(--r, 0deg)); opacity: 1; }
  100% { transform: rotate(var(--r, 0deg)); }
`,hn=t.div`
  position: relative;
  animation: ${mn} 0.28s steps(6) both;
  @media (prefers-reduced-motion: reduce) {
    animation: none;
  }
`,gn=t.div`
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
`,_n=t.span`
  padding: 0.2em 0.55em;
  font-size: 0.85em;
  color: ${x.text};
  background: ${x.panel};
  ${L(x.line)}
  &[data-tone='red'] {
    color: #ffd6dc;
    background: #5a1a2a;
  }
  &[data-red='true'] {
    color: #ff8a9a;
  }
`,vn=t.div`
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
    color: ${x.sub};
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
    border: 2px dashed ${x.line};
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
`,yn=t.div`
  position: absolute;
  left: 50%;
  top: 45%;
  transform: translate(-50%, -50%);
  z-index: 10;
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 10px 12px;
  background: ${x.panel};
  ${L(x.accent,`#040a16`)}
  span {
    margin-right: 4px;
    color: ${x.ice};
  }
  button {
    padding: 0 0.6em;
    font-size: 1.2em;
  }
  button[data-red='true'] {
    color: #ff8a9a;
  }
`;function bn(e){let t=e?14:10,n=e?4:12,r=14*t+18,i={x:6,y:10,w:214,h:r};return{cw:14,ch:t,x0:i.x+9,y0:i.y+9,top:i,depth:n,w:226,h:10+r+n+14}}var xn=(e,t)=>({x:e.x0+t%15*e.cw,y:e.y0+Math.floor(t/15)*e.ch});function Sn(e,t,n){let r=Math.round((t-e.x0)/e.cw),i=Math.round((n-e.y0)/e.ch);return r<0||i<0||r>=15||i>=15?null:i*15+r|0}var W={ice0:`#eaf7ff`,ice1:`#d3ecfa`,ice2:`#bddff3`,ice3:`#a6d0ea`,groove:`#6f9cc0`,grooveLight:`#f4fbff`,face:[`#9bc9e6`,`#82b5d8`,`#6a9fc7`,`#5585b0`,`#43709a`],icicle:`#cfeaf9`,icicleDark:`#8dbadb`,snow:`#ffffff`,snowShade:`#cfe3f2`,shadow:`rgba(2, 8, 20, 0.55)`,mark:`#ff5f6d`,cursor:`#ffe27a`};function Cn(e){let t=e|0;return()=>{t=t+0x6d2b79f5|0;let e=Math.imul(t^t>>>15,t|1);return e^=e+Math.imul(e^e>>>7,e|61),((e^e>>>14)>>>0)/4294967296}}var G=(e,t,n,r,i=1,a=1)=>{e.fillStyle=r,e.fillRect(Math.round(t),Math.round(n),i,a)};function wn(e,t){let n=t.x0+14*t.cw,r=t.y0+14*t.ch;for(let i=0;i<15;i++){let a=t.y0+i*t.ch,o=t.x0+i*t.cw;G(e,t.x0,a+1,W.grooveLight,n-t.x0+1,1),G(e,o+1,t.y0,W.grooveLight,1,r-t.y0+1)}for(let i=0;i<15;i++){let a=t.y0+i*t.ch,o=t.x0+i*t.cw;G(e,t.x0,a,W.groove,n-t.x0+1,1),G(e,o,t.y0,W.groove,1,r-t.y0+1)}for(let n of[3,7,11])for(let r of[3,7,11])G(e,t.x0+r*t.cw-1,t.y0+n*t.ch-1,W.groove,3,3)}function Tn(e,t=!0){let n=document.createElement(`canvas`);n.width=e.w,n.height=e.h;let r=n.getContext(`2d`),i=Cn(1225),{x:a,y:o,w:s,h:c}=e.top;for(let t=0;t<4;t++)r.globalAlpha=.18+t*.08,G(r,a+4+t*2,o+c+e.depth+3+t,`#020810`,s-8-t*4,4-t);r.globalAlpha=1;for(let t=0;t<e.depth;t++){let n=W.face[Math.min(W.face.length-1,Math.floor(t/e.depth*W.face.length))];G(r,a,o+c+t,n,s,1)}for(let t=0;t<s;t+=3+Math.floor(i()*5)){let n=2+Math.floor(i()*(e.depth-3));G(r,a+t,o+c+1+Math.floor(i()*3),`rgba(255,255,255,0.18)`,1,n)}G(r,a,o+c,`#c4e4f6`,s,1);for(let t=3;t<s-3;t+=4+Math.floor(i()*7)){let n=2+Math.floor(i()*6);for(let i=0;i<n;i++){let s=i<n-2?2:1;G(r,a+t,o+c+e.depth+i,i===0?W.icicle:i<n-1?W.icicleDark:W.icicle,s,1)}}G(r,a,o,W.ice1,s,c);for(let e=0;e<s*c/9;e++){let e=a+Math.floor(i()*s),t=o+Math.floor(i()*c),n=i();G(r,e,t,n<.45?W.ice0:n<.85?W.ice2:W.ice3,n<.2?2:1,1)}for(let e=0;e<5;e++){let e=a+4+Math.floor(i()*(s-8)),t=o+4+Math.floor(i()*(c-8));for(let n=0;n<7+Math.floor(i()*8)&&(G(r,e,t,W.ice3),e+=i()<.5?1:-1,t+=+(i()<.6),!(e<a+2||e>a+s-3||t>o+c-3));n++);}G(r,a,o,`#ffffff`,s,1),G(r,a,o,`#ffffff`,1,c),G(r,a+s-1,o,W.ice3,1,c),t&&wn(r,e);let l=(e,t,n)=>{G(r,e,t,W.snow,n,2),G(r,e+1,t-1,W.snow,n-2,1),G(r,e,t+2,W.snowShade,n,1)};l(a-1,o-1,9),l(a+s-8,o-1,9),l(a+Math.floor(s*.42),o-1,6);for(let e=0;e<s;e+=9+Math.floor(i()*12))G(r,a+e,o+c-1,W.snow,3+Math.floor(i()*4),1);return n}function En(e,t,n,r){G(e,t,n,`#ffffff`),r&&(G(e,t-1,n,`#bfe9ff`),G(e,t+1,n,`#bfe9ff`),G(e,t,n-1,`#bfe9ff`),G(e,t,n+1,`#bfe9ff`))}var Dn=new Map;function On(e){let t=Dn.get(e);return t||Dn.set(e,t=Nn(e,11,.6).toDataURL()),t}function kn(e,t,n,r){let i=devicePixelRatio||1,a=Math.min(n*i/e,r*i/t),o=i>=2?Math.floor(a*4)/4:Math.floor(a);return Math.max(1,o)/i}function An(e,t,n,r,i=W.cursor){let a=Math.max(4,Math.round(6*r)),o=Math.max(2,Math.round(2*r));for(let r of[-1,1])for(let s of[-1,1]){let c=Math.round(t+r*a),l=Math.round(n+s*a*.75);G(e,r<0?c:c-o+1,l,i,o,1),G(e,c,s<0?l:l-o+1,i,1,o)}}var jn=new Map,Mn={black:[`#04080f`,`#0a1424`,`#13233b`,`#1a304f`,`#24426a`,`#3a6a98`,`#9fe6ff`],white:[`#5c84a6`,`#8fb0cb`,`#b9d2e6`,`#d6e7f4`,`#ecf5fc`,`#ffffff`,`#ffffff`]};function Nn(e,t,n){let r=Math.round(n*20)/20,i=`disc${e}${t}x${r}`,a=jn.get(i);if(a)return a;let o=Mn[e],s=t/2,c=Math.max(2,t*r/2),l=r>=.95?0:Math.max(1,Math.round(t*.15*Math.sqrt(1-r*r))),u=Math.ceil(c*2)+l,d=document.createElement(`canvas`);d.width=t,d.height=u;let f=d.getContext(`2d`),p=(e,t)=>((e+.5-s)/s)**2+((t+.5-c)/c)**2<=1,m=(e,t)=>((e+.5-s)/s)**2+((t+.5-c-l)/c)**2<=1,h=(e,t)=>t+.5>=c&&t+.5<=c+l&&Math.abs(e+.5-s)<=s,g=(e,n)=>e>=0&&n>=0&&e<t&&n<u&&(p(e,n)||m(e,n)||h(e,n));for(let e=0;e<u;e++)for(let n=0;n<t;n++)if(g(n,e)){if(!g(n-1,e)||!g(n+1,e)||!g(n,e-1)||!g(n,e+1))G(f,n,e,o[0]);else if(p(n,e)){let t=(n+.5-s)/s,r=(e+.5-c)/c,i=t*t+r*r,a=-.45*t-.55*r+.6*(1-i);G(f,n,e,o[a>.55?5:a>.15?4:3])}else{let t=Math.abs(n+.5-s)/s;G(f,n,e,o[t>.75?1:2])}}let _=Math.round(s-s*.45),v=Math.round(c-c*.5);return G(f,_,v,o[6],Math.max(1,Math.round(t*.18)),1),t>=11&&G(f,_-1,v+1,o[6],1,1),jn.set(i,d),d}function Pn(e,t,n,r,i,a,o=0,s=1,c=`all`,l=!0){let u=Math.max(5,Math.round(13*i))|1,d=Nn(t,u,a),f=Math.round(n-u/2),p=Math.round(r+u*a/2),m=p-d.height-Math.round(o);if(c!==`stone`&&s===1){l&&(e.save(),e.globalAlpha=.16*Math.max(.3,1-o/(12*i)),e.translate(f,p+Math.round(o*.6)),e.scale(1,-.6),e.drawImage(d,0,-d.height),e.restore());let t=Math.max(.55,1-o/(24*i)),r=u/2*1.02*t;Ln(e,n+u*.08,p-u*a/2,r,Math.max(1,r*a),Math.max(.12,.36-o/(25*i)))}return c!==`under`&&(e.globalAlpha=s,e.drawImage(d,f,m),e.globalAlpha=1),{top:m,d:u}}function Fn(){let e=typeof matchMedia<`u`&&matchMedia(`(orientation: landscape) and (max-height: 540px)`).matches;return Math.max(200,innerHeight-(e?24:250))}function In(e=12){if(Xe())try{navigator.vibrate?.(e)}catch{}}function Ln(e,t,n,r,i,a){let o=(a,o)=>{let s=Math.max(1,r*a),c=Math.max(.6,i*a);e.globalAlpha=o,e.fillStyle=W.shadow;for(let r=Math.floor(-c);r<=Math.ceil(c);r++){let i=(r+.5)/c;if(Math.abs(i)>1)continue;let a=Math.round(s*Math.sqrt(1-i*i));a>0&&e.fillRect(Math.round(t)-a,Math.round(n)+r,a*2,1)}};o(1,a*.45),o(.68,a*.6),e.globalAlpha=1}function Rn(e){return t=>{if(t<e[0][0]||t>e[e.length-1][0])return-1;for(let n=1;n<e.length;n++){let[r,i]=e[n];if(t<=r){let[a,o]=e[n-1];return o+(i-o)*(t-a)/Math.max(1e-6,r-a)}}return-1}}function K(e,t,n,r){let i=Math.hypot(e[0],e[2])-t(Math.min(r,Math.max(n,e[1]))),a=Math.max(n-e[1],e[1]-r);return a>0?Math.hypot(Math.max(i,0),a):i}var zn=(e,t,n)=>Math.hypot(e[0]-t[0],e[1]-t[1],e[2]-t[2])-n;function Bn(e,t,n){let r=[Math.abs(e[0]-t[0])-n[0],Math.abs(e[1]-t[1])-n[1],Math.abs(e[2]-t[2])-n[2]];return Math.hypot(Math.max(r[0],0),Math.max(r[1],0),Math.max(r[2],0))+Math.min(Math.max(r[0],r[1],r[2]),0)}function Vn(e,t,n){let r=1/0,i=!1;for(let a=0,o=n.length-1;a<n.length;o=a++){let[s,c]=n[a],[l,u]=n[o],d=s-l,f=c-u,p=Math.min(1,Math.max(0,((e-l)*d+(t-u)*f)/(d*d+f*f)));r=Math.min(r,Math.hypot(e-l-d*p,t-u-f*p)),c>t!=u>t&&e<(l-s)*(t-c)/(u-c)+s&&(i=!i)}return i?-r:r}var Hn=[[0,.44],[.07,.44],[.09,.39],[.12,.36],[.15,.38],[.19,.31]],Un=Rn([[0,.37],[.06,.37],[.08,.32],[.11,.3],[.14,.32],[.18,.25],[.5,.12],[.53,.21],[.58,.21],[.61,.1],[.66,.1]]),Wn=Rn([...Hn,[.24,.28],[.82,.24],[.86,.32],[1.12,.32]]),Gn=Rn([...Hn,[.26,.28],[.3,.27]]),Kn=Rn([...Hn,[.24,.26],[.74,.14],[.79,.23],[.83,.23],[.87,.13],[.9,.13]]),qn=Rn([...Hn,[.24,.27],[.9,.15],[.94,.25],[.98,.25],[1.02,.16],[1.1,.19],[1.32,.31]]),Jn=Rn([...Hn,[.24,.27],[.92,.15],[.96,.26],[1,.26],[1.04,.17],[1.14,.21],[1.34,.28],[1.4,.27],[1.43,.17]]),Yn=[[.28,.3],[.31,.55],[.31,.8],[.25,.98],[.16,1.12],[.15,1.35],[.05,1.22],[-.02,1.2],[-.14,1.14],[-.3,1],[-.42,.88],[-.47,.8],[-.45,.74],[-.36,.73],[-.41,.68],[-.32,.63],[-.16,.67],[-.06,.6],[-.12,.5],[-.25,.3]],Xn={p:{h:.98,sdf:e=>Math.min(K(e,Un,0,.66),zn(e,[0,.8,0],.17))},r:{h:1.12,sdf(e){let t=K(e,Wn,0,1.12);return t=Math.max(t,-K(e,()=>.22,1.04,1.3)),e[1]>.98&&(t=Math.max(t,-Math.min(Bn(e,[0,1.15,0],[.07,.17,.5]),Bn(e,[0,1.15,0],[.5,.17,.07])))),t}},n:{h:1.36,sdf(e){let t=Math.min(1,Math.max(0,(e[0]+.45)/.7)),n=.035*Math.exp(-((e[0]+.1)**2+(e[1]-.86)**2)/.012),r=.075+.07*t+n;e[1]>1.2&&(r*=.55);let i=Math.max(Vn(e[0],e[1],Yn),Math.abs(e[2])-r)-.03;return Math.min(K(e,Gn,0,.3),i)},mark(e){if(Math.abs(e[2])>.04&&Math.hypot(e[0]+.42,e[1]-.83)<.026)return!0;if(e[0]>.12&&e[1]>.5&&e[1]<1.1&&Vn(e[0],e[1],Yn)>-.06){let t=(e[1]-e[0]*.5)*8;return t-Math.floor(t)<.22}return!1}},b:{h:1.4,sdf(e){let t=K(e,e=>.19*Math.max(0,Math.sin(Math.PI*(e-.88)/.46))**.75,.88,1.32);return Math.min(K(e,Kn,0,.9),t,zn(e,[0,1.36,0],.07))},mark:e=>e[2]>.04&&e[1]>.98&&e[1]<1.22&&Math.abs(e[0]*.9+(e[1]-1.1))<.05},q:{h:1.52,sdf(e){let t=K(e,qn,0,1.32);if(e[1]>1.18){let n=Math.atan2(e[2],e[0])+Math.PI/6;Math.abs((n/(Math.PI/3)%1+1)%1-.5)*2>1-(e[1]-1.18)/.15&&(t=Math.max(t,.02))}for(let n=0;n<6;n++){let r=n*Math.PI/3-Math.PI/6;t=Math.min(t,zn(e,[Math.cos(r)*.28,1.36,Math.sin(r)*.28],.065))}return Math.min(t,zn(e,[0,1.28,0],.17),zn(e,[0,1.47,0],.07))}},k:{h:1.72,sdf(e){let t=Math.min(K(e,Jn,0,1.43),zn(e,[0,1.42,0],.13)),n=Math.min(Bn(e,[0,1.6,0],[.07,.13,.06]),Bn(e,[0,1.63,0],[.16,.055,.06]));return Math.min(t,n)}}},Zn=28*Math.PI/180,Qn=Math.sin(Zn),$n=Math.cos(Zn),q=[0,-Qn,-$n],er=(()=>{let e=[-.55,.75,.45],t=Math.hypot(...e);return e.map(e=>e/t)})(),tr=(()=>{let e=[er[0]-q[0],er[1]-q[1],er[2]-q[2]],t=Math.hypot(...e);return e.map(e=>e/t)})(),nr=[0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5].map(e=>(e+.5)/16),rr={w:[`#2b4e6c`,`#4f7898`,`#7499b8`,`#9cbdd6`,`#c4dcee`,`#e6f2fb`,`#ffffff`,`#ffffff`],b:[`#02050b`,`#060e1b`,`#0c1a2f`,`#142946`,`#1d3b63`,`#2a5585`,`#3d77b3`,`#9fe6ff`]};function ir(e,t,n,r){let i=[t,n*$n+2*Qn,-n*Qn+2*$n],a=0;for(let t=0;t<90;t++){let t=[i[0]+q[0]*a,i[1]+q[1]*a,i[2]+q[2]*a];if(t[1]<-.02||a>4+r)return null;let n=e(t);if(n<.0015)return t;a+=Math.max(n*.8,.003)}return null}function ar(e,t){let n=.004,r=[e([t[0]+n,t[1],t[2]])-e([t[0]-n,t[1],t[2]]),e([t[0],t[1]+n,t[2]])-e([t[0],t[1]-n,t[2]]),e([t[0],t[1],t[2]+n])-e([t[0],t[1],t[2]-n])],i=Math.hypot(...r)||1;return[r[0]/i,r[1]/i,r[2]/i]}var or=new Map;function sr(e,t,n){let r=`${e}${t}${n}`,i=or.get(r);if(i)return i;let a=Xn[t],o=(n-2)/.92,s=Math.ceil((a.h*$n+.9*Qn)*o)+3,c=document.createElement(`canvas`);c.width=n,c.height=s;let l=c.getContext(`2d`),u=l.createImageData(n,s),d=rr[e].map(e=>[1,3,5].map(t=>parseInt(e.slice(t,t+2),16))),f=new Int8Array(n*s),p=new Float32Array(n*s).fill(1/0);for(let t=0;t<s;t++)for(let r=0;r<n;r++){let i=(r+.5-n/2)/o,c=(s-1.5-t)/o-.44*Qn,l=ir(a.sdf,i,c,a.h);if(!l)continue;let u=t*n+r;if(p[u]=l[0]*q[0]+l[1]*q[1]+l[2]*q[2],a.mark?.(l)){f[u]=-1;continue}let d=ar(a.sdf,l),m=Math.max(0,d[0]*er[0]+d[1]*er[1]+d[2]*er[2]),h=Math.max(0,d[0]*tr[0]+d[1]*tr[1]+d[2]*tr[2])**28,g=(1-Math.abs(d[0]*q[0]+d[1]*q[1]+d[2]*q[2]))**3,_=.75+.25*Math.min(1,l[1]/.18),v=(.1+.9*m)*_+(e===`b`?g*.35:g*.08),y=Math.min(5.999,Math.max(0,v*5.6)),b=1+Math.floor(y),x=y-Math.floor(y);(Math.abs(x-.5)<.22&&x>nr[t%4*4+r%4]&&b<6||x>=.72&&b<6)&&b++,h>.55&&(b=7),f[u]=b}let m=(e,t)=>e<0||t<0||e>=n||t>=s?0:f[t*n+e];for(let e=0;e<s;e++)for(let t=0;t<n;t++){let r=e*n+t,i=f[r];if(i===0)continue;let a=!m(t-1,e)||!m(t+1,e)||!m(t,e-1)||!m(t,e+1),o=!1;for(let[i,a]of[[1,0],[0,1]]){let c=(e+a)*n+t+i;t+i<n&&e+a<s&&f[c]!==0&&Math.abs(p[c]-p[r])>.09&&p[c]<p[r]&&(o=!0)}i===-1||a?i=0:o&&(i=Math.max(1,i-3));let c=r*4,l=d[i];u.data[c]=l[0],u.data[c+1]=l[1],u.data[c+2]=l[2],u.data[c+3]=255}return l.putImageData(u,0,0),or.set(r,c),c}var cr=8;function lr(e){let t=e?20:15,n=e?4:12,r={x:4,y:10,w:176,h:t*8+16};return{cw:20,ch:t,x0:r.x+cr,y0:r.y+cr,top:r,depth:n,w:r.w+8,h:10+r.h+n+14}}var ur=(e,t,n)=>n?(7-e)*8+(7-t):e*8+t,dr=(e,t)=>{let n=e>>3,r=e&7;return t?{row:7-n,col:7-r}:{row:n,col:r}};function fr(e,t,n,r){let i=Math.floor((t-e.x0)/e.cw),a=Math.floor((n-e.y0)/e.ch);return i<0||a<0||i>7||a>7?null:ur(a,i,r)}var J=(e,t,n,r,i=1,a=1)=>{e.fillStyle=r,e.fillRect(Math.round(t),Math.round(n),i,a)},pr={a:[`.#.`,`#.#`,`###`,`#.#`,`#.#`],b:[`##.`,`#.#`,`##.`,`#.#`,`##.`],c:[`.##`,`#..`,`#..`,`#..`,`.##`],d:[`##.`,`#.#`,`#.#`,`#.#`,`##.`],e:[`###`,`#..`,`##.`,`#..`,`###`],f:[`###`,`#..`,`##.`,`#..`,`#..`],g:[`.##`,`#..`,`#.#`,`#.#`,`.##`],h:[`#.#`,`#.#`,`###`,`#.#`,`#.#`],1:[`.#.`,`##.`,`.#.`,`.#.`,`###`],2:[`##.`,`..#`,`.#.`,`#..`,`###`],3:[`##.`,`..#`,`.#.`,`..#`,`##.`],4:[`#.#`,`#.#`,`###`,`..#`,`..#`],5:[`###`,`#..`,`##.`,`..#`,`##.`],6:[`.##`,`#..`,`###`,`#.#`,`###`],7:[`###`,`..#`,`.#.`,`.#.`,`.#.`],8:[`###`,`#.#`,`###`,`#.#`,`###`]};function mr(e,t,n,r,i){pr[t]?.forEach((t,a)=>[...t].forEach((t,o)=>t===`#`&&J(e,n+o,r+a,i)))}var hr=`#e2f3fc`,gr=`#9ccbe7`;function _r(e,t,n=!0){let r=document.createElement(`canvas`);r.width=e.w,r.height=e.h;let i=r.getContext(`2d`),a=Cn(64),{x:o,y:s,w:c,h:l}=e.top;for(let t=0;t<4;t++)i.globalAlpha=.18+t*.08,J(i,o+4+t*2,s+l+e.depth+3+t,`#020810`,c-8-t*4,4-t);i.globalAlpha=1;for(let t=0;t<e.depth;t++)J(i,o,s+l+t,W.face[Math.min(W.face.length-1,Math.floor(t/e.depth*W.face.length))],c,1);for(let t=0;t<c;t+=3+Math.floor(a()*5))J(i,o+t,s+l+1+Math.floor(a()*3),`rgba(255,255,255,0.18)`,1,2+Math.floor(a()*Math.max(1,e.depth-3)));J(i,o,s+l,`#c4e4f6`,c,1);for(let t=3;t<c-3;t+=4+Math.floor(a()*7)){let n=2+Math.floor(a()*6);for(let r=0;r<n;r++)J(i,o+t,s+l+e.depth+r,r<n-1?W.icicleDark:W.icicle,r<n-2?2:1,1)}J(i,o,s,W.ice2,c,l);for(let e=0;e<c*l/10;e++){let e=a();J(i,o+Math.floor(a()*c),s+Math.floor(a()*l),e<.5?W.ice0:W.ice3)}J(i,o,s,`#ffffff`,c,1),J(i,o,s,`#ffffff`,1,l),J(i,o+c-1,s,W.ice3,1,l);for(let t=0;t<8;t++)for(let n=0;n<8;n++){let r=(t+n)%2==0,o=e.x0+n*e.cw,s=e.y0+t*e.ch;J(i,o,s,r?hr:gr,e.cw,e.ch);for(let t=0;t<6;t++)J(i,o+Math.floor(a()*e.cw),s+Math.floor(a()*e.ch),r?`#f4fbff`:`#b4d9ef`);J(i,o,s+e.ch-1,r?`#cbe5f4`:`#89bcdb`,e.cw,1)}J(i,e.x0-1,e.y0-1,W.groove,e.cw*8+2,1),J(i,e.x0-1,e.y0+e.ch*8,W.grooveLight,e.cw*8+2,1),J(i,e.x0-1,e.y0-1,W.groove,1,e.ch*8+2),J(i,e.x0+e.cw*8,e.y0-1,W.grooveLight,1,e.ch*8+2);for(let r=0;r<8&&n;r++){let n=`abcdefgh`[t?7-r:r],a=String(t?r+1:8-r);mr(i,n,e.x0+r*e.cw+e.cw/2-1,e.y0+e.ch*8+2,W.groove),mr(i,a,o+2,e.y0+r*e.ch+Math.floor(e.ch/2)-2,W.groove)}let u=(e,t,n)=>{J(i,e,t,W.snow,n,2),J(i,e+1,t-1,W.snow,n-2,1),J(i,e,t+2,W.snowShade,n,1)};return u(o-1,s-1,9),u(o+c-8,s-1,9),r}function vr(e,t,n,r,i,a,o=0,s=`all`,c=!0,l=.45){let u=sr(t,n,Math.max(8,Math.round(19*a))),d=u.width,f=u.height,p=Math.round(r-d/2),m=Math.round(i),h=m-f+1-Math.round(o);if(s!==`piece`){c&&(e.save(),e.globalAlpha=.11*Math.max(.3,1-o/(14*a)),e.translate(p,m+1+Math.round(o*.6)),e.scale(1,-.45),e.drawImage(u,0,-f),e.restore());let t=Math.max(.55,1-o/(26*a)),n=d*.44*t,i=Math.max(1,n*l);Ln(e,r+d*.08,m-i*.15,n,i,Math.max(.12,.32-o/(28*a)))}return s!==`under`&&e.drawImage(u,p,h),{left:p,top:h,w:d,h:f,sprite:u}}var yr=new Map,br=(e,t)=>{let n=e+t,r=yr.get(n);return r||yr.set(n,r=sr(e,t,18).toDataURL()),r},xr=e=>br(e,`k`),Sr=(e,t)=>br(e,t);function Cr(){let e={x:6,y:12,w:232,h:248};return{cw:25,ch:24,x0:e.x+16,y0:e.y+16,top:e,depth:4,w:244,h:278}}var wr=(e,t,n)=>({x:e.x0+n*e.cw,y:e.y0+t*e.ch});function Tr(e,t,n){let r=(e,t)=>wr(n,e,t);for(let t=0;t<10;t++){let n=r(t,0),i=r(t,8);e(n.x,n.y,i.x,i.y)}for(let t=0;t<9;t++){let n=r(0,t),i=r(9,t);e(n.x,n.y,i.x,i.y)}for(let[t,n]of[[0,2],[7,9]]){let i=r(t,3),a=r(n,5);e(i.x,i.y,a.x,a.y);let o=r(t,5),s=r(n,3);e(o.x,o.y,s.x,s.y)}let i=[[2,1],[2,7],[7,1],[7,7]];for(let e of[0,2,4,6,8])i.push([3,e],[6,e]);for(let[e,n]of i)for(let i of[-1,1])for(let a of[-1,1]){if(n===0&&i<0||n===8&&i>0)continue;let o=r(e,n);t(o.x,o.y,i,a)}}function Er(e,t){let n=Tn(e,!1);if(!t)return n;let r=n.getContext(`2d`),i=(e,t,n,i=1,a=1)=>{r.fillStyle=n,r.fillRect(Math.round(e),Math.round(t),i,a)};return Tr((e,t,n,r)=>{let a=Math.max(Math.abs(n-e),Math.abs(r-t));for(let o=0;o<=a;o++){let s=e+(n-e)*o/a,c=t+(r-t)*o/a;t===r&&i(s,c+1,W.grooveLight),i(s,c,W.groove)}},(e,t,n,r)=>{i(e+n*3,t+r*3,W.groove,1,1),i(e+n*3,t+r*4,W.groove,1,1),i(e+n*4,t+r*3,W.groove,1,1)},e),n}var Dr={k:25,r:22,c:22,h:22,e:22,a:19,p:19},Or={k:21,r:19,c:19,h:19,e:19,a:17,p:17},kr={c:{k:`楚`,a:`士`,e:`象`,h:`馬`,r:`車`,c:`包`,p:`卒`},h:{k:`漢`,a:`士`,e:`象`,h:`馬`,r:`車`,c:`包`,p:`兵`}},Ar=[`#22446a`,`#36608a`,`#5582ad`,`#79a6cb`,`#9fc6e2`,`#c4def0`,`#e2f0fa`,`#f7fcff`],jr=`#142b45`,Mr={c:{text:`#1452a6`,band:`#4f8fd6`,bandDark:`#2d64a8`},h:{text:`#c0202f`,band:`#e0606e`,bandDark:`#a83442`}},Nr=(()=>{let e=[-.5,.72,.3],t=Math.hypot(e[0],e[1],e[2]);return e.map(e=>e/t)})(),Pr=[0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5],Fr=!1,Ir=()=>Fr;function Lr(e){Fr||typeof document>`u`||document.fonts?.load(`12px Galmuri11`,`楚漢車包馬象士卒兵`).then(()=>{Fr=!0,Vr.clear(),e()}).catch(()=>{})}var Rr=new Map;function zr(e,t){let n=`${e}${t}${Fr}`,r=Rr.get(n);if(r)return r;let i=document.createElement(`canvas`);i.width=16,i.height=16;let a=i.getContext(`2d`);a.font=`12px Galmuri11`,a.textBaseline=`top`,a.fillStyle=t,a.fillText(e,2,2);let o=a.getImageData(0,0,16,16),s=16,c=-1,l=16,u=-1;for(let e=0;e<16;e++)for(let t=0;t<16;t++){let n=(e*16+t)*4+3;o.data[n]=o.data[n]>=110?255:0,o.data[n]&&(s=Math.min(s,t),c=Math.max(c,t),l=Math.min(l,e),u=Math.max(u,e))}a.putImageData(o,0,0);let d=document.createElement(`canvas`);return c<0?d.width=d.height=1:(d.width=c-s+1,d.height=u-l+1,d.getContext(`2d`).drawImage(i,-s,-l)),Rr.set(n,d),d}function Br(e,t){let n=document.createElement(`canvas`);n.width=e.width,n.height=e.height;let r=n.getContext(`2d`);return r.drawImage(e,0,0),r.globalCompositeOperation=`source-in`,r.fillStyle=t,r.fillRect(0,0,n.width,n.height),n}var Vr=new Map,Hr=(e,t)=>Math.max(Or[e],Math.round(Dr[e]*t))|1;function Ur(e,t){let n=Math.abs(e),r=Math.abs(t),i=(n+r)/1.58;return i>=n&&i>=r?{r:i,n:[Math.sign(e)*Math.SQRT1_2,Math.sign(t)*Math.SQRT1_2]}:n>=r?{r:n,n:[Math.sign(e),0]}:{r,n:[0,Math.sign(t)]}}function Wr(e,t,n){let r=Math.max(.76,Math.round(n*20)/20),i=`${e}${t}x${r}${Fr}`,a=Vr.get(i);if(a)return a;let o=nt(e),s=$e(e),c=Mr[o],l=Math.round(t*r),u=Math.sqrt(1-r*r),d=Math.max(3,Math.round(t*.42*u)),f=l+d,p=document.createElement(`canvas`);p.width=t,p.height=f;let m=p.getContext(`2d`),h=m.createImageData(t,f),g=(e,n,r)=>{let i=(n*t+e)*4;h.data[i]=parseInt(r.slice(1,3),16),h.data[i+1]=parseInt(r.slice(3,5),16),h.data[i+2]=parseInt(r.slice(5,7),16),h.data[i+3]=255},_=(e,t,n)=>{let r=Math.max(0,Math.min(.999,n))*(Ar.length-1),i=Math.floor(r),a=Pr[(t&3)*4+(e&3)]/16;return Ar[Math.min(Ar.length-1,i+ +(r-i>a))]},v=e=>.28+.72*Math.max(0,e[0]*Nr[0]+e[1]*Nr[1]+e[2]*Nr[2]),y=(e,n)=>Ur((e+.5-t/2)/(t/2),(n+.5-l/2)/(l/2)),b=[];for(let e=0;e<t;e++){b[e]=-1;for(let t=l-1;t>=0;t--)if(y(e,t).r<=1){b[e]=t;break}}let x=(e,n)=>e>=0&&e<t&&n>=0&&n<l&&y(e,n).r<=1,S=(e,n)=>e>=0&&e<t&&b[e]>=0&&n>b[e]&&n<=b[e]+d&&n<f,C=(e,t)=>x(e,t)||S(e,t),w=2/(t/2),T=Math.round(d*.42);for(let e=0;e<f;e++)for(let n=0;n<t;n++){if(!C(n,e))continue;if(!C(n-1,e)||!C(n+1,e)||!C(n,e-1)||!C(n,e+1)){g(n,e,jr);continue}if(x(n,e)){let r=y(n,e);if(r.r>1-w){let t=[r.n[0]*.75,.66,r.n[1]*.75];g(n,e,_(n,e,v(t)+.05))}else{let r=(n+.5-t/2)/(t/2),i=(e+.5-l/2)/(l/2);g(n,e,_(n,e,v([0,1,0])-.03-.06*(r+i)))}continue}let r=(n+.5-t/2)/(t/2),i=Math.abs(r)<=.5800000000000001?[0,0,1]:[Math.sign(r)*Math.SQRT1_2,0,Math.SQRT1_2],a=(e-b[n])/d;if(e-b[n]===T){g(n,e,v(i)>.5?c.band:c.bandDark);continue}let o=e-b[n]===1?.16:0;g(n,e,_(n,e,v(i)*(1-.38*a)+o))}m.putImageData(h,0,0),m.fillStyle=`#ffffff`;let E=Math.round(t*.26),D=Math.round(l*.16);x(E,D)&&m.fillRect(E,D,Math.max(2,Math.round(t*.12)),1);let O=zr(kr[o][s],c.text),ee=Math.round((t-O.width)/2),k=Math.round((l-O.height)/2);return m.drawImage(Br(O,Ar[7]),ee+1,k+1),m.drawImage(O,ee,k),Vr.set(i,p),p}function Gr(e,t,n,r,i,a,o=0,s=`all`,c=!0,l=1){let u=Hr($e(t),i),d=Wr(t,u,a),f=Math.round(n-u/2),p=Math.round(r+u*Math.max(.76,a)/2+1),m=p-d.height-Math.round(o);if(s!==`piece`&&l===1){c&&(e.save(),e.globalAlpha=.11*Math.max(.3,1-o/(12*i)),e.translate(f,p+Math.round(o*.6)),e.scale(1,-.5),e.drawImage(d,0,-d.height),e.restore());let t=Math.max(.55,1-o/(24*i)),r=u/2*.98*t;Ln(e,n+u*.08,p-u*a/2,r,Math.max(1,r*a),Math.max(.12,.32-o/(25*i)))}return s!==`under`&&(e.globalAlpha=l,e.drawImage(d,f,m),e.globalAlpha=1),{left:f,top:m,w:u,h:d.height,sprite:d}}var Kr=new Map;function qr(e){let t=e+Fr,n=Kr.get(t);return n||(n=Wr(e,Hr($e(e),.85),.9).toDataURL(),Fr&&Kr.set(t,n)),n}var Jr=U(()=>V(()=>import(`./Board-08S0rLxQ.js`),__vite__mapDeps([2,1,3,4,5,6]),import.meta.url)),Yr=U(()=>V(()=>import(`./BattleBoard-CBptoVlj.js`),__vite__mapDeps([7,1,3,4,5,6]),import.meta.url)),Xr=U(()=>V(()=>import(`./ChessBoard-B3vVB0Vj.js`),__vite__mapDeps([8,1,3,4,6,5]),import.meta.url)),Zr=U(()=>V(()=>import(`./JanggiBoard-D0kMY22M.js`),__vite__mapDeps([9,1,3,4,6,5]),import.meta.url)),Qr=U(()=>V(()=>import(`./OthelloBoard-ZpHFmv1H.js`),__vite__mapDeps([10,1,3,4,6,5]),import.meta.url)),$r=U(()=>V(()=>import(`./BaseballBoard-BJl3jUT-.js`),__vite__mapDeps([11,1,3,4,6]),import.meta.url)),ei=()=>[Jr,Yr,Xr,Zr,Qr,$r].forEach(e=>e.preload()),ti={omok:`Gomoku`,othello:`Othello`,chess:`Chess`,janggi:`Janggi`,onecard:`One Card`,battle:`Battleship`,baseball:`Baseball`},Y=e=>e===`tetris`?_(`테트리스`,`Tetris`):_(ae[e].name,ti[e]),ni={흑:`Black`,백:`White`,초:`Cho`,한:`Han`,선공:`1st`,후공:`2nd`,홈:`Home`,원정:`Away`},X=(e,t)=>{let n=ae[e].sides[t];return _(n,ni[n]??n)},ri=[`omok`,`othello`,`chess`,`janggi`,`onecard`,`battle`,`baseball`],ii=[...ri,`tetris`],ai={easy:`쉬움`,normal:`보통`,hard:`어려움`},oi={easy:`Easy`,normal:`Normal`,hard:`Hard`},si=e=>_(ai[e],oi[e]),ci=(e,t)=>e>t?e-t:void 0,li={p:1,n:3,b:3,r:5,q:9,k:0},ui=e=>On(e===0?`black`:`white`),di=e=>{let t=re(e,`black`),n=re(e,`white`);return _(`흑 ${t} : 백 ${n}`,`Black ${t} : White ${n}`)},fi={omok:{icon:ui,Board:({game:e,playable:t,flat:n,onMove:r})=>(0,H.jsx)(Jr,{game:e,playable:t,onPlace:r,flat:n}),views3d:!0,hotSeat:!0,note:()=>``,reason:e=>e.result===`draw`?_(`판이 가득 찼어요`,`Board is full`):_(`다섯 줄 완성`,`Five in a row`),cpuDelay:()=>380+Math.random()*320},othello:{icon:ui,Board:({game:e,playable:t,flat:n,onMove:r})=>(0,H.jsx)(Qr,{game:e,playable:t,onMove:r,flat:n}),views3d:!0,hotSeat:!0,note:e=>` · ${di(e)}`,reason:e=>di(e),cpuDelay:()=>300},chess:{icon:e=>xr(e===0?`w`:`b`),Board:({game:e,playable:t,me:n,hotSeat:r,flat:i,onMove:a})=>(0,H.jsx)(Xr,{game:e,playable:t,me:r?e.turn:n===0?`w`:`b`,onMove:a,flat:i,flip:!r&&n===1}),views3d:!0,hotSeat:!0,note:e=>!e.result&&Ce(e)?_(` · 체크!`,` · Check!`):``,reason:e=>C(e.reason??``),took:(e,t)=>{let n=ve(e),r=t===0?n.b:n.w,i=t===0?n.w:n.b,a=e=>e.reduce((e,t)=>e+li[t],0);return{took:r.map(e=>Sr(t===0?`b`:`w`,e)),lead:ci(a(r),a(i))}},cpuDelay:()=>300},janggi:{icon:e=>qr(e===0?`K`:`k`),Board:({game:e,playable:t,me:n,hotSeat:r,flat:i,onMove:a})=>(0,H.jsx)(Zr,{game:e,playable:t,me:r?e.turn:n===0?`c`:`h`,onMove:a,flat:i,flip:!r&&n===1}),views3d:!0,hotSeat:!0,note:e=>{let t=e;return Ne(t)?_(` · 상차림`,` · Setup`):!t.result&&be(t)?_(` · 장군!`,` · Check!`):``},reason:e=>{let t=e,n=C(t.reason??``);return t.score?_(`${n} · 초 ${t.score[0]} : 한 ${t.score[1]}`,`${n} · Cho ${t.score[0]} : Han ${t.score[1]}`):n},took:(e,t)=>{let n=lt(e),r=t===0?n.h:n.c,i=t===0?n.c:n.h,a=e=>e.reduce((e,t)=>e+je[t],0);return{took:r.map(e=>qr(t===0?e:e.toUpperCase())),lead:ci(a(r),a(i))}},cpuDelay:()=>300,extra:{label:`한수쉼`,move:fe}},onecard:{icon:un,Board:({game:e,playable:t,me:n,onMove:r})=>(0,H.jsx)(fn,{game:e,playable:t,me:n,onMove:r}),views3d:!1,hotSeat:!1,note:()=>``,reason:e=>C(e.reason??``),cpuDelay:()=>450},battle:{icon:un,Board:({game:e,playable:t,me:n,onMove:r})=>(0,H.jsx)(Yr,{game:e,playable:t,me:n,onMove:r}),views3d:!1,hotSeat:!1,note:e=>ue(e)?_(` · 배 놓기`,` · Placing ships`):``,reason:()=>_(`배를 모두 가라앉혔어요`,`All ships sunk`),cpuDelay:()=>420},baseball:{icon:un,Board:({game:e,playable:t,me:n,onMove:r})=>(0,H.jsx)($r,{game:e,playable:t,me:n,onMove:r}),views3d:!1,hotSeat:!1,note:e=>{let t=e;return t.result===null?_(` · ${t.inning+1}회 ${t.half===0?`초`:`말`} · ${t.outs}아웃`,` · ${t.half===0?`Top`:`Bot`} ${t.inning+1} · ${t.outs} out`):``},reason:e=>{let t=e;return _(`${C(t.reason??``)} · 원정 ${t.runs[1]} : 홈 ${t.runs[0]}`,`${C(t.reason??``)} · Away ${t.runs[1]} : Home ${t.runs[0]}`)},cpuDelay:e=>e.pending===null?2200+Math.random()*2800:550}},pi=[],mi=!1;function hi(e){e.key===`Escape`&&pi.length&&(e.preventDefault(),pi[pi.length-1].current())}function gi(e,t=!0){let n=(0,B.useRef)(e);n.current=e;let r=(0,B.useRef)(null);(0,B.useLayoutEffect)(()=>{t&&(r.current=document.activeElement)},[t]),(0,B.useEffect)(()=>{if(!t)return;mi||=(addEventListener(`keydown`,hi),!0),pi.push(n);let e=r.current;return()=>{let t=pi.lastIndexOf(n);t>=0&&pi.splice(t,1);let r=document.activeElement;e?.isConnected&&e!==document.body&&(!r||r===document.body)&&e.focus({preventScroll:!0})}},[t])}function _i(){let[e,t]=(0,B.useState)(null),n=(0,B.useRef)(null),r=(0,B.useCallback)((e,n=_(`확인`,`OK`),r=!1)=>new Promise(i=>t({text:e,ok:n,danger:r,done:i})),[]),i=n=>{e?.done(n),t(null)};return(0,B.useEffect)(()=>{e&&n.current?.focus()},[e]),gi(()=>{e?.done(!1),t(null)},!!e),[e?(0,H.jsx)(vi,{onClick:()=>i(!1),children:(0,H.jsxs)(`div`,{className:`card`,role:`alertdialog`,"aria-modal":`true`,"aria-label":e.text,onClick:e=>e.stopPropagation(),children:[(0,H.jsx)(`p`,{children:e.text}),(0,H.jsxs)(`div`,{className:`row`,children:[(0,H.jsx)(h,{onClick:()=>i(!1),children:_(`취소`,`Cancel`)}),(0,H.jsx)(h,{ref:n,$tone:e.danger?`red`:`ice`,onClick:()=>i(!0),children:e.ok})]})]})}):null,r]}var vi=t.div`
  ${F}

  .card {
    display: flex;
    flex-direction: column;
    gap: 1em;
    min-width: min(18rem, 100%);
    padding: 1.3em 1.2em 1em;
    text-align: center;
    ${y}
  }
  p {
    margin: 0;
    font-size: 1.05em;
    color: ${x.text};
  }
  .row {
    display: flex;
    justify-content: center;
    gap: 0.6em;
    > * {
      flex: 1;
    }
  }
`,yi=40,bi=30,xi=new Map;function Si(){let e=document.createElement(`canvas`);e.width=yi,e.height=bi;let t=e.getContext(`2d`);return t.imageSmoothingEnabled=!1,[e,t]}function Ci(e,t,n,r){if(e.fillStyle=`#0a1c33`,e.fillRect(t-1,n-1,15,21),e.fillStyle=r?`#eaf6fd`:`#1b3a63`,e.fillRect(t,n,13,19),e.fillStyle=r?`#c9e5f7`:`#2c5486`,e.fillRect(t,n+16,13,3),r){e.fillStyle=`#cf2f45`;for(let[r,i,a]of[[3,6,3],[7,6,3],[3,7,7],[4,8,5],[5,9,3],[6,10,1]])e.fillRect(t+r,n+i,a,1);e.fillRect(t+2,n+2,1,2)}else{e.fillStyle=`#bfe8ff`;for(let[r,i]of[[6,5],[4,8],[8,8],[6,8],[6,11]])e.fillRect(t+r,n+i,1,1)}}function wi(e,t){let n=`${e}${e===`janggi`?t:``}`,r=xi.get(n);if(r)return r;let[i,a]=Si();if(e===`omok`)a.drawImage(Nn(`black`,17,.62),3,9),a.drawImage(Nn(`white`,17,.62),19,5);else if(e===`othello`){let e=Nn(`black`,13,.7),t=Nn(`white`,13,.7);a.drawImage(t,7,4),a.drawImage(e,20,4),a.drawImage(e,7,15),a.drawImage(t,20,15)}else if(e===`tetris`){let e=(e,t,n)=>{a.fillStyle=n[2],a.fillRect(e,t,6,6),a.fillStyle=n[0],a.fillRect(e,t,5,5),a.fillStyle=n[1],a.fillRect(e,t,5,1),a.fillRect(e,t,1,5)},t=[`#b08ef0`,`#e0d0ff`,`#6e4cb8`],n=[`#f0a86e`,`#ffdcc0`,`#b86a2e`],r=[`#5fd0f0`,`#bff0ff`,`#2a8ab8`],i=[`#6ee0a8`,`#c8ffe2`,`#2e9a6a`];for(let[n,r]of[[8,22],[14,22],[20,22],[14,16]])e(n,r,t);for(let[t,r]of[[26,22],[26,16],[26,10],[32,22]])e(t,r,n);for(let[t,n]of[[2,22],[2,16],[2,10],[2,4]])e(t,n,r);for(let[t,n]of[[14,4],[20,4],[8,10],[14,10]])e(t,n,i)}else if(e===`baseball`){let[e,t,n,r]=[3,27,36,4],i=Math.hypot(n-e,r-t),[o,s]=[(n-e)/i,(r-t)/i],c=e=>e<.05?2.4:e<.36?1.1:e<.66?1.1+(e-.36)/.3*1.5:e<.96?2.6+(e-.66)/.3*.5:3.1*Math.sqrt(Math.max(0,1-((e-.96)/.04)**2)),l=(n,r)=>{let a=n+.5-e,l=r+.5-t,u=(a*o+l*s)/i,d=a*-s+l*o;if(u<-.03||u>1)return null;let f=c(Math.max(0,u));return Math.abs(d)<=f?[u,d,f]:null};for(let e=0;e<30;e++)for(let t=0;t<40;t++){let n=l(t,e),r=!n&&[[1,0],[-1,0],[0,1],[0,-1]].some(([n,r])=>l(t+n,e+r));if(!n&&!r)continue;let o=`#0b2440`;if(n){let[e,t,r]=n,a=t<-r*.3;o=e<.05?a?`#6a7080`:`#2e3240`:e<.32?Math.floor(e*i)%3==0?`#16182a`:a?`#5a6074`:`#363a48`:a?e>.55?`#f6d8a8`:`#e2b882`:t>r*.4?`#8a5a30`:e>.55?`#d4a268`:`#c08c56`}a.fillStyle=o,a.fillRect(t,e,1,1)}a.fillStyle=`#fff4dc`,a.fillRect(27,10,1,1),a.fillRect(29,8,2,1),a.fillStyle=`#0b2440`,a.beginPath(),a.arc(31,22,6.5,0,Math.PI*2),a.fill(),a.fillStyle=`#f4fbff`,a.beginPath(),a.arc(31,22,5.5,0,Math.PI*2),a.fill(),a.fillStyle=`#c8dcec`,a.fillRect(33,24,2,2),a.fillRect(35,22,1,2),a.fillStyle=`#e04050`;for(let[e,t]of[[27,19],[28,21],[28,23],[27,25],[34,19],[33,21],[33,23],[34,25]])a.fillRect(e,t,1,1)}else if(e===`battle`){for(let e=0;e<4;e++)for(let t=0;t<6;t++)a.fillStyle=`#18406b`,a.fillRect(3+t*6,4+e*6,5,5);for(let e=1;e<5;e++)a.fillStyle=`#e8f4fc`,a.fillRect(3+e*6,10,5,5),a.fillStyle=`#9cc3df`,a.fillRect(3+e*6,14,5,1);a.fillStyle=`#c8323c`,a.fillRect(21,10,5,5),a.fillStyle=`#ffe0e4`,a.fillRect(23,12,1,1),a.fillStyle=`#ffffff`,a.fillRect(29,24,1,1)}else if(e===`chess`){let e=sr(`b`,`q`,16),t=sr(`w`,`k`,18);a.drawImage(e,22,bi-e.height-1),a.drawImage(t,4,bi-t.height)}else if(e===`janggi`){let e=Wr(`k`,17,.8),t=Wr(`K`,19,.8);a.drawImage(e,21,2),a.drawImage(t,2,bi-t.height)}else Ci(a,6,5,!1),Ci(a,20,8,!0);let o=i.toDataURL();return(e!==`janggi`||t)&&xi.set(n,o),o}var Ti={close:[`#.......#`,`##.....##`,`.##...##.`,`..##.##..`,`...###...`,`..##.##..`,`.##...##.`,`##.....##`,`#.......#`],cube:[`...###...`,`.##...##.`,`#.......#`,`###...###`,`#..###..#`,`#...#...#`,`#...#...#`,`.##.#.##.`,`...###...`],flat:[`#########`,`#...#...#`,`#...#...#`,`#...#...#`,`#########`,`#...#...#`,`#...#...#`,`#...#...#`,`#########`],chat:[`.#######.`,`#.......#`,`#.#.#.#.#`,`#.......#`,`.######.#`,`......#.#`,`.......##`,`........#`,`.........`],send:[`#........`,`###......`,`#.###....`,`#...###..`,`#.....###`,`#...###..`,`#.###....`,`###......`,`#........`]};function Ei({name:e,size:t=`1.1em`}){let n=Ti[e];return(0,H.jsx)(`svg`,{viewBox:`0 0 9 9`,width:t,height:t,shapeRendering:`crispEdges`,"aria-hidden":`true`,fill:`currentColor`,children:n.flatMap((e,t)=>[...e].map((e,n)=>e===`#`?(0,H.jsx)(`rect`,{x:n,y:t,width:1,height:1},`${n}-${t}`):null))})}function Di({icon:e,label:t,onClick:n,className:r,children:i,ref:a}){return(0,H.jsxs)(Oi,{ref:a,className:r,onClick:n,"aria-label":t,title:t,children:[(0,H.jsx)(Ei,{name:e}),i]})}var Oi=t(h)`
  min-width: 2.6em;
  padding: 0 0.6em;
`,ki=new Map,Ai=(e,t)=>{let n=ki.get(e+t);return n||ki.set(e+t,n=sr(e,t,28).toDataURL()),n},ji=(e,t)=>({icons:()=>[Ai(`w`,e),Ai(`b`,e)],text:t}),Mi=(e,t)=>({icons:()=>[qr(e.toUpperCase()),qr(e)],text:t}),Ni=e=>{let t=Y(e);switch(e){case`omok`:return{title:t,items:[_(`흑이 먼저, 번갈아 한 수씩 교차점에 돌을 둬요.`,`Black goes first; players take turns placing a stone on an intersection.`),_(`가로·세로·대각선으로 내 돌 다섯 개를 잇달아 놓으면 이겨요.`,`Get five of your stones in a row — horizontally, vertically or diagonally — to win.`),_(`여섯 개 이상 이어져도 이겨요 (금수 없는 자유 규칙).`,`Six or more in a row also wins (free-style, no forbidden moves).`),_(`판이 다 차도 다섯이 없으면 비겨요.`,`If the board fills up with no five in a row, it is a draw.`)]};case`chess`:return{title:t,items:[_(`백이 먼저, 번갈아 기물 하나씩 움직여요.`,`White goes first; players take turns moving one piece.`),ji(`k`,_(`킹: 모든 방향으로 한 칸.`,`King: one square in any direction.`)),ji(`q`,_(`퀸: 가로·세로·대각선으로 막힘 없이 몇 칸이든.`,`Queen: any number of squares straight or diagonally, if unblocked.`)),ji(`r`,_(`룩: 가로·세로로 몇 칸이든.`,`Rook: any number of squares horizontally or vertically.`)),ji(`b`,_(`비숍: 대각선으로 몇 칸이든.`,`Bishop: any number of squares diagonally.`)),ji(`n`,_(`나이트: L자 (두 칸 + 옆 한 칸), 다른 말을 넘어가요.`,`Knight: an L-shape (two squares + one sideways); jumps over pieces.`)),ji(`p`,_(`폰: 앞으로 한 칸 (처음엔 두 칸까지), 잡을 때는 대각선 앞으로. 끝 줄에 닿으면 승진.`,`Pawn: one square forward (two on its first move), captures diagonally forward. Promotes on reaching the last rank.`)),_(`캐슬링·앙파상도 돼요.`,`Castling and en passant are allowed.`),_(`킹이 잡힐 상황 (체크)에서 피할 수 없으면 체크메이트로 져요.`,`If your king is in check and cannot escape, it is checkmate and you lose.`),_(`스테일메이트 · 50수 · 같은 판 세 번 · 기물 부족이면 비겨요.`,`Stalemate, the 50-move rule, threefold repetition or insufficient material is a draw.`)]};case`othello`:return{title:t,items:[_(`흑이 먼저, 번갈아 한 칸씩 돌을 둬요. 가운데 네 돌에서 시작해요.`,`Black goes first; players take turns placing one disc. The game starts with four discs in the center.`),_(`상대 돌을 내 돌 사이에 (가로·세로·대각선) 끼우게 두면, 끼인 돌이 모두 내 돌로 뒤집혀요.`,`Trap opponent discs between yours (in any line) and all trapped discs flip to your color.`),_(`뒤집을 수 있는 칸에만 둘 수 있어요 (판에 작은 점으로 보여요).`,`You may only play where you flip something (shown as small dots on the board).`),_(`둘 곳이 없으면 저절로 차례가 넘어가요.`,`If you have no legal move, your turn passes automatically.`),_(`둘 다 둘 곳이 없으면 끝, 돌이 많은 쪽이 이겨요. 귀퉁이를 잡으면 절대 뒤집히지 않아요.`,`When neither side can move, the game ends and the one with more discs wins. Corner discs can never be flipped.`)]};case`tetris`:return{title:t,items:[_(`떨어지는 블록을 돌리고 옮겨 가로줄을 꽉 채우면 그 줄이 사라져요. 블록이 위까지 쌓이면 끝.`,`Move and rotate falling blocks to fill rows; full rows clear. The game ends when blocks reach the top.`),_(`점수: 1·2·3·4줄 한 번에 100·300·500·800 × 레벨, 잇달아 지우면 보너스, 내리면 칸마다 1~2점.`,`Score: 1/2/3/4 lines = 100/300/500/800 × level, combo bonus, 1–2 points per cell dropped.`),_(`10줄마다 레벨이 오르고 더 빨리 떨어져요.`,`Every 10 lines the level rises and blocks fall faster.`),_(`보관: 지금 블록을 넣어 두고 꺼내 써요 (블록이 놓일 때까지 한 번). 오른쪽에 다음 블록 3개.`,`Hold: stash the current block and swap later (once per block). The next 3 blocks are shown on the right.`),_(`키보드: ←→ 이동, ↓ 천천히, Space 바로 떨어뜨리기, ↑·X 회전, Z 반대 회전, C·Shift 보관, P·Esc 멈춤.`,`Keyboard: ←→ move, ↓ soft drop, Space hard drop, ↑/X rotate, Z rotate back, C/Shift hold, P/Esc pause.`),_(`휴대폰: 판을 좌우로 밀어 이동, 톡 치면 회전, 아래로 빠르게 쓸면 바로 떨어뜨리기, 아래 단추로도 돼요.`,`Phone: swipe left/right to move, tap to rotate, flick down to hard drop, or use the buttons below.`)]};case`baseball`:return{title:t,items:[_(`투수와 타자의 승부만 하는 1회 야구예요 (수비·주루 없음). 홈이 먼저 던지고, 원정이 먼저 쳐요.`,`Pitcher vs batter only, one inning (no fielding or running). Home pitches first, Away bats first.`),_(`투수: 구종 (직구 · 커브 · 슬라이더)과 코스 (5×5 칸: 가운데 존 9칸 + 둘레 볼 16칸)를 골라 던져요. 2분 안에 안 던지면 볼 하나 (피치 클락).`,`Pitcher: pick a pitch (Fastball · Curve · Slider) and a location (5×5: 9 zone cells + 16 ball cells around). No pitch within 2 minutes = a ball (pitch clock).`),_(`직구는 빠르고 곧게, 커브는 느리게 떠올랐다 떨어지고, 슬라이더는 늦게 옆으로 휘어요.`,`Fastballs are quick and straight, curves float then drop, sliders break sideways late.`),_(`타자: 공이 존에 닿는 순간 위·가운데·아래 중 노릴 높이를 눌러 쳐요. 안 누르면 지켜봐요.`,`Batter: tap high, middle or low as the ball reaches the zone. Do nothing to take the pitch.`),_(`타이밍과 높이가 잘 맞을수록 장타·홈런, 빗나가면 파울·아웃·헛스윙. 볼을 치면 잘 맞기 어려워요.`,`Better timing and height means extra bases and homers; off means fouls, outs or whiffs. Swinging at balls is weaker.`),_(`안 친 공: 존 안은 스트라이크, 밖은 볼. 4볼 볼넷, 3스트라이크 삼진, 2스트라이크 뒤 파울은 그대로.`,`Taken pitches: in the zone is a strike, outside a ball. 4 balls walk, 3 strikes out, fouls with 2 strikes do nothing.`),_(`안타 종류만큼 주자가 진루해요. 3아웃이면 공수 교대, 한 공격 10점이면 그 공격은 끝 (콜드).`,`Runners advance by the hit. 3 outs switch sides; 10 runs in a half ends it (mercy rule).`),_(`1회 말에 홈이 앞서면 바로 끝 (끝내기). 같으면 3회까지 연장, 그래도 같으면 무승부.`,`Home wins as soon as it leads in the bottom (walk-off). Ties go to extras up to 3 innings, then a draw.`)]};case`battle`:return{title:t,items:[_(`10×10 바다에 배 다섯 척 (5·4·3·3·2칸)을 놓아요. [다시 섞기]로 마음에 드는 배치를 고른 뒤 확정해요.`,`Place five ships (5, 4, 3, 3, 2 cells) on a 10×10 sea. Use [Shuffle] until you like the layout, then confirm.`),_(`번갈아 상대 바다의 한 칸을 쏴요. 맞으면 붉은 얼음, 빗나가면 눈송이가 남아요.`,`Take turns firing at one cell of the enemy sea. A hit leaves red ice; a miss leaves a snowflake.`),_(`배의 모든 칸이 맞으면 가라앉아요 (격침). 배끼리는 서로 닿지 않게 놓여요.`,`A ship sinks when every cell is hit. Ships never touch each other.`),_(`상대 배를 먼저 모두 가라앉히면 이겨요.`,`Sink all enemy ships first to win.`),_(`온라인에서는 배치를 두 쪽이 같이 알아야 해서, 마음먹으면 상대 배치를 볼 수 있어요 (친구끼리 즐기는 용).`,`Online, both sides must share the layouts, so a determined player could peek at yours (meant for playing with friends).`)]};case`onecard`:return{title:t,items:[_(`카드 54장 (조커 2장 포함), 7장씩 나누고 한 장을 뒤집어 시작해요.`,`54 cards (2 jokers). Each player gets 7, and one card is turned up to start.`),_(`바닥 카드와 무늬나 숫자가 같은 카드를 내요. 조커는 언제나 낼 수 있어요.`,`Play a card matching the top card in suit or rank. Jokers can be played anytime.`),_(`낼 카드가 없거나 내기 싫으면 [카드 받기]로 한 장 받고 차례가 넘어가요.`,`If you can't or don't want to play, [Draw card] and your turn ends.`),_(`공격: 2 = +2, A = +3 (♠A = +5), 흑백 조커 = +5, 컬러 조커 = +7. 공격을 받으면 공격 카드로 맞받거나 쌓인 만큼 받아요.`,`Attacks: 2 = +2, A = +3 (♠A = +5), black joker = +5, color joker = +7. When attacked, counter with an attack card or draw the stacked total.`),_(`7: 무늬 바꾸기 · J·Q·K: 한 번 더 내기 · 조커 다음에는 아무 카드나.`,`7: change suit · J/Q/K: play again · after a joker, any card.`),_(`먼저 다 내면 이겨요. 20장을 넘게 들면 파산으로 져요.`,`Empty your hand first to win. Holding more than 20 cards means bust and you lose.`),_(`온라인에서는 섞은 순서를 두 쪽이 같이 알아야 해서, 마음먹으면 상대 패를 볼 수 있어요 (친구끼리 즐기는 용).`,`Online, both sides must share the shuffle order, so a determined player could peek at your hand (meant for playing with friends).`)]};case`janggi`:return{title:t,items:[_(`처음에 초 → 한 순서로 상차림 (마·상 자리)을 골라요. 그다음 초가 먼저 둬요.`,`First Cho, then Han picks a setup (Horse/Elephant positions). Then Cho moves first.`),Mi(`k`,_(`궁 (楚·漢): 궁성 안에서 줄을 따라 한 칸 (궁성 대각선 포함).`,`General (楚·漢): one step along the lines inside the palace (palace diagonals included).`)),Mi(`a`,_(`사 (士): 궁과 같이 궁성 안에서 한 칸.`,`Guard (士): one step inside the palace, like the General.`)),Mi(`r`,_(`차 (車): 가로·세로로 막힘 없이 몇 칸이든, 궁성 안에서는 대각선 줄로도.`,`Chariot (車): any distance straight if unblocked; also along diagonals in the palace.`)),Mi(`c`,_(`포 (包): 꼭 하나를 넘어서 움직여요. 포는 넘지도 잡지도 못해요.`,`Cannon (包): must jump exactly one piece to move. It cannot jump over or capture a Cannon.`)),Mi(`h`,_(`마 (馬): 한 칸 곧게 + 한 칸 대각선. 가는 길 (멱)이 막히면 못 가요.`,`Horse (馬): one step straight + one diagonal. Blocked if the path is occupied.`)),Mi(`e`,_(`상 (象): 한 칸 곧게 + 두 칸 대각선. 멱 두 곳 중 하나라도 막히면 못 가요.`,`Elephant (象): one step straight + two diagonal. Blocked if either point on the path is occupied.`)),Mi(`p`,_(`졸·병 (卒·兵): 앞이나 옆으로 한 칸 (뒤로는 못 감), 상대 궁성 안에서는 대각선 앞으로도.`,`Soldier (卒·兵): one step forward or sideways (never back); also diagonally forward inside the enemy palace.`)),_(`장군을 피할 수 없으면 외통으로 져요. 장군이 아닐 때는 한수쉼을 할 수 있어요.`,`If you can't escape check, it's checkmate and you lose. When not in check, you may pass.`),_(`두 궁이 사이에 아무것도 없이 마주 보면 (빅장) 비겨요.`,`If the two Generals face each other with nothing between (bikjang), it is a draw.`),_(`같은 판 세 번 · 200수 · 둘 다 잇달아 쉼이면 남은 기물 점수로 가려요 (차 13 · 포 7 · 마 5 · 상 3 · 사 3 · 졸 2, 한은 덤 1.5).`,`Threefold repetition, 200 moves or both passing in a row is decided by remaining material (Chariot 13 · Cannon 7 · Horse 5 · Elephant 3 · Guard 3 · Soldier 2; Han gets +1.5).`)]}}};function Pi({kind:e,onClose:t}){let n=(0,B.useRef)(null),r=(0,B.useRef)(t);r.current=t,(0,B.useEffect)(()=>n.current?.focus(),[]),gi(()=>r.current());let[,i]=(0,B.useState)(0);(0,B.useEffect)(()=>Lr(()=>i(e=>e+1)),[]);let a=Ni(e);return(0,H.jsx)(Fi,{onClick:t,children:(0,H.jsxs)(`div`,{className:`card`,role:`dialog`,"aria-modal":`true`,"aria-label":_(`${a.title} 규칙`,`${a.title} rules`),onClick:e=>e.stopPropagation(),children:[(0,H.jsxs)(`header`,{children:[(0,H.jsx)(`h2`,{children:_(`${a.title} 규칙`,`${a.title} rules`)}),(0,H.jsx)(Di,{ref:n,icon:`close`,label:_(`닫기`,`Close`),onClick:t})]}),(0,H.jsx)(`ul`,{children:a.items.map(e=>typeof e==`string`?(0,H.jsx)(`li`,{children:e},e):(0,H.jsxs)(`li`,{className:`piece`,children:[(0,H.jsx)(`span`,{className:`icons`,children:e.icons().map((e,t)=>(0,H.jsx)(`img`,{src:e,alt:``},t))}),(0,H.jsx)(`span`,{children:e.text})]},e.text))})]})})}var Fi=t.div`
  ${F}

  .card {
    display: flex;
    flex-direction: column;
    gap: 0.8em;
    width: min(30rem, 100%);
    max-height: 85vh;
    overflow-y: auto;
    padding: 1.1em 1.2em 1em;
    ${y}
  }
  h2 {
    margin: 0;
    font-size: 1.1em;
    color: ${x.ice};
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
    color: ${x.text};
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
`,Ii=`ice-board/music`,Li=`ice-board/musicVol`,Ri=e=>{try{return localStorage.getItem(e)}catch{return null}},zi=(e,t)=>{try{localStorage.setItem(e,t)}catch{}},Bi=()=>Ri(Ii)===`1`,Vi=()=>{let e=Number(Ri(Li));return Number.isFinite(e)&&e>0&&e<=1?e:.5},Hi=1,Ui=[[38,[62,66,69,73]],[35,[62,66,69,73]],[31,[59,62,66,69]],[33,[61,64,69,71]],[30,[61,64,66,69]],[35,[62,66,69,71]],[28,[62,66,67,71]],[33,[62,64,67,69]]],Wi=[69,71,73,74,76,78,79,81,83,85,86],Gi=e=>440*2**((e-69)/12),Ki=new class{ctx=null;master=null;wet=null;dry=null;timer;next=0;beat=0;melody=76;seed=1;volume=Vi();on=!1;rnd(){return this.seed=this.seed*16807%0x7fffffff,this.seed/0x7fffffff}setup(){if(this.ctx)return this.ctx;let e=new(window.AudioContext??window.webkitAudioContext),t=e.createGain();t.gain.value=0;let n=e.createBiquadFilter();n.type=`lowpass`,n.frequency.value=5200;let r=e.createConvolver(),i=Math.floor(e.sampleRate*2.8),a=e.createBuffer(2,i,e.sampleRate);for(let e=0;e<2;e++){let t=a.getChannelData(e);for(let e=0;e<i;e++)t[e]=(Math.random()*2-1)*(1-e/i)**3}r.buffer=a;let o=e.createGain();return o.gain.value=.42,r.connect(o).connect(n),n.connect(t).connect(e.destination),this.ctx=e,this.master=t,this.wet=r,this.dry=n,document.addEventListener(`visibilitychange`,this.onVisible),e}onVisible=()=>{if(!this.ctx||!this.on)return;let e=this.ctx;document.visibilityState===`hidden`?e.suspend():e.resume()};note(e,t,n,r){let i=this.ctx,a=i.createGain();a.gain.setValueAtTime(1e-4,t),a.gain.exponentialRampToValueAtTime(r,t+.008),a.gain.exponentialRampToValueAtTime(r*.35,t+.25),a.gain.exponentialRampToValueAtTime(1e-4,t+n),a.connect(this.dry),a.connect(this.wet);let o=[[1,1,`sine`,n],[2,.28,`sine`,n*.7],[3,.08,`triangle`,n*.45],[6.02,.035,`sine`,.35]];for(let[n,r,s,c]of o){let o=i.createOscillator(),l=i.createGain();o.type=s,o.frequency.value=Gi(e)*n,l.gain.setValueAtTime(r,t),l.gain.exponentialRampToValueAtTime(1e-4,t+c),o.connect(l).connect(a),o.start(t),o.stop(t+c+.05)}}playBeat(e){let t=Math.floor(this.beat/3)%Ui.length,n=this.beat%3,[r,i]=Ui[t];if(n===0)this.note(r,e,3.2,.32),this.note(r+12,e,2.6,.12);else{let[t,r]=n===1?[i[0],i[1]]:[i[2],i[3]];this.note(t,e,1.8,.1),this.note(r,e+.015,1.8,.09)}if(n===0?this.rnd()<.85:this.rnd()<.35){let t=i.map(e=>e+12).filter(e=>e>=69&&e<=86),r;if(this.rnd()<.7&&t.length)t.sort((e,t)=>Math.abs(e-this.melody)-Math.abs(t-this.melody)),r=t[Math.floor(this.rnd()*Math.min(2,t.length))];else{let e=Wi.indexOf(Wi.reduce((e,t)=>Math.abs(t-this.melody)<Math.abs(e-this.melody)?t:e)),t=this.rnd()<.5?-1:1;r=Wi[Math.min(Wi.length-1,Math.max(0,e+t))]}this.melody=r,this.note(r,e+.02,n===0?3:2,.2),this.rnd()<.12&&this.note(r+12,e+Hi*.5,1.6,.06)}this.beat++}tick=()=>{let e=this.ctx;if(e)for(;this.next<e.currentTime+.6;)this.playBeat(this.next),this.next+=Hi};start(){this.on=!0;let e=this.setup();e.resume(),this.seed=1+Math.floor(Math.random()*1e5),this.next=e.currentTime+.15,this.beat=0,clearInterval(this.timer),this.timer=setInterval(this.tick,120),this.tick();let t=this.master.gain;t.cancelScheduledValues(e.currentTime),t.setValueAtTime(t.value,e.currentTime),t.linearRampToValueAtTime(this.volume*.55,e.currentTime+1.5)}stop(){this.on=!1;let e=this.ctx;if(!e)return;let t=this.master.gain;t.cancelScheduledValues(e.currentTime),t.setValueAtTime(t.value,e.currentTime),t.linearRampToValueAtTime(0,e.currentTime+.6),clearInterval(this.timer),setTimeout(()=>!this.on&&void e.suspend(),700)}setVolume(e){this.volume=e;let t=this.ctx;if(!t||!this.on)return;let n=this.master.gain;n.cancelScheduledValues(t.currentTime),n.setValueAtTime(n.value,t.currentTime),n.linearRampToValueAtTime(e*.55,t.currentTime+.2)}get running(){return this.ctx?.state===`running`}resume(){this.ctx?.resume()}};function qi(e){zi(Ii,e?`1`:`0`),e?Ki.start():Ki.stop()}function Ji(e){zi(Li,String(e)),Ki.setVolume(e)}function Yi(){if(!Bi()||typeof window>`u`)return;let e=[`pointerup`,`click`,`touchend`,`keydown`],t=()=>e.forEach(e=>removeEventListener(e,n)),n=()=>{if(!Bi())return t();Ki.on?Ki.resume():Ki.start(),setTimeout(()=>Ki.running&&t(),50)};e.forEach(e=>addEventListener(e,n))}function Xi({name:e,onName:t,onClose:n}){let[r,i]=(0,B.useState)(Xe),[a,o]=(0,B.useState)(Bi),[s,c]=(0,B.useState)(Vi),l=typeof navigator<`u`&&`vibrate`in navigator,u=(0,B.useRef)(null),d=pe(),f=(0,B.useRef)(n);return f.current=n,(0,B.useEffect)(()=>u.current?.focus(),[]),gi(()=>f.current()),(0,H.jsx)(Zi,{onClick:n,children:(0,H.jsxs)(`div`,{className:`card`,role:`dialog`,"aria-modal":`true`,"aria-label":_(`설정`,`Settings`),onClick:e=>e.stopPropagation(),children:[(0,H.jsxs)(`header`,{children:[(0,H.jsx)(`h2`,{children:_(`설정`,`Settings`)}),(0,H.jsx)(Di,{icon:`close`,label:_(`닫기`,`Close`),onClick:n,ref:u})]}),(0,H.jsxs)(`div`,{className:`row`,children:[(0,H.jsx)(`span`,{children:_(`언어`,`Language`)}),(0,H.jsx)(`div`,{className:`seg`,role:`radiogroup`,"aria-label":`Language`,children:[[`ko`,`한국어`],[`en`,`English`]].map(([e,t])=>(0,H.jsx)(`button`,{role:`radio`,"aria-checked":d===e,onClick:()=>rt(e),children:t},e))})]}),t&&(0,H.jsxs)(`label`,{className:`row`,children:[(0,H.jsx)(`span`,{children:_(`온라인 이름`,`Online name`)}),(0,H.jsx)(`input`,{value:e??``,maxLength:16,placeholder:_(`이름`,`Name`),onChange:e=>t(e.target.value)})]}),(0,H.jsxs)(`div`,{className:`row`,children:[(0,H.jsx)(`span`,{children:_(`배경 음악`,`Music`)}),(0,H.jsxs)(`button`,{className:`switch`,role:`switch`,"aria-checked":a,onClick:()=>{qi(!a),o(!a)},children:[(0,H.jsx)(`i`,{className:`track`,"aria-hidden":`true`,children:(0,H.jsx)(`i`,{className:`knob`})}),a?_(`켜짐`,`On`):_(`꺼짐`,`Off`)]}),a&&(0,H.jsx)(`input`,{className:`vol`,type:`range`,min:.05,max:1,step:.05,value:s,"aria-label":_(`음악 크기`,`Music volume`),onChange:e=>{let t=Number(e.target.value);c(t),Ji(t)}})]}),(0,H.jsxs)(`div`,{className:`row`,children:[(0,H.jsx)(`span`,{children:_(`진동`,`Vibration`)}),l?(0,H.jsxs)(`button`,{className:`switch`,role:`switch`,"aria-checked":r,onClick:()=>{Le(!r),i(!r)},children:[(0,H.jsx)(`i`,{className:`track`,"aria-hidden":`true`,children:(0,H.jsx)(`i`,{className:`knob`})}),r?_(`켜짐`,`On`):_(`꺼짐`,`Off`)]}):(0,H.jsx)(`small`,{children:_(`이 기기는 진동을 지원하지 않아요`,`This device doesn't support vibration`)})]})]})})}var Zi=t.div`
  ${F}

  .card {
    display: flex;
    flex-direction: column;
    gap: 1em;
    width: min(22rem, 100%);
    padding: 1.1em 1.2em 1em;
    ${y}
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
      color: ${x.sub};
      background: ${x.panelDeep};
      ${L(x.line)}
    }
    button[aria-checked='true'] {
      color: ${x.ice};
      ${L(x.accent)}
    }
  }
  h2 {
    margin: 0;
    font-size: 1.1em;
    color: ${x.ice};
  }
  .row {
    display: flex;
    align-items: center;
    gap: 0.8em;
    font-size: 0.9em;
    color: ${x.sub};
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
    color: ${x.text};
    background: ${x.panelDeep};
    ${L(x.line)}
  }
  /* 켜고 끄는 단추: 칸 안 네모가 오른쪽 (켜짐)·왼쪽 (꺼짐) */
  /* 음악 크기: 도트 막대 */
  .vol {
    flex: 1;
    min-width: 0;
    accent-color: ${x.accent};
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
    color: ${x.sub};
    background: none;
  }
  .track {
    position: relative;
    width: 2.8em;
    height: 1.4em;
    background: ${x.panelDeep};
    ${L(x.line)}
  }
  .knob {
    position: absolute;
    top: 0.2em;
    left: 0.2em;
    width: 1em;
    height: 1em;
    background: ${x.faint};
    transition: left 0.12s steps(3);
  }
  .switch[aria-checked='true'] {
    color: ${x.ice};
    .track {
      background: #15305a;
      ${L(x.accent)}
    }
    .knob {
      left: 1.6em;
      background: ${x.ice};
    }
  }
  small {
    color: ${x.faint};
  }
`;function Qi({name:e,onName:t,level:n,onLevel:r,side:i,onSide:a,kind:o,onKind:s,onPick:c,onResume:l}){let[u,d]=(0,B.useState)(!1),f=o===`tetris`?null:o,p=(0,B.useMemo)(tt,[]),m=(0,B.useRef)(null),g=(0,B.useRef)(!0);(0,B.useEffect)(()=>{(m.current?.querySelector(`[data-game="${o}"]`))?.scrollIntoView({inline:`center`,block:`nearest`,behavior:g.current?`instant`:`smooth`}),g.current=!1},[o]);let v=(e,t=!1)=>{let n=ii[(ii.indexOf(o)+e+ii.length)%ii.length];s(n),t&&requestAnimationFrame(()=>m.current?.querySelector(`[data-game="${n}"]`)?.focus())},[y,b]=(0,B.useState)(!1),[x,S]=(0,B.useState)(Ir);(0,B.useEffect)(()=>Lr(()=>S(!0)),[]);let C=(0,B.useMemo)(()=>{let e=ct();return e&&ae[e.kind].winner(e.game)===null&&e.game.moves.length>0?e:null},[]),w=(0,B.useMemo)(()=>{let e=Ke();return e&&!te(e)?e:null},[]),[T,E]=_i(),D=async e=>{let t=e===`ai`?C?.kind:e===`host`||e===`guest`?w?.kind:null;(!t||await E(_(`이어하던 ${Y(t)} 판은 사라져요. 새로 시작할까요?`,`Your unfinished ${Y(t)} game will be lost. Start a new one?`),_(`새로 시작`,`Start new`)))&&c(e)};return(0,H.jsxs)(ea,{children:[(0,H.jsxs)(`header`,{children:[(0,H.jsx)(`h1`,{children:`ICE BOARD`}),(0,H.jsxs)(`div`,{className:`tools`,children:[(0,H.jsx)(h,{onClick:()=>d(!0),children:_(`규칙`,`Rules`)}),(0,H.jsx)(h,{onClick:()=>b(!0),children:_(`설정`,`Settings`)})]})]}),(C||w)&&(0,H.jsxs)(`section`,{className:`resume`,"aria-label":_(`이어하기`,`Continue`),children:[C&&(0,H.jsxs)(h,{$tone:`ice`,onClick:()=>l({t:`ai`,save:C}),children:[_(`이어하기`,`Continue`),` · `,Y(C.kind),` (`,_(`컴퓨터`,`CPU`),` `,si(C.level),`)`]}),w&&w.kind&&(0,H.jsxs)(h,{onClick:()=>l({t:`online`,session:w}),children:[_(`다시 연결`,`Reconnect`),` · `,Y(w.kind),` `,_(`온라인`,`online`),w.peerName?` (${w.peerName})`:``]})]}),(0,H.jsx)(`h2`,{className:`label`,children:_(`게임`,`Game`)}),(0,H.jsxs)(`div`,{className:`carousel`,children:[(0,H.jsx)(`button`,{className:`nav`,"aria-label":_(`이전 게임`,`Previous game`),onClick:()=>v(-1),children:`‹`}),(0,H.jsx)(`section`,{className:`games`,ref:m,role:`radiogroup`,"aria-label":_(`게임`,`Game`),onKeyDown:e=>{(e.key===`ArrowLeft`||e.key===`ArrowRight`)&&(e.preventDefault(),v(e.key===`ArrowLeft`?-1:1,!0))},children:ii.map(e=>(0,H.jsxs)(`button`,{className:`game`,role:`radio`,"aria-checked":e===o,tabIndex:e===o?0:-1,"data-on":e===o,"data-game":e,onClick:()=>s(e),children:[(0,H.jsx)(`img`,{src:wi(e,x),alt:``}),(0,H.jsx)(`b`,{children:Y(e)})]},e))}),(0,H.jsx)(`button`,{className:`nav`,"aria-label":_(`다음 게임`,`Next game`),onClick:()=>v(1),children:`›`})]}),(0,H.jsx)(`div`,{className:`pager`,"aria-hidden":`true`,children:ii.map(e=>(0,H.jsx)(`i`,{"data-on":e===o},e))}),f?(0,H.jsxs)(H.Fragment,{children:[(0,H.jsx)(`h2`,{className:`label`,children:_(`누구와 둘까요`,`Who to play with`)}),(0,H.jsxs)(`section`,{className:`modes`,"aria-label":_(`${Y(f)} 시작`,`Start ${Y(f)}`),children:[(0,H.jsxs)(`div`,{className:`cpu`,children:[(0,H.jsx)(h,{$tone:`ice`,onClick:()=>D(`ai`),children:_(`컴퓨터와 하기`,`Play vs computer`)}),(0,H.jsx)($i,{label:_(`난이도`,`Level`),value:n,options:Object.keys(ai).map(e=>[e,si(e)]),onPick:r}),(0,H.jsx)($i,{label:_(`내 쪽`,`My side`),value:i,options:[[0,f===`baseball`?_(`홈 (먼저 던짐)`,`Home (pitch first)`):ae[f].sides[0]===`선공`?X(f,0):_(`${X(f,0)} (선공)`,`${X(f,0)} (1st)`)],[1,f===`baseball`?_(`원정 (먼저 침)`,`Away (bat first)`):X(f,1)],[`random`,_(`무작위`,`Random`)]],onPick:a})]}),(0,H.jsxs)(h,{disabled:!fi[f].hotSeat,onClick:()=>c(`local`),children:[_(`한 화면에서 둘이`,`2 players, one screen`),!fi[f].hotSeat&&(0,H.jsx)(`small`,{children:_(`(온라인에서만)`,`(online only)`)})]}),(0,H.jsxs)(`div`,{className:`online`,children:[(0,H.jsx)(h,{onClick:()=>D(`host`),children:_(`온라인 방 만들기`,`Create online room`)}),(0,H.jsx)(h,{onClick:()=>D(`guest`),children:_(`방 들어가기`,`Join room`)})]})]})]}):(0,H.jsxs)(H.Fragment,{children:[(0,H.jsx)(`h2`,{className:`label`,children:_(`혼자 하기`,`Solo`)}),(0,H.jsxs)(`section`,{className:`modes solo`,"aria-label":_(`테트리스 시작`,`Start Tetris`),children:[(0,H.jsx)(h,{$tone:`ice`,onClick:()=>c(`solo`),children:_(`테트리스 시작`,`Start Tetris`)}),(0,H.jsxs)(`p`,{className:`best`,children:[_(`최고 점수`,`Best score`),` `,(0,H.jsx)(`b`,{children:p.toLocaleString()})]})]})]}),(0,H.jsxs)(`footer`,{children:[`v`,`0.6.0`]}),u&&(0,H.jsx)(Pi,{kind:o,onClose:()=>d(!1)}),y&&(0,H.jsx)(Xi,{name:e,onName:t,onClose:()=>b(!1)}),T]})}function $i({label:e,value:t,options:n,onPick:r}){return(0,H.jsxs)(`div`,{className:`chips`,role:`radiogroup`,"aria-label":e,children:[(0,H.jsx)(`span`,{children:e}),n.map(([e,n])=>(0,H.jsx)(`button`,{role:`radio`,"aria-checked":t===e,"data-on":t===e,onClick:()=>r(e),children:n},String(e)))]})}var ea=t.main`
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
      color: ${x.ice};
      /* 도트 글자 그림자: 아래로 두 칸 짙은 얼음색 (얼음 덩어리처럼) */
      text-shadow:
        0 3px 0 ${x.iceDeep},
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
    color: ${x.sub};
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
    color: ${x.sub};
    background: ${x.panelDeep};
    ${L(x.line)}
    &:hover {
      color: ${x.ice};
      ${L(x.accent)}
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
      background: ${x.line};
    }
    i[data-on='true'] {
      background: ${x.ice};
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
    color: ${x.sub};
    ${N}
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
    color: ${x.text};
    ${L(x.accent)}
    img {
      opacity: 1;
    }
  }

  .solo .best {
    margin: 0;
    text-align: center;
    color: ${x.sub};
    b {
      color: ${x.ice};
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
    ${N}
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
      color: ${x.sub};
    }
    button {
      min-height: 44px;
      padding: 0 0.9em;
      border: 0;
      font: inherit;
      font-size: 0.9em;
      cursor: pointer;
      color: ${x.sub};
      background: ${x.panelDeep};
      ${L(x.line)}
    }
    /* 고른 것: 테두리·글자만 밝게 (시작 단추처럼 칠하지 않음) */
    button[data-on='true'] {
      color: ${x.ice};
      ${L(x.accent)}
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
    color: ${x.faint};
  }

  ${St} {
    justify-content: flex-start;
    header h1 {
      font-size: 2.4em;
    }
    .game img {
      width: 60px;
      height: 45px;
    }
  }
`,ta={p:100,n:320,b:330,r:500,q:900,k:0},na={p:[0,0,0,0,0,0,0,0,50,50,50,50,50,50,50,50,10,10,20,30,30,20,10,10,5,5,10,25,25,10,5,5,0,0,0,20,20,0,0,0,5,-5,-10,0,0,-10,-5,5,5,10,10,-20,-20,10,10,5,0,0,0,0,0,0,0,0],n:[-50,-40,-30,-30,-30,-30,-40,-50,-40,-20,0,0,0,0,-20,-40,-30,0,10,15,15,10,0,-30,-30,5,15,20,20,15,5,-30,-30,0,15,20,20,15,0,-30,-30,5,10,15,15,10,5,-30,-40,-20,0,5,5,0,-20,-40,-50,-40,-30,-30,-30,-30,-40,-50],b:[-20,-10,-10,-10,-10,-10,-10,-20,-10,0,0,0,0,0,0,-10,-10,0,5,10,10,5,0,-10,-10,5,5,10,10,5,5,-10,-10,0,10,10,10,10,0,-10,-10,10,10,10,10,10,10,-10,-10,5,0,0,0,0,5,-10,-20,-10,-10,-10,-10,-10,-10,-20],r:[0,0,0,0,0,0,0,0,5,10,10,10,10,10,10,5,-5,0,0,0,0,0,0,-5,-5,0,0,0,0,0,0,-5,-5,0,0,0,0,0,0,-5,-5,0,0,0,0,0,0,-5,-5,0,0,0,0,0,0,-5,0,0,0,5,5,0,0,0],q:[-20,-10,-10,-5,-5,-10,-10,-20,-10,0,0,0,0,0,0,-10,-10,0,5,5,5,5,0,-10,-5,0,5,5,5,5,0,-5,0,0,5,5,5,5,0,-5,-10,5,5,5,5,5,0,-10,-10,0,5,0,0,0,0,-10,-20,-10,-10,-5,-5,-10,-10,-20],k:[-30,-40,-40,-50,-50,-40,-40,-30,-30,-40,-40,-50,-50,-40,-40,-30,-30,-40,-40,-50,-50,-40,-40,-30,-30,-40,-40,-50,-50,-40,-40,-30,-20,-30,-30,-40,-40,-30,-30,-20,-10,-20,-20,-20,-20,-20,-20,-10,20,20,0,0,0,0,20,20,20,30,10,0,0,10,30,20]};function ra(e){let t=0;for(let n=0;n<64;n++){let r=e.b[n];if(!r)continue;let i=_t(r),a=ft(r)===`w`,o=ta[i]+na[i][a?n:(7-(n>>3))*8+(n&7)];t+=a?o:-o}return e.turn===`w`?t:-t}function ia(e,t){let n=t=>{let n=e.b[le(t)],r=ht(t)*1e3;return n&&(r+=ta[_t(n)]*10-ta[_t(e.b[bt(t)])]),r};return t.map(e=>[e,n(e)]).sort((e,t)=>t[1]-e[1]).map(([e])=>e)}function aa(e,t,n,r,i){r.nodes++;let a=ra(e);if(a>=n||i===0)return a;a>t&&(t=a);for(let a of ia(e,se(e,!0))){let o=u(e,a),s=-aa(e,-n,-t,r,i-1);if(p(e,a,o),s>=n)return s;s>t&&(t=s)}return t}function oa(e,t,n,r,i,a){if(!(++i.nodes&1023)&&performance.now()>i.deadline&&(i.stop=!0),i.stop)return 0;let o=se(e);if(!o.length)return Ce(e)?-1e5+a:0;if(e.half>=100)return 0;if(t===0)return aa(e,n,r,i,4);let s=-1/0;for(let c of ia(e,o)){let o=u(e,c),l=-oa(e,t-1,-r,-n,i,a+1);if(p(e,c,o),i.stop)return s===-1/0?0:s;if(l>s&&(s=l),l>n&&(n=l),n>=r)break}return s}var sa={easy:{depth:1,ms:300},normal:{depth:2,ms:600},hard:{depth:4,ms:1400}};function ca(e,t,n=Math.random){let r={b:e.b.slice(),turn:e.turn,castle:e.castle,ep:e.ep,half:e.half},i=se(r);if(t!==`hard`)for(let e=i.length-1;e>0;e--){let t=Math.floor(n()*(e+1));[i[e],i[t]]=[i[t],i[e]]}let a=ia(r,i);if(!a.length)return-1;if(t===`easy`&&n()<.3)return a[Math.floor(n()*a.length)];let{depth:o,ms:s}=sa[t],c={nodes:0,deadline:performance.now()+s,stop:!1},l=a[0];for(let e=1;e<=o;e++){let t=a[0],n=-1/0,i=-1/0,o=[l,...a.filter(e=>e!==l)];for(let a of o){let o=u(r,a),s=-oa(r,e-1,-1/0,-i,c,1);if(p(r,a,o),c.stop)break;s>n&&(n=s,t=a),s>i&&(i=s)}if(c.stop)break;l=t}return l}function la(e,t,n,r){let i=9-t,a=4-Math.abs(n-4);switch(e){case`p`:return(i>=4?15+(i-4)*8:0)+(i>=7&&n>=3&&n<=5?20:0);case`h`:return a*6-(n===0||n===8?15:0)+(i>=2?10:0);case`e`:return a*4+(i>=2?6:0);case`r`:return(i>=5?15:0)+(n===4?5:0);case`c`:return(r-20)*3+(i>=1?8:0);default:return 0}}function ua(e){let t=0;for(let n of e.b)n&&t++;let n=0;for(let r=0;r<e.b.length;r++){let i=e.b[r];if(!i)continue;let a=$e(i),o=nt(i)===`c`,s=o?ke(r):9-ke(r),c=je[a]*100+la(a,s,Ze(r),t);n+=o?c:-c}return n-=150,e.turn===`c`?n:-n}function da(e,t){let n=t=>{let n=e.b[Ye(t)];return n?je[$e(n)]*100-je[$e(e.b[Ve(t)])]:0};return t.map(e=>[e,n(e)]).sort((e,t)=>t[1]-e[1]).map(([e])=>e)}function fa(e,t,n,r,i){r.nodes++;let a=ua(e);if(a>=n||i===0)return a;a>t&&(t=a);for(let a of da(e,Ee(e,!0))){let o=qe(e,a),s=ot(e)?0:-fa(e,-n,-t,r,i-1);if(Re(e,a,o),s>=n)return s;s>t&&(t=s)}return t}function pa(e,t,n,r,i,a){if(!(++i.nodes&1023)&&performance.now()>i.deadline&&(i.stop=!0),i.stop)return 0;let o=Ee(e);if(!o.length)return be(e)?-1e5+a:ua(e);if(t===0)return fa(e,n,r,i,4);let s=-1/0;for(let c of da(e,o)){let o=qe(e,c),l=ot(e)?0:-pa(e,t-1,-r,-n,i,a+1);if(Re(e,c,o),i.stop)return s===-1/0?0:s;if(l>s&&(s=l),l>n&&(n=l),n>=r)break}return s}var ma={easy:{depth:1,ms:300},normal:{depth:2,ms:700},hard:{depth:4,ms:1600}};function ha(e,t,n=Math.random){if(Ne(e))return ge+Math.floor(n()*4);let r={b:e.b.slice(),turn:e.turn},i=Ee(r);if(!i.length)return fe;if(t!==`hard`)for(let e=i.length-1;e>0;e--){let t=Math.floor(n()*(e+1));[i[e],i[t]]=[i[t],i[e]]}let a=da(r,i);if(t===`easy`&&n()<.3)return a[Math.floor(n()*a.length)];let{depth:o,ms:s}=ma[t],c={nodes:0,deadline:performance.now()+s,stop:!1},l=a[0];for(let e=1;e<=o;e++){let t=a[0],n=-1/0,i=-1/0,o=[l,...a.filter(e=>e!==l)];for(let a of o){let o=qe(r,a),s=ot(r)?0:-pa(r,e-1,-1/0,-i,c,1);if(Re(r,a,o),c.stop)break;s>n&&(n=s,t=a),s>i&&(i=s)}if(c.stop)break;l=t}return l}var ga=[120,-20,20,5,5,20,-20,120,-20,-40,-5,-5,-5,-5,-40,-20,20,-5,15,3,3,15,-5,20,5,-5,3,3,3,3,-5,5,5,-5,3,3,3,3,-5,5,20,-5,15,3,3,15,-5,20,-20,-40,-5,-5,-5,-5,-40,-20,120,-20,20,5,5,20,-20,120];function _a(e,t){let n=0,r=0,i=0,a=0;for(let o=0;o<64;o++){let s=e[o];s?s===t?(r++,a+=ga[o]):(i++,a-=ga[o]):n++}if(n<=12)return(r-i)*10+a/4;let o=k(e,t).length-k(e,Ue(t)).length;return a+o*8}var va=1e5;function ya(e,t,n,r,i,a,o){if(!(++a.nodes&255)&&performance.now()>a.deadline&&(a.stop=!0),a.stop)return 0;let s=k(e,t);if(!s.length){if(o){let n=e.filter(e=>e===t).length-e.filter(e=>e===Ue(t)).length;return n>0?va+n:n<0?-1e5+n:0}return-ya(e,Ue(t),n,-i,-r,a,!0)}if(n===0)return _a(e,t);s.sort((e,t)=>ga[t]-ga[e]);let c=-1/0;for(let o of s){let s=Ge(e,t,o);e[o]=t;for(let n of s)e[n]=t;let l=-ya(e,Ue(t),n-1,-i,-r,a,!1);e[o]=null;for(let n of s)e[n]=Ue(t);if(a.stop)return c===-1/0?0:c;if(l>c&&(c=l),l>r&&(r=l),r>=i)break}return c}var ba={easy:{depth:1,ms:200},normal:{depth:3,ms:500},hard:{depth:6,ms:900}};function xa(e,t,n=Math.random){let r=k(e.board,e.turn);if(!r.length)return 64;if(t===`easy`&&n()<.35)return r[Math.floor(n()*r.length)];let{depth:i,ms:a}=ba[t],o={nodes:0,deadline:performance.now()+a,stop:!1},s=e.board.slice(),c=r.slice().sort(()=>n()-.5),l=c[0];for(let t=1;t<=i;t++){let n=c[0],r=-1/0,i=-1/0;for(let a of[l,...c.filter(e=>e!==l)]){let c=Ge(s,e.turn,a);s[a]=e.turn;for(let t of c)s[t]=e.turn;let l=-ya(s,Ue(e.turn),t-1,-1/0,-i,o,!1);s[a]=null;for(let t of c)s[t]=Ue(e.turn);if(o.stop)break;l>r&&(r=l,n=a),l>i&&(i=l)}if(o.stop)break;l=n}return l}var Sa=[0,1,12,160,3e3,1e6],Z=Sa[5],Ca=[[1,0],[0,1],[1,1],[1,-1]];function wa(e,t,n){let r=t%15,i=Math.floor(t/15),a=0;for(let[t,o]of Ca)for(let s=-4;s<=0;s++){let c=0,l=!1;for(let a=0;a<5;a++){let u=r+(s+a)*t,d=i+(s+a)*o;if(!pt(u,d)){l=!0;break}let f=u===r&&d===i?n:e[d*15+u];if(f===n)c++;else if(f){l=!0;break}}l||(a+=Sa[c])}return a}function Ta(e){let t=[],n=!1;for(let r=0;r<e.length;r++){if(e[r]){n=!0;continue}let i=r%15,a=Math.floor(r/15),o=!1;for(let t=-2;t<=2&&!o;t++)for(let n=-2;n<=2&&!o;n++){let r=i+n,s=a+t;pt(r,s)&&e[s*15+r]&&(o=!0)}o&&t.push(r)}return n?t:[112]}function Ea(e,t,n=.92){let r=xt(t);return Ta(e).map(i=>{let a=wa(e,i,t),o=wa(e,i,r);return{i,v:a>=Z?Z*2:a+o*n}}).sort((e,t)=>t.v-e.v)}function Da(e,t,n=2){let r=0;for(let i of Ta(e))if(wa(e,i,t)>=Z&&++r>=n)break;return r}function Oa(e,t,n){let r=xt(t);e[n]=t;let i=0,a=Da(e,t);if(a>=2)i=Z;else{let n=a===1?Ta(e).find(n=>wa(e,n,t)>=Z):Ea(e,r)[0]?.i;if(n!==void 0){if(e[n]=r,Da(e,r)>=2)i-=Z/2;else if(Da(e,r,1)===1)i-=Sa[4];else for(let n of Ea(e,t).slice(0,5)){e[n.i]=t;let r=Da(e,t)>=2;if(e[n.i]=null,r){i+=Z/4;break}}e[n]=null}}return e[n]=null,i}function ka(e,t,n=Math.random){let r=e.turn,i=e.board.slice(),a=Ea(i,r).filter(t=>ye(e,t.i));if(!a.length)return-1;if(a[0].v>=Z*2)return a[0].i;let o=a.find(e=>wa(i,e.i,xt(r))>=Z);if(o&&!(t===`easy`&&n()<.35))return o.i;if(t===`easy`){let e=a.slice(0,6);return e[Math.floor(n()*e.length)].i}if(t===`normal`)return a[0].i;let s=a[0],c=-1/0;for(let e of a.slice(0,10)){let t=e.v+Oa(i,r,e.i);t>c&&(c=t,s=e)}return s.i}function Aa(e,t,n=Math.random){if(!e.dealt)return A+Math.floor(n()*S);let r=v(e).filter(e=>e!==j);if(!r.length)return j;if(t===`easy`&&n()<.35)return r[Math.floor(n()*r.length)];let i=e.hands[e.turn],a=e.hands[+(e.turn===0)].length,o=[0,0,0,0];for(let e of i)P(e)||o[w(e)]++;let s=r=>{let s=b(r),c=i.filter((e,t)=>t!==i.indexOf(s)),l=0;if(e.attack>0)return 100-Ct(s);if(M(s)&&(l+=c.some(e=>!P(e))?6:-2),E(s)===7?l+=o[it(r)]*2-3:P(s)||(l+=o[w(s)]-1),Ct(s)){let e=a<=2?8:a<=4?3:-2;l+=t===`hard`?e:e/2,P(s)&&t===`hard`&&a>3&&(l-=6)}return i.length===1&&(l+=100),l+n()*.5};return r.map(e=>[e,s(e)]).sort((e,t)=>t[1]-e[1])[0][0]}var Q=e=>[Math.floor(e/10),e%10],ja=(e,t)=>e>=0&&e<10&&t>=0&&t<10?e*10+t:-1;function Ma(e,t,n=Math.random){if(ue(e))return we+Math.floor(n()*vt);let r=e.turn,i=+(r===0),a=t=>m(e,r,t),o=Array.from({length:100},(e,t)=>t).filter(e=>a(e)===null),s=e=>e[Math.floor(n()*e.length)],c=f(e,i).flatMap(t=>e.fleets[i][t]),l=new Set(c),u=new Set;for(let e of c){let[t,n]=Q(e);for(let e=-1;e<=1;e++)for(let r=-1;r<=1;r++)u.add(ja(t+e,n+r))}let d=o.filter(e=>!u.has(e)),p=d.length?d:o,h=e.shots[r].filter(e=>a(e)===`hit`&&!l.has(e));if(h.length&&!(t===`easy`&&n()<.5)){let e=new Set;if(h.length>=2){let t=new Set(h.map(e=>Q(e)[0])),n=new Set(h.map(e=>Q(e)[1]));if(t.size===1||n.size===1){let n=h.slice().sort((e,t)=>e-t),r=t.size===1?1:10,i=n[0]-r,a=n[n.length-1]+r;for(let t of[i,a])t>=0&&t<100&&(r===10||Q(t)[0]===Q(n[0])[0])&&e.add(t)}}if(![...e].some(e=>p.includes(e)))for(let t of h){let[n,r]=Q(t);for(let[t,i]of[[-1,0],[1,0],[0,-1],[0,1]])e.add(ja(n+t,r+i))}let t=[...e].filter(e=>p.includes(e));if(t.length)return s(t)}if(t===`easy`)return s(p);if(t===`normal`){let e=p.filter(e=>(Q(e)[0]+Q(e)[1])%2==0);return s(e.length?e:p)}let g=ce.filter((t,n)=>!f(e,i).includes(n)),_=new Set(o.filter(e=>u.has(e)));for(let t of e.shots[r])(a(t)===`miss`||l.has(t))&&_.add(t);let v=Array(100).fill(0);for(let e of g)for(let t=0;t<10;t++)for(let n=0;n<10;n++)for(let r of[!0,!1]){let i=[];for(let a=0;a<e;a++){let e=r?ja(t,n+a):ja(t+a,n);if(e<0||_.has(e))break;i.push(e)}if(i.length===e)for(let e of i)a(e)===null&&v[e]++}let y=-1,b=[];for(let e of p)v[e]>y?(y=v[e],b=[e]):v[e]===y&&b.push(e);return s(b.length?b:p)}var Na=e=>e[Math.floor(Math.random()*e.length)],Pa=e=>((Math.random()+Math.random()+Math.random())/3-.5)*e*3.4,Fa=z(2,2),Ia=[z(1,1),z(1,3),z(3,1),z(3,3)],La=[z(1,2),z(2,1),z(2,3),z(3,2)],Ra=[...[1,2,3].map(e=>z(0,e)),...[1,2,3].map(e=>z(4,e)),...[1,2,3].map(e=>z(e,0)),...[1,2,3].map(e=>z(e,4))],za=e=>{let t=et(e),n=xe(e);return+(t<1||t>3)+ +(n<1||n>3)};function Ba(e,t){let n=e.last?ze(e.last.pitch):-1,r=Na([0,1,2].filter(e=>e!==n||Math.random()<.3)),i=e.strikes>e.balls,a=e.balls>=3||e.balls>e.strikes+1,o;return o=Na(t===`easy`?Math.random()<.75?[Fa,...La]:Ra:a?t===`hard`?[...La,...Ia]:[Fa,...La]:i?Math.random()<(t===`hard`?.55:.4)?Ra:Ia:Math.random()<.2?Ra:[...Ia,...La,...t===`hard`?[]:[Fa]]),r===1&&et(o)<=1&&(o=z(et(o)===0?4:3,xe(o))),r===2&&xe(o)<=1&&Math.random()<.6&&(o=z(et(o),xe(o)===0?4:3)),dt(r,o)}var Va={easy:{judge:.7,aim:.55,sd:70,chase:.5},normal:{judge:.84,aim:.72,sd:42,chase:.35},hard:{judge:.93,aim:.86,sd:26,chase:.2}};function Ha(e,t){let n=e.pending,r=Ie(n),i=ze(n),a=Va[t],o=i!==0,s=De(r)?r===Fa?0:Ia.includes(r)?.12:.06:za(r)===1?.12:-.08,c=Math.max(.4,Math.min(.98,a.judge-s-(o?.08:0)));if(!((Math.random()<c?De(r):!De(r))||e.strikes===2&&Math.random()<a.chase)||e.balls===3&&e.strikes<2&&Math.random()<.35)return 0;let l=Math.max(0,Math.min(2,Ae(r))),u=Math.random()<a.aim-(o?.12:0)?l:Math.max(0,Math.min(2,l+(Math.random()<.5?-1:1))),d=i===1?-18:0,f=a.sd*(o?1.3:1),p=Math.round(9+(d+Pa(f))/20);return Pe(u,Math.max(0,Math.min(18,p)))}function Ua(e,t){return e.pending===null?Ba(e,t):Ha(e,t)}var $=null,Wa=!1,Ga=new Map,Ka=(e,t,n)=>e===`janggi`?ha(t,n):e===`othello`?xa(t,n):ca(t,n),qa=0,Ja=new Map;function Ya(){if($||Wa||typeof Worker>`u`)return $;try{$=new Worker(new URL(new URL(`chessWorker-BPbjtjk8.js`,import.meta.url).href,``+import.meta.url),{type:`module`}),$.onmessage=e=>{Ja.get(e.data.id)?.(e.data.move),Ja.delete(e.data.id)},$.onerror=()=>{$?.terminate(),$=null,Wa=!0;for(let[e,t]of Ja){let n=Ga.get(e);n&&t(Ka(n.kind,n.game,n.level))}Ja.clear(),Ga.clear()}}catch{$=null}return $}function Xa(){$&&Ja.size&&($.terminate(),$=null,Ja.clear(),Ga.clear())}function Za(e,t,n){if(e===`omok`)return Promise.resolve(ka(t,n));if(e===`onecard`)return Promise.resolve(Aa(t,n));if(e===`battle`)return Promise.resolve(Ma(t,n));if(e===`baseball`)return Promise.resolve(Ua(t,n));let r=Ya();if(!r)return Promise.resolve(Ka(e,t,n));let i=++qa;return new Promise(a=>{Ja.set(i,e=>{Ga.delete(i),a(e)}),Ga.set(i,{kind:e,game:t,level:n}),r.postMessage({id:i,kind:e,game:t,level:n})})}var Qa=32,$a=()=>[_(`좋은 수!`,`Nice move!`),_(`흠…`,`Hmm…`),_(`잘 부탁해요`,`Good luck!`),_(`잠깐만요`,`One sec`),_(`한 판 더?`,`Rematch?`),`GG`];function eo(e){let[t,n]=(0,B.useState)(0);return(0,B.useEffect)(()=>{let t=typeof visualViewport<`u`?visualViewport:null;if(!e||!t)return;let r=()=>n(Math.max(0,innerHeight-t.height-t.offsetTop));return r(),t.addEventListener(`resize`,r),t.addEventListener(`scroll`,r),()=>{t.removeEventListener(`resize`,r),t.removeEventListener(`scroll`,r),n(0)}},[e]),t}function to({log:e,peer:t,onSend:n,disabled:r=!1}){let[i,a]=(0,B.useState)(!1),[o,s]=(0,B.useState)(``),c=(0,B.useRef)(null),l=(0,B.useRef)(null),u=eo(i),d=e.at(-1),[f,p]=(0,B.useState)(d);(0,B.useEffect)(()=>{i&&p(d)},[i,d]);let m=i?0:e.slice(f?e.lastIndexOf(f)+1:0).filter(e=>e.by===`peer`).length;gi(()=>a(!1),i),(0,B.useEffect)(()=>{i&&l.current?.focus()},[i]),(0,B.useEffect)(()=>{c.current?.scrollTo({top:c.current.scrollHeight})},[d,i,u]);let h=()=>{let e=o.trim();e&&!r&&(n(e),s(``),l.current?.focus())};return(0,H.jsxs)(H.Fragment,{children:[(0,H.jsxs)(no,{onClick:()=>a(e=>!e),"aria-haspopup":`dialog`,"aria-expanded":i,"aria-label":m>0?_(`채팅, 새 글 ${m}개`,`Chat, ${m} new`):_(`채팅`,`Chat`),children:[(0,H.jsx)(Ei,{name:`chat`}),_(`채팅`,`Chat`),m>0&&(0,H.jsx)(`b`,{className:`badge`,children:m})]}),i&&(0,H.jsx)(io,{onClick:()=>a(!1),style:{paddingBottom:u||void 0},children:(0,H.jsxs)(ao,{role:`dialog`,"aria-label":_(`채팅`,`Chat`),onClick:e=>e.stopPropagation(),children:[(0,H.jsxs)(`header`,{children:[(0,H.jsxs)(`h3`,{children:[_(`채팅`,`Chat`),` `,(0,H.jsxs)(`small`,{children:[`· `,t]})]}),(0,H.jsx)(ro,{className:`x`,onClick:()=>a(!1),"aria-label":_(`닫기`,`Close`),title:_(`닫기`,`Close`),children:(0,H.jsx)(Ei,{name:`close`,size:`0.9em`})})]}),(0,H.jsxs)(`ol`,{ref:c,"aria-live":`polite`,"aria-label":_(`채팅 글`,`Messages`),children:[e.length===0&&(0,H.jsx)(`li`,{className:`empty`,children:_(`아직 글이 없어요. 인사해 보세요`,`No messages yet. Say hi!`)}),e.map((e,n)=>(0,H.jsxs)(`li`,{"data-me":e.by===`me`,children:[e.by===`peer`&&(0,H.jsx)(`small`,{children:t}),(0,H.jsx)(`span`,{children:e.text})]},`${e.at}-${n}`))]}),(0,H.jsx)(`div`,{className:`quick`,"aria-label":_(`빠른 말`,`Quick messages`),children:$a().map(e=>(0,H.jsx)(ro,{type:`button`,disabled:r,onClick:()=>{n(e),l.current?.focus()},children:e},e))}),(0,H.jsxs)(`form`,{onSubmit:e=>{e.preventDefault(),h()},children:[(0,H.jsx)(`input`,{ref:l,value:o,maxLength:120,placeholder:r?_(`연결을 기다리는 중`,`Waiting for connection`):_(`메시지 보내기`,`Message`),disabled:r,onChange:e=>s(e.target.value),"aria-label":_(`채팅 메시지`,`Chat message`),enterKeyHint:`send`,autoComplete:`off`}),(0,H.jsx)(ro,{className:`send`,type:`submit`,disabled:r||!o.trim(),"aria-label":_(`보내기`,`Send`),title:_(`보내기`,`Send`),children:(0,H.jsx)(Ei,{name:`send`,size:`0.95em`})})]})]})})]})}var no=t(h)`
  .badge {
    min-width: 1.4em;
    padding: 0 0.35em;
    font-weight: normal;
    color: ${x.ink};
    background: ${x.accent};
  }
`,ro=t.button`
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex: none;
  height: ${Qa}px;
  padding: 0 0.65em;
  border: 0;
  font: inherit;
  font-size: 0.8em;
  white-space: nowrap;
  cursor: pointer;
  color: ${x.text};
  background: ${x.panelDeep};
  ${L(x.line)}
  &:hover:not(:disabled) {
    color: ${x.ice};
    ${L(x.accent)}
  }
  &:disabled {
    cursor: default;
    color: ${x.faint};
  }
`,io=t.div`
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
`,ao=t.div`
  display: flex;
  flex-direction: column;
  gap: 6px;
  width: 100%;
  height: min(40dvh, 19rem);
  padding: 8px 8px max(8px, env(safe-area-inset-bottom));
  pointer-events: auto;
  background: ${x.panel};
  ${L(x.lineStrong,`#040a16`)}
  @media (min-width: 700px) {
    width: 18rem;
    height: 21rem;
  }

  header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    min-height: ${Qa}px;
  }
  .x {
    width: ${Qa}px;
    padding: 0;
  }
  h3 {
    margin: 0;
    font-size: 0.85em;
    font-weight: normal;
    color: ${x.text};
    small {
      color: ${x.faint};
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
    background: ${x.panelDeep};
    ${L(x.line)}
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
      color: ${x.faint};
    }
    span {
      padding: 3px 8px;
      color: ${x.text};
      background: ${x.panel};
      ${L(x.line)}
    }
  }
  li[data-me='true'] {
    align-self: flex-end;
    align-items: flex-end;
    span {
      color: ${x.ink};
      background: ${x.ice};
      ${L(x.ice)}
    }
  }
  li.empty {
    align-self: center;
    max-width: none;
    margin: auto 0;
    color: ${x.faint};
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
    height: ${Qa}px;
    padding: 0 8px;
    border: 0;
    font: inherit;
    font-size: 16px; /* 휴대폰에서 누를 때 화면이 커지지 않게 */
    color: ${x.text};
    background: ${x.panelDeep};
    ${L(x.line)}
    &:focus {
      outline: none;
      ${L(x.accent)}
    }
  }
  .send {
    width: ${36}px;
    padding: 0;
  }
`;function oo(){let[e,t]=(0,B.useState)(at);return[e,()=>t(e=>(Fe(!e),!e))]}function so(e,t=!1){let[n,r]=(0,B.useState)({sig:e,show:!0,wait:!1});n.sig!==e&&r({sig:e,show:t,wait:!t}),(0,B.useEffect)(()=>{if(!n.wait)return;let e=setTimeout(()=>r(e=>e.sig===n.sig?{...e,show:!0,wait:!1}:e),1600);return()=>clearTimeout(e)},[n.wait,n.sig]);let i=(0,B.useCallback)(e=>r(t=>({...t,show:e,wait:!1})),[]);return[n.sig===e?n.show:t,i]}function co(e,t,n,r){let i=(0,B.useRef)(r);i.current=r;let a=n&&e&&t?e.auto?.(t)??null:null;(0,B.useEffect)(()=>{if(a===null)return;let e=setTimeout(()=>i.current(a),900);return()=>clearTimeout(e)},[a,t])}var lo=(e,t)=>({text:e.length>22?e.slice(0,21)+`…`:e,key:t});function uo(e,t){let[n,r]=(0,B.useState)(null),i=(0,B.useRef)(e);return(0,B.useEffect)(()=>{if(!e||e===i.current)return;r(e);let n=setTimeout(()=>r(null),t);return()=>clearTimeout(n)},[e,t]),n}function fo(){let[e,t]=(0,B.useState)([]),n=uo(e.at(-1),3200);return{log:e,send:e=>{let n=de(e);n&&t(e=>[...e,{text:n,by:`me`,at:Date.now()}].slice(-30))},bubble:n?lo(n.text,n.at):void 0}}var po=(e,t,n)=>t.sides[n]===`선공`||t.sides[n]===`후공`?_(`내 차례`,`Your turn`):_(`내 차례 (${t.sides[n]})`,`Your turn (${X(e,n)})`);function mo({current:e,onPick:t,onClose:n}){let[r,i]=(0,B.useState)(Ir);(0,B.useEffect)(()=>Lr(()=>i(!0)),[]),gi(n);let a=(0,B.useRef)(null);(0,B.useEffect)(()=>a.current?.focus(),[]);let o=ri.filter(t=>t!==e);return(0,H.jsx)(ho,{onClick:n,children:(0,H.jsxs)(`div`,{className:`card`,role:`dialog`,"aria-modal":`true`,"aria-label":_(`게임 바꾸기`,`Switch game`),onClick:e=>e.stopPropagation(),children:[(0,H.jsx)(Di,{className:`x`,icon:`close`,label:_(`닫기`,`Close`),onClick:n}),(0,H.jsx)(`h2`,{children:_(`게임 바꾸기`,`Switch game`)}),(0,H.jsx)(`p`,{children:_(`상대가 받으면 같은 방에서 바로 시작해요`,`Starts right away in this room once your opponent accepts`)}),(0,H.jsx)(`div`,{className:`grid`,children:ri.map(n=>(0,H.jsxs)(`button`,{ref:n===o[0]?a:void 0,disabled:n===e,"aria-current":n===e,onClick:()=>t(n),children:[(0,H.jsx)(`img`,{src:wi(n,r),alt:``}),(0,H.jsx)(`span`,{children:Y(n)}),n===e&&(0,H.jsx)(`small`,{children:_(`지금`,`Now`)})]},n))})]})})}var ho=t.div`
  /* 결과 창 (55)보다 위, 확인 창 (60)보다 아래 */
  ${F}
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
    ${y}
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
    color: ${x.ice};
  }
  p {
    margin: 0 0 0.4em;
    font-size: 0.85em;
    color: ${x.sub};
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
    color: ${x.text};
    cursor: pointer;
    background: ${x.panelDeep};
    ${L(x.line)}
    img {
      width: 60px;
      height: 45px;
      image-rendering: pixelated;
    }
    &:hover:not(:disabled),
    &:focus-visible {
      background: #17305a;
      ${L(x.lineStrong)}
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
      color: ${x.ice};
    }
  }
`;function go({kind:e,pending:t=!1,mode:n,onExit:r,online:i,players:a,status:o,notice:s,prompt:c,board:l,flat:u,extra:d,actions:f,newGame:p,resign:m,switchGame:g,chat:v,result:y}){let[b,x]=_i(),[S,w]=(0,B.useState)(!1),T=!!g?.enabled;(0,B.useEffect)(()=>{T||w(!1)},[T]);let E=async e=>{w(!1),g&&(!g.ask||await x(g.ask(e),_(`바꾸자고 청하기`,`Ask to switch`)))&&g.onPick(e)},[D,O]=(0,B.useState)(!1),[ee,k]=(0,B.useState)(!1),te=fi[e];return(0,H.jsxs)(bo,{children:[(0,H.jsxs)(`section`,{className:`side`,children:[(0,H.jsxs)(xo,{children:[(0,H.jsx)(h,{onClick:async()=>{(i!==`on`||await x(_(`대전에서 나갈까요? 연결이 끊겨요`,`Leave the match? You will be disconnected`),_(`나가기`,`Leave`),!0))&&r()},"aria-label":_(`나가기`,`Leave`),children:`←`}),(0,H.jsxs)(`div`,{className:`title`,children:[(0,H.jsx)(`b`,{children:t?_(`온라인 대전`,`Online match`):Y(e)}),(0,H.jsxs)(`small`,{children:[i&&(0,H.jsx)(`i`,{className:`dot`,"data-on":i===`on`}),n]})]}),te.views3d&&!t&&(0,H.jsx)(Di,{className:`view`,icon:u.on?`cube`:`flat`,label:u.on?_(`3D로 보기`,`3D view`):_(`평면으로 보기`,`Flat view`),onClick:u.toggle}),(0,H.jsx)(h,{className:te.views3d&&!t?`small`:`rules`,disabled:t,onClick:()=>O(!0),children:_(`규칙`,`Rules`)}),(0,H.jsx)(h,{className:`small`,onClick:()=>k(!0),children:_(`설정`,`Settings`)})]}),D&&(0,H.jsx)(Pi,{kind:e,onClose:()=>O(!1)}),ee&&(0,H.jsx)(Xi,{onClose:()=>k(!1)}),(0,H.jsx)(So,{children:a.map((e,t)=>(0,H.jsxs)(`div`,{className:`p`,"data-active":e.active,children:[(0,H.jsx)(`img`,{className:`chip`,src:e.icon,alt:``}),(0,H.jsxs)(`div`,{className:`who`,children:[(0,H.jsx)(`span`,{children:e.name}),(e.took?.length||e.lead)&&(0,H.jsxs)(`span`,{className:`took`,"aria-label":_(`잡은 기물 ${e.took?.length??0}개`,`${e.took?.length??0} captured`),children:[e.took?.map((e,t)=>(0,H.jsx)(`img`,{src:e,alt:``},t)),!!e.lead&&(0,H.jsxs)(`b`,{children:[`+`,e.lead]})]})]}),e.bubble&&(0,H.jsx)(`em`,{children:e.bubble.text},e.bubble.key)]},t))}),(0,H.jsx)(`p`,{className:`status`,role:`status`,children:o}),s&&(0,H.jsx)(`p`,{className:`notice`,children:s}),!y&&c]}),(0,H.jsx)(`section`,{className:`stage`,children:(0,H.jsx)(B.Suspense,{fallback:null,children:l})}),(0,H.jsx)(`section`,{className:`bar`,children:(0,H.jsxs)(Co,{children:[te.extra&&d&&(0,H.jsx)(h,{disabled:!d.enabled,onClick:d.onPress,children:C(te.extra.label)}),f,(0,H.jsx)(h,{disabled:!p.enabled,onClick:async()=>(!p.ask||await x(p.ask,_(`새 판`,`New game`)))&&p.onNew(),children:p.label}),g&&(0,H.jsx)(h,{disabled:!g.enabled,onClick:()=>w(!0),children:g.label}),m&&(0,H.jsx)(h,{$tone:`red`,disabled:!m.enabled,onClick:async()=>await x(_(`기권할까요?`,`Resign?`),_(`기권`,`Resign`),!0)&&m.onResign(),children:_(`기권`,`Resign`)}),v]})}),y&&!S&&!b&&!D&&!ee&&(0,H.jsx)(_o,{...y,other:g&&{label:_(`다른 게임`,`Other game`),disabled:!g.enabled,onClick:()=>w(!0)}}),S&&g&&(0,H.jsx)(mo,{current:e,onPick:E,onClose:()=>w(!1)}),b]})}function _o({title:e,sub:t,again:n,other:r,onView:i,prompt:a}){let o=(0,B.useRef)(null);return(0,B.useEffect)(()=>{let e=document.activeElement;e&&(e.tagName===`INPUT`||e.tagName===`TEXTAREA`)||matchMedia(`(pointer: coarse)`).matches||o.current?.focus()},[]),gi(i),(0,H.jsx)(To,{role:`dialog`,"aria-modal":`true`,"aria-label":e,children:(0,H.jsxs)(`div`,{className:`card`,children:[(0,H.jsx)(Di,{className:`x`,icon:`close`,label:_(`닫기`,`Close`),onClick:i}),(0,H.jsx)(`h2`,{children:e}),t&&(0,H.jsx)(`p`,{children:t}),a,(0,H.jsxs)(`div`,{className:`row`,children:[(0,H.jsx)(h,{ref:o,$tone:`ice`,disabled:n.disabled,onClick:n.onClick,children:n.label}),r&&(0,H.jsx)(h,{disabled:r.disabled,onClick:r.onClick,children:r.label})]})]})})}var vo=r`
  0% { opacity: 0; transform: translate(-50%, 0.3em) scale(0.9); }
  15%, 85% { opacity: 1; transform: translate(-50%, 0) scale(1); }
  100% { opacity: 0; transform: translate(-50%, -0.3em); }
`,yo=r`
  from { opacity: 0; transform: translateY(0.6em); }
  to { opacity: 1; transform: none; }
`,bo=t.main`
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
  ${St} {
    .bar {
      position: sticky;
      bottom: 0;
      z-index: 5;
      padding-top: 0.5em;
      background: ${x.bg};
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
    color: ${x.ice};
  }
  .notice {
    margin: 0;
    padding: 0.4em 0.8em;
    font-size: 0.85em;
    color: ${x.sub};
    background: ${x.panelDeep};
  }
`,xo=t.header`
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
      color: ${x.sub};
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
    background: ${x.red};
  }
  .dot[data-on='true'] {
    background: #5fd39a;
  }
`,So=t.div`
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
    ${N}
    color: ${x.sub};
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
      color: ${x.ice};
    }
  }
  .p[data-active='true'] {
    color: ${x.text};
    background: #15305a;
    ${L(x.accent)}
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
    color: ${x.ink};
    background: ${x.ice};
    animation: ${vo} 2.2s ease forwards;
    pointer-events: none;
  }
`,Co=t.div`
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 0.5em;

  ${St} {
    width: 100%;
    > * {
      flex: 1;
      padding: 0 0.6em;
    }
  }
`,wo=t.div`
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: center;
  gap: 0.5em;
  padding: 0.5em 0.6em 0.5em 1em;
  background: ${x.panel};
  ${L(x.accent)}
  span {
    font-size: 0.9em;
  }
`,To=t.div`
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
    background: ${x.panel};
    ${L(x.lineStrong,`#040a16`)}
    animation: ${yo} 0.3s ease-out;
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
    color: ${x.ice};
  }
  p {
    margin: 0 0 0.5em;
    color: ${x.sub};
  }
  .row {
    display: flex;
    flex-wrap: wrap;
    justify-content: center;
    gap: 0.5em;
  }
`;function Eo({kind:e,level:t,side:n=0,resume:r,onExit:i}){let a=fo(),s=ae[e],c=fi[e],l=()=>n===`random`?Math.random()<.5?0:1:n,[u,d]=(0,B.useState)(()=>r?.game??s.init()),[f,p]=(0,B.useState)(()=>r?.me??l()),[m,g]=oo(),v=s.winner(u),[y,b]=so(`${v}`),x=v===null&&s.toMove(u)===f,S=v===null&&!x,C=1-f;(0,B.useEffect)(()=>Je({kind:e,level:t,me:f,game:u}),[e,t,f,u]),(0,B.useEffect)(()=>{if(!S)return;let n=!0,r,i=performance.now(),a=c.cpuDelay(u);return Za(e,u,t).then(e=>{n&&(r=setTimeout(()=>{d(t=>t===u?s.play(t,e)??s.play(t,s.legal(t)[0])??t:t),In()},Math.max(0,a-(performance.now()-i))))}),()=>{n=!1,clearTimeout(r),Xa()}},[S,u,t,e,s,c]);let w=(0,B.useCallback)(e=>d(t=>s.toMove(t)===f?s.play(t,e)??t:t),[s,f]);co(s,u,x,w);let T=()=>{p(l()),d(s.init())},E=(0,B.useMemo)(()=>o(s,u,f),[s,u,f]),D=(0,B.useMemo)(()=>!!c.extra&&x&&s.play(u,c.extra.move)!==null,[c,s,u,x]);return(0,H.jsx)(go,{kind:e,mode:_(`컴퓨터 · ${si(t)}`,`Computer · ${si(t)}`),onExit:i,players:[{icon:c.icon(f),name:_(`나 (${X(e,f)})`,`You (${X(e,f)})`),active:x,bubble:a.bubble,...c.took?.(u,f)},{icon:c.icon(C),name:_(`컴퓨터 (${X(e,C)})`,`Computer (${X(e,C)})`),active:S,...c.took?.(u,C)}],status:v===null?S?_(`컴퓨터가 생각하는 중…`,`Computer is thinking…`):`${po(e,s,f)}${c.note(u)}`:_(`판이 끝났어요`,`Game over`),board:(0,H.jsx)(c.Board,{game:u,playable:x,me:f,hotSeat:!1,flat:m,onMove:w}),flat:{on:m,toggle:g},extra:{enabled:D,onPress:()=>c.extra&&w(c.extra.move)},actions:(0,H.jsx)(H.Fragment,{children:(0,H.jsx)(h,{disabled:!E,onClick:()=>d(e=>Me(s,e,f)),children:_(`무르기`,`Undo`)})}),newGame:{label:_(`새 판`,`New game`),enabled:u.moves.length>0,ask:v===null?_(`새 판을 시작할까요? 지금 판은 사라져요`,`Start a new game? The current game will be lost`):null,onNew:T},chat:(0,H.jsx)(to,{log:a.log,peer:_(`컴퓨터`,`Computer`),onSend:a.send}),result:v!==null&&y?{title:v===`draw`?_(`무승부`,`Draw`):v===f?_(`이겼어요`,`You won`):_(`졌어요`,`You lost`),sub:c.reason(u),again:{label:_(`한 판 더`,`Rematch`),onClick:T},onView:()=>b(!1)}:null})}function Do({kind:e,onExit:t}){let n=fo(),r=ae[e],i=fi[e],[a,s]=(0,B.useState)(()=>st(e)??r.init());(0,B.useEffect)(()=>Se(e,a),[e,a]);let[c,l]=oo(),u=r.winner(a),[d,f]=so(`${u}`),p=r.toMove(a),m=u===null,g=(0,B.useCallback)(e=>s(t=>r.play(t,e)??t),[r]);co(r,a,m,g);let v=()=>s(r.init()),y=t=>({icon:i.icon(t),name:X(e,t),active:m&&p===t,...i.took?.(a,t)});return(0,H.jsx)(go,{kind:e,mode:_(`한 화면 2인`,`Two players, one screen`),onExit:t,players:[{...y(0),bubble:n.bubble},y(1)],status:m?_(`${r.sides[p]} 차례${i.note(a)}`,`${X(e,p)} to move${i.note(a)}`):_(`판이 끝났어요`,`Game over`),board:(0,H.jsx)(i.Board,{game:a,playable:m,me:0,hotSeat:!0,flat:c,onMove:g}),flat:{on:c,toggle:l},extra:{enabled:!!i.extra&&m&&r.play(a,i.extra.move)!==null,onPress:()=>i.extra&&g(i.extra.move)},actions:(0,H.jsx)(H.Fragment,{children:(0,H.jsx)(h,{disabled:!o(r,a,null),onClick:()=>s(e=>Me(r,e,null)),children:_(`무르기`,`Undo`)})}),newGame:{label:_(`새 판`,`New game`),enabled:a.moves.length>0,ask:m?_(`새 판을 시작할까요? 지금 판은 사라져요`,`Start a new game? The current game will be lost`):null,onNew:v},chat:(0,H.jsx)(to,{log:n.log,peer:_(`상대`,`Opponent`),onSend:n.send}),result:!m&&d?{title:u===`draw`?_(`무승부`,`Draw`):_(`${r.sides[u]} 승리`,`${X(e,u)} wins`),sub:i.reason(a),again:{label:_(`한 판 더`,`Rematch`),onClick:v},onView:()=>f(!1)}:null})}function Oo(e){if(!e)return!1;if(e.endsWith(`.local`))return!0;let t=e.match(/^(\d+)\.(\d+)\./);if(t){let[e,n]=[+t[1],+t[2]];return e===10||e===172&&n>=16&&n<=31||e===192&&n===168||e===169&&n===254}return/^f[cd]|^fe80/i.test(e)}async function ko(e){let t=await e.getStats(),n;if(t.forEach(e=>{e.type===`transport`&&e.selectedCandidatePairId&&(n=t.get(e.selectedCandidatePairId))}),n||t.forEach(e=>{e.type===`candidate-pair`&&e.state===`succeeded`&&(e.nominated||e.selected)&&(n=e)}),!n)return null;let r=t.get(n.localCandidateId),i=t.get(n.remoteCandidateId);if(!r||!i)return null;let a=typeof n.currentRoundTripTime==`number`?Math.round(n.currentRoundTripTime*1e3):null;if(r.candidateType===`relay`||i.candidateType===`relay`)return{kind:`relay`,rtt:a};let o=e=>e.candidateType===`host`||Oo(e.address??e.ip);return{kind:o(r)&&o(i)?`lan`:`direct`,rtt:a}}function Ao(e,t){let[n,r]=(0,B.useState)(null);return(0,B.useEffect)(()=>{if(!t)return r(null);let n=!0,i=async()=>{let t=e.pc;if(t)try{let e=await ko(t);n&&r(e)}catch{}};i();let a=setInterval(i,3e3);return()=>{n=!1,clearInterval(a)}},[e,t]),n}function jo({link:e,role:t,kind:n,name:r,resume:i,onExit:a,onReconnect:c}){let l=(0,B.useRef)(i??ee(t,t===`host`?n:null)),[,u]=(0,B.useReducer)(e=>e+1,0),f=(0,B.useCallback)(t=>{let n=t(l.current);l.current=n.s,n.send.forEach(t=>e.send(t)),u()},[e]),p=l.current,[m,g]=(0,B.useState)(e.state),[v,y]=oo();Xt(),(0,B.useEffect)(()=>{let t=e.state;return e.onState=n=>{n===`open`&&t===`unstable`&&e.send(We(r)),t=n,g(n)},g(e.state),e.listen(e=>f(t=>ie(t,e))),e.send(We(r)),()=>{e.listen(null),e.onState=()=>{}}},[e,r,f]);let b=He(p),x=p.game?.moves.length??0,S=(0,B.useRef)(x);(0,B.useEffect)(()=>{b&&x>S.current&&In(),S.current=x},[b,x]),(0,B.useEffect)(()=>oe(p),[p]);let w=te(p),[E,D]=so(`${w}|${p.round}`,!!p.resigned);(0,B.useEffect)(()=>{if(!p.notice)return;let e=setTimeout(()=>f(e=>d(e,{t:`dismiss`})),2600);return()=>clearTimeout(e)},[p.notice,f]);let O=uo(p.chat.at(-1),3200),k=e=>O?.by===e?lo(O.text,O.at):void 0,A=s(p),re=1-A,j=p.peerName||_(`상대`,`Opponent`),M=m===`closed`||m===`failed`,se=m===`unstable`,ce=Ao(e,m===`open`),le=ce?` · ${ce.kind===`lan`?_(`같은 와이파이`,`Same Wi-Fi`):ce.kind===`direct`?_(`인터넷 직접`,`Direct`):_(`중계`,`Relayed`)}${ce.rtt===null?``:` ${ce.rtt}ms`}`:``,ue=!M&&!se,N=(0,B.useCallback)(e=>f(t=>d(t,e)),[f]),P=(0,B.useCallback)(e=>N({t:`place`,i:e}),[N]),F=p.game,I=p.kind?ae[p.kind]:null,L=p.kind??`omok`,R=fi[L],de=F&&I?I.winner(F):null,fe=F&&I?I.toMove(F):0,pe=ne(p)&&!M&&!se;co(I,F,pe&&!p.ask,P);let me=(0,B.useMemo)(()=>!!(I&&F&&o(I,F,A)),[I,F,A]),he=p.resigned?p.resigned===`me`?{title:_(`기권했어요`,`You resigned`),sub:``}:{title:_(`이겼어요`,`You won`),sub:_(`상대 기권`,`Opponent resigned`)}:de===null||!F?null:{title:de===`draw`?_(`무승부`,`Draw`):de===A?_(`이겼어요`,`You won`):_(`졌어요`,`You lost`),sub:R.reason(F)},ge=M?_(`연결이 끊겼어요`,`Disconnected`):se?_(`연결이 잠깐 끊겼어요. 다시 잇는 중…`,`Connection lost. Reconnecting…`):p.mismatch?_(`판본이 달라요. 새로 고침해 주세요`,`Version mismatch. Please refresh`):!p.started||!F||!I?_(`상대를 기다리는 중…`,`Waiting for opponent…`):w?_(`판이 끝났어요`,`Game over`):b?`${po(L,I,A)}${R.note(F)}`:_(`${j} 차례`,`${j}'s turn`),_e=p.ask?.by===`me`,ve=_e&&p.ask?.what===`rematch`&&!!p.ask.game,ye=_(`바꾸기 청함…`,`Switch requested…`),be=p.ask?.by===`peer`?(0,H.jsxs)(wo,{role:`alertdialog`,"aria-label":_(`상대의 요청`,`Opponent request`),children:[(0,H.jsx)(`span`,{children:p.ask.game&&p.ask.game!==p.kind?_(`${T(j,`이가`)} ${T(Y(p.ask.game),`으로`)} 바꾸자고 해요${w?``:` (지금 판은 사라져요)`}`,`${j} wants to switch to ${Y(p.ask.game)}${w?``:` (this game will be lost)`}`):_(`${T(j,`이가`)} ${p.ask.what===`undo`?`무르기를`:`새 판을`} 청했어요`,`${j} requested ${p.ask.what===`undo`?`an undo`:`a new game`}`)}),(0,H.jsx)(h,{$tone:`ice`,onClick:()=>N({t:`reply`,ok:!0}),children:_(`받기`,`Accept`)}),(0,H.jsx)(h,{onClick:()=>N({t:`reply`,ok:!1}),children:_(`거절`,`Decline`)})]}):null,xe=e=>p.kind?X(p.kind,e):`?`;return(0,H.jsx)(go,{kind:L,pending:!p.kind,mode:(t===`host`?_(`온라인 · 방장`,`Online · Host`):_(`온라인`,`Online`))+le,onExit:a,online:M?`off`:`on`,players:[{icon:R.icon(A),name:_(`나 (${xe(A)})`,`You (${xe(A)})`),active:p.started&&!w&&fe===A,bubble:k(`me`),...F?R.took?.(F,A):{}},{icon:R.icon(re),name:`${j} (${xe(re)})`,active:p.started&&!w&&fe!==A,bubble:k(`peer`),...F?R.took?.(F,re):{}}],status:ge,notice:p.notice&&C(p.notice),prompt:M?(0,H.jsxs)(wo,{role:`alert`,children:[(0,H.jsx)(`span`,{children:p.started?_(`판은 저장돼 있어요. 새 코드로 다시 연결하면 이어서 둬요`,`The game is saved. Reconnect with a new code to continue`):_(`연결이 끊겼어요`,`Disconnected`)}),p.started&&(0,H.jsx)(h,{$tone:`ice`,onClick:()=>c(p),children:_(`다시 연결`,`Reconnect`)})]}):be,board:F?(0,H.jsx)(R.Board,{game:F,playable:pe,me:A,hotSeat:!1,flat:v,onMove:P}):null,flat:{on:v,toggle:y},extra:{enabled:!!R.extra&&!!I&&!!F&&pe&&I.play(F,R.extra.move)!==null,onPress:()=>R.extra&&P(R.extra.move)},actions:(0,H.jsx)(h,{disabled:!ue||w||!!p.ask||!me,onClick:()=>N({t:`ask`,what:`undo`}),children:_e&&p.ask?.what===`undo`?_(`무르기 청함…`,`Undo requested…`):_(`무르기`,`Undo`)}),newGame:{label:_e&&p.ask?.what===`rematch`&&!ve?_(`새 판 청함…`,`New game requested…`):_(`새 판`,`New game`),enabled:ue&&!p.ask&&p.started,ask:w?null:_(`상대에게 새 판을 청할까요? 받으면 지금 판은 사라져요`,`Ask your opponent for a new game? The current game will be lost if accepted`),onNew:()=>N({t:`ask`,what:`rematch`})},switchGame:{label:ve?ye:_(`다른 게임`,`Other game`),enabled:ue&&!p.ask&&p.started,ask:w?null:e=>_(`상대에게 ${T(Y(e),`으로`)} 바꾸자고 청할까요? 받으면 지금 판은 사라져요`,`Ask your opponent to switch to ${Y(e)}? The current game will be lost if accepted`),onPick:e=>N({t:`ask`,what:`rematch`,game:e})},resign:{enabled:ue&&!w&&p.started,onResign:()=>N({t:`resign`})},chat:(0,H.jsx)(to,{log:p.chat,peer:j,disabled:!ue,onSend:e=>N({t:`chat`,text:e})}),result:he&&E&&!M?{...he,again:{label:ve?ye:_e?_(`새 판 청함…`,`New game requested…`):_(`한 판 더 (순서 바꿔서)`,`Rematch (swap sides)`),disabled:!!p.ask,onClick:()=>N({t:`ask`,what:`rematch`})},onView:()=>D(!1),prompt:be}:null})}var Mo=U(()=>V(()=>import(`./TetrisGame-DRmkAuKp.js`),__vite__mapDeps([12,1,3,4,6]),import.meta.url)),No=U(()=>V(()=>import(`./Room-BL3z_iHh.js`),__vite__mapDeps([13,1,3,14,4]),import.meta.url)),Po=U(()=>V(()=>import(`./Connect-D5CdyBqx.js`).then(e=>e.t),__vite__mapDeps([14,1,3,4]),import.meta.url)),Fo=U(()=>V(()=>import(`./Connect-D5CdyBqx.js`).then(e=>e.t).then(e=>({default:e.AnswerRelay})),__vite__mapDeps([14,1,3,4]),import.meta.url));function Io(){let e=qt();if(e)return{t:`connect`,role:`guest`,kind:null,code:e};let t=Yt();if(t)return{t:`room`,role:`guest`,kind:null,code:t};let n=Jt();if(n)return{t:`relay`,code:n};let r=ut();if(r?.t===`local`&&fi[r.kind].hotSeat)return{t:`local`,kind:r.kind};if(r?.t===`ai`){let e=ct();if(e)return{t:`ai`,kind:e.kind,level:e.level,resume:e}}return{t:`home`}}function Lo(){pe();let[e,t]=(0,B.useState)(Io);(0,B.useEffect)(()=>{(qt()||Jt()||Yt())&&history.replaceState(null,``,location.pathname+location.search);let e=()=>{if(!(qt()||Jt()||Yt()))return;let e=Io();history.replaceState(null,``,location.pathname+location.search),t(t=>t.t===`home`?e:t)};return addEventListener(`hashchange`,e),()=>removeEventListener(`hashchange`,e)},[]);let[n,r]=(0,B.useState)(Te),[i,a]=(0,B.useState)(Qe),[o,s]=(0,B.useState)(Be),[c,u]=(0,B.useState)(Oe);(0,B.useEffect)(()=>{l(e.t===`local`?{t:`local`,kind:e.kind}:e.t===`ai`?{t:`ai`}:null)},[e]);let d=(0,B.useCallback)(()=>{location.hash&&history.replaceState(null,``,location.pathname+location.search),t(e=>(e.t===`online`&&e.link.close(),{t:`home`}))},[]),f=(0,B.useCallback)((e,n,r)=>i=>t({t:`online`,role:e,kind:n,link:i,resume:r}),[]),p=(0,B.useCallback)(e=>{t(t=>(t.t===`online`&&t.link.close(),{t:`room`,role:e.role,kind:e.kind,resume:e}))},[]);return(0,B.useEffect)(()=>$t(()=>{ei(),[Mo,No,Po].forEach(e=>e.preload())}),[]),(0,H.jsxs)(H.Fragment,{children:[(0,H.jsx)(D,{}),(0,H.jsx)(en,{children:(0,H.jsxs)(B.Suspense,{fallback:null,children:[e.t===`home`&&(0,H.jsx)(Qi,{name:n,onName:e=>{r(e),gt(e)},level:i,onLevel:e=>{a(e),yt(e)},side:c,onSide:e=>{u(e),mt(e)},kind:o,onKind:e=>{s(e),_e(e)},onPick:e=>{if(e===`solo`)return t({t:`solo`});o!==`tetris`&&(e===`ai`?(Je(null),t({t:`ai`,kind:o,level:i})):e===`local`?t({t:`local`,kind:o}):(oe(null),t({t:`room`,role:e,kind:e===`host`?o:null})))},onResume:e=>t(e.t===`ai`?{t:`ai`,kind:e.save.kind,level:e.save.level,resume:e.save}:{t:`room`,role:e.session.role,kind:e.session.kind,resume:e.session})}),e.t===`local`&&(0,H.jsx)(Do,{kind:e.kind,onExit:d},e.kind),e.t===`ai`&&(0,H.jsx)(Eo,{kind:e.kind,level:e.level,side:c,resume:e.resume,onExit:d}),e.t===`solo`&&(0,H.jsx)(Mo,{onExit:d}),e.t===`relay`&&(0,H.jsx)(Fo,{code:e.code,onHome:d}),e.t===`room`&&(0,H.jsx)(No,{role:e.role,initial:e.code,resuming:!!e.resume,onReady:f(e.role,e.kind,e.resume),onManual:()=>t({t:`connect`,role:e.role,kind:e.kind,resume:e.resume}),onBack:d}),e.t===`connect`&&(0,H.jsx)(Po,{role:e.role,initial:e.code,resuming:!!e.resume,onReady:f(e.role,e.kind,e.resume),onBack:d}),e.t===`online`&&(0,H.jsx)(jo,{link:e.link,role:e.role,kind:e.kind,name:n.trim(),resume:e.resume,onExit:d,onReconnect:p})]})})]})}Yi(),(0,wt.createRoot)(document.getElementById(`root`)).render((0,H.jsx)(B.StrictMode,{children:(0,H.jsx)(Lo,{})}));export{Cn as A,An as C,Sn as D,kn as E,Bt as F,V as I,Tt as L,Kt as M,Xt as N,bn as O,Gt as P,In as S,En as T,Sr as _,wr as a,Fn as b,Cr as c,dr as d,_r as f,fr as g,mr as h,Gr as i,tn as j,xn as k,Tr as l,vr as m,Pi as n,Er as o,lr as p,_i as r,qr as s,Xi as t,Lr as u,ur as v,Pn as w,Tn as x,W as y};