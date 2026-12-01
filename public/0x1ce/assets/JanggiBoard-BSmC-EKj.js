import{r as e}from"./rolldown-runtime-BLXQ4ufn.js";import{i as t,s as n,t as r}from"./vendor-CM7FbQQI.js";import{Cn as i,En as a,Fn as o,In as s,Ln as c,Mn as l,On as u,Pn as d,Q as f,Rn as p,Sn as m,X as h,Z as ee,jn as g,kn as _,o as te,ot as v,st as y,t as b}from"./pixel-DKOtwIvA.js";import{a as x,c as S,i as ne,l as re,r as C,s as w,t as T,u as ie}from"./boardKit-BvsUgi5L.js";import{c as E,d as D,f as O,h as k,m as A,p as j,u as M}from"./index-Ctggl67B.js";import{n as N,r as P,t as F}from"./view3d-0blHXvBJ.js";var I=e(n(),1),L=r(),ae=30,R=240;function oe(e){let t=j(),n=D(t,e),{x:r,y:i,w:a,h:o}=t.top,s=(e,n)=>{let r=Math.round((e-t.x0)/t.cw),i=Math.round((n-t.y0)/t.ch);return r<0||i<0||r>=9||i>=10?null:{row:i,col:r}};if(e)return{w:t.w,h:t.h,image:n,at:(e,n)=>({...M(t,e,n),k:1,q:.92}),hit:s,reflect:!1,clip:()=>{}};let c=(e,t)=>({u:(e+.5-r)/a,v:(t+.5-i)/o}),l=N(a,o,Math.round(a*1.34),16,26),u=P(l,n,t.top,[],b.face,[b.icicle,b.icicleDark],e=>A((t,n,r,i)=>{let a=c(t,n),o=c(r,i);if(n===i){let t=l.project(a.u,a.v),n=l.project(o.u,o.v);e.fillStyle=b.grooveLight,e.fillRect(Math.round(t.x),Math.round(t.y)+1,Math.round(n.x-t.x)+1,1)}F(e,l,a.u,a.v,o.u,o.v,b.groove)},(t,n,r,i)=>{for(let[a,o]of[[3,3],[3,4],[4,3]]){let s=c(t+r*a,n+i*o),u=l.project(s.u,s.v);e.fillStyle=b.groove,e.fillRect(Math.round(u.x),Math.round(u.y),1,1)}},t));return{w:l.w,h:l.h,image:u,at(e,n){let r=M(t,e,n),{u:i,v:a}=c(r.x,r.y);return{...l.project(i,a),k:l.scaleAt(i,a),q:l.squashAt(i,a)}},hit(e,t){let n=l.unproject(e,t);return n?s(r+n.u*a-.5,i+n.v*o-.5):null},reflect:!0,clip:C(l)}}function se(e,t,n,r,i,a){e.fillStyle=a;for(let a=Math.floor(-i);a<=Math.ceil(i);a++){let o=(a+.5)/i;if(Math.abs(o)>1)continue;let s=Math.round(r*Math.sqrt(1-o*o));s>0&&e.fillRect(Math.round(t)-s,Math.round(n)+a,s*2,1)}}function ce(e,t){let n=e.b.slice();return d(n,e.turn,t),n}function z({game:e,playable:t,me:n,onMove:r,flat:d=!1,flip:f=!1}){let v=(0,I.useMemo)(()=>oe(d),[d]),b=e=>f?{row:9-o(e),col:8-a(e)}:{row:o(e),col:a(e)},C=(e,t)=>f?(9-e)*9+(8-t):e*9+t,D=(0,I.useRef)([]),A=(0,I.useRef)(null),j=(0,I.useRef)(null),M=w(v.w,v.h,A),[N,P]=(0,I.useState)(null),[F,z]=(0,I.useState)(null),[V,H]=(0,I.useState)(null),[U,W]=(0,I.useState)(null),[,ue]=(0,I.useState)(0);(0,I.useEffect)(()=>k(()=>ue(e=>e+1)),[]);let G=s(e),K=(0,I.useMemo)(()=>e.result||s(e)?[]:l(e),[e]),q=(0,I.useMemo)(()=>N===null?[]:K.filter(e=>u(e)===N),[K,N]),J=(0,I.useRef)({game:e,sel:N,targets:q,cursor:F,hover:V,flip:f,board:e.b,ghost:!1,slideAt:0,clearFx:!1,events:[]}),Y=G&&U!==null&&t?ce(e,U):e.b;J.current={...J.current,game:e,sel:N,targets:q,cursor:F,hover:V,flip:f,board:Y,ghost:Y!==e.b};let[de,X,fe]=h(),pe=(0,I.useRef)({b:e.b,n:e.moves.length}),Z=(0,I.useRef)(!1);(0,I.useLayoutEffect)(()=>{P(null),W(null);let t=pe.current;pe.current={b:e.b,n:e.moves.length};let n=e.moves.at(-1);if(e.moves.length!==t.n+1){Z.current=!1,J.current.events=[],J.current.clearFx=!0,fe();return}if(n===void 0||n>=16384)return;J.current.slideAt=Z.current?0:performance.now(),Z.current=!1;let r=t.b[p(n)];r&&J.current.events.push({t:`capture`,sq:p(n),piece:r});let i=g(e,e.turn);e.reason===`외통`?(J.current.events.push({t:`mate`,sq:i}),X(y(`외통!`,`Checkmate!`),!0)):e.reason===`빅장`?X(y(`빅장!`,`Facing generals!`),!0):!e.result&&_(e)&&(J.current.events.push({t:`check`,sq:i}),X(y(`장군!`,`Check!`)))},[e,X,fe]),(0,I.useEffect)(()=>{t||P(null)},[t]),(0,I.useEffect)(()=>{let e=j.current;if(!e)return;let t=e.getContext(`2d`);t.imageSmoothingEnabled=!1;let n=matchMedia(`(prefers-reduced-motion: reduce)`).matches,r=0,i=0,c=[],l=e=>{let t=J.current.flip,n=t?9-o(e):o(e),r=t?8-a(e):a(e);return v.at(n,r)},d=e=>{if(r=requestAnimationFrame(d),e-i<1e3/ae)return;i=e;let{game:a,sel:o,targets:f,cursor:m,hover:h,slideAt:ee,board:y,ghost:b}=J.current,x=e/1e3;t.clearRect(0,0,v.w,v.h),t.drawImage(v.image,0,0);let S=a.moves.at(-1),C=S!==void 0&&S<16384?S:null,w=(e,n,r=.42)=>{let i=l(e),a=25*i.k*r;se(t,i.x,i.y,a,a*i.q,n)};if(C!==null&&(w(u(C),`rgba(255, 226, 122, 0.45)`,.3),w(p(C),`rgba(255, 226, 122, 0.55)`)),o!==null&&w(o,`rgba(110, 210, 255, 0.6)`,.5),!a.result&&!s(a)&&_(a)){let e=g(a,a.turn);e>=0&&w(e,`rgba(255, 90, 110, ${.45+.2*Math.sin(x*6)})`,.55)}let T=ge.current;h!==null&&h!==o&&!T&&w(h,`rgba(255, 255, 255, 0.25)`,.38),T?.over!=null&&f.some(e=>p(e)===T.over)&&w(T.over,`rgba(255, 226, 122, 0.7)`,.55);for(let e of f){let n=p(e),r=l(n);if(t.fillStyle=`rgba(20, 70, 120, 0.75)`,a.b[n]){let e=Math.round(11*r.k),n=Math.round(e*r.q);for(let i of[-1,1])for(let a of[-1,1]){let o=Math.round(r.x+i*e),s=Math.round(r.y+a*n);t.fillRect(i<0?o:o-2,s,3,1),t.fillRect(o,a<0?s:s-1,1,2)}}else se(t,r.x,r.y,2.5*r.k,2.5*r.k*r.q,`rgba(20, 70, 120, 0.7)`)}if(m!==null){let e=l(m);te(t,e.x,e.y,e.k*1.5)}let O=e-ee,k=C!==null&&O<R&&!n?C:null,A=[];for(let e=0;e<y.length;e++){let t=y[e];if(!t||T?.sq===e)continue;let n=l(e),r=0;if(k!==null&&e===p(k)){let e=O/R,t=l(u(k));n={x:t.x+(n.x-t.x)*e,y:t.y+(n.y-t.y)*e,k:t.k+(n.k-t.k)*e,q:t.q+(n.q-t.q)*e},r=Math.sin(e*Math.PI)*7}else e===o&&(r=2.5+Math.sin(x*7));A.push({sq:e,...n,lift:r*n.k,piece:t})}A.sort((e,t)=>e.y-t.y),t.save(),v.clip(t);for(let e of A)b&&a.b[e.sq]!==e.piece||E(t,e.piece,e.x,e.y,e.k,e.q,e.lift,`under`,v.reflect);t.restore();let j=[];for(let e of A){let n=b&&a.b[e.sq]!==e.piece,r=E(t,e.piece,e.x,e.y,e.k,e.q,e.lift,`piece`,!1,n?.55+.15*Math.sin(x*5):1);n||j.push({sq:e.sq,...r})}D.current=j;let M=T&&a.b[T.sq];if(T&&M){let e=l(T.sq),n=e.k*1.15;E(t,M,T.fx,T.fy,n,e.q,0,`piece`,!1)}for(let r of J.current.events.splice(0)){if(n||r.sq<0)continue;let i=l(r.sq),a=25*i.k,o=r.piece?E(t,r.piece,-999,-999,i.k,i.q,0,`piece`).sprite:void 0;c.push(...ne(r.t,e,i,a,v,o))}if(a.reason===`외통`){let e=g(a,a.turn),n=j.find(t=>t.sq===e);n&&t.drawImage(ie(n.sprite),n.left,n.top)}J.current.clearFx&&(J.current.clearFx=!1,c=[]),c=re(t,c,e)};return r=requestAnimationFrame(d),()=>cancelAnimationFrame(r)},[v]);let Q=i=>{if(i===null||!t||G)return P(null);if(N!==null){let e=q.find(e=>p(e)===i);if(e!==void 0)return P(null),r(e)}let a=e.b[i];a&&c(a)===n&&e.turn===n&&K.some(e=>u(e)===i)?P(i===N?null:i):P(null)},me=(e,t)=>{let n=v.hit(e,t);return ve(x(D.current,e,t),n?C(n.row,n.col):null)},he=e=>{let t=j.current.getBoundingClientRect();return me((e.clientX-t.left)/t.width*v.w,(e.clientY-t.top)/t.height*v.h)},{drag:ge,handlers:_e}=S(j,v,{game:e,base:e=>{let t=b(e);return v.at(t.row,t.col)},lift:e=>{let t=b(e);return 22*v.at(t.row,t.col).k*1.15},target:(e,t)=>{let n=v.hit(e,t);return n?C(n.row,n.col):null},pick:me,sel:N,canGrab:r=>{let i=e.b[r];return t&&!G&&!!i&&c(i)===n&&e.turn===n&&K.some(e=>u(e)===r)},grab:P,press:Q,drop:e=>e===null||!q.some(t=>p(t)===e)?!1:(Z.current=!0,Q(e),!0)}),ve=(e,t)=>{if(N!==null){let n=e=>e!==null&&q.some(t=>p(t)===e);if(n(e))return e;if(n(t))return t}return e??t},ye=e=>{let t={ArrowLeft:[0,-1],ArrowRight:[0,1],ArrowUp:[-1,0],ArrowDown:[1,0]}[e.key];if(t){e.preventDefault();let n=b(F??C(8,4)),r=Math.min(9,Math.max(0,n.row+t[0])),i=Math.min(8,Math.max(0,n.col+t[1]));z(C(r,i))}else if(e.key===`Enter`||e.key===` `){if(e.preventDefault(),F===null)return z(C(8,4));Q(F)}else e.key===`Escape`&&P(null)},$=e.turn===`c`?y(`초`,`Cho`):y(`한`,`Han`),be=t&&e.turn===n;return(0,L.jsxs)(T,{ref:A,children:[(0,L.jsx)(`canvas`,{ref:j,width:v.w,height:v.h,style:{width:v.w*M,height:v.h*M,cursor:t?`pointer`:`default`,touchAction:t?`none`:void 0},tabIndex:0,role:`grid`,"aria-label":y(`장기판, ${e.result?`판이 끝남`:`${$} 차례`}. 화살표로 자리를 옮기고 Enter로 고르고 둬요`,`Janggi board, ${e.result?`game over`:`${$} to move`}. Arrow keys to move, Enter to select and place`),onKeyDown:ye,onFocus:e=>F===null&&e.currentTarget.matches(`:focus-visible`)&&z(C(8,4)),onBlur:()=>z(null),..._e,onPointerMove:e=>{_e.onPointerMove(e),e.pointerType===`mouse`&&H(he(e))},onPointerLeave:()=>H(null)}),de,G&&!e.result&&(0,L.jsx)(le,{role:`dialog`,"aria-label":y(`상차림`,`Setup`),children:be?(0,L.jsxs)(L.Fragment,{children:[(0,L.jsxs)(`h3`,{children:[y(`상차림`,`Setup`),` (`,$,`)`]}),(0,L.jsx)(`div`,{className:`list`,children:m.map((t,n)=>(0,L.jsxs)(ee,{onMouseEnter:()=>W(n),onMouseLeave:()=>W(null),onFocus:()=>W(n),onBlur:()=>W(null),onClick:()=>r(16384+n),"aria-label":y(t,B[n]),children:[(0,L.jsx)(`span`,{className:`pieces`,"aria-hidden":`true`,children:i[n].map((t,n)=>(0,L.jsx)(`img`,{"data-gap":n===2,src:O(e.turn===`c`?t.toUpperCase():t),alt:``},n))}),(0,L.jsx)(`small`,{children:y(t,B[n])})]},t))}),(0,L.jsx)(`p`,{children:y(`내 쪽에서 보아 왼쪽부터`,`Left to right from your side`)})]}):(0,L.jsx)(`h3`,{children:y(`${$}이 상차림을 고르는 중…`,`${$} is choosing a setup…`)})})]})}var B=[`Ma-Sang-Ma-Sang`,`Sang-Ma-Sang-Ma`,`Ma-Sang-Sang-Ma`,`Sang-Ma-Ma-Sang`],le=t.div`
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
  background: ${f.panel};
  ${v(f.accent,`#040a16`)}

  h3 {
    margin: 0;
    font-size: 1em;
    color: ${f.ice};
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
      color: ${f.sub};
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
    color: ${f.faint};
  }
`;export{z as default};