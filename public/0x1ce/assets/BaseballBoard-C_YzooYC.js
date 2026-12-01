import{r as e}from"./rolldown-runtime-BLXQ4ufn.js";import{i as t,s as n,t as r}from"./vendor-CM7FbQQI.js";import{$ as i,$t as a,Bt as o,Ct as s,Et as c,Ft as l,Gt as u,Ht as d,It as f,Kt as p,Lt as m,Mt as h,Nt as ee,Pt as g,Q as _,Qt as te,Rt as ne,St as v,Tt as re,Ut as ie,Vt as ae,Wt as oe,Xt as se,Yt as ce,Z as le,Zt as ue,at as y,bt as de,ct as b,en as fe,i as pe,it as me,jt as he,nt as x,qt as ge,st as S,tn as C,wt as _e,xt as ve,yt as ye,zt as be}from"./pixel-BRXv6rll.js";import{s as xe,t as Se}from"./boardKit-T1YR1Zq9.js";import{t as Ce}from"./index-BljAKZQv.js";var w=e(n(),1),T=(e,t)=>[e[0]+t[0],e[1]+t[1],e[2]+t[2]],E=(e,t)=>[e[0]-t[0],e[1]-t[1],e[2]-t[2]],D=(e,t)=>[e[0]*t,e[1]*t,e[2]*t],O=(e,t)=>e[0]*t[0]+e[1]*t[1]+e[2]*t[2],we=e=>Math.sqrt(O(e,e)),k=e=>D(e,1/we(e)),Te=(e,t)=>[e[1]*t[2]-e[2]*t[1],e[2]*t[0]-e[0]*t[2],e[0]*t[1]-e[1]*t[0]],A=(e,t,n)=>T(e,D(E(t,e),n)),j=[.08,1.95,-6.6],Ee=[0,.55,14],M=560,De=120,Oe=64.8,N=k(E(Ee,j)),P=k(Te([0,1,0],N)),F=Te(N,P);function I(e){let t=E(e,j),n=O(t,N);return{x:De+M*O(t,P)/n,y:Oe-M*O(t,F)/n,z:n,s:M/n}}function L(e,t){return k(T(T(N,D(P,(e-De)/M)),D(F,(Oe-t)/M)))}function ke(e,t,n){let r=L(e,t),i=(n-j[2])/r[2];return{x:j[0]+r[0]*i,y:j[1]+r[1]*i}}var R={x:.216,y0:.46,y1:1.07,z:-.1},Ae=18.008000000000003,je=17.548000000000002,z=9,B=2*R.x/5,Me=(R.y1-R.y0)/5,Ne=e=>-R.x+(e-2+.5)*B,Pe=e=>R.y1-(e-2+.5)*Me,Fe={x:R.x+2*B,y0:R.y0-2*Me,y1:R.y1+2*Me};function V(e){return[Ne(e%z),Pe(Math.floor(e/z)),R.z]}function Ie(e,t,n=!1){let r=ke(e,t,R.z),i=Math.floor((r.x+Fe.x)/B),a=Math.floor((Fe.y1-r.y)/Me);if(!n&&(i<0||i>=z||a<0||a>=z))return null;let o=e=>Math.max(0,Math.min(8,e));return o(a)*z+o(i)}var Le=[[[0,-2.2,0],[.5,-17,0],[10,-15,0],[-4,-14,0],[3,-8,0],[19,-10,0],[0,-10,0],[0,-20,0],[-5,-6,0],[0,-9,0],[-1,-15,0],[6,-16,0],[0,-22,0]],[[-5,-3.8,0],[6,-13,0],[16,-11,0],[-8,-11,0],[8,-4,0],[27,-6,0],[2,-10,0],[-3,-16,0],[-10,-7,0],[0,-9,0],[-5,-12,0],[11,-14,0],[3,-19,0]],[[-8,-6.5,0],[13,-7,0],[22,-5,0],[-13,-8,0],[12,-1.5,0],[33,-2.5,0],[2.5,-9,0],[-6,-13,0],[-14,-9,0],[0,-9,0],[-6,-11,0],[17,-10,0],[8,-15,0]],[[-6,1.5,0],[8,2.5,0],[17,-1,0],[-11,-5,0],[9,2,0],[27,2.5,0],[2,-8,0],[-7,-10,0],[-12,-3,0],[0,-8,0],[-6,-8,0],[13,-2,0],[6,-3,0]]],Re=[],H=(e=0,t=0)=>{let n=Re[t]??=Xe(Je,t).haR;return e?[-n[0],n[1],n[2]]:n};function U(e,t=0){let n=H(0,t),r=V(ve);return Math.hypot(...E(r,n))/(e/3.6)}var ze=e=>U(be(e),p(e));function Be(e,t,n,r,i=0,a=0){r??=U(f(e,2,a),a);let o=Le[a][e],s=i?[-o[0],o[1],o[2]]:o,c=V(t),l=H(i,a),u=T(T(l,D(D(E(E(c,l),D(s,.5*r*r)),1/r),n)),D(s,.5*n*n));if(e!==9)return u;let d=Math.max(0,Math.min(1,n/r)),p=Math.sin(Math.PI*d)**2,m=t*.618%1;return T(u,[.2*p*Math.sin(2*Math.PI*(1.7*d+m)),.15*p*Math.sin(2*Math.PI*(2.3*d+m*.7+.25)),0])}var W=new Map;function Ve(e){return()=>(e=e*16807%0x7fffffff)/0x7fffffff}function G(e){let t=parseInt(e.slice(1),16);return[t>>16&255,t>>8&255,t&255]}function He(){let e=W.get(`stadium`);if(e)return e.c;let t=document.createElement(`canvas`);t.width=240,t.height=180;let n=t.getContext(`2d`),r=n.createImageData(240,180),i=Ve(9),a=(e,t,n)=>{let i=(t*240+e)*4;r.data[i]=n[0],r.data[i+1]=n[1],r.data[i+2]=n[2],r.data[i+3]=255},o=[0,0,je];for(let e=0;e<180;e++)for(let t=0;t<240;t++){let n=L(t+.5,e+.5),r;if(n[1]<-5e-4){let e=-j[1]/n[1],[t,,a]=T(j,D(n,e)),s=Math.hypot(t-o[0],a-o[2]),c=Math.hypot(t,a),l=Math.abs(t)>a+.3;if(c>98)r=G(`#173e68`);else if(Math.abs(Math.abs(t)-a)<.06+e*.0016&&a>0)r=G(`#ffffff`);else if(s<2.745)r=G(Math.abs(t)<.305&&a>Ae&&a<18.160000000000004?`#ffffff`:s<1.6?`#bcd2ea`:`#a9c3de`);else{let n=Math.abs(t)+Math.abs(a-19.4)<19.4,o=Math.hypot(t-19.4,a-19.4)<2.2||Math.hypot(t+19.4,a-19.4)<2.2||Math.hypot(t,a-38.8)<2.2,u=!l&&(c<4||o||s<29&&!(n&&Math.abs(t)+Math.abs(a-19.4)<17.2));if(Math.max(Math.abs(t-19.4),Math.abs(a-19.4))<.25||Math.max(Math.abs(t+19.4),Math.abs(a-19.4))<.25||Math.max(Math.abs(t),Math.abs(a-38.8))<.25)r=G(`#ffffff`);else if(u&&!l){let e=i()<.07?-14:0;r=T(G(`#a8c2de`),[e,e,e])}else{let n=(Math.floor(a/5)+Math.floor((t+100)/5))%2?G(`#bfe6f8`):G(`#d2f0fd`),i=Math.min(1,e/140);r=A(n,G(`#a8d0ea`),i*.5).map(Math.round),l&&(r=A(r,G(`#b0d6ee`),.4).map(Math.round))}}let u=Math.abs(t);a<=0&&a>=-.432&&u<=.216&&(a>=-.216||u<=a+.432)&&(r=G(`#ffffff`));let d=.368;u>=d&&u<=1.588&&Math.abs(a+.216)<=.915&&(u-d<.05||1.588-u<.05||.915-Math.abs(a+.216)<.05)&&(r=G(`#f4fbff`))}else{let e=Math.atan2(n[1],Math.hypot(n[0],n[2])),a=Math.atan2(3.2-j[1],98),o=Math.atan2(5.2,118);if(e<a){let n=(e-Math.atan2(-j[1],98))/(a-Math.atan2(-j[1],98));r=G(n>.84?`#9fd4f2`:n>.5?[`#2f6fb0`,`#3a5ab0`,`#2a7a90`,`#5a4a9a`][Math.floor(t/30)%4]:`#1d4a7c`),n>.58&&n<.76&&t%30>6&&t%30<18&&(r=G(`#d8ecfb`))}else if(e<o){let n=(e-a)/(o-a),s=Math.floor(n*7),c=n*7%1>.82,l=[`#9fc0e0`,`#c88a9a`,`#c8b070`,`#7aa8d0`,`#9a90d0`,`#6aa890`];r=G(c?`#21385f`:s%2?`#102240`:`#132849`),!c&&(t+s*2)%3==0&&i()<.7&&(r=G(i()<.35?`#d8b49a`:l[Math.floor(i()*l.length)]))}else{let t=Math.min(1,(e-o)/.25);r=A(G(`#16305a`),G(`#050b1e`),t).map(Math.round),i()<.006&&(r=G(`#e8f4ff`))}}a(t,e,r)}n.putImageData(r,0,0);for(let e of[22,218]){for(let t=0;t<30;t++)n.fillStyle=`rgba(255, 244, 200, ${.08-t*.0025})`,n.fillRect(e-6-t,9+t,13+t*2,1);n.fillStyle=`#22365a`,n.fillRect(e-1,8,2,18),n.fillStyle=`#1a2a48`,n.fillRect(e-8,1,17,8),n.fillStyle=`#fff6d0`;for(let t=0;t<4;t++)for(let r=0;r<2;r++)n.fillRect(e-7+t*4,2+r*3,3,2)}return W.set(`stadium`,{c:t,x:0,y:0}),t}var Ue={uni:[`#6a84a2`,`#9cb4cc`,`#c8dae9`,`#e6f0f8`,`#ffffff`],uniD:[`#56708e`,`#8aa2bc`,`#b4c8dc`,`#d6e4f0`,`#eef5fb`],cap:[`#0e2650`,`#183e78`,`#24569e`,`#3470c4`,`#5a94e0`],logo:[`#0e2650`,`#183e78`,`#24569e`,`#3470c4`,`#5a94e0`],sleeve:[`#0e2650`,`#183e78`,`#24569e`,`#3470c4`,`#4a84d8`],skin:[`#94583e`,`#c4805e`,`#e2a684`,`#f6c8a8`,`#ffe2cc`],eye:[`#0a1426`,`#0a1426`,`#14213a`,`#14213a`,`#22304e`],glove:[`#3e2210`,`#64381a`,`#8a5428`,`#ac713a`,`#c98e52`],gloveIn:[`#5a3418`,`#7e4c24`,`#a06432`,`#bc7e42`,`#d49a5a`],belt:[`#0c1628`,`#152440`,`#1f3456`,`#2c4670`,`#3a5684`],sock:[`#0e2650`,`#183e78`,`#24569e`,`#3470c4`,`#4a84d8`],shoe:[`#080f1e`,`#111c32`,`#1c2a46`,`#2a3c5e`,`#3a5078`],wood:[`#5e3618`,`#8e5a30`,`#b8824e`,`#d8a670`,`#f0c890`],grip:[`#0c1628`,`#18263e`,`#26385a`,`#34497a`,`#46609a`],batGlove:[`#7a1a2a`,`#a82a3e`,`#d03e54`,`#ee5e72`,`#ff8a9a`],jersey:[`#56708e`,`#8aa2bc`,`#b4c8dc`,`#d6e4f0`,`#eef5fb`]},We=`#081428`,Ge=k([-.55,.75,-.4]);function K(e,t){let n=1e9,r=`uni`;for(let i of e){let e;if(i.k===`s`)e=we(E(t,i.c))-i.r;else{let n=E(i.b,i.a),r=Math.max(0,Math.min(1,O(E(t,i.a),n)/O(n,n)));e=we(E(t,T(i.a,D(n,r))))-(i.ra+(i.rb-i.ra)*r)}e<n&&(n=e,r=i.m)}return[n,r]}function q(e,t){let n=W.get(t);if(n)return n;let r=240,i=180,a=0,o=0,s=1e9,c=0;for(let t of e){let e=t.k===`s`?[[t.c,t.r]]:[[t.a,t.ra],[t.b,t.rb]];for(let[t,n]of e){let e=I(t),l=n*e.s+2;r=Math.min(r,e.x-l),a=Math.max(a,e.x+l),i=Math.min(i,e.y-l),o=Math.max(o,e.y+l),s=Math.min(s,we(E(t,j))-n-.05),c=Math.max(c,we(E(t,j))+n+.05)}}r=Math.floor(Math.max(-40,r)),i=Math.floor(Math.max(-40,i)),a=Math.ceil(Math.min(280,a)),o=Math.ceil(Math.min(220,o));let l=Math.max(1,a-r+2),u=Math.max(1,o-i+2),d=Array(l*u).fill(null),f=Array(l*u).fill(0);for(let t=0;t<u;t++)for(let n=0;n<l;n++){let a=L(r+n+.5-1,i+t+.5-1),o=s;for(let r=0;r<64&&o<c;r++){let r=T(j,D(a,o)),[i,s]=K(e,r);if(i<.002){let i=.004,o=k([K(e,T(r,[i,0,0]))[0]-K(e,T(r,[-.004,0,0]))[0],K(e,T(r,[0,i,0]))[0]-K(e,T(r,[0,-.004,0]))[0],K(e,T(r,[0,0,i]))[0]-K(e,T(r,[0,0,-.004]))[0]]),c=Math.max(0,O(o,Ge)),u=Math.max(0,1-Math.abs(O(o,a))),p=.22+.78*c-u*.12,m=Math.max(0,Math.min(.999,p))*5,h=m%1,ee=h>.35&&h<.65?(n+t)%2?.5:-.5:0,g=Math.min(4,Math.max(0,Math.floor(m+ee)));d[t*l+n]=s,f[t*l+n]=g;break}o+=Math.max(i*.85,.0015)}}let p=document.createElement(`canvas`);p.width=l,p.height=u;let m=p.getContext(`2d`);for(let e=0;e<u;e++)for(let t=0;t<l;t++){let n=d[e*l+t];n?(m.fillStyle=Ue[n][f[e*l+t]],m.fillRect(t,e,1,1)):(t>0&&d[e*l+t-1]||t<l-1&&d[e*l+t+1]||e>0&&d[(e-1)*l+t]||e<u-1&&d[(e+1)*l+t])&&(m.fillStyle=We,m.fillRect(t,e,1,1))}let h={c:p,x:r-1,y:i-1};return W.set(t,h),h}var Ke=[0,.254,18.088],J=1.9,qe=[[0,{head:[0,1.74,0],neck:[0,1.56,0],pelvis:[0,1,0],shR:[-.2,1.48,0],elR:[-.27,1.22,-.02],haR:[-.28,.98,-.06],shL:[.2,1.48,0],elL:[.28,1.2,-.1],haL:[.14,1.24,-.22],hipR:[-.11,.98,0],knR:[-.14,.52,-.02],ftR:[-.16,.06,0],hipL:[.11,.98,0],knL:[.14,.52,-.02],ftL:[.16,.06,0]}],[.2,{head:[0,1.75,.02],neck:[0,1.57,.02],pelvis:[0,1,.02],shR:[-.2,1.5,.02],elR:[-.26,1.76,0],haR:[-.06,2,-.04],shL:[.2,1.5,.02],elL:[.26,1.76,0],haL:[.06,2,-.04],hipR:[-.11,.98,.02],knR:[-.14,.52,0],ftR:[-.16,.06,.02],hipL:[.11,.98,.02],knL:[.14,.53,-.02],ftL:[.16,.07,0]}],[.44,{head:[-.05,1.77,.06],neck:[-.04,1.58,.06],pelvis:[-.04,1.03,.06],shR:[-.22,1.49,.08],elR:[-.28,1.3,-.08],haR:[-.06,1.38,-.18],shL:[.16,1.5,0],elL:[.26,1.3,-.1],haL:[.04,1.38,-.2],hipR:[-.14,1,.06],knR:[-.17,.53,.05],ftR:[-.18,.06,.06],hipL:[.08,1.02,0],knL:[.16,1.32,-.3],ftL:[.2,.9,-.36]}],[.54,{head:[-.05,1.74,0],neck:[-.04,1.56,.02],pelvis:[-.03,1,.02],shR:[-.24,1.48,.08],elR:[-.5,1.5,.2],haR:[-.66,1.76,.34],shL:[.16,1.5,-.04],elL:[.32,1.42,-.22],haL:[.42,1.34,-.34],hipR:[-.14,1,.05],knR:[-.17,.53,.04],ftR:[-.18,.06,.05],hipL:[.08,1,-.04],knL:[.2,1.06,-.4],ftL:[.2,.62,-.52]}],[.66,{head:[-.06,1.62,-.35],neck:[-.05,1.45,-.3],pelvis:[-.02,.92,-.1],shR:[-.25,1.42,-.2],elR:[-.42,1.74,-.12],haR:[-.36,2.02,-.32],shL:[.16,1.4,-.38],elL:[.34,1.24,-.5],haL:[.26,1.08,-.42],hipR:[-.13,.92,-.05],knR:[-.2,.48,.12],ftR:[-.22,.08,.32],hipL:[.1,.92,-.18],knL:[.18,.52,-.62],ftL:[.2,.06,-.9]}],[.78,{head:[-.02,1.5,-.55],neck:[-.02,1.34,-.48],pelvis:[0,.88,-.24],shR:[-.22,1.32,-.42],elR:[-.42,1.44,-.62],haR:[-.4,1.6,-.82],shL:[.18,1.3,-.5],elL:[.36,1.08,-.44],haL:[.3,.94,-.3],hipR:[-.12,.9,-.15],knR:[-.2,.5,.14],ftR:[-.22,.12,.38],hipL:[.1,.88,-.34],knL:[.16,.48,-.72],ftL:[.2,.06,-.92]}],[1,{head:[.08,1.36,-.62],neck:[.06,1.22,-.56],pelvis:[.04,.84,-.36],shR:[-.14,1.2,-.56],elR:[.06,.98,-.78],haR:[.3,.84,-.66],shL:[.24,1.2,-.52],elL:[.4,1,-.34],haL:[.32,.92,-.18],hipR:[-.1,.86,-.3],knR:[-.1,.62,-.06],ftR:[-.12,.36,.22],hipL:[.12,.84,-.42],knL:[.16,.46,-.74],ftL:[.2,.06,-.92]}]],Je=.78,Y=[{turn:-26,lean:-4,drop:0,hands:.35,kick:-.3,back:[.08,.2,0],sink:.5,fwd:.16,javelin:!0,brace:!0},{turn:0,lean:0,drop:0,hands:.55,kick:.08,back:[0,0,0],sink:.56,squat:.12,kickUp:.38},{turn:0,lean:6,drop:.08,arm:k([-.7,0,-.71]),hands:0,kick:-.18,back:[-.14,-.42,.06],sink:.44,fwd:.3,cross:.22},{turn:0,lean:35,drop:.3,arm:k([-.34,-.8,-.5]),hands:0,kick:-.3,back:[.04,-.82,.12],sink:.36,fwd:.36,set:[.12,14]}],Ye=.62,X=(e,t,n)=>{let r=Math.max(0,Math.min(1,(e-t)/(n-t)));return r*r*(3-2*r)},Z=[`head`,`neck`,`shR`,`elR`,`haR`,`shL`,`elL`,`haL`];function Xe(e,t=0){let n=0;for(;n<qe.length-2&&e>qe[n+1][0];)n++;let[r,i]=qe[n],[a,o]=qe[n+1],s=Math.max(0,Math.min(1,(e-r)/(a-r))),c=s*s*(3-2*s),l={};for(let e of Object.keys(i)){let t=A(i[e],o[e],c);t[2]<0&&(t[2]*=J),l[e]=t}let u=Y[t],d=X(e,.02,.2)*(1-X(e,.2,.44));if(d>0&&u.hands<1){let e=(1-u.hands)*.76*d;for(let t of[`haR`,`haL`,`elR`,`elL`])l[t]=T(l[t],[0,t.startsWith(`ha`)?-e:-e*.5,0])}let f=X(e,.2,.44)*(1-X(e,.5,.66));f>0&&u.kick&&(l.knL=T(l.knL,[0,u.kick*f,0]),l.ftL=T(l.ftL,[0,u.kick*f,0]));let p=X(e,.44,.54)*(1-X(e,.54,.68));p>0&&(l.haR=T(l.haR,D(u.back,p)),l.elR=T(l.elR,D(u.back,p*.5)),u.javelin&&(l.elR=A(l.elR,A(l.shR,l.haR,.5),p)));let m=X(e,.5,.62)*(1-X(e,.66,.8));if(m>0&&u.squat){let e=u.squat*m;for(let t of[...Z,`pelvis`,`hipR`,`hipL`])l[t]=T(l[t],[0,-e,0]);l.knR=T(l.knR,[0,-e*.5,-e*1.2])}let h=X(e,.5,.66);h>0&&u.cross&&(l.ftL=T(l.ftL,[-u.cross*h,0,0]),l.knL=T(l.knL,[-u.cross*.6*h,0,0]));let ee=X(e,.7,.8);ee>0&&u.brace&&(l.knL=A(l.knL,A(l.hipL,l.ftL,.5),ee*.85));let g=X(e,.8,.97);g>0&&u.kickUp&&(l.ftR=T(l.ftR,[0,u.kickUp*g,.22*g]),l.knR=T(l.knR,[0,u.kickUp*.45*g,.08*g]));let _=X(e,.56,.7)*(1-X(e,.82,.97)),te=X(e,u.sink,.7)*(1-.55*X(e,.82,.97));if(te>0&&(u.drop||u.fwd)){let e=u.drop*te,t=(u.fwd??0)*te;for(let n of[...Z,`pelvis`,`hipR`,`hipL`])l[n]=T(l[n],[0,-e,-t]);l.knL=T(l.knL,[0,0,-t]),l.ftL=T(l.ftL,[0,0,-t])}let ne=u.set?1-X(e,.36,.5):0;if(ne>0&&u.set){let e=u.set[0]*ne;for(let t of[...Z,`pelvis`,`hipR`,`hipL`])l[t]=T(l[t],[0,-e,0]);l.knR=T(l.knR,[0,-e*.4,-e*.8]),l.knL=T(l.knL,[0,-e*.4,-e*.8])}let v=u.lean*te+(u.set?u.set[1]*ne:0);if(v){let e=v*Math.PI/180,[t,n]=[Math.cos(e),Math.sin(e)],r=l.pelvis;for(let e of Z){let[i,a,o]=E(l[e],r);l[e]=T(r,[i,a*t+o*n,o*t-a*n])}}if(_>0&&u.turn){let e=u.turn*_*Math.PI/180,[t,n]=[Math.cos(e),Math.sin(e)],r=e=>{let r=e[0]-l.shR[0],i=e[1]-l.shR[1];return[l.shR[0]+r*t-i*n,l.shR[1]+r*n+i*t,e[2]]};l.elR=r(l.elR),l.haR=r(l.haR)}if(_>0&&u.arm){let e=T(l.shR,D(u.arm,Ye)),t=T(A(l.shR,e,.5),[0,-.03,.03]);l.haR=A(l.haR,e,_),l.elR=A(l.elR,t,_)}for(let e of Object.keys(l))l[e]=T(Ke,l[e]);return l}function Ze(e,t=0){let n=Math.round(Math.max(0,Math.min(1,e))*32),r=Xe(n/32,t),i=(e,t,n,r,i)=>({k:`c`,a:e,b:t,ra:n,rb:r,m:i}),a=(e,t,n)=>({k:`s`,c:e,r:t,m:n}),o=k(E(r.neck,r.pelvis)),s=k(E(r.shL,r.shR)),c=k(Te(o,s)),l=T(A(r.pelvis,r.neck,.72),D(c,.02)),u=T(r.head,T(D(o,.045),D(c,-.01))),d=T(r.head,T(D(o,.035),D(c,.088))),f=e=>T(r.head,T(T(D(s,e*.04),D(o,-.01)),D(c,.097)));return q([i(r.hipR,r.knR,.082,.062,`uniD`),i(r.knR,A(r.knR,r.ftR,.45),.062,.052,`uniD`),i(A(r.knR,r.ftR,.45),r.ftR,.048,.036,`sock`),i(T(r.ftR,[0,-.03,.04]),T(r.ftR,[0,-.03,-.13]),.04,.046,`shoe`),i(r.hipL,r.knL,.082,.062,`uni`),i(r.knL,A(r.knL,r.ftL,.45),.062,.052,`uni`),i(A(r.knL,r.ftL,.45),r.ftL,.048,.036,`sock`),i(T(r.ftL,[0,-.03,.04]),T(r.ftL,[0,-.03,-.13]),.04,.046,`shoe`),a(r.pelvis,.12,`uniD`),i(r.pelvis,l,.12,.165,`uni`),i(l,r.neck,.165,.1,`uni`),i(T(r.pelvis,D(s,-.1)),T(r.pelvis,D(s,.1)),.085,.085,`belt`),a(T(l,T(D(c,.13),D(s,.06))),.03,`logo`),a(r.shR,.068,`uni`),a(r.shL,.068,`uni`),i(r.shR,r.elR,.054,.044,`uni`),i(r.elR,r.haR,.037,.03,`sleeve`),a(r.haR,.04,`skin`),i(r.shL,r.elL,.054,.044,`uni`),i(r.elL,r.haL,.037,.03,`sleeve`),a(r.haL,.125,`glove`),a(T(r.haL,D(c,.07)),.075,`gloveIn`),i(r.neck,r.head,.045,.045,`skin`),a(r.head,.108,`skin`),a(f(-1),.016,`eye`),a(f(1),.016,`eye`),a(u,.112,`cap`),i(T(d,D(s,-.075)),T(d,D(s,.075)),.03,.03,`cap`)],`pitcher${t}:${n}`)}var Qe=.13,$e=()=>I([0,1.2,Ae]).x,et=()=>I([0,.8,R.z]).x,tt=e=>Math.floor(e/z)*z+(8-e%z);function nt(e,t){let n=t<0?-1:Math.round(Math.min(1,t)*20),r=n<0?-1:n/20,i=Pe(Math.floor(e/z)),a=Ne(e%z)-Qe,o=r<0?0:r<.5?2*r*r:1-(-2*r+2)**2/2,s=A([-.62+a,i+.34,.22],[-.4+a,i+.02,.06],o),c=k([.1,.82,.52]),l=k([1,.02,.06]),u=k([.1,.42,-.9]),d=r<0?c:k(r<.55?A(c,l,r/.55):A(l,u,(r-.55)/.45)),f=T(s,D(d,-.06)),p=T(s,D(d,.78)),m=T(s,D(d,.36));return q([{k:`c`,a:f,b:T(s,D(d,.16)),ra:.013,rb:.013,m:`grip`},{k:`c`,a:T(s,D(d,.16)),b:m,ra:.013,rb:.024,m:`wood`},{k:`c`,a:m,b:T(s,D(d,.72)),ra:.024,rb:.033,m:`wood`},{k:`c`,a:T(s,D(d,.72)),b:p,ra:.033,rb:.03,m:`wood`},{k:`s`,c:f,r:.021,m:`grip`},{k:`s`,c:s,r:.05,m:`batGlove`},{k:`s`,c:T(s,D(d,.08)),r:.05,m:`batGlove`}],`bat${e}:${n}`)}function rt(e,t){let n=!0,r=()=>{if(!n)return;let i=performance.now();for(;e.length&&performance.now()-i<12;)e.shift()();e.length?setTimeout(r,16):t?.()};return setTimeout(r,30),()=>{n=!1}}function it(e){let t=[];for(let e=0;e<Y.length;e++)for(let n=0;n<=32;n++)t.push(()=>Ze(n/32,e));for(let e=0;e<=20;e++)t.push(()=>nt(40,e/20));for(let e=2;e<=6;e++)for(let n=2;n<=6;n++)t.push(()=>nt(e*z+n,-1));return rt(t,e)}function at(e){let t=[()=>nt(e,-1)];for(let n=0;n<=20;n++)t.push(()=>nt(e,n/20));return rt(t)}function Q(e,t,n,r,i=-1,a=0){let o=Math.max(.8,r),s=Math.floor(t-o-1),c=Math.floor(n-o-1),l=Math.ceil(o*2+3);for(let r=0;r<l;r++)for(let u=0;u<l;u++){let l=s+u+.5-t,d=c+r+.5-n,f=l*l+d*d;if(f>(o+.9)*(o+.9))continue;if(f>o*o){e.fillStyle=We,e.fillRect(s+u,c+r,1,1);continue}let p=Math.sqrt(Math.max(0,1-f/(o*o))),m=l/o,h=d/o,ee=Math.max(0,-m*.55-h*.6+p*.58),g=ee>.75?`#ffffff`:ee>.45?`#e8f2fa`:ee>.2?`#c4d6e8`:`#93aac4`;if(o>2.4&&i>=0){let e;e=i===2?Math.atan2(h,p)+a:Math.atan2(m,p)*0+Math.atan2(h*(i===0?-1:1),p)+a;let t=m;Math.abs(Math.sin(e*2)*.55-t)<.12&&p>.2&&(g=(u+r)%2?`#e04050`:`#b02a3c`)}e.fillStyle=g,e.fillRect(s+u,c+r,1,1)}}function ot(e){let t=I([e[0],0,e[2]]);return{x:t.x,y:t.y,w:Math.max(2,.08*t.s)}}var $=r(),st=e=>ze(e)*1e3,ct=1700,lt=[`foul`,`out`,`single`,`double`,`triple`,`homer`],ut=2500;function dt(e){return e<.45?e/.45*.44:e<.68?.44+(e-.45)/.23*.04:.48+(e-.68)/.32*(Je-.48)}var ft=90,pt=260,mt=[`Fastball`,`Curve`,`Slider`,`Changeup`,`Cutter`,`Sweeper`,`Eephus`,`Forkball`,`Two-seam`,`Knuckleball`,`Splitter`,`Slurve`,`Knuckle curve`],ht=[0,1,2,0,2,2,1,0,0,0,0,2,1],gt=[22,30,26,30,23,24,70,140,24,900,90,28,26],_t=[`Normal`,`Pull`,`Opposite field`],vt=e=>[e%9,Math.floor(e/9)],yt=(e,t)=>e<0||e>=9||t<0||t>=9?null:t*9+e,bt=(e,t,n)=>{let[r,i]=vt(e),a=e=>Math.max(0,Math.min(8,e));return a(i+n)*9+a(r+t)},xt=1100,St=(e,t)=>{let n=((t-e)%xt+xt)%xt/xt;return n<.5?n*2:2-n*2},Ct=e=>{switch(e){case`ball`:return[b(`볼`,`Ball`),!1];case`strike`:return[b(`스트라이크!`,`Strike!`),!1];case`whiff`:return[b(`헛스윙!`,`Swing and miss!`),!1];case`foul`:return[b(`파울`,`Foul`),!1];case`out`:return[b(`아웃`,`Out`),!1];case`single`:return[b(`안타!`,`Single!`),!1];case`double`:return[b(`2루타!`,`Double!`),!0];case`triple`:return[b(`3루타!`,`Triple!`),!0];case`homer`:return[b(`홈런!!`,`Home run!!`),!0];case`walk`:return[b(`볼넷`,`Walk`),!1];case`strikeout`:return[b(`삼진!`,`Strikeout!`),!0]}};function wt(e,t=0,n=0){let r=n===1?1:-1,i=e=>r*Math.max(-1,Math.min(1,t))*e*.55;switch(e){case`homer`:return[i(36),17,36];case`triple`:return[i(30),9,30];case`double`:return[i(27),8,27];case`single`:return[i(22),4,22];case`foul`:return[(t>=0?22:-22)*r,9,6];case`out`:return[i(12),21,12];default:return null}}var Tt=e=>e>.33?b(`당겨친 `,`Pulled `):e<-.33?b(`밀어친 `,`Opposite-field `):``,Et={throws:0,slot:1,bats:0,pitches:[0,1,2]},Dt=[`Overhand`,`Three-quarter`,`Sidearm`,`Underhand`],Ot=[[`높은 데서 내리꽂음: 가장 빠르고, 커브·체인지업이 크게 떨어져요`,`From up top: fastest, big drop on curves and changeups`],[`비스듬히 위에서: 빠르기와 휨이 고루 좋아요 (가장 흔한 폼)`,`From an angle: balanced speed and break (most common)`],[`팔을 땅과 수평으로 옆에서: 조금 느리지만 공이 옆으로 크게 휘어요 (직구도 팔 쪽으로 흐름)`,`Arm level with the ground: a bit slower, big sideways run (even the fastball)`],[`잠수함: 몸을 숙여 땅 가까이에서 퍼 올려요. 느리지만 아래에서 떠오르듯 들어와요`,`Submarine: crouch and release near the ground. Slow, but the ball rises`]],kt=[82,45,4,-38],At=[[`빠른 공`,`Fastballs`,[0,8,4]],[`휘는 공`,`Breaking`,[2,5,11,1,12]],[`떨어지는 공`,`Off-speed`,[3,10,7]],[`특수`,`Specialty`,[9,6]]],jt=At.flatMap(([,,e])=>e),Mt=e=>[...e].sort((e,t)=>jt.indexOf(e)-jt.indexOf(t)),Nt=[[`빠르고 곧게`,`Fast, straight`],[`떠올랐다 뚝`,`Loops and drops`],[`옆으로 크게`,`Big sideways break`],[`느리게 가라앉음`,`Slow and sinking`],[`끝에서 살짝`,`Late, small cut`],[`옆으로 훨씬 크게`,`Huge sweep`],[`느리게 무지개`,`Slow rainbow lob`],[`끝에서 뚝`,`Late, sharp drop`],[`팔 쪽으로 가라앉음`,`Runs and sinks`],[`이리저리 흔들림`,`Flutters unpredictably`],[`빠르게 뚝`,`Fast, late split`],[`대각선으로 크게`,`Big diagonal break`],[`날카롭게 뚝`,`Sharp, hard drop`]];function Pt(e,t){let n={...Et},r=[],i=m();for(let o of e.moves)a(i)===t&&(g(o)?(n.throws=ue(o),n.slot=p(o),r.includes(fe(o))||r.push(fe(o))):l(o)&&(n.bats=re(o))),i=d(i,o)??i;if(r.length){for(let e of[...Et.pitches,0,1,2,3,4])r.length<3&&!r.includes(e)&&r.push(e);n.pitches=Mt(r.slice(0,3))}return n}var Ft=()=>typeof matchMedia<`u`&&matchMedia(`(pointer: coarse)`).matches;function It({game:e,playable:t,me:n,onMove:r,peer:i=null,onTell:s}){let l=(0,w.useRef)(null),d=(0,w.useRef)(null),f=xe(240,180,l),[m,g,_]=le(),[y,me]=(0,w.useState)(()=>e.moves.length?Pt(e,n):Et),x=e.moves.length,S=e.result===null&&x===0,[C,T]=(0,w.useState)(S),[E,D]=(0,w.useState)(x);E!==x&&(D(x),S&&T(!0)),(0,w.useEffect)(()=>(Ce(C),()=>Ce(!1)),[C]),(0,w.useEffect)(()=>{C||s?.(ie(y.bats,y.throws,y.slot))},[C,y.bats,y.throws,y.slot,s]);let O=(0,w.useMemo)(()=>u(e),[e]),we=1-n,k=i===null?O.bats[we]:he(i),Te=O.pitch[we],A=i===null?Te===null?0:ue(Te):ee(i),j=i===null?Te===null?0:p(Te):h(i),Ee=t&&!C&&e.result===null&&a(e)===n,[M,De]=(0,w.useState)(null),Oe=(0,w.useRef)(0),N=Ee&&e.pending===null&&!M,P=Ee&&e.pending!==null,F=!C&&M!==`turn`&&e.result===null&&c(e)===n,[L,ke]=(0,w.useState)(()=>y.pitches[0]),[Ae,je]=(0,w.useState)(ve),[z,B]=(0,w.useState)(ve),[Me,Fe]=(0,w.useState)(0),[V,Le]=(0,w.useState)(null);(0,w.useEffect)(()=>Le(null),[N,x]),(0,w.useEffect)(()=>F?at(z):void 0,[z,F]);let[Re]=(0,w.useState)(Ft),H=(0,w.useRef)(null),U=(0,w.useRef)({pickZone:-1,aim:ve,bat:!1,batHand:0,oppBat:null,pitcherHand:0,pitcherSlot:0}),ze=ae(e)===n;U.current={pickZone:N?Ae:-1,aim:z,bat:F,batHand:y.bats,oppBat:!C&&e.result===null&&c(e)!==n&&M!==`turn`?k:null,pitcherHand:ze?y.throws:A,pitcherSlot:ze?y.slot:j};let Be=(0,w.useRef)(r);Be.current=r;let W=e.last,Ve=(0,w.useRef)({last:W,len:x}),G=(0,w.useRef)({half:e.half,inning:e.inning}),Ue=(0,w.useRef)(void 0),We=(e,t)=>{Oe.current=e,clearTimeout(Ue.current);let n=e-performance.now();if(n<=0)return De(null);De(t?`turn`:`play`),Ue.current=setTimeout(()=>De(null),n)},Ge=(0,w.useRef)(void 0);(0,w.useEffect)(()=>()=>{clearTimeout(Ue.current),clearTimeout(Ge.current)},[]);let K=(0,w.useRef)(void 0),[q,Ke]=(0,w.useState)(null);(0,w.useEffect)(()=>{if(!q)return;let e=setTimeout(()=>Ke(null),3200);return()=>clearTimeout(e)},[q]),(0,w.useEffect)(()=>()=>clearTimeout(K.current),[]);let[J,qe]=(0,w.useState)(e),Y=(0,w.useRef)(e);Y.current=e;let Ye=(0,w.useRef)(!1);(0,w.useEffect)(()=>{let e=Ve.current;if(Ve.current={last:W,len:x},x<e.len){G.current={half:Y.current.half,inning:Y.current.inning},We(0,!1),clearTimeout(Ge.current),H.current=null,clearTimeout(K.current),_(),Ke(null),Ye.current=!1,qe(Y.current);return}if(!W||W===e.last||x===e.len)return;if(W.pitch===99){We(performance.now()+1e3,!1),H.current=null,clearTimeout(K.current),Ke(null),Ye.current=!1,qe(Y.current),g(W.outcome===`walk`?b(`시간 초과 · 볼넷`,`Pitch clock · Walk`):b(`시간 초과 · 볼`,`Pitch clock · Ball`),!1);return}let t=H.current,n=performance.now(),r=t&&t.live&&t.pitch===W.pitch?t.release:n+700,i=st(W.pitch);H.current={pitch:W.pitch,release:r,live:!1,outcome:W.outcome,spray:W.swing===0?0:ce(W.pitch,W.swing),swing:W.swing===0?void 0:{at:r+i+ne(te(W.swing)),aim:_e(W.swing),hand:re(W.swing)}};let a=Y.current,o=a.half!==G.current.half||a.inning!==G.current.inning;G.current={half:a.half,inning:a.inning};let s=r+i+(lt.includes(W.outcome)?1900:1100);We(s+(o?ut:0),o),clearTimeout(Ge.current),o&&a.result===null&&(Ge.current=setTimeout(()=>{Ve.current.len===x&&g(b(`공수 교대`,`Switch sides`),!0)},Math.max(0,s-n)));let[c,l]=Ct(W.outcome),u=[`single`,`double`,`triple`,`homer`].includes(W.outcome)?Tt(ce(W.pitch,W.swing))+c:c;clearTimeout(K.current),Ye.current=!0,K.current=setTimeout(()=>{Ye.current=!1,qe(Y.current),lt.includes(W.outcome)&&pe(W.outcome===`homer`?45:22),g(W.scored>0?`${u} ${b(`+${W.scored}점`,`+${W.scored}`)}`:u,l||W.scored>0),Ke({kmh:be(W.pitch),type:fe(W.pitch),at:performance.now()})},Math.max(0,r+i+120-n))},[W,x,g,_]),(0,w.useEffect)(()=>{Ye.current||qe(e)},[e]);let X=e.result===null&&e.pending===null,[Z,Xe]=(0,w.useState)({len:x,start:Date.now()});Z.len!==x&&Xe({len:x,start:Date.now()});let[Qe,rt]=(0,w.useState)(()=>Date.now());(0,w.useEffect)(()=>{if(!X)return;let e=setInterval(()=>rt(Date.now()),250);return()=>clearInterval(e)},[X]);let Q=Z.len===x?Math.max(0,ye-Math.max(0,Qe-Z.start)):ye,ot=(0,w.useRef)(-1);(0,w.useEffect)(()=>{!N||Q>0||ot.current===Z.start||(ot.current=Z.start,Be.current(99))},[N,Q,Z.start]),(0,w.useEffect)(()=>{if(C||P||e.pending===null)return;let t=H.current;if(t&&t.live&&t.pitch===e.pending)return;let n=performance.now(),r=t&&!t.live?t.release+st(t.pitch)+900:0;H.current={pitch:e.pending,release:Math.max(n+ct,r+ct*.6,Oe.current+ct*.5),live:!0}},[C,P,e.pending,x]),(0,w.useEffect)(()=>{if(!P||e.pending===null)return;let t=performance.now(),n=H.current,r=n&&!n.live?n.release+st(n.pitch)+900:0,i={pitch:e.pending,release:Math.max(t+ct,r+ct*.6,Oe.current+ct*.5),live:!0};H.current=i;let a=setTimeout(()=>{H.current===i&&!i.swing&&Be.current(0)},i.release-t+st(i.pitch)+180+40);return()=>clearTimeout(a)},[P,e.pending,x,W]);let ht=(0,w.useMemo)(()=>He(),[]);(0,w.useEffect)(()=>it(),[]),(0,w.useEffect)(()=>{let e=d.current;if(!e)return;let t=e.getContext(`2d`);t.imageSmoothingEnabled=!1;let n=0,r=e=>{n=requestAnimationFrame(r),t.drawImage(ht,0,0);let i=H.current,{pickZone:a,aim:o,bat:s}=U.current,c=0;if(i){let t=i.release-e;t>0&&t<ct?c=dt(1-t/ct):t<=0&&(c=Math.min(1,Je+-t/350*(1-Je))),t<-1600&&(c=0)}let l=Ze(c,i?p(i.pitch):U.current.pitcherSlot);if(i?ue(i.pitch):U.current.pitcherHand){let e=$e();t.save(),t.translate(Math.round(e*2),0),t.scale(-1,1),t.drawImage(l.c,l.x,l.y),t.restore()}else t.drawImage(l.c,l.x,l.y);Kt(t,a,s?o:-1),i&&qt(t,i,e);let u=i?.swing,d=u?(e-u.at+ft)/pt:-1,f=u&&d>=0&&d<=1.8?u:gt.current,m=f?(e-f.at+ft)/pt:-1,[h,ee,g]=f&&m>=0&&m<=1.8?[f.aim,Math.min(1,m),f.hand]:s?[o,-1,U.current.batHand]:U.current.oppBat===null?[-1,-1,0]:[ve,-1,U.current.oppBat];if(h>=0){let e=nt(g?tt(h):h,ee);if(g){let n=et();t.save(),t.translate(Math.round(n*2),0),t.scale(-1,1),t.drawImage(e.c,e.x,e.y),t.restore()}else t.drawImage(e.c,e.x,e.y)}};return n=requestAnimationFrame(r),()=>cancelAnimationFrame(n)},[ht]);let gt=(0,w.useRef)(null),xt=(e=z)=>{if(!F)return;let t=H.current,n=performance.now();if(!(P&&t&&t.live&&!t.swing&&n>=t.release&&n-(t.release+st(t.pitch))<=180)){let t=gt.current;(!t||n-t.at>pt*.8)&&(gt.current={at:n,aim:e,hand:y.bats}),B(e);return}t.swing={at:n,aim:e,hand:y.bats},B(e);let i=n-(t.release+st(t.pitch)),a=Math.max(0,Math.min(18,Math.round(i/20)+9));r(se(e,a,Me,y.bats))},wt=()=>{if(!N||performance.now()<Oe.current)return;if(V===null)return Le(performance.now());let e=Math.abs(St(V,performance.now())-.5)*2;Le(null),r(o(L,oe(Ae,e,L),ge(e),y.throws,y.slot))},Dt=e=>{Et=e,me(e),ke(e.pitches[0]),Xe({len:x,start:Date.now()}),T(!1)},Ot=e=>{let t=d.current.getBoundingClientRect();return{x:(e.clientX-t.left)/t.width*240,y:(e.clientY-t.top)/t.height*180}},kt=(0,w.useRef)(null),At=()=>{let e=I([Ne(4),Pe(4),R.z]),t=I([Ne(5),Pe(5),R.z]),n=d.current.getBoundingClientRect().width/240;return{x:Math.abs(t.x-e.x)*n,y:Math.abs(t.y-e.y)*n}},jt=e=>{if(e.button!==0)return;let t=Ot(e);if(N){if(V!==null)return wt();let e=Ie(t.x,t.y);if(e===null)return;e===Ae?wt():je(e)}else if(F){if(e.pointerType!==`mouse`&&t.x<96){kt.current={id:e.pointerId,x:e.clientX,y:e.clientY,aim:z};try{e.currentTarget.setPointerCapture?.(e.pointerId)}catch{}}else xt(e.pointerType===`mouse`?Ie(t.x,t.y,!0):z)}},Mt=(0,w.useRef)(0),Nt=e=>{if(!F)return;if(e.pointerType===`mouse`){if(performance.now()-Mt.current<1e3)return;let t=Ot(e);B(Ie(t.x,t.y,!0));return}let t=kt.current;if(!t||t.id!==e.pointerId)return;let n=At();B(bt(t.aim,Math.round((e.clientX-t.x)/n.x),Math.round((e.clientY-t.y)/n.y)))},It=e=>{kt.current?.id===e.pointerId&&(kt.current=null)};(0,w.useEffect)(()=>{if(!N&&!F)return;let e={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1],a:[-1,0],A:[-1,0],d:[1,0],D:[1,0],w:[0,-1],W:[0,-1],s:[0,1],S:[0,1]},t=t=>{if(t.target?.closest?.(`input, textarea, select, button, a, [contenteditable]`)||document.querySelector(`[role="dialog"], [role="alertdialog"], [role="menu"]`))return;let n=t.key;if(t.repeat&&(n===` `||n===`Enter`)){t.preventDefault();return}e[n]&&(Mt.current=performance.now());let r=e[n];if(N){if(n===`1`||n===`2`||n===`3`)ke(y.pitches[Number(n)-1]);else if(r){let[e,t]=vt(Ae),n=yt(e+r[0],t+r[1]);n!==null&&je(n)}else if(n===` `||n===`Enter`)wt();else return}else if(r)B(e=>bt(e,r[0],r[1]));else if(n===`q`||n===`Q`)Fe(e=>e===1?0:1);else if(n===`e`||n===`E`)Fe(e=>e===2?0:2);else if(n===` `||n===`Enter`)xt();else return;t.preventDefault()};return addEventListener(`keydown`,t),()=>removeEventListener(`keydown`,t)});let Rt=(e,t)=>B(n=>bt(n,e,t)),zt=e=>e===1?b(`원정`,`Away`):b(`홈`,`Home`),Bt=M===`turn`?b(`공수 교대 중…`,`Switching sides…`):M&&Ee&&e.pending===null?b(`다음 공 준비 중…`,`Getting ready…`):N?Re?V===null?b(`판을 눌러 코스 · 아래에서 구종 · [던지기]로 타이밍 막대`,`Tap the field for a spot · pick a pitch below · Pitch for the timing bar`):b(`막대가 가운데일 때 [멈춰 던지기]·판을 눌러요 (어긋날수록 빗나감)`,`Tap Release (or the field) when the bar is centered (off-center = wild)`):V===null?b(`코스: 클릭·방향키 · 구종: 1·2·3 · 던지기: 한 번 더 클릭·Space → 타이밍 막대`,`Spot: click/arrows · Pitch: 1·2·3 · Throw: click again/Space → timing bar`):b(`막대가 가운데일 때 Space·클릭 (어긋날수록 빗나감)`,`Space/click when the bar is centered (off-center = wild)`):P?Re?b(`아래 조이스틱으로 배트 자리·큰 단추로 스윙 (판 왼쪽 끌기·오른쪽 누르기도 돼요)`,`Joystick below moves the bat, big button swings (or drag left / tap right)`):b(`배트 자리: 방향키·WASD·마우스 · 스윙: Space·클릭 · 노림: Q 당겨치기 · E 밀어치기`,`Bat: arrows/WASD/mouse · Swing: Space/click · Approach: Q pull · E opposite field`):e.result===null?e.pending===null?F?b(`투수가 공을 고르는 중… 배트 자리를 미리 맞춰 두세요`,`Pitcher is choosing… set your bat position`):b(`투수가 공을 고르는 중…`,`Pitcher is choosing…`):b(`타자가 치는 중…`,`Batter is up…`):``;return(0,$.jsxs)(Xt,{children:[(0,$.jsxs)(rn,{"aria-label":b(`점수판`,`Scoreboard`),children:[(0,$.jsxs)(`div`,{className:`inn`,children:[b(`${J.inning+1}회 ${J.half===0?`초`:`말`}`,`${J.half===0?`Top`:`Bot`} ${J.inning+1}`),(0,$.jsx)(`small`,{children:e.result===null?c(e)===n?b(` · 내 공격`,` · You bat`):b(` · 내 수비`,` · You pitch`):``})]}),(0,$.jsxs)(`div`,{className:`score`,children:[(0,$.jsxs)(`span`,{"data-me":n===1,children:[zt(1),` `,(0,$.jsx)(`b`,{children:J.runs[1]})]}),(0,$.jsxs)(`span`,{"data-me":n===0,children:[zt(0),` `,(0,$.jsx)(`b`,{children:J.runs[0]})]})]}),(0,$.jsxs)(`div`,{className:`count`,children:[(0,$.jsx)(Jt,{label:`B`,n:J.balls,of:3,tone:`ball`}),(0,$.jsx)(Jt,{label:`S`,n:J.strikes,of:2,tone:`strike`}),(0,$.jsx)(Jt,{label:`O`,n:J.outs,of:2,tone:`out`})]}),(0,$.jsxs)(`div`,{className:`bases`,"aria-label":b(`주자`,`Runners`),children:[(0,$.jsx)(`i`,{"data-on":J.bases[1],className:`b2`}),(0,$.jsx)(`i`,{"data-on":J.bases[2],className:`b3`}),(0,$.jsx)(`i`,{"data-on":J.bases[0],className:`b1`})]})]}),(0,$.jsxs)(nn,{"aria-live":`off`,children:[X?(0,$.jsxs)(`span`,{className:`left`,"data-hurry":Q<=1e4,"aria-label":b(`피치 클락 ${Math.ceil(Q/1e3)}초`,`Pitch clock ${Math.ceil(Q/1e3)}s`),children:[`⏱ `,Math.floor(Math.ceil(Q/1e3)/60),`:`,String(Math.ceil(Q/1e3)%60).padStart(2,`0`)]}):(0,$.jsx)(`span`,{}),(0,$.jsx)(`span`,{className:`last`,children:J.last&&J.last.pitch!==99?`${b(v[fe(J.last.pitch)],mt[fe(J.last.pitch)])} ${be(J.last.pitch)}km/h`:``}),(0,$.jsxs)(`span`,{className:`pc`,children:[b(`투구 수`,`Pitches`),` · `,zt(0),` `,(0,$.jsx)(`b`,{children:J.pitches[0]}),` ·`,` `,zt(1),` `,(0,$.jsx)(`b`,{children:J.pitches[1]})]})]}),(0,$.jsx)(Se,{ref:l,children:(0,$.jsxs)(`div`,{className:`frame`,style:{width:240*f,height:180*f},children:[(0,$.jsx)(`canvas`,{ref:d,width:240,height:180,style:{width:240*f,height:180*f,cursor:N||F?`crosshair`:`default`,touchAction:`none`},role:`img`,"aria-label":b(`야구장 (포수 뒤에서 본 모습)`,`Ballpark (catcher view)`),onPointerDown:jt,onPointerMove:Nt,onPointerUp:It,onPointerCancel:It}),N&&!Re&&(0,$.jsxs)(Zt,{role:`radiogroup`,"aria-label":b(`구종`,`Pitch`),children:[y.pitches.map((e,t)=>(0,$.jsxs)(`button`,{role:`radio`,"aria-checked":L===e,onPointerDown:e=>e.preventDefault(),onClick:()=>ke(e),children:[(0,$.jsx)(`kbd`,{children:t+1}),` `,b(v[e],mt[e])]},e)),(0,$.jsx)(`button`,{className:`throw`,onPointerDown:e=>e.preventDefault(),onClick:wt,children:V===null?b(`던지기`,`Pitch`):b(`멈춰 던지기`,`Release`)})]}),N&&V!==null&&(0,$.jsx)(Wt,{t0:V}),F&&(0,$.jsx)(Zt,{role:`radiogroup`,"aria-label":b(`노림`,`Approach`),"data-kind":`intent`,children:[1,0,2].map(e=>(0,$.jsxs)(`button`,{role:`radio`,"aria-checked":Me===e,onPointerDown:e=>e.preventDefault(),onClick:()=>Fe(e),children:[!Re&&e!==0&&(0,$.jsx)(`kbd`,{children:e===1?`Q`:`E`}),` `,b(de[e],_t[e])]},e))}),(0,$.jsxs)(`div`,{className:`overlay`,children:[U.current.oppBat!==null&&(0,$.jsxs)(en,{"data-side":U.current.oppBat?`right`:`left`,children:[b(`타자`,`Batter`),` `,(0,$.jsx)(`b`,{children:U.current.oppBat?b(`좌타`,`Left`):b(`우타`,`Right`)})]}),m,q&&(0,$.jsxs)(tn,{"aria-live":`polite`,children:[(0,$.jsx)(`b`,{children:q.kmh}),(0,$.jsx)(`small`,{children:`km/h`}),(0,$.jsx)(`span`,{children:b(v[q.type],mt[q.type])})]},`speed-${q.at}`)]})]})}),Re&&!C&&e.result===null&&c(e)!==n&&(0,$.jsxs)(Qt,{children:[(0,$.jsx)(`div`,{className:`types`,role:`radiogroup`,"aria-label":b(`구종`,`Pitch`),children:y.pitches.map(e=>(0,$.jsx)(`button`,{role:`radio`,"aria-checked":L===e,"data-on":L===e,disabled:!N||V!==null,onPointerDown:e=>e.preventDefault(),onClick:()=>ke(e),children:b(v[e],mt[e])},e))}),(0,$.jsx)(`button`,{className:`throw`,disabled:!N,onPointerDown:e=>{e.preventDefault(),wt()},onContextMenu:e=>e.preventDefault(),children:V===null?b(`던지기`,`Pitch`):b(`멈춰 던지기`,`Release`)})]}),Re&&F&&(0,$.jsxs)($t,{children:[(0,$.jsx)(Ut,{name:b(`배트 자리 조이스틱`,`Bat position stick`),onStep:Rt}),(0,$.jsx)(`button`,{className:`swing`,"aria-label":b(`스윙`,`Swing`),onPointerDown:e=>{e.preventDefault(),xt()},onContextMenu:e=>e.preventDefault(),children:b(`스윙`,`Swing`)})]}),(0,$.jsx)(`p`,{className:`hint`,children:Bt||`\xA0`}),C&&(0,$.jsx)(Lt,{first:y,onDone:Dt})]})}function Lt({first:e,onDone:t}){let[n,r]=(0,w.useState)(e),i=e=>{let t=n.pitches.includes(e)?n.pitches.filter(t=>t!==e):[...n.pitches.length>=3?n.pitches.slice(1):n.pitches,e];r({...n,pitches:t})},a=(e,t,n,r)=>(0,$.jsxs)(`div`,{className:`pair`,role:`radiogroup`,"aria-label":e,children:[(0,$.jsx)(`span`,{children:e}),(0,$.jsx)(`div`,{children:n.map((e,n)=>(0,$.jsx)(`button`,{role:`radio`,"aria-checked":t===n,"data-on":t===n,onClick:()=>r(n),children:e},n))})]}),o=n.pitches.length===3,c=(0,w.useRef)(null);return(0,w.useEffect)(()=>c.current?.focus({preventScroll:!0}),[]),(0,$.jsx)(Yt,{children:(0,$.jsxs)(`div`,{className:`card`,role:`dialog`,"aria-modal":`true`,"aria-label":b(`내 선수 고르기`,`Choose your player`),children:[(0,$.jsxs)(`header`,{children:[(0,$.jsx)(`small`,{children:`PLAYER`}),(0,$.jsx)(`h2`,{children:b(`내 선수`,`Your player`)}),(0,$.jsx)(`p`,{children:b(`이 판에서 던지고 칠 선수를 골라요`,`Set up who pitches and bats for you this game`)})]}),(0,$.jsxs)(`div`,{className:`top`,children:[(0,$.jsx)(Ht,{slot:n.slot,hand:n.throws}),(0,$.jsxs)(`div`,{className:`hands`,children:[a(b(`투구`,`Throws`),n.throws,[b(`우투`,`Right`),b(`좌투`,`Left`)],e=>r({...n,throws:e})),a(b(`타격`,`Bats`),n.bats,[b(`우타`,`Right`),b(`좌타`,`Left`)],e=>r({...n,bats:e})),(0,$.jsxs)(`p`,{className:`top-speed`,children:[b(`직구 최고`,`Fastball up to`),` `,(0,$.jsx)(`b`,{children:f(0,4,n.slot)}),` km/h`]})]})]}),(0,$.jsxs)(`section`,{children:[(0,$.jsx)(`h3`,{children:b(`투구 폼`,`Arm slot`)}),(0,$.jsx)(`div`,{className:`slots`,role:`radiogroup`,"aria-label":b(`투구 폼`,`Arm slot`),children:s.map((e,t)=>(0,$.jsxs)(`button`,{role:`radio`,"aria-checked":n.slot===t,"aria-label":b(e,Dt[t]),"data-on":n.slot===t,onClick:()=>r({...n,slot:t}),children:[(0,$.jsx)(Rt,{angle:kt[t],left:n.throws===1}),(0,$.jsx)(`span`,{children:b(e,Dt[t])})]},t))}),(0,$.jsx)(`p`,{className:`note`,children:b(...Ot[n.slot])})]}),(0,$.jsxs)(`section`,{children:[(0,$.jsxs)(`h3`,{children:[b(`구종`,`Pitches`),` `,(0,$.jsxs)(`b`,{"data-full":o,children:[n.pitches.length,`/3`]})]}),(0,$.jsx)(`div`,{className:`pitches`,role:`group`,"aria-label":b(`구종 3개`,`3 pitches`),children:At.map(([e,t,r])=>(0,$.jsxs)(`div`,{className:`family`,children:[(0,$.jsx)(`span`,{children:b(e,t)}),(0,$.jsx)(`div`,{children:r.map(e=>(0,$.jsxs)(`button`,{role:`checkbox`,"aria-checked":n.pitches.includes(e),"aria-label":b(v[e],mt[e]),"data-on":n.pitches.includes(e),onClick:()=>i(e),children:[(0,$.jsx)(`b`,{children:b(v[e],mt[e])}),(0,$.jsx)(`small`,{children:b(...Nt[e])}),(0,$.jsxs)(`i`,{children:[f(e,2,n.slot),` km/h`]})]},e))})]},e))})]}),(0,$.jsx)(_,{ref:c,$tone:`ice`,disabled:!o,onClick:()=>t({...n,pitches:Mt(n.pitches)}),children:o?b(`이 선수로 시작`,`Play ball`):b(`구종을 3개 골라 주세요`,`Pick 3 pitches`)})]})})}function Rt({angle:e,left:t}){let n=e*Math.PI/180,r=t?1:-1,i=16+r*Math.cos(n)*11,a=12-Math.sin(n)*11;return(0,$.jsxs)(`svg`,{viewBox:`0 0 32 32`,width:`32`,height:`32`,"aria-hidden":!0,children:[(0,$.jsx)(`circle`,{cx:`16`,cy:`6`,r:`3.2`,fill:`currentColor`}),(0,$.jsx)(`path`,{d:`M16 10 V21 M16 21 L12 30 M16 21 L20 30`,stroke:`currentColor`,strokeWidth:`2.4`,fill:`none`,strokeLinecap:`square`}),(0,$.jsx)(`path`,{d:`M16 12 L${16-r*5} 18`,stroke:`currentColor`,strokeWidth:`2`,opacity:`0.55`}),(0,$.jsx)(`path`,{d:`M16 12 L${i.toFixed(1)} ${a.toFixed(1)}`,stroke:`#ffe27a`,strokeWidth:`2.6`,strokeLinecap:`round`}),(0,$.jsx)(`circle`,{cx:i,cy:a,r:`2`,fill:`#ffffff`})]})}var zt=null;function Bt(){if(zt)return zt;let e=$e(),[t,n,r,i]=[1/0,1/0,-1/0,-1/0];for(let e=0;e<s.length;e++)for(let a=0;a<=32;a+=4){let o=Ze(a/32,e);t=Math.min(t,o.x),n=Math.min(n,o.y),r=Math.max(r,o.x+o.c.width),i=Math.max(i,o.y+o.c.height)}let a=Math.ceil(Math.max(e-t,r-e))+4;return zt={x0:Math.floor(e)-a,y0:Math.floor(n)-4,w:a*2,h:Math.ceil(i-n)+5},zt}var Vt=[2e3,500,400];function Ht({slot:e,hand:t}){let n=(0,w.useRef)(null);return(0,w.useEffect)(()=>{let r=n.current;if(!r)return;let i=Bt();r.width=i.w,r.height=i.h;let a=r.getContext(`2d`),o=n=>{let o=Ze(n,e);a.clearRect(0,0,r.width,r.height),a.save(),t&&(a.translate(r.width,0),a.scale(-1,1)),a.drawImage(o.c,o.x-i.x0,o.y-i.y0),a.restore()};if(typeof matchMedia<`u`&&matchMedia(`(prefers-reduced-motion: reduce)`).matches){o(Je);return}let[s,c,l]=Vt,u=performance.now(),d=0,f=()=>{d=requestAnimationFrame(f);let e=(performance.now()-u)%(s+c+l);o(e<s?e/s:+(e<s+c))};return f(),()=>cancelAnimationFrame(d)},[e,t]),(0,$.jsx)(`div`,{className:`preview`,"aria-hidden":!0,children:(0,$.jsx)(`canvas`,{ref:n})})}function Ut({name:e,onStep:t}){let n=(0,w.useRef)(null),[r,i]=(0,w.useState)([0,0]),a=(0,w.useRef)(null),o=(0,w.useRef)(t);o.current=t;let s=()=>{clearTimeout(a.current?.timer),a.current=null,i([0,0])};(0,w.useEffect)(()=>()=>clearTimeout(a.current?.timer),[]);let c=e=>{let t=a.current,r=n.current?.getBoundingClientRect();if(!t||!r)return;let s=r.width*.32,c=(e.clientX-(r.left+r.width/2))/s,l=(e.clientY-(r.top+r.height/2))/s,u=Math.hypot(c,l);u>1&&([c,l]=[c/u,l/u]),i([c,l]),t.mag=Math.min(1,u);let d=[Math.abs(c)>.4?Math.sign(c):0,Math.abs(l)>.4?Math.sign(l):0];if(d[0]===t.dir[0]&&d[1]===t.dir[1]||(t.dir=d,clearTimeout(t.timer),!d[0]&&!d[1]))return;o.current(d[0],d[1]);let f=()=>{let e=a.current;e&&(e.dir[0]||e.dir[1])&&(o.current(e.dir[0],e.dir[1]),e.timer=setTimeout(f,e.mag>.9?70:130))};t.timer=setTimeout(f,280)};return(0,$.jsxs)(`div`,{ref:n,className:`stick`,role:`group`,"aria-label":e,onPointerDown:e=>{e.preventDefault();try{n.current?.setPointerCapture(e.pointerId)}catch{}clearTimeout(a.current?.timer),a.current={id:e.pointerId,dir:[0,0],mag:0},c(e)},onPointerMove:e=>{a.current?.id===e.pointerId&&c(e)},onPointerUp:e=>a.current?.id===e.pointerId&&s(),onPointerCancel:e=>a.current?.id===e.pointerId&&s(),onContextMenu:e=>e.preventDefault(),children:[(0,$.jsx)(`i`,{className:`u`}),(0,$.jsx)(`i`,{className:`d`}),(0,$.jsx)(`i`,{className:`l`}),(0,$.jsx)(`i`,{className:`r`}),(0,$.jsx)(`b`,{className:`knob`,"data-on":r[0]!==0||r[1]!==0,style:{transform:`translate(${(r[0]*32).toFixed(1)}px, ${(r[1]*32).toFixed(1)}px)`}})]})}function Wt({t0:e}){let t=(0,w.useRef)(null);return(0,w.useEffect)(()=>{let n=0,r=()=>{n=requestAnimationFrame(r),t.current&&(t.current.style.left=`${St(e,performance.now())*100}%`)};return n=requestAnimationFrame(r),()=>cancelAnimationFrame(n)},[e]),(0,$.jsxs)(Gt,{"aria-hidden":!0,children:[(0,$.jsx)(`span`,{className:`sweet`}),(0,$.jsx)(`i`,{ref:t})]})}var Gt=t.div`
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
`;function Kt(e,t,n){let r=Ne(1)-Ne(0),i=Pe(0)-Pe(1),a=Array.from({length:10},(e,t)=>Math.round(I([-Fe.x+t*r,R.y0,R.z]).x)),o=Array.from({length:10},(e,t)=>Math.round(I([0,Fe.y1-t*i,R.z]).y)),s=(e,t,n,r)=>({x:a[e],y:o[t],w:a[n]-a[e],h:o[r]-o[t]}),c=s(0,0,9,9),l=s(2,2,7,7);if(t>=0||n>=0){e.fillStyle=`rgba(200, 240, 255, 0.06)`,e.fillRect(c.x,c.y,c.w,c.h),e.fillStyle=`rgba(235, 248, 255, 0.13)`;for(let t of a)e.fillRect(t,c.y,1,c.h);for(let t of o)e.fillRect(c.x,t,c.w,1)}if(e.fillStyle=`rgba(200, 240, 255, 0.10)`,e.fillRect(l.x,l.y,l.w,l.h),n>=0){let t=n%9,r=Math.floor(n/9),i=(e,n)=>s(Math.max(0,t-n),Math.max(0,r-e),Math.min(9,t+n+1),Math.min(9,r+e+1));for(let[t,n,r]of[[2,2,.06],[1,1,.12],[0,1,.32]]){let a=i(t,n);e.fillStyle=`rgba(255, 226, 122, ${r})`,e.fillRect(a.x,a.y,a.w,a.h)}}e.fillStyle=`rgba(235, 248, 255, 0.75)`,e.fillRect(l.x,l.y,l.w,1),e.fillRect(l.x,l.y+l.h-1,l.w,1),e.fillRect(l.x,l.y,1,l.h),e.fillRect(l.x+l.w-1,l.y,1,l.h),e.fillStyle=`rgba(235, 248, 255, 0.2)`;for(let t=3;t<7;t++)e.fillRect(a[t],l.y,1,l.h),e.fillRect(l.x,o[t],l.w,1);if(t>=0){let n=s(t%9,Math.floor(t/9),t%9+1,Math.floor(t/9)+1);e.fillStyle=`#0b1f3a`,e.fillRect(n.x-1,n.y-1,n.w+3,n.h+3),e.fillStyle=`#ffd36b`,e.fillRect(n.x,n.y,n.w+1,n.h+1),e.fillStyle=`#0b1f3a`,e.fillRect(n.x+2,n.y+2,Math.max(1,n.w-3),Math.max(1,n.h-3))}}function qt(e,t,n){let r=fe(t.pitch),i=C(t.pitch),a=ze(t.pitch),o=a*1e3,s=(n-t.release)/o,c=t.release+o;if(s<0)return;let l=ue(t.pitch),u=p(t.pitch),d=e=>Be(r,i,Math.min(1,e)*a,a,l,u);if(s<=1||!t.outcome){if(s>1.35)return;let i=d(s),a=I(i),o=ot(i);e.fillStyle=`rgba(30, 60, 100, 0.35)`,e.fillRect(Math.round(o.x-o.w/2),Math.round(o.y),Math.round(o.w),1);for(let t=1;t<=7;t++){let n=I(d(Math.max(0,s-t*.035)));e.fillStyle=`rgba(255, 255, 255, ${.42-t*.05})`;let r=Math.max(.8,.037*n.s*.75);e.fillRect(Math.round(n.x-r),Math.round(n.y-r),Math.round(r*2),Math.round(r*2))}Q(e,a.x,a.y,Math.max(1.6,.037*a.s*1.15),ht[r],(n-t.release)/gt[r]);return}let f=V(i),m=t.outcome?wt(t.outcome,t.spray,t.swing?.hand??0):null,h=(n-c)/1e3;if(m){if(h<.12){let t=I(f);e.fillStyle=`rgba(255, 246, 208, 0.9)`;for(let n=0;n<10;n++){let r=n/10*Math.PI*2;e.fillRect(Math.round(t.x+Math.cos(r)*9),Math.round(t.y+Math.sin(r)*9),2,2)}}if(h<1.7){let t=[f[0]+m[0]*h,Math.max(0,f[1]+m[1]*h-4.9*h*h),f[2]+m[2]*h],n=I(t),r=ot(t);e.fillStyle=`rgba(30, 60, 100, 0.3)`,e.fillRect(Math.round(r.x-r.w/2),Math.round(r.y),Math.round(r.w),1),n.z>.5&&Q(e,n.x,n.y,.037*n.s,0,h*40)}}else if(h<.65){let t=I(f),n=.13*t.s;e.fillStyle=`#3a2210`,e.beginPath(),e.arc(t.x,t.y+1,n+1,0,Math.PI*2),e.fill(),e.fillStyle=`#8a5a32`,e.beginPath(),e.arc(t.x,t.y+1,n,0,Math.PI*2),e.fill(),e.fillStyle=`#a46a3a`,e.beginPath(),e.arc(t.x-n*.3,t.y-n*.2,n*.5,0,Math.PI*2),e.fill(),Q(e,t.x,t.y,.037*t.s,-1);let r=n+3+Math.min(5,h*60);e.fillStyle=`rgba(255, 255, 255, 0.6)`,e.fillRect(Math.round(t.x-r-3),Math.round(t.y),3,1),e.fillRect(Math.round(t.x+r),Math.round(t.y),3,1)}}function Jt({label:e,n:t,of:n,tone:r}){return(0,$.jsxs)(`span`,{className:`dots`,"data-tone":r,"aria-label":`${e} ${t}`,children:[(0,$.jsx)(`small`,{children:e}),Array.from({length:n},(e,n)=>(0,$.jsx)(`i`,{"data-on":n<t},n))]})}var Yt=t.div`
  ${me}

  .card {
    display: flex;
    flex-direction: column;
    gap: 0.85em;
    width: min(36rem, 100%);
    max-height: calc(100dvh - 2em);
    overflow-y: auto;
    padding: 1.1em 1.1em 0.9em;
    ${y}
  }
  header {
    small {
      font-size: 0.7em;
      letter-spacing: 0.2em;
      color: ${i.iceDeep};
    }
    h2 {
      margin: 0.1em 0 0.15em;
      font-size: 1.3em;
      color: ${i.ice};
    }
    p {
      margin: 0;
      font-size: 0.8em;
      color: ${i.sub};
    }
  }
  h3 {
    margin: 0 0 0.45em;
    font-size: 0.85em;
    font-weight: normal;
    color: ${i.sub};
    b {
      margin-left: 0.3em;
      color: #ffd36b;
    }
    b[data-full='true'] {
      color: ${i.accent};
    }
  }
  button {
    border: 0;
    font: inherit;
    cursor: pointer;
    color: ${i.sub};
    background: ${i.panelDeep};
    ${S(i.line)}
    -webkit-tap-highlight-color: transparent;
  }
  /* 고른 것: 밝은 테두리 + 조금 밝은 바탕 */
  button[data-on='true'] {
    color: ${i.ice};
    background: #16305a;
    ${S(i.accent)}
  }

  /* 투수 미리 보기 + 손 고르기 */
  .top {
    display: flex;
    gap: 0.9em;
    align-items: stretch;
  }
  .preview {
    display: flex;
    align-items: flex-end;
    justify-content: center;
    width: 6.5em;
    flex: none;
    padding: 0.3em 0 0.2em;
    /* 마운드 (얼음빛 흙더미) 위에 */
    background:
      radial-gradient(ellipse 60% 14% at 50% 92%, #9fbcd6 0 98%, transparent),
      linear-gradient(#173560, #0d2142);
    ${S(i.line)}
    canvas {
      height: 7.5em;
      image-rendering: pixelated;
    }
  }
  .hands {
    flex: 1;
    display: flex;
    flex-direction: column;
    justify-content: center;
    gap: 0.5em;
  }
  .pair {
    display: flex;
    align-items: center;
    gap: 0.6em;
    > span {
      width: 2.4em;
      font-size: 0.8em;
      color: ${i.sub};
    }
    > div {
      flex: 1;
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 6px;
    }
    button {
      min-height: 42px;
      font-size: 0.92em;
    }
  }
  .top-speed {
    margin: 0;
    font-size: 0.75em;
    color: ${i.faint};
    b {
      font-size: 1.25em;
      color: #ffe27a;
    }
  }

  /* 투구 폼: 팔 각도 그림 카드 넷 */
  .slots {
    display: grid;
    grid-template-columns: repeat(4, 1fr);
    gap: 6px;
    button {
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 0.15em;
      padding: 0.45em 0.1em 0.4em;
      font-size: 0.8em;
    }
  }
  .note {
    margin: 0.55em 0 0;
    min-height: 2.6em;
    font-size: 0.78em;
    line-height: 1.35;
    color: ${i.text};
  }

  /* 구종: 무리마다 한 줄 (이름표 + 카드 다섯 칸 자리), 카드는 이름 · 한 줄 설명 · 구속 */
  .pitches {
    display: flex;
    flex-direction: column;
    gap: 7px;
  }
  .family {
    > span {
      display: block;
      margin-bottom: 3px;
      font-size: 0.68em;
      letter-spacing: 0.05em;
      color: ${i.iceDeep};
    }
    > div {
      display: grid;
      grid-template-columns: repeat(5, 1fr);
      gap: 5px;
    }
    button {
      display: flex;
      flex-direction: column;
      align-items: flex-start;
      gap: 0.1em;
      padding: 0.4em 0.45em;
      text-align: left;
      b {
        font-size: 0.88em;
        font-weight: normal;
        white-space: nowrap;
      }
      small {
        font-size: 0.64em;
        color: ${i.faint};
      }
      i {
        font-style: normal;
        font-size: 0.68em;
        color: ${i.sub};
      }
    }
    button[data-on='true'] {
      i {
        color: #ffe27a;
      }
      small {
        color: ${i.sub};
      }
    }
  }
  ${x} {
    padding: 0.6em;
    .card {
      padding: 0.8em 0.75em 0.7em;
      gap: 0.6em;
    }
    header p {
      display: none;
    }
    .note {
      min-height: 0;
    }
    .preview canvas {
      height: 5.4em;
    }
    .note {
      font-size: 0.72em;
    }
    /* 구종: 무리 이름표는 줄 왼쪽에 (세로 자리를 아낌), 카드는 한 줄 설명을 빼고 짧게 */
    .pitches {
      gap: 5px;
    }
    .family {
      display: grid;
      grid-template-columns: 2.6em 1fr;
      align-items: center;
      gap: 4px;
      > span {
        margin: 0;
        font-size: 0.62em;
        line-height: 1.2;
        word-break: keep-all;
      }
      > div {
        gap: 4px;
      }
    }
    .family button {
      padding: 0.3em 0.25em;
      b {
        font-size: 0.74em;
        letter-spacing: -0.04em;
      }
      i {
        font-size: 0.6em;
      }
      small {
        display: none;
      }
    }
  }
`,Xt=t.div`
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
    color: ${i.sub};
  }
`,Zt=t.div`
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
    color: ${i.sub};
    background: rgba(13, 26, 51, 0.85);
    ${S(i.line)}
  }
  button[aria-checked='true'] {
    color: ${i.ice};
    ${S(i.accent)}
  }
  kbd {
    padding: 0 0.3em;
    font: inherit;
    font-size: 0.85em;
    color: ${i.ink};
    background: ${i.sub};
  }
  button[aria-checked='true'] kbd {
    background: ${i.ice};
  }
  .throw {
    justify-content: center;
    color: ${i.ink};
    background: ${i.ice};
    ${S(`#ffffff`)}
  }
  /* 휴대폰: 위쪽 한 줄로 작게 (경기장을 덜 가리게) */
  ${x} {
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
`,Qt=t.div`
  display: flex;
  align-items: stretch;
  gap: 0.8em;
  width: 100%;
  max-width: 28rem;
  padding: 0 0.3em;
  button {
    border: 0;
    font: inherit;
    color: ${i.text};
    cursor: pointer;
    touch-action: manipulation;
    -webkit-tap-highlight-color: transparent;
    -webkit-touch-callout: none;
    user-select: none;
    background: ${i.panel};
    ${S(i.lineStrong,i.panelDeep)}
    &:disabled {
      opacity: 0.45;
      cursor: default;
    }
  }
  .types {
    flex: none;
    width: 8.5em;
    display: flex;
    flex-direction: column;
    gap: 8px;
    button {
      flex: 1;
      min-height: 40px;
      font-size: 0.92em;
    }
    button[data-on='true'] {
      color: ${i.ink};
      background: #ffe27a;
      ${S(`#ffffff`,`#b88a2a`)}
    }
  }
  .throw {
    flex: 1;
    min-height: 132px;
    font-size: 1.4em;
    background: #1a3a66;
    &:active:not(:disabled) {
      color: ${i.ink};
      background: ${i.ice};
      transform: translateY(3px);
    }
  }
`,$t=t.div`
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
    color: ${i.text};
    cursor: pointer;
    touch-action: none;
    -webkit-tap-highlight-color: transparent;
    -webkit-touch-callout: none;
    user-select: none;
    background: ${i.panel};
    ${S(i.lineStrong,i.panelDeep)}
  }
  /* 조이스틱: 둥근 판 + 네 방향 눈금 + 손잡이 */
  .stick {
    position: relative;
    flex: none;
    width: 132px;
    height: 132px;
    border-radius: 50%;
    touch-action: none;
    user-select: none;
    -webkit-user-select: none;
    -webkit-touch-callout: none;
    background: radial-gradient(circle, #16305a 0 52%, #0e2244 53% 100%);
    box-shadow:
      0 0 0 2px ${i.lineStrong},
      0 0 0 4px ${i.panelDeep},
      inset 0 4px 0 rgba(0, 0, 0, 0.25);
    > i {
      position: absolute;
      width: 0;
      height: 0;
      border: 6px solid transparent;
      opacity: 0.7;
    }
    .u {
      top: 7px;
      left: calc(50% - 6px);
      border-bottom-color: ${i.iceDeep};
    }
    .d {
      bottom: 7px;
      left: calc(50% - 6px);
      border-top-color: ${i.iceDeep};
    }
    .l {
      left: 7px;
      top: calc(50% - 6px);
      border-right-color: ${i.iceDeep};
    }
    .r {
      right: 7px;
      top: calc(50% - 6px);
      border-left-color: ${i.iceDeep};
    }
    .knob {
      position: absolute;
      left: calc(50% - 28px);
      top: calc(50% - 28px);
      width: 56px;
      height: 56px;
      border-radius: 50%;
      pointer-events: none;
      background: radial-gradient(
        circle at 38% 34%,
        #ffffff 0 18%,
        ${i.ice} 19% 62%,
        ${i.iceDeep} 63%
      );
      box-shadow:
        0 0 0 2px #ffffff,
        0 5px 0 0 #2b5a86;
      transition: transform 0.08s;
    }
    .knob[data-on='true'] {
      transition: none;
      background: radial-gradient(
        circle at 38% 34%,
        #ffffff 0 18%,
        #ffe27a 19% 62%,
        #d9a93a 63%
      );
    }
  }
  .swing {
    flex: 1;
    min-height: 132px;
    font-size: 1.4em;
    background: #1a3a66;
    &:active:not(:disabled) {
      color: ${i.ink};
      background: ${i.ice};
      transform: translateY(3px);
    }
    &:disabled {
      opacity: 0.45;
    }
  }
`,en=t.div`
  position: absolute;
  bottom: 0.4em;
  padding: 0.15em 0.5em;
  font-size: 0.72em;
  color: ${i.text};
  background: rgba(8, 19, 41, 0.78);
  ${S(i.lineStrong)}
  pointer-events: none;
  &[data-side='left'] {
    left: 0.5em;
  }
  &[data-side='right'] {
    right: 0.5em;
  }
  b {
    color: #ffe27a;
    font-weight: normal;
  }
`,tn=t.div`
  position: absolute;
  right: 0.5em;
  /* 위쪽 구종·노림 단추 아래 */
  top: 3.4em;
  display: grid;
  grid-template-columns: auto auto;
  align-items: baseline;
  column-gap: 0.2em;
  padding: 0.25em 0.6em 0.3em;
  color: ${i.text};
  background: rgba(8, 19, 41, 0.86);
  ${S(`#ffe27a`)}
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
    color: ${i.sub};
  }
  span {
    grid-column: 1 / -1;
    font-size: 0.72em;
    color: ${i.sub};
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
`,nn=t.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  width: 100%;
  padding: 0 0.3em;
  font-size: 0.8em;
  color: ${i.sub};
  .left {
    font-variant-numeric: tabular-nums;
    color: ${i.ice};
  }
  .last {
    color: #ffe27a;
  }
  .left[data-hurry='true'] {
    color: ${i.red};
    animation: hurry 0.5s steps(2) infinite;
  }
  @keyframes hurry {
    50% {
      opacity: 0.35;
    }
  }
  b {
    font-weight: 400;
    color: ${i.text};
  }
  @media (prefers-reduced-motion: reduce) {
    .left[data-hurry='true'] {
      animation: none;
    }
  }
`,rn=t.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.6em;
  width: 100%;
  padding: 0.35em 0.7em;
  font-size: 0.85em;
  background: ${i.panel};
  ${S(i.line)}
  .inn {
    color: ${i.ice};
    small {
      color: ${i.sub};
    }
  }
  .score {
    display: flex;
    gap: 0.8em;
    span[data-me='true'] {
      color: ${i.ice};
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
      color: ${i.sub};
    }
    i {
      width: 7px;
      height: 7px;
      background: ${i.panelDeep};
      ${S(i.line)}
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
      background: ${i.panelDeep};
      ${S(i.line)}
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
`;export{It as default};