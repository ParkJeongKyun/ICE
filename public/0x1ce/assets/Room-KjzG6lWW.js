import{r as e}from"./rolldown-runtime-BLXQ4ufn.js";import{i as t,s as n,t as r}from"./vendor-CM7FbQQI.js";import{D as i,E as ee,F as a,I as o,L as s,M as te,N as c,O as l,T as u,c as ne}from"./index-CURk7qIA.js";import{Notice as re,Status as ie,Step as d,Why as f,Wrap as ae,copy as oe,inKakao as se,n as ce,openOutside as le}from"./Connect-CqVzoSx5.js";import{$ as p,Q as m,ct as h,st as g,tt as ue}from"./pixel-DzZI4v3e.js";var _=e(n(),1),v=r();function y({role:e,kind:t=null,initial:n,resuming:r=!1,onReady:p,onManual:g,onBack:y}){let[C,w]=(0,_.useState)(null),[T,E]=(0,_.useState)(`waiting`),[D,O]=(0,_.useState)(null),[k,fe]=(0,_.useState)(n??``),[A,j]=(0,_.useState)(!1),[M,N]=(0,_.useState)(!1),[P,F]=(0,_.useState)(!1),I=e=>u(`room`,e,t),L=(0,_.useRef)(!1),R=(0,_.useRef)(null),[z,B]=(0,_.useState)(te),[V,H]=(0,_.useState)(null);(0,_.useEffect)(()=>{if(!z)return;let e=!0;return a().then(t=>e&&H(t)),()=>{e=!1}},[z]);let[U,W]=(0,_.useState)(`idle`);R.current=C,ee(),(0,_.useEffect)(()=>{if(!C)return;let e=e=>{E(e),e===`failed`&&C.problem&&O(C.problem),e===`open`&&!L.current&&(L.current=!0,p(C))};return C.onState=e,e(C.state),()=>{C.onState=()=>{}}},[C,p]),(0,_.useEffect)(()=>()=>void(!L.current&&R.current?.close()),[]);let[pe,me]=(0,_.useState)(0);(0,_.useEffect)(()=>{if(e!==`host`)return;let t=!0;return i.host().then(e=>t?w(e):e.close()).catch(e=>t&&O(e.message)),()=>{t=!1}},[e,pe]);let G=()=>{C?.close(),w(null),E(`waiting`),O(null),me(e=>e+1)},K=(0,_.useRef)(!1),q=(0,_.useRef)(!1);(0,_.useEffect)(()=>(q.current=!1,()=>{q.current=!0}),[]);async function J(e,t=!1){let n=l(e,t);if(!n)return O(h(`방 번호 6자리를 넣어 주세요`,`Enter the 6-character room code`));if(!K.current){K.current=!0,j(!0),O(null);try{let e=await i.join(n);if(q.current)return e.close();w(e)}catch(e){O(e.message)}finally{K.current=!1,j(!1)}}}(0,_.useEffect)(()=>{o().then(t=>{t&&B(!0),e===`guest`&&n&&!q.current&&J(n)})},[]);let Y=()=>{C?.close(),w(null),E(`waiting`),O(null)},X=C?.code??null,he=async()=>{if(!X)return;let e=t?ne(t):null,n=e?h(`❄ ${e} 한 판 해요! 방 번호 ${X}`,`❄ Let's play ${e}! Room code ${X}`):h(`❄ ICE BOARD 방 번호 ${X}`,`❄ ICE BOARD room code ${X}`),r={title:e?h(`ICE BOARD · ${e} 초대`,`ICE BOARD · ${e} invite`):h(`ICE BOARD 초대`,`ICE BOARD invite`),text:n,url:I(X)};if(typeof navigator.share==`function`&&(!navigator.canShare||navigator.canShare(r)))try{await navigator.share(r);return}catch(e){if(e.name===`AbortError`)return}await oe(`${n}\n${I(X)}`)&&(N(!0),setTimeout(()=>N(!1),1600))},Z=T===`failed`||T===`closed`,Q=e===`guest`&&!C,$=(0,_.useRef)({failed:Z,error:D,link:C,typed:k});return $.current={failed:Z,error:D,link:C,typed:k},(0,v.jsxs)(ae,{children:[(0,v.jsxs)(`header`,{children:[(0,v.jsx)(m,{onClick:y,"aria-label":h(`뒤로`,`Back`),children:`←`}),(0,v.jsx)(ue,{$over:h(`온라인`,`Online`),children:r?h(`다시 연결`,`Reconnect`):e===`host`?h(`방 만들기`,`Create room`):h(`방 들어가기`,`Join room`)})]}),se&&(0,v.jsxs)(re,{children:[(0,v.jsx)(`p`,{children:h(`카카오톡 안에서 열면 대화방으로 돌아갈 때 연결이 끊겨요`,`Opened inside KakaoTalk, the connection drops when you go back to the chat`)}),(0,v.jsx)(m,{$tone:`ice`,onClick:()=>le(n?I(n):location.href),children:h(`다른 브라우저로 열기`,`Open in another browser`)})]}),e===`host`?(0,v.jsx)(d,{children:(0,v.jsxs)(`div`,{children:[(0,v.jsx)(`h3`,{children:h(`방 번호 보내기`,`Send the room code`)}),(0,v.jsx)(x,{"aria-label":h(`방 번호`,`Room code`),children:X??`······`}),(0,v.jsxs)(`div`,{className:`row`,children:[(0,v.jsx)(m,{$tone:`ice`,disabled:!X,onClick:he,children:M?h(`링크 복사됨`,`Link copied`):h(`공유하기`,`Share`)}),(0,v.jsx)(m,{disabled:!X,onClick:()=>F(e=>!e),"aria-expanded":P,children:P?h(`QR 닫기`,`Hide QR`):h(`QR 코드`,`QR code`)})]}),P&&X&&(0,v.jsxs)(`div`,{className:`qr`,children:[(0,v.jsx)(ce,{text:I(X)}),(0,v.jsx)(`p`,{children:h(`상대 휴대폰 카메라로 찍으면 바로 들어와요`,`Your opponent can scan it with their phone camera to join`)})]}),(0,v.jsx)(`p`,{children:h(`상대가 들어오면 바로 시작해요. 이 화면을 켜 두세요`,`The game starts as soon as your opponent joins. Keep this screen open`)})]})}):(0,v.jsx)(d,{children:(0,v.jsxs)(`div`,{children:[(0,v.jsx)(`h3`,{children:h(`방 번호 넣기`,`Enter the room code`)}),(0,v.jsx)(S,{value:k,placeholder:`K7Q2XM`,maxLength:512,autoCapitalize:`characters`,autoComplete:`off`,spellCheck:!1,"aria-label":h(`방 번호`,`Room code`),onChange:e=>{fe(e.target.value),Q&&l(e.target.value)&&J(e.target.value)},onKeyDown:e=>e.key===`Enter`&&Q&&void J(k,!0),disabled:!Q||A}),(0,v.jsx)(`div`,{className:`row`,children:(0,v.jsx)(m,{$tone:`ice`,disabled:!k.trim()||A||!Q,onClick:()=>J(k,!0),children:A?`…`:h(`들어가기`,`Join`)})})]})}),(D||Z||T===`connecting`||e===`host`&&X)&&(0,v.jsx)(ie,{"data-tone":D||Z?`bad`:`wait`,role:`status`,children:D??(Z?h(`연결하지 못했어요`,`Couldn't connect`):T===`connecting`?h(`연결하는 중…`,`Connecting…`):h(`상대가 들어오기를 기다리는 중…`,`Waiting for opponent…`))}),Z&&!D&&(0,v.jsx)(f,{pc:C?.pc??null,lan:z?`on`:`button`}),(0,v.jsxs)(`div`,{className:`row`,children:[e===`guest`&&(Z||D)&&C&&(0,v.jsx)(m,{onClick:Y,children:h(`다시 넣기`,`Try again`)}),e===`host`&&(Z||D)&&(0,v.jsx)(m,{$tone:`ice`,onClick:G,children:h(`새 방 만들기`,`New room`)})]}),(0,v.jsx)(de,{"data-on":z,children:z?(0,v.jsxs)(v.Fragment,{children:[V&&V.length===0?(0,v.jsx)(`p`,{className:`warn`,children:h(`⚠ 켰지만 이 브라우저가 내부 주소를 계속 숨겨요. 카카오톡 등 앱 안에서 열었다면 크롬·사파리로 다시 열거나, 상대가 켜 주세요`,`⚠ On, but this browser still hides its local address. If opened inside an app (KakaoTalk etc.), reopen in Chrome/Safari, or ask your opponent to turn it on`)}):(0,v.jsxs)(`p`,{children:[h(`✓ 같은 와이파이 연결 켜짐`,`✓ Same Wi-Fi mode on`),V?.length?(0,v.jsxs)(`small`,{children:[` `,`· `,h(`내 내부 주소`,`My local address`),` `,V[0]]}):null]}),(0,v.jsx)(`button`,{className:`off`,role:`switch`,"aria-checked":`true`,"aria-label":h(`같은 와이파이 연결`,`Same Wi-Fi mode`),onClick:()=>{c(),B(!1),H(null),W(`off`)},children:h(`끄기`,`Turn off`)})]}):(0,v.jsxs)(v.Fragment,{children:[(0,v.jsx)(`p`,{children:e===`host`?h(`상대가 같은 와이파이인가요? 방 번호·QR을 보내기 전에 켜 두면 바로 이어져요`,`Same Wi-Fi as your opponent? Turn this on before sending the code or QR`):h(`같은 와이파이에서 연결이 안 되나요?`,`Same Wi-Fi and can't connect?`)}),(0,v.jsx)(m,{onClick:async()=>{W(`busy`);let t=await s();if(q.current||(W(t===`ok`?`idle`:t),t!==`ok`))return;B(!0);let r=$.current;if(e===`guest`&&r.link&&(r.failed||r.error)){let e=r.typed||n||``;Y(),e&&J(e)}else e===`host`&&(r.failed||r.error)&&G()},children:h(`같은 와이파이 연결 켜기`,`Turn on same Wi-Fi mode`)}),(0,v.jsx)(`small`,{children:U===`off`?h(`꺼졌어요. 이제부터 만드는 연결엔 내부 주소를 넣지 않아요 (마이크 권한까지 지우려면 주소창 옆 자물쇠 → 권한)`,`Off. New connections no longer include your local address (to remove microphone access too: lock icon by the address bar → permissions)`):U===`none`?h(`이 기기에서는 마이크를 쓸 수 없어 켤 수 없어요. 상대가 켜거나, 한 사람만 데이터 (LTE)로 들어와 주세요`,`No microphone available here. Ask your opponent to turn it on, or have one player join on mobile data`):U===`denied`?h(`권한을 받지 못했어요. 주소창 옆 자물쇠에서 마이크를 허용하거나, 한 사람만 데이터 (LTE)로 들어와 주세요`,`Permission was not granted. Allow the microphone from the lock icon by the address bar, or have one player join on mobile data`):h(`브라우저는 마이크 권한이 있어야 내부 주소를 알려 줘요. 소리는 듣지도 녹음하지도 않고 권한만 받아요. 둘 중 한 사람만 켜도 돼요. 이번 한 번만 쓰려면 권한 창에서 '이번만 허용'을 고르세요`,`Browsers only reveal your local address once microphone access is allowed. Nothing is heard or recorded. Only one of you needs to do this. To use it just once, choose "Allow this time"`)})]})}),(0,v.jsxs)(b,{onClick:g,children:[h(`연결이 안 되나요?`,`Can't connect?`),` `,(0,v.jsx)(`u`,{children:h(`코드로 연결`,`Use codes`)})]})]})}var de=t.div`
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0.4em;
  padding: 0.6em 0.8em;
  text-align: center;
  background: ${p.panelDeep};
  ${g(p.line)}
  p {
    margin: 0;
    font-size: 0.85em;
    color: ${p.text};
  }
  small {
    font-size: 0.72em;
    line-height: 1.5;
    color: ${p.sub};
  }
  &[data-on='true'] p {
    color: #5fd39a;
  }
  &[data-on='true'] p.warn {
    color: #ffd36b;
  }
  .off {
    min-height: 36px;
    padding: 0 1em;
    border: 0;
    font: inherit;
    font-size: 0.8em;
    cursor: pointer;
    color: ${p.sub};
    background: ${p.panel};
    ${g(p.line)}
  }
`,b=t.button`
  align-self: center;
  padding: 0.6em 0.4em;
  border: 0;
  font: inherit;
  font-size: 0.85em;
  cursor: pointer;
  color: ${p.sub};
  background: none;
  u {
    color: ${p.ice};
    text-underline-offset: 3px;
  }
  &:hover u {
    color: ${p.text};
  }
`,x=t.div`
  padding: 0.35em 0.5em;
  font-size: 2.2em;
  letter-spacing: 0.25em;
  text-align: center;
  color: ${p.ice};
  background: ${p.panelDeep};
  ${g(p.line)}
`,S=t.input`
  width: 100%;
  padding: 0.35em 0.5em;
  border: 0;
  font: inherit;
  font-size: 2em;
  letter-spacing: 0.25em;
  text-align: center;
  text-transform: uppercase;
  color: ${p.ice};
  background: ${p.panelDeep};
  ${g(p.lineStrong)}
  &::placeholder {
    color: ${p.faint};
    opacity: 0.5;
  }
  &:disabled {
    color: ${p.sub};
  }
`;export{y as default};