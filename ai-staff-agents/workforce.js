'use strict';
(()=>{
const $=id=>document.getElementById(id);
const make=(tag,text)=>{const el=document.createElement(tag);if(text)el.textContent=text;return el};
function openStaff([id,role,k,name]){
 const origin=document.activeElement,dlg=$('staff-profile');
 if(!dlg)return;
 $('staff-profile-name').textContent=name;$('staff-profile-role').textContent=role+' · Growth stage '+k;
 const section=make('section');
 section.append(make('h3','Role '+String(id).padStart(3,'0')),make('p','Illustrated public role profile. The catalogue does not install an agent or grant access to any tools.'));
 $('staff-profile-sections').replaceChildren(section);
 dlg.addEventListener('close',()=>origin?.focus(),{once:true});
 dlg.showModal();
}
function makeBadge([id,role,k,name,portrait,sheet,slot,override]){
 const li=make('li');li.className='staff-item';li.dataset.roleId=String(id);
    const badge=make('article');badge.className='staff-badge';
    const clip=make('span');clip.className='badge-clip';clip.setAttribute('aria-hidden','true');
    const photo=make('img');photo.className='staff-photo';if(portrait)photo.src=portrait;photo.alt='';photo.width=220;photo.height=210;photo.loading='lazy';photo.decoding='async';
    const who=make('strong',name);who.className='staff-name';
    const job=make('p',role);job.className='staff-role';
    const tile={61:0,25:1,58:2,6:3}[id];
    if(override?.single){
  photo.src='/ai-staff-agents/character-art/'+override.single;badge.append(clip,photo,who,job);
 }else if(override?.oldFeature!==undefined){
  const f=make('span');f.className='staff-photo staff-art staff-art-'+override.oldFeature;f.setAttribute('aria-hidden','true');badge.append(clip,f,who,job);
 }else if(override?.sheet||Number.isInteger(override?.oldSheet)){
  const a=make('span');a.className='staff-photo staff-cinema';a.setAttribute('aria-hidden','true');
  const im=make('img');im.className='staff-cinema-sheet';im.alt='';im.loading='lazy';im.decoding='async';im.width=1100;im.height=1100;
  im.src=override.sheet?'/ai-staff-agents/character-art/'+override.sheet+'.webp':'/ai-staff-agents/staff-art/sheet-'+String(override.oldSheet).padStart(2,'0')+'.webp';
  im.style.left=String(-100*(override.slot%4))+'%';im.style.top=String(-100*Math.floor(override.slot/4))+'%';
  a.append(im);badge.append(clip,a,who,job);
 }else if(tile!==undefined&&document.documentElement?.dataset.featured==='yes'){const featured=make('span');featured.className='staff-photo staff-art staff-art-'+tile;featured.setAttribute('aria-hidden','true');badge.append(clip,featured,who,job)}
    else if(Number.isInteger(sheet)&&Number.isInteger(slot)){
   const art=make('span');art.className='staff-photo staff-cinema';art.setAttribute('aria-hidden','true');
   const asset=make('img');asset.className='staff-cinema-sheet';asset.alt='';asset.src='/ai-staff-agents/staff-art/sheet-'+String(sheet).padStart(2,'0')+'.webp';
   asset.loading='lazy';asset.decoding='async';asset.width=1024;asset.height=1024;
   asset.style.left=String(-100*(slot%4))+'%';asset.style.top=String(-100*Math.floor(slot/4))+'%';
   art.append(asset);badge.append(clip,art,who,job);
 }else badge.append(clip,photo,who,job);
 const open=make('button');open.className='badge-profile-trigger';open.type='button';open.setAttribute('aria-label','Open '+name+' — '+role+' profile');
 open.addEventListener('click',()=>openStaff([id,role,k,name]));badge.append(open);li.append(badge);
 return li;
}

function mosaicTile([id,,stage,name,portrait,sheet,slot,o]){
 const featured=[61,25,58,6].indexOf(id);
 if(o?.single)return ['/ai-staff-agents/character-art/'+o.single,0,1];
 if(o?.oldFeature!==undefined)return ['/ai-staff-agents/featured-staff.webp',o.oldFeature,2];
 if(o?.sheet)return ['/ai-staff-agents/character-art/'+o.sheet+'.webp',o.slot,4];
 if(Number.isInteger(o?.oldSheet))return ['/ai-staff-agents/staff-art/sheet-'+String(o.oldSheet).padStart(2,'0')+'.webp',o.slot,4];
 if(featured>=0)return ['/ai-staff-agents/featured-staff.webp',featured,2];
 if(Number.isInteger(sheet)&&Number.isInteger(slot))return ['/ai-staff-agents/staff-art/sheet-'+String(sheet).padStart(2,'0')+'.webp',slot,4];
 return [portrait,0,1];
}
async function drawMosaic(roles){
 const canvas=$('workforce-mosaic'),ctx=canvas?.getContext('2d');
 if(!ctx)return;
 const cache=new Map();
 const image=url=>{if(!cache.has(url))cache.set(url,new Promise((resolve,reject)=>{const img=new Image();img.onload=()=>resolve(img);img.onerror=reject;img.src=url}));return cache.get(url)};
 ctx.fillStyle='#162b95';ctx.fillRect(0,0,canvas.width,canvas.height);
 const result=await Promise.allSettled(roles.map(async(row,i)=>{
  const [url,slot,dim]=mosaicTile(row),im=await image(url);
  const sw=im.naturalWidth/dim,sh=im.naturalHeight/dim;
  const sx=sw*(slot%dim),sy=sh*Math.floor(slot/dim);
  const x=(i%25)*60,y=Math.floor(i/25)*60;
  ctx.drawImage(im,sx+sw*.018,sy+sh*.018,sw*.964,sh*.964,x+1,y+1,58,58);
 }));
 const completed=result.filter(x=>x.status==='fulfilled').length;
 canvas.dataset.portraitCount=String(completed);
 $('mosaic-caption').textContent=completed===400?'400 original staff portraits · one for every role':completed+' portraits displayed; the full directory is below.';
}

const tierGroups={"starter":[["Find an idea worth testing",[3,5,6,8,9,10,13,14]],["Build the offer",[15,16,18,19,21,28,29,66]],["Get attention and leads",[23,24,25,27,31,56,58,61,62,63]],["Close, deliver and follow up",[26,72,74,75,30,78,79,91]],["Keep the business running",[33,36,37,39,92,96]]],"business":[["Get found across channels",[41,42,44,45,46,48,49,50,51,52,53,54]],["Build a content and conversion system",[22,43,55,57,59,60,64,65,67,68,69,83]],["Build repeatable sales and partnerships",[70,71,73,76,77,80,81,82,108,109,113,127]],["Make delivery repeatable",[84,85,86,87,88,90,93,94,115,131,140,168]],["Measure and improve operations",[35,40,95,97,99,100,123,124,128,142,148,169]]]};

function fillTierRoles(catalogue){
 const byId=new Map(catalogue.roles.map(r=>[r[0],r]));
 const starter=tierGroups.starter.flatMap(([,ids])=>ids);
 const extra=tierGroups.business.flatMap(([,ids])=>ids);
 if(starter.length!==40||extra.length!==60||new Set([...starter,...extra]).size!==100||[...starter,...extra].some(n=>!byId.has(n)))throw Error('Tier mapping incomplete');
 const draw=(key,packs)=>{
  const el=$('tier-roles-'+key);
  if(!el)return;
  const frag=document.createDocumentFragment();
  for(const [label,groups] of packs){
   frag.append(make('p',label));
   for(const [title,ids] of groups){
    const group=make('section');group.append(make('h4',title+' ('+ids.length+')'));
    const list=make('ul');
    for(const id of ids){
     const role=byId.get(id),item=make('li'),link=make('button',role[1]);link.type='button';link.dataset.tierRoleId=String(id);
     link.addEventListener('click',()=>openStaff(role));item.append(link);list.append(item);
    }
    group.append(list);frag.append(group);
   }
  }
  el.replaceChildren(frag);
 };
 draw('starter',[['40 roles for your first sale',tierGroups.starter]]);
 draw('business',[['The same 40 Starter roles',tierGroups.starter],['60 Business additions',tierGroups.business]]);
 const full=$('full-tier-link');
 if(full)full.addEventListener('click',()=>{
  const search=$('workforce-search'),stage=$('workforce-stage');
  search.value='';stage.value='';search.dispatchEvent(new Event('input'));
 });
}

async function renderWorkforce(){
 const root=$('full-roster'),status=$('full-count'),jumps=$('growth-jumps'),search=$('workforce-search'),stage=$('workforce-stage');
 try{
  const r=await fetch('/ai-staff-agents/catalogue.json');
  if(!r.ok) throw Error('Unavailable');
  const data=await r.json();
  if(data.roles.length!==400||data.stages.length!==6||new Set(data.roles.map(r=>r[0])).size!==400) throw Error('Incomplete');
  data.stages.forEach((label,k)=>{
   const opt=make('option','Stage '+(k+1)+' · '+label); opt.value=String(k+1); stage.append(opt);
  });
  const draw=()=>{
   const words=search.value.trim().toLowerCase().split(/\s+/).filter(Boolean);
   const visible=data.roles.filter(([i,role,k,name])=>(!stage.value||String(k)===stage.value)&&words.every(w=>(i+' '+role+' '+name).toLowerCase().includes(w)));
   const blocks=document.createDocumentFragment(),links=document.createDocumentFragment();
   data.stages.forEach((label,k)=>{
    const entries=visible.filter(row=>row[2]===k+1);
    if(!entries.length)return;
    const section=make('section');section.id='roster-stage-'+(k+1);section.className='roster-stage';
    const h=make('h3','Stage '+(k+1)+' · '+label);
    const list=make('ul');list.className='roster-badges';list.setAttribute('aria-label',label);
    for(const row of entries)list.append(makeBadge(row));
    section.append(h,list);blocks.append(section);
    const a=make('a','Stage '+(k+1));a.href='#'+section.id;links.append(a);
   });
   jumps.replaceChildren(links);root.replaceChildren(blocks);
   status.textContent=visible.length===400?'All 400 roles shown. Select any badge for its public role summary.':visible.length===0?'No matching roles. Try another name or reset the filters.':visible.length+' of 400 roles shown.';
  };
  search.addEventListener('input',draw);stage.addEventListener('change',draw);
  $('workforce-reset').addEventListener('click',()=>{search.value='';stage.value='';draw();search.focus()});
  draw();
  fillTierRoles(data);
  void drawMosaic(data.roles);
 }catch{status.textContent='The roster could not load here. Please refresh and try again.';}
}

function planGalleryGroups(data,key){
 const byId=new Map(data.roles.map(r=>[r[0],r]));
 const fromGroups=(groups,tag)=>groups.map(([name,ids])=>({title:name,tag,entries:ids.map(id=>byId.get(id))}));
 let result;
 if(key==='starter') result=fromGroups(tierGroups.starter,'Starter roles');
 else if(key==='business') result=[...fromGroups(tierGroups.starter,'Included from Starter'),...fromGroups(tierGroups.business,'Business additions')];
 else if(key==='full') result=data.stages.map((stage,i)=>({title:'Stage '+(i+1)+' · '+stage,tag:'Full Workforce',entries:data.roles.filter(r=>r[2]===i+1)}));
 else throw Error('Unknown plan');
 const total={starter:40,business:100,full:400}[key],flat=result.flatMap(g=>g.entries);
 if(flat.length!==total||flat.some(r=>!r)||new Set(flat.map(r=>r[0])).size!==total) throw Error('Invalid plan gallery');
 return {result,total};
}
async function renderPlanGallery(){
 const root=$('plan-gallery-roles'),status=$('plan-gallery-status'),search=$('plan-gallery-search');
 try{
  const r=await fetch('/ai-staff-agents/catalogue.json');
  if(!r.ok)throw Error('Unavailable');
  const data=await r.json(),key=document.documentElement.dataset.planGallery,{result,total}=planGalleryGroups(data,key);
  const render=()=>{
   const words=search.value.trim().toLowerCase().split(/\s+/).filter(Boolean),frag=document.createDocumentFragment();
   let matches=0;
   for(const g of result){
    const entries=g.entries.filter(row=>words.every(w=>(row[0]+' '+row[1]+' '+row[3]).toLowerCase().includes(w)));
    if(!entries.length)continue;
    matches+=entries.length;
    const section=make('section');section.className='roster-stage';
    const meta=make('p',g.tag);meta.className='eyebrow';
    const list=make('ul');list.className='roster-badges';list.setAttribute('aria-label',g.title);
    for(const row of entries)list.append(makeBadge(row));
    section.append(meta,make('h2',g.title),list);frag.append(section);
   }
   root.replaceChildren(frag);
   status.textContent=matches===total?'All '+total+' lanyards shown. Tap any badge to see the role details.':matches===0?'No roles match this search.':matches+' of '+total+' roles shown.';
  };
  search.addEventListener('input',render);$('plan-gallery-reset').addEventListener('click',()=>{search.value='';render();search.focus()});render();
 }catch{status.textContent='The plan gallery could not load. Return to Compare plans and try again.';}
}

$('staff-profile-close').addEventListener('click',()=>$('staff-profile').close());
if($('full-roster'))renderWorkforce();
if($('plan-gallery-roles'))renderPlanGallery();
})();
