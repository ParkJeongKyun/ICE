import{r as e}from"./rolldown-runtime-BLXQ4ufn.js";import{i as t,s as n,t as r}from"./vendor-CM7FbQQI.js";import{D as i,E as a,T as ee,s as te,w as ne}from"./index-BRdMFec4.js";import{Notice as re,Status as o,Step as s,Why as c,Wrap as l,a as u,copy as d,i as ie,inKakao as ae,n as f,openOutside as p,r as m}from"./Connect-mRd5ZbAn.js";import{Q as h,Z as g,et as oe,ot as _,st as v}from"./pixel-Cuzd6V4G.js";var y=e(n(),1),b=r();function x({role:e,kind:t=null,initial:n,resuming:r=!1,onReady:h,onManual:_,onBack:x}){let[T,E]=(0,y.useState)(null),[D,O]=(0,y.useState)(`waiting`),[k,A]=(0,y.useState)(null),[j,ce]=(0,y.useState)(n??``),[M,N]=(0,y.useState)(!1),[P,F]=(0,y.useState)(!1),[I,L]=(0,y.useState)(!1),R=e=>ne(`room`,e,t),z=(0,y.useRef)(!1),B=(0,y.useRef)(null),[V,H]=(0,y.useState)(f),[U,W]=(0,y.useState)(`idle`);B.current=T,ee(),(0,y.useEffect)(()=>{if(!T)return;let e=e=>{O(e),e===`failed`&&T.problem&&A(T.problem),e===`open`&&!z.current&&(z.current=!0,h(T))};return T.onState=e,e(T.state),()=>{T.onState=()=>{}}},[T,h]),(0,y.useEffect)(()=>()=>void(!z.current&&B.current?.close()),[]);let[le,ue]=(0,y.useState)(0);(0,y.useEffect)(()=>{if(e!==`host`)return;let t=!0;return a.host().then(e=>t?E(e):e.close()).catch(e=>t&&A(e.message)),()=>{t=!1}},[e,le]);let G=()=>{T?.close(),E(null),O(`waiting`),A(null),ue(e=>e+1)},K=(0,y.useRef)(!1),q=(0,y.useRef)(!1);(0,y.useEffect)(()=>(q.current=!1,()=>{q.current=!0}),[]);async function J(e,t=!1){let n=i(e,t);if(!n)return A(v(`방 번호 6자리를 넣어 주세요`,`Enter the 6-character room code`));if(!K.current){K.current=!0,N(!0),A(null);try{let e=await a.join(n);if(q.current)return e.close();E(e)}catch(e){A(e.message)}finally{K.current=!1,N(!1)}}}(0,y.useEffect)(()=>{m().then(t=>{t&&H(!0),e===`guest`&&n&&!q.current&&J(n)})},[]);let Y=()=>{T?.close(),E(null),O(`waiting`),A(null)},X=T?.code??null,de=async()=>{if(!X)return;let e=t?te(t):null,n=e?v(`❄ ${e} 한 판 해요! 방 번호 ${X}`,`❄ Let's play ${e}! Room code ${X}`):v(`❄ ICE BOARD 방 번호 ${X}`,`❄ ICE BOARD room code ${X}`),r={title:e?v(`ICE BOARD · ${e} 초대`,`ICE BOARD · ${e} invite`):v(`ICE BOARD 초대`,`ICE BOARD invite`),text:n,url:R(X)};if(typeof navigator.share==`function`&&(!navigator.canShare||navigator.canShare(r)))try{await navigator.share(r);return}catch(e){if(e.name===`AbortError`)return}await d(`${n}\n${R(X)}`)&&(F(!0),setTimeout(()=>F(!1),1600))},Z=D===`failed`||D===`closed`,Q=e===`guest`&&!T,$=(0,y.useRef)({failed:Z,error:k,link:T,typed:j});return $.current={failed:Z,error:k,link:T,typed:j},(0,b.jsxs)(l,{children:[(0,b.jsxs)(`header`,{children:[(0,b.jsx)(g,{onClick:x,"aria-label":v(`뒤로`,`Back`),children:`←`}),(0,b.jsx)(oe,{$over:v(`온라인`,`Online`),children:r?v(`다시 연결`,`Reconnect`):e===`host`?v(`방 만들기`,`Create room`):v(`방 들어가기`,`Join room`)})]}),ae&&(0,b.jsxs)(re,{children:[(0,b.jsx)(`p`,{children:v(`카카오톡 안에서 열면 대화방으로 돌아갈 때 연결이 끊겨요`,`Opened inside KakaoTalk, the connection drops when you go back to the chat`)}),(0,b.jsx)(g,{$tone:`ice`,onClick:()=>p(n?R(n):location.href),children:v(`다른 브라우저로 열기`,`Open in another browser`)})]}),e===`host`?(0,b.jsx)(s,{children:(0,b.jsxs)(`div`,{children:[(0,b.jsx)(`h3`,{children:v(`방 번호 보내기`,`Send the room code`)}),(0,b.jsx)(w,{"aria-label":v(`방 번호`,`Room code`),children:X??`······`}),(0,b.jsxs)(`div`,{className:`row`,children:[(0,b.jsx)(g,{$tone:`ice`,disabled:!X,onClick:de,children:P?v(`링크 복사됨`,`Link copied`):v(`공유하기`,`Share`)}),(0,b.jsx)(g,{disabled:!X,onClick:()=>L(e=>!e),"aria-expanded":I,children:I?v(`QR 닫기`,`Hide QR`):v(`QR 코드`,`QR code`)})]}),I&&X&&(0,b.jsxs)(`div`,{className:`qr`,children:[(0,b.jsx)(u,{text:R(X)}),(0,b.jsx)(`p`,{children:v(`상대 휴대폰 카메라로 찍으면 바로 들어와요`,`Your opponent can scan it with their phone camera to join`)})]}),(0,b.jsx)(`p`,{children:v(`상대가 들어오면 바로 시작해요. 이 화면을 켜 두세요`,`The game starts as soon as your opponent joins. Keep this screen open`)})]})}):(0,b.jsx)(s,{children:(0,b.jsxs)(`div`,{children:[(0,b.jsx)(`h3`,{children:v(`방 번호 넣기`,`Enter the room code`)}),(0,b.jsx)(se,{value:j,placeholder:`K7Q2XM`,maxLength:512,autoCapitalize:`characters`,autoComplete:`off`,spellCheck:!1,"aria-label":v(`방 번호`,`Room code`),onChange:e=>{ce(e.target.value),Q&&i(e.target.value)&&J(e.target.value)},onKeyDown:e=>e.key===`Enter`&&Q&&void J(j,!0),disabled:!Q||M}),(0,b.jsx)(`div`,{className:`row`,children:(0,b.jsx)(g,{$tone:`ice`,disabled:!j.trim()||M||!Q,onClick:()=>J(j,!0),children:M?`…`:v(`들어가기`,`Join`)})})]})}),(k||Z||D===`connecting`||e===`host`&&X)&&(0,b.jsx)(o,{"data-tone":k||Z?`bad`:`wait`,role:`status`,children:k??(Z?v(`연결하지 못했어요`,`Couldn't connect`):D===`connecting`?v(`연결하는 중…`,`Connecting…`):v(`상대가 들어오기를 기다리는 중…`,`Waiting for opponent…`))}),Z&&!k&&(0,b.jsx)(c,{pc:T?.pc??null,lan:V?`on`:`button`}),(0,b.jsxs)(`div`,{className:`row`,children:[e===`guest`&&(Z||k)&&T&&(0,b.jsx)(g,{onClick:Y,children:v(`다시 넣기`,`Try again`)}),e===`host`&&(Z||k)&&(0,b.jsx)(g,{$tone:`ice`,onClick:G,children:v(`새 방 만들기`,`New room`)})]}),(0,b.jsx)(S,{"data-on":V,children:V?(0,b.jsx)(`p`,{children:v(`✓ 같은 와이파이 연결 켜짐: 같은 와이파이면 내부 주소로 바로 이어져요`,`✓ Same Wi-Fi mode on: on the same Wi-Fi you connect directly by local address`)}):(0,b.jsxs)(b.Fragment,{children:[(0,b.jsx)(`p`,{children:e===`host`?v(`상대가 같은 와이파이인가요? 방 번호·QR을 보내기 전에 켜 두면 바로 이어져요`,`Same Wi-Fi as your opponent? Turn this on before sending the code or QR`):v(`같은 와이파이에서 연결이 안 되나요?`,`Same Wi-Fi and can't connect?`)}),(0,b.jsx)(g,{onClick:async()=>{W(`busy`);let t=await ie();if(q.current||(W(t===`ok`?`idle`:t),t!==`ok`))return;H(!0);let r=$.current;if(e===`guest`&&r.link&&(r.failed||r.error)){let e=r.typed||n||``;Y(),e&&J(e)}else e===`host`&&(r.failed||r.error)&&G()},children:v(`같은 와이파이 연결 켜기`,`Turn on same Wi-Fi mode`)}),(0,b.jsx)(`small`,{children:U===`none`?v(`이 기기에서는 마이크를 쓸 수 없어 켤 수 없어요. 상대가 켜거나, 한 사람만 데이터 (LTE)로 들어와 주세요`,`No microphone available here. Ask your opponent to turn it on, or have one player join on mobile data`):U===`denied`?v(`권한을 받지 못했어요. 주소창 옆 자물쇠에서 마이크를 허용하거나, 한 사람만 데이터 (LTE)로 들어와 주세요`,`Permission was not granted. Allow the microphone from the lock icon by the address bar, or have one player join on mobile data`):v(`브라우저는 마이크 권한이 있어야 내부 주소를 알려 줘요. 소리는 듣지도 녹음하지도 않고 권한만 받아요. 둘 중 한 사람만 켜도 돼요. 이번 한 번만 쓰려면 권한 창에서 '이번만 허용'을 고르세요`,`Browsers only reveal your local address once microphone access is allowed. Nothing is heard or recorded. Only one of you needs to do this. To use it just once, choose "Allow this time"`)})]})}),(0,b.jsxs)(C,{onClick:_,children:[v(`연결이 안 되나요?`,`Can't connect?`),` `,(0,b.jsx)(`u`,{children:v(`코드로 연결`,`Use codes`)})]})]})}var S=t.div`
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0.4em;
  padding: 0.6em 0.8em;
  text-align: center;
  background: ${h.panelDeep};
  ${_(h.line)}
  p {
    margin: 0;
    font-size: 0.85em;
    color: ${h.text};
  }
  small {
    font-size: 0.72em;
    line-height: 1.5;
    color: ${h.sub};
  }
  &[data-on='true'] p {
    color: #5fd39a;
  }
`,C=t.button`
  align-self: center;
  padding: 0.6em 0.4em;
  border: 0;
  font: inherit;
  font-size: 0.85em;
  cursor: pointer;
  color: ${h.sub};
  background: none;
  u {
    color: ${h.ice};
    text-underline-offset: 3px;
  }
  &:hover u {
    color: ${h.text};
  }
`,w=t.div`
  padding: 0.35em 0.5em;
  font-size: 2.2em;
  letter-spacing: 0.25em;
  text-align: center;
  color: ${h.ice};
  background: ${h.panelDeep};
  ${_(h.line)}
`,se=t.input`
  width: 100%;
  padding: 0.35em 0.5em;
  border: 0;
  font: inherit;
  font-size: 2em;
  letter-spacing: 0.25em;
  text-align: center;
  text-transform: uppercase;
  color: ${h.ice};
  background: ${h.panelDeep};
  ${_(h.lineStrong)}
  &::placeholder {
    color: ${h.faint};
    opacity: 0.5;
  }
  &:disabled {
    color: ${h.sub};
  }
`;export{x as default};