import{d as T,e as z,r as F,f as K,Y as M,j as b,s as g,n as O,x as n,o as _,q as y,y as l,aA as $,aB as x,am as u,an as L,aq as c}from"./index-D5ZNOzh_.js";function N(e){return T("MuiLinearProgress",e)}z("MuiLinearProgress",["root","colorPrimary","colorSecondary","determinate","indeterminate","buffer","query","dashed","dashedColorPrimary","dashedColorSecondary","bar","bar1","bar2","barColorPrimary","barColorSecondary","bar1Indeterminate","bar1Determinate","bar1Buffer","bar2Indeterminate","bar2Buffer"]);const C=4,P=x`
  0% {
    left: -35%;
    right: 100%;
  }

  60% {
    left: 100%;
    right: -90%;
  }

  100% {
    left: 100%;
    right: -90%;
  }
`,S=typeof P!="string"?$`
        animation: ${P} 2.1s cubic-bezier(0.65, 0.815, 0.735, 0.395) infinite;
      `:null,q=x`
  0% {
    left: -200%;
    right: 100%;
  }

  60% {
    left: 107%;
    right: -8%;
  }

  100% {
    left: 107%;
    right: -8%;
  }
`,U=typeof q!="string"?$`
        animation: ${q} 2.1s cubic-bezier(0.165, 0.84, 0.44, 1) 1.15s infinite;
      `:null,I=x`
  0% {
    opacity: 1;
    background-position: 0 -23px;
  }

  60% {
    opacity: 0;
    background-position: 0 -23px;
  }

  100% {
    opacity: 1;
    background-position: -200px -23px;
  }
`,D=typeof I!="string"?$`
        animation: ${I} 3s infinite linear;
      `:null,E=e=>{const{classes:r,variant:a,color:t}=e,v={root:["root",`color${n(t)}`,a],dashed:["dashed",`dashedColor${n(t)}`],bar1:["bar","bar1",`barColor${n(t)}`,(a==="indeterminate"||a==="query")&&"bar1Indeterminate",a==="determinate"&&"bar1Determinate",a==="buffer"&&"bar1Buffer"],bar2:["bar","bar2",a!=="buffer"&&`barColor${n(t)}`,a==="buffer"&&`color${n(t)}`,(a==="indeterminate"||a==="query")&&"bar2Indeterminate",a==="buffer"&&"bar2Buffer"]};return _(v,N,r)},k=(e,r)=>e.vars?e.vars.palette.LinearProgress[`${r}Bg`]:e.palette.mode==="light"?e.lighten(e.palette[r].main,.62):e.darken(e.palette[r].main,.5),X=g("span",{name:"MuiLinearProgress",slot:"Root",overridesResolver:(e,r)=>{const{ownerState:a}=e;return[r.root,r[`color${n(a.color)}`],r[a.variant]]}})(y(({theme:e})=>({position:"relative",overflow:"hidden",display:"block",height:4,zIndex:0,"@media print":{colorAdjust:"exact"},variants:[...Object.entries(e.palette).filter(l()).map(([r])=>({props:{color:r},style:{backgroundColor:k(e,r)}})),{props:({ownerState:r})=>r.color==="inherit"&&r.variant!=="buffer",style:{"&::before":{content:'""',position:"absolute",left:0,top:0,right:0,bottom:0,backgroundColor:"currentColor",opacity:.3}}},{props:{variant:"buffer"},style:{backgroundColor:"transparent"}},{props:{variant:"query"},style:{transform:"rotate(180deg)"}}]}))),Q=g("span",{name:"MuiLinearProgress",slot:"Dashed",overridesResolver:(e,r)=>{const{ownerState:a}=e;return[r.dashed,r[`dashedColor${n(a.color)}`]]}})(y(({theme:e})=>({position:"absolute",marginTop:0,height:"100%",width:"100%",backgroundSize:"10px 10px",backgroundPosition:"0 -23px",variants:[{props:{color:"inherit"},style:{opacity:.3,backgroundImage:"radial-gradient(currentColor 0%, currentColor 16%, transparent 42%)"}},...Object.entries(e.palette).filter(l()).map(([r])=>{const a=k(e,r);return{props:{color:r},style:{backgroundImage:`radial-gradient(${a} 0%, ${a} 16%, transparent 42%)`}}})]})),D||{animation:`${I} 3s infinite linear`}),V=g("span",{name:"MuiLinearProgress",slot:"Bar1",overridesResolver:(e,r)=>{const{ownerState:a}=e;return[r.bar,r.bar1,r[`barColor${n(a.color)}`],(a.variant==="indeterminate"||a.variant==="query")&&r.bar1Indeterminate,a.variant==="determinate"&&r.bar1Determinate,a.variant==="buffer"&&r.bar1Buffer]}})(y(({theme:e})=>({width:"100%",position:"absolute",left:0,bottom:0,top:0,transition:"transform 0.2s linear",transformOrigin:"left",variants:[{props:{color:"inherit"},style:{backgroundColor:"currentColor"}},...Object.entries(e.palette).filter(l()).map(([r])=>({props:{color:r},style:{backgroundColor:(e.vars||e).palette[r].main}})),{props:{variant:"determinate"},style:{transition:`transform .${C}s linear`}},{props:{variant:"buffer"},style:{zIndex:1,transition:`transform .${C}s linear`}},{props:({ownerState:r})=>r.variant==="indeterminate"||r.variant==="query",style:{width:"auto"}},{props:({ownerState:r})=>r.variant==="indeterminate"||r.variant==="query",style:S||{animation:`${P} 2.1s cubic-bezier(0.65, 0.815, 0.735, 0.395) infinite`}}]}))),Y=g("span",{name:"MuiLinearProgress",slot:"Bar2",overridesResolver:(e,r)=>{const{ownerState:a}=e;return[r.bar,r.bar2,r[`barColor${n(a.color)}`],(a.variant==="indeterminate"||a.variant==="query")&&r.bar2Indeterminate,a.variant==="buffer"&&r.bar2Buffer]}})(y(({theme:e})=>({width:"100%",position:"absolute",left:0,bottom:0,top:0,transition:"transform 0.2s linear",transformOrigin:"left",variants:[...Object.entries(e.palette).filter(l()).map(([r])=>({props:{color:r},style:{"--LinearProgressBar2-barColor":(e.vars||e).palette[r].main}})),{props:({ownerState:r})=>r.variant!=="buffer"&&r.color!=="inherit",style:{backgroundColor:"var(--LinearProgressBar2-barColor, currentColor)"}},{props:({ownerState:r})=>r.variant!=="buffer"&&r.color==="inherit",style:{backgroundColor:"currentColor"}},{props:{color:"inherit"},style:{opacity:.3}},...Object.entries(e.palette).filter(l()).map(([r])=>({props:{color:r,variant:"buffer"},style:{backgroundColor:k(e,r),transition:`transform .${C}s linear`}})),{props:({ownerState:r})=>r.variant==="indeterminate"||r.variant==="query",style:{width:"auto"}},{props:({ownerState:r})=>r.variant==="indeterminate"||r.variant==="query",style:U||{animation:`${q} 2.1s cubic-bezier(0.165, 0.84, 0.44, 1) 1.15s infinite`}}]}))),J=F.forwardRef(function(r,a){const t=K({props:r,name:"MuiLinearProgress"}),{className:v,color:j="primary",value:h,valueBuffer:B,variant:s="indeterminate",...w}=t,o={...t,color:j,variant:s},d=E(o),A=M(),f={},m={bar1:{},bar2:{}};if((s==="determinate"||s==="buffer")&&h!==void 0){f["aria-valuenow"]=Math.round(h),f["aria-valuemin"]=0,f["aria-valuemax"]=100;let i=h-100;A&&(i=-i),m.bar1.transform=`translateX(${i}%)`}if(s==="buffer"&&B!==void 0){let i=(B||0)-100;A&&(i=-i),m.bar2.transform=`translateX(${i}%)`}return b.jsxs(X,{className:O(d.root,v),ownerState:o,role:"progressbar",...f,ref:a,...w,children:[s==="buffer"?b.jsx(Q,{className:d.dashed,ownerState:o}):null,b.jsx(V,{className:d.bar1,ownerState:o,style:m.bar1}),s==="determinate"?null:b.jsx(Y,{className:d.bar2,ownerState:o,style:m.bar2})]})}),G="http://127.0.0.1:8000/api",p=c.create({baseURL:G,timeout:1e4,headers:{"Content-Type":"application/json"}});p.interceptors.response.use(e=>e,e=>(console.error("API Error:",e.response?.data||e.message),Promise.reject(e)));const R={users:["users"],learningInsights:["learning","insights"]},W=()=>u({queryKey:R.users,queryFn:async()=>(await p.get("/users")).data.data||[],staleTime:6e4,retry:2}),Z=()=>u({queryKey:R.learningInsights,queryFn:async()=>(await p.get("/learning/insights")).data.data||[],staleTime:300*1e3,retry:2}),rr=()=>L({mutationFn:async({family_id:e,days:r=7})=>{const{data:a}=await c.post("/api/ai/communication-analysis",{family_id:e,days:r});return a}}),er=e=>u({queryKey:["ai-insights","positive-communication-trends"],queryFn:async()=>{const{data:r}=await p.get("/ai/insights/positive-communication-trends");return r},enabled:!0,staleTime:300*1e3,refetchInterval:600*1e3}),ar=()=>u({queryKey:["ai-insights","top-engagement-activities"],queryFn:async()=>{const{data:e}=await p.get("/ai/insights/top-engagement-activities");return e},enabled:!0,staleTime:300*1e3,refetchInterval:600*1e3}),tr=()=>u({queryKey:["ai-status"],queryFn:async()=>{const{data:e}=await c.get("/api/ai/status");return e},staleTime:120*1e3,refetchInterval:300*1e3}),nr=()=>L({mutationFn:async({message:e,family_id:r,context:a})=>{const{data:t}=await c.post("/api/ai/enhanced-chatbot",{message:e,family_id:r,context:a});return t}}),ir=()=>L({mutationFn:async({text:e})=>{const{data:r}=await c.post("/api/ai/analyze-emotion",{text:e,quick_analysis:!0});return{primary_emotion:r.primary_emotion,confidence:r.confidence,sentiment_score:r.sentiment_score}}});export{J as L,Z as a,nr as b,ir as c,er as d,ar as e,rr as f,tr as g,W as u};
