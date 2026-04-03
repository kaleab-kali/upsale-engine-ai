import { useState, useEffect, useRef } from "react";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from "recharts";

/* ═══ THEME ═══ */
const themes = {
  light: {
    bg: "#FDFBF7", surface: "#FFFFFF", surfaceAlt: "#F5F0E8", border: "#E8E0D4",
    text: "#3B3632", textSoft: "#7A7067", textMuted: "#C2B8AA",
    mint: "#1DB68C", mintSoft: "rgba(29,182,140,0.08)", mintText: "#0E8A66",
    amber: "#D4956A", amberSoft: "rgba(212,149,106,0.08)", amberText: "#B07A4E",
    coral: "#E8734A", coralSoft: "rgba(232,115,74,0.08)", coralText: "#C45A32",
    lav: "#A78BDB", lavSoft: "rgba(167,139,219,0.08)", lavText: "#8266B8",
    headerBg: "#3B3632", headerText: "#F5F0E8",
  },
  dark: {
    bg: "#1A1816", surface: "#242120", surfaceAlt: "#2E2A28", border: "#3D3835",
    text: "#E8E0D4", textSoft: "#A09488", textMuted: "#6B6058",
    mint: "#2ED9A4", mintSoft: "rgba(46,217,164,0.1)", mintText: "#2ED9A4",
    amber: "#E8AD7A", amberSoft: "rgba(232,173,122,0.1)", amberText: "#E8AD7A",
    coral: "#F08A66", coralSoft: "rgba(240,138,102,0.1)", coralText: "#F08A66",
    lav: "#BFA3E8", lavSoft: "rgba(191,163,232,0.1)", lavText: "#BFA3E8",
    headerBg: "#242120", headerText: "#E8E0D4",
  }
};

/* ═══ DATA ═══ */
const SERVICES=[
  {id:"massage",n:"Full Body Massage",p:45,d:"Spa"},{id:"facial",n:"Herbal Facial",p:35,d:"Spa"},
  {id:"dinner",n:"Lakeside Dinner",p:28,d:"F&B"},{id:"breakfast",n:"Breakfast Buffet",p:14,d:"F&B"},
  {id:"monastery",n:"Monastery Tour",p:85,d:"Activities"},{id:"coffee",n:"Coffee Ceremony",p:18,d:"Activities"},
  {id:"kayak",n:"Kayak Rental",p:15,d:"Activities"},{id:"kids",n:"Kids Adventure",p:20,d:"Activities"},
  {id:"late",n:"Late Checkout",p:25,d:"Front Desk"},{id:"laundry",n:"Express Laundry",p:12,d:"Housekeeping"},
];
const TRIGGERS=[
  {id:"spa",l:"Asking about spa",c:"wellness interest",bp:75},
  {id:"tours",l:"Asking about tours",c:"cultural exploration",bp:85},
  {id:"coffee",l:"Interested in coffee",c:"Ethiopian culture",bp:35},
  {id:"dining",l:"Ordered room service",c:"dining upsell",bp:55},
  {id:"pool",l:"Relaxing at pool",c:"cabana upgrade",bp:30},
  {id:"kids",l:"Kids are bored",c:"family entertainment",bp:20},
  {id:"checkout",l:"Checking out tomorrow",c:"loyalty moment",bp:0},
  {id:"tired",l:"Arrived tired",c:"recovery offer",bp:40},
  {id:"celebrate",l:"Celebrating",c:"special occasion",bp:120},
  {id:"business",l:"Working late",c:"executive wind-down",bp:25},
];
const OFFERS={spa:{t:"Lake Tana Wellness Retreat",d:"90-minute massage with Ethiopian herbal oils and steam room."},tours:{t:"Sacred Monasteries Tour",d:"Private boat to island monastery with guide and gourmet lunch."},coffee:{t:"Buna Cultural Experience",d:"Traditional roasting ceremony with injera dinner for two."},dining:{t:"Sunset Dinner for Two",d:"Lakeside Ethiopian-fusion meal with Axumite wine pairing."},pool:{t:"Poolside Cabana Upgrade",d:"Private cabana, fruit platter, two signature cocktails."},kids:{t:"Kids Lake Explorer",d:"Nature walk, basket-weaving, lakeside lunch."},checkout:{t:"Welcome Back Offer",d:"20% off next direct booking plus room upgrade."},tired:{t:"Recovery Spa Express",d:"30-min massage, eucalyptus steam, fresh juice."},celebrate:{t:"Romance Package",d:"Rose petals, champagne, couples massage, candlelit dinner."},business:{t:"Executive Wind-Down",d:"Craft cocktails, lake-view lounge, morning laundry."}};
const ROOMS=[{id:"standard",n:"Standard Garden",r:65},{id:"deluxe",n:"Deluxe Lake View",r:95},{id:"suite",n:"Premium Suite",r:150},{id:"villa",n:"Lakefront Villa",r:220}];
const NATS=["Ethiopian","German","American","Japanese","French","British","Chinese","Brazilian","Kenyan","Indian"];
const PURPOSES=["Leisure","Business","Conference","Transit","Honeymoon"];
const CHANNELS=["Direct","Booking.com","Expedia","Walk-in"];

/* ═══ ENGINE ═══ */
function cp(base,occ){if(!base)return{f:0,b:0,disc:0,r:"Loyalty — complimentary"};let m=occ<40?.70:occ<55?.80:occ<75?.90:occ<86?1:1.15;return{f:Math.round(base*m),b:base,disc:Math.max(0,Math.round((1-m)*100)),r:occ<40?`Low (${occ}%) −30%`:occ<55?`Below avg (${occ}%) −20%`:occ<75?`Normal (${occ}%) −10%`:occ<86?`Good (${occ}%)—standard`:`High (${occ}%) +15%`};}
function gvs(g){let s=Math.min(35,Math.round((g.ts/Math.max(g.ni,1))/5));s+=Math.round((g.anc/Math.max(g.ts,1))*30);if(g.uo>0)s+=Math.round((g.ua/g.uo)*15);s+=g.ch==="Direct"?12:g.ch==="Walk-in"?8:4;s+=Math.min(8,g.ni*2);return Math.min(100,Math.max(0,s));}
let _id=200;
function buildR(g,tr,occ){const o=OFFERS[tr.id];const pr=cp(tr.bp,occ);const vis=(g.pv?.length||0)+1;const isR=vis>1;const apo=g.pv?.flatMap(v=>v.of||[])||[];const loved=[...new Set(apo.filter(x=>x.a).map(x=>x.t))];const disliked=[...new Set(apo.filter(x=>!x.a).map(x=>x.t))];const fs=[...new Set(g.pv?.flatMap(v=>v.sv||[])||[])];const steps=[];
steps.push({l:"Profile",t:`${g.nm}, ${g.nat} ${g.pur.toLowerCase()}. ${g.rm}, ${g.ni}N. Spend $${g.ts}. GVS ${g.gvs}.`});
if(isR){const lt=(g.pv?.reduce((s,v)=>s+v.sp,0)||0)+g.ts;steps.push({l:`Visit #${vis}`,t:`Returning. Lifetime $${lt}. ${g.loy} tier. ${fs.length?`Loves: ${fs.slice(0,3).join(", ")}.`:""}`});if(loved.length||disliked.length){let ins=loved.length?`Accepted: ${loved.join(", ")}. `:"";ins+=disliked.length?`Declined: ${disliked.join(", ")}. `:"";ins+=vis>=3?"VIP — offer exclusive new experience.":"Upgrade what they enjoyed.";steps.push({l:"History",t:ins});}}
steps.push({l:"Segment",t:`${g.nat==="Ethiopian"?"Domestic":["German","French","British"].includes(g.nat)?"European":"International"} ${g.pur.toLowerCase()} — ~${55+Math.floor(Math.random()*25)}% accept rate.`});
steps.push({l:"Capacity",t:`${occ}% occupancy. ${tr.id==="spa"?"Spa 3/5 free.":"Department available."}`});
steps.push({l:"Price",t:`$${pr.b} base → ${pr.r} → $${pr.f}${pr.disc?` (−${pr.disc}%)`:""}`});
const conf=Math.min(95,45+(g.gvs>60?15:0)+(isR?12:0)+(occ<60?8:0)+Math.floor(Math.random()*15));
let dec=`"${o.t}" at $${pr.f}. ${conf}% confidence.`;if(isR&&fs.length)dec+=` Personalized: loves ${fs[0]}.`;
steps.push({l:"Decision",t:dec});
return{steps,offer:{title:o.t,desc:o.d,price:pr.f,orig:pr.b,disc:pr.disc,reason:pr.r,conf,tid:tr.id}};}

/* ═══ INIT ═══ */
function init(){const a=[
{id:"G1",nm:"Abebe Tekle",nat:"Ethiopian",rm:"Deluxe Lake View",rt:95,ni:3,pur:"Business",ch:"Direct",sv:[{n:"Breakfast Buffet",p:14,t:"7:30"}],anc:14,ts:299,rr:285,uo:0,ua:0,gvs:0,loy:"none",st:"in",of:[],pv:[]},
{id:"G2",nm:"Yuki Tanaka",nat:"Japanese",rm:"Standard Garden",rt:65,ni:1,pur:"Transit",ch:"Expedia",sv:[],anc:0,ts:65,rr:65,uo:0,ua:0,gvs:0,loy:"none",st:"in",of:[],pv:[]},
{id:"G3",nm:"Pierre Dubois",nat:"French",rm:"Lakefront Villa",rt:220,ni:7,pur:"Honeymoon",ch:"Direct",sv:[{n:"Full Body Massage",p:45,t:"11:00"},{n:"Lakeside Dinner",p:28,t:"19:00"}],anc:73,ts:1613,rr:1540,uo:1,ua:1,gvs:0,loy:"gold",st:"in",of:[{title:"Romance Package",price:110,a:true,tid:"celebrate"}],pv:[{ni:5,rm:"Lakefront Villa",sp:1400,sv:["Massage","Dinner","Kayak"],of:[{t:"Celebration Package",a:true}]}]},
{id:"G4",nm:"Emily Chen",nat:"Chinese",rm:"Deluxe Lake View",rt:95,ni:3,pur:"Leisure",ch:"Booking.com",sv:[{n:"Coffee Ceremony",p:18,t:"15:00"}],anc:18,ts:303,rr:285,uo:0,ua:0,gvs:0,loy:"none",st:"in",of:[],pv:[]},
];a.forEach(g=>{g.gvs=gvs(g)});
const db=[
{id:"D1",nm:"Sara Mueller",nat:"German",pur:"Leisure",loy:"silver",gvs:72,pv:[{ni:3,rm:"Deluxe",sp:480,sv:["Massage","Breakfast"],of:[{t:"Spa Package",a:true},{t:"Dinner",a:true}]},{ni:4,rm:"Suite",sp:720,sv:["Massage","Facial","Coffee"],of:[{t:"Wellness Retreat",a:true},{t:"Monastery Tour",a:false}]}],ls:{ni:4,rm:"Suite",sp:720,sv:["Massage","Facial","Coffee"],of:[{t:"Wellness Retreat",a:true},{t:"Monastery Tour",a:false}]}},
{id:"D2",nm:"James Carter",nat:"American",pur:"Business",loy:"bronze",gvs:48,pv:[{ni:2,rm:"Standard",sp:180,sv:["Breakfast","Laundry"],of:[{t:"Executive Wind-Down",a:true}]}],ls:{ni:2,rm:"Standard",sp:180,sv:["Breakfast","Laundry"],of:[{t:"Executive Wind-Down",a:true}]}},
{id:"D3",nm:"Meron Alemu",nat:"Ethiopian",pur:"Leisure",loy:"gold",gvs:85,pv:[{ni:5,rm:"Suite",sp:950,sv:["Massage","Dinner","Coffee","Kayak"],of:[{t:"Wellness Retreat",a:true},{t:"Sunset Dinner",a:true}]},{ni:3,rm:"Villa",sp:820,sv:["Facial","Monastery","Coffee"],of:[{t:"Romance Package",a:true}]},{ni:4,rm:"Suite",sp:780,sv:["Massage","Dinner"],of:[{t:"Spa Package",a:true},{t:"Kids Explorer",a:false}]}],ls:{ni:4,rm:"Suite",sp:780,sv:["Massage","Dinner"],of:[{t:"Spa Package",a:true},{t:"Kids Explorer",a:false}]}},
];return{a,db};}

/* ═══ APP ═══ */
export default function App(){
  const[dark,setDark]=useState(false);
  const t=dark?themes.dark:themes.light;
  const{a:initA,db:initDB}=init();
  const[pg,setPg]=useState("dash");
  const[gs,setGs]=useState(initA);
  const[gdb,setGdb]=useState(initDB);
  const[sid,setSid]=useState(null);
  const[occ,setOcc]=useState(68);
  const[aof,setAof]=useState([]);
  const[rsn,setRsn]=useState(null);
  const[rs,setRs]=useState(-1);
  const[ofr,setOfr]=useState(null);
  const[sci,setSci]=useState(false);
  const[sco,setSco]=useState(null);
  const[srch,setSrch]=useState("");
  const[cin,setCin]=useState("");
  const[cinat,setCinat]=useState("Ethiopian");
  const[cirm,setCirm]=useState("deluxe");
  const[cini,setCini]=useState(3);
  const[cipur,setCipur]=useState("Leisure");
  const[cich,setCich]=useState("Direct");
  const[chat,setChat]=useState("");
  const[uid,setUid]=useState(null);

  const sel=gs.find(g=>g.id===sid);
  const ug=gs.find(g=>g.id===uid);
  const inh=gs.filter(g=>g.st==="in");
  const tRev=gs.reduce((s,g)=>s+g.ts,0);
  const uRev=aof.filter(o=>o.a).reduce((s,o)=>s+(o.price||0),0);
  const aGvs=inh.length?Math.round(inh.reduce((s,g)=>s+g.gvs,0)/inh.length):0;
  const fdb=gdb.filter(g=>g.nm.toLowerCase().includes(srch.toLowerCase()));

  const addS=(gid,sid)=>{const sv=SERVICES.find(x=>x.id===sid);setGs(p=>p.map(g=>{if(g.id!==gid)return g;const u={...g,sv:[...g.sv,{n:sv.n,p:sv.p,t:new Date().toLocaleTimeString([],{hour:"2-digit",minute:"2-digit"})}],ts:g.ts+sv.p,anc:g.anc+sv.p};u.gvs=gvs(u);return u;}));};
  const trig=(gid,idx)=>{const g=gs.find(x=>x.id===gid);if(!g)return;const tr=TRIGGERS[idx];const res=buildR(g,tr,occ);setRsn(res);setRs(0);setOfr(null);setGs(p=>p.map(x=>x.id===gid?{...x,uo:x.uo+1}:x));let step=0;const go=()=>{step++;setRs(step);if(step<res.steps.length)setTimeout(go,550);else setOfr(res.offer);};setTimeout(go,550);};
  const acc=(gid)=>{if(!ofr)return;setGs(p=>p.map(g=>{if(g.id!==gid)return g;const u={...g,ts:g.ts+(ofr.price||0),anc:g.anc+(ofr.price||0),ua:g.ua+1,of:[...g.of,{title:ofr.title,price:ofr.price,a:true,tid:ofr.tid}]};if(ofr.tid==="checkout")u.loy=u.gvs>=75?"gold":u.gvs>=55?"silver":"bronze";u.gvs=gvs(u);return u;}));setAof(p=>[...p,{...ofr,a:true,gn:gs.find(x=>x.id===gid)?.nm}]);setOfr(null);setRsn(null);};
  const dec=(gid)=>{if(!ofr)return;setGs(p=>p.map(g=>g.id===gid?{...g,of:[...g.of,{title:ofr.title,price:ofr.price,a:false,tid:ofr.tid}]}:g));setAof(p=>[...p,{...ofr,a:false,gn:gs.find(x=>x.id===gid)?.nm}]);setOfr(null);setRsn(null);};
  const co=(gid)=>{const g=gs.find(x=>x.id===gid);if(!g)return;const v=gvs(g);const tier=v>=75?"gold":v>=55?"silver":"bronze";const ltv=Math.round(g.ts*3.3*(1+(g.pv?.length||0)*.4));setSco({...g,fGvs:v,tier,ltv,ancP:g.ts>0?Math.round(g.anc/g.ts*100):0});setGdb(p=>[...p,{id:g.id,nm:g.nm,nat:g.nat,pur:g.pur,loy:tier,gvs:v,pv:[...(g.pv||[]),{ni:g.ni,rm:g.rm,sp:g.ts,sv:g.sv.map(x=>x.n),of:g.of.map(x=>({t:x.title,a:x.a}))}],ls:{ni:g.ni,rm:g.rm,sp:g.ts,sv:g.sv.map(x=>x.n),of:g.of.map(x=>({t:x.title,a:x.a}))}}]);setGs(p=>p.map(x=>x.id===gid?{...x,st:"out",gvs:v,loy:tier}:x));};
  const newG=()=>{_id++;const rm=ROOMS.find(r=>r.id===cirm);const g={id:`G${_id}`,nm:cin||`Guest ${_id}`,nat:cinat,rm:rm.n,rt:rm.r,ni:cini,pur:cipur,ch:cich,ts:rm.r*cini,rr:rm.r*cini,anc:0,sv:[],uo:0,ua:0,gvs:0,loy:"none",st:"in",of:[],pv:[]};g.gvs=gvs(g);setGs(p=>[g,...p.filter(x=>x.st==="in")]);setSid(g.id);setSci(false);setPg("prof");setRsn(null);setOfr(null);setCin("");};
  const retG=(d)=>{_id++;const rm=ROOMS[Math.floor(Math.random()*ROOMS.length)];const ni=Math.floor(Math.random()*4)+2;const ap=[...(d.pv||[])];if(d.ls)ap.push(d.ls);const g={id:`G${_id}`,nm:d.nm,nat:d.nat,rm:rm.n,rt:rm.r,ni,pur:d.pur,ch:"Direct",ts:rm.r*ni,rr:rm.r*ni,anc:0,sv:[],uo:0,ua:0,gvs:0,loy:d.loy,st:"in",of:[],pv:ap};g.gvs=gvs(g);setGs(p=>[g,...p.filter(x=>x.st==="in")]);setSid(g.id);setSci(false);setPg("prof");setRsn(null);setOfr(null);setSrch("");};

  // CSS variable injection
  const cssVars = Object.entries(t).reduce((acc,[k,v])=>`${acc}--${k}:${v};`,"");

  const Label=({children,color})=><div style={{fontSize:10,letterSpacing:3,textTransform:"uppercase",color:color||t.textMuted,marginBottom:6}}>{children}</div>;
  const Num=({children,color,size})=><div style={{fontFamily:"'Playfair Display',Georgia,serif",fontSize:size||28,letterSpacing:-1,color:color||t.text}}>{children}</div>;
  const Pill=({children,bg,fg})=><span style={{fontSize:9,letterSpacing:1.5,padding:"4px 10px",borderRadius:20,background:bg||t.surfaceAlt,color:fg||t.textSoft,display:"inline-block"}}>{children}</span>;

  return(<div style={{[`--css`]:cssVars,minHeight:"100vh",background:t.bg,color:t.text,fontFamily:"system-ui,-apple-system,sans-serif",transition:"background .3s, color .3s"}}>
    <link href="https://fonts.googleapis.com/css2?family=Playfair+Display:wght@400;500&display=swap" rel="stylesheet"/>

    {/* ═══ HEADER ═══ */}
    <header style={{background:t.headerBg,transition:"background .3s"}}>
      <div style={{maxWidth:1100,margin:"0 auto",padding:"10px 20px",display:"flex",alignItems:"center",justifyContent:"space-between"}}>
        <div style={{display:"flex",alignItems:"center",gap:12}}>
          <span style={{fontFamily:"'Playfair Display',Georgia,serif",fontSize:22,color:t.headerText,letterSpacing:1}}>luxai</span>
          <div style={{width:1,height:18,background:t.textMuted,opacity:.4}}/>
          <span style={{fontSize:8,letterSpacing:3,color:t.textMuted}}>REVENUE INTELLIGENCE</span>
        </div>
        <div style={{display:"flex",alignItems:"center",gap:16}}>
          <div style={{display:"flex",alignItems:"center",gap:6,fontSize:11,color:t.textMuted}}>
            <span>Occ</span>
            <input type="range" min={30} max={95} value={occ} onChange={e=>setOcc(+e.target.value)} style={{width:60,accentColor:t.amber}}/>
            <span style={{color:t.amber,fontWeight:500,width:28}}>{occ}%</span>
          </div>
          {/* Dark/Light toggle */}
          <button onClick={()=>setDark(!dark)} style={{width:32,height:18,borderRadius:9,background:dark?t.mint:t.border,border:"none",cursor:"pointer",position:"relative",transition:"background .3s"}}>
            <div style={{width:14,height:14,borderRadius:7,background:"white",position:"absolute",top:2,left:dark?16:2,transition:"left .3s"}}/>
          </button>
          <button onClick={()=>setSci(true)} style={{padding:"7px 14px",borderRadius:6,fontSize:12,border:"none",cursor:"pointer",background:t.mint,color:"white",fontWeight:500}}>+ Check In</button>
        </div>
      </div>
    </header>

    {/* ═══ NAV ═══ */}
    <nav style={{background:t.surface,borderBottom:`1px solid ${t.border}`,position:"sticky",top:0,zIndex:40,transition:"background .3s"}}>
      <div style={{maxWidth:1100,margin:"0 auto",padding:"0 20px",display:"flex",gap:0}}>
        {[["dash","Dashboard"],["upsell","AI Upsell Engine"],["prof","Guest Profiles"],["rev","Revenue"]].map(([id,lbl])=>(
          <button key={id} onClick={()=>setPg(id)} style={{padding:"12px 16px",fontSize:12,fontWeight:500,border:"none",cursor:"pointer",background:"transparent",color:pg===id?t.mint:t.textSoft,borderBottom:pg===id?`2px solid ${t.mint}`:"2px solid transparent",transition:"all .15s"}}>{lbl}</button>
        ))}
      </div>
    </nav>

    <main style={{maxWidth:1100,margin:"0 auto",padding:"24px 20px"}}>

    {/* ═══ DASHBOARD ═══ */}
    {pg==="dash"&&<div style={{display:"flex",flexDirection:"column",gap:24}}>
      {/* Asymmetric stat layout — NOT the usual 3-column grid */}
      <div style={{display:"grid",gridTemplateColumns:"1fr 1fr 1fr",gap:16}}>
        <div style={{background:t.surface,borderRadius:10,padding:"24px 20px",border:`1px solid ${t.border}`,gridRow:"span 2"}}>
          <Label>Total revenue</Label>
          <Num size={44}>${tRev.toLocaleString()}</Num>
          <div style={{fontSize:12,color:t.mint,marginTop:8}}>{inh.length} active guests</div>
          <div style={{marginTop:20,height:1,background:t.border}}/>
          <div style={{marginTop:16}}>
            <Label>Upsell captured</Label>
            <Num size={32} color={t.amber}>${uRev}</Num>
            <div style={{fontSize:11,color:t.textSoft,marginTop:4}}>{aof.filter(o=>o.a).length} offers accepted</div>
          </div>
        </div>
        <div style={{background:t.surface,borderRadius:10,padding:"20px",border:`1px solid ${t.border}`}}>
          <Label>Avg guest value</Label>
          <div style={{display:"flex",alignItems:"baseline",gap:8}}>
            <Num size={36}>{aGvs}</Num>
            <span style={{fontSize:13,color:t.textMuted}}>/ 100</span>
          </div>
        </div>
        <div style={{background:t.surface,borderRadius:10,padding:"20px",border:`1px solid ${t.border}`}}>
          <Label>Loyalty enrolled</Label>
          <Num size={36}>{gs.filter(g=>g.loy!=="none").length}</Num>
          <div style={{fontSize:11,color:t.textSoft,marginTop:4}}>{gs.length?Math.round(gs.filter(g=>g.loy!=="none").length/gs.length*100):0}% of guests</div>
        </div>
        <div style={{background:t.surface,borderRadius:10,padding:"20px",border:`1px solid ${t.border}`,gridColumn:"span 2"}}>
          <Label>Quick action</Label>
          <div style={{fontSize:13,color:t.textSoft,marginTop:4}}>
            {gdb.length} past guests in database. Try: <button onClick={()=>setSci(true)} style={{background:"none",border:"none",color:t.lav,cursor:"pointer",fontWeight:500,fontSize:13,textDecoration:"underline"}}>check in "Sara" or "Meron"</button> as returning guests to see AI use their history.
          </div>
        </div>
      </div>

      {/* Guest list */}
      <div style={{background:t.surface,borderRadius:10,border:`1px solid ${t.border}`}}>
        <div style={{padding:"14px 20px",borderBottom:`1px solid ${t.border}`}}>
          <Label>Active guests — click to view</Label>
        </div>
        {inh.map((g,i)=>(
          <button key={g.id} onClick={()=>{setSid(g.id);setPg("prof");setRsn(null);setOfr(null);}} style={{width:"100%",textAlign:"left",padding:"14px 20px",display:"grid",gridTemplateColumns:"40px 1fr auto",gap:14,alignItems:"center",borderBottom:`1px solid ${t.border}`,background:"transparent",border:"none",borderBottom:`1px solid ${t.border}`,cursor:"pointer",transition:"background .1s",color:t.text}}>
            <div style={{width:40,height:40,borderRadius:10,display:"flex",alignItems:"center",justifyContent:"center",fontSize:13,fontWeight:500,fontFamily:"'Playfair Display',Georgia,serif",background:g.gvs>=65?t.mintSoft:g.gvs>=40?t.amberSoft:t.surfaceAlt,color:g.gvs>=65?t.mintText:g.gvs>=40?t.amberText:t.textSoft}}>{g.gvs}</div>
            <div>
              <div style={{fontSize:14,fontWeight:500}}>{g.nm}
                {g.pv?.length>0&&<Pill bg={t.lavSoft} fg={t.lavText}>Visit #{(g.pv?.length||0)+1}</Pill>}
              </div>
              <div style={{fontSize:11,color:t.textMuted,marginTop:2}}>{g.rm} · {g.nat} · {g.pur}</div>
            </div>
            <div style={{textAlign:"right"}}>
              <div style={{fontFamily:"'Playfair Display',Georgia,serif",fontSize:16,color:t.mintText}}>${g.ts}</div>
              {g.loy!=="none"&&<Pill bg={g.loy==="gold"?t.mintSoft:t.surfaceAlt} fg={g.loy==="gold"?t.mintText:t.textSoft}>{g.loy}</Pill>}
            </div>
          </button>
        ))}
      </div>
    </div>}

    {/* ═══ AI UPSELL ENGINE ═══ */}
    {pg==="upsell"&&<div style={{display:"flex",flexDirection:"column",gap:20}}>
      <div>
        <div style={{fontFamily:"'Playfair Display',Georgia,serif",fontSize:24,marginBottom:4}}>AI Upsell Engine</div>
        <div style={{fontSize:13,color:t.textSoft}}>Select a guest, describe the moment, watch the AI reason and generate an offer.</div>
      </div>

      {/* Guest selector */}
      <div style={{background:t.surface,borderRadius:10,padding:20,border:`1px solid ${t.border}`}}>
        <Label>Step 1 — select guest</Label>
        <select value={uid||""} onChange={e=>{setUid(e.target.value);setRsn(null);setOfr(null);}} style={{width:"100%",padding:"12px 14px",borderRadius:8,border:`1px solid ${t.border}`,background:t.bg,fontSize:13,color:t.text,outline:"none"}}>
          <option value="">Choose a guest...</option>
          {inh.map(g=><option key={g.id} value={g.id}>{g.nm} — {g.rm} · GVS {g.gvs}{g.pv?.length>0?` · Visit #${g.pv.length+1}`:""}</option>)}
        </select>
        {ug&&<div style={{fontSize:12,color:t.textSoft,marginTop:8}}>
          {ug.nat} · {ug.pur} · ${ug.ts} total {ug.pv?.length>0&&<Pill bg={t.lavSoft} fg={t.lavText}>Returning · {ug.pv.length} past visits</Pill>}
        </div>}
      </div>

      {ug&&<>
        {/* Triggers + chat */}
        <div style={{background:t.surface,borderRadius:10,padding:20,border:`1px solid ${t.amber}`,borderWidth:1}}>
          <div style={{display:"flex",alignItems:"center",gap:8,marginBottom:4}}>
            <div style={{width:8,height:8,borderRadius:4,background:t.amber}}/>
            <Label color={t.amberText}>Step 2 — what is the guest doing?</Label>
          </div>
          <div style={{fontSize:12,color:t.textSoft,marginBottom:14}}>Click a situation or type your own below.</div>
          <div style={{display:"grid",gridTemplateColumns:"1fr 1fr 1fr",gap:6}}>
            {TRIGGERS.map((tr,i)=>(
              <button key={tr.id} onClick={()=>trig(uid,i)} disabled={rsn&&rs>=0&&rs<(rsn?.steps?.length||99)} style={{padding:"10px 12px",borderRadius:8,fontSize:12,border:`1px solid ${t.border}`,background:t.bg,cursor:"pointer",textAlign:"left",color:t.text,opacity:rsn&&rs>=0&&rs<(rsn?.steps?.length||99)?0.3:1,transition:"all .1s"}}>
                <div style={{fontWeight:500}}>{tr.l}</div>
                <div style={{fontSize:10,color:t.textMuted,marginTop:2}}>{tr.c}</div>
              </button>
            ))}
          </div>
          <div style={{display:"flex",gap:8,marginTop:14}}>
            <input type="text" value={chat} onChange={e=>setChat(e.target.value)} placeholder="Or describe: 'Guest wants romantic dinner for anniversary...'" style={{flex:1,padding:"12px 14px",borderRadius:8,border:`1px solid ${t.border}`,background:t.bg,fontSize:12,color:t.text,outline:"none"}}/>
            <button onClick={()=>{if(chat.trim()){trig(uid,0);setChat("");}}} style={{padding:"12px 18px",borderRadius:8,fontSize:12,border:"none",cursor:"pointer",background:t.amber,color:"white",fontWeight:500}}>Ask AI</button>
          </div>
        </div>

        {/* Reasoning */}
        {rsn&&<div style={{background:t.headerBg,borderRadius:10,padding:20,transition:"background .3s"}}>
          <div style={{display:"flex",alignItems:"center",gap:8,marginBottom:14}}>
            <div style={{width:6,height:6,borderRadius:3,background:t.amber}}/>
            <Label color={t.amber}>AI reasoning</Label>
          </div>
          {rsn.steps.slice(0,rs).map((st,i)=>(
            <div key={i} style={{display:"flex",gap:10,marginBottom:8,fontSize:12,animation:`fadeIn .3s ease ${i*0.1}s both`}}>
              <span style={{color:t.headerText,fontWeight:500,minWidth:70,flexShrink:0}}>{st.l}</span>
              <span style={{color:t.textMuted}}>{st.t}</span>
            </div>
          ))}
          {rs>=0&&rs<rsn.steps.length&&<div style={{display:"flex",alignItems:"center",gap:6,fontSize:12,color:t.amber}}>
            <div style={{width:6,height:6,borderRadius:3,background:t.amber,animation:"pulse 1s infinite"}}/>Analyzing...
          </div>}
        </div>}

        {/* Offer */}
        {ofr&&<div style={{background:t.surface,borderRadius:10,padding:28,border:`1px solid ${t.border}`}}>
          <div style={{display:"flex",alignItems:"center",gap:8,marginBottom:16}}>
            <div style={{width:8,height:8,borderRadius:4,background:t.amber}}/>
            <Label color={t.amberText}>AI offer</Label>
          </div>
          <div style={{fontFamily:"'Playfair Display',Georgia,serif",fontSize:24,letterSpacing:-0.5}}>{ofr.title}</div>
          <div style={{fontSize:13,color:t.textSoft,marginTop:8}}>{ofr.desc}</div>
          <div style={{display:"flex",gap:32,marginTop:24,alignItems:"baseline"}}>
            <div>
              <div style={{fontFamily:"'Playfair Display',Georgia,serif",fontSize:40,letterSpacing:-2}}>${ofr.price}</div>
              {ofr.disc>0&&<div style={{fontSize:11,color:t.textMuted}}><span style={{textDecoration:"line-through"}}>${ofr.orig}</span> — {ofr.disc}% off</div>}
            </div>
            <div style={{width:1,height:40,background:t.border}}/>
            <div>
              <div style={{fontFamily:"'Playfair Display',Georgia,serif",fontSize:40,letterSpacing:-2,color:t.mintText}}>{ofr.conf}%</div>
              <div style={{fontSize:11,color:t.textMuted}}>confidence</div>
            </div>
          </div>
          <div style={{fontSize:11,color:t.textSoft,marginTop:16,padding:12,background:t.surfaceAlt,borderRadius:6}}>{ofr.reason}</div>
          <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:10,marginTop:24}}>
            <button onClick={()=>acc(uid)} style={{padding:14,borderRadius:8,fontSize:13,border:"none",cursor:"pointer",background:t.mint,color:"white",fontWeight:500}}>Accept +${ofr.price}</button>
            <button onClick={()=>dec(uid)} style={{padding:14,borderRadius:8,fontSize:13,border:`1px solid ${t.border}`,cursor:"pointer",background:t.bg,color:t.textSoft}}>Decline</button>
          </div>
        </div>}
      </>}
      {!uid&&<div style={{padding:60,textAlign:"center",color:t.textMuted}}>Select a guest above to start.</div>}
    </div>}

    {/* ═══ GUEST PROFILE ═══ */}
    {pg==="prof"&&sel&&sel.st==="in"&&<div style={{display:"flex",flexDirection:"column",gap:16}}>
      <button onClick={()=>setPg("dash")} style={{fontSize:11,color:t.textMuted,background:"none",border:"none",cursor:"pointer",textAlign:"left",padding:0}}>← Dashboard</button>

      {/* Header — asymmetric */}
      <div style={{display:"grid",gridTemplateColumns:"1fr auto",gap:20,background:t.surface,borderRadius:10,padding:24,border:`1px solid ${t.border}`}}>
        <div>
          <div style={{display:"flex",alignItems:"center",gap:10,flexWrap:"wrap"}}>
            <span style={{fontFamily:"'Playfair Display',Georgia,serif",fontSize:22}}>{sel.nm}</span>
            {sel.loy!=="none"&&<Pill bg={sel.loy==="gold"?t.mintSoft:t.surfaceAlt} fg={sel.loy==="gold"?t.mintText:t.textSoft}>{sel.loy}</Pill>}
            {sel.pv?.length>0&&<Pill bg={t.lavSoft} fg={t.lavText}>Returning · Visit #{(sel.pv?.length||0)+1}</Pill>}
          </div>
          <div style={{fontSize:12,color:t.textSoft,marginTop:6}}>{sel.nat} · {sel.pur} · {sel.ch} · {sel.rm} · {sel.ni}N @ ${sel.rt}</div>
          {sel.pv?.length>0&&<div style={{marginTop:12,padding:12,borderRadius:8,background:t.lavSoft,fontSize:11,color:t.lavText}}>
            {sel.pv.map((pv,i)=><div key={i}>Visit {i+1}: {pv.ni}N {pv.rm}, ${pv.sp}. {pv.sv?.join(", ")}. {pv.of?.filter(o=>o.a).map(o=>o.t).join(", ")||""}</div>)}
          </div>}
        </div>
        <div style={{textAlign:"right"}}>
          <div style={{fontFamily:"'Playfair Display',Georgia,serif",fontSize:48,letterSpacing:-2,color:sel.gvs>=65?t.mintText:sel.gvs>=40?t.amberText:t.textMuted}}>{sel.gvs}</div>
          <div style={{fontSize:10,color:t.textMuted,letterSpacing:2}}>GVS · {sel.gvs>=75?"GOLD":sel.gvs>=55?"SILVER":sel.gvs>=40?"BRONZE":"BUILDING"}</div>
        </div>
      </div>

      {/* Revenue row */}
      <div style={{display:"grid",gridTemplateColumns:"repeat(4,1fr)",gap:1,background:t.border,borderRadius:10,overflow:"hidden"}}>
        {[["Total",`$${sel.ts}`,t.mintText],["Room",`$${sel.rr}`,t.text],["Ancillary",`$${sel.anc}`,t.amberText],["Ratio",`${sel.ts?Math.round(sel.anc/sel.ts*100):0}%`,t.text]].map(([l,v,c],i)=>(
          <div key={i} style={{padding:16,background:t.surface,textAlign:"center"}}>
            <div style={{fontFamily:"'Playfair Display',Georgia,serif",fontSize:18,color:c}}>{v}</div>
            <div style={{fontSize:9,letterSpacing:2,color:t.textMuted,textTransform:"uppercase",marginTop:4}}>{l}</div>
          </div>
        ))}
      </div>

      <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:16}}>
        {/* Services */}
        <div style={{background:t.surface,borderRadius:10,padding:16,border:`1px solid ${t.border}`}}>
          <Label>Add service</Label>
          <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:4}}>
            {SERVICES.map(sv=>(
              <button key={sv.id} onClick={()=>addS(sid,sv.id)} style={{padding:"8px 10px",borderRadius:6,fontSize:11,border:`1px solid ${t.border}`,background:t.bg,cursor:"pointer",textAlign:"left",display:"flex",justifyContent:"space-between",color:t.text,transition:"all .1s"}}>
                <span>{sv.n}</span><span style={{color:t.mintText,fontWeight:500}}>${sv.p}</span>
              </button>
            ))}
          </div>
        </div>
        {/* Folio */}
        <div style={{background:t.surface,borderRadius:10,padding:16,border:`1px solid ${t.border}`}}>
          <Label>Folio</Label>
          <div style={{fontSize:11}}>
            <div style={{display:"flex",justifyContent:"space-between",padding:"4px 0",color:t.textMuted}}>Room × {sel.ni}N<span>${sel.rr}</span></div>
            {sel.sv.map((sv,i)=><div key={i} style={{display:"flex",justifyContent:"space-between",padding:"4px 0",color:t.textSoft}}>{sv.n}<span style={{color:t.mintText}}>${sv.p}</span></div>)}
            {sel.of.filter(o=>o.a&&o.price>0).map((o,i)=><div key={`o${i}`} style={{display:"flex",justifyContent:"space-between",padding:"4px 0",color:t.amberText}}>{o.title}<span>${o.price}</span></div>)}
            <div style={{display:"flex",justifyContent:"space-between",padding:"8px 0",marginTop:6,borderTop:`1px solid ${t.border}`,fontWeight:500,color:t.mintText}}>Total<span>${sel.ts}</span></div>
          </div>
        </div>
      </div>

      <div style={{display:"flex",gap:8,justifyContent:"flex-end"}}>
        {sel.loy==="none"&&<button onClick={()=>{const tier=sel.gvs>=75?"gold":sel.gvs>=55?"silver":"bronze";setGs(p=>p.map(g=>g.id===sid?{...g,loy:tier}:g));}} style={{padding:"10px 18px",borderRadius:6,fontSize:12,border:"none",cursor:"pointer",background:t.lavSoft,color:t.lavText,fontWeight:500}}>Enroll loyalty</button>}
        <button onClick={()=>co(sid)} style={{padding:"10px 18px",borderRadius:6,fontSize:12,border:"none",cursor:"pointer",background:t.headerBg,color:t.textMuted,fontWeight:500}}>Process checkout</button>
      </div>
    </div>}
    {pg==="prof"&&sel&&sel.st==="out"&&<div style={{padding:60,textAlign:"center"}}><div style={{fontFamily:"'Playfair Display',Georgia,serif",fontSize:20}}>Checked out</div><div style={{color:t.textSoft,marginTop:8}}>Click "+ Check In" → search "{sel.nm}" to test returning guest.</div><button onClick={()=>setPg("dash")} style={{marginTop:16,padding:"10px 18px",borderRadius:6,fontSize:12,border:"none",cursor:"pointer",background:t.headerBg,color:t.textMuted}}>← Dashboard</button></div>}
    {pg==="prof"&&!sel&&<div style={{padding:60,textAlign:"center"}}><div style={{fontFamily:"'Playfair Display',Georgia,serif",fontSize:20}}>Select a guest</div><button onClick={()=>setPg("dash")} style={{marginTop:12,padding:"10px 18px",borderRadius:6,fontSize:12,border:"none",cursor:"pointer",background:t.mint,color:"white"}}>Dashboard</button></div>}

    {/* ═══ REVENUE ═══ */}
    {pg==="rev"&&<div style={{display:"flex",flexDirection:"column",gap:20}}>
      <div style={{fontFamily:"'Playfair Display',Georgia,serif",fontSize:24}}>Revenue Intelligence</div>
      <div style={{display:"grid",gridTemplateColumns:"1fr 1fr 1fr",gap:1,background:t.border,borderRadius:10,overflow:"hidden"}}>
        <div style={{padding:20,background:t.surface}}><Label>Offers</Label><Num>{aof.length}</Num></div>
        <div style={{padding:20,background:t.surface}}><Label>Accept rate</Label><Num color={t.mintText}>{aof.length?`${Math.round(aof.filter(o=>o.a).length/aof.length*100)}%`:"—"}</Num></div>
        <div style={{padding:20,background:t.surface}}><Label>Upsell $</Label><Num color={t.amberText}>${uRev}</Num></div>
      </div>
      <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:16}}>
        <div style={{background:t.surface,borderRadius:10,padding:20,border:`1px solid ${t.border}`}}>
          <Label>Room rates at {occ}% occupancy</Label>
          {ROOMS.map(r=>{const p=cp(r.r,occ);return(
            <div key={r.id} style={{display:"flex",justifyContent:"space-between",padding:"10px 0",borderBottom:`1px solid ${t.border}`}}>
              <div><div style={{fontSize:13,fontWeight:500}}>{r.n}</div><div style={{fontSize:10,color:t.textMuted}}>{p.r}</div></div>
              <div><span style={{fontFamily:"'Playfair Display',Georgia,serif",fontSize:18,color:t.mintText}}>${p.f}</span>{p.disc>0&&<span style={{fontSize:10,color:t.textMuted,marginLeft:4,textDecoration:"line-through"}}>${r.r}</span>}</div>
            </div>);})}
        </div>
        <div style={{background:t.surface,borderRadius:10,padding:20,border:`1px solid ${t.border}`}}>
          <Label>Next week forecast</Label>
          <ResponsiveContainer width="100%" height={140}>
            <BarChart data={[{d:"M",o:Math.max(20,occ-16)},{d:"T",o:Math.max(20,occ-23)},{d:"W",o:Math.max(20,occ-7)},{d:"Th",o:Math.min(98,occ+10)},{d:"F",o:Math.min(98,occ+20)},{d:"Sa",o:Math.min(98,occ+24)},{d:"Su",o:Math.min(98,occ+17)}]}>
              <XAxis dataKey="d" tick={{fontSize:10,fill:t.textMuted}} axisLine={false} tickLine={false}/><YAxis tick={{fontSize:9,fill:t.textMuted}} axisLine={false} tickLine={false} domain={[0,100]} tickFormatter={v=>`${v}%`}/>
              <Tooltip contentStyle={{borderRadius:6,fontSize:10,background:t.surface,border:`1px solid ${t.border}`,color:t.text}}/>
              <Bar dataKey="o" radius={[4,4,0,0]} barSize={18}>{[occ-16,occ-23,occ-7,occ+10,occ+20,occ+24,occ+17].map((v,i)=><Cell key={i} fill={Math.max(20,Math.min(98,v))<50?t.coral:Math.max(20,Math.min(98,v))<70?t.amber:t.mint}/>)}</Bar>
            </BarChart>
          </ResponsiveContainer>
          <div style={{marginTop:8,padding:10,borderRadius:6,background:t.amberSoft,fontSize:11,color:t.amberText}}>
            {occ<50?"Low midweek — launch flash sale for past guests. Maximize ancillary.":occ<70?"Moderate — 15% returning guest discount. Push tours and coffee.":"Strong — hold rates. Focus premium upsells."}
          </div>
        </div>
      </div>
      {aof.length>0&&<div style={{background:t.surface,borderRadius:10,padding:20,border:`1px solid ${t.border}`}}>
        <Label>Offer history</Label>
        {aof.map((o,i)=><div key={i} style={{display:"flex",justifyContent:"space-between",padding:"8px 0",borderBottom:`1px solid ${t.border}`,fontSize:12}}>
          <span><span style={{fontWeight:500}}>{o.title}</span> <span style={{color:t.textMuted}}>→ {o.gn}</span></span>
          <span><span style={{fontWeight:500}}>${o.price}</span> <Pill bg={o.a?t.mintSoft:t.coralSoft} fg={o.a?t.mintText:t.coralText}>{o.a?"accepted":"declined"}</Pill></span>
        </div>)}
      </div>}
    </div>}

    </main>

    {/* ═══ CHECK-IN ═══ */}
    {sci&&<div onClick={e=>e.target===e.currentTarget&&setSci(false)} style={{position:"fixed",inset:0,background:"rgba(0,0,0,.5)",display:"flex",alignItems:"center",justifyContent:"center",zIndex:50,padding:16}}>
      <div style={{background:t.surface,borderRadius:14,width:"100%",maxWidth:460,padding:28,maxHeight:"90vh",overflowY:"auto",color:t.text}}>
        <div style={{fontFamily:"'Playfair Display',Georgia,serif",fontSize:22,marginBottom:20}}>Check in guest</div>
        {gdb.length>0&&<div style={{marginBottom:24,padding:16,borderRadius:10,background:t.lavSoft}}>
          <Label color={t.lavText}>Search returning guests ({gdb.length})</Label>
          <input type="text" value={srch} onChange={e=>setSrch(e.target.value)} placeholder='Try "Sara" or "Meron"' style={{width:"100%",padding:"10px 14px",borderRadius:8,border:`1px solid ${t.lav}33`,background:t.surface,fontSize:13,color:t.text,outline:"none",boxSizing:"border-box"}}/>
          {srch&&fdb.length>0&&<div style={{marginTop:8,display:"flex",flexDirection:"column",gap:4}}>
            {fdb.map(g=><button key={g.id} onClick={()=>retG(g)} style={{width:"100%",textAlign:"left",padding:"10px 14px",borderRadius:8,border:`1px solid ${t.lav}33`,background:t.surface,cursor:"pointer",fontSize:11,color:t.text}}>
              <div style={{fontWeight:500}}>{g.nm} <span style={{color:t.lavText}}>· {g.loy} · GVS {g.gvs} · {g.pv?.length} visits</span></div>
              <div style={{color:t.textMuted,fontSize:10,marginTop:2}}>Last: {g.ls?.rm}, ${g.ls?.sp}</div>
            </button>)}
          </div>}
        </div>}
        <Label>Or register new</Label>
        <div style={{display:"flex",flexDirection:"column",gap:10}}>
          <input type="text" value={cin} onChange={e=>setCin(e.target.value)} placeholder="Guest name" style={{padding:"12px 14px",borderRadius:8,border:`1px solid ${t.border}`,background:t.bg,fontSize:13,color:t.text,outline:"none"}}/>
          <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:8}}>
            <select value={cinat} onChange={e=>setCinat(e.target.value)} style={{padding:10,borderRadius:8,border:`1px solid ${t.border}`,background:t.bg,fontSize:12,color:t.text}}>{NATS.map(n=><option key={n}>{n}</option>)}</select>
            <select value={cipur} onChange={e=>setCipur(e.target.value)} style={{padding:10,borderRadius:8,border:`1px solid ${t.border}`,background:t.bg,fontSize:12,color:t.text}}>{PURPOSES.map(p=><option key={p}>{p}</option>)}</select>
          </div>
          <div style={{display:"grid",gridTemplateColumns:"repeat(2,1fr)",gap:6}}>
            {ROOMS.map(r=><button key={r.id} onClick={()=>setCirm(r.id)} style={{padding:10,borderRadius:8,border:cirm===r.id?`2px solid ${t.mint}`:`1px solid ${t.border}`,background:cirm===r.id?t.mintSoft:t.bg,cursor:"pointer",textAlign:"left",fontSize:11,color:t.text}}>
              <div style={{fontWeight:500}}>{r.n}</div><div style={{color:t.mintText}}>${r.r}/night</div>
            </button>)}
          </div>
          <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:8,alignItems:"center"}}>
            <div style={{display:"flex",alignItems:"center",gap:8}}>
              <button onClick={()=>setCini(Math.max(1,cini-1))} style={{width:32,height:32,borderRadius:6,border:`1px solid ${t.border}`,background:t.bg,cursor:"pointer",fontSize:14,color:t.text}}>−</button>
              <span style={{fontWeight:500,fontSize:16,width:24,textAlign:"center"}}>{cini}</span>
              <button onClick={()=>setCini(Math.min(14,cini+1))} style={{width:32,height:32,borderRadius:6,border:`1px solid ${t.border}`,background:t.bg,cursor:"pointer",fontSize:14,color:t.text}}>+</button>
              <span style={{fontSize:11,color:t.textMuted}}>nights</span>
            </div>
            <select value={cich} onChange={e=>setCich(e.target.value)} style={{padding:10,borderRadius:8,border:`1px solid ${t.border}`,background:t.bg,fontSize:12,color:t.text}}>{CHANNELS.map(c=><option key={c}>{c}</option>)}</select>
          </div>
          <button onClick={newG} disabled={!cin.trim()} style={{padding:14,borderRadius:8,fontSize:13,border:"none",cursor:cin.trim()?"pointer":"default",background:cin.trim()?t.mint:"#ccc",color:"white",fontWeight:500,marginTop:4}}>Check in {cin||"..."} — ${(ROOMS.find(r=>r.id===cirm)?.r||0)*cini}</button>
          <button onClick={()=>setSci(false)} style={{background:"none",border:"none",color:t.textMuted,fontSize:12,cursor:"pointer",padding:8}}>Cancel</button>
        </div>
      </div>
    </div>}

    {/* ═══ CHECKOUT ═══ */}
    {sco&&<div style={{position:"fixed",inset:0,background:"rgba(0,0,0,.5)",display:"flex",alignItems:"center",justifyContent:"center",zIndex:50,padding:16}}>
      <div style={{background:t.surface,borderRadius:14,width:"100%",maxWidth:400,padding:28,color:t.text}}>
        <div style={{textAlign:"center",marginBottom:20}}>
          <div style={{fontFamily:"'Playfair Display',Georgia,serif",fontSize:22}}>{sco.nm}</div>
          <div style={{fontSize:11,color:t.textMuted,marginTop:4}}>{sco.pv?.length>0?`Visit #${sco.pv.length+1}`:"First visit"} complete</div>
        </div>
        <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:10,marginBottom:16}}>
          <div style={{textAlign:"center",padding:14,borderRadius:8,background:t.mintSoft}}>
            <div style={{fontFamily:"'Playfair Display',Georgia,serif",fontSize:28,color:t.mintText}}>{sco.fGvs}</div>
            <div style={{fontSize:9,letterSpacing:2,color:t.mintText,textTransform:"uppercase"}}>GVS</div>
          </div>
          <div style={{textAlign:"center",padding:14,borderRadius:8,background:t.amberSoft}}>
            <div style={{fontFamily:"'Playfair Display',Georgia,serif",fontSize:28,color:t.amberText}}>{sco.tier.toUpperCase()}</div>
            <div style={{fontSize:9,letterSpacing:2,color:t.amberText,textTransform:"uppercase"}}>Tier</div>
          </div>
        </div>
        <div style={{fontSize:11,marginBottom:16}}>
          {[["Total",`$${sco.ts}`],["Room",`$${sco.rr}`],["Ancillary",`$${sco.anc} (${sco.ancP}%)`]].map(([l,v],i)=><div key={i} style={{display:"flex",justifyContent:"space-between",padding:"4px 0"}}><span style={{color:t.textMuted}}>{l}</span><span style={{fontWeight:500}}>{v}</span></div>)}
          <div style={{display:"flex",justifyContent:"space-between",padding:"8px 0",marginTop:6,borderTop:`1px solid ${t.border}`,color:t.mintText,fontWeight:500}}>Projected LTV<span>${sco.ltv}</span></div>
        </div>
        <div style={{padding:10,borderRadius:8,background:t.lavSoft,fontSize:10,color:t.lavText,marginBottom:16}}>
          Test: click "+ Check In" → search "{sco.nm}" → AI uses this visit's data.
        </div>
        <button onClick={()=>{setSco(null);setPg("dash");setSid(null);}} style={{width:"100%",padding:12,borderRadius:8,fontSize:13,border:"none",cursor:"pointer",background:t.headerBg,color:t.textMuted}}>← Dashboard</button>
      </div>
    </div>}

    <style>{`@keyframes pulse{0%,100%{opacity:1}50%{opacity:.3}}@keyframes fadeIn{from{opacity:0;transform:translateY(4px)}to{opacity:1;transform:translateY(0)}}`}</style>
  </div>);
}
