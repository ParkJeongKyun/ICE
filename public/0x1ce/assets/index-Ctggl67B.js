const __vite__mapDeps=(i,m=__vite__mapDeps,d=(m.f||(m.f=["./bundler-BVrr8Hdq.js","./rolldown-runtime-BLXQ4ufn.js","./Board-BGQ1Olgu.js","./vendor-CM7FbQQI.js","./pixel-DKOtwIvA.js","./view3d-0blHXvBJ.js","./boardKit-BvsUgi5L.js","./BattleBoard-DJDCVu08.js","./ChessBoard-CSdmOaII.js","./JanggiBoard-BSmC-EKj.js","./OthelloBoard-DjbcNBh1.js","./BaseballBoard-qv7Od5hX.js","./TetrisGame-Boc6GBUh.js","./OgCard-DtugANVc.js","./Room-0D38bB8k.js","./Connect-BuKpg-ah.js"])))=>i.map(i=>d[i]);
import{r as e}from"./rolldown-runtime-BLXQ4ufn.js";import{i as t,o as n,r,s as i,t as a}from"./vendor-CM7FbQQI.js";import{$ as o,$t as s,A as c,An as l,Bt as u,C as d,Dn as f,Dt as p,E as m,En as h,Et as g,F as _,Fn as v,G as y,Gn as b,Gt as x,H as S,Hn as C,Ht as w,I as T,In as E,It as D,J as O,Jn as k,K as ee,Kn as A,Kt as te,L as ne,Ln as re,M as ie,Mn as j,Mt as ae,Nn as M,Nt as N,O as oe,On as P,P as se,Pt as ce,Q as F,Qt as le,R as ue,Rn as de,S as fe,T as pe,Tn as me,Tt as I,U as he,Un as ge,Ut as _e,Vn as ve,Vt as ye,W as be,Wn as xe,Wt as Se,X as Ce,Xn as we,Xt as Te,Y as Ee,Yn as De,Yt as Oe,Z as L,Zt as ke,_ as Ae,_n as je,_t as Me,a as Ne,an as Pe,at as Fe,bn as Ie,bt as Le,cn as Re,ct as ze,dn as Be,dt as Ve,fn as He,ft as Ue,g as We,gn as Ge,gt as Ke,h as qe,hn as Je,ht as Ye,i as Xe,in as Ze,it as Qe,j as $e,jt as et,k as tt,kn as nt,ln as rt,lt as it,m as at,mn as ot,mt as st,nn as ct,on as lt,ot as R,p as ut,pn as dt,pt as ft,q as pt,qn as mt,r as ht,rn as gt,rt as _t,sn as z,st as B,t as V,tn as vt,tt as yt,un as bt,ut as xt,v as St,vn as Ct,w as wt,wn as Tt,wt as Et,x as Dt,xn as Ot,y as kt,yn as At,z as jt,zn as Mt,zt as Nt}from"./pixel-DKOtwIvA.js";(function(){let e=document.createElement(`link`).relList;if(e&&e.supports&&e.supports(`modulepreload`))return;for(let e of document.querySelectorAll(`link[rel="modulepreload"]`))n(e);new MutationObserver(e=>{for(let t of e)if(t.type===`childList`)for(let e of t.addedNodes)e.tagName===`LINK`&&e.rel===`modulepreload`&&n(e)}).observe(document,{childList:!0,subtree:!0});function t(e){let t={};return e.integrity&&(t.integrity=e.integrity),e.referrerPolicy&&(t.referrerPolicy=e.referrerPolicy),t.credentials=e.crossOrigin===`use-credentials`?`include`:e.crossOrigin===`anonymous`?`omit`:`same-origin`,t}function n(e){if(e.ep)return;e.ep=!0;let n=t(e);fetch(e.href,n)}})();var H=e(i(),1),Pt=n(),Ft={iceServers:[{urls:`stun:stun.l.google.com:19302`},{urls:`stun:stun.cloudflare.com:3478`}]},It=`modulepreload`,Lt=function(e,t){return new URL(e,t).href},Rt={},zt={},Bt=function(e){return e.pathname.endsWith(`.css`)},Vt=function(e,t,n){if(t in e)return e[t];let r=n();if(!r){e[t]=void 0;return}let i=r.then(()=>{e[t]=void 0},n=>{throw delete e[t],n});return e[t]=i,i},U=function(e,t,n){let r=Promise.resolve();if(t&&t.length>0){let e,i=document.querySelector(`meta[property=csp-nonce]`),a=i?.nonce||i?.getAttribute(`nonce`);function o(e){return Promise.all(e.map(e=>Promise.resolve(e).then(e=>({status:`fulfilled`,value:e}),e=>({status:`rejected`,reason:e}))))}function s(e){return import.meta.resolve?new URL(import.meta.resolve(e)):new URL(e,import.meta.url)}r=o(t.map(t=>{t=Lt(t,n);let r=s(t),i=Bt(r);return Vt(Rt,r.href,()=>{if(e===void 0){e={all:new Set,styles:new Set};let t=document.getElementsByTagName(`link`);for(let n=t.length-1;n>=0;n--){let r=t[n];e.all.add(r.href),r.rel===`stylesheet`&&e.styles.add(r.href)}}let t=i?e.styles:e.all,n=i?zt[r.href]:void 0;if(!n&&t.has(r.href))return;let o=document.createElement(`link`);if(o.rel=i?`stylesheet`:It,i||(o.as=`script`),o.crossOrigin=``,o.href=r.href,a&&o.setAttribute(`nonce`,a),n&&delete zt[r.href],n?.isConnected?n.replaceWith(o):document.head.appendChild(o),i)return new Promise((e,t)=>{let n=i=>{o.removeEventListener(`load`,n),o.removeEventListener(`error`,n),i.type===`error`?(zt[r.href]=o,t(Error(`Unable to preload CSS for ${r}`))):e(i)};o.addEventListener(`load`,n),o.addEventListener(`error`,n)})})}).filter(e=>e!==void 0))}function i(e){let t=new Event(`vite:preloadError`,{cancelable:!0});if(t.payload=e,window.dispatchEvent(t),!t.defaultPrevented)throw e}return r.then(t=>{for(let e of t||[])e.status===`rejected`&&i(e.reason);return e().catch(i)})},Ht=`23456789ABCDEFGHJKMNPQRSTUVWXYZ`,Ut=`ice-board-0x1ce-`,Wt=3e4,Gt=18e4,Kt=1e4,qt=6e3,Jt=`\0bye`,Yt=()=>Array.from(crypto.getRandomValues(new Uint8Array(6)),e=>Ht[e%31]).join(``);function Xt(e,t=!1){let n=e=>e.length===6&&[...e].every(e=>Ht.includes(e)),r=e.match(RegExp(`#room=([A-Za-z0-9]{6})`)),i=(r?r[1]:e).replace(/[\s-]/g,``).toUpperCase();if(n(i))return i;if(!t||/#(join|answer)=/.test(e))return null;for(let t of e.toUpperCase().match(/[A-Z0-9]+/g)??[])if(n(t))return t;return null}function Zt(e){return e===`peer-unavailable`?B(`방을 찾지 못했어요. 방 번호를 확인하거나 방장에게 새 방을 만들어 달라고 해 주세요`,`Room not found. Check the room code or ask the host to create a new room.`):e===`browser-incompatible`?B(`이 브라우저에서는 직접 연결을 쓸 수 없어요. 다른 브라우저로 열어 주세요`,`This browser doesn't support direct connections. Please open it in another browser.`):B(`연결 서버에 닿지 못했어요. 잠시 뒤 다시 하거나 아래 [코드로 연결]을 써 주세요`,`Couldn't reach the connection server. Try again later or use [Connect with codes] below.`)}var Qt=15e3,$t=new Set([`network`,`socket-error`,`socket-closed`,`disconnected`]);async function en(e){let{Peer:t}=await U(async()=>{let{Peer:e}=await import(`./bundler-BVrr8Hdq.js`);return{Peer:e}},__vite__mapDeps([0,1]),import.meta.url),n=e?new t(e,{config:Ft,debug:0}):new t({config:Ft,debug:0});try{await new Promise((e,t)=>{let r=setTimeout(()=>t({type:`timeout`}),Qt);n.once(`open`,()=>{clearTimeout(r),e()}),n.once(`error`,e=>{clearTimeout(r),t(e)})})}catch(e){throw n.destroy(),e}return n}var tn=class e{peer;code;room;state=`waiting`;onState=()=>{};problem=null;conn=null;lastPc=null;inbox=[];handler=null;opened=!1;token;timer;deadline;tries=0;grace;backoff=1e3;again;constructor(e,t,n=null){this.peer=e,this.code=t,this.room=n,this.token=n?Yt()+Yt():null,globalThis.__iceLinks?.push(this),e.on(`error`,e=>{if(this.opened)return;let t=e.type??``;$t.has(t)||t!==`webrtc`&&t!==`negotiation-failed`&&(this.problem=Zt(t),this.set(`failed`))}),e.on(`disconnected`,()=>this.rejoin()),e.on(`open`,()=>{this.backoff=1e3,this.room&&this.state===`unstable`&&!this.conn&&this.retry()}),addEventListener(`online`,this.wake),document.addEventListener(`visibilitychange`,this.wake),addEventListener(`pagehide`,this.farewell)}get done(){return this.state===`closed`||this.state===`failed`}rejoin(){this.done||this.peer.destroyed||(clearTimeout(this.again),this.again=setTimeout(()=>{this.peer.disconnected&&!this.peer.destroyed&&!this.done&&this.peer.reconnect()},this.backoff),this.backoff=Math.min(15e3,this.backoff*2))}wake=()=>{document.visibilityState===`hidden`||this.done||(this.peer.disconnected&&!this.peer.destroyed?(this.backoff=1e3,clearTimeout(this.again),this.peer.reconnect()):this.room&&this.state===`unstable`&&!this.conn&&this.retry())};farewell=()=>{this.conn?.open&&this.conn.send(Jt)};get pc(){return this.conn?.peerConnection??this.lastPc}static async host(){for(let t=0;;t++){let n=Yt();try{let t=new e(await en(Ut+n),n);return t.peer.on(`connection`,e=>t.incoming(e)),t}catch(e){if(e.type!==`unavailable-id`||t>=4)throw Error(Zt(e.type??``))}}}static async join(t){let n;try{n=await en()}catch(e){throw Error(Zt(e.type??``))}let r=new e(n,null,t);return r.use(r.dial()),r}dial(){return this.peer.connect(Ut+this.room,{reliable:!0,serialization:`raw`,metadata:{token:this.token}})}incoming(e){if(this.done)return void e.close();let t=e.metadata?.token;if(!this.opened)return this.conn?.close(),this.token=typeof t==`string`?t:null,this.use(e);if(!this.token||t!==this.token)return void e.close();let n=this.conn;this.conn=null,n?.close(),this.set(`unstable`),this.deadline===void 0&&(this.deadline=setTimeout(()=>{this.state===`unstable`&&this.set(`closed`)},Gt)),this.use(e)}retry(){if(!(this.done||!this.room||this.conn)){if(this.peer.disconnected)return this.wake();this.use(this.dial())}}use(e){this.conn=e;let t=()=>{e.peerConnection&&(this.lastPc=e.peerConnection)};t(),e.on(`iceStateChanged`,t);let n=this.opened;n||this.set(`connecting`),clearTimeout(this.timer),this.timer=setTimeout(()=>{this.conn!==e||e.open||(n?(this.conn=null,e.close(),this.redial()):this.code?this.backToWaiting(e):this.set(`failed`))},n?Kt:Wt),e.on(`open`,()=>{if(this.conn!==e)return;this.opened=!0,clearTimeout(this.timer),clearTimeout(this.deadline),this.deadline=void 0,this.tries=0,clearTimeout(this.grace),this.set(`open`);let t=e.peerConnection;t?.addEventListener(`connectionstatechange`,()=>{if(this.conn!==e)return;let n=t.connectionState;n===`failed`?this.lost(e):n===`disconnected`?(this.set(`unstable`),clearTimeout(this.grace),this.grace=setTimeout(()=>this.lost(e),qt)):n===`connected`&&(clearTimeout(this.grace),this.set(`open`))})}),e.on(`data`,t=>{if(this.conn!==e)return;if(t===Jt){this.conn=null,this.set(`closed`);return}let n=typeof t==`string`?ft(t):null;n&&(this.handler?this.handler(n):this.inbox.push(n))}),e.on(`close`,()=>{this.conn===e&&(this.opened?this.lost(e):this.code||this.set(`closed`))}),e.on(`error`,()=>{if(this.conn===e){if(this.opened)return this.lost(e);this.code?this.backToWaiting(e):this.set(`failed`)}})}lost(e){this.conn!==e||this.done||(this.conn=null,clearTimeout(this.grace),clearTimeout(this.timer),e.close(),this.set(`unstable`),this.deadline===void 0&&(this.deadline=setTimeout(()=>{this.state===`unstable`&&this.set(`closed`)},Gt)),this.redial())}redial(){this.room&&!this.done&&(clearTimeout(this.timer),this.timer=setTimeout(()=>this.retry(),this.tries++===0?0:2e3))}backToWaiting(e){clearTimeout(this.timer),e.close(),this.conn===e&&(this.conn=null),this.done||(this.state=`waiting`,this.onState(`waiting`))}set(e){this.state===e||this.done||(this.state=e,this.onState(e),this.done&&this.cleanup())}cleanup(){clearTimeout(this.timer),clearTimeout(this.deadline),clearTimeout(this.grace),clearTimeout(this.again),removeEventListener(`online`,this.wake),document.removeEventListener(`visibilitychange`,this.wake),removeEventListener(`pagehide`,this.farewell)}listen(e){if(this.handler=e,!e)return;let t=this.inbox;this.inbox=[],t.forEach(e)}send(e){this.conn?.open&&this.conn.send(JSON.stringify(e))}close(){let e=this.conn;this.conn=null,this.state=`closed`,this.cleanup(),e?.open&&e.send(Jt),setTimeout(()=>{e?.close(),this.peer.destroy()},e?.open?150:0)}},nn=(e,t,n)=>n?`${new URL(`.`,location.href).href}i/${n}.html#${e}=${t}`:`${location.href.split(`#`)[0]}#${e}=${t}`,rn=()=>location.hash.startsWith(`#join=`)?location.hash.slice(6):null,an=()=>location.hash.startsWith(`#answer=`)?location.hash.slice(8):null,on=()=>location.hash.startsWith(`#room=`)?Xt(location.hash):null;function sn(){(0,H.useEffect)(()=>{let e=null,t=!0,n=async()=>{try{let n=await navigator.wakeLock?.request(`screen`);t?e=n??null:n?.release()}catch{}},r=()=>document.visibilityState===`visible`&&void n();return n(),document.addEventListener(`visibilitychange`,r),()=>{t=!1,document.removeEventListener(`visibilitychange`,r),e?.release()}},[])}var W=a(),cn=`ice-board/reloaded`;function ln(){try{let e=Number(sessionStorage.getItem(cn))||0;if(Date.now()-e<1e4)return!1;sessionStorage.setItem(cn,String(Date.now()))}catch{return!1}return location.reload(),!0}function G(e){let t=null,n=()=>t??=e().catch(e=>{throw t=null,e}),r=(0,H.lazy)(()=>n().catch(e=>{if(ln())return new Promise(()=>{});throw e}));return Object.assign(r,{preload:()=>void n().catch(()=>{})})}function un(e){let t=window;t.requestIdleCallback?t.requestIdleCallback(e,{timeout:4e3}):setTimeout(e,1500)}var dn=class extends H.Component{state={failed:!1};static getDerivedStateFromError(){return{failed:!0}}render(){return this.state.failed?(0,W.jsxs)(`div`,{role:`alert`,style:{display:`flex`,flexDirection:`column`,alignItems:`center`,justifyContent:`center`,gap:`1em`,minHeight:`100dvh`,padding:`1em`,textAlign:`center`,color:F.text},children:[(0,W.jsx)(`p`,{style:{margin:0},children:B(`화면을 불러오지 못했어요. 연결을 확인하고 새로 고침해 주세요`,`Couldn't load this screen. Check your connection and refresh.`)}),(0,W.jsx)(L,{$tone:`ice`,onClick:()=>location.reload(),children:B(`새로 고침`,`Refresh`)})]}):this.props.children}},fn=e=>e===0?B(`선공`,`1st`):B(`후공`,`2nd`),pn=e=>{let t=Be(e);return t===`흑백 조커`?B(t,`Black joker`):t===`컬러 조커`?B(t,`Color joker`):t},mn=(e,t)=>(dt(e)?100+e:Ct(e)*20+Ge(e))-(dt(t)?100+t:Ct(t)*20+Ge(t)),hn=new Map;function gn(e=0){let t=hn.get(e);if(t)return t;let n=document.createElement(`canvas`);n.width=10,n.height=14;let r=n.getContext(`2d`);r.fillStyle=e===0?`#9fd4f5`:`#f5b0b8`,r.fillRect(0,0,10,14),r.fillStyle=e===0?`#1b3a63`:`#6a1f2c`,r.fillRect(1,1,8,12),r.fillStyle=e===0?`#bfe8ff`:`#ffd6dc`;for(let[e,t]of[[4,3],[5,3],[3,6],[6,6],[4,9],[5,9],[4,6],[5,6]])r.fillRect(e,t,1,1);let i=n.toDataURL();return hn.set(e,i),i}function _n({c:e,back:t=!1,small:n=!1}){return t||e===void 0?(0,W.jsx)(Sn,{"data-back":!0,"data-small":n,"aria-label":B(`뒷면`,`Card back`),children:(0,W.jsx)(`i`,{children:`❄`})}):dt(e)?(0,W.jsxs)(Sn,{"data-joker":e===53?`color`:`black`,"data-small":n,children:[(0,W.jsx)(`span`,{className:`corner`,children:`JK`}),(0,W.jsx)(`b`,{children:`❄`}),(0,W.jsx)(`span`,{className:`name`,children:e===53?`COLOR`:`JOKER`})]}):(0,W.jsxs)(Sn,{"data-red":ot(e),"data-small":n,children:[(0,W.jsxs)(`span`,{className:`corner`,children:[Pe[Ge(e)-1],(0,W.jsx)(`br`,{}),z[Ct(e)]]}),(0,W.jsx)(`b`,{children:z[Ct(e)]}),(0,W.jsxs)(`span`,{className:`corner end`,children:[Pe[Ge(e)-1],(0,W.jsx)(`br`,{}),z[Ct(e)]]})]})}function vn({game:e,playable:t,me:n,onMove:r}){let i=+(n===0),a=(0,H.useMemo)(()=>e.hands[n].slice().sort(mn),[e,n]),o=t&&e.turn===n&&e.dealt&&e.result===null,[s,c]=(0,H.useState)(null),[l,u,d]=Ce();(0,H.useEffect)(()=>{o||c(null)},[o]);let f=(0,H.useRef)(null);(0,H.useEffect)(()=>{!e.dealt&&t&&e.turn===n&&f.current!==e&&(f.current=e,r(gt+Math.floor(Math.random()*lt)))},[e,t,n,r]);let p=(0,H.useRef)(e.moves.length);(0,H.useEffect)(()=>{c(null);let t=p.current;if(p.current=e.moves.length,e.moves.length!==t+1)return d();let n=e.moves.at(-1);if(n===1e3||n>=2048)return;let r=He(n);rt(r)?u(B(`공격 +${e.attack}!`,`Attack +${e.attack}!`),e.attack>=5):Ge(r)===7?u(B(`${z[je(n)]}로 바꿈`,`Suit changed to ${z[je(n)]}`)):Re(r)&&e.result===null&&u(B(`한 번 더!`,`One more!`))},[e,u,d]);let m=`${e.hands[0].length===1}${e.hands[1].length===1}`;(0,H.useEffect)(()=>{e.dealt&&e.result===null&&m.includes(`true`)&&u(B(`원카드!`,`One card!`),!0)},[m]);let h=t=>{if(o&&bt(e,t)){if(Ge(t)===7)return c(t);r(t)}},g=e.dealt?At(e):void 0,_=e.suit;return(0,W.jsxs)(wn,{children:[(0,W.jsx)(`div`,{className:`stage`,children:(0,W.jsxs)(`div`,{className:`felt`,children:[(0,W.jsxs)(`div`,{className:`opp`,"aria-label":B(`상대 패 ${e.hands[i].length}장`,`Opponent hand: ${e.hands[i].length} cards`),children:[(0,W.jsx)(`div`,{className:`fan`,children:e.hands[i].slice(0,24).map((e,t)=>(0,W.jsx)(_n,{back:!0,small:!0},t))}),(0,W.jsxs)(`small`,{children:[fn(i),` ·`,` `,B(`${e.hands[i].length}장`,`${e.hands[i].length} cards`)]})]}),(0,W.jsxs)(`div`,{className:`mid`,children:[(0,W.jsxs)(`div`,{className:`deck`,"aria-label":B(`더미 ${e.deck.length}장`,`Deck: ${e.deck.length} cards`),children:[e.deck.length?(0,W.jsx)(`div`,{className:`stack`,style:{"--n":Math.min(8,Math.ceil(e.deck.length/6))},children:(0,W.jsx)(_n,{back:!0})}):(0,W.jsx)(`div`,{className:`empty`}),(0,W.jsx)(`small`,{children:B(`${e.deck.length}장`,`${e.deck.length} cards`)})]}),(0,W.jsxs)(`div`,{className:`pile`,"aria-label":B(`바닥 카드`,`Discard pile`),children:[e.pile.slice(-3,-1).map((e,t)=>(0,W.jsx)(`div`,{className:`under`,style:{transform:`rotate(${yn(e)}deg)`},children:(0,W.jsx)(_n,{c:e})},`${e}-${t}`)),g!==void 0&&(0,W.jsx)(xn,{style:{"--r":`${yn(g)/3}deg`},children:(0,W.jsx)(_n,{c:g})},e.moves.filter(e=>e<1e3).length)]}),(0,W.jsxs)(`div`,{className:`info`,children:[e.attack>0&&(0,W.jsxs)(Cn,{"data-tone":`red`,children:[B(`공격`,`Attack`),` +`,e.attack]}),_!==null&&(0,W.jsx)(Cn,{"data-red":_===1||_===2,children:B(`${z[_]} 만`,`${z[_]} only`)}),e.free&&e.attack===0&&(0,W.jsx)(Cn,{children:B(`아무 카드나`,`Any card`)})]})]})]})}),(0,W.jsxs)(`div`,{className:`mine`,children:[(0,W.jsx)(`div`,{className:`hand`,"aria-label":B(`내 패`,`My hand`),children:a.map((t,n)=>{let r=o&&bt(e,t),i=n-(a.length-1)/2,s=Math.min(4,40/Math.max(1,a.length));return(0,W.jsx)(`button`,{className:`cardBtn`,style:{"--r":`${i*s}deg`,"--y":`${i*i*s/40}em`},"data-ok":r,disabled:!r,onClick:()=>h(t),"aria-label":pn(t),children:(0,W.jsx)(_n,{c:t})},`${t}-${n}`)})}),(0,W.jsxs)(`div`,{className:`act`,children:[(0,W.jsx)(L,{$tone:e.attack>0?`red`:void 0,disabled:!o,onClick:()=>r(Ze),children:e.attack>0?B(`공격 받기 +${e.attack}`,`Take attack +${e.attack}`):B(`카드 받기`,`Draw card`)}),(0,W.jsx)(`small`,{children:B(`내 패 ${a.length}장`,`My hand: ${a.length} cards`)})]})]}),s!==null&&(0,W.jsxs)(Tn,{role:`dialog`,"aria-label":B(`바꿀 무늬`,`Choose suit`),children:[(0,W.jsx)(`span`,{children:B(`바꿀 무늬`,`Choose suit`)}),z.map((e,t)=>(0,W.jsx)(L,{"data-red":t===1||t===2,onClick:()=>{c(null),r(s|t+1<<6)},children:e},e)),(0,W.jsx)(L,{onClick:()=>c(null),children:B(`취소`,`Cancel`)})]}),l]})}var yn=e=>e*37%17-8,bn=r`
  0% { transform: translateY(-60%) scale(1.3) rotate(-14deg); opacity: 0.2; }
  60% { transform: translateY(4%) scale(0.96) rotate(var(--r, 0deg)); opacity: 1; }
  100% { transform: rotate(var(--r, 0deg)); }
`,xn=t.div`
  position: relative;
  animation: ${bn} 0.28s steps(6) both;
  @media (prefers-reduced-motion: reduce) {
    animation: none;
  }
`,Sn=t.div`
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
`,Cn=t.span`
  padding: 0.2em 0.55em;
  font-size: 0.85em;
  color: ${F.text};
  background: ${F.panel};
  ${R(F.line)}
  &[data-tone='red'] {
    color: #ffd6dc;
    background: #5a1a2a;
  }
  &[data-red='true'] {
    color: #ff8a9a;
  }
`,wn=t.div`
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
    color: ${F.sub};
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
    border: 2px dashed ${F.line};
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
`,Tn=t.div`
  position: absolute;
  left: 50%;
  top: 45%;
  transform: translate(-50%, -50%);
  z-index: 10;
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 10px 12px;
  background: ${F.panel};
  ${R(F.accent,`#040a16`)}
  span {
    margin-right: 4px;
    color: ${F.ice};
  }
  button {
    padding: 0 0.6em;
    font-size: 1.2em;
  }
  button[data-red='true'] {
    color: #ff8a9a;
  }
`;function En(e){return t=>{if(t<e[0][0]||t>e[e.length-1][0])return-1;for(let n=1;n<e.length;n++){let[r,i]=e[n];if(t<=r){let[a,o]=e[n-1];return o+(i-o)*(t-a)/Math.max(1e-6,r-a)}}return-1}}function K(e,t,n,r){let i=Math.hypot(e[0],e[2])-t(Math.min(r,Math.max(n,e[1]))),a=Math.max(n-e[1],e[1]-r);return a>0?Math.hypot(Math.max(i,0),a):i}var Dn=(e,t,n)=>Math.hypot(e[0]-t[0],e[1]-t[1],e[2]-t[2])-n;function On(e,t,n){let r=[Math.abs(e[0]-t[0])-n[0],Math.abs(e[1]-t[1])-n[1],Math.abs(e[2]-t[2])-n[2]];return Math.hypot(Math.max(r[0],0),Math.max(r[1],0),Math.max(r[2],0))+Math.min(Math.max(r[0],r[1],r[2]),0)}function kn(e,t,n){let r=1/0,i=!1;for(let a=0,o=n.length-1;a<n.length;o=a++){let[s,c]=n[a],[l,u]=n[o],d=s-l,f=c-u,p=Math.min(1,Math.max(0,((e-l)*d+(t-u)*f)/(d*d+f*f)));r=Math.min(r,Math.hypot(e-l-d*p,t-u-f*p)),c>t!=u>t&&e<(l-s)*(t-c)/(u-c)+s&&(i=!i)}return i?-r:r}var An=[[0,.44],[.07,.44],[.09,.39],[.12,.36],[.15,.38],[.19,.31]],jn=En([[0,.37],[.06,.37],[.08,.32],[.11,.3],[.14,.32],[.18,.25],[.5,.12],[.53,.21],[.58,.21],[.61,.1],[.66,.1]]),Mn=En([...An,[.24,.28],[.82,.24],[.86,.32],[1.12,.32]]),Nn=En([...An,[.26,.28],[.3,.27]]),Pn=En([...An,[.24,.26],[.74,.14],[.79,.23],[.83,.23],[.87,.13],[.9,.13]]),Fn=En([...An,[.24,.27],[.9,.15],[.94,.25],[.98,.25],[1.02,.16],[1.1,.19],[1.32,.31]]),In=En([...An,[.24,.27],[.92,.15],[.96,.26],[1,.26],[1.04,.17],[1.14,.21],[1.34,.28],[1.4,.27],[1.43,.17]]),Ln=[[.28,.3],[.31,.55],[.31,.8],[.25,.98],[.16,1.12],[.15,1.35],[.05,1.22],[-.02,1.2],[-.14,1.14],[-.3,1],[-.42,.88],[-.47,.8],[-.45,.74],[-.36,.73],[-.41,.68],[-.32,.63],[-.16,.67],[-.06,.6],[-.12,.5],[-.25,.3]],Rn={p:{h:.98,sdf:e=>Math.min(K(e,jn,0,.66),Dn(e,[0,.8,0],.17))},r:{h:1.12,sdf(e){let t=K(e,Mn,0,1.12);return t=Math.max(t,-K(e,()=>.22,1.04,1.3)),e[1]>.98&&(t=Math.max(t,-Math.min(On(e,[0,1.15,0],[.07,.17,.5]),On(e,[0,1.15,0],[.5,.17,.07])))),t}},n:{h:1.36,sdf(e){let t=Math.min(1,Math.max(0,(e[0]+.45)/.7)),n=.035*Math.exp(-((e[0]+.1)**2+(e[1]-.86)**2)/.012),r=.075+.07*t+n;e[1]>1.2&&(r*=.55);let i=Math.max(kn(e[0],e[1],Ln),Math.abs(e[2])-r)-.03;return Math.min(K(e,Nn,0,.3),i)},mark(e){if(Math.abs(e[2])>.04&&Math.hypot(e[0]+.42,e[1]-.83)<.026)return!0;if(e[0]>.12&&e[1]>.5&&e[1]<1.1&&kn(e[0],e[1],Ln)>-.06){let t=(e[1]-e[0]*.5)*8;return t-Math.floor(t)<.22}return!1}},b:{h:1.4,sdf(e){let t=K(e,e=>.19*Math.max(0,Math.sin(Math.PI*(e-.88)/.46))**.75,.88,1.32);return Math.min(K(e,Pn,0,.9),t,Dn(e,[0,1.36,0],.07))},mark:e=>e[2]>.04&&e[1]>.98&&e[1]<1.22&&Math.abs(e[0]*.9+(e[1]-1.1))<.05},q:{h:1.52,sdf(e){let t=K(e,Fn,0,1.32);if(e[1]>1.18){let n=Math.atan2(e[2],e[0])+Math.PI/6;Math.abs((n/(Math.PI/3)%1+1)%1-.5)*2>1-(e[1]-1.18)/.15&&(t=Math.max(t,.02))}for(let n=0;n<6;n++){let r=n*Math.PI/3-Math.PI/6;t=Math.min(t,Dn(e,[Math.cos(r)*.28,1.36,Math.sin(r)*.28],.065))}return Math.min(t,Dn(e,[0,1.28,0],.17),Dn(e,[0,1.47,0],.07))}},k:{h:1.72,sdf(e){let t=Math.min(K(e,In,0,1.43),Dn(e,[0,1.42,0],.13)),n=Math.min(On(e,[0,1.6,0],[.07,.13,.06]),On(e,[0,1.63,0],[.16,.055,.06]));return Math.min(t,n)}}},zn=28*Math.PI/180,Bn=Math.sin(zn),Vn=Math.cos(zn),q=[0,-Bn,-Vn],Hn=(()=>{let e=[-.55,.75,.45],t=Math.hypot(...e);return e.map(e=>e/t)})(),Un=(()=>{let e=[Hn[0]-q[0],Hn[1]-q[1],Hn[2]-q[2]],t=Math.hypot(...e);return e.map(e=>e/t)})(),Wn=[0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5].map(e=>(e+.5)/16),Gn={w:[`#2b4e6c`,`#4f7898`,`#7499b8`,`#9cbdd6`,`#c4dcee`,`#e6f2fb`,`#ffffff`,`#ffffff`],b:[`#02050b`,`#060e1b`,`#0c1a2f`,`#142946`,`#1d3b63`,`#2a5585`,`#3d77b3`,`#9fe6ff`]};function Kn(e,t,n,r){let i=[t,n*Vn+2*Bn,-n*Bn+2*Vn],a=0;for(let t=0;t<90;t++){let t=[i[0]+q[0]*a,i[1]+q[1]*a,i[2]+q[2]*a];if(t[1]<-.02||a>4+r)return null;let n=e(t);if(n<.0015)return t;a+=Math.max(n*.8,.003)}return null}function qn(e,t){let n=.004,r=[e([t[0]+n,t[1],t[2]])-e([t[0]-n,t[1],t[2]]),e([t[0],t[1]+n,t[2]])-e([t[0],t[1]-n,t[2]]),e([t[0],t[1],t[2]+n])-e([t[0],t[1],t[2]-n])],i=Math.hypot(...r)||1;return[r[0]/i,r[1]/i,r[2]/i]}var Jn=new Map;function Yn(e,t,n){let r=`${e}${t}${n}`,i=Jn.get(r);if(i)return i;let a=Rn[t],o=(n-2)/.92,s=Math.ceil((a.h*Vn+.9*Bn)*o)+3,c=document.createElement(`canvas`);c.width=n,c.height=s;let l=c.getContext(`2d`),u=l.createImageData(n,s),d=Gn[e].map(e=>[1,3,5].map(t=>parseInt(e.slice(t,t+2),16))),f=new Int8Array(n*s),p=new Float32Array(n*s).fill(1/0);for(let t=0;t<s;t++)for(let r=0;r<n;r++){let i=(r+.5-n/2)/o,c=(s-1.5-t)/o-.44*Bn,l=Kn(a.sdf,i,c,a.h);if(!l)continue;let u=t*n+r;if(p[u]=l[0]*q[0]+l[1]*q[1]+l[2]*q[2],a.mark?.(l)){f[u]=-1;continue}let d=qn(a.sdf,l),m=Math.max(0,d[0]*Hn[0]+d[1]*Hn[1]+d[2]*Hn[2]),h=Math.max(0,d[0]*Un[0]+d[1]*Un[1]+d[2]*Un[2])**28,g=(1-Math.abs(d[0]*q[0]+d[1]*q[1]+d[2]*q[2]))**3,_=.75+.25*Math.min(1,l[1]/.18),v=(.1+.9*m)*_+(e===`b`?g*.35:g*.08),y=Math.min(5.999,Math.max(0,v*5.6)),b=1+Math.floor(y),x=y-Math.floor(y);(Math.abs(x-.5)<.22&&x>Wn[t%4*4+r%4]&&b<6||x>=.72&&b<6)&&b++,h>.55&&(b=7),f[u]=b}let m=(e,t)=>e<0||t<0||e>=n||t>=s?0:f[t*n+e];for(let e=0;e<s;e++)for(let t=0;t<n;t++){let r=e*n+t,i=f[r];if(i===0)continue;let a=!m(t-1,e)||!m(t+1,e)||!m(t,e-1)||!m(t,e+1),o=!1;for(let[i,a]of[[1,0],[0,1]]){let c=(e+a)*n+t+i;t+i<n&&e+a<s&&f[c]!==0&&Math.abs(p[c]-p[r])>.09&&p[c]<p[r]&&(o=!0)}i===-1||a?i=0:o&&(i=Math.max(1,i-3));let c=r*4,l=d[i];u.data[c]=l[0],u.data[c+1]=l[1],u.data[c+2]=l[2],u.data[c+3]=255}return l.putImageData(u,0,0),Jn.set(r,c),c}var Xn=8;function Zn(e){let t=e?20:15,n=e?4:12,r={x:4,y:10,w:176,h:t*8+16};return{cw:20,ch:t,x0:r.x+Xn,y0:r.y+Xn,top:r,depth:n,w:r.w+8,h:10+r.h+n+14}}var Qn=(e,t,n)=>n?(7-e)*8+(7-t):e*8+t,$n=(e,t)=>{let n=e>>3,r=e&7;return t?{row:7-n,col:7-r}:{row:n,col:r}};function er(e,t,n,r){let i=Math.floor((t-e.x0)/e.cw),a=Math.floor((n-e.y0)/e.ch);return i<0||a<0||i>7||a>7?null:Qn(a,i,r)}var J=(e,t,n,r,i=1,a=1)=>{e.fillStyle=r,e.fillRect(Math.round(t),Math.round(n),i,a)},tr={a:[`.#.`,`#.#`,`###`,`#.#`,`#.#`],b:[`##.`,`#.#`,`##.`,`#.#`,`##.`],c:[`.##`,`#..`,`#..`,`#..`,`.##`],d:[`##.`,`#.#`,`#.#`,`#.#`,`##.`],e:[`###`,`#..`,`##.`,`#..`,`###`],f:[`###`,`#..`,`##.`,`#..`,`#..`],g:[`.##`,`#..`,`#.#`,`#.#`,`.##`],h:[`#.#`,`#.#`,`###`,`#.#`,`#.#`],1:[`.#.`,`##.`,`.#.`,`.#.`,`###`],2:[`##.`,`..#`,`.#.`,`#..`,`###`],3:[`##.`,`..#`,`.#.`,`..#`,`##.`],4:[`#.#`,`#.#`,`###`,`..#`,`..#`],5:[`###`,`#..`,`##.`,`..#`,`##.`],6:[`.##`,`#..`,`###`,`#.#`,`###`],7:[`###`,`..#`,`.#.`,`.#.`,`.#.`],8:[`###`,`#.#`,`###`,`#.#`,`###`]};function nr(e,t,n,r,i){tr[t]?.forEach((t,a)=>[...t].forEach((t,o)=>t===`#`&&J(e,n+o,r+a,i)))}var rr=`#e2f3fc`,ir=`#9ccbe7`;function ar(e,t,n=!0){let r=document.createElement(`canvas`);r.width=e.w,r.height=e.h;let i=r.getContext(`2d`),a=ut(64),{x:o,y:s,w:c,h:l}=e.top;for(let t=0;t<4;t++)i.globalAlpha=.18+t*.08,J(i,o+4+t*2,s+l+e.depth+3+t,`#020810`,c-8-t*4,4-t);i.globalAlpha=1;for(let t=0;t<e.depth;t++)J(i,o,s+l+t,V.face[Math.min(V.face.length-1,Math.floor(t/e.depth*V.face.length))],c,1);for(let t=0;t<c;t+=3+Math.floor(a()*5))J(i,o+t,s+l+1+Math.floor(a()*3),`rgba(255,255,255,0.18)`,1,2+Math.floor(a()*Math.max(1,e.depth-3)));J(i,o,s+l,`#c4e4f6`,c,1);for(let t=3;t<c-3;t+=4+Math.floor(a()*7)){let n=2+Math.floor(a()*6);for(let r=0;r<n;r++)J(i,o+t,s+l+e.depth+r,r<n-1?V.icicleDark:V.icicle,r<n-2?2:1,1)}J(i,o,s,V.ice2,c,l);for(let e=0;e<c*l/10;e++){let e=a();J(i,o+Math.floor(a()*c),s+Math.floor(a()*l),e<.5?V.ice0:V.ice3)}J(i,o,s,`#ffffff`,c,1),J(i,o,s,`#ffffff`,1,l),J(i,o+c-1,s,V.ice3,1,l);for(let t=0;t<8;t++)for(let n=0;n<8;n++){let r=(t+n)%2==0,o=e.x0+n*e.cw,s=e.y0+t*e.ch;J(i,o,s,r?rr:ir,e.cw,e.ch);for(let t=0;t<6;t++)J(i,o+Math.floor(a()*e.cw),s+Math.floor(a()*e.ch),r?`#f4fbff`:`#b4d9ef`);J(i,o,s+e.ch-1,r?`#cbe5f4`:`#89bcdb`,e.cw,1)}J(i,e.x0-1,e.y0-1,V.groove,e.cw*8+2,1),J(i,e.x0-1,e.y0+e.ch*8,V.grooveLight,e.cw*8+2,1),J(i,e.x0-1,e.y0-1,V.groove,1,e.ch*8+2),J(i,e.x0+e.cw*8,e.y0-1,V.grooveLight,1,e.ch*8+2);for(let r=0;r<8&&n;r++){let n=`abcdefgh`[t?7-r:r],a=String(t?r+1:8-r);nr(i,n,e.x0+r*e.cw+e.cw/2-1,e.y0+e.ch*8+2,V.groove),nr(i,a,o+2,e.y0+r*e.ch+Math.floor(e.ch/2)-2,V.groove)}let u=(e,t,n)=>{J(i,e,t,V.snow,n,2),J(i,e+1,t-1,V.snow,n-2,1),J(i,e,t+2,V.snowShade,n,1)};return u(o-1,s-1,9),u(o+c-8,s-1,9),r}function or(e,t,n,r,i,a,o=0,s=`all`,c=!0,l=.45){let u=Yn(t,n,Math.max(8,Math.round(19*a))),d=u.width,f=u.height,p=Math.round(r-d/2),m=Math.round(i),h=m-f+1-Math.round(o);if(s!==`piece`){c&&(e.save(),e.globalAlpha=.11*Math.max(.3,1-o/(14*a)),e.translate(p,m+1+Math.round(o*.6)),e.scale(1,-.45),e.drawImage(u,0,-f),e.restore());let t=Math.max(.55,1-o/(26*a)),n=d*.44*t,i=Math.max(1,n*l);at(e,r+d*.08,m-i*.15,n,i,Math.max(.12,.32-o/(28*a)))}return s!==`under`&&e.drawImage(u,p,h),{left:p,top:h,w:d,h:f,sprite:u}}var sr=new Map,cr=(e,t)=>{let n=e+t,r=sr.get(n);return r||sr.set(n,r=Yn(e,t,18).toDataURL()),r},lr=e=>cr(e,`k`),ur=(e,t)=>cr(e,t);function dr(){let e={x:6,y:12,w:232,h:248};return{cw:25,ch:24,x0:e.x+16,y0:e.y+16,top:e,depth:4,w:244,h:278}}var fr=(e,t,n)=>({x:e.x0+n*e.cw,y:e.y0+t*e.ch});function pr(e,t,n){let r=(e,t)=>fr(n,e,t);for(let t=0;t<10;t++){let n=r(t,0),i=r(t,8);e(n.x,n.y,i.x,i.y)}for(let t=0;t<9;t++){let n=r(0,t),i=r(9,t);e(n.x,n.y,i.x,i.y)}for(let[t,n]of[[0,2],[7,9]]){let i=r(t,3),a=r(n,5);e(i.x,i.y,a.x,a.y);let o=r(t,5),s=r(n,3);e(o.x,o.y,s.x,s.y)}let i=[[2,1],[2,7],[7,1],[7,7]];for(let e of[0,2,4,6,8])i.push([3,e],[6,e]);for(let[e,n]of i)for(let i of[-1,1])for(let a of[-1,1]){if(n===0&&i<0||n===8&&i>0)continue;let o=r(e,n);t(o.x,o.y,i,a)}}function mr(e,t){let n=ht(e,!1);if(!t)return n;let r=n.getContext(`2d`),i=(e,t,n,i=1,a=1)=>{r.fillStyle=n,r.fillRect(Math.round(e),Math.round(t),i,a)};return pr((e,t,n,r)=>{let a=Math.max(Math.abs(n-e),Math.abs(r-t));for(let o=0;o<=a;o++){let s=e+(n-e)*o/a,c=t+(r-t)*o/a;t===r&&i(s,c+1,V.grooveLight),i(s,c,V.groove)}},(e,t,n,r)=>{i(e+n*3,t+r*3,V.groove,1,1),i(e+n*3,t+r*4,V.groove,1,1),i(e+n*4,t+r*3,V.groove,1,1)},e),n}var hr={k:25,r:22,c:22,h:22,e:22,a:19,p:19},gr={k:21,r:19,c:19,h:19,e:19,a:17,p:17},_r={c:{k:`楚`,a:`士`,e:`象`,h:`馬`,r:`車`,c:`包`,p:`卒`},h:{k:`漢`,a:`士`,e:`象`,h:`馬`,r:`車`,c:`包`,p:`兵`}},vr=[`#22446a`,`#36608a`,`#5582ad`,`#79a6cb`,`#9fc6e2`,`#c4def0`,`#e2f0fa`,`#f7fcff`],yr=`#142b45`,br={c:{text:`#1452a6`,band:`#4f8fd6`,bandDark:`#2d64a8`},h:{text:`#c0202f`,band:`#e0606e`,bandDark:`#a83442`}},xr=(()=>{let e=[-.5,.72,.3],t=Math.hypot(e[0],e[1],e[2]);return e.map(e=>e/t)})(),Sr=[0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5],Cr=!1,wr=()=>Cr;function Tr(e){Cr||typeof document>`u`||document.fonts?.load(`12px Galmuri11`,`楚漢車包馬象士卒兵`).then(()=>{Cr=!0,kr.clear(),e()}).catch(()=>{})}var Er=new Map;function Dr(e,t){let n=`${e}${t}${Cr}`,r=Er.get(n);if(r)return r;let i=document.createElement(`canvas`);i.width=16,i.height=16;let a=i.getContext(`2d`);a.font=`12px Galmuri11`,a.textBaseline=`top`,a.fillStyle=t,a.fillText(e,2,2);let o=a.getImageData(0,0,16,16),s=16,c=-1,l=16,u=-1;for(let e=0;e<16;e++)for(let t=0;t<16;t++){let n=(e*16+t)*4+3;o.data[n]=o.data[n]>=110?255:0,o.data[n]&&(s=Math.min(s,t),c=Math.max(c,t),l=Math.min(l,e),u=Math.max(u,e))}a.putImageData(o,0,0);let d=document.createElement(`canvas`);return c<0?d.width=d.height=1:(d.width=c-s+1,d.height=u-l+1,d.getContext(`2d`).drawImage(i,-s,-l)),Er.set(n,d),d}function Or(e,t){let n=document.createElement(`canvas`);n.width=e.width,n.height=e.height;let r=n.getContext(`2d`);return r.drawImage(e,0,0),r.globalCompositeOperation=`source-in`,r.fillStyle=t,r.fillRect(0,0,n.width,n.height),n}var kr=new Map,Ar=(e,t)=>Math.max(gr[e],Math.round(hr[e]*t))|1;function jr(e,t){let n=Math.abs(e),r=Math.abs(t),i=(n+r)/1.58;return i>=n&&i>=r?{r:i,n:[Math.sign(e)*Math.SQRT1_2,Math.sign(t)*Math.SQRT1_2]}:n>=r?{r:n,n:[Math.sign(e),0]}:{r,n:[0,Math.sign(t)]}}function Mr(e,t,n){let r=Math.max(.76,Math.round(n*20)/20),i=`${e}${t}x${r}${Cr}`,a=kr.get(i);if(a)return a;let o=re(e),s=l(e),c=br[o],u=Math.round(t*r),d=Math.sqrt(1-r*r),f=Math.max(3,Math.round(t*.42*d)),p=u+f,m=document.createElement(`canvas`);m.width=t,m.height=p;let h=m.getContext(`2d`),g=h.createImageData(t,p),_=(e,n,r)=>{let i=(n*t+e)*4;g.data[i]=parseInt(r.slice(1,3),16),g.data[i+1]=parseInt(r.slice(3,5),16),g.data[i+2]=parseInt(r.slice(5,7),16),g.data[i+3]=255},v=(e,t,n)=>{let r=Math.max(0,Math.min(.999,n))*(vr.length-1),i=Math.floor(r),a=Sr[(t&3)*4+(e&3)]/16;return vr[Math.min(vr.length-1,i+ +(r-i>a))]},y=e=>.28+.72*Math.max(0,e[0]*xr[0]+e[1]*xr[1]+e[2]*xr[2]),b=(e,n)=>jr((e+.5-t/2)/(t/2),(n+.5-u/2)/(u/2)),x=[];for(let e=0;e<t;e++){x[e]=-1;for(let t=u-1;t>=0;t--)if(b(e,t).r<=1){x[e]=t;break}}let S=(e,n)=>e>=0&&e<t&&n>=0&&n<u&&b(e,n).r<=1,C=(e,n)=>e>=0&&e<t&&x[e]>=0&&n>x[e]&&n<=x[e]+f&&n<p,w=(e,t)=>S(e,t)||C(e,t),T=2/(t/2),E=Math.round(f*.42);for(let e=0;e<p;e++)for(let n=0;n<t;n++){if(!w(n,e))continue;if(!w(n-1,e)||!w(n+1,e)||!w(n,e-1)||!w(n,e+1)){_(n,e,yr);continue}if(S(n,e)){let r=b(n,e);if(r.r>1-T){let t=[r.n[0]*.75,.66,r.n[1]*.75];_(n,e,v(n,e,y(t)+.05))}else{let r=(n+.5-t/2)/(t/2),i=(e+.5-u/2)/(u/2);_(n,e,v(n,e,y([0,1,0])-.03-.06*(r+i)))}continue}let r=(n+.5-t/2)/(t/2),i=Math.abs(r)<=.5800000000000001?[0,0,1]:[Math.sign(r)*Math.SQRT1_2,0,Math.SQRT1_2],a=(e-x[n])/f;if(e-x[n]===E){_(n,e,y(i)>.5?c.band:c.bandDark);continue}let o=e-x[n]===1?.16:0;_(n,e,v(n,e,y(i)*(1-.38*a)+o))}h.putImageData(g,0,0),h.fillStyle=`#ffffff`;let D=Math.round(t*.26),O=Math.round(u*.16);S(D,O)&&h.fillRect(D,O,Math.max(2,Math.round(t*.12)),1);let k=Dr(_r[o][s],c.text),ee=Math.round((t-k.width)/2),A=Math.round((u-k.height)/2);return h.drawImage(Or(k,vr[7]),ee+1,A+1),h.drawImage(k,ee,A),kr.set(i,m),m}function Nr(e,t,n,r,i,a,o=0,s=`all`,c=!0,u=1){let d=Ar(l(t),i),f=Mr(t,d,a),p=Math.round(n-d/2),m=Math.round(r+d*Math.max(.76,a)/2+1),h=m-f.height-Math.round(o);if(s!==`piece`&&u===1){c&&(e.save(),e.globalAlpha=.11*Math.max(.3,1-o/(12*i)),e.translate(p,m+Math.round(o*.6)),e.scale(1,-.5),e.drawImage(f,0,-f.height),e.restore());let t=Math.max(.55,1-o/(24*i)),r=d/2*.98*t;at(e,n+d*.08,m-d*a/2,r,Math.max(1,r*a),Math.max(.12,.32-o/(25*i)))}return s!==`under`&&(e.globalAlpha=u,e.drawImage(f,p,h),e.globalAlpha=1),{left:p,top:h,w:d,h:f.height,sprite:f}}var Pr=new Map;function Fr(e){let t=e+Cr,n=Pr.get(t);return n||(n=Mr(e,Ar(l(e),.85),.9).toDataURL(),Cr&&Pr.set(t,n)),n}var Ir=G(()=>U(()=>import(`./Board-BGQ1Olgu.js`),__vite__mapDeps([2,1,3,4,5,6]),import.meta.url)),Lr=G(()=>U(()=>import(`./BattleBoard-DJDCVu08.js`),__vite__mapDeps([7,1,3,4,5,6]),import.meta.url)),Rr=G(()=>U(()=>import(`./ChessBoard-CSdmOaII.js`),__vite__mapDeps([8,1,3,4,6,5]),import.meta.url)),zr=G(()=>U(()=>import(`./JanggiBoard-BSmC-EKj.js`),__vite__mapDeps([9,1,3,4,6,5]),import.meta.url)),Br=G(()=>U(()=>import(`./OthelloBoard-DjbcNBh1.js`),__vite__mapDeps([10,1,3,4,6,5]),import.meta.url)),Vr=G(()=>U(()=>import(`./BaseballBoard-qv7Od5hX.js`),__vite__mapDeps([11,1,3,4,6]),import.meta.url)),Hr=()=>[Ir,Lr,Rr,zr,Br,Vr].forEach(e=>e.preload()),Ur={omok:`Gomoku`,othello:`Othello`,chess:`Chess`,janggi:`Janggi`,onecard:`One Card`,battle:`Battleship`,baseball:`Baseball`},Y=e=>e===`tetris`?B(`테트리스`,`Tetris`):B(st[e].name,Ur[e]),Wr={흑:`Black`,백:`White`,초:`Cho`,한:`Han`,선공:`1st`,후공:`2nd`,홈:`Home`,원정:`Away`},X=(e,t)=>{let n=st[e].sides[t];return B(n,Wr[n]??n)},Gr=[`omok`,`othello`,`chess`,`janggi`,`onecard`,`battle`,`baseball`],Kr=[...Gr,`tetris`],qr={easy:`쉬움`,normal:`보통`,hard:`어려움`},Jr={easy:`Easy`,normal:`Normal`,hard:`Hard`},Yr=e=>B(qr[e],Jr[e]),Xr=(e,t)=>e>t?e-t:void 0,Zr={p:1,n:3,b:3,r:5,q:9,k:0},Qr=e=>qe(e===0?`black`:`white`),$r=e=>{let t=le(e,`black`),n=le(e,`white`);return B(`흑 ${t} : 백 ${n}`,`Black ${t} : White ${n}`)},ei={omok:{icon:Qr,Board:({game:e,playable:t,flat:n,onMove:r})=>(0,W.jsx)(Ir,{game:e,playable:t,onPlace:r,flat:n}),views3d:!0,hotSeat:!0,note:()=>``,reason:e=>e.result===`draw`?B(`판이 가득 찼어요`,`Board is full`):B(`다섯 줄 완성`,`Five in a row`),cpuDelay:()=>380+Math.random()*320},othello:{icon:Qr,Board:({game:e,playable:t,flat:n,onMove:r})=>(0,W.jsx)(Br,{game:e,playable:t,onMove:r,flat:n}),views3d:!0,hotSeat:!0,note:e=>` · ${$r(e)}`,reason:e=>$r(e),cpuDelay:()=>300},chess:{icon:e=>lr(e===0?`w`:`b`),Board:({game:e,playable:t,me:n,hotSeat:r,flat:i,onMove:a})=>(0,W.jsx)(Rr,{game:e,playable:t,me:r?e.turn:n===0?`w`:`b`,onMove:a,flat:i,flip:!r&&n===1}),views3d:!0,hotSeat:!0,note:e=>!e.result&&xe(e)?B(` · 체크!`,` · Check!`):``,reason:e=>xt(e.reason??``),took:(e,t)=>{let n=ve(e),r=t===0?n.b:n.w,i=t===0?n.w:n.b,a=e=>e.reduce((e,t)=>e+Zr[t],0);return{took:r.map(e=>ur(t===0?`b`:`w`,e)),lead:Xr(a(r),a(i))}},cpuDelay:()=>300},janggi:{icon:e=>Fr(e===0?`K`:`k`),Board:({game:e,playable:t,me:n,hotSeat:r,flat:i,onMove:a})=>(0,W.jsx)(zr,{game:e,playable:t,me:r?e.turn:n===0?`c`:`h`,onMove:a,flat:i,flip:!r&&n===1}),views3d:!0,hotSeat:!0,note:e=>{let t=e;return E(t)?B(` · 상차림`,` · Setup`):!t.result&&nt(t)?B(` · 장군!`,` · Check!`):``},reason:e=>{let t=e,n=xt(t.reason??``);return t.score?B(`${n} · 초 ${t.score[0]} : 한 ${t.score[1]}`,`${n} · Cho ${t.score[0]} : Han ${t.score[1]}`):n},took:(e,t)=>{let n=me(e),r=t===0?n.h:n.c,i=t===0?n.c:n.h,a=e=>e.reduce((e,t)=>e+Tt[t],0);return{took:r.map(e=>Fr(t===0?e:e.toUpperCase())),lead:Xr(a(r),a(i))}},cpuDelay:()=>300,extra:{label:`한수쉼`,move:Ie}},onecard:{icon:gn,Board:({game:e,playable:t,me:n,onMove:r})=>(0,W.jsx)(vn,{game:e,playable:t,me:n,onMove:r}),views3d:!1,hotSeat:!1,note:()=>``,reason:e=>xt(e.reason??``),cpuDelay:()=>450},battle:{icon:gn,Board:({game:e,playable:t,me:n,onMove:r})=>(0,W.jsx)(Lr,{game:e,playable:t,me:n,onMove:r}),views3d:!1,hotSeat:!1,note:e=>Oe(e)?B(` · 배 놓기`,` · Placing ships`):``,reason:()=>B(`배를 모두 가라앉혔어요`,`All ships sunk`),cpuDelay:()=>420},baseball:{icon:gn,Board:({game:e,playable:t,me:n,onMove:r})=>(0,W.jsx)(Vr,{game:e,playable:t,me:n,onMove:r}),views3d:!1,hotSeat:!1,note:e=>{let t=e;return t.result===null?B(` · ${t.inning+1}회 ${t.half===0?`초`:`말`} · ${t.outs}아웃`,` · ${t.half===0?`Top`:`Bot`} ${t.inning+1} · ${t.outs} out`):``},reason:e=>{let t=e;return B(`${xt(t.reason??``)} · 원정 ${t.runs[1]} : 홈 ${t.runs[0]}`,`${xt(t.reason??``)} · Away ${t.runs[1]} : Home ${t.runs[0]}`)},cpuDelay:e=>e.pending===null?2200+Math.random()*2800:550}},ti=[],ni=!1;function ri(e){e.key===`Escape`&&ti.length&&(e.preventDefault(),ti[ti.length-1].current())}function ii(e,t=!0){let n=(0,H.useRef)(e);n.current=e;let r=(0,H.useRef)(null);(0,H.useLayoutEffect)(()=>{t&&(r.current=document.activeElement)},[t]),(0,H.useEffect)(()=>{if(!t)return;ni||=(addEventListener(`keydown`,ri),!0),ti.push(n);let e=r.current;return()=>{let t=ti.lastIndexOf(n);t>=0&&ti.splice(t,1);let r=document.activeElement;e?.isConnected&&e!==document.body&&(!r||r===document.body)&&e.focus({preventScroll:!0})}},[t])}function ai(){let[e,t]=(0,H.useState)(null),n=(0,H.useRef)(null),r=(0,H.useCallback)((e,n=B(`확인`,`OK`),r=!1)=>new Promise(i=>t({text:e,ok:n,danger:r,done:i})),[]),i=n=>{e?.done(n),t(null)};return(0,H.useEffect)(()=>{e&&n.current?.focus()},[e]),ii(()=>{e?.done(!1),t(null)},!!e),[e?(0,W.jsx)(oi,{onClick:()=>i(!1),children:(0,W.jsxs)(`div`,{className:`card`,role:`alertdialog`,"aria-modal":`true`,"aria-label":e.text,onClick:e=>e.stopPropagation(),children:[(0,W.jsx)(`p`,{children:e.text}),(0,W.jsxs)(`div`,{className:`row`,children:[(0,W.jsx)(L,{onClick:()=>i(!1),children:B(`취소`,`Cancel`)}),(0,W.jsx)(L,{ref:n,$tone:e.danger?`red`:`ice`,onClick:()=>i(!0),children:e.ok})]})]})}):null,r]}var oi=t.div`
  ${_t}

  .card {
    display: flex;
    flex-direction: column;
    gap: 1em;
    min-width: min(18rem, 100%);
    padding: 1.3em 1.2em 1em;
    text-align: center;
    ${Qe}
  }
  p {
    margin: 0;
    font-size: 1.05em;
    color: ${F.text};
  }
  .row {
    display: flex;
    justify-content: center;
    gap: 0.6em;
    > * {
      flex: 1;
    }
  }
`,si=40,ci=30,li=new Map;function ui(){let e=document.createElement(`canvas`);e.width=si,e.height=ci;let t=e.getContext(`2d`);return t.imageSmoothingEnabled=!1,[e,t]}function di(e,t,n,r){if(e.fillStyle=`#0a1c33`,e.fillRect(t-1,n-1,15,21),e.fillStyle=r?`#eaf6fd`:`#1b3a63`,e.fillRect(t,n,13,19),e.fillStyle=r?`#c9e5f7`:`#2c5486`,e.fillRect(t,n+16,13,3),r){e.fillStyle=`#cf2f45`;for(let[r,i,a]of[[3,6,3],[7,6,3],[3,7,7],[4,8,5],[5,9,3],[6,10,1]])e.fillRect(t+r,n+i,a,1);e.fillRect(t+2,n+2,1,2)}else{e.fillStyle=`#bfe8ff`;for(let[r,i]of[[6,5],[4,8],[8,8],[6,8],[6,11]])e.fillRect(t+r,n+i,1,1)}}function fi(e,t){let n=`${e}${e===`janggi`?t:``}`,r=li.get(n);if(r)return r;let[i,a]=ui();if(e===`omok`)a.drawImage(Ne(`black`,17,.62),3,9),a.drawImage(Ne(`white`,17,.62),19,5);else if(e===`othello`){let e=Ne(`black`,13,.7),t=Ne(`white`,13,.7);a.drawImage(t,7,4),a.drawImage(e,20,4),a.drawImage(e,7,15),a.drawImage(t,20,15)}else if(e===`tetris`){let e=(e,t,n)=>{a.fillStyle=n[2],a.fillRect(e,t,6,6),a.fillStyle=n[0],a.fillRect(e,t,5,5),a.fillStyle=n[1],a.fillRect(e,t,5,1),a.fillRect(e,t,1,5)},t=[`#b08ef0`,`#e0d0ff`,`#6e4cb8`],n=[`#f0a86e`,`#ffdcc0`,`#b86a2e`],r=[`#5fd0f0`,`#bff0ff`,`#2a8ab8`],i=[`#6ee0a8`,`#c8ffe2`,`#2e9a6a`];for(let[n,r]of[[8,22],[14,22],[20,22],[14,16]])e(n,r,t);for(let[t,r]of[[26,22],[26,16],[26,10],[32,22]])e(t,r,n);for(let[t,n]of[[2,22],[2,16],[2,10],[2,4]])e(t,n,r);for(let[t,n]of[[14,4],[20,4],[8,10],[14,10]])e(t,n,i)}else if(e===`baseball`){let[e,t,n,r]=[3,27,36,4],i=Math.hypot(n-e,r-t),[o,s]=[(n-e)/i,(r-t)/i],c=e=>e<.05?2.4:e<.36?1.1:e<.66?1.1+(e-.36)/.3*1.5:e<.96?2.6+(e-.66)/.3*.5:3.1*Math.sqrt(Math.max(0,1-((e-.96)/.04)**2)),l=(n,r)=>{let a=n+.5-e,l=r+.5-t,u=(a*o+l*s)/i,d=a*-s+l*o;if(u<-.03||u>1)return null;let f=c(Math.max(0,u));return Math.abs(d)<=f?[u,d,f]:null};for(let e=0;e<30;e++)for(let t=0;t<40;t++){let n=l(t,e),r=!n&&[[1,0],[-1,0],[0,1],[0,-1]].some(([n,r])=>l(t+n,e+r));if(!n&&!r)continue;let o=`#0b2440`;if(n){let[e,t,r]=n,a=t<-r*.3;o=e<.05?a?`#6a7080`:`#2e3240`:e<.32?Math.floor(e*i)%3==0?`#16182a`:a?`#5a6074`:`#363a48`:a?e>.55?`#f6d8a8`:`#e2b882`:t>r*.4?`#8a5a30`:e>.55?`#d4a268`:`#c08c56`}a.fillStyle=o,a.fillRect(t,e,1,1)}a.fillStyle=`#fff4dc`,a.fillRect(27,10,1,1),a.fillRect(29,8,2,1),a.fillStyle=`#0b2440`,a.beginPath(),a.arc(31,22,6.5,0,Math.PI*2),a.fill(),a.fillStyle=`#f4fbff`,a.beginPath(),a.arc(31,22,5.5,0,Math.PI*2),a.fill(),a.fillStyle=`#c8dcec`,a.fillRect(33,24,2,2),a.fillRect(35,22,1,2),a.fillStyle=`#e04050`;for(let[e,t]of[[27,19],[28,21],[28,23],[27,25],[34,19],[33,21],[33,23],[34,25]])a.fillRect(e,t,1,1)}else if(e===`battle`){for(let e=0;e<4;e++)for(let t=0;t<6;t++)a.fillStyle=`#18406b`,a.fillRect(3+t*6,4+e*6,5,5);for(let e=1;e<5;e++)a.fillStyle=`#e8f4fc`,a.fillRect(3+e*6,10,5,5),a.fillStyle=`#9cc3df`,a.fillRect(3+e*6,14,5,1);a.fillStyle=`#c8323c`,a.fillRect(21,10,5,5),a.fillStyle=`#ffe0e4`,a.fillRect(23,12,1,1),a.fillStyle=`#ffffff`,a.fillRect(29,24,1,1)}else if(e===`chess`){let e=Yn(`b`,`q`,16),t=Yn(`w`,`k`,18);a.drawImage(e,22,ci-e.height-1),a.drawImage(t,4,ci-t.height)}else if(e===`janggi`){let e=Mr(`k`,17,.8),t=Mr(`K`,19,.8);a.drawImage(e,21,2),a.drawImage(t,2,ci-t.height)}else di(a,6,5,!1),di(a,20,8,!0);let o=i.toDataURL();return(e!==`janggi`||t)&&li.set(n,o),o}var pi={close:[`#.......#`,`##.....##`,`.##...##.`,`..##.##..`,`...###...`,`..##.##..`,`.##...##.`,`##.....##`,`#.......#`],cube:[`...###...`,`.##...##.`,`#.......#`,`###...###`,`#..###..#`,`#...#...#`,`#...#...#`,`.##.#.##.`,`...###...`],flat:[`#########`,`#...#...#`,`#...#...#`,`#...#...#`,`#########`,`#...#...#`,`#...#...#`,`#...#...#`,`#########`],chat:[`.#######.`,`#.......#`,`#.#.#.#.#`,`#.......#`,`.######.#`,`......#.#`,`.......##`,`........#`,`.........`],send:[`#........`,`###......`,`#.###....`,`#...###..`,`#.....###`,`#...###..`,`#.###....`,`###......`,`#........`]};function mi({name:e,size:t=`1.1em`}){let n=pi[e];return(0,W.jsx)(`svg`,{viewBox:`0 0 9 9`,width:t,height:t,shapeRendering:`crispEdges`,"aria-hidden":`true`,fill:`currentColor`,children:n.flatMap((e,t)=>[...e].map((e,n)=>e===`#`?(0,W.jsx)(`rect`,{x:n,y:t,width:1,height:1},`${n}-${t}`):null))})}function hi({icon:e,label:t,onClick:n,className:r,children:i,ref:a}){return(0,W.jsxs)(gi,{ref:a,className:r,onClick:n,"aria-label":t,title:t,children:[(0,W.jsx)(mi,{name:e}),i]})}var gi=t(L)`
  min-width: 2.6em;
  padding: 0 0.6em;
`,_i=new Map,vi=(e,t)=>{let n=_i.get(e+t);return n||_i.set(e+t,n=Yn(e,t,28).toDataURL()),n},yi=(e,t)=>({icons:()=>[vi(`w`,e),vi(`b`,e)],text:t}),bi=(e,t)=>({icons:()=>[Fr(e.toUpperCase()),Fr(e)],text:t}),xi=e=>{let t=Y(e);switch(e){case`omok`:return{title:t,items:[B(`흑이 먼저, 번갈아 한 수씩 교차점에 돌을 둬요.`,`Black goes first; players take turns placing a stone on an intersection.`),B(`가로·세로·대각선으로 내 돌 다섯 개를 잇달아 놓으면 이겨요.`,`Get five of your stones in a row — horizontally, vertically or diagonally — to win.`),B(`여섯 개 이상 이어져도 이겨요 (금수 없는 자유 규칙).`,`Six or more in a row also wins (free-style, no forbidden moves).`),B(`판이 다 차도 다섯이 없으면 비겨요.`,`If the board fills up with no five in a row, it is a draw.`)]};case`chess`:return{title:t,items:[B(`백이 먼저, 번갈아 기물 하나씩 움직여요.`,`White goes first; players take turns moving one piece.`),yi(`k`,B(`킹: 모든 방향으로 한 칸.`,`King: one square in any direction.`)),yi(`q`,B(`퀸: 가로·세로·대각선으로 막힘 없이 몇 칸이든.`,`Queen: any number of squares straight or diagonally, if unblocked.`)),yi(`r`,B(`룩: 가로·세로로 몇 칸이든.`,`Rook: any number of squares horizontally or vertically.`)),yi(`b`,B(`비숍: 대각선으로 몇 칸이든.`,`Bishop: any number of squares diagonally.`)),yi(`n`,B(`나이트: L자 (두 칸 + 옆 한 칸), 다른 말을 넘어가요.`,`Knight: an L-shape (two squares + one sideways); jumps over pieces.`)),yi(`p`,B(`폰: 앞으로 한 칸 (처음엔 두 칸까지), 잡을 때는 대각선 앞으로. 끝 줄에 닿으면 승진.`,`Pawn: one square forward (two on its first move), captures diagonally forward. Promotes on reaching the last rank.`)),B(`캐슬링·앙파상도 돼요.`,`Castling and en passant are allowed.`),B(`킹이 잡힐 상황 (체크)에서 피할 수 없으면 체크메이트로 져요.`,`If your king is in check and cannot escape, it is checkmate and you lose.`),B(`스테일메이트 · 50수 · 같은 판 세 번 · 기물 부족이면 비겨요.`,`Stalemate, the 50-move rule, threefold repetition or insufficient material is a draw.`)]};case`othello`:return{title:t,items:[B(`흑이 먼저, 번갈아 한 칸씩 돌을 둬요. 가운데 네 돌에서 시작해요.`,`Black goes first; players take turns placing one disc. The game starts with four discs in the center.`),B(`상대 돌을 내 돌 사이에 (가로·세로·대각선) 끼우게 두면, 끼인 돌이 모두 내 돌로 뒤집혀요.`,`Trap opponent discs between yours (in any line) and all trapped discs flip to your color.`),B(`뒤집을 수 있는 칸에만 둘 수 있어요 (판에 작은 점으로 보여요).`,`You may only play where you flip something (shown as small dots on the board).`),B(`둘 곳이 없으면 저절로 차례가 넘어가요.`,`If you have no legal move, your turn passes automatically.`),B(`둘 다 둘 곳이 없으면 끝, 돌이 많은 쪽이 이겨요. 귀퉁이를 잡으면 절대 뒤집히지 않아요.`,`When neither side can move, the game ends and the one with more discs wins. Corner discs can never be flipped.`)]};case`tetris`:return{title:t,items:[B(`떨어지는 블록을 돌리고 옮겨 가로줄을 꽉 채우면 그 줄이 사라져요. 블록이 위까지 쌓이면 끝.`,`Move and rotate falling blocks to fill rows; full rows clear. The game ends when blocks reach the top.`),B(`점수: 1·2·3·4줄 한 번에 100·300·500·800 × 레벨, 잇달아 지우면 보너스, 내리면 칸마다 1~2점.`,`Score: 1/2/3/4 lines = 100/300/500/800 × level, combo bonus, 1–2 points per cell dropped.`),B(`10줄마다 레벨이 오르고 더 빨리 떨어져요.`,`Every 10 lines the level rises and blocks fall faster.`),B(`보관: 지금 블록을 넣어 두고 꺼내 써요 (블록이 놓일 때까지 한 번). 오른쪽에 다음 블록 3개.`,`Hold: stash the current block and swap later (once per block). The next 3 blocks are shown on the right.`),B(`키보드: ←→ 이동, ↓ 천천히, Space 바로 떨어뜨리기, ↑·X 회전, Z 반대 회전, C·Shift 보관, P·Esc 멈춤.`,`Keyboard: ←→ move, ↓ soft drop, Space hard drop, ↑/X rotate, Z rotate back, C/Shift hold, P/Esc pause.`),B(`휴대폰: 판을 좌우로 밀어 이동, 톡 치면 회전, 아래로 빠르게 쓸면 바로 떨어뜨리기, 아래 단추로도 돼요.`,`Phone: swipe left/right to move, tap to rotate, flick down to hard drop, or use the buttons below.`)]};case`baseball`:return{title:t,items:[B(`투수와 타자의 승부만 하는 1회 야구예요 (수비·주루 없음). 홈이 먼저 던지고, 원정이 먼저 쳐요.`,`Pitcher vs batter only, one inning (no fielding or running). Home pitches first, Away bats first.`),B(`투수: 구종 (직구 · 커브 · 슬라이더)과 코스 (9×9 칸: 가운데 존 5×5 + 둘레 볼 두 겹)를 고르고, 좌우로 오가는 타이밍 막대를 가운데에서 멈춰 던져요. 잘 맞추면 빠르고 정확하게 (직구 최고 154km/h), 어긋날수록 느리고 노린 곳에서 빗나가요. 2분 안에 안 던지면 볼 하나 (피치 클락).`,`Pitcher: pick a pitch (Fastball · Curve · Slider) and a location (9×9: 5×5 zone + two rings of balls), then stop the timing bar in the middle. Good timing = faster and on target (fastball up to 154 km/h); the further off, the slower and wilder. No pitch within 2 minutes = a ball (pitch clock).`),B(`직구는 빠르고 곧게, 커브는 느리게 떠올랐다 떨어지고, 슬라이더는 늦게 옆으로 휘어요.`,`Fastballs are quick and straight, curves float then drop, sliders break sideways late.`),B(`타자: 배트를 위아래·좌우로 (존 밖까지) 옮겨 두고, 공이 존에 닿는 순간 스윙해요. 안 휘두르면 지켜봐요. 연습 스윙은 언제든. 노림을 고를 수 있어요: 당겨치기 (Q, 왼쪽·힘, 바깥쪽 공엔 손해) · 밀어치기 (E, 오른쪽·단타, 몸쪽 공엔 손해).`,`Batter: move the bat up/down/left/right (even outside the zone) and swing as the ball reaches the zone. Do nothing to take it. Practice swings anytime. Pick an approach: pull (Q, left and power, weak vs outside pitches) or opposite field (E, right and singles, weak vs inside pitches).`),B(`타이밍과 배트 자리가 잘 맞을수록 장타·홈런, 빗나가면 파울·아웃·헛스윙. 볼을 치면 잘 맞기 어려워요. 일찍 치거나 몸쪽 공은 당겨치기 (힘이 실림), 늦거나 바깥쪽 공은 밀어치기 (단타 쪽), 너무 당기거나 밀리면 파울.`,`Better timing and bat position means extra bases and homers; off means fouls, outs or whiffs. Swinging at balls is weaker. Early or inside = pull (more power), late or outside = opposite field (more singles), too far = foul.`),B(`안 친 공: 존 안은 스트라이크, 밖은 볼. 4볼 볼넷, 3스트라이크 삼진, 2스트라이크 뒤 파울은 그대로.`,`Taken pitches: in the zone is a strike, outside a ball. 4 balls walk, 3 strikes out, fouls with 2 strikes do nothing.`),B(`안타 종류만큼 주자가 진루해요. 3아웃이면 공수 교대, 한 공격 10점이면 그 공격은 끝 (콜드).`,`Runners advance by the hit. 3 outs switch sides; 10 runs in a half ends it (mercy rule).`),B(`1회 말에 홈이 앞서면 바로 끝 (끝내기). 같으면 3회까지 연장, 그래도 같으면 무승부.`,`Home wins as soon as it leads in the bottom (walk-off). Ties go to extras up to 3 innings, then a draw.`)]};case`battle`:return{title:t,items:[B(`10×10 바다에 배 다섯 척 (5·4·3·3·2칸)을 놓아요. [다시 섞기]로 마음에 드는 배치를 고른 뒤 확정해요.`,`Place five ships (5, 4, 3, 3, 2 cells) on a 10×10 sea. Use [Shuffle] until you like the layout, then confirm.`),B(`번갈아 상대 바다의 한 칸을 쏴요. 맞으면 붉은 얼음, 빗나가면 눈송이가 남아요.`,`Take turns firing at one cell of the enemy sea. A hit leaves red ice; a miss leaves a snowflake.`),B(`배의 모든 칸이 맞으면 가라앉아요 (격침). 배끼리는 서로 닿지 않게 놓여요.`,`A ship sinks when every cell is hit. Ships never touch each other.`),B(`상대 배를 먼저 모두 가라앉히면 이겨요.`,`Sink all enemy ships first to win.`),B(`온라인에서는 배치를 두 쪽이 같이 알아야 해서, 마음먹으면 상대 배치를 볼 수 있어요 (친구끼리 즐기는 용).`,`Online, both sides must share the layouts, so a determined player could peek at yours (meant for playing with friends).`)]};case`onecard`:return{title:t,items:[B(`카드 54장 (조커 2장 포함), 7장씩 나누고 한 장을 뒤집어 시작해요.`,`54 cards (2 jokers). Each player gets 7, and one card is turned up to start.`),B(`바닥 카드와 무늬나 숫자가 같은 카드를 내요. 조커는 언제나 낼 수 있어요.`,`Play a card matching the top card in suit or rank. Jokers can be played anytime.`),B(`낼 카드가 없거나 내기 싫으면 [카드 받기]로 한 장 받고 차례가 넘어가요.`,`If you can't or don't want to play, [Draw card] and your turn ends.`),B(`공격: 2 = +2, A = +3 (♠A = +5), 흑백 조커 = +5, 컬러 조커 = +7. 공격을 받으면 공격 카드로 맞받거나 쌓인 만큼 받아요.`,`Attacks: 2 = +2, A = +3 (♠A = +5), black joker = +5, color joker = +7. When attacked, counter with an attack card or draw the stacked total.`),B(`7: 무늬 바꾸기 · J·Q·K: 한 번 더 내기 · 조커 다음에는 아무 카드나.`,`7: change suit · J/Q/K: play again · after a joker, any card.`),B(`먼저 다 내면 이겨요. 20장을 넘게 들면 파산으로 져요.`,`Empty your hand first to win. Holding more than 20 cards means bust and you lose.`),B(`온라인에서는 섞은 순서를 두 쪽이 같이 알아야 해서, 마음먹으면 상대 패를 볼 수 있어요 (친구끼리 즐기는 용).`,`Online, both sides must share the shuffle order, so a determined player could peek at your hand (meant for playing with friends).`)]};case`janggi`:return{title:t,items:[B(`처음에 초 → 한 순서로 상차림 (마·상 자리)을 골라요. 그다음 초가 먼저 둬요.`,`First Cho, then Han picks a setup (Horse/Elephant positions). Then Cho moves first.`),bi(`k`,B(`궁 (楚·漢): 궁성 안에서 줄을 따라 한 칸 (궁성 대각선 포함).`,`General (楚·漢): one step along the lines inside the palace (palace diagonals included).`)),bi(`a`,B(`사 (士): 궁과 같이 궁성 안에서 한 칸.`,`Guard (士): one step inside the palace, like the General.`)),bi(`r`,B(`차 (車): 가로·세로로 막힘 없이 몇 칸이든, 궁성 안에서는 대각선 줄로도.`,`Chariot (車): any distance straight if unblocked; also along diagonals in the palace.`)),bi(`c`,B(`포 (包): 꼭 하나를 넘어서 움직여요. 포는 넘지도 잡지도 못해요.`,`Cannon (包): must jump exactly one piece to move. It cannot jump over or capture a Cannon.`)),bi(`h`,B(`마 (馬): 한 칸 곧게 + 한 칸 대각선. 가는 길 (멱)이 막히면 못 가요.`,`Horse (馬): one step straight + one diagonal. Blocked if the path is occupied.`)),bi(`e`,B(`상 (象): 한 칸 곧게 + 두 칸 대각선. 멱 두 곳 중 하나라도 막히면 못 가요.`,`Elephant (象): one step straight + two diagonal. Blocked if either point on the path is occupied.`)),bi(`p`,B(`졸·병 (卒·兵): 앞이나 옆으로 한 칸 (뒤로는 못 감), 상대 궁성 안에서는 대각선 앞으로도.`,`Soldier (卒·兵): one step forward or sideways (never back); also diagonally forward inside the enemy palace.`)),B(`장군을 피할 수 없으면 외통으로 져요. 장군이 아닐 때는 한수쉼을 할 수 있어요.`,`If you can't escape check, it's checkmate and you lose. When not in check, you may pass.`),B(`두 궁이 사이에 아무것도 없이 마주 보면 (빅장) 비겨요.`,`If the two Generals face each other with nothing between (bikjang), it is a draw.`),B(`같은 판 세 번 · 200수 · 둘 다 잇달아 쉼이면 남은 기물 점수로 가려요 (차 13 · 포 7 · 마 5 · 상 3 · 사 3 · 졸 2, 한은 덤 1.5).`,`Threefold repetition, 200 moves or both passing in a row is decided by remaining material (Chariot 13 · Cannon 7 · Horse 5 · Elephant 3 · Guard 3 · Soldier 2; Han gets +1.5).`)]}}};function Si({kind:e,onClose:t}){let n=(0,H.useRef)(null),r=(0,H.useRef)(t);r.current=t,(0,H.useEffect)(()=>n.current?.focus(),[]),ii(()=>r.current());let[,i]=(0,H.useState)(0);(0,H.useEffect)(()=>Tr(()=>i(e=>e+1)),[]);let a=xi(e);return(0,W.jsx)(Ci,{onClick:t,children:(0,W.jsxs)(`div`,{className:`card`,role:`dialog`,"aria-modal":`true`,"aria-label":B(`${a.title} 규칙`,`${a.title} rules`),onClick:e=>e.stopPropagation(),children:[(0,W.jsxs)(`header`,{children:[(0,W.jsx)(`h2`,{children:B(`${a.title} 규칙`,`${a.title} rules`)}),(0,W.jsx)(hi,{ref:n,icon:`close`,label:B(`닫기`,`Close`),onClick:t})]}),(0,W.jsx)(`ul`,{children:a.items.map(e=>typeof e==`string`?(0,W.jsx)(`li`,{children:e},e):(0,W.jsxs)(`li`,{className:`piece`,children:[(0,W.jsx)(`span`,{className:`icons`,children:e.icons().map((e,t)=>(0,W.jsx)(`img`,{src:e,alt:``},t))}),(0,W.jsx)(`span`,{children:e.text})]},e.text))})]})})}var Ci=t.div`
  ${_t}

  .card {
    display: flex;
    flex-direction: column;
    gap: 0.8em;
    width: min(30rem, 100%);
    max-height: 85vh;
    overflow-y: auto;
    padding: 1.1em 1.2em 1em;
    ${Qe}
  }
  h2 {
    margin: 0;
    font-size: 1.1em;
    color: ${F.ice};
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
    color: ${F.text};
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
`,wi=`ice-board/music`,Ti=`ice-board/musicVol`,Ei=e=>{try{return localStorage.getItem(e)}catch{return null}},Di=(e,t)=>{try{localStorage.setItem(e,t)}catch{}},Oi=()=>Ei(wi)===`1`,ki=()=>{let e=Number(Ei(Ti));return Number.isFinite(e)&&e>0&&e<=1?e:.5},Ai=1,ji=[[38,[62,66,69,73]],[35,[62,66,69,73]],[31,[59,62,66,69]],[33,[61,64,69,71]],[30,[61,64,66,69]],[35,[62,66,69,71]],[28,[62,66,67,71]],[33,[62,64,67,69]]],Mi=[69,71,73,74,76,78,79,81,83,85,86],Ni=e=>440*2**((e-69)/12),Pi=new class{ctx=null;master=null;wet=null;dry=null;timer;next=0;beat=0;melody=76;seed=1;volume=ki();on=!1;rnd(){return this.seed=this.seed*16807%0x7fffffff,this.seed/0x7fffffff}setup(){if(this.ctx)return this.ctx;let e=new(window.AudioContext??window.webkitAudioContext),t=e.createGain();t.gain.value=0;let n=e.createBiquadFilter();n.type=`lowpass`,n.frequency.value=5200;let r=e.createConvolver(),i=Math.floor(e.sampleRate*2.8),a=e.createBuffer(2,i,e.sampleRate);for(let e=0;e<2;e++){let t=a.getChannelData(e);for(let e=0;e<i;e++)t[e]=(Math.random()*2-1)*(1-e/i)**3}r.buffer=a;let o=e.createGain();return o.gain.value=.42,r.connect(o).connect(n),n.connect(t).connect(e.destination),this.ctx=e,this.master=t,this.wet=r,this.dry=n,document.addEventListener(`visibilitychange`,this.onVisible),e}onVisible=()=>{if(!this.ctx||!this.on)return;let e=this.ctx;document.visibilityState===`hidden`?e.suspend():e.resume()};note(e,t,n,r){let i=this.ctx,a=i.createGain();a.gain.setValueAtTime(1e-4,t),a.gain.exponentialRampToValueAtTime(r,t+.008),a.gain.exponentialRampToValueAtTime(r*.35,t+.25),a.gain.exponentialRampToValueAtTime(1e-4,t+n),a.connect(this.dry),a.connect(this.wet);let o=[[1,1,`sine`,n],[2,.28,`sine`,n*.7],[3,.08,`triangle`,n*.45],[6.02,.035,`sine`,.35]];for(let[n,r,s,c]of o){let o=i.createOscillator(),l=i.createGain();o.type=s,o.frequency.value=Ni(e)*n,l.gain.setValueAtTime(r,t),l.gain.exponentialRampToValueAtTime(1e-4,t+c),o.connect(l).connect(a),o.start(t),o.stop(t+c+.05)}}playBeat(e){let t=Math.floor(this.beat/3)%ji.length,n=this.beat%3,[r,i]=ji[t];if(n===0)this.note(r,e,3.2,.32),this.note(r+12,e,2.6,.12);else{let[t,r]=n===1?[i[0],i[1]]:[i[2],i[3]];this.note(t,e,1.8,.1),this.note(r,e+.015,1.8,.09)}if(n===0?this.rnd()<.85:this.rnd()<.35){let t=i.map(e=>e+12).filter(e=>e>=69&&e<=86),r;if(this.rnd()<.7&&t.length)t.sort((e,t)=>Math.abs(e-this.melody)-Math.abs(t-this.melody)),r=t[Math.floor(this.rnd()*Math.min(2,t.length))];else{let e=Mi.indexOf(Mi.reduce((e,t)=>Math.abs(t-this.melody)<Math.abs(e-this.melody)?t:e)),t=this.rnd()<.5?-1:1;r=Mi[Math.min(Mi.length-1,Math.max(0,e+t))]}this.melody=r,this.note(r,e+.02,n===0?3:2,.2),this.rnd()<.12&&this.note(r+12,e+Ai*.5,1.6,.06)}this.beat++}tick=()=>{let e=this.ctx;if(e)for(;this.next<e.currentTime+.6;)this.playBeat(this.next),this.next+=Ai};start(){this.on=!0;let e=this.setup();e.resume(),this.seed=1+Math.floor(Math.random()*1e5),this.next=e.currentTime+.15,this.beat=0,clearInterval(this.timer),this.timer=setInterval(this.tick,120),this.tick();let t=this.master.gain;t.cancelScheduledValues(e.currentTime),t.setValueAtTime(t.value,e.currentTime),t.linearRampToValueAtTime(this.volume*.55,e.currentTime+1.5)}stop(){this.on=!1;let e=this.ctx;if(!e)return;let t=this.master.gain;t.cancelScheduledValues(e.currentTime),t.setValueAtTime(t.value,e.currentTime),t.linearRampToValueAtTime(0,e.currentTime+.6),clearInterval(this.timer),setTimeout(()=>!this.on&&void e.suspend(),700)}setVolume(e){this.volume=e;let t=this.ctx;if(!t||!this.on)return;let n=this.master.gain;n.cancelScheduledValues(t.currentTime),n.setValueAtTime(n.value,t.currentTime),n.linearRampToValueAtTime(e*.55,t.currentTime+.2)}get running(){return this.ctx?.state===`running`}resume(){this.ctx?.resume()}};function Fi(e){Di(wi,e?`1`:`0`),e?Pi.start():Pi.stop()}function Ii(e){Di(Ti,String(e)),Pi.setVolume(e)}function Li(){if(!Oi()||typeof window>`u`)return;let e=[`pointerup`,`click`,`touchend`,`keydown`],t=()=>e.forEach(e=>removeEventListener(e,n)),n=()=>{if(!Oi())return t();Pi.on?Pi.resume():Pi.start(),setTimeout(()=>Pi.running&&t(),50)};e.forEach(e=>addEventListener(e,n))}function Ri({name:e,onName:t,onClose:n}){let[r,i]=(0,H.useState)(Ae),[a,o]=(0,H.useState)(Oi),[s,l]=(0,H.useState)(ki),u=typeof navigator<`u`&&`vibrate`in navigator,d=(0,H.useRef)(null),f=Ve(),p=(0,H.useRef)(n);return p.current=n,(0,H.useEffect)(()=>d.current?.focus(),[]),ii(()=>p.current()),(0,W.jsx)(zi,{onClick:n,children:(0,W.jsxs)(`div`,{className:`card`,role:`dialog`,"aria-modal":`true`,"aria-label":B(`설정`,`Settings`),onClick:e=>e.stopPropagation(),children:[(0,W.jsxs)(`header`,{children:[(0,W.jsx)(`h2`,{children:B(`설정`,`Settings`)}),(0,W.jsx)(hi,{icon:`close`,label:B(`닫기`,`Close`),onClick:n,ref:d})]}),(0,W.jsxs)(`div`,{className:`row`,children:[(0,W.jsx)(`span`,{children:B(`언어`,`Language`)}),(0,W.jsx)(`div`,{className:`seg`,role:`radiogroup`,"aria-label":`Language`,children:[[`ko`,`한국어`],[`en`,`English`]].map(([e,t])=>(0,W.jsx)(`button`,{role:`radio`,"aria-checked":f===e,onClick:()=>it(e),children:t},e))})]}),t&&(0,W.jsxs)(`label`,{className:`row`,children:[(0,W.jsx)(`span`,{children:B(`온라인 이름`,`Online name`)}),(0,W.jsx)(`input`,{value:e??``,maxLength:16,placeholder:B(`이름`,`Name`),onChange:e=>t(e.target.value)})]}),(0,W.jsxs)(`div`,{className:`row`,children:[(0,W.jsx)(`span`,{children:B(`배경 음악`,`Music`)}),(0,W.jsxs)(`button`,{className:`switch`,role:`switch`,"aria-checked":a,onClick:()=>{Fi(!a),o(!a)},children:[(0,W.jsx)(`i`,{className:`track`,"aria-hidden":`true`,children:(0,W.jsx)(`i`,{className:`knob`})}),a?B(`켜짐`,`On`):B(`꺼짐`,`Off`)]}),a&&(0,W.jsx)(`input`,{className:`vol`,type:`range`,min:.05,max:1,step:.05,value:s,"aria-label":B(`음악 크기`,`Music volume`),onChange:e=>{let t=Number(e.target.value);l(t),Ii(t)}})]}),(0,W.jsxs)(`div`,{className:`row`,children:[(0,W.jsx)(`span`,{children:B(`진동`,`Vibration`)}),u?(0,W.jsxs)(`button`,{className:`switch`,role:`switch`,"aria-checked":r,onClick:()=>{c(!r),i(!r)},children:[(0,W.jsx)(`i`,{className:`track`,"aria-hidden":`true`,children:(0,W.jsx)(`i`,{className:`knob`})}),r?B(`켜짐`,`On`):B(`꺼짐`,`Off`)]}):(0,W.jsx)(`small`,{children:B(`이 기기는 진동을 지원하지 않아요`,`This device doesn't support vibration`)})]})]})})}var zi=t.div`
  ${_t}

  .card {
    display: flex;
    flex-direction: column;
    gap: 1em;
    width: min(22rem, 100%);
    padding: 1.1em 1.2em 1em;
    ${Qe}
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
      color: ${F.sub};
      background: ${F.panelDeep};
      ${R(F.line)}
    }
    button[aria-checked='true'] {
      color: ${F.ice};
      ${R(F.accent)}
    }
  }
  h2 {
    margin: 0;
    font-size: 1.1em;
    color: ${F.ice};
  }
  .row {
    display: flex;
    align-items: center;
    gap: 0.8em;
    font-size: 0.9em;
    color: ${F.sub};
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
    color: ${F.text};
    background: ${F.panelDeep};
    ${R(F.line)}
  }
  /* 켜고 끄는 단추: 칸 안 네모가 오른쪽 (켜짐)·왼쪽 (꺼짐) */
  /* 음악 크기: 도트 막대 */
  .vol {
    flex: 1;
    min-width: 0;
    accent-color: ${F.accent};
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
    color: ${F.sub};
    background: none;
  }
  .track {
    position: relative;
    width: 2.8em;
    height: 1.4em;
    background: ${F.panelDeep};
    ${R(F.line)}
  }
  .knob {
    position: absolute;
    top: 0.2em;
    left: 0.2em;
    width: 1em;
    height: 1em;
    background: ${F.faint};
    transition: left 0.12s steps(3);
  }
  .switch[aria-checked='true'] {
    color: ${F.ice};
    .track {
      background: #15305a;
      ${R(F.accent)}
    }
    .knob {
      left: 1.6em;
      background: ${F.ice};
    }
  }
  small {
    color: ${F.faint};
  }
`;function Bi({name:e,onName:t,level:n,onLevel:r,side:i,onSide:a,kind:o,onKind:s,onPick:c,onResume:l}){let[u,d]=(0,H.useState)(!1),f=o===`tetris`?null:o,p=(0,H.useMemo)(oe,[]),m=(0,H.useRef)(null),h=(0,H.useRef)(!0);(0,H.useEffect)(()=>{(m.current?.querySelector(`[data-game="${o}"]`))?.scrollIntoView({inline:`center`,block:`nearest`,behavior:h.current?`instant`:`smooth`}),h.current=!1},[o]);let g=(e,t=!1)=>{let n=Kr[(Kr.indexOf(o)+e+Kr.length)%Kr.length];s(n),t&&requestAnimationFrame(()=>m.current?.querySelector(`[data-game="${n}"]`)?.focus())},[_,v]=(0,H.useState)(!1),[y,b]=(0,H.useState)(wr);(0,H.useEffect)(()=>Tr(()=>b(!0)),[]);let x=(0,H.useMemo)(()=>{let e=We();return e&&st[e.kind].winner(e.game)===null&&e.game.moves.length>0?e:null},[]),S=(0,H.useMemo)(()=>{let e=wt();return e&&!O(e)?e:null},[]),[C,w]=ai(),T=async e=>{let t=e===`ai`?x?.kind:e===`host`||e===`guest`?S?.kind:null;(!t||await w(B(`이어하던 ${Y(t)} 판은 사라져요. 새로 시작할까요?`,`Your unfinished ${Y(t)} game will be lost. Start a new one?`),B(`새로 시작`,`Start new`)))&&c(e)};return(0,W.jsxs)(Hi,{children:[(0,W.jsxs)(`header`,{children:[(0,W.jsx)(`h1`,{children:`ICE BOARD`}),(0,W.jsxs)(`div`,{className:`tools`,children:[(0,W.jsx)(L,{onClick:()=>d(!0),children:B(`규칙`,`Rules`)}),(0,W.jsx)(L,{onClick:()=>v(!0),children:B(`설정`,`Settings`)})]})]}),(x||S)&&(0,W.jsxs)(`section`,{className:`resume`,"aria-label":B(`이어하기`,`Continue`),children:[x&&(0,W.jsxs)(L,{$tone:`ice`,onClick:()=>l({t:`ai`,save:x}),children:[B(`이어하기`,`Continue`),` · `,Y(x.kind),` (`,B(`컴퓨터`,`CPU`),` `,Yr(x.level),`)`]}),S&&S.kind&&(0,W.jsxs)(L,{onClick:()=>l({t:`online`,session:S}),children:[B(`다시 연결`,`Reconnect`),` · `,Y(S.kind),` `,B(`온라인`,`online`),S.peerName?` (${S.peerName})`:``]})]}),(0,W.jsx)(`h2`,{className:`label`,children:B(`게임`,`Game`)}),(0,W.jsxs)(`div`,{className:`carousel`,children:[(0,W.jsx)(`button`,{className:`nav`,"aria-label":B(`이전 게임`,`Previous game`),onClick:()=>g(-1),children:`‹`}),(0,W.jsx)(`section`,{className:`games`,ref:m,role:`radiogroup`,"aria-label":B(`게임`,`Game`),onKeyDown:e=>{(e.key===`ArrowLeft`||e.key===`ArrowRight`)&&(e.preventDefault(),g(e.key===`ArrowLeft`?-1:1,!0))},children:Kr.map(e=>(0,W.jsxs)(`button`,{className:`game`,role:`radio`,"aria-checked":e===o,tabIndex:e===o?0:-1,"data-on":e===o,"data-game":e,onClick:()=>s(e),children:[(0,W.jsx)(`img`,{src:fi(e,y),alt:``}),(0,W.jsx)(`b`,{children:Y(e)})]},e))}),(0,W.jsx)(`button`,{className:`nav`,"aria-label":B(`다음 게임`,`Next game`),onClick:()=>g(1),children:`›`})]}),(0,W.jsx)(`div`,{className:`pager`,"aria-hidden":`true`,children:Kr.map(e=>(0,W.jsx)(`i`,{"data-on":e===o},e))}),f?(0,W.jsxs)(W.Fragment,{children:[(0,W.jsx)(`h2`,{className:`label`,children:B(`누구와 둘까요`,`Who to play with`)}),(0,W.jsxs)(`section`,{className:`modes`,"aria-label":B(`${Y(f)} 시작`,`Start ${Y(f)}`),children:[(0,W.jsxs)(`div`,{className:`cpu`,children:[(0,W.jsx)(L,{$tone:`ice`,onClick:()=>T(`ai`),children:B(`컴퓨터와 하기`,`Play vs computer`)}),(0,W.jsx)(Vi,{label:B(`난이도`,`Level`),value:n,options:Object.keys(qr).map(e=>[e,Yr(e)]),onPick:r}),(0,W.jsx)(Vi,{label:B(`내 쪽`,`My side`),value:i,options:[[0,f===`baseball`?B(`홈 (먼저 던짐)`,`Home (pitch first)`):st[f].sides[0]===`선공`?X(f,0):B(`${X(f,0)} (선공)`,`${X(f,0)} (1st)`)],[1,f===`baseball`?B(`원정 (먼저 침)`,`Away (bat first)`):X(f,1)],[`random`,B(`무작위`,`Random`)]],onPick:a})]}),(0,W.jsxs)(L,{disabled:!ei[f].hotSeat,onClick:()=>c(`local`),children:[B(`한 화면에서 둘이`,`2 players, one screen`),!ei[f].hotSeat&&(0,W.jsx)(`small`,{children:B(`(온라인에서만)`,`(online only)`)})]}),(0,W.jsxs)(`div`,{className:`online`,children:[(0,W.jsx)(L,{onClick:()=>T(`host`),children:B(`온라인 방 만들기`,`Create online room`)}),(0,W.jsx)(L,{onClick:()=>T(`guest`),children:B(`방 들어가기`,`Join room`)})]})]})]}):(0,W.jsxs)(W.Fragment,{children:[(0,W.jsx)(`h2`,{className:`label`,children:B(`혼자 하기`,`Solo`)}),(0,W.jsxs)(`section`,{className:`modes solo`,"aria-label":B(`테트리스 시작`,`Start Tetris`),children:[(0,W.jsx)(L,{$tone:`ice`,onClick:()=>c(`solo`),children:B(`테트리스 시작`,`Start Tetris`)}),(0,W.jsxs)(`p`,{className:`best`,children:[B(`최고 점수`,`Best score`),` `,(0,W.jsx)(`b`,{children:p.toLocaleString()})]})]})]}),(0,W.jsxs)(`footer`,{children:[`v`,`0.6.0`]}),u&&(0,W.jsx)(Si,{kind:o,onClose:()=>d(!1)}),_&&(0,W.jsx)(Ri,{name:e,onName:t,onClose:()=>v(!1)}),C]})}function Vi({label:e,value:t,options:n,onPick:r}){return(0,W.jsxs)(`div`,{className:`chips`,role:`radiogroup`,"aria-label":e,children:[(0,W.jsx)(`span`,{children:e}),n.map(([e,n])=>(0,W.jsx)(`button`,{role:`radio`,"aria-checked":t===e,"data-on":t===e,onClick:()=>r(e),children:n},String(e)))]})}var Hi=t.main`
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
      color: ${F.ice};
      /* 도트 글자 그림자: 아래로 두 칸 짙은 얼음색 (얼음 덩어리처럼) */
      text-shadow:
        0 3px 0 ${F.iceDeep},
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
    color: ${F.sub};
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
    color: ${F.sub};
    background: ${F.panelDeep};
    ${R(F.line)}
    &:hover {
      color: ${F.ice};
      ${R(F.accent)}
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
      background: ${F.line};
    }
    i[data-on='true'] {
      background: ${F.ice};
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
    color: ${F.sub};
    ${Fe}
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
    color: ${F.text};
    ${R(F.accent)}
    img {
      opacity: 1;
    }
  }

  .solo .best {
    margin: 0;
    text-align: center;
    color: ${F.sub};
    b {
      color: ${F.ice};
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
    ${Fe}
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
      color: ${F.sub};
    }
    button {
      min-height: 44px;
      padding: 0 0.9em;
      border: 0;
      font: inherit;
      font-size: 0.9em;
      cursor: pointer;
      color: ${F.sub};
      background: ${F.panelDeep};
      ${R(F.line)}
    }
    /* 고른 것: 테두리·글자만 밝게 (시작 단추처럼 칠하지 않음) */
    button[data-on='true'] {
      color: ${F.ice};
      ${R(F.accent)}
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
    color: ${F.faint};
  }

  ${yt} {
    justify-content: flex-start;
    header h1 {
      font-size: 2.4em;
    }
    .game img {
      width: 60px;
      height: 45px;
    }
  }
`,Ui={p:100,n:320,b:330,r:500,q:900,k:0},Wi={p:[0,0,0,0,0,0,0,0,50,50,50,50,50,50,50,50,10,10,20,30,30,20,10,10,5,5,10,25,25,10,5,5,0,0,0,20,20,0,0,0,5,-5,-10,0,0,-10,-5,5,5,10,10,-20,-20,10,10,5,0,0,0,0,0,0,0,0],n:[-50,-40,-30,-30,-30,-30,-40,-50,-40,-20,0,0,0,0,-20,-40,-30,0,10,15,15,10,0,-30,-30,5,15,20,20,15,5,-30,-30,0,15,20,20,15,0,-30,-30,5,10,15,15,10,5,-30,-40,-20,0,5,5,0,-20,-40,-50,-40,-30,-30,-30,-30,-40,-50],b:[-20,-10,-10,-10,-10,-10,-10,-20,-10,0,0,0,0,0,0,-10,-10,0,5,10,10,5,0,-10,-10,5,5,10,10,5,5,-10,-10,0,10,10,10,10,0,-10,-10,10,10,10,10,10,10,-10,-10,5,0,0,0,0,5,-10,-20,-10,-10,-10,-10,-10,-10,-20],r:[0,0,0,0,0,0,0,0,5,10,10,10,10,10,10,5,-5,0,0,0,0,0,0,-5,-5,0,0,0,0,0,0,-5,-5,0,0,0,0,0,0,-5,-5,0,0,0,0,0,0,-5,-5,0,0,0,0,0,0,-5,0,0,0,5,5,0,0,0],q:[-20,-10,-10,-5,-5,-10,-10,-20,-10,0,0,0,0,0,0,-10,-10,0,5,5,5,5,0,-10,-5,0,5,5,5,5,0,-5,0,0,5,5,5,5,0,-5,-10,5,5,5,5,5,0,-10,-10,0,5,0,0,0,0,-10,-20,-10,-10,-5,-5,-10,-10,-20],k:[-30,-40,-40,-50,-50,-40,-40,-30,-30,-40,-40,-50,-50,-40,-40,-30,-30,-40,-40,-50,-50,-40,-40,-30,-30,-40,-40,-50,-50,-40,-40,-30,-20,-30,-30,-40,-40,-30,-30,-20,-10,-20,-20,-20,-20,-20,-20,-10,20,20,0,0,0,0,20,20,20,30,10,0,0,10,30,20]};function Gi(e){let t=0;for(let n=0;n<64;n++){let r=e.b[n];if(!r)continue;let i=b(r),a=C(r)===`w`,o=Ui[i]+Wi[i][a?n:(7-(n>>3))*8+(n&7)];t+=a?o:-o}return e.turn===`w`?t:-t}function Ki(e,t){let n=t=>{let n=e.b[De(t)],r=k(t)*1e3;return n&&(r+=Ui[b(n)]*10-Ui[b(e.b[ge(t)])]),r};return t.map(e=>[e,n(e)]).sort((e,t)=>t[1]-e[1]).map(([e])=>e)}function qi(e,t,n,r,i){r.nodes++;let a=Gi(e);if(a>=n||i===0)return a;a>t&&(t=a);for(let a of Ki(e,A(e,!0))){let o=mt(e,a),s=-qi(e,-n,-t,r,i-1);if(we(e,a,o),s>=n)return s;s>t&&(t=s)}return t}function Ji(e,t,n,r,i,a){if(!(++i.nodes&1023)&&performance.now()>i.deadline&&(i.stop=!0),i.stop)return 0;let o=A(e);if(!o.length)return xe(e)?-1e5+a:0;if(e.half>=100)return 0;if(t===0)return qi(e,n,r,i,4);let s=-1/0;for(let c of Ki(e,o)){let o=mt(e,c),l=-Ji(e,t-1,-r,-n,i,a+1);if(we(e,c,o),i.stop)return s===-1/0?0:s;if(l>s&&(s=l),l>n&&(n=l),n>=r)break}return s}var Yi={easy:{depth:1,ms:300},normal:{depth:2,ms:600},hard:{depth:4,ms:1400}};function Xi(e,t,n=Math.random){let r={b:e.b.slice(),turn:e.turn,castle:e.castle,ep:e.ep,half:e.half},i=A(r);if(t!==`hard`)for(let e=i.length-1;e>0;e--){let t=Math.floor(n()*(e+1));[i[e],i[t]]=[i[t],i[e]]}let a=Ki(r,i);if(!a.length)return-1;if(t===`easy`&&n()<.3)return a[Math.floor(n()*a.length)];let{depth:o,ms:s}=Yi[t],c={nodes:0,deadline:performance.now()+s,stop:!1},l=a[0];for(let e=1;e<=o;e++){let t=a[0],n=-1/0,i=-1/0,o=[l,...a.filter(e=>e!==l)];for(let a of o){let o=mt(r,a),s=-Ji(r,e-1,-1/0,-i,c,1);if(we(r,a,o),c.stop)break;s>n&&(n=s,t=a),s>i&&(i=s)}if(c.stop)break;l=t}return l}function Zi(e,t,n,r){let i=9-t,a=4-Math.abs(n-4);switch(e){case`p`:return(i>=4?15+(i-4)*8:0)+(i>=7&&n>=3&&n<=5?20:0);case`h`:return a*6-(n===0||n===8?15:0)+(i>=2?10:0);case`e`:return a*4+(i>=2?6:0);case`r`:return(i>=5?15:0)+(n===4?5:0);case`c`:return(r-20)*3+(i>=1?8:0);default:return 0}}function Qi(e){let t=0;for(let n of e.b)n&&t++;let n=0;for(let r=0;r<e.b.length;r++){let i=e.b[r];if(!i)continue;let a=l(i),o=re(i)===`c`,s=o?v(r):9-v(r),c=Tt[a]*100+Zi(a,s,h(r),t);n+=o?c:-c}return n-=150,e.turn===`c`?n:-n}function $i(e,t){let n=t=>{let n=e.b[de(t)];return n?Tt[l(n)]*100-Tt[l(e.b[P(t)])]:0};return t.map(e=>[e,n(e)]).sort((e,t)=>t[1]-e[1]).map(([e])=>e)}function ea(e,t,n,r,i){r.nodes++;let a=Qi(e);if(a>=n||i===0)return a;a>t&&(t=a);for(let a of $i(e,j(e,!0))){let o=M(e,a),s=f(e)?0:-ea(e,-n,-t,r,i-1);if(Mt(e,a,o),s>=n)return s;s>t&&(t=s)}return t}function ta(e,t,n,r,i,a){if(!(++i.nodes&1023)&&performance.now()>i.deadline&&(i.stop=!0),i.stop)return 0;let o=j(e);if(!o.length)return nt(e)?-1e5+a:Qi(e);if(t===0)return ea(e,n,r,i,4);let s=-1/0;for(let c of $i(e,o)){let o=M(e,c),l=f(e)?0:-ta(e,t-1,-r,-n,i,a+1);if(Mt(e,c,o),i.stop)return s===-1/0?0:s;if(l>s&&(s=l),l>n&&(n=l),n>=r)break}return s}var na={easy:{depth:1,ms:300},normal:{depth:2,ms:700},hard:{depth:4,ms:1600}};function ra(e,t,n=Math.random){if(E(e))return Ot+Math.floor(n()*4);let r={b:e.b.slice(),turn:e.turn},i=j(r);if(!i.length)return Ie;if(t!==`hard`)for(let e=i.length-1;e>0;e--){let t=Math.floor(n()*(e+1));[i[e],i[t]]=[i[t],i[e]]}let a=$i(r,i);if(t===`easy`&&n()<.3)return a[Math.floor(n()*a.length)];let{depth:o,ms:s}=na[t],c={nodes:0,deadline:performance.now()+s,stop:!1},l=a[0];for(let e=1;e<=o;e++){let t=a[0],n=-1/0,i=-1/0,o=[l,...a.filter(e=>e!==l)];for(let a of o){let o=M(r,a),s=f(r)?0:-ta(r,e-1,-1/0,-i,c,1);if(Mt(r,a,o),c.stop)break;s>n&&(n=s,t=a),s>i&&(i=s)}if(c.stop)break;l=t}return l}var ia=[120,-20,20,5,5,20,-20,120,-20,-40,-5,-5,-5,-5,-40,-20,20,-5,15,3,3,15,-5,20,5,-5,3,3,3,3,-5,5,5,-5,3,3,3,3,-5,5,20,-5,15,3,3,15,-5,20,-20,-40,-5,-5,-5,-5,-40,-20,120,-20,20,5,5,20,-20,120];function aa(e,t){let n=0,r=0,i=0,a=0;for(let o=0;o<64;o++){let s=e[o];s?s===t?(r++,a+=ia[o]):(i++,a-=ia[o]):n++}if(n<=12)return(r-i)*10+a/4;let o=ct(e,t).length-ct(e,vt(t)).length;return a+o*8}var oa=1e5;function sa(e,t,n,r,i,a,o){if(!(++a.nodes&255)&&performance.now()>a.deadline&&(a.stop=!0),a.stop)return 0;let c=ct(e,t);if(!c.length){if(o){let n=e.filter(e=>e===t).length-e.filter(e=>e===vt(t)).length;return n>0?oa+n:n<0?-1e5+n:0}return-sa(e,vt(t),n,-i,-r,a,!0)}if(n===0)return aa(e,t);c.sort((e,t)=>ia[t]-ia[e]);let l=-1/0;for(let o of c){let c=s(e,t,o);e[o]=t;for(let n of c)e[n]=t;let u=-sa(e,vt(t),n-1,-i,-r,a,!1);e[o]=null;for(let n of c)e[n]=vt(t);if(a.stop)return l===-1/0?0:l;if(u>l&&(l=u),u>r&&(r=u),r>=i)break}return l}var ca={easy:{depth:1,ms:200},normal:{depth:3,ms:500},hard:{depth:6,ms:900}};function la(e,t,n=Math.random){let r=ct(e.board,e.turn);if(!r.length)return 64;if(t===`easy`&&n()<.35)return r[Math.floor(n()*r.length)];let{depth:i,ms:a}=ca[t],o={nodes:0,deadline:performance.now()+a,stop:!1},c=e.board.slice(),l=r.slice().sort(()=>n()-.5),u=l[0];for(let t=1;t<=i;t++){let n=l[0],r=-1/0,i=-1/0;for(let a of[u,...l.filter(e=>e!==u)]){let l=s(c,e.turn,a);c[a]=e.turn;for(let t of l)c[t]=e.turn;let u=-sa(c,vt(e.turn),t-1,-1/0,-i,o,!1);c[a]=null;for(let t of l)c[t]=vt(e.turn);if(o.stop)break;u>r&&(r=u,n=a),u>i&&(i=u)}if(o.stop)break;u=n}return u}var ua=[0,1,12,160,3e3,1e6],Z=ua[5],da=[[1,0],[0,1],[1,1],[1,-1]];function fa(e,t,n){let r=t%15,i=Math.floor(t/15),a=0;for(let[t,o]of da)for(let s=-4;s<=0;s++){let c=0,l=!1;for(let a=0;a<5;a++){let u=r+(s+a)*t,d=i+(s+a)*o;if(!w(u,d)){l=!0;break}let f=u===r&&d===i?n:e[d*15+u];if(f===n)c++;else if(f){l=!0;break}}l||(a+=ua[c])}return a}function pa(e){let t=[],n=!1;for(let r=0;r<e.length;r++){if(e[r]){n=!0;continue}let i=r%15,a=Math.floor(r/15),o=!1;for(let t=-2;t<=2&&!o;t++)for(let n=-2;n<=2&&!o;n++){let r=i+n,s=a+t;w(r,s)&&e[s*15+r]&&(o=!0)}o&&t.push(r)}return n?t:[112]}function ma(e,t,n=.92){let r=_e(t);return pa(e).map(i=>{let a=fa(e,i,t),o=fa(e,i,r);return{i,v:a>=Z?Z*2:a+o*n}}).sort((e,t)=>t.v-e.v)}function ha(e,t,n=2){let r=0;for(let i of pa(e))if(fa(e,i,t)>=Z&&++r>=n)break;return r}function ga(e,t,n){let r=_e(t);e[n]=t;let i=0,a=ha(e,t);if(a>=2)i=Z;else{let n=a===1?pa(e).find(n=>fa(e,n,t)>=Z):ma(e,r)[0]?.i;if(n!==void 0){if(e[n]=r,ha(e,r)>=2)i-=Z/2;else if(ha(e,r,1)===1)i-=ua[4];else for(let n of ma(e,t).slice(0,5)){e[n.i]=t;let r=ha(e,t)>=2;if(e[n.i]=null,r){i+=Z/4;break}}e[n]=null}}return e[n]=null,i}function _a(e,t,n=Math.random){let r=e.turn,i=e.board.slice(),a=ma(i,r).filter(t=>ye(e,t.i));if(!a.length)return-1;if(a[0].v>=Z*2)return a[0].i;let o=a.find(e=>fa(i,e.i,_e(r))>=Z);if(o&&!(t===`easy`&&n()<.35))return o.i;if(t===`easy`){let e=a.slice(0,6);return e[Math.floor(n()*e.length)].i}if(t===`normal`)return a[0].i;let s=a[0],c=-1/0;for(let e of a.slice(0,10)){let t=e.v+ga(i,r,e.i);t>c&&(c=t,s=e)}return s.i}function va(e,t,n=Math.random){if(!e.dealt)return gt+Math.floor(n()*lt);let r=Je(e).filter(e=>e!==Ze);if(!r.length)return Ze;if(t===`easy`&&n()<.35)return r[Math.floor(n()*r.length)];let i=e.hands[e.turn],a=e.hands[+(e.turn===0)].length,o=[0,0,0,0];for(let e of i)dt(e)||o[Ct(e)]++;let s=r=>{let s=He(r),c=i.filter((e,t)=>t!==i.indexOf(s)),l=0;if(e.attack>0)return 100-rt(s);if(Re(s)&&(l+=c.some(e=>!dt(e))?6:-2),Ge(s)===7?l+=o[je(r)]*2-3:dt(s)||(l+=o[Ct(s)]-1),rt(s)){let e=a<=2?8:a<=4?3:-2;l+=t===`hard`?e:e/2,dt(s)&&t===`hard`&&a>3&&(l-=6)}return i.length===1&&(l+=100),l+n()*.5};return r.map(e=>[e,s(e)]).sort((e,t)=>t[1]-e[1])[0][0]}var Q=e=>[Math.floor(e/10),e%10],ya=(e,t)=>e>=0&&e<10&&t>=0&&t<10?e*10+t:-1;function ba(e,t,n=Math.random){if(Oe(e))return Se+Math.floor(n()*x);let r=e.turn,i=+(r===0),a=t=>Te(e,r,t),o=Array.from({length:100},(e,t)=>t).filter(e=>a(e)===null),s=e=>e[Math.floor(n()*e.length)],c=ke(e,i).flatMap(t=>e.fleets[i][t]),l=new Set(c),u=new Set;for(let e of c){let[t,n]=Q(e);for(let e=-1;e<=1;e++)for(let r=-1;r<=1;r++)u.add(ya(t+e,n+r))}let d=o.filter(e=>!u.has(e)),f=d.length?d:o,p=e.shots[r].filter(e=>a(e)===`hit`&&!l.has(e));if(p.length&&!(t===`easy`&&n()<.5)){let e=new Set;if(p.length>=2){let t=new Set(p.map(e=>Q(e)[0])),n=new Set(p.map(e=>Q(e)[1]));if(t.size===1||n.size===1){let n=p.slice().sort((e,t)=>e-t),r=t.size===1?1:10,i=n[0]-r,a=n[n.length-1]+r;for(let t of[i,a])t>=0&&t<100&&(r===10||Q(t)[0]===Q(n[0])[0])&&e.add(t)}}if(![...e].some(e=>f.includes(e)))for(let t of p){let[n,r]=Q(t);for(let[t,i]of[[-1,0],[1,0],[0,-1],[0,1]])e.add(ya(n+t,r+i))}let t=[...e].filter(e=>f.includes(e));if(t.length)return s(t)}if(t===`easy`)return s(f);if(t===`normal`){let e=f.filter(e=>(Q(e)[0]+Q(e)[1])%2==0);return s(e.length?e:f)}let m=te.filter((t,n)=>!ke(e,i).includes(n)),h=new Set(o.filter(e=>u.has(e)));for(let t of e.shots[r])(a(t)===`miss`||l.has(t))&&h.add(t);let g=Array(100).fill(0);for(let e of m)for(let t=0;t<10;t++)for(let n=0;n<10;n++)for(let r of[!0,!1]){let i=[];for(let a=0;a<e;a++){let e=r?ya(t,n+a):ya(t+a,n);if(e<0||h.has(e))break;i.push(e)}if(i.length===e)for(let e of i)a(e)===null&&g[e]++}let _=-1,v=[];for(let e of f)g[e]>_?(_=g[e],v=[e]):g[e]===_&&v.push(e);return s(v.length?v:f)}var xa=e=>e[Math.floor(Math.random()*e.length)],Sa=e=>((Math.random()+Math.random()+Math.random())/3-.5)*e*3.4,Ca=e=>Math.max(0,Math.min(8,e)),wa=(e,t)=>Array.from({length:t-e+1},(t,n)=>e+n),Ta=wa(3,5).flatMap(e=>wa(3,5).map(t=>g(e,t))),Ea=[g(2,2),g(2,6),g(6,2),g(6,6)],Da=wa(3,5).flatMap(e=>[g(2,e),g(6,e),g(e,2),g(e,6)]),Oa=wa(2,6).flatMap(e=>[g(1,e),g(7,e),g(e,1),g(e,7)]),ka=e=>{let t=e=>e<2?2-e:e>6?e-6:0;return Math.max(t(I(e)),t(Et(e)))},Aa={easy:[.25,.75],normal:[.12,.5],hard:[.05,.32]};function ja(e,t){let n=e.last?Nt(e.last.pitch):-1,r=xa([0,1,2].filter(e=>e!==n||Math.random()<.3)),i=e.strikes>e.balls,a=e.balls>=3||e.balls>e.strikes+1,o;o=xa(t===`easy`?Math.random()<.75?[Le,...Ta]:Oa:a?t===`hard`?[...Da,...Ea]:Ta:i?Math.random()<(t===`hard`?.55:.4)?Oa:Ea:Math.random()<.2?Oa:[...Ea,...Da,...t===`hard`?[]:Ta]),r===1&&I(o)<=3&&(o=g(8-I(o),Et(o))),r===2&&Et(o)<=3&&Math.random()<.6&&(o=g(I(o),8-Et(o)));let[s,c]=Aa[t],l=s+Math.random()*(c-s);return et(r,ae(o,l,r),N(l))}var Ma={easy:{judge:.7,aim:.5,sd:70,chase:.5},normal:{judge:.84,aim:.68,sd:42,chase:.35},hard:{judge:.93,aim:.82,sd:26,chase:.2}};function Na(e,t){let n=e.pending,r=u(n),i=Nt(n),a=Ma[t],o=i!==0,s=p(r)?Ta.includes(r)?0:Ea.includes(r)?.12:.06:ka(r)===1?.12:-.08,c=Math.max(.4,Math.min(.98,a.judge-s-(o?.08:0)));if(!((Math.random()<c?p(r):!p(r))||e.strikes===2&&Math.random()<a.chase)||e.balls===3&&e.strikes<2&&Math.random()<.35)return 0;let l=Math.random()<a.aim-(o?.12:0),d=l?I(r):Ca(I(r)+(Math.random()<.5?-1:1)),f=l?Et(r):Ca(Et(r)+Math.round(Sa(1.4))),m=i===1?-18:0,h=a.sd*(o?1.3:1)*(1+(ce(n)-2)*.12),_=Math.round(9+(m+Sa(h))/20),v=Et(r),y={easy:.2,normal:.4,hard:.6}[t],b=Math.random()<y?v<=3?1:v>=5?2:0:0;return D(g(d,f),Math.max(0,Math.min(18,_)),b)}function Pa(e,t){return e.pending===null?ja(e,t):Na(e,t)}var $=null,Fa=!1,Ia=new Map,La=(e,t,n)=>e===`janggi`?ra(t,n):e===`othello`?la(t,n):Xi(t,n),Ra=0,za=new Map;function Ba(){if($||Fa||typeof Worker>`u`)return $;try{$=new Worker(new URL(new URL(`chessWorker-BPbjtjk8.js`,import.meta.url).href,``+import.meta.url),{type:`module`}),$.onmessage=e=>{za.get(e.data.id)?.(e.data.move),za.delete(e.data.id)},$.onerror=()=>{$?.terminate(),$=null,Fa=!0;for(let[e,t]of za){let n=Ia.get(e);n&&t(La(n.kind,n.game,n.level))}za.clear(),Ia.clear()}}catch{$=null}return $}function Va(){$&&za.size&&($.terminate(),$=null,za.clear(),Ia.clear())}function Ha(e,t,n){if(e===`omok`)return Promise.resolve(_a(t,n));if(e===`onecard`)return Promise.resolve(va(t,n));if(e===`battle`)return Promise.resolve(ba(t,n));if(e===`baseball`)return Promise.resolve(Pa(t,n));let r=Ba();if(!r)return Promise.resolve(La(e,t,n));let i=++Ra;return new Promise(a=>{za.set(i,e=>{Ia.delete(i),a(e)}),Ia.set(i,{kind:e,game:t,level:n}),r.postMessage({id:i,kind:e,game:t,level:n})})}var Ua=32,Wa=()=>[B(`좋은 수!`,`Nice move!`),B(`흠…`,`Hmm…`),B(`잘 부탁해요`,`Good luck!`),B(`잠깐만요`,`One sec`),B(`한 판 더?`,`Rematch?`),`GG`];function Ga(e){let[t,n]=(0,H.useState)(0);return(0,H.useEffect)(()=>{let t=typeof visualViewport<`u`?visualViewport:null;if(!e||!t)return;let r=()=>n(Math.max(0,innerHeight-t.height-t.offsetTop));return r(),t.addEventListener(`resize`,r),t.addEventListener(`scroll`,r),()=>{t.removeEventListener(`resize`,r),t.removeEventListener(`scroll`,r),n(0)}},[e]),t}function Ka({log:e,peer:t,onSend:n,disabled:r=!1}){let[i,a]=(0,H.useState)(!1),[o,s]=(0,H.useState)(``),c=(0,H.useRef)(null),l=(0,H.useRef)(null),u=Ga(i),d=e.at(-1),[f,p]=(0,H.useState)(d);(0,H.useEffect)(()=>{i&&p(d)},[i,d]);let m=i?0:e.slice(f?e.lastIndexOf(f)+1:0).filter(e=>e.by===`peer`).length;ii(()=>a(!1),i),(0,H.useEffect)(()=>{i&&l.current?.focus()},[i]),(0,H.useEffect)(()=>{c.current?.scrollTo({top:c.current.scrollHeight})},[d,i,u]);let h=()=>{let e=o.trim();e&&!r&&(n(e),s(``),l.current?.focus())};return(0,W.jsxs)(W.Fragment,{children:[(0,W.jsxs)(qa,{onClick:()=>a(e=>!e),"aria-haspopup":`dialog`,"aria-expanded":i,"aria-label":m>0?B(`채팅, 새 글 ${m}개`,`Chat, ${m} new`):B(`채팅`,`Chat`),children:[(0,W.jsx)(mi,{name:`chat`}),B(`채팅`,`Chat`),m>0&&(0,W.jsx)(`b`,{className:`badge`,children:m})]}),i&&(0,W.jsx)(Ya,{onClick:()=>a(!1),style:{paddingBottom:u||void 0},children:(0,W.jsxs)(Xa,{role:`dialog`,"aria-label":B(`채팅`,`Chat`),onClick:e=>e.stopPropagation(),children:[(0,W.jsxs)(`header`,{children:[(0,W.jsxs)(`h3`,{children:[B(`채팅`,`Chat`),` `,(0,W.jsxs)(`small`,{children:[`· `,t]})]}),(0,W.jsx)(Ja,{className:`x`,onClick:()=>a(!1),"aria-label":B(`닫기`,`Close`),title:B(`닫기`,`Close`),children:(0,W.jsx)(mi,{name:`close`,size:`0.9em`})})]}),(0,W.jsxs)(`ol`,{ref:c,"aria-live":`polite`,"aria-label":B(`채팅 글`,`Messages`),children:[e.length===0&&(0,W.jsx)(`li`,{className:`empty`,children:B(`아직 글이 없어요. 인사해 보세요`,`No messages yet. Say hi!`)}),e.map((e,n)=>(0,W.jsxs)(`li`,{"data-me":e.by===`me`,children:[e.by===`peer`&&(0,W.jsx)(`small`,{children:t}),(0,W.jsx)(`span`,{children:e.text})]},`${e.at}-${n}`))]}),(0,W.jsx)(`div`,{className:`quick`,"aria-label":B(`빠른 말`,`Quick messages`),children:Wa().map(e=>(0,W.jsx)(Ja,{type:`button`,disabled:r,onClick:()=>{n(e),l.current?.focus()},children:e},e))}),(0,W.jsxs)(`form`,{onSubmit:e=>{e.preventDefault(),h()},children:[(0,W.jsx)(`input`,{ref:l,value:o,maxLength:120,placeholder:r?B(`연결을 기다리는 중`,`Waiting for connection`):B(`메시지 보내기`,`Message`),disabled:r,onChange:e=>s(e.target.value),"aria-label":B(`채팅 메시지`,`Chat message`),enterKeyHint:`send`,autoComplete:`off`}),(0,W.jsx)(Ja,{className:`send`,type:`submit`,disabled:r||!o.trim(),"aria-label":B(`보내기`,`Send`),title:B(`보내기`,`Send`),children:(0,W.jsx)(mi,{name:`send`,size:`0.95em`})})]})]})})]})}var qa=t(L)`
  .badge {
    min-width: 1.4em;
    padding: 0 0.35em;
    font-weight: normal;
    color: ${F.ink};
    background: ${F.accent};
  }
`,Ja=t.button`
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex: none;
  height: ${Ua}px;
  padding: 0 0.65em;
  border: 0;
  font: inherit;
  font-size: 0.8em;
  white-space: nowrap;
  cursor: pointer;
  color: ${F.text};
  background: ${F.panelDeep};
  ${R(F.line)}
  &:hover:not(:disabled) {
    color: ${F.ice};
    ${R(F.accent)}
  }
  &:disabled {
    cursor: default;
    color: ${F.faint};
  }
`,Ya=t.div`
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
`,Xa=t.div`
  display: flex;
  flex-direction: column;
  gap: 6px;
  width: 100%;
  height: min(40dvh, 19rem);
  padding: 8px 8px max(8px, env(safe-area-inset-bottom));
  pointer-events: auto;
  background: ${F.panel};
  ${R(F.lineStrong,`#040a16`)}
  @media (min-width: 700px) {
    width: 18rem;
    height: 21rem;
  }

  header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    min-height: ${Ua}px;
  }
  .x {
    width: ${Ua}px;
    padding: 0;
  }
  h3 {
    margin: 0;
    font-size: 0.85em;
    font-weight: normal;
    color: ${F.text};
    small {
      color: ${F.faint};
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
    background: ${F.panelDeep};
    ${R(F.line)}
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
      color: ${F.faint};
    }
    span {
      padding: 3px 8px;
      color: ${F.text};
      background: ${F.panel};
      ${R(F.line)}
    }
  }
  li[data-me='true'] {
    align-self: flex-end;
    align-items: flex-end;
    span {
      color: ${F.ink};
      background: ${F.ice};
      ${R(F.ice)}
    }
  }
  li.empty {
    align-self: center;
    max-width: none;
    margin: auto 0;
    color: ${F.faint};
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
    height: ${Ua}px;
    padding: 0 8px;
    border: 0;
    font: inherit;
    font-size: 16px; /* 휴대폰에서 누를 때 화면이 커지지 않게 */
    color: ${F.text};
    background: ${F.panelDeep};
    ${R(F.line)}
    &:focus {
      outline: none;
      ${R(F.accent)}
    }
  }
  .send {
    width: ${36}px;
    padding: 0;
  }
`;function Za(){let[e,t]=(0,H.useState)(St);return[e,()=>t(e=>($e(!e),!e))]}function Qa(e,t=!1){let[n,r]=(0,H.useState)({sig:e,show:!0,wait:!1});n.sig!==e&&r({sig:e,show:t,wait:!t}),(0,H.useEffect)(()=>{if(!n.wait)return;let e=setTimeout(()=>r(e=>e.sig===n.sig?{...e,show:!0,wait:!1}:e),1600);return()=>clearTimeout(e)},[n.wait,n.sig]);let i=(0,H.useCallback)(e=>r(t=>({...t,show:e,wait:!1})),[]);return[n.sig===e?n.show:t,i]}function $a(e,t,n,r){let i=(0,H.useRef)(r);i.current=r;let a=n&&e&&t?e.auto?.(t)??null:null;(0,H.useEffect)(()=>{if(a===null)return;let e=setTimeout(()=>i.current(a),900);return()=>clearTimeout(e)},[a,t])}var eo=(e,t)=>({text:e.length>22?e.slice(0,21)+`…`:e,key:t});function to(e,t){let[n,r]=(0,H.useState)(null),i=(0,H.useRef)(e);return(0,H.useEffect)(()=>{if(!e||e===i.current)return;r(e);let n=setTimeout(()=>r(null),t);return()=>clearTimeout(n)},[e,t]),n}function no(){let[e,t]=(0,H.useState)([]),n=to(e.at(-1),3200);return{log:e,send:e=>{let n=Ue(e);n&&t(e=>[...e,{text:n,by:`me`,at:Date.now()}].slice(-30))},bubble:n?eo(n.text,n.at):void 0}}var ro=(e,t,n)=>t.sides[n]===`선공`||t.sides[n]===`후공`?B(`내 차례`,`Your turn`):B(`내 차례 (${t.sides[n]})`,`Your turn (${X(e,n)})`);function io({current:e,onPick:t,onClose:n}){let[r,i]=(0,H.useState)(wr);(0,H.useEffect)(()=>Tr(()=>i(!0)),[]),ii(n);let a=(0,H.useRef)(null);(0,H.useEffect)(()=>a.current?.focus(),[]);let o=Gr.filter(t=>t!==e);return(0,W.jsx)(ao,{onClick:n,children:(0,W.jsxs)(`div`,{className:`card`,role:`dialog`,"aria-modal":`true`,"aria-label":B(`게임 바꾸기`,`Switch game`),onClick:e=>e.stopPropagation(),children:[(0,W.jsx)(hi,{className:`x`,icon:`close`,label:B(`닫기`,`Close`),onClick:n}),(0,W.jsx)(`h2`,{children:B(`게임 바꾸기`,`Switch game`)}),(0,W.jsx)(`p`,{children:B(`상대가 받으면 같은 방에서 바로 시작해요`,`Starts right away in this room once your opponent accepts`)}),(0,W.jsx)(`div`,{className:`grid`,children:Gr.map(n=>(0,W.jsxs)(`button`,{ref:n===o[0]?a:void 0,disabled:n===e,"aria-current":n===e,onClick:()=>t(n),children:[(0,W.jsx)(`img`,{src:fi(n,r),alt:``}),(0,W.jsx)(`span`,{children:Y(n)}),n===e&&(0,W.jsx)(`small`,{children:B(`지금`,`Now`)})]},n))})]})})}var ao=t.div`
  /* 결과 창 (55)보다 위, 확인 창 (60)보다 아래 */
  ${_t}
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
    ${Qe}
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
    color: ${F.ice};
  }
  p {
    margin: 0 0 0.4em;
    font-size: 0.85em;
    color: ${F.sub};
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
    color: ${F.text};
    cursor: pointer;
    background: ${F.panelDeep};
    ${R(F.line)}
    img {
      width: 60px;
      height: 45px;
      image-rendering: pixelated;
    }
    &:hover:not(:disabled),
    &:focus-visible {
      background: #17305a;
      ${R(F.lineStrong)}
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
      color: ${F.ice};
    }
  }
`;function oo({kind:e,pending:t=!1,mode:n,onExit:r,online:i,players:a,status:o,notice:s,prompt:c,board:l,flat:u,extra:d,actions:f,newGame:p,resign:m,switchGame:h,chat:g,result:_}){let[v,y]=ai(),[b,x]=(0,H.useState)(!1),S=!!h?.enabled;(0,H.useEffect)(()=>{S||x(!1)},[S]);let C=async e=>{x(!1),h&&(!h.ask||await y(h.ask(e),B(`바꾸자고 청하기`,`Ask to switch`)))&&h.onPick(e)},[w,T]=(0,H.useState)(!1),[E,D]=(0,H.useState)(!1),O=ei[e];return(0,W.jsxs)(uo,{children:[(0,W.jsxs)(`section`,{className:`side`,children:[(0,W.jsxs)(fo,{children:[(0,W.jsx)(L,{onClick:async()=>{(i!==`on`||await y(B(`대전에서 나갈까요? 연결이 끊겨요`,`Leave the match? You will be disconnected`),B(`나가기`,`Leave`),!0))&&r()},"aria-label":B(`나가기`,`Leave`),children:`←`}),(0,W.jsxs)(`div`,{className:`title`,children:[(0,W.jsx)(`b`,{children:t?B(`온라인 대전`,`Online match`):Y(e)}),(0,W.jsxs)(`small`,{children:[i&&(0,W.jsx)(`i`,{className:`dot`,"data-on":i===`on`}),n]})]}),O.views3d&&!t&&(0,W.jsx)(hi,{className:`view`,icon:u.on?`cube`:`flat`,label:u.on?B(`3D로 보기`,`3D view`):B(`평면으로 보기`,`Flat view`),onClick:u.toggle}),(0,W.jsx)(L,{className:O.views3d&&!t?`small`:`rules`,disabled:t,onClick:()=>T(!0),children:B(`규칙`,`Rules`)}),(0,W.jsx)(L,{className:`small`,onClick:()=>D(!0),children:B(`설정`,`Settings`)})]}),w&&(0,W.jsx)(Si,{kind:e,onClose:()=>T(!1)}),E&&(0,W.jsx)(Ri,{onClose:()=>D(!1)}),(0,W.jsx)(po,{children:a.map((e,t)=>(0,W.jsxs)(`div`,{className:`p`,"data-active":e.active,children:[(0,W.jsx)(`img`,{className:`chip`,src:e.icon,alt:``}),(0,W.jsxs)(`div`,{className:`who`,children:[(0,W.jsx)(`span`,{children:e.name}),(e.took?.length||e.lead)&&(0,W.jsxs)(`span`,{className:`took`,"aria-label":B(`잡은 기물 ${e.took?.length??0}개`,`${e.took?.length??0} captured`),children:[e.took?.map((e,t)=>(0,W.jsx)(`img`,{src:e,alt:``},t)),!!e.lead&&(0,W.jsxs)(`b`,{children:[`+`,e.lead]})]})]}),e.bubble&&(0,W.jsx)(`em`,{children:e.bubble.text},e.bubble.key)]},t))}),(0,W.jsx)(`p`,{className:`status`,role:`status`,children:o}),s&&(0,W.jsx)(`p`,{className:`notice`,children:s}),!_&&c]}),(0,W.jsx)(`section`,{className:`stage`,children:(0,W.jsx)(H.Suspense,{fallback:null,children:l})}),(0,W.jsx)(`section`,{className:`bar`,children:(0,W.jsxs)(mo,{children:[O.extra&&d&&(0,W.jsx)(L,{disabled:!d.enabled,onClick:d.onPress,children:xt(O.extra.label)}),f,(0,W.jsx)(L,{disabled:!p.enabled,onClick:async()=>(!p.ask||await y(p.ask,B(`새 판`,`New game`)))&&p.onNew(),children:p.label}),h&&(0,W.jsx)(L,{disabled:!h.enabled,onClick:()=>x(!0),children:h.label}),m&&(0,W.jsx)(L,{$tone:`red`,disabled:!m.enabled,onClick:async()=>await y(B(`기권할까요?`,`Resign?`),B(`기권`,`Resign`),!0)&&m.onResign(),children:B(`기권`,`Resign`)}),g]})}),_&&!b&&!v&&!w&&!E&&(0,W.jsx)(so,{..._,other:h&&{label:B(`다른 게임`,`Other game`),disabled:!h.enabled,onClick:()=>x(!0)}}),b&&h&&(0,W.jsx)(io,{current:e,onPick:C,onClose:()=>x(!1)}),v]})}function so({title:e,sub:t,again:n,other:r,onView:i,prompt:a}){let o=(0,H.useRef)(null);return(0,H.useEffect)(()=>{let e=document.activeElement;e&&(e.tagName===`INPUT`||e.tagName===`TEXTAREA`)||matchMedia(`(pointer: coarse)`).matches||o.current?.focus()},[]),ii(i),(0,W.jsx)(go,{role:`dialog`,"aria-modal":`true`,"aria-label":e,children:(0,W.jsxs)(`div`,{className:`card`,children:[(0,W.jsx)(hi,{className:`x`,icon:`close`,label:B(`닫기`,`Close`),onClick:i}),(0,W.jsx)(`h2`,{children:e}),t&&(0,W.jsx)(`p`,{children:t}),a,(0,W.jsxs)(`div`,{className:`row`,children:[(0,W.jsx)(L,{ref:o,$tone:`ice`,disabled:n.disabled,onClick:n.onClick,children:n.label}),r&&(0,W.jsx)(L,{disabled:r.disabled,onClick:r.onClick,children:r.label})]})]})})}var co=r`
  0% { opacity: 0; transform: translate(-50%, 0.3em) scale(0.9); }
  15%, 85% { opacity: 1; transform: translate(-50%, 0) scale(1); }
  100% { opacity: 0; transform: translate(-50%, -0.3em); }
`,lo=r`
  from { opacity: 0; transform: translateY(0.6em); }
  to { opacity: 1; transform: none; }
`,uo=t.main`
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
  ${yt} {
    .bar {
      position: sticky;
      bottom: 0;
      z-index: 5;
      padding-top: 0.5em;
      background: ${F.bg};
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
    color: ${F.ice};
  }
  .notice {
    margin: 0;
    padding: 0.4em 0.8em;
    font-size: 0.85em;
    color: ${F.sub};
    background: ${F.panelDeep};
  }
`,fo=t.header`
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
      color: ${F.sub};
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
    background: ${F.red};
  }
  .dot[data-on='true'] {
    background: #5fd39a;
  }
`,po=t.div`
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
    ${Fe}
    color: ${F.sub};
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
      color: ${F.ice};
    }
  }
  .p[data-active='true'] {
    color: ${F.text};
    background: #15305a;
    ${R(F.accent)}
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
    color: ${F.ink};
    background: ${F.ice};
    animation: ${co} 2.2s ease forwards;
    pointer-events: none;
  }
`,mo=t.div`
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 0.5em;

  ${yt} {
    width: 100%;
    > * {
      flex: 1;
      padding: 0 0.6em;
    }
  }
`,ho=t.div`
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: center;
  gap: 0.5em;
  padding: 0.5em 0.6em 0.5em 1em;
  background: ${F.panel};
  ${R(F.accent)}
  span {
    font-size: 0.9em;
  }
`,go=t.div`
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
    background: ${F.panel};
    ${R(F.lineStrong,`#040a16`)}
    animation: ${lo} 0.3s ease-out;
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
    color: ${F.ice};
  }
  p {
    margin: 0 0 0.5em;
    color: ${F.sub};
  }
  .row {
    display: flex;
    flex-wrap: wrap;
    justify-content: center;
    gap: 0.5em;
  }
`;function _o({kind:e,level:t,side:n=0,resume:r,onExit:i}){let a=no(),o=st[e],s=ei[e],c=()=>n===`random`?Math.random()<.5?0:1:n,[l,u]=(0,H.useState)(()=>r?.game??o.init()),[d,f]=(0,H.useState)(()=>r?.me??c()),[p,m]=Za(),h=o.winner(l),[g,_]=Qa(`${h}`),v=h===null&&o.toMove(l)===d,y=h===null&&!v,b=1-d;(0,H.useEffect)(()=>tt({kind:e,level:t,me:d,game:l}),[e,t,d,l]),(0,H.useEffect)(()=>{if(!y)return;let n=!0,r,i=performance.now(),a=s.cpuDelay(l);return Ha(e,l,t).then(e=>{n&&(r=setTimeout(()=>{u(t=>t===l?o.play(t,e)??o.play(t,o.legal(t)[0])??t:t),Xe()},Math.max(0,a-(performance.now()-i))))}),()=>{n=!1,clearTimeout(r),Va()}},[y,l,t,e,o,s]);let x=(0,H.useCallback)(e=>u(t=>o.toMove(t)===d?o.play(t,e)??t:t),[o,d]);$a(o,l,v,x);let S=()=>{f(c()),u(o.init())},C=(0,H.useMemo)(()=>Ye(o,l,d),[o,l,d]),w=(0,H.useMemo)(()=>!!s.extra&&v&&o.play(l,s.extra.move)!==null,[s,o,l,v]);return(0,W.jsx)(oo,{kind:e,mode:B(`컴퓨터 · ${Yr(t)}`,`Computer · ${Yr(t)}`),onExit:i,players:[{icon:s.icon(d),name:B(`나 (${X(e,d)})`,`You (${X(e,d)})`),active:v,bubble:a.bubble,...s.took?.(l,d)},{icon:s.icon(b),name:B(`컴퓨터 (${X(e,b)})`,`Computer (${X(e,b)})`),active:y,...s.took?.(l,b)}],status:h===null?y?B(`컴퓨터가 생각하는 중…`,`Computer is thinking…`):`${ro(e,o,d)}${s.note(l)}`:B(`판이 끝났어요`,`Game over`),board:(0,W.jsx)(s.Board,{game:l,playable:v,me:d,hotSeat:!1,flat:p,onMove:x}),flat:{on:p,toggle:m},extra:{enabled:w,onPress:()=>s.extra&&x(s.extra.move)},actions:(0,W.jsx)(W.Fragment,{children:(0,W.jsx)(L,{disabled:!C,onClick:()=>u(e=>Me(o,e,d)),children:B(`무르기`,`Undo`)})}),newGame:{label:B(`새 판`,`New game`),enabled:l.moves.length>0,ask:h===null?B(`새 판을 시작할까요? 지금 판은 사라져요`,`Start a new game? The current game will be lost`):null,onNew:S},chat:(0,W.jsx)(Ka,{log:a.log,peer:B(`컴퓨터`,`Computer`),onSend:a.send}),result:h!==null&&g?{title:h===`draw`?B(`무승부`,`Draw`):h===d?B(`이겼어요`,`You won`):B(`졌어요`,`You lost`),sub:s.reason(l),again:{label:B(`한 판 더`,`Rematch`),onClick:S},onView:()=>_(!1)}:null})}function vo({kind:e,onExit:t}){let n=no(),r=st[e],i=ei[e],[a,o]=(0,H.useState)(()=>fe(e)??r.init());(0,H.useEffect)(()=>_(e,a),[e,a]);let[s,c]=Za(),l=r.winner(a),[u,d]=Qa(`${l}`),f=r.toMove(a),p=l===null,m=(0,H.useCallback)(e=>o(t=>r.play(t,e)??t),[r]);$a(r,a,p,m);let h=()=>o(r.init()),g=t=>({icon:i.icon(t),name:X(e,t),active:p&&f===t,...i.took?.(a,t)});return(0,W.jsx)(oo,{kind:e,mode:B(`한 화면 2인`,`Two players, one screen`),onExit:t,players:[{...g(0),bubble:n.bubble},g(1)],status:p?B(`${r.sides[f]} 차례${i.note(a)}`,`${X(e,f)} to move${i.note(a)}`):B(`판이 끝났어요`,`Game over`),board:(0,W.jsx)(i.Board,{game:a,playable:p,me:0,hotSeat:!0,flat:s,onMove:m}),flat:{on:s,toggle:c},extra:{enabled:!!i.extra&&p&&r.play(a,i.extra.move)!==null,onPress:()=>i.extra&&m(i.extra.move)},actions:(0,W.jsx)(W.Fragment,{children:(0,W.jsx)(L,{disabled:!Ye(r,a,null),onClick:()=>o(e=>Me(r,e,null)),children:B(`무르기`,`Undo`)})}),newGame:{label:B(`새 판`,`New game`),enabled:a.moves.length>0,ask:p?B(`새 판을 시작할까요? 지금 판은 사라져요`,`Start a new game? The current game will be lost`):null,onNew:h},chat:(0,W.jsx)(Ka,{log:n.log,peer:B(`상대`,`Opponent`),onSend:n.send}),result:!p&&u?{title:l===`draw`?B(`무승부`,`Draw`):B(`${r.sides[l]} 승리`,`${X(e,l)} wins`),sub:i.reason(a),again:{label:B(`한 판 더`,`Rematch`),onClick:h},onView:()=>d(!1)}:null})}function yo(e){if(!e)return!1;if(e.endsWith(`.local`))return!0;let t=e.match(/^(\d+)\.(\d+)\./);if(t){let[e,n]=[+t[1],+t[2]];return e===10||e===172&&n>=16&&n<=31||e===192&&n===168||e===169&&n===254}return/^f[cd]|^fe80/i.test(e)}async function bo(e){let t=await e.getStats(),n;if(t.forEach(e=>{e.type===`transport`&&e.selectedCandidatePairId&&(n=t.get(e.selectedCandidatePairId))}),n||t.forEach(e=>{e.type===`candidate-pair`&&e.state===`succeeded`&&(e.nominated||e.selected)&&(n=e)}),!n)return null;let r=t.get(n.localCandidateId),i=t.get(n.remoteCandidateId);if(!r||!i)return null;let a=typeof n.currentRoundTripTime==`number`?Math.round(n.currentRoundTripTime*1e3):null;if(r.candidateType===`relay`||i.candidateType===`relay`)return{kind:`relay`,rtt:a};let o=e=>e.candidateType===`host`||yo(e.address??e.ip);return{kind:o(r)&&o(i)?`lan`:`direct`,rtt:a}}function xo(e,t){let[n,r]=(0,H.useState)(null);return(0,H.useEffect)(()=>{if(!t)return r(null);let n=!0,i=async()=>{let t=e.pc;if(t)try{let e=await bo(t);n&&r(e)}catch{}};i();let a=setInterval(i,3e3);return()=>{n=!1,clearInterval(a)}},[e,t]),n}function So({link:e,role:t,kind:n,name:r,resume:i,onExit:a,onReconnect:o}){let s=(0,H.useRef)(i??pt(t,t===`host`?n:null)),[,c]=(0,H.useReducer)(e=>e+1,0),l=(0,H.useCallback)(t=>{let n=t(s.current);s.current=n.s,n.send.forEach(t=>e.send(t)),c()},[e]),u=s.current,[d,f]=(0,H.useState)(e.state),[p,m]=Za();sn(),(0,H.useEffect)(()=>{let t=e.state;return e.onState=n=>{n===`open`&&t===`unstable`&&e.send(be(r)),t=n,f(n)},f(e.state),e.listen(e=>l(t=>Ee(t,e))),e.send(be(r)),()=>{e.listen(null),e.onState=()=>{}}},[e,r,l]);let h=ee(u),g=u.game?.moves.length??0,_=(0,H.useRef)(g);(0,H.useEffect)(()=>{h&&g>_.current&&Xe(),_.current=g},[h,g]),(0,H.useEffect)(()=>ne(u),[u]);let v=O(u),[b,x]=Qa(`${v}|${u.round}`,!!u.resigned);(0,H.useEffect)(()=>{if(!u.notice)return;let e=setTimeout(()=>l(e=>S(e,{t:`dismiss`})),2600);return()=>clearTimeout(e)},[u.notice,l]);let C=to(u.chat.at(-1),3200),w=e=>C?.by===e?eo(C.text,C.at):void 0,T=y(u),E=1-T,D=u.peerName||B(`상대`,`Opponent`),k=d===`closed`||d===`failed`,A=d===`unstable`,te=xo(e,d===`open`),re=te?` · ${te.kind===`lan`?B(`같은 와이파이`,`Same Wi-Fi`):te.kind===`direct`?B(`인터넷 직접`,`Direct`):B(`중계`,`Relayed`)}${te.rtt===null?``:` ${te.rtt}ms`}`:``,ie=!k&&!A,j=(0,H.useCallback)(e=>l(t=>S(t,e)),[l]),ae=(0,H.useCallback)(e=>j({t:`place`,i:e}),[j]),M=u.game,N=u.kind?st[u.kind]:null,oe=u.kind??`omok`,P=ei[oe],se=M&&N?N.winner(M):null,ce=M&&N?N.toMove(M):0,F=he(u)&&!k&&!A;$a(N,M,F&&!u.ask,ae);let le=(0,H.useMemo)(()=>!!(N&&M&&Ye(N,M,T)),[N,M,T]),ue=u.resigned?u.resigned===`me`?{title:B(`기권했어요`,`You resigned`),sub:``}:{title:B(`이겼어요`,`You won`),sub:B(`상대 기권`,`Opponent resigned`)}:se===null||!M?null:{title:se===`draw`?B(`무승부`,`Draw`):se===T?B(`이겼어요`,`You won`):B(`졌어요`,`You lost`),sub:P.reason(M)},de=k?B(`연결이 끊겼어요`,`Disconnected`):A?B(`연결이 잠깐 끊겼어요. 다시 잇는 중…`,`Connection lost. Reconnecting…`):u.mismatch?B(`판본이 달라요. 새로 고침해 주세요`,`Version mismatch. Please refresh`):!u.started||!M||!N?B(`상대를 기다리는 중…`,`Waiting for opponent…`):v?B(`판이 끝났어요`,`Game over`):h?`${ro(oe,N,T)}${P.note(M)}`:B(`${D} 차례`,`${D}'s turn`),fe=u.ask?.by===`me`,pe=fe&&u.ask?.what===`rematch`&&!!u.ask.game,me=B(`바꾸기 청함…`,`Switch requested…`),I=u.ask?.by===`peer`?(0,W.jsxs)(ho,{role:`alertdialog`,"aria-label":B(`상대의 요청`,`Opponent request`),children:[(0,W.jsx)(`span`,{children:u.ask.game&&u.ask.game!==u.kind?B(`${ze(D,`이가`)} ${ze(Y(u.ask.game),`으로`)} 바꾸자고 해요${v?``:` (지금 판은 사라져요)`}`,`${D} wants to switch to ${Y(u.ask.game)}${v?``:` (this game will be lost)`}`):B(`${ze(D,`이가`)} ${u.ask.what===`undo`?`무르기를`:`새 판을`} 청했어요`,`${D} requested ${u.ask.what===`undo`?`an undo`:`a new game`}`)}),(0,W.jsx)(L,{$tone:`ice`,onClick:()=>j({t:`reply`,ok:!0}),children:B(`받기`,`Accept`)}),(0,W.jsx)(L,{onClick:()=>j({t:`reply`,ok:!1}),children:B(`거절`,`Decline`)})]}):null,ge=e=>u.kind?X(u.kind,e):`?`;return(0,W.jsx)(oo,{kind:oe,pending:!u.kind,mode:(t===`host`?B(`온라인 · 방장`,`Online · Host`):B(`온라인`,`Online`))+re,onExit:a,online:k?`off`:`on`,players:[{icon:P.icon(T),name:B(`나 (${ge(T)})`,`You (${ge(T)})`),active:u.started&&!v&&ce===T,bubble:w(`me`),...M?P.took?.(M,T):{}},{icon:P.icon(E),name:`${D} (${ge(E)})`,active:u.started&&!v&&ce!==T,bubble:w(`peer`),...M?P.took?.(M,E):{}}],status:de,notice:u.notice&&xt(u.notice),prompt:k?(0,W.jsxs)(ho,{role:`alert`,children:[(0,W.jsx)(`span`,{children:u.started?B(`판은 저장돼 있어요. 새 코드로 다시 연결하면 이어서 둬요`,`The game is saved. Reconnect with a new code to continue`):B(`연결이 끊겼어요`,`Disconnected`)}),u.started&&(0,W.jsx)(L,{$tone:`ice`,onClick:()=>o(u),children:B(`다시 연결`,`Reconnect`)})]}):I,board:M?(0,W.jsx)(P.Board,{game:M,playable:F,me:T,hotSeat:!1,flat:p,onMove:ae}):null,flat:{on:p,toggle:m},extra:{enabled:!!P.extra&&!!N&&!!M&&F&&N.play(M,P.extra.move)!==null,onPress:()=>P.extra&&ae(P.extra.move)},actions:(0,W.jsx)(L,{disabled:!ie||v||!!u.ask||!le,onClick:()=>j({t:`ask`,what:`undo`}),children:fe&&u.ask?.what===`undo`?B(`무르기 청함…`,`Undo requested…`):B(`무르기`,`Undo`)}),newGame:{label:fe&&u.ask?.what===`rematch`&&!pe?B(`새 판 청함…`,`New game requested…`):B(`새 판`,`New game`),enabled:ie&&!u.ask&&u.started,ask:v?null:B(`상대에게 새 판을 청할까요? 받으면 지금 판은 사라져요`,`Ask your opponent for a new game? The current game will be lost if accepted`),onNew:()=>j({t:`ask`,what:`rematch`})},switchGame:{label:pe?me:B(`다른 게임`,`Other game`),enabled:ie&&!u.ask&&u.started,ask:v?null:e=>B(`상대에게 ${ze(Y(e),`으로`)} 바꾸자고 청할까요? 받으면 지금 판은 사라져요`,`Ask your opponent to switch to ${Y(e)}? The current game will be lost if accepted`),onPick:e=>j({t:`ask`,what:`rematch`,game:e})},resign:{enabled:ie&&!v&&u.started,onResign:()=>j({t:`resign`})},chat:(0,W.jsx)(Ka,{log:u.chat,peer:D,disabled:!ie,onSend:e=>j({t:`chat`,text:e})}),result:ue&&b&&!k?{...ue,again:{label:pe?me:fe?B(`새 판 청함…`,`New game requested…`):B(`한 판 더 (순서 바꿔서)`,`Rematch (swap sides)`),disabled:!!u.ask,onClick:()=>j({t:`ask`,what:`rematch`})},onView:()=>x(!1),prompt:I}:null})}var Co=G(()=>U(()=>import(`./TetrisGame-Boc6GBUh.js`),__vite__mapDeps([12,1,3,4,6]),import.meta.url)),wo=G(()=>U(()=>import(`./OgCard-DtugANVc.js`),__vite__mapDeps([13,1,3,4]),import.meta.url)),To=G(()=>U(()=>import(`./Room-0D38bB8k.js`),__vite__mapDeps([14,1,3,15,4]),import.meta.url)),Eo=G(()=>U(()=>import(`./Connect-BuKpg-ah.js`).then(e=>e.t),__vite__mapDeps([15,1,3,4]),import.meta.url)),Do=G(()=>U(()=>import(`./Connect-BuKpg-ah.js`).then(e=>e.t).then(e=>({default:e.AnswerRelay})),__vite__mapDeps([15,1,3,4]),import.meta.url));function Oo(){let e=location.hash.match(/^#og=(\w+)$/)?.[1];if(e&&(e===`home`||Ke(e)))return{t:`og`,kind:e};let t=rn();if(t)return{t:`connect`,role:`guest`,kind:null,code:t};let n=on();if(n)return{t:`room`,role:`guest`,kind:null,code:n};let r=an();if(r)return{t:`relay`,code:r};let i=pe();if(i?.t===`local`&&ei[i.kind].hotSeat)return{t:`local`,kind:i.kind};if(i?.t===`ai`){let e=We();if(e)return{t:`ai`,kind:e.kind,level:e.level,resume:e}}return{t:`home`}}function ko(){Ve();let[e,t]=(0,H.useState)(Oo);(0,H.useEffect)(()=>{(rn()||an()||on())&&history.replaceState(null,``,location.pathname+location.search);let e=()=>{if(!(rn()||an()||on()))return;let e=Oo();history.replaceState(null,``,location.pathname+location.search),t(t=>t.t===`home`?e:t)};return addEventListener(`hashchange`,e),()=>removeEventListener(`hashchange`,e)},[]);let[n,r]=(0,H.useState)(d),[i,a]=(0,H.useState)(Dt),[s,c]=(0,H.useState)(kt),[l,u]=(0,H.useState)(m);(0,H.useEffect)(()=>{ue(e.t===`local`?{t:`local`,kind:e.kind}:e.t===`ai`?{t:`ai`}:null)},[e]);let f=(0,H.useCallback)(()=>{location.hash&&history.replaceState(null,``,location.pathname+location.search),t(e=>(e.t===`online`&&e.link.close(),{t:`home`}))},[]),p=(0,H.useCallback)((e,n,r)=>i=>t({t:`online`,role:e,kind:n,link:i,resume:r}),[]),h=(0,H.useCallback)(e=>{t(t=>(t.t===`online`&&t.link.close(),{t:`room`,role:e.role,kind:e.kind,resume:e}))},[]);return(0,H.useEffect)(()=>un(()=>{Hr(),[Co,To,Eo].forEach(e=>e.preload())}),[]),(0,W.jsxs)(W.Fragment,{children:[(0,W.jsx)(o,{}),(0,W.jsx)(dn,{children:(0,W.jsxs)(H.Suspense,{fallback:null,children:[e.t===`home`&&(0,W.jsx)(Bi,{name:n,onName:e=>{r(e),T(e)},level:i,onLevel:e=>{a(e),se(e)},side:l,onSide:e=>{u(e),jt(e)},kind:s,onKind:e=>{c(e),ie(e)},onPick:e=>{if(e===`solo`)return t({t:`solo`});s!==`tetris`&&(e===`ai`?(tt(null),t({t:`ai`,kind:s,level:i})):e===`local`?t({t:`local`,kind:s}):(ne(null),t({t:`room`,role:e,kind:e===`host`?s:null})))},onResume:e=>t(e.t===`ai`?{t:`ai`,kind:e.save.kind,level:e.save.level,resume:e.save}:{t:`room`,role:e.session.role,kind:e.session.kind,resume:e.session})}),e.t===`local`&&(0,W.jsx)(vo,{kind:e.kind,onExit:f},e.kind),e.t===`ai`&&(0,W.jsx)(_o,{kind:e.kind,level:e.level,side:l,resume:e.resume,onExit:f}),e.t===`solo`&&(0,W.jsx)(Co,{onExit:f}),e.t===`og`&&(0,W.jsx)(wo,{kind:e.kind}),e.t===`relay`&&(0,W.jsx)(Do,{code:e.code,onHome:f}),e.t===`room`&&(0,W.jsx)(To,{role:e.role,kind:e.kind,initial:e.code,resuming:!!e.resume,onReady:p(e.role,e.kind,e.resume),onManual:()=>t({t:`connect`,role:e.role,kind:e.kind,resume:e.resume}),onBack:f}),e.t===`connect`&&(0,W.jsx)(Eo,{role:e.role,kind:e.kind,initial:e.code,resuming:!!e.resume,onReady:p(e.role,e.kind,e.resume),onBack:f}),e.t===`online`&&(0,W.jsx)(So,{link:e.link,role:e.role,kind:e.kind,name:n.trim(),resume:e.resume,onExit:f,onReconnect:h})]})})]})}Li(),(0,Pt.createRoot)(document.getElementById(`root`)).render((0,W.jsx)(H.StrictMode,{children:(0,W.jsx)(ko,{})}));export{Qn as C,Xt as D,tn as E,U as O,ur as S,sn as T,ar as _,Gr as a,nr as b,Nr as c,mr as d,Fr as f,$n as g,Tr as h,ai as i,Ft as k,wr as l,pr as m,Si as n,Kr as o,dr as p,fi as r,Y as s,Ri as t,fr as u,Zn as v,nn as w,er as x,or as y};