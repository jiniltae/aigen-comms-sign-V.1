'use client';

import {useState, type ChangeEvent} from 'react';
import * as XLSX from 'xlsx';
import {Unzip, UnzipInflate, AsyncUnzipInflate} from 'fflate';

type Row = {slug:string;title:string;category:string;region:string;description:string;folder:string;published:boolean;secondaryCategories:string[]};
type Picture = {name:string;bytes:Uint8Array};
const validCategories = ['채널간판','스카시간판','플렉스간판','갈바간판','돌출간판','어닝','현수막','실내사인','스텐실간판','창문시트'];
const aliases:Record<string,string>={'OKM SPAIN':'0KM SPAIN','노아타투즈':'노야타투즈','백혈병협회':'백형병협회'};
const normalize=(s:string)=>s.trim().normalize('NFC').toLowerCase().replace(/\s+/g,'');
const basename=(s:string)=>s.replace(/\\/g,'/').split('/').pop()||'';
const noext=(s:string)=>s.replace(/\.[^.]+$/,'');
const photoType=(s:string)=>/\.(jpe?g|png|webp)$/i.test(s);
const text=(v:unknown)=>String(v??'').trim();
function bool(v:unknown){return /^(true|1|yes|y|공개|게시|o)$/i.test(text(v));}
function parseWorkbook(file:ArrayBuffer):Row[]{
  const book=XLSX.read(file,{type:'array',cellDates:false});
  const sheet=book.Sheets['시공사례_입력']||book.Sheets[book.SheetNames[0]];
  const data= XLSX.utils.sheet_to_json<unknown[]>(sheet,{header:1,defval:''});
  return data.slice(1).filter(r=>Array.isArray(r)&&text(r[0])&&text(r[1])).map(r=>{
    const v=r as unknown[];
    return {slug:text(v[0]),title:text(v[1]),category:text(v[2]),region:text(v[3]),description:text(v[4]),folder:text(v[5]),published:bool(v[6]),secondaryCategories:text(v[8]).split(/[,，]/).map(x=>x.trim()).filter(Boolean)};
  });
}
async function extractZip(file:File, names:Set<string>, onProgress:(s:string)=>void):Promise<Map<string,Picture[]>>{
  const photos=new Map<string,Picture[]>();
  let processed=0;
  await new Promise<void>(async(resolve,reject)=>{
    let pending=0,finished=false,failed=false;
    const check=()=>{if(finished&&pending===0&&!failed)resolve();};
    const unzip=new Unzip(entry=>{
      if(entry.name.startsWith('__MACOSX/')||entry.name.endsWith('/')||!photoType(entry.name)){entry.ondata=()=>{};entry.start();return;}
      const path=entry.name.replace(/\\/g,'/').split('/').filter(Boolean);
      const folder=path.length>=2?path[path.length-2]:'';
      if(!names.has(normalize(folder))){entry.ondata=()=>{};entry.start();return;}
      pending++;
      const chunks:Uint8Array[]=[];let total=0;
      entry.ondata=(err,chunk,final)=>{
        if(err){failed=true;reject(err);return;}
        chunks.push(chunk);total+=chunk.length;
        if(final){
          const bytes=new Uint8Array(total);let pos=0;for(const part of chunks){bytes.set(part,pos);pos+=part.length;}
          const group=photos.get(normalize(folder))||[];
          group.push({name:basename(entry.name),bytes});photos.set(normalize(folder),group);
          processed++;if(processed%25===0)onProgress(file.name+': 사진 '+processed+'장 확인');
          pending--;check();
        }
      };
      entry.start();
    });
    unzip.register(UnzipInflate);unzip.register(AsyncUnzipInflate);
    try{
      const reader=file.stream().getReader();
      while(true){const {done,value}=await reader.read();if(done)break;unzip.push(new Uint8Array(value),false);}
      unzip.push(new Uint8Array(0),true);finished=true;check();
    }catch(e){failed=true;reject(e);}
  });
  return photos;
}
export default function BulkImporter({existingSlugs,onFinished}:{existingSlugs:string[];onFinished:()=>Promise<void>}){
 const [excel,setExcel]=useState<File|null>(null);
 const [zips,setZips]=useState<File[]>([]);
 const [overrides,setOverrides]=useState<File[]>([]);
 const [status,setStatus]=useState('');const [errors,setErrors]=useState<string[]>([]);
 const [working,setWorking]=useState(false);const [preview,setPreview]=useState<Row[]>([]);
 const [confirmed,setConfirmed]=useState(false);
 async function readRows(){
   if(!excel)throw new Error('엑셀을 선택하세요.');
   const rows=parseWorkbook(await excel.arrayBuffer());
   if(!rows.length)throw new Error('엑셀에서 프로젝트를 찾지 못했습니다.');
   const seen=new Set<string>();const problems:string[]=[];
   for(const r of rows){
     if(!/^[a-z0-9-]{3,80}$/.test(r.slug))problems.push(r.title+': slug 형식 오류');
     if(seen.has(r.slug))problems.push(r.title+': 엑셀 내 slug 중복');
     seen.add(r.slug);
     if(!validCategories.includes(r.category))problems.push(r.title+': 대표 카테고리 오류');
     if(!r.folder)problems.push(r.title+': 사진 폴더명 없음');
     if(r.secondaryCategories.some(c=>!validCategories.includes(c)))problems.push(r.title+': 부카테고리 오류');
   }
   if(problems.length)throw new Error(problems.slice(0,10).join(' / '));
   setPreview(rows);return rows;
 }
 async function run(){
  setWorking(true);setErrors([]);let created=0,skipped=0;
  try{
   const rows=await readRows();if(!zips.length)throw new Error('사진 ZIP 파일을 선택하세요.');
   const folders=new Set(rows.map(r=>normalize(aliases[r.folder]||r.folder)));
   const pictures=new Map<string,Picture[]>();
   for(const zip of zips){
    setStatus(zip.name+' 분석 중…');
    const extracted=await extractZip(zip,folders,setStatus);
    for(const [key,items] of extracted)pictures.set(key,[...(pictures.get(key)||[]),...items]);
   }
   const failures:string[]=[];
   const existing=new Set(existingSlugs);
   for(const row of rows){
    if(existing.has(row.slug)){skipped++;continue;}
    const key=normalize(aliases[row.folder]||row.folder);
    const images=pictures.get(key)||[];
    if(!images.length){failures.push(row.title+': 사진 폴더 또는 이미지 없음');continue;}
    const override=overrides.find(f=>normalize(noext(f.name))===normalize(row.folder)||normalize(noext(f.name))===key|| (key===normalize('0KM SPAIN')&&normalize(noext(f.name))===normalize('0KM스페인')));
    const candidates=[...images];
    if(override)candidates.unshift({name:override.name,bytes:new Uint8Array(await override.arrayBuffer())});
    const target=normalize(row.folder);
    candidates.sort((a,b)=>Number(normalize(noext(b.name))===target)-Number(normalize(noext(a.name))===target));
    if(override){const index=candidates.findIndex(x=>x.name===override.name);if(index>0)candidates.unshift(...candidates.splice(index,1));}
    if(candidates.length>30){failures.push(row.title+': 사진 30장 초과');continue;}
    if(!confirmed){failures.push('등록 확인이 필요합니다.');break;}
    const uploaded:{url:string;alt:string}[]=[];
    let failed=false;
    for(let j=0;j<candidates.length;j++){
      const p=candidates[j];
      setStatus((created+1)+'/'+rows.length+' '+row.title+' 사진 '+(j+1)+'/'+candidates.length+' 업로드 중');
      if(p.bytes.byteLength>8*1024*1024){failures.push(row.title+': '+p.name+' 8MB 초과');failed=true;break;}
      const type=/\.png$/i.test(p.name)?'image/png':/\.webp$/i.test(p.name)?'image/webp':'image/jpeg';
      const sign=await fetch('/api/admin/upload-url',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({name:p.name,size:p.bytes.byteLength,type})});
      if(!sign.ok){failures.push(row.title+': 업로드 주소 발급 실패 ('+sign.status+')');failed=true;break;}
      const result=await sign.json();
      let response:Response;
      try {
        response=await fetch(result.uploadUrl,{method:'PUT',headers:{'Content-Type':type,'Cache-Control':'public,max-age=31536000,immutable'},body:new Blob([Uint8Array.from(p.bytes)],{type})});
      } catch {
        failures.push(row.title+': R2 직접 업로드 연결 실패 (버킷 CORS 설정 확인)');failed=true;break;
      }
      if(!response.ok){failures.push(row.title+': R2 직접 업로드 실패 ('+response.status+')');failed=true;break;}
      uploaded.push({url:result.url,alt:noext(p.name)});
    }
    if(failed)continue;
    const response=await fetch('/api/admin/projects',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({
      slug:row.slug,title:row.title,category:row.category,secondaryCategories:[...new Set(row.secondaryCategories)].filter(c=>c!==row.category),
      region:row.region,description:row.description,published:row.published,images:uploaded
    })});
    if(!response.ok){failures.push(row.title+': 프로젝트 등록 실패 ('+response.status+')');continue;}
    created++;existing.add(row.slug);
    pictures.delete(key);
   }
   setErrors(failures);setStatus('완료: 신규 '+created+'건 / 기존 중복 제외 '+skipped+'건 / 확인 필요 '+failures.length+'건');
   await onFinished();
  }catch(e){setErrors([e instanceof Error?e.message:'처리 중 오류']);setStatus('등록 중단');}
  finally{setWorking(false);}
 }
 return <section style={{border:'1px solid #ddd',padding:20,borderRadius:8,marginBottom:32}}>
  <h3>엑셀 + 사진 ZIP 일괄등록</h3>
  <p>엑셀 원본은 수정하지 않습니다. ZIP은 여러 개 선택할 수 있습니다. 폴더 순서와 무관하게 사진 폴더명으로 매칭하고 첫 사진을 썸네일로 사용합니다. 기존 slug는 건너뜁니다.</p>
  <label>시공사례 엑셀 (.xlsx)<input type="file" accept=".xlsx,.xls" disabled={working} onChange={(e:ChangeEvent<HTMLInputElement>)=>{setExcel(e.target.files?.[0]||null);setConfirmed(false);}}/></label>
  <label>시공사진 ZIP (여러 개 선택)<input type="file" accept=".zip" multiple disabled={working} onChange={e=>setZips(Array.from(e.target.files||[]))}/></label>
  <label>추가 썸네일 4장 (선택)<input type="file" accept="image/jpeg,image/png,image/webp" multiple disabled={working} onChange={e=>setOverrides(Array.from(e.target.files||[]))}/></label>
  <p>선택: ZIP {zips.length}개 / 별도 썸네일 {overrides.length}장</p>
  <button type="button" disabled={working||!excel} onClick={()=>void readRows().then(r=>{setStatus('엑셀 '+r.length+'건 확인. ZIP 선택 후 등록할 수 있습니다.');setErrors([]);}).catch(e=>setErrors([String(e)]))}>엑셀 검증</button>
  {preview.length>0&&<p>검증 대상 {preview.length}건 · 이미 등록된 slug {preview.filter(r=>existingSlugs.includes(r.slug)).length}건</p>}
  <label style={{display:'flex',gap:8,alignItems:'center',marginTop:12}}><input type="checkbox" checked={confirmed} disabled={working} onChange={e=>setConfirmed(e.target.checked)}/> 기존 사례는 건너뛰고, 신규 사례를 엑셀의 공개 여부대로 등록하는 데 동의합니다.</label>
  <button type="button" disabled={working||!excel||!zips.length||!confirmed} onClick={()=>void run()} style={{marginTop:12,padding:12,background:'#111',color:'#fff'}}>일괄등록 시작</button>
  <p role="status">{status}</p>
  {errors.length>0&&<div role="alert" style={{color:'#b42318'}}>{errors.map((e,i)=><p key={i}>{e}</p>)}</div>}
 </section>;
}
