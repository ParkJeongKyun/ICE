import{r as e}from"./rolldown-runtime-BLXQ4ufn.js";import{i as t,s as n,t as r}from"./vendor-CM7FbQQI.js";import{c as i,g as a,i as o,o as s,s as c,u as l}from"./index-CURk7qIA.js";import{$ as u}from"./pixel-DzZI4v3e.js";var d=e(n(),1),f=r(),p=Array.from({length:70},(e,t)=>[(t*173+41)%1200,(t*97+13)%630,t%3]);function m({kind:e}){let[t,n]=(0,d.useState)(l);(0,d.useEffect)(()=>a(()=>n(!0)),[]);let[r,u]=(0,d.useState)(!1);return(0,d.useEffect)(()=>{t&&document.fonts.ready.then(()=>u(!0))},[t]),(0,f.jsxs)(h,{"data-ready":r,children:[p.map(([e,t,n],r)=>(0,f.jsx)(`i`,{className:`snow`,"data-k":n,style:{left:e,top:t}},r)),(0,f.jsx)(`div`,{className:`floor`}),e===`home`?(0,f.jsxs)(`div`,{className:`home`,children:[(0,f.jsx)(`h1`,{children:`ICE BOARD`}),(0,f.jsx)(`p`,{className:`big`,children:`얼음 도트 보드게임 · 친구와 1대1`}),(0,f.jsx)(`div`,{className:`icons`,children:c.map(e=>(0,f.jsx)(`img`,{src:o(e,t),alt:``},e))}),(0,f.jsxs)(`p`,{className:`sub`,children:[s.map(e=>i(e)).join(` · `),` · 테트리스`]})]}):(0,f.jsxs)(`div`,{className:`game`,children:[(0,f.jsx)(`div`,{className:`icon`,children:(0,f.jsx)(`img`,{src:o(e,t),alt:``})}),(0,f.jsxs)(`div`,{className:`text`,children:[(0,f.jsx)(`h1`,{children:`ICE BOARD`}),(0,f.jsxs)(`p`,{className:`big`,children:[i(e),` 한 판 어때요?`]}),(0,f.jsx)(`p`,{className:`sub`,children:`링크만 누르면 바로 대결 · 설치 없음`})]})]}),(0,f.jsx)(`p`,{className:`site`,children:`ice-forensic.com`})]})}var h=t.main`
  position: relative;
  width: 1200px;
  height: 630px;
  overflow: hidden;
  background: linear-gradient(180deg, #060d1c 0%, #0b1a36 62%, #12284c 100%);
  color: ${u.text};
  .snow {
    position: absolute;
    width: 4px;
    height: 4px;
    background: rgba(220, 240, 255, 0.5);
  }
  .snow[data-k='1'] {
    width: 6px;
    height: 6px;
    background: rgba(220, 240, 255, 0.28);
  }
  .snow[data-k='2'] {
    background: rgba(140, 200, 255, 0.35);
  }
  /* 아래 얼음판 (도트 층) */
  .floor {
    position: absolute;
    left: 0;
    right: 0;
    bottom: 0;
    height: 64px;
    background: repeating-linear-gradient(
      90deg,
      #2a5486 0 48px,
      #234a78 48px 96px
    );
    box-shadow:
      0 -8px 0 0 #c4ebff,
      0 -16px 0 0 #7cbfe8;
  }
  h1 {
    margin: 0;
    font-size: 104px;
    font-weight: 400;
    line-height: 1;
    color: ${u.ice};
    text-shadow:
      0 8px 0 ${u.iceDeep},
      0 16px 0 #2f6591;
  }
  .big {
    margin: 44px 0 0;
    font-size: 58px;
    line-height: 1.2;
    color: #ffffff;
  }
  .sub {
    margin: 22px 0 0;
    font-size: 30px;
    color: ${u.sub};
  }
  .site {
    position: absolute;
    right: 40px;
    bottom: 86px;
    margin: 0;
    font-size: 24px;
    color: ${u.faint};
  }
  img {
    image-rendering: pixelated;
  }
  .game {
    position: absolute;
    inset: 0 0 64px;
    display: flex;
    align-items: center;
    gap: 64px;
    padding: 0 72px;
  }
  .icon {
    flex: none;
    display: flex;
    align-items: center;
    justify-content: center;
    width: 400px;
    height: 330px;
    background: ${u.panel};
    box-shadow:
      0 -8px 0 0 #c4ebff,
      0 8px 0 0 #5d8fbf,
      -8px 0 0 0 #c4ebff,
      8px 0 0 0 #5d8fbf,
      0 24px 0 0 #040a16;
    img {
      width: 360px;
      height: 270px;
    }
  }
  .home {
    position: absolute;
    inset: 0 0 64px;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    text-align: center;
    .big {
      margin-top: 36px;
      font-size: 50px;
    }
    .icons {
      display: flex;
      gap: 18px;
      margin-top: 40px;
      img {
        width: 120px;
        height: 90px;
        padding: 8px;
        background: ${u.panel};
        box-shadow: 0 0 0 4px #5d8fbf;
      }
    }
    .sub {
      margin-top: 30px;
      font-size: 26px;
    }
  }
`;export{m as default};