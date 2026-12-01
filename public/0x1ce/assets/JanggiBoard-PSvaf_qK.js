import{r as e}from"./rolldown-runtime-BLXQ4ufn.js";import{i as t,s as n,t as r}from"./vendor-CM7FbQQI.js";import{$ as i,$n as a,Kn as o,Ln as s,Q as c,Qn as l,Rn as u,Un as d,Vn as f,Wn as ee,Xn as p,Yn as m,Z as h,Zn as g,ct as _,o as te,qn as v,st as y,t as b}from"./pixel-BRXv6rll.js";import{a as x,c as S,i as ne,l as re,r as C,s as w,t as T,u as ie}from"./boardKit-T1YR1Zq9.js";import{d as E,f as D,g as O,h as k,l as A,m as j,p as M}from"./index-BljAKZQv.js";import{n as N,r as P,t as F}from"./view3d-0blHXvBJ.js";var I=e(n(),1),L=r(),ae=30,R=240;function oe(e){let t=j(),n=D(t,e),{x:r,y:i,w:a,h:o}=t.top,s=(e,n)=>{let r=Math.round((e-t.x0)/t.cw),i=Math.round((n-t.y0)/t.ch);return r<0||i<0||r>=9||i>=10?null:{row:i,col:r}};if(e)return{w:t.w,h:t.h,image:n,at:(e,n)=>({...E(t,e,n),k:1,q:.92}),hit:s,reflect:!1,clip:()=>{}};let c=(e,t)=>({u:(e+.5-r)/a,v:(t+.5-i)/o}),l=N(a,o,Math.round(a*1.34),16,26),u=P(l,n,t.top,[],b.face,[b.icicle,b.icicleDark],e=>k((t,n,r,i)=>{let a=c(t,n),o=c(r,i);if(n===i){let t=l.project(a.u,a.v),n=l.project(o.u,o.v);e.fillStyle=b.grooveLight,e.fillRect(Math.round(t.x),Math.round(t.y)+1,Math.round(n.x-t.x)+1,1)}F(e,l,a.u,a.v,o.u,o.v,b.groove)},(t,n,r,i)=>{for(let[a,o]of[[3,3],[3,4],[4,3]]){let s=c(t+r*a,n+i*o),u=l.project(s.u,s.v);e.fillStyle=b.groove,e.fillRect(Math.round(u.x),Math.round(u.y),1,1)}},t));return{w:l.w,h:l.h,image:u,at(e,n){let r=E(t,e,n),{u:i,v:a}=c(r.x,r.y);return{...l.project(i,a),k:l.scaleAt(i,a),q:l.squashAt(i,a)}},hit(e,t){let n=l.unproject(e,t);return n?s(r+n.u*a-.5,i+n.v*o-.5):null},reflect:!0,clip:C(l)}}function se(e,t,n,r,i,a){e.fillStyle=a;for(let a=Math.floor(-i);a<=Math.ceil(i);a++){let o=(a+.5)/i;if(Math.abs(o)>1)continue;let s=Math.round(r*Math.sqrt(1-o*o));s>0&&e.fillRect(Math.round(t)-s,Math.round(n)+a,s*2,1)}}function ce(e,t){let n=e.b.slice();return m(n,e.turn,t),n}function z({game:e,playable:t,me:n,onMove:r,flat:i=!1,flip:m=!1}){let y=(0,I.useMemo)(()=>oe(i),[i]),b=e=>m?{row:9-p(e),col:8-f(e)}:{row:p(e),col:f(e)},C=(e,t)=>m?(9-e)*9+(8-t):e*9+t,E=(0,I.useRef)([]),D=(0,I.useRef)(null),k=(0,I.useRef)(null),j=w(y.w,y.h,D),[N,P]=(0,I.useState)(null),[F,z]=(0,I.useState)(null),[V,H]=(0,I.useState)(null),[U,W]=(0,I.useState)(null),[,ue]=(0,I.useState)(0);(0,I.useEffect)(()=>O(()=>ue(e=>e+1)),[]);let G=g(e),K=(0,I.useMemo)(()=>e.result||g(e)?[]:v(e),[e]),q=(0,I.useMemo)(()=>N===null?[]:K.filter(e=>d(e)===N),[K,N]),J=(0,I.useRef)({game:e,sel:N,targets:q,cursor:F,hover:V,flip:m,board:e.b,ghost:!1,slideAt:0,clearFx:!1,events:[]}),Y=G&&U!==null&&t?ce(e,U):e.b;J.current={...J.current,game:e,sel:N,targets:q,cursor:F,hover:V,flip:m,board:Y,ghost:Y!==e.b};let[de,X,fe]=h(),pe=(0,I.useRef)({b:e.b,n:e.moves.length}),Z=(0,I.useRef)(!1);(0,I.useLayoutEffect)(()=>{P(null),W(null);let t=pe.current;pe.current={b:e.b,n:e.moves.length};let n=e.moves.at(-1);if(e.moves.length!==t.n+1){Z.current=!1,J.current.events=[],J.current.clearFx=!0,fe();return}if(n===void 0||n>=16384)return;J.current.slideAt=Z.current?0:performance.now(),Z.current=!1;let r=t.b[a(n)];r&&J.current.events.push({t:`capture`,sq:a(n),piece:r});let i=o(e,e.turn);e.reason===`외통`?(J.current.events.push({t:`mate`,sq:i}),X(_(`외통!`,`Checkmate!`),!0)):e.reason===`빅장`?X(_(`빅장!`,`Facing generals!`),!0):!e.result&&ee(e)&&(J.current.events.push({t:`check`,sq:i}),X(_(`장군!`,`Check!`)))},[e,X,fe]),(0,I.useEffect)(()=>{t||P(null)},[t]),(0,I.useEffect)(()=>{let e=k.current;if(!e)return;let t=e.getContext(`2d`);t.imageSmoothingEnabled=!1;let n=matchMedia(`(prefers-reduced-motion: reduce)`).matches,r=0,i=0,s=[],c=e=>{let t=J.current.flip,n=t?9-p(e):p(e),r=t?8-f(e):f(e);return y.at(n,r)},l=e=>{if(r=requestAnimationFrame(l),e-i<1e3/ae)return;i=e;let{game:u,sel:f,targets:p,cursor:m,hover:h,slideAt:_,board:v,ghost:b}=J.current,x=e/1e3;t.clearRect(0,0,y.w,y.h),t.drawImage(y.image,0,0);let S=u.moves.at(-1),C=S!==void 0&&S<16384?S:null,w=(e,n,r=.42)=>{let i=c(e),a=25*i.k*r;se(t,i.x,i.y,a,a*i.q,n)};if(C!==null&&(w(d(C),`rgba(255, 226, 122, 0.45)`,.3),w(a(C),`rgba(255, 226, 122, 0.55)`)),f!==null&&w(f,`rgba(110, 210, 255, 0.6)`,.5),!u.result&&!g(u)&&ee(u)){let e=o(u,u.turn);e>=0&&w(e,`rgba(255, 90, 110, ${.45+.2*Math.sin(x*6)})`,.55)}let T=ge.current;h!==null&&h!==f&&!T&&w(h,`rgba(255, 255, 255, 0.25)`,.38),T?.over!=null&&p.some(e=>a(e)===T.over)&&w(T.over,`rgba(255, 226, 122, 0.7)`,.55);for(let e of p){let n=a(e),r=c(n);if(t.fillStyle=`rgba(20, 70, 120, 0.75)`,u.b[n]){let e=Math.round(11*r.k),n=Math.round(e*r.q);for(let i of[-1,1])for(let a of[-1,1]){let o=Math.round(r.x+i*e),s=Math.round(r.y+a*n);t.fillRect(i<0?o:o-2,s,3,1),t.fillRect(o,a<0?s:s-1,1,2)}}else se(t,r.x,r.y,2.5*r.k,2.5*r.k*r.q,`rgba(20, 70, 120, 0.7)`)}if(m!==null){let e=c(m);te(t,e.x,e.y,e.k*1.5)}let D=e-_,O=C!==null&&D<R&&!n?C:null,k=[];for(let e=0;e<v.length;e++){let t=v[e];if(!t||T?.sq===e)continue;let n=c(e),r=0;if(O!==null&&e===a(O)){let e=D/R,t=c(d(O));n={x:t.x+(n.x-t.x)*e,y:t.y+(n.y-t.y)*e,k:t.k+(n.k-t.k)*e,q:t.q+(n.q-t.q)*e},r=Math.sin(e*Math.PI)*7}else e===f&&(r=2.5+Math.sin(x*7));k.push({sq:e,...n,lift:r*n.k,piece:t})}k.sort((e,t)=>e.y-t.y),t.save(),y.clip(t);for(let e of k)b&&u.b[e.sq]!==e.piece||A(t,e.piece,e.x,e.y,e.k,e.q,e.lift,`under`,y.reflect);t.restore();let j=[];for(let e of k){let n=b&&u.b[e.sq]!==e.piece,r=A(t,e.piece,e.x,e.y,e.k,e.q,e.lift,`piece`,!1,n?.55+.15*Math.sin(x*5):1);n||j.push({sq:e.sq,...r})}E.current=j;let M=T&&u.b[T.sq];if(T&&M){let e=c(T.sq),n=e.k*1.15;A(t,M,T.fx,T.fy,n,e.q,0,`piece`,!1)}for(let r of J.current.events.splice(0)){if(n||r.sq<0)continue;let i=c(r.sq),a=25*i.k,o=r.piece?A(t,r.piece,-999,-999,i.k,i.q,0,`piece`).sprite:void 0;s.push(...ne(r.t,e,i,a,y,o))}if(u.reason===`외통`){let e=o(u,u.turn),n=j.find(t=>t.sq===e);n&&t.drawImage(ie(n.sprite),n.left,n.top)}J.current.clearFx&&(J.current.clearFx=!1,s=[]),s=re(t,s,e)};return r=requestAnimationFrame(l),()=>cancelAnimationFrame(r)},[y]);let Q=i=>{if(i===null||!t||G)return P(null);if(N!==null){let e=q.find(e=>a(e)===i);if(e!==void 0)return P(null),r(e)}let o=e.b[i];o&&l(o)===n&&e.turn===n&&K.some(e=>d(e)===i)?P(i===N?null:i):P(null)},me=(e,t)=>{let n=y.hit(e,t);return ve(x(E.current,e,t),n?C(n.row,n.col):null)},he=e=>{let t=k.current.getBoundingClientRect();return me((e.clientX-t.left)/t.width*y.w,(e.clientY-t.top)/t.height*y.h)},{drag:ge,handlers:_e}=S(k,y,{game:e,base:e=>{let t=b(e);return y.at(t.row,t.col)},lift:e=>{let t=b(e);return 22*y.at(t.row,t.col).k*1.15},target:(e,t)=>{let n=y.hit(e,t);return n?C(n.row,n.col):null},pick:me,sel:N,canGrab:r=>{let i=e.b[r];return t&&!G&&!!i&&l(i)===n&&e.turn===n&&K.some(e=>d(e)===r)},grab:P,press:Q,drop:e=>e===null||!q.some(t=>a(t)===e)?!1:(Z.current=!0,Q(e),!0)}),ve=(e,t)=>{if(N!==null){let n=e=>e!==null&&q.some(t=>a(t)===e);if(n(e))return e;if(n(t))return t}return e??t},ye=e=>{let t={ArrowLeft:[0,-1],ArrowRight:[0,1],ArrowUp:[-1,0],ArrowDown:[1,0]}[e.key];if(t){e.preventDefault();let n=b(F??C(8,4)),r=Math.min(9,Math.max(0,n.row+t[0])),i=Math.min(8,Math.max(0,n.col+t[1]));z(C(r,i))}else if(e.key===`Enter`||e.key===` `){if(e.preventDefault(),F===null)return z(C(8,4));Q(F)}else e.key===`Escape`&&P(null)},$=e.turn===`c`?_(`초`,`Cho`):_(`한`,`Han`),be=t&&e.turn===n;return(0,L.jsxs)(T,{ref:D,children:[(0,L.jsx)(`canvas`,{ref:k,width:y.w,height:y.h,style:{width:y.w*j,height:y.h*j,cursor:t?`pointer`:`default`,touchAction:t?`none`:void 0},tabIndex:0,role:`grid`,"aria-label":_(`장기판, ${e.result?`판이 끝남`:`${$} 차례`}. 화살표로 자리를 옮기고 Enter로 고르고 둬요`,`Janggi board, ${e.result?`game over`:`${$} to move`}. Arrow keys to move, Enter to select and place`),onKeyDown:ye,onFocus:e=>F===null&&e.currentTarget.matches(`:focus-visible`)&&z(C(8,4)),onBlur:()=>z(null),..._e,onPointerMove:e=>{_e.onPointerMove(e),e.pointerType===`mouse`&&H(he(e))},onPointerLeave:()=>H(null)}),de,G&&!e.result&&(0,L.jsx)(le,{role:`dialog`,"aria-label":_(`상차림`,`Setup`),children:be?(0,L.jsxs)(L.Fragment,{children:[(0,L.jsxs)(`h3`,{children:[_(`상차림`,`Setup`),` (`,$,`)`]}),(0,L.jsx)(`div`,{className:`list`,children:s.map((t,n)=>(0,L.jsxs)(c,{onMouseEnter:()=>W(n),onMouseLeave:()=>W(null),onFocus:()=>W(n),onBlur:()=>W(null),onClick:()=>r(16384+n),"aria-label":_(t,B[n]),children:[(0,L.jsx)(`span`,{className:`pieces`,"aria-hidden":`true`,children:u[n].map((t,n)=>(0,L.jsx)(`img`,{"data-gap":n===2,src:M(e.turn===`c`?t.toUpperCase():t),alt:``},n))}),(0,L.jsx)(`small`,{children:_(t,B[n])})]},t))}),(0,L.jsx)(`p`,{children:_(`내 쪽에서 보아 왼쪽부터`,`Left to right from your side`)})]}):(0,L.jsx)(`h3`,{children:_(`${$}이 상차림을 고르는 중…`,`${$} is choosing a setup…`)})})]})}var B=[`Ma-Sang-Ma-Sang`,`Sang-Ma-Sang-Ma`,`Ma-Sang-Sang-Ma`,`Sang-Ma-Ma-Sang`],le=t.div`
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
  background: ${i.panel};
  ${y(i.accent,`#040a16`)}

  h3 {
    margin: 0;
    font-size: 1em;
    color: ${i.ice};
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
      color: ${i.sub};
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
    color: ${i.faint};
  }
`;export{z as default};