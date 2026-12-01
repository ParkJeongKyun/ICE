import{r as e}from"./rolldown-runtime-BLXQ4ufn.js";import{i as t,s as n,t as r}from"./vendor-CM7FbQQI.js";import{An as i,Dn as a,On as o,Q as s,Sn as c,Tn as l,X as u,Z as d,gn as f,hn as p,jn as m,kn as h,o as ee,ot as g,st as _,t as v,wn as y,xn as b,yn as x}from"./pixel-Cuzd6V4G.js";import{a as S,c as C,i as te,l as ne,r as w,s as T,t as E,u as re}from"./boardKit-71aFjvYD.js";import{c as D,d as O,f as k,h as A,m as j,p as M,u as N}from"./index-BRdMFec4.js";import{n as P,r as F,t as I}from"./view3d-0blHXvBJ.js";var L=e(n(),1),R=r(),ie=30,z=240;function ae(e){let t=M(),n=O(t,e),{x:r,y:i,w:a,h:o}=t.top,s=(e,n)=>{let r=Math.round((e-t.x0)/t.cw),i=Math.round((n-t.y0)/t.ch);return r<0||i<0||r>=9||i>=10?null:{row:i,col:r}};if(e)return{w:t.w,h:t.h,image:n,at:(e,n)=>({...N(t,e,n),k:1,q:.92}),hit:s,reflect:!1,clip:()=>{}};let c=(e,t)=>({u:(e+.5-r)/a,v:(t+.5-i)/o}),l=P(a,o,Math.round(a*1.34),16,26),u=F(l,n,t.top,[],v.face,[v.icicle,v.icicleDark],e=>j((t,n,r,i)=>{let a=c(t,n),o=c(r,i);if(n===i){let t=l.project(a.u,a.v),n=l.project(o.u,o.v);e.fillStyle=v.grooveLight,e.fillRect(Math.round(t.x),Math.round(t.y)+1,Math.round(n.x-t.x)+1,1)}I(e,l,a.u,a.v,o.u,o.v,v.groove)},(t,n,r,i)=>{for(let[a,o]of[[3,3],[3,4],[4,3]]){let s=c(t+r*a,n+i*o),u=l.project(s.u,s.v);e.fillStyle=v.groove,e.fillRect(Math.round(u.x),Math.round(u.y),1,1)}},t));return{w:l.w,h:l.h,image:u,at(e,n){let r=N(t,e,n),{u:i,v:a}=c(r.x,r.y);return{...l.project(i,a),k:l.scaleAt(i,a),q:l.squashAt(i,a)}},hit(e,t){let n=l.unproject(e,t);return n?s(r+n.u*a-.5,i+n.v*o-.5):null},reflect:!0,clip:w(l)}}function oe(e,t,n,r,i,a){e.fillStyle=a;for(let a=Math.floor(-i);a<=Math.ceil(i);a++){let o=(a+.5)/i;if(Math.abs(o)>1)continue;let s=Math.round(r*Math.sqrt(1-o*o));s>0&&e.fillRect(Math.round(t)-s,Math.round(n)+a,s*2,1)}}function se(e,t){let n=e.b.slice();return a(n,e.turn,t),n}function B({game:e,playable:t,me:n,onMove:r,flat:a=!1,flip:s=!1}){let g=(0,L.useMemo)(()=>ae(a),[a]),v=e=>s?{row:9-o(e),col:8-x(e)}:{row:o(e),col:x(e)},w=(e,t)=>s?(9-e)*9+(8-t):e*9+t,O=(0,L.useRef)([]),j=(0,L.useRef)(null),M=(0,L.useRef)(null),N=T(g.w,g.h,j),[P,F]=(0,L.useState)(null),[I,B]=(0,L.useState)(null),[V,H]=(0,L.useState)(null),[U,W]=(0,L.useState)(null),[,ue]=(0,L.useState)(0);(0,L.useEffect)(()=>A(()=>ue(e=>e+1)),[]);let G=h(e),K=(0,L.useMemo)(()=>e.result||h(e)?[]:l(e),[e]),q=(0,L.useMemo)(()=>P===null?[]:K.filter(e=>b(e)===P),[K,P]),J=(0,L.useRef)({game:e,sel:P,targets:q,cursor:I,hover:V,flip:s,board:e.b,ghost:!1,slideAt:0,clearFx:!1,events:[]}),de=G&&U!==null&&t?se(e,U):e.b;J.current={...J.current,game:e,sel:P,targets:q,cursor:I,hover:V,flip:s,board:de,ghost:de!==e.b};let[fe,Y,pe]=u(),me=(0,L.useRef)({b:e.b,n:e.moves.length}),X=(0,L.useRef)(!1);(0,L.useLayoutEffect)(()=>{F(null),W(null);let t=me.current;me.current={b:e.b,n:e.moves.length};let n=e.moves.at(-1);if(e.moves.length!==t.n+1){X.current=!1,J.current.events=[],J.current.clearFx=!0,pe();return}if(n===void 0||n>=16384)return;J.current.slideAt=X.current?0:performance.now(),X.current=!1;let r=t.b[m(n)];r&&J.current.events.push({t:`capture`,sq:m(n),piece:r});let i=y(e,e.turn);e.reason===`외통`?(J.current.events.push({t:`mate`,sq:i}),Y(_(`외통!`,`Checkmate!`),!0)):e.reason===`빅장`?Y(_(`빅장!`,`Facing generals!`),!0):!e.result&&c(e)&&(J.current.events.push({t:`check`,sq:i}),Y(_(`장군!`,`Check!`)))},[e,Y,pe]),(0,L.useEffect)(()=>{t||F(null)},[t]),(0,L.useEffect)(()=>{let e=M.current;if(!e)return;let t=e.getContext(`2d`);t.imageSmoothingEnabled=!1;let n=matchMedia(`(prefers-reduced-motion: reduce)`).matches,r=0,i=0,a=[],s=e=>{let t=J.current.flip,n=t?9-o(e):o(e),r=t?8-x(e):x(e);return g.at(n,r)},l=e=>{if(r=requestAnimationFrame(l),e-i<1e3/ie)return;i=e;let{game:o,sel:u,targets:d,cursor:f,hover:p,slideAt:_,board:v,ghost:x}=J.current,S=e/1e3;t.clearRect(0,0,g.w,g.h),t.drawImage(g.image,0,0);let C=o.moves.at(-1),w=C!==void 0&&C<16384?C:null,T=(e,n,r=.42)=>{let i=s(e),a=25*i.k*r;oe(t,i.x,i.y,a,a*i.q,n)};if(w!==null&&(T(b(w),`rgba(255, 226, 122, 0.45)`,.3),T(m(w),`rgba(255, 226, 122, 0.55)`)),u!==null&&T(u,`rgba(110, 210, 255, 0.6)`,.5),!o.result&&!h(o)&&c(o)){let e=y(o,o.turn);e>=0&&T(e,`rgba(255, 90, 110, ${.45+.2*Math.sin(S*6)})`,.55)}let E=_e.current;p!==null&&p!==u&&!E&&T(p,`rgba(255, 255, 255, 0.25)`,.38),E?.over!=null&&d.some(e=>m(e)===E.over)&&T(E.over,`rgba(255, 226, 122, 0.7)`,.55);for(let e of d){let n=m(e),r=s(n);if(t.fillStyle=`rgba(20, 70, 120, 0.75)`,o.b[n]){let e=Math.round(11*r.k),n=Math.round(e*r.q);for(let i of[-1,1])for(let a of[-1,1]){let o=Math.round(r.x+i*e),s=Math.round(r.y+a*n);t.fillRect(i<0?o:o-2,s,3,1),t.fillRect(o,a<0?s:s-1,1,2)}}else oe(t,r.x,r.y,2.5*r.k,2.5*r.k*r.q,`rgba(20, 70, 120, 0.7)`)}if(f!==null){let e=s(f);ee(t,e.x,e.y,e.k*1.5)}let k=e-_,A=w!==null&&k<z&&!n?w:null,j=[];for(let e=0;e<v.length;e++){let t=v[e];if(!t||E?.sq===e)continue;let n=s(e),r=0;if(A!==null&&e===m(A)){let e=k/z,t=s(b(A));n={x:t.x+(n.x-t.x)*e,y:t.y+(n.y-t.y)*e,k:t.k+(n.k-t.k)*e,q:t.q+(n.q-t.q)*e},r=Math.sin(e*Math.PI)*7}else e===u&&(r=2.5+Math.sin(S*7));j.push({sq:e,...n,lift:r*n.k,piece:t})}j.sort((e,t)=>e.y-t.y),t.save(),g.clip(t);for(let e of j)x&&o.b[e.sq]!==e.piece||D(t,e.piece,e.x,e.y,e.k,e.q,e.lift,`under`,g.reflect);t.restore();let M=[];for(let e of j){let n=x&&o.b[e.sq]!==e.piece,r=D(t,e.piece,e.x,e.y,e.k,e.q,e.lift,`piece`,!1,n?.55+.15*Math.sin(S*5):1);n||M.push({sq:e.sq,...r})}O.current=M;let N=E&&o.b[E.sq];if(E&&N){let e=s(E.sq),n=e.k*1.15;D(t,N,E.fx,E.fy,n,e.q,0,`piece`,!1)}for(let r of J.current.events.splice(0)){if(n||r.sq<0)continue;let i=s(r.sq),o=25*i.k,c=r.piece?D(t,r.piece,-999,-999,i.k,i.q,0,`piece`).sprite:void 0;a.push(...te(r.t,e,i,o,g,c))}if(o.reason===`외통`){let e=y(o,o.turn),n=M.find(t=>t.sq===e);n&&t.drawImage(re(n.sprite),n.left,n.top)}J.current.clearFx&&(J.current.clearFx=!1,a=[]),a=ne(t,a,e)};return r=requestAnimationFrame(l),()=>cancelAnimationFrame(r)},[g]);let Z=a=>{if(a===null||!t||G)return F(null);if(P!==null){let e=q.find(e=>m(e)===a);if(e!==void 0)return F(null),r(e)}let o=e.b[a];o&&i(o)===n&&e.turn===n&&K.some(e=>b(e)===a)?F(a===P?null:a):F(null)},he=(e,t)=>{let n=g.hit(e,t);return ve(S(O.current,e,t),n?w(n.row,n.col):null)},ge=e=>{let t=M.current.getBoundingClientRect();return he((e.clientX-t.left)/t.width*g.w,(e.clientY-t.top)/t.height*g.h)},{drag:_e,handlers:Q}=C(M,g,{game:e,base:e=>{let t=v(e);return g.at(t.row,t.col)},lift:e=>{let t=v(e);return 22*g.at(t.row,t.col).k*1.15},target:(e,t)=>{let n=g.hit(e,t);return n?w(n.row,n.col):null},pick:he,sel:P,canGrab:r=>{let a=e.b[r];return t&&!G&&!!a&&i(a)===n&&e.turn===n&&K.some(e=>b(e)===r)},grab:F,press:Z,drop:e=>e===null||!q.some(t=>m(t)===e)?!1:(X.current=!0,Z(e),!0)}),ve=(e,t)=>{if(P!==null){let n=e=>e!==null&&q.some(t=>m(t)===e);if(n(e))return e;if(n(t))return t}return e??t},ye=e=>{let t={ArrowLeft:[0,-1],ArrowRight:[0,1],ArrowUp:[-1,0],ArrowDown:[1,0]}[e.key];if(t){e.preventDefault();let n=v(I??w(8,4)),r=Math.min(9,Math.max(0,n.row+t[0])),i=Math.min(8,Math.max(0,n.col+t[1]));B(w(r,i))}else if(e.key===`Enter`||e.key===` `){if(e.preventDefault(),I===null)return B(w(8,4));Z(I)}else e.key===`Escape`&&F(null)},$=e.turn===`c`?_(`초`,`Cho`):_(`한`,`Han`),be=t&&e.turn===n;return(0,R.jsxs)(E,{ref:j,children:[(0,R.jsx)(`canvas`,{ref:M,width:g.w,height:g.h,style:{width:g.w*N,height:g.h*N,cursor:t?`pointer`:`default`,touchAction:t?`none`:void 0},tabIndex:0,role:`grid`,"aria-label":_(`장기판, ${e.result?`판이 끝남`:`${$} 차례`}. 화살표로 자리를 옮기고 Enter로 고르고 둬요`,`Janggi board, ${e.result?`game over`:`${$} to move`}. Arrow keys to move, Enter to select and place`),onKeyDown:ye,onFocus:e=>I===null&&e.currentTarget.matches(`:focus-visible`)&&B(w(8,4)),onBlur:()=>B(null),...Q,onPointerMove:e=>{Q.onPointerMove(e),e.pointerType===`mouse`&&H(ge(e))},onPointerLeave:()=>H(null)}),fe,G&&!e.result&&(0,R.jsx)(le,{role:`dialog`,"aria-label":_(`상차림`,`Setup`),children:be?(0,R.jsxs)(R.Fragment,{children:[(0,R.jsxs)(`h3`,{children:[_(`상차림`,`Setup`),` (`,$,`)`]}),(0,R.jsx)(`div`,{className:`list`,children:p.map((t,n)=>(0,R.jsxs)(d,{onMouseEnter:()=>W(n),onMouseLeave:()=>W(null),onFocus:()=>W(n),onBlur:()=>W(null),onClick:()=>r(16384+n),"aria-label":_(t,ce[n]),children:[(0,R.jsx)(`span`,{className:`pieces`,"aria-hidden":`true`,children:f[n].map((t,n)=>(0,R.jsx)(`img`,{"data-gap":n===2,src:k(e.turn===`c`?t.toUpperCase():t),alt:``},n))}),(0,R.jsx)(`small`,{children:_(t,ce[n])})]},t))}),(0,R.jsx)(`p`,{children:_(`내 쪽에서 보아 왼쪽부터`,`Left to right from your side`)})]}):(0,R.jsx)(`h3`,{children:_(`${$}이 상차림을 고르는 중…`,`${$} is choosing a setup…`)})})]})}var ce=[`Ma-Sang-Ma-Sang`,`Sang-Ma-Sang-Ma`,`Ma-Sang-Sang-Ma`,`Sang-Ma-Ma-Sang`],le=t.div`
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
  ${g(s.accent,`#040a16`)}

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
`;export{B as default};