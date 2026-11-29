import{n as e}from"./rolldown-runtime-Dl_DZoUm.js";import{a as t,c as n,i as r,n as i,o as a,r as o,s,t as c}from"./vendor-D5caAQGD.js";(function(){let e=document.createElement(`link`).relList;if(e&&e.supports&&e.supports(`modulepreload`))return;for(let e of document.querySelectorAll(`link[rel="modulepreload"]`))n(e);new MutationObserver(e=>{for(let t of e)if(t.type===`childList`)for(let e of t.addedNodes)e.tagName===`LINK`&&e.rel===`modulepreload`&&n(e)}).observe(document,{childList:!0,subtree:!0});function t(e){let t={};return e.integrity&&(t.integrity=e.integrity),e.referrerPolicy&&(t.referrerPolicy=e.referrerPolicy),t.credentials=e.crossOrigin===`use-credentials`?`include`:e.crossOrigin===`anonymous`?`omit`:`same-origin`,t}function n(e){if(e.ep)return;e.ep=!0;let n=t(e);fetch(e.href,n)}})();var l=e(n(),1),u=s(),d={invite:`ICE2I`,answer:`ICE2A`},f={invite:`ICE1I`,answer:`ICE1A`};function p(e){let t=``;for(let n of e)t+=String.fromCharCode(n);return btoa(t).replace(/\+/g,`-`).replace(/\//g,`_`).replace(/=+$/,``)}function m(e){let t=e.replace(/-/g,`+`).replace(/_/g,`/`);return t.length%4==1&&(t=t.slice(0,-1)),t+=`=`.repeat((4-t.length%4)%4),Uint8Array.from(atob(t),e=>e.charCodeAt(0))}async function h(e,t){let n=new Blob([e]).stream().pipeThrough(t);return new Uint8Array(await new Response(n).arrayBuffer())}var g=[`actpass`,`active`,`passive`],_=[4,4,16,16,16],v=e=>e===1||e===4,y=10;function b(e){let t=e.split(`%`)[0];if(!/^[0-9a-f:]+$/i.test(t)||!t.includes(`:`))return null;let[n,r,i]=t.split(`::`);if(i!==void 0)return null;let a=n?n.split(`:`):[],o=r!==void 0&&r?r.split(`:`):[],s=r===void 0?0:8-a.length-o.length;if(s<0||r===void 0&&a.length!==8)return null;let c=[...a,...Array(s).fill(`0`),...o];return c.length!==8||c.some(e=>!/^[0-9a-f]{1,4}$/i.test(e))?null:c.flatMap(e=>{let t=parseInt(e,16);return[t>>8,t&255]})}var x=/^[\x21-\x7e]{1,255}$/,S=/^([0-9a-f]{8})-([0-9a-f]{4})-([0-9a-f]{4})-([0-9a-f]{4})-([0-9a-f]{12})\.local$/i;function C(e){let t=t=>e.match(RegExp(`^a=${t}:(.+)$`,`m`))?.[1]?.trim(),n=t(`ice-ufrag`),r=t(`ice-pwd`),i=t(`fingerprint`),a=t(`setup`);if(!n||!r||!i||!a||!x.test(n)||!x.test(r)||!g.includes(a))return null;let[o,s]=i.split(` `);if(o.toLowerCase()!==`sha-256`||!s)return null;let c=s.split(`:`).map(e=>parseInt(e,16));if(c.length!==32||c.some(e=>!(e>=0&&e<=255)))return null;let l=[];for(let t of e.matchAll(/^a=candidate:(.+)$/gm)){let e=t[1].trim().split(/\s+/);if(e.length<8||e[1]!==`1`||e[2].toLowerCase()!==`udp`)continue;let n=+e[5];if(!(n>0&&n<65536))continue;let r=e[4].match(/^(\d+)\.(\d+)\.(\d+)\.(\d+)$/),i=e[4].match(S),a=r||i||/^fe80:/i.test(e[4])?null:b(e[4]);a&&(e[7]===`host`||e[7]===`srflx`)?l.push({t:e[7]===`host`?3:4,addr:a,port:n}):r&&(e[7]===`host`||e[7]===`srflx`)?l.push({t:e[7]===`host`?0:1,addr:r.slice(1).map(Number),port:n}):i&&e[7]===`host`&&l.push({t:2,addr:i.slice(1).join(``).match(/../g).map(e=>parseInt(e,16)),port:n})}let u=new Set,d=l.filter(e=>{let t=`${e.addr}:${e.port}`;return!u.has(t)&&(u.add(t),!0)});return d.length?{setup:a,ufrag:n,pwd:r,fp:c,cands:[...d.filter(e=>v(e.t)),...d.filter(e=>!v(e.t))].slice(0,y)}:null}function w(e){let t=[g.indexOf(e.setup)];for(let n of[e.ufrag,e.pwd]){t.push(n.length);for(let e of n)t.push(e.charCodeAt(0))}t.push(...e.fp,e.cands.length);for(let n of e.cands)t.push(n.t,...n.addr,n.port>>8,n.port&255);return Uint8Array.from(t)}function T(e){let t=0,n=n=>{if(t+n>e.length)throw Error(`짧음`)},r=()=>(n(1),e[t++]),i=()=>{let i=r();n(i);let a=String.fromCharCode(...e.slice(t,t+i));if(t+=i,!x.test(a))throw Error(`글자`);return a},a=g[r()];if(!a)throw Error(`역할`);let o=i(),s=i();n(32);let c=[...e.slice(t,t+32)];t+=32;let l=r();if(!l||l>y)throw Error(`후보`);let u=[];for(let i=0;i<l;i++){let i=r();if(i>4)throw Error(`후보 종류`);let a=_[i];n(a+2);let o=[...e.slice(t,t+a)];t+=a;let s=e[t]<<8|e[t+1];t+=2,u.push({t:i,addr:o,port:s})}return{setup:a,ufrag:o,pwd:s,fp:c,cands:u}}function E(e){let t=e=>e.toString(16).padStart(2,`0`),n=[`v=0`,`o=- ${Date.now()} 2 IN IP4 127.0.0.1`,`s=-`,`t=0 0`,`a=group:BUNDLE 0`,`a=msid-semantic: WMS`,`m=application 9 UDP/DTLS/SCTP webrtc-datachannel`,`c=IN IP4 0.0.0.0`,`a=ice-ufrag:${e.ufrag}`,`a=ice-pwd:${e.pwd}`,`a=fingerprint:sha-256 ${e.fp.map(e=>t(e).toUpperCase()).join(`:`)}`,`a=setup:${e.setup}`,`a=mid:0`,`a=sctp-port:5000`,`a=max-message-size:262144`];return e.cands.forEach((e,r)=>{let i=e.t===2?e.addr.map(t).join(``).replace(/^(.{8})(.{4})(.{4})(.{4})(.{12})$/,`$1-$2-$3-$4-$5`)+`.local`:e.t>=3?Array.from({length:8},(t,n)=>(e.addr[n*2]<<8|e.addr[n*2+1]).toString(16)).join(`:`):e.addr.join(`.`),a=v(e.t),o=(a?100:126)*2**24+(65535-r)*256+255,s=e.t===4?`::`:`0.0.0.0`;n.push(`a=candidate:${r+1} 1 udp ${o} ${i} ${e.port} typ ${a?`srflx raddr ${s} rport 0`:`host`}`)}),n.push(`a=end-of-candidates`),n.join(`\r
`)+`\r
`}function D(e){let t={local:0,public:0,relay:0};for(let n of e.matchAll(/ typ (host|srflx|prflx|relay)/g))n[1]===`host`?t.local++:n[1]===`relay`?t.relay++:t.public++;return t}async function O(e,t){let n=C(t);if(n)return d[e]+p(w(n));let r=await h(new TextEncoder().encode(t),new CompressionStream(`deflate-raw`));return f[e]+p(r)}var k=e=>e.match(/^[A-Za-z0-9_-]+/)?.[0]??``;async function A(e,t){let n=t.replace(/[\s'"`]/g,``),r=e===`invite`?`answer`:`invite`;if(n.startsWith(d[r])||n.startsWith(f[r]))throw Error(e===`invite`?`응답 코드예요. 상대에게 받은 초대 코드를 넣어 주세요`:`초대 코드예요. 상대가 보낸 응답 코드를 넣어 주세요`);let i=n.startsWith(d[e]);if(!i&&!n.startsWith(f[e]))throw Error(`접속 코드가 아니에요. 처음부터 끝까지 다 복사됐는지 확인해 주세요`);try{if(i)return E(T(m(k(n.slice(d[e].length)))));let t=new TextDecoder().decode(await h(m(k(n.slice(f[e].length))),new DecompressionStream(`deflate-raw`)));if(!t.startsWith(`v=0`))throw Error();return t}catch{throw Error(`코드가 잘렸거나 바뀌었어요. 다시 복사해 주세요`)}}var j=e=>e===e.toUpperCase()?`w`:`b`,M=e=>e.toLowerCase(),N=e=>e===`w`?`b`:`w`,P=e=>e&63,F=e=>e>>6&63,ee=e=>e>>12,I=(e,t,n=0)=>e|t<<6|n<<12,te=[`p`,`n`,`b`,`r`,`q`],ne={n:1,b:2,r:3,q:4},re=`rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1`;function ie(e){let[t,n,r,i,a]=e.trim().split(/\s+/),o=[];for(let e of t.replace(/\//g,``))if(/\d/.test(e))for(let t=0;t<+e;t++)o.push(null);else o.push(e);if(o.length!==64)throw Error(`FEN 판 모양이 틀림`);let s=0;r.includes(`K`)&&(s|=1),r.includes(`Q`)&&(s|=2),r.includes(`k`)&&(s|=4),r.includes(`q`)&&(s|=8);let c=i&&i!==`-`?`abcdefgh`.indexOf(i[0])+(8-i[1])*8:-1;return{b:o,turn:n===`b`?`b`:`w`,castle:s,ep:c,half:a?+a:0}}var ae=e=>e.b.map(e=>e??`.`).join(``)+e.turn+e.castle+e.ep,oe=[[-2,-1],[-2,1],[-1,-2],[-1,2],[1,-2],[1,2],[2,-1],[2,1]],se=[[-1,-1],[-1,0],[-1,1],[0,-1],[0,1],[1,-1],[1,0],[1,1]],ce=[[-1,0],[1,0],[0,-1],[0,1]],le=[[-1,-1],[-1,1],[1,-1],[1,1]],L=(e,t)=>e>=0&&e<8&&t>=0&&t<8;function ue(e,t,n){let r=t>>3,i=t&7,a=n===`w`,o=r+(a?1:-1),s=a?`P`:`p`;if(L(o,i-1)&&e[o*8+i-1]===s||L(o,i+1)&&e[o*8+i+1]===s)return!0;let c=a?`N`:`n`;for(let[t,n]of oe)if(L(r+t,i+n)&&e[(r+t)*8+i+n]===c)return!0;let l=a?`K`:`k`;for(let[t,n]of se)if(L(r+t,i+n)&&e[(r+t)*8+i+n]===l)return!0;let[u,d,f]=a?[`R`,`B`,`Q`]:[`r`,`b`,`q`];for(let[t,n]of ce)for(let a=1;L(r+t*a,i+n*a);a++){let o=e[(r+t*a)*8+i+n*a];if(o){if(o===u||o===f)return!0;break}}for(let[t,n]of le)for(let a=1;L(r+t*a,i+n*a);a++){let o=e[(r+t*a)*8+i+n*a];if(o){if(o===d||o===f)return!0;break}}return!1}var de=(e,t)=>e.indexOf(t===`w`?`K`:`k`),fe=(e,t=e.turn)=>ue(e.b,de(e.b,t),N(t));function pe(e,t,n=!1){let{b:r,turn:i}=e,a=i===`w`;for(let o=0;o<64;o++){let s=r[o];if(!s||j(s)!==i)continue;let c=o>>3,l=o&7,u=M(s),d=e=>{let t=r[e];return!!t&&j(t)!==i};if(u===`p`){let i=a?-1:1,s=a?0:7,u=e=>{if(e>>3===s)for(let n=4;n>=1;n--)t.push(I(o,e,n));else t.push(I(o,e))},f=o+i*8;if(!n&&L(c+i,l)&&!r[f]){u(f);let e=a?6:1,n=o+i*16;c===e&&!r[n]&&t.push(I(o,n))}for(let n of[-1,1]){if(!L(c+i,l+n))continue;let r=(c+i)*8+l+n;d(r)?u(r):r===e.ep&&t.push(I(o,r))}continue}if(u===`n`||u===`k`){for(let[e,i]of u===`n`?oe:se){if(!L(c+e,l+i))continue;let a=(c+e)*8+l+i;(d(a)||!n&&!r[a])&&t.push(I(o,a))}u===`k`&&!n&&me(e,o,t);continue}let f=u===`r`?ce:u===`b`?le:[...ce,...le];for(let[e,i]of f)for(let a=1;L(c+e*a,l+i*a);a++){let s=(c+e*a)*8+l+i*a;if(!r[s])n||t.push(I(o,s));else{d(s)&&t.push(I(o,s));break}}}}function me(e,t,n){let{b:r,turn:i,castle:a}=e,o=i===`w`,s=o?60:4;if(t!==s)return;let c=N(i);a&(o?1:4)&&!r[s+1]&&!r[s+2]&&r[s+3]===(o?`R`:`r`)&&(ue(r,s,c)||ue(r,s+1,c)||ue(r,s+2,c)||n.push(I(s,s+2))),a&(o?2:8)&&!r[s-1]&&!r[s-2]&&!r[s-3]&&r[s-4]===(o?`R`:`r`)&&(ue(r,s,c)||ue(r,s-1,c)||ue(r,s-2,c)||n.push(I(s,s-2)))}var he={60:3,63:1,56:2,4:12,7:4,0:8};function ge(e,t){let n=P(t),r=F(t),i=e.b,a=i[n],o=M(a),s={cap:i[r],capSq:r,castle:e.castle,ep:e.ep,half:e.half,moved:a};o===`p`&&r===e.ep&&!i[r]&&(s.capSq=r+(j(a)===`w`?8:-8),s.cap=i[s.capSq],i[s.capSq]=null),i[r]=a,i[n]=null;let c=ee(t);if(c&&(i[r]=j(a)===`w`?te[c].toUpperCase():te[c]),o===`k`&&Math.abs(r-n)===2){let e=r>n,t=e?n+3:n-4,a=e?n+1:n-1;i[a]=i[t],i[t]=null}return e.castle&=~((he[n]??0)|(he[r]??0)),e.ep=o===`p`&&Math.abs(r-n)===16?(n+r)/2:-1,e.half=o===`p`||s.cap?0:e.half+1,e.turn=N(e.turn),s}function _e(e,t,n){let r=P(t),i=F(t),a=e.b;if(a[r]=n.moved,a[i]=null,n.cap&&(a[n.capSq]=n.cap),M(n.moved)===`k`&&Math.abs(i-r)===2){let e=i>r,t=e?r+3:r-4,n=e?r+1:r-1;a[t]=a[n],a[n]=null}e.castle=n.castle,e.ep=n.ep,e.half=n.half,e.turn=N(e.turn)}function ve(e,t=!1){let n=[];pe(e,n,t);let r=e.turn,i=[];for(let t of n){let n=ge(e,t);ue(e.b,de(e.b,r),N(r))||i.push(t),_e(e,t,n)}return i}var ye=e=>({b:e.b.slice(),turn:e.turn,castle:e.castle,ep:e.ep,half:e.half});function be(e=re){let t=ie(e);return{...t,moves:[],keys:[ae(t)],result:null,reason:null}}function xe(e){let t=e.filter(e=>e&&M(e)!==`k`);return!t.length||t.length===1&&(M(t[0])===`n`||M(t[0])===`b`)}function Se(e,t){if(e.result||!ve(e).includes(t))return null;let n=ye(e);ge(n,t);let r=[...e.keys,ae(n)],i={...n,moves:[...e.moves,t],keys:r,result:null,reason:null};return ve(n).length?n.half>=100?(i.result=`draw`,i.reason=`50수 규칙`):r.filter(e=>e===r[r.length-1]).length>=3?(i.result=`draw`,i.reason=`3회 반복`):xe(n.b)&&(i.result=`draw`,i.reason=`기물 부족`):fe(n)?(i.result=e.turn,i.reason=`체크메이트`):(i.result=`draw`,i.reason=`스테일메이트`),i}function Ce(e,t=re){let n=be(t);for(let t of e){let e=Se(n,t);if(!e)throw Error(`둘 수 없는 수: ${t}`);n=e}return n}function we(e){let t={p:8,n:2,b:2,r:2,q:1},n={w:[],b:[]};for(let r of[`w`,`b`]){let i={};for(let t of e.b)t&&j(t)===r&&(i[M(t)]=(i[M(t)]??0)+1);let a=0;for(let e of[`q`,`r`,`b`,`n`])a+=Math.max(0,(i[e]??0)-t[e]);for(let e of[`q`,`r`,`b`,`n`,`p`]){let o=e===`p`?t.p-(i.p??0)-a:Math.max(0,t[e]-(i[e]??0));for(let t=0;t<o;t++)n[r].push(e)}}return n}var Te=16384,Ee=16392,De=1.5,Oe=[`마상마상`,`상마상마`,`마상상마`,`상마마상`],ke=[[`h`,`e`,`h`,`e`],[`e`,`h`,`e`,`h`],[`h`,`e`,`e`,`h`],[`e`,`h`,`h`,`e`]],Ae={k:0,a:3,e:3,h:5,r:13,c:7,p:2},je=e=>e===e.toUpperCase()?`c`:`h`,R=e=>e.toLowerCase(),Me=e=>e===`c`?`h`:`c`,Ne=(e,t)=>e===`c`?t.toUpperCase():t,Pe=e=>e&127,z=e=>e>>7&127,Fe=(e,t)=>e|t<<7,Ie=e=>e>=16384&&e<16388,Le=e=>Math.floor(e/9),B=e=>e%9,V=(e,t)=>e>=0&&e<10&&t>=0&&t<9?e*9+t:-1,Re=(e,t)=>t>=3&&t<=5&&(e>=0&&e<=2||e>=7&&e<=9),ze=(e,t)=>e<=2&&t<=2||e>=7&&t>=7;function Be(e,t,n,r){if(!Re(e,t)||!Re(n,r)||!ze(e,n))return!1;let i=(e,t)=>t===4&&(e===1||e===8);return i(e,t)||i(n,r)}var Ve=(e,t,n)=>n>=3&&n<=5&&(e===`h`?t>=0&&t<=2:t>=7&&t<=9);function He(){let e=Array(90).fill(null),t=(t,n)=>{e[V(n,0)]=Ne(t,`r`),e[V(n,8)]=Ne(t,`r`),e[V(n,3)]=Ne(t,`a`),e[V(n,5)]=Ne(t,`a`)};t(`h`,0),t(`c`,9),e[V(1,4)]=`k`,e[V(8,4)]=`K`;for(let t of[1,7])e[V(2,t)]=`c`,e[V(7,t)]=`C`;for(let t of[0,2,4,6,8])e[V(3,t)]=`p`,e[V(6,t)]=`P`;return e}function Ue(e,t,n){let r=t===`c`?[1,2,6,7]:[7,6,2,1],i=t===`c`?9:0;ke[n].forEach((n,a)=>e[V(i,r[a])]=Ne(t,n))}function We(){return{b:He(),turn:`c`,moves:[],setup:[null,null],keys:[],passes:0,plies:0,result:null,reason:null,score:null}}var Ge=e=>e.setup[0]===null||e.setup[1]===null,Ke=[[-1,0],[1,0],[0,-1],[0,1]],qe=[[-1,-1],[-1,1],[1,-1],[1,1]];function Je(e,t,n,r=!1){let i=e.b,a=e=>e!==null&&je(e)===t,o=(e,t)=>{let o=i[t];a(o)||(!r||o)&&n.push(Fe(e,t))};for(let e=0;e<90;e++){let s=i[e];if(!s||je(s)!==t)continue;let c=Le(e),l=B(e);switch(R(s)){case`k`:case`a`:for(let[n,r]of Ke)Ve(t,c+n,l+r)&&o(e,V(c+n,l+r));for(let[n,r]of qe)Ve(t,c+n,l+r)&&Be(c,l,c+n,l+r)&&o(e,V(c+n,l+r));break;case`r`:for(let[t,n]of Ke)for(let r=1;;r++){let a=V(c+t*r,l+n*r);if(a<0||(o(e,a),i[a]))break}if(Re(c,l))for(let[t,n]of qe)for(let r=1;;r++){let a=c+t*(r-1),s=l+n*(r-1);if(!Be(a,s,a+t,s+n))break;let u=V(a+t,s+n);if(o(e,u),i[u])break}break;case`c`:{let t=(t,o)=>{let s=i[t];return o?s?(!a(s)&&R(s)!==`c`&&n.push(Fe(e,t)),`stop`):(r||n.push(Fe(e,t)),`go`):s?R(s)===`c`?`stop`:`screen`:`go`};for(let[e,n]of Ke){let r=!1;for(let i=1;;i++){let a=V(c+e*i,l+n*i);if(a<0)break;let o=t(a,r);if(o===`stop`)break;o===`screen`&&(r=!0)}}if(Re(c,l))for(let[e,n]of qe){let r=!1;for(let i=1;;i++){let a=c+e*(i-1),o=l+n*(i-1);if(!Be(a,o,a+e,o+n))break;let s=t(V(a+e,o+n),r);if(s===`stop`)break;s===`screen`&&(r=!0)}}break}case`h`:for(let[t,n]of Ke){let r=V(c+t,l+n);if(!(r<0||i[r]))for(let r of[-1,1]){let i=V(c+2*t+r*n,l+2*n+r*t);i>=0&&o(e,i)}}break;case`e`:for(let[t,n]of Ke){let r=V(c+t,l+n);if(!(r<0||i[r]))for(let r of[-1,1]){let a=r*n,s=r*t,u=V(c+2*t+a,l+2*n+s);if(u<0||i[u])continue;let d=V(c+3*t+2*a,l+3*n+2*s);d>=0&&o(e,d)}}break;case`p`:{let n=t===`c`?-1:1;for(let[t,r]of[[n,0],[0,-1],[0,1]]){let n=V(c+t,l+r);n>=0&&o(e,n)}for(let t of[-1,1])Be(c,l,c+n,l+t)&&o(e,V(c+n,l+t));break}}}}function Ye(e,t){let n=Ne(t,`k`),r=t===`c`?[7,8,9]:[0,1,2];for(let t of r)for(let r=3;r<=5;r++)if(e.b[t*9+r]===n)return t*9+r;return-1}function Xe(e,t,n){let r=e.b,i=Le(t),a=B(t),o=(e,t)=>{let i=r[e];return i!==null&&je(i)===n&&R(i)===t};for(let[e,t]of Ke){let n=!1;for(let s=1;;s++){let c=V(i+e*s,a+t*s);if(c<0)break;let l=r[c];if(l){if(n){if(o(c,`c`))return!0;break}if(o(c,`r`))return!0;if(R(l)===`c`)break;n=!0}}}if(Re(i,a))for(let[e,t]of qe){let n=!1;for(let s=1;;s++){let c=i+e*(s-1),l=a+t*(s-1);if(!Be(c,l,c+e,l+t))break;let u=V(c+e,l+t),d=r[u];if(d){if(n){if(o(u,`c`))return!0;break}if(o(u,`r`))return!0;if(R(d)===`c`)break;n=!0}}}for(let[e,t]of Ke)for(let n of[-1,1]){let s=i-2*e-n*t,c=a-2*t-n*e,l=V(s,c);if(!(l<0||!o(l,`h`))&&!r[V(s+e,c+t)])return!0}for(let[e,t]of Ke)for(let n of[-1,1]){let s=n*t,c=n*e,l=i-3*e-2*s,u=a-3*t-2*c,d=V(l,u);if(!(d<0||!o(d,`e`))&&!r[V(l+e,u+t)]&&!r[V(l+2*e+s,u+2*t+c)])return!0}let s=n===`c`?-1:1;for(let[e,t]of[[i-s,a],[i,a-1],[i,a+1]]){let n=V(e,t);if(n>=0&&o(n,`p`))return!0}for(let e of[-1,1]){let t=V(i-s,a-e);if(t>=0&&o(t,`p`)&&Be(i-s,a-e,i,a))return!0}return!1}var Ze=e=>{let t=Ye(e,e.turn);return t>=0&&Xe(e,t,Me(e.turn))};function Qe(e,t){let n=Pe(t),r=z(t),i=e.b[r];return e.b[r]=e.b[n],e.b[n]=null,e.turn=Me(e.turn),i}function $e(e,t,n){let r=Pe(t),i=z(t);e.b[r]=e.b[i],e.b[i]=n,e.turn=Me(e.turn)}function et(e,t=!1){let n=e.turn,r=[];Je(e,n,r,t);let i=[];for(let t of r){let r=Qe(e,t),a=Ye(e,n);a>=0&&!Xe(e,a,Me(n))&&i.push(t),$e(e,t,r)}return i}function tt(e){let t=Ye(e,`h`),n=Ye(e,`c`);if(t<0||n<0||B(t)!==B(n))return!1;for(let r=t+9;r<n;r+=9)if(e.b[r])return!1;return!0}function nt(e){let t=[0,De];for(let n of e.b)n&&(t[je(n)===`c`?0:1]+=Ae[R(n)]);return t}function rt(e){let t={k:1,a:2,e:2,h:2,r:2,c:2,p:5},n={c:{...t},h:{...t}};if(Ge(e))return{c:[],h:[]};for(let t of e.b)t&&n[je(t)][R(t)]--;let r={c:[],h:[]},i=[`r`,`c`,`h`,`e`,`a`,`p`];for(let e of[`c`,`h`])for(let t of i)for(let i=0;i<n[e][t];i++)r[e].push(t);return r}var it=e=>e.b.map(e=>e??`.`).join(``)+e.turn,at=e=>!e.result&&!Ge(e)&&!Ze(e);function ot(e,t){let n=nt(e);return{...e,result:n[0]>n[1]?`c`:`h`,reason:t,score:n}}function st(e,t){if(e.result)return null;if(Ge(e)){if(!Ie(t))return null;let n=t-Te,r=e.b.slice(),i=e.turn;Ue(r,i,n);let a=i===`c`?[n,e.setup[1]]:[e.setup[0],n],o={...e,b:r,setup:a,turn:Me(i),moves:[...e.moves,t]};return Ge(o)||(o.keys=[it(o)]),o}if(t===16392){if(Ze(e))return null;let n={...e,turn:Me(e.turn),moves:[...e.moves,t],passes:e.passes+1,plies:e.plies+1};return n.keys=[...e.keys,it(n)],n.passes>=2?ot(n,`둘 다 쉼`):ct(n)}if(!et(e).includes(t))return null;let n=e.b.slice(),r={...e,b:n,moves:[...e.moves,t],passes:0,plies:e.plies+1};return Qe(r,t),r.keys=[...e.keys,it(r)],ct(r)}function ct(e){if(!et(e).length&&Ze(e))return{...e,result:Me(e.turn),reason:`외통`};if(tt(e))return{...e,result:`draw`,reason:`빅장`};let t=e.keys[e.keys.length-1];return e.keys.filter(e=>e===t).length>=3?ot(e,`같은 수 반복`):e.plies>=200?ot(e,`수 제한`):e}function lt(e){let t=We();for(let n of e){let e=st(t,n);if(!e)throw Error(`둘 수 없는 수: ${n}`);t=e}return t}var ut=()=>({board:Array(225).fill(null),turn:`black`,moves:[],result:null,line:null}),dt=e=>e===`black`?`white`:`black`,ft=(e,t)=>t*15+e,pt=(e,t)=>e>=0&&t>=0&&e<15&&t<15,mt=(e,t)=>!e.result&&Number.isInteger(t)&&t>=0&&t<225&&e.board[t]===null,ht=[[1,0],[0,1],[1,1],[1,-1]];function gt(e,t){let n=e[t];if(!n)return[];let r=t%15,i=Math.floor(t/15),a=[t];for(let[o,s]of ht){let c=[t];for(let t of[1,-1]){let a=r+o*t,l=i+s*t;for(;pt(a,l)&&e[ft(a,l)]===n;)c.push(ft(a,l)),a+=o*t,l+=s*t}c.length>a.length&&(a=c)}return a.sort((e,t)=>e-t)}function _t(e,t){if(!mt(e,t))return e;let n=e.board.slice();n[t]=e.turn;let r=[...e.moves,t],i=gt(n,t);return i.length>=5?{board:n,turn:e.turn,moves:r,result:e.turn,line:i}:r.length===225?{board:n,turn:dt(e.turn),moves:r,result:`draw`,line:null}:{board:n,turn:dt(e.turn),moves:r,result:null,line:null}}function vt(e){let t=ut();for(let n of e){let e=_t(t,n);if(e===t)throw Error(`둘 수 없는 수: ${n}`);t=e}return t}var H={omok:{id:`omok`,name:`오목`,sides:[`흑`,`백`],init:ut,play:(e,t)=>{let n=_t(e,t);return n===e?null:n},toMove:e=>e.turn===`black`?0:1,winner:e=>e.result===`draw`?`draw`:e.result?e.result===`black`?0:1:null,replay:vt},chess:{id:`chess`,name:`체스`,sides:[`백`,`흑`],init:()=>be(),play:Se,toMove:e=>e.turn===`w`?0:1,winner:e=>e.result===`draw`?`draw`:e.result?e.result===`w`?0:1:null,replay:e=>Ce(e)},janggi:{id:`janggi`,name:`장기`,sides:[`초`,`한`],init:We,play:st,toMove:e=>e.turn===`c`?0:1,winner:e=>e.result===`draw`?`draw`:e.result?e.result===`c`?0:1:null,replay:lt}},yt=e=>e===`omok`||e===`chess`||e===`janggi`,bt=(e,t,n)=>e.replay(t.moves.slice(0,Math.max(0,t.moves.length-n))),xt=[`좋은 수!`,`흠…`,`잘 부탁해요`,`한 판 더?`,`GG`],St=e=>e===`undo`||e===`rematch`,Ct=e=>e===`host`||e===`guest`,U=(e,t,n)=>typeof e==`number`&&Number.isInteger(e)&&e>=t&&e<=n,wt=32768,Tt=2e3;function Et(e){if(e.length>65536)return null;let t;try{t=JSON.parse(e)}catch{return null}if(!t||typeof t!=`object`)return null;let n=t;switch(n.t){case`hello`:return U(n.v,0,1e6)&&typeof n.name==`string`?{t:`hello`,v:n.v,name:n.name.replace(/[\u0000-\u001f\u007f]/g,``).slice(0,16)}:null;case`start`:return yt(n.game)&&typeof n.guestFirst==`boolean`&&U(n.round,1,1e6)&&U(n.e,0,1e9)?{t:`start`,game:n.game,guestFirst:n.guestFirst,round:n.round,e:n.e}:null;case`move`:return U(n.i,0,wt)&&U(n.n,0,Tt)&&U(n.r,1,1e6)&&U(n.e,0,1e9)?{t:`move`,i:n.i,n:n.n,r:n.r,e:n.e}:null;case`syncReq`:return{t:`syncReq`};case`sync`:return yt(n.game)&&Array.isArray(n.moves)&&n.moves.length<=Tt&&n.moves.every(e=>U(e,0,wt))&&typeof n.guestFirst==`boolean`&&U(n.round,1,1e6)&&(n.resigned===null||Ct(n.resigned))&&U(n.e,0,1e9)&&(n.ask===null||typeof n.ask==`object`&&St(n.ask.what)&&Ct(n.ask.by))?{t:`sync`,game:n.game,moves:n.moves,guestFirst:n.guestFirst,round:n.round,resigned:n.resigned,ask:n.ask?{what:n.ask.what,by:n.ask.by}:null,e:n.e}:null;case`ask`:return St(n.what)&&U(n.r,1,1e6)&&U(n.n,0,Tt)&&U(n.e,0,1e9)?{t:`ask`,what:n.what,r:n.r,n:n.n,e:n.e}:null;case`answer`:return(n.what===`undo`||n.what===`rematch`)&&typeof n.ok==`boolean`&&U(n.r,1,1e6)&&U(n.n,0,Tt)&&U(n.e,0,1e9)?{t:`answer`,what:n.what,ok:n.ok,r:n.r,n:n.n,e:n.e}:null;case`resign`:return U(n.r,1,1e6)&&U(n.e,0,1e9)?{t:`resign`,r:n.r,e:n.e}:null;case`emote`:return xt.includes(n.id)?{t:`emote`,id:n.id}:null}return null}var Dt={iceServers:[{urls:`stun:stun.l.google.com:19302`}]},Ot=2500,kt=18e4,At=class e{pc=new RTCPeerConnection(Dt);ch=null;state=`waiting`;onState=()=>{};inbox=[];opened=!1;timer;handler=null;listen(e){if(this.handler=e,!e)return;let t=this.inbox;this.inbox=[],t.forEach(e)}constructor(){this.pc.onconnectionstatechange=()=>{let e=this.pc.connectionState;e===`failed`?this.opened&&this.set(`failed`):e===`closed`?this.set(`closed`):e===`disconnected`&&this.state===`open`?this.set(`unstable`):e===`connected`&&this.state===`unstable`&&this.set(`open`)}}set(e){this.state!==e&&this.state!==`closed`&&this.state!==`failed`&&(this.state=e,this.onState(e))}use(e){this.ch=e,e.onopen=()=>{this.opened=!0,clearTimeout(this.timer),this.set(`open`)},e.onclose=()=>this.set(`closed`),e.onmessage=e=>{let t=typeof e.data==`string`?Et(e.data):null;t&&(this.handler?this.handler(t):this.inbox.push(t))}}async gathered(){return this.pc.iceGatheringState!==`complete`&&await new Promise(e=>{let t=setTimeout(e,Ot);this.pc.addEventListener(`icegatheringstatechange`,()=>{this.pc.iceGatheringState===`complete`&&(clearTimeout(t),e())})}),this.pc.localDescription.sdp}static async invite(){let t=new e;try{return t.use(t.pc.createDataChannel(`game`,{ordered:!0})),await t.pc.setLocalDescription(await t.pc.createOffer()),{link:t,code:await O(`invite`,await t.gathered())}}catch(e){throw t.close(),e}}static async join(t){let n=await A(`invite`,t),r=new e;try{return r.pc.ondatachannel=e=>r.use(e.channel),await r.pc.setRemoteDescription({type:`offer`,sdp:n}),await r.pc.setLocalDescription(await r.pc.createAnswer()),r.set(`connecting`),r.waitOpen(),{link:r,code:await O(`answer`,await r.gathered())}}catch(e){throw r.close(),e}}async accept(e){let t=await A(`answer`,e);if(this.pc.signalingState!==`have-local-offer`)throw Error(`이미 응답 코드를 넣었어요`);await this.pc.setRemoteDescription({type:`answer`,sdp:t}),this.set(`connecting`),this.waitOpen()}send(e){this.ch?.readyState===`open`&&this.ch.send(JSON.stringify(e))}waitOpen(){clearTimeout(this.timer),this.timer=setTimeout(()=>{this.opened||this.set(`failed`)},kt)}close(){clearTimeout(this.timer),this.state=`closed`,this.ch?.close(),this.pc.close()}},jt=e(i(),1),Mt=new URL(`ui-font-BT79oru_.woff2`,import.meta.url).href,Nt=`@media (max-width: 640px)`,W={bg:`#081022`,panel:`#102040`,panelDeep:`#0b1730`,line:`#2c4f78`,lineStrong:`#5d8fbf`,text:`#eaf6ff`,sub:`#9fbbd8`,faint:`#61809f`,ice:`#c4ebff`,iceDeep:`#7cbfe8`,accent:`#8ee0ff`,ink:`#081022`,red:`#ff6b78`,gold:`#ffe27a`},Pt=o`
  @font-face {
    font-family: 'Galmuri11';
    src: url(${Mt}) format('woff2');
    font-display: swap;
  }
  * { box-sizing: border-box; }
  html, body, #root { height: 100%; }
  html { background: ${W.bg}; }
  body {
    margin: 0;
    background: transparent;
    color: ${W.text};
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
  :focus-visible { outline: 2px dashed ${W.accent}; outline-offset: 3px; }
  @media (prefers-reduced-motion: reduce) {
    *, *::before, *::after { animation-duration: 0.01ms !important; transition-duration: 0.01ms !important; }
  }
`,G=(e,t)=>a`
  box-shadow:
    0 -2px 0 0 ${e},
    0 2px 0 0 ${e},
    -2px 0 0 0 ${e},
    2px 0 0 0 ${e}
      ${t?`, 0 6px 0 0 ${t}, -2px 4px 0 0 ${t}, 2px 4px 0 0 ${t}`:``};
`,Ft=a`
  background: ${W.panel};
  ${G(W.line)}
`,It={plain:{bg:W.panel,fg:W.text,edge:W.lineStrong,depth:`#06101f`,hover:`#16294f`},ice:{bg:W.ice,fg:W.ink,edge:`#ffffff`,depth:W.iceDeep,hover:`#dbf4ff`},red:{bg:W.panel,fg:W.red,edge:`#b04a5a`,depth:`#3a1220`,hover:`#2a1830`}},K=t.button`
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
  color: ${({$tone:e=`plain`})=>It[e].fg};
  background: ${({$tone:e=`plain`})=>It[e].bg};
  ${({$tone:e=`plain`})=>G(It[e].edge,It[e].depth)}
  transition: transform 0.05s;

  &:hover:not(:disabled) {
    background: ${({$tone:e=`plain`})=>It[e].hover};
  }
  &:active:not(:disabled) {
    transform: translateY(4px);
    ${({$tone:e=`plain`})=>G(It[e].edge)}
  }
  &:disabled {
    opacity: 0.4;
    cursor: default;
  }
`,Lt=t.h2`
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
    color: ${W.accent};
  }
`,q=c();function Rt({text:e,size:t=240}){let n=(0,l.useRef)(null);return(0,l.useEffect)(()=>{let r=n.current;if(!r)return;let i=(0,jt.default)(0,`L`);i.addData(e,`Byte`),i.make();let a=i.getModuleCount(),o=devicePixelRatio||1,s=Math.max(1,Math.floor(t*o/(a+8))),c=s*(a+8);r.width=c,r.height=c,r.style.width=`${c/o}px`,r.style.height=`${c/o}px`;let l=r.getContext(`2d`);l.fillStyle=`#ffffff`,l.fillRect(0,0,c,c),l.fillStyle=`#0a1222`;for(let e=0;e<a;e++)for(let t=0;t<a;t++)i.isDark(e,t)&&l.fillRect((t+4)*s,(e+4)*s,s,s)},[e,t]),(0,q.jsx)(zt,{children:(0,q.jsx)(`canvas`,{ref:n,role:`img`,"aria-label":`초대 링크 QR 코드`})})}var zt=t.div`
  display: inline-flex;
  padding: 6px;
  background: #ffffff;
  ${G(W.lineStrong)}
  canvas {
    display: block;
    image-rendering: pixelated;
  }
`;async function Bt(e){try{return await navigator.clipboard.writeText(e),!0}catch{let t=document.createElement(`textarea`);t.value=e,t.style.cssText=`position:fixed;top:0;left:0;opacity:0`,document.body.append(t),t.focus(),t.setSelectionRange(0,e.length);try{return document.execCommand?.(`copy`)??!1}finally{t.remove()}}}var Vt=`이 브라우저에서는 직접 연결을 쓸 수 없어요. 다른 브라우저로 열어 주세요`,Ht=e=>`${location.href.split(`#`)[0]}#join=${e}`,Ut=()=>location.hash.startsWith(`#join=`)?location.hash.slice(6):null;function Wt({role:e,initial:t,resuming:n=!1,onReady:r,onBack:i}){let[a,o]=(0,l.useState)(null),[s,c]=(0,l.useState)(null),[u,d]=(0,l.useState)(t??``),[f,p]=(0,l.useState)(`waiting`),[m,h]=(0,l.useState)(null),[g,_]=(0,l.useState)(!1),[v,y]=(0,l.useState)(null),b=(0,l.useRef)(null),x=(0,l.useRef)(!1);(0,l.useEffect)(()=>{if(a)return p(a.state),a.onState=e=>{p(e),e===`open`&&!x.current&&(x.current=!0,r(a))},()=>{a.onState=()=>{}}},[a,r]);let S=(0,l.useRef)(null);S.current=a,(0,l.useEffect)(()=>()=>void(!x.current&&S.current?.close()),[]),(0,l.useEffect)(()=>{if(e!==`host`)return;let t=!0;return At.invite().then(({link:e,code:n})=>{if(!t)return e.close();o(e),c(n)}).catch(()=>t&&h(Vt)),()=>{t=!1}},[e]),(0,l.useEffect)(()=>{e===`guest`&&t&&T(t)},[]);let C=(0,l.useRef)(!1),w=(0,l.useRef)(!1);(0,l.useEffect)(()=>(w.current=!1,()=>{w.current=!0}),[]);async function T(e){if(!C.current){C.current=!0,_(!0),h(null);try{let t=await At.join(e);if(w.current)return t.link.close();o(t.link),c(t.code)}catch(e){h(e.message),C.current=!1}finally{_(!1)}}}async function E(){if(a){_(!0),h(null);try{await a.accept(u)}catch(e){h(e.message)}finally{_(!1)}}}let D=async e=>{s&&await Bt(e===`link`?Ht(s):s)&&(y(e),setTimeout(()=>y(null),1600))},O=async()=>{if(!s)return;let t=e===`host`?{title:`ICE BOARD 초대`,url:Ht(s)}:{title:`ICE BOARD 응답 코드`,text:s};if(typeof navigator.share==`function`&&(!navigator.canShare||navigator.canShare(t)))try{await navigator.share(t);return}catch(e){if(e.name===`AbortError`)return}await D(e===`host`?`link`:`code`)},[k,A]=(0,l.useState)(!1),j=f===`failed`||f===`closed`;return qt(),(0,q.jsxs)(Xt,{children:[(0,q.jsxs)(`header`,{children:[(0,q.jsx)(K,{onClick:i,"aria-label":`뒤로`,children:`←`}),(0,q.jsx)(Lt,{$over:`ONLINE`,children:n?`다시 연결`:e===`host`?`방 만들기`:`초대받아 들어가기`})]}),Gt&&(0,q.jsxs)(Yt,{children:[(0,q.jsx)(`p`,{children:`카카오톡 안에서 열면 대화방으로 돌아갈 때 연결이 끊겨요`}),(0,q.jsx)(K,{$tone:`ice`,onClick:()=>Kt(t?Ht(t):location.href),children:`다른 브라우저로 열기`})]}),e===`host`?(0,q.jsxs)(q.Fragment,{children:[(0,q.jsxs)(Zt,{"data-done":!!u,children:[(0,q.jsx)(`b`,{children:`1`}),(0,q.jsxs)(`div`,{children:[(0,q.jsx)(`h3`,{children:`초대 링크 보내기`}),(0,q.jsx)(Qt,{ref:b,readOnly:!0,value:s??`…`,onFocus:e=>e.target.select()}),(0,q.jsxs)(`div`,{className:`row`,children:[(0,q.jsx)(K,{$tone:`ice`,disabled:!s,onClick:O,children:v===`link`?`링크 복사됨`:`공유하기`}),(0,q.jsx)(K,{disabled:!s,onClick:()=>A(e=>!e),"aria-expanded":k,children:k?`QR 닫기`:`QR 코드`}),(0,q.jsx)(K,{disabled:!s,onClick:()=>D(`code`),children:v===`code`?`복사됨`:`코드 복사`})]}),(0,q.jsx)(`p`,{children:`보낸 뒤 이 화면으로 돌아와 응답 코드를 기다려 주세요`}),k&&s&&(0,q.jsxs)(`div`,{className:`qr`,children:[(0,q.jsx)(Rt,{text:Ht(s)}),(0,q.jsx)(`p`,{children:`상대 휴대폰 카메라로 찍으면 바로 참가 화면이 열려요`})]})]})]}),(0,q.jsxs)(Zt,{children:[(0,q.jsx)(`b`,{children:`2`}),(0,q.jsxs)(`div`,{children:[(0,q.jsx)(`h3`,{children:`응답 코드 넣기`}),(0,q.jsx)(Qt,{placeholder:`ICE2A…`,value:u,onChange:e=>d(e.target.value),disabled:f===`connecting`}),(0,q.jsx)(`div`,{className:`row`,children:(0,q.jsx)(K,{$tone:`ice`,disabled:!u.trim()||g||f===`connecting`||!a,onClick:E,children:f===`connecting`?`연결하는 중…`:`연결`})})]})]})]}):(0,q.jsxs)(q.Fragment,{children:[(0,q.jsxs)(Zt,{"data-done":!!s,children:[(0,q.jsx)(`b`,{children:`1`}),(0,q.jsxs)(`div`,{children:[(0,q.jsx)(`h3`,{children:`초대 코드 넣기`}),(0,q.jsx)(Qt,{placeholder:`ICE2I…`,value:u,onChange:e=>d(e.target.value),disabled:!!s}),(0,q.jsx)(`div`,{className:`row`,children:(0,q.jsx)(K,{$tone:`ice`,disabled:!u.trim()||g||!!s,onClick:()=>T(u),children:g&&!s?`…`:`다음`})})]})]}),(0,q.jsxs)(Zt,{"data-off":!s,children:[(0,q.jsx)(`b`,{children:`2`}),(0,q.jsxs)(`div`,{children:[(0,q.jsx)(`h3`,{children:`응답 코드 보내기`}),(0,q.jsx)(Qt,{ref:b,readOnly:!0,value:s??``,placeholder:``,onFocus:e=>e.target.select()}),(0,q.jsxs)(`div`,{className:`row`,children:[(0,q.jsx)(K,{$tone:`ice`,disabled:!s,onClick:O,children:v===`code`?`복사됨`:`공유하기`}),(0,q.jsx)(K,{disabled:!s,onClick:()=>D(`code`),children:`복사`})]}),(0,q.jsx)(`p`,{children:`보낸 뒤 이 화면으로 바로 돌아와 주세요 (닫으면 연결이 끊겨요)`})]})]})]}),(m||j||f===`connecting`)&&(0,q.jsx)($t,{"data-tone":m||j?`bad`:`wait`,role:`status`,children:m??(j?`연결하지 못했어요`:e===`guest`?`방장이 응답 코드를 넣으면 연결돼요 (3분까지 기다려요)`:`연결하는 중…`)}),j&&a&&(0,q.jsx)(Jt,{link:a}),j&&(0,q.jsx)(K,{onClick:i,children:`처음으로`})]})}var Gt=typeof navigator<`u`&&/KAKAOTALK/i.test(navigator.userAgent),Kt=e=>location.href=`kakaotalk://web/openExternal?url=`+encodeURIComponent(e);function qt(){(0,l.useEffect)(()=>{let e=null,t=!0,n=async()=>{try{let n=await navigator.wakeLock?.request(`screen`);t?e=n??null:n?.release()}catch{}},r=()=>document.visibilityState===`visible`&&void n();return n(),document.addEventListener(`visibilitychange`,r),()=>{t=!1,document.removeEventListener(`visibilitychange`,r),e?.release()}},[])}function Jt({link:e}){let t=D(e.pc.localDescription?.sdp??``),n=D(e.pc.remoteDescription?.sdp??``),r=!t.public||!n.public;return(0,q.jsxs)(`p`,{className:`why`,children:[r?`바깥 주소를 알아내지 못했어요. 와이파이·데이터가 켜져 있는지 확인하고 다시 해 주세요.`:`두 네트워크가 서로 직접 닿지 않아요. 휴대폰 데이터·회사·학교 망에서 자주 생겨요. 한쪽을 와이파이로 바꿔 다시 해 보세요.`,(0,q.jsxs)(`small`,{children:[`내 주소 내부 `,t.local,` · 외부 `,t.public,` / 상대 주소 내부`,` `,n.local,` · 외부 `,n.public]})]})}var Yt=t.div`
  display: flex;
  flex-direction: column;
  gap: 0.6em;
  padding: 0.8em 0.9em;
  background: ${W.panel};
  ${G(W.accent,`#040a16`)}
  p {
    margin: 0;
    font-size: 0.85em;
    color: ${W.text};
  }
`,Xt=t.main`
  display: flex;
  flex-direction: column;
  gap: 1em;
  width: min(36rem, 100%);
  margin: 0 auto;
  padding: 1.6em 1em 3em;

  .why {
    margin: 0;
    font-size: 0.85em;
    line-height: 1.6;
    color: ${W.sub};
    small {
      display: block;
      margin-top: 0.3em;
      color: ${W.faint};
    }
  }

  header {
    display: flex;
    align-items: center;
    gap: 0.9em;
    margin-bottom: 0.4em;
  }
`,Zt=t.section`
  display: flex;
  gap: 0.9em;
  padding: 1.1em;
  ${Ft}

  > b {
    flex-shrink: 0;
    display: flex;
    align-items: center;
    justify-content: center;
    width: 1.8em;
    height: 1.8em;
    border-radius: 50%;
    font-size: 0.85em;
    color: ${W.ink};
    background: ${W.ice};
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
    color: ${W.sub};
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
    background: ${W.accent};
  }
  &[data-off='true'] {
    opacity: 0.45;
  }

  ${Nt} {
    padding: 0.9em;
    .row > * {
      flex: 1;
    }
  }
`,Qt=t.textarea`
  width: 100%;
  height: 5.2em;
  padding: 0.6em 0.7em;
  border: 0;
  resize: none;
  font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
  font-size: 0.78em;
  line-height: 1.4;
  word-break: break-all;
  color: ${W.ice};
  background: ${W.bg};
  ${G(W.lineStrong)}

  &::placeholder {
    color: ${W.faint};
    font-family: inherit;
  }
  &:disabled {
    opacity: 0.6;
  }
`,$t=t.p`
  margin: 0;
  padding: 0.8em 1em;
  font-size: 0.88em;
  line-height: 1.5;
  color: ${W.sub};
  background: ${W.panelDeep};

  &[data-tone='wait'] {
    color: ${W.ice};
  }
  &[data-tone='bad'] {
    color: ${W.red};
    ${G(`rgba(239, 111, 108, 0.35)`)}
  }
`,en=(e,t=null)=>({role:e,kind:t,round:1,guestFirst:!1,game:t?H[t].init():null,peerName:null,started:!1,ask:null,resigned:null,notice:null,emote:null,mismatch:!1,epoch:0}),tn=e=>e.role===`guest`===e.guestFirst?0:1,nn=e=>H[e.kind],rn=e=>nn(e).toMove(e.game),an=e=>!!e.resigned||!!e.game&&nn(e).winner(e.game)!==null,on=e=>e.started&&!!e.game&&!an(e)&&rn(e)===tn(e),sn=e=>on(e)&&(e.ask?.by!==`me`||e.ask.what!==`undo`),cn=e=>({t:`start`,game:e.kind,guestFirst:e.guestFirst,round:e.round,e:e.epoch}),ln=(e,t)=>t===`me`==(e.role===`host`)?`host`:`guest`;function un(e){let t={...e,epoch:e.epoch+1};return{s:t,send:[{t:`sync`,game:t.kind,moves:t.game.moves,guestFirst:t.guestFirst,round:t.round,resigned:t.resigned?ln(t,t.resigned):null,ask:t.ask?{what:t.ask.what,by:ln(t,t.ask.by)}:null,e:t.epoch}]}}var dn=e=>e.role===`host`?un(e):{s:e,send:[{t:`syncReq`}]};function fn(e){let t={...e,round:e.round+1,guestFirst:!e.guestFirst,game:nn(e).init(),started:!0,ask:null,resigned:null,epoch:e.epoch+1};return{s:t,send:[cn(t)]}}function pn(e,t){let n=e.game;if(!n.moves.length)return e;let r=t===`me`?tn(e):1-tn(e),i=rn(e)===r?2:1;return n.moves.length>=i?{...e,game:bt(nn(e),n,i)}:e}var mn=e=>({t:`hello`,v:5,name:e});function hn(e,t){let n=(t=e,n=[])=>({s:t,send:n});switch(t.t){case`hello`:{if(t.v!==5)return n({...e,peerName:t.name,mismatch:!0});let r={...e,peerName:t.name};return e.role===`host`?e.started?un(r):n({...r,started:!0},[cn(r)]):n(r)}case`start`:return e.role===`guest`?n({...e,kind:t.game,round:t.round,guestFirst:t.guestFirst,game:H[t.game].init(),started:!0,ask:null,resigned:null,epoch:t.e}):n();case`move`:{let r=1-tn(e),i=e.started&&e.game&&t.r===e.round&&(e.role===`guest`||t.e===e.epoch)&&!an(e)&&rn(e)===r&&t.n===e.game.moves.length?nn(e).play(e.game,t.i):null;return i?n({...e,game:i,ask:e.ask?.what===`undo`?null:e.ask}):dn(e)}case`syncReq`:return e.role===`host`&&e.started?un(e):n();case`sync`:if(e.role!==`guest`)return n();try{let r=H[t.game].replay(t.moves),i=e=>e===`guest`?`me`:`peer`;return n({...e,kind:t.game,game:r,round:t.round,guestFirst:t.guestFirst,started:!0,ask:t.ask?{what:t.ask.what,by:i(t.ask.by)}:null,resigned:t.resigned?i(t.resigned):null,epoch:t.e})}catch{return n()}case`ask`:return!e.started||!e.game||t.r!==e.round||e.role===`host`&&t.e!==e.epoch||t.what===`undo`&&(t.n!==e.game.moves.length||an(e))?n():e.ask?.by===`me`?e.ask.what===`rematch`&&t.what===`rematch`?e.role===`host`?fn(e):n():e.role===`host`?n(e,[{t:`answer`,what:t.what,ok:!1,r:t.r,n:t.n,e:e.epoch}]):n(e,[{t:`syncReq`}]):n({...e,ask:{what:t.what,by:`peer`}});case`answer`:return e.ask?.by!==`me`||e.ask.what!==t.what||t.r!==e.round?t.ok&&t.what===`undo`&&t.r===e.round?dn(e):n():e.role===`host`&&t.e!==e.epoch?n():t.ok?t.what===`undo`?t.n===e.game.moves.length?n({...pn(e,`me`),ask:null}):dn({...e,ask:null}):e.role===`host`?fn(e):n({...e,ask:null}):n({...e,ask:null,notice:t.what===`undo`?`상대가 무르기를 거절했어요`:`상대가 새 판을 거절했어요`});case`resign`:return t.r===e.round?e.role===`host`&&t.e!==e.epoch?n():an(e)?e.role===`host`?un(e):n():n({...e,resigned:`peer`,ask:e.ask?.what===`undo`?null:e.ask}):dn(e);case`emote`:return n({...e,emote:{id:t.id,by:`peer`,at:Date.now()}})}}function gn(e,t){let n={s:e,send:[]};switch(t.t){case`place`:{if(!sn(e))return n;let r=nn(e).play(e.game,t.i);if(!r)return n;let i={t:`move`,i:t.i,n:e.game.moves.length,r:e.round,e:e.epoch};return e.ask?.by===`peer`&&e.ask.what===`undo`?{s:{...e,game:r,ask:null},send:[{t:`answer`,what:`undo`,ok:!1,r:e.round,n:e.game.moves.length,e:e.epoch},i]}:{s:{...e,game:r},send:[i]}}case`ask`:{if(e.ask||!e.started||!e.game)return n;let r=e.game.moves.some((t,n)=>n%2===tn(e));return t.what===`undo`&&(an(e)||!r)?n:{s:{...e,ask:{what:t.what,by:`me`}},send:[{t:`ask`,what:t.what,r:e.round,n:e.game.moves.length,e:e.epoch}]}}case`reply`:{if(e.ask?.by!==`peer`)return n;let r=e.ask.what,i={t:`answer`,what:r,ok:t.ok,r:e.round,n:e.game.moves.length,e:e.epoch};if(!t.ok)return{s:{...e,ask:null},send:[i]};if(r===`undo`)return{s:{...pn(e,`peer`),ask:null},send:[i]};if(e.role===`host`){let t=fn(e);return{s:t.s,send:[i,...t.send]}}return{s:{...e,ask:null},send:[i]}}case`resign`:return an(e)||!e.started?n:{s:{...e,resigned:`me`,ask:e.ask?.what===`undo`?null:e.ask},send:[{t:`resign`,r:e.round,e:e.epoch}]};case`emote`:return{s:{...e,emote:{id:t.id,by:`me`,at:Date.now()}},send:[{t:`emote`,id:t.id}]};case`dismiss`:return{s:{...e,notice:null},send:[]}}}var _n=e=>e.kind&&e.game&&e.started?{role:e.role,kind:e.kind,round:e.round,guestFirst:e.guestFirst,moves:e.game.moves,resigned:e.resigned,peerName:e.peerName}:null;function vn(e){if(!e||typeof e!=`object`)return null;let t=e;if(t.role!==`host`&&t.role!==`guest`||!(t.kind in H)||typeof t.guestFirst!=`boolean`||!Number.isInteger(t.round)||t.round<1||!Array.isArray(t.moves)||t.resigned!==null&&t.resigned!==`me`&&t.resigned!==`peer`)return null;try{return{...en(t.role,t.kind),round:t.round,guestFirst:t.guestFirst,game:H[t.kind].replay(t.moves),started:!0,resigned:t.resigned,peerName:typeof t.peerName==`string`?t.peerName.slice(0,16):null}}catch{return null}}var J={name:`ice-board/name`,level:`ice-board/level`,game:`ice-board/game`,flat:`ice-board/flat`,buzz:`ice-board/buzz`,local:`ice-board/save/local`,ai:`ice-board/save/ai`,online:`ice-board/save/online`,screen:`ice-board/screen`};function Y(e){try{let t=localStorage.getItem(e);return t===null?null:JSON.parse(t)}catch{return null}}function yn(e,t){try{t===null?localStorage.removeItem(e):localStorage.setItem(e,JSON.stringify(t))}catch{}}var bn=e=>e===`easy`||e===`normal`||e===`hard`,xn=e=>Array.isArray(e)&&e.length<=2e3&&e.every(Number.isInteger);function Sn(e,t){if(!xn(t))return null;try{return H[e].replay(t)}catch{return null}}var Cn=()=>{let e=Y(J.name);return typeof e==`string`?e.slice(0,16):``},wn=e=>yn(J.name,e.slice(0,16)),Tn=()=>{let e=Y(J.level);return bn(e)?e:`normal`},En=e=>yn(J.level,e),Dn=()=>{let e=Y(J.game);return yt(e)?e:`omok`},On=e=>yn(J.game,e),kn=()=>Y(J.flat)===!0,An=e=>yn(J.flat,e),jn=()=>Y(J.buzz)!==!1,Mn=e=>yn(J.buzz,e);function Nn(e){let t=Y(J.local);return t&&typeof t==`object`?Sn(e,t[e]):null}function Pn(e,t){let n=Y(J.local)??{};yn(J.local,{...typeof n==`object`?n:{},[e]:t&&t.moves.length?t.moves:void 0})}function Fn(){let e=Y(J.ai);if(!e||!yt(e.kind)||!bn(e.level)||e.me!==0&&e.me!==1)return null;let t=Sn(e.kind,e.moves);return t?{kind:e.kind,level:e.level,me:e.me,game:t}:null}var In=e=>yn(J.ai,e&&{kind:e.kind,level:e.level,me:e.me,moves:e.game.moves});function Ln(){return vn(Y(J.online))}function Rn(e){let t=e?_n(e):null;yn(J.online,t)}function zn(){let e=Y(J.screen);return e?.t===`ai`?{t:`ai`}:e?.t===`local`&&yt(e.kind)?{t:`local`,kind:e.kind}:null}var Bn=e=>yn(J.screen,e),Vn=[`omok`,`chess`,`janggi`],Hn=[{id:`easy`,name:`쉬움`},{id:`normal`,name:`보통`},{id:`hard`,name:`어려움`}];function Un({name:e,onName:t,level:n,onLevel:r,kind:i,onKind:a,onPick:o,onResume:s}){let[c,u]=(0,l.useState)(jn),d=typeof navigator<`u`&&`vibrate`in navigator,f=Fn(),p=f&&H[f.kind].winner(f.game)===null&&f.game.moves.length>0?f:null,m=Ln(),h=m&&!an(m)?m:null,g=Object.fromEntries(Hn.map(e=>[e.id,e.name]));return(0,q.jsxs)(Wn,{children:[(0,q.jsx)(`header`,{children:(0,q.jsx)(`h1`,{children:`ICE BOARD`})}),(p||h)&&(0,q.jsxs)(`section`,{className:`resume`,"aria-label":`이어하기`,children:[p&&(0,q.jsxs)(K,{$tone:`ice`,onClick:()=>s({t:`ai`,save:p}),children:[`이어하기 · `,H[p.kind].name,` 컴퓨터`,` `,g[p.level],` (`,p.game.moves.length,`수)`]}),h&&h.kind&&(0,q.jsxs)(K,{onClick:()=>s({t:`online`,session:h}),children:[`다시 연결 · `,H[h.kind].name,` 온라인`,h.peerName?` (${h.peerName})`:``,` (`,h.game?.moves.length??0,`수)`]})]}),(0,q.jsx)(`section`,{className:`games`,role:`radiogroup`,"aria-label":`게임`,children:Vn.map(e=>(0,q.jsx)(`button`,{className:`game`,role:`radio`,"aria-checked":e===i,"data-on":e===i,onClick:()=>a(e),children:(0,q.jsx)(`b`,{children:H[e].name})},e))}),(0,q.jsxs)(`section`,{className:`modes`,children:[(0,q.jsxs)(`div`,{className:`ai`,children:[(0,q.jsx)(K,{$tone:`ice`,onClick:()=>o(`ai`),children:`컴퓨터와`}),(0,q.jsx)(`div`,{className:`levels`,role:`radiogroup`,"aria-label":`컴퓨터 난이도`,children:Hn.map(e=>(0,q.jsx)(`button`,{role:`radio`,"aria-checked":n===e.id,"data-on":n===e.id,onClick:()=>r(e.id),children:e.name},e.id))})]}),(0,q.jsx)(K,{onClick:()=>o(`local`),children:`한 화면에서 둘이`}),(0,q.jsxs)(`div`,{className:`online`,children:[(0,q.jsx)(K,{onClick:()=>o(`host`),children:`방 만들기`}),(0,q.jsx)(K,{onClick:()=>o(`guest`),children:`초대받아 들어가기`})]}),(0,q.jsxs)(`label`,{className:`name`,children:[(0,q.jsx)(`span`,{children:`온라인 이름`}),(0,q.jsx)(`input`,{value:e,maxLength:16,placeholder:`이름`,onChange:e=>t(e.target.value)})]}),d&&(0,q.jsxs)(`button`,{className:`toggle`,role:`switch`,"aria-checked":c,onClick:()=>{Mn(!c),u(!c)},children:[`진동 `,c?`켜짐`:`꺼짐`]})]}),(0,q.jsxs)(`footer`,{children:[`v`,`0.1.0`]})]})}var Wn=t.main`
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
      color: ${W.accent};
    }
    h1 {
      margin: 0;
      font-size: 3.2em;
      font-weight: 400;
      line-height: 1;
      color: ${W.ice};
      /* 도트 글자 그림자: 아래로 두 칸 짙은 얼음색 (얼음 덩어리처럼) */
      text-shadow:
        0 3px 0 ${W.iceDeep},
        0 6px 0 #2f6591;
    }
    p {
      margin: 0;
      line-height: 1.6;
      color: ${W.sub};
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
    grid-template-columns: repeat(3, 1fr);
    gap: 0.5em;
  }
  .game {
    border: 0;
    text-align: left;
    cursor: pointer;
    color: ${W.text};
    display: flex;
    flex-direction: column;
    gap: 0.25em;
    padding: 0.8em;
    ${Ft}
    b {
      font-size: 1.05em;
    }
    small {
      font-size: 0.72em;
      line-height: 1.4;
      color: ${W.sub};
    }
  }
  .game[data-ready='false'] {
    opacity: 0.4;
  }
  .game[data-on='true'] {
    ${G(W.accent)}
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
      color: ${W.sub};
      background: ${W.panelDeep};
      ${G(W.line)}
    }
    button[data-on='true'] {
      color: ${W.ink};
      background: ${W.accent};
      ${G(`#ffffff`)}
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
    color: ${W.sub};
    input {
      flex: 1;
      min-width: 0;
      padding: 0.55em 0.7em;
      border: 0;
      color: ${W.text};
      background: ${W.panelDeep};
      ${G(W.line)}
    }
  }

  .toggle {
    align-self: flex-start;
    padding: 0.2em 0;
    border: 0;
    font: inherit;
    font-size: 0.85em;
    color: ${W.sub};
    background: none;
    cursor: pointer;
    &[aria-checked='false'] {
      color: ${W.faint};
    }
  }

  footer {
    margin-top: auto;
    font-size: 0.75em;
    color: ${W.faint};
  }

  ${Nt} {
    padding-top: 8vh;
    .games {
      grid-template-columns: repeat(3, 1fr);
    }
  }
`,Gn={p:100,n:320,b:330,r:500,q:900,k:0},Kn={p:[0,0,0,0,0,0,0,0,50,50,50,50,50,50,50,50,10,10,20,30,30,20,10,10,5,5,10,25,25,10,5,5,0,0,0,20,20,0,0,0,5,-5,-10,0,0,-10,-5,5,5,10,10,-20,-20,10,10,5,0,0,0,0,0,0,0,0],n:[-50,-40,-30,-30,-30,-30,-40,-50,-40,-20,0,0,0,0,-20,-40,-30,0,10,15,15,10,0,-30,-30,5,15,20,20,15,5,-30,-30,0,15,20,20,15,0,-30,-30,5,10,15,15,10,5,-30,-40,-20,0,5,5,0,-20,-40,-50,-40,-30,-30,-30,-30,-40,-50],b:[-20,-10,-10,-10,-10,-10,-10,-20,-10,0,0,0,0,0,0,-10,-10,0,5,10,10,5,0,-10,-10,5,5,10,10,5,5,-10,-10,0,10,10,10,10,0,-10,-10,10,10,10,10,10,10,-10,-10,5,0,0,0,0,5,-10,-20,-10,-10,-10,-10,-10,-10,-20],r:[0,0,0,0,0,0,0,0,5,10,10,10,10,10,10,5,-5,0,0,0,0,0,0,-5,-5,0,0,0,0,0,0,-5,-5,0,0,0,0,0,0,-5,-5,0,0,0,0,0,0,-5,-5,0,0,0,0,0,0,-5,0,0,0,5,5,0,0,0],q:[-20,-10,-10,-5,-5,-10,-10,-20,-10,0,0,0,0,0,0,-10,-10,0,5,5,5,5,0,-10,-5,0,5,5,5,5,0,-5,0,0,5,5,5,5,0,-5,-10,5,5,5,5,5,0,-10,-10,0,5,0,0,0,0,-10,-20,-10,-10,-5,-5,-10,-10,-20],k:[-30,-40,-40,-50,-50,-40,-40,-30,-30,-40,-40,-50,-50,-40,-40,-30,-30,-40,-40,-50,-50,-40,-40,-30,-30,-40,-40,-50,-50,-40,-40,-30,-20,-30,-30,-40,-40,-30,-30,-20,-10,-20,-20,-20,-20,-20,-20,-10,20,20,0,0,0,0,20,20,20,30,10,0,0,10,30,20]};function qn(e){let t=0;for(let n=0;n<64;n++){let r=e.b[n];if(!r)continue;let i=M(r),a=j(r)===`w`,o=Gn[i]+Kn[i][a?n:(7-(n>>3))*8+(n&7)];t+=a?o:-o}return e.turn===`w`?t:-t}function Jn(e,t){let n=t=>{let n=e.b[F(t)],r=ee(t)*1e3;return n&&(r+=Gn[M(n)]*10-Gn[M(e.b[P(t)])]),r};return t.map(e=>[e,n(e)]).sort((e,t)=>t[1]-e[1]).map(([e])=>e)}function Yn(e,t,n,r,i){r.nodes++;let a=qn(e);if(a>=n||i===0)return a;a>t&&(t=a);for(let a of Jn(e,ve(e,!0))){let o=ge(e,a),s=-Yn(e,-n,-t,r,i-1);if(_e(e,a,o),s>=n)return s;s>t&&(t=s)}return t}function Xn(e,t,n,r,i,a){if(!(++i.nodes&1023)&&performance.now()>i.deadline&&(i.stop=!0),i.stop)return 0;let o=ve(e);if(!o.length)return fe(e)?-1e5+a:0;if(e.half>=100)return 0;if(t===0)return Yn(e,n,r,i,4);let s=-1/0;for(let c of Jn(e,o)){let o=ge(e,c),l=-Xn(e,t-1,-r,-n,i,a+1);if(_e(e,c,o),i.stop)return s===-1/0?0:s;if(l>s&&(s=l),l>n&&(n=l),n>=r)break}return s}var Zn={easy:{depth:1,ms:300},normal:{depth:2,ms:600},hard:{depth:4,ms:1400}};function Qn(e,t,n=Math.random){let r={b:e.b.slice(),turn:e.turn,castle:e.castle,ep:e.ep,half:e.half},i=ve(r);if(t!==`hard`)for(let e=i.length-1;e>0;e--){let t=Math.floor(n()*(e+1));[i[e],i[t]]=[i[t],i[e]]}let a=Jn(r,i);if(!a.length)return-1;if(t===`easy`&&n()<.3)return a[Math.floor(n()*a.length)];let{depth:o,ms:s}=Zn[t],c={nodes:0,deadline:performance.now()+s,stop:!1},l=a[0];for(let e=1;e<=o;e++){let t=a[0],n=-1/0,i=-1/0,o=[l,...a.filter(e=>e!==l)];for(let a of o){let o=ge(r,a),s=-Xn(r,e-1,-1/0,-i,c,1);if(_e(r,a,o),c.stop)break;s>n&&(n=s,t=a),s>i&&(i=s)}if(c.stop)break;l=t}return l}function $n(e,t,n,r){let i=9-t,a=4-Math.abs(n-4);switch(e){case`p`:return(i>=4?15+(i-4)*8:0)+(i>=7&&n>=3&&n<=5?20:0);case`h`:return a*6-(n===0||n===8?15:0)+(i>=2?10:0);case`e`:return a*4+(i>=2?6:0);case`r`:return(i>=5?15:0)+(n===4?5:0);case`c`:return(r-20)*3+(i>=1?8:0);default:return 0}}function er(e){let t=0;for(let n of e.b)n&&t++;let n=0;for(let r=0;r<e.b.length;r++){let i=e.b[r];if(!i)continue;let a=R(i),o=je(i)===`c`,s=o?Le(r):9-Le(r),c=Ae[a]*100+$n(a,s,B(r),t);n+=o?c:-c}return n-=150,e.turn===`c`?n:-n}function tr(e,t){let n=t=>{let n=e.b[z(t)];return n?Ae[R(n)]*100-Ae[R(e.b[Pe(t)])]:0};return t.map(e=>[e,n(e)]).sort((e,t)=>t[1]-e[1]).map(([e])=>e)}function nr(e,t,n,r,i){r.nodes++;let a=er(e);if(a>=n||i===0)return a;a>t&&(t=a);for(let a of tr(e,et(e,!0))){let o=Qe(e,a),s=tt(e)?0:-nr(e,-n,-t,r,i-1);if($e(e,a,o),s>=n)return s;s>t&&(t=s)}return t}function rr(e,t,n,r,i,a){if(!(++i.nodes&1023)&&performance.now()>i.deadline&&(i.stop=!0),i.stop)return 0;let o=et(e);if(!o.length)return Ze(e)?-1e5+a:er(e);if(t===0)return nr(e,n,r,i,4);let s=-1/0;for(let c of tr(e,o)){let o=Qe(e,c),l=tt(e)?0:-rr(e,t-1,-r,-n,i,a+1);if($e(e,c,o),i.stop)return s===-1/0?0:s;if(l>s&&(s=l),l>n&&(n=l),n>=r)break}return s}var ir={easy:{depth:1,ms:300},normal:{depth:2,ms:700},hard:{depth:4,ms:1600}};function ar(e,t,n=Math.random){if(Ge(e))return Te+Math.floor(n()*4);let r={b:e.b.slice(),turn:e.turn},i=et(r);if(!i.length)return Ee;if(t!==`hard`)for(let e=i.length-1;e>0;e--){let t=Math.floor(n()*(e+1));[i[e],i[t]]=[i[t],i[e]]}let a=tr(r,i);if(t===`easy`&&n()<.3)return a[Math.floor(n()*a.length)];let{depth:o,ms:s}=ir[t],c={nodes:0,deadline:performance.now()+s,stop:!1},l=a[0];for(let e=1;e<=o;e++){let t=a[0],n=-1/0,i=-1/0,o=[l,...a.filter(e=>e!==l)];for(let a of o){let o=Qe(r,a),s=tt(r)?0:-rr(r,e-1,-1/0,-i,c,1);if($e(r,a,o),c.stop)break;s>n&&(n=s,t=a),s>i&&(i=s)}if(c.stop)break;l=t}return l}var or=[0,1,12,160,3e3,1e6],sr=or[5],cr=[[1,0],[0,1],[1,1],[1,-1]];function lr(e,t,n){let r=t%15,i=Math.floor(t/15),a=0;for(let[t,o]of cr)for(let s=-4;s<=0;s++){let c=0,l=!1;for(let a=0;a<5;a++){let u=r+(s+a)*t,d=i+(s+a)*o;if(!pt(u,d)){l=!0;break}let f=u===r&&d===i?n:e[d*15+u];if(f===n)c++;else if(f){l=!0;break}}l||(a+=or[c])}return a}function ur(e){let t=[],n=!1;for(let r=0;r<e.length;r++){if(e[r]){n=!0;continue}let i=r%15,a=Math.floor(r/15),o=!1;for(let t=-2;t<=2&&!o;t++)for(let n=-2;n<=2&&!o;n++){let r=i+n,s=a+t;pt(r,s)&&e[s*15+r]&&(o=!0)}o&&t.push(r)}return n?t:[112]}function dr(e,t,n=.92){let r=dt(t);return ur(e).map(i=>{let a=lr(e,i,t),o=lr(e,i,r);return{i,v:a>=sr?sr*2:a+o*n}}).sort((e,t)=>t.v-e.v)}function fr(e,t,n=2){let r=0;for(let i of ur(e))if(lr(e,i,t)>=sr&&++r>=n)break;return r}function pr(e,t,n){let r=dt(t);e[n]=t;let i=0,a=fr(e,t);if(a>=2)i=sr;else{let n=a===1?ur(e).find(n=>lr(e,n,t)>=sr):dr(e,r)[0]?.i;if(n!==void 0){if(e[n]=r,fr(e,r)>=2)i-=sr/2;else if(fr(e,r,1)===1)i-=or[4];else for(let n of dr(e,t).slice(0,5)){e[n.i]=t;let r=fr(e,t)>=2;if(e[n.i]=null,r){i+=sr/4;break}}e[n]=null}}return e[n]=null,i}function mr(e,t,n=Math.random){let r=e.turn,i=e.board.slice(),a=dr(i,r).filter(t=>mt(e,t.i));if(!a.length)return-1;if(a[0].v>=sr*2)return a[0].i;let o=a.find(e=>lr(i,e.i,dt(r))>=sr);if(o&&!(t===`easy`&&n()<.35))return o.i;if(t===`easy`){let e=a.slice(0,6);return e[Math.floor(n()*e.length)].i}if(t===`normal`)return a[0].i;let s=a[0],c=-1/0;for(let e of a.slice(0,10)){let t=e.v+pr(i,r,e.i);t>c&&(c=t,s=e)}return s.i}var hr=null,gr=!1,_r=new Map,vr=(e,t,n)=>e===`janggi`?ar(t,n):Qn(t,n),yr=0,br=new Map;function xr(){if(hr||gr||typeof Worker>`u`)return hr;try{hr=new Worker(new URL(new URL(`chessWorker-TfLmotdk.js`,import.meta.url).href,``+import.meta.url),{type:`module`}),hr.onmessage=e=>{br.get(e.data.id)?.(e.data.move),br.delete(e.data.id)},hr.onerror=()=>{hr?.terminate(),hr=null,gr=!0;for(let[e,t]of br){let n=_r.get(e);n&&t(vr(n.kind,n.game,n.level))}br.clear(),_r.clear()}}catch{hr=null}return hr}function Sr(e,t,n){if(e===`omok`)return Promise.resolve(mr(t,n));let r=xr();if(!r)return Promise.resolve(vr(e,t,n));let i=++yr;return new Promise(a=>{br.set(i,e=>{_r.delete(i),a(e)}),_r.set(i,{kind:e,game:t,level:n}),r.postMessage({id:i,kind:e,game:t,level:n})})}function Cr(e){let t=e?14:10,n=e?4:12,r=14*t+18,i={x:6,y:10,w:214,h:r};return{cw:14,ch:t,x0:i.x+9,y0:i.y+9,top:i,depth:n,w:226,h:10+r+n+14}}var wr=(e,t)=>({x:e.x0+t%15*e.cw,y:e.y0+Math.floor(t/15)*e.ch});function Tr(e,t,n){let r=Math.round((t-e.x0)/e.cw),i=Math.round((n-e.y0)/e.ch);return r<0||i<0||r>=15||i>=15?null:i*15+r|0}var X={ice0:`#eaf7ff`,ice1:`#d3ecfa`,ice2:`#bddff3`,ice3:`#a6d0ea`,groove:`#6f9cc0`,grooveLight:`#f4fbff`,face:[`#9bc9e6`,`#82b5d8`,`#6a9fc7`,`#5585b0`,`#43709a`],icicle:`#cfeaf9`,icicleDark:`#8dbadb`,snow:`#ffffff`,snowShade:`#cfe3f2`,shadow:`rgba(2, 8, 20, 0.55)`,mark:`#ff5f6d`,cursor:`#ffe27a`};function Er(e){let t=e|0;return()=>{t=t+0x6d2b79f5|0;let e=Math.imul(t^t>>>15,t|1);return e^=e+Math.imul(e^e>>>7,e|61),((e^e>>>14)>>>0)/4294967296}}var Z=(e,t,n,r,i=1,a=1)=>{e.fillStyle=r,e.fillRect(Math.round(t),Math.round(n),i,a)};function Dr(e,t){let n=t.x0+14*t.cw,r=t.y0+14*t.ch;for(let i=0;i<15;i++){let a=t.y0+i*t.ch,o=t.x0+i*t.cw;Z(e,t.x0,a+1,X.grooveLight,n-t.x0+1,1),Z(e,o+1,t.y0,X.grooveLight,1,r-t.y0+1)}for(let i=0;i<15;i++){let a=t.y0+i*t.ch,o=t.x0+i*t.cw;Z(e,t.x0,a,X.groove,n-t.x0+1,1),Z(e,o,t.y0,X.groove,1,r-t.y0+1)}for(let n of[3,7,11])for(let r of[3,7,11])Z(e,t.x0+r*t.cw-1,t.y0+n*t.ch-1,X.groove,3,3)}function Or(e,t=!0){let n=document.createElement(`canvas`);n.width=e.w,n.height=e.h;let r=n.getContext(`2d`),i=Er(1225),{x:a,y:o,w:s,h:c}=e.top;for(let t=0;t<4;t++)r.globalAlpha=.18+t*.08,Z(r,a+4+t*2,o+c+e.depth+3+t,`#020810`,s-8-t*4,4-t);r.globalAlpha=1;for(let t=0;t<e.depth;t++){let n=X.face[Math.min(X.face.length-1,Math.floor(t/e.depth*X.face.length))];Z(r,a,o+c+t,n,s,1)}for(let t=0;t<s;t+=3+Math.floor(i()*5)){let n=2+Math.floor(i()*(e.depth-3));Z(r,a+t,o+c+1+Math.floor(i()*3),`rgba(255,255,255,0.18)`,1,n)}Z(r,a,o+c,`#c4e4f6`,s,1);for(let t=3;t<s-3;t+=4+Math.floor(i()*7)){let n=2+Math.floor(i()*6);for(let i=0;i<n;i++){let s=i<n-2?2:1;Z(r,a+t,o+c+e.depth+i,i===0?X.icicle:i<n-1?X.icicleDark:X.icicle,s,1)}}Z(r,a,o,X.ice1,s,c);for(let e=0;e<s*c/9;e++){let e=a+Math.floor(i()*s),t=o+Math.floor(i()*c),n=i();Z(r,e,t,n<.45?X.ice0:n<.85?X.ice2:X.ice3,n<.2?2:1,1)}for(let e=0;e<5;e++){let e=a+4+Math.floor(i()*(s-8)),t=o+4+Math.floor(i()*(c-8));for(let n=0;n<7+Math.floor(i()*8)&&(Z(r,e,t,X.ice3),e+=i()<.5?1:-1,t+=+(i()<.6),!(e<a+2||e>a+s-3||t>o+c-3));n++);}Z(r,a,o,`#ffffff`,s,1),Z(r,a,o,`#ffffff`,1,c),Z(r,a+s-1,o,X.ice3,1,c),t&&Dr(r,e);let l=(e,t,n)=>{Z(r,e,t,X.snow,n,2),Z(r,e+1,t-1,X.snow,n-2,1),Z(r,e,t+2,X.snowShade,n,1)};l(a-1,o-1,9),l(a+s-8,o-1,9),l(a+Math.floor(s*.42),o-1,6);for(let e=0;e<s;e+=9+Math.floor(i()*12))Z(r,a+e,o+c-1,X.snow,3+Math.floor(i()*4),1);return n}function kr(e,t,n,r){Z(e,t,n,`#ffffff`),r&&(Z(e,t-1,n,`#bfe9ff`),Z(e,t+1,n,`#bfe9ff`),Z(e,t,n-1,`#bfe9ff`),Z(e,t,n+1,`#bfe9ff`))}function Ar(e){return Fr(e,11,.6).toDataURL()}function jr(e,t,n,r){let i=devicePixelRatio||1,a=Math.min(n*i/e,r*i/t),o=i>=2?Math.floor(a*4)/4:Math.floor(a);return Math.max(1,o)/i}function Mr(e,t,n,r,i=X.cursor){let a=Math.max(4,Math.round(6*r)),o=Math.max(2,Math.round(2*r));for(let r of[-1,1])for(let s of[-1,1]){let c=Math.round(t+r*a),l=Math.round(n+s*a*.75);Z(e,r<0?c:c-o+1,l,i,o,1),Z(e,c,s<0?l:l-o+1,i,1,o)}}var Nr=new Map,Pr={black:[`#04080f`,`#0a1424`,`#13233b`,`#1a304f`,`#24426a`,`#3a6a98`,`#9fe6ff`],white:[`#5c84a6`,`#8fb0cb`,`#b9d2e6`,`#d6e7f4`,`#ecf5fc`,`#ffffff`,`#ffffff`]};function Fr(e,t,n){let r=Math.round(n*20)/20,i=`disc${e}${t}x${r}`,a=Nr.get(i);if(a)return a;let o=Pr[e],s=t/2,c=Math.max(2,t*r/2),l=r>=.95?0:Math.max(1,Math.round(t*.15*Math.sqrt(1-r*r))),u=Math.ceil(c*2)+l,d=document.createElement(`canvas`);d.width=t,d.height=u;let f=d.getContext(`2d`),p=(e,t)=>((e+.5-s)/s)**2+((t+.5-c)/c)**2<=1,m=(e,t)=>((e+.5-s)/s)**2+((t+.5-c-l)/c)**2<=1,h=(e,t)=>t+.5>=c&&t+.5<=c+l&&Math.abs(e+.5-s)<=s,g=(e,n)=>e>=0&&n>=0&&e<t&&n<u&&(p(e,n)||m(e,n)||h(e,n));for(let e=0;e<u;e++)for(let n=0;n<t;n++)if(g(n,e)){if(!g(n-1,e)||!g(n+1,e)||!g(n,e-1)||!g(n,e+1))Z(f,n,e,o[0]);else if(p(n,e)){let t=(n+.5-s)/s,r=(e+.5-c)/c,i=t*t+r*r,a=-.45*t-.55*r+.6*(1-i);Z(f,n,e,o[a>.55?5:a>.15?4:3])}else{let t=Math.abs(n+.5-s)/s;Z(f,n,e,o[t>.75?1:2])}}let _=Math.round(s-s*.45),v=Math.round(c-c*.5);return Z(f,_,v,o[6],Math.max(1,Math.round(t*.18)),1),t>=11&&Z(f,_-1,v+1,o[6],1,1),Nr.set(i,d),d}function Ir(e,t,n,r,i,a,o=0,s=1,c=`all`,l=!0){let u=Math.max(5,Math.round(13*i))|1,d=Fr(t,u,a),f=Math.round(n-u/2),p=Math.round(r+u*a/2),m=p-d.height-Math.round(o);if(c!==`stone`&&s===1){l&&(e.save(),e.globalAlpha=.16*Math.max(.3,1-o/(12*i)),e.translate(f,p+Math.round(o*.6)),e.scale(1,-.6),e.drawImage(d,0,-d.height),e.restore());let t=Math.max(.55,1-o/(24*i)),r=u/2*1.02*t;zr(e,n+u*.08,p-u*a/2,r,Math.max(1,r*a),Math.max(.12,.36-o/(25*i)))}return c!==`under`&&(e.globalAlpha=s,e.drawImage(d,f,m),e.globalAlpha=1),{top:m,d:u}}function Lr(){let e=typeof matchMedia<`u`&&matchMedia(`(orientation: landscape) and (max-height: 540px)`).matches;return Math.max(200,innerHeight-(e?24:250))}function Rr(e=12){if(jn())try{navigator.vibrate?.(e)}catch{}}function zr(e,t,n,r,i,a){let o=(a,o)=>{let s=Math.max(1,r*a),c=Math.max(.6,i*a);e.globalAlpha=o,e.fillStyle=X.shadow;for(let r=Math.floor(-c);r<=Math.ceil(c);r++){let i=(r+.5)/c;if(Math.abs(i)>1)continue;let a=Math.round(s*Math.sqrt(1-i*i));a>0&&e.fillRect(Math.round(t)-a,Math.round(n)+r,a*2,1)}};o(1,a*.45),o(.68,a*.6),e.globalAlpha=1}var Br=(e,t)=>e[0]*t[0]+e[1]*t[1]+e[2]*t[2],Vr=(e,t)=>[e[0]-t[0],e[1]-t[1],e[2]-t[2]],Hr=e=>{let t=Math.hypot(e[0],e[1],e[2]);return[e[0]/t,e[1]/t,e[2]/t]};function Ur(e,t,n,r,i){let a=t/e,o=[0,1.05*a+.25,-.62],s=Hr(Vr([0,0,a*.42],o)),c=[1,0,0],l=[0,s[2],-s[1]],u=(e,t,n)=>{let r=Vr([e-.5,n,(1-t)*a],o),i=Br(r,s);return{x:Br(r,c)/i,y:-Br(r,l)/i}},d=n/(u(1,1,0).x-u(0,1,0).x),f=u(0,0,0).y*d,p=u(0,1,-.045).y*d,m=Math.ceil(n+8),h=Math.ceil(p-f+r+i),g=m/2,_=r-f,v=(e,t,n=0)=>{let r=u(e,t,n);return{x:g+r.x*d,y:_+r.y*d}};return{w:m,h,thick:.045,project:v,scaleAt:(t,n)=>v(t+.5/e,n).x-v(t-.5/e,n).x,squashAt(e,t){let n=.02,r=v(e+n,t).x-v(e-n,t).x,i=v(e,t+n/a).y-v(e,t-n/a).y;return Math.min(1,Math.max(.2,i/r))},unproject(e,t){let n=(e-g)/d,r=-(t-_)/d,i=[s[0]+n*c[0]+r*l[0],s[1]+n*c[1]+r*l[1],s[2]+n*c[2]+r*l[2]];if(i[1]>=0)return null;let u=-o[1]/i[1],f=o[0]+u*i[0],p=o[2]+u*i[2],m=f+.5,h=1-p/a;return m>=0&&m<=1&&h>=0&&h<=1?{u:m,v:h}:null}}}var Wr=e=>[1,3,5].map(t=>parseInt(e.slice(t,t+2),16));function Gr(e,t,n,r,i,a,o){let s=document.createElement(`canvas`);s.width=e.w,s.height=e.h;let c=s.getContext(`2d`),l=t.getContext(`2d`).getImageData(0,0,t.width,t.height).data,u=c.createImageData(e.w,e.h),d=u.data,f=new Set(r.map(e=>Wr(e).join(`,`))),p=(e,r)=>{let i=Math.min(n.w-1,Math.max(0,Math.floor(e*n.w)))+n.x,a=((Math.min(n.h-1,Math.max(0,Math.floor(r*n.h)))+n.y)*t.width+i)*4;return[l[a],l[a+1],l[a+2]]},m=e.project(0,1,-e.thick),h=e.project(1,1,-e.thick);for(let e=0;e<6;e++){c.globalAlpha=.08+e*.05,c.fillStyle=`#020810`;let t=e*3;c.fillRect(Math.round(m.x+t),Math.round(m.y+2+e),Math.round(h.x-m.x-t*2),3)}c.globalAlpha=1;let g=c.getImageData(0,0,e.w,e.h).data;d.set(g);let _=e.project(0,0),v=Math.floor(_.y),y=Math.ceil(e.project(0,1).y),b=[.2,.5,.8];for(let t=v;t<=y;t++)for(let n=0;n<e.w;n++){let r=e.unproject(n+.5,t+.5);if(!r)continue;let i=0,a=null;for(let r of b)for(let o of b){let s=e.unproject(n+o,t+r);if(!s)continue;let c=p(s.u,s.v);f.has(c.join(`,`))&&(i++,a=c)}let o=i>=2&&a?a:p(r.u,r.v),s=.9+.1*r.v,c=(t*e.w+n)*4;d[c]=o[0]*s,d[c+1]=o[1]*s,d[c+2]=o[2]*s,d[c+3]=255}c.putImageData(u,0,0),o?.(c);let x=e.project(0,1).y,S=Math.max(2,Math.round(m.y-x));for(let t=0;t<=S;t++){let n=-e.thick*(t/S),r=e.project(0,1,n),a=e.project(1,1,n);c.fillStyle=t===0?`#d4edfb`:i[Math.min(i.length-1,Math.floor(t/(S+1)*i.length))],c.fillRect(Math.round(r.x),Math.round(r.y),Math.round(a.x-r.x),1)}let C=9,w=()=>(C=C*16807%0x7fffffff)/0x7fffffff;for(let t=.01;t<.99;t+=.012+w()*.03){let n=e.project(t,1,-e.thick*.2);c.fillStyle=`rgba(255,255,255,0.16)`,c.fillRect(Math.round(n.x),Math.round(n.y),1,Math.max(1,Math.round(S*(.3+w()*.6))))}for(let t=.02;t<.98;t+=.02+w()*.045){let n=e.project(t,1,-e.thick),r=2+Math.floor(w()*7);for(let e=0;e<r;e++)c.fillStyle=e<r-1?a[1]:a[0],c.fillRect(Math.round(n.x),Math.round(n.y)+e,e<r-2?2:1,1);c.fillStyle=a[0],c.fillRect(Math.round(n.x),Math.round(n.y),1,Math.max(1,r-2))}for(let t=0;t<=60;t++){let n=t/60,r=e.project(n,0);c.fillStyle=`#ffffff`,c.fillRect(Math.round(r.x),Math.round(r.y),1,1)}for(let t=0;t<=80;t++){let n=t/80,r=e.project(0,n),i=e.project(1,n);c.fillStyle=`rgba(255,255,255,0.85)`,c.fillRect(Math.round(r.x),Math.round(r.y),1,1),c.fillStyle=`rgba(120,170,210,0.9)`,c.fillRect(Math.round(i.x)-1,Math.round(i.y),1,1)}let T=(t,n)=>{let r=e.project(t,n),i=Math.max(4,Math.round(e.scaleAt(t,n)*7));c.fillStyle=`#ffffff`,c.fillRect(Math.round(r.x-i/2),Math.round(r.y)-1,i,2),c.fillRect(Math.round(r.x-i/2)+1,Math.round(r.y)-2,i-2,1),c.fillStyle=`#cfe3f2`,c.fillRect(Math.round(r.x-i/2),Math.round(r.y)+1,i,1)};return T(.02,.01),T(.98,.01),T(.02,.995),T(.98,.995),s}function Kr(e,t,n,r,i,a,o){let s=t.project(n,r),c=t.project(i,a);if(e.fillStyle=o,Math.abs(c.y-s.y)<.5){e.fillRect(Math.round(Math.min(s.x,c.x)),Math.round(s.y),Math.round(Math.abs(c.x-s.x))+1,1);return}let l=Math.ceil(Math.max(Math.abs(c.x-s.x),Math.abs(c.y-s.y)));for(let t=0;t<=l;t++){let n=t/l;e.fillRect(Math.round(s.x+(c.x-s.x)*n),Math.round(s.y+(c.y-s.y)*n),1,1)}}var qr=`#2f6591`,Jr=[`#ffffff`,`#e4f6ff`,`#bfe8ff`,`#8fd2f5`,`#5fb4e6`],Yr={shatter:900,ring:650,crystals:1e9,snow:2600,line:900},Xr=e=>e[Math.floor(Math.random()*e.length)],Zr=new WeakMap;function Qr(e){let t=Zr.get(e);if(t)return t;let n=document.createElement(`canvas`);n.width=e.width,n.height=e.height;let r=n.getContext(`2d`);r.drawImage(e,0,0),r.globalCompositeOperation=`source-atop`,r.fillStyle=`rgba(190, 236, 255, 0.62)`,r.fillRect(0,0,n.width,n.height),r.fillStyle=`rgba(255, 255, 255, 0.85)`;for(let e=-n.height;e<n.width;e+=5)for(let t=0;t<n.height;t++)(t+e)%9==0&&r.fillRect(e+t*.5,t,1,1);return Zr.set(e,n),n}function $r(e,t,n,r){let i=[],a=18+Math.floor(r.width/2);for(let e=0;e<a;e++){let e=Math.random()*Math.PI*2,a=25+Math.random()*55;i.push({x:t+(Math.random()-.5)*r.width*.6,y:n-Math.random()*r.height*.8,vx:Math.cos(e)*a,vy:Math.sin(e)*a-40,c:Xr(Jr),s:Math.random()<.3?2:1})}return{kind:`shatter`,t0:e,x:t,y:n,sprite:r,shards:i}}var ei=(e,t,n,r,i)=>({kind:`ring`,t0:e,x:t,y:n,r,q:i});function ti(e,t,n,r){return{kind:`crystals`,t0:e,x:t,y:n,k:r,spikes:Array.from({length:9},(e,t)=>({a:t/9*Math.PI*2+Math.random()*.4,len:(5+Math.random()*6)*r}))}}function ni(e,t,n){return{kind:`snow`,t0:e,w:t,h:n,flakes:Array.from({length:Math.round(t*n/500)},()=>({x:Math.random()*t,y:-Math.random()*n*.8,v:25+Math.random()*35,d:Math.random()*6}))}}var ri=(e,t,n)=>({kind:`line`,t0:e,a:t,b:n}),ii=(e,t,n,r,i=1,a=1)=>{e.fillStyle=r,e.fillRect(Math.round(t),Math.round(n),i,a)};function ai(e,t,n){let r=[];for(let i of t){let t=n-i.t0;if(t>Yr[i.kind]||(r.push(i),t<0))continue;let a=t/Yr[i.kind];switch(i.kind){case`shatter`:{if(t<180){let n=Qr(i.sprite);e.drawImage(n,Math.round(i.x-n.width/2),Math.round(i.y-n.height+1)),e.fillStyle=`#ffffff`;let r=i.x,a=i.y-n.height*.55,o=t/180;for(let t=0;t<4;t++){let i=t*1.7+.4;for(let t=0;t<n.width*.45*o;t++)e.fillRect(Math.round(r+Math.cos(i)*t+Math.sin(t*1.3)*.6),Math.round(a+Math.sin(i)*t),1,1)}break}let n=(t-180)/1e3;e.globalAlpha=Math.max(0,1-(t-180)/(Yr.shatter-180));for(let t of i.shards){let r=t.x+t.vx*n,i=t.y+t.vy*n+160*n*n;ii(e,r,i+1,qr,t.s,t.s),ii(e,r,i,t.c,t.s,t.s)}e.globalAlpha=1;break}case`ring`:{let t=3+i.r*a;e.globalAlpha=1-a;let n=Math.max(12,Math.round(t*3));for(let r of[0,1])for(let a=0;a<n;a++){let o=a/n*Math.PI*2,s=i.x+Math.cos(o)*t,c=i.y+Math.sin(o)*t*i.q;r===0?ii(e,s,c+1,qr):ii(e,s,c,a%3==0?`#ffffff`:`#bfe8ff`)}e.globalAlpha=1;break}case`crystals`:{let n=Math.min(1,t/500);for(let t of i.spikes){let r=t.len*n;for(let n=0;n<r;n++)ii(e,i.x+Math.cos(t.a)*n,i.y+Math.sin(t.a)*n*.45-n*.6,n>r-2?`#ffffff`:n%2?`#bfe8ff`:`#8fd2f5`)}Math.sin(t/120)>.6&&ii(e,i.x+Math.sin(t/300)*6*i.k,i.y-9*i.k,`#ffffff`,1,1);break}case`snow`:{let n=t/1e3;e.globalAlpha=Math.min(1,(Yr.snow-t)/600);for(let t of i.flakes){let r=t.y+t.v*n;r<0||r>i.h||ii(e,t.x+Math.sin(n*2+t.d)*3,r,t.d>4?`#ffffff`:`#d4efff`)}e.globalAlpha=1;break}case`line`:{let n=Math.ceil(Math.hypot(i.b.x-i.a.x,i.b.y-i.a.y)),r=Math.min(1,t/450)*n,a=Math.min(1,(Yr.line-t)/500);for(let o=0;o<=r;o++){let s=i.a.x+(i.b.x-i.a.x)*o/n,c=i.a.y+(i.b.y-i.a.y)*o/n,l=r-o<5&&r<n;e.globalAlpha=l?1:a*.9,ii(e,s,c-2,qr,1,4),ii(e,s,c-1,l||(o+Math.floor(t/80))%7==0?`#ffffff`:`#bfe8ff`,1,2)}e.globalAlpha=1;break}}}return r}function oi(e,t,n){let[r,i]=(0,l.useState)(2);return(0,l.useEffect)(()=>{let r=n.current;if(!r)return;let a=()=>i(jr(e,t,r.clientWidth,Lr()));a();let o=new ResizeObserver(a);return o.observe(r),addEventListener(`resize`,a),()=>{o.disconnect(),removeEventListener(`resize`,a)}},[e,t,n]),r}var si=e=>t=>{let n=[e.project(0,0),e.project(1,0),e.project(1,1),e.project(0,1)];t.beginPath(),t.moveTo(n[0].x,n[0].y);for(let e of n.slice(1))t.lineTo(e.x,e.y);t.closePath(),t.clip()};function ci(e,t,n){for(let r=e.length-1;r>=0;r--){let i=e[r],a=Math.floor(t-i.left),o=Math.floor(n-i.top);if(!(a<0||o<0||a>=i.w||o>=i.h)&&i.sprite.getContext(`2d`).getImageData(a,o,1,1).data[3]>0)return i.sq}return null}function li(e,t,n,r,i,a){return e===`capture`?a?[$r(t,n.x,n.y,a),ei(t,n.x,n.y,r*.8,n.q)]:[]:e===`check`?[ei(t,n.x,n.y,r*1.1,n.q),ei(t+160,n.x,n.y,r*.8,n.q)]:[ei(t,n.x,n.y,r*1.6,n.q),ti(t,n.x,n.y,n.k),ni(t,i.w,i.h)]}var ui=t.div`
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
    outline: 2px dashed ${W.accent};
    outline-offset: 4px;
  }
`;function di(){let[e,t]=(0,l.useState)(null),n=(0,l.useCallback)((e,n=!1)=>t({text:e,big:n,key:performance.now()}),[]);return(0,l.useEffect)(()=>{if(!e)return;let n=setTimeout(()=>t(null),e.big?2400:1100);return()=>clearTimeout(n)},[e]),[e&&(0,q.jsx)(mi,{"data-big":e.big,role:`status`,children:e.text},e.key),n,(0,l.useCallback)(()=>t(null),[])]}var fi=r`
  0% { opacity: 0; transform: translate(-50%, -50%) scale(1.8); }
  12% { opacity: 1; transform: translate(-50%, -50%) scale(0.92); }
  20% { transform: translate(-50%, -50%) scale(1.04); }
  28%, 80% { opacity: 1; transform: translate(-50%, -50%) scale(1); }
  100% { opacity: 0; transform: translate(-50%, -62%) scale(1); }
`,pi=r`
  0%, 100% { color: #e9f7ff; }
  50% { color: #ffffff; }
`,mi=t.div`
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
    ${fi} 1.1s steps(18) forwards,
    ${pi} 0.4s steps(2) infinite;
  &[data-big='true'] {
    font-size: 3em;
    animation:
      ${fi} 2.4s steps(30) forwards,
      ${pi} 0.4s steps(2) infinite;
  }
  @media (prefers-reduced-motion: reduce) {
    animation: none;
    transform: translate(-50%, -50%);
  }
`,hi=112,gi=24;function _i(e){let t=Cr(!0),n=Or(t,e);if(e)return{w:t.w,h:t.h,image:n,at:e=>({...wr(t,e),k:1,q:1}),hit:(e,n)=>Tr(t,e,n),reflect:!1,clip:()=>{}};let{x:r,y:i,w:a,h:o}=t.top,s=Ur(a,o,Math.round(a*1.32),10,26),c=e=>{let n=wr(t,e);return{u:(n.x+.5-r)/a,v:(n.y+.5-i)/o}},l=Gr(s,n,t.top,[],X.face,[X.icicle,X.icicleDark],e=>{let t=c(0),n=c(224);for(let r=0;r<15;r++){let i=c(r*15).v,a=c(r).u,o=s.project(t.u,i),l=s.project(n.u,i);e.fillStyle=X.grooveLight,e.fillRect(Math.round(o.x),Math.round(o.y)+1,Math.round(l.x-o.x)+1,1),Kr(e,s,t.u,i,n.u,i,X.groove),Kr(e,s,a,t.v,a,n.v,X.groove)}for(let t of[3,7,11])for(let n of[3,7,11]){let r=c(t*15+n),i=s.project(r.u,r.v),a=Math.max(2,Math.round(3*s.scaleAt(r.u,r.v)));e.fillStyle=X.groove,e.fillRect(Math.round(i.x-a/2),Math.round(i.y-a/2),a,a)}});return{w:s.w,h:s.h,image:l,at(e){let{u:t,v:n}=c(e);return{...s.project(t,n),k:s.scaleAt(t,n),q:s.squashAt(t,n)}},hit(e,n){let c=s.unproject(e,n);return c?Tr(t,r+c.u*a-.5,i+c.v*o-.5):null},reflect:!0,clip:si(s)}}function vi({game:e,playable:t,onPlace:n,flat:r=!1}){let i=(0,l.useMemo)(()=>_i(r),[r]),a=(0,l.useRef)(null),o=(0,l.useRef)(null),s=oi(i.w,i.h,a),[c,u]=(0,l.useState)(null),[d,f]=(0,l.useState)(null),[p,m]=(0,l.useState)(null),h=(0,l.useRef)({game:e,ghost:null,pending:null,cursor:null,dropAt:0,won:!1,clearFx:!1}),g=t?d??p??c:null;h.current.game=e,h.current.ghost=g!==null&&!e.board[g]?g:null,h.current.pending=d,h.current.cursor=p;let _=e.moves.length,[v,y,b]=di(),x=(0,l.useRef)(_);(0,l.useEffect)(()=>{h.current.dropAt=performance.now(),f(null);let e=x.current;x.current=_,_===e+1?h.current.game.line&&(h.current.won=!0,y(`오목!`,!0)):(h.current.won=!1,h.current.clearFx=!0,b())},[_,y,b]),(0,l.useEffect)(()=>f(null),[t]),(0,l.useEffect)(()=>{let e=o.current;if(!e)return;let t=e.getContext(`2d`);t.imageSmoothingEnabled=!1;let n=0,r=0,a=matchMedia(`(prefers-reduced-motion: reduce)`).matches,s=[],c=e=>{if(n=requestAnimationFrame(c),e-r<1e3/gi)return;r=e;let{game:o,ghost:l,pending:u,cursor:d,dropAt:f}=h.current,p=e/1e3;t.clearRect(0,0,i.w,i.h),t.drawImage(i.image,0,0);let m=o.moves.at(-1),g=new Set(o.line??[]),_=e-f,v=new Map;for(let e=0;e<15;e++)for(let n=0;n<15;n++){let r=e*15+n,s=o.board[r],c=i.at(r);if(s){let o=0;if(r===m&&_<260&&!a){let e=_/260;o=e<.7?18*c.k*(1-e/.7)**2:2*c.k*Math.sin((e-.7)/.3*Math.PI)}g.has(r)&&!a&&(o=(1.5+1.5*Math.sin(p*6+n*.9+e*.9))*c.k),t.save(),i.clip(t),Ir(t,s,c.x,c.y,c.k,c.q,o,1,`under`,i.reflect),t.restore();let l=Ir(t,s,c.x,c.y,c.k,c.q,o,1,`stone`);v.set(r,l.top)}else if(r===l){let e=r===u?.55+.25*Math.sin(p*8):.45;Ir(t,o.turn,c.x,c.y,c.k,c.q,0,e,`stone`)}}if(m!==void 0&&_<420&&_>160&&!a){let e=i.at(m),n=(_-160)/260;t.fillStyle=X.snow;for(let r of[-1,1])t.fillRect(Math.round(e.x+r*(6+n*5)*e.k),Math.round(e.y+(2-n*3)*e.k),1,1),t.fillRect(Math.round(e.x+r*(4+n*7)*e.k),Math.round(e.y+(4-n*2)*e.k),1,1)}if(m!==void 0&&!o.result){let e=i.at(m),n=a?0:Math.round(Math.sin(p*5)),r=(v.get(m)??e.y-10)-3+n;t.fillStyle=X.mark,t.fillRect(Math.round(e.x)-2,r-2,5,1),t.fillRect(Math.round(e.x)-1,r-1,3,1),t.fillRect(Math.round(e.x),r,1,1)}if(o.line&&!a)for(let e of o.line){let n=i.at(e),r=(p*3+e*.37)%2,a=v.get(e)??n.y-9;r<.5&&kr(t,Math.round(n.x+5*n.k),a+1,r<.25),r>1&&r<1.4&&kr(t,Math.round(n.x-6*n.k),a+Math.round(6*n.k),r<1.2)}if(h.current.won&&_>260&&(h.current.won=!1,o.line&&!a)){let t=[...o.line].sort((e,t)=>e-t).map(e=>{let t=i.at(e);return{x:t.x,y:t.y,k:t.k,q:t.q}});t.forEach((t,n)=>s.push(ei(e+n*90,t.x,t.y,12*t.k,t.q)));let n=t[0],r=t[t.length-1];s.push(ri(e+200,{x:n.x,y:n.y-3*n.k},{x:r.x,y:r.y-3*r.k}),ni(e,i.w,i.h))}if(h.current.clearFx&&(h.current.clearFx=!1,s=[]),s=ai(t,s,e),d!==null){let e=i.at(d);Mr(t,e.x,e.y,e.k)}};return n=requestAnimationFrame(c),()=>cancelAnimationFrame(n)},[i]);let S=e=>{let t=o.current.getBoundingClientRect();return i.hit((e.clientX-t.left)/t.width*i.w,(e.clientY-t.top)/t.height*i.h)},C=(r,i)=>{if(r!==null&&t&&!e.board[r]){if(i&&d!==r)return f(r);f(null),n(r)}},w=r=>{let i={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}[r.key],a=p??hi;if(i){r.preventDefault();let e=Math.min(14,Math.max(0,a%15+i[0])),t=Math.min(14,Math.max(0,Math.floor(a/15)+i[1]));m(t*15+e)}else(r.key===`Enter`||r.key===` `)&&(r.preventDefault(),p!==null&&t&&!e.board[p]&&n(p))},T=(0,l.useRef)(!1);return(0,q.jsxs)(ui,{ref:a,children:[(0,q.jsx)(`canvas`,{ref:o,width:i.w,height:i.h,style:{width:i.w*s,height:i.h*s,cursor:t?`pointer`:`default`},tabIndex:0,role:`grid`,"aria-label":`오목판, ${e.result?`판이 끝남`:`${e.turn===`black`?`흑`:`백`} 차례`}. 화살표로 자리를 옮기고 Enter로 둬요`,onKeyDown:w,onFocus:()=>p===null&&m(hi),onBlur:()=>m(null),onPointerDown:e=>T.current=e.pointerType!==`mouse`,onPointerMove:e=>e.pointerType===`mouse`&&u(S(e)),onPointerLeave:()=>u(null),onClick:e=>C(S(e),T.current)}),v]})}function yi(){let e={x:6,y:12,w:232,h:248};return{cw:25,ch:24,x0:e.x+16,y0:e.y+16,top:e,depth:4,w:244,h:278}}var bi=(e,t,n)=>({x:e.x0+n*e.cw,y:e.y0+t*e.ch});function xi(e,t,n){let r=(e,t)=>bi(n,e,t);for(let t=0;t<10;t++){let n=r(t,0),i=r(t,8);e(n.x,n.y,i.x,i.y)}for(let t=0;t<9;t++){let n=r(0,t),i=r(9,t);e(n.x,n.y,i.x,i.y)}for(let[t,n]of[[0,2],[7,9]]){let i=r(t,3),a=r(n,5);e(i.x,i.y,a.x,a.y);let o=r(t,5),s=r(n,3);e(o.x,o.y,s.x,s.y)}let i=[[2,1],[2,7],[7,1],[7,7]];for(let e of[0,2,4,6,8])i.push([3,e],[6,e]);for(let[e,n]of i)for(let i of[-1,1])for(let a of[-1,1]){if(n===0&&i<0||n===8&&i>0)continue;let o=r(e,n);t(o.x,o.y,i,a)}}function Si(e,t){let n=Or(e,!1);if(!t)return n;let r=n.getContext(`2d`),i=(e,t,n,i=1,a=1)=>{r.fillStyle=n,r.fillRect(Math.round(e),Math.round(t),i,a)};return xi((e,t,n,r)=>{let a=Math.max(Math.abs(n-e),Math.abs(r-t));for(let o=0;o<=a;o++){let s=e+(n-e)*o/a,c=t+(r-t)*o/a;t===r&&i(s,c+1,X.grooveLight),i(s,c,X.groove)}},(e,t,n,r)=>{i(e+n*3,t+r*3,X.groove,1,1),i(e+n*3,t+r*4,X.groove,1,1),i(e+n*4,t+r*3,X.groove,1,1)},e),n}var Ci={k:25,r:22,c:22,h:22,e:22,a:19,p:19},wi={k:21,r:19,c:19,h:19,e:19,a:17,p:17},Ti={c:{k:`楚`,a:`士`,e:`象`,h:`馬`,r:`車`,c:`包`,p:`卒`},h:{k:`漢`,a:`士`,e:`象`,h:`馬`,r:`車`,c:`包`,p:`兵`}},Ei=[`#22446a`,`#36608a`,`#5582ad`,`#79a6cb`,`#9fc6e2`,`#c4def0`,`#e2f0fa`,`#f7fcff`],Di=`#142b45`,Oi={c:{text:`#1452a6`,band:`#4f8fd6`,bandDark:`#2d64a8`},h:{text:`#c0202f`,band:`#e0606e`,bandDark:`#a83442`}},ki=(()=>{let e=[-.5,.72,.3],t=Math.hypot(e[0],e[1],e[2]);return e.map(e=>e/t)})(),Ai=[0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5],ji=!1;function Mi(e){ji||typeof document>`u`||document.fonts?.load(`12px Galmuri11`,`楚漢車包馬象士卒兵`).then(()=>{ji=!0,Ii.clear(),e()}).catch(()=>{})}var Ni=new Map;function Pi(e,t){let n=`${e}${t}${ji}`,r=Ni.get(n);if(r)return r;let i=document.createElement(`canvas`);i.width=16,i.height=16;let a=i.getContext(`2d`);a.font=`12px Galmuri11`,a.textBaseline=`top`,a.fillStyle=t,a.fillText(e,2,2);let o=a.getImageData(0,0,16,16),s=16,c=-1,l=16,u=-1;for(let e=0;e<16;e++)for(let t=0;t<16;t++){let n=(e*16+t)*4+3;o.data[n]=o.data[n]>=110?255:0,o.data[n]&&(s=Math.min(s,t),c=Math.max(c,t),l=Math.min(l,e),u=Math.max(u,e))}a.putImageData(o,0,0);let d=document.createElement(`canvas`);return c<0?d.width=d.height=1:(d.width=c-s+1,d.height=u-l+1,d.getContext(`2d`).drawImage(i,-s,-l)),Ni.set(n,d),d}function Fi(e,t){let n=document.createElement(`canvas`);n.width=e.width,n.height=e.height;let r=n.getContext(`2d`);return r.drawImage(e,0,0),r.globalCompositeOperation=`source-in`,r.fillStyle=t,r.fillRect(0,0,n.width,n.height),n}var Ii=new Map,Li=(e,t)=>Math.max(wi[e],Math.round(Ci[e]*t))|1;function Ri(e,t){let n=Math.abs(e),r=Math.abs(t),i=(n+r)/1.58;return i>=n&&i>=r?{r:i,n:[Math.sign(e)*Math.SQRT1_2,Math.sign(t)*Math.SQRT1_2]}:n>=r?{r:n,n:[Math.sign(e),0]}:{r,n:[0,Math.sign(t)]}}function zi(e,t,n){let r=Math.max(.76,Math.round(n*20)/20),i=`${e}${t}x${r}${ji}`,a=Ii.get(i);if(a)return a;let o=je(e),s=R(e),c=Oi[o],l=Math.round(t*r),u=Math.sqrt(1-r*r),d=Math.max(3,Math.round(t*.42*u)),f=l+d,p=document.createElement(`canvas`);p.width=t,p.height=f;let m=p.getContext(`2d`),h=m.createImageData(t,f),g=(e,n,r)=>{let i=(n*t+e)*4;h.data[i]=parseInt(r.slice(1,3),16),h.data[i+1]=parseInt(r.slice(3,5),16),h.data[i+2]=parseInt(r.slice(5,7),16),h.data[i+3]=255},_=(e,t,n)=>{let r=Math.max(0,Math.min(.999,n))*(Ei.length-1),i=Math.floor(r),a=Ai[(t&3)*4+(e&3)]/16;return Ei[Math.min(Ei.length-1,i+ +(r-i>a))]},v=e=>.28+.72*Math.max(0,e[0]*ki[0]+e[1]*ki[1]+e[2]*ki[2]),y=(e,n)=>Ri((e+.5-t/2)/(t/2),(n+.5-l/2)/(l/2)),b=[];for(let e=0;e<t;e++){b[e]=-1;for(let t=l-1;t>=0;t--)if(y(e,t).r<=1){b[e]=t;break}}let x=(e,n)=>e>=0&&e<t&&n>=0&&n<l&&y(e,n).r<=1,S=(e,n)=>e>=0&&e<t&&b[e]>=0&&n>b[e]&&n<=b[e]+d&&n<f,C=(e,t)=>x(e,t)||S(e,t),w=2/(t/2),T=Math.round(d*.42);for(let e=0;e<f;e++)for(let n=0;n<t;n++){if(!C(n,e))continue;if(!C(n-1,e)||!C(n+1,e)||!C(n,e-1)||!C(n,e+1)){g(n,e,Di);continue}if(x(n,e)){let r=y(n,e);if(r.r>1-w){let t=[r.n[0]*.75,.66,r.n[1]*.75];g(n,e,_(n,e,v(t)+.05))}else{let r=(n+.5-t/2)/(t/2),i=(e+.5-l/2)/(l/2);g(n,e,_(n,e,v([0,1,0])-.03-.06*(r+i)))}continue}let r=(n+.5-t/2)/(t/2),i=Math.abs(r)<=.5800000000000001?[0,0,1]:[Math.sign(r)*Math.SQRT1_2,0,Math.SQRT1_2],a=(e-b[n])/d;if(e-b[n]===T){g(n,e,v(i)>.5?c.band:c.bandDark);continue}let o=e-b[n]===1?.16:0;g(n,e,_(n,e,v(i)*(1-.38*a)+o))}m.putImageData(h,0,0),m.fillStyle=`#ffffff`;let E=Math.round(t*.26),D=Math.round(l*.16);x(E,D)&&m.fillRect(E,D,Math.max(2,Math.round(t*.12)),1);let O=Pi(Ti[o][s],c.text),k=Math.round((t-O.width)/2),A=Math.round((l-O.height)/2);return m.drawImage(Fi(O,Ei[7]),k+1,A+1),m.drawImage(O,k,A),Ii.set(i,p),p}function Bi(e,t,n,r,i,a,o=0,s=`all`,c=!0,l=1){let u=Li(R(t),i),d=zi(t,u,a),f=Math.round(n-u/2),p=Math.round(r+u*Math.max(.76,a)/2+1),m=p-d.height-Math.round(o);if(s!==`piece`&&l===1){c&&(e.save(),e.globalAlpha=.11*Math.max(.3,1-o/(12*i)),e.translate(f,p+Math.round(o*.6)),e.scale(1,-.5),e.drawImage(d,0,-d.height),e.restore());let t=Math.max(.55,1-o/(24*i)),r=u/2*.98*t;zr(e,n+u*.08,p-u*a/2,r,Math.max(1,r*a),Math.max(.12,.32-o/(25*i)))}return s!==`under`&&(e.globalAlpha=l,e.drawImage(d,f,m),e.globalAlpha=1),{left:f,top:m,w:u,h:d.height,sprite:d}}function Vi(e){return zi(e,Li(R(e),.85),.9).toDataURL()}var Hi=30,Ui=240;function Wi(e){let t=yi(),n=Si(t,e),{x:r,y:i,w:a,h:o}=t.top,s=(e,n)=>{let r=Math.round((e-t.x0)/t.cw),i=Math.round((n-t.y0)/t.ch);return r<0||i<0||r>=9||i>=10?null:{row:i,col:r}};if(e)return{w:t.w,h:t.h,image:n,at:(e,n)=>({...bi(t,e,n),k:1,q:.92}),hit:s,reflect:!1,clip:()=>{}};let c=(e,t)=>({u:(e+.5-r)/a,v:(t+.5-i)/o}),l=Ur(a,o,Math.round(a*1.34),16,26),u=Gr(l,n,t.top,[],X.face,[X.icicle,X.icicleDark],e=>xi((t,n,r,i)=>{let a=c(t,n),o=c(r,i);if(n===i){let t=l.project(a.u,a.v),n=l.project(o.u,o.v);e.fillStyle=X.grooveLight,e.fillRect(Math.round(t.x),Math.round(t.y)+1,Math.round(n.x-t.x)+1,1)}Kr(e,l,a.u,a.v,o.u,o.v,X.groove)},(t,n,r,i)=>{for(let[a,o]of[[3,3],[3,4],[4,3]]){let s=c(t+r*a,n+i*o),u=l.project(s.u,s.v);e.fillStyle=X.groove,e.fillRect(Math.round(u.x),Math.round(u.y),1,1)}},t));return{w:l.w,h:l.h,image:u,at(e,n){let r=bi(t,e,n),{u:i,v:a}=c(r.x,r.y);return{...l.project(i,a),k:l.scaleAt(i,a),q:l.squashAt(i,a)}},hit(e,t){let n=l.unproject(e,t);return n?s(r+n.u*a-.5,i+n.v*o-.5):null},reflect:!0,clip:si(l)}}function Gi(e,t,n,r,i,a){e.fillStyle=a;for(let a=Math.floor(-i);a<=Math.ceil(i);a++){let o=(a+.5)/i;if(Math.abs(o)>1)continue;let s=Math.round(r*Math.sqrt(1-o*o));s>0&&e.fillRect(Math.round(t)-s,Math.round(n)+a,s*2,1)}}function Ki(e,t){let n=e.b.slice();return Ue(n,e.turn,t),n}function qi({game:e,playable:t,me:n,onMove:r,flat:i=!1,flip:a=!1}){let o=(0,l.useMemo)(()=>Wi(i),[i]),s=e=>a?{row:9-Le(e),col:8-B(e)}:{row:Le(e),col:B(e)},c=(e,t)=>a?(9-e)*9+(8-t):e*9+t,u=(0,l.useRef)([]),d=(0,l.useRef)(null),f=(0,l.useRef)(null),p=oi(o.w,o.h,d),[m,h]=(0,l.useState)(null),[g,_]=(0,l.useState)(null),[v,y]=(0,l.useState)(null),[b,x]=(0,l.useState)(null),[,S]=(0,l.useState)(0);(0,l.useEffect)(()=>Mi(()=>S(e=>e+1)),[]);let C=Ge(e),w=(0,l.useMemo)(()=>e.result||Ge(e)?[]:et(e),[e]),T=(0,l.useMemo)(()=>m===null?[]:w.filter(e=>Pe(e)===m),[w,m]),E=(0,l.useRef)({game:e,sel:m,targets:T,cursor:g,hover:v,flip:a,board:e.b,ghost:!1,slideAt:0,clearFx:!1,events:[]}),D=C&&b!==null&&t?Ki(e,b):e.b;E.current={...E.current,game:e,sel:m,targets:T,cursor:g,hover:v,flip:a,board:D,ghost:D!==e.b};let[O,k,A]=di(),j=(0,l.useRef)({b:e.b,n:e.moves.length});(0,l.useEffect)(()=>{h(null),x(null);let t=j.current;j.current={b:e.b,n:e.moves.length};let n=e.moves.at(-1);if(e.moves.length!==t.n+1){E.current.events=[],E.current.clearFx=!0,A();return}if(n===void 0||n>=16384)return;E.current.slideAt=performance.now();let r=t.b[z(n)];r&&E.current.events.push({t:`capture`,sq:z(n),piece:r});let i=Ye(e,e.turn);e.reason===`외통`?(E.current.events.push({t:`mate`,sq:i}),k(`외통!`,!0)):e.reason===`빅장`?k(`빅장!`,!0):!e.result&&Ze(e)&&(E.current.events.push({t:`check`,sq:i}),k(`장군!`))},[e,k,A]),(0,l.useEffect)(()=>{t||h(null)},[t]),(0,l.useEffect)(()=>{let e=f.current;if(!e)return;let t=e.getContext(`2d`);t.imageSmoothingEnabled=!1;let n=matchMedia(`(prefers-reduced-motion: reduce)`).matches,r=0,i=0,a=[],s=e=>{let t=E.current.flip,n=t?9-Le(e):Le(e),r=t?8-B(e):B(e);return o.at(n,r)},c=e=>{if(r=requestAnimationFrame(c),e-i<1e3/Hi)return;i=e;let{game:l,sel:d,targets:f,cursor:p,hover:m,slideAt:h,board:g,ghost:_}=E.current,v=e/1e3;t.clearRect(0,0,o.w,o.h),t.drawImage(o.image,0,0);let y=l.moves.at(-1),b=y!==void 0&&y<16384?y:null,x=(e,n,r=.42)=>{let i=s(e),a=25*i.k*r;Gi(t,i.x,i.y,a,a*i.q,n)};if(b!==null&&(x(Pe(b),`rgba(255, 226, 122, 0.45)`,.3),x(z(b),`rgba(255, 226, 122, 0.55)`)),d!==null&&x(d,`rgba(110, 210, 255, 0.6)`,.5),!l.result&&!Ge(l)&&Ze(l)){let e=Ye(l,l.turn);e>=0&&x(e,`rgba(255, 90, 110, ${.45+.2*Math.sin(v*6)})`,.55)}m!==null&&m!==d&&x(m,`rgba(255, 255, 255, 0.25)`,.38);for(let e of f){let n=z(e),r=s(n);if(t.fillStyle=`rgba(20, 70, 120, 0.75)`,l.b[n]){let e=Math.round(11*r.k),n=Math.round(e*r.q);for(let i of[-1,1])for(let a of[-1,1]){let o=Math.round(r.x+i*e),s=Math.round(r.y+a*n);t.fillRect(i<0?o:o-2,s,3,1),t.fillRect(o,a<0?s:s-1,1,2)}}else Gi(t,r.x,r.y,2.5*r.k,2.5*r.k*r.q,`rgba(20, 70, 120, 0.7)`)}if(p!==null){let e=s(p);Mr(t,e.x,e.y,e.k*1.5)}let S=e-h,C=b!==null&&S<Ui&&!n?b:null,w=[];for(let e=0;e<g.length;e++){let t=g[e];if(!t)continue;let n=s(e),r=0;if(C!==null&&e===z(C)){let e=S/Ui,t=s(Pe(C));n={x:t.x+(n.x-t.x)*e,y:t.y+(n.y-t.y)*e,k:t.k+(n.k-t.k)*e,q:t.q+(n.q-t.q)*e},r=Math.sin(e*Math.PI)*7}else e===d&&(r=2.5+Math.sin(v*7));w.push({sq:e,...n,lift:r*n.k,piece:t})}w.sort((e,t)=>e.y-t.y),t.save(),o.clip(t);for(let e of w)_&&l.b[e.sq]!==e.piece||Bi(t,e.piece,e.x,e.y,e.k,e.q,e.lift,`under`,o.reflect);t.restore();let T=[];for(let e of w){let n=_&&l.b[e.sq]!==e.piece,r=Bi(t,e.piece,e.x,e.y,e.k,e.q,e.lift,`piece`,!1,n?.55+.15*Math.sin(v*5):1);n||T.push({sq:e.sq,...r})}u.current=T;for(let r of E.current.events.splice(0)){if(n||r.sq<0)continue;let i=s(r.sq),c=25*i.k,l=r.piece?Bi(t,r.piece,-999,-999,i.k,i.q,0,`piece`).sprite:void 0;a.push(...li(r.t,e,i,c,o,l))}if(l.reason===`외통`){let e=Ye(l,l.turn),n=T.find(t=>t.sq===e);n&&t.drawImage(Qr(n.sprite),n.left,n.top)}E.current.clearFx&&(E.current.clearFx=!1,a=[]),a=ai(t,a,e)};return r=requestAnimationFrame(c),()=>cancelAnimationFrame(r)},[o]);let M=i=>{if(i===null||!t||C)return h(null);if(m!==null){let e=T.find(e=>z(e)===i);if(e!==void 0)return h(null),r(e)}let a=e.b[i];a&&je(a)===n&&e.turn===n&&w.some(e=>Pe(e)===i)?h(i===m?null:i):h(null)},N=e=>{let t=f.current.getBoundingClientRect(),n=(e.clientX-t.left)/t.width*o.w,r=(e.clientY-t.top)/t.height*o.h,i=ci(u.current,n,r);if(i!==null)return i;let a=o.hit(n,r);return a?c(a.row,a.col):null},P=e=>{let t={ArrowLeft:[0,-1],ArrowRight:[0,1],ArrowUp:[-1,0],ArrowDown:[1,0]}[e.key];if(t){e.preventDefault();let n=s(g??c(8,4)),r=Math.min(9,Math.max(0,n.row+t[0])),i=Math.min(8,Math.max(0,n.col+t[1]));_(c(r,i))}else e.key===`Enter`||e.key===` `?(e.preventDefault(),M(g)):e.key===`Escape`&&h(null)},F=e.turn===`c`?`초`:`한`,ee=t&&e.turn===n;return(0,q.jsxs)(ui,{ref:d,children:[(0,q.jsx)(`canvas`,{ref:f,width:o.w,height:o.h,style:{width:o.w*p,height:o.h*p,cursor:t?`pointer`:`default`},tabIndex:0,role:`grid`,"aria-label":`장기판, ${e.result?`판이 끝남`:`${F} 차례`}. 화살표로 자리를 옮기고 Enter로 고르고 둬요`,onKeyDown:P,onFocus:()=>g===null&&_(c(8,4)),onBlur:()=>_(null),onPointerMove:e=>e.pointerType===`mouse`&&y(N(e)),onPointerLeave:()=>y(null),onClick:e=>M(N(e))}),O,C&&!e.result&&(0,q.jsx)(Ji,{role:`dialog`,"aria-label":`상차림`,children:ee?(0,q.jsxs)(q.Fragment,{children:[(0,q.jsxs)(`h3`,{children:[`상차림 (`,F,`)`]}),(0,q.jsx)(`div`,{className:`list`,children:Oe.map((e,t)=>(0,q.jsx)(K,{onMouseEnter:()=>x(t),onMouseLeave:()=>x(null),onFocus:()=>x(t),onBlur:()=>x(null),onClick:()=>r(16384+t),children:e},e))}),(0,q.jsx)(`p`,{children:`내 쪽에서 보아 왼쪽부터`})]}):(0,q.jsxs)(`h3`,{children:[F,`이 상차림을 고르는 중…`]})}),ee&&!C&&at(e)&&(0,q.jsx)(Yi,{style:{right:`calc(50% - ${o.w*p/2}px)`},children:(0,q.jsx)(K,{onClick:()=>r(16392),children:`한수쉼`})})]})}var Ji=t.div`
  position: absolute;
  left: 50%;
  top: 50%;
  transform: translate(-50%, -50%);
  z-index: 10;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0.6em;
  padding: 0.9em 1em;
  background: ${W.panel};
  ${G(W.accent,`#040a16`)}

  h3 {
    margin: 0;
    font-size: 1em;
    color: ${W.ice};
  }
  .list {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 0.4em;
  }
  p {
    margin: 0;
    font-size: 0.75em;
    color: ${W.faint};
  }
`,Yi=t.div`
  position: absolute;
  right: 0;
  bottom: 0;
  z-index: 5;
  font-size: 0.85em;
`;function Xi(e){return t=>{if(t<e[0][0]||t>e[e.length-1][0])return-1;for(let n=1;n<e.length;n++){let[r,i]=e[n];if(t<=r){let[a,o]=e[n-1];return o+(i-o)*(t-a)/Math.max(1e-6,r-a)}}return-1}}function Zi(e,t,n,r){let i=Math.hypot(e[0],e[2])-t(Math.min(r,Math.max(n,e[1]))),a=Math.max(n-e[1],e[1]-r);return a>0?Math.hypot(Math.max(i,0),a):i}var Qi=(e,t,n)=>Math.hypot(e[0]-t[0],e[1]-t[1],e[2]-t[2])-n;function $i(e,t,n){let r=[Math.abs(e[0]-t[0])-n[0],Math.abs(e[1]-t[1])-n[1],Math.abs(e[2]-t[2])-n[2]];return Math.hypot(Math.max(r[0],0),Math.max(r[1],0),Math.max(r[2],0))+Math.min(Math.max(r[0],r[1],r[2]),0)}function ea(e,t,n){let r=1/0,i=!1;for(let a=0,o=n.length-1;a<n.length;o=a++){let[s,c]=n[a],[l,u]=n[o],d=s-l,f=c-u,p=Math.min(1,Math.max(0,((e-l)*d+(t-u)*f)/(d*d+f*f)));r=Math.min(r,Math.hypot(e-l-d*p,t-u-f*p)),c>t!=u>t&&e<(l-s)*(t-c)/(u-c)+s&&(i=!i)}return i?-r:r}var ta=[[0,.44],[.07,.44],[.09,.39],[.12,.36],[.15,.38],[.19,.31]],na=Xi([[0,.37],[.06,.37],[.08,.32],[.11,.3],[.14,.32],[.18,.25],[.5,.12],[.53,.21],[.58,.21],[.61,.1],[.66,.1]]),ra=Xi([...ta,[.24,.28],[.82,.24],[.86,.32],[1.12,.32]]),ia=Xi([...ta,[.26,.28],[.3,.27]]),aa=Xi([...ta,[.24,.26],[.74,.14],[.79,.23],[.83,.23],[.87,.13],[.9,.13]]),oa=Xi([...ta,[.24,.27],[.9,.15],[.94,.25],[.98,.25],[1.02,.16],[1.1,.19],[1.32,.31]]),sa=Xi([...ta,[.24,.27],[.92,.15],[.96,.26],[1,.26],[1.04,.17],[1.14,.21],[1.34,.28],[1.4,.27],[1.43,.17]]),ca=[[.28,.3],[.31,.55],[.31,.8],[.25,.98],[.16,1.12],[.15,1.35],[.05,1.22],[-.02,1.2],[-.14,1.14],[-.3,1],[-.42,.88],[-.47,.8],[-.45,.74],[-.36,.73],[-.41,.68],[-.32,.63],[-.16,.67],[-.06,.6],[-.12,.5],[-.25,.3]],la={p:{h:.98,sdf:e=>Math.min(Zi(e,na,0,.66),Qi(e,[0,.8,0],.17))},r:{h:1.12,sdf(e){let t=Zi(e,ra,0,1.12);return t=Math.max(t,-Zi(e,()=>.22,1.04,1.3)),e[1]>.98&&(t=Math.max(t,-Math.min($i(e,[0,1.15,0],[.07,.17,.5]),$i(e,[0,1.15,0],[.5,.17,.07])))),t}},n:{h:1.36,sdf(e){let t=Math.min(1,Math.max(0,(e[0]+.45)/.7)),n=.035*Math.exp(-((e[0]+.1)**2+(e[1]-.86)**2)/.012),r=.075+.07*t+n;e[1]>1.2&&(r*=.55);let i=Math.max(ea(e[0],e[1],ca),Math.abs(e[2])-r)-.03;return Math.min(Zi(e,ia,0,.3),i)},mark(e){if(Math.abs(e[2])>.04&&Math.hypot(e[0]+.42,e[1]-.83)<.026)return!0;if(e[0]>.12&&e[1]>.5&&e[1]<1.1&&ea(e[0],e[1],ca)>-.06){let t=(e[1]-e[0]*.5)*8;return t-Math.floor(t)<.22}return!1}},b:{h:1.4,sdf(e){let t=Zi(e,e=>.19*Math.max(0,Math.sin(Math.PI*(e-.88)/.46))**.75,.88,1.32);return Math.min(Zi(e,aa,0,.9),t,Qi(e,[0,1.36,0],.07))},mark:e=>e[2]>.04&&e[1]>.98&&e[1]<1.22&&Math.abs(e[0]*.9+(e[1]-1.1))<.05},q:{h:1.52,sdf(e){let t=Zi(e,oa,0,1.32);if(e[1]>1.18){let n=Math.atan2(e[2],e[0])+Math.PI/6;Math.abs((n/(Math.PI/3)%1+1)%1-.5)*2>1-(e[1]-1.18)/.15&&(t=Math.max(t,.02))}for(let n=0;n<6;n++){let r=n*Math.PI/3-Math.PI/6;t=Math.min(t,Qi(e,[Math.cos(r)*.28,1.36,Math.sin(r)*.28],.065))}return Math.min(t,Qi(e,[0,1.28,0],.17),Qi(e,[0,1.47,0],.07))}},k:{h:1.72,sdf(e){let t=Math.min(Zi(e,sa,0,1.43),Qi(e,[0,1.42,0],.13)),n=Math.min($i(e,[0,1.6,0],[.07,.13,.06]),$i(e,[0,1.63,0],[.16,.055,.06]));return Math.min(t,n)}}},ua=28*Math.PI/180,da=Math.sin(ua),fa=Math.cos(ua),Q=[0,-da,-fa],pa=(()=>{let e=[-.55,.75,.45],t=Math.hypot(...e);return e.map(e=>e/t)})(),ma=(()=>{let e=[pa[0]-Q[0],pa[1]-Q[1],pa[2]-Q[2]],t=Math.hypot(...e);return e.map(e=>e/t)})(),ha=[0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5].map(e=>(e+.5)/16),ga={w:[`#2b4e6c`,`#4f7898`,`#7499b8`,`#9cbdd6`,`#c4dcee`,`#e6f2fb`,`#ffffff`,`#ffffff`],b:[`#02050b`,`#060e1b`,`#0c1a2f`,`#142946`,`#1d3b63`,`#2a5585`,`#3d77b3`,`#9fe6ff`]};function _a(e,t,n,r){let i=[t,n*fa+2*da,-n*da+2*fa],a=0;for(let t=0;t<90;t++){let t=[i[0]+Q[0]*a,i[1]+Q[1]*a,i[2]+Q[2]*a];if(t[1]<-.02||a>4+r)return null;let n=e(t);if(n<.0015)return t;a+=Math.max(n*.8,.003)}return null}function va(e,t){let n=.004,r=[e([t[0]+n,t[1],t[2]])-e([t[0]-n,t[1],t[2]]),e([t[0],t[1]+n,t[2]])-e([t[0],t[1]-n,t[2]]),e([t[0],t[1],t[2]+n])-e([t[0],t[1],t[2]-n])],i=Math.hypot(...r)||1;return[r[0]/i,r[1]/i,r[2]/i]}var ya=new Map;function ba(e,t,n){let r=`${e}${t}${n}`,i=ya.get(r);if(i)return i;let a=la[t],o=(n-2)/.92,s=Math.ceil((a.h*fa+.9*da)*o)+3,c=document.createElement(`canvas`);c.width=n,c.height=s;let l=c.getContext(`2d`),u=l.createImageData(n,s),d=ga[e].map(e=>[1,3,5].map(t=>parseInt(e.slice(t,t+2),16))),f=new Int8Array(n*s),p=new Float32Array(n*s).fill(1/0);for(let t=0;t<s;t++)for(let r=0;r<n;r++){let i=(r+.5-n/2)/o,c=(s-1.5-t)/o-.44*da,l=_a(a.sdf,i,c,a.h);if(!l)continue;let u=t*n+r;if(p[u]=l[0]*Q[0]+l[1]*Q[1]+l[2]*Q[2],a.mark?.(l)){f[u]=-1;continue}let d=va(a.sdf,l),m=Math.max(0,d[0]*pa[0]+d[1]*pa[1]+d[2]*pa[2]),h=Math.max(0,d[0]*ma[0]+d[1]*ma[1]+d[2]*ma[2])**28,g=(1-Math.abs(d[0]*Q[0]+d[1]*Q[1]+d[2]*Q[2]))**3,_=.75+.25*Math.min(1,l[1]/.18),v=(.1+.9*m)*_+(e===`b`?g*.35:g*.08),y=Math.min(5.999,Math.max(0,v*5.6)),b=1+Math.floor(y),x=y-Math.floor(y);(Math.abs(x-.5)<.22&&x>ha[t%4*4+r%4]&&b<6||x>=.72&&b<6)&&b++,h>.55&&(b=7),f[u]=b}let m=(e,t)=>e<0||t<0||e>=n||t>=s?0:f[t*n+e];for(let e=0;e<s;e++)for(let t=0;t<n;t++){let r=e*n+t,i=f[r];if(i===0)continue;let a=!m(t-1,e)||!m(t+1,e)||!m(t,e-1)||!m(t,e+1),o=!1;for(let[i,a]of[[1,0],[0,1]]){let c=(e+a)*n+t+i;t+i<n&&e+a<s&&f[c]!==0&&Math.abs(p[c]-p[r])>.09&&p[c]<p[r]&&(o=!0)}i===-1||a?i=0:o&&(i=Math.max(1,i-3));let c=r*4,l=d[i];u.data[c]=l[0],u.data[c+1]=l[1],u.data[c+2]=l[2],u.data[c+3]=255}return l.putImageData(u,0,0),ya.set(r,c),c}var xa=8;function Sa(e){let t=e?20:15,n=e?4:12,r={x:4,y:10,w:176,h:t*8+16};return{cw:20,ch:t,x0:r.x+xa,y0:r.y+xa,top:r,depth:n,w:r.w+8,h:10+r.h+n+14}}var Ca=(e,t,n)=>n?(7-e)*8+(7-t):e*8+t,wa=(e,t)=>{let n=e>>3,r=e&7;return t?{row:7-n,col:7-r}:{row:n,col:r}};function Ta(e,t,n,r){let i=Math.floor((t-e.x0)/e.cw),a=Math.floor((n-e.y0)/e.ch);return i<0||a<0||i>7||a>7?null:Ca(a,i,r)}var $=(e,t,n,r,i=1,a=1)=>{e.fillStyle=r,e.fillRect(Math.round(t),Math.round(n),i,a)},Ea={a:[`.#.`,`#.#`,`###`,`#.#`,`#.#`],b:[`##.`,`#.#`,`##.`,`#.#`,`##.`],c:[`.##`,`#..`,`#..`,`#..`,`.##`],d:[`##.`,`#.#`,`#.#`,`#.#`,`##.`],e:[`###`,`#..`,`##.`,`#..`,`###`],f:[`###`,`#..`,`##.`,`#..`,`#..`],g:[`.##`,`#..`,`#.#`,`#.#`,`.##`],h:[`#.#`,`#.#`,`###`,`#.#`,`#.#`],1:[`.#.`,`##.`,`.#.`,`.#.`,`###`],2:[`##.`,`..#`,`.#.`,`#..`,`###`],3:[`##.`,`..#`,`.#.`,`..#`,`##.`],4:[`#.#`,`#.#`,`###`,`..#`,`..#`],5:[`###`,`#..`,`##.`,`..#`,`##.`],6:[`.##`,`#..`,`###`,`#.#`,`###`],7:[`###`,`..#`,`.#.`,`.#.`,`.#.`],8:[`###`,`#.#`,`###`,`#.#`,`###`]};function Da(e,t,n,r,i){Ea[t]?.forEach((t,a)=>[...t].forEach((t,o)=>t===`#`&&$(e,n+o,r+a,i)))}var Oa=`#e2f3fc`,ka=`#9ccbe7`;function Aa(e,t,n=!0){let r=document.createElement(`canvas`);r.width=e.w,r.height=e.h;let i=r.getContext(`2d`),a=Er(64),{x:o,y:s,w:c,h:l}=e.top;for(let t=0;t<4;t++)i.globalAlpha=.18+t*.08,$(i,o+4+t*2,s+l+e.depth+3+t,`#020810`,c-8-t*4,4-t);i.globalAlpha=1;for(let t=0;t<e.depth;t++)$(i,o,s+l+t,X.face[Math.min(X.face.length-1,Math.floor(t/e.depth*X.face.length))],c,1);for(let t=0;t<c;t+=3+Math.floor(a()*5))$(i,o+t,s+l+1+Math.floor(a()*3),`rgba(255,255,255,0.18)`,1,2+Math.floor(a()*Math.max(1,e.depth-3)));$(i,o,s+l,`#c4e4f6`,c,1);for(let t=3;t<c-3;t+=4+Math.floor(a()*7)){let n=2+Math.floor(a()*6);for(let r=0;r<n;r++)$(i,o+t,s+l+e.depth+r,r<n-1?X.icicleDark:X.icicle,r<n-2?2:1,1)}$(i,o,s,X.ice2,c,l);for(let e=0;e<c*l/10;e++){let e=a();$(i,o+Math.floor(a()*c),s+Math.floor(a()*l),e<.5?X.ice0:X.ice3)}$(i,o,s,`#ffffff`,c,1),$(i,o,s,`#ffffff`,1,l),$(i,o+c-1,s,X.ice3,1,l);for(let t=0;t<8;t++)for(let n=0;n<8;n++){let r=(t+n)%2==0,o=e.x0+n*e.cw,s=e.y0+t*e.ch;$(i,o,s,r?Oa:ka,e.cw,e.ch);for(let t=0;t<6;t++)$(i,o+Math.floor(a()*e.cw),s+Math.floor(a()*e.ch),r?`#f4fbff`:`#b4d9ef`);$(i,o,s+e.ch-1,r?`#cbe5f4`:`#89bcdb`,e.cw,1)}$(i,e.x0-1,e.y0-1,X.groove,e.cw*8+2,1),$(i,e.x0-1,e.y0+e.ch*8,X.grooveLight,e.cw*8+2,1),$(i,e.x0-1,e.y0-1,X.groove,1,e.ch*8+2),$(i,e.x0+e.cw*8,e.y0-1,X.grooveLight,1,e.ch*8+2);for(let r=0;r<8&&n;r++){let n=`abcdefgh`[t?7-r:r],a=String(t?r+1:8-r);Da(i,n,e.x0+r*e.cw+e.cw/2-1,e.y0+e.ch*8+2,X.groove),Da(i,a,o+2,e.y0+r*e.ch+Math.floor(e.ch/2)-2,X.groove)}let u=(e,t,n)=>{$(i,e,t,X.snow,n,2),$(i,e+1,t-1,X.snow,n-2,1),$(i,e,t+2,X.snowShade,n,1)};return u(o-1,s-1,9),u(o+c-8,s-1,9),r}function ja(e,t,n,r,i,a,o=0,s=`all`,c=!0,l=.45){let u=ba(t,n,Math.max(8,Math.round(19*a))),d=u.width,f=u.height,p=Math.round(r-d/2),m=Math.round(i),h=m-f+1-Math.round(o);if(s!==`piece`){c&&(e.save(),e.globalAlpha=.11*Math.max(.3,1-o/(14*a)),e.translate(p,m+1+Math.round(o*.6)),e.scale(1,-.45),e.drawImage(u,0,-f),e.restore());let t=Math.max(.55,1-o/(26*a)),n=d*.44*t,i=Math.max(1,n*l);zr(e,r+d*.08,m-i*.15,n,i,Math.max(.12,.32-o/(28*a)))}return s!==`under`&&e.drawImage(u,p,h),{left:p,top:h,w:d,h:f,sprite:u}}var Ma=e=>ba(e,`k`,18).toDataURL(),Na=(e,t)=>ba(e,t,18).toDataURL(),Pa=30,Fa=220;function Ia(e,t){let n=Sa(!0),r=Aa(n,t,e),{x:i,y:a,w:o,h:s}=n.top,c=(e,t)=>({u0:(n.x0+t*n.cw-i)/o,v0:(n.y0+e*n.ch-a)/s,u1:(n.x0+(t+1)*n.cw-i)/o,v1:(n.y0+(e+1)*n.ch-a)/s});if(e)return{w:n.w,h:n.h,image:r,at:(e,t)=>({x:i+e*o,y:a+t*s,k:.9,q:.45}),box:c,square:(e,r)=>Ta(n,e,r,t),reflect:!1,clip:()=>{}};let l=Ur(o,s,Math.round(o*1.36),14,26),u=Gr(l,r,n.top,[X.groove],X.face,[X.icicle,X.icicleDark],e=>{let n=c(0,0),r=c(7,7);Kr(e,l,n.u0,n.v0,r.u1,n.v0,X.groove),Kr(e,l,n.u0,r.v1,r.u1,r.v1,X.grooveLight),Kr(e,l,n.u0,n.v0,n.u0,r.v1,X.groove),Kr(e,l,r.u1,n.v0,r.u1,r.v1,X.groove);for(let n=0;n<8;n++){let r=c(7,n),i=l.project((r.u0+r.u1)/2,r.v1+3/s);Da(e,`abcdefgh`[t?7-n:n],Math.round(i.x)-1,Math.round(i.y),X.groove);let a=c(n,0),u=l.project(a.u0-4.5/o,(a.v0+a.v1)/2);Da(e,String(t?n+1:8-n),Math.round(u.x)-2,Math.round(u.y)-2,X.groove)}});return{w:l.w,h:l.h,image:u,at:(e,t)=>({...l.project(e,t),k:l.scaleAt(e,t)*.9,q:l.squashAt(e,t)}),box:c,square(e,r){let c=l.unproject(e,r);return c?Ta(n,i+c.u*o,a+c.v*s,t):null},reflect:!0,clip:si(l)}}function La(e,t,n,r){let i=t.at(n.u0,n.v0),a=t.at(n.u1,n.v0),o=t.at(n.u0,n.v1),s=t.at(n.u1,n.v1),c=Math.round(i.y),l=Math.round(o.y);e.fillStyle=r;for(let t=c;t<l;t++){let n=(t+.5-i.y)/Math.max(1,o.y-i.y),r=Math.round(i.x+(o.x-i.x)*n),c=Math.round(a.x+(s.x-a.x)*n);e.fillRect(r,t,c-r,1)}}function Ra({game:e,playable:t,me:n,onMove:r,flat:i=!1,flip:a=!1}){let o=(0,l.useMemo)(()=>Ia(i,a),[i,a]),s=(0,l.useRef)([]),c=(0,l.useRef)(null),u=(0,l.useRef)(null),d=oi(o.w,o.h,c),[f,p]=(0,l.useState)(null),[m,h]=(0,l.useState)(null),[g,_]=(0,l.useState)(null),[v,y]=(0,l.useState)(null),b=(0,l.useMemo)(()=>e.result?[]:ve(e),[e]),x=(0,l.useMemo)(()=>f===null?[]:b.filter(e=>P(e)===f),[b,f]),S=(0,l.useRef)({game:e,sel:f,targets:x,cursor:m,hover:g,flip:a,slideAt:0,clearFx:!1,events:[]});S.current={...S.current,game:e,sel:f,targets:x,cursor:m,hover:g,flip:a};let[C,w,T]=di(),E=(0,l.useRef)({b:e.b,n:e.moves.length});(0,l.useEffect)(()=>{p(null),y(null);let t=E.current;if(E.current={b:e.b,n:e.moves.length},e.moves.length!==t.n+1){S.current.events=[],S.current.clearFx=!0,T();return}S.current.slideAt=performance.now();let n=e.turn===`w`?`b`:`w`;for(let r=0;r<64;r++){let i=t.b[r];i&&j(i)!==n&&e.b[r]!==i&&S.current.events.push({t:`capture`,sq:r,piece:i})}let r=e.b.indexOf(e.turn===`w`?`K`:`k`);e.reason===`체크메이트`?(S.current.events.push({t:`mate`,sq:r}),w(`체크메이트!`,!0)):!e.result&&fe(e)&&(S.current.events.push({t:`check`,sq:r}),w(`체크!`))},[e,w,T]),(0,l.useEffect)(()=>{t||(p(null),y(null))},[t]),(0,l.useEffect)(()=>{let e=u.current;if(!e)return;let t=e.getContext(`2d`);t.imageSmoothingEnabled=!1;let n=matchMedia(`(prefers-reduced-motion: reduce)`).matches,r=0,i=0,a=e=>{let{row:t,col:n}=wa(e,S.current.flip);return o.box(t,n)},c=e=>{let t=a(e);return{u:(t.u0+t.u1)/2,v:t.v0+(t.v1-t.v0)*.62}},l=(e,n)=>La(t,o,a(e),n),d=[],f=e=>{if(r=requestAnimationFrame(f),e-i<1e3/Pa)return;i=e;let{game:u,sel:p,targets:m,cursor:h,hover:g,slideAt:_}=S.current,v=e/1e3;t.clearRect(0,0,o.w,o.h),t.drawImage(o.image,0,0);let y=u.moves.at(-1);if(y!==void 0&&(l(P(y),`rgba(255, 226, 122, 0.28)`),l(F(y),`rgba(255, 226, 122, 0.4)`)),p!==null&&l(p,`rgba(110, 210, 255, 0.45)`),!u.result&&fe(u)){let e=u.b.indexOf(u.turn===`w`?`K`:`k`);e>=0&&l(e,`rgba(255, 90, 110, ${.35+.15*Math.sin(v*6)})`)}g!==null&&g!==p&&l(g,`rgba(255, 255, 255, 0.18)`);let b=new Set;for(let e of m){let n=F(e);if(b.has(n))continue;b.add(n);let r=a(n),i=!!u.b[n]||M(u.b[P(e)])===`p`&&(n&7)!=(P(e)&7),s=`rgba(20, 70, 120, 0.6)`;if(i){let e=(r.u1-r.u0)*.2,n=(r.v1-r.v0)*.2;for(let[i,a]of[[r.u0,r.v0],[r.u1-e,r.v0],[r.u0,r.v1-n],[r.u1-e,r.v1-n]])La(t,o,{u0:i,v0:a,u1:i+e,v1:a+n},s)}else{let e=(r.u0+r.u1)/2,n=(r.v0+r.v1)/2,i=(r.u1-r.u0)*.12,a=(r.v1-r.v0)*.12;La(t,o,{u0:e-i,v0:n-a,u1:e+i,v1:n+a},s)}}if(h!==null){let e=a(h),n=[o.at(e.u0,e.v0),o.at(e.u1,e.v0),o.at(e.u1,e.v1),o.at(e.u0,e.v1)];t.fillStyle=`#ffe27a`;for(let e=0;e<4;e++){let r=n[e],i=n[(e+1)%4],a=Math.ceil(Math.max(Math.abs(i.x-r.x),Math.abs(i.y-r.y)));for(let e=0;e<=a;e++)t.fillRect(Math.round(r.x+(i.x-r.x)*e/a),Math.round(r.y+(i.y-r.y)*e/a),1,1)}}let x=e-_,C=y!==void 0&&x<Fa&&!n?y:null,w=[];for(let e=0;e<8;e++)for(let t=0;t<8;t++){let n=Ca(e,t,S.current.flip),r=u.b[n];if(!r)continue;let{u:i,v:a}=c(n),s=0;if(C!==null&&n===F(C)){let e=x/Fa,t=c(P(C));i=t.u+(i-t.u)*e,a=t.v+(a-t.v)*e,s=Math.sin(e*Math.PI)*6}else n===p&&(s=2.5+Math.sin(v*7));let l=o.at(i,a);w.push({sq:n,x:l.x,y:l.y,k:l.k,q:l.q,lift:s*l.k,piece:r})}w.sort((e,t)=>e.y-t.y),t.save(),o.clip(t);for(let e of w)ja(t,j(e.piece),M(e.piece),e.x,e.y,e.k,e.lift,`under`,o.reflect,e.q);t.restore();let T=[];for(let e of w){let n=ja(t,j(e.piece),M(e.piece),e.x,e.y,e.k,e.lift,`piece`);T.push({sq:e.sq,left:n.left,top:n.top,w:n.w,h:n.h,sprite:n.sprite})}s.current=T;for(let r of S.current.events.splice(0)){if(n)continue;let i=c(r.sq),s=o.at(i.u,i.v),l=a(r.sq),u=Math.abs(o.at(l.u1,i.v).x-o.at(l.u0,i.v).x),f=r.piece?ja(t,j(r.piece),M(r.piece),-999,-999,s.k,0,`piece`).sprite:void 0;d.push(...li(r.t,e,s,u,o,f))}if(u.reason===`체크메이트`){let e=u.b.indexOf(u.turn===`w`?`K`:`k`),n=T.find(t=>t.sq===e);n&&t.drawImage(Qr(n.sprite),n.left,n.top)}S.current.clearFx&&(S.current.clearFx=!1,d=[]),d=ai(t,d,e)};return r=requestAnimationFrame(f),()=>cancelAnimationFrame(r)},[o]);let D=i=>{if(i===null||!t)return p(null);let a=e.b[i];if(f!==null){let e=x.filter(e=>F(e)===i);if(e.length>1||e.length===1&&ee(e[0]))return y({from:f,to:i});if(e.length===1)return p(null),r(e[0])}a&&j(a)===n&&e.turn===n&&b.some(e=>P(e)===i)?p(i===f?null:i):p(null)},O=e=>{let t=u.current.getBoundingClientRect(),n=(e.clientX-t.left)/t.width*o.w,r=(e.clientY-t.top)/t.height*o.h,i=ci(s.current,n,r);return i===null?o.square(n,r):i},k=e=>{let t={ArrowLeft:[0,-1],ArrowRight:[0,1],ArrowUp:[-1,0],ArrowDown:[1,0]}[e.key],n=a?4:60;if(t){e.preventDefault();let r=wa(m??n,a),i=Math.min(7,Math.max(0,r.row+t[0])),o=Math.min(7,Math.max(0,r.col+t[1]));h(a?(7-i)*8+(7-o):i*8+o)}else e.key===`Enter`||e.key===` `?(e.preventDefault(),D(m)):e.key===`Escape`&&(p(null),y(null))},A=e=>{if(!v)return;let t=x.find(t=>F(t)===v.to&&ee(t)===ne[e]);y(null),p(null),t!==void 0&&r(t)},N=e.turn===`w`?`백`:`흑`;return(0,q.jsxs)(ui,{ref:c,children:[(0,q.jsx)(`canvas`,{ref:u,width:o.w,height:o.h,style:{width:o.w*d,height:o.h*d,cursor:t?`pointer`:`default`},tabIndex:0,role:`grid`,"aria-label":`체스판, ${e.result?`판이 끝남`:`${N} 차례`}. 화살표로 칸을 옮기고 Enter로 고르고 둬요`,onKeyDown:k,onFocus:()=>m===null&&h(a?12:52),onBlur:()=>h(null),onPointerMove:e=>e.pointerType===`mouse`&&_(O(e)),onPointerLeave:()=>_(null),onClick:e=>D(O(e))}),C,v&&(0,q.jsxs)(za,{role:`dialog`,"aria-label":`승진할 기물`,children:[(0,q.jsx)(`span`,{children:`승진`}),[`q`,`r`,`b`,`n`].map(e=>(0,q.jsx)(K,{onClick:()=>A(e),"aria-label":{q:`퀸`,r:`룩`,b:`비숍`,n:`나이트`}[e],children:(0,q.jsx)(`img`,{src:Na(n,e),alt:``})},e)),(0,q.jsx)(K,{onClick:()=>y(null),children:`취소`})]})]})}var za=t.div`
  position: absolute;
  left: 50%;
  top: 40%;
  transform: translate(-50%, -50%);
  z-index: 10;
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 10px 12px;
  background: ${W.panel};
  ${G(W.accent,`#040a16`)}

  span {
    margin-right: 4px;
    color: ${W.ice};
  }
  img {
    width: auto;
    height: 36px;
    image-rendering: pixelated;
  }
  button {
    padding: 0 0.5em;
  }
`;function Ba(){let[e,t]=(0,l.useState)(null),n=(0,l.useRef)(null),r=(0,l.useCallback)((e,n=`확인`,r=!1)=>new Promise(i=>t({text:e,ok:n,danger:r,done:i})),[]),i=n=>{e?.done(n),t(null)};return(0,l.useEffect)(()=>{if(!e)return;n.current?.focus();let r=n=>{n.key===`Escape`&&(n.preventDefault(),e.done(!1),t(null))};return addEventListener(`keydown`,r),()=>removeEventListener(`keydown`,r)},[e]),[e?(0,q.jsx)(Va,{onClick:()=>i(!1),children:(0,q.jsxs)(`div`,{className:`card`,role:`alertdialog`,"aria-modal":`true`,"aria-label":e.text,onClick:e=>e.stopPropagation(),children:[(0,q.jsx)(`p`,{children:e.text}),(0,q.jsxs)(`div`,{className:`row`,children:[(0,q.jsx)(K,{onClick:()=>i(!1),children:`취소`}),(0,q.jsx)(K,{ref:n,$tone:e.danger?`red`:`ice`,onClick:()=>i(!0),children:e.ok})]})]})}):null,r]}var Va=t.div`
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
    background: ${W.panel};
    ${G(W.lineStrong,`#040a16`)}
  }
  p {
    margin: 0;
    font-size: 1.05em;
    color: ${W.text};
  }
  .row {
    display: flex;
    justify-content: center;
    gap: 0.6em;
    > * {
      flex: 1;
    }
  }
`,Ha=(e,t)=>e===`omok`?Ar(t===0?`black`:`white`):e===`janggi`?Vi(t===0?`K`:`k`):Ma(t===0?`w`:`b`);function Ua(e,t){if(e===`chess`)return t.reason??``;if(e!==`janggi`)return``;let n=t;return n.score?`${n.reason} · 초 ${n.score[0]} : 한 ${n.score[1]}`:n.reason??``}function Wa(e,t){if(e===`chess`)return!t.result&&fe(t)?` · 체크!`:``;if(e===`janggi`){let e=t;return Ge(e)?` · 상차림`:!e.result&&Ze(e)?` · 장군!`:``}return``}var Ga={p:1,n:3,b:3,r:5,q:9,k:0};function Ka(e,t,n){if(e===`janggi`){let e=rt(t),r=n===0?e.h:e.c,i=n===0?e.c:e.h,a=e=>e.reduce((e,t)=>e+Ae[t],0),o=a(r)-a(i);return{took:r.map(e=>Vi(n===0?e:e.toUpperCase())),lead:o>0?o:void 0}}if(e!==`chess`)return{};let r=we(t),i=n===0?r.b:r.w,a=n===0?r.w:r.b,o=e=>e.reduce((e,t)=>e+Ga[t],0),s=o(i)-o(a);return{took:i.map(e=>Na(n===0?`b`:`w`,e)),lead:s>0?s:void 0}}function qa({kind:e,game:t,playable:n,me:r,onMove:i,flat:a,anySide:o=!1}){return e===`janggi`?(0,q.jsx)(qi,{game:t,playable:n,me:o?t.turn:r===0?`c`:`h`,onMove:i,flat:a,flip:!o&&r===1}):e===`omok`?(0,q.jsx)(vi,{game:t,playable:n,onPlace:i,flat:a}):(0,q.jsx)(Ra,{game:t,playable:n,me:o?t.turn:r===0?`w`:`b`,onMove:i,flat:a,flip:!o&&r===1})}function Ja(){let[e,t]=(0,l.useState)(kn);return[e,()=>t(e=>(An(!e),!e))]}function Ya(e,t=!1){let[n,r]=(0,l.useState)(!0),i=(0,l.useRef)(e);return(0,l.useEffect)(()=>{if(i.current===e)return;if(i.current=e,t)return r(!0);r(!1);let n=setTimeout(()=>r(!0),1600);return()=>clearTimeout(n)},[e,t]),[n,r]}var Xa={easy:`쉬움`,normal:`보통`,hard:`어려움`};function Za({kind:e,level:t,resume:n,onExit:r}){let i=H[e],[a,o]=(0,l.useState)(()=>n?.game??i.init()),[s,c]=(0,l.useState)(n?.me??0),[u,d]=Ja(),f=i.winner(a),[p,m]=Ya(`${f}`),h=f===null&&i.toMove(a)!==s;(0,l.useEffect)(()=>In({kind:e,level:t,me:s,game:a}),[e,t,s,a]),(0,l.useEffect)(()=>{if(!h)return;let n=!0,r=performance.now(),s=e===`omok`?380+Math.random()*320:300;return Sr(e,a,t).then(e=>{let t=setTimeout(()=>{n&&(o(t=>t===a?i.play(t,e)??t:t),Rr())},Math.max(0,s-(performance.now()-r)));n||clearTimeout(t)}),()=>{n=!1}},[h,a,t,e,i]);let g=()=>{c(e=>1-e),o(i.init())},_=()=>o(e=>{let t=i.toMove(e)===s||i.winner(e)===s?2:1;return bt(i,e,Math.min(t,e.moves.length-s))}),v=a.moves.filter((e,t)=>t%2===s).length,y=1-s,b=f===null?null:{title:f===`draw`?`무승부`:f===s?`이겼어요`:`졌어요`,sub:Ua(e,a)};return(0,q.jsx)(eo,{kind:e,mode:`컴퓨터 · ${Xa[t]}`,onExit:r,players:[{icon:Ha(e,s),name:`나 (${i.sides[s]})`,active:f===null&&!h},{icon:Ha(e,y),name:`컴퓨터 (${i.sides[y]})`,active:h}],status:f===null?h?`컴퓨터가 생각하는 중…`:`내 차례 (${i.sides[s]})${Wa(e,a)}`:`판이 끝났어요`,board:(0,q.jsx)(qa,{kind:e,game:a,playable:f===null&&!h,me:s,onMove:e=>o(t=>i.toMove(t)===s?i.play(t,e)??t:t),flat:u}),actions:()=>(0,q.jsxs)(q.Fragment,{children:[(0,q.jsx)(K,{disabled:!v,onClick:_,children:`무르기`}),(0,q.jsx)(K,{disabled:!a.moves.length,onClick:g,children:`새 판`}),(0,q.jsx)(K,{onClick:d,children:u?`3D 보기`:`평면 보기`})]}),result:b&&p?{...b,actions:(0,q.jsxs)(q.Fragment,{children:[(0,q.jsx)(K,{$tone:`ice`,onClick:g,children:`한 판 더`}),(0,q.jsx)(K,{onClick:()=>m(!1),children:`판 보기`})]})}:null})}function Qa({kind:e,onExit:t}){let n=H[e],[r,i]=(0,l.useState)(()=>Nn(e)??n.init());(0,l.useEffect)(()=>Pn(e,r),[e,r]);let[a,o]=Ja(),s=n.winner(r),[c,u]=Ya(`${s}`),d=n.toMove(r),f=s===null?null:{title:s===`draw`?`무승부`:`${n.sides[s]} 승리`,sub:Ua(e,r)};return(0,q.jsx)(eo,{kind:e,mode:`한 화면 2인`,onExit:t,players:[0,1].map(t=>({icon:Ha(e,t),name:n.sides[t],active:s===null&&d===t,...Ka(e,r,t)})),status:s===null?`${n.sides[d]} 차례${Wa(e,r)}`:`판이 끝났어요`,board:(0,q.jsx)(qa,{kind:e,game:r,playable:s===null,me:e===`chess`?0:d,onMove:e=>i(t=>n.play(t,e)??t),flat:a,anySide:!0}),actions:()=>(0,q.jsxs)(q.Fragment,{children:[(0,q.jsx)(K,{disabled:!r.moves.length,onClick:()=>i(e=>bt(n,e,1)),children:`무르기`}),(0,q.jsx)(K,{disabled:!r.moves.length,onClick:()=>i(n.init()),children:`새 판`}),(0,q.jsx)(K,{onClick:o,children:a?`3D 보기`:`평면 보기`})]}),result:f&&c?{...f,actions:(0,q.jsxs)(q.Fragment,{children:[(0,q.jsx)(K,{$tone:`ice`,onClick:()=>i(n.init()),children:`한 판 더`}),(0,q.jsx)(K,{onClick:()=>u(!1),children:`판 보기`})]})}:null})}function $a({link:e,role:t,kind:n,name:r,resume:i,onExit:a,onReconnect:o}){let s=(0,l.useRef)(i??en(t,t===`host`?n:null)),[,c]=(0,l.useReducer)(e=>e+1,0),u=(0,l.useCallback)(t=>{let n=t(s.current);s.current=n.s,n.send.forEach(t=>e.send(t)),c()},[e]),d=s.current,[f,p]=(0,l.useState)(e.state),[m,h]=Ja();(0,l.useEffect)(()=>(e.onState=p,e.listen(e=>u(t=>hn(t,e))),e.send(mn(r)),()=>{e.listen(null),e.onState=()=>{}}),[e,r,u]);let g=on(d),_=d.game?.moves.length??0,v=(0,l.useRef)(_);(0,l.useEffect)(()=>{g&&_>v.current&&Rr(),v.current=_},[g,_]),(0,l.useEffect)(()=>Rn(d),[d.game,d.round,d.resigned,d.started,d.peerName,d]);let y=an(d),[b,x]=Ya(`${y}|${d.round}`,!!d.resigned);(0,l.useEffect)(()=>{if(!d.notice)return;let e=setTimeout(()=>u(e=>gn(e,{t:`dismiss`})),2600);return()=>clearTimeout(e)},[d.notice,u]);let[S,C]=(0,l.useState)(null);(0,l.useEffect)(()=>{if(!d.emote)return;C(d.emote);let e=setTimeout(()=>C(null),2200);return()=>clearTimeout(e)},[d.emote]);let w=tn(d),T=1-w,E=d.peerName||`상대`,D=f===`closed`||f===`failed`,O=f===`unstable`,k=e=>u(t=>gn(t,e)),A=d.game,j=d.kind?H[d.kind]:null,M=d.kind??`omok`,N=A&&j?j.winner(A):null,P=A&&j?j.toMove(A):0,F=d.resigned?d.resigned===`me`?{title:`기권했어요`,sub:``}:{title:`이겼어요`,sub:`상대 기권`}:N===null||!A?null:N===`draw`?{title:`무승부`,sub:Ua(M,A)}:{title:N===w?`이겼어요`:`졌어요`,sub:Ua(M,A)},ee=D?`연결이 끊겼어요`:O?`연결이 불안정해요… (다시 이어지면 계속)`:d.mismatch?`판본이 달라요. 새로 고침해 주세요`:!d.started||!A||!j?`상대를 기다리는 중…`:y?`판이 끝났어요`:on(d)?`내 차례 (${j.sides[w]})${Wa(M,A)}`:`${E} 차례`,I=d.ask?.by===`me`,te=d.ask?.by===`peer`?(0,q.jsxs)(so,{role:`alertdialog`,"aria-label":`상대의 요청`,children:[(0,q.jsxs)(`span`,{children:[E,`이(가) `,d.ask.what===`undo`?`무르기를`:`새 판을`,` 청했어요`]}),(0,q.jsx)(K,{$tone:`ice`,onClick:()=>k({t:`reply`,ok:!0}),children:`받기`}),(0,q.jsx)(K,{onClick:()=>k({t:`reply`,ok:!1}),children:`거절`})]}):null,ne=j?.sides??[`?`,`?`];return(0,q.jsx)(eo,{kind:M,mode:t===`host`?`온라인 · 방장`:`온라인`,onExit:a,online:D?`off`:`on`,players:[{icon:Ha(M,w),name:`나 (${ne[w]})`,active:d.started&&!y&&P===w},{icon:Ha(M,T),name:`${E} (${ne[T]})`,active:d.started&&!y&&P!==w,emote:S?.by===`peer`?S.id:void 0,...A?Ka(M,A,T):{}}],myEmote:S?.by===`me`?S.id:void 0,status:ee,notice:d.notice,prompt:D?(0,q.jsxs)(so,{role:`alert`,children:[(0,q.jsx)(`span`,{children:d.started?`판은 저장돼 있어요. 새 코드로 다시 연결하면 이어서 둬요`:`연결이 끊겼어요`}),d.started&&(0,q.jsx)(K,{$tone:`ice`,onClick:()=>o(d),children:`다시 연결`})]}):te,board:A&&d.kind?(0,q.jsx)(qa,{kind:d.kind,game:A,playable:sn(d)&&!D&&!O,me:w,onMove:e=>k({t:`place`,i:e}),flat:m}):null,actions:e=>(0,q.jsxs)(q.Fragment,{children:[(0,q.jsx)(K,{disabled:D||y||!!d.ask||!A?.moves.length,onClick:()=>k({t:`ask`,what:`undo`}),children:I&&d.ask?.what===`undo`?`무르기 청함…`:`무르기`}),(0,q.jsx)(K,{disabled:D||!!d.ask||!d.started,onClick:()=>k({t:`ask`,what:`rematch`}),children:I&&d.ask?.what===`rematch`?`새 판 청함…`:`새 판`}),(0,q.jsx)(K,{onClick:h,children:m?`3D 보기`:`평면 보기`}),(0,q.jsx)(K,{$tone:`red`,disabled:D||y||!d.started,onClick:async()=>await e(`기권할까요?`,`기권`,!0)&&k({t:`resign`}),children:`기권`})]}),emotes:!D&&d.started?(0,q.jsx)(`div`,{className:`emotes`,"aria-label":`감정 표현`,children:xt.map(e=>(0,q.jsx)(`button`,{onClick:()=>k({t:`emote`,id:e}),children:e},e))}):null,result:F&&b&&!D?{...F,actions:(0,q.jsxs)(q.Fragment,{children:[(0,q.jsx)(K,{$tone:`ice`,disabled:D||!!d.ask,onClick:()=>k({t:`ask`,what:`rematch`}),children:I?`새 판 청함…`:`한 판 더 (순서 바꿔서)`}),(0,q.jsx)(K,{onClick:()=>x(!1),children:`판 보기`})]}),prompt:te}:null})}function eo({kind:e,mode:t,onExit:n,online:r,players:i,myEmote:a,status:o,notice:s,prompt:c,board:l,actions:u,emotes:d,result:f}){let[p,m]=Ba();return(0,q.jsxs)(ro,{children:[(0,q.jsxs)(`section`,{className:`side`,children:[(0,q.jsxs)(io,{children:[(0,q.jsx)(K,{onClick:async()=>{(r!==`on`||await m(`대전에서 나갈까요? 연결이 끊겨요`,`나가기`,!0))&&n()},"aria-label":`나가기`,children:`←`}),(0,q.jsxs)(`div`,{className:`title`,children:[(0,q.jsx)(`b`,{children:H[e].name}),(0,q.jsxs)(`small`,{children:[r&&(0,q.jsx)(`i`,{className:`dot`,"data-on":r===`on`}),t]})]})]}),(0,q.jsx)(ao,{children:i.map((e,t)=>(0,q.jsxs)(`div`,{className:`p`,"data-active":e.active,children:[(0,q.jsx)(`img`,{className:`chip`,src:e.icon,alt:``}),(0,q.jsxs)(`div`,{className:`who`,children:[(0,q.jsx)(`span`,{children:e.name}),(e.took?.length||e.lead)&&(0,q.jsxs)(`span`,{className:`took`,"aria-label":`잡은 기물 ${e.took?.length??0}개`,children:[e.took?.map((e,t)=>(0,q.jsx)(`img`,{src:e,alt:``},t)),!!e.lead&&(0,q.jsxs)(`b`,{children:[`+`,e.lead]})]})]}),(t===0?a:e.emote)&&(0,q.jsx)(`em`,{children:t===0?a:e.emote},t===0?a:e.emote)]},t))}),(0,q.jsx)(`p`,{className:`status`,role:`status`,children:o}),s&&(0,q.jsx)(`p`,{className:`notice`,children:s}),!f&&c]}),(0,q.jsx)(`section`,{className:`stage`,children:l}),(0,q.jsxs)(`section`,{className:`bar`,children:[(0,q.jsx)(oo,{children:u(m)}),d]}),f&&(0,q.jsx)(co,{role:`dialog`,"aria-label":f.title,children:(0,q.jsxs)(`div`,{className:`card`,children:[(0,q.jsx)(`h2`,{children:f.title}),f.sub&&(0,q.jsx)(`p`,{children:f.sub}),f.prompt,(0,q.jsx)(`div`,{className:`row`,children:f.actions})]})}),p]})}var to=r`
  0% { opacity: 0; transform: translate(-50%, 0.3em) scale(0.9); }
  15%, 85% { opacity: 1; transform: translate(-50%, 0) scale(1); }
  100% { opacity: 0; transform: translate(-50%, -0.3em); }
`,no=r`
  from { opacity: 0; transform: translateY(0.6em); }
  to { opacity: 1; transform: none; }
`,ro=t.main`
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
  ${Nt} {
    .bar {
      position: sticky;
      bottom: 0;
      z-index: 5;
      padding-top: 0.5em;
      background: ${W.bg};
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
    color: ${W.ice};
  }
  .notice {
    margin: 0;
    padding: 0.4em 0.8em;
    font-size: 0.85em;
    color: ${W.sub};
    background: ${W.panelDeep};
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
      color: ${W.sub};
      background: ${W.panelDeep};
      ${G(W.line)}
      &:hover {
        color: ${W.text};
      }
    }
  }
`,io=t.header`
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
      color: ${W.sub};
    }
  }
  .dot {
    width: 0.5em;
    height: 0.5em;
    border-radius: 50%;
    background: ${W.red};
  }
  .dot[data-on='true'] {
    background: #5fd39a;
  }
`,ao=t.div`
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
    ${Ft}
    color: ${W.sub};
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
      color: ${W.ice};
    }
  }
  .p[data-active='true'] {
    color: ${W.text};
    background: #15305a;
    ${G(W.accent)}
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
    color: ${W.ink};
    background: ${W.ice};
    animation: ${to} 2.2s ease forwards;
    pointer-events: none;
  }
`,oo=t.div`
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 0.5em;

  ${Nt} {
    width: 100%;
    > * {
      flex: 1;
      padding: 0 0.6em;
    }
  }
`,so=t.div`
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: center;
  gap: 0.5em;
  padding: 0.5em 0.6em 0.5em 1em;
  background: ${W.panel};
  ${G(W.accent)}
  span {
    font-size: 0.9em;
  }
`,co=t.div`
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
    background: ${W.panel};
    ${G(W.lineStrong,`#040a16`)}
    animation: ${no} 0.3s ease-out;
  }
  h2 {
    margin: 0;
    font-size: 2em;
    font-weight: 400;
    color: ${W.ice};
  }
  p {
    margin: 0 0 0.5em;
    color: ${W.sub};
  }
  .row {
    display: flex;
    flex-wrap: wrap;
    justify-content: center;
    gap: 0.5em;
  }
`;function lo(){let e=Ut();if(e)return{t:`connect`,role:`guest`,kind:null,code:e};let t=zn();if(t?.t===`local`)return{t:`local`,kind:t.kind};if(t?.t===`ai`){let e=Fn();if(e)return{t:`ai`,kind:e.kind,level:e.level,resume:e}}return{t:`home`}}function uo(){let[e,t]=(0,l.useState)(lo);(0,l.useEffect)(()=>{Ut()&&history.replaceState(null,``,location.pathname+location.search)},[]);let[n,r]=(0,l.useState)(Cn),[i,a]=(0,l.useState)(Tn),[o,s]=(0,l.useState)(Dn);(0,l.useEffect)(()=>{Bn(e.t===`local`?{t:`local`,kind:e.kind}:e.t===`ai`?{t:`ai`}:null)},[e]);let c=(0,l.useCallback)(()=>{location.hash&&history.replaceState(null,``,location.pathname+location.search),t(e=>(e.t===`online`&&e.link.close(),{t:`home`}))},[]),u=(0,l.useCallback)((e,n,r)=>i=>t({t:`online`,role:e,kind:n,link:i,resume:r}),[]),d=(0,l.useCallback)(e=>{t(t=>(t.t===`online`&&t.link.close(),{t:`connect`,role:e.role,kind:e.kind,resume:e}))},[]);return(0,q.jsxs)(q.Fragment,{children:[(0,q.jsx)(Pt,{}),e.t===`home`&&(0,q.jsx)(Un,{name:n,onName:e=>{r(e),wn(e)},level:i,onLevel:e=>{a(e),En(e)},kind:o,onKind:e=>{s(e),On(e)},onPick:e=>{e===`ai`?(In(null),t({t:`ai`,kind:o,level:i})):e===`local`?t({t:`local`,kind:o}):(Rn(null),t({t:`connect`,role:e,kind:e===`host`?o:null}))},onResume:e=>t(e.t===`ai`?{t:`ai`,kind:e.save.kind,level:e.save.level,resume:e.save}:{t:`connect`,role:e.session.role,kind:e.session.kind,resume:e.session})}),e.t===`local`&&(0,q.jsx)(Qa,{kind:e.kind,onExit:c},e.kind),e.t===`ai`&&(0,q.jsx)(Za,{kind:e.kind,level:e.level,resume:e.resume,onExit:c}),e.t===`connect`&&(0,q.jsx)(Wt,{role:e.role,initial:e.code,resuming:!!e.resume,onReady:u(e.role,e.kind,e.resume),onBack:c}),e.t===`online`&&(0,q.jsx)($a,{link:e.link,role:e.role,kind:e.kind,name:n.trim(),resume:e.resume,onExit:c,onReconnect:d})]})}(0,u.createRoot)(document.getElementById(`root`)).render((0,q.jsx)(l.StrictMode,{children:(0,q.jsx)(uo,{})}));