import{r as e}from"./rolldown-runtime-BLXQ4ufn.js";import{i as t,s as n,t as r}from"./vendor-CM7FbQQI.js";import{O as i,Q as a,V as o,X as s,Z as c,i as l,nt as u,ot as d,st as f,tt as p}from"./pixel-DKOtwIvA.js";import{i as m,n as h,t as ee}from"./index-Ctggl67B.js";import{s as g}from"./boardKit-BvsUgi5L.js";var _=e(n(),1),v=22,y=[`I`,`O`,`T`,`S`,`Z`,`J`,`L`],b={I:{size:4,cells:[[0,1],[1,1],[2,1],[3,1]]},O:{size:2,cells:[[0,0],[1,0],[0,1],[1,1]]},T:{size:3,cells:[[1,0],[0,1],[1,1],[2,1]]},S:{size:3,cells:[[1,0],[2,0],[0,1],[1,1]]},Z:{size:3,cells:[[0,0],[1,0],[1,1],[2,1]]},J:{size:3,cells:[[0,0],[0,1],[1,1],[2,1]]},L:{size:3,cells:[[2,0],[0,1],[1,1],[2,1]]}};function x(e,t){let{size:n,cells:r}=b[e];return r.map(([e,r])=>{let i=e,a=r;for(let e=0;e<(t%4+4)%4;e++)[i,a]=[n-1-a,i];return[i,a]})}var S={"01":[[0,0],[-1,0],[-1,1],[0,-2],[-1,-2]],10:[[0,0],[1,0],[1,-1],[0,2],[1,2]],12:[[0,0],[1,0],[1,-1],[0,2],[1,2]],21:[[0,0],[-1,0],[-1,1],[0,-2],[-1,-2]],23:[[0,0],[1,0],[1,1],[0,-2],[1,-2]],32:[[0,0],[-1,0],[-1,-1],[0,2],[-1,2]],30:[[0,0],[-1,0],[-1,-1],[0,2],[-1,2]],"03":[[0,0],[1,0],[1,1],[0,-2],[1,-2]]},te={"01":[[0,0],[-2,0],[1,0],[-2,-1],[1,2]],10:[[0,0],[2,0],[-1,0],[2,1],[-1,-2]],12:[[0,0],[-1,0],[2,0],[-1,2],[2,-1]],21:[[0,0],[1,0],[-2,0],[1,-2],[-2,1]],23:[[0,0],[2,0],[-1,0],[2,1],[-1,-2]],32:[[0,0],[-2,0],[1,0],[-2,-1],[1,2]],30:[[0,0],[1,0],[-2,0],[1,-2],[-2,1]],"03":[[0,0],[-1,0],[2,0],[-1,2],[2,-1]]};function C(e){let t=e+0x6d2b79f5|0;return t=Math.imul(t^t>>>15,t|1),t^=t+Math.imul(t^t>>>7,t|61),[((t^t>>>14)>>>0)/4294967296,e+0x6d2b79f5|0]}function w(e,t,n){let r=e.slice(),i=t;for(;r.length<n;){let e=y.slice();for(let t=e.length-1;t>0;t--){let[n,r]=C(i);i=r;let a=Math.floor(n*(t+1));[e[t],e[a]]=[e[a],e[t]]}r.push(...e)}return[r,i]}var T=e=>({kind:e,x:e===`O`?4:3,y:e===`I`?0:1,rot:0});function E(e,t){for(let[n,r]of x(t.kind,t.rot)){let i=t.x+n,a=t.y+r;if(i<0||i>=10||a>=v||a>=0&&e[a*10+i])return!1}return!0}function ne(e=Math.floor(Math.random()*2**31)){let[t,n]=w([],e,14);return{board:Array(220).fill(null),piece:T(t[0]),hold:null,held:!1,next:t.slice(1,4),score:0,lines:0,level:1,combo:-1,over:!1,fall:0,lock:0,resets:0,bag:t.slice(4),seed:n,cleared:null,placed:0}}function D(e){let t=Math.min(20,e)-1;return Math.max(1e3*(.8-t*.007)**t,8)}var re=500,O=15,k=e=>!E(e.board,{...e.piece,y:e.piece.y+1});function A(e,t){let n={...e,piece:t};return k(n)&&e.resets<O?{...n,lock:0,resets:e.resets+1}:n}function j(e,t){if(e.over)return e;let n={...e.piece,x:e.piece.x+t};return E(e.board,n)?A(e,n):e}function ie(e,t){if(e.over||e.piece.kind===`O`)return e;let n=e.piece.rot,r=(n+t+4)%4,i=e.piece.kind===`I`?te:S;for(let[t,a]of i[`${n}${r}`]){let n={...e.piece,rot:r,x:e.piece.x+t,y:e.piece.y-a};if(E(e.board,n))return A(e,n)}return e}function M(e){let t=e.piece.y;for(;E(e.board,{...e.piece,y:t+1});)t++;return t}function N(e,t=0){let n=e.board.slice(),r=x(e.piece.kind,e.piece.rot).map(([,t])=>e.piece.y+t);for(let[t,r]of x(e.piece.kind,e.piece.rot)){let i=e.piece.y+r;i>=0&&(n[i*10+e.piece.x+t]=e.piece.kind)}let i=[];for(let e=0;e<v;e++)n.slice(e*10,e*10+10).every(Boolean)&&i.push(e);let a=n;if(i.length){let e=[];for(let t=0;t<v;t++)i.includes(t)||e.push(...n.slice(t*10,t*10+10));a=[...Array(i.length*10).fill(null),...e]}let o=i.length,s=o?e.combo+1:-1,c=[0,100,300,500,800][o]*e.level+(o&&s>0?50*s*e.level:0)+t,l=e.lines+o,u=1+Math.floor(l/10),[d,f]=w(e.bag,e.seed,4),p=T(e.next[0]),m=[...e.next.slice(1),d[0]],h={...e,board:a,piece:p,held:!1,next:m,bag:d.slice(1),seed:f,score:e.score+c,lines:l,level:u,combo:s,fall:0,lock:0,resets:0,placed:e.placed+1,cleared:o?{rows:i.map(e=>e-2),at:e.placed+1}:e.cleared};return r.some(e=>e<0)||o===0&&r.every(e=>e<2)||!E(a,p)?{...h,over:!0}:h}function ae(e){if(e.over)return e;let t=M(e),n=t-e.piece.y;return N({...e,piece:{...e.piece,y:t}},n*2)}function oe(e){if(e.over)return e;let t={...e.piece,y:e.piece.y+1};return E(e.board,t)?{...e,piece:t,score:e.score+1,fall:0}:e}function se(e){if(e.over||e.held)return e;if(e.hold){let t=T(e.hold);return E(e.board,t)?{...e,hold:e.piece.kind,piece:t,held:!0,fall:0,lock:0,resets:0}:{...e,over:!0}}let[t,n]=w(e.bag,e.seed,4),r=T(e.next[0]);return E(e.board,r)?{...e,hold:e.piece.kind,piece:r,next:[...e.next.slice(1),t[0]],bag:t.slice(1),seed:n,held:!0,fall:0,lock:0,resets:0}:{...e,over:!0}}function ce(e,t,n=!1){if(e.over)return e;let r=e,i=n?Math.min(D(r.level),50):D(r.level),a=r.fall+t;for(;a>=i&&!r.over;){if(k(r)){a=0;break}r={...r,piece:{...r.piece,y:r.piece.y+1},score:r.score+ +!!n},a-=i}if(r={...r,fall:a},k(r)){let e=r.lock+t;return e>=re?N(r):{...r,lock:e}}return{...r,lock:0}}var P=r(),F=10,I=3,L=3,R=3,z=6,B=10*F,V=20*F,H=B+I+6,U=V+I+6,le=170,ue=45,de=e=>[e.bx+L,e.by+L+I],W=52,G=7,fe={w:59+H+G+W,h:R+U+z,bx:59,by:R,hold:{x:0,y:R,w:W,h:46},next:{x:59+H+G,y:R,w:W,h:118},holdAt:[W/2,31,8,2],nextAt:[0,1,2].map(e=>[59+H+G+W/2,31+e*32,e===0?8:7,2])},K=28,pe={w:H,h:40+U+z,bx:0,by:40,hold:{x:0,y:R,w:33,h:K},next:{x:38,y:R,w:H-38,h:K},holdAt:[16,21,5,1],nextAt:[[53,21,5,1],[76,21,4,1],[96,21,4,1]]};function q(e,t,n){let r=(e,t)=>parseInt(e.slice(1+t*2,3+t*2),16);return`#${[0,1,2].map(i=>Math.round(r(e,i)*(1-n)+r(t,i)*n).toString(16).padStart(2,`0`)).join(``)}`}var J={I:`#4cc8f0`,O:`#f0d25a`,T:`#a77cf0`,S:`#4cd89c`,Z:`#f07088`,J:`#5a86f0`,L:`#f0965a`},Y=Object.fromEntries(Object.keys(J).map(e=>{let t=q(J[e],`#bfe8ff`,.22);return[e,[q(t,`#ffffff`,.75),q(t,`#ffffff`,.45),q(t,`#ffffff`,.25),t,q(t,`#0b2a5a`,.3),q(t,`#0b2a5a`,.48),q(t,`#06142c`,.65)]]})),X=new Map;function me(e,t,n,r){let i=`${e}${t}.${n}.${r}`,a=X.get(i);if(a)return a;a=document.createElement(`canvas`),a.width=t+n,a.height=t+n;let o=a.getContext(`2d`),[s,c,l,u,d,f,p]=Y[e],m=(e,t,n)=>{o.fillStyle=n,o.fillRect(e,t,1,1)};for(let e=1;e<=n;e++)for(let r=0;r<t;r++)m(r+e,n-e,e===n?s:r===0?l:c);for(let e=1;e<=n;e++)for(let r=0;r<t;r++)m(t-1+e,n+r-e+1,e===n?p:r%4==1?d:f);for(let e=0;e<t;e++)for(let r=0;r<t;r++){let i=(r+e)/(2*t-2),a=i<.3?l:i<.7?u:d;r===0||e===0?a=s:(r===t-1||e===t-1)&&(a=p),m(r,n+e,a)}if(t>=7){for(let e=1;e<=4;e++)m(e,n+5-e,`rgba(255, 255, 255, 0.9)`);for(let e=1;e<=6;e++)m(e,n+7-e,`rgba(255, 255, 255, 0.28)`);m(t-3,n+t-3,c),m(t-4,n+t-2,l);let e=`rgba(235, 250, 255, 0.75)`;r===1?(m(t-4,n+3,e),m(t-3,n+5,e)):r===2?m(4,n+t-4,e):r===3&&(o.fillStyle=p,o.globalAlpha=.5,o.fillRect(t-5,n+3,1,1),o.fillRect(t-4,n+4,1,1),o.fillRect(t-4,n+5,1,1),o.globalAlpha=1)}else m(1,n+1,`#ffffff`);return X.set(i,a),a}function Z(e,t,n,r,i=F,a=I,o=0,s=1){e.globalAlpha=s,e.drawImage(me(r,i,a,o),t,n-a),e.globalAlpha=1}function Q(e,t,[n,r,i,a],o=1){let s=x(t,0),c=s.map(e=>e[0]),l=s.map(e=>e[1]),u=Math.min(...c),d=Math.min(...l),f=(Math.max(...c)-u+1)*i+a,p=(Math.max(...l)-d+1)*i+a,m=[...s].sort((e,t)=>t[1]-e[1]||e[0]-t[0]);for(let[s,c]of m)Z(e,Math.round(n-f/2+(s-u)*i),Math.round(r-p/2+a+(c-d)*i),t,i,a,(s*3+c)%4,o)}var $={H:`101101111101101`,O:`111101101101111`,L:`100100100100111`,D:`110101101101110`,N:`110101101101101`,E:`111100110100111`,X:`101101010101101`,T:`111010010010010`};function he(e,t,n,r){e.fillStyle=`#c4ebff`,[...t].forEach((t,i)=>{let a=$[t];for(let t=0;t<15;t++)a[t]===`1`&&e.fillRect(n+i*4+t%3,r+Math.floor(t/3),1,1)})}var ge=Array.from({length:70},(e,t)=>[(t*37+11)%(10*F),(t*53+7)%(20*F),t%3]);function _e(){let[e,t]=(0,_.useState)(()=>typeof matchMedia<`u`&&matchMedia(`(max-width: 640px)`).matches);return(0,_.useEffect)(()=>{let e=matchMedia(u),n=()=>t(e.matches);return e.addEventListener(`change`,n),()=>e.removeEventListener(`change`,n)},[]),e}function ve({onExit:e}){let t=_e(),n=t?pe:fe,r=(0,_.useRef)(n);r.current=n;let a=(0,_.useRef)(null),u=(0,_.useRef)(null),d=g(n.w,n.h,a,!0),p=(0,_.useRef)(ne()),[,v]=(0,_.useState)(0),[y,b]=(0,_.useState)(!1),[S,te]=(0,_.useState)(i),C=(0,_.useRef)(S),[w,T]=(0,_.useState)(!1),[E,D]=(0,_.useState)(!1),[re,O,k]=s(),[A,N]=m(),I=(0,_.useRef)({}),L=(0,_.useRef)({flash:null,shake:0,trail:null,shards:[],last:0}),R=(0,_.useRef)(!1);R.current=y||w||E;let z=(0,_.useCallback)(e=>{let t=p.current;if(t.over)return;let n=e(t);if(n!==t){if(p.current=n,n.cleared&&n.cleared!==t.cleared){let e=performance.now();L.current.flash={rows:n.cleared.rows,t0:e};let[i,a]=de(r.current);for(let e of n.cleared.rows)for(let n=0;n<10;n++){let r=t.board[(e+2)*10+n]??t.piece.kind;for(let t=0;t<2;t++)L.current.shards.push({x:i+n*F+2+t*5,y:a+e*F+3+t*3,vx:(n-5+Math.random()-.5)*9,vy:-40-Math.random()*70,c:Y[r][t?1:3],s:t?2:3})}let o=n.cleared.rows.length;l(o===4?40:15),o===4?O(f(`테트리스!`,`Tetris!`),!0):n.combo>0&&O(f(`연속 ${n.combo+1}`,`Combo ${n.combo+1}`))}n.level>t.level&&O(f(`레벨 ${n.level}`,`Level ${n.level}`)),(n.score!==t.score||n.hold!==t.hold||n.next!==t.next||n.over!==t.over)&&v(e=>e+1),n.over&&n.score>i()&&(o(n.score),te(n.score))}},[O]),B=()=>{p.current=ne(),C.current=i(),I.current={},L.current.flash=null,L.current.trail=null,L.current.shards=[],k(),b(!1),v(e=>e+1)};(0,_.useEffect)(()=>{let e=()=>{document.visibilityState===`hidden`&&(I.current={},b(!0))},t=()=>I.current={};return addEventListener(`blur`,t),document.addEventListener(`visibilitychange`,e),()=>{removeEventListener(`blur`,t),document.removeEventListener(`visibilitychange`,e)}},[]),(0,_.useEffect)(()=>{let e=u.current;if(!e)return;let t=e.getContext(`2d`);t.imageSmoothingEnabled=!1;let n=0,i=performance.now(),a=e=>{n=requestAnimationFrame(a);let o=Math.min(50,e-i);if(i=e,!R.current&&!p.current.over){for(let[t,n]of[[`left`,-1],[`right`,1]]){let r=I.current[t];r&&e>=r.next&&(z(e=>j(e,n)),r.next=e+ue)}z(e=>ce(e,o,!!I.current.down))}be(t,r.current,p.current,e,L.current)};return n=requestAnimationFrame(a),()=>cancelAnimationFrame(n)},[z,n]);let V=(0,_.useCallback)(e=>{if(R.current||p.current.over)return;let t=performance.now();if(e===`left`||e===`right`){if(I.current[e])return;z(t=>j(t,e===`left`?-1:1)),I.current[e]={next:t+le}}else if(e===`down`){if(I.current.down)return;z(oe),I.current.down={next:t}}else if(e===`drop`){let e=p.current,n=x(e.piece.kind,e.piece.rot);L.current.trail={cols:[...new Set(n.map(([t])=>e.piece.x+t))],y0:e.piece.y+Math.min(...n.map(([,e])=>e))-2,y1:M(e)+Math.max(...n.map(([,e])=>e))-2,k:e.piece.kind,t0:t},z(ae),L.current.shake=t}else e===`cw`?z(e=>ie(e,1)):e===`ccw`?z(e=>ie(e,-1)):e===`hold`&&z(se)},[z]),H=e=>{delete I.current[e]};(0,_.useEffect)(()=>{let e=e=>({ArrowLeft:`left`,ArrowRight:`right`,ArrowDown:`down`,ArrowUp:`cw`,x:`cw`,X:`cw`,z:`ccw`,Z:`ccw`," ":`drop`,c:`hold`,C:`hold`,Shift:`hold`})[e.key],t=t=>{if(t.target?.closest?.(`input, textarea, select, [contenteditable]`)||t.metaKey||t.ctrlKey||t.altKey||document.querySelector(`[role="dialog"]:not([data-pause]), [role="alertdialog"]`))return;if(t.key===`p`||t.key===`P`||t.key===`Escape`){p.current.over||(I.current={},b(e=>!e)),t.preventDefault();return}let n=e(t);!n||R.current||p.current.over||(t.preventDefault(),t.repeat&&n!==`down`||V(n))},n=t=>{let n=e(t);n&&H(n)};return addEventListener(`keydown`,t),addEventListener(`keyup`,n),()=>{removeEventListener(`keydown`,t),removeEventListener(`keyup`,n)}},[V]);let U=(0,_.useRef)(null),W=()=>u.current?u.current.getBoundingClientRect().width/r.current.w*F:24,G=e=>{if(e.pointerType===`mouse`||U.current||R.current||p.current.over)return;let t=performance.now();U.current={x:e.clientX,y:e.clientY,t,mx:0,my:0,axis:``,id:e.pointerId,trail:[{y:e.clientY,t}]};try{e.currentTarget.setPointerCapture(e.pointerId)}catch{}},K=e=>{let t=U.current;if(!t||t.id!==e.pointerId||R.current)return;let n=performance.now();for(t.trail.push({y:e.clientY,t:n});t.trail.length>2&&n-t.trail[0].t>100;)t.trail.shift();let r=W(),i=e.clientX-t.x,a=e.clientY-t.y;if(!t.axis){if(Math.max(Math.abs(i),Math.abs(a))<r*.6)return;t.axis=Math.abs(i)>=Math.abs(a)?`x`:`y`}if(t.axis===`x`){let e=Math.trunc((i-t.mx*r)/r);for(let t=0;t<Math.abs(e);t++)z(t=>j(t,Math.sign(e)));t.mx+=e}else{let e=Math.trunc((a-t.my*r)/r);if(e>0){for(let t=0;t<e;t++)z(oe);t.my+=e}}},q=e=>{let t=U.current;if(!t||t.id!==e.pointerId||(U.current=null,R.current))return;let n=performance.now(),i=t.trail[0],a=(e.clientY-i.y)/Math.max(16,n-i.t),o=e.clientY-t.y,s=e.clientX-t.x;if(t.axis===`y`&&a>.7&&o>30)V(`drop`),l(10);else if(t.axis===`y`&&a<-.6&&o<-30)V(`hold`);else if(!t.axis&&n-t.t<350&&Math.hypot(s,o)<14){let t=u.current?.getBoundingClientRect(),{hold:n,w:i}=r.current,a=t?t.width/i:1,o=t?(e.clientX-t.left)/a:-1,s=t?(e.clientY-t.top)/a:-1;o>=n.x&&o<n.x+n.w&&s>=n.y&&s<n.y+n.h?V(`hold`):V(`cw`)}},J=p.current,[X,me]=(0,_.useState)(null),Z=X===J,Q=(0,_.useRef)(null);(0,_.useEffect)(()=>{if(!J.over)return;let e=setTimeout(()=>{me(J),requestAnimationFrame(()=>Q.current?.focus())},900);return()=>clearTimeout(e)},[J]);let $=(0,P.jsxs)(Ce,{children:[(0,P.jsxs)(`span`,{children:[(0,P.jsx)(`small`,{children:f(`점수`,`Score`)}),(0,P.jsx)(`b`,{children:J.score.toLocaleString()})]}),(0,P.jsxs)(`span`,{children:[(0,P.jsx)(`small`,{children:f(`레벨`,`Level`)}),(0,P.jsx)(`b`,{children:J.level})]}),(0,P.jsxs)(`span`,{children:[(0,P.jsx)(`small`,{children:f(`줄`,`Lines`)}),(0,P.jsx)(`b`,{children:J.lines})]}),(0,P.jsxs)(`span`,{className:`best`,children:[(0,P.jsx)(`small`,{children:f(`최고`,`Best`)}),(0,P.jsx)(`b`,{children:Math.max(S,J.over?J.score:0).toLocaleString()})]}),(0,P.jsx)(c,{className:`pause`,onClick:()=>!J.over&&b(!0),"aria-label":f(`일시정지`,`Pause`),children:`❚❚`})]});return(0,P.jsxs)(xe,{children:[(0,P.jsxs)(Se,{children:[(0,P.jsx)(c,{onClick:async()=>{if(J.over||J.placed===0)return e();b(!0),await N(f(`그만할까요? 이번 판은 사라져요`,`Quit? This game will be lost`),f(`나가기`,`Quit`),!0)&&e()},"aria-label":f(`나가기`,`Leave`),children:`←`}),t?$:(0,P.jsxs)(P.Fragment,{children:[(0,P.jsxs)(`div`,{className:`title`,children:[(0,P.jsx)(`b`,{children:f(`테트리스`,`Tetris`)}),(0,P.jsx)(`small`,{children:f(`혼자 하기`,`Solo`)})]}),(0,P.jsx)(c,{className:`rules`,onClick:()=>T(!0),children:f(`규칙`,`Rules`)}),(0,P.jsx)(c,{className:`small`,onClick:()=>D(!0),children:f(`설정`,`Settings`)})]})]}),w&&(0,P.jsx)(h,{kind:`tetris`,onClose:()=>T(!1)}),E&&(0,P.jsx)(ee,{onClose:()=>D(!1)}),!t&&$,(0,P.jsxs)(`div`,{className:`touch`,onPointerDown:G,onPointerMove:K,onPointerUp:q,onPointerCancel:e=>{U.current?.id===e.pointerId&&(U.current=null)},children:[(0,P.jsx)(`div`,{className:`stage`,ref:a,children:(0,P.jsxs)(`div`,{className:`frame`,style:{width:n.w*d,height:n.h*d},children:[(0,P.jsx)(`canvas`,{ref:u,width:n.w,height:n.h,style:{width:n.w*d,height:n.h*d,touchAction:`none`},role:`img`,"aria-label":f(`테트리스 판, 점수 ${J.score}`,`Tetris board, score ${J.score}`)}),re,(y||J.over)&&(0,P.jsxs)(we,{role:`dialog`,"data-pause":!0,"aria-label":J.over?f(`끝`,`Game over`):f(`일시정지`,`Paused`),children:[(0,P.jsx)(`h2`,{children:J.over?f(`끝!`,`Game over`):f(`일시정지`,`Paused`)}),J.over&&(0,P.jsxs)(`p`,{children:[f(`점수`,`Score`),` `,(0,P.jsx)(`b`,{children:J.score.toLocaleString()}),J.score>0&&J.score>C.current&&(0,P.jsx)(`em`,{children:f(` · 최고 기록!`,` · New best!`)})]}),(0,P.jsxs)(`div`,{className:`row`,children:[!J.over&&(0,P.jsx)(c,{$tone:`ice`,onClick:()=>b(!1),autoFocus:!0,children:f(`계속`,`Resume`)}),(0,P.jsx)(c,{ref:Q,$tone:J.over?`ice`:void 0,disabled:J.over&&!Z,onClick:B,children:J.over?f(`다시 하기`,`Play again`):f(`처음부터`,`Restart`)})]}),t&&(0,P.jsxs)(`div`,{className:`row`,children:[(0,P.jsx)(c,{className:`small`,onClick:()=>T(!0),children:f(`규칙`,`Rules`)}),(0,P.jsx)(c,{className:`small`,onClick:()=>D(!0),children:f(`설정`,`Settings`)})]}),t&&!(J.over&&J.score>C.current)&&(0,P.jsxs)(`p`,{children:[f(`최고 점수`,`Best`),` `,(0,P.jsx)(`b`,{children:Math.max(S,J.over?J.score:0).toLocaleString()})]}),t&&!J.over&&(0,P.jsx)(`p`,{className:`tip`,children:f(`판 둘레 어디든 끌면 이동 · 톡 회전 · 아래로 쓸기 떨어뜨리기 · 위로 쓸기 보관`,`Drag anywhere: move · tap: rotate · flick down: drop · flick up: hold`)})]})]})}),(0,P.jsx)(`p`,{className:`keys`,children:t?f(`끌기: 이동 · 톡: 회전 · ↓ 쓸기: 떨어뜨리기 · ↑ 쓸기: 보관`,`Drag: move · tap: rotate · flick ↓: drop · flick ↑: hold`):f(`←→ 이동 · ↓ 천천히 · Space 떨어뜨리기 · ↑·X 회전 · Z 반대 · C 보관 · P 멈춤`,`←→ move · ↓ soft · Space drop · ↑/X rotate · Z back · C hold · P pause`)})]}),A]})}function ye(e,{x:t,y:n,w:r,h:i},a=`#7cbfe8`,o=!0){e.fillStyle=`#0b2440`,e.fillRect(t,n,r,i),e.fillStyle=a,e.fillRect(t+1,n+1,r-2,i-2),e.fillStyle=`#e4f8ff`,e.fillRect(t+1,n+1,r-2,1),e.fillRect(t+1,n+1,1,i-2),e.fillStyle=`#3e6a9a`,e.fillRect(t+2,n+i-2,r-3,1),e.fillRect(t+r-2,n+2,1,i-3),e.fillStyle=`#132a4a`,e.fillRect(t+2,n+2,r-4,i-4);let s=[1,2,2,3,2,2,1,2,3,3,2,1,2];for(let i=1;i<r-1;i++){let a=Math.min(i,r-1-i),o=Math.min(a,s[(i*7+t)%s.length]);o<=0||(e.fillStyle=`#f4fbff`,e.fillRect(t+i,n+1-o,1,o+1),e.fillStyle=`#c4ebff`,e.fillRect(t+i,n+2,1,1))}if(!o)return;let c=[5,3,6,4,5,3,6,4];for(let a=4,o=0;a<r-6;a+=7+(a+t)%4,o++){let r=Math.min(z,c[(o+t)%c.length]);for(let o=0;o<r;o++){let s=Math.max(1,3-Math.floor(o*3/r)),c=t+a+Math.floor((3-s)/2);e.fillStyle=`#7cbfe8`,e.fillRect(c,n+i+o,s,1),e.fillStyle=o===r-1?`#ffffff`:`#d8f4ff`,e.fillRect(c,n+i+o,1,1)}}}function be(e,t,n,r,i){let a=Math.min(50,r-(i.last||r))/1e3;i.last=r,e.clearRect(0,0,t.w,t.h);let o=+(r-i.shake<90);for(let[n,r]of[[t.hold,`HOLD`],[t.next,`NEXT`]])ye(e,n,`#7cbfe8`,t===fe),e.fillStyle=`#0a1a34`,e.fillRect(n.x+3,n.y+3,n.w-6,n.h-6),e.fillStyle=`#16305a`,e.fillRect(n.x+3,n.y+3,n.w-6,1),he(e,r,n.x+5,n.y+5);n.hold&&Q(e,n.hold,t.holdAt,n.held?.35:1),n.next.slice(0,3).forEach((n,r)=>Q(e,n,t.nextAt[r]));let s=20;for(let e=0;e<20&&s===20;e++)for(let t=0;t<10;t++)if(n.board[(e+2)*10+t]){s=e;break}let c=!n.over&&s<5,l=.5+.5*Math.sin(r/140),u=t.bx,d=t.by+o;ye(e,{x:u,y:d,w:H,h:U},c?q(`#7cbfe8`,`#ff5a6a`,l):`#7cbfe8`);let f=(H+U)*2,p=r/25%f,m=e=>{let t=(e%f+f)%f;return t<H?[u+t,d]:t<H+U?[u+H-1,d+t-H]:t<H*2+U?[u+H-1-(t-H-U),d+U-1]:[u,d+U-1-(t-H*2-U)]};e.fillStyle=`#ffffff`;for(let t of[p,p+f/2]){let[n,r]=m(t);e.fillRect(n-1,r,3,1),e.fillRect(n,r-1,1,3)}let[h,ee]=de(t),g=ee+o;e.fillStyle=`#0a1a32`,e.fillRect(h,g-I,B+I,V+I);for(let t=0;t<20;t++)e.fillStyle=q(`#071226`,`#0f2648`,t/19),e.fillRect(h+I,g-I+t*F,B,F);c&&(e.fillStyle=`rgba(255, 80, 100, ${.1+.08*l})`,e.fillRect(h+I,g-I,B,50));for(let t=0;t<I;t++)e.fillStyle=[`#050d1c`,`#07122a`,`#0a1934`][t],e.fillRect(h+t,g-t,1,V);for(let t=1;t<=I;t++)e.fillStyle=[`#2a5486`,`#21466f`,`#1a385c`][t-1],e.fillRect(h+t,g+V-t,B,1);e.fillStyle=`rgba(140, 190, 240, 0.22)`;for(let t=1;t<20;t++)for(let n=1;n<10;n++)e.fillRect(h+I+n*F,g-I+t*F,1,1);for(let[t,n,r]of ge)e.fillStyle=r?`rgba(160, 210, 255, 0.08)`:`rgba(200, 235, 255, 0.14)`,e.fillRect(h+I+t,g-I+n,1,1);e.fillStyle=`rgba(220, 245, 255, 0.22)`;for(let[t,n]of[[h+I,1],[h+I+B-1,-1]])for(let r=0;r<9;r++)e.fillRect(t+n*r,g-I,1,1+Math.max(0,6-r)),r%3==1&&e.fillRect(t+n*r,g-I+7-r,1,1);for(let t=0;t<16;t++){let n=.004+t%3*.003,i=(t*47+r*n)%(V-2),a=(t*29+4*Math.sin(r/900+t))%B,o=Math.round(h+I+(a+B)%B),s=Math.round(g-I+i);e.fillStyle=`rgba(230, 248, 255, ${t%4==0?.4:.22})`,e.fillRect(o,s,1,1),t%4==0&&(e.fillRect(o-1,s,3,1),e.fillRect(o,s-1,1,3))}let _=x(n.piece.kind,n.piece.rot);if(!n.over){let t=i.trail;if(t&&r-t.t0<150){let n=1-(r-t.t0)/150;e.fillStyle=Y[t.k][1];for(let r of t.cols)for(let i=Math.max(0,t.y0);i<=t.y1;i++)e.globalAlpha=n*.4*((i-t.y0+1)/(t.y1-t.y0+1)),e.fillRect(h+r*F+3,g+i*F,4,F);e.globalAlpha=1}let a=M(n);if(a!==n.piece.y)for(let[t,r]of _){let i=a+r-2;if(i<0)continue;let o=h+(n.piece.x+t)*F,s=g+i*F;e.fillStyle=Y[n.piece.kind][3],e.globalAlpha=.14,e.fillRect(o,s,F,F),e.globalAlpha=.75,e.fillStyle=Y[n.piece.kind][1];for(let t=0;t<F;t+=2)e.fillRect(o+t,s,1,1),e.fillRect(o+t+1,s+F-1,1,1),e.fillRect(o,s+t+1,1,1),e.fillRect(o+F-1,s+t,1,1);e.globalAlpha=1}}let v=[];for(let e=0;e<20;e++)for(let t=0;t<10;t++){let r=n.board[(e+2)*10+t];r&&v.push([t,e,r,(t*7+e*3)%4])}n.over||_.forEach(([e,t],r)=>{let i=n.piece.y+t-2;i>=0&&v.push([n.piece.x+e,i,n.piece.kind,r%4])}),v.sort((e,t)=>t[1]-e[1]||e[0]-t[0]);for(let[t,n,r,i]of v)Z(e,h+t*F,g+n*F,r,F,I,i);let y=i.flash;if(y&&r-y.t0<250){let t=(r-y.t0)/250,n=(B+I)/2*(1-t);e.fillStyle=`rgba(255, 255, 255, ${.9*(1-t*.6)})`;for(let t of y.rows)t>=0&&(e.fillRect(h+(B+I)/2-n,g+t*F-I,n*2,13),e.fillRect(h,g+t*F+F/2-1,B+I,2))}if(n.over&&(e.fillStyle=`rgba(180, 220, 255, 0.28)`,e.fillRect(h,g-I,B+I,V+I)),i.shards.length){for(let t of i.shards)t.vy+=260*a,t.x+=t.vx*a,t.y+=t.vy*a,e.fillStyle=t.c,e.fillRect(Math.round(t.x),Math.round(t.y),t.s,t.s),e.fillStyle=`#ffffff`,e.fillRect(Math.round(t.x),Math.round(t.y),1,1);i.shards=i.shards.filter(e=>e.y<t.h+4)}}var xe=t.main`
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0.5em;
  height: 100dvh;
  overflow: hidden;
  padding: max(0.8em, env(safe-area-inset-top)) 0.8em
    max(0.8em, env(safe-area-inset-bottom));
  user-select: none;
  -webkit-user-select: none;
  -webkit-touch-callout: none;
  /* 손가락 조작 자리: 판 + 둘레 빈 곳 전부 */
  .touch {
    flex: 1 1 0;
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 0.5em;
    width: 100%;
    min-height: 0;
    touch-action: none;
  }
  .stage {
    flex: 1 1 0;
    display: flex;
    align-items: center;
    justify-content: center;
    width: 100%;
    min-height: 0;
    overflow: hidden;
  }
  .frame {
    position: relative;
    canvas {
      display: block;
      image-rendering: pixelated;
    }
  }
  .keys {
    margin: 0;
    font-size: 0.78em;
    color: ${a.sub};
    text-align: center;
  }
  ${p} {
    gap: 0.4em;
    padding: max(0.5em, env(safe-area-inset-top)) 0.6em
      max(0.6em, env(safe-area-inset-bottom));
    .keys {
      padding: 0.4em 0 0.2em;
      font-size: 0.74em;
      color: ${a.faint};
    }
  }
`,Se=t.header`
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
      font-size: 0.75em;
      color: ${a.sub};
    }
  }
  .rules {
    margin-left: auto;
    font-size: 0.85em;
  }
  .small {
    font-size: 0.85em;
  }
  ${p} {
    gap: 0.5em;
    .title small {
      display: none;
    }
  }
`,Ce=t.div`
  display: flex;
  align-items: center;
  gap: 0.4em;
  width: min(40rem, 100%);
  span {
    flex: 1;
    display: flex;
    flex-direction: column;
    align-items: center;
    padding: 0.3em 0.2em;
    background: ${a.panel};
    ${d(a.line)}
    small {
      font-size: 0.7em;
      color: ${a.sub};
    }
    b {
      font-weight: 400;
      color: ${a.ice};
    }
  }
  .pause {
    margin: 0;
    min-width: 2.6em;
  }
  ${p} {
    flex: 1;
    min-width: 0;
    .best {
      display: none;
    }
    gap: 0.35em;
    span {
      padding: 0.1em 0.1em;
      font-size: 0.92em;
      line-height: 1.15;
    }
    .pause {
      min-width: 2.4em;
      padding-top: 0.25em;
      padding-bottom: 0.25em;
    }
  }
`,we=t.div`
  position: absolute;
  inset: 0;
  z-index: 10;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 0.6em;
  padding: 0.8em;
  text-align: center;
  background: rgba(6, 12, 26, 0.76);
  h2 {
    margin: 0;
    font-weight: 400;
    font-size: 1.6em;
    color: ${a.ice};
  }
  p {
    margin: 0;
    color: ${a.sub};
    b {
      color: ${a.text};
    }
    em {
      font-style: normal;
      color: #ffd36b;
    }
  }
  .small {
    font-size: 0.85em;
  }
  .tip {
    font-size: 0.78em;
    line-height: 1.6;
  }
  .row {
    display: flex;
    gap: 0.5em;
  }
`;export{ve as default};