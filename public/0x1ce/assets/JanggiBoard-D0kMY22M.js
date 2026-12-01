import{r as e}from"./rolldown-runtime-BLXQ4ufn.js";import{i as t,s as n,t as r}from"./vendor-CM7FbQQI.js";import{$t as i,F as a,G as o,I as s,Qt as c,W as l,an as u,cn as d,dn as f,fn as p,in as m,mn as h,nn as g,pn as _,sn as v,un as y}from"./store-DYWm7h47.js";import{C as ee,a as b,c as x,i as S,j as C,l as w,o as T,s as E,u as D,y as O}from"./index-BUW3WGI3.js";import{a as k,c as A,i as te,l as ne,r as j,s as M,t as N,u as re}from"./boardKit-C1_Wx7RL.js";import{n as P,r as F,t as I}from"./view3d-0blHXvBJ.js";var L=e(n(),1),R=r(),ie=30,z=240;function ae(e){let t=x(),n=T(t,e),{x:r,y:i,w:a,h:o}=t.top,s=(e,n)=>{let r=Math.round((e-t.x0)/t.cw),i=Math.round((n-t.y0)/t.ch);return r<0||i<0||r>=9||i>=10?null:{row:i,col:r}};if(e)return{w:t.w,h:t.h,image:n,at:(e,n)=>({...b(t,e,n),k:1,q:.92}),hit:s,reflect:!1,clip:()=>{}};let c=(e,t)=>({u:(e+.5-r)/a,v:(t+.5-i)/o}),l=P(a,o,Math.round(a*1.34),16,26),u=F(l,n,t.top,[],O.face,[O.icicle,O.icicleDark],e=>w((t,n,r,i)=>{let a=c(t,n),o=c(r,i);if(n===i){let t=l.project(a.u,a.v),n=l.project(o.u,o.v);e.fillStyle=O.grooveLight,e.fillRect(Math.round(t.x),Math.round(t.y)+1,Math.round(n.x-t.x)+1,1)}I(e,l,a.u,a.v,o.u,o.v,O.groove)},(t,n,r,i)=>{for(let[a,o]of[[3,3],[3,4],[4,3]]){let s=c(t+r*a,n+i*o),u=l.project(s.u,s.v);e.fillStyle=O.groove,e.fillRect(Math.round(u.x),Math.round(u.y),1,1)}},t));return{w:l.w,h:l.h,image:u,at(e,n){let r=b(t,e,n),{u:i,v:a}=c(r.x,r.y);return{...l.project(i,a),k:l.scaleAt(i,a),q:l.squashAt(i,a)}},hit(e,t){let n=l.unproject(e,t);return n?s(r+n.u*a-.5,i+n.v*o-.5):null},reflect:!0,clip:j(l)}}function B(e,t,n,r,i,a){e.fillStyle=a;for(let a=Math.floor(-i);a<=Math.ceil(i);a++){let o=(a+.5)/i;if(Math.abs(o)>1)continue;let s=Math.round(r*Math.sqrt(1-o*o));s>0&&e.fillRect(Math.round(t)-s,Math.round(n)+a,s*2,1)}}function oe(e,t){let n=e.b.slice();return y(n,e.turn,t),n}function V({game:e,playable:t,me:n,onMove:r,flat:s=!1,flip:l=!1}){let y=(0,L.useMemo)(()=>ae(s),[s]),b=e=>l?{row:9-f(e),col:8-g(e)}:{row:f(e),col:g(e)},x=(e,t)=>l?(9-e)*9+(8-t):e*9+t,w=(0,L.useRef)([]),T=(0,L.useRef)(null),O=(0,L.useRef)(null),j=M(y.w,y.h,T),[P,F]=(0,L.useState)(null),[I,V]=(0,L.useState)(null),[U,W]=(0,L.useState)(null),[ce,G]=(0,L.useState)(null),[,le]=(0,L.useState)(0);(0,L.useEffect)(()=>D(()=>le(e=>e+1)),[]);let K=p(e),q=(0,L.useMemo)(()=>e.result||p(e)?[]:d(e),[e]),J=(0,L.useMemo)(()=>P===null?[]:q.filter(e=>m(e)===P),[q,P]),Y=(0,L.useRef)({game:e,sel:P,targets:J,cursor:I,hover:U,flip:l,board:e.b,ghost:!1,slideAt:0,clearFx:!1,events:[]}),ue=K&&ce!==null&&t?oe(e,ce):e.b;Y.current={...Y.current,game:e,sel:P,targets:J,cursor:I,hover:U,flip:l,board:ue,ghost:ue!==e.b};let[de,X,fe]=C(),pe=(0,L.useRef)({b:e.b,n:e.moves.length}),Z=(0,L.useRef)(!1);(0,L.useLayoutEffect)(()=>{F(null),G(null);let t=pe.current;pe.current={b:e.b,n:e.moves.length};let n=e.moves.at(-1);if(e.moves.length!==t.n+1){Z.current=!1,Y.current.events=[],Y.current.clearFx=!0,fe();return}if(n===void 0||n>=16384)return;Y.current.slideAt=Z.current?0:performance.now(),Z.current=!1;let r=t.b[h(n)];r&&Y.current.events.push({t:`capture`,sq:h(n),piece:r});let i=v(e,e.turn);e.reason===`외통`?(Y.current.events.push({t:`mate`,sq:i}),X(o(`외통!`,`Checkmate!`),!0)):e.reason===`빅장`?X(o(`빅장!`,`Facing generals!`),!0):!e.result&&u(e)&&(Y.current.events.push({t:`check`,sq:i}),X(o(`장군!`,`Check!`)))},[e,X,fe]),(0,L.useEffect)(()=>{t||F(null)},[t]),(0,L.useEffect)(()=>{let e=O.current;if(!e)return;let t=e.getContext(`2d`);t.imageSmoothingEnabled=!1;let n=matchMedia(`(prefers-reduced-motion: reduce)`).matches,r=0,i=0,a=[],o=e=>{let t=Y.current.flip,n=t?9-f(e):f(e),r=t?8-g(e):g(e);return y.at(n,r)},s=e=>{if(r=requestAnimationFrame(s),e-i<1e3/ie)return;i=e;let{game:c,sel:l,targets:d,cursor:f,hover:g,slideAt:_,board:b,ghost:x}=Y.current,C=e/1e3;t.clearRect(0,0,y.w,y.h),t.drawImage(y.image,0,0);let T=c.moves.at(-1),E=T!==void 0&&T<16384?T:null,D=(e,n,r=.42)=>{let i=o(e),a=25*i.k*r;B(t,i.x,i.y,a,a*i.q,n)};if(E!==null&&(D(m(E),`rgba(255, 226, 122, 0.45)`,.3),D(h(E),`rgba(255, 226, 122, 0.55)`)),l!==null&&D(l,`rgba(110, 210, 255, 0.6)`,.5),!c.result&&!p(c)&&u(c)){let e=v(c,c.turn);e>=0&&D(e,`rgba(255, 90, 110, ${.45+.2*Math.sin(C*6)})`,.55)}let O=ge.current;g!==null&&g!==l&&!O&&D(g,`rgba(255, 255, 255, 0.25)`,.38),O?.over!=null&&d.some(e=>h(e)===O.over)&&D(O.over,`rgba(255, 226, 122, 0.7)`,.55);for(let e of d){let n=h(e),r=o(n);if(t.fillStyle=`rgba(20, 70, 120, 0.75)`,c.b[n]){let e=Math.round(11*r.k),n=Math.round(e*r.q);for(let i of[-1,1])for(let a of[-1,1]){let o=Math.round(r.x+i*e),s=Math.round(r.y+a*n);t.fillRect(i<0?o:o-2,s,3,1),t.fillRect(o,a<0?s:s-1,1,2)}}else B(t,r.x,r.y,2.5*r.k,2.5*r.k*r.q,`rgba(20, 70, 120, 0.7)`)}if(f!==null){let e=o(f);ee(t,e.x,e.y,e.k*1.5)}let k=e-_,A=E!==null&&k<z&&!n?E:null,j=[];for(let e=0;e<b.length;e++){let t=b[e];if(!t||O?.sq===e)continue;let n=o(e),r=0;if(A!==null&&e===h(A)){let e=k/z,t=o(m(A));n={x:t.x+(n.x-t.x)*e,y:t.y+(n.y-t.y)*e,k:t.k+(n.k-t.k)*e,q:t.q+(n.q-t.q)*e},r=Math.sin(e*Math.PI)*7}else e===l&&(r=2.5+Math.sin(C*7));j.push({sq:e,...n,lift:r*n.k,piece:t})}j.sort((e,t)=>e.y-t.y),t.save(),y.clip(t);for(let e of j)x&&c.b[e.sq]!==e.piece||S(t,e.piece,e.x,e.y,e.k,e.q,e.lift,`under`,y.reflect);t.restore();let M=[];for(let e of j){let n=x&&c.b[e.sq]!==e.piece,r=S(t,e.piece,e.x,e.y,e.k,e.q,e.lift,`piece`,!1,n?.55+.15*Math.sin(C*5):1);n||M.push({sq:e.sq,...r})}w.current=M;let N=O&&c.b[O.sq];if(O&&N){let e=o(O.sq),n=e.k*1.15;S(t,N,O.fx,O.fy,n,e.q,0,`piece`,!1)}for(let r of Y.current.events.splice(0)){if(n||r.sq<0)continue;let i=o(r.sq),s=25*i.k,c=r.piece?S(t,r.piece,-999,-999,i.k,i.q,0,`piece`).sprite:void 0;a.push(...te(r.t,e,i,s,y,c))}if(c.reason===`외통`){let e=v(c,c.turn),n=M.find(t=>t.sq===e);n&&t.drawImage(re(n.sprite),n.left,n.top)}Y.current.clearFx&&(Y.current.clearFx=!1,a=[]),a=ne(t,a,e)};return r=requestAnimationFrame(s),()=>cancelAnimationFrame(r)},[y]);let Q=i=>{if(i===null||!t||K)return F(null);if(P!==null){let e=J.find(e=>h(e)===i);if(e!==void 0)return F(null),r(e)}let a=e.b[i];a&&_(a)===n&&e.turn===n&&q.some(e=>m(e)===i)?F(i===P?null:i):F(null)},me=(e,t)=>{let n=y.hit(e,t);return ve(k(w.current,e,t),n?x(n.row,n.col):null)},he=e=>{let t=O.current.getBoundingClientRect();return me((e.clientX-t.left)/t.width*y.w,(e.clientY-t.top)/t.height*y.h)},{drag:ge,handlers:_e}=A(O,y,{game:e,base:e=>{let t=b(e);return y.at(t.row,t.col)},lift:e=>{let t=b(e);return 22*y.at(t.row,t.col).k*1.15},target:(e,t)=>{let n=y.hit(e,t);return n?x(n.row,n.col):null},pick:me,sel:P,canGrab:r=>{let i=e.b[r];return t&&!K&&!!i&&_(i)===n&&e.turn===n&&q.some(e=>m(e)===r)},grab:F,press:Q,drop:e=>e===null||!J.some(t=>h(t)===e)?!1:(Z.current=!0,Q(e),!0)}),ve=(e,t)=>{if(P!==null){let n=e=>e!==null&&J.some(t=>h(t)===e);if(n(e))return e;if(n(t))return t}return e??t},ye=e=>{let t={ArrowLeft:[0,-1],ArrowRight:[0,1],ArrowUp:[-1,0],ArrowDown:[1,0]}[e.key];if(t){e.preventDefault();let n=b(I??x(8,4)),r=Math.min(9,Math.max(0,n.row+t[0])),i=Math.min(8,Math.max(0,n.col+t[1]));V(x(r,i))}else if(e.key===`Enter`||e.key===` `){if(e.preventDefault(),I===null)return V(x(8,4));Q(I)}else e.key===`Escape`&&F(null)},$=e.turn===`c`?o(`초`,`Cho`):o(`한`,`Han`),be=t&&e.turn===n;return(0,R.jsxs)(N,{ref:T,children:[(0,R.jsx)(`canvas`,{ref:O,width:y.w,height:y.h,style:{width:y.w*j,height:y.h*j,cursor:t?`pointer`:`default`,touchAction:t?`none`:void 0},tabIndex:0,role:`grid`,"aria-label":o(`장기판, ${e.result?`판이 끝남`:`${$} 차례`}. 화살표로 자리를 옮기고 Enter로 고르고 둬요`,`Janggi board, ${e.result?`game over`:`${$} to move`}. Arrow keys to move, Enter to select and place`),onKeyDown:ye,onFocus:e=>I===null&&e.currentTarget.matches(`:focus-visible`)&&V(x(8,4)),onBlur:()=>V(null),..._e,onPointerMove:e=>{_e.onPointerMove(e),e.pointerType===`mouse`&&W(he(e))},onPointerLeave:()=>W(null)}),de,K&&!e.result&&(0,R.jsx)(se,{role:`dialog`,"aria-label":o(`상차림`,`Setup`),children:be?(0,R.jsxs)(R.Fragment,{children:[(0,R.jsxs)(`h3`,{children:[o(`상차림`,`Setup`),` (`,$,`)`]}),(0,R.jsx)(`div`,{className:`list`,children:c.map((t,n)=>(0,R.jsxs)(a,{onMouseEnter:()=>G(n),onMouseLeave:()=>G(null),onFocus:()=>G(n),onBlur:()=>G(null),onClick:()=>r(16384+n),"aria-label":o(t,H[n]),children:[(0,R.jsx)(`span`,{className:`pieces`,"aria-hidden":`true`,children:i[n].map((t,n)=>(0,R.jsx)(`img`,{"data-gap":n===2,src:E(e.turn===`c`?t.toUpperCase():t),alt:``},n))}),(0,R.jsx)(`small`,{children:o(t,H[n])})]},t))}),(0,R.jsx)(`p`,{children:o(`내 쪽에서 보아 왼쪽부터`,`Left to right from your side`)})]}):(0,R.jsx)(`h3`,{children:o(`${$}이 상차림을 고르는 중…`,`${$} is choosing a setup…`)})})]})}var H=[`Ma-Sang-Ma-Sang`,`Sang-Ma-Sang-Ma`,`Ma-Sang-Sang-Ma`,`Sang-Ma-Ma-Sang`],se=t.div`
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
  background: ${s.panel};
  ${l(s.accent,`#040a16`)}

  h3 {
    margin: 0;
    font-size: 1em;
    color: ${s.ice};
  }
  .list {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 0.4em;
    > button {
      flex-direction: column;
      gap: 0.25em;
      min-height: auto;
      padding: 0.45em 0.6em;
    }
    small {
      font-size: 0.75em;
      color: ${s.sub};
    }
  }
  .pieces {
    display: flex;
    gap: 2px;
    img {
      width: 24px;
      height: auto;
      image-rendering: pixelated;
    }
    img[data-gap='true'] {
      margin-left: 8px;
    }
  }
  p {
    margin: 0;
    font-size: 0.75em;
    color: ${s.faint};
  }
`;export{V as default};