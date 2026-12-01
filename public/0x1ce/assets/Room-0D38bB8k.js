import{r as e}from"./rolldown-runtime-BLXQ4ufn.js";import{i as t,s as n,t as r}from"./vendor-CM7FbQQI.js";import{D as i,E as a,T as ee,s as te,w as ne}from"./index-Ctggl67B.js";import{Notice as re,Status as o,Step as s,Why as c,Wrap as l,a as ie,copy as ae,i as oe,inKakao as se,n as u,o as d,openOutside as f,r as p}from"./Connect-BuKpg-ah.js";import{Q as m,Z as h,et as ce,ot as g,st as _}from"./pixel-DKOtwIvA.js";var v=e(n(),1),y=r();function b({role:e,kind:t=null,initial:n,resuming:r=!1,onReady:m,onManual:g,onBack:b}){let[w,T]=(0,v.useState)(null),[E,D]=(0,v.useState)(`waiting`),[O,k]=(0,v.useState)(null),[A,ue]=(0,v.useState)(n??``),[j,M]=(0,v.useState)(!1),[N,P]=(0,v.useState)(!1),[F,I]=(0,v.useState)(!1),L=e=>ne(`room`,e,t),R=(0,v.useRef)(!1),z=(0,v.useRef)(null),[B,V]=(0,v.useState)(u),[H,de]=(0,v.useState)(null);(0,v.useEffect)(()=>{if(!B)return;let e=!0;return p().then(t=>e&&de(t)),()=>{e=!1}},[B]);let[U,W]=(0,v.useState)(`idle`);z.current=w,ee(),(0,v.useEffect)(()=>{if(!w)return;let e=e=>{D(e),e===`failed`&&w.problem&&k(w.problem),e===`open`&&!R.current&&(R.current=!0,m(w))};return w.onState=e,e(w.state),()=>{w.onState=()=>{}}},[w,m]),(0,v.useEffect)(()=>()=>void(!R.current&&z.current?.close()),[]);let[fe,pe]=(0,v.useState)(0);(0,v.useEffect)(()=>{if(e!==`host`)return;let t=!0;return a.host().then(e=>t?T(e):e.close()).catch(e=>t&&k(e.message)),()=>{t=!1}},[e,fe]);let G=()=>{w?.close(),T(null),D(`waiting`),k(null),pe(e=>e+1)},K=(0,v.useRef)(!1),q=(0,v.useRef)(!1);(0,v.useEffect)(()=>(q.current=!1,()=>{q.current=!0}),[]);async function J(e,t=!1){let n=i(e,t);if(!n)return k(_(`방 번호 6자리를 넣어 주세요`,`Enter the 6-character room code`));if(!K.current){K.current=!0,M(!0),k(null);try{let e=await a.join(n);if(q.current)return e.close();T(e)}catch(e){k(e.message)}finally{K.current=!1,M(!1)}}}(0,v.useEffect)(()=>{oe().then(t=>{t&&V(!0),e===`guest`&&n&&!q.current&&J(n)})},[]);let Y=()=>{w?.close(),T(null),D(`waiting`),k(null)},X=w?.code??null,me=async()=>{if(!X)return;let e=t?te(t):null,n=e?_(`❄ ${e} 한 판 해요! 방 번호 ${X}`,`❄ Let's play ${e}! Room code ${X}`):_(`❄ ICE BOARD 방 번호 ${X}`,`❄ ICE BOARD room code ${X}`),r={title:e?_(`ICE BOARD · ${e} 초대`,`ICE BOARD · ${e} invite`):_(`ICE BOARD 초대`,`ICE BOARD invite`),text:n,url:L(X)};if(typeof navigator.share==`function`&&(!navigator.canShare||navigator.canShare(r)))try{await navigator.share(r);return}catch(e){if(e.name===`AbortError`)return}await ae(`${n}\n${L(X)}`)&&(P(!0),setTimeout(()=>P(!1),1600))},Z=E===`failed`||E===`closed`,Q=e===`guest`&&!w,$=(0,v.useRef)({failed:Z,error:O,link:w,typed:A});return $.current={failed:Z,error:O,link:w,typed:A},(0,y.jsxs)(l,{children:[(0,y.jsxs)(`header`,{children:[(0,y.jsx)(h,{onClick:b,"aria-label":_(`뒤로`,`Back`),children:`←`}),(0,y.jsx)(ce,{$over:_(`온라인`,`Online`),children:r?_(`다시 연결`,`Reconnect`):e===`host`?_(`방 만들기`,`Create room`):_(`방 들어가기`,`Join room`)})]}),se&&(0,y.jsxs)(re,{children:[(0,y.jsx)(`p`,{children:_(`카카오톡 안에서 열면 대화방으로 돌아갈 때 연결이 끊겨요`,`Opened inside KakaoTalk, the connection drops when you go back to the chat`)}),(0,y.jsx)(h,{$tone:`ice`,onClick:()=>f(n?L(n):location.href),children:_(`다른 브라우저로 열기`,`Open in another browser`)})]}),e===`host`?(0,y.jsx)(s,{children:(0,y.jsxs)(`div`,{children:[(0,y.jsx)(`h3`,{children:_(`방 번호 보내기`,`Send the room code`)}),(0,y.jsx)(C,{"aria-label":_(`방 번호`,`Room code`),children:X??`······`}),(0,y.jsxs)(`div`,{className:`row`,children:[(0,y.jsx)(h,{$tone:`ice`,disabled:!X,onClick:me,children:N?_(`링크 복사됨`,`Link copied`):_(`공유하기`,`Share`)}),(0,y.jsx)(h,{disabled:!X,onClick:()=>I(e=>!e),"aria-expanded":F,children:F?_(`QR 닫기`,`Hide QR`):_(`QR 코드`,`QR code`)})]}),F&&X&&(0,y.jsxs)(`div`,{className:`qr`,children:[(0,y.jsx)(d,{text:L(X)}),(0,y.jsx)(`p`,{children:_(`상대 휴대폰 카메라로 찍으면 바로 들어와요`,`Your opponent can scan it with their phone camera to join`)})]}),(0,y.jsx)(`p`,{children:_(`상대가 들어오면 바로 시작해요. 이 화면을 켜 두세요`,`The game starts as soon as your opponent joins. Keep this screen open`)})]})}):(0,y.jsx)(s,{children:(0,y.jsxs)(`div`,{children:[(0,y.jsx)(`h3`,{children:_(`방 번호 넣기`,`Enter the room code`)}),(0,y.jsx)(le,{value:A,placeholder:`K7Q2XM`,maxLength:512,autoCapitalize:`characters`,autoComplete:`off`,spellCheck:!1,"aria-label":_(`방 번호`,`Room code`),onChange:e=>{ue(e.target.value),Q&&i(e.target.value)&&J(e.target.value)},onKeyDown:e=>e.key===`Enter`&&Q&&void J(A,!0),disabled:!Q||j}),(0,y.jsx)(`div`,{className:`row`,children:(0,y.jsx)(h,{$tone:`ice`,disabled:!A.trim()||j||!Q,onClick:()=>J(A,!0),children:j?`…`:_(`들어가기`,`Join`)})})]})}),(O||Z||E===`connecting`||e===`host`&&X)&&(0,y.jsx)(o,{"data-tone":O||Z?`bad`:`wait`,role:`status`,children:O??(Z?_(`연결하지 못했어요`,`Couldn't connect`):E===`connecting`?_(`연결하는 중…`,`Connecting…`):_(`상대가 들어오기를 기다리는 중…`,`Waiting for opponent…`))}),Z&&!O&&(0,y.jsx)(c,{pc:w?.pc??null,lan:B?`on`:`button`}),(0,y.jsxs)(`div`,{className:`row`,children:[e===`guest`&&(Z||O)&&w&&(0,y.jsx)(h,{onClick:Y,children:_(`다시 넣기`,`Try again`)}),e===`host`&&(Z||O)&&(0,y.jsx)(h,{$tone:`ice`,onClick:G,children:_(`새 방 만들기`,`New room`)})]}),(0,y.jsx)(x,{"data-on":B,children:B?H&&H.length===0?(0,y.jsx)(`p`,{className:`warn`,children:_(`⚠ 켰지만 이 브라우저가 내부 주소를 계속 숨겨요. 카카오톡 등 앱 안에서 열었다면 크롬·사파리로 다시 열거나, 상대가 켜 주세요`,`⚠ On, but this browser still hides its local address. If opened inside an app (KakaoTalk etc.), reopen in Chrome/Safari, or ask your opponent to turn it on`)}):(0,y.jsxs)(`p`,{children:[_(`✓ 같은 와이파이 연결 켜짐`,`✓ Same Wi-Fi mode on`),H?.length?(0,y.jsxs)(`small`,{children:[` `,`· `,_(`내 내부 주소`,`My local address`),` `,H[0]]}):null]}):(0,y.jsxs)(y.Fragment,{children:[(0,y.jsx)(`p`,{children:e===`host`?_(`상대가 같은 와이파이인가요? 방 번호·QR을 보내기 전에 켜 두면 바로 이어져요`,`Same Wi-Fi as your opponent? Turn this on before sending the code or QR`):_(`같은 와이파이에서 연결이 안 되나요?`,`Same Wi-Fi and can't connect?`)}),(0,y.jsx)(h,{onClick:async()=>{W(`busy`);let t=await ie();if(q.current||(W(t===`ok`?`idle`:t),t!==`ok`))return;V(!0);let r=$.current;if(e===`guest`&&r.link&&(r.failed||r.error)){let e=r.typed||n||``;Y(),e&&J(e)}else e===`host`&&(r.failed||r.error)&&G()},children:_(`같은 와이파이 연결 켜기`,`Turn on same Wi-Fi mode`)}),(0,y.jsx)(`small`,{children:U===`none`?_(`이 기기에서는 마이크를 쓸 수 없어 켤 수 없어요. 상대가 켜거나, 한 사람만 데이터 (LTE)로 들어와 주세요`,`No microphone available here. Ask your opponent to turn it on, or have one player join on mobile data`):U===`denied`?_(`권한을 받지 못했어요. 주소창 옆 자물쇠에서 마이크를 허용하거나, 한 사람만 데이터 (LTE)로 들어와 주세요`,`Permission was not granted. Allow the microphone from the lock icon by the address bar, or have one player join on mobile data`):_(`브라우저는 마이크 권한이 있어야 내부 주소를 알려 줘요. 소리는 듣지도 녹음하지도 않고 권한만 받아요. 둘 중 한 사람만 켜도 돼요. 이번 한 번만 쓰려면 권한 창에서 '이번만 허용'을 고르세요`,`Browsers only reveal your local address once microphone access is allowed. Nothing is heard or recorded. Only one of you needs to do this. To use it just once, choose "Allow this time"`)})]})}),(0,y.jsxs)(S,{onClick:g,children:[_(`연결이 안 되나요?`,`Can't connect?`),` `,(0,y.jsx)(`u`,{children:_(`코드로 연결`,`Use codes`)})]})]})}var x=t.div`
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0.4em;
  padding: 0.6em 0.8em;
  text-align: center;
  background: ${m.panelDeep};
  ${g(m.line)}
  p {
    margin: 0;
    font-size: 0.85em;
    color: ${m.text};
  }
  small {
    font-size: 0.72em;
    line-height: 1.5;
    color: ${m.sub};
  }
  &[data-on='true'] p {
    color: #5fd39a;
  }
  &[data-on='true'] p.warn {
    color: #ffd36b;
  }
`,S=t.button`
  align-self: center;
  padding: 0.6em 0.4em;
  border: 0;
  font: inherit;
  font-size: 0.85em;
  cursor: pointer;
  color: ${m.sub};
  background: none;
  u {
    color: ${m.ice};
    text-underline-offset: 3px;
  }
  &:hover u {
    color: ${m.text};
  }
`,C=t.div`
  padding: 0.35em 0.5em;
  font-size: 2.2em;
  letter-spacing: 0.25em;
  text-align: center;
  color: ${m.ice};
  background: ${m.panelDeep};
  ${g(m.line)}
`,le=t.input`
  width: 100%;
  padding: 0.35em 0.5em;
  border: 0;
  font: inherit;
  font-size: 2em;
  letter-spacing: 0.25em;
  text-align: center;
  text-transform: uppercase;
  color: ${m.ice};
  background: ${m.panelDeep};
  ${g(m.lineStrong)}
  &::placeholder {
    color: ${m.faint};
    opacity: 0.5;
  }
  &:disabled {
    color: ${m.sub};
  }
`;export{b as default};