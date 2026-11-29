import { PDFDocument, StandardFonts } from "pdf-lib";
import { GlobalWorkerOptions, getDocument } from "pdfjs-dist/build/pdf.mjs";

GlobalWorkerOptions.workerSrc = new URL("pdfjs-dist/build/pdf.worker.min.mjs", import.meta.url).toString();
const scale = 2;
const width = 612;
const height = 792;

function canvas(w, h) {
  const sheet = document.createElement("canvas");
  sheet.width = Math.ceil(w);
  sheet.height = Math.ceil(h);
  return sheet;
}

async function pages(bytes) {
  const task = getDocument({data: bytes, isEvalSupported:false, useSystemFonts:true});
  try {
    const pdf = await task.promise;
    const sheets = [];
    for (let i = 1; i <= pdf.numPages; i++) {
      const page = await pdf.getPage(i);
      const viewport = page.getViewport({scale});
      const sheet = canvas(viewport.width, viewport.height);
      await page.render({canvasContext:sheet.getContext("2d"), viewport}).promise;
      sheet.setAttribute("role","img");
      sheet.setAttribute("aria-label", "Résumé page " + i);
      sheets.push(sheet);
    }
    return sheets;
  } finally { await task.destroy(); }
}

export async function loadOriginal(source) {
  const bytes = Uint8Array.from(atob(source.pdf), c => c.charCodeAt(0));
  const sheets = await pages(bytes.slice());
  const slices = new Map();
  for (const {key, page, top, height:h} of source.layout) {
    const sheet = canvas(width * scale, h * scale);
    sheet.getContext("2d").drawImage(sheets[page], 0, Math.round(top*scale), sheet.width, sheet.height,
      0, 0, sheet.width, sheet.height);
    slices.set(key, {image:sheet.toDataURL(), height:h});
  }
  return {sheets, slices, bytes};
}

function textLines(text, kind) {
  const ctx = canvas(1,1).getContext("2d");
  const rows = [];
  for (const [index, paragraph] of text.split("\n").entries()) {
    const name = kind === "name";
    const centered = name || kind === "contact";
    const indent = centered ? 38 : paragraph.startsWith("•") ? 62 : 47;
    const size = name ? 24 : 10.5;
    const bold = name || (!centered && index === 0);
    const font = (bold ? "bold " : "") + size + 'px "Times New Roman", serif';
    ctx.font = font;
    const maxWidth = width - indent - (centered ? indent : 36);
    let line = "";
    function emit() { rows.push({text:line,indent,centered,font,size}); line = ""; }
    for (const word of paragraph.trim().split(/\s+/)) {
      if (line && ctx.measureText(line+" "+word).width > maxWidth) emit();
      if (ctx.measureText(word).width > maxWidth) {
        for (const char of word) {
          if (line && ctx.measureText(line+char).width > maxWidth) emit();
          line += char;
        }
      } else { line += (line ? " " : "") + word; }
    }
    emit();
  }
  return rows;
}

export async function renderDraft(original, draft, seed, header, focused=false) {
  const doc = await PDFDocument.create();
  const regular=await doc.embedFont(StandardFonts.TimesRoman);
  const bold=await doc.embedFont(StandardFonts.TimesRomanBold);
  let page, y;
  function newPage() { page=doc.addPage([width,height]); y=31; }
  newPage();
  async function slice(key, following=0) {
    const part=original.slices.get(key);
    if (y+part.height+following>height-30) newPage();
    const image=await doc.embedPng(part.image);
    page.drawImage(image,{x:0,y:height-y-part.height,width,height:part.height});
    y+=part.height;
  }
  async function changed(text, kind) {
    for (const row of textLines(text,kind)) {
      const h=row.size+4;
      if (y+h>height-30) newPage();
      const font=row.font.startsWith("bold")?bold:regular;
      try {
        const lineWidth=font.widthOfTextAtSize(row.text,row.size);
        if (lineWidth<=width-row.indent-30) {
          page.drawText(row.text,{x:row.centered?(width-lineWidth)/2:row.indent,y:height-y-row.size-1,size:row.size,font});
          y+=h;
          continue;
        }
      } catch { /* Preserve glyphs outside the built-in PDF font using the browser font. */ }
      const sheet=canvas(width*scale,h*scale);
      const ctx=sheet.getContext("2d");
      ctx.scale(scale,scale);
      ctx.font=row.font;
      ctx.textAlign=row.centered?"center":"left";
      ctx.fillText(row.text,row.centered?width/2:row.indent,row.size+1);
      const image=await doc.embedPng(sheet.toDataURL());
      page.drawImage(image,{x:0,y:height-y-h,width,height:h});
      y+=h;
    }
    y+=4;
  }
  for (const field of ["name","contact"]) {
    if (!focused && draft[field]===header[field]) await slice(field);
    else if (draft[field].trim()) await changed(draft[field],field);
  }
  for (const section of Object.keys(seed)) {
    const items=draft[section].filter(item=>item.trim());
    if (!items.length) continue;
    if (!focused && section==="Projects" && y>height/2) newPage();
    const first=seed[section].indexOf(items[0]);
    if (focused) {
      if (y+48>height-30) newPage();
      page.drawText(section,{x:36,y:height-y-13,size:13,font:bold});
      page.drawLine({start:{x:36,y:height-y-16},end:{x:576,y:height-y-16},thickness:0.5});
      y+=22;
    } else await slice(section,first<0?18:original.slices.get(section+"/"+first).height);
    for (const item of items) {
      const index=seed[section].indexOf(item);
      if (!focused && index>=0) await slice(section+"/"+index);
      else await changed(item,section);
    }
  }
  const bytes=await doc.save();
  return {bytes,sheets:await pages(bytes.slice())};
}

