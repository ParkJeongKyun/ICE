const __vite__mapDeps=(i,m=__vite__mapDeps,d=(m.f||(m.f=["./bundler-BVrr8Hdq.js","./rolldown-runtime-BLXQ4ufn.js","./Board-AS4kg-HW.js","./vendor-CM7FbQQI.js","./pixel-DzZI4v3e.js","./view3d-0blHXvBJ.js","./boardKit-Dg3zWNd0.js","./BattleBoard-h8QmolAn.js","./ChessBoard-DZanL8Mj.js","./JanggiBoard-D8b7uf32.js","./OthelloBoard-BTn2vP0u.js","./BaseballBoard-DcvspMIx.js","./TetrisGame-C_0HST0D.js","./OgCard-y93zmu_y.js","./Room-KjzG6lWW.js","./Connect-CqVzoSx5.js"])))=>i.map(i=>d[i]);
import{r as e}from"./rolldown-runtime-BLXQ4ufn.js";import{i as t,o as n,r,s as i,t as a}from"./vendor-CM7FbQQI.js";import{$ as o,$n as s,A as c,An as l,At as u,Bn as d,C as f,Cn as p,Dn as m,Dt as h,E as g,En as _,F as v,Fn as y,Ft as b,G as x,Gn as S,Gt as C,H as w,Hn as T,I as ee,In as te,It as E,J as D,Jn as O,Jt as k,K as ne,Kn as A,L as re,Ln as ie,M as ae,Mn as j,Nn as M,O as oe,On as N,Ot as P,P as se,Pn as ce,Q as F,Qn as I,Qt as L,R as le,Rt as R,S as ue,Sn as de,T as fe,Tn as pe,Tt as me,U as he,Un as ge,Ut as _e,Vn as ve,Vt as ye,W as be,Wn as xe,Wt as Se,X as Ce,Y as we,Yn as Te,Yt as Ee,Z as De,Zn as Oe,Zt as ke,_ as Ae,_n as je,_t as Me,a as Ne,an as Pe,ar as Fe,at as Ie,bn as Le,cn as Re,cr as ze,ct as z,dn as Be,dr as Ve,dt as He,en as Ue,er as We,et as Ge,fn as Ke,fr as qe,ft as Je,g as Ye,gt as Xe,h as Ze,hn as Qe,ht as $e,i as et,in as tt,ir as nt,it as rt,j as it,jn as at,k as ot,kn as st,kt as B,lr as ct,lt,m as ut,mn as dt,mt as ft,nn as pt,nt as mt,on as ht,or as gt,ot as _t,p as vt,pn as yt,pt as bt,q as xt,qt as St,r as Ct,rn as wt,rr as Tt,sn as Et,sr as Dt,st as V,t as H,tn as Ot,tr as kt,ur as At,ut as jt,v as Mt,vn as Nt,vt as Pt,w as Ft,wn as It,x as Lt,xn as Rt,xt as zt,y as Bt,yn as Vt,z as Ht}from"./pixel-DzZI4v3e.js";(function(){let e=document.createElement(`link`).relList;if(e&&e.supports&&e.supports(`modulepreload`))return;for(let e of document.querySelectorAll(`link[rel="modulepreload"]`))n(e);new MutationObserver(e=>{for(let t of e)if(t.type===`childList`)for(let e of t.addedNodes)e.tagName===`LINK`&&e.rel===`modulepreload`&&n(e)}).observe(document,{childList:!0,subtree:!0});function t(e){let t={};return e.integrity&&(t.integrity=e.integrity),e.referrerPolicy&&(t.referrerPolicy=e.referrerPolicy),t.credentials=e.crossOrigin===`use-credentials`?`include`:e.crossOrigin===`anonymous`?`omit`:`same-origin`,t}function n(e){if(e.ep)return;e.ep=!0;let n=t(e);fetch(e.href,n)}})();var U=e(i(),1),Ut=n(),Wt=`ice-board/lan-unlock`,Gt=typeof navigator<`u`&&(/iP(hone|ad|od)/.test(navigator.userAgent)||/Safari\//.test(navigator.userAgent)&&!/Chrome|Chromium|Edg|Android/.test(navigator.userAgent)),Kt=!1,qt=()=>Kt;function Jt(e){try{localStorage.setItem(Wt,e)}catch{}}var Yt=(()=>{try{return localStorage.getItem(Wt)===`0`}catch{return!1}})(),Xt=()=>Yt;function Zt(){Yt||(Kt=!0,Jt(`1`))}function Qt(){Kt=!1,Yt=!0,Jt(`0`)}async function $t(){if(Kt)return`ok`;let e=navigator.mediaDevices;if(!e?.getUserMedia)return`none`;try{return(await e.getUserMedia({audio:!0})).getTracks().forEach(e=>e.stop()),Kt=!0,Yt=!1,Jt(`1`),`ok`}catch(e){return e.name===`NotAllowedError`?`denied`:`none`}}async function en(){if(Kt)return!0;try{if(localStorage.getItem(Wt)!==`1`)return!1}catch{return!1}for(let e of[`microphone`,`camera`])try{if((await navigator.permissions?.query({name:e}))?.state!==`granted`)continue;if(!Gt)return Zt(),!0;if(e===`microphone`)return await $t()===`ok`}catch{}return!1}async function tn(){if(typeof RTCPeerConnection>`u`)return[];let e=new RTCPeerConnection({iceServers:[]}),t=new Set;try{e.createDataChannel(`probe`),e.onicecandidate=e=>{let n=e.candidate?.candidate.match(/ (\S+) \d+ typ host/);n&&!n[1].endsWith(`.local`)&&t.add(n[1])},await e.setLocalDescription(await e.createOffer()),await new Promise(t=>{let n=setTimeout(t,1500);e.onicegatheringstatechange=()=>{e.iceGatheringState===`complete`&&(clearTimeout(n),t())}})}catch{}finally{e.close()}return[...t].sort((e,t)=>Number(e.includes(`:`))-Number(t.includes(`:`)))}var nn={iceServers:[{urls:`stun:stun.l.google.com:19302`},{urls:`stun:stun.cloudflare.com:3478`}]};function rn(e){return Xt()?/ typ host/.test(e)?(e.split(` `)[4]??``).endsWith(`.local`)?e:null:e.replace(/ raddr \S+ rport \d+/,` raddr 0.0.0.0 rport 0`):e}var an=e=>e.split(/\r?\n/).flatMap(e=>{if(!e.startsWith(`a=candidate:`))return[e];let t=rn(e.slice(2));return t===null?[]:[`a=`+t]}).join(`\r
`),on=globalThis.RTCPeerConnection;if(on&&!on.guarded){class e extends on{static guarded=!0;constructor(...e){super(...e),this.addEventListener(`icecandidate`,e=>{let t=e.candidate;if(!t?.candidate)return;let n=rn(t.candidate);n!==t.candidate&&(n===null?e.stopImmediatePropagation():Object.defineProperty(e,"candidate",{value:new RTCIceCandidate({candidate:n,sdpMid:t.sdpMid,sdpMLineIndex:t.sdpMLineIndex,usernameFragment:t.usernameFragment})}))})}}globalThis.RTCPeerConnection=e}var sn=`modulepreload`,cn=function(e,t){return new URL(e,t).href},ln={},un={},dn=function(e){return e.pathname.endsWith(`.css`)},fn=function(e,t,n){if(t in e)return e[t];let r=n();if(!r){e[t]=void 0;return}let i=r.then(()=>{e[t]=void 0},n=>{throw delete e[t],n});return e[t]=i,i},W=function(e,t,n){let r=Promise.resolve();if(t&&t.length>0){let e,i=document.querySelector(`meta[property=csp-nonce]`),a=i?.nonce||i?.getAttribute(`nonce`);function o(e){return Promise.all(e.map(e=>Promise.resolve(e).then(e=>({status:`fulfilled`,value:e}),e=>({status:`rejected`,reason:e}))))}function s(e){return import.meta.resolve?new URL(import.meta.resolve(e)):new URL(e,import.meta.url)}r=o(t.map(t=>{t=cn(t,n);let r=s(t),i=dn(r);return fn(ln,r.href,()=>{if(e===void 0){e={all:new Set,styles:new Set};let t=document.getElementsByTagName(`link`);for(let n=t.length-1;n>=0;n--){let r=t[n];e.all.add(r.href),r.rel===`stylesheet`&&e.styles.add(r.href)}}let t=i?e.styles:e.all,n=i?un[r.href]:void 0;if(!n&&t.has(r.href))return;let o=document.createElement(`link`);if(o.rel=i?`stylesheet`:sn,i||(o.as=`script`),o.crossOrigin=``,o.href=r.href,a&&o.setAttribute(`nonce`,a),n&&delete un[r.href],n?.isConnected?n.replaceWith(o):document.head.appendChild(o),i)return new Promise((e,t)=>{let n=i=>{o.removeEventListener(`load`,n),o.removeEventListener(`error`,n),i.type===`error`?(un[r.href]=o,t(Error(`Unable to preload CSS for ${r}`))):e(i)};o.addEventListener(`load`,n),o.addEventListener(`error`,n)})})}).filter(e=>e!==void 0))}function i(e){let t=new Event(`vite:preloadError`,{cancelable:!0});if(t.payload=e,window.dispatchEvent(t),!t.defaultPrevented)throw e}return r.then(t=>{for(let e of t||[])e.status===`rejected`&&i(e.reason);return e().catch(i)})},pn=`23456789ABCDEFGHJKMNPQRSTUVWXYZ`,mn=`ice-board-0x1ce-`,hn=3e4,gn=18e4,_n=1e4,vn=6e3,yn=`\0bye`,bn=()=>Array.from(crypto.getRandomValues(new Uint8Array(6)),e=>pn[e%31]).join(``);function xn(e,t=!1){let n=e=>e.length===6&&[...e].every(e=>pn.includes(e)),r=e.match(RegExp(`#room=([A-Za-z0-9]{6})`)),i=(r?r[1]:e).replace(/[\s-]/g,``).toUpperCase();if(n(i))return i;if(!t||/#(join|answer)=/.test(e))return null;for(let t of e.toUpperCase().match(/[A-Z0-9]+/g)??[])if(n(t))return t;return null}function Sn(e){return e===`peer-unavailable`?z(`방을 찾지 못했어요. 방 번호를 확인하거나 방장에게 새 방을 만들어 달라고 해 주세요`,`Room not found. Check the room code or ask the host to create a new room.`):e===`browser-incompatible`?z(`이 브라우저에서는 직접 연결을 쓸 수 없어요. 다른 브라우저로 열어 주세요`,`This browser doesn't support direct connections. Please open it in another browser.`):z(`연결 서버에 닿지 못했어요. 잠시 뒤 다시 하거나 아래 [코드로 연결]을 써 주세요`,`Couldn't reach the connection server. Try again later or use [Connect with codes] below.`)}var Cn=15e3,wn=new Set([`network`,`socket-error`,`socket-closed`,`disconnected`]);async function Tn(e){let{Peer:t}=await W(async()=>{let{Peer:e}=await import(`./bundler-BVrr8Hdq.js`);return{Peer:e}},__vite__mapDeps([0,1]),import.meta.url),n=e?new t(e,{config:nn,debug:0}):new t({config:nn,debug:0});try{await new Promise((e,t)=>{let r=setTimeout(()=>t({type:`timeout`}),Cn);n.once(`open`,()=>{clearTimeout(r),e()}),n.once(`error`,e=>{clearTimeout(r),t(e)})})}catch(e){throw n.destroy(),e}return n}var En=class e{peer;code;room;state=`waiting`;onState=()=>{};problem=null;conn=null;lastPc=null;inbox=[];handler=null;opened=!1;token;timer;deadline;tries=0;grace;backoff=1e3;again;constructor(e,t,n=null){this.peer=e,this.code=t,this.room=n,this.token=n?bn()+bn():null,globalThis.__iceLinks?.push(this),e.on(`error`,e=>{if(this.opened)return;let t=e.type??``;wn.has(t)||t!==`webrtc`&&t!==`negotiation-failed`&&(this.problem=Sn(t),this.set(`failed`))}),e.on(`disconnected`,()=>this.rejoin()),e.on(`open`,()=>{this.backoff=1e3,this.room&&this.state===`unstable`&&!this.conn&&this.retry()}),addEventListener(`online`,this.wake),document.addEventListener(`visibilitychange`,this.wake),addEventListener(`pagehide`,this.farewell)}get done(){return this.state===`closed`||this.state===`failed`}rejoin(){this.done||this.peer.destroyed||(clearTimeout(this.again),this.again=setTimeout(()=>{this.peer.disconnected&&!this.peer.destroyed&&!this.done&&this.peer.reconnect()},this.backoff),this.backoff=Math.min(15e3,this.backoff*2))}wake=()=>{document.visibilityState===`hidden`||this.done||(this.peer.disconnected&&!this.peer.destroyed?(this.backoff=1e3,clearTimeout(this.again),this.peer.reconnect()):this.room&&this.state===`unstable`&&!this.conn&&this.retry())};farewell=()=>{this.conn?.open&&this.conn.send(yn)};get pc(){return this.conn?.peerConnection??this.lastPc}static async host(){for(let t=0;;t++){let n=bn();try{let t=new e(await Tn(mn+n),n);return t.peer.on(`connection`,e=>t.incoming(e)),t}catch(e){if(e.type!==`unavailable-id`||t>=4)throw Error(Sn(e.type??``))}}}static async join(t){let n;try{n=await Tn()}catch(e){throw Error(Sn(e.type??``))}let r=new e(n,null,t);return r.use(r.dial()),r}dial(){return this.peer.connect(mn+this.room,{reliable:!0,serialization:`raw`,metadata:{token:this.token}})}incoming(e){if(this.done)return void e.close();let t=e.metadata?.token;if(!this.opened)return this.conn?.close(),this.token=typeof t==`string`?t:null,this.use(e);if(!this.token||t!==this.token)return void e.close();let n=this.conn;this.conn=null,n?.close(),this.set(`unstable`),this.deadline===void 0&&(this.deadline=setTimeout(()=>{this.state===`unstable`&&this.set(`closed`)},gn)),this.use(e)}retry(){if(!(this.done||!this.room||this.conn)){if(this.peer.disconnected)return this.wake();this.use(this.dial())}}use(e){this.conn=e;let t=()=>{e.peerConnection&&(this.lastPc=e.peerConnection)};t(),e.on(`iceStateChanged`,t);let n=this.opened;n||this.set(`connecting`),clearTimeout(this.timer),this.timer=setTimeout(()=>{this.conn!==e||e.open||(n?(this.conn=null,e.close(),this.redial()):this.code?this.backToWaiting(e):this.set(`failed`))},n?_n:hn),e.on(`open`,()=>{if(this.conn!==e)return;this.opened=!0,clearTimeout(this.timer),clearTimeout(this.deadline),this.deadline=void 0,this.tries=0,clearTimeout(this.grace),this.set(`open`);let t=e.peerConnection;t?.addEventListener(`connectionstatechange`,()=>{if(this.conn!==e)return;let n=t.connectionState;n===`failed`?this.lost(e):n===`disconnected`?(this.set(`unstable`),clearTimeout(this.grace),this.grace=setTimeout(()=>this.lost(e),vn)):n===`connected`&&(clearTimeout(this.grace),this.set(`open`))})}),e.on(`data`,t=>{if(this.conn!==e)return;if(t===yn){this.conn=null,this.set(`closed`);return}let n=typeof t==`string`?ft(t):null;n&&(this.handler?this.handler(n):this.inbox.push(n))}),e.on(`close`,()=>{this.conn===e&&(this.opened?this.lost(e):this.code||this.set(`closed`))}),e.on(`error`,()=>{if(this.conn===e){if(this.opened)return this.lost(e);this.code?this.backToWaiting(e):this.set(`failed`)}})}lost(e){this.conn!==e||this.done||(this.conn=null,clearTimeout(this.grace),clearTimeout(this.timer),e.close(),this.set(`unstable`),this.deadline===void 0&&(this.deadline=setTimeout(()=>{this.state===`unstable`&&this.set(`closed`)},gn)),this.redial())}redial(){this.room&&!this.done&&(clearTimeout(this.timer),this.timer=setTimeout(()=>this.retry(),this.tries++===0?0:2e3))}backToWaiting(e){clearTimeout(this.timer),e.close(),this.conn===e&&(this.conn=null),this.done||(this.state=`waiting`,this.onState(`waiting`))}set(e){this.state===e||this.done||(this.state=e,this.onState(e),this.done&&this.cleanup())}cleanup(){clearTimeout(this.timer),clearTimeout(this.deadline),clearTimeout(this.grace),clearTimeout(this.again),removeEventListener(`online`,this.wake),document.removeEventListener(`visibilitychange`,this.wake),removeEventListener(`pagehide`,this.farewell)}listen(e){if(this.handler=e,!e)return;let t=this.inbox;this.inbox=[],t.forEach(e)}send(e){this.conn?.open&&this.conn.send(JSON.stringify(e))}close(){let e=this.conn;this.conn=null,this.state=`closed`,this.cleanup(),e?.open&&e.send(yn),setTimeout(()=>{e?.close(),this.peer.destroy()},e?.open?150:0)}},Dn=(e,t,n)=>n?`${new URL(`.`,location.href).href}i/${n}.html#${e}=${t}`:`${location.href.split(`#`)[0]}#${e}=${t}`,On=()=>location.hash.startsWith(`#join=`)?location.hash.slice(6):null,kn=()=>location.hash.startsWith(`#answer=`)?location.hash.slice(8):null,An=()=>location.hash.startsWith(`#room=`)?xn(location.hash):null;function jn(){(0,U.useEffect)(()=>{let e=null,t=!0,n=async()=>{try{let n=await navigator.wakeLock?.request(`screen`);t?e=n??null:n?.release()}catch{}},r=()=>document.visibilityState===`visible`&&void n();return n(),document.addEventListener(`visibilitychange`,r),()=>{t=!1,document.removeEventListener(`visibilitychange`,r),e?.release()}},[])}var G=a(),Mn=`ice-board/reloaded`;function Nn(){try{let e=Number(sessionStorage.getItem(Mn))||0;if(Date.now()-e<1e4)return!1;sessionStorage.setItem(Mn,String(Date.now()))}catch{return!1}return location.reload(),!0}function K(e){let t=null,n=()=>t??=e().catch(e=>{throw t=null,e}),r=(0,U.lazy)(()=>n().catch(e=>{if(Nn())return new Promise(()=>{});throw e}));return Object.assign(r,{preload:()=>void n().catch(()=>{})})}function Pn(e){let t=window;t.requestIdleCallback?t.requestIdleCallback(e,{timeout:4e3}):setTimeout(e,1500)}var Fn=class extends U.Component{state={failed:!1};static getDerivedStateFromError(){return{failed:!0}}render(){return this.state.failed?(0,G.jsxs)(`div`,{role:`alert`,style:{display:`flex`,flexDirection:`column`,alignItems:`center`,justifyContent:`center`,gap:`1em`,minHeight:`100dvh`,padding:`1em`,textAlign:`center`,color:o.text},children:[(0,G.jsx)(`p`,{style:{margin:0},children:z(`화면을 불러오지 못했어요. 연결을 확인하고 새로 고침해 주세요`,`Couldn't load this screen. Check your connection and refresh.`)}),(0,G.jsx)(F,{$tone:`ice`,onClick:()=>location.reload(),children:z(`새로 고침`,`Refresh`)})]}):this.props.children}},In=e=>e===0?z(`선공`,`1st`):z(`후공`,`2nd`),Ln=e=>{let t=m(e);return t===`흑백 조커`?z(t,`Black joker`):t===`컬러 조커`?z(t,`Color joker`):t},Rn=(e,t)=>(st(e)?100+e:ce(e)*20+j(e))-(st(t)?100+t:ce(t)*20+j(t)),zn=new Map;function Bn(e=0){let t=zn.get(e);if(t)return t;let n=document.createElement(`canvas`);n.width=10,n.height=14;let r=n.getContext(`2d`);r.fillStyle=e===0?`#9fd4f5`:`#f5b0b8`,r.fillRect(0,0,10,14),r.fillStyle=e===0?`#1b3a63`:`#6a1f2c`,r.fillRect(1,1,8,12),r.fillStyle=e===0?`#bfe8ff`:`#ffd6dc`;for(let[e,t]of[[4,3],[5,3],[3,6],[6,6],[4,9],[5,9],[4,6],[5,6]])r.fillRect(e,t,1,1);let i=n.toDataURL();return zn.set(e,i),i}function Vn({c:e,back:t=!1,small:n=!1}){return t||e===void 0?(0,G.jsx)(Kn,{"data-back":!0,"data-small":n,"aria-label":z(`뒷면`,`Card back`),children:(0,G.jsx)(`i`,{children:`❄`})}):st(e)?(0,G.jsxs)(Kn,{"data-joker":e===53?`color`:`black`,"data-small":n,children:[(0,G.jsx)(`span`,{className:`corner`,children:`JK`}),(0,G.jsx)(`b`,{children:`❄`}),(0,G.jsx)(`span`,{className:`name`,children:e===53?`COLOR`:`JOKER`})]}):(0,G.jsxs)(Kn,{"data-red":l(e),"data-small":n,children:[(0,G.jsxs)(`span`,{className:`corner`,children:[Rt[j(e)-1],(0,G.jsx)(`br`,{}),p[ce(e)]]}),(0,G.jsx)(`b`,{children:p[ce(e)]}),(0,G.jsxs)(`span`,{className:`corner end`,children:[Rt[j(e)-1],(0,G.jsx)(`br`,{}),p[ce(e)]]})]})}function Hn({game:e,playable:t,me:n,onMove:r}){let i=+(n===0),a=(0,U.useMemo)(()=>e.hands[n].slice().sort(Rn),[e,n]),o=t&&e.turn===n&&e.dealt&&e.result===null,[s,c]=(0,U.useState)(null),[l,u,d]=De();(0,U.useEffect)(()=>{o||c(null)},[o]);let f=(0,U.useRef)(null);(0,U.useEffect)(()=>{!e.dealt&&t&&e.turn===n&&f.current!==e&&(f.current=e,r(Vt+Math.floor(Math.random()*de)))},[e,t,n,r]);let m=(0,U.useRef)(e.moves.length);(0,U.useEffect)(()=>{c(null);let t=m.current;if(m.current=e.moves.length,e.moves.length!==t+1)return d();let n=e.moves.at(-1);if(n===1e3||n>=2048)return;let r=N(n);pe(r)?u(z(`공격 +${e.attack}!`,`Attack +${e.attack}!`),e.attack>=5):j(r)===7?u(z(`${p[M(n)]}로 바꿈`,`Suit changed to ${p[M(n)]}`)):It(r)&&e.result===null&&u(z(`한 번 더!`,`One more!`))},[e,u,d]);let h=`${e.hands[0].length===1}${e.hands[1].length===1}`;(0,U.useEffect)(()=>{e.dealt&&e.result===null&&h.includes(`true`)&&u(z(`원카드!`,`One card!`),!0)},[h]);let g=t=>{if(o&&_(e,t)){if(j(t)===7)return c(t);r(t)}},v=e.dealt?y(e):void 0,b=e.suit;return(0,G.jsxs)(Jn,{children:[(0,G.jsx)(`div`,{className:`stage`,children:(0,G.jsxs)(`div`,{className:`felt`,children:[(0,G.jsxs)(`div`,{className:`opp`,"aria-label":z(`상대 패 ${e.hands[i].length}장`,`Opponent hand: ${e.hands[i].length} cards`),children:[(0,G.jsx)(`div`,{className:`fan`,children:e.hands[i].slice(0,24).map((e,t)=>(0,G.jsx)(Vn,{back:!0,small:!0},t))}),(0,G.jsxs)(`small`,{children:[In(i),` ·`,` `,z(`${e.hands[i].length}장`,`${e.hands[i].length} cards`)]})]}),(0,G.jsxs)(`div`,{className:`mid`,children:[(0,G.jsxs)(`div`,{className:`deck`,"aria-label":z(`더미 ${e.deck.length}장`,`Deck: ${e.deck.length} cards`),children:[e.deck.length?(0,G.jsx)(`div`,{className:`stack`,style:{"--n":Math.min(8,Math.ceil(e.deck.length/6))},children:(0,G.jsx)(Vn,{back:!0})}):(0,G.jsx)(`div`,{className:`empty`}),(0,G.jsx)(`small`,{children:z(`${e.deck.length}장`,`${e.deck.length} cards`)})]}),(0,G.jsxs)(`div`,{className:`pile`,"aria-label":z(`바닥 카드`,`Discard pile`),children:[e.pile.slice(-3,-1).map((e,t)=>(0,G.jsx)(`div`,{className:`under`,style:{transform:`rotate(${Un(e)}deg)`},children:(0,G.jsx)(Vn,{c:e})},`${e}-${t}`)),v!==void 0&&(0,G.jsx)(Gn,{style:{"--r":`${Un(v)/3}deg`},children:(0,G.jsx)(Vn,{c:v})},e.moves.filter(e=>e<1e3).length)]}),(0,G.jsxs)(`div`,{className:`info`,children:[e.attack>0&&(0,G.jsxs)(qn,{"data-tone":`red`,children:[z(`공격`,`Attack`),` +`,e.attack]}),b!==null&&(0,G.jsx)(qn,{"data-red":b===1||b===2,children:z(`${p[b]} 만`,`${p[b]} only`)}),e.free&&e.attack===0&&(0,G.jsx)(qn,{children:z(`아무 카드나`,`Any card`)})]})]})]})}),(0,G.jsxs)(`div`,{className:`mine`,children:[(0,G.jsx)(`div`,{className:`hand`,"aria-label":z(`내 패`,`My hand`),children:a.map((t,n)=>{let r=o&&_(e,t),i=n-(a.length-1)/2,s=Math.min(4,40/Math.max(1,a.length));return(0,G.jsx)(`button`,{className:`cardBtn`,style:{"--r":`${i*s}deg`,"--y":`${i*i*s/40}em`},"data-ok":r,disabled:!r,onClick:()=>g(t),"aria-label":Ln(t),children:(0,G.jsx)(Vn,{c:t})},`${t}-${n}`)})}),(0,G.jsxs)(`div`,{className:`act`,children:[(0,G.jsx)(F,{$tone:e.attack>0?`red`:void 0,disabled:!o,onClick:()=>r(Le),children:e.attack>0?z(`공격 받기 +${e.attack}`,`Take attack +${e.attack}`):z(`카드 받기`,`Draw card`)}),(0,G.jsx)(`small`,{children:z(`내 패 ${a.length}장`,`My hand: ${a.length} cards`)})]})]}),s!==null&&(0,G.jsxs)(Yn,{role:`dialog`,"aria-label":z(`바꿀 무늬`,`Choose suit`),children:[(0,G.jsx)(`span`,{children:z(`바꿀 무늬`,`Choose suit`)}),p.map((e,t)=>(0,G.jsx)(F,{"data-red":t===1||t===2,onClick:()=>{c(null),r(s|t+1<<6)},children:e},e)),(0,G.jsx)(F,{onClick:()=>c(null),children:z(`취소`,`Cancel`)})]}),l]})}var Un=e=>e*37%17-8,Wn=r`
  0% { transform: translateY(-60%) scale(1.3) rotate(-14deg); opacity: 0.2; }
  60% { transform: translateY(4%) scale(0.96) rotate(var(--r, 0deg)); opacity: 1; }
  100% { transform: rotate(var(--r, 0deg)); }
`,Gn=t.div`
  position: relative;
  animation: ${Wn} 0.28s steps(6) both;
  @media (prefers-reduced-motion: reduce) {
    animation: none;
  }
`,Kn=t.div`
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
`,qn=t.span`
  padding: 0.2em 0.55em;
  font-size: 0.85em;
  color: ${o.text};
  background: ${o.panel};
  ${V(o.line)}
  &[data-tone='red'] {
    color: #ffd6dc;
    background: #5a1a2a;
  }
  &[data-red='true'] {
    color: #ff8a9a;
  }
`,Jn=t.div`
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
    color: ${o.sub};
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
    border: 2px dashed ${o.line};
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
`,Yn=t.div`
  position: absolute;
  left: 50%;
  top: 45%;
  transform: translate(-50%, -50%);
  z-index: 10;
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 10px 12px;
  background: ${o.panel};
  ${V(o.accent,`#040a16`)}
  span {
    margin-right: 4px;
    color: ${o.ice};
  }
  button {
    padding: 0 0.6em;
    font-size: 1.2em;
  }
  button[data-red='true'] {
    color: #ff8a9a;
  }
`,Xn=e=>e[Math.floor(Math.random()*e.length)],Zn=e=>((Math.random()+Math.random()+Math.random())/3-.5)*e*3.4,Qn=e=>Math.max(0,Math.min(8,e)),$n=null;function er(){let e=Math.random();return e<.3?0:e<.72?1:e<.9?2:3}function tr(){let e=Array.from({length:12},(e,t)=>t+1).sort(()=>Math.random()-.5);return{throws:+(Math.random()<.25),slot:er(),bats:+(Math.random()<.3),pitches:[0,e[0],e[1]]}}function nr(e,t,n){let r=[],i=R(),a={...e};for(let e of t.moves)Ue(i)===n&&(b(e)?(a.throws=L(e),a.slot=St(e),r.includes(Ot(e))||r.push(Ot(e))):E(e)&&(a.bats=me(e))),i=_e(i,e)??i;for(let t of e.pitches)r.length<3&&!r.includes(t)&&r.push(t);return a.pitches=r.slice(0,3),a}var rr=null;function ir(e,t){return(!$n||e.moves.length===0&&e!==rr)&&($n=tr(),e.moves.length===0?rr=e:$n=nr($n,e,t)),$n}var ar=(e,t)=>{let n=ir(e,t);return Se(n.bats,n.throws,n.slot)},or=(e,t)=>Array.from({length:t-e+1},(t,n)=>e+n),sr=or(3,5).flatMap(e=>or(3,5).map(t=>B(e,t))),cr=[B(2,2),B(2,6),B(6,2),B(6,6)],lr=or(3,5).flatMap(e=>[B(2,e),B(6,e),B(e,2),B(e,6)]),ur=or(2,6).flatMap(e=>[B(1,e),B(7,e),B(e,1),B(e,7)]),dr=e=>{let t=e=>e<2?2-e:e>6?e-6:0;return Math.max(t(P(e)),t(h(e)))},fr={easy:[.25,.75],normal:[.12,.5],hard:[.05,.32]};function pr(e,t){let n=ir(e,Ue(e)),r=e.last&&e.last.pitch!==99?Ot(e.last.pitch):-1,i=e.strikes>e.balls,a=e.balls>=3||e.balls>e.strikes+1,o=n.pitches.filter(e=>(e!==r||Math.random()<.3)&&(e!==6||i&&Math.random()<.4)),s=Xn(o.length?o:[0]),c;c=Xn(t===`easy`?Math.random()<.75?[zt,...sr]:ur:a?t===`hard`?[...lr,...cr]:sr:i?Math.random()<(t===`hard`?.55:.4)?ur:cr:Math.random()<.2?ur:[...cr,...lr,...t===`hard`?[]:sr]),[1,3,7,8,10,12].includes(s)&&P(c)<=3&&(c=B(8-P(c),h(c)));let l=n.throws===1?8-h(c):h(c);[2,5,11].includes(s)&&l<=3&&Math.random()<.6&&(c=B(P(c),8-h(c)));let[u,d]=fr[t],f=u+Math.random()*(d-u);return ye(s,C(c,f,s),k(f),n.throws,n.slot)}var mr={easy:{judge:.7,aim:.5,sd:70,chase:.5},normal:{judge:.84,aim:.68,sd:42,chase:.35},hard:{judge:.93,aim:.82,sd:26,chase:.2}};function hr(e,t){let n=e.pending,r=pt(n),i=Ot(n),a=mr[t],o=ir(e,Ue(e)),s=i!==0,c=u(r)?sr.includes(r)?0:cr.includes(r)?.12:.06:dr(r)===1?.12:-.08,l=St(n)>=2&&L(n)===o.bats?.05:0,d=Math.max(.4,Math.min(.98,a.judge-c-l-(s?.08:0)));if(!((Math.random()<d?u(r):!u(r))||e.strikes===2&&Math.random()<a.chase)||e.balls===3&&e.strikes<2&&Math.random()<.35)return 0;let f=Math.random()<a.aim-(s?.12:0)-(i===9?.05:0),p=f?P(r):Qn(P(r)+(Math.random()<.5?-1:1)),m=f?h(r):Qn(h(r)+Math.round(Zn(1))),g=[0,-18,0,-16,8,4,-26,-10,0,-16,-6,-12,-10][i],_=a.sd*(s?1.3:1)*(1+(Ee(n)-2)*.12),v=Math.round(9+(g+Zn(_))/20),y=o.bats===1?8-h(r):h(r),b={easy:.2,normal:.4,hard:.6}[t],x=Math.random()<b?y<=3?1:y>=5?2:0:0;return ke(B(p,m),Math.max(0,Math.min(18,v)),x,o.bats)}function gr(e,t){return e.pending===null?pr(e,t):hr(e,t)}function _r(e){return t=>{if(t<e[0][0]||t>e[e.length-1][0])return-1;for(let n=1;n<e.length;n++){let[r,i]=e[n];if(t<=r){let[a,o]=e[n-1];return o+(i-o)*(t-a)/Math.max(1e-6,r-a)}}return-1}}function vr(e,t,n,r){let i=Math.hypot(e[0],e[2])-t(Math.min(r,Math.max(n,e[1]))),a=Math.max(n-e[1],e[1]-r);return a>0?Math.hypot(Math.max(i,0),a):i}var yr=(e,t,n)=>Math.hypot(e[0]-t[0],e[1]-t[1],e[2]-t[2])-n;function br(e,t,n){let r=[Math.abs(e[0]-t[0])-n[0],Math.abs(e[1]-t[1])-n[1],Math.abs(e[2]-t[2])-n[2]];return Math.hypot(Math.max(r[0],0),Math.max(r[1],0),Math.max(r[2],0))+Math.min(Math.max(r[0],r[1],r[2]),0)}function xr(e,t,n){let r=1/0,i=!1;for(let a=0,o=n.length-1;a<n.length;o=a++){let[s,c]=n[a],[l,u]=n[o],d=s-l,f=c-u,p=Math.min(1,Math.max(0,((e-l)*d+(t-u)*f)/(d*d+f*f)));r=Math.min(r,Math.hypot(e-l-d*p,t-u-f*p)),c>t!=u>t&&e<(l-s)*(t-c)/(u-c)+s&&(i=!i)}return i?-r:r}var Sr=[[0,.44],[.07,.44],[.09,.39],[.12,.36],[.15,.38],[.19,.31]],Cr=_r([[0,.37],[.06,.37],[.08,.32],[.11,.3],[.14,.32],[.18,.25],[.5,.12],[.53,.21],[.58,.21],[.61,.1],[.66,.1]]),wr=_r([...Sr,[.24,.28],[.82,.24],[.86,.32],[1.12,.32]]),Tr=_r([...Sr,[.26,.28],[.3,.27]]),Er=_r([...Sr,[.24,.26],[.74,.14],[.79,.23],[.83,.23],[.87,.13],[.9,.13]]),Dr=_r([...Sr,[.24,.27],[.9,.15],[.94,.25],[.98,.25],[1.02,.16],[1.1,.19],[1.32,.31]]),Or=_r([...Sr,[.24,.27],[.92,.15],[.96,.26],[1,.26],[1.04,.17],[1.14,.21],[1.34,.28],[1.4,.27],[1.43,.17]]),kr=[[.28,.3],[.31,.55],[.31,.8],[.25,.98],[.16,1.12],[.15,1.35],[.05,1.22],[-.02,1.2],[-.14,1.14],[-.3,1],[-.42,.88],[-.47,.8],[-.45,.74],[-.36,.73],[-.41,.68],[-.32,.63],[-.16,.67],[-.06,.6],[-.12,.5],[-.25,.3]],Ar={p:{h:.98,sdf:e=>Math.min(vr(e,Cr,0,.66),yr(e,[0,.8,0],.17))},r:{h:1.12,sdf(e){let t=vr(e,wr,0,1.12);return t=Math.max(t,-vr(e,()=>.22,1.04,1.3)),e[1]>.98&&(t=Math.max(t,-Math.min(br(e,[0,1.15,0],[.07,.17,.5]),br(e,[0,1.15,0],[.5,.17,.07])))),t}},n:{h:1.36,sdf(e){let t=Math.min(1,Math.max(0,(e[0]+.45)/.7)),n=.035*Math.exp(-((e[0]+.1)**2+(e[1]-.86)**2)/.012),r=.075+.07*t+n;e[1]>1.2&&(r*=.55);let i=Math.max(xr(e[0],e[1],kr),Math.abs(e[2])-r)-.03;return Math.min(vr(e,Tr,0,.3),i)},mark(e){if(Math.abs(e[2])>.04&&Math.hypot(e[0]+.42,e[1]-.83)<.026)return!0;if(e[0]>.12&&e[1]>.5&&e[1]<1.1&&xr(e[0],e[1],kr)>-.06){let t=(e[1]-e[0]*.5)*8;return t-Math.floor(t)<.22}return!1}},b:{h:1.4,sdf(e){let t=vr(e,e=>.19*Math.max(0,Math.sin(Math.PI*(e-.88)/.46))**.75,.88,1.32);return Math.min(vr(e,Er,0,.9),t,yr(e,[0,1.36,0],.07))},mark:e=>e[2]>.04&&e[1]>.98&&e[1]<1.22&&Math.abs(e[0]*.9+(e[1]-1.1))<.05},q:{h:1.52,sdf(e){let t=vr(e,Dr,0,1.32);if(e[1]>1.18){let n=Math.atan2(e[2],e[0])+Math.PI/6;Math.abs((n/(Math.PI/3)%1+1)%1-.5)*2>1-(e[1]-1.18)/.15&&(t=Math.max(t,.02))}for(let n=0;n<6;n++){let r=n*Math.PI/3-Math.PI/6;t=Math.min(t,yr(e,[Math.cos(r)*.28,1.36,Math.sin(r)*.28],.065))}return Math.min(t,yr(e,[0,1.28,0],.17),yr(e,[0,1.47,0],.07))}},k:{h:1.72,sdf(e){let t=Math.min(vr(e,Or,0,1.43),yr(e,[0,1.42,0],.13)),n=Math.min(br(e,[0,1.6,0],[.07,.13,.06]),br(e,[0,1.63,0],[.16,.055,.06]));return Math.min(t,n)}}},jr=28*Math.PI/180,Mr=Math.sin(jr),Nr=Math.cos(jr),q=[0,-Mr,-Nr],Pr=(()=>{let e=[-.55,.75,.45],t=Math.hypot(...e);return e.map(e=>e/t)})(),Fr=(()=>{let e=[Pr[0]-q[0],Pr[1]-q[1],Pr[2]-q[2]],t=Math.hypot(...e);return e.map(e=>e/t)})(),Ir=[0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5].map(e=>(e+.5)/16),Lr={w:[`#2b4e6c`,`#4f7898`,`#7499b8`,`#9cbdd6`,`#c4dcee`,`#e6f2fb`,`#ffffff`,`#ffffff`],b:[`#02050b`,`#060e1b`,`#0c1a2f`,`#142946`,`#1d3b63`,`#2a5585`,`#3d77b3`,`#9fe6ff`]};function Rr(e,t,n,r){let i=[t,n*Nr+2*Mr,-n*Mr+2*Nr],a=0;for(let t=0;t<90;t++){let t=[i[0]+q[0]*a,i[1]+q[1]*a,i[2]+q[2]*a];if(t[1]<-.02||a>4+r)return null;let n=e(t);if(n<.0015)return t;a+=Math.max(n*.8,.003)}return null}function zr(e,t){let n=.004,r=[e([t[0]+n,t[1],t[2]])-e([t[0]-n,t[1],t[2]]),e([t[0],t[1]+n,t[2]])-e([t[0],t[1]-n,t[2]]),e([t[0],t[1],t[2]+n])-e([t[0],t[1],t[2]-n])],i=Math.hypot(...r)||1;return[r[0]/i,r[1]/i,r[2]/i]}var Br=new Map;function Vr(e,t,n){let r=`${e}${t}${n}`,i=Br.get(r);if(i)return i;let a=Ar[t],o=(n-2)/.92,s=Math.ceil((a.h*Nr+.9*Mr)*o)+3,c=document.createElement(`canvas`);c.width=n,c.height=s;let l=c.getContext(`2d`),u=l.createImageData(n,s),d=Lr[e].map(e=>[1,3,5].map(t=>parseInt(e.slice(t,t+2),16))),f=new Int8Array(n*s),p=new Float32Array(n*s).fill(1/0);for(let t=0;t<s;t++)for(let r=0;r<n;r++){let i=(r+.5-n/2)/o,c=(s-1.5-t)/o-.44*Mr,l=Rr(a.sdf,i,c,a.h);if(!l)continue;let u=t*n+r;if(p[u]=l[0]*q[0]+l[1]*q[1]+l[2]*q[2],a.mark?.(l)){f[u]=-1;continue}let d=zr(a.sdf,l),m=Math.max(0,d[0]*Pr[0]+d[1]*Pr[1]+d[2]*Pr[2]),h=Math.max(0,d[0]*Fr[0]+d[1]*Fr[1]+d[2]*Fr[2])**28,g=(1-Math.abs(d[0]*q[0]+d[1]*q[1]+d[2]*q[2]))**3,_=.75+.25*Math.min(1,l[1]/.18),v=(.1+.9*m)*_+(e===`b`?g*.35:g*.08),y=Math.min(5.999,Math.max(0,v*5.6)),b=1+Math.floor(y),x=y-Math.floor(y);(Math.abs(x-.5)<.22&&x>Ir[t%4*4+r%4]&&b<6||x>=.72&&b<6)&&b++,h>.55&&(b=7),f[u]=b}let m=(e,t)=>e<0||t<0||e>=n||t>=s?0:f[t*n+e];for(let e=0;e<s;e++)for(let t=0;t<n;t++){let r=e*n+t,i=f[r];if(i===0)continue;let a=!m(t-1,e)||!m(t+1,e)||!m(t,e-1)||!m(t,e+1),o=!1;for(let[i,a]of[[1,0],[0,1]]){let c=(e+a)*n+t+i;t+i<n&&e+a<s&&f[c]!==0&&Math.abs(p[c]-p[r])>.09&&p[c]<p[r]&&(o=!0)}i===-1||a?i=0:o&&(i=Math.max(1,i-3));let c=r*4,l=d[i];u.data[c]=l[0],u.data[c+1]=l[1],u.data[c+2]=l[2],u.data[c+3]=255}return l.putImageData(u,0,0),Br.set(r,c),c}var Hr=8;function Ur(e){let t=e?20:15,n=e?4:12,r={x:4,y:10,w:176,h:t*8+16};return{cw:20,ch:t,x0:r.x+Hr,y0:r.y+Hr,top:r,depth:n,w:r.w+8,h:10+r.h+n+14}}var Wr=(e,t,n)=>n?(7-e)*8+(7-t):e*8+t,Gr=(e,t)=>{let n=e>>3,r=e&7;return t?{row:7-n,col:7-r}:{row:n,col:r}};function Kr(e,t,n,r){let i=Math.floor((t-e.x0)/e.cw),a=Math.floor((n-e.y0)/e.ch);return i<0||a<0||i>7||a>7?null:Wr(a,i,r)}var J=(e,t,n,r,i=1,a=1)=>{e.fillStyle=r,e.fillRect(Math.round(t),Math.round(n),i,a)},qr={a:[`.#.`,`#.#`,`###`,`#.#`,`#.#`],b:[`##.`,`#.#`,`##.`,`#.#`,`##.`],c:[`.##`,`#..`,`#..`,`#..`,`.##`],d:[`##.`,`#.#`,`#.#`,`#.#`,`##.`],e:[`###`,`#..`,`##.`,`#..`,`###`],f:[`###`,`#..`,`##.`,`#..`,`#..`],g:[`.##`,`#..`,`#.#`,`#.#`,`.##`],h:[`#.#`,`#.#`,`###`,`#.#`,`#.#`],1:[`.#.`,`##.`,`.#.`,`.#.`,`###`],2:[`##.`,`..#`,`.#.`,`#..`,`###`],3:[`##.`,`..#`,`.#.`,`..#`,`##.`],4:[`#.#`,`#.#`,`###`,`..#`,`..#`],5:[`###`,`#..`,`##.`,`..#`,`##.`],6:[`.##`,`#..`,`###`,`#.#`,`###`],7:[`###`,`..#`,`.#.`,`.#.`,`.#.`],8:[`###`,`#.#`,`###`,`#.#`,`###`]};function Jr(e,t,n,r,i){qr[t]?.forEach((t,a)=>[...t].forEach((t,o)=>t===`#`&&J(e,n+o,r+a,i)))}var Yr=`#e2f3fc`,Xr=`#9ccbe7`;function Zr(e,t,n=!0){let r=document.createElement(`canvas`);r.width=e.w,r.height=e.h;let i=r.getContext(`2d`),a=vt(64),{x:o,y:s,w:c,h:l}=e.top;for(let t=0;t<4;t++)i.globalAlpha=.18+t*.08,J(i,o+4+t*2,s+l+e.depth+3+t,`#020810`,c-8-t*4,4-t);i.globalAlpha=1;for(let t=0;t<e.depth;t++)J(i,o,s+l+t,H.face[Math.min(H.face.length-1,Math.floor(t/e.depth*H.face.length))],c,1);for(let t=0;t<c;t+=3+Math.floor(a()*5))J(i,o+t,s+l+1+Math.floor(a()*3),`rgba(255,255,255,0.18)`,1,2+Math.floor(a()*Math.max(1,e.depth-3)));J(i,o,s+l,`#c4e4f6`,c,1);for(let t=3;t<c-3;t+=4+Math.floor(a()*7)){let n=2+Math.floor(a()*6);for(let r=0;r<n;r++)J(i,o+t,s+l+e.depth+r,r<n-1?H.icicleDark:H.icicle,r<n-2?2:1,1)}J(i,o,s,H.ice2,c,l);for(let e=0;e<c*l/10;e++){let e=a();J(i,o+Math.floor(a()*c),s+Math.floor(a()*l),e<.5?H.ice0:H.ice3)}J(i,o,s,`#ffffff`,c,1),J(i,o,s,`#ffffff`,1,l),J(i,o+c-1,s,H.ice3,1,l);for(let t=0;t<8;t++)for(let n=0;n<8;n++){let r=(t+n)%2==0,o=e.x0+n*e.cw,s=e.y0+t*e.ch;J(i,o,s,r?Yr:Xr,e.cw,e.ch);for(let t=0;t<6;t++)J(i,o+Math.floor(a()*e.cw),s+Math.floor(a()*e.ch),r?`#f4fbff`:`#b4d9ef`);J(i,o,s+e.ch-1,r?`#cbe5f4`:`#89bcdb`,e.cw,1)}J(i,e.x0-1,e.y0-1,H.groove,e.cw*8+2,1),J(i,e.x0-1,e.y0+e.ch*8,H.grooveLight,e.cw*8+2,1),J(i,e.x0-1,e.y0-1,H.groove,1,e.ch*8+2),J(i,e.x0+e.cw*8,e.y0-1,H.grooveLight,1,e.ch*8+2);for(let r=0;r<8&&n;r++){let n=`abcdefgh`[t?7-r:r],a=String(t?r+1:8-r);Jr(i,n,e.x0+r*e.cw+e.cw/2-1,e.y0+e.ch*8+2,H.groove),Jr(i,a,o+2,e.y0+r*e.ch+Math.floor(e.ch/2)-2,H.groove)}let u=(e,t,n)=>{J(i,e,t,H.snow,n,2),J(i,e+1,t-1,H.snow,n-2,1),J(i,e,t+2,H.snowShade,n,1)};return u(o-1,s-1,9),u(o+c-8,s-1,9),r}function Qr(e,t,n,r,i,a,o=0,s=`all`,c=!0,l=.45){let u=Vr(t,n,Math.max(8,Math.round(19*a))),d=u.width,f=u.height,p=Math.round(r-d/2),m=Math.round(i),h=m-f+1-Math.round(o);if(s!==`piece`){c&&(e.save(),e.globalAlpha=.11*Math.max(.3,1-o/(14*a)),e.translate(p,m+1+Math.round(o*.6)),e.scale(1,-.45),e.drawImage(u,0,-f),e.restore());let t=Math.max(.55,1-o/(26*a)),n=d*.44*t,i=Math.max(1,n*l);ut(e,r+d*.08,m-i*.15,n,i,Math.max(.12,.32-o/(28*a)))}return s!==`under`&&e.drawImage(u,p,h),{left:p,top:h,w:d,h:f,sprite:u}}var $r=new Map,ei=(e,t)=>{let n=e+t,r=$r.get(n);return r||$r.set(n,r=Vr(e,t,18).toDataURL()),r},ti=e=>ei(e,`k`),ni=(e,t)=>ei(e,t);function ri(){let e={x:6,y:12,w:232,h:248};return{cw:25,ch:24,x0:e.x+16,y0:e.y+16,top:e,depth:4,w:244,h:278}}var ii=(e,t,n)=>({x:e.x0+n*e.cw,y:e.y0+t*e.ch});function ai(e,t,n){let r=(e,t)=>ii(n,e,t);for(let t=0;t<10;t++){let n=r(t,0),i=r(t,8);e(n.x,n.y,i.x,i.y)}for(let t=0;t<9;t++){let n=r(0,t),i=r(9,t);e(n.x,n.y,i.x,i.y)}for(let[t,n]of[[0,2],[7,9]]){let i=r(t,3),a=r(n,5);e(i.x,i.y,a.x,a.y);let o=r(t,5),s=r(n,3);e(o.x,o.y,s.x,s.y)}let i=[[2,1],[2,7],[7,1],[7,7]];for(let e of[0,2,4,6,8])i.push([3,e],[6,e]);for(let[e,n]of i)for(let i of[-1,1])for(let a of[-1,1]){if(n===0&&i<0||n===8&&i>0)continue;let o=r(e,n);t(o.x,o.y,i,a)}}function oi(e,t){let n=Ct(e,!1);if(!t)return n;let r=n.getContext(`2d`),i=(e,t,n,i=1,a=1)=>{r.fillStyle=n,r.fillRect(Math.round(e),Math.round(t),i,a)};return ai((e,t,n,r)=>{let a=Math.max(Math.abs(n-e),Math.abs(r-t));for(let o=0;o<=a;o++){let s=e+(n-e)*o/a,c=t+(r-t)*o/a;t===r&&i(s,c+1,H.grooveLight),i(s,c,H.groove)}},(e,t,n,r)=>{i(e+n*3,t+r*3,H.groove,1,1),i(e+n*3,t+r*4,H.groove,1,1),i(e+n*4,t+r*3,H.groove,1,1)},e),n}var si={k:25,r:22,c:22,h:22,e:22,a:19,p:19},ci={k:21,r:19,c:19,h:19,e:19,a:17,p:17},li={c:{k:`楚`,a:`士`,e:`象`,h:`馬`,r:`車`,c:`包`,p:`卒`},h:{k:`漢`,a:`士`,e:`象`,h:`馬`,r:`車`,c:`包`,p:`兵`}},ui=[`#22446a`,`#36608a`,`#5582ad`,`#79a6cb`,`#9fc6e2`,`#c4def0`,`#e2f0fa`,`#f7fcff`],di=`#142b45`,fi={c:{text:`#1452a6`,band:`#4f8fd6`,bandDark:`#2d64a8`},h:{text:`#c0202f`,band:`#e0606e`,bandDark:`#a83442`}},pi=(()=>{let e=[-.5,.72,.3],t=Math.hypot(e[0],e[1],e[2]);return e.map(e=>e/t)})(),mi=[0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5],hi=!1,gi=()=>hi;function _i(e){hi||typeof document>`u`||document.fonts?.load(`12px Galmuri11`,`楚漢車包馬象士卒兵`).then(()=>{hi=!0,xi.clear(),e()}).catch(()=>{})}var vi=new Map;function yi(e,t){let n=`${e}${t}${hi}`,r=vi.get(n);if(r)return r;let i=document.createElement(`canvas`);i.width=16,i.height=16;let a=i.getContext(`2d`);a.font=`12px Galmuri11`,a.textBaseline=`top`,a.fillStyle=t,a.fillText(e,2,2);let o=a.getImageData(0,0,16,16),s=16,c=-1,l=16,u=-1;for(let e=0;e<16;e++)for(let t=0;t<16;t++){let n=(e*16+t)*4+3;o.data[n]=o.data[n]>=110?255:0,o.data[n]&&(s=Math.min(s,t),c=Math.max(c,t),l=Math.min(l,e),u=Math.max(u,e))}a.putImageData(o,0,0);let d=document.createElement(`canvas`);return c<0?d.width=d.height=1:(d.width=c-s+1,d.height=u-l+1,d.getContext(`2d`).drawImage(i,-s,-l)),vi.set(n,d),d}function bi(e,t){let n=document.createElement(`canvas`);n.width=e.width,n.height=e.height;let r=n.getContext(`2d`);return r.drawImage(e,0,0),r.globalCompositeOperation=`source-in`,r.fillStyle=t,r.fillRect(0,0,n.width,n.height),n}var xi=new Map,Si=(e,t)=>Math.max(ci[e],Math.round(si[e]*t))|1;function Ci(e,t){let n=Math.abs(e),r=Math.abs(t),i=(n+r)/1.58;return i>=n&&i>=r?{r:i,n:[Math.sign(e)*Math.SQRT1_2,Math.sign(t)*Math.SQRT1_2]}:n>=r?{r:n,n:[Math.sign(e),0]}:{r,n:[0,Math.sign(t)]}}function wi(e,t,n){let r=Math.max(.76,Math.round(n*20)/20),i=`${e}${t}x${r}${hi}`,a=xi.get(i);if(a)return a;let o=s(e),c=A(e),l=fi[o],u=Math.round(t*r),d=Math.sqrt(1-r*r),f=Math.max(3,Math.round(t*.42*d)),p=u+f,m=document.createElement(`canvas`);m.width=t,m.height=p;let h=m.getContext(`2d`),g=h.createImageData(t,p),_=(e,n,r)=>{let i=(n*t+e)*4;g.data[i]=parseInt(r.slice(1,3),16),g.data[i+1]=parseInt(r.slice(3,5),16),g.data[i+2]=parseInt(r.slice(5,7),16),g.data[i+3]=255},v=(e,t,n)=>{let r=Math.max(0,Math.min(.999,n))*(ui.length-1),i=Math.floor(r),a=mi[(t&3)*4+(e&3)]/16;return ui[Math.min(ui.length-1,i+ +(r-i>a))]},y=e=>.28+.72*Math.max(0,e[0]*pi[0]+e[1]*pi[1]+e[2]*pi[2]),b=(e,n)=>Ci((e+.5-t/2)/(t/2),(n+.5-u/2)/(u/2)),x=[];for(let e=0;e<t;e++){x[e]=-1;for(let t=u-1;t>=0;t--)if(b(e,t).r<=1){x[e]=t;break}}let S=(e,n)=>e>=0&&e<t&&n>=0&&n<u&&b(e,n).r<=1,C=(e,n)=>e>=0&&e<t&&x[e]>=0&&n>x[e]&&n<=x[e]+f&&n<p,w=(e,t)=>S(e,t)||C(e,t),T=2/(t/2),ee=Math.round(f*.42);for(let e=0;e<p;e++)for(let n=0;n<t;n++){if(!w(n,e))continue;if(!w(n-1,e)||!w(n+1,e)||!w(n,e-1)||!w(n,e+1)){_(n,e,di);continue}if(S(n,e)){let r=b(n,e);if(r.r>1-T){let t=[r.n[0]*.75,.66,r.n[1]*.75];_(n,e,v(n,e,y(t)+.05))}else{let r=(n+.5-t/2)/(t/2),i=(e+.5-u/2)/(u/2);_(n,e,v(n,e,y([0,1,0])-.03-.06*(r+i)))}continue}let r=(n+.5-t/2)/(t/2),i=Math.abs(r)<=.5800000000000001?[0,0,1]:[Math.sign(r)*Math.SQRT1_2,0,Math.SQRT1_2],a=(e-x[n])/f;if(e-x[n]===ee){_(n,e,y(i)>.5?l.band:l.bandDark);continue}let o=e-x[n]===1?.16:0;_(n,e,v(n,e,y(i)*(1-.38*a)+o))}h.putImageData(g,0,0),h.fillStyle=`#ffffff`;let te=Math.round(t*.26),E=Math.round(u*.16);S(te,E)&&h.fillRect(te,E,Math.max(2,Math.round(t*.12)),1);let D=yi(li[o][c],l.text),O=Math.round((t-D.width)/2),k=Math.round((u-D.height)/2);return h.drawImage(bi(D,ui[7]),O+1,k+1),h.drawImage(D,O,k),xi.set(i,m),m}function Ti(e,t,n,r,i,a,o=0,s=`all`,c=!0,l=1){let u=Si(A(t),i),d=wi(t,u,a),f=Math.round(n-u/2),p=Math.round(r+u*Math.max(.76,a)/2+1),m=p-d.height-Math.round(o);if(s!==`piece`&&l===1){c&&(e.save(),e.globalAlpha=.11*Math.max(.3,1-o/(12*i)),e.translate(f,p+Math.round(o*.6)),e.scale(1,-.5),e.drawImage(d,0,-d.height),e.restore());let t=Math.max(.55,1-o/(24*i)),r=u/2*.98*t;ut(e,n+u*.08,p-u*a/2,r,Math.max(1,r*a),Math.max(.12,.32-o/(25*i)))}return s!==`under`&&(e.globalAlpha=l,e.drawImage(d,f,m),e.globalAlpha=1),{left:f,top:m,w:u,h:d.height,sprite:d}}var Ei=new Map;function Di(e){let t=e+hi,n=Ei.get(t);return n||(n=wi(e,Si(A(e),.85),.9).toDataURL(),hi&&Ei.set(t,n)),n}var Oi=K(()=>W(()=>import(`./Board-AS4kg-HW.js`),__vite__mapDeps([2,1,3,4,5,6]),import.meta.url)),ki=K(()=>W(()=>import(`./BattleBoard-h8QmolAn.js`),__vite__mapDeps([7,1,3,4,5,6]),import.meta.url)),Ai=K(()=>W(()=>import(`./ChessBoard-DZanL8Mj.js`),__vite__mapDeps([8,1,3,4,6,5]),import.meta.url)),ji=K(()=>W(()=>import(`./JanggiBoard-D8b7uf32.js`),__vite__mapDeps([9,1,3,4,6,5]),import.meta.url)),Mi=K(()=>W(()=>import(`./OthelloBoard-BTn2vP0u.js`),__vite__mapDeps([10,1,3,4,6,5]),import.meta.url)),Ni=K(()=>W(()=>import(`./BaseballBoard-DcvspMIx.js`),__vite__mapDeps([11,1,3,4,6]),import.meta.url)),Pi=()=>[Oi,ki,Ai,ji,Mi,Ni].forEach(e=>e.preload()),Fi={omok:`Gomoku`,othello:`Othello`,chess:`Chess`,janggi:`Janggi`,onecard:`One Card`,battle:`Battleship`,baseball:`Baseball`},Y=e=>e===`tetris`?z(`테트리스`,`Tetris`):z($e[e].name,Fi[e]),Ii={흑:`Black`,백:`White`,초:`Cho`,한:`Han`,선공:`1st`,후공:`2nd`,홈:`Home`,원정:`Away`},X=(e,t)=>{let n=$e[e].sides[t];return z(n,Ii[n]??n)},Li=[`baseball`,`chess`,`omok`,`othello`,`janggi`,`onecard`,`battle`],Ri=[...Li,`tetris`],zi={easy:`쉬움`,normal:`보통`,hard:`어려움`},Bi={easy:`Easy`,normal:`Normal`,hard:`Hard`},Vi=e=>z(zi[e],Bi[e]),Hi=(e,t)=>e>t?e-t:void 0,Ui={p:1,n:3,b:3,r:5,q:9,k:0},Wi=e=>Ze(e===0?`black`:`white`),Gi=e=>{let t=dt(e,`black`),n=dt(e,`white`);return z(`흑 ${t} : 백 ${n}`,`Black ${t} : White ${n}`)},Z={omok:{icon:Wi,Board:({game:e,playable:t,flat:n,onMove:r})=>(0,G.jsx)(Oi,{game:e,playable:t,onPlace:r,flat:n}),views3d:!0,hotSeat:!0,note:()=>``,reason:e=>e.result===`draw`?z(`판이 가득 찼어요`,`Board is full`):z(`다섯 줄 완성`,`Five in a row`),cpuDelay:()=>380+Math.random()*320},othello:{icon:Wi,Board:({game:e,playable:t,flat:n,onMove:r})=>(0,G.jsx)(Mi,{game:e,playable:t,onMove:r,flat:n}),views3d:!0,hotSeat:!0,note:e=>` · ${Gi(e)}`,reason:e=>Gi(e),cpuDelay:()=>300},chess:{icon:e=>ti(e===0?`w`:`b`),Board:({game:e,playable:t,me:n,hotSeat:r,flat:i,onMove:a})=>(0,G.jsx)(Ai,{game:e,playable:t,me:r?e.turn:n===0?`w`:`b`,onMove:a,flat:i,flip:!r&&n===1}),views3d:!0,hotSeat:!0,note:e=>!e.result&&gt(e)?z(` · 체크!`,` · Check!`):``,reason:e=>He(e.reason??``),took:(e,t)=>{let n=Tt(e),r=t===0?n.b:n.w,i=t===0?n.w:n.b,a=e=>e.reduce((e,t)=>e+Ui[t],0);return{took:r.map(e=>ni(t===0?`b`:`w`,e)),lead:Hi(a(r),a(i))}},cpuDelay:()=>300},janggi:{icon:e=>Di(e===0?`K`:`k`),Board:({game:e,playable:t,me:n,hotSeat:r,flat:i,onMove:a})=>(0,G.jsx)(ji,{game:e,playable:t,me:r?e.turn:n===0?`c`:`h`,onMove:a,flat:i,flip:!r&&n===1}),views3d:!0,hotSeat:!0,note:e=>{let t=e;return I(t)?z(` · 상차림`,` · Setup`):!t.result&&S(t)?z(` · 장군!`,` · Check!`):``},reason:e=>{let t=e,n=He(t.reason??``);return t.score?z(`${n} · 초 ${t.score[0]} : 한 ${t.score[1]}`,`${n} · Cho ${t.score[0]} : Han ${t.score[1]}`):n},took:(e,t)=>{let n=ve(e),r=t===0?n.h:n.c,i=t===0?n.c:n.h,a=e=>e.reduce((e,t)=>e+d[t],0);return{took:r.map(e=>Di(t===0?e:e.toUpperCase())),lead:Hi(a(r),a(i))}},cpuDelay:()=>300,extra:{label:`한수쉼`,move:te}},onecard:{icon:Bn,Board:({game:e,playable:t,me:n,onMove:r})=>(0,G.jsx)(Hn,{game:e,playable:t,me:n,onMove:r}),views3d:!1,hotSeat:!1,note:()=>``,reason:e=>He(e.reason??``),cpuDelay:()=>450},battle:{icon:Bn,Board:({game:e,playable:t,me:n,onMove:r})=>(0,G.jsx)(ki,{game:e,playable:t,me:n,onMove:r}),views3d:!1,hotSeat:!1,note:e=>Be(e)?z(` · 배 놓기`,` · Placing ships`):``,reason:()=>z(`배를 모두 가라앉혔어요`,`All ships sunk`),cpuDelay:()=>420},baseball:{icon:Bn,Board:({game:e,playable:t,me:n,onMove:r,peer:i,onTell:a})=>(0,G.jsx)(Ni,{game:e,playable:t,me:n,onMove:r,peer:i??null,onTell:a}),cpuTell:(e,t)=>ar(e,t),views3d:!1,hotSeat:!1,note:()=>``,resultDelay:4200,reason:e=>{let t=e;return z(`${He(t.reason??``)} · 원정 ${t.runs[1]} : 홈 ${t.runs[0]}`,`${He(t.reason??``)} · Away ${t.runs[1]} : Home ${t.runs[0]}`)},quietMoves:!0,cpuDelay:e=>{let t=e;if(t.pending!==null)return 550;let n=!!t.last&&t.outs===0&&t.balls===0&&t.strikes===0&&(t.last.outcome===`out`||t.last.outcome===`strikeout`);return 2200+Math.random()*2800+(n?2500:0)}}},Ki=[],qi=!1;function Ji(e){e.key===`Escape`&&Ki.length&&(e.preventDefault(),Ki[Ki.length-1].current())}function Yi(e,t=!0){let n=(0,U.useRef)(e);n.current=e;let r=(0,U.useRef)(null);(0,U.useLayoutEffect)(()=>{t&&(r.current=document.activeElement)},[t]),(0,U.useEffect)(()=>{if(!t)return;qi||=(addEventListener(`keydown`,Ji),!0),Ki.push(n);let e=r.current;return()=>{let t=Ki.lastIndexOf(n);t>=0&&Ki.splice(t,1);let r=document.activeElement;e?.isConnected&&e!==document.body&&(!r||r===document.body)&&e.focus({preventScroll:!0})}},[t])}function Xi(){let[e,t]=(0,U.useState)(null),n=(0,U.useRef)(null),r=(0,U.useCallback)((e,n=z(`확인`,`OK`),r=!1)=>new Promise(i=>t({text:e,ok:n,danger:r,done:i})),[]),i=n=>{e?.done(n),t(null)};return(0,U.useEffect)(()=>{e&&n.current?.focus()},[e]),Yi(()=>{e?.done(!1),t(null)},!!e),[e?(0,G.jsx)(Zi,{onClick:()=>i(!1),children:(0,G.jsxs)(`div`,{className:`card`,role:`alertdialog`,"aria-modal":`true`,"aria-label":e.text,onClick:e=>e.stopPropagation(),children:[(0,G.jsx)(`p`,{children:e.text}),(0,G.jsxs)(`div`,{className:`row`,children:[(0,G.jsx)(F,{onClick:()=>i(!1),children:z(`취소`,`Cancel`)}),(0,G.jsx)(F,{ref:n,$tone:e.danger?`red`:`ice`,onClick:()=>i(!0),children:e.ok})]})]})}):null,r]}var Zi=t.div`
  ${rt}

  .card {
    display: flex;
    flex-direction: column;
    gap: 1em;
    min-width: min(18rem, 100%);
    padding: 1.3em 1.2em 1em;
    text-align: center;
    ${Ie}
  }
  p {
    margin: 0;
    font-size: 1.05em;
    color: ${o.text};
  }
  .row {
    display: flex;
    justify-content: center;
    gap: 0.6em;
    > * {
      flex: 1;
    }
  }
`,Qi=40,$i=30,ea=new Map;function ta(){let e=document.createElement(`canvas`);e.width=Qi,e.height=$i;let t=e.getContext(`2d`);return t.imageSmoothingEnabled=!1,[e,t]}function na(e,t,n,r){if(e.fillStyle=`#0a1c33`,e.fillRect(t-1,n-1,15,21),e.fillStyle=r?`#eaf6fd`:`#1b3a63`,e.fillRect(t,n,13,19),e.fillStyle=r?`#c9e5f7`:`#2c5486`,e.fillRect(t,n+16,13,3),r){e.fillStyle=`#cf2f45`;for(let[r,i,a]of[[3,6,3],[7,6,3],[3,7,7],[4,8,5],[5,9,3],[6,10,1]])e.fillRect(t+r,n+i,a,1);e.fillRect(t+2,n+2,1,2)}else{e.fillStyle=`#bfe8ff`;for(let[r,i]of[[6,5],[4,8],[8,8],[6,8],[6,11]])e.fillRect(t+r,n+i,1,1)}}function ra(e,t){let n=`${e}${e===`janggi`?t:``}`,r=ea.get(n);if(r)return r;let[i,a]=ta();if(e===`omok`)a.drawImage(Ne(`black`,17,.62),3,9),a.drawImage(Ne(`white`,17,.62),19,5);else if(e===`othello`){let e=Ne(`black`,13,.7),t=Ne(`white`,13,.7);a.drawImage(t,7,4),a.drawImage(e,20,4),a.drawImage(e,7,15),a.drawImage(t,20,15)}else if(e===`tetris`){let e=(e,t,n)=>{a.fillStyle=n[2],a.fillRect(e,t,6,6),a.fillStyle=n[0],a.fillRect(e,t,5,5),a.fillStyle=n[1],a.fillRect(e,t,5,1),a.fillRect(e,t,1,5)},t=[`#b08ef0`,`#e0d0ff`,`#6e4cb8`],n=[`#f0a86e`,`#ffdcc0`,`#b86a2e`],r=[`#5fd0f0`,`#bff0ff`,`#2a8ab8`],i=[`#6ee0a8`,`#c8ffe2`,`#2e9a6a`];for(let[n,r]of[[8,22],[14,22],[20,22],[14,16]])e(n,r,t);for(let[t,r]of[[26,22],[26,16],[26,10],[32,22]])e(t,r,n);for(let[t,n]of[[2,22],[2,16],[2,10],[2,4]])e(t,n,r);for(let[t,n]of[[14,4],[20,4],[8,10],[14,10]])e(t,n,i)}else if(e===`baseball`){let[e,t,n,r]=[3,27,36,4],i=Math.hypot(n-e,r-t),[o,s]=[(n-e)/i,(r-t)/i],c=e=>e<.05?2.4:e<.36?1.1:e<.66?1.1+(e-.36)/.3*1.5:e<.96?2.6+(e-.66)/.3*.5:3.1*Math.sqrt(Math.max(0,1-((e-.96)/.04)**2)),l=(n,r)=>{let a=n+.5-e,l=r+.5-t,u=(a*o+l*s)/i,d=a*-s+l*o;if(u<-.03||u>1)return null;let f=c(Math.max(0,u));return Math.abs(d)<=f?[u,d,f]:null};for(let e=0;e<30;e++)for(let t=0;t<40;t++){let n=l(t,e),r=!n&&[[1,0],[-1,0],[0,1],[0,-1]].some(([n,r])=>l(t+n,e+r));if(!n&&!r)continue;let o=`#0b2440`;if(n){let[e,t,r]=n,a=t<-r*.3;o=e<.05?a?`#6a7080`:`#2e3240`:e<.32?Math.floor(e*i)%3==0?`#16182a`:a?`#5a6074`:`#363a48`:a?e>.55?`#f6d8a8`:`#e2b882`:t>r*.4?`#8a5a30`:e>.55?`#d4a268`:`#c08c56`}a.fillStyle=o,a.fillRect(t,e,1,1)}a.fillStyle=`#fff4dc`,a.fillRect(27,10,1,1),a.fillRect(29,8,2,1),a.fillStyle=`#0b2440`,a.beginPath(),a.arc(31,22,6.5,0,Math.PI*2),a.fill(),a.fillStyle=`#f4fbff`,a.beginPath(),a.arc(31,22,5.5,0,Math.PI*2),a.fill(),a.fillStyle=`#c8dcec`,a.fillRect(33,24,2,2),a.fillRect(35,22,1,2),a.fillStyle=`#e04050`;for(let[e,t]of[[27,19],[28,21],[28,23],[27,25],[34,19],[33,21],[33,23],[34,25]])a.fillRect(e,t,1,1)}else if(e===`battle`){for(let e=0;e<4;e++)for(let t=0;t<6;t++)a.fillStyle=`#18406b`,a.fillRect(3+t*6,4+e*6,5,5);for(let e=1;e<5;e++)a.fillStyle=`#e8f4fc`,a.fillRect(3+e*6,10,5,5),a.fillStyle=`#9cc3df`,a.fillRect(3+e*6,14,5,1);a.fillStyle=`#c8323c`,a.fillRect(21,10,5,5),a.fillStyle=`#ffe0e4`,a.fillRect(23,12,1,1),a.fillStyle=`#ffffff`,a.fillRect(29,24,1,1)}else if(e===`chess`){let e=Vr(`b`,`q`,16),t=Vr(`w`,`k`,18);a.drawImage(e,22,$i-e.height-1),a.drawImage(t,4,$i-t.height)}else if(e===`janggi`){let e=wi(`k`,17,.8),t=wi(`K`,19,.8);a.drawImage(e,21,2),a.drawImage(t,2,$i-t.height)}else na(a,6,5,!1),na(a,20,8,!0);let o=i.toDataURL();return(e!==`janggi`||t)&&ea.set(n,o),o}var ia={close:[`#.......#`,`##.....##`,`.##...##.`,`..##.##..`,`...###...`,`..##.##..`,`.##...##.`,`##.....##`,`#.......#`],cube:[`...###...`,`.##...##.`,`#.......#`,`###...###`,`#..###..#`,`#...#...#`,`#...#...#`,`.##.#.##.`,`...###...`],flat:[`#########`,`#...#...#`,`#...#...#`,`#...#...#`,`#########`,`#...#...#`,`#...#...#`,`#...#...#`,`#########`],chat:[`.#######.`,`#.......#`,`#.#.#.#.#`,`#.......#`,`.######.#`,`......#.#`,`.......##`,`........#`,`.........`],send:[`#........`,`###......`,`#.###....`,`#...###..`,`#.....###`,`#...###..`,`#.###....`,`###......`,`#........`]};function aa({name:e,size:t=`1.1em`}){let n=ia[e];return(0,G.jsx)(`svg`,{viewBox:`0 0 9 9`,width:t,height:t,shapeRendering:`crispEdges`,"aria-hidden":`true`,fill:`currentColor`,children:n.flatMap((e,t)=>[...e].map((e,n)=>e===`#`?(0,G.jsx)(`rect`,{x:n,y:t,width:1,height:1},`${n}-${t}`):null))})}function oa({icon:e,label:t,onClick:n,className:r,children:i,ref:a}){return(0,G.jsxs)(sa,{ref:a,className:r,onClick:n,"aria-label":t,title:t,children:[(0,G.jsx)(aa,{name:e}),i]})}var sa=t(F)`
  min-width: 2.6em;
  padding: 0 0.6em;
`,ca=new Map,la=(e,t)=>{let n=ca.get(e+t);return n||ca.set(e+t,n=Vr(e,t,28).toDataURL()),n},ua=(e,t)=>({icons:()=>[la(`w`,e),la(`b`,e)],text:t}),da=(e,t)=>({icons:()=>[Di(e.toUpperCase()),Di(e)],text:t}),fa=e=>{let t=Y(e);switch(e){case`omok`:return{title:t,items:[z(`흑이 먼저, 번갈아 한 수씩 교차점에 돌을 둬요.`,`Black goes first; players take turns placing a stone on an intersection.`),z(`가로·세로·대각선으로 내 돌 다섯 개를 잇달아 놓으면 이겨요.`,`Get five of your stones in a row — horizontally, vertically or diagonally — to win.`),z(`여섯 개 이상 이어져도 이겨요 (금수 없는 자유 규칙).`,`Six or more in a row also wins (free-style, no forbidden moves).`),z(`판이 다 차도 다섯이 없으면 비겨요.`,`If the board fills up with no five in a row, it is a draw.`)]};case`chess`:return{title:t,items:[z(`백이 먼저, 번갈아 기물 하나씩 움직여요.`,`White goes first; players take turns moving one piece.`),ua(`k`,z(`킹: 모든 방향으로 한 칸.`,`King: one square in any direction.`)),ua(`q`,z(`퀸: 가로·세로·대각선으로 막힘 없이 몇 칸이든.`,`Queen: any number of squares straight or diagonally, if unblocked.`)),ua(`r`,z(`룩: 가로·세로로 몇 칸이든.`,`Rook: any number of squares horizontally or vertically.`)),ua(`b`,z(`비숍: 대각선으로 몇 칸이든.`,`Bishop: any number of squares diagonally.`)),ua(`n`,z(`나이트: L자 (두 칸 + 옆 한 칸), 다른 말을 넘어가요.`,`Knight: an L-shape (two squares + one sideways); jumps over pieces.`)),ua(`p`,z(`폰: 앞으로 한 칸 (처음엔 두 칸까지), 잡을 때는 대각선 앞으로. 끝 줄에 닿으면 승진.`,`Pawn: one square forward (two on its first move), captures diagonally forward. Promotes on reaching the last rank.`)),z(`캐슬링·앙파상도 돼요.`,`Castling and en passant are allowed.`),z(`킹이 잡힐 상황 (체크)에서 피할 수 없으면 체크메이트로 져요.`,`If your king is in check and cannot escape, it is checkmate and you lose.`),z(`스테일메이트 · 50수 · 같은 판 세 번 · 기물 부족이면 비겨요.`,`Stalemate, the 50-move rule, threefold repetition or insufficient material is a draw.`)]};case`othello`:return{title:t,items:[z(`흑이 먼저, 번갈아 한 칸씩 돌을 둬요. 가운데 네 돌에서 시작해요.`,`Black goes first; players take turns placing one disc. The game starts with four discs in the center.`),z(`상대 돌을 내 돌 사이에 (가로·세로·대각선) 끼우게 두면, 끼인 돌이 모두 내 돌로 뒤집혀요.`,`Trap opponent discs between yours (in any line) and all trapped discs flip to your color.`),z(`뒤집을 수 있는 칸에만 둘 수 있어요 (판에 작은 점으로 보여요).`,`You may only play where you flip something (shown as small dots on the board).`),z(`둘 곳이 없으면 저절로 차례가 넘어가요.`,`If you have no legal move, your turn passes automatically.`),z(`둘 다 둘 곳이 없으면 끝, 돌이 많은 쪽이 이겨요. 귀퉁이를 잡으면 절대 뒤집히지 않아요.`,`When neither side can move, the game ends and the one with more discs wins. Corner discs can never be flipped.`)]};case`tetris`:return{title:t,items:[z(`떨어지는 블록을 돌리고 옮겨 가로줄을 꽉 채우면 그 줄이 사라져요. 블록이 위까지 쌓이면 끝.`,`Move and rotate falling blocks to fill rows; full rows clear. The game ends when blocks reach the top.`),z(`점수: 1·2·3·4줄 한 번에 100·300·500·800 × 레벨, 잇달아 지우면 보너스, 내리면 칸마다 1~2점.`,`Score: 1/2/3/4 lines = 100/300/500/800 × level, combo bonus, 1–2 points per cell dropped.`),z(`10줄마다 레벨이 오르고 더 빨리 떨어져요.`,`Every 10 lines the level rises and blocks fall faster.`),z(`보관: 지금 블록을 넣어 두고 꺼내 써요 (블록이 놓일 때까지 한 번). 오른쪽에 다음 블록 3개.`,`Hold: stash the current block and swap later (once per block). The next 3 blocks are shown on the right.`),z(`키보드: ←→ 이동, ↓ 천천히, Space 바로 떨어뜨리기, ↑·X 회전, Z 반대 회전, C·Shift 보관, P·Esc 멈춤.`,`Keyboard: ←→ move, ↓ soft drop, Space hard drop, ↑/X rotate, Z rotate back, C/Shift hold, P/Esc pause.`),z(`휴대폰: 판을 좌우로 밀어 이동, 톡 치면 회전, 아래로 빠르게 쓸면 바로 떨어뜨리기, 아래 단추로도 돼요.`,`Phone: swipe left/right to move, tap to rotate, flick down to hard drop, or use the buttons below.`)]};case`baseball`:return{title:t,items:[z(`투수와 타자의 승부만 하는 1회 야구예요 (수비·주루 없음). 홈이 먼저 던지고, 원정이 먼저 쳐요.`,`Pitcher vs batter only, one inning (no fielding or running). Home pitches first, Away bats first.`),z(`투수: 고른 구종 3가지 중 하나와 코스 (9×9 칸: 가운데 존 5×5 + 둘레 볼 두 겹)를 고르고, 좌우로 오가는 타이밍 막대를 가운데에서 멈춰 던져요. 잘 맞추면 빠르고 정확하게 (직구 최고 154km/h), 어긋날수록 느리고 노린 곳에서 빗나가요. 2분 안에 안 던지면 볼 하나 (피치 클락).`,`Pitcher: pick one of your 3 chosen pitches and a location (9×9: 5×5 zone + two rings of balls), then stop the timing bar in the middle. Good timing = faster and on target (fastball up to 154 km/h); the further off, the slower and wilder. No pitch within 2 minutes = a ball (pitch clock).`),z(`판을 시작할 때 내 선수를 골라요: 투구·타격 손 (우투·좌투, 우타·좌타), 투구 폼, 구종 13가지 (직구 · 커브 · 슬라이더 · 체인지업 · 커터 · 스위퍼 · 아리랑볼 · 포크볼 · 투심 · 너클볼 · 스플리터 · 슬러브 · 너클 커브) 중 3가지. 직구는 빠르고 곧게, 커브는 느리게 떠올랐다 떨어지고, 슬라이더는 늦게 옆으로 크게, 체인지업은 직구처럼 오다 느리게 가라앉고, 커터는 빠르다가 끝에서 살짝 꺾이고, 스위퍼는 옆으로 훨씬 크게 쓸고 나가고, 아리랑볼은 아주 느리게 무지개처럼 떨어지고, 포크볼은 직구처럼 오다 끝에서 뚝 떨어져요. 투심은 빠르게 팔 쪽으로 가라앉고, 너클볼은 날아오는 동안 이리저리 흔들리고 (던진 사람도 어디로 갈지 잘 몰라요), 스플리터는 포크볼보다 빠르고 덜 떨어지고, 슬러브는 대각선으로 크게, 너클 커브는 커브보다 빠르고 날카롭게 떨어져요. 왼손은 휘는 방향과 몸쪽·당겨치는 쪽이 거울처럼 반대예요.`,`At the start of each game, pick your player: throwing and batting hand, arm slot, and 3 of 13 pitches (Fastball · Curve · Slider · Changeup · Cutter · Sweeper · Eephus · Forkball · Two-seam · Knuckleball · Splitter · Slurve · Knuckle curve). Fastballs are quick and straight, curves float then drop, sliders break wide and late, changeups look like fastballs but arrive slow and sink, cutters are fast with a small late break, sweepers sweep far sideways, eephus pitches float in like a slow rainbow, forkballs look like fastballs then drop sharply. Two-seamers run and sink, knuckleballs flutter unpredictably (even for the pitcher), splitters are faster forkballs with less drop, slurves break big and diagonal, knuckle curves drop harder and faster than curves. Lefties mirror the break, the inside corner and the pull side.`),z(`투구 폼에 따라 같은 구종도 달라요: 오버핸드는 높이 놓아 가장 빠르고 세로로 크게 (커브·체인지업이 뚝), 스리쿼터는 비스듬히 놓아 빠르기와 휨이 고루, 사이드암은 팔을 땅과 수평으로 옆에서 놓아 조금 느리지만 가로로 크게 (직구도 팔 쪽으로 흐름), 언더핸드 (잠수함)는 몸을 숙여 땅 가까이에서 놓아 느리지만 떠오르듯 들어와요.`,`Arm slot changes every pitch: overhand releases high, fastest with big vertical break; three-quarter is balanced; sidearm releases wide, a bit slower with big horizontal run; underhand releases low, slowest but seems to rise.`),z(`타자: 배트를 위아래·좌우로 (존 밖까지) 옮겨 두고, 공이 존에 닿는 순간 스윙해요. 휴대폰은 판을 눌러 끌면 배트가 따라오고, 공이 올 때 판을 누르면 그 자리로 스윙해요 (아래 터치패드·스윙 단추도). 안 휘두르면 지켜봐요. 연습 스윙은 언제든. 노림을 고를 수 있어요: 당겨치기 (Q, 우타는 왼쪽·힘, 바깥쪽 공엔 손해, 앞에서 감아 돌림) · 밀어치기 (E, 우타는 오른쪽·단타, 몸쪽 공엔 손해, 끝까지 붙여 밀어냄).`,`Batter: move the bat up/down/left/right (even outside the zone) and swing as the ball reaches the zone. On phones, drag on the field to move the bat and tap the field as the ball arrives to swing there (or use the pad and Swing below). Do nothing to take it. Practice swings anytime. Pick an approach: pull (Q, left for righties and power, weak vs outside pitches, meets the ball out front) or opposite field (E, right for righties and singles, weak vs inside pitches, lets the ball travel deep).`),z(`타이밍과 배트 자리가 잘 맞을수록 장타·홈런, 빗나가면 파울·아웃·헛스윙. 볼을 치면 잘 맞기 어려워요. 일찍 치거나 몸쪽 공은 당겨치기 (힘이 실림), 늦거나 바깥쪽 공은 밀어치기 (단타 쪽), 너무 당기거나 밀리면 파울.`,`Better timing and bat position means extra bases and homers; off means fouls, outs or whiffs. Swinging at balls is weaker. Early or inside = pull (more power), late or outside = opposite field (more singles), too far = foul.`),z(`안 친 공: 존 안은 스트라이크, 밖은 볼. 4볼 볼넷, 3스트라이크 삼진, 2스트라이크 뒤 파울은 그대로.`,`Taken pitches: in the zone is a strike, outside a ball. 4 balls walk, 3 strikes out, fouls with 2 strikes do nothing.`),z(`안타 종류만큼 주자가 진루해요. 3아웃이면 공수 교대, 한 공격 10점이면 그 공격은 끝 (콜드).`,`Runners advance by the hit. 3 outs switch sides; 10 runs in a half ends it (mercy rule).`),z(`1회 말에 홈이 앞서면 바로 끝 (끝내기). 같으면 3회까지 연장, 그래도 같으면 무승부.`,`Home wins as soon as it leads in the bottom (walk-off). Ties go to extras up to 3 innings, then a draw.`)]};case`battle`:return{title:t,items:[z(`10×10 바다에 배 다섯 척 (5·4·3·3·2칸)을 놓아요. [다시 섞기]로 마음에 드는 배치를 고른 뒤 확정해요.`,`Place five ships (5, 4, 3, 3, 2 cells) on a 10×10 sea. Use [Shuffle] until you like the layout, then confirm.`),z(`번갈아 상대 바다의 한 칸을 쏴요. 맞으면 붉은 얼음, 빗나가면 눈송이가 남아요.`,`Take turns firing at one cell of the enemy sea. A hit leaves red ice; a miss leaves a snowflake.`),z(`배의 모든 칸이 맞으면 가라앉아요 (격침). 배끼리는 서로 닿지 않게 놓여요.`,`A ship sinks when every cell is hit. Ships never touch each other.`),z(`상대 배를 먼저 모두 가라앉히면 이겨요.`,`Sink all enemy ships first to win.`),z(`온라인에서는 배치를 두 쪽이 같이 알아야 해서, 마음먹으면 상대 배치를 볼 수 있어요 (친구끼리 즐기는 용).`,`Online, both sides must share the layouts, so a determined player could peek at yours (meant for playing with friends).`)]};case`onecard`:return{title:t,items:[z(`카드 54장 (조커 2장 포함), 7장씩 나누고 한 장을 뒤집어 시작해요.`,`54 cards (2 jokers). Each player gets 7, and one card is turned up to start.`),z(`바닥 카드와 무늬나 숫자가 같은 카드를 내요. 조커는 언제나 낼 수 있어요.`,`Play a card matching the top card in suit or rank. Jokers can be played anytime.`),z(`낼 카드가 없거나 내기 싫으면 [카드 받기]로 한 장 받고 차례가 넘어가요.`,`If you can't or don't want to play, [Draw card] and your turn ends.`),z(`공격: 2 = +2, A = +3 (♠A = +5), 흑백 조커 = +5, 컬러 조커 = +7. 공격을 받으면 공격 카드로 맞받거나 쌓인 만큼 받아요.`,`Attacks: 2 = +2, A = +3 (♠A = +5), black joker = +5, color joker = +7. When attacked, counter with an attack card or draw the stacked total.`),z(`7: 무늬 바꾸기 · J·Q·K: 한 번 더 내기 · 조커 다음에는 아무 카드나.`,`7: change suit · J/Q/K: play again · after a joker, any card.`),z(`먼저 다 내면 이겨요. 20장을 넘게 들면 파산으로 져요.`,`Empty your hand first to win. Holding more than 20 cards means bust and you lose.`),z(`온라인에서는 섞은 순서를 두 쪽이 같이 알아야 해서, 마음먹으면 상대 패를 볼 수 있어요 (친구끼리 즐기는 용).`,`Online, both sides must share the shuffle order, so a determined player could peek at your hand (meant for playing with friends).`)]};case`janggi`:return{title:t,items:[z(`처음에 초 → 한 순서로 상차림 (마·상 자리)을 골라요. 그다음 초가 먼저 둬요.`,`First Cho, then Han picks a setup (Horse/Elephant positions). Then Cho moves first.`),da(`k`,z(`궁 (楚·漢): 궁성 안에서 줄을 따라 한 칸 (궁성 대각선 포함).`,`General (楚·漢): one step along the lines inside the palace (palace diagonals included).`)),da(`a`,z(`사 (士): 궁과 같이 궁성 안에서 한 칸.`,`Guard (士): one step inside the palace, like the General.`)),da(`r`,z(`차 (車): 가로·세로로 막힘 없이 몇 칸이든, 궁성 안에서는 대각선 줄로도.`,`Chariot (車): any distance straight if unblocked; also along diagonals in the palace.`)),da(`c`,z(`포 (包): 꼭 하나를 넘어서 움직여요. 포는 넘지도 잡지도 못해요.`,`Cannon (包): must jump exactly one piece to move. It cannot jump over or capture a Cannon.`)),da(`h`,z(`마 (馬): 한 칸 곧게 + 한 칸 대각선. 가는 길 (멱)이 막히면 못 가요.`,`Horse (馬): one step straight + one diagonal. Blocked if the path is occupied.`)),da(`e`,z(`상 (象): 한 칸 곧게 + 두 칸 대각선. 멱 두 곳 중 하나라도 막히면 못 가요.`,`Elephant (象): one step straight + two diagonal. Blocked if either point on the path is occupied.`)),da(`p`,z(`졸·병 (卒·兵): 앞이나 옆으로 한 칸 (뒤로는 못 감), 상대 궁성 안에서는 대각선 앞으로도.`,`Soldier (卒·兵): one step forward or sideways (never back); also diagonally forward inside the enemy palace.`)),z(`장군을 피할 수 없으면 외통으로 져요. 장군이 아닐 때는 한수쉼을 할 수 있어요.`,`If you can't escape check, it's checkmate and you lose. When not in check, you may pass.`),z(`두 궁이 사이에 아무것도 없이 마주 보면 (빅장) 비겨요.`,`If the two Generals face each other with nothing between (bikjang), it is a draw.`),z(`같은 판 세 번 · 200수 · 둘 다 잇달아 쉼이면 남은 기물 점수로 가려요 (차 13 · 포 7 · 마 5 · 상 3 · 사 3 · 졸 2, 한은 덤 1.5).`,`Threefold repetition, 200 moves or both passing in a row is decided by remaining material (Chariot 13 · Cannon 7 · Horse 5 · Elephant 3 · Guard 3 · Soldier 2; Han gets +1.5).`)]}}};function pa({kind:e,onClose:t}){let n=(0,U.useRef)(null),r=(0,U.useRef)(t);r.current=t,(0,U.useEffect)(()=>n.current?.focus(),[]),Yi(()=>r.current());let[,i]=(0,U.useState)(0);(0,U.useEffect)(()=>_i(()=>i(e=>e+1)),[]);let a=fa(e);return(0,G.jsx)(ma,{onClick:t,children:(0,G.jsxs)(`div`,{className:`card`,role:`dialog`,"aria-modal":`true`,"aria-label":z(`${a.title} 규칙`,`${a.title} rules`),onClick:e=>e.stopPropagation(),children:[(0,G.jsxs)(`header`,{children:[(0,G.jsx)(`h2`,{children:z(`${a.title} 규칙`,`${a.title} rules`)}),(0,G.jsx)(oa,{ref:n,icon:`close`,label:z(`닫기`,`Close`),onClick:t})]}),(0,G.jsx)(`ul`,{children:a.items.map(e=>typeof e==`string`?(0,G.jsx)(`li`,{children:e},e):(0,G.jsxs)(`li`,{className:`piece`,children:[(0,G.jsx)(`span`,{className:`icons`,children:e.icons().map((e,t)=>(0,G.jsx)(`img`,{src:e,alt:``},t))}),(0,G.jsx)(`span`,{children:e.text})]},e.text))})]})})}var ma=t.div`
  ${rt}

  .card {
    display: flex;
    flex-direction: column;
    gap: 0.8em;
    width: min(30rem, 100%);
    max-height: 85vh;
    overflow-y: auto;
    padding: 1.1em 1.2em 1em;
    ${Ie}
  }
  h2 {
    margin: 0;
    font-size: 1.1em;
    color: ${o.ice};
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
    color: ${o.text};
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
`,ha=`ice-board/music`,ga=`ice-board/musicVol`,_a=e=>{try{return localStorage.getItem(e)}catch{return null}},va=(e,t)=>{try{localStorage.setItem(e,t)}catch{}},ya=()=>_a(ha)===`1`,ba=()=>{let e=Number(_a(ga));return Number.isFinite(e)&&e>0&&e<=1?e:.5},xa=1,Sa=[[38,[62,66,69,73]],[35,[62,66,69,73]],[31,[59,62,66,69]],[33,[61,64,69,71]],[30,[61,64,66,69]],[35,[62,66,69,71]],[28,[62,66,67,71]],[33,[62,64,67,69]]],Ca=[69,71,73,74,76,78,79,81,83,85,86],wa=e=>440*2**((e-69)/12),Ta=new class{ctx=null;master=null;wet=null;dry=null;timer;next=0;beat=0;melody=76;seed=1;volume=ba();on=!1;rnd(){return this.seed=this.seed*16807%0x7fffffff,this.seed/0x7fffffff}setup(){if(this.ctx)return this.ctx;let e=new(window.AudioContext??window.webkitAudioContext),t=e.createGain();t.gain.value=0;let n=e.createBiquadFilter();n.type=`lowpass`,n.frequency.value=5200;let r=e.createConvolver(),i=Math.floor(e.sampleRate*2.8),a=e.createBuffer(2,i,e.sampleRate);for(let e=0;e<2;e++){let t=a.getChannelData(e);for(let e=0;e<i;e++)t[e]=(Math.random()*2-1)*(1-e/i)**3}r.buffer=a;let o=e.createGain();return o.gain.value=.42,r.connect(o).connect(n),n.connect(t).connect(e.destination),this.ctx=e,this.master=t,this.wet=r,this.dry=n,document.addEventListener(`visibilitychange`,this.onVisible),e}onVisible=()=>{if(!this.ctx||!this.on)return;let e=this.ctx;document.visibilityState===`hidden`?e.suspend():e.resume()};note(e,t,n,r){let i=this.ctx,a=i.createGain();a.gain.setValueAtTime(1e-4,t),a.gain.exponentialRampToValueAtTime(r,t+.008),a.gain.exponentialRampToValueAtTime(r*.35,t+.25),a.gain.exponentialRampToValueAtTime(1e-4,t+n),a.connect(this.dry),a.connect(this.wet);let o=[[1,1,`sine`,n],[2,.28,`sine`,n*.7],[3,.08,`triangle`,n*.45],[6.02,.035,`sine`,.35]];for(let[n,r,s,c]of o){let o=i.createOscillator(),l=i.createGain();o.type=s,o.frequency.value=wa(e)*n,l.gain.setValueAtTime(r,t),l.gain.exponentialRampToValueAtTime(1e-4,t+c),o.connect(l).connect(a),o.start(t),o.stop(t+c+.05)}}playBeat(e){let t=Math.floor(this.beat/3)%Sa.length,n=this.beat%3,[r,i]=Sa[t];if(n===0)this.note(r,e,3.2,.32),this.note(r+12,e,2.6,.12);else{let[t,r]=n===1?[i[0],i[1]]:[i[2],i[3]];this.note(t,e,1.8,.1),this.note(r,e+.015,1.8,.09)}if(n===0?this.rnd()<.85:this.rnd()<.35){let t=i.map(e=>e+12).filter(e=>e>=69&&e<=86),r;if(this.rnd()<.7&&t.length)t.sort((e,t)=>Math.abs(e-this.melody)-Math.abs(t-this.melody)),r=t[Math.floor(this.rnd()*Math.min(2,t.length))];else{let e=Ca.indexOf(Ca.reduce((e,t)=>Math.abs(t-this.melody)<Math.abs(e-this.melody)?t:e)),t=this.rnd()<.5?-1:1;r=Ca[Math.min(Ca.length-1,Math.max(0,e+t))]}this.melody=r,this.note(r,e+.02,n===0?3:2,.2),this.rnd()<.12&&this.note(r+12,e+xa*.5,1.6,.06)}this.beat++}tick=()=>{let e=this.ctx;if(e)for(;this.next<e.currentTime+.6;)this.playBeat(this.next),this.next+=xa};start(){this.on=!0;let e=this.setup();e.resume(),this.seed=1+Math.floor(Math.random()*1e5),this.next=e.currentTime+.15,this.beat=0,clearInterval(this.timer),this.timer=setInterval(this.tick,120),this.tick();let t=this.master.gain;t.cancelScheduledValues(e.currentTime),t.setValueAtTime(t.value,e.currentTime),t.linearRampToValueAtTime(this.volume*.55,e.currentTime+1.5)}stop(){this.on=!1;let e=this.ctx;if(!e)return;let t=this.master.gain;t.cancelScheduledValues(e.currentTime),t.setValueAtTime(t.value,e.currentTime),t.linearRampToValueAtTime(0,e.currentTime+.6),clearInterval(this.timer),setTimeout(()=>!this.on&&void e.suspend(),700)}setVolume(e){this.volume=e;let t=this.ctx;if(!t||!this.on)return;let n=this.master.gain;n.cancelScheduledValues(t.currentTime),n.setValueAtTime(n.value,t.currentTime),n.linearRampToValueAtTime(e*.55,t.currentTime+.2)}get running(){return this.ctx?.state===`running`}resume(){this.ctx?.resume()}};function Ea(e){va(ha,e?`1`:`0`),e?Ta.start():Ta.stop()}function Da(e){va(ga,String(e)),Ta.setVolume(e)}function Oa(){if(!ya()||typeof window>`u`)return;let e=[`pointerup`,`click`,`touchend`,`keydown`],t=()=>e.forEach(e=>removeEventListener(e,n)),n=()=>{if(!ya())return t();Ta.on?Ta.resume():Ta.start(),setTimeout(()=>Ta.running&&t(),50)};e.forEach(e=>addEventListener(e,n))}function ka({name:e,onName:t,onClose:n}){let[r,i]=(0,U.useState)(Ae),[a,o]=(0,U.useState)(ya),[s,l]=(0,U.useState)(ba),u=typeof navigator<`u`&&`vibrate`in navigator,d=(0,U.useRef)(null),f=Je(),p=(0,U.useRef)(n);return p.current=n,(0,U.useEffect)(()=>d.current?.focus(),[]),Yi(()=>p.current()),(0,G.jsx)(Aa,{onClick:n,children:(0,G.jsxs)(`div`,{className:`card`,role:`dialog`,"aria-modal":`true`,"aria-label":z(`설정`,`Settings`),onClick:e=>e.stopPropagation(),children:[(0,G.jsxs)(`header`,{children:[(0,G.jsx)(`h2`,{children:z(`설정`,`Settings`)}),(0,G.jsx)(oa,{icon:`close`,label:z(`닫기`,`Close`),onClick:n,ref:d})]}),(0,G.jsxs)(`div`,{className:`row`,children:[(0,G.jsx)(`span`,{children:z(`언어`,`Language`)}),(0,G.jsx)(`div`,{className:`seg`,role:`radiogroup`,"aria-label":`Language`,children:[[`ko`,`한국어`],[`en`,`English`]].map(([e,t])=>(0,G.jsx)(`button`,{role:`radio`,"aria-checked":f===e,onClick:()=>jt(e),children:t},e))})]}),t&&(0,G.jsxs)(`label`,{className:`row`,children:[(0,G.jsx)(`span`,{children:z(`온라인 이름`,`Online name`)}),(0,G.jsx)(`input`,{value:e??``,maxLength:16,placeholder:z(`이름`,`Name`),onChange:e=>t(e.target.value)})]}),(0,G.jsxs)(`div`,{className:`row`,children:[(0,G.jsx)(`span`,{children:z(`배경 음악`,`Music`)}),(0,G.jsxs)(`button`,{className:`switch`,role:`switch`,"aria-checked":a,onClick:()=>{Ea(!a),o(!a)},children:[(0,G.jsx)(`i`,{className:`track`,"aria-hidden":`true`,children:(0,G.jsx)(`i`,{className:`knob`})}),a?z(`켜짐`,`On`):z(`꺼짐`,`Off`)]}),a&&(0,G.jsx)(`input`,{className:`vol`,type:`range`,min:.05,max:1,step:.05,value:s,"aria-label":z(`음악 크기`,`Music volume`),onChange:e=>{let t=Number(e.target.value);l(t),Da(t)}})]}),(0,G.jsxs)(`div`,{className:`row`,children:[(0,G.jsx)(`span`,{children:z(`진동`,`Vibration`)}),u?(0,G.jsxs)(`button`,{className:`switch`,role:`switch`,"aria-checked":r,onClick:()=>{c(!r),i(!r)},children:[(0,G.jsx)(`i`,{className:`track`,"aria-hidden":`true`,children:(0,G.jsx)(`i`,{className:`knob`})}),r?z(`켜짐`,`On`):z(`꺼짐`,`Off`)]}):(0,G.jsx)(`small`,{children:z(`이 기기는 진동을 지원하지 않아요`,`This device doesn't support vibration`)})]})]})})}var Aa=t.div`
  ${rt}

  .card {
    display: flex;
    flex-direction: column;
    gap: 1em;
    width: min(22rem, 100%);
    padding: 1.1em 1.2em 1em;
    ${Ie}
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
      color: ${o.sub};
      background: ${o.panelDeep};
      ${V(o.line)}
    }
    button[aria-checked='true'] {
      color: ${o.ice};
      ${V(o.accent)}
    }
  }
  h2 {
    margin: 0;
    font-size: 1.1em;
    color: ${o.ice};
  }
  .row {
    display: flex;
    align-items: center;
    gap: 0.8em;
    font-size: 0.9em;
    color: ${o.sub};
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
    color: ${o.text};
    background: ${o.panelDeep};
    ${V(o.line)}
  }
  /* 켜고 끄는 단추: 칸 안 네모가 오른쪽 (켜짐)·왼쪽 (꺼짐) */
  /* 음악 크기: 도트 막대 */
  .vol {
    flex: 1;
    min-width: 0;
    accent-color: ${o.accent};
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
    color: ${o.sub};
    background: none;
  }
  .track {
    position: relative;
    width: 2.8em;
    height: 1.4em;
    background: ${o.panelDeep};
    ${V(o.line)}
  }
  .knob {
    position: absolute;
    top: 0.2em;
    left: 0.2em;
    width: 1em;
    height: 1em;
    background: ${o.faint};
    transition: left 0.12s steps(3);
  }
  .switch[aria-checked='true'] {
    color: ${o.ice};
    .track {
      background: #15305a;
      ${V(o.accent)}
    }
    .knob {
      left: 1.6em;
      background: ${o.ice};
    }
  }
  small {
    color: ${o.faint};
  }
`;function ja({name:e,onName:t,level:n,onLevel:r,side:i,onSide:a,kind:o,onKind:s,onPick:c,onResume:l}){let[u,d]=(0,U.useState)(!1),f=o===`tetris`?null:o,p=(0,U.useMemo)(oe,[]),m=(0,U.useRef)(null),h=(0,U.useRef)(!0);(0,U.useEffect)(()=>{(m.current?.querySelector(`[data-game="${o}"]`))?.scrollIntoView({inline:`center`,block:`nearest`,behavior:h.current?`instant`:`smooth`}),h.current=!1},[o]);let g=(e,t=!1)=>{let n=Ri[(Ri.indexOf(o)+e+Ri.length)%Ri.length];s(n),t&&requestAnimationFrame(()=>m.current?.querySelector(`[data-game="${n}"]`)?.focus())},[_,v]=(0,U.useState)(!1),[y,b]=(0,U.useState)(gi);(0,U.useEffect)(()=>_i(()=>b(!0)),[]);let x=(0,U.useMemo)(()=>{let e=Ye();return e&&$e[e.kind].winner(e.game)===null&&e.game.moves.length>0?e:null},[]),S=(0,U.useMemo)(()=>{let e=Ft();return e&&!D(e)?e:null},[]),[C,w]=Xi(),T=async e=>{let t=e===`ai`?x?.kind:e===`host`||e===`guest`?S?.kind:null;(!t||await w(z(`이어하던 ${Y(t)} 판은 사라져요. 새로 시작할까요?`,`Your unfinished ${Y(t)} game will be lost. Start a new one?`),z(`새로 시작`,`Start new`)))&&c(e)};return(0,G.jsxs)(Na,{children:[(0,G.jsxs)(`header`,{children:[(0,G.jsx)(`h1`,{children:`ICE BOARD`}),(0,G.jsxs)(`div`,{className:`tools`,children:[(0,G.jsx)(F,{onClick:()=>d(!0),children:z(`규칙`,`Rules`)}),(0,G.jsx)(F,{onClick:()=>v(!0),children:z(`설정`,`Settings`)})]})]}),(x||S)&&(0,G.jsxs)(`section`,{className:`resume`,"aria-label":z(`이어하기`,`Continue`),children:[x&&(0,G.jsxs)(F,{$tone:`ice`,onClick:()=>l({t:`ai`,save:x}),children:[z(`이어하기`,`Continue`),` · `,Y(x.kind),` (`,z(`컴퓨터`,`CPU`),` `,Vi(x.level),`)`]}),S&&S.kind&&(0,G.jsxs)(F,{onClick:()=>l({t:`online`,session:S}),children:[z(`다시 연결`,`Reconnect`),` · `,Y(S.kind),` `,z(`온라인`,`online`),S.peerName?` (${S.peerName})`:``]})]}),(0,G.jsx)(`h2`,{className:`label`,children:z(`게임`,`Game`)}),(0,G.jsxs)(`div`,{className:`carousel`,children:[(0,G.jsx)(`button`,{className:`nav`,"aria-label":z(`이전 게임`,`Previous game`),onClick:()=>g(-1),children:`‹`}),(0,G.jsx)(`section`,{className:`games`,ref:m,role:`radiogroup`,"aria-label":z(`게임`,`Game`),onKeyDown:e=>{(e.key===`ArrowLeft`||e.key===`ArrowRight`)&&(e.preventDefault(),g(e.key===`ArrowLeft`?-1:1,!0))},children:Ri.map(e=>(0,G.jsxs)(`button`,{className:`game`,role:`radio`,"aria-checked":e===o,tabIndex:e===o?0:-1,"data-on":e===o,"data-game":e,onClick:()=>s(e),children:[(0,G.jsx)(`img`,{src:ra(e,y),alt:``}),(0,G.jsx)(`b`,{children:Y(e)})]},e))}),(0,G.jsx)(`button`,{className:`nav`,"aria-label":z(`다음 게임`,`Next game`),onClick:()=>g(1),children:`›`})]}),(0,G.jsx)(`div`,{className:`pager`,"aria-hidden":`true`,children:Ri.map(e=>(0,G.jsx)(`i`,{"data-on":e===o},e))}),f?(0,G.jsxs)(G.Fragment,{children:[(0,G.jsx)(`h2`,{className:`label`,children:z(`누구와 둘까요`,`Who to play with`)}),(0,G.jsxs)(`section`,{className:`modes`,"aria-label":z(`${Y(f)} 시작`,`Start ${Y(f)}`),children:[(0,G.jsxs)(`div`,{className:`cpu`,children:[(0,G.jsx)(F,{$tone:`ice`,onClick:()=>T(`ai`),children:z(`컴퓨터와 하기`,`Play vs computer`)}),(0,G.jsx)(Ma,{label:z(`난이도`,`Level`),value:n,options:Object.keys(zi).map(e=>[e,Vi(e)]),onPick:r}),(0,G.jsx)(Ma,{label:z(`내 쪽`,`My side`),value:i,options:[[0,f===`baseball`?z(`홈 (먼저 던짐)`,`Home (pitch first)`):$e[f].sides[0]===`선공`?X(f,0):z(`${X(f,0)} (선공)`,`${X(f,0)} (1st)`)],[1,f===`baseball`?z(`원정 (먼저 침)`,`Away (bat first)`):X(f,1)],[`random`,z(`무작위`,`Random`)]],onPick:a})]}),(0,G.jsxs)(F,{disabled:!Z[f].hotSeat,onClick:()=>c(`local`),children:[z(`한 화면에서 둘이`,`2 players, one screen`),!Z[f].hotSeat&&(0,G.jsx)(`small`,{children:z(`(온라인에서만)`,`(online only)`)})]}),(0,G.jsxs)(`div`,{className:`online`,children:[(0,G.jsx)(F,{onClick:()=>T(`host`),children:z(`온라인 방 만들기`,`Create online room`)}),(0,G.jsx)(F,{onClick:()=>T(`guest`),children:z(`방 들어가기`,`Join room`)})]})]})]}):(0,G.jsxs)(G.Fragment,{children:[(0,G.jsx)(`h2`,{className:`label`,children:z(`혼자 하기`,`Solo`)}),(0,G.jsxs)(`section`,{className:`modes solo`,"aria-label":z(`테트리스 시작`,`Start Tetris`),children:[(0,G.jsx)(F,{$tone:`ice`,onClick:()=>c(`solo`),children:z(`테트리스 시작`,`Start Tetris`)}),(0,G.jsxs)(`p`,{className:`best`,children:[z(`최고 점수`,`Best score`),` `,(0,G.jsx)(`b`,{children:p.toLocaleString()})]})]})]}),(0,G.jsxs)(`footer`,{children:[`v`,`0.7.0`]}),u&&(0,G.jsx)(pa,{kind:o,onClose:()=>d(!1)}),_&&(0,G.jsx)(ka,{name:e,onName:t,onClose:()=>v(!1)}),C]})}function Ma({label:e,value:t,options:n,onPick:r}){return(0,G.jsxs)(`div`,{className:`chips`,role:`radiogroup`,"aria-label":e,children:[(0,G.jsx)(`span`,{children:e}),n.map(([e,n])=>(0,G.jsx)(`button`,{role:`radio`,"aria-checked":t===e,"data-on":t===e,onClick:()=>r(e),children:n},String(e)))]})}var Na=t.main`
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
      color: ${o.ice};
      /* 도트 글자 그림자: 아래로 두 칸 짙은 얼음색 (얼음 덩어리처럼) */
      text-shadow:
        0 3px 0 ${o.iceDeep},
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
    color: ${o.sub};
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
    color: ${o.sub};
    background: ${o.panelDeep};
    ${V(o.line)}
    &:hover {
      color: ${o.ice};
      ${V(o.accent)}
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
      background: ${o.line};
    }
    i[data-on='true'] {
      background: ${o.ice};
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
    color: ${o.sub};
    ${_t}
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
    color: ${o.text};
    ${V(o.accent)}
    img {
      opacity: 1;
    }
  }

  .solo .best {
    margin: 0;
    text-align: center;
    color: ${o.sub};
    b {
      color: ${o.ice};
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
    ${_t}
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
      color: ${o.sub};
    }
    button {
      min-height: 44px;
      padding: 0 0.9em;
      border: 0;
      font: inherit;
      font-size: 0.9em;
      cursor: pointer;
      color: ${o.sub};
      background: ${o.panelDeep};
      ${V(o.line)}
    }
    /* 고른 것: 테두리·글자만 밝게 (시작 단추처럼 칠하지 않음) */
    button[data-on='true'] {
      color: ${o.ice};
      ${V(o.accent)}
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
    color: ${o.faint};
  }

  ${mt} {
    justify-content: flex-start;
    header h1 {
      font-size: 2.4em;
    }
    .game img {
      width: 60px;
      height: 45px;
    }
  }
`,Pa={p:100,n:320,b:330,r:500,q:900,k:0},Fa={p:[0,0,0,0,0,0,0,0,50,50,50,50,50,50,50,50,10,10,20,30,30,20,10,10,5,5,10,25,25,10,5,5,0,0,0,20,20,0,0,0,5,-5,-10,0,0,-10,-5,5,5,10,10,-20,-20,10,10,5,0,0,0,0,0,0,0,0],n:[-50,-40,-30,-30,-30,-30,-40,-50,-40,-20,0,0,0,0,-20,-40,-30,0,10,15,15,10,0,-30,-30,5,15,20,20,15,5,-30,-30,0,15,20,20,15,0,-30,-30,5,10,15,15,10,5,-30,-40,-20,0,5,5,0,-20,-40,-50,-40,-30,-30,-30,-30,-40,-50],b:[-20,-10,-10,-10,-10,-10,-10,-20,-10,0,0,0,0,0,0,-10,-10,0,5,10,10,5,0,-10,-10,5,5,10,10,5,5,-10,-10,0,10,10,10,10,0,-10,-10,10,10,10,10,10,10,-10,-10,5,0,0,0,0,5,-10,-20,-10,-10,-10,-10,-10,-10,-20],r:[0,0,0,0,0,0,0,0,5,10,10,10,10,10,10,5,-5,0,0,0,0,0,0,-5,-5,0,0,0,0,0,0,-5,-5,0,0,0,0,0,0,-5,-5,0,0,0,0,0,0,-5,-5,0,0,0,0,0,0,-5,0,0,0,5,5,0,0,0],q:[-20,-10,-10,-5,-5,-10,-10,-20,-10,0,0,0,0,0,0,-10,-10,0,5,5,5,5,0,-10,-5,0,5,5,5,5,0,-5,0,0,5,5,5,5,0,-5,-10,5,5,5,5,5,0,-10,-10,0,5,0,0,0,0,-10,-20,-10,-10,-5,-5,-10,-10,-20],k:[-30,-40,-40,-50,-50,-40,-40,-30,-30,-40,-40,-50,-50,-40,-40,-30,-30,-40,-40,-50,-50,-40,-40,-30,-30,-40,-40,-50,-50,-40,-40,-30,-20,-30,-30,-40,-40,-30,-30,-20,-10,-20,-20,-20,-20,-20,-20,-10,20,20,0,0,0,0,20,20,20,30,10,0,0,10,30,20]};function Ia(e){let t=0;for(let n=0;n<64;n++){let r=e.b[n];if(!r)continue;let i=Dt(r),a=nt(r)===`w`,o=Pa[i]+Fa[i][a?n:(7-(n>>3))*8+(n&7)];t+=a?o:-o}return e.turn===`w`?t:-t}function La(e,t){let n=t=>{let n=e.b[Ve(t)],r=At(t)*1e3;return n&&(r+=Pa[Dt(n)]*10-Pa[Dt(e.b[Fe(t)])]),r};return t.map(e=>[e,n(e)]).sort((e,t)=>t[1]-e[1]).map(([e])=>e)}function Ra(e,t,n,r,i){r.nodes++;let a=Ia(e);if(a>=n||i===0)return a;a>t&&(t=a);for(let a of La(e,ze(e,!0))){let o=ct(e,a),s=-Ra(e,-n,-t,r,i-1);if(qe(e,a,o),s>=n)return s;s>t&&(t=s)}return t}function za(e,t,n,r,i,a){if(!(++i.nodes&1023)&&performance.now()>i.deadline&&(i.stop=!0),i.stop)return 0;let o=ze(e);if(!o.length)return gt(e)?-1e5+a:0;if(e.half>=100)return 0;if(t===0)return Ra(e,n,r,i,4);let s=-1/0;for(let c of La(e,o)){let o=ct(e,c),l=-za(e,t-1,-r,-n,i,a+1);if(qe(e,c,o),i.stop)return s===-1/0?0:s;if(l>s&&(s=l),l>n&&(n=l),n>=r)break}return s}var Ba={easy:{depth:1,ms:300},normal:{depth:2,ms:600},hard:{depth:4,ms:1400}};function Va(e,t,n=Math.random){let r={b:e.b.slice(),turn:e.turn,castle:e.castle,ep:e.ep,half:e.half},i=ze(r);if(t!==`hard`)for(let e=i.length-1;e>0;e--){let t=Math.floor(n()*(e+1));[i[e],i[t]]=[i[t],i[e]]}let a=La(r,i);if(!a.length)return-1;if(t===`easy`&&n()<.3)return a[Math.floor(n()*a.length)];let{depth:o,ms:s}=Ba[t],c={nodes:0,deadline:performance.now()+s,stop:!1},l=a[0];for(let e=1;e<=o;e++){let t=a[0],n=-1/0,i=-1/0,o=[l,...a.filter(e=>e!==l)];for(let a of o){let o=ct(r,a),s=-za(r,e-1,-1/0,-i,c,1);if(qe(r,a,o),c.stop)break;s>n&&(n=s,t=a),s>i&&(i=s)}if(c.stop)break;l=t}return l}function Ha(e,t,n,r){let i=9-t,a=4-Math.abs(n-4);switch(e){case`p`:return(i>=4?15+(i-4)*8:0)+(i>=7&&n>=3&&n<=5?20:0);case`h`:return a*6-(n===0||n===8?15:0)+(i>=2?10:0);case`e`:return a*4+(i>=2?6:0);case`r`:return(i>=5?15:0)+(n===4?5:0);case`c`:return(r-20)*3+(i>=1?8:0);default:return 0}}function Ua(e){let t=0;for(let n of e.b)n&&t++;let n=0;for(let r=0;r<e.b.length;r++){let i=e.b[r];if(!i)continue;let a=A(i),o=s(i)===`c`,c=o?Oe(r):9-Oe(r),l=d[a]*100+Ha(a,c,T(r),t);n+=o?l:-l}return n-=150,e.turn===`c`?n:-n}function Wa(e,t){let n=t=>{let n=e.b[We(t)];return n?d[A(n)]*100-d[A(e.b[xe(t)])]:0};return t.map(e=>[e,n(e)]).sort((e,t)=>t[1]-e[1]).map(([e])=>e)}function Ga(e,t,n,r,i){r.nodes++;let a=Ua(e);if(a>=n||i===0)return a;a>t&&(t=a);for(let a of Wa(e,O(e,!0))){let o=Te(e,a),s=ge(e)?0:-Ga(e,-n,-t,r,i-1);if(kt(e,a,o),s>=n)return s;s>t&&(t=s)}return t}function Ka(e,t,n,r,i,a){if(!(++i.nodes&1023)&&performance.now()>i.deadline&&(i.stop=!0),i.stop)return 0;let o=O(e);if(!o.length)return S(e)?-1e5+a:Ua(e);if(t===0)return Ga(e,n,r,i,4);let s=-1/0;for(let c of Wa(e,o)){let o=Te(e,c),l=ge(e)?0:-Ka(e,t-1,-r,-n,i,a+1);if(kt(e,c,o),i.stop)return s===-1/0?0:s;if(l>s&&(s=l),l>n&&(n=l),n>=r)break}return s}var qa={easy:{depth:1,ms:300},normal:{depth:2,ms:700},hard:{depth:4,ms:1600}};function Ja(e,t,n=Math.random){if(I(e))return ie+Math.floor(n()*4);let r={b:e.b.slice(),turn:e.turn},i=O(r);if(!i.length)return te;if(t!==`hard`)for(let e=i.length-1;e>0;e--){let t=Math.floor(n()*(e+1));[i[e],i[t]]=[i[t],i[e]]}let a=Wa(r,i);if(t===`easy`&&n()<.3)return a[Math.floor(n()*a.length)];let{depth:o,ms:s}=qa[t],c={nodes:0,deadline:performance.now()+s,stop:!1},l=a[0];for(let e=1;e<=o;e++){let t=a[0],n=-1/0,i=-1/0,o=[l,...a.filter(e=>e!==l)];for(let a of o){let o=Te(r,a),s=ge(r)?0:-Ka(r,e-1,-1/0,-i,c,1);if(kt(r,a,o),c.stop)break;s>n&&(n=s,t=a),s>i&&(i=s)}if(c.stop)break;l=t}return l}var Ya=[120,-20,20,5,5,20,-20,120,-20,-40,-5,-5,-5,-5,-40,-20,20,-5,15,3,3,15,-5,20,5,-5,3,3,3,3,-5,5,5,-5,3,3,3,3,-5,5,20,-5,15,3,3,15,-5,20,-20,-40,-5,-5,-5,-5,-40,-20,120,-20,20,5,5,20,-20,120];function Xa(e,t){let n=0,r=0,i=0,a=0;for(let o=0;o<64;o++){let s=e[o];s?s===t?(r++,a+=Ya[o]):(i++,a-=Ya[o]):n++}if(n<=12)return(r-i)*10+a/4;let o=Nt(e,t).length-Nt(e,je(t)).length;return a+o*8}var Za=1e5;function Qa(e,t,n,r,i,a,o){if(!(++a.nodes&255)&&performance.now()>a.deadline&&(a.stop=!0),a.stop)return 0;let s=Nt(e,t);if(!s.length){if(o){let n=e.filter(e=>e===t).length-e.filter(e=>e===je(t)).length;return n>0?Za+n:n<0?-1e5+n:0}return-Qa(e,je(t),n,-i,-r,a,!0)}if(n===0)return Xa(e,t);s.sort((e,t)=>Ya[t]-Ya[e]);let c=-1/0;for(let o of s){let s=Qe(e,t,o);e[o]=t;for(let n of s)e[n]=t;let l=-Qa(e,je(t),n-1,-i,-r,a,!1);e[o]=null;for(let n of s)e[n]=je(t);if(a.stop)return c===-1/0?0:c;if(l>c&&(c=l),l>r&&(r=l),r>=i)break}return c}var $a={easy:{depth:1,ms:200},normal:{depth:3,ms:500},hard:{depth:6,ms:900}};function eo(e,t,n=Math.random){let r=Nt(e.board,e.turn);if(!r.length)return 64;if(t===`easy`&&n()<.35)return r[Math.floor(n()*r.length)];let{depth:i,ms:a}=$a[t],o={nodes:0,deadline:performance.now()+a,stop:!1},s=e.board.slice(),c=r.slice().sort(()=>n()-.5),l=c[0];for(let t=1;t<=i;t++){let n=c[0],r=-1/0,i=-1/0;for(let a of[l,...c.filter(e=>e!==l)]){let c=Qe(s,e.turn,a);s[a]=e.turn;for(let t of c)s[t]=e.turn;let l=-Qa(s,je(e.turn),t-1,-1/0,-i,o,!1);s[a]=null;for(let t of c)s[t]=je(e.turn);if(o.stop)break;l>r&&(r=l,n=a),l>i&&(i=l)}if(o.stop)break;l=n}return l}var to=[0,1,12,160,3e3,1e6],Q=to[5],no=[[1,0],[0,1],[1,1],[1,-1]];function ro(e,t,n){let r=t%15,i=Math.floor(t/15),a=0;for(let[t,o]of no)for(let s=-4;s<=0;s++){let c=0,l=!1;for(let a=0;a<5;a++){let u=r+(s+a)*t,d=i+(s+a)*o;if(!tt(u,d)){l=!0;break}let f=u===r&&d===i?n:e[d*15+u];if(f===n)c++;else if(f){l=!0;break}}l||(a+=to[c])}return a}function io(e){let t=[],n=!1;for(let r=0;r<e.length;r++){if(e[r]){n=!0;continue}let i=r%15,a=Math.floor(r/15),o=!1;for(let t=-2;t<=2&&!o;t++)for(let n=-2;n<=2&&!o;n++){let r=i+n,s=a+t;tt(r,s)&&e[s*15+r]&&(o=!0)}o&&t.push(r)}return n?t:[112]}function ao(e,t,n=.92){let r=Pe(t);return io(e).map(i=>{let a=ro(e,i,t),o=ro(e,i,r);return{i,v:a>=Q?Q*2:a+o*n}}).sort((e,t)=>t.v-e.v)}function oo(e,t,n=2){let r=0;for(let i of io(e))if(ro(e,i,t)>=Q&&++r>=n)break;return r}function so(e,t,n){let r=Pe(t);e[n]=t;let i=0,a=oo(e,t);if(a>=2)i=Q;else{let n=a===1?io(e).find(n=>ro(e,n,t)>=Q):ao(e,r)[0]?.i;if(n!==void 0){if(e[n]=r,oo(e,r)>=2)i-=Q/2;else if(oo(e,r,1)===1)i-=to[4];else for(let n of ao(e,t).slice(0,5)){e[n.i]=t;let r=oo(e,t)>=2;if(e[n.i]=null,r){i+=Q/4;break}}e[n]=null}}return e[n]=null,i}function co(e,t,n=Math.random){let r=e.turn,i=e.board.slice(),a=ao(i,r).filter(t=>wt(e,t.i));if(!a.length)return-1;if(a[0].v>=Q*2)return a[0].i;let o=a.find(e=>ro(i,e.i,Pe(r))>=Q);if(o&&!(t===`easy`&&n()<.35))return o.i;if(t===`easy`){let e=a.slice(0,6);return e[Math.floor(n()*e.length)].i}if(t===`normal`)return a[0].i;let s=a[0],c=-1/0;for(let e of a.slice(0,10)){let t=e.v+so(i,r,e.i);t>c&&(c=t,s=e)}return s.i}function lo(e,t,n=Math.random){if(!e.dealt)return Vt+Math.floor(n()*de);let r=at(e).filter(e=>e!==Le);if(!r.length)return Le;if(t===`easy`&&n()<.35)return r[Math.floor(n()*r.length)];let i=e.hands[e.turn],a=e.hands[+(e.turn===0)].length,o=[0,0,0,0];for(let e of i)st(e)||o[ce(e)]++;let s=r=>{let s=N(r),c=i.filter((e,t)=>t!==i.indexOf(s)),l=0;if(e.attack>0)return 100-pe(s);if(It(s)&&(l+=c.some(e=>!st(e))?6:-2),j(s)===7?l+=o[M(r)]*2-3:st(s)||(l+=o[ce(s)]-1),pe(s)){let e=a<=2?8:a<=4?3:-2;l+=t===`hard`?e:e/2,st(s)&&t===`hard`&&a>3&&(l-=6)}return i.length===1&&(l+=100),l+n()*.5};return r.map(e=>[e,s(e)]).sort((e,t)=>t[1]-e[1])[0][0]}var uo=e=>[Math.floor(e/10),e%10],fo=(e,t)=>e>=0&&e<10&&t>=0&&t<10?e*10+t:-1;function po(e,t,n=Math.random){if(Be(e))return ht+Math.floor(n()*Et);let r=e.turn,i=+(r===0),a=t=>Ke(e,r,t),o=Array.from({length:100},(e,t)=>t).filter(e=>a(e)===null),s=e=>e[Math.floor(n()*e.length)],c=yt(e,i).flatMap(t=>e.fleets[i][t]),l=new Set(c),u=new Set;for(let e of c){let[t,n]=uo(e);for(let e=-1;e<=1;e++)for(let r=-1;r<=1;r++)u.add(fo(t+e,n+r))}let d=o.filter(e=>!u.has(e)),f=d.length?d:o,p=e.shots[r].filter(e=>a(e)===`hit`&&!l.has(e));if(p.length&&!(t===`easy`&&n()<.5)){let e=new Set;if(p.length>=2){let t=new Set(p.map(e=>uo(e)[0])),n=new Set(p.map(e=>uo(e)[1]));if(t.size===1||n.size===1){let n=p.slice().sort((e,t)=>e-t),r=t.size===1?1:10,i=n[0]-r,a=n[n.length-1]+r;for(let t of[i,a])t>=0&&t<100&&(r===10||uo(t)[0]===uo(n[0])[0])&&e.add(t)}}if(![...e].some(e=>f.includes(e)))for(let t of p){let[n,r]=uo(t);for(let[t,i]of[[-1,0],[1,0],[0,-1],[0,1]])e.add(fo(n+t,r+i))}let t=[...e].filter(e=>f.includes(e));if(t.length)return s(t)}if(t===`easy`)return s(f);if(t===`normal`){let e=f.filter(e=>(uo(e)[0]+uo(e)[1])%2==0);return s(e.length?e:f)}let m=Re.filter((t,n)=>!yt(e,i).includes(n)),h=new Set(o.filter(e=>u.has(e)));for(let t of e.shots[r])(a(t)===`miss`||l.has(t))&&h.add(t);let g=Array(100).fill(0);for(let e of m)for(let t=0;t<10;t++)for(let n=0;n<10;n++)for(let r of[!0,!1]){let i=[];for(let a=0;a<e;a++){let e=r?fo(t,n+a):fo(t+a,n);if(e<0||h.has(e))break;i.push(e)}if(i.length===e)for(let e of i)a(e)===null&&g[e]++}let _=-1,v=[];for(let e of f)g[e]>_?(_=g[e],v=[e]):g[e]===_&&v.push(e);return s(v.length?v:f)}var $=null,mo=!1,ho=new Map,go=(e,t,n)=>e===`janggi`?Ja(t,n):e===`othello`?eo(t,n):Va(t,n),_o=0,vo=new Map;function yo(){if($||mo||typeof Worker>`u`)return $;try{$=new Worker(new URL(new URL(`chessWorker-BPbjtjk8.js`,import.meta.url).href,``+import.meta.url),{type:`module`}),$.onmessage=e=>{vo.get(e.data.id)?.(e.data.move),vo.delete(e.data.id)},$.onerror=()=>{$?.terminate(),$=null,mo=!0;for(let[e,t]of vo){let n=ho.get(e);n&&t(go(n.kind,n.game,n.level))}vo.clear(),ho.clear()}}catch{$=null}return $}function bo(){$&&vo.size&&($.terminate(),$=null,vo.clear(),ho.clear())}function xo(e,t,n){if(e===`omok`)return Promise.resolve(co(t,n));if(e===`onecard`)return Promise.resolve(lo(t,n));if(e===`battle`)return Promise.resolve(po(t,n));if(e===`baseball`)return Promise.resolve(gr(t,n));let r=yo();if(!r)return Promise.resolve(go(e,t,n));let i=++_o;return new Promise(a=>{vo.set(i,e=>{ho.delete(i),a(e)}),ho.set(i,{kind:e,game:t,level:n}),r.postMessage({id:i,kind:e,game:t,level:n})})}var So=!1,Co=new Set;function wo(e){So!==e&&(So=e,Co.forEach(e=>e()))}var To=e=>(Co.add(e),()=>{Co.delete(e)}),Eo=()=>(0,U.useSyncExternalStore)(To,()=>So),Do=32,Oo=()=>[z(`좋은 수!`,`Nice move!`),z(`흠…`,`Hmm…`),z(`잘 부탁해요`,`Good luck!`),z(`잠깐만요`,`One sec`),z(`한 판 더?`,`Rematch?`),`GG`];function ko(e){let[t,n]=(0,U.useState)(0);return(0,U.useEffect)(()=>{let t=typeof visualViewport<`u`?visualViewport:null;if(!e||!t)return;let r=()=>n(Math.max(0,innerHeight-t.height-t.offsetTop));return r(),t.addEventListener(`resize`,r),t.addEventListener(`scroll`,r),()=>{t.removeEventListener(`resize`,r),t.removeEventListener(`scroll`,r),n(0)}},[e]),t}function Ao({log:e,peer:t,onSend:n,disabled:r=!1}){let[i,a]=(0,U.useState)(!1),[o,s]=(0,U.useState)(``),c=(0,U.useRef)(null),l=(0,U.useRef)(null),u=ko(i),d=e.at(-1),[f,p]=(0,U.useState)(d);(0,U.useEffect)(()=>{i&&p(d)},[i,d]);let m=i?0:e.slice(f?e.lastIndexOf(f)+1:0).filter(e=>e.by===`peer`).length;Yi(()=>a(!1),i),(0,U.useEffect)(()=>{i&&l.current?.focus()},[i]),(0,U.useEffect)(()=>{c.current?.scrollTo({top:c.current.scrollHeight})},[d,i,u]);let h=()=>{let e=o.trim();e&&!r&&(n(e),s(``),l.current?.focus())};return(0,G.jsxs)(G.Fragment,{children:[(0,G.jsxs)(jo,{onClick:()=>a(e=>!e),"aria-haspopup":`dialog`,"aria-expanded":i,"aria-label":m>0?z(`채팅, 새 글 ${m}개`,`Chat, ${m} new`):z(`채팅`,`Chat`),children:[(0,G.jsx)(aa,{name:`chat`}),z(`채팅`,`Chat`),m>0&&(0,G.jsx)(`b`,{className:`badge`,children:m})]}),i&&(0,G.jsx)(No,{onClick:()=>a(!1),style:{paddingBottom:u||void 0},children:(0,G.jsxs)(Po,{role:`dialog`,"aria-label":z(`채팅`,`Chat`),onClick:e=>e.stopPropagation(),children:[(0,G.jsxs)(`header`,{children:[(0,G.jsxs)(`h3`,{children:[z(`채팅`,`Chat`),` `,(0,G.jsxs)(`small`,{children:[`· `,t]})]}),(0,G.jsx)(Mo,{className:`x`,onClick:()=>a(!1),"aria-label":z(`닫기`,`Close`),title:z(`닫기`,`Close`),children:(0,G.jsx)(aa,{name:`close`,size:`0.9em`})})]}),(0,G.jsxs)(`ol`,{ref:c,"aria-live":`polite`,"aria-label":z(`채팅 글`,`Messages`),children:[e.length===0&&(0,G.jsx)(`li`,{className:`empty`,children:z(`아직 글이 없어요. 인사해 보세요`,`No messages yet. Say hi!`)}),e.map((e,n)=>(0,G.jsxs)(`li`,{"data-me":e.by===`me`,children:[e.by===`peer`&&(0,G.jsx)(`small`,{children:t}),(0,G.jsx)(`span`,{children:e.text})]},`${e.at}-${n}`))]}),(0,G.jsx)(`div`,{className:`quick`,"aria-label":z(`빠른 말`,`Quick messages`),children:Oo().map(e=>(0,G.jsx)(Mo,{type:`button`,disabled:r,onClick:()=>{n(e),l.current?.focus()},children:e},e))}),(0,G.jsxs)(`form`,{onSubmit:e=>{e.preventDefault(),h()},children:[(0,G.jsx)(`input`,{ref:l,value:o,maxLength:120,placeholder:r?z(`연결을 기다리는 중`,`Waiting for connection`):z(`메시지 보내기`,`Message`),disabled:r,onChange:e=>s(e.target.value),"aria-label":z(`채팅 메시지`,`Chat message`),enterKeyHint:`send`,autoComplete:`off`}),(0,G.jsx)(Mo,{className:`send`,type:`submit`,disabled:r||!o.trim(),"aria-label":z(`보내기`,`Send`),title:z(`보내기`,`Send`),children:(0,G.jsx)(aa,{name:`send`,size:`0.95em`})})]})]})})]})}var jo=t(F)`
  .badge {
    min-width: 1.4em;
    padding: 0 0.35em;
    font-weight: normal;
    color: ${o.ink};
    background: ${o.accent};
  }
`,Mo=t.button`
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex: none;
  height: ${Do}px;
  padding: 0 0.65em;
  border: 0;
  font: inherit;
  font-size: 0.8em;
  white-space: nowrap;
  cursor: pointer;
  color: ${o.text};
  background: ${o.panelDeep};
  ${V(o.line)}
  &:hover:not(:disabled) {
    color: ${o.ice};
    ${V(o.accent)}
  }
  &:disabled {
    cursor: default;
    color: ${o.faint};
  }
`,No=t.div`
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
`,Po=t.div`
  display: flex;
  flex-direction: column;
  gap: 6px;
  width: 100%;
  height: min(40dvh, 19rem);
  padding: 8px 8px max(8px, env(safe-area-inset-bottom));
  pointer-events: auto;
  background: ${o.panel};
  ${V(o.lineStrong,`#040a16`)}
  @media (min-width: 700px) {
    width: 18rem;
    height: 21rem;
  }

  header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    min-height: ${Do}px;
  }
  .x {
    width: ${Do}px;
    padding: 0;
  }
  h3 {
    margin: 0;
    font-size: 0.85em;
    font-weight: normal;
    color: ${o.text};
    small {
      color: ${o.faint};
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
    background: ${o.panelDeep};
    ${V(o.line)}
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
      color: ${o.faint};
    }
    span {
      padding: 3px 8px;
      color: ${o.text};
      background: ${o.panel};
      ${V(o.line)}
    }
  }
  li[data-me='true'] {
    align-self: flex-end;
    align-items: flex-end;
    span {
      color: ${o.ink};
      background: ${o.ice};
      ${V(o.ice)}
    }
  }
  li.empty {
    align-self: center;
    max-width: none;
    margin: auto 0;
    color: ${o.faint};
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
    height: ${Do}px;
    padding: 0 8px;
    border: 0;
    font: inherit;
    font-size: 16px; /* 휴대폰에서 누를 때 화면이 커지지 않게 */
    color: ${o.text};
    background: ${o.panelDeep};
    ${V(o.line)}
    &:focus {
      outline: none;
      ${V(o.accent)}
    }
  }
  .send {
    width: ${36}px;
    padding: 0;
  }
`,Fo={o:`#0a1c33`,f:`#d6f1ff`,s:`#9fd3f2`,h:`#ffffff`,m:`#7a2c3c`,p:`#ff8fa3`,t:`#5fc3ff`,w:`#ffffff`,g:`#c7d6e6`,b:`#4b88c4`,y:`#fff1a8`,Y:`#ffb347`,R:`#e2463c`},Io=[[`................`,`......oo..oo....`,`..oo.ohfoohfo...`,`.ohfoofffoffo.oo`,`.offoofffoffoohf`,`.offoofffoffoffo`,`.offoofffoffoffo`,`.offfofffoffoffo`,`.offffffffffffo.`,`..offffffffffso.`,`oooofffffffffso.`,`ohfffffffffffso.`,`.ooffffffffffso.`,`...offfffffsso..`,`....ossssssso...`,`.....ooooooo....`],[`................`,`.......oo.......`,`......ohfo......`,`......offo......`,`.....offfo......`,`.....offfo......`,`..ooooffffooooo.`,`.obbofffffffffo.`,`.obbofffffffffo.`,`.obboooooooooso.`,`.obbofffffffsso.`,`.obboooooooooso.`,`.obbofffffffsso.`,`.obbooooooooooo.`,`..ooffffffffso..`,`....oooooooooo..`],[`................`,`....oooooooo....`,`...ohfffffffo...`,`..ohfffffffffo..`,`.ohfffffffffffo.`,`.offoffffffoffo.`,`.ofofoffffofofo.`,`.offffffffffffo.`,`.opffffffffffpo.`,`.offooooooooffo.`,`.offommmmmmofso.`,`.offfomppmofsso.`,`..offfoooofsso..`,`...offffffsso...`,`....oooooooo....`,`................`],[`................`,`....oooooooo....`,`...ohfffffffo...`,`..oooffffffooo..`,`.ohfffffffffffo.`,`.offhoffffhoffo.`,`.offooffffooffo.`,`.offffffffffffo.`,`.offffffffffffo.`,`.offfffoofffffo.`,`.offffommofffso.`,`.offffommoffsso.`,`..offffooffsso..`,`...offffffsso...`,`....oooooooo....`,`................`],[`................`,`....oooooooo....`,`...ohfffffffo...`,`..ohffffffoofo..`,`.ohoooffffffofo.`,`.offffffffffffo.`,`.offfofffffoffo.`,`.offfofffffoffo.`,`.offffffffffffo.`,`.offffffffffffo.`,`.offffffoooffso.`,`.offffooffffsso.`,`..offffffffssso.`,`...offffffsso...`,`....oooooooo....`,`................`],[`................`,`....oooooooo....`,`...ohfffffffo...`,`..ohfffffffffo..`,`.ohfoffffffoffo.`,`.ofoffffffffofo.`,`.offffffffffffo.`,`.offooffffooffo.`,`.offtfffffffffo.`,`.offtfffffffffo.`,`.ofttffffffffso.`,`.offffooooffsso.`,`..offoffffosso..`,`...offffffsso...`,`....oooooooo....`,`................`],[`.g............g.`,`g...oooooooo...g`,`.g.ohfffffffo.g.`,`..ohfffffffffo..`,`.ohoffffffffofo.`,`.offooffffooffo.`,`.offffffffffffo.`,`.offooffffooffo.`,`.opffffffffffpo.`,`.offffffffffffo.`,`.offoooooooofso.`,`.offowwowwwosso.`,`..ofooooooooso..`,`...offffffsso...`,`....oooooooo....`,`................`],[`........o.......`,`.......oRo......`,`......oRRo......`,`.....oRRRo..o...`,`.....oRYRRo.oo..`,`....oRRYRRooRo..`,`...oRRYYRRRRRo..`,`...oRYYYYRRRRo..`,`..oRRYyyYYRRRRo.`,`..oRYYyyyYYRRRo.`,`..oRYyyyyyYYRRo.`,`..oRYyywyyyYRRo.`,`..oRRYyyyyYYRRo.`,`...oRRYYYYYRRo..`,`....ooRRRRRoo...`,`......ooooo.....`]],Lo=new Map;function Ro(e){let t=Lo.get(e);if(t)return t;let n=document.createElement(`canvas`);n.width=16,n.height=16;let r=n.getContext(`2d`);Io[e].forEach((e,t)=>{for(let n=0;n<16;n++){let i=Fo[e[n]];i&&(r.fillStyle=i,r.fillRect(n,t,1,1))}});let i=n.toDataURL();return Lo.set(e,i),i}var zo=Io.length,Bo=[{ko:`안녕`,en:`Hi`},{ko:`좋아`,en:`Nice`},{ko:`하하`,en:`Haha`},{ko:`오!`,en:`Wow`},{ko:`음…`,en:`Hmm`},{ko:`아쉽다`,en:`Oops`},{ko:`분하다`,en:`Grr`},{ko:`불타오른다`,en:`On fire`}];if(Bo.length!==8||zo!==8)throw Error(`감정 표현 가짓수가 서로 다름`);var Vo=1500,Ho=2200,Uo=[0,2,6,4,4,1,2,7],Wo=e=>Math.random()<.55?Uo[e]:null;function Go({onPick:e,disabled:t=!1}){let[n,r]=(0,U.useState)(!1),[i,a]=(0,U.useState)(!1),o=(0,U.useRef)(null),s=(0,U.useRef)(null);Yi(()=>r(!1),n),(0,U.useEffect)(()=>{if(!n)return;let e=e=>{o.current?.contains(e.target)||r(!1)};return addEventListener(`pointerdown`,e),()=>removeEventListener(`pointerdown`,e)},[n]),(0,U.useEffect)(()=>{if(!i)return;let e=setTimeout(()=>a(!1),Vo);return()=>clearTimeout(e)},[i]),(0,U.useEffect)(()=>{t&&r(!1)},[t]);let c=t=>{r(!1),a(!0),e(t),s.current?.focus({preventScroll:!0})};return(0,G.jsxs)(Jo,{ref:o,children:[(0,G.jsx)(`button`,{ref:s,className:`toggle`,"aria-label":z(`감정 표현`,`Emotes`),"aria-expanded":n,"aria-haspopup":`menu`,"data-open":n,disabled:t,"aria-disabled":i||void 0,"data-resting":i,onClick:()=>!i&&r(e=>!e),children:n?`✕`:(0,G.jsx)(`img`,{src:Ro(2),alt:``})}),n&&(0,G.jsx)(`div`,{className:`fan`,role:`menu`,"aria-label":z(`감정 표현 고르기`,`Pick an emote`),children:Bo.map((e,t)=>(0,G.jsx)(`button`,{role:`menuitem`,title:z(e.ko,e.en),"aria-label":z(e.ko,e.en),style:{animationDelay:`${t*28}ms`},onClick:()=>c(t),children:(0,G.jsx)(`img`,{src:Ro(t),alt:``})},t))})]})}function Ko({id:e}){return(0,G.jsx)(Xo,{src:Ro(e),alt:z(Bo[e].ko,Bo[e].en),role:`img`,"aria-label":z(Bo[e].ko,Bo[e].en)})}var qo=r`
  from { opacity: 0; transform: translate(40%, 40%) scale(0.2); }
  to { opacity: 1; transform: none; }
`,Jo=t.div`
  position: relative;
  align-self: center;
  /* 도트 그림은 16칸을 정수 배로 (2배): 칸이 또렷하게 */
  img {
    display: block;
    width: 32px;
    height: 32px;
    margin: auto;
    image-rendering: pixelated;
    pointer-events: none;
  }
  /* 단추 줄 (휴대폰은 칸을 늘림)에 있어도 둥근 크기 그대로 */
  && {
    flex: none;
    padding: 0;
  }
  .toggle {
    width: 44px;
    height: 44px;
    border: 0;
    border-radius: 50%;
    font-size: 1.3em;
    line-height: 1;
    cursor: pointer;
    color: ${o.text};
    background: ${o.panel};
    box-shadow:
      0 0 0 2px ${o.lineStrong},
      0 3px 0 2px ${o.panelDeep};
    -webkit-tap-highlight-color: transparent;
    transition: transform 0.12s;
    &[data-open='true'] {
      transform: rotate(90deg);
      font-size: 1.1em;
      background: #16305a;
      box-shadow:
        0 0 0 2px ${o.accent},
        0 3px 0 2px ${o.panelDeep};
    }
    &:disabled,
    &[data-resting='true'] {
      opacity: 0.45;
      cursor: default;
    }
  }
  /* 펼친 것: 단추 위로 4×2 (오른쪽 아래 = 단추 쪽에서 차례로 튀어나옴) */
  .fan {
    position: absolute;
    z-index: 30;
    bottom: calc(100% + 10px);
    right: 0;
    display: grid;
    grid-template-columns: repeat(4, 44px);
    gap: 6px;
    padding: 8px;
    background: rgba(11, 23, 48, 0.94);
    ${V(o.lineStrong)}
    button {
      width: 44px;
      height: 44px;
      border: 0;
      border-radius: 50%;
      font-size: 1.35em;
      line-height: 1;
      cursor: pointer;
      background: ${o.panelDeep};
      box-shadow: 0 0 0 2px ${o.line};
      animation: ${qo} 0.18s ease-out both;
      -webkit-tap-highlight-color: transparent;
      &:hover,
      &:focus-visible {
        background: #16305a;
        box-shadow: 0 0 0 2px ${o.accent};
      }
      &:active {
        transform: scale(0.9);
      }
    }
    @media (prefers-reduced-motion: reduce) {
      button {
        animation: none;
      }
    }
  }
`,Yo=r`
  0% { opacity: 0; transform: translate(-50%, 6px) scale(0.3); }
  14% { opacity: 1; transform: translate(-50%, -4px) scale(1.25); }
  24% { transform: translate(-50%, 0) scale(1); }
  82% { opacity: 1; transform: translate(-50%, 0) scale(1); }
  100% { opacity: 0; transform: translate(-50%, -8px) scale(0.9); }
`,Xo=t.img`
  position: absolute;
  z-index: 5;
  left: 50%;
  bottom: calc(100% - 0.3em);
  width: 48px;
  height: 48px;
  image-rendering: pixelated;
  pointer-events: none;
  filter: drop-shadow(0 2px 0 rgba(4, 8, 18, 0.6));
  animation: ${Yo} ${Ho}ms ease-out both;
  @media (prefers-reduced-motion: reduce) {
    animation: none;
    transform: translateX(-50%);
  }
`;function Zo(){let[e,t]=(0,U.useState)(Mt);return[e,()=>t(e=>(it(!e),!e))]}function Qo(e,t=!1,n=1600){let[r,i]=(0,U.useState)({sig:e,show:!0,wait:!1});r.sig!==e&&i({sig:e,show:t,wait:!t}),(0,U.useEffect)(()=>{if(!r.wait)return;let e=setTimeout(()=>i(e=>e.sig===r.sig?{...e,show:!0,wait:!1}:e),n);return()=>clearTimeout(e)},[r.wait,r.sig,n]);let a=(0,U.useCallback)(e=>i(t=>({...t,show:e,wait:!1})),[]);return[r.sig===e?r.show:t,a]}function $o(e,t,n,r){let i=(0,U.useRef)(r);i.current=r;let a=n&&e&&t?e.auto?.(t)??null:null;(0,U.useEffect)(()=>{if(a===null)return;let e=setTimeout(()=>i.current(a),900);return()=>clearTimeout(e)},[a,t])}var es=(e,t)=>({text:e.length>22?e.slice(0,21)+`…`:e,key:t});function ts(e,t){let[n,r]=(0,U.useState)(null),i=(0,U.useRef)(e);return(0,U.useEffect)(()=>{if(!e||e===i.current)return;r(e);let n=setTimeout(()=>r(null),t);return()=>clearTimeout(n)},[e,t]),n}function ns(){let[e,t]=(0,U.useState)([]),n=ts(e.at(-1),3200);return{log:e,send:e=>{let n=bt(e);n&&t(e=>[...e,{text:n,by:`me`,at:Date.now()}].slice(-30))},bubble:n?es(n.text,n.at):void 0}}var rs=e=>e?{id:e.id,key:e.at}:void 0;function is(){let[e,t]=(0,U.useState)(null),[n,r]=(0,U.useState)(null),i=(0,U.useRef)(void 0);(0,U.useEffect)(()=>()=>clearTimeout(i.current),[]);let a=ts(e,Ho),o=ts(n,Ho);return{mine:rs(a),cpu:rs(o),pick:e=>{t({id:e,at:Date.now()}),clearTimeout(i.current);let n=Wo(e);n!==null&&(i.current=setTimeout(()=>r({id:n,at:Date.now()}),900+Math.random()*700))}}}var as=(e,t,n)=>t.sides[n]===`선공`||t.sides[n]===`후공`?z(`내 차례`,`Your turn`):z(`내 차례 (${t.sides[n]})`,`Your turn (${X(e,n)})`);function os({current:e,onPick:t,onClose:n}){let[r,i]=(0,U.useState)(gi);(0,U.useEffect)(()=>_i(()=>i(!0)),[]),Yi(n);let a=(0,U.useRef)(null);(0,U.useEffect)(()=>a.current?.focus(),[]);let o=Li.filter(t=>t!==e);return(0,G.jsx)(ss,{onClick:n,children:(0,G.jsxs)(`div`,{className:`card`,role:`dialog`,"aria-modal":`true`,"aria-label":z(`게임 바꾸기`,`Switch game`),onClick:e=>e.stopPropagation(),children:[(0,G.jsx)(oa,{className:`x`,icon:`close`,label:z(`닫기`,`Close`),onClick:n}),(0,G.jsx)(`h2`,{children:z(`게임 바꾸기`,`Switch game`)}),(0,G.jsx)(`p`,{children:z(`상대가 받으면 같은 방에서 바로 시작해요`,`Starts right away in this room once your opponent accepts`)}),(0,G.jsx)(`div`,{className:`grid`,children:Li.map(n=>(0,G.jsxs)(`button`,{ref:n===o[0]?a:void 0,disabled:n===e,"aria-current":n===e,onClick:()=>t(n),children:[(0,G.jsx)(`img`,{src:ra(n,r),alt:``}),(0,G.jsx)(`span`,{children:Y(n)}),n===e&&(0,G.jsx)(`small`,{children:z(`지금`,`Now`)})]},n))})]})})}var ss=t.div`
  /* 결과 창 (55)보다 위, 확인 창 (60)보다 아래 */
  ${rt}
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
    ${Ie}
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
    color: ${o.ice};
  }
  p {
    margin: 0 0 0.4em;
    font-size: 0.85em;
    color: ${o.sub};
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
    color: ${o.text};
    cursor: pointer;
    background: ${o.panelDeep};
    ${V(o.line)}
    img {
      width: 60px;
      height: 45px;
      image-rendering: pixelated;
    }
    &:hover:not(:disabled),
    &:focus-visible {
      background: #17305a;
      ${V(o.lineStrong)}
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
      color: ${o.ice};
    }
  }
`;function cs({kind:e,pending:t=!1,mode:n,onExit:r,online:i,players:a,status:o,notice:s,prompt:c,board:l,flat:u,extra:d,actions:f,newGame:p,resign:m,switchGame:h,chat:g,emotes:_,result:v}){let[y,b]=Xi(),[x,S]=(0,U.useState)(!1),C=!!h?.enabled;(0,U.useEffect)(()=>{C||S(!1)},[C]);let w=async e=>{S(!1),h&&(!h.ask||await b(h.ask(e),z(`바꾸자고 청하기`,`Ask to switch`)))&&h.onPick(e)},[T,ee]=(0,U.useState)(!1),[te,E]=(0,U.useState)(!1),D=Z[e];return(0,G.jsxs)(fs,{children:[(0,G.jsxs)(`section`,{className:`side`,children:[(0,G.jsxs)(ps,{children:[(0,G.jsx)(F,{onClick:async()=>{(i!==`on`||await b(z(`대전에서 나갈까요? 연결이 끊겨요`,`Leave the match? You will be disconnected`),z(`나가기`,`Leave`),!0))&&r()},"aria-label":z(`나가기`,`Leave`),children:`←`}),(0,G.jsxs)(`div`,{className:`title`,children:[(0,G.jsx)(`b`,{children:t?z(`온라인 대전`,`Online match`):Y(e)}),(0,G.jsxs)(`small`,{children:[i&&(0,G.jsx)(`i`,{className:`dot`,"data-on":i===`on`}),n]})]}),D.views3d&&!t&&(0,G.jsx)(oa,{className:`view`,icon:u.on?`cube`:`flat`,label:u.on?z(`3D로 보기`,`3D view`):z(`평면으로 보기`,`Flat view`),onClick:u.toggle}),(0,G.jsx)(F,{className:D.views3d&&!t?`small`:`rules`,disabled:t,onClick:()=>ee(!0),children:z(`규칙`,`Rules`)}),(0,G.jsx)(F,{className:`small`,onClick:()=>E(!0),children:z(`설정`,`Settings`)})]}),T&&(0,G.jsx)(pa,{kind:e,onClose:()=>ee(!1)}),te&&(0,G.jsx)(ka,{onClose:()=>E(!1)}),(0,G.jsx)(ms,{children:a.map((e,t)=>(0,G.jsxs)(`div`,{className:`p`,"data-active":e.active,children:[(0,G.jsx)(`img`,{className:`chip`,src:e.icon,alt:``}),(0,G.jsxs)(`div`,{className:`who`,children:[(0,G.jsx)(`span`,{children:e.name}),(e.took?.length||e.lead)&&(0,G.jsxs)(`span`,{className:`took`,"aria-label":z(`잡은 기물 ${e.took?.length??0}개`,`${e.took?.length??0} captured`),children:[e.took?.map((e,t)=>(0,G.jsx)(`img`,{src:e,alt:``},t)),!!e.lead&&(0,G.jsxs)(`b`,{children:[`+`,e.lead]})]})]}),e.bubble&&(0,G.jsx)(`em`,{children:e.bubble.text},e.bubble.key),e.emote&&(0,G.jsx)(Ko,{id:e.emote.id},e.emote.key)]},t))}),(0,G.jsx)(`p`,{className:`status`,role:`status`,children:o}),s&&(0,G.jsx)(`p`,{className:`notice`,children:s}),!v&&c]}),(0,G.jsx)(`section`,{className:`stage`,children:(0,G.jsx)(U.Suspense,{fallback:null,children:l})}),(0,G.jsx)(`section`,{className:`bar`,children:(0,G.jsxs)(hs,{children:[D.extra&&d&&(0,G.jsx)(F,{disabled:!d.enabled,onClick:d.onPress,children:He(D.extra.label)}),f,(0,G.jsx)(F,{disabled:!p.enabled,onClick:async()=>(!p.ask||await b(p.ask,z(`새 판`,`New game`)))&&p.onNew(),children:p.label}),h&&(0,G.jsx)(F,{disabled:!h.enabled,onClick:()=>S(!0),children:h.label}),m&&(0,G.jsx)(F,{$tone:`red`,disabled:!m.enabled,onClick:async()=>await b(z(`기권할까요?`,`Resign?`),z(`기권`,`Resign`),!0)&&m.onResign(),children:z(`기권`,`Resign`)}),g,_]})}),v&&!x&&!y&&!T&&!te&&(0,G.jsx)(ls,{...v,other:h&&{label:z(`다른 게임`,`Other game`),disabled:!h.enabled,onClick:()=>S(!0)}}),x&&h&&(0,G.jsx)(os,{current:e,onPick:w,onClose:()=>S(!1)}),y]})}function ls({title:e,sub:t,again:n,other:r,onView:i,prompt:a}){let o=(0,U.useRef)(null);return(0,U.useEffect)(()=>{let e=document.activeElement;e&&(e.tagName===`INPUT`||e.tagName===`TEXTAREA`)||matchMedia(`(pointer: coarse)`).matches||o.current?.focus()},[]),Yi(i),(0,G.jsx)(_s,{role:`dialog`,"aria-modal":`true`,"aria-label":e,children:(0,G.jsxs)(`div`,{className:`card`,children:[(0,G.jsx)(oa,{className:`x`,icon:`close`,label:z(`닫기`,`Close`),onClick:i}),(0,G.jsx)(`h2`,{children:e}),t&&(0,G.jsx)(`p`,{children:t}),a,(0,G.jsxs)(`div`,{className:`row`,children:[(0,G.jsx)(F,{ref:o,$tone:`ice`,disabled:n.disabled,onClick:n.onClick,children:n.label}),r&&(0,G.jsx)(F,{disabled:r.disabled,onClick:r.onClick,children:r.label})]})]})})}var us=r`
  0% { opacity: 0; transform: translate(-50%, 0.3em) scale(0.9); }
  15%, 85% { opacity: 1; transform: translate(-50%, 0) scale(1); }
  100% { opacity: 0; transform: translate(-50%, -0.3em); }
`,ds=r`
  from { opacity: 0; transform: translateY(0.6em); }
  to { opacity: 1; transform: none; }
`,fs=t.main`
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
  ${mt} {
    .bar {
      position: sticky;
      bottom: 0;
      z-index: 5;
      padding-top: 0.5em;
      background: ${o.bg};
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
    color: ${o.ice};
  }
  .notice {
    margin: 0;
    padding: 0.4em 0.8em;
    font-size: 0.85em;
    color: ${o.sub};
    background: ${o.panelDeep};
  }
`,ps=t.header`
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
      color: ${o.sub};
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
    background: ${o.red};
  }
  .dot[data-on='true'] {
    background: #5fd39a;
  }
`,ms=t.div`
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
    ${_t}
    color: ${o.sub};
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
      color: ${o.ice};
    }
  }
  .p[data-active='true'] {
    color: ${o.text};
    background: #15305a;
    ${V(o.accent)}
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
    color: ${o.ink};
    background: ${o.ice};
    animation: ${us} 2.2s ease forwards;
    pointer-events: none;
  }
`,hs=t.div`
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 0.5em;

  ${mt} {
    width: 100%;
    > * {
      flex: 1;
      padding: 0 0.6em;
    }
  }
`,gs=t.div`
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: center;
  gap: 0.5em;
  padding: 0.5em 0.6em 0.5em 1em;
  background: ${o.panel};
  ${V(o.accent)}
  span {
    font-size: 0.9em;
  }
`,_s=t.div`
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
    background: ${o.panel};
    ${V(o.lineStrong,`#040a16`)}
    animation: ${ds} 0.3s ease-out;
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
    color: ${o.ice};
  }
  p {
    margin: 0 0 0.5em;
    color: ${o.sub};
  }
  .row {
    display: flex;
    flex-wrap: wrap;
    justify-content: center;
    gap: 0.5em;
  }
`;function vs({kind:e,level:t,side:n=0,resume:r,onExit:i}){let a=ns(),o=is(),s=$e[e],c=Z[e],l=()=>n===`random`?Math.random()<.5?0:1:n,[u,d]=(0,U.useState)(()=>r?.game??s.init()),[f,p]=(0,U.useState)(()=>r?.me??l()),[m,h]=Zo(),g=s.winner(u),[_,v]=Qo(`${g}`,!1,Z[e].resultDelay),y=g===null&&s.toMove(u)===f,b=Eo(),x=g===null&&!y&&!b,S=1-f;(0,U.useEffect)(()=>ot({kind:e,level:t,me:f,game:u}),[e,t,f,u]),(0,U.useEffect)(()=>{if(!x)return;let n=!0,r,i=performance.now(),a=c.cpuDelay(u);return xo(e,u,t).then(e=>{n&&(r=setTimeout(()=>{d(t=>t===u?s.play(t,e)??s.play(t,s.legal(t)[0])??t:t),c.quietMoves||et()},Math.max(0,a-(performance.now()-i))))}),()=>{n=!1,clearTimeout(r),bo()}},[x,u,t,e,s,c]);let C=(0,U.useCallback)(e=>d(t=>s.toMove(t)===f?s.play(t,e)??t:t),[s,f]);$o(s,u,y,C);let w=()=>{p(l()),d(s.init())},T=(0,U.useMemo)(()=>Xe(s,u,f),[s,u,f]),ee=(0,U.useMemo)(()=>!!c.extra&&y&&s.play(u,c.extra.move)!==null,[c,s,u,y]);return(0,G.jsx)(cs,{kind:e,mode:z(`컴퓨터 · ${Vi(t)}`,`Computer · ${Vi(t)}`),onExit:i,players:[{icon:c.icon(f),name:z(`나 (${X(e,f)})`,`You (${X(e,f)})`),active:y,bubble:a.bubble,emote:o.mine,...c.took?.(u,f)},{icon:c.icon(S),name:z(`컴퓨터 (${X(e,S)})`,`Computer (${X(e,S)})`),active:x,emote:o.cpu,...c.took?.(u,S)}],status:g===null?b?z(`내 선수를 고르는 중…`,`Choosing your player…`):x?z(`컴퓨터가 생각하는 중…`,`Computer is thinking…`):`${as(e,s,f)}${c.note(u)}`:z(`판이 끝났어요`,`Game over`),board:(0,G.jsx)(c.Board,{game:u,playable:y,me:f,hotSeat:!1,flat:m,onMove:C,peer:c.cpuTell?.(u,S)??null}),flat:{on:m,toggle:h},extra:{enabled:ee,onPress:()=>c.extra&&C(c.extra.move)},actions:(0,G.jsx)(G.Fragment,{children:(0,G.jsx)(F,{disabled:!T,onClick:()=>d(e=>Pt(s,e,f)),children:z(`무르기`,`Undo`)})}),newGame:{label:z(`새 판`,`New game`),enabled:u.moves.length>0,ask:g===null?z(`새 판을 시작할까요? 지금 판은 사라져요`,`Start a new game? The current game will be lost`):null,onNew:w},chat:(0,G.jsx)(Ao,{log:a.log,peer:z(`컴퓨터`,`Computer`),onSend:a.send}),emotes:(0,G.jsx)(Go,{onPick:o.pick}),result:g!==null&&_?{title:g===`draw`?z(`무승부`,`Draw`):g===f?z(`이겼어요`,`You won`):z(`졌어요`,`You lost`),sub:c.reason(u),again:{label:z(`한 판 더`,`Rematch`),onClick:w},onView:()=>v(!1)}:null})}function ys({kind:e,onExit:t}){let n=ns(),r=$e[e],i=Z[e],[a,o]=(0,U.useState)(()=>ue(e)??r.init());(0,U.useEffect)(()=>v(e,a),[e,a]);let[s,c]=Zo(),l=r.winner(a),[u,d]=Qo(`${l}`,!1,Z[e].resultDelay),f=r.toMove(a),p=l===null,m=(0,U.useCallback)(e=>o(t=>r.play(t,e)??t),[r]);$o(r,a,p,m);let h=()=>o(r.init()),g=t=>({icon:i.icon(t),name:X(e,t),active:p&&f===t,...i.took?.(a,t)});return(0,G.jsx)(cs,{kind:e,mode:z(`한 화면 2인`,`Two players, one screen`),onExit:t,players:[{...g(0),bubble:n.bubble},g(1)],status:p?z(`${r.sides[f]} 차례${i.note(a)}`,`${X(e,f)} to move${i.note(a)}`):z(`판이 끝났어요`,`Game over`),board:(0,G.jsx)(i.Board,{game:a,playable:p,me:0,hotSeat:!0,flat:s,onMove:m}),flat:{on:s,toggle:c},extra:{enabled:!!i.extra&&p&&r.play(a,i.extra.move)!==null,onPress:()=>i.extra&&m(i.extra.move)},actions:(0,G.jsx)(G.Fragment,{children:(0,G.jsx)(F,{disabled:!Xe(r,a,null),onClick:()=>o(e=>Pt(r,e,null)),children:z(`무르기`,`Undo`)})}),newGame:{label:z(`새 판`,`New game`),enabled:a.moves.length>0,ask:p?z(`새 판을 시작할까요? 지금 판은 사라져요`,`Start a new game? The current game will be lost`):null,onNew:h},chat:(0,G.jsx)(Ao,{log:n.log,peer:z(`상대`,`Opponent`),onSend:n.send}),result:!p&&u?{title:l===`draw`?z(`무승부`,`Draw`):z(`${r.sides[l]} 승리`,`${X(e,l)} wins`),sub:i.reason(a),again:{label:z(`한 판 더`,`Rematch`),onClick:h},onView:()=>d(!1)}:null})}function bs(e){if(!e)return!1;if(e.endsWith(`.local`))return!0;let t=e.match(/^(\d+)\.(\d+)\./);if(t){let[e,n]=[+t[1],+t[2]];return e===10||e===172&&n>=16&&n<=31||e===192&&n===168||e===169&&n===254}return/^f[cd]|^fe80/i.test(e)}async function xs(e){let t=await e.getStats(),n;if(t.forEach(e=>{e.type===`transport`&&e.selectedCandidatePairId&&(n=t.get(e.selectedCandidatePairId))}),n||t.forEach(e=>{e.type===`candidate-pair`&&e.state===`succeeded`&&(e.nominated||e.selected)&&(n=e)}),!n)return null;let r=t.get(n.localCandidateId),i=t.get(n.remoteCandidateId);if(!r||!i)return null;let a=typeof n.currentRoundTripTime==`number`?Math.round(n.currentRoundTripTime*1e3):null;if(r.candidateType===`relay`||i.candidateType===`relay`)return{kind:`relay`,rtt:a};let o=e=>e.candidateType===`host`||bs(e.address??e.ip);return{kind:o(r)&&o(i)?`lan`:`direct`,rtt:a}}function Ss(e,t){let[n,r]=(0,U.useState)(null);return(0,U.useEffect)(()=>{if(!t)return r(null);let n=!0,i=async()=>{let t=e.pc;if(t)try{let e=await xs(t);n&&r(e)}catch{}};i();let a=setInterval(i,3e3);return()=>{n=!1,clearInterval(a)}},[e,t]),n}function Cs({link:e,role:t,kind:n,name:r,resume:i,onExit:a,onReconnect:o}){let s=(0,U.useRef)(i??xt(t,t===`host`?n:null)),[,c]=(0,U.useReducer)(e=>e+1,0),l=(0,U.useCallback)(t=>{let n=t(s.current);s.current=n.s,n.send.forEach(t=>e.send(t)),c()},[e]),u=s.current,[d,f]=(0,U.useState)(e.state),[p,m]=Zo();jn(),(0,U.useEffect)(()=>{let t=e.state;return e.onState=n=>{n===`open`&&t===`unstable`&&e.send(be(r)),t=n,f(n)},f(e.state),e.listen(e=>l(t=>Ce(t,e))),e.send(be(r)),()=>{e.listen(null),e.onState=()=>{}}},[e,r,l]);let h=!!(u.kind&&Z[u.kind].quietMoves),g=ne(u),_=u.game?.moves.length??0,v=(0,U.useRef)(_);(0,U.useEffect)(()=>{g&&_>v.current&&!h&&et(),v.current=_},[g,_,h]),(0,U.useEffect)(()=>re(u),[u]);let y=D(u),[b,S]=Qo(`${y}|${u.round}`,!!u.resigned,u.kind?Z[u.kind].resultDelay:void 0);(0,U.useEffect)(()=>{if(!u.notice)return;let e=setTimeout(()=>l(e=>w(e,{t:`dismiss`})),2600);return()=>clearTimeout(e)},[u.notice,l]);let C=ts(u.chat.at(-1),3200),T=e=>C?.by===e?es(C.text,C.at):void 0,ee=ts(u.emote.me,Ho),te=ts(u.emote.peer,Ho),E=x(u),O=1-E,k=u.peerName||z(`상대`,`Opponent`),A=d===`closed`||d===`failed`,ie=d===`unstable`,[ae,j]=(0,U.useState)(!1);(0,U.useEffect)(()=>{if(j(!1),!ie)return;let e=setTimeout(()=>j(!0),2e4);return()=>clearTimeout(e)},[ie]);let M=Ss(e,d===`open`),oe=M?` · ${M.kind===`lan`?z(`같은 와이파이`,`Same Wi-Fi`):M.kind===`direct`?z(`인터넷 직접`,`Direct`):z(`중계`,`Relayed`)}${M.rtt===null?``:` ${M.rtt}ms`}`:``,N=!A&&!ie,P=(0,U.useCallback)(e=>l(t=>w(t,e)),[l]),se=(0,U.useCallback)(e=>P({t:`place`,i:e}),[P]),ce=(0,U.useCallback)(e=>P({t:`tell`,v:e}),[P,u.round,u.started]),I=u.game,L=u.kind?$e[u.kind]:null,le=u.kind??`omok`,R=Z[le],ue=I&&L?L.winner(I):null,de=I&&L?L.toMove(I):0,fe=he(u)&&!A&&!ie;$o(L,I,fe&&!u.ask,se);let pe=(0,U.useMemo)(()=>!!(L&&I&&Xe(L,I,E)),[L,I,E]),me=u.resigned?u.resigned===`me`?{title:z(`기권했어요`,`You resigned`),sub:``}:{title:z(`이겼어요`,`You won`),sub:z(`상대 기권`,`Opponent resigned`)}:ue===null||!I?null:{title:ue===`draw`?z(`무승부`,`Draw`):ue===E?z(`이겼어요`,`You won`):z(`졌어요`,`You lost`),sub:R.reason(I)},ge=A?z(`연결이 끊겼어요`,`Disconnected`):ie?z(`연결이 잠깐 끊겼어요. 다시 잇는 중…`,`Connection lost. Reconnecting…`):u.mismatch?z(`판본이 달라요. 새로 고침해 주세요`,`Version mismatch. Please refresh`):!u.started||!I||!L?z(`상대를 기다리는 중…`,`Waiting for opponent…`):y?z(`판이 끝났어요`,`Game over`):g?`${as(le,L,E)}${R.note(I)}`:z(`${k} 차례`,`${k}'s turn`),_e=u.ask?.by===`me`,ve=_e&&u.ask?.what===`rematch`&&!!u.ask.game,ye=z(`바꾸기 청함…`,`Switch requested…`),xe=u.ask?.by===`peer`?(0,G.jsxs)(gs,{role:`alertdialog`,"aria-label":z(`상대의 요청`,`Opponent request`),children:[(0,G.jsx)(`span`,{children:u.ask.game&&u.ask.game!==u.kind?z(`${lt(k,`이가`)} ${lt(Y(u.ask.game),`으로`)} 바꾸자고 해요${y?``:` (지금 판은 사라져요)`}`,`${k} wants to switch to ${Y(u.ask.game)}${y?``:` (this game will be lost)`}`):z(`${lt(k,`이가`)} ${u.ask.what===`undo`?`무르기를`:`새 판을`} 청했어요`,`${k} requested ${u.ask.what===`undo`?`an undo`:`a new game`}`)}),(0,G.jsx)(F,{$tone:`ice`,onClick:()=>P({t:`reply`,ok:!0}),children:z(`받기`,`Accept`)}),(0,G.jsx)(F,{onClick:()=>P({t:`reply`,ok:!1}),children:z(`거절`,`Decline`)})]}):null,Se=e=>u.kind?X(u.kind,e):`?`;return(0,G.jsx)(cs,{kind:le,pending:!u.kind,mode:(t===`host`?z(`온라인 · 방장`,`Online · Host`):z(`온라인`,`Online`))+oe,onExit:a,online:A?`off`:`on`,players:[{icon:R.icon(E),name:z(`나 (${Se(E)})`,`You (${Se(E)})`),active:u.started&&!y&&de===E,bubble:T(`me`),emote:rs(ee),...I?R.took?.(I,E):{}},{icon:R.icon(O),name:`${k} (${Se(O)})`,active:u.started&&!y&&de!==E,bubble:T(`peer`),emote:rs(te),...I?R.took?.(I,O):{}}],status:ge,notice:u.notice&&He(u.notice),prompt:A||ae&&u.started?(0,G.jsxs)(gs,{role:`alert`,children:[(0,G.jsx)(`span`,{children:A&&!u.started?z(`연결이 끊겼어요`,`Disconnected`):A?z(`판은 저장돼 있어요. 새 코드로 다시 연결하면 이어서 둬요`,`The game is saved. Reconnect with a new code to continue`):z(`연결이 오래 끊겨 있어요. 기다리거나, 새 방으로 다시 연결해 이어서 둘 수 있어요 (판은 저장돼 있어요)`,`Still disconnected. Keep waiting, or reconnect in a new room to continue (the game is saved)`)}),u.started&&(0,G.jsx)(F,{$tone:`ice`,onClick:()=>o(u),children:z(`다시 연결`,`Reconnect`)})]}):xe,board:I?(0,G.jsx)(R.Board,{game:I,playable:fe,me:E,hotSeat:!1,flat:p,onMove:se,peer:we(u),onTell:ce}):null,flat:{on:p,toggle:m},extra:{enabled:!!R.extra&&!!L&&!!I&&fe&&L.play(I,R.extra.move)!==null,onPress:()=>R.extra&&se(R.extra.move)},actions:(0,G.jsx)(F,{disabled:!N||y||!!u.ask||!pe,onClick:()=>P({t:`ask`,what:`undo`}),children:_e&&u.ask?.what===`undo`?z(`무르기 청함…`,`Undo requested…`):z(`무르기`,`Undo`)}),newGame:{label:_e&&u.ask?.what===`rematch`&&!ve?z(`새 판 청함…`,`New game requested…`):z(`새 판`,`New game`),enabled:N&&!u.ask&&u.started,ask:y?null:z(`상대에게 새 판을 청할까요? 받으면 지금 판은 사라져요`,`Ask your opponent for a new game? The current game will be lost if accepted`),onNew:()=>P({t:`ask`,what:`rematch`})},switchGame:{label:ve?ye:z(`다른 게임`,`Other game`),enabled:N&&!u.ask&&u.started,ask:y?null:e=>z(`상대에게 ${lt(Y(e),`으로`)} 바꾸자고 청할까요? 받으면 지금 판은 사라져요`,`Ask your opponent to switch to ${Y(e)}? The current game will be lost if accepted`),onPick:e=>P({t:`ask`,what:`rematch`,game:e})},resign:{enabled:N&&!y&&u.started,onResign:()=>P({t:`resign`})},chat:(0,G.jsx)(Ao,{log:u.chat,peer:k,disabled:!N,onSend:e=>P({t:`chat`,text:e})}),emotes:(0,G.jsx)(Go,{disabled:!N,onPick:e=>P({t:`emote`,id:e})}),result:me&&b&&!A?{...me,again:{label:ve?ye:_e?z(`새 판 청함…`,`New game requested…`):z(`한 판 더 (순서 바꿔서)`,`Rematch (swap sides)`),disabled:!!u.ask,onClick:()=>P({t:`ask`,what:`rematch`})},onView:()=>S(!1),prompt:xe}:null})}var ws=K(()=>W(()=>import(`./TetrisGame-C_0HST0D.js`),__vite__mapDeps([12,1,3,4,6]),import.meta.url)),Ts=K(()=>W(()=>import(`./OgCard-y93zmu_y.js`),__vite__mapDeps([13,1,3,4]),import.meta.url)),Es=K(()=>W(()=>import(`./Room-KjzG6lWW.js`),__vite__mapDeps([14,1,3,15,4]),import.meta.url)),Ds=K(()=>W(()=>import(`./Connect-CqVzoSx5.js`).then(e=>e.t),__vite__mapDeps([15,1,3,4]),import.meta.url)),Os=K(()=>W(()=>import(`./Connect-CqVzoSx5.js`).then(e=>e.t).then(e=>({default:e.AnswerRelay})),__vite__mapDeps([15,1,3,4]),import.meta.url));function ks(){let e=location.hash.match(/^#og=(\w+)$/)?.[1];if(e&&(e===`home`||Me(e)))return{t:`og`,kind:e};let t=On();if(t)return{t:`connect`,role:`guest`,kind:null,code:t};let n=An();if(n)return{t:`room`,role:`guest`,kind:null,code:n};let r=kn();if(r)return{t:`relay`,code:r};let i=fe();if(i?.t===`local`&&Z[i.kind].hotSeat)return{t:`local`,kind:i.kind};if(i?.t===`ai`){let e=Ye();if(e)return{t:`ai`,kind:e.kind,level:e.level,resume:e}}return{t:`home`}}function As(){Je();let[e,t]=(0,U.useState)(ks);(0,U.useEffect)(()=>{(On()||kn()||An())&&history.replaceState(null,``,location.pathname+location.search);let e=()=>{if(!(On()||kn()||An()))return;let e=ks();history.replaceState(null,``,location.pathname+location.search),t(t=>t.t===`home`?e:t)};return addEventListener(`hashchange`,e),()=>removeEventListener(`hashchange`,e)},[]);let[n,r]=(0,U.useState)(f),[i,a]=(0,U.useState)(Lt),[o,s]=(0,U.useState)(Bt),[c,l]=(0,U.useState)(g);(0,U.useEffect)(()=>{le(e.t===`local`?{t:`local`,kind:e.kind}:e.t===`ai`?{t:`ai`}:null)},[e]);let u=(0,U.useCallback)(()=>{location.hash&&history.replaceState(null,``,location.pathname+location.search),t(e=>(e.t===`online`&&e.link.close(),{t:`home`}))},[]),d=(0,U.useCallback)((e,n,r)=>i=>t({t:`online`,role:e,kind:n,link:i,resume:r}),[]),p=(0,U.useCallback)(e=>{t(t=>(t.t===`online`&&t.link.close(),{t:`room`,role:e.role,kind:e.kind,resume:e}))},[]);return(0,U.useEffect)(()=>Pn(()=>{Pi(),[ws,Es,Ds].forEach(e=>e.preload())}),[]),(0,G.jsxs)(G.Fragment,{children:[(0,G.jsx)(Ge,{}),(0,G.jsx)(Fn,{children:(0,G.jsxs)(U.Suspense,{fallback:null,children:[e.t===`home`&&(0,G.jsx)(ja,{name:n,onName:e=>{r(e),ee(e)},level:i,onLevel:e=>{a(e),se(e)},side:c,onSide:e=>{l(e),Ht(e)},kind:o,onKind:e=>{s(e),ae(e)},onPick:e=>{if(e===`solo`)return t({t:`solo`});o!==`tetris`&&(e===`ai`?(ot(null),t({t:`ai`,kind:o,level:i})):e===`local`?t({t:`local`,kind:o}):(re(null),t({t:`room`,role:e,kind:e===`host`?o:null})))},onResume:e=>t(e.t===`ai`?{t:`ai`,kind:e.save.kind,level:e.save.level,resume:e.save}:{t:`room`,role:e.session.role,kind:e.session.kind,resume:e.session})}),e.t===`local`&&(0,G.jsx)(ys,{kind:e.kind,onExit:u},e.kind),e.t===`ai`&&(0,G.jsx)(vs,{kind:e.kind,level:e.level,side:c,resume:e.resume,onExit:u}),e.t===`solo`&&(0,G.jsx)(ws,{onExit:u}),e.t===`og`&&(0,G.jsx)(Ts,{kind:e.kind}),e.t===`relay`&&(0,G.jsx)(Os,{code:e.code,onHome:u}),e.t===`room`&&(0,G.jsx)(Es,{role:e.role,kind:e.kind,initial:e.code,resuming:!!e.resume,onReady:d(e.role,e.kind,e.resume),onManual:()=>t({t:`connect`,role:e.role,kind:e.kind,resume:e.resume}),onBack:u}),e.t===`connect`&&(0,G.jsx)(Ds,{role:e.role,kind:e.kind,initial:e.code,resuming:!!e.resume,onReady:d(e.role,e.kind,e.resume),onBack:u}),e.t===`online`&&(0,G.jsx)(Cs,{link:e.link,role:e.role,kind:e.kind,name:n.trim(),resume:e.resume,onExit:u,onReconnect:p})]})})]})}Oa(),(0,Ut.createRoot)(document.getElementById(`root`)).render((0,G.jsx)(U.StrictMode,{children:(0,G.jsx)(As,{})}));export{nn as A,ni as C,En as D,jn as E,tn as F,en as I,$t as L,qt as M,Qt as N,xn as O,Zt as P,Kr as S,Dn as T,Gr as _,Xi as a,Qr as b,Y as c,ii as d,oi as f,_i as g,ai as h,ra as i,an as j,W as k,Ti as l,ri as m,ka as n,Li as o,Di as p,pa as r,Ri as s,wo as t,gi as u,Zr as v,Wr as w,Jr as x,Ur as y};