import{r as e}from"./rolldown-runtime-BLXQ4ufn.js";import{i as t,s as n,t as r}from"./vendor-CM7FbQQI.js";import{F as i,M as a,N as o,P as s}from"./index-BUW3WGI3.js";import{Notice as c,Status as l,Step as u,Why as d,Wrap as f,copy as p,inKakao as m,n as h,openOutside as g}from"./Connect-D5CdyBqx.js";import{F as _,G as v,I as y,R as b,W as x}from"./store-DYWm7h47.js";var S=e(n(),1),C=r(),w=e=>a(`room`,e);function T({role:e,initial:t,resuming:n=!1,onReady:r,onManual:a,onBack:y}){let[x,T]=(0,S.useState)(null),[k,A]=(0,S.useState)(`waiting`),[j,M]=(0,S.useState)(null),[N,P]=(0,S.useState)(t??``),[F,I]=(0,S.useState)(!1),[L,R]=(0,S.useState)(!1),[z,B]=(0,S.useState)(!1),V=(0,S.useRef)(!1),H=(0,S.useRef)(null);H.current=x,o(),(0,S.useEffect)(()=>{if(!x)return;let e=e=>{A(e),e===`failed`&&x.problem&&M(x.problem),e===`open`&&!V.current&&(V.current=!0,r(x))};return x.onState=e,e(x.state),()=>{x.onState=()=>{}}},[x,r]),(0,S.useEffect)(()=>()=>void(!V.current&&H.current?.close()),[]);let[U,W]=(0,S.useState)(0);(0,S.useEffect)(()=>{if(e!==`host`)return;let t=!0;return s.host().then(e=>t?T(e):e.close()).catch(e=>t&&M(e.message)),()=>{t=!1}},[e,U]);let G=()=>{x?.close(),T(null),A(`waiting`),M(null),W(e=>e+1)},K=(0,S.useRef)(!1),q=(0,S.useRef)(!1);(0,S.useEffect)(()=>(q.current=!1,()=>{q.current=!0}),[]);async function J(e){let t=i(e);if(!t)return M(v(`방 번호 6자리를 넣어 주세요`,`Enter the 6-character room code`));if(!K.current){K.current=!0,I(!0),M(null);try{let e=await s.join(t);if(q.current)return e.close();T(e)}catch(e){M(e.message)}finally{K.current=!1,I(!1)}}}(0,S.useEffect)(()=>{e===`guest`&&t&&J(t)},[]);let Y=()=>{x?.close(),T(null),A(`waiting`),M(null)},X=x?.code??null,Z=async()=>{if(!X)return;let e={title:v(`ICE BOARD 초대`,`ICE BOARD invite`),url:w(X)};if(typeof navigator.share==`function`&&(!navigator.canShare||navigator.canShare(e)))try{await navigator.share(e);return}catch(e){if(e.name===`AbortError`)return}await p(w(X))&&(R(!0),setTimeout(()=>R(!1),1600))},Q=k===`failed`||k===`closed`,$=e===`guest`&&!x;return(0,C.jsxs)(f,{children:[(0,C.jsxs)(`header`,{children:[(0,C.jsx)(_,{onClick:y,"aria-label":v(`뒤로`,`Back`),children:`←`}),(0,C.jsx)(b,{$over:v(`온라인`,`Online`),children:n?v(`다시 연결`,`Reconnect`):e===`host`?v(`방 만들기`,`Create room`):v(`방 들어가기`,`Join room`)})]}),m&&(0,C.jsxs)(c,{children:[(0,C.jsx)(`p`,{children:v(`카카오톡 안에서 열면 대화방으로 돌아갈 때 연결이 끊겨요`,`Opened inside KakaoTalk, the connection drops when you go back to the chat`)}),(0,C.jsx)(_,{$tone:`ice`,onClick:()=>g(t?w(t):location.href),children:v(`다른 브라우저로 열기`,`Open in another browser`)})]}),e===`host`?(0,C.jsx)(u,{children:(0,C.jsxs)(`div`,{children:[(0,C.jsx)(`h3`,{children:v(`방 번호 보내기`,`Send the room code`)}),(0,C.jsx)(D,{"aria-label":v(`방 번호`,`Room code`),children:X??`······`}),(0,C.jsxs)(`div`,{className:`row`,children:[(0,C.jsx)(_,{$tone:`ice`,disabled:!X,onClick:Z,children:L?v(`링크 복사됨`,`Link copied`):v(`공유하기`,`Share`)}),(0,C.jsx)(_,{disabled:!X,onClick:()=>B(e=>!e),"aria-expanded":z,children:z?v(`QR 닫기`,`Hide QR`):v(`QR 코드`,`QR code`)})]}),z&&X&&(0,C.jsxs)(`div`,{className:`qr`,children:[(0,C.jsx)(h,{text:w(X)}),(0,C.jsx)(`p`,{children:v(`상대 휴대폰 카메라로 찍으면 바로 들어와요`,`Your opponent can scan it with their phone camera to join`)})]}),(0,C.jsx)(`p`,{children:v(`상대가 들어오면 바로 시작해요. 이 화면을 켜 두세요`,`The game starts as soon as your opponent joins. Keep this screen open`)})]})}):(0,C.jsx)(u,{children:(0,C.jsxs)(`div`,{children:[(0,C.jsx)(`h3`,{children:v(`방 번호 넣기`,`Enter the room code`)}),(0,C.jsx)(O,{value:N,placeholder:`K7Q2XM`,maxLength:512,autoCapitalize:`characters`,autoComplete:`off`,spellCheck:!1,"aria-label":v(`방 번호`,`Room code`),onChange:e=>{P(e.target.value),$&&i(e.target.value)&&J(e.target.value)},onKeyDown:e=>e.key===`Enter`&&$&&void J(N),disabled:!$||F}),(0,C.jsx)(`div`,{className:`row`,children:(0,C.jsx)(_,{$tone:`ice`,disabled:!N.trim()||F||!$,onClick:()=>J(N),children:F?`…`:v(`들어가기`,`Join`)})})]})}),(j||Q||k===`connecting`||e===`host`&&X)&&(0,C.jsx)(l,{"data-tone":j||Q?`bad`:`wait`,role:`status`,children:j??(Q?v(`연결하지 못했어요`,`Couldn't connect`):k===`connecting`?v(`연결하는 중…`,`Connecting…`):v(`상대가 들어오기를 기다리는 중…`,`Waiting for opponent…`))}),Q&&!j&&(0,C.jsx)(d,{pc:x?.pc??null}),(0,C.jsxs)(`div`,{className:`row`,children:[e===`guest`&&(Q||j)&&x&&(0,C.jsx)(_,{onClick:Y,children:v(`다시 넣기`,`Try again`)}),e===`host`&&(Q||j)&&(0,C.jsx)(_,{$tone:`ice`,onClick:G,children:v(`새 방 만들기`,`New room`)})]}),(0,C.jsxs)(E,{onClick:a,children:[v(`연결이 안 되나요?`,`Can't connect?`),` `,(0,C.jsx)(`u`,{children:v(`코드로 연결`,`Use codes`)})]})]})}var E=t.button`
  align-self: center;
  padding: 0.6em 0.4em;
  border: 0;
  font: inherit;
  font-size: 0.85em;
  cursor: pointer;
  color: ${y.sub};
  background: none;
  u {
    color: ${y.ice};
    text-underline-offset: 3px;
  }
  &:hover u {
    color: ${y.text};
  }
`,D=t.div`
  padding: 0.35em 0.5em;
  font-size: 2.2em;
  letter-spacing: 0.25em;
  text-align: center;
  color: ${y.ice};
  background: ${y.panelDeep};
  ${x(y.line)}
`,O=t.input`
  width: 100%;
  padding: 0.35em 0.5em;
  border: 0;
  font: inherit;
  font-size: 2em;
  letter-spacing: 0.25em;
  text-align: center;
  text-transform: uppercase;
  color: ${y.ice};
  background: ${y.panelDeep};
  ${x(y.lineStrong)}
  &::placeholder {
    color: ${y.faint};
    opacity: 0.5;
  }
  &:disabled {
    color: ${y.sub};
  }
`;export{T as default};