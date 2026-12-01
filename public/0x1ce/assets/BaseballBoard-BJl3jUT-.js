import{r as e}from"./rolldown-runtime-BLXQ4ufn.js";import{i as t,s as n,t as r}from"./vendor-CM7FbQQI.js";import{G as i,I as a,W as o,ft as s,gt as c,ht as l,it as u,lt as d,mt as f,nt as p,pt as m,rt as h,tt as g,ut as _,z as ee}from"./store-DYWm7h47.js";import{j as te}from"./index-BUW3WGI3.js";import{s as ne,t as re}from"./boardKit-C1_Wx7RL.js";var v=e(n(),1),y=(e,t)=>[e[0]+t[0],e[1]+t[1],e[2]+t[2]],b=(e,t)=>[e[0]-t[0],e[1]-t[1],e[2]-t[2]],x=(e,t)=>[e[0]*t,e[1]*t,e[2]*t],S=(e,t)=>e[0]*t[0]+e[1]*t[1]+e[2]*t[2],C=e=>Math.sqrt(S(e,e)),w=e=>x(e,1/C(e)),T=(e,t)=>[e[1]*t[2]-e[2]*t[1],e[2]*t[0]-e[0]*t[2],e[0]*t[1]-e[1]*t[0]],E=(e,t,n)=>y(e,x(b(t,e),n)),D=[.08,1.95,-6.6],ie=[0,.55,14],O=560,k=120,A=64.8,j=w(b(ie,D)),M=w(T([0,1,0],j)),N=T(j,M);function P(e){let t=b(e,D),n=S(t,j);return{x:k+O*S(t,M)/n,y:A-O*S(t,N)/n,z:n,s:O/n}}function F(e,t){return w(y(y(j,x(M,(e-k)/O)),x(N,(A-t)/O)))}function I(e,t,n){let r=F(e,t),i=(n-D[2])/r[2];return{x:D[0]+r[0]*i,y:D[1]+r[1]*i}}var L={x:.216,y0:.46,y1:1.07,z:-.1},ae=18.008000000000003,oe=17.548000000000002,R=e=>L.y1-(e+.5)*(L.y1-L.y0)/3,se=R,z=.17,B=.2,V=.16;function H(e){let t=Math.floor(e/5),n=e%5;return[n===0?-L.x-z:n===4?L.x+z:-L.x+(n-.5)*2*L.x/3,t===0?L.y1+B:t===4?L.y0-V:R(t-1),L.z]}function ce(e,t){let n=I(e,t,L.z),r=L.y1-L.y0;if(Math.abs(n.x)>L.x+z*2||n.y>L.y1+B*2||n.y<Math.max(.03,L.y0-V*2))return null;let i=n.x<-L.x?0:n.x>L.x?4:1+Math.min(2,Math.floor((n.x+L.x)/(2*L.x)*3));return(n.y>L.y1?0:n.y<L.y0?4:1+Math.min(2,Math.floor((L.y1-n.y)/r*3)))*5+i}var U={x:L.x+z*2,y0:L.y0-V*2,y1:L.y1+B*2};function le(e,t){let n=I(e,t,L.z).y;return n>R(0)-.1?0:n>R(1)-.1?1:2}var W=[.41,.6,.5],G=[[0,-3.2,0],[1.2,-19,0],[16,-12,0]],K=null,ue=()=>K??=xe(be).haR;function de(e,t,n){let r=W[e],i=G[e],a=H(t),o=ue();return y(y(o,x(x(b(b(a,o),x(i,.5*r*r)),1/r),n)),x(i,.5*n*n))}var q=new Map;function J(e){return()=>(e=e*16807%0x7fffffff)/0x7fffffff}function Y(e){let t=parseInt(e.slice(1),16);return[t>>16&255,t>>8&255,t&255]}function fe(){let e=q.get(`stadium`);if(e)return e.c;let t=document.createElement(`canvas`);t.width=240,t.height=180;let n=t.getContext(`2d`),r=n.createImageData(240,180),i=J(9),a=(e,t,n)=>{let i=(t*240+e)*4;r.data[i]=n[0],r.data[i+1]=n[1],r.data[i+2]=n[2],r.data[i+3]=255},o=[0,0,oe];for(let e=0;e<180;e++)for(let t=0;t<240;t++){let n=F(t+.5,e+.5),r;if(n[1]<-5e-4){let e=-D[1]/n[1],[t,,a]=y(D,x(n,e)),s=Math.hypot(t-o[0],a-o[2]),c=Math.hypot(t,a),l=Math.abs(t)>a+.3;if(c>98)r=Y(`#173e68`);else if(Math.abs(Math.abs(t)-a)<.06+e*.0016&&a>0)r=Y(`#ffffff`);else if(s<2.745)r=Y(Math.abs(t)<.305&&a>ae&&a<18.160000000000004?`#ffffff`:s<1.6?`#bcd2ea`:`#a9c3de`);else{let n=Math.abs(t)+Math.abs(a-19.4)<19.4,o=Math.hypot(t-19.4,a-19.4)<2.2||Math.hypot(t+19.4,a-19.4)<2.2||Math.hypot(t,a-38.8)<2.2,u=!l&&(c<4||o||s<29&&!(n&&Math.abs(t)+Math.abs(a-19.4)<17.2));if(Math.max(Math.abs(t-19.4),Math.abs(a-19.4))<.25||Math.max(Math.abs(t+19.4),Math.abs(a-19.4))<.25||Math.max(Math.abs(t),Math.abs(a-38.8))<.25)r=Y(`#ffffff`);else if(u&&!l){let e=i()<.07?-14:0;r=y(Y(`#a8c2de`),[e,e,e])}else{let n=(Math.floor(a/5)+Math.floor((t+100)/5))%2?Y(`#bfe6f8`):Y(`#d2f0fd`),i=Math.min(1,e/140);r=E(n,Y(`#a8d0ea`),i*.5).map(Math.round),l&&(r=E(r,Y(`#b0d6ee`),.4).map(Math.round))}}let u=Math.abs(t);a<=0&&a>=-.432&&u<=.216&&(a>=-.216||u<=a+.432)&&(r=Y(`#ffffff`));let d=.368;u>=d&&u<=1.588&&Math.abs(a+.216)<=.915&&(u-d<.05||1.588-u<.05||.915-Math.abs(a+.216)<.05)&&(r=Y(`#f4fbff`))}else{let e=Math.atan2(n[1],Math.hypot(n[0],n[2])),a=Math.atan2(3.2-D[1],98),o=Math.atan2(5.2,118);if(e<a){let n=(e-Math.atan2(-D[1],98))/(a-Math.atan2(-D[1],98));r=Y(n>.84?`#9fd4f2`:n>.5?[`#2f6fb0`,`#3a5ab0`,`#2a7a90`,`#5a4a9a`][Math.floor(t/30)%4]:`#1d4a7c`),n>.58&&n<.76&&t%30>6&&t%30<18&&(r=Y(`#d8ecfb`))}else if(e<o){let n=(e-a)/(o-a),s=Math.floor(n*7),c=n*7%1>.82,l=[`#9fc0e0`,`#c88a9a`,`#c8b070`,`#7aa8d0`,`#9a90d0`,`#6aa890`];r=Y(c?`#21385f`:s%2?`#102240`:`#132849`),!c&&(t+s*2)%3==0&&i()<.7&&(r=Y(i()<.35?`#d8b49a`:l[Math.floor(i()*l.length)]))}else{let t=Math.min(1,(e-o)/.25);r=E(Y(`#16305a`),Y(`#050b1e`),t).map(Math.round),i()<.006&&(r=Y(`#e8f4ff`))}}a(t,e,r)}n.putImageData(r,0,0);for(let e of[22,218]){for(let t=0;t<30;t++)n.fillStyle=`rgba(255, 244, 200, ${.08-t*.0025})`,n.fillRect(e-6-t,9+t,13+t*2,1);n.fillStyle=`#22365a`,n.fillRect(e-1,8,2,18),n.fillStyle=`#1a2a48`,n.fillRect(e-8,1,17,8),n.fillStyle=`#fff6d0`;for(let t=0;t<4;t++)for(let r=0;r<2;r++)n.fillRect(e-7+t*4,2+r*3,3,2)}return q.set(`stadium`,{c:t,x:0,y:0}),t}var pe={uni:[`#6a84a2`,`#9cb4cc`,`#c8dae9`,`#e6f0f8`,`#ffffff`],uniD:[`#56708e`,`#8aa2bc`,`#b4c8dc`,`#d6e4f0`,`#eef5fb`],cap:[`#0e2650`,`#183e78`,`#24569e`,`#3470c4`,`#5a94e0`],logo:[`#0e2650`,`#183e78`,`#24569e`,`#3470c4`,`#5a94e0`],sleeve:[`#0e2650`,`#183e78`,`#24569e`,`#3470c4`,`#4a84d8`],skin:[`#94583e`,`#c4805e`,`#e2a684`,`#f6c8a8`,`#ffe2cc`],eye:[`#0a1426`,`#0a1426`,`#14213a`,`#14213a`,`#22304e`],glove:[`#3e2210`,`#64381a`,`#8a5428`,`#ac713a`,`#c98e52`],gloveIn:[`#5a3418`,`#7e4c24`,`#a06432`,`#bc7e42`,`#d49a5a`],belt:[`#0c1628`,`#152440`,`#1f3456`,`#2c4670`,`#3a5684`],sock:[`#0e2650`,`#183e78`,`#24569e`,`#3470c4`,`#4a84d8`],shoe:[`#080f1e`,`#111c32`,`#1c2a46`,`#2a3c5e`,`#3a5078`],wood:[`#5e3618`,`#8e5a30`,`#b8824e`,`#d8a670`,`#f0c890`],grip:[`#0c1628`,`#18263e`,`#26385a`,`#34497a`,`#46609a`],batGlove:[`#7a1a2a`,`#a82a3e`,`#d03e54`,`#ee5e72`,`#ff8a9a`],jersey:[`#56708e`,`#8aa2bc`,`#b4c8dc`,`#d6e4f0`,`#eef5fb`]},me=`#081428`,he=w([-.55,.75,-.4]);function X(e,t){let n=1e9,r=`uni`;for(let i of e){let e;if(i.k===`s`)e=C(b(t,i.c))-i.r;else{let n=b(i.b,i.a),r=Math.max(0,Math.min(1,S(b(t,i.a),n)/S(n,n)));e=C(b(t,y(i.a,x(n,r))))-(i.ra+(i.rb-i.ra)*r)}e<n&&(n=e,r=i.m)}return[n,r]}function ge(e,t){let n=q.get(t);if(n)return n;let r=240,i=180,a=0,o=0,s=1e9,c=0;for(let t of e){let e=t.k===`s`?[[t.c,t.r]]:[[t.a,t.ra],[t.b,t.rb]];for(let[t,n]of e){let e=P(t),l=n*e.s+2;r=Math.min(r,e.x-l),a=Math.max(a,e.x+l),i=Math.min(i,e.y-l),o=Math.max(o,e.y+l),s=Math.min(s,C(b(t,D))-n-.05),c=Math.max(c,C(b(t,D))+n+.05)}}r=Math.floor(Math.max(-40,r)),i=Math.floor(Math.max(-40,i)),a=Math.ceil(Math.min(280,a)),o=Math.ceil(Math.min(220,o));let l=Math.max(1,a-r+2),u=Math.max(1,o-i+2),d=Array(l*u).fill(null),f=Array(l*u).fill(0);for(let t=0;t<u;t++)for(let n=0;n<l;n++){let a=F(r+n+.5-1,i+t+.5-1),o=s;for(let r=0;r<64&&o<c;r++){let r=y(D,x(a,o)),[i,s]=X(e,r);if(i<.002){let i=.004,o=w([X(e,y(r,[i,0,0]))[0]-X(e,y(r,[-.004,0,0]))[0],X(e,y(r,[0,i,0]))[0]-X(e,y(r,[0,-.004,0]))[0],X(e,y(r,[0,0,i]))[0]-X(e,y(r,[0,0,-.004]))[0]]),c=Math.max(0,S(o,he)),u=Math.max(0,1-Math.abs(S(o,a))),p=.22+.78*c-u*.12,m=Math.max(0,Math.min(.999,p))*5,h=m%1,g=h>.35&&h<.65?(n+t)%2?.5:-.5:0,_=Math.min(4,Math.max(0,Math.floor(m+g)));d[t*l+n]=s,f[t*l+n]=_;break}o+=Math.max(i*.85,.0015)}}let p=document.createElement(`canvas`);p.width=l,p.height=u;let m=p.getContext(`2d`);for(let e=0;e<u;e++)for(let t=0;t<l;t++){let n=d[e*l+t];n?(m.fillStyle=pe[n][f[e*l+t]],m.fillRect(t,e,1,1)):(t>0&&d[e*l+t-1]||t<l-1&&d[e*l+t+1]||e>0&&d[(e-1)*l+t]||e<u-1&&d[(e+1)*l+t])&&(m.fillStyle=me,m.fillRect(t,e,1,1))}let h={c:p,x:r-1,y:i-1};return q.set(t,h),h}var _e=[0,.254,18.088],ve=1.9,ye=[[0,{head:[0,1.74,0],neck:[0,1.56,0],pelvis:[0,1,0],shR:[-.2,1.48,0],elR:[-.16,1.24,-.12],haR:[0,1.22,-.2],shL:[.2,1.48,0],elL:[.18,1.24,-.12],haL:[.04,1.24,-.22],hipR:[-.11,.98,0],knR:[-.14,.52,-.02],ftR:[-.16,.06,0],hipL:[.11,.98,0],knL:[.14,.52,-.02],ftL:[.16,.06,0]}],[.2,{head:[0,1.75,.02],neck:[0,1.57,.02],pelvis:[0,1,.02],shR:[-.2,1.5,.02],elR:[-.26,1.76,0],haR:[-.06,2,-.04],shL:[.2,1.5,.02],elL:[.26,1.76,0],haL:[.06,2,-.04],hipR:[-.11,.98,.02],knR:[-.14,.52,0],ftR:[-.16,.06,.02],hipL:[.11,.98,.02],knL:[.14,.53,-.02],ftL:[.16,.07,0]}],[.44,{head:[-.05,1.77,.06],neck:[-.04,1.58,.06],pelvis:[-.04,1.03,.06],shR:[-.22,1.49,.08],elR:[-.28,1.3,-.08],haR:[-.06,1.38,-.18],shL:[.16,1.5,0],elL:[.26,1.3,-.1],haL:[.04,1.38,-.2],hipR:[-.14,1,.06],knR:[-.17,.53,.05],ftR:[-.18,.06,.06],hipL:[.08,1.02,0],knL:[.16,1.32,-.3],ftL:[.2,.9,-.36]}],[.54,{head:[-.05,1.74,0],neck:[-.04,1.56,.02],pelvis:[-.03,1,.02],shR:[-.24,1.48,.08],elR:[-.5,1.5,.2],haR:[-.66,1.76,.34],shL:[.16,1.5,-.04],elL:[.32,1.42,-.22],haL:[.42,1.34,-.34],hipR:[-.14,1,.05],knR:[-.17,.53,.04],ftR:[-.18,.06,.05],hipL:[.08,1,-.04],knL:[.2,1.06,-.4],ftL:[.2,.62,-.52]}],[.66,{head:[-.06,1.62,-.35],neck:[-.05,1.45,-.3],pelvis:[-.02,.92,-.1],shR:[-.25,1.42,-.2],elR:[-.42,1.74,-.12],haR:[-.36,2.02,-.32],shL:[.16,1.4,-.38],elL:[.34,1.24,-.5],haL:[.26,1.08,-.42],hipR:[-.13,.92,-.05],knR:[-.2,.48,.12],ftR:[-.22,.08,.32],hipL:[.1,.92,-.18],knL:[.18,.52,-.62],ftL:[.2,.06,-.9]}],[.78,{head:[-.02,1.5,-.55],neck:[-.02,1.34,-.48],pelvis:[0,.88,-.24],shR:[-.22,1.32,-.42],elR:[-.42,1.44,-.62],haR:[-.4,1.6,-.82],shL:[.18,1.3,-.5],elL:[.36,1.08,-.44],haL:[.3,.94,-.3],hipR:[-.12,.9,-.15],knR:[-.2,.5,.14],ftR:[-.22,.12,.38],hipL:[.1,.88,-.34],knL:[.16,.48,-.72],ftL:[.2,.06,-.92]}],[1,{head:[.08,1.36,-.62],neck:[.06,1.22,-.56],pelvis:[.04,.84,-.36],shR:[-.14,1.2,-.56],elR:[.06,.98,-.78],haR:[.3,.84,-.66],shL:[.24,1.2,-.52],elL:[.4,1,-.34],haL:[.32,.92,-.18],hipR:[-.1,.86,-.3],knR:[-.1,.62,-.06],ftR:[-.12,.36,.22],hipL:[.12,.84,-.42],knL:[.16,.46,-.74],ftL:[.2,.06,-.92]}]],be=.78;function xe(e){let t=0;for(;t<ye.length-2&&e>ye[t+1][0];)t++;let[n,r]=ye[t],[i,a]=ye[t+1],o=Math.max(0,Math.min(1,(e-n)/(i-n))),s=o*o*(3-2*o),c={};for(let e of Object.keys(r)){let t=E(r[e],a[e],s);t[2]<0&&(t[2]*=ve),c[e]=y(_e,t)}return c}function Se(e){let t=Math.round(Math.max(0,Math.min(1,e))*32),n=xe(t/32),r=(e,t,n,r,i)=>({k:`c`,a:e,b:t,ra:n,rb:r,m:i}),i=(e,t,n)=>({k:`s`,c:e,r:t,m:n}),a=w(b(n.neck,n.pelvis)),o=w(b(n.shL,n.shR)),s=w(T(a,o)),c=y(E(n.pelvis,n.neck,.72),x(s,.02)),l=y(n.head,y(x(a,.045),x(s,-.01))),u=y(n.head,y(x(a,.04),x(s,.1))),d=e=>y(n.head,y(y(x(o,e*.046),x(a,-.01)),x(s,.112)));return ge([r(n.hipR,n.knR,.1,.085,`uniD`),r(n.knR,E(n.knR,n.ftR,.45),.085,.07,`uniD`),r(E(n.knR,n.ftR,.45),n.ftR,.062,.05,`sock`),r(y(n.ftR,[0,-.03,.04]),y(n.ftR,[0,-.03,-.13]),.048,.054,`shoe`),r(n.hipL,n.knL,.1,.085,`uni`),r(n.knL,E(n.knL,n.ftL,.45),.085,.07,`uni`),r(E(n.knL,n.ftL,.45),n.ftL,.062,.05,`sock`),r(y(n.ftL,[0,-.03,.04]),y(n.ftL,[0,-.03,-.13]),.048,.054,`shoe`),i(n.pelvis,.16,`uniD`),r(n.pelvis,c,.17,.22,`uni`),r(c,n.neck,.22,.13,`uni`),r(y(n.pelvis,x(o,-.13)),y(n.pelvis,x(o,.13)),.11,.11,`belt`),i(y(c,y(x(s,.17),x(o,.07))),.035,`logo`),i(n.shR,.09,`uni`),i(n.shL,.09,`uni`),r(n.shR,n.elR,.07,.058,`uni`),r(n.elR,n.haR,.048,.038,`sleeve`),i(n.haR,.048,`skin`),r(n.shL,n.elL,.07,.058,`uni`),r(n.elL,n.haL,.048,.038,`sleeve`),i(n.haL,.1,`glove`),i(y(n.haL,x(s,.06)),.06,`gloveIn`),r(n.neck,n.head,.055,.055,`skin`),i(n.head,.125,`skin`),i(d(-1),.016,`eye`),i(d(1),.016,`eye`),i(l,.13,`cap`),r(y(u,x(o,-.075)),y(u,x(o,.075)),.03,.03,`cap`)],`pitcher${t}`)}function Ce(e,t){let n=t<0?-1:Math.round(Math.min(1,t)*20),r=n<0?-1:n/20,i=R(e),a=r<0?0:r<.5?2*r*r:1-(-2*r+2)**2/2,o=E([-.62,i+.34,.22],[-.4,i+.02,.06],a),s=w([.1,.82,.52]),c=w([1,.02,.06]),l=w([.1,.42,-.9]),u=r<0?s:w(r<.55?E(s,c,r/.55):E(c,l,(r-.55)/.45)),d=y(o,x(u,-.06)),f=y(o,x(u,.78)),p=y(o,x(u,.36));return ge([{k:`c`,a:d,b:y(o,x(u,.16)),ra:.013,rb:.013,m:`grip`},{k:`c`,a:y(o,x(u,.16)),b:p,ra:.013,rb:.024,m:`wood`},{k:`c`,a:p,b:y(o,x(u,.72)),ra:.024,rb:.033,m:`wood`},{k:`c`,a:y(o,x(u,.72)),b:f,ra:.033,rb:.03,m:`wood`},{k:`s`,c:d,r:.021,m:`grip`},{k:`s`,c:o,r:.05,m:`batGlove`},{k:`s`,c:y(o,x(u,.08)),r:.05,m:`batGlove`}],`bat${e}:${n}`)}function we(e){let t=[];for(let e=0;e<=32;e++)t.push(()=>Se(e/32));for(let e=0;e<3;e++){t.push(()=>Ce(e,-1));for(let n=0;n<=20;n++)t.push(()=>Ce(e,n/20))}let n=!0,r=()=>{if(!n)return;let i=performance.now();for(;t.length&&performance.now()-i<12;)t.shift()();t.length?setTimeout(r,16):e?.()};return setTimeout(r,30),()=>{n=!1}}function Te(e,t,n,r,i=-1,a=0){let o=Math.max(.8,r),s=Math.floor(t-o-1),c=Math.floor(n-o-1),l=Math.ceil(o*2+3);for(let r=0;r<l;r++)for(let u=0;u<l;u++){let l=s+u+.5-t,d=c+r+.5-n,f=l*l+d*d;if(f>(o+.9)*(o+.9))continue;if(f>o*o){e.fillStyle=me,e.fillRect(s+u,c+r,1,1);continue}let p=Math.sqrt(Math.max(0,1-f/(o*o))),m=l/o,h=d/o,g=Math.max(0,-m*.55-h*.6+p*.58),_=g>.75?`#ffffff`:g>.45?`#e8f2fa`:g>.2?`#c4d6e8`:`#93aac4`;if(o>2.4&&i>=0){let e;e=i===2?Math.atan2(h,p)+a:Math.atan2(m,p)*0+Math.atan2(h*(i===0?-1:1),p)+a;let t=m;Math.abs(Math.sin(e*2)*.55-t)<.12&&p>.2&&(_=(u+r)%2?`#e04050`:`#b02a3c`)}e.fillStyle=_,e.fillRect(s+u,c+r,1,1)}}function Ee(e){let t=P([e[0],0,e[2]]);return{x:t.x,y:t.y,w:Math.max(2,.08*t.s)}}var Z=r(),Q=W.map(e=>e*1e3),$=1700;function De(e){return e<.45?e/.45*.44:e<.68?.44+(e-.45)/.23*.04:.48+(e-.68)/.32*(be-.48)}var Oe=90,ke=260,Ae=[`Fastball`,`Curve`,`Slider`],je=e=>[e%5,Math.floor(e/5)],Me=(e,t)=>e<0||e>4||t<0||t>4?null:t*5+e,Ne=e=>{switch(e){case`ball`:return[i(`볼`,`Ball`),!1];case`strike`:return[i(`스트라이크!`,`Strike!`),!1];case`whiff`:return[i(`헛스윙!`,`Swing and miss!`),!1];case`foul`:return[i(`파울`,`Foul`),!1];case`out`:return[i(`아웃`,`Out`),!1];case`single`:return[i(`안타!`,`Single!`),!1];case`double`:return[i(`2루타!`,`Double!`),!0];case`triple`:return[i(`3루타!`,`Triple!`),!0];case`homer`:return[i(`홈런!!`,`Home run!!`),!0];case`walk`:return[i(`볼넷`,`Walk`),!1];case`strikeout`:return[i(`삼진!`,`Strikeout!`),!0]}};function Pe(e){switch(e){case`homer`:return[-5,17,36];case`triple`:return[11,9,30];case`double`:return[-10,8,27];case`single`:return[4,4,22];case`foul`:return[-22,9,6];case`out`:return[2,21,12];default:return null}}var Fe=()=>typeof matchMedia<`u`&&matchMedia(`(pointer: coarse)`).matches;function Ie({game:e,playable:t,me:n,onMove:r}){let a=(0,v.useRef)(null),o=(0,v.useRef)(null),c=ne(240,180,a),[ee,y,b]=te(),x=t&&e.result===null&&f(e)===n,S=x&&e.pending===null,C=x&&e.pending!==null,[w,T]=(0,v.useState)(0),[E,D]=(0,v.useState)(12),[ie,O]=(0,v.useState)(1),[k]=(0,v.useState)(Fe),A=(0,v.useRef)(null),j=(0,v.useRef)({pickZone:-1,aim:1,bat:!1});j.current={pickZone:S?E:-1,aim:ie,bat:C};let M=(0,v.useRef)(r);M.current=r;let N=e.last,P=e.moves.length,F=(0,v.useRef)({last:N,len:P}),I=(0,v.useRef)(void 0);(0,v.useEffect)(()=>()=>clearTimeout(I.current),[]),(0,v.useEffect)(()=>{let e=F.current;if(F.current={last:N,len:P},P<e.len){A.current=null,clearTimeout(I.current),b();return}if(!N||N===e.last||P===e.len)return;if(N.pitch===99){A.current=null,clearTimeout(I.current),y(N.outcome===`walk`?i(`시간 초과 · 볼넷`,`Pitch clock · Walk`):i(`시간 초과 · 볼`,`Pitch clock · Ball`),!1);return}let t=A.current,n=performance.now(),r=t&&t.live&&t.pitch===N.pitch?t.release:n+700,a=Q[l(N.pitch)];A.current={pitch:N.pitch,release:r,live:!1,outcome:N.outcome,swing:N.swing===0?void 0:{at:r+a+d(m(N.swing)),aim:h(N.swing)}};let[o,s]=Ne(N.outcome);clearTimeout(I.current),I.current=setTimeout(()=>y(N.scored>0?`${o} ${i(`+${N.scored}점`,`+${N.scored}`)}`:o,s||N.scored>0),Math.max(0,r+a+120-n))},[N,P,y,b]);let L=e.result===null&&e.pending===null,[ae,oe]=(0,v.useState)({len:P,start:Date.now()});ae.len!==P&&oe({len:P,start:Date.now()});let[R,se]=(0,v.useState)(()=>Date.now());(0,v.useEffect)(()=>{if(!L)return;let e=setInterval(()=>se(Date.now()),250);return()=>clearInterval(e)},[L]);let z=ae.len===P?Math.max(0,g-Math.max(0,R-ae.start)):g,B=(0,v.useRef)(-1);(0,v.useEffect)(()=>{!S||z>0||B.current===P||(B.current=P,M.current(99))},[S,z,P]),(0,v.useEffect)(()=>{if(C||e.pending===null)return;let t=A.current;if(t&&t.live&&t.pitch===e.pending)return;let n=performance.now(),r=t&&!t.live?t.release+Q[l(t.pitch)]+900:0;A.current={pitch:e.pending,release:Math.max(n+$,r+$*.6),live:!0}},[C,e.pending,P]),(0,v.useEffect)(()=>{if(!C||e.pending===null)return;let t=performance.now(),n=A.current,r=n&&!n.live?n.release+Q[l(n.pitch)]+900:0,i={pitch:e.pending,release:Math.max(t+$,r+$*.6),live:!0};A.current=i;let a=setTimeout(()=>{A.current===i&&!i.swing&&M.current(0)},i.release-t+Q[l(i.pitch)]+180+40);return()=>clearTimeout(a)},[C,e.pending,P,N]);let V=(0,v.useMemo)(()=>fe(),[]);(0,v.useEffect)(()=>we(),[]),(0,v.useEffect)(()=>{let e=o.current;if(!e)return;let t=e.getContext(`2d`);t.imageSmoothingEnabled=!1;let n=0,r=e=>{n=requestAnimationFrame(r),t.drawImage(V,0,0);let i=A.current,{pickZone:a,aim:o,bat:s}=j.current,c=0;if(i){let t=i.release-e;t>0&&t<$?c=De(1-t/$):t<=0&&(c=Math.min(1,be+-t/350*(1-be))),t<-1600&&(c=0)}let l=Se(c);t.drawImage(l.c,l.x,l.y),Le(t,a,s?o:-1),i&&Re(t,i,e);let u=i?.swing,d=u?(e-u.at+Oe)/ke:-1,f=u&&d>=0&&d<=1.8?Ce(u.aim,Math.min(1,d)):s||i&&!i.outcome?Ce(o,-1):null;f&&t.drawImage(f.c,f.x,f.y)};return n=requestAnimationFrame(r),()=>cancelAnimationFrame(n)},[V]);let H=(e=ie)=>{let t=A.current;if(!C||!t||!t.live||t.swing)return;let n=performance.now();if(n<t.release||n-(t.release+Q[l(t.pitch)])>180)return;t.swing={at:n,aim:e},O(e);let i=n-(t.release+Q[l(t.pitch)]),a=Math.max(0,Math.min(18,Math.round(i/20)+9));r(s(e,a))},U=()=>{S&&r(_(w,E))},W=e=>{let t=o.current.getBoundingClientRect();return{x:(e.clientX-t.left)/t.width*240,y:(e.clientY-t.top)/t.height*180}},G=e=>Math.max(0,Math.min(2,le(120,e))),K=(0,v.useRef)(null),ue=e=>{if(e.button!==0)return;let t=W(e);if(S){let e=ce(t.x,t.y);if(e===null)return;e===E?U():D(e)}else if(C){if(e.pointerType!==`mouse`&&t.x<96){K.current=e.pointerId,O(G(t.y));try{e.currentTarget.setPointerCapture?.(e.pointerId)}catch{}}else H(e.pointerType===`mouse`?G(t.y):ie)}},de=e=>{C&&(e.pointerType===`mouse`||K.current===e.pointerId)&&O(G(W(e).y))},q=e=>{K.current===e.pointerId&&(K.current=null)};(0,v.useEffect)(()=>{if(!S&&!C)return;let e=e=>{if(e.target?.closest?.(`input, textarea, select, button, a, [contenteditable]`)||document.querySelector(`[role="dialog"], [role="alertdialog"]`))return;let t=e.key;if(S){if(t===`1`||t===`2`||t===`3`)T(Number(t)-1);else if(t.startsWith(`Arrow`)){let e={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}[t];if(!e)return;let[n,r]=je(E),i=Me(n+e[0],r+e[1]);i!==null&&D(i)}else if(t===` `||t===`Enter`)U();else return}else if(t===`ArrowUp`||t===`w`||t===`W`)O(e=>Math.max(0,e-1));else if(t===`ArrowDown`||t===`s`||t===`S`)O(e=>Math.min(2,e+1));else if(t===` `||t===`Enter`)H();else return;e.preventDefault()};return addEventListener(`keydown`,e),()=>removeEventListener(`keydown`,e)});let J=e=>e===1?i(`원정`,`Away`):i(`홈`,`Home`),Y=S?k?i(`코스를 눌러 고르고, 한 번 더 누르면 던져요`,`Tap a spot, tap again to pitch`):i(`코스: 클릭·방향키 · 구종: 1·2·3 · 던지기: 한 번 더 클릭·Space`,`Spot: click/arrows · Pitch: 1·2·3 · Throw: click again/Space`):C?k?i(`왼쪽 끌기: 배트 높이 · 오른쪽 누르기: 스윙`,`Drag left: bat height · Tap right: swing`):i(`배트 높이: ↑↓·마우스 · 스윙: Space·클릭`,`Bat height: ↑↓/mouse · Swing: Space/click`):e.result===null?e.pending===null?i(`투수가 공을 고르는 중…`,`Pitcher is choosing…`):i(`타자가 치는 중…`,`Batter is up…`):``;return(0,Z.jsxs)(Be,{children:[(0,Z.jsxs)(Ue,{"aria-label":i(`점수판`,`Scoreboard`),children:[(0,Z.jsxs)(`div`,{className:`inn`,children:[i(`${e.inning+1}회 ${e.half===0?`초`:`말`}`,`${e.half===0?`Top`:`Bot`} ${e.inning+1}`),(0,Z.jsx)(`small`,{children:e.result===null?u(e)===n?i(` · 내 공격`,` · You bat`):i(` · 내 수비`,` · You pitch`):``})]}),(0,Z.jsxs)(`div`,{className:`score`,children:[(0,Z.jsxs)(`span`,{"data-me":n===1,children:[J(1),` `,(0,Z.jsx)(`b`,{children:e.runs[1]})]}),(0,Z.jsxs)(`span`,{"data-me":n===0,children:[J(0),` `,(0,Z.jsx)(`b`,{children:e.runs[0]})]})]}),(0,Z.jsxs)(`div`,{className:`count`,children:[(0,Z.jsx)(ze,{label:`B`,n:e.balls,of:3,tone:`ball`}),(0,Z.jsx)(ze,{label:`S`,n:e.strikes,of:2,tone:`strike`}),(0,Z.jsx)(ze,{label:`O`,n:e.outs,of:2,tone:`out`})]}),(0,Z.jsxs)(`div`,{className:`bases`,"aria-label":i(`주자`,`Runners`),children:[(0,Z.jsx)(`i`,{"data-on":e.bases[1],className:`b2`}),(0,Z.jsx)(`i`,{"data-on":e.bases[2],className:`b3`}),(0,Z.jsx)(`i`,{"data-on":e.bases[0],className:`b1`})]})]}),(0,Z.jsxs)(He,{"aria-live":`off`,children:[L?(0,Z.jsxs)(`span`,{className:`left`,"data-hurry":z<=1e4,"aria-label":i(`피치 클락 ${Math.ceil(z/1e3)}초`,`Pitch clock ${Math.ceil(z/1e3)}s`),children:[`⏱ `,Math.floor(Math.ceil(z/1e3)/60),`:`,String(Math.ceil(z/1e3)%60).padStart(2,`0`)]}):(0,Z.jsx)(`span`,{}),(0,Z.jsxs)(`span`,{className:`pc`,children:[i(`투구 수`,`Pitches`),` · `,J(0),` `,(0,Z.jsx)(`b`,{children:e.pitches[0]}),` ·`,` `,J(1),` `,(0,Z.jsx)(`b`,{children:e.pitches[1]})]})]}),(0,Z.jsx)(re,{ref:a,children:(0,Z.jsxs)(`div`,{className:`frame`,style:{width:240*c,height:180*c},children:[(0,Z.jsx)(`canvas`,{ref:o,width:240,height:180,style:{width:240*c,height:180*c,cursor:S||C?`crosshair`:`default`,touchAction:`none`},role:`img`,"aria-label":i(`야구장 (포수 뒤에서 본 모습)`,`Ballpark (catcher view)`),onPointerDown:ue,onPointerMove:de,onPointerUp:q,onPointerCancel:q}),S&&(0,Z.jsxs)(Ve,{role:`radiogroup`,"aria-label":i(`구종`,`Pitch`),children:[p.map((e,t)=>(0,Z.jsxs)(`button`,{role:`radio`,"aria-checked":w===t,onPointerDown:e=>e.preventDefault(),onClick:()=>T(t),children:[(0,Z.jsx)(`kbd`,{children:t+1}),` `,i(e,Ae[t])]},e)),(0,Z.jsx)(`button`,{className:`throw`,onPointerDown:e=>e.preventDefault(),onClick:U,children:i(`던지기`,`Pitch`)})]}),ee]})}),(0,Z.jsx)(`p`,{className:`hint`,children:Y||`\xA0`})]})}function Le(e,t,n){let r=P([-L.x,L.y1,L.z]),i=P([L.x,L.y0,L.z]),a=Math.round(r.x),o=Math.round(r.y),s=Math.round(i.x-r.x),c=Math.round(i.y-r.y);if(t>=0){let t=P([-U.x,U.y1,L.z]),n=P([U.x,U.y0,L.z]),r=Math.round(t.x),i=Math.round(t.y),l=Math.round(n.x-t.x),u=Math.round(n.y-t.y);e.fillStyle=`rgba(200, 240, 255, 0.07)`,e.fillRect(r,i,l,u),e.fillStyle=`rgba(235, 248, 255, 0.26)`;for(let t of[r,a,a+Math.round(s/3),a+Math.round(2*s/3),a+s-1,r+l-1])e.fillRect(t,i,1,u);for(let t of[i,o,o+Math.round(c/3),o+Math.round(2*c/3),o+c-1,i+u-1])e.fillRect(r,t,l,1)}if(e.fillStyle=`rgba(200, 240, 255, 0.10)`,e.fillRect(a,o,s,c),n>=0){let t=P([0,se(n),L.z]).y;e.fillStyle=`rgba(255, 226, 122, 0.22)`,e.fillRect(a-8,Math.round(t-c/6),s+16,Math.round(c/3))}e.fillStyle=`rgba(235, 248, 255, 0.75)`,e.fillRect(a,o,s,1),e.fillRect(a,o+c-1,s,1),e.fillRect(a,o,1,c),e.fillRect(a+s-1,o,1,c),e.fillStyle=`rgba(235, 248, 255, 0.22)`;for(let t=1;t<3;t++)e.fillRect(a+Math.round(t*s/3),o,1,c),e.fillRect(a,o+Math.round(t*c/3),s,1);if(t>=0){let n=P(H(t)),r=Math.round(n.x),i=Math.round(n.y);e.fillStyle=`#0b1f3a`,e.fillRect(r-5,i-5,11,11),e.fillStyle=`#ffd36b`,e.fillRect(r-4,i-4,9,9),e.fillStyle=`#0b1f3a`,e.fillRect(r-2,i-2,5,5),e.fillStyle=`#ffd36b`,e.fillRect(r-1,i-1,3,3)}}function Re(e,t,n){let r=l(t.pitch),i=c(t.pitch),a=Q[r],o=(n-t.release)/a,s=t.release+a;if(o<0)return;let u=e=>de(r,i,Math.min(1,e)*W[r]);if(o<=1||!t.outcome){if(o>1.35)return;let i=u(o),a=P(i),s=Ee(i);e.fillStyle=`rgba(30, 60, 100, 0.35)`,e.fillRect(Math.round(s.x-s.w/2),Math.round(s.y),Math.round(s.w),1);for(let t=1;t<=5;t++){let n=P(u(Math.max(0,o-t*.045)));e.fillStyle=`rgba(230, 245, 255, ${.32-t*.055})`;let r=Math.max(.6,.037*n.s*.7);e.fillRect(Math.round(n.x-r),Math.round(n.y-r),Math.round(r*2),Math.round(r*2))}Te(e,a.x,a.y,.037*a.s,r,(n-t.release)/[22,30,26][r]);return}let d=H(i),f=t.outcome?Pe(t.outcome):null,p=(n-s)/1e3;if(f){if(p<.12){let t=P(d);e.fillStyle=`rgba(255, 246, 208, 0.9)`;for(let n=0;n<10;n++){let r=n/10*Math.PI*2;e.fillRect(Math.round(t.x+Math.cos(r)*9),Math.round(t.y+Math.sin(r)*9),2,2)}}if(p<1.7){let t=[d[0]+f[0]*p,Math.max(0,d[1]+f[1]*p-4.9*p*p),d[2]+f[2]*p],n=P(t),r=Ee(t);e.fillStyle=`rgba(30, 60, 100, 0.3)`,e.fillRect(Math.round(r.x-r.w/2),Math.round(r.y),Math.round(r.w),1),n.z>.5&&Te(e,n.x,n.y,.037*n.s,0,p*40)}}else if(p<.65){let t=P(d),n=.13*t.s;e.fillStyle=`#3a2210`,e.beginPath(),e.arc(t.x,t.y+1,n+1,0,Math.PI*2),e.fill(),e.fillStyle=`#8a5a32`,e.beginPath(),e.arc(t.x,t.y+1,n,0,Math.PI*2),e.fill(),e.fillStyle=`#a46a3a`,e.beginPath(),e.arc(t.x-n*.3,t.y-n*.2,n*.5,0,Math.PI*2),e.fill(),Te(e,t.x,t.y,.037*t.s,-1);let r=n+3+Math.min(5,p*60);e.fillStyle=`rgba(255, 255, 255, 0.6)`,e.fillRect(Math.round(t.x-r-3),Math.round(t.y),3,1),e.fillRect(Math.round(t.x+r),Math.round(t.y),3,1)}}function ze({label:e,n:t,of:n,tone:r}){return(0,Z.jsxs)(`span`,{className:`dots`,"data-tone":r,"aria-label":`${e} ${t}`,children:[(0,Z.jsx)(`small`,{children:e}),Array.from({length:n},(e,n)=>(0,Z.jsx)(`i`,{"data-on":n<t},n))]})}var Be=t.div`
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
    color: ${a.sub};
  }
`,Ve=t.div`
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
    color: ${a.sub};
    background: rgba(13, 26, 51, 0.85);
    ${o(a.line)}
  }
  button[aria-checked='true'] {
    color: ${a.ice};
    ${o(a.accent)}
  }
  kbd {
    padding: 0 0.3em;
    font: inherit;
    font-size: 0.85em;
    color: ${a.ink};
    background: ${a.sub};
  }
  button[aria-checked='true'] kbd {
    background: ${a.ice};
  }
  .throw {
    justify-content: center;
    color: ${a.ink};
    background: ${a.ice};
    ${o(`#ffffff`)}
  }
  /* 휴대폰: 위쪽 한 줄로 작게 (경기장을 덜 가리게) */
  ${ee} {
    left: 0.3em;
    right: 0.3em;
    top: 0.3em;
    flex-direction: row;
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
`,He=t.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  width: 100%;
  padding: 0 0.3em;
  font-size: 0.8em;
  color: ${a.sub};
  .left {
    font-variant-numeric: tabular-nums;
    color: ${a.ice};
  }
  .left[data-hurry='true'] {
    color: ${a.red};
    animation: hurry 0.5s steps(2) infinite;
  }
  @keyframes hurry {
    50% {
      opacity: 0.35;
    }
  }
  b {
    font-weight: 400;
    color: ${a.text};
  }
  @media (prefers-reduced-motion: reduce) {
    .left[data-hurry='true'] {
      animation: none;
    }
  }
`,Ue=t.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.6em;
  width: 100%;
  padding: 0.35em 0.7em;
  font-size: 0.85em;
  background: ${a.panel};
  ${o(a.line)}
  .inn {
    color: ${a.ice};
    small {
      color: ${a.sub};
    }
  }
  .score {
    display: flex;
    gap: 0.8em;
    span[data-me='true'] {
      color: ${a.ice};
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
      color: ${a.sub};
    }
    i {
      width: 7px;
      height: 7px;
      background: ${a.panelDeep};
      ${o(a.line)}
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
      background: ${a.panelDeep};
      ${o(a.line)}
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
`;export{Ie as default};