import{n as e}from"./rolldown-runtime-Dl_DZoUm.js";import{a as t,c as n,i as r,n as i,o as a,r as o,s,t as c}from"./vendor-D5caAQGD.js";(function(){let e=document.createElement(`link`).relList;if(e&&e.supports&&e.supports(`modulepreload`))return;for(let e of document.querySelectorAll(`link[rel="modulepreload"]`))n(e);new MutationObserver(e=>{for(let t of e)if(t.type===`childList`)for(let e of t.addedNodes)e.tagName===`LINK`&&e.rel===`modulepreload`&&n(e)}).observe(document,{childList:!0,subtree:!0});function t(e){let t={};return e.integrity&&(t.integrity=e.integrity),e.referrerPolicy&&(t.referrerPolicy=e.referrerPolicy),t.credentials=e.crossOrigin===`use-credentials`?`include`:e.crossOrigin===`anonymous`?`omit`:`same-origin`,t}function n(e){if(e.ep)return;e.ep=!0;let n=t(e);fetch(e.href,n)}})();var l=e(n(),1),u=s(),d={invite:`ICE1I`,answer:`ICE1A`};function f(e){let t=``;for(let n of e)t+=String.fromCharCode(n);return btoa(t).replace(/\+/g,`-`).replace(/\//g,`_`).replace(/=+$/,``)}function p(e){let t=atob(e.replace(/-/g,`+`).replace(/_/g,`/`));return Uint8Array.from(t,e=>e.charCodeAt(0))}async function m(e,t){let n=new Blob([e]).stream().pipeThrough(t);return new Uint8Array(await new Response(n).arrayBuffer())}async function h(e,t){let n=await m(new TextEncoder().encode(t),new CompressionStream(`deflate-raw`));return d[e]+f(n)}async function g(e,t){let n=t.replace(/[\s'"`]/g,``),r=d[e],i=d[e===`invite`?`answer`:`invite`];if(n.startsWith(i))throw Error(e===`invite`?`응답 코드예요. 상대에게 받은 초대 코드를 넣어 주세요`:`초대 코드예요. 상대가 보낸 응답 코드를 넣어 주세요`);if(!n.startsWith(r))throw Error(`접속 코드가 아니에요. 처음부터 끝까지 다 복사됐는지 확인해 주세요`);try{let e=new TextDecoder().decode(await m(p(n.slice(r.length)),new DecompressionStream(`deflate-raw`)));if(!e.startsWith(`v=0`))throw Error();return e}catch{throw Error(`코드가 잘렸거나 바뀌었어요. 다시 복사해 주세요`)}}var _=e=>e===e.toUpperCase()?`w`:`b`,v=e=>e.toLowerCase(),y=e=>e===`w`?`b`:`w`,b=e=>e&63,x=e=>e>>6&63,S=e=>e>>12,C=(e,t,n=0)=>e|t<<6|n<<12,w=[`p`,`n`,`b`,`r`,`q`],T={n:1,b:2,r:3,q:4},E=`rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1`;function D(e){let[t,n,r,i,a]=e.trim().split(/\s+/),o=[];for(let e of t.replace(/\//g,``))if(/\d/.test(e))for(let t=0;t<+e;t++)o.push(null);else o.push(e);if(o.length!==64)throw Error(`FEN 판 모양이 틀림`);let s=0;r.includes(`K`)&&(s|=1),r.includes(`Q`)&&(s|=2),r.includes(`k`)&&(s|=4),r.includes(`q`)&&(s|=8);let c=i&&i!==`-`?`abcdefgh`.indexOf(i[0])+(8-i[1])*8:-1;return{b:o,turn:n===`b`?`b`:`w`,castle:s,ep:c,half:a?+a:0}}var O=e=>e.b.map(e=>e??`.`).join(``)+e.turn+e.castle+e.ep,k=[[-2,-1],[-2,1],[-1,-2],[-1,2],[1,-2],[1,2],[2,-1],[2,1]],A=[[-1,-1],[-1,0],[-1,1],[0,-1],[0,1],[1,-1],[1,0],[1,1]],j=[[-1,0],[1,0],[0,-1],[0,1]],M=[[-1,-1],[-1,1],[1,-1],[1,1]],N=(e,t)=>e>=0&&e<8&&t>=0&&t<8;function P(e,t,n){let r=t>>3,i=t&7,a=n===`w`,o=r+(a?1:-1),s=a?`P`:`p`;if(N(o,i-1)&&e[o*8+i-1]===s||N(o,i+1)&&e[o*8+i+1]===s)return!0;let c=a?`N`:`n`;for(let[t,n]of k)if(N(r+t,i+n)&&e[(r+t)*8+i+n]===c)return!0;let l=a?`K`:`k`;for(let[t,n]of A)if(N(r+t,i+n)&&e[(r+t)*8+i+n]===l)return!0;let[u,d,f]=a?[`R`,`B`,`Q`]:[`r`,`b`,`q`];for(let[t,n]of j)for(let a=1;N(r+t*a,i+n*a);a++){let o=e[(r+t*a)*8+i+n*a];if(o){if(o===u||o===f)return!0;break}}for(let[t,n]of M)for(let a=1;N(r+t*a,i+n*a);a++){let o=e[(r+t*a)*8+i+n*a];if(o){if(o===d||o===f)return!0;break}}return!1}var ee=(e,t)=>e.indexOf(t===`w`?`K`:`k`),te=(e,t=e.turn)=>P(e.b,ee(e.b,t),y(t));function ne(e,t,n=!1){let{b:r,turn:i}=e,a=i===`w`;for(let o=0;o<64;o++){let s=r[o];if(!s||_(s)!==i)continue;let c=o>>3,l=o&7,u=v(s),d=e=>{let t=r[e];return!!t&&_(t)!==i};if(u===`p`){let i=a?-1:1,s=a?0:7,u=e=>{if(e>>3===s)for(let n=4;n>=1;n--)t.push(C(o,e,n));else t.push(C(o,e))},f=o+i*8;if(!n&&N(c+i,l)&&!r[f]){u(f);let e=a?6:1,n=o+i*16;c===e&&!r[n]&&t.push(C(o,n))}for(let n of[-1,1]){if(!N(c+i,l+n))continue;let r=(c+i)*8+l+n;d(r)?u(r):r===e.ep&&t.push(C(o,r))}continue}if(u===`n`||u===`k`){for(let[e,i]of u===`n`?k:A){if(!N(c+e,l+i))continue;let a=(c+e)*8+l+i;(d(a)||!n&&!r[a])&&t.push(C(o,a))}u===`k`&&!n&&re(e,o,t);continue}let f=u===`r`?j:u===`b`?M:[...j,...M];for(let[e,i]of f)for(let a=1;N(c+e*a,l+i*a);a++){let s=(c+e*a)*8+l+i*a;if(!r[s])n||t.push(C(o,s));else{d(s)&&t.push(C(o,s));break}}}}function re(e,t,n){let{b:r,turn:i,castle:a}=e,o=i===`w`,s=o?60:4;if(t!==s)return;let c=y(i);a&(o?1:4)&&!r[s+1]&&!r[s+2]&&r[s+3]===(o?`R`:`r`)&&(P(r,s,c)||P(r,s+1,c)||P(r,s+2,c)||n.push(C(s,s+2))),a&(o?2:8)&&!r[s-1]&&!r[s-2]&&!r[s-3]&&r[s-4]===(o?`R`:`r`)&&(P(r,s,c)||P(r,s-1,c)||P(r,s-2,c)||n.push(C(s,s-2)))}var ie={60:3,63:1,56:2,4:12,7:4,0:8};function ae(e,t){let n=b(t),r=x(t),i=e.b,a=i[n],o=v(a),s={cap:i[r],capSq:r,castle:e.castle,ep:e.ep,half:e.half,moved:a};o===`p`&&r===e.ep&&!i[r]&&(s.capSq=r+(_(a)===`w`?8:-8),s.cap=i[s.capSq],i[s.capSq]=null),i[r]=a,i[n]=null;let c=S(t);if(c&&(i[r]=_(a)===`w`?w[c].toUpperCase():w[c]),o===`k`&&Math.abs(r-n)===2){let e=r>n,t=e?n+3:n-4,a=e?n+1:n-1;i[a]=i[t],i[t]=null}return e.castle&=~((ie[n]??0)|(ie[r]??0)),e.ep=o===`p`&&Math.abs(r-n)===16?(n+r)/2:-1,e.half=o===`p`||s.cap?0:e.half+1,e.turn=y(e.turn),s}function oe(e,t,n){let r=b(t),i=x(t),a=e.b;if(a[r]=n.moved,a[i]=null,n.cap&&(a[n.capSq]=n.cap),v(n.moved)===`k`&&Math.abs(i-r)===2){let e=i>r,t=e?r+3:r-4,n=e?r+1:r-1;a[t]=a[n],a[n]=null}e.castle=n.castle,e.ep=n.ep,e.half=n.half,e.turn=y(e.turn)}function se(e,t=!1){let n=[];ne(e,n,t);let r=e.turn,i=[];for(let t of n){let n=ae(e,t);P(e.b,ee(e.b,r),y(r))||i.push(t),oe(e,t,n)}return i}var ce=e=>({b:e.b.slice(),turn:e.turn,castle:e.castle,ep:e.ep,half:e.half});function le(e=E){let t=D(e);return{...t,moves:[],keys:[O(t)],result:null,reason:null}}function ue(e){let t=e.filter(e=>e&&v(e)!==`k`);return!t.length||t.length===1&&(v(t[0])===`n`||v(t[0])===`b`)}function de(e,t){if(e.result||!se(e).includes(t))return null;let n=ce(e);ae(n,t);let r=[...e.keys,O(n)],i={...n,moves:[...e.moves,t],keys:r,result:null,reason:null};return se(n).length?n.half>=100?(i.result=`draw`,i.reason=`50수 규칙`):r.filter(e=>e===r[r.length-1]).length>=3?(i.result=`draw`,i.reason=`3회 반복`):ue(n.b)&&(i.result=`draw`,i.reason=`기물 부족`):te(n)?(i.result=e.turn,i.reason=`체크메이트`):(i.result=`draw`,i.reason=`스테일메이트`),i}function fe(e,t=E){let n=le(t);for(let t of e){let e=de(n,t);if(!e)throw Error(`둘 수 없는 수: ${t}`);n=e}return n}function pe(e){let t={p:8,n:2,b:2,r:2,q:1},n={w:[],b:[]};for(let r of[`w`,`b`]){let i={};for(let t of e.b)t&&_(t)===r&&(i[v(t)]=(i[v(t)]??0)+1);let a=0;for(let e of[`q`,`r`,`b`,`n`])a+=Math.max(0,(i[e]??0)-t[e]);for(let e of[`q`,`r`,`b`,`n`,`p`]){let o=e===`p`?t.p-(i.p??0)-a:Math.max(0,t[e]-(i[e]??0));for(let t=0;t<o;t++)n[r].push(e)}}return n}var me=()=>({board:Array(225).fill(null),turn:`black`,moves:[],result:null,line:null}),he=e=>e===`black`?`white`:`black`,ge=(e,t)=>t*15+e,_e=(e,t)=>e>=0&&t>=0&&e<15&&t<15,ve=(e,t)=>!e.result&&Number.isInteger(t)&&t>=0&&t<225&&e.board[t]===null,ye=[[1,0],[0,1],[1,1],[1,-1]];function be(e,t){let n=e[t];if(!n)return[];let r=t%15,i=Math.floor(t/15),a=[t];for(let[o,s]of ye){let c=[t];for(let t of[1,-1]){let a=r+o*t,l=i+s*t;for(;_e(a,l)&&e[ge(a,l)]===n;)c.push(ge(a,l)),a+=o*t,l+=s*t}c.length>a.length&&(a=c)}return a.sort((e,t)=>e-t)}function xe(e,t){if(!ve(e,t))return e;let n=e.board.slice();n[t]=e.turn;let r=[...e.moves,t],i=be(n,t);return i.length>=5?{board:n,turn:e.turn,moves:r,result:e.turn,line:i}:r.length===225?{board:n,turn:he(e.turn),moves:r,result:`draw`,line:null}:{board:n,turn:he(e.turn),moves:r,result:null,line:null}}function Se(e){let t=me();for(let n of e){let e=xe(t,n);if(e===t)throw Error(`둘 수 없는 수: ${n}`);t=e}return t}var F={omok:{id:`omok`,name:`오목`,sides:[`흑`,`백`],init:me,play:(e,t)=>{let n=xe(e,t);return n===e?null:n},toMove:e=>e.turn===`black`?0:1,winner:e=>e.result===`draw`?`draw`:e.result?e.result===`black`?0:1:null,replay:Se},chess:{id:`chess`,name:`체스`,sides:[`백`,`흑`],init:()=>le(),play:de,toMove:e=>e.turn===`w`?0:1,winner:e=>e.result===`draw`?`draw`:e.result?e.result===`w`?0:1:null,replay:e=>fe(e)}},Ce=e=>e===`omok`||e===`chess`,we=(e,t,n)=>e.replay(t.moves.slice(0,Math.max(0,t.moves.length-n))),Te=[`좋은 수!`,`흠…`,`잘 부탁해요`,`한 판 더?`,`GG`],Ee=e=>e===`undo`||e===`rematch`,De=e=>e===`host`||e===`guest`,I=(e,t,n)=>typeof e==`number`&&Number.isInteger(e)&&e>=t&&e<=n,Oe=32768,ke=2e3;function Ae(e){if(e.length>65536)return null;let t;try{t=JSON.parse(e)}catch{return null}if(!t||typeof t!=`object`)return null;let n=t;switch(n.t){case`hello`:return I(n.v,0,1e6)&&typeof n.name==`string`?{t:`hello`,v:n.v,name:n.name.replace(/[\u0000-\u001f\u007f]/g,``).slice(0,16)}:null;case`start`:return Ce(n.game)&&typeof n.guestFirst==`boolean`&&I(n.round,1,1e6)&&I(n.e,0,1e9)?{t:`start`,game:n.game,guestFirst:n.guestFirst,round:n.round,e:n.e}:null;case`move`:return I(n.i,0,Oe)&&I(n.n,0,ke)&&I(n.r,1,1e6)&&I(n.e,0,1e9)?{t:`move`,i:n.i,n:n.n,r:n.r,e:n.e}:null;case`syncReq`:return{t:`syncReq`};case`sync`:return Ce(n.game)&&Array.isArray(n.moves)&&n.moves.length<=ke&&n.moves.every(e=>I(e,0,Oe))&&typeof n.guestFirst==`boolean`&&I(n.round,1,1e6)&&(n.resigned===null||De(n.resigned))&&I(n.e,0,1e9)&&(n.ask===null||typeof n.ask==`object`&&Ee(n.ask.what)&&De(n.ask.by))?{t:`sync`,game:n.game,moves:n.moves,guestFirst:n.guestFirst,round:n.round,resigned:n.resigned,ask:n.ask?{what:n.ask.what,by:n.ask.by}:null,e:n.e}:null;case`ask`:return Ee(n.what)&&I(n.r,1,1e6)&&I(n.n,0,ke)&&I(n.e,0,1e9)?{t:`ask`,what:n.what,r:n.r,n:n.n,e:n.e}:null;case`answer`:return(n.what===`undo`||n.what===`rematch`)&&typeof n.ok==`boolean`&&I(n.r,1,1e6)&&I(n.n,0,ke)&&I(n.e,0,1e9)?{t:`answer`,what:n.what,ok:n.ok,r:n.r,n:n.n,e:n.e}:null;case`resign`:return I(n.r,1,1e6)&&I(n.e,0,1e9)?{t:`resign`,r:n.r,e:n.e}:null;case`emote`:return Te.includes(n.id)?{t:`emote`,id:n.id}:null}return null}var je={iceServers:[{urls:`stun:stun.l.google.com:19302`}]},Me=2500,Ne=class e{pc=new RTCPeerConnection(je);ch=null;state=`waiting`;onState=()=>{};inbox=[];handler=null;listen(e){if(this.handler=e,!e)return;let t=this.inbox;this.inbox=[],t.forEach(e)}constructor(){this.pc.onconnectionstatechange=()=>{let e=this.pc.connectionState;e===`failed`?this.set(`failed`):e===`closed`?this.set(`closed`):e===`disconnected`&&this.state===`open`?this.set(`unstable`):e===`connected`&&this.state===`unstable`&&this.set(`open`)}}set(e){this.state!==e&&this.state!==`closed`&&this.state!==`failed`&&(this.state=e,this.onState(e))}use(e){this.ch=e,e.onopen=()=>this.set(`open`),e.onclose=()=>this.set(`closed`),e.onmessage=e=>{let t=typeof e.data==`string`?Ae(e.data):null;t&&(this.handler?this.handler(t):this.inbox.push(t))}}async gathered(){return this.pc.iceGatheringState!==`complete`&&await new Promise(e=>{let t=setTimeout(e,Me);this.pc.addEventListener(`icegatheringstatechange`,()=>{this.pc.iceGatheringState===`complete`&&(clearTimeout(t),e())})}),this.pc.localDescription.sdp}static async invite(){let t=new e;try{return t.use(t.pc.createDataChannel(`game`,{ordered:!0})),await t.pc.setLocalDescription(await t.pc.createOffer()),{link:t,code:await h(`invite`,await t.gathered())}}catch(e){throw t.close(),e}}static async join(t){let n=await g(`invite`,t),r=new e;try{return r.pc.ondatachannel=e=>r.use(e.channel),await r.pc.setRemoteDescription({type:`offer`,sdp:n}),await r.pc.setLocalDescription(await r.pc.createAnswer()),r.set(`connecting`),{link:r,code:await h(`answer`,await r.gathered())}}catch(e){throw r.close(),e}}async accept(e){let t=await g(`answer`,e);if(this.pc.signalingState!==`have-local-offer`)throw Error(`이미 응답 코드를 넣었어요`);await this.pc.setRemoteDescription({type:`answer`,sdp:t}),this.set(`connecting`)}send(e){this.ch?.readyState===`open`&&this.ch.send(JSON.stringify(e))}close(){this.state=`closed`,this.ch?.close(),this.pc.close()}},Pe=e(i(),1),Fe=new URL(`ui-font-BK3MrH4p.woff2`,import.meta.url).href,Ie=`@media (max-width: 640px)`,L={bg:`#081022`,panel:`#102040`,panelDeep:`#0b1730`,line:`#2c4f78`,lineStrong:`#5d8fbf`,text:`#eaf6ff`,sub:`#9fbbd8`,faint:`#61809f`,ice:`#c4ebff`,iceDeep:`#7cbfe8`,accent:`#8ee0ff`,ink:`#081022`,red:`#ff6b78`,gold:`#ffe27a`},Le=o`
  @font-face {
    font-family: 'Galmuri11';
    src: url(${Fe}) format('woff2');
    font-display: swap;
  }
  * { box-sizing: border-box; }
  html, body, #root { height: 100%; }
  html { background: ${L.bg}; }
  body {
    margin: 0;
    background: transparent;
    color: ${L.text};
    font-family: 'Galmuri11', monospace;
    font-size: 15px;
    line-height: 1.5;
    -webkit-font-smoothing: none;
    -webkit-tap-highlight-color: transparent;
    overscroll-behavior: none;
  }
  button, textarea, input { font: inherit; color: inherit; }
  /* 두 번 눌러 확대하지 않게 (단추·판), 입력칸은 글 고르기 가능 */
  button, canvas { touch-action: manipulation; }
  textarea, input { user-select: text; }
  :focus-visible { outline: 2px dashed ${L.accent}; outline-offset: 3px; }
  @media (prefers-reduced-motion: reduce) {
    *, *::before, *::after { animation-duration: 0.01ms !important; transition-duration: 0.01ms !important; }
  }
`,R=(e,t)=>a`
  box-shadow:
    0 -2px 0 0 ${e},
    0 2px 0 0 ${e},
    -2px 0 0 0 ${e},
    2px 0 0 0 ${e}
      ${t?`, 0 6px 0 0 ${t}, -2px 4px 0 0 ${t}, 2px 4px 0 0 ${t}`:``};
`,Re=a`
  background: ${L.panel};
  ${R(L.line)}
`,ze={plain:{bg:L.panel,fg:L.text,edge:L.lineStrong,depth:`#06101f`,hover:`#16294f`},ice:{bg:L.ice,fg:L.ink,edge:`#ffffff`,depth:L.iceDeep,hover:`#dbf4ff`},red:{bg:L.panel,fg:L.red,edge:`#b04a5a`,depth:`#3a1220`,hover:`#2a1830`}},z=t.button`
  position: relative;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 0.45em;
  min-height: 2.6em;
  margin: 2px 2px 6px;
  padding: 0 1em;
  border: 0;
  border-radius: 0;
  cursor: pointer;
  white-space: nowrap;
  color: ${({$tone:e=`plain`})=>ze[e].fg};
  background: ${({$tone:e=`plain`})=>ze[e].bg};
  ${({$tone:e=`plain`})=>R(ze[e].edge,ze[e].depth)}
  transition: transform 0.05s;

  &:hover:not(:disabled) {
    background: ${({$tone:e=`plain`})=>ze[e].hover};
  }
  &:active:not(:disabled) {
    transform: translateY(4px);
    ${({$tone:e=`plain`})=>R(ze[e].edge)}
  }
  &:disabled {
    opacity: 0.4;
    cursor: default;
  }
`,Be=t.h2`
  display: flex;
  flex-direction: column;
  gap: 0.3em;
  margin: 0;
  font-size: 1.6em;
  font-weight: 400;

  &::before {
    content: ${({$over:e})=>e?`'${e}'`:`none`};
    font-size: 0.5em;
    letter-spacing: 0.2em;
    color: ${L.accent};
  }
`,B=c();function Ve({text:e,size:t=240}){let n=(0,l.useRef)(null);return(0,l.useEffect)(()=>{let r=n.current;if(!r)return;let i=(0,Pe.default)(0,`L`);i.addData(e,`Byte`),i.make();let a=i.getModuleCount(),o=devicePixelRatio||1,s=Math.max(1,Math.floor(t*o/(a+8))),c=s*(a+8);r.width=c,r.height=c,r.style.width=`${c/o}px`,r.style.height=`${c/o}px`;let l=r.getContext(`2d`);l.fillStyle=`#ffffff`,l.fillRect(0,0,c,c),l.fillStyle=`#0a1222`;for(let e=0;e<a;e++)for(let t=0;t<a;t++)i.isDark(e,t)&&l.fillRect((t+4)*s,(e+4)*s,s,s)},[e,t]),(0,B.jsx)(He,{children:(0,B.jsx)(`canvas`,{ref:n,role:`img`,"aria-label":`초대 링크 QR 코드`})})}var He=t.div`
  display: inline-flex;
  padding: 6px;
  background: #ffffff;
  ${R(L.lineStrong)}
  canvas {
    display: block;
    image-rendering: pixelated;
  }
`;async function Ue(e){try{return await navigator.clipboard.writeText(e),!0}catch{let t=document.createElement(`textarea`);t.value=e,t.style.cssText=`position:fixed;top:0;left:0;opacity:0`,document.body.append(t),t.focus(),t.setSelectionRange(0,e.length);try{return document.execCommand?.(`copy`)??!1}finally{t.remove()}}}var We=`이 브라우저에서는 직접 연결을 쓸 수 없어요. 다른 브라우저로 열어 주세요`,Ge=e=>`${location.href.split(`#`)[0]}#join=${e}`,Ke=()=>location.hash.startsWith(`#join=`)?location.hash.slice(6):null;function qe({role:e,initial:t,resuming:n=!1,onReady:r,onBack:i}){let[a,o]=(0,l.useState)(null),[s,c]=(0,l.useState)(null),[u,d]=(0,l.useState)(t??``),[f,p]=(0,l.useState)(`waiting`),[m,h]=(0,l.useState)(null),[g,_]=(0,l.useState)(!1),[v,y]=(0,l.useState)(null),b=(0,l.useRef)(null),x=(0,l.useRef)(!1);(0,l.useEffect)(()=>{if(a)return p(a.state),a.onState=e=>{p(e),e===`open`&&!x.current&&(x.current=!0,r(a))},()=>{a.onState=()=>{}}},[a,r]);let S=(0,l.useRef)(null);S.current=a,(0,l.useEffect)(()=>()=>void(!x.current&&S.current?.close()),[]),(0,l.useEffect)(()=>{if(e!==`host`)return;let t=!0;return Ne.invite().then(({link:e,code:n})=>{if(!t)return e.close();o(e),c(n)}).catch(()=>t&&h(We)),()=>{t=!1}},[e]),(0,l.useEffect)(()=>{e===`guest`&&t&&T(t)},[]);let C=(0,l.useRef)(!1),w=(0,l.useRef)(!1);(0,l.useEffect)(()=>(w.current=!1,()=>{w.current=!0}),[]);async function T(e){if(!C.current){C.current=!0,_(!0),h(null);try{let t=await Ne.join(e);if(w.current)return t.link.close();o(t.link),c(t.code)}catch(e){h(e.message),C.current=!1}finally{_(!1)}}}async function E(){if(a){_(!0),h(null);try{await a.accept(u)}catch(e){h(e.message)}finally{_(!1)}}}let D=async e=>{s&&await Ue(e===`link`?Ge(s):s)&&(y(e),setTimeout(()=>y(null),1600))},O=async()=>{if(!s)return;let t=e===`host`?{title:`ICE BOARD 초대`,text:`ICE BOARD에서 한 판 해요! 링크를 열고 나온 응답 코드를 보내 주세요`,url:Ge(s)}:{title:`ICE BOARD 응답 코드`,text:s};if(typeof navigator.share==`function`&&(!navigator.canShare||navigator.canShare(t)))try{await navigator.share(t);return}catch(e){if(e.name===`AbortError`)return}await D(e===`host`?`link`:`code`)},[k,A]=(0,l.useState)(!1),j=f===`failed`||f===`closed`;return(0,B.jsxs)(Je,{children:[(0,B.jsxs)(`header`,{children:[(0,B.jsx)(z,{onClick:i,"aria-label":`뒤로`,children:`←`}),(0,B.jsx)(Be,{$over:`ONLINE`,children:n?`다시 연결`:e===`host`?`방 만들기`:`초대받아 들어가기`})]}),e===`host`?(0,B.jsxs)(B.Fragment,{children:[(0,B.jsxs)(Ye,{"data-done":!!u,children:[(0,B.jsx)(`b`,{children:`1`}),(0,B.jsxs)(`div`,{children:[(0,B.jsx)(`h3`,{children:`초대 링크 보내기`}),(0,B.jsx)(Xe,{ref:b,readOnly:!0,value:s??`…`,onFocus:e=>e.target.select()}),(0,B.jsxs)(`div`,{className:`row`,children:[(0,B.jsx)(z,{$tone:`ice`,disabled:!s,onClick:O,children:v===`link`?`링크 복사됨`:`공유하기`}),(0,B.jsx)(z,{disabled:!s,onClick:()=>A(e=>!e),"aria-expanded":k,children:k?`QR 닫기`:`QR 코드`}),(0,B.jsx)(z,{disabled:!s,onClick:()=>D(`code`),children:v===`code`?`복사됨`:`코드 복사`})]}),k&&s&&(0,B.jsxs)(`div`,{className:`qr`,children:[(0,B.jsx)(Ve,{text:Ge(s)}),(0,B.jsx)(`p`,{children:`상대 휴대폰 카메라로 찍으면 바로 참가 화면이 열려요`})]})]})]}),(0,B.jsxs)(Ye,{children:[(0,B.jsx)(`b`,{children:`2`}),(0,B.jsxs)(`div`,{children:[(0,B.jsx)(`h3`,{children:`응답 코드 넣기`}),(0,B.jsx)(Xe,{placeholder:`ICE1A…`,value:u,onChange:e=>d(e.target.value),disabled:f===`connecting`}),(0,B.jsx)(`div`,{className:`row`,children:(0,B.jsx)(z,{$tone:`ice`,disabled:!u.trim()||g||f===`connecting`||!a,onClick:E,children:f===`connecting`?`연결하는 중…`:`연결`})})]})]})]}):(0,B.jsxs)(B.Fragment,{children:[(0,B.jsxs)(Ye,{"data-done":!!s,children:[(0,B.jsx)(`b`,{children:`1`}),(0,B.jsxs)(`div`,{children:[(0,B.jsx)(`h3`,{children:`초대 코드 넣기`}),(0,B.jsx)(Xe,{placeholder:`ICE1I…`,value:u,onChange:e=>d(e.target.value),disabled:!!s}),(0,B.jsx)(`div`,{className:`row`,children:(0,B.jsx)(z,{$tone:`ice`,disabled:!u.trim()||g||!!s,onClick:()=>T(u),children:g&&!s?`…`:`다음`})})]})]}),(0,B.jsxs)(Ye,{"data-off":!s,children:[(0,B.jsx)(`b`,{children:`2`}),(0,B.jsxs)(`div`,{children:[(0,B.jsx)(`h3`,{children:`응답 코드 보내기`}),(0,B.jsx)(Xe,{ref:b,readOnly:!0,value:s??``,placeholder:``,onFocus:e=>e.target.select()}),(0,B.jsxs)(`div`,{className:`row`,children:[(0,B.jsx)(z,{$tone:`ice`,disabled:!s,onClick:O,children:v===`code`?`복사됨`:`공유하기`}),(0,B.jsx)(z,{disabled:!s,onClick:()=>D(`code`),children:`복사`})]})]})]})]}),(m||j||f===`connecting`)&&(0,B.jsx)(Ze,{"data-tone":m||j?`bad`:`wait`,role:`status`,children:m??(j?`연결하지 못했어요`:`연결하는 중…`)}),j&&(0,B.jsx)(z,{onClick:i,children:`처음으로`})]})}var Je=t.main`
  display: flex;
  flex-direction: column;
  gap: 1em;
  width: min(36rem, 100%);
  margin: 0 auto;
  padding: 1.6em 1em 3em;

  header {
    display: flex;
    align-items: center;
    gap: 0.9em;
    margin-bottom: 0.4em;
  }
`,Ye=t.section`
  display: flex;
  gap: 0.9em;
  padding: 1.1em;
  ${Re}

  > b {
    flex-shrink: 0;
    display: flex;
    align-items: center;
    justify-content: center;
    width: 1.8em;
    height: 1.8em;
    border-radius: 50%;
    font-size: 0.85em;
    color: ${L.ink};
    background: ${L.ice};
  }
  > div {
    flex: 1;
    min-width: 0;
    display: flex;
    flex-direction: column;
    gap: 0.6em;
  }
  h3 {
    margin: 0.15em 0 0;
    font-size: 1em;
  }
  p {
    margin: 0;
    font-size: 0.85em;
    line-height: 1.5;
    color: ${L.sub};
  }
  .row {
    display: flex;
    flex-wrap: wrap;
    gap: 0.5em;
  }
  .qr {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 0.5em;
    padding: 0.4em 0;
    p {
      text-align: center;
    }
  }
  &[data-done='true'] > b {
    background: ${L.accent};
  }
  &[data-off='true'] {
    opacity: 0.45;
  }

  ${Ie} {
    padding: 0.9em;
    .row > * {
      flex: 1;
    }
  }
`,Xe=t.textarea`
  width: 100%;
  height: 5.2em;
  padding: 0.6em 0.7em;
  border: 0;
  resize: none;
  font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
  font-size: 0.78em;
  line-height: 1.4;
  word-break: break-all;
  color: ${L.ice};
  background: ${L.bg};
  ${R(L.lineStrong)}

  &::placeholder {
    color: ${L.faint};
    font-family: inherit;
  }
  &:disabled {
    opacity: 0.6;
  }
`,Ze=t.p`
  margin: 0;
  padding: 0.8em 1em;
  font-size: 0.88em;
  line-height: 1.5;
  color: ${L.sub};
  background: ${L.panelDeep};

  &[data-tone='wait'] {
    color: ${L.ice};
  }
  &[data-tone='bad'] {
    color: ${L.red};
    ${R(`rgba(239, 111, 108, 0.35)`)}
  }
`,Qe=(e,t=null)=>({role:e,kind:t,round:1,guestFirst:!1,game:t?F[t].init():null,peerName:null,started:!1,ask:null,resigned:null,notice:null,emote:null,mismatch:!1,epoch:0}),V=e=>e.role===`guest`===e.guestFirst?0:1,$e=e=>F[e.kind],et=e=>$e(e).toMove(e.game),H=e=>!!e.resigned||!!e.game&&$e(e).winner(e.game)!==null,tt=e=>e.started&&!!e.game&&!H(e)&&et(e)===V(e),nt=e=>tt(e)&&(e.ask?.by!==`me`||e.ask.what!==`undo`),rt=e=>({t:`start`,game:e.kind,guestFirst:e.guestFirst,round:e.round,e:e.epoch}),it=(e,t)=>t===`me`==(e.role===`host`)?`host`:`guest`;function at(e){let t={...e,epoch:e.epoch+1};return{s:t,send:[{t:`sync`,game:t.kind,moves:t.game.moves,guestFirst:t.guestFirst,round:t.round,resigned:t.resigned?it(t,t.resigned):null,ask:t.ask?{what:t.ask.what,by:it(t,t.ask.by)}:null,e:t.epoch}]}}var ot=e=>e.role===`host`?at(e):{s:e,send:[{t:`syncReq`}]};function st(e){let t={...e,round:e.round+1,guestFirst:!e.guestFirst,game:$e(e).init(),started:!0,ask:null,resigned:null,epoch:e.epoch+1};return{s:t,send:[rt(t)]}}function ct(e,t){let n=e.game;if(!n.moves.length)return e;let r=t===`me`?V(e):1-V(e),i=et(e)===r?2:1;return n.moves.length>=i?{...e,game:we($e(e),n,i)}:e}var lt=e=>({t:`hello`,v:5,name:e});function ut(e,t){let n=(t=e,n=[])=>({s:t,send:n});switch(t.t){case`hello`:{if(t.v!==5)return n({...e,peerName:t.name,mismatch:!0});let r={...e,peerName:t.name};return e.role===`host`?e.started?at(r):n({...r,started:!0},[rt(r)]):n(r)}case`start`:return e.role===`guest`?n({...e,kind:t.game,round:t.round,guestFirst:t.guestFirst,game:F[t.game].init(),started:!0,ask:null,resigned:null,epoch:t.e}):n();case`move`:{let r=1-V(e),i=e.started&&e.game&&t.r===e.round&&(e.role===`guest`||t.e===e.epoch)&&!H(e)&&et(e)===r&&t.n===e.game.moves.length?$e(e).play(e.game,t.i):null;return i?n({...e,game:i,ask:e.ask?.what===`undo`?null:e.ask}):ot(e)}case`syncReq`:return e.role===`host`&&e.started?at(e):n();case`sync`:if(e.role!==`guest`)return n();try{let r=F[t.game].replay(t.moves),i=e=>e===`guest`?`me`:`peer`;return n({...e,kind:t.game,game:r,round:t.round,guestFirst:t.guestFirst,started:!0,ask:t.ask?{what:t.ask.what,by:i(t.ask.by)}:null,resigned:t.resigned?i(t.resigned):null,epoch:t.e})}catch{return n()}case`ask`:return!e.started||!e.game||t.r!==e.round||e.role===`host`&&t.e!==e.epoch||t.what===`undo`&&(t.n!==e.game.moves.length||H(e))?n():e.ask?.by===`me`?e.ask.what===`rematch`&&t.what===`rematch`?e.role===`host`?st(e):n():e.role===`host`?n(e,[{t:`answer`,what:t.what,ok:!1,r:t.r,n:t.n,e:e.epoch}]):n(e,[{t:`syncReq`}]):n({...e,ask:{what:t.what,by:`peer`}});case`answer`:return e.ask?.by!==`me`||e.ask.what!==t.what||t.r!==e.round?t.ok&&t.what===`undo`&&t.r===e.round?ot(e):n():e.role===`host`&&t.e!==e.epoch?n():t.ok?t.what===`undo`?t.n===e.game.moves.length?n({...ct(e,`me`),ask:null}):ot({...e,ask:null}):e.role===`host`?st(e):n({...e,ask:null}):n({...e,ask:null,notice:t.what===`undo`?`상대가 무르기를 거절했어요`:`상대가 새 판을 거절했어요`});case`resign`:return t.r===e.round?e.role===`host`&&t.e!==e.epoch?n():H(e)?e.role===`host`?at(e):n():n({...e,resigned:`peer`,ask:e.ask?.what===`undo`?null:e.ask}):ot(e);case`emote`:return n({...e,emote:{id:t.id,by:`peer`,at:Date.now()}})}}function dt(e,t){let n={s:e,send:[]};switch(t.t){case`place`:{if(!nt(e))return n;let r=$e(e).play(e.game,t.i);if(!r)return n;let i={t:`move`,i:t.i,n:e.game.moves.length,r:e.round,e:e.epoch};return e.ask?.by===`peer`&&e.ask.what===`undo`?{s:{...e,game:r,ask:null},send:[{t:`answer`,what:`undo`,ok:!1,r:e.round,n:e.game.moves.length,e:e.epoch},i]}:{s:{...e,game:r},send:[i]}}case`ask`:{if(e.ask||!e.started||!e.game)return n;let r=e.game.moves.some((t,n)=>n%2===V(e));return t.what===`undo`&&(H(e)||!r)?n:{s:{...e,ask:{what:t.what,by:`me`}},send:[{t:`ask`,what:t.what,r:e.round,n:e.game.moves.length,e:e.epoch}]}}case`reply`:{if(e.ask?.by!==`peer`)return n;let r=e.ask.what,i={t:`answer`,what:r,ok:t.ok,r:e.round,n:e.game.moves.length,e:e.epoch};if(!t.ok)return{s:{...e,ask:null},send:[i]};if(r===`undo`)return{s:{...ct(e,`peer`),ask:null},send:[i]};if(e.role===`host`){let t=st(e);return{s:t.s,send:[i,...t.send]}}return{s:{...e,ask:null},send:[i]}}case`resign`:return H(e)||!e.started?n:{s:{...e,resigned:`me`,ask:e.ask?.what===`undo`?null:e.ask},send:[{t:`resign`,r:e.round,e:e.epoch}]};case`emote`:return{s:{...e,emote:{id:t.id,by:`me`,at:Date.now()}},send:[{t:`emote`,id:t.id}]};case`dismiss`:return{s:{...e,notice:null},send:[]}}}var ft=e=>e.kind&&e.game&&e.started?{role:e.role,kind:e.kind,round:e.round,guestFirst:e.guestFirst,moves:e.game.moves,resigned:e.resigned,peerName:e.peerName}:null;function pt(e){if(!e||typeof e!=`object`)return null;let t=e;if(t.role!==`host`&&t.role!==`guest`||!(t.kind in F)||typeof t.guestFirst!=`boolean`||!Number.isInteger(t.round)||t.round<1||!Array.isArray(t.moves)||t.resigned!==null&&t.resigned!==`me`&&t.resigned!==`peer`)return null;try{return{...Qe(t.role,t.kind),round:t.round,guestFirst:t.guestFirst,game:F[t.kind].replay(t.moves),started:!0,resigned:t.resigned,peerName:typeof t.peerName==`string`?t.peerName.slice(0,16):null}}catch{return null}}var U={name:`ice-board/name`,level:`ice-board/level`,game:`ice-board/game`,flat:`ice-board/flat`,local:`ice-board/save/local`,ai:`ice-board/save/ai`,online:`ice-board/save/online`,screen:`ice-board/screen`};function W(e){try{let t=localStorage.getItem(e);return t===null?null:JSON.parse(t)}catch{return null}}function G(e,t){try{t===null?localStorage.removeItem(e):localStorage.setItem(e,JSON.stringify(t))}catch{}}var mt=e=>e===`easy`||e===`normal`||e===`hard`,ht=e=>Array.isArray(e)&&e.length<=2e3&&e.every(Number.isInteger);function gt(e,t){if(!ht(t))return null;try{return F[e].replay(t)}catch{return null}}var _t=()=>{let e=W(U.name);return typeof e==`string`?e.slice(0,16):``},vt=e=>G(U.name,e.slice(0,16)),yt=()=>{let e=W(U.level);return mt(e)?e:`normal`},bt=e=>G(U.level,e),xt=()=>{let e=W(U.game);return Ce(e)?e:`omok`},St=e=>G(U.game,e),Ct=()=>W(U.flat)===!0,wt=e=>G(U.flat,e);function Tt(e){let t=W(U.local);return t&&typeof t==`object`?gt(e,t[e]):null}function Et(e,t){let n=W(U.local)??{};G(U.local,{...typeof n==`object`?n:{},[e]:t&&t.moves.length?t.moves:void 0})}function Dt(){let e=W(U.ai);if(!e||!Ce(e.kind)||!mt(e.level)||e.me!==0&&e.me!==1)return null;let t=gt(e.kind,e.moves);return t?{kind:e.kind,level:e.level,me:e.me,game:t}:null}var Ot=e=>G(U.ai,e&&{kind:e.kind,level:e.level,me:e.me,moves:e.game.moves});function kt(){return pt(W(U.online))}function At(e){let t=e?ft(e):null;G(U.online,t)}function jt(){let e=W(U.screen);return e?.t===`ai`?{t:`ai`}:e?.t===`local`&&Ce(e.kind)?{t:`local`,kind:e.kind}:null}var Mt=e=>G(U.screen,e),Nt=[`omok`,`chess`],Pt=[{id:`easy`,name:`쉬움`},{id:`normal`,name:`보통`},{id:`hard`,name:`어려움`}];function Ft({name:e,onName:t,level:n,onLevel:r,kind:i,onKind:a,onPick:o,onResume:s}){let c=Dt(),l=c&&F[c.kind].winner(c.game)===null&&c.game.moves.length>0?c:null,u=kt(),d=u&&!H(u)?u:null,f=Object.fromEntries(Pt.map(e=>[e.id,e.name]));return(0,B.jsxs)(It,{children:[(0,B.jsx)(`header`,{children:(0,B.jsx)(`h1`,{children:`ICE BOARD`})}),(l||d)&&(0,B.jsxs)(`section`,{className:`resume`,"aria-label":`이어하기`,children:[l&&(0,B.jsxs)(z,{$tone:`ice`,onClick:()=>s({t:`ai`,save:l}),children:[`이어하기 · `,F[l.kind].name,` 컴퓨터`,` `,f[l.level],` (`,l.game.moves.length,`수)`]}),d&&d.kind&&(0,B.jsxs)(z,{onClick:()=>s({t:`online`,session:d}),children:[`다시 연결 · `,F[d.kind].name,` 온라인`,d.peerName?` (${d.peerName})`:``,` (`,d.game?.moves.length??0,`수)`]})]}),(0,B.jsx)(`section`,{className:`games`,role:`radiogroup`,"aria-label":`게임`,children:Nt.map(e=>(0,B.jsx)(`button`,{className:`game`,role:`radio`,"aria-checked":e===i,"data-on":e===i,onClick:()=>a(e),children:(0,B.jsx)(`b`,{children:F[e].name})},e))}),(0,B.jsxs)(`section`,{className:`modes`,children:[(0,B.jsxs)(`div`,{className:`ai`,children:[(0,B.jsx)(z,{$tone:`ice`,onClick:()=>o(`ai`),children:`컴퓨터와`}),(0,B.jsx)(`div`,{className:`levels`,role:`radiogroup`,"aria-label":`컴퓨터 난이도`,children:Pt.map(e=>(0,B.jsx)(`button`,{role:`radio`,"aria-checked":n===e.id,"data-on":n===e.id,onClick:()=>r(e.id),children:e.name},e.id))})]}),(0,B.jsx)(z,{onClick:()=>o(`local`),children:`한 화면에서 둘이`}),(0,B.jsxs)(`div`,{className:`online`,children:[(0,B.jsx)(z,{onClick:()=>o(`host`),children:`방 만들기`}),(0,B.jsx)(z,{onClick:()=>o(`guest`),children:`초대받아 들어가기`})]}),(0,B.jsxs)(`label`,{className:`name`,children:[(0,B.jsx)(`span`,{children:`온라인 이름`}),(0,B.jsx)(`input`,{value:e,maxLength:16,placeholder:`이름`,onChange:e=>t(e.target.value)})]})]}),(0,B.jsxs)(`footer`,{children:[`v`,`0.1.0`]})]})}var It=t.main`
  display: flex;
  flex-direction: column;
  gap: 1.6em;
  width: min(34rem, 100%);
  min-height: 100%;
  margin: 0 auto;
  padding: 12vh 1.2em 2em;

  header {
    display: flex;
    flex-direction: column;
    gap: 0.5em;
    small {
      font-size: 0.7em;
      font-weight: 650;
      letter-spacing: 0.3em;
      color: ${L.accent};
    }
    h1 {
      margin: 0;
      font-size: 3.2em;
      font-weight: 400;
      line-height: 1;
      color: ${L.ice};
      /* 도트 글자 그림자: 아래로 두 칸 짙은 얼음색 (얼음 덩어리처럼) */
      text-shadow:
        0 3px 0 ${L.iceDeep},
        0 6px 0 #2f6591;
    }
    p {
      margin: 0;
      line-height: 1.6;
      color: ${L.sub};
    }
  }

  .resume {
    display: flex;
    flex-direction: column;
    gap: 0.4em;
    > button {
      min-height: 3em;
    }
  }
  .games {
    display: grid;
    grid-template-columns: repeat(2, 1fr);
    gap: 0.5em;
  }
  .game {
    border: 0;
    text-align: left;
    cursor: pointer;
    color: ${L.text};
    display: flex;
    flex-direction: column;
    gap: 0.25em;
    padding: 0.8em;
    ${Re}
    b {
      font-size: 1.05em;
    }
    small {
      font-size: 0.72em;
      line-height: 1.4;
      color: ${L.sub};
    }
  }
  .game[data-ready='false'] {
    opacity: 0.4;
  }
  .game[data-on='true'] {
    ${R(L.accent)}
  }

  .modes {
    display: flex;
    flex-direction: column;
    gap: 0.5em;
    > button {
      min-height: 3em;
    }
  }
  .ai {
    display: grid;
    grid-template-columns: 1fr auto;
    gap: 0.5em;
    > button {
      min-height: 3em;
    }
  }
  .levels {
    display: flex;
    gap: 6px;
    margin: 2px 2px 6px;
    button {
      min-width: 3.6em;
      padding: 0 0.7em;
      border: 0;
      cursor: pointer;
      color: ${L.sub};
      background: ${L.panelDeep};
      ${R(L.line)}
    }
    button[data-on='true'] {
      color: ${L.ink};
      background: ${L.accent};
      ${R(`#ffffff`)}
    }
  }
  .online {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 0.5em;
  }
  .name {
    display: flex;
    align-items: center;
    gap: 0.7em;
    margin-top: 0.4em;
    font-size: 0.85em;
    color: ${L.sub};
    input {
      flex: 1;
      min-width: 0;
      padding: 0.55em 0.7em;
      border: 0;
      color: ${L.text};
      background: ${L.panelDeep};
      ${R(L.line)}
    }
  }

  footer {
    margin-top: auto;
    font-size: 0.75em;
    color: ${L.faint};
  }

  ${Ie} {
    padding-top: 8vh;
    .games {
      grid-template-columns: repeat(2, 1fr);
    }
  }
`,Lt={p:100,n:320,b:330,r:500,q:900,k:0},Rt={p:[0,0,0,0,0,0,0,0,50,50,50,50,50,50,50,50,10,10,20,30,30,20,10,10,5,5,10,25,25,10,5,5,0,0,0,20,20,0,0,0,5,-5,-10,0,0,-10,-5,5,5,10,10,-20,-20,10,10,5,0,0,0,0,0,0,0,0],n:[-50,-40,-30,-30,-30,-30,-40,-50,-40,-20,0,0,0,0,-20,-40,-30,0,10,15,15,10,0,-30,-30,5,15,20,20,15,5,-30,-30,0,15,20,20,15,0,-30,-30,5,10,15,15,10,5,-30,-40,-20,0,5,5,0,-20,-40,-50,-40,-30,-30,-30,-30,-40,-50],b:[-20,-10,-10,-10,-10,-10,-10,-20,-10,0,0,0,0,0,0,-10,-10,0,5,10,10,5,0,-10,-10,5,5,10,10,5,5,-10,-10,0,10,10,10,10,0,-10,-10,10,10,10,10,10,10,-10,-10,5,0,0,0,0,5,-10,-20,-10,-10,-10,-10,-10,-10,-20],r:[0,0,0,0,0,0,0,0,5,10,10,10,10,10,10,5,-5,0,0,0,0,0,0,-5,-5,0,0,0,0,0,0,-5,-5,0,0,0,0,0,0,-5,-5,0,0,0,0,0,0,-5,-5,0,0,0,0,0,0,-5,0,0,0,5,5,0,0,0],q:[-20,-10,-10,-5,-5,-10,-10,-20,-10,0,0,0,0,0,0,-10,-10,0,5,5,5,5,0,-10,-5,0,5,5,5,5,0,-5,0,0,5,5,5,5,0,-5,-10,5,5,5,5,5,0,-10,-10,0,5,0,0,0,0,-10,-20,-10,-10,-5,-5,-10,-10,-20],k:[-30,-40,-40,-50,-50,-40,-40,-30,-30,-40,-40,-50,-50,-40,-40,-30,-30,-40,-40,-50,-50,-40,-40,-30,-30,-40,-40,-50,-50,-40,-40,-30,-20,-30,-30,-40,-40,-30,-30,-20,-10,-20,-20,-20,-20,-20,-20,-10,20,20,0,0,0,0,20,20,20,30,10,0,0,10,30,20]};function zt(e){let t=0;for(let n=0;n<64;n++){let r=e.b[n];if(!r)continue;let i=v(r),a=_(r)===`w`,o=Lt[i]+Rt[i][a?n:(7-(n>>3))*8+(n&7)];t+=a?o:-o}return e.turn===`w`?t:-t}function Bt(e,t){let n=t=>{let n=e.b[x(t)],r=S(t)*1e3;return n&&(r+=Lt[v(n)]*10-Lt[v(e.b[b(t)])]),r};return t.map(e=>[e,n(e)]).sort((e,t)=>t[1]-e[1]).map(([e])=>e)}function Vt(e,t,n,r,i){r.nodes++;let a=zt(e);if(a>=n||i===0)return a;a>t&&(t=a);for(let a of Bt(e,se(e,!0))){let o=ae(e,a),s=-Vt(e,-n,-t,r,i-1);if(oe(e,a,o),s>=n)return s;s>t&&(t=s)}return t}function Ht(e,t,n,r,i,a){if(!(++i.nodes&1023)&&performance.now()>i.deadline&&(i.stop=!0),i.stop)return 0;let o=se(e);if(!o.length)return te(e)?-1e5+a:0;if(e.half>=100)return 0;if(t===0)return Vt(e,n,r,i,4);let s=-1/0;for(let c of Bt(e,o)){let o=ae(e,c),l=-Ht(e,t-1,-r,-n,i,a+1);if(oe(e,c,o),i.stop)return s===-1/0?0:s;if(l>s&&(s=l),l>n&&(n=l),n>=r)break}return s}var Ut={easy:{depth:1,ms:300},normal:{depth:2,ms:600},hard:{depth:4,ms:1400}};function Wt(e,t,n=Math.random){let r={b:e.b.slice(),turn:e.turn,castle:e.castle,ep:e.ep,half:e.half},i=se(r);if(t!==`hard`)for(let e=i.length-1;e>0;e--){let t=Math.floor(n()*(e+1));[i[e],i[t]]=[i[t],i[e]]}let a=Bt(r,i);if(!a.length)return-1;if(t===`easy`&&n()<.3)return a[Math.floor(n()*a.length)];let{depth:o,ms:s}=Ut[t],c={nodes:0,deadline:performance.now()+s,stop:!1},l=a[0];for(let e=1;e<=o;e++){let t=a[0],n=-1/0,i=-1/0,o=[l,...a.filter(e=>e!==l)];for(let a of o){let o=ae(r,a),s=-Ht(r,e-1,-1/0,-i,c,1);if(oe(r,a,o),c.stop)break;s>n&&(n=s,t=a),s>i&&(i=s)}if(c.stop)break;l=t}return l}var Gt=[0,1,12,160,3e3,1e6],K=Gt[5],Kt=[[1,0],[0,1],[1,1],[1,-1]];function qt(e,t,n){let r=t%15,i=Math.floor(t/15),a=0;for(let[t,o]of Kt)for(let s=-4;s<=0;s++){let c=0,l=!1;for(let a=0;a<5;a++){let u=r+(s+a)*t,d=i+(s+a)*o;if(!_e(u,d)){l=!0;break}let f=u===r&&d===i?n:e[d*15+u];if(f===n)c++;else if(f){l=!0;break}}l||(a+=Gt[c])}return a}function Jt(e){let t=[],n=!1;for(let r=0;r<e.length;r++){if(e[r]){n=!0;continue}let i=r%15,a=Math.floor(r/15),o=!1;for(let t=-2;t<=2&&!o;t++)for(let n=-2;n<=2&&!o;n++){let r=i+n,s=a+t;_e(r,s)&&e[s*15+r]&&(o=!0)}o&&t.push(r)}return n?t:[112]}function Yt(e,t,n=.92){let r=he(t);return Jt(e).map(i=>{let a=qt(e,i,t),o=qt(e,i,r);return{i,v:a>=K?K*2:a+o*n}}).sort((e,t)=>t.v-e.v)}function Xt(e,t,n=2){let r=0;for(let i of Jt(e))if(qt(e,i,t)>=K&&++r>=n)break;return r}function Zt(e,t,n){let r=he(t);e[n]=t;let i=0,a=Xt(e,t);if(a>=2)i=K;else{let n=a===1?Jt(e).find(n=>qt(e,n,t)>=K):Yt(e,r)[0]?.i;if(n!==void 0){if(e[n]=r,Xt(e,r)>=2)i-=K/2;else if(Xt(e,r,1)===1)i-=Gt[4];else for(let n of Yt(e,t).slice(0,5)){e[n.i]=t;let r=Xt(e,t)>=2;if(e[n.i]=null,r){i+=K/4;break}}e[n]=null}}return e[n]=null,i}function Qt(e,t,n=Math.random){let r=e.turn,i=e.board.slice(),a=Yt(i,r).filter(t=>ve(e,t.i));if(!a.length)return-1;if(a[0].v>=K*2)return a[0].i;let o=a.find(e=>qt(i,e.i,he(r))>=K);if(o&&!(t===`easy`&&n()<.35))return o.i;if(t===`easy`){let e=a.slice(0,6);return e[Math.floor(n()*e.length)].i}if(t===`normal`)return a[0].i;let s=a[0],c=-1/0;for(let e of a.slice(0,10)){let t=e.v+Zt(i,r,e.i);t>c&&(c=t,s=e)}return s.i}var q=null,$t=!1,en=new Map,tn=0,nn=new Map;function rn(){if(q||$t||typeof Worker>`u`)return q;try{q=new Worker(new URL(new URL(`chessWorker-B1fblTjJ.js`,import.meta.url).href,``+import.meta.url),{type:`module`}),q.onmessage=e=>{nn.get(e.data.id)?.(e.data.move),nn.delete(e.data.id)},q.onerror=()=>{q?.terminate(),q=null,$t=!0;for(let[e,t]of nn){let n=en.get(e);n&&t(Wt(n.game,n.level))}nn.clear(),en.clear()}}catch{q=null}return q}function an(e,t,n){if(e===`omok`)return Promise.resolve(Qt(t,n));let r=rn();if(!r)return Promise.resolve(Wt(t,n));let i=++tn;return new Promise(e=>{nn.set(i,t=>{en.delete(i),e(t)}),en.set(i,{game:t,level:n}),r.postMessage({id:i,game:t,level:n})})}function on(e){let t=e?14:10,n=e?4:12,r=14*t+18,i={x:6,y:10,w:214,h:r};return{cw:14,ch:t,x0:i.x+9,y0:i.y+9,top:i,depth:n,w:226,h:10+r+n+14}}var sn=(e,t)=>({x:e.x0+t%15*e.cw,y:e.y0+Math.floor(t/15)*e.ch});function cn(e,t,n){let r=Math.round((t-e.x0)/e.cw),i=Math.round((n-e.y0)/e.ch);return r<0||i<0||r>=15||i>=15?null:i*15+r|0}var J={ice0:`#eaf7ff`,ice1:`#d3ecfa`,ice2:`#bddff3`,ice3:`#a6d0ea`,groove:`#6f9cc0`,grooveLight:`#f4fbff`,face:[`#9bc9e6`,`#82b5d8`,`#6a9fc7`,`#5585b0`,`#43709a`],icicle:`#cfeaf9`,icicleDark:`#8dbadb`,snow:`#ffffff`,snowShade:`#cfe3f2`,shadow:`rgba(2, 8, 20, 0.55)`,mark:`#ff5f6d`,cursor:`#ffe27a`};function ln(e){let t=e|0;return()=>{t=t+0x6d2b79f5|0;let e=Math.imul(t^t>>>15,t|1);return e^=e+Math.imul(e^e>>>7,e|61),((e^e>>>14)>>>0)/4294967296}}var Y=(e,t,n,r,i=1,a=1)=>{e.fillStyle=r,e.fillRect(Math.round(t),Math.round(n),i,a)};function un(e,t){let n=t.x0+14*t.cw,r=t.y0+14*t.ch;for(let i=0;i<15;i++){let a=t.y0+i*t.ch,o=t.x0+i*t.cw;Y(e,t.x0,a+1,J.grooveLight,n-t.x0+1,1),Y(e,o+1,t.y0,J.grooveLight,1,r-t.y0+1)}for(let i=0;i<15;i++){let a=t.y0+i*t.ch,o=t.x0+i*t.cw;Y(e,t.x0,a,J.groove,n-t.x0+1,1),Y(e,o,t.y0,J.groove,1,r-t.y0+1)}for(let n of[3,7,11])for(let r of[3,7,11])Y(e,t.x0+r*t.cw-1,t.y0+n*t.ch-1,J.groove,3,3)}function dn(e,t=!0){let n=document.createElement(`canvas`);n.width=e.w,n.height=e.h;let r=n.getContext(`2d`),i=ln(1225),{x:a,y:o,w:s,h:c}=e.top;for(let t=0;t<4;t++)r.globalAlpha=.18+t*.08,Y(r,a+4+t*2,o+c+e.depth+3+t,`#020810`,s-8-t*4,4-t);r.globalAlpha=1;for(let t=0;t<e.depth;t++){let n=J.face[Math.min(J.face.length-1,Math.floor(t/e.depth*J.face.length))];Y(r,a,o+c+t,n,s,1)}for(let t=0;t<s;t+=3+Math.floor(i()*5)){let n=2+Math.floor(i()*(e.depth-3));Y(r,a+t,o+c+1+Math.floor(i()*3),`rgba(255,255,255,0.18)`,1,n)}Y(r,a,o+c,`#c4e4f6`,s,1);for(let t=3;t<s-3;t+=4+Math.floor(i()*7)){let n=2+Math.floor(i()*6);for(let i=0;i<n;i++){let s=i<n-2?2:1;Y(r,a+t,o+c+e.depth+i,i===0?J.icicle:i<n-1?J.icicleDark:J.icicle,s,1)}}Y(r,a,o,J.ice1,s,c);for(let e=0;e<s*c/9;e++){let e=a+Math.floor(i()*s),t=o+Math.floor(i()*c),n=i();Y(r,e,t,n<.45?J.ice0:n<.85?J.ice2:J.ice3,n<.2?2:1,1)}for(let e=0;e<5;e++){let e=a+4+Math.floor(i()*(s-8)),t=o+4+Math.floor(i()*(c-8));for(let n=0;n<7+Math.floor(i()*8)&&(Y(r,e,t,J.ice3),e+=i()<.5?1:-1,t+=+(i()<.6),!(e<a+2||e>a+s-3||t>o+c-3));n++);}Y(r,a,o,`#ffffff`,s,1),Y(r,a,o,`#ffffff`,1,c),Y(r,a+s-1,o,J.ice3,1,c),t&&un(r,e);let l=(e,t,n)=>{Y(r,e,t,J.snow,n,2),Y(r,e+1,t-1,J.snow,n-2,1),Y(r,e,t+2,J.snowShade,n,1)};l(a-1,o-1,9),l(a+s-8,o-1,9),l(a+Math.floor(s*.42),o-1,6);for(let e=0;e<s;e+=9+Math.floor(i()*12))Y(r,a+e,o+c-1,J.snow,3+Math.floor(i()*4),1);return n}function fn(e,t,n,r){Y(e,t,n,`#ffffff`),r&&(Y(e,t-1,n,`#bfe9ff`),Y(e,t+1,n,`#bfe9ff`),Y(e,t,n-1,`#bfe9ff`),Y(e,t,n+1,`#bfe9ff`))}function pn(e){return vn(e,11,.6).toDataURL()}function mn(e,t,n,r){let i=devicePixelRatio||1,a=Math.min(n*i/e,r*i/t),o=i>=2?Math.floor(a*4)/4:Math.floor(a);return Math.max(1,o)/i}function hn(e,t,n,r,i=J.cursor){let a=Math.max(4,Math.round(6*r)),o=Math.max(2,Math.round(2*r));for(let r of[-1,1])for(let s of[-1,1]){let c=Math.round(t+r*a),l=Math.round(n+s*a*.75);Y(e,r<0?c:c-o+1,l,i,o,1),Y(e,c,s<0?l:l-o+1,i,1,o)}}var gn=new Map,_n={black:[`#04080f`,`#0a1424`,`#13233b`,`#1a304f`,`#24426a`,`#3a6a98`,`#9fe6ff`],white:[`#5c84a6`,`#8fb0cb`,`#b9d2e6`,`#d6e7f4`,`#ecf5fc`,`#ffffff`,`#ffffff`]};function vn(e,t,n){let r=Math.round(n*20)/20,i=`disc${e}${t}x${r}`,a=gn.get(i);if(a)return a;let o=_n[e],s=t/2,c=Math.max(2,t*r/2),l=r>=.95?0:Math.max(1,Math.round(t*.15*Math.sqrt(1-r*r))),u=Math.ceil(c*2)+l,d=document.createElement(`canvas`);d.width=t,d.height=u;let f=d.getContext(`2d`),p=(e,t)=>((e+.5-s)/s)**2+((t+.5-c)/c)**2<=1,m=(e,t)=>((e+.5-s)/s)**2+((t+.5-c-l)/c)**2<=1,h=(e,t)=>t+.5>=c&&t+.5<=c+l&&Math.abs(e+.5-s)<=s,g=(e,n)=>e>=0&&n>=0&&e<t&&n<u&&(p(e,n)||m(e,n)||h(e,n));for(let e=0;e<u;e++)for(let n=0;n<t;n++)if(g(n,e)){if(!g(n-1,e)||!g(n+1,e)||!g(n,e-1)||!g(n,e+1))Y(f,n,e,o[0]);else if(p(n,e)){let t=(n+.5-s)/s,r=(e+.5-c)/c,i=t*t+r*r,a=-.45*t-.55*r+.6*(1-i);Y(f,n,e,o[a>.55?5:a>.15?4:3])}else{let t=Math.abs(n+.5-s)/s;Y(f,n,e,o[t>.75?1:2])}}let _=Math.round(s-s*.45),v=Math.round(c-c*.5);return Y(f,_,v,o[6],Math.max(1,Math.round(t*.18)),1),t>=11&&Y(f,_-1,v+1,o[6],1,1),gn.set(i,d),d}function yn(e,t,n,r,i,a,o=0,s=1,c=`all`,l=!0){let u=Math.max(5,Math.round(13*i))|1,d=vn(t,u,a),f=Math.round(n-u/2),p=Math.round(r+u*a/2),m=p-d.height-Math.round(o);if(c!==`stone`&&s===1){l&&(e.save(),e.globalAlpha=.16*Math.max(.3,1-o/(12*i)),e.translate(f,p+Math.round(o*.6)),e.scale(1,-.6),e.drawImage(d,0,-d.height),e.restore());let t=Math.max(.55,1-o/(24*i)),r=u/2*1.02*t;Sn(e,n+u*.08,p-u*a/2,r,Math.max(1,r*a),Math.max(.12,.36-o/(25*i)))}return c!==`under`&&(e.globalAlpha=s,e.drawImage(d,f,m),e.globalAlpha=1),{top:m,d:u}}function bn(){let e=typeof matchMedia<`u`&&matchMedia(`(orientation: landscape) and (max-height: 540px)`).matches;return Math.max(200,innerHeight-(e?24:250))}function xn(e=12){try{navigator.vibrate?.(e)}catch{}}function Sn(e,t,n,r,i,a){let o=(a,o)=>{let s=Math.max(1,r*a),c=Math.max(.6,i*a);e.globalAlpha=o,e.fillStyle=J.shadow;for(let r=Math.floor(-c);r<=Math.ceil(c);r++){let i=(r+.5)/c;if(Math.abs(i)>1)continue;let a=Math.round(s*Math.sqrt(1-i*i));a>0&&e.fillRect(Math.round(t)-a,Math.round(n)+r,a*2,1)}};o(1,a*.45),o(.68,a*.6),e.globalAlpha=1}var Cn=(e,t)=>e[0]*t[0]+e[1]*t[1]+e[2]*t[2],wn=(e,t)=>[e[0]-t[0],e[1]-t[1],e[2]-t[2]],Tn=e=>{let t=Math.hypot(e[0],e[1],e[2]);return[e[0]/t,e[1]/t,e[2]/t]};function En(e,t,n,r,i){let a=t/e,o=[0,1.05*a+.25,-.62],s=Tn(wn([0,0,a*.42],o)),c=[1,0,0],l=[0,s[2],-s[1]],u=(e,t,n)=>{let r=wn([e-.5,n,(1-t)*a],o),i=Cn(r,s);return{x:Cn(r,c)/i,y:-Cn(r,l)/i}},d=n/(u(1,1,0).x-u(0,1,0).x),f=u(0,0,0).y*d,p=u(0,1,-.045).y*d,m=Math.ceil(n+8),h=Math.ceil(p-f+r+i),g=m/2,_=r-f,v=(e,t,n=0)=>{let r=u(e,t,n);return{x:g+r.x*d,y:_+r.y*d}};return{w:m,h,thick:.045,project:v,scaleAt:(t,n)=>v(t+.5/e,n).x-v(t-.5/e,n).x,squashAt(e,t){let n=.02,r=v(e+n,t).x-v(e-n,t).x,i=v(e,t+n/a).y-v(e,t-n/a).y;return Math.min(1,Math.max(.2,i/r))},unproject(e,t){let n=(e-g)/d,r=-(t-_)/d,i=[s[0]+n*c[0]+r*l[0],s[1]+n*c[1]+r*l[1],s[2]+n*c[2]+r*l[2]];if(i[1]>=0)return null;let u=-o[1]/i[1],f=o[0]+u*i[0],p=o[2]+u*i[2],m=f+.5,h=1-p/a;return m>=0&&m<=1&&h>=0&&h<=1?{u:m,v:h}:null}}}var Dn=e=>[1,3,5].map(t=>parseInt(e.slice(t,t+2),16));function On(e,t,n,r,i,a,o){let s=document.createElement(`canvas`);s.width=e.w,s.height=e.h;let c=s.getContext(`2d`),l=t.getContext(`2d`).getImageData(0,0,t.width,t.height).data,u=c.createImageData(e.w,e.h),d=u.data,f=new Set(r.map(e=>Dn(e).join(`,`))),p=(e,r)=>{let i=Math.min(n.w-1,Math.max(0,Math.floor(e*n.w)))+n.x,a=((Math.min(n.h-1,Math.max(0,Math.floor(r*n.h)))+n.y)*t.width+i)*4;return[l[a],l[a+1],l[a+2]]},m=e.project(0,1,-e.thick),h=e.project(1,1,-e.thick);for(let e=0;e<6;e++){c.globalAlpha=.08+e*.05,c.fillStyle=`#020810`;let t=e*3;c.fillRect(Math.round(m.x+t),Math.round(m.y+2+e),Math.round(h.x-m.x-t*2),3)}c.globalAlpha=1;let g=c.getImageData(0,0,e.w,e.h).data;d.set(g);let _=e.project(0,0),v=Math.floor(_.y),y=Math.ceil(e.project(0,1).y),b=[.2,.5,.8];for(let t=v;t<=y;t++)for(let n=0;n<e.w;n++){let r=e.unproject(n+.5,t+.5);if(!r)continue;let i=0,a=null;for(let r of b)for(let o of b){let s=e.unproject(n+o,t+r);if(!s)continue;let c=p(s.u,s.v);f.has(c.join(`,`))&&(i++,a=c)}let o=i>=2&&a?a:p(r.u,r.v),s=.9+.1*r.v,c=(t*e.w+n)*4;d[c]=o[0]*s,d[c+1]=o[1]*s,d[c+2]=o[2]*s,d[c+3]=255}c.putImageData(u,0,0),o?.(c);let x=e.project(0,1).y,S=Math.max(2,Math.round(m.y-x));for(let t=0;t<=S;t++){let n=-e.thick*(t/S),r=e.project(0,1,n),a=e.project(1,1,n);c.fillStyle=t===0?`#d4edfb`:i[Math.min(i.length-1,Math.floor(t/(S+1)*i.length))],c.fillRect(Math.round(r.x),Math.round(r.y),Math.round(a.x-r.x),1)}let C=9,w=()=>(C=C*16807%0x7fffffff)/0x7fffffff;for(let t=.01;t<.99;t+=.012+w()*.03){let n=e.project(t,1,-e.thick*.2);c.fillStyle=`rgba(255,255,255,0.16)`,c.fillRect(Math.round(n.x),Math.round(n.y),1,Math.max(1,Math.round(S*(.3+w()*.6))))}for(let t=.02;t<.98;t+=.02+w()*.045){let n=e.project(t,1,-e.thick),r=2+Math.floor(w()*7);for(let e=0;e<r;e++)c.fillStyle=e<r-1?a[1]:a[0],c.fillRect(Math.round(n.x),Math.round(n.y)+e,e<r-2?2:1,1);c.fillStyle=a[0],c.fillRect(Math.round(n.x),Math.round(n.y),1,Math.max(1,r-2))}for(let t=0;t<=60;t++){let n=t/60,r=e.project(n,0);c.fillStyle=`#ffffff`,c.fillRect(Math.round(r.x),Math.round(r.y),1,1)}for(let t=0;t<=80;t++){let n=t/80,r=e.project(0,n),i=e.project(1,n);c.fillStyle=`rgba(255,255,255,0.85)`,c.fillRect(Math.round(r.x),Math.round(r.y),1,1),c.fillStyle=`rgba(120,170,210,0.9)`,c.fillRect(Math.round(i.x)-1,Math.round(i.y),1,1)}let T=(t,n)=>{let r=e.project(t,n),i=Math.max(4,Math.round(e.scaleAt(t,n)*7));c.fillStyle=`#ffffff`,c.fillRect(Math.round(r.x-i/2),Math.round(r.y)-1,i,2),c.fillRect(Math.round(r.x-i/2)+1,Math.round(r.y)-2,i-2,1),c.fillStyle=`#cfe3f2`,c.fillRect(Math.round(r.x-i/2),Math.round(r.y)+1,i,1)};return T(.02,.01),T(.98,.01),T(.02,.995),T(.98,.995),s}function kn(e,t,n,r,i,a,o){let s=t.project(n,r),c=t.project(i,a);if(e.fillStyle=o,Math.abs(c.y-s.y)<.5){e.fillRect(Math.round(Math.min(s.x,c.x)),Math.round(s.y),Math.round(Math.abs(c.x-s.x))+1,1);return}let l=Math.ceil(Math.max(Math.abs(c.x-s.x),Math.abs(c.y-s.y)));for(let t=0;t<=l;t++){let n=t/l;e.fillRect(Math.round(s.x+(c.x-s.x)*n),Math.round(s.y+(c.y-s.y)*n),1,1)}}function An(){let[e,t]=(0,l.useState)(null),n=(0,l.useCallback)((e,n=!1)=>t({text:e,big:n,key:performance.now()}),[]);return(0,l.useEffect)(()=>{if(!e)return;let n=setTimeout(()=>t(null),e.big?2400:1100);return()=>clearTimeout(n)},[e]),[e&&(0,B.jsx)(Nn,{"data-big":e.big,role:`status`,children:e.text},e.key),n,(0,l.useCallback)(()=>t(null),[])]}var jn=r`
  0% { opacity: 0; transform: translate(-50%, -50%) scale(1.8); }
  12% { opacity: 1; transform: translate(-50%, -50%) scale(0.92); }
  20% { transform: translate(-50%, -50%) scale(1.04); }
  28%, 80% { opacity: 1; transform: translate(-50%, -50%) scale(1); }
  100% { opacity: 0; transform: translate(-50%, -62%) scale(1); }
`,Mn=r`
  0%, 100% { color: #e9f7ff; }
  50% { color: #ffffff; }
`,Nn=t.div`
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
    ${jn} 1.1s steps(18) forwards,
    ${Mn} 0.4s steps(2) infinite;
  &[data-big='true'] {
    font-size: 3em;
    animation:
      ${jn} 2.4s steps(30) forwards,
      ${Mn} 0.4s steps(2) infinite;
  }
  @media (prefers-reduced-motion: reduce) {
    animation: none;
    transform: translate(-50%, -50%);
  }
`,Pn=`#2f6591`,Fn=[`#ffffff`,`#e4f6ff`,`#bfe8ff`,`#8fd2f5`,`#5fb4e6`],In={shatter:900,ring:650,crystals:1e9,snow:2600,line:900},Ln=e=>e[Math.floor(Math.random()*e.length)],Rn=new WeakMap;function zn(e){let t=Rn.get(e);if(t)return t;let n=document.createElement(`canvas`);n.width=e.width,n.height=e.height;let r=n.getContext(`2d`);r.drawImage(e,0,0),r.globalCompositeOperation=`source-atop`,r.fillStyle=`rgba(190, 236, 255, 0.62)`,r.fillRect(0,0,n.width,n.height),r.fillStyle=`rgba(255, 255, 255, 0.85)`;for(let e=-n.height;e<n.width;e+=5)for(let t=0;t<n.height;t++)(t+e)%9==0&&r.fillRect(e+t*.5,t,1,1);return Rn.set(e,n),n}function Bn(e,t,n,r){let i=[],a=18+Math.floor(r.width/2);for(let e=0;e<a;e++){let e=Math.random()*Math.PI*2,a=25+Math.random()*55;i.push({x:t+(Math.random()-.5)*r.width*.6,y:n-Math.random()*r.height*.8,vx:Math.cos(e)*a,vy:Math.sin(e)*a-40,c:Ln(Fn),s:Math.random()<.3?2:1})}return{kind:`shatter`,t0:e,x:t,y:n,sprite:r,shards:i}}var Vn=(e,t,n,r,i)=>({kind:`ring`,t0:e,x:t,y:n,r,q:i});function Hn(e,t,n,r){return{kind:`crystals`,t0:e,x:t,y:n,k:r,spikes:Array.from({length:9},(e,t)=>({a:t/9*Math.PI*2+Math.random()*.4,len:(5+Math.random()*6)*r}))}}function Un(e,t,n){return{kind:`snow`,t0:e,w:t,h:n,flakes:Array.from({length:Math.round(t*n/500)},()=>({x:Math.random()*t,y:-Math.random()*n*.8,v:25+Math.random()*35,d:Math.random()*6}))}}var Wn=(e,t,n)=>({kind:`line`,t0:e,a:t,b:n}),X=(e,t,n,r,i=1,a=1)=>{e.fillStyle=r,e.fillRect(Math.round(t),Math.round(n),i,a)};function Gn(e,t,n){let r=[];for(let i of t){let t=n-i.t0;if(t>In[i.kind]||(r.push(i),t<0))continue;let a=t/In[i.kind];switch(i.kind){case`shatter`:{if(t<180){let n=zn(i.sprite);e.drawImage(n,Math.round(i.x-n.width/2),Math.round(i.y-n.height+1)),e.fillStyle=`#ffffff`;let r=i.x,a=i.y-n.height*.55,o=t/180;for(let t=0;t<4;t++){let i=t*1.7+.4;for(let t=0;t<n.width*.45*o;t++)e.fillRect(Math.round(r+Math.cos(i)*t+Math.sin(t*1.3)*.6),Math.round(a+Math.sin(i)*t),1,1)}break}let n=(t-180)/1e3;e.globalAlpha=Math.max(0,1-(t-180)/(In.shatter-180));for(let t of i.shards){let r=t.x+t.vx*n,i=t.y+t.vy*n+160*n*n;X(e,r,i+1,Pn,t.s,t.s),X(e,r,i,t.c,t.s,t.s)}e.globalAlpha=1;break}case`ring`:{let t=3+i.r*a;e.globalAlpha=1-a;let n=Math.max(12,Math.round(t*3));for(let r of[0,1])for(let a=0;a<n;a++){let o=a/n*Math.PI*2,s=i.x+Math.cos(o)*t,c=i.y+Math.sin(o)*t*i.q;r===0?X(e,s,c+1,Pn):X(e,s,c,a%3==0?`#ffffff`:`#bfe8ff`)}e.globalAlpha=1;break}case`crystals`:{let n=Math.min(1,t/500);for(let t of i.spikes){let r=t.len*n;for(let n=0;n<r;n++)X(e,i.x+Math.cos(t.a)*n,i.y+Math.sin(t.a)*n*.45-n*.6,n>r-2?`#ffffff`:n%2?`#bfe8ff`:`#8fd2f5`)}Math.sin(t/120)>.6&&X(e,i.x+Math.sin(t/300)*6*i.k,i.y-9*i.k,`#ffffff`,1,1);break}case`snow`:{let n=t/1e3;e.globalAlpha=Math.min(1,(In.snow-t)/600);for(let t of i.flakes){let r=t.y+t.v*n;r<0||r>i.h||X(e,t.x+Math.sin(n*2+t.d)*3,r,t.d>4?`#ffffff`:`#d4efff`)}e.globalAlpha=1;break}case`line`:{let n=Math.ceil(Math.hypot(i.b.x-i.a.x,i.b.y-i.a.y)),r=Math.min(1,t/450)*n,a=Math.min(1,(In.line-t)/500);for(let o=0;o<=r;o++){let s=i.a.x+(i.b.x-i.a.x)*o/n,c=i.a.y+(i.b.y-i.a.y)*o/n,l=r-o<5&&r<n;e.globalAlpha=l?1:a*.9,X(e,s,c-2,Pn,1,4),X(e,s,c-1,l||(o+Math.floor(t/80))%7==0?`#ffffff`:`#bfe8ff`,1,2)}e.globalAlpha=1;break}}}return r}var Kn=112,qn=24;function Jn(e){let t=on(!0),n=dn(t,e);if(e)return{w:t.w,h:t.h,image:n,at:e=>({...sn(t,e),k:1,q:1}),hit:(e,n)=>cn(t,e,n),reflect:!1,clip:()=>{}};let{x:r,y:i,w:a,h:o}=t.top,s=En(a,o,Math.round(a*1.32),10,26),c=e=>{let n=sn(t,e);return{u:(n.x+.5-r)/a,v:(n.y+.5-i)/o}},l=On(s,n,t.top,[],J.face,[J.icicle,J.icicleDark],e=>{let t=c(0),n=c(224);for(let r=0;r<15;r++){let i=c(r*15).v,a=c(r).u,o=s.project(t.u,i),l=s.project(n.u,i);e.fillStyle=J.grooveLight,e.fillRect(Math.round(o.x),Math.round(o.y)+1,Math.round(l.x-o.x)+1,1),kn(e,s,t.u,i,n.u,i,J.groove),kn(e,s,a,t.v,a,n.v,J.groove)}for(let t of[3,7,11])for(let n of[3,7,11]){let r=c(t*15+n),i=s.project(r.u,r.v),a=Math.max(2,Math.round(3*s.scaleAt(r.u,r.v)));e.fillStyle=J.groove,e.fillRect(Math.round(i.x-a/2),Math.round(i.y-a/2),a,a)}});return{w:s.w,h:s.h,image:l,at(e){let{u:t,v:n}=c(e);return{...s.project(t,n),k:s.scaleAt(t,n),q:s.squashAt(t,n)}},hit(e,n){let c=s.unproject(e,n);return c?cn(t,r+c.u*a-.5,i+c.v*o-.5):null},reflect:!0,clip(e){let t=[s.project(0,0),s.project(1,0),s.project(1,1),s.project(0,1)];e.beginPath(),e.moveTo(t[0].x,t[0].y);for(let n of t.slice(1))e.lineTo(n.x,n.y);e.closePath(),e.clip()}}}function Yn({game:e,playable:t,onPlace:n,flat:r=!1}){let i=(0,l.useMemo)(()=>Jn(r),[r]),a=(0,l.useRef)(null),o=(0,l.useRef)(null),[s,c]=(0,l.useState)(2),[u,d]=(0,l.useState)(null),[f,p]=(0,l.useState)(null),[m,h]=(0,l.useState)(null),g=(0,l.useRef)({game:e,ghost:null,pending:null,cursor:null,dropAt:0,won:!1,clearFx:!1}),_=t?f??m??u:null;g.current.game=e,g.current.ghost=_!==null&&!e.board[_]?_:null,g.current.pending=f,g.current.cursor=m;let v=e.moves.length,[y,b,x]=An(),S=(0,l.useRef)(v);(0,l.useEffect)(()=>{g.current.dropAt=performance.now(),p(null);let e=S.current;S.current=v,v===e+1?g.current.game.line&&(g.current.won=!0,b(`오목!`,!0)):(g.current.won=!1,g.current.clearFx=!0,x())},[v,b,x]),(0,l.useEffect)(()=>p(null),[t]),(0,l.useEffect)(()=>{let e=a.current;if(!e)return;let t=()=>{c(mn(i.w,i.h,e.clientWidth,bn()))};t();let n=new ResizeObserver(t);return n.observe(e),addEventListener(`resize`,t),()=>{n.disconnect(),removeEventListener(`resize`,t)}},[i]),(0,l.useEffect)(()=>{let e=o.current;if(!e)return;let t=e.getContext(`2d`);t.imageSmoothingEnabled=!1;let n=0,r=0,a=matchMedia(`(prefers-reduced-motion: reduce)`).matches,s=[],c=e=>{if(n=requestAnimationFrame(c),e-r<1e3/qn)return;r=e;let{game:o,ghost:l,pending:u,cursor:d,dropAt:f}=g.current,p=e/1e3;t.clearRect(0,0,i.w,i.h),t.drawImage(i.image,0,0);let m=o.moves.at(-1),h=new Set(o.line??[]),_=e-f,v=new Map;for(let e=0;e<15;e++)for(let n=0;n<15;n++){let r=e*15+n,s=o.board[r],c=i.at(r);if(s){let o=0;if(r===m&&_<260&&!a){let e=_/260;o=e<.7?18*c.k*(1-e/.7)**2:2*c.k*Math.sin((e-.7)/.3*Math.PI)}h.has(r)&&!a&&(o=(1.5+1.5*Math.sin(p*6+n*.9+e*.9))*c.k),t.save(),i.clip(t),yn(t,s,c.x,c.y,c.k,c.q,o,1,`under`,i.reflect),t.restore();let l=yn(t,s,c.x,c.y,c.k,c.q,o,1,`stone`);v.set(r,l.top)}else if(r===l){let e=r===u?.55+.25*Math.sin(p*8):.45;yn(t,o.turn,c.x,c.y,c.k,c.q,0,e,`stone`)}}if(m!==void 0&&_<420&&_>160&&!a){let e=i.at(m),n=(_-160)/260;t.fillStyle=J.snow;for(let r of[-1,1])t.fillRect(Math.round(e.x+r*(6+n*5)*e.k),Math.round(e.y+(2-n*3)*e.k),1,1),t.fillRect(Math.round(e.x+r*(4+n*7)*e.k),Math.round(e.y+(4-n*2)*e.k),1,1)}if(m!==void 0&&!o.result){let e=i.at(m),n=a?0:Math.round(Math.sin(p*5)),r=(v.get(m)??e.y-10)-3+n;t.fillStyle=J.mark,t.fillRect(Math.round(e.x)-2,r-2,5,1),t.fillRect(Math.round(e.x)-1,r-1,3,1),t.fillRect(Math.round(e.x),r,1,1)}if(o.line&&!a)for(let e of o.line){let n=i.at(e),r=(p*3+e*.37)%2,a=v.get(e)??n.y-9;r<.5&&fn(t,Math.round(n.x+5*n.k),a+1,r<.25),r>1&&r<1.4&&fn(t,Math.round(n.x-6*n.k),a+Math.round(6*n.k),r<1.2)}if(g.current.won&&_>260&&(g.current.won=!1,o.line&&!a)){let t=[...o.line].sort((e,t)=>e-t).map(e=>{let t=i.at(e);return{x:t.x,y:t.y,k:t.k,q:t.q}});t.forEach((t,n)=>s.push(Vn(e+n*90,t.x,t.y,12*t.k,t.q)));let n=t[0],r=t[t.length-1];s.push(Wn(e+200,{x:n.x,y:n.y-3*n.k},{x:r.x,y:r.y-3*r.k}),Un(e,i.w,i.h))}if(g.current.clearFx&&(g.current.clearFx=!1,s=[]),s=Gn(t,s,e),d!==null){let e=i.at(d);hn(t,e.x,e.y,e.k)}};return n=requestAnimationFrame(c),()=>cancelAnimationFrame(n)},[i]);let C=e=>{let t=o.current.getBoundingClientRect();return i.hit((e.clientX-t.left)/t.width*i.w,(e.clientY-t.top)/t.height*i.h)},w=(r,i)=>{if(r!==null&&t&&!e.board[r]){if(i&&f!==r)return p(r);p(null),n(r)}},T=r=>{let i={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}[r.key],a=m??Kn;if(i){r.preventDefault();let e=Math.min(14,Math.max(0,a%15+i[0])),t=Math.min(14,Math.max(0,Math.floor(a/15)+i[1]));h(t*15+e)}else(r.key===`Enter`||r.key===` `)&&(r.preventDefault(),m!==null&&t&&!e.board[m]&&n(m))},E=(0,l.useRef)(!1);return(0,B.jsxs)(Xn,{ref:a,children:[(0,B.jsx)(`canvas`,{ref:o,width:i.w,height:i.h,style:{width:i.w*s,height:i.h*s,cursor:t?`pointer`:`default`},tabIndex:0,role:`grid`,"aria-label":`오목판, ${e.result?`판이 끝남`:`${e.turn===`black`?`흑`:`백`} 차례`}. 화살표로 자리를 옮기고 Enter로 둬요`,onKeyDown:T,onFocus:()=>m===null&&h(Kn),onBlur:()=>h(null),onPointerDown:e=>E.current=e.pointerType!==`mouse`,onPointerMove:e=>e.pointerType===`mouse`&&d(C(e)),onPointerLeave:()=>d(null),onClick:e=>w(C(e),E.current)}),y]})}var Xn=t.div`
  position: relative;
  display: flex;
  justify-content: center;
  width: min(100%, 60rem);

  canvas {
    display: block;
    image-rendering: pixelated;
    touch-action: manipulation;
    outline: none;
  }
  canvas:focus-visible {
    outline: 2px solid ${L.accent};
    outline-offset: 4px;
  }
`;function Zn(e){return t=>{if(t<e[0][0]||t>e[e.length-1][0])return-1;for(let n=1;n<e.length;n++){let[r,i]=e[n];if(t<=r){let[a,o]=e[n-1];return o+(i-o)*(t-a)/Math.max(1e-6,r-a)}}return-1}}function Z(e,t,n,r){let i=Math.hypot(e[0],e[2])-t(Math.min(r,Math.max(n,e[1]))),a=Math.max(n-e[1],e[1]-r);return a>0?Math.hypot(Math.max(i,0),a):i}var Qn=(e,t,n)=>Math.hypot(e[0]-t[0],e[1]-t[1],e[2]-t[2])-n;function $n(e,t,n){let r=[Math.abs(e[0]-t[0])-n[0],Math.abs(e[1]-t[1])-n[1],Math.abs(e[2]-t[2])-n[2]];return Math.hypot(Math.max(r[0],0),Math.max(r[1],0),Math.max(r[2],0))+Math.min(Math.max(r[0],r[1],r[2]),0)}function er(e,t,n){let r=1/0,i=!1;for(let a=0,o=n.length-1;a<n.length;o=a++){let[s,c]=n[a],[l,u]=n[o],d=s-l,f=c-u,p=Math.min(1,Math.max(0,((e-l)*d+(t-u)*f)/(d*d+f*f)));r=Math.min(r,Math.hypot(e-l-d*p,t-u-f*p)),c>t!=u>t&&e<(l-s)*(t-c)/(u-c)+s&&(i=!i)}return i?-r:r}var tr=[[0,.44],[.07,.44],[.09,.39],[.12,.36],[.15,.38],[.19,.31]],nr=Zn([[0,.37],[.06,.37],[.08,.32],[.11,.3],[.14,.32],[.18,.25],[.5,.12],[.53,.21],[.58,.21],[.61,.1],[.66,.1]]),rr=Zn([...tr,[.24,.28],[.82,.24],[.86,.32],[1.12,.32]]),ir=Zn([...tr,[.26,.28],[.3,.27]]),ar=Zn([...tr,[.24,.26],[.74,.14],[.79,.23],[.83,.23],[.87,.13],[.9,.13]]),or=Zn([...tr,[.24,.27],[.9,.15],[.94,.25],[.98,.25],[1.02,.16],[1.1,.19],[1.32,.31]]),sr=Zn([...tr,[.24,.27],[.92,.15],[.96,.26],[1,.26],[1.04,.17],[1.14,.21],[1.34,.28],[1.4,.27],[1.43,.17]]),cr=[[.28,.3],[.31,.55],[.31,.8],[.25,.98],[.16,1.12],[.15,1.35],[.05,1.22],[-.02,1.2],[-.14,1.14],[-.3,1],[-.42,.88],[-.47,.8],[-.45,.74],[-.36,.73],[-.41,.68],[-.32,.63],[-.16,.67],[-.06,.6],[-.12,.5],[-.25,.3]],lr={p:{h:.98,sdf:e=>Math.min(Z(e,nr,0,.66),Qn(e,[0,.8,0],.17))},r:{h:1.12,sdf(e){let t=Z(e,rr,0,1.12);return t=Math.max(t,-Z(e,()=>.22,1.04,1.3)),e[1]>.98&&(t=Math.max(t,-Math.min($n(e,[0,1.15,0],[.07,.17,.5]),$n(e,[0,1.15,0],[.5,.17,.07])))),t}},n:{h:1.36,sdf(e){let t=Math.min(1,Math.max(0,(e[0]+.45)/.7)),n=.035*Math.exp(-((e[0]+.1)**2+(e[1]-.86)**2)/.012),r=.075+.07*t+n;e[1]>1.2&&(r*=.55);let i=Math.max(er(e[0],e[1],cr),Math.abs(e[2])-r)-.03;return Math.min(Z(e,ir,0,.3),i)},mark(e){if(Math.abs(e[2])>.04&&Math.hypot(e[0]+.42,e[1]-.83)<.026)return!0;if(e[0]>.12&&e[1]>.5&&e[1]<1.1&&er(e[0],e[1],cr)>-.06){let t=(e[1]-e[0]*.5)*8;return t-Math.floor(t)<.22}return!1}},b:{h:1.4,sdf(e){let t=Z(e,e=>.19*Math.max(0,Math.sin(Math.PI*(e-.88)/.46))**.75,.88,1.32);return Math.min(Z(e,ar,0,.9),t,Qn(e,[0,1.36,0],.07))},mark:e=>e[2]>.04&&e[1]>.98&&e[1]<1.22&&Math.abs(e[0]*.9+(e[1]-1.1))<.05},q:{h:1.52,sdf(e){let t=Z(e,or,0,1.32);if(e[1]>1.18){let n=Math.atan2(e[2],e[0])+Math.PI/6;Math.abs((n/(Math.PI/3)%1+1)%1-.5)*2>1-(e[1]-1.18)/.15&&(t=Math.max(t,.02))}for(let n=0;n<6;n++){let r=n*Math.PI/3-Math.PI/6;t=Math.min(t,Qn(e,[Math.cos(r)*.28,1.36,Math.sin(r)*.28],.065))}return Math.min(t,Qn(e,[0,1.28,0],.17),Qn(e,[0,1.47,0],.07))}},k:{h:1.72,sdf(e){let t=Math.min(Z(e,sr,0,1.43),Qn(e,[0,1.42,0],.13)),n=Math.min($n(e,[0,1.6,0],[.07,.13,.06]),$n(e,[0,1.63,0],[.16,.055,.06]));return Math.min(t,n)}}},ur=28*Math.PI/180,dr=Math.sin(ur),fr=Math.cos(ur),Q=[0,-dr,-fr],pr=(()=>{let e=[-.55,.75,.45],t=Math.hypot(...e);return e.map(e=>e/t)})(),mr=(()=>{let e=[pr[0]-Q[0],pr[1]-Q[1],pr[2]-Q[2]],t=Math.hypot(...e);return e.map(e=>e/t)})(),hr=[0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5].map(e=>(e+.5)/16),gr={w:[`#2b4e6c`,`#4f7898`,`#7499b8`,`#9cbdd6`,`#c4dcee`,`#e6f2fb`,`#ffffff`,`#ffffff`],b:[`#02050b`,`#060e1b`,`#0c1a2f`,`#142946`,`#1d3b63`,`#2a5585`,`#3d77b3`,`#9fe6ff`]};function _r(e,t,n,r){let i=[t,n*fr+2*dr,-n*dr+2*fr],a=0;for(let t=0;t<90;t++){let t=[i[0]+Q[0]*a,i[1]+Q[1]*a,i[2]+Q[2]*a];if(t[1]<-.02||a>4+r)return null;let n=e(t);if(n<.0015)return t;a+=Math.max(n*.8,.003)}return null}function vr(e,t){let n=.004,r=[e([t[0]+n,t[1],t[2]])-e([t[0]-n,t[1],t[2]]),e([t[0],t[1]+n,t[2]])-e([t[0],t[1]-n,t[2]]),e([t[0],t[1],t[2]+n])-e([t[0],t[1],t[2]-n])],i=Math.hypot(...r)||1;return[r[0]/i,r[1]/i,r[2]/i]}var yr=new Map;function br(e,t,n){let r=`${e}${t}${n}`,i=yr.get(r);if(i)return i;let a=lr[t],o=(n-2)/.92,s=Math.ceil((a.h*fr+.9*dr)*o)+3,c=document.createElement(`canvas`);c.width=n,c.height=s;let l=c.getContext(`2d`),u=l.createImageData(n,s),d=gr[e].map(e=>[1,3,5].map(t=>parseInt(e.slice(t,t+2),16))),f=new Int8Array(n*s),p=new Float32Array(n*s).fill(1/0);for(let t=0;t<s;t++)for(let r=0;r<n;r++){let i=(r+.5-n/2)/o,c=(s-1.5-t)/o-.44*dr,l=_r(a.sdf,i,c,a.h);if(!l)continue;let u=t*n+r;if(p[u]=l[0]*Q[0]+l[1]*Q[1]+l[2]*Q[2],a.mark?.(l)){f[u]=-1;continue}let d=vr(a.sdf,l),m=Math.max(0,d[0]*pr[0]+d[1]*pr[1]+d[2]*pr[2]),h=Math.max(0,d[0]*mr[0]+d[1]*mr[1]+d[2]*mr[2])**28,g=(1-Math.abs(d[0]*Q[0]+d[1]*Q[1]+d[2]*Q[2]))**3,_=.75+.25*Math.min(1,l[1]/.18),v=(.1+.9*m)*_+(e===`b`?g*.35:g*.08),y=Math.min(5.999,Math.max(0,v*5.6)),b=1+Math.floor(y),x=y-Math.floor(y);(Math.abs(x-.5)<.22&&x>hr[t%4*4+r%4]&&b<6||x>=.72&&b<6)&&b++,h>.55&&(b=7),f[u]=b}let m=(e,t)=>e<0||t<0||e>=n||t>=s?0:f[t*n+e];for(let e=0;e<s;e++)for(let t=0;t<n;t++){let r=e*n+t,i=f[r];if(i===0)continue;let a=!m(t-1,e)||!m(t+1,e)||!m(t,e-1)||!m(t,e+1),o=!1;for(let[i,a]of[[1,0],[0,1]]){let c=(e+a)*n+t+i;t+i<n&&e+a<s&&f[c]!==0&&Math.abs(p[c]-p[r])>.09&&p[c]<p[r]&&(o=!0)}i===-1||a?i=0:o&&(i=Math.max(1,i-3));let c=r*4,l=d[i];u.data[c]=l[0],u.data[c+1]=l[1],u.data[c+2]=l[2],u.data[c+3]=255}return l.putImageData(u,0,0),yr.set(r,c),c}var xr=8;function Sr(e){let t=e?20:15,n=e?4:12,r={x:4,y:10,w:176,h:t*8+16};return{cw:20,ch:t,x0:r.x+xr,y0:r.y+xr,top:r,depth:n,w:r.w+8,h:10+r.h+n+14}}var Cr=(e,t,n)=>n?(7-e)*8+(7-t):e*8+t,wr=(e,t)=>{let n=e>>3,r=e&7;return t?{row:7-n,col:7-r}:{row:n,col:r}};function Tr(e,t,n,r){let i=Math.floor((t-e.x0)/e.cw),a=Math.floor((n-e.y0)/e.ch);return i<0||a<0||i>7||a>7?null:Cr(a,i,r)}var $=(e,t,n,r,i=1,a=1)=>{e.fillStyle=r,e.fillRect(Math.round(t),Math.round(n),i,a)},Er={a:[`.#.`,`#.#`,`###`,`#.#`,`#.#`],b:[`##.`,`#.#`,`##.`,`#.#`,`##.`],c:[`.##`,`#..`,`#..`,`#..`,`.##`],d:[`##.`,`#.#`,`#.#`,`#.#`,`##.`],e:[`###`,`#..`,`##.`,`#..`,`###`],f:[`###`,`#..`,`##.`,`#..`,`#..`],g:[`.##`,`#..`,`#.#`,`#.#`,`.##`],h:[`#.#`,`#.#`,`###`,`#.#`,`#.#`],1:[`.#.`,`##.`,`.#.`,`.#.`,`###`],2:[`##.`,`..#`,`.#.`,`#..`,`###`],3:[`##.`,`..#`,`.#.`,`..#`,`##.`],4:[`#.#`,`#.#`,`###`,`..#`,`..#`],5:[`###`,`#..`,`##.`,`..#`,`##.`],6:[`.##`,`#..`,`###`,`#.#`,`###`],7:[`###`,`..#`,`.#.`,`.#.`,`.#.`],8:[`###`,`#.#`,`###`,`#.#`,`###`]};function Dr(e,t,n,r,i){Er[t]?.forEach((t,a)=>[...t].forEach((t,o)=>t===`#`&&$(e,n+o,r+a,i)))}var Or=`#e2f3fc`,kr=`#9ccbe7`;function Ar(e,t,n=!0){let r=document.createElement(`canvas`);r.width=e.w,r.height=e.h;let i=r.getContext(`2d`),a=ln(64),{x:o,y:s,w:c,h:l}=e.top;for(let t=0;t<4;t++)i.globalAlpha=.18+t*.08,$(i,o+4+t*2,s+l+e.depth+3+t,`#020810`,c-8-t*4,4-t);i.globalAlpha=1;for(let t=0;t<e.depth;t++)$(i,o,s+l+t,J.face[Math.min(J.face.length-1,Math.floor(t/e.depth*J.face.length))],c,1);for(let t=0;t<c;t+=3+Math.floor(a()*5))$(i,o+t,s+l+1+Math.floor(a()*3),`rgba(255,255,255,0.18)`,1,2+Math.floor(a()*Math.max(1,e.depth-3)));$(i,o,s+l,`#c4e4f6`,c,1);for(let t=3;t<c-3;t+=4+Math.floor(a()*7)){let n=2+Math.floor(a()*6);for(let r=0;r<n;r++)$(i,o+t,s+l+e.depth+r,r<n-1?J.icicleDark:J.icicle,r<n-2?2:1,1)}$(i,o,s,J.ice2,c,l);for(let e=0;e<c*l/10;e++){let e=a();$(i,o+Math.floor(a()*c),s+Math.floor(a()*l),e<.5?J.ice0:J.ice3)}$(i,o,s,`#ffffff`,c,1),$(i,o,s,`#ffffff`,1,l),$(i,o+c-1,s,J.ice3,1,l);for(let t=0;t<8;t++)for(let n=0;n<8;n++){let r=(t+n)%2==0,o=e.x0+n*e.cw,s=e.y0+t*e.ch;$(i,o,s,r?Or:kr,e.cw,e.ch);for(let t=0;t<6;t++)$(i,o+Math.floor(a()*e.cw),s+Math.floor(a()*e.ch),r?`#f4fbff`:`#b4d9ef`);$(i,o,s+e.ch-1,r?`#cbe5f4`:`#89bcdb`,e.cw,1)}$(i,e.x0-1,e.y0-1,J.groove,e.cw*8+2,1),$(i,e.x0-1,e.y0+e.ch*8,J.grooveLight,e.cw*8+2,1),$(i,e.x0-1,e.y0-1,J.groove,1,e.ch*8+2),$(i,e.x0+e.cw*8,e.y0-1,J.grooveLight,1,e.ch*8+2);for(let r=0;r<8&&n;r++){let n=`abcdefgh`[t?7-r:r],a=String(t?r+1:8-r);Dr(i,n,e.x0+r*e.cw+e.cw/2-1,e.y0+e.ch*8+2,J.groove),Dr(i,a,o+2,e.y0+r*e.ch+Math.floor(e.ch/2)-2,J.groove)}let u=(e,t,n)=>{$(i,e,t,J.snow,n,2),$(i,e+1,t-1,J.snow,n-2,1),$(i,e,t+2,J.snowShade,n,1)};return u(o-1,s-1,9),u(o+c-8,s-1,9),r}function jr(e,t,n,r,i,a,o=0,s=`all`,c=!0,l=.45){let u=br(t,n,Math.max(8,Math.round(19*a))),d=u.width,f=u.height,p=Math.round(r-d/2),m=Math.round(i),h=m-f+1-Math.round(o);if(s!==`piece`){c&&(e.save(),e.globalAlpha=.11*Math.max(.3,1-o/(14*a)),e.translate(p,m+1+Math.round(o*.6)),e.scale(1,-.45),e.drawImage(u,0,-f),e.restore());let t=Math.max(.55,1-o/(26*a)),n=d*.44*t,i=Math.max(1,n*l);Sn(e,r+d*.08,m-i*.15,n,i,Math.max(.12,.32-o/(28*a)))}return s!==`under`&&e.drawImage(u,p,h),{left:p,top:h,w:d,h:f,sprite:u}}var Mr=e=>br(e,`k`,18).toDataURL(),Nr=(e,t)=>br(e,t,18).toDataURL(),Pr=30,Fr=220;function Ir(e,t){let n=Sr(!0),r=Ar(n,t,e),{x:i,y:a,w:o,h:s}=n.top,c=(e,t)=>({u0:(n.x0+t*n.cw-i)/o,v0:(n.y0+e*n.ch-a)/s,u1:(n.x0+(t+1)*n.cw-i)/o,v1:(n.y0+(e+1)*n.ch-a)/s});if(e)return{w:n.w,h:n.h,image:r,at:(e,t)=>({x:i+e*o,y:a+t*s,k:.9,q:.45}),box:c,square:(e,r)=>Tr(n,e,r,t),reflect:!1,clip:()=>{}};let l=En(o,s,Math.round(o*1.36),14,26),u=On(l,r,n.top,[J.groove],J.face,[J.icicle,J.icicleDark],e=>{let n=c(0,0),r=c(7,7);kn(e,l,n.u0,n.v0,r.u1,n.v0,J.groove),kn(e,l,n.u0,r.v1,r.u1,r.v1,J.grooveLight),kn(e,l,n.u0,n.v0,n.u0,r.v1,J.groove),kn(e,l,r.u1,n.v0,r.u1,r.v1,J.groove);for(let n=0;n<8;n++){let r=c(7,n),i=l.project((r.u0+r.u1)/2,r.v1+3/s);Dr(e,`abcdefgh`[t?7-n:n],Math.round(i.x)-1,Math.round(i.y),J.groove);let a=c(n,0),u=l.project(a.u0-4.5/o,(a.v0+a.v1)/2);Dr(e,String(t?n+1:8-n),Math.round(u.x)-2,Math.round(u.y)-2,J.groove)}});return{w:l.w,h:l.h,image:u,at:(e,t)=>({...l.project(e,t),k:l.scaleAt(e,t)*.9,q:l.squashAt(e,t)}),box:c,square(e,r){let c=l.unproject(e,r);return c?Tr(n,i+c.u*o,a+c.v*s,t):null},reflect:!0,clip(e){let t=[l.project(0,0),l.project(1,0),l.project(1,1),l.project(0,1)];e.beginPath(),e.moveTo(t[0].x,t[0].y);for(let n of t.slice(1))e.lineTo(n.x,n.y);e.closePath(),e.clip()}}}function Lr(e,t,n,r){let i=t.at(n.u0,n.v0),a=t.at(n.u1,n.v0),o=t.at(n.u0,n.v1),s=t.at(n.u1,n.v1),c=Math.round(i.y),l=Math.round(o.y);e.fillStyle=r;for(let t=c;t<l;t++){let n=(t+.5-i.y)/Math.max(1,o.y-i.y),r=Math.round(i.x+(o.x-i.x)*n),c=Math.round(a.x+(s.x-a.x)*n);e.fillRect(r,t,c-r,1)}}function Rr({game:e,playable:t,me:n,onMove:r,flat:i=!1,flip:a=!1}){let o=(0,l.useMemo)(()=>Ir(i,a),[i,a]),s=(0,l.useRef)([]),c=(0,l.useRef)(null),u=(0,l.useRef)(null),[d,f]=(0,l.useState)(2),[p,m]=(0,l.useState)(null),[h,g]=(0,l.useState)(null),[y,C]=(0,l.useState)(null),[w,E]=(0,l.useState)(null),D=(0,l.useMemo)(()=>e.result?[]:se(e),[e]),O=(0,l.useMemo)(()=>p===null?[]:D.filter(e=>b(e)===p),[D,p]),k=(0,l.useRef)({game:e,sel:p,targets:O,cursor:h,hover:y,flip:a,slideAt:0,clearFx:!1,events:[]});k.current={...k.current,game:e,sel:p,targets:O,cursor:h,hover:y,flip:a};let[A,j,M]=An(),N=(0,l.useRef)({b:e.b,n:e.moves.length});(0,l.useEffect)(()=>{m(null),E(null);let t=N.current;if(N.current={b:e.b,n:e.moves.length},e.moves.length!==t.n+1){k.current.events=[],k.current.clearFx=!0,M();return}k.current.slideAt=performance.now();let n=e.turn===`w`?`b`:`w`;for(let r=0;r<64;r++){let i=t.b[r];i&&_(i)!==n&&e.b[r]!==i&&k.current.events.push({t:`capture`,sq:r,piece:i})}let r=e.b.indexOf(e.turn===`w`?`K`:`k`);e.reason===`체크메이트`?(k.current.events.push({t:`mate`,sq:r}),j(`체크메이트!`,!0)):!e.result&&te(e)&&(k.current.events.push({t:`check`,sq:r}),j(`체크!`))},[e,j,M]),(0,l.useEffect)(()=>{t||(m(null),E(null))},[t]),(0,l.useEffect)(()=>{let e=c.current;if(!e)return;let t=()=>{f(mn(o.w,o.h,e.clientWidth,bn()))};t();let n=new ResizeObserver(t);return n.observe(e),addEventListener(`resize`,t),()=>{n.disconnect(),removeEventListener(`resize`,t)}},[o]),(0,l.useEffect)(()=>{let e=u.current;if(!e)return;let t=e.getContext(`2d`);t.imageSmoothingEnabled=!1;let n=matchMedia(`(prefers-reduced-motion: reduce)`).matches,r=0,i=0,a=e=>{let{row:t,col:n}=wr(e,k.current.flip);return o.box(t,n)},c=e=>{let t=a(e);return{u:(t.u0+t.u1)/2,v:t.v0+(t.v1-t.v0)*.62}},l=(e,n)=>Lr(t,o,a(e),n),d=[],f=e=>{if(r=requestAnimationFrame(f),e-i<1e3/Pr)return;i=e;let{game:u,sel:p,targets:m,cursor:h,hover:g,slideAt:y}=k.current,S=e/1e3;t.clearRect(0,0,o.w,o.h),t.drawImage(o.image,0,0);let C=u.moves.at(-1);if(C!==void 0&&(l(b(C),`rgba(255, 226, 122, 0.28)`),l(x(C),`rgba(255, 226, 122, 0.4)`)),p!==null&&l(p,`rgba(110, 210, 255, 0.45)`),!u.result&&te(u)){let e=u.b.indexOf(u.turn===`w`?`K`:`k`);e>=0&&l(e,`rgba(255, 90, 110, ${.35+.15*Math.sin(S*6)})`)}g!==null&&g!==p&&l(g,`rgba(255, 255, 255, 0.18)`);let w=new Set;for(let e of m){let n=x(e);if(w.has(n))continue;w.add(n);let r=a(n),i=!!u.b[n]||v(u.b[b(e)])===`p`&&(n&7)!=(b(e)&7),s=`rgba(20, 70, 120, 0.6)`;if(i){let e=(r.u1-r.u0)*.2,n=(r.v1-r.v0)*.2;for(let[i,a]of[[r.u0,r.v0],[r.u1-e,r.v0],[r.u0,r.v1-n],[r.u1-e,r.v1-n]])Lr(t,o,{u0:i,v0:a,u1:i+e,v1:a+n},s)}else{let e=(r.u0+r.u1)/2,n=(r.v0+r.v1)/2,i=(r.u1-r.u0)*.12,a=(r.v1-r.v0)*.12;Lr(t,o,{u0:e-i,v0:n-a,u1:e+i,v1:n+a},s)}}if(h!==null){let e=a(h),n=[o.at(e.u0,e.v0),o.at(e.u1,e.v0),o.at(e.u1,e.v1),o.at(e.u0,e.v1)];t.fillStyle=`#ffe27a`;for(let e=0;e<4;e++){let r=n[e],i=n[(e+1)%4],a=Math.ceil(Math.max(Math.abs(i.x-r.x),Math.abs(i.y-r.y)));for(let e=0;e<=a;e++)t.fillRect(Math.round(r.x+(i.x-r.x)*e/a),Math.round(r.y+(i.y-r.y)*e/a),1,1)}}let T=e-y,E=C!==void 0&&T<Fr&&!n?C:null,D=[];for(let e=0;e<8;e++)for(let t=0;t<8;t++){let n=Cr(e,t,k.current.flip),r=u.b[n];if(!r)continue;let{u:i,v:a}=c(n),s=0;if(E!==null&&n===x(E)){let e=T/Fr,t=c(b(E));i=t.u+(i-t.u)*e,a=t.v+(a-t.v)*e,s=Math.sin(e*Math.PI)*6}else n===p&&(s=2.5+Math.sin(S*7));let l=o.at(i,a);D.push({sq:n,x:l.x,y:l.y,k:l.k,q:l.q,lift:s*l.k,piece:r})}D.sort((e,t)=>e.y-t.y),t.save(),o.clip(t);for(let e of D)jr(t,_(e.piece),v(e.piece),e.x,e.y,e.k,e.lift,`under`,o.reflect,e.q);t.restore();let O=[];for(let e of D){let n=jr(t,_(e.piece),v(e.piece),e.x,e.y,e.k,e.lift,`piece`);O.push({sq:e.sq,left:n.left,top:n.top,w:n.w,h:n.h,sprite:n.sprite})}s.current=O;for(let r of k.current.events.splice(0)){if(n)continue;let i=c(r.sq),s=o.at(i.u,i.v),l=a(r.sq),u=Math.abs(o.at(l.u1,i.v).x-o.at(l.u0,i.v).x);if(r.t===`capture`&&r.piece){let n=jr(t,_(r.piece),v(r.piece),-999,-999,s.k,0,`piece`).sprite;d.push(Bn(e,s.x,s.y,n),Vn(e,s.x,s.y,u*.8,s.q))}else r.t===`check`?d.push(Vn(e,s.x,s.y,u*1.1,s.q),Vn(e+160,s.x,s.y,u*.8,s.q)):d.push(Vn(e,s.x,s.y,u*1.6,s.q),Hn(e,s.x,s.y,s.k),Un(e,o.w,o.h))}if(u.reason===`체크메이트`){let e=u.b.indexOf(u.turn===`w`?`K`:`k`),n=O.find(t=>t.sq===e);n&&t.drawImage(zn(n.sprite),n.left,n.top)}k.current.clearFx&&(k.current.clearFx=!1,d=[]),d=Gn(t,d,e)};return r=requestAnimationFrame(f),()=>cancelAnimationFrame(r)},[o]);let P=i=>{if(i===null||!t)return m(null);let a=e.b[i];if(p!==null){let e=O.filter(e=>x(e)===i);if(e.length>1||e.length===1&&S(e[0]))return E({from:p,to:i});if(e.length===1)return m(null),r(e[0])}a&&_(a)===n&&e.turn===n&&D.some(e=>b(e)===i)?m(i===p?null:i):m(null)},ee=e=>{let t=u.current.getBoundingClientRect(),n=(e.clientX-t.left)/t.width*o.w,r=(e.clientY-t.top)/t.height*o.h;for(let e=s.current.length-1;e>=0;e--){let t=s.current[e],i=Math.floor(n-t.left),a=Math.floor(r-t.top);if(!(i<0||a<0||i>=t.w||a>=t.h)&&t.sprite.getContext(`2d`).getImageData(i,a,1,1).data[3]>0)return t.sq}return o.square(n,r)},ne=e=>{let t={ArrowLeft:[0,-1],ArrowRight:[0,1],ArrowUp:[-1,0],ArrowDown:[1,0]}[e.key],n=a?4:60;if(t){e.preventDefault();let r=wr(h??n,a),i=Math.min(7,Math.max(0,r.row+t[0])),o=Math.min(7,Math.max(0,r.col+t[1]));g(a?(7-i)*8+(7-o):i*8+o)}else e.key===`Enter`||e.key===` `?(e.preventDefault(),P(h)):e.key===`Escape`&&(m(null),E(null))},re=e=>{if(!w)return;let t=O.find(t=>x(t)===w.to&&S(t)===T[e]);E(null),m(null),t!==void 0&&r(t)},ie=e.turn===`w`?`백`:`흑`;return(0,B.jsxs)(zr,{ref:c,children:[(0,B.jsx)(`canvas`,{ref:u,width:o.w,height:o.h,style:{width:o.w*d,height:o.h*d,cursor:t?`pointer`:`default`},tabIndex:0,role:`grid`,"aria-label":`체스판, ${e.result?`판이 끝남`:`${ie} 차례`}. 화살표로 칸을 옮기고 Enter로 고르고 둬요`,onKeyDown:ne,onFocus:()=>h===null&&g(a?12:52),onBlur:()=>g(null),onPointerMove:e=>e.pointerType===`mouse`&&C(ee(e)),onPointerLeave:()=>C(null),onClick:e=>P(ee(e))}),A,w&&(0,B.jsxs)(Br,{role:`dialog`,"aria-label":`승진할 기물`,children:[(0,B.jsx)(`span`,{children:`승진`}),[`q`,`r`,`b`,`n`].map(e=>(0,B.jsx)(z,{onClick:()=>re(e),"aria-label":{q:`퀸`,r:`룩`,b:`비숍`,n:`나이트`}[e],children:(0,B.jsx)(`img`,{src:Nr(n,e),alt:``})},e)),(0,B.jsx)(z,{onClick:()=>E(null),children:`취소`})]})]})}var zr=t.div`
  position: relative;
  display: flex;
  justify-content: center;
  width: min(100%, 60rem);

  canvas {
    display: block;
    image-rendering: pixelated;
    touch-action: manipulation;
    outline: none;
  }
  canvas:focus-visible {
    outline: 2px dashed ${L.accent};
    outline-offset: 4px;
  }
`,Br=t.div`
  position: absolute;
  left: 50%;
  top: 40%;
  transform: translate(-50%, -50%);
  z-index: 10;
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 10px 12px;
  background: ${L.panel};
  ${R(L.accent,`#040a16`)}

  span {
    margin-right: 4px;
    color: ${L.ice};
  }
  img {
    width: auto;
    height: 36px;
    image-rendering: pixelated;
  }
  button {
    padding: 0 0.5em;
  }
`;function Vr(){let[e,t]=(0,l.useState)(null),n=(0,l.useRef)(null),r=(0,l.useCallback)((e,n=`확인`,r=!1)=>new Promise(i=>t({text:e,ok:n,danger:r,done:i})),[]),i=n=>{e?.done(n),t(null)};return(0,l.useEffect)(()=>{if(!e)return;n.current?.focus();let r=n=>{n.key===`Escape`&&(n.preventDefault(),e.done(!1),t(null))};return addEventListener(`keydown`,r),()=>removeEventListener(`keydown`,r)},[e]),[e?(0,B.jsx)(Hr,{onClick:()=>i(!1),children:(0,B.jsxs)(`div`,{className:`card`,role:`alertdialog`,"aria-modal":`true`,"aria-label":e.text,onClick:e=>e.stopPropagation(),children:[(0,B.jsx)(`p`,{children:e.text}),(0,B.jsxs)(`div`,{className:`row`,children:[(0,B.jsx)(z,{onClick:()=>i(!1),children:`취소`}),(0,B.jsx)(z,{ref:n,$tone:e.danger?`red`:`ice`,onClick:()=>i(!0),children:e.ok})]})]})}):null,r]}var Hr=t.div`
  position: fixed;
  inset: 0;
  z-index: 60;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 1em;
  background: rgba(4, 8, 18, 0.6);

  .card {
    display: flex;
    flex-direction: column;
    gap: 1em;
    min-width: min(18rem, 100%);
    padding: 1.3em 1.2em 1em;
    text-align: center;
    background: ${L.panel};
    ${R(L.lineStrong,`#040a16`)}
  }
  p {
    margin: 0;
    font-size: 1.05em;
    color: ${L.text};
  }
  .row {
    display: flex;
    justify-content: center;
    gap: 0.6em;
    > * {
      flex: 1;
    }
  }
`,Ur=(e,t)=>e===`omok`?pn(t===0?`black`:`white`):Mr(t===0?`w`:`b`),Wr=(e,t)=>e===`chess`?t.reason??``:``,Gr=(e,t)=>e===`chess`&&!t.result&&te(t),Kr={p:1,n:3,b:3,r:5,q:9,k:0};function qr(e,t,n){if(e!==`chess`)return{};let r=pe(t),i=n===0?r.b:r.w,a=n===0?r.w:r.b,o=e=>e.reduce((e,t)=>e+Kr[t],0),s=o(i)-o(a);return{took:i.map(e=>Nr(n===0?`b`:`w`,e)),lead:s>0?s:void 0}}function Jr({kind:e,game:t,playable:n,me:r,onMove:i,flat:a,anySide:o=!1}){return e===`omok`?(0,B.jsx)(Yn,{game:t,playable:n,onPlace:i,flat:a}):(0,B.jsx)(Rr,{game:t,playable:n,me:o?t.turn:r===0?`w`:`b`,onMove:i,flat:a,flip:!o&&r===1})}function Yr(){let[e,t]=(0,l.useState)(Ct);return[e,()=>t(e=>(wt(!e),!e))]}function Xr(e,t=!1){let[n,r]=(0,l.useState)(!0),i=(0,l.useRef)(e);return(0,l.useEffect)(()=>{if(i.current===e)return;if(i.current=e,t)return r(!0);r(!1);let n=setTimeout(()=>r(!0),1600);return()=>clearTimeout(n)},[e,t]),[n,r]}var Zr={easy:`쉬움`,normal:`보통`,hard:`어려움`};function Qr({kind:e,level:t,resume:n,onExit:r}){let i=F[e],[a,o]=(0,l.useState)(()=>n?.game??i.init()),[s,c]=(0,l.useState)(n?.me??0),[u,d]=Yr(),f=i.winner(a),[p,m]=Xr(`${f}`),h=f===null&&i.toMove(a)!==s;(0,l.useEffect)(()=>Ot({kind:e,level:t,me:s,game:a}),[e,t,s,a]),(0,l.useEffect)(()=>{if(!h)return;let n=!0,r=performance.now(),s=e===`omok`?380+Math.random()*320:300;return an(e,a,t).then(e=>{let t=setTimeout(()=>{n&&(o(t=>t===a?i.play(t,e)??t:t),xn())},Math.max(0,s-(performance.now()-r)));n||clearTimeout(t)}),()=>{n=!1}},[h,a,t,e,i]);let g=()=>{c(e=>1-e),o(i.init())},_=()=>o(e=>{let t=i.toMove(e)===s||i.winner(e)===s?2:1;return we(i,e,Math.min(t,e.moves.length-s))}),v=a.moves.filter((e,t)=>t%2===s).length,y=1-s,b=f===null?null:{title:f===`draw`?`무승부`:f===s?`이겼어요`:`졌어요`,sub:Wr(e,a)};return(0,B.jsx)(ti,{kind:e,mode:`컴퓨터 · ${Zr[t]}`,onExit:r,players:[{icon:Ur(e,s),name:`나 (${i.sides[s]})`,active:f===null&&!h},{icon:Ur(e,y),name:`컴퓨터 (${i.sides[y]})`,active:h}],status:f===null?h?`컴퓨터가 생각하는 중…`:`내 차례 (${i.sides[s]})${Gr(e,a)?` · 체크!`:``}`:`판이 끝났어요`,board:(0,B.jsx)(Jr,{kind:e,game:a,playable:f===null&&!h,me:s,onMove:e=>o(t=>i.toMove(t)===s?i.play(t,e)??t:t),flat:u}),actions:()=>(0,B.jsxs)(B.Fragment,{children:[(0,B.jsx)(z,{disabled:!v,onClick:_,children:`무르기`}),(0,B.jsx)(z,{disabled:!a.moves.length,onClick:g,children:`새 판`}),(0,B.jsx)(z,{onClick:d,children:u?`3D 보기`:`평면 보기`})]}),result:b&&p?{...b,actions:(0,B.jsxs)(B.Fragment,{children:[(0,B.jsx)(z,{$tone:`ice`,onClick:g,children:`한 판 더`}),(0,B.jsx)(z,{onClick:()=>m(!1),children:`판 보기`})]})}:null})}function $r({kind:e,onExit:t}){let n=F[e],[r,i]=(0,l.useState)(()=>Tt(e)??n.init());(0,l.useEffect)(()=>Et(e,r),[e,r]);let[a,o]=Yr(),s=n.winner(r),[c,u]=Xr(`${s}`),d=n.toMove(r),f=s===null?null:{title:s===`draw`?`무승부`:`${n.sides[s]} 승리`,sub:Wr(e,r)};return(0,B.jsx)(ti,{kind:e,mode:`한 화면 2인`,onExit:t,players:[0,1].map(t=>({icon:Ur(e,t),name:n.sides[t],active:s===null&&d===t,...qr(e,r,t)})),status:s===null?`${n.sides[d]} 차례${Gr(e,r)?` · 체크!`:``}`:`판이 끝났어요`,board:(0,B.jsx)(Jr,{kind:e,game:r,playable:s===null,me:e===`chess`?0:d,onMove:e=>i(t=>n.play(t,e)??t),flat:a,anySide:!0}),actions:()=>(0,B.jsxs)(B.Fragment,{children:[(0,B.jsx)(z,{disabled:!r.moves.length,onClick:()=>i(e=>we(n,e,1)),children:`무르기`}),(0,B.jsx)(z,{disabled:!r.moves.length,onClick:()=>i(n.init()),children:`새 판`}),(0,B.jsx)(z,{onClick:o,children:a?`3D 보기`:`평면 보기`})]}),result:f&&c?{...f,actions:(0,B.jsxs)(B.Fragment,{children:[(0,B.jsx)(z,{$tone:`ice`,onClick:()=>i(n.init()),children:`한 판 더`}),(0,B.jsx)(z,{onClick:()=>u(!1),children:`판 보기`})]})}:null})}function ei({link:e,role:t,kind:n,name:r,resume:i,onExit:a,onReconnect:o}){let s=(0,l.useRef)(i??Qe(t,t===`host`?n:null)),[,c]=(0,l.useReducer)(e=>e+1,0),u=(0,l.useCallback)(t=>{let n=t(s.current);s.current=n.s,n.send.forEach(t=>e.send(t)),c()},[e]),d=s.current,[f,p]=(0,l.useState)(e.state),[m,h]=Yr();(0,l.useEffect)(()=>(e.onState=p,e.listen(e=>u(t=>ut(t,e))),e.send(lt(r)),()=>{e.listen(null),e.onState=()=>{}}),[e,r,u]);let g=tt(d),_=d.game?.moves.length??0,v=(0,l.useRef)(_);(0,l.useEffect)(()=>{g&&_>v.current&&xn(),v.current=_},[g,_]),(0,l.useEffect)(()=>At(d),[d.game,d.round,d.resigned,d.started,d.peerName,d]);let y=H(d),[b,x]=Xr(`${y}|${d.round}`,!!d.resigned);(0,l.useEffect)(()=>{if(!d.notice)return;let e=setTimeout(()=>u(e=>dt(e,{t:`dismiss`})),2600);return()=>clearTimeout(e)},[d.notice,u]);let[S,C]=(0,l.useState)(null);(0,l.useEffect)(()=>{if(!d.emote)return;C(d.emote);let e=setTimeout(()=>C(null),2200);return()=>clearTimeout(e)},[d.emote]);let w=V(d),T=1-w,E=d.peerName||`상대`,D=f===`closed`||f===`failed`,O=f===`unstable`,k=e=>u(t=>dt(t,e)),A=d.game,j=d.kind?F[d.kind]:null,M=d.kind??`omok`,N=A&&j?j.winner(A):null,P=A&&j?j.toMove(A):0,ee=d.resigned?d.resigned===`me`?{title:`기권했어요`,sub:``}:{title:`이겼어요`,sub:`상대 기권`}:N===null||!A?null:N===`draw`?{title:`무승부`,sub:Wr(M,A)}:{title:N===w?`이겼어요`:`졌어요`,sub:Wr(M,A)},te=D?`연결이 끊겼어요`:O?`연결이 불안정해요… (다시 이어지면 계속)`:d.mismatch?`판본이 달라요. 새로 고침해 주세요`:!d.started||!A||!j?`상대를 기다리는 중…`:y?`판이 끝났어요`:tt(d)?`내 차례 (${j.sides[w]})${Gr(M,A)?` · 체크!`:``}`:`${E} 차례`,ne=d.ask?.by===`me`,re=d.ask?.by===`peer`?(0,B.jsxs)(ci,{role:`alertdialog`,"aria-label":`상대의 요청`,children:[(0,B.jsxs)(`span`,{children:[E,`이(가) `,d.ask.what===`undo`?`무르기를`:`새 판을`,` 청했어요`]}),(0,B.jsx)(z,{$tone:`ice`,onClick:()=>k({t:`reply`,ok:!0}),children:`받기`}),(0,B.jsx)(z,{onClick:()=>k({t:`reply`,ok:!1}),children:`거절`})]}):null,ie=j?.sides??[`?`,`?`];return(0,B.jsx)(ti,{kind:M,mode:t===`host`?`온라인 · 방장`:`온라인`,onExit:a,online:D?`off`:`on`,players:[{icon:Ur(M,w),name:`나 (${ie[w]})`,active:d.started&&!y&&P===w},{icon:Ur(M,T),name:`${E} (${ie[T]})`,active:d.started&&!y&&P!==w,emote:S?.by===`peer`?S.id:void 0,...A?qr(M,A,T):{}}],myEmote:S?.by===`me`?S.id:void 0,status:te,notice:d.notice,prompt:D?(0,B.jsxs)(ci,{role:`alert`,children:[(0,B.jsx)(`span`,{children:d.started?`판은 저장돼 있어요. 새 코드로 다시 연결하면 이어서 둬요`:`연결이 끊겼어요`}),d.started&&(0,B.jsx)(z,{$tone:`ice`,onClick:()=>o(d),children:`다시 연결`})]}):re,board:A&&d.kind?(0,B.jsx)(Jr,{kind:d.kind,game:A,playable:nt(d)&&!D&&!O,me:w,onMove:e=>k({t:`place`,i:e}),flat:m}):null,actions:e=>(0,B.jsxs)(B.Fragment,{children:[(0,B.jsx)(z,{disabled:D||y||!!d.ask||!A?.moves.length,onClick:()=>k({t:`ask`,what:`undo`}),children:ne&&d.ask?.what===`undo`?`무르기 청함…`:`무르기`}),(0,B.jsx)(z,{disabled:D||!!d.ask||!d.started,onClick:()=>k({t:`ask`,what:`rematch`}),children:ne&&d.ask?.what===`rematch`?`새 판 청함…`:`새 판`}),(0,B.jsx)(z,{onClick:h,children:m?`3D 보기`:`평면 보기`}),(0,B.jsx)(z,{$tone:`red`,disabled:D||y||!d.started,onClick:async()=>await e(`기권할까요?`,`기권`,!0)&&k({t:`resign`}),children:`기권`})]}),emotes:!D&&d.started?(0,B.jsx)(`div`,{className:`emotes`,"aria-label":`감정 표현`,children:Te.map(e=>(0,B.jsx)(`button`,{onClick:()=>k({t:`emote`,id:e}),children:e},e))}):null,result:ee&&b&&!D?{...ee,actions:(0,B.jsxs)(B.Fragment,{children:[(0,B.jsx)(z,{$tone:`ice`,disabled:D||!!d.ask,onClick:()=>k({t:`ask`,what:`rematch`}),children:ne?`새 판 청함…`:`한 판 더 (순서 바꿔서)`}),(0,B.jsx)(z,{onClick:()=>x(!1),children:`판 보기`})]}),prompt:re}:null})}function ti({kind:e,mode:t,onExit:n,online:r,players:i,myEmote:a,status:o,notice:s,prompt:c,board:l,actions:u,emotes:d,result:f}){let[p,m]=Vr();return(0,B.jsxs)(ii,{children:[(0,B.jsxs)(`section`,{className:`side`,children:[(0,B.jsxs)(ai,{children:[(0,B.jsx)(z,{onClick:async()=>{(r!==`on`||await m(`대전에서 나갈까요? 연결이 끊겨요`,`나가기`,!0))&&n()},"aria-label":`나가기`,children:`←`}),(0,B.jsxs)(`div`,{className:`title`,children:[(0,B.jsx)(`b`,{children:F[e].name}),(0,B.jsxs)(`small`,{children:[r&&(0,B.jsx)(`i`,{className:`dot`,"data-on":r===`on`}),t]})]})]}),(0,B.jsx)(oi,{children:i.map((e,t)=>(0,B.jsxs)(`div`,{className:`p`,"data-active":e.active,children:[(0,B.jsx)(`img`,{className:`chip`,src:e.icon,alt:``}),(0,B.jsxs)(`div`,{className:`who`,children:[(0,B.jsx)(`span`,{children:e.name}),(e.took?.length||e.lead)&&(0,B.jsxs)(`span`,{className:`took`,"aria-label":`잡은 기물 ${e.took?.length??0}개`,children:[e.took?.map((e,t)=>(0,B.jsx)(`img`,{src:e,alt:``},t)),!!e.lead&&(0,B.jsxs)(`b`,{children:[`+`,e.lead]})]})]}),(t===0?a:e.emote)&&(0,B.jsx)(`em`,{children:t===0?a:e.emote},t===0?a:e.emote)]},t))}),(0,B.jsx)(`p`,{className:`status`,role:`status`,children:o}),s&&(0,B.jsx)(`p`,{className:`notice`,children:s}),!f&&c]}),(0,B.jsx)(`section`,{className:`stage`,children:l}),(0,B.jsxs)(`section`,{className:`bar`,children:[(0,B.jsx)(si,{children:u(m)}),d]}),f&&(0,B.jsx)(li,{role:`dialog`,"aria-label":f.title,children:(0,B.jsxs)(`div`,{className:`card`,children:[(0,B.jsx)(`h2`,{children:f.title}),f.sub&&(0,B.jsx)(`p`,{children:f.sub}),f.prompt,(0,B.jsx)(`div`,{className:`row`,children:f.actions})]})}),p]})}var ni=r`
  0% { opacity: 0; transform: translate(-50%, 0.3em) scale(0.9); }
  15%, 85% { opacity: 1; transform: translate(-50%, 0) scale(1); }
  100% { opacity: 0; transform: translate(-50%, -0.3em); }
`,ri=r`
  from { opacity: 0; transform: translateY(0.6em); }
  to { opacity: 1; transform: none; }
`,ii=t.main`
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
  ${Ie} {
    .bar {
      position: sticky;
      bottom: 0;
      z-index: 5;
      padding-top: 0.5em;
      background: ${L.bg};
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
    color: ${L.ice};
  }
  .notice {
    margin: 0;
    padding: 0.4em 0.8em;
    font-size: 0.85em;
    color: ${L.sub};
    background: ${L.panelDeep};
  }
  .emotes {
    display: flex;
    flex-wrap: wrap;
    justify-content: center;
    gap: 0.35em;
    button {
      padding: 0.35em 0.75em;
      border: 0;
      font-size: 0.8em;
      cursor: pointer;
      color: ${L.sub};
      background: ${L.panelDeep};
      ${R(L.line)}
      &:hover {
        color: ${L.text};
      }
    }
  }
`,ai=t.header`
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
      color: ${L.sub};
    }
  }
  .dot {
    width: 0.5em;
    height: 0.5em;
    border-radius: 50%;
    background: ${L.red};
  }
  .dot[data-on='true'] {
    background: #5fd39a;
  }
`,oi=t.div`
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
    ${Re}
    color: ${L.sub};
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
      color: ${L.ice};
    }
  }
  .p[data-active='true'] {
    color: ${L.text};
    background: #15305a;
    ${R(L.accent)}
  }
  .chip {
    flex-shrink: 0;
    width: auto;
    height: 22px;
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
    color: ${L.ink};
    background: ${L.ice};
    animation: ${ni} 2.2s ease forwards;
    pointer-events: none;
  }
`,si=t.div`
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 0.5em;

  ${Ie} {
    width: 100%;
    > * {
      flex: 1;
      padding: 0 0.6em;
    }
  }
`,ci=t.div`
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: center;
  gap: 0.5em;
  padding: 0.5em 0.6em 0.5em 1em;
  background: ${L.panel};
  ${R(L.accent)}
  span {
    font-size: 0.9em;
  }
`,li=t.div`
  position: fixed;
  inset: 0;
  z-index: 40;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 1em;
  background: rgba(6, 11, 22, 0.55);

  .card {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 0.6em;
    min-width: min(20rem, 100%);
    padding: 1.6em 1.4em 1.3em;
    text-align: center;
    background: ${L.panel};
    ${R(L.lineStrong,`#040a16`)}
    animation: ${ri} 0.3s ease-out;
  }
  h2 {
    margin: 0;
    font-size: 2em;
    font-weight: 400;
    color: ${L.ice};
  }
  p {
    margin: 0 0 0.5em;
    color: ${L.sub};
  }
  .row {
    display: flex;
    flex-wrap: wrap;
    justify-content: center;
    gap: 0.5em;
  }
`;function ui(){let e=Ke();if(e)return{t:`connect`,role:`guest`,kind:null,code:e};let t=jt();if(t?.t===`local`)return{t:`local`,kind:t.kind};if(t?.t===`ai`){let e=Dt();if(e)return{t:`ai`,kind:e.kind,level:e.level,resume:e}}return{t:`home`}}function di(){let[e,t]=(0,l.useState)(ui);(0,l.useEffect)(()=>{Ke()&&history.replaceState(null,``,location.pathname+location.search)},[]);let[n,r]=(0,l.useState)(_t),[i,a]=(0,l.useState)(yt),[o,s]=(0,l.useState)(xt);(0,l.useEffect)(()=>{Mt(e.t===`local`?{t:`local`,kind:e.kind}:e.t===`ai`?{t:`ai`}:null)},[e]);let c=(0,l.useCallback)(()=>{location.hash&&history.replaceState(null,``,location.pathname+location.search),t(e=>(e.t===`online`&&e.link.close(),{t:`home`}))},[]),u=(0,l.useCallback)((e,n,r)=>i=>t({t:`online`,role:e,kind:n,link:i,resume:r}),[]),d=(0,l.useCallback)(e=>{t(t=>(t.t===`online`&&t.link.close(),{t:`connect`,role:e.role,kind:e.kind,resume:e}))},[]);return(0,B.jsxs)(B.Fragment,{children:[(0,B.jsx)(Le,{}),e.t===`home`&&(0,B.jsx)(Ft,{name:n,onName:e=>{r(e),vt(e)},level:i,onLevel:e=>{a(e),bt(e)},kind:o,onKind:e=>{s(e),St(e)},onPick:e=>{e===`ai`?(Ot(null),t({t:`ai`,kind:o,level:i})):e===`local`?t({t:`local`,kind:o}):(At(null),t({t:`connect`,role:e,kind:e===`host`?o:null}))},onResume:e=>t(e.t===`ai`?{t:`ai`,kind:e.save.kind,level:e.save.level,resume:e.save}:{t:`connect`,role:e.session.role,kind:e.session.kind,resume:e.session})}),e.t===`local`&&(0,B.jsx)($r,{kind:e.kind,onExit:c},e.kind),e.t===`ai`&&(0,B.jsx)(Qr,{kind:e.kind,level:e.level,resume:e.resume,onExit:c}),e.t===`connect`&&(0,B.jsx)(qe,{role:e.role,initial:e.code,resuming:!!e.resume,onReady:u(e.role,e.kind,e.resume),onBack:c}),e.t===`online`&&(0,B.jsx)(ei,{link:e.link,role:e.role,kind:e.kind,name:n.trim(),resume:e.resume,onExit:c,onReconnect:d})]})}(0,u.createRoot)(document.getElementById(`root`)).render((0,B.jsx)(l.StrictMode,{children:(0,B.jsx)(di,{})}));