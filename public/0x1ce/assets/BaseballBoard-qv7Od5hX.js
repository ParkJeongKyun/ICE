import{r as e}from"./rolldown-runtime-BLXQ4ufn.js";import{i as t,s as n,t as r}from"./vendor-CM7FbQQI.js";import{At as i,Bt as a,Ct as o,Ft as s,It as c,Lt as l,Mt as u,Nt as d,Ot as f,Q as p,Rt as m,St as h,X as ee,bt as g,jt as te,kt as ne,ot as _,st as v,tt as re,vt as ie,xt as ae,yt as oe,zt as se}from"./pixel-DKOtwIvA.js";import{s as ce,t as le}from"./boardKit-BvsUgi5L.js";var y=e(n(),1),b=(e,t)=>[e[0]+t[0],e[1]+t[1],e[2]+t[2]],x=(e,t)=>[e[0]-t[0],e[1]-t[1],e[2]-t[2]],S=(e,t)=>[e[0]*t,e[1]*t,e[2]*t],C=(e,t)=>e[0]*t[0]+e[1]*t[1]+e[2]*t[2],w=e=>Math.sqrt(C(e,e)),T=e=>S(e,1/w(e)),ue=(e,t)=>[e[1]*t[2]-e[2]*t[1],e[2]*t[0]-e[0]*t[2],e[0]*t[1]-e[1]*t[0]],E=(e,t,n)=>b(e,S(x(t,e),n)),D=[.08,1.95,-6.6],O=[0,.55,14],k=560,de=120,fe=64.8,A=T(x(O,D)),j=T(ue([0,1,0],A)),pe=ue(A,j);function M(e){let t=x(e,D),n=C(t,A);return{x:de+k*C(t,j)/n,y:fe-k*C(t,pe)/n,z:n,s:k/n}}function N(e,t){return T(b(b(A,S(j,(e-de)/k)),S(pe,(fe-t)/k)))}function P(e,t,n){let r=N(e,t),i=(n-D[2])/r[2];return{x:D[0]+r[0]*i,y:D[1]+r[1]*i}}var F={x:.216,y0:.46,y1:1.07,z:-.1},me=18.008000000000003,he=17.548000000000002,I=9,L=2*F.x/5,R=(F.y1-F.y0)/5,z=e=>-F.x+(e-2+.5)*L,B=e=>F.y1-(e-2+.5)*R,V={x:F.x+2*L,y0:F.y0-2*R,y1:F.y1+2*R};function H(e){return[z(e%I),B(Math.floor(e/I)),F.z]}function ge(e,t,n=!1){let r=P(e,t,F.z),i=Math.floor((r.x+V.x)/L),a=Math.floor((V.y1-r.y)/R);if(!n&&(i<0||i>=I||a<0||a>=I))return null;let o=e=>Math.max(0,Math.min(8,e));return o(a)*I+o(i)}var U=[.41,.6,.5],W=[[0,-3.2,0],[1.2,-14,0],[16,-12,0]],_e=null,ve=()=>_e??=Z(De).haR;function G(e){let t=se(e);return U[t]*f(t,2)/i(e)}function ye(e,t,n,r=U[e]){let i=W[e],a=H(t),o=ve();return b(b(o,S(S(x(x(a,o),S(i,.5*r*r)),1/r),n)),S(i,.5*n*n))}var K=new Map;function be(e){return()=>(e=e*16807%0x7fffffff)/0x7fffffff}function q(e){let t=parseInt(e.slice(1),16);return[t>>16&255,t>>8&255,t&255]}function xe(){let e=K.get(`stadium`);if(e)return e.c;let t=document.createElement(`canvas`);t.width=240,t.height=180;let n=t.getContext(`2d`),r=n.createImageData(240,180),i=be(9),a=(e,t,n)=>{let i=(t*240+e)*4;r.data[i]=n[0],r.data[i+1]=n[1],r.data[i+2]=n[2],r.data[i+3]=255},o=[0,0,he];for(let e=0;e<180;e++)for(let t=0;t<240;t++){let n=N(t+.5,e+.5),r;if(n[1]<-5e-4){let e=-D[1]/n[1],[t,,a]=b(D,S(n,e)),s=Math.hypot(t-o[0],a-o[2]),c=Math.hypot(t,a),l=Math.abs(t)>a+.3;if(c>98)r=q(`#173e68`);else if(Math.abs(Math.abs(t)-a)<.06+e*.0016&&a>0)r=q(`#ffffff`);else if(s<2.745)r=q(Math.abs(t)<.305&&a>me&&a<18.160000000000004?`#ffffff`:s<1.6?`#bcd2ea`:`#a9c3de`);else{let n=Math.abs(t)+Math.abs(a-19.4)<19.4,o=Math.hypot(t-19.4,a-19.4)<2.2||Math.hypot(t+19.4,a-19.4)<2.2||Math.hypot(t,a-38.8)<2.2,u=!l&&(c<4||o||s<29&&!(n&&Math.abs(t)+Math.abs(a-19.4)<17.2));if(Math.max(Math.abs(t-19.4),Math.abs(a-19.4))<.25||Math.max(Math.abs(t+19.4),Math.abs(a-19.4))<.25||Math.max(Math.abs(t),Math.abs(a-38.8))<.25)r=q(`#ffffff`);else if(u&&!l){let e=i()<.07?-14:0;r=b(q(`#a8c2de`),[e,e,e])}else{let n=(Math.floor(a/5)+Math.floor((t+100)/5))%2?q(`#bfe6f8`):q(`#d2f0fd`),i=Math.min(1,e/140);r=E(n,q(`#a8d0ea`),i*.5).map(Math.round),l&&(r=E(r,q(`#b0d6ee`),.4).map(Math.round))}}let u=Math.abs(t);a<=0&&a>=-.432&&u<=.216&&(a>=-.216||u<=a+.432)&&(r=q(`#ffffff`));let d=.368;u>=d&&u<=1.588&&Math.abs(a+.216)<=.915&&(u-d<.05||1.588-u<.05||.915-Math.abs(a+.216)<.05)&&(r=q(`#f4fbff`))}else{let e=Math.atan2(n[1],Math.hypot(n[0],n[2])),a=Math.atan2(3.2-D[1],98),o=Math.atan2(5.2,118);if(e<a){let n=(e-Math.atan2(-D[1],98))/(a-Math.atan2(-D[1],98));r=q(n>.84?`#9fd4f2`:n>.5?[`#2f6fb0`,`#3a5ab0`,`#2a7a90`,`#5a4a9a`][Math.floor(t/30)%4]:`#1d4a7c`),n>.58&&n<.76&&t%30>6&&t%30<18&&(r=q(`#d8ecfb`))}else if(e<o){let n=(e-a)/(o-a),s=Math.floor(n*7),c=n*7%1>.82,l=[`#9fc0e0`,`#c88a9a`,`#c8b070`,`#7aa8d0`,`#9a90d0`,`#6aa890`];r=q(c?`#21385f`:s%2?`#102240`:`#132849`),!c&&(t+s*2)%3==0&&i()<.7&&(r=q(i()<.35?`#d8b49a`:l[Math.floor(i()*l.length)]))}else{let t=Math.min(1,(e-o)/.25);r=E(q(`#16305a`),q(`#050b1e`),t).map(Math.round),i()<.006&&(r=q(`#e8f4ff`))}}a(t,e,r)}n.putImageData(r,0,0);for(let e of[22,218]){for(let t=0;t<30;t++)n.fillStyle=`rgba(255, 244, 200, ${.08-t*.0025})`,n.fillRect(e-6-t,9+t,13+t*2,1);n.fillStyle=`#22365a`,n.fillRect(e-1,8,2,18),n.fillStyle=`#1a2a48`,n.fillRect(e-8,1,17,8),n.fillStyle=`#fff6d0`;for(let t=0;t<4;t++)for(let r=0;r<2;r++)n.fillRect(e-7+t*4,2+r*3,3,2)}return K.set(`stadium`,{c:t,x:0,y:0}),t}var Se={uni:[`#6a84a2`,`#9cb4cc`,`#c8dae9`,`#e6f0f8`,`#ffffff`],uniD:[`#56708e`,`#8aa2bc`,`#b4c8dc`,`#d6e4f0`,`#eef5fb`],cap:[`#0e2650`,`#183e78`,`#24569e`,`#3470c4`,`#5a94e0`],logo:[`#0e2650`,`#183e78`,`#24569e`,`#3470c4`,`#5a94e0`],sleeve:[`#0e2650`,`#183e78`,`#24569e`,`#3470c4`,`#4a84d8`],skin:[`#94583e`,`#c4805e`,`#e2a684`,`#f6c8a8`,`#ffe2cc`],eye:[`#0a1426`,`#0a1426`,`#14213a`,`#14213a`,`#22304e`],glove:[`#3e2210`,`#64381a`,`#8a5428`,`#ac713a`,`#c98e52`],gloveIn:[`#5a3418`,`#7e4c24`,`#a06432`,`#bc7e42`,`#d49a5a`],belt:[`#0c1628`,`#152440`,`#1f3456`,`#2c4670`,`#3a5684`],sock:[`#0e2650`,`#183e78`,`#24569e`,`#3470c4`,`#4a84d8`],shoe:[`#080f1e`,`#111c32`,`#1c2a46`,`#2a3c5e`,`#3a5078`],wood:[`#5e3618`,`#8e5a30`,`#b8824e`,`#d8a670`,`#f0c890`],grip:[`#0c1628`,`#18263e`,`#26385a`,`#34497a`,`#46609a`],batGlove:[`#7a1a2a`,`#a82a3e`,`#d03e54`,`#ee5e72`,`#ff8a9a`],jersey:[`#56708e`,`#8aa2bc`,`#b4c8dc`,`#d6e4f0`,`#eef5fb`]},J=`#081428`,Ce=T([-.55,.75,-.4]);function Y(e,t){let n=1e9,r=`uni`;for(let i of e){let e;if(i.k===`s`)e=w(x(t,i.c))-i.r;else{let n=x(i.b,i.a),r=Math.max(0,Math.min(1,C(x(t,i.a),n)/C(n,n)));e=w(x(t,b(i.a,S(n,r))))-(i.ra+(i.rb-i.ra)*r)}e<n&&(n=e,r=i.m)}return[n,r]}function we(e,t){let n=K.get(t);if(n)return n;let r=240,i=180,a=0,o=0,s=1e9,c=0;for(let t of e){let e=t.k===`s`?[[t.c,t.r]]:[[t.a,t.ra],[t.b,t.rb]];for(let[t,n]of e){let e=M(t),l=n*e.s+2;r=Math.min(r,e.x-l),a=Math.max(a,e.x+l),i=Math.min(i,e.y-l),o=Math.max(o,e.y+l),s=Math.min(s,w(x(t,D))-n-.05),c=Math.max(c,w(x(t,D))+n+.05)}}r=Math.floor(Math.max(-40,r)),i=Math.floor(Math.max(-40,i)),a=Math.ceil(Math.min(280,a)),o=Math.ceil(Math.min(220,o));let l=Math.max(1,a-r+2),u=Math.max(1,o-i+2),d=Array(l*u).fill(null),f=Array(l*u).fill(0);for(let t=0;t<u;t++)for(let n=0;n<l;n++){let a=N(r+n+.5-1,i+t+.5-1),o=s;for(let r=0;r<64&&o<c;r++){let r=b(D,S(a,o)),[i,s]=Y(e,r);if(i<.002){let i=.004,o=T([Y(e,b(r,[i,0,0]))[0]-Y(e,b(r,[-.004,0,0]))[0],Y(e,b(r,[0,i,0]))[0]-Y(e,b(r,[0,-.004,0]))[0],Y(e,b(r,[0,0,i]))[0]-Y(e,b(r,[0,0,-.004]))[0]]),c=Math.max(0,C(o,Ce)),u=Math.max(0,1-Math.abs(C(o,a))),p=.22+.78*c-u*.12,m=Math.max(0,Math.min(.999,p))*5,h=m%1,ee=h>.35&&h<.65?(n+t)%2?.5:-.5:0,g=Math.min(4,Math.max(0,Math.floor(m+ee)));d[t*l+n]=s,f[t*l+n]=g;break}o+=Math.max(i*.85,.0015)}}let p=document.createElement(`canvas`);p.width=l,p.height=u;let m=p.getContext(`2d`);for(let e=0;e<u;e++)for(let t=0;t<l;t++){let n=d[e*l+t];n?(m.fillStyle=Se[n][f[e*l+t]],m.fillRect(t,e,1,1)):(t>0&&d[e*l+t-1]||t<l-1&&d[e*l+t+1]||e>0&&d[(e-1)*l+t]||e<u-1&&d[(e+1)*l+t])&&(m.fillStyle=J,m.fillRect(t,e,1,1))}let h={c:p,x:r-1,y:i-1};return K.set(t,h),h}var Te=[0,.254,18.088],Ee=1.9,X=[[0,{head:[0,1.74,0],neck:[0,1.56,0],pelvis:[0,1,0],shR:[-.2,1.48,0],elR:[-.16,1.24,-.12],haR:[0,1.22,-.2],shL:[.2,1.48,0],elL:[.18,1.24,-.12],haL:[.04,1.24,-.22],hipR:[-.11,.98,0],knR:[-.14,.52,-.02],ftR:[-.16,.06,0],hipL:[.11,.98,0],knL:[.14,.52,-.02],ftL:[.16,.06,0]}],[.2,{head:[0,1.75,.02],neck:[0,1.57,.02],pelvis:[0,1,.02],shR:[-.2,1.5,.02],elR:[-.26,1.76,0],haR:[-.06,2,-.04],shL:[.2,1.5,.02],elL:[.26,1.76,0],haL:[.06,2,-.04],hipR:[-.11,.98,.02],knR:[-.14,.52,0],ftR:[-.16,.06,.02],hipL:[.11,.98,.02],knL:[.14,.53,-.02],ftL:[.16,.07,0]}],[.44,{head:[-.05,1.77,.06],neck:[-.04,1.58,.06],pelvis:[-.04,1.03,.06],shR:[-.22,1.49,.08],elR:[-.28,1.3,-.08],haR:[-.06,1.38,-.18],shL:[.16,1.5,0],elL:[.26,1.3,-.1],haL:[.04,1.38,-.2],hipR:[-.14,1,.06],knR:[-.17,.53,.05],ftR:[-.18,.06,.06],hipL:[.08,1.02,0],knL:[.16,1.32,-.3],ftL:[.2,.9,-.36]}],[.54,{head:[-.05,1.74,0],neck:[-.04,1.56,.02],pelvis:[-.03,1,.02],shR:[-.24,1.48,.08],elR:[-.5,1.5,.2],haR:[-.66,1.76,.34],shL:[.16,1.5,-.04],elL:[.32,1.42,-.22],haL:[.42,1.34,-.34],hipR:[-.14,1,.05],knR:[-.17,.53,.04],ftR:[-.18,.06,.05],hipL:[.08,1,-.04],knL:[.2,1.06,-.4],ftL:[.2,.62,-.52]}],[.66,{head:[-.06,1.62,-.35],neck:[-.05,1.45,-.3],pelvis:[-.02,.92,-.1],shR:[-.25,1.42,-.2],elR:[-.42,1.74,-.12],haR:[-.36,2.02,-.32],shL:[.16,1.4,-.38],elL:[.34,1.24,-.5],haL:[.26,1.08,-.42],hipR:[-.13,.92,-.05],knR:[-.2,.48,.12],ftR:[-.22,.08,.32],hipL:[.1,.92,-.18],knL:[.18,.52,-.62],ftL:[.2,.06,-.9]}],[.78,{head:[-.02,1.5,-.55],neck:[-.02,1.34,-.48],pelvis:[0,.88,-.24],shR:[-.22,1.32,-.42],elR:[-.42,1.44,-.62],haR:[-.4,1.6,-.82],shL:[.18,1.3,-.5],elL:[.36,1.08,-.44],haL:[.3,.94,-.3],hipR:[-.12,.9,-.15],knR:[-.2,.5,.14],ftR:[-.22,.12,.38],hipL:[.1,.88,-.34],knL:[.16,.48,-.72],ftL:[.2,.06,-.92]}],[1,{head:[.08,1.36,-.62],neck:[.06,1.22,-.56],pelvis:[.04,.84,-.36],shR:[-.14,1.2,-.56],elR:[.06,.98,-.78],haR:[.3,.84,-.66],shL:[.24,1.2,-.52],elL:[.4,1,-.34],haL:[.32,.92,-.18],hipR:[-.1,.86,-.3],knR:[-.1,.62,-.06],ftR:[-.12,.36,.22],hipL:[.12,.84,-.42],knL:[.16,.46,-.74],ftL:[.2,.06,-.92]}]],De=.78;function Z(e){let t=0;for(;t<X.length-2&&e>X[t+1][0];)t++;let[n,r]=X[t],[i,a]=X[t+1],o=Math.max(0,Math.min(1,(e-n)/(i-n))),s=o*o*(3-2*o),c={};for(let e of Object.keys(r)){let t=E(r[e],a[e],s);t[2]<0&&(t[2]*=Ee),c[e]=b(Te,t)}return c}function Oe(e){let t=Math.round(Math.max(0,Math.min(1,e))*32),n=Z(t/32),r=(e,t,n,r,i)=>({k:`c`,a:e,b:t,ra:n,rb:r,m:i}),i=(e,t,n)=>({k:`s`,c:e,r:t,m:n}),a=T(x(n.neck,n.pelvis)),o=T(x(n.shL,n.shR)),s=T(ue(a,o)),c=b(E(n.pelvis,n.neck,.72),S(s,.02)),l=b(n.head,b(S(a,.045),S(s,-.01))),u=b(n.head,b(S(a,.04),S(s,.1))),d=e=>b(n.head,b(b(S(o,e*.046),S(a,-.01)),S(s,.112)));return we([r(n.hipR,n.knR,.1,.085,`uniD`),r(n.knR,E(n.knR,n.ftR,.45),.085,.07,`uniD`),r(E(n.knR,n.ftR,.45),n.ftR,.062,.05,`sock`),r(b(n.ftR,[0,-.03,.04]),b(n.ftR,[0,-.03,-.13]),.048,.054,`shoe`),r(n.hipL,n.knL,.1,.085,`uni`),r(n.knL,E(n.knL,n.ftL,.45),.085,.07,`uni`),r(E(n.knL,n.ftL,.45),n.ftL,.062,.05,`sock`),r(b(n.ftL,[0,-.03,.04]),b(n.ftL,[0,-.03,-.13]),.048,.054,`shoe`),i(n.pelvis,.16,`uniD`),r(n.pelvis,c,.17,.22,`uni`),r(c,n.neck,.22,.13,`uni`),r(b(n.pelvis,S(o,-.13)),b(n.pelvis,S(o,.13)),.11,.11,`belt`),i(b(c,b(S(s,.17),S(o,.07))),.035,`logo`),i(n.shR,.09,`uni`),i(n.shL,.09,`uni`),r(n.shR,n.elR,.07,.058,`uni`),r(n.elR,n.haR,.048,.038,`sleeve`),i(n.haR,.048,`skin`),r(n.shL,n.elL,.07,.058,`uni`),r(n.elL,n.haL,.048,.038,`sleeve`),i(n.haL,.1,`glove`),i(b(n.haL,S(s,.06)),.06,`gloveIn`),r(n.neck,n.head,.055,.055,`skin`),i(n.head,.125,`skin`),i(d(-1),.016,`eye`),i(d(1),.016,`eye`),i(l,.13,`cap`),r(b(u,S(o,-.075)),b(u,S(o,.075)),.03,.03,`cap`)],`pitcher${t}`)}var ke=.13;function Q(e,t){let n=t<0?-1:Math.round(Math.min(1,t)*20),r=n<0?-1:n/20,i=B(Math.floor(e/I)),a=z(e%I)-ke,o=r<0?0:r<.5?2*r*r:1-(-2*r+2)**2/2,s=E([-.62+a,i+.34,.22],[-.4+a,i+.02,.06],o),c=T([.1,.82,.52]),l=T([1,.02,.06]),u=T([.1,.42,-.9]),d=r<0?c:T(r<.55?E(c,l,r/.55):E(l,u,(r-.55)/.45)),f=b(s,S(d,-.06)),p=b(s,S(d,.78)),m=b(s,S(d,.36));return we([{k:`c`,a:f,b:b(s,S(d,.16)),ra:.013,rb:.013,m:`grip`},{k:`c`,a:b(s,S(d,.16)),b:m,ra:.013,rb:.024,m:`wood`},{k:`c`,a:m,b:b(s,S(d,.72)),ra:.024,rb:.033,m:`wood`},{k:`c`,a:b(s,S(d,.72)),b:p,ra:.033,rb:.03,m:`wood`},{k:`s`,c:f,r:.021,m:`grip`},{k:`s`,c:s,r:.05,m:`batGlove`},{k:`s`,c:b(s,S(d,.08)),r:.05,m:`batGlove`}],`bat${e}:${n}`)}function Ae(e,t){let n=!0,r=()=>{if(!n)return;let i=performance.now();for(;e.length&&performance.now()-i<12;)e.shift()();e.length?setTimeout(r,16):t?.()};return setTimeout(r,30),()=>{n=!1}}function je(e){let t=[];for(let e=0;e<=32;e++)t.push(()=>Oe(e/32));for(let e=0;e<=20;e++)t.push(()=>Q(40,e/20));for(let e=2;e<=6;e++)for(let n=2;n<=6;n++)t.push(()=>Q(e*I+n,-1));return Ae(t,e)}function Me(e){let t=[()=>Q(e,-1)];for(let n=0;n<=20;n++)t.push(()=>Q(e,n/20));return Ae(t)}function Ne(e,t,n,r,i=-1,a=0){let o=Math.max(.8,r),s=Math.floor(t-o-1),c=Math.floor(n-o-1),l=Math.ceil(o*2+3);for(let r=0;r<l;r++)for(let u=0;u<l;u++){let l=s+u+.5-t,d=c+r+.5-n,f=l*l+d*d;if(f>(o+.9)*(o+.9))continue;if(f>o*o){e.fillStyle=J,e.fillRect(s+u,c+r,1,1);continue}let p=Math.sqrt(Math.max(0,1-f/(o*o))),m=l/o,h=d/o,ee=Math.max(0,-m*.55-h*.6+p*.58),g=ee>.75?`#ffffff`:ee>.45?`#e8f2fa`:ee>.2?`#c4d6e8`:`#93aac4`;if(o>2.4&&i>=0){let e;e=i===2?Math.atan2(h,p)+a:Math.atan2(m,p)*0+Math.atan2(h*(i===0?-1:1),p)+a;let t=m;Math.abs(Math.sin(e*2)*.55-t)<.12&&p>.2&&(g=(u+r)%2?`#e04050`:`#b02a3c`)}e.fillStyle=g,e.fillRect(s+u,c+r,1,1)}}function Pe(e){let t=M([e[0],0,e[2]]);return{x:t.x,y:t.y,w:Math.max(2,.08*t.s)}}var $=r(),Fe=e=>G(e)*1e3,Ie=1700;function Le(e){return e<.45?e/.45*.44:e<.68?.44+(e-.45)/.23*.04:.48+(e-.68)/.32*(De-.48)}var Re=90,ze=260,Be=[`Fastball`,`Curve`,`Slider`],Ve=[`Normal`,`Pull`,`Opposite field`],He=e=>[e%9,Math.floor(e/9)],Ue=(e,t)=>e<0||e>=9||t<0||t>=9?null:t*9+e,We=(e,t,n)=>{let[r,i]=He(e),a=e=>Math.max(0,Math.min(8,e));return a(i+n)*9+a(r+t)},Ge=1100,Ke=(e,t)=>{let n=((t-e)%Ge+Ge)%Ge/Ge;return n<.5?n*2:2-n*2},qe=e=>{switch(e){case`ball`:return[v(`볼`,`Ball`),!1];case`strike`:return[v(`스트라이크!`,`Strike!`),!1];case`whiff`:return[v(`헛스윙!`,`Swing and miss!`),!1];case`foul`:return[v(`파울`,`Foul`),!1];case`out`:return[v(`아웃`,`Out`),!1];case`single`:return[v(`안타!`,`Single!`),!1];case`double`:return[v(`2루타!`,`Double!`),!0];case`triple`:return[v(`3루타!`,`Triple!`),!0];case`homer`:return[v(`홈런!!`,`Home run!!`),!0];case`walk`:return[v(`볼넷`,`Walk`),!1];case`strikeout`:return[v(`삼진!`,`Strikeout!`),!0]}};function Je(e,t=0){let n=e=>-Math.max(-1,Math.min(1,t))*e*.55;switch(e){case`homer`:return[n(36),17,36];case`triple`:return[n(30),9,30];case`double`:return[n(27),8,27];case`single`:return[n(22),4,22];case`foul`:return[t>=0?-22:22,9,6];case`out`:return[n(12),21,12];default:return null}}var Ye=e=>e>.33?v(`당겨친 `,`Pulled `):e<-.33?v(`밀어친 `,`Opposite-field `):``,Xe=()=>typeof matchMedia<`u`&&matchMedia(`(pointer: coarse)`).matches;function Ze({game:e,playable:t,me:n,onMove:r}){let a=(0,y.useRef)(null),f=(0,y.useRef)(null),p=ce(240,180,a),[_,re,b]=ee(),x=t&&e.result===null&&m(e)===n,S=x&&e.pending===null,C=x&&e.pending!==null,w=e.result===null&&o(e)===n,[T,ue]=(0,y.useState)(0),[E,D]=(0,y.useState)(g),[O,k]=(0,y.useState)(g),[de,fe]=(0,y.useState)(0),[A,j]=(0,y.useState)(null),pe=e.moves.length;(0,y.useEffect)(()=>j(null),[S,pe]),(0,y.useEffect)(()=>w?Me(O):void 0,[O,w]);let[N]=(0,y.useState)(Xe),P=(0,y.useRef)(null),me=(0,y.useRef)({pickZone:-1,aim:g,bat:!1});me.current={pickZone:S?E:-1,aim:O,bat:w};let he=(0,y.useRef)(r);he.current=r;let I=e.last,L=e.moves.length,R=(0,y.useRef)({last:I,len:L}),V=(0,y.useRef)(void 0),[H,U]=(0,y.useState)(null);(0,y.useEffect)(()=>{if(!H)return;let e=setTimeout(()=>U(null),3200);return()=>clearTimeout(e)},[H]),(0,y.useEffect)(()=>()=>clearTimeout(V.current),[]);let[W,_e]=(0,y.useState)(e),ve=(0,y.useRef)(e);ve.current=e;let G=(0,y.useRef)(!1);(0,y.useEffect)(()=>{let e=R.current;if(R.current={last:I,len:L},L<e.len){P.current=null,clearTimeout(V.current),b(),U(null),G.current=!1,_e(ve.current);return}if(!I||I===e.last||L===e.len)return;if(I.pitch===99){P.current=null,clearTimeout(V.current),U(null),G.current=!1,_e(ve.current),re(I.outcome===`walk`?v(`시간 초과 · 볼넷`,`Pitch clock · Walk`):v(`시간 초과 · 볼`,`Pitch clock · Ball`),!1);return}let t=P.current,n=performance.now(),r=t&&t.live&&t.pitch===I.pitch?t.release:n+700,a=Fe(I.pitch);P.current={pitch:I.pitch,release:r,live:!1,outcome:I.outcome,spray:I.swing===0?0:s(I.pitch,I.swing),swing:I.swing===0?void 0:{at:r+a+ne(l(I.swing)),aim:h(I.swing)}};let[o,c]=qe(I.outcome),u=[`single`,`double`,`triple`,`homer`].includes(I.outcome)?Ye(s(I.pitch,I.swing))+o:o;clearTimeout(V.current),G.current=!0,V.current=setTimeout(()=>{G.current=!1,_e(ve.current),re(I.scored>0?`${u} ${v(`+${I.scored}점`,`+${I.scored}`)}`:u,c||I.scored>0),U({kmh:i(I.pitch),type:se(I.pitch),at:performance.now()})},Math.max(0,r+a+120-n))},[I,L,re,b]),(0,y.useEffect)(()=>{G.current||_e(e)},[e]);let ye=e.result===null&&e.pending===null,[K,be]=(0,y.useState)({len:L,start:Date.now()});K.len!==L&&be({len:L,start:Date.now()});let[q,Se]=(0,y.useState)(()=>Date.now());(0,y.useEffect)(()=>{if(!ye)return;let e=setInterval(()=>Se(Date.now()),250);return()=>clearInterval(e)},[ye]);let J=K.len===L?Math.max(0,ie-Math.max(0,q-K.start)):ie,Ce=(0,y.useRef)(-1);(0,y.useEffect)(()=>{!S||J>0||Ce.current===K.start||(Ce.current=K.start,he.current(99))},[S,J,K.start]),(0,y.useEffect)(()=>{if(C||e.pending===null)return;let t=P.current;if(t&&t.live&&t.pitch===e.pending)return;let n=performance.now(),r=t&&!t.live?t.release+Fe(t.pitch)+900:0;P.current={pitch:e.pending,release:Math.max(n+Ie,r+Ie*.6),live:!0}},[C,e.pending,L]),(0,y.useEffect)(()=>{if(!C||e.pending===null)return;let t=performance.now(),n=P.current,r=n&&!n.live?n.release+Fe(n.pitch)+900:0,i={pitch:e.pending,release:Math.max(t+Ie,r+Ie*.6),live:!0};P.current=i;let a=setTimeout(()=>{P.current===i&&!i.swing&&he.current(0)},i.release-t+Fe(i.pitch)+180+40);return()=>clearTimeout(a)},[C,e.pending,L,I]);let Y=(0,y.useMemo)(()=>xe(),[]);(0,y.useEffect)(()=>je(),[]),(0,y.useEffect)(()=>{let e=f.current;if(!e)return;let t=e.getContext(`2d`);t.imageSmoothingEnabled=!1;let n=0,r=e=>{n=requestAnimationFrame(r),t.drawImage(Y,0,0);let i=P.current,{pickZone:a,aim:o,bat:s}=me.current,c=0;if(i){let t=i.release-e;t>0&&t<Ie?c=Le(1-t/Ie):t<=0&&(c=Math.min(1,De+-t/350*(1-De))),t<-1600&&(c=0)}let l=Oe(c);t.drawImage(l.c,l.x,l.y),tt(t,a,s?o:-1),i&&nt(t,i,e);let u=i?.swing,d=u?(e-u.at+Re)/ze:-1,f=u&&d>=0&&d<=1.8?u:we.current,p=f?(e-f.at+Re)/ze:-1,m=f&&p>=0&&p<=1.8?Q(f.aim,Math.min(1,p)):s||i&&!i.outcome?Q(o,-1):null;m&&t.drawImage(m.c,m.x,m.y)};return n=requestAnimationFrame(r),()=>cancelAnimationFrame(n)},[Y]);let we=(0,y.useRef)(null),Te=(e=O)=>{if(!w)return;let t=P.current,n=performance.now();if(!(C&&t&&t.live&&!t.swing&&n>=t.release&&n-(t.release+Fe(t.pitch))<=180)){let t=we.current;(!t||n-t.at>ze*.8)&&(we.current={at:n,aim:e}),k(e);return}t.swing={at:n,aim:e},k(e);let i=n-(t.release+Fe(t.pitch)),a=Math.max(0,Math.min(18,Math.round(i/20)+9));r(c(e,a,de))},Ee=()=>{if(!S)return;if(A===null)return j(performance.now());let e=Math.abs(Ke(A,performance.now())-.5)*2;j(null),r(te(T,u(E,e,T),d(e)))},X=e=>{let t=f.current.getBoundingClientRect();return{x:(e.clientX-t.left)/t.width*240,y:(e.clientY-t.top)/t.height*180}},Z=(0,y.useRef)(null),ke=()=>{let e=M([z(4),B(4),F.z]),t=M([z(5),B(5),F.z]),n=f.current.getBoundingClientRect().width/240;return{x:Math.abs(t.x-e.x)*n,y:Math.abs(t.y-e.y)*n}},Ae=e=>{if(e.button!==0)return;let t=X(e);if(S){if(A!==null)return Ee();let e=ge(t.x,t.y);if(e===null)return;e===E?Ee():D(e)}else if(w){if(e.pointerType!==`mouse`&&t.x<96){Z.current={id:e.pointerId,x:e.clientX,y:e.clientY,aim:O};try{e.currentTarget.setPointerCapture?.(e.pointerId)}catch{}}else Te(e.pointerType===`mouse`?ge(t.x,t.y,!0):O)}},Ne=(0,y.useRef)(0),Pe=e=>{if(!w)return;if(e.pointerType===`mouse`){if(performance.now()-Ne.current<1e3)return;let t=X(e);k(ge(t.x,t.y,!0));return}let t=Z.current;if(!t||t.id!==e.pointerId)return;let n=ke();k(We(t.aim,Math.round((e.clientX-t.x)/n.x),Math.round((e.clientY-t.y)/n.y)))},Ge=e=>{Z.current?.id===e.pointerId&&(Z.current=null)};(0,y.useEffect)(()=>{if(!S&&!w)return;let e={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1],a:[-1,0],A:[-1,0],d:[1,0],D:[1,0],w:[0,-1],W:[0,-1],s:[0,1],S:[0,1]},t=t=>{if(t.target?.closest?.(`input, textarea, select, button, a, [contenteditable]`)||document.querySelector(`[role="dialog"], [role="alertdialog"]`))return;let n=t.key;if(t.repeat&&(n===` `||n===`Enter`)){t.preventDefault();return}e[n]&&(Ne.current=performance.now());let r=e[n];if(S){if(n===`1`||n===`2`||n===`3`)ue(Number(n)-1);else if(r){let[e,t]=He(E),n=Ue(e+r[0],t+r[1]);n!==null&&D(n)}else if(n===` `||n===`Enter`)Ee();else return}else if(r)k(e=>We(e,r[0],r[1]));else if(n===`q`||n===`Q`)fe(e=>e===1?0:1);else if(n===`e`||n===`E`)fe(e=>e===2?0:2);else if(n===` `||n===`Enter`)Te();else return;t.preventDefault()};return addEventListener(`keydown`,t),()=>removeEventListener(`keydown`,t)});let Je=(e,t)=>k(n=>We(n,e,t)),Ze=e=>e===1?v(`원정`,`Away`):v(`홈`,`Home`),et=S?N?A===null?v(`코스를 눌러 고르고, 한 번 더 누르면 타이밍 막대`,`Tap a spot, tap again for the timing bar`):v(`막대가 가운데일 때 아무 데나 눌러 던져요 (어긋날수록 빗나감)`,`Tap anywhere when the bar is centered (off-center = wild)`):A===null?v(`코스: 클릭·방향키 · 구종: 1·2·3 · 던지기: 한 번 더 클릭·Space → 타이밍 막대`,`Spot: click/arrows · Pitch: 1·2·3 · Throw: click again/Space → timing bar`):v(`막대가 가운데일 때 Space·클릭 (어긋날수록 빗나감)`,`Space/click when the bar is centered (off-center = wild)`):C?N?v(`아래 화살표로 배트 자리·큰 단추로 스윙 (판 왼쪽 끌기·오른쪽 누르기도 돼요)`,`Arrows below move the bat, big button swings (or drag left / tap right)`):v(`배트 자리: 방향키·WASD·마우스 · 스윙: Space·클릭 · 노림: Q 당겨치기 · E 밀어치기`,`Bat: arrows/WASD/mouse · Swing: Space/click · Approach: Q pull · E opposite field`):e.result===null?e.pending===null?w?v(`투수가 공을 고르는 중… 배트 자리를 미리 맞춰 두세요`,`Pitcher is choosing… set your bat position`):v(`투수가 공을 고르는 중…`,`Pitcher is choosing…`):v(`타자가 치는 중…`,`Batter is up…`):``;return(0,$.jsxs)(it,{children:[(0,$.jsxs)(lt,{"aria-label":v(`점수판`,`Scoreboard`),children:[(0,$.jsxs)(`div`,{className:`inn`,children:[v(`${W.inning+1}회 ${W.half===0?`초`:`말`}`,`${W.half===0?`Top`:`Bot`} ${W.inning+1}`),(0,$.jsx)(`small`,{children:e.result===null?o(e)===n?v(` · 내 공격`,` · You bat`):v(` · 내 수비`,` · You pitch`):``})]}),(0,$.jsxs)(`div`,{className:`score`,children:[(0,$.jsxs)(`span`,{"data-me":n===1,children:[Ze(1),` `,(0,$.jsx)(`b`,{children:W.runs[1]})]}),(0,$.jsxs)(`span`,{"data-me":n===0,children:[Ze(0),` `,(0,$.jsx)(`b`,{children:W.runs[0]})]})]}),(0,$.jsxs)(`div`,{className:`count`,children:[(0,$.jsx)(rt,{label:`B`,n:W.balls,of:3,tone:`ball`}),(0,$.jsx)(rt,{label:`S`,n:W.strikes,of:2,tone:`strike`}),(0,$.jsx)(rt,{label:`O`,n:W.outs,of:2,tone:`out`})]}),(0,$.jsxs)(`div`,{className:`bases`,"aria-label":v(`주자`,`Runners`),children:[(0,$.jsx)(`i`,{"data-on":W.bases[1],className:`b2`}),(0,$.jsx)(`i`,{"data-on":W.bases[2],className:`b3`}),(0,$.jsx)(`i`,{"data-on":W.bases[0],className:`b1`})]})]}),(0,$.jsxs)(ct,{"aria-live":`off`,children:[ye?(0,$.jsxs)(`span`,{className:`left`,"data-hurry":J<=1e4,"aria-label":v(`피치 클락 ${Math.ceil(J/1e3)}초`,`Pitch clock ${Math.ceil(J/1e3)}s`),children:[`⏱ `,Math.floor(Math.ceil(J/1e3)/60),`:`,String(Math.ceil(J/1e3)%60).padStart(2,`0`)]}):(0,$.jsx)(`span`,{}),(0,$.jsx)(`span`,{className:`last`,children:W.last&&W.last.pitch!==99?`${v(ae[se(W.last.pitch)],Be[se(W.last.pitch)])} ${i(W.last.pitch)}km/h`:``}),(0,$.jsxs)(`span`,{className:`pc`,children:[v(`투구 수`,`Pitches`),` · `,Ze(0),` `,(0,$.jsx)(`b`,{children:W.pitches[0]}),` ·`,` `,Ze(1),` `,(0,$.jsx)(`b`,{children:W.pitches[1]})]})]}),(0,$.jsx)(le,{ref:a,children:(0,$.jsxs)(`div`,{className:`frame`,style:{width:240*p,height:180*p},children:[(0,$.jsx)(`canvas`,{ref:f,width:240,height:180,style:{width:240*p,height:180*p,cursor:S||w?`crosshair`:`default`,touchAction:`none`},role:`img`,"aria-label":v(`야구장 (포수 뒤에서 본 모습)`,`Ballpark (catcher view)`),onPointerDown:Ae,onPointerMove:Pe,onPointerUp:Ge,onPointerCancel:Ge}),S&&(0,$.jsxs)(at,{role:`radiogroup`,"aria-label":v(`구종`,`Pitch`),children:[ae.map((e,t)=>(0,$.jsxs)(`button`,{role:`radio`,"aria-checked":T===t,onPointerDown:e=>e.preventDefault(),onClick:()=>ue(t),children:[(0,$.jsx)(`kbd`,{children:t+1}),` `,v(e,Be[t])]},e)),(0,$.jsx)(`button`,{className:`throw`,onPointerDown:e=>e.preventDefault(),onClick:Ee,children:A===null?v(`던지기`,`Pitch`):v(`멈춰 던지기`,`Release`)})]}),S&&A!==null&&(0,$.jsx)($e,{t0:A}),w&&(0,$.jsx)(at,{role:`radiogroup`,"aria-label":v(`노림`,`Approach`),"data-kind":`intent`,children:[1,0,2].map(e=>(0,$.jsxs)(`button`,{role:`radio`,"aria-checked":de===e,onPointerDown:e=>e.preventDefault(),onClick:()=>fe(e),children:[!N&&e!==0&&(0,$.jsx)(`kbd`,{children:e===1?`Q`:`E`}),` `,v(oe[e],Ve[e])]},e))}),_,H&&(0,$.jsxs)(st,{"aria-live":`polite`,children:[(0,$.jsx)(`b`,{children:H.kmh}),(0,$.jsx)(`small`,{children:`km/h`}),(0,$.jsx)(`span`,{children:v(ae[H.type],Be[H.type])})]},H.at)]})}),N&&w&&(0,$.jsxs)(ot,{children:[(0,$.jsxs)(`div`,{className:`pad`,role:`group`,"aria-label":v(`배트 자리`,`Bat position`),children:[(0,$.jsx)(Qe,{dir:[0,-1],label:`▲`,name:v(`위로`,`Up`),onStep:Je}),(0,$.jsx)(Qe,{dir:[-1,0],label:`◀`,name:v(`왼쪽으로`,`Left`),onStep:Je}),(0,$.jsx)(Qe,{dir:[1,0],label:`▶`,name:v(`오른쪽으로`,`Right`),onStep:Je}),(0,$.jsx)(Qe,{dir:[0,1],label:`▼`,name:v(`아래로`,`Down`),onStep:Je})]}),(0,$.jsx)(`button`,{className:`swing`,"aria-label":v(`스윙`,`Swing`),onPointerDown:e=>{e.preventDefault(),Te()},onContextMenu:e=>e.preventDefault(),children:v(`스윙`,`Swing`)})]}),(0,$.jsx)(`p`,{className:`hint`,children:et||`\xA0`})]})}function Qe({dir:e,label:t,name:n,onStep:r}){let i=(0,y.useRef)(void 0),a=()=>{clearTimeout(i.current),clearInterval(i.current)};return(0,y.useEffect)(()=>a,[]),(0,$.jsx)(`button`,{className:`d${e[0]}${e[1]}`,"aria-label":n,onPointerDown:t=>{t.preventDefault(),r(e[0],e[1]),a(),i.current=setTimeout(()=>{i.current=setInterval(()=>r(e[0],e[1]),90)},280)},onPointerUp:a,onPointerLeave:a,onPointerCancel:a,onContextMenu:e=>e.preventDefault(),children:t})}function $e({t0:e}){let t=(0,y.useRef)(null);return(0,y.useEffect)(()=>{let n=0,r=()=>{n=requestAnimationFrame(r),t.current&&(t.current.style.left=`${Ke(e,performance.now())*100}%`)};return n=requestAnimationFrame(r),()=>cancelAnimationFrame(n)},[e]),(0,$.jsxs)(et,{"aria-hidden":!0,children:[(0,$.jsx)(`span`,{className:`sweet`}),(0,$.jsx)(`i`,{ref:t})]})}var et=t.div`
  position: absolute;
  left: 12%;
  right: 12%;
  bottom: 9%;
  height: 14px;
  background: linear-gradient(
    90deg,
    #ff6b78 0%,
    #ffd36b 28%,
    #5fd39a 46%,
    #5fd39a 54%,
    #ffd36b 72%,
    #ff6b78 100%
  );
  box-shadow:
    0 0 0 2px #0b1f3a,
    0 0 0 4px #c4ebff;
  pointer-events: none;
  i {
    position: absolute;
    top: -6px;
    width: 4px;
    height: 26px;
    margin-left: -2px;
    background: #ffffff;
    box-shadow: 0 0 0 2px #0b1f3a;
  }
`;function tt(e,t,n){let r=z(1)-z(0),i=B(0)-B(1),a=Array.from({length:10},(e,t)=>Math.round(M([-V.x+t*r,F.y0,F.z]).x)),o=Array.from({length:10},(e,t)=>Math.round(M([0,V.y1-t*i,F.z]).y)),s=(e,t,n,r)=>({x:a[e],y:o[t],w:a[n]-a[e],h:o[r]-o[t]}),c=s(0,0,9,9),l=s(2,2,7,7);if(t>=0||n>=0){e.fillStyle=`rgba(200, 240, 255, 0.06)`,e.fillRect(c.x,c.y,c.w,c.h),e.fillStyle=`rgba(235, 248, 255, 0.13)`;for(let t of a)e.fillRect(t,c.y,1,c.h);for(let t of o)e.fillRect(c.x,t,c.w,1)}if(e.fillStyle=`rgba(200, 240, 255, 0.10)`,e.fillRect(l.x,l.y,l.w,l.h),n>=0){let t=n%9,r=Math.floor(n/9),i=s(0,r,9,r+1);e.fillStyle=`rgba(255, 226, 122, 0.12)`,e.fillRect(i.x,i.y,i.w,i.h);let a=s(Math.max(0,t-1),r,Math.min(9,t+2),r+1);e.fillStyle=`rgba(255, 226, 122, 0.3)`,e.fillRect(a.x,a.y,a.w,a.h)}e.fillStyle=`rgba(235, 248, 255, 0.75)`,e.fillRect(l.x,l.y,l.w,1),e.fillRect(l.x,l.y+l.h-1,l.w,1),e.fillRect(l.x,l.y,1,l.h),e.fillRect(l.x+l.w-1,l.y,1,l.h),e.fillStyle=`rgba(235, 248, 255, 0.2)`;for(let t=3;t<7;t++)e.fillRect(a[t],l.y,1,l.h),e.fillRect(l.x,o[t],l.w,1);if(t>=0){let n=s(t%9,Math.floor(t/9),t%9+1,Math.floor(t/9)+1);e.fillStyle=`#0b1f3a`,e.fillRect(n.x-1,n.y-1,n.w+3,n.h+3),e.fillStyle=`#ffd36b`,e.fillRect(n.x,n.y,n.w+1,n.h+1),e.fillStyle=`#0b1f3a`,e.fillRect(n.x+2,n.y+2,Math.max(1,n.w-3),Math.max(1,n.h-3))}}function nt(e,t,n){let r=se(t.pitch),i=a(t.pitch),o=G(t.pitch),s=o*1e3,c=(n-t.release)/s,l=t.release+s;if(c<0)return;let u=e=>ye(r,i,Math.min(1,e)*o,o);if(c<=1||!t.outcome){if(c>1.35)return;let i=u(c),a=M(i),o=Pe(i);e.fillStyle=`rgba(30, 60, 100, 0.35)`,e.fillRect(Math.round(o.x-o.w/2),Math.round(o.y),Math.round(o.w),1);for(let t=1;t<=7;t++){let n=M(u(Math.max(0,c-t*.035)));e.fillStyle=`rgba(255, 255, 255, ${.42-t*.05})`;let r=Math.max(.8,.037*n.s*.75);e.fillRect(Math.round(n.x-r),Math.round(n.y-r),Math.round(r*2),Math.round(r*2))}Ne(e,a.x,a.y,Math.max(1.6,.037*a.s*1.15),r,(n-t.release)/[22,30,26][r]);return}let d=H(i),f=t.outcome?Je(t.outcome,t.spray):null,p=(n-l)/1e3;if(f){if(p<.12){let t=M(d);e.fillStyle=`rgba(255, 246, 208, 0.9)`;for(let n=0;n<10;n++){let r=n/10*Math.PI*2;e.fillRect(Math.round(t.x+Math.cos(r)*9),Math.round(t.y+Math.sin(r)*9),2,2)}}if(p<1.7){let t=[d[0]+f[0]*p,Math.max(0,d[1]+f[1]*p-4.9*p*p),d[2]+f[2]*p],n=M(t),r=Pe(t);e.fillStyle=`rgba(30, 60, 100, 0.3)`,e.fillRect(Math.round(r.x-r.w/2),Math.round(r.y),Math.round(r.w),1),n.z>.5&&Ne(e,n.x,n.y,.037*n.s,0,p*40)}}else if(p<.65){let t=M(d),n=.13*t.s;e.fillStyle=`#3a2210`,e.beginPath(),e.arc(t.x,t.y+1,n+1,0,Math.PI*2),e.fill(),e.fillStyle=`#8a5a32`,e.beginPath(),e.arc(t.x,t.y+1,n,0,Math.PI*2),e.fill(),e.fillStyle=`#a46a3a`,e.beginPath(),e.arc(t.x-n*.3,t.y-n*.2,n*.5,0,Math.PI*2),e.fill(),Ne(e,t.x,t.y,.037*t.s,-1);let r=n+3+Math.min(5,p*60);e.fillStyle=`rgba(255, 255, 255, 0.6)`,e.fillRect(Math.round(t.x-r-3),Math.round(t.y),3,1),e.fillRect(Math.round(t.x+r),Math.round(t.y),3,1)}}function rt({label:e,n:t,of:n,tone:r}){return(0,$.jsxs)(`span`,{className:`dots`,"data-tone":r,"aria-label":`${e} ${t}`,children:[(0,$.jsx)(`small`,{children:e}),Array.from({length:n},(e,n)=>(0,$.jsx)(`i`,{"data-on":n<t},n))]})}var it=t.div`
  position: relative;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0.5em;
  /* 240 도트 × 3배가 들어가게 (도트가 또렷한 정수 배) */
  width: min(100%, 46rem);
  .frame {
    position: relative;
  }
  .hint {
    margin: 0;
    max-width: 100%;
    padding: 0 0.4em;
    font-size: 0.78em;
    text-align: center;
    color: ${p.sub};
  }
`,at=t.div`
  position: absolute;
  left: 0.5em;
  top: 0.5em;
  display: flex;
  flex-direction: column;
  gap: 4px;
  button {
    display: flex;
    align-items: center;
    gap: 0.35em;
    min-height: 30px;
    padding: 0 0.6em;
    border: 0;
    font: inherit;
    font-size: 0.78em;
    cursor: pointer;
    color: ${p.sub};
    background: rgba(13, 26, 51, 0.85);
    ${_(p.line)}
  }
  button[aria-checked='true'] {
    color: ${p.ice};
    ${_(p.accent)}
  }
  kbd {
    padding: 0 0.3em;
    font: inherit;
    font-size: 0.85em;
    color: ${p.ink};
    background: ${p.sub};
  }
  button[aria-checked='true'] kbd {
    background: ${p.ice};
  }
  .throw {
    justify-content: center;
    color: ${p.ink};
    background: ${p.ice};
    ${_(`#ffffff`)}
  }
  /* 휴대폰: 위쪽 한 줄로 작게 (경기장을 덜 가리게) */
  ${re} {
    left: 0.3em;
    right: 0.3em;
    top: 0.3em;
    flex-direction: row;
    /* 타자 노림 칩은 왼쪽만 (오른쪽 위를 눌러도 스윙이 되게) */
    &[data-kind='intent'] {
      right: 36%;
    }
    gap: 3px;
    button {
      flex: 1;
      justify-content: center;
      min-height: 26px;
      padding: 0 0.3em;
      font-size: 0.68em;
    }
    kbd {
      display: none;
    }
  }
`,ot=t.div`
  display: flex;
  align-items: stretch;
  justify-content: space-between;
  gap: 0.8em;
  width: 100%;
  max-width: 28rem;
  padding: 0 0.3em;
  button {
    border: 0;
    font: inherit;
    color: ${p.text};
    cursor: pointer;
    touch-action: none;
    -webkit-tap-highlight-color: transparent;
    -webkit-touch-callout: none;
    user-select: none;
    background: ${p.panel};
    ${_(p.lineStrong,p.panelDeep)}
  }
  /* 화살표 십자 (위·왼쪽·오른쪽·아래) */
  .pad {
    display: grid;
    grid-template-columns: repeat(3, 48px);
    grid-template-rows: repeat(3, 44px);
    gap: 4px;
    button {
      font-size: 1.1em;
    }
    .d0-1 {
      grid-area: 1 / 2;
    }
    .d-10 {
      grid-area: 2 / 1;
    }
    .d10 {
      grid-area: 2 / 3;
    }
    .d01 {
      grid-area: 3 / 2;
    }
    button:active {
      color: ${p.ink};
      background: #ffe27a;
    }
  }
  .swing {
    flex: 1;
    min-height: 144px;
    font-size: 1.4em;
    background: #1a3a66;
    &:active:not(:disabled) {
      color: ${p.ink};
      background: ${p.ice};
      transform: translateY(3px);
    }
    &:disabled {
      opacity: 0.45;
    }
  }
`,st=t.div`
  position: absolute;
  right: 0.5em;
  /* 위쪽 구종·노림 단추 아래 */
  top: 3.4em;
  display: grid;
  grid-template-columns: auto auto;
  align-items: baseline;
  column-gap: 0.2em;
  padding: 0.25em 0.6em 0.3em;
  color: ${p.text};
  background: rgba(8, 19, 41, 0.86);
  ${_(`#ffe27a`)}
  pointer-events: none;
  animation: tagIn 3.2s steps(8) forwards;
  b {
    font-size: 1.5em;
    font-weight: 400;
    line-height: 1;
    color: #ffe27a;
  }
  small {
    font-size: 0.7em;
    color: ${p.sub};
  }
  span {
    grid-column: 1 / -1;
    font-size: 0.72em;
    color: ${p.sub};
  }
  @keyframes tagIn {
    0% {
      opacity: 0;
      transform: translateY(-4px);
    }
    8%,
    85% {
      opacity: 1;
      transform: none;
    }
    100% {
      opacity: 0;
    }
  }
  @media (prefers-reduced-motion: reduce) {
    animation: none;
  }
`,ct=t.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  width: 100%;
  padding: 0 0.3em;
  font-size: 0.8em;
  color: ${p.sub};
  .left {
    font-variant-numeric: tabular-nums;
    color: ${p.ice};
  }
  .last {
    color: #ffe27a;
  }
  .left[data-hurry='true'] {
    color: ${p.red};
    animation: hurry 0.5s steps(2) infinite;
  }
  @keyframes hurry {
    50% {
      opacity: 0.35;
    }
  }
  b {
    font-weight: 400;
    color: ${p.text};
  }
  @media (prefers-reduced-motion: reduce) {
    .left[data-hurry='true'] {
      animation: none;
    }
  }
`,lt=t.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.6em;
  width: 100%;
  padding: 0.35em 0.7em;
  font-size: 0.85em;
  background: ${p.panel};
  ${_(p.line)}
  .inn {
    color: ${p.ice};
    small {
      color: ${p.sub};
    }
  }
  .score {
    display: flex;
    gap: 0.8em;
    span[data-me='true'] {
      color: ${p.ice};
    }
    b {
      font-size: 1.25em;
    }
  }
  .count {
    display: flex;
    flex-direction: column;
    gap: 2px;
  }
  .dots {
    display: flex;
    align-items: center;
    gap: 3px;
    small {
      width: 1em;
      font-size: 0.75em;
      color: ${p.sub};
    }
    i {
      width: 7px;
      height: 7px;
      background: ${p.panelDeep};
      ${_(p.line)}
    }
  }
  .dots[data-tone='ball'] i[data-on='true'] {
    background: #5fd39a;
  }
  .dots[data-tone='strike'] i[data-on='true'] {
    background: #ffd36b;
  }
  .dots[data-tone='out'] i[data-on='true'] {
    background: #ff6b7a;
  }
  /* 주자: 다이아몬드 (2루 위, 3루 왼쪽, 1루 오른쪽) */
  .bases {
    position: relative;
    width: 34px;
    height: 26px;
    i {
      position: absolute;
      width: 9px;
      height: 9px;
      transform: rotate(45deg);
      background: ${p.panelDeep};
      ${_(p.line)}
    }
    i[data-on='true'] {
      background: #ffd36b;
    }
    .b2 {
      left: 12px;
      top: 1px;
    }
    .b3 {
      left: 2px;
      top: 12px;
    }
    .b1 {
      left: 22px;
      top: 12px;
    }
  }
`;export{Ze as default};