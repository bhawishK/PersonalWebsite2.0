"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import "./resume.css";

import { baseTrack, focusedTracks, initialDraft } from "./templates";

const previousPrefix = "Previous draft · ";
const header={name:"Bhawish Kumar",contact:"github.com/bhawishK | linkedin.com/in/bhawishkumar | bhawishkumar000@gmail.com | +852 9477 2621 | Hong Kong SAR"};

function readDraft(track,sections) {
  const base=initialDraft(track,sections,header);
  const legacy=track.startsWith(previousPrefix) ? track.slice(previousPrefix.length) : null;
  const current=localStorage.getItem("personal.resume.v3."+track);
  const saved=JSON.parse(current || (legacy && (localStorage.getItem("personal.resume.v2."+legacy) || localStorage.getItem("personal.resume.v1."+legacy))) || "null");
  if (!saved) return base;
  for (const key of Object.keys(base)) {
    const value=saved[key];
    if (key in header && typeof value==="string") base[key]=value;
    else if (key in sections && Array.isArray(value) && value.every(v=>typeof v==="string")) base[key]=value;
    else if (key in sections && typeof value==="string") base[key]=value.trim()?value.split(/\n\s*\n/):[];
  }
  return base;
}

export default function Editor({sections,source}) {
  const [track,setTrack]=useState(baseTrack);
  const [draft,setDraft]=useState(null);
  const [section,setSection]=useState("Profile");
  const [index,setIndex]=useState(0);
  const [status,setStatus]=useState("");
  const [previewStatus,setPreviewStatus]=useState("Loading PDF…");
  const [previous,setPrevious]=useState([]);
  const [output,setOutput]=useState(null);
  useEffect(()=>{
    try {setPrevious(focusedTracks.filter(t=>["v1","v2"].some(v=>localStorage.getItem("personal.resume."+v+"."+t))).map(t=>previousPrefix+t));}
    catch { /* Browser storage may be disabled. */ }
  },[]);
  useEffect(()=>()=>{if(output) URL.revokeObjectURL(output.url);},[output]);
  const display=useRef(null);
  const engine=useRef(null);
  useEffect(()=>{
    try {setDraft(readDraft(track,sections));setStatus("");}
    catch {setDraft(initialDraft(track,sections,header));setStatus("Could not restore browser storage.");}
    setIndex(0);
  },[track,sections]);

  useEffect(()=>{
    if (!draft) return;
    let active=true;
    if (!engine.current) engine.current=import("./preview").then(async module=>({
      module,original:await module.loadOriginal(source)
    })).catch(error=>{engine.current=null;throw error;});
    const timer=setTimeout(async ()=>{
      try {
        setPreviewStatus("Updating PDF…");
        const {module,original}=await engine.current;
        if (!active) return;
        if (!display.current.childElementCount) display.current.replaceChildren(...original.sheets);
        const unchanged=Object.keys(header).every(k=>draft[k]===header[k]) &&
          Object.keys(sections).every(k=>JSON.stringify(sections[k])===JSON.stringify(draft[k]));
        const result=unchanged?original:await module.renderDraft(original,draft,sections,header,focusedTracks.includes(track));
        const pages=result.sheets;
        if (active) {
          display.current.replaceChildren(...pages);
          setOutput({draft,track,url:URL.createObjectURL(new Blob([result.bytes],{type:"application/pdf"}))});
          setPreviewStatus(pages.length + (pages.length===1?" page":" pages"));
        }
      } catch {if(active)setPreviewStatus("PDF preview unavailable. Reload to retry.");}
    },150);
    return ()=>{active=false;clearTimeout(timer);};
  },[draft,source,sections,track]);

  function update(field,value) {
    const next={...draft,[field]:value};
    setDraft(next);
    try {localStorage.setItem("personal.resume.v3."+track,JSON.stringify(next));setStatus("Saved in this browser");}
    catch {setStatus("Browser storage unavailable");}
  }
  const items=draft?.[section] || [];
  const selected=Math.min(index,Math.max(0,items.length-1));
  function changeEntry(value){update(section,items.map((entry,i)=>i===selected?value:entry));}

  return <div className="resumeStudio"><header><Link href="/personal">← Personal</Link><h1>Résumé editor</h1>
    <label>Template <select value={track} onChange={e=>{setDraft(null);setTrack(e.target.value);}}>{[baseTrack,...focusedTracks,...previous].map(t=><option key={t} value={t}>{t}{t===baseTrack?" · 2 pages":focusedTracks.includes(t)?" · 1 page":""}</option>)}</select></label></header>
    <div className="studioBody"><aside aria-label="Edit résumé">
      <label>Section<select value={section} onChange={e=>{setSection(e.target.value);setIndex(0);}}>
        {["Profile",...Object.keys(sections)].map(s=><option key={s}>{s}</option>)}</select></label>
      {draft && (section==="Profile"?<>
        <label>Name<input value={draft.name} onChange={e=>update("name",e.target.value)}/></label>
        <label>Contact details<textarea rows={4} value={draft.contact} onChange={e=>update("contact",e.target.value)}/></label>
      </>:<>
        {items.length>0 && <><label>Entry<select value={selected} onChange={e=>setIndex(Number(e.target.value))}>
          {items.map((v,i)=><option key={i} value={i}>{i+1}. {v.split("\n")[0].slice(0,65)||"New entry"}</option>)}</select></label>
          <label>Heading<input value={items[selected].split("\n")[0]} onChange={e=>changeEntry([e.target.value,...items[selected].split("\n").slice(1)].join("\n"))}/></label>
          <label>Details<textarea rows={9} value={items[selected].split("\n").slice(1).join("\n")} onChange={e=>changeEntry(items[selected].split("\n")[0]+"\n"+e.target.value)}/></label></>}
        <div className="entryActions"><button onClick={()=>{update(section,[...items,""]);setIndex(items.length);}}>Add entry</button>
        {items.length>0 && <button onClick={()=>{if(window.confirm("Remove this entry from the "+track+" draft?"))update(section,items.filter((_,i)=>i!==selected));}}>Remove entry</button>}</div>
      </>)}
      <small role="status">{status}</small>
    </aside><section className="pdfPane" aria-label="Live PDF preview"><div className="pdfBar">PDF preview
      {output && output.draft===draft && output.track===track ?
        <a className="underline" href={output.url} download={"Bhawish_Kumar_"+track.replace(/[^a-z0-9]+/gi,"_")+".pdf"}>Download PDF</a> :
        <button disabled>Preparing PDF…</button>} <span role="status">{previewStatus}</span></div>
      <div ref={display} className="pdfSheets"/></section></div></div>;
}

