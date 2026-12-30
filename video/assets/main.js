(()=>{
'use strict';
const one=(s,r=document)=>r.querySelector(s),all=(s,r=document)=>Array.from(r.querySelectorAll(s));
const offline=location.protocol==='file:';
// Keep shared links to chapters that now have their own pages.
const legacy=new Map([['black-horse.html#style','1213'],['agro-master.html#jacto','jacto']]);
const moved=legacy.get(location.pathname.split('/').pop()+location.hash);
if(moved){location.replace(moved+'.html'+location.search);return}
if(offline)for(const link of all('a[download]')){
 link.removeAttribute('download');link.target='_blank';link.rel='noopener';
 const label=link.firstChild;
 if(label&&label.nodeType===3)label.textContent=label.textContent.replace('Скачать ','Открыть ');
 one('svg',link)?.replaceWith(one('.topbar .i-go').cloneNode(true));
}
// A link from the résumé keeps a hiring contact and the right return point.
// The choice stays in the URL, so visiting the main site separately still shows project enquiries.
const body=document.body,cvPage=body.classList.contains('p-experience');
const inCV=Boolean(body.dataset.resume)&&new URLSearchParams(location.search).get('from')==='resume';
const requestView=new URLSearchParams(location.search).get('view');
const queryView=requestView==='channel'?'featured':requestView==='concept'?'brand':requestView;
const fromFilter=['featured','brand','music','all'].includes(queryView)?queryView:null;

const projectSets={
 "featured": [
  "black-horse",
  "sos",
  "jacto",
  "bad-timur",
  "1213",
  "buds"
 ],
 "brand": [
  "sos",
  "jacto",
  "buds",
  "agro-master",
  "eternel",
  "gs"
 ],
 "music": [
  "black-horse",
  "1213",
  "elmars"
 ],
 "all": [
  "black-horse",
  "sos",
  "jacto",
  "bad-timur",
  "1213",
  "buds",
  "agro-master",
  "elmars",
  "eternel",
  "gs"
 ]
};
const projectCards={
 "black-horse": [
  "Black Horse",
  "mirror.webp"
 ],
 "sos": [
  "Школа SOS",
  "sos-night.webp"
 ],
 "agro-master": [
  "Агро-Мастер",
  "snow.webp"
 ],
 "bad-timur": [
  "BAD.TIMUR",
  "scan.webp"
 ],
 "elmars": [
  "ElmarS",
  "elm-face.webp"
 ],
 "buds": [
  "Redmi Buds 6 Play",
  "buds-stereo.webp"
 ],
 "1213": [
  "Клип для 1213",
  "courtyard.webp"
 ],
 "jacto": [
  "JACTO",
  "mini.webp"
 ],
 "eternel": [
  "ÉTERNEL",
  "et-main.webp"
 ],
 "gs": [
  "Гаяне",
  "gs.webp"
 ]
};
if(fromFilter&&body.dataset.resume&&!inCV){
 const slug=body.className.match(/(?:^|\s)p-([a-z0-9-]+)/)?.[1];
 const next=one('.upnext');
 if(next?.dataset.view&&projectCards[slug]){
  const view=projectSets[fromFilter].includes(slug)?fromFilter:'all';
  const sequence=projectSets[view],after=sequence[(sequence.indexOf(slug)+1)%sequence.length];
  const [title,cover]=projectCards[after];
  next.setAttribute('href','../cases/'+after+'.html?view='+view);
  next.className='upnext up-'+after;
  one('strong',next).textContent=title;
  one('.tag',next).textContent=view==='featured'?'Дальше в избранном':view==='all'?'Следующая работа':'Дальше в подборке';
  one('img',next).src='../assets/img/'+cover;
  for(const a of all('a.back')){
   a.href='../index.html?view='+view+'#work-'+slug;
   a.lastChild.textContent=view==='all'?'Все работы':view==='featured'?'К избранному':'К подборке';
  }
 }
}
if(cvPage||inCV){
 for(const a of all('main a[href*="cases/"],footer .upnext,.reelnav a')){
  const destination=new URL(a.href);
  if(!destination.pathname.endsWith('.html')||destination.origin!==location.origin)continue;
  destination.searchParams.set('from','resume');
  a.href=destination.href;
 }
}
if(inCV){
 const vacancy=body.dataset.hiring;
 const adjust=(a,first,label)=>{
  if(!a)return;
  const text=Array.from(a.childNodes).find(n=>n.nodeType===3&&n.nodeValue.trim());
  if(text)text.textContent=label;
  a.href=first;
 };
 for(const a of all('a.back'))adjust(a,'../experience.html#'+body.dataset.resume,'К резюме');
 for(const a of all('.talk,#menu .mobonly'))adjust(a,vacancy,'Обсудить вакансию');
 const short=all('.top-actions .smallnav');
 if(short[2])short[2].hidden=true;
 body.classList.add('from-cv');
 adjust(short[0],'../experience.html','Резюме');
 adjust(short[1],vacancy,'Написать');short[1]?.classList.add('accentnav');
 one('.reach h2').textContent='Обсудим вакансию?';
 one('.reach p').textContent='Пришлите описание роли и пару слов о команде.';
 one('.reach a.primary').href=vacancy;
}

// A cold font load can move a fragment after the browser has already scrolled to it.
if(cvPage&&/^#cv-[a-z]+$/.test(location.hash)&&performance.getEntriesByType('navigation')[0]?.type!=='back_forward'){
 const key=location.hash,section=document.getElementById(key.slice(1));
 if(section){
  let cancelled=false;
  const abort=()=>{cancelled=true};
  const interaction=['touchstart','wheel','pointerdown','keydown'];
  for(const name of interaction)window.addEventListener(name,abort,{once:true,passive:true,capture:true});
  const align=()=>{
   if(!cancelled&&location.hash===key){
    const y=section.getBoundingClientRect().top;
    const edge=one('.topbar').getBoundingClientRect().bottom;
    if(y<edge-1||y>edge+46)section.scrollIntoView({block:'start',behavior:'instant'});
   }
  };
  const restore=()=>{
   Promise.resolve(document.fonts?.ready).then(()=>{
    align();
    requestAnimationFrame(()=>{
     align();
     for(const name of interaction)window.removeEventListener(name,abort,true);
    });
   });
  };
  if(document.readyState==='complete')restore();else window.addEventListener('load',restore,{once:true});
 }
}
const topbar=one('.topbar'),burger=one('.burger'),menu=one('#menu'),small=matchMedia('(max-width:960px)');
function navigation(open){
 topbar.classList.toggle('expanded',open);
 burger.setAttribute('aria-expanded',String(open));
 burger.setAttribute('aria-label',open?'Закрыть меню':'Открыть меню');
 if(open)one('a',menu).focus({preventScroll:true});
}
function scrolling(){topbar.classList.toggle('solid',scrollY>16)}
scrolling();
addEventListener('scroll',scrolling,{passive:true});
addEventListener('pageshow',scrolling);
burger.addEventListener('click',()=>navigation(!topbar.classList.contains('expanded')));
menu.addEventListener('click',()=>navigation(false));
document.addEventListener('click',e=>{if(!e.target.closest('#menu,.burger')&&topbar.classList.contains('expanded'))navigation(false)});
document.addEventListener('focusin',e=>{if(!topbar.contains(e.target)&&topbar.classList.contains('expanded'))navigation(false)});
small.addEventListener('change',()=>navigation(false));
const player=one('#player'),screen=one('#screen'),dismiss=one('#dismiss'),title=one('#player-title'),counter=one('#counter'),legend=one('#legend'),skipset=one('#skipset');
const brief=one('#brief');
const overlay=()=>player.open||Boolean(brief?.open);
const economize=()=>Boolean(navigator.connection?.saveData)||['slow-2g','2g','3g'].includes(navigator.connection?.effectiveType);
function observeOverlays(fn){
 const guard=new MutationObserver(fn);
 for(const d of [player,brief])if(d)guard.observe(d,{attributes:true,attributeFilter:['open']});
}
let autoplay=()=>{};
const preview=one('.cinema video');
if(preview){
 const reduced=matchMedia('(prefers-reduced-motion: reduce)'),motion=one('#motion'),cues=all('.cue'),entry=one('.intro');
 const cueLink=one('#now'),name=one('#current-title'),role=one('#number');
 const marks=cues.map(c=>Number(c.dataset.time));
 const narrow=matchMedia('(max-width:700px)'),normalPoster=preview.dataset.fullPoster;
 function poster(){preview.poster=narrow.matches?preview.dataset.smallPoster:normalPoster}
 poster();
 let inView=entry.getBoundingClientRect().bottom>0,allow=!reduced.matches&&!economize(),active=-1;
 let pending=0,tick=0;
 preview.defaultMuted=true;preview.muted=true;
 function highlight(t){
  const n=marks.reduce((previous,at,index)=>t>=at?index:previous,0);
  if(n!==active){
   active=n;
   const data=cues[n].dataset;
   role.textContent=data.role;name.textContent=data.name;cueLink.setAttribute('href',data.url);
   cues.forEach((c,j)=>c.setAttribute('aria-pressed',String(n===j)));
   entry.dataset.cue=String(n);
  }
  const elapsed=t-marks[n],span=(marks[n+1]||preview.duration||13.25)-marks[n];
  cues[n].style.setProperty('--pct',String(Math.max(0,Math.min(1,elapsed/span))));
 }
 function update(){
  const moving=!preview.paused&&!preview.ended;
  motion.classList.toggle('running',moving);
  const label=moving?'Приостановить фоновые фрагменты':'Включить фоновые фрагменты';
  motion.setAttribute('aria-label',label);
  motion.title=label;
  cancelAnimationFrame(tick);
  if(moving){
   const draw=()=>{
    if(preview.paused||!inView||document.hidden||overlay())return;
    if(!preview.seeking)highlight(preview.currentTime);
    tick=requestAnimationFrame(draw);
   };
   tick=requestAnimationFrame(draw);
  }
 }
 function load(){
  if(!preview.hasAttribute('src')){
   preview.src=narrow.matches?preview.dataset.mobile:preview.dataset.regular;
   preview.preload='auto';
   preview.load();
  }
 }
 autoplay=()=>{
  if(allow&&inView&&!document.hidden&&!overlay()){
   load();
   if(preview.paused)preview.play().catch(err=>{if(err.name!=='AbortError')update()});
  }else if(!preview.paused)preview.pause();
  update();
 };
 preview.addEventListener('loadedmetadata',()=>{if(pending>0)preview.currentTime=pending;pending=0});
 preview.addEventListener('seeked',()=>highlight(preview.currentTime));
 for(const event of ['play','pause','playing','ended'])preview.addEventListener(event,update);
 preview.addEventListener('error',()=>{
  preview.poster=one('img',cues[Math.max(0,active)]).dataset.poster;
  allow=false;motion.hidden=true;motion.style.display='none';update();
 });
 cues.forEach((c,i)=>c.addEventListener('click',()=>{
  const t=marks[i];highlight(t);
  if(preview.error){preview.poster=one('img',c).dataset.poster;return}
  load();
  if(preview.readyState>=1)preview.currentTime=t;else pending=t;
  autoplay();
 }));
 motion.addEventListener('click',()=>{allow=preview.paused;autoplay()});
 narrow.addEventListener('change',()=>{
  poster();
  if(!preview.hasAttribute('src'))return;
  pending=preview.currentTime;
  preview.src=narrow.matches?preview.dataset.mobile:preview.dataset.regular;
  preview.load();
  autoplay();
 });
 reduced.addEventListener('change',()=>{allow=!reduced.matches&&!economize();autoplay()});
 document.addEventListener('visibilitychange',autoplay);
 addEventListener('pageshow',autoplay);
 addEventListener('pagehide',()=>preview.pause());
 if('IntersectionObserver' in window)new IntersectionObserver(items=>{
  inView=items[0].isIntersecting;autoplay();
 },{threshold:0}).observe(entry);
 highlight(0);autoplay();
}
// Home filters are local to the portfolio. Preserve the visitor's choice on Back.
const catalog=one('#catalog');
if(catalog){
 const work=one('#work'),genres=one('.genres'),selector=all('.genre'),list=all('.piece',catalog);
 const summary=one('#tally'),end=one('.catalog-end'),keys=selector.map(b=>b.dataset.filter);
 const collections=new Map([['all',list]]);
 for(const key of keys)if(key!=='all')collections.set(key,list.filter(n=>projectSets[key].includes(n.id.slice(5))));

 const target=()=>list.find(n=>'#'+n.id===location.hash);
 function choose(key,save=false){
  if(!keys.includes(key))key='featured';
  const view=collections.get(key);
  if(catalog.dataset.selected!==key){
   for(const node of list)node.hidden=!view.includes(node);

   catalog.dataset.selected=key;

   for(const a of all('a[href*="cases/"]',catalog)){
    if(!a.dataset.plain)a.dataset.plain=a.getAttribute('href');
    a.setAttribute('href',a.dataset.plain.replace('.html','.html?view='+key));
   }
  }
  selector.forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.filter===key)));
  if(save){
   const b=selector.find(n=>n.dataset.filter===key);
   summary.textContent='Показано '+view.length+' из '+list.length+'. '+one('span',b).textContent;
   const dest=new URL(location.href);
   if(target()?.hidden)dest.hash='work';
   if(key==='featured')dest.searchParams.delete('view');else dest.searchParams.set('view',key);
   const state={...history.state,portfolio:key};
   try{history.replaceState(state,'',dest.href)}catch{history.replaceState(state,'')}
  }
  end.hidden=key==='all';
 }
 function reset(){
  choose('all',true);
  one('[data-filter="all"]',genres).focus({preventScroll:true});
  work.scrollIntoView({block:'start'});
 }
 selector.forEach(b=>b.addEventListener('click',()=>choose(b.dataset.filter,true)));
 one('#unfilter').addEventListener('click',reset);
 const start=keys.includes(history.state?.portfolio)?history.state.portfolio:fromFilter||'featured';
 const initial=target();
 choose(initial&&!collections.get(start)?.includes(initial)?'all':start);
 genres.hidden=false;
 window.addEventListener('hashchange',()=>{
  const item=target();
  if(item?.hidden){choose('all',true);item.scrollIntoView({block:'start'})}
 });
}
// An individual short, silent preview is only requested after intentional mouse hover.
if(catalog){
 const hover=matchMedia('(hover:hover) and (pointer:fine) and (prefers-reduced-motion:no-preference)');
 let active=null,wait;
 const end=()=>{
  clearTimeout(wait);
  if(!active)return;
  const {node,clip}=active;
  active=null;
  node.classList.remove('view-motion');
  if(clip){
   clip.pause();
   clip.removeAttribute('src');clip.load();clip.remove();
  }
 };
 function start(node,event){
  if(!hover.matches||economize()||document.hidden||overlay()||event.pointerType!=='mouse')return;
  end();
  active={node};
  wait=setTimeout(()=>{
   if(active?.node!==node||!node.matches(':hover')||overlay())return;
   const clip=document.createElement('video');active.clip=clip;
   clip.muted=true;clip.defaultMuted=true;clip.playsInline=true;clip.preload='none';
   clip.setAttribute('aria-hidden','true');
   // One pass. The artwork returns when the visitor moves on.
   clip.addEventListener('playing',()=>{if(active?.clip===clip)node.classList.add('view-motion')},{once:true});
   clip.addEventListener('error',()=>{if(active?.clip===clip)end()},{once:true});
   node.append(clip);clip.src=node.dataset.motion;
   clip.play().catch(()=>{if(active?.clip===clip)end()});
  },220);
 }
 for(const a of all('.scene[data-motion]',catalog)){
  a.addEventListener('pointerenter',e=>start(a,e));
  a.addEventListener('pointerleave',()=>{if(active?.node===a)end()});
 }
 document.addEventListener('visibilitychange',end);
 document.addEventListener('pointerdown',end,{capture:true});
 document.addEventListener('keydown',end);
 hover.addEventListener('change',end);window.addEventListener('pagehide',end);
}
// Short muted excerpts. No playback until that particular shot is in view.
const excerpts=all('video[data-tease]');
if(excerpts.length&&'IntersectionObserver' in window){
 const reduce=matchMedia('(prefers-reduced-motion: reduce)');
 const visible=new Set(),done=new WeakSet();
 function sync(){
  const blocked=reduce.matches||economize()||document.hidden||overlay();
  for(const v of excerpts){
   if(done.has(v))continue;
   if(blocked||!visible.has(v)){
    v.pause();v.classList.remove('seen');continue;
   }
   if(!v.hasAttribute('src')){
    v.src=v.dataset.tease;v.muted=true;
   }
   if(v.paused)v.play().catch(()=>{});
  }
 }
 const observer=new IntersectionObserver(rows=>{
  for(const r of rows){
   if(r.intersectionRatio>.19)visible.add(r.target);
   else visible.delete(r.target);
  }
  sync();
 },{threshold:[0,.2]});
 for(const v of excerpts){
  v.addEventListener('playing',()=>v.classList.add('seen'));
  const stop=()=>{done.add(v);visible.delete(v);observer.unobserve(v);v.classList.remove('seen')};
  v.addEventListener('ended',stop);v.addEventListener('error',stop);
  observer.observe(v);
 }
 observeOverlays(sync);
 document.addEventListener('visibilitychange',sync);reduce.addEventListener('change',sync);
 addEventListener('pagehide',()=>excerpts.forEach(v=>v.pause()));addEventListener('pageshow',sync);
}
const scrubbing=one('.time-study');
if(scrubbing){
 const input=one('#frame-select'),clip=one('[data-scan]'),label=one('#frame-name'),clock=one('#frame-second');
 const thumbs=all('.keyframe'),back=one('.frame-back'),next=one('.frame-next'),panel=one('.timeline');
 const max=Number(input.max),offset=Number(scrubbing.dataset.offset||0),poster=clip.poster;
 let pos=Number(input.value),raf=0;
 function seek(){
  if(clip.readyState>=1)clip.currentTime=(pos+.1)/30;
 }
 function update(value,requested=true){
  pos=Math.min(max,Math.max(0,Number(value)));
  input.value=String(pos);label.textContent=String(pos+1);
  clock.textContent=(offset+pos/30).toFixed(2).replace('.',',')+' с';
  input.style.setProperty('--pos',(pos/max*100)+'%');
  input.setAttribute('aria-valuetext','Кадр '+(pos+1)+' из '+(max+1));
  for(const key of thumbs)key.setAttribute('aria-pressed',String(+key.dataset.point===pos));
  back.disabled=pos===0;next.disabled=pos===max;
  if(!requested)return;
  if(!clip.hasAttribute('src')){clip.preload='auto';clip.src=clip.dataset.scan;clip.load()}
  cancelAnimationFrame(raf);raf=requestAnimationFrame(seek);
 }
 input.addEventListener('input',()=>update(input.value));
 back.addEventListener('click',()=>update(pos-1));next.addEventListener('click',()=>update(pos+1));
 thumbs.forEach(k=>k.addEventListener('click',()=>update(k.dataset.point)));
 clip.addEventListener('loadedmetadata',seek);
 clip.addEventListener('error',()=>{panel.hidden=true;clip.poster=poster});
 update(pos,false);
 if(clip.canPlayType('video/mp4'))panel.hidden=false;
}

const bottle=one('.turntable video');
if(bottle){
 const button=one('.turn'),reduce=matchMedia('(prefers-reduced-motion: reduce)');
 let visible=false,wanted=!reduce.matches&&!economize();
 function label(){
  const moving=!bottle.paused;
  button.classList.toggle('running',moving);
  const title=moving?'Приостановить анимацию':'Включить анимацию';
  button.setAttribute('aria-label',title);button.title=title;
 }
 autoplay=()=>{
  if(wanted&&visible&&!document.hidden&&!overlay()){
   if(!bottle.hasAttribute('src'))bottle.src=bottle.dataset.regular;
   if(bottle.paused)bottle.play().catch(label);
  }else if(!bottle.paused)bottle.pause();
  label();
 };
 bottle.muted=true;bottle.defaultMuted=true;
 button.addEventListener('click',()=>{wanted=bottle.paused;visible=true;autoplay()});
 for(const event of ['play','pause','playing','ended'])bottle.addEventListener(event,label);
 bottle.addEventListener('error',()=>{button.hidden=true});
 reduce.addEventListener('change',()=>{wanted=!reduce.matches&&!economize();autoplay()});
 addEventListener('pagehide',()=>bottle.pause());
 addEventListener('pageshow',autoplay);document.addEventListener('visibilitychange',autoplay);
 if('IntersectionObserver' in window)new IntersectionObserver(items=>{
  visible=items[0].isIntersecting;autoplay();
 },{threshold:.12}).observe(bottle);
 else{visible=true;autoplay()}
}
for(const input of all('.wipe input')){
 const slide=()=>{
  input.parentElement.style.setProperty('--cut',input.value+'%');
  input.setAttribute('aria-valuetext',input.value+'% первого кадра');
 };
 input.addEventListener('input',slide);slide();
}
for(const button of all('[data-copy]')){
 const span=one('span',button);
 let restore;
 button.addEventListener('click',async()=>{
  let copied=false;
  try{await navigator.clipboard.writeText(button.dataset.copy);copied=true}catch{
   const box=document.createElement('textarea');
   box.value=button.dataset.copy;box.style.cssText='position:fixed;left:0;bottom:0;opacity:0;font-size:16px';
   document.body.append(box);box.select();
   try{copied=document.execCommand('copy')}catch{}
   box.remove();button.focus({preventScroll:true});
  }
  clearTimeout(restore);
  if(copied){
   span.textContent='Скопировано';
   restore=setTimeout(()=>{span.textContent=button.dataset.copy},2200);
  }else{
   const range=document.createRange(),selection=getSelection();
   range.selectNodeContents(span);selection.removeAllRanges();selection.addRange(range);
  }
 });
}


// The site prepares a draft locally. The visitor chooses whether to share it.
let bindBrief;
function installBrief(){
 if(!brief?.showModal || cvPage || inCV)return;
 const format=one('#brief-format'),details=one('#brief-details');
 const help=one('#brief-hint'),hint=help.textContent,go=one('.brief-go'),direct=go.href;
 const copy=one('.brief-copy'),feedback=one('#brief-status'),fallback=one('#brief-fallback');
 const source=one('.talk'),caseTitle=body.dataset.briefKind;
 // A specific case keeps its more precise subject (e.g. a tour rather than a product ad).
 const current=new URL(source.href).searchParams.get('text');
 const notes=new Map();
 const names={elmars:'Клип для Reels',sos:'Видеотур для презентации',hockey:'Монтаж репортажа',
   buds:'3D-ролик для товара','1213':'Клип с аватаром','agro-master':'Видео о технике',jacto:'Реклама техники'};
 const slug=location.pathname.split('/').pop().replace(/\.html$/,'');
 if(names[slug]){
  const option=Array.from(format.options).find(o=>o.value===caseTitle);
  if(option)option.textContent=names[slug];
 }
 const prompts={
   project:'Что хотите показать, кому и к какой дате? Можно прислать ссылку.',
   tour:'Что за объект? Есть ли план, эскизы или рендеры? Кому покажете видео?',
   shoot:'Какие записи уже есть? Что из них нужно собрать и к какой дате?',
   series:'Кто ваши зрители? О чём хочется говорить с ними и как часто?',
   ads:'Что рекламируем, где выйдет ролик и к какой дате он нужен?',
   clip:'О чём фильм или клип? Можно прислать демо трека, сценарий или пару строк о сюжете.'
 };
 const special={gs:'Пришлите ссылку на проект и напишите, для каких площадок нужно оформление.',elmars:'Пришлите трек, идею для клипа и дату релиза.',sos:'Что за объект, для кого презентация и к какой дате она нужна?',

  hockey:'Какие записи с мероприятия у вас есть и когда нужен ролик?'};

 let lastTrigger=null,previous='',fromPage='',fromKind='';
 const message=()=>{
  const text=details.value.trim();
  const intro=fromPage&&format.value===fromKind?fromPage:'Никита, здравствуйте! '+format.selectedOptions[0].dataset.topic;
  return text?intro+'\n\n'+text:intro;
 };
 const urlFor=()=>{
  const u=new URL(direct);u.searchParams.set('text',message());return u.href;
 };
 let version=0;
 function copyMode(required){
  go.hidden=required;
  copy.classList.toggle('primary',required);
  copy.classList.toggle('plain',!required);
  one('span',copy).textContent=required?'Скопировать текст':'Скопировать';
 }
 function updateDraft(){
  version++;
  notes.set(format.value,details.value);
  fallback.hidden=true;fallback.value='';feedback.textContent='';
  const long=urlFor().length>1900;
  help.hidden=false;
  help.textContent=long?'Сначала скопируйте сообщение. Затем откройте Telegram и вставьте текст в чат.':hint;
  go.href=direct;
  go.dataset.copyFirst=String(long);
  copyMode(long);
 }
 function change(){
  previous=format.value;
  details.placeholder=previous===caseTitle&&special[slug]?special[slug]:prompts[previous];
  details.value=notes.get(previous)||'';
  updateDraft();
 }
 bindBrief=(a,origin=null)=>{
  a.setAttribute('aria-haspopup','dialog');a.setAttribute('aria-controls',brief.id);
  a.addEventListener('click',e=>{
   if(e.defaultPrevented||e.button!==0||e.altKey||e.ctrlKey||e.metaKey||e.shiftKey||brief.open)return;
   if(player.open&&!origin)return;
   e.preventDefault();navigation(false);
   lastTrigger=origin||a;
   if(player.open)closeViewer();
   const kind=origin?.dataset.topicKind||a.dataset.format||caseTitle;
   const subject=new URL(a.href).searchParams.get('text');
   fromPage=subject||current||'';fromKind=kind;
   format.value=previous&&!a.dataset.format&&(!origin||origin.dataset.film==='reel')?previous:kind;
   change();
   brief.showModal();document.documentElement.classList.add('viewing');brief.scrollTop=0;
   autoplay();
   one('#brief-title').focus({preventScroll:true});
  });
 };
 for(const a of all('.talk,.top-actions .direct,.start-brief'))bindBrief(a);
 one('.brief-close').addEventListener('click',()=>brief.close());
 brief.addEventListener('click',e=>{if(e.target===brief)brief.close()});
 brief.addEventListener('close',()=>{
  if(!player.open)document.documentElement.classList.remove('viewing');
  fallback.hidden=true;fallback.value='';feedback.textContent='';go.href=direct;
  lastTrigger?.focus({preventScroll:true});lastTrigger=null;autoplay();
 });
 details.addEventListener('input',updateDraft);
 format.addEventListener('change',change);
 function copied(){
  fallback.hidden=true;fallback.value='';
  if(go.dataset.copyFirst==='true'){
   copyMode(false);
   feedback.textContent='Текст скопирован. Вставьте его в чате Telegram.';
   help.hidden=true;
   go.focus({preventScroll:true});
  }else{
   feedback.textContent='Текст скопирован. Его можно вставить в любой чат.';
   copy.focus({preventScroll:true});
  }
 }
 async function copyDraft(){
  const text=message(),revision=version;
  const valid=()=>brief.open&&version===revision&&text===message();
  let ok=false;
  try{await navigator.clipboard.writeText(text);ok=true}catch{
   if(!valid())return;
   fallback.value=text;fallback.hidden=false;fallback.focus();fallback.select();
   try{ok=document.execCommand('copy')}catch{}
  }
  if(!valid())return;
  if(ok)copied();
  else{
   help.hidden=true;
   feedback.textContent='Скопируйте выделенный текст вручную. Затем откройте чат и вставьте его.';
   fallback.focus();fallback.select();
  }
 }
 fallback.addEventListener('copy',e=>{
  if(!e.isTrusted||fallback.selectionStart!==0||fallback.selectionEnd!==fallback.value.length)return;
  const revision=version;
  setTimeout(()=>{
   if(!e.defaultPrevented&&brief.open&&revision===version&&!fallback.hidden&&fallback.value===message())copied();
  },0);
 });
 copy.addEventListener('click',copyDraft);
 // No message in the page URL, storage, analytics or a network request on input.
 go.addEventListener('click',e=>{
  if(go.hidden){e.preventDefault();return}
  if(go.dataset.copyFirst==='true'){go.href=direct;return}
  go.href=urlFor();setTimeout(()=>{go.href=direct},0);
 });
}
installBrief();

const personalFilm=one('details.gs-optional');
if(personalFilm)personalFilm.addEventListener('toggle',()=>{
 if(!personalFilm.open)one('video',personalFilm)?.pause();
});

let last=null,gallery=[],at=0;
const portraitFilms=new Set(['mc-short','elmars','screen','carousel','parfum','voice','style','arena','eau','buds','bowling']);
function popout(a,label){
 const link=document.createElement('a');
 link.href=a.href;link.target='_blank';link.rel='noopener';link.textContent=label;
 link.append(one('.topbar .i-go').cloneNode(true));
 return link;
}
const paths=one('.reelnav',player),chapters=all('.fromreel',player);
function trackReel(video){
 if(!paths)return;
 paths.hidden=false;
 player.classList.add('showing-reel');
 let last=-2;
 const mark=(time=video.currentTime)=>{
  if(!video.isConnected||paths.hidden)return;
  const frame=Math.floor(time*30+.001);
  if(frame===last)return;
  last=frame;
  const active=frame<Number(paths.dataset.endFrame)?chapters.filter(x=>+x.dataset.frame<=frame).pop():null;
  for(const a of chapters){
   if(a===active){
    if(!a.hasAttribute('aria-current'))a.setAttribute('aria-current','true');
   }else if(a.hasAttribute('aria-current'))a.removeAttribute('aria-current');
  }
 };
 for(const event of ['seeked','ended','pause'])video.addEventListener(event,()=>mark());
 if(typeof video.requestVideoFrameCallback==='function'){
  let handle=0;
  const onFrame=(_,meta)=>{
   handle=0;
   if(!video.isConnected||paths.hidden)return;
   mark(meta.mediaTime);
   if(!video.paused&&!video.ended)handle=video.requestVideoFrameCallback(onFrame);
  };
  video.addEventListener('playing',()=>{if(!handle)handle=video.requestVideoFrameCallback(onFrame)});
  video.addEventListener('pause',()=>{if(handle)video.cancelVideoFrameCallback(handle);handle=0});
 }else video.addEventListener('timeupdate',()=>mark());
 mark();
}
if(paths?.hasAttribute('data-follow')){
 const freezeCue=()=>{const v=one('video',screen);if(v&&!v.paused)v.pause()};
 paths.addEventListener('focusin',freezeCue);
 paths.addEventListener('pointerdown',freezeCue);
}
paths?.addEventListener('click',event=>{
 if(event.target.closest('a')&&event.button===0&&!event.ctrlKey&&!event.metaKey&&!event.shiftKey&&!event.altKey)closeViewer();
});
function resetScreen(){
 const movie=one('video',screen);
 if(movie){movie.pause();movie.removeAttribute('src');movie.load()}
 if(paths)paths.hidden=true;
 player.classList.remove('showing-reel');
 screen.replaceChildren();legend.replaceChildren();
}
function problem(a){
 if(!player.open||one('.trouble',screen))return;
 const msg=document.createElement('p');msg.className='trouble';
 msg.append('Не удалось показать файл. ',popout(a,'Открыть отдельно'));
 screen.append(msg);
}
// Optional native captions are in the page so they work from a local folder as well.
const mcLines=[
 [2.23, 3.92, "Господа, добрый день всем!"],
 [3.92, 7.58, "С вами Потапов Александр\nи компания «Агро-Мастер»."],
 [7.58, 10.94, "На часах у нас сегодня\nуже 29 февраля 2024 года."],
 [10.94, 13.04, "Времени доходит половина одиннадцатого,"],
 [13.04, 15.18, "а это значит, что скоро\nмы начинаем проводить"],
 [15.18, 17.77, "свою презентацию,\nсовмещённую с тест-драйвом"],
 [17.77, 20.39, "нашего флагманского продукта,\nевропейского."],
 [20.39, 22.16, "Так называемый тяжёлый люкс."],
 [22.16, 25.1, "Это трактор McCormick X7.623"],
 [25.1, 27.48, "номинальной мощностью\n205 лошадиных сил"],
 [27.48, 30.66, "и максимальной мощностью\n225 лошадиных сил."],
 [30.66, 32.23, "Итак, что касается программы."],
 [32.23, 34.69, "Сейчас у нас будет\nпроходить презентация"],
 [34.69, 37.62, "в нашем учебном центре,\nв нашем учебном классе,"],
 [37.62, 41.65, "где мы поймём, почему этот трактор\nпользуется огромной популярностью в Европе"],
 [41.65, 44.82, "и что же заставляет наших российских\nклиентов покупать этот трактор."],
 [44.82, 47.17, "После чего мы подтвердим свои знания"],
 [47.17, 49.98, "уже на нашем полигоне тест-драйвом."],
 [49.98, 52.51, "За моими плечами уже разгорается мангал"],
 [52.51, 55.61, "для тяжёлого, хорошего фуршета."],
 [55.61, 57.0, "Друзья, всех ждём! Приезжайте."],
 [57.0, 59.33, "Бульвар Архитекторов, 50.\nНачало в 11 часов."],
 [59.33, 60.36, "До встречи!"],
 [60.36, 63.75, "[Музыка, шум двигателя]"],
 [115.12, 117.96, "Выполнено довольно-таки\nочень качественно."],
 [117.96, 120.2, "Плавность движения."],
 [120.2, 124.24, "Снаружи кажется, кабина маленькая,\nвнутри довольно-таки просторно."],
 [124.24, 128.3, "Благодаря вам вы показываете,\nв каком направлении идти дальше."],
 [131.16, 135.48, "Трактор малошумный,\nлёгок в управлении."],
 [135.48, 139.52, "С первого раза всё понятно,\nпринцип действия."],
 [140.24, 143.67, "Устойчивый, достаточно манёвренный."],
 [143.67, 146.15, "[Музыка]"],
 [159.23, 160.71, "Ну что, современная штука!"],
 [160.71, 164.05, "Вот что мне понравилось.\nОн едет, на ходу раз,"],
 [164.05, 165.78, "назад переключился,"],
 [165.78, 168.93, "он сам останавливается\nи поехал назад."],
 [177.24, 178.79, "Друзья, ещё немножко рекламы!"],
 [178.79, 181.28, "Прямо сейчас специально для вас\nмы готовим уже новый ролик"],
 [181.28, 184.23, "с нашим трактором McCormick X7.623"],
 [184.23, 187.62, "в жирной комплектации Premium,\nтак называемый тяжёлый люкс."],
 [187.62, 191.22, "Чтобы не пропустить, подписывайтесь на канал,\nставьте лайки, нажимайте колокольчик."],
 [191.22, 195.23, "А также пишите в комментариях, на какую\nтехнику вы хотели бы увидеть обзор дальше."],
 [195.23, 198.15, "Мы читаем каждый комментарий\nи, конечно же, даём обратную связь."],
 [201.89, 204.49, "Друзья, ещё раз. Для всех тех,\nкто по каким-то причинам"],
 [204.49, 207.85, "не смог поучаствовать в сегодняшнем\nтест-драйве, нашей презентации трактора McCormick,"],
 [207.85, 211.27, "во всех дилерских центрах мы можем\nпровести индивидуальную презентацию"],
 [211.27, 214.44, "именно для вас, в удобное для вас время."],
 [214.44, 218.73, "По всем подробностям, пожалуйста,\nобращайтесь по общему номеру 8 800."],
 [218.73, 222.73, "Также можете писать нам на почту.\nСсылочка будет в описании."],
 [222.73, 226.61, "Смотрите наши социальные сети\nи поддержите наш YouTube-канал."],
 [226.61, 228.49, "Мы активно его ведём."],
 [228.49, 231.72, "На сегодня у меня всё.\nС вами был Александр Потапов и McCormick."],
 [231.72, 232.48, "Пока!"],
 [232.48, 235.51, "[Музыка]"]
];
const voiceLines=[
  [0,.9,'Ты мне веришь?'],
  [1.12,2.24,'Это лицо и голос'],
  [2.24,3.98,'полностью сгенерировала\nнейросеть.'],
  [3.98,5.25,'Я не включал камеру'],
  [5.25,6.43,'и не ставил свет.']
 ];
function voiceCaptions(video,lines=voiceLines){
 if(!window.VTTCue||!video.addTextTrack)return;
 const track=video.addTextTrack('captions','Русский','ru');
 track.mode='hidden';
 for(const [a,b,text] of lines)track.addCue(new VTTCue(a,b,text));
 let auto=false;
 video.addEventListener('volumechange',()=>{
  if(video.muted||video.volume===0){
   if(track.mode!=='showing'){track.mode='showing';auto=true}
  }else if(auto){track.mode='hidden';auto=false}
 });
}

// Use the original voice recording for the waveform and the timed transcript.
const spoken=one('.voiceover');
if(spoken){
 const btn=one('.say'),bar=one('.waveform'),position=one('input',bar),clock=one('.voice-time'),say=one('.spoken'),clip=one('#talkback');
 const tick=()=> {
  const ms=Math.round(clip.currentTime*1000),length=Math.round((clip.duration||6.466)*1000);
  bar.style.setProperty('--pos',(100*ms/length)+'%');
  position.max=length;position.value=ms;
  position.setAttribute('aria-valuetext',(ms/1000).toFixed(1).replace('.',',')+' с из 6,5 с');
  clock.textContent='00:0'+Math.min(6,Math.ceil((length-ms)/1000));
  say.hidden=false;
  say.textContent=ms===0&&clip.paused?'«Я не включал камеру и не ставил свет»':(voiceLines.find(([a,b])=>ms>=a*1000&&ms<b*1000)||voiceLines.find(([a,b])=>ms<=b*1000)||voiceLines.at(-1))[2].replace('\n',' ');
 };
 const paint=()=>{
  btn.classList.toggle('running',!clip.paused);
  btn.setAttribute('aria-label',clip.paused?'Послушать голос':'Поставить голос на паузу');
  cancelAnimationFrame(raf);
  const draw=()=>{tick();if(!clip.paused)raf=requestAnimationFrame(draw)};
  draw()
 };
 let raf;
 const start=()=>clip.play().catch(()=>{if(!clip.paused||clip.error)clip.controls=true});
 btn.addEventListener('click',()=>clip.paused?start():clip.pause());
 for(const e of ['play','pause','ended','loadedmetadata'])clip.addEventListener(e,paint);
 position.addEventListener('input',()=>{
  let t=Number(position.value)/1000;
  if(clip.readyState===0)clip.preload='auto';
  clip.currentTime=t;tick();
 });
 position.addEventListener('keydown',e=>{
  if(!['ArrowLeft','ArrowRight'].includes(e.key))return;
  e.preventDefault();position.value=Number(position.value)+(e.key==='ArrowRight'?250:-250);position.dispatchEvent(new Event('input'));
 });
 one('.sound-console').hidden=false;paint();
}
const demo=one('.store-demo');
if(demo){
 const group=one('.store-keys',demo),keys=all('.store-key',group),panels=keys.map(btn=>document.getElementById(btn.getAttribute('aria-controls')));
 const film=panels[0],poster=one('.view-card',demo);
 const orbit=one('.orbit',demo),turning=one('video',orbit),angle=one('.orbit-bar output',demo);
 let tick=0,motion=0,grab=null;
 const total=60;
 const updateFrame=()=>{
  motion=0;
  if(turning.readyState<1||turning.seeking)return;
  const time=(tick+.18)/30;
  if(Math.abs(time-turning.currentTime)>.009)turning.currentTime=time;
 };
 function turnTo(i){
  tick=(Math.round(i)%total+total)%total;
  angle.textContent=tick*6+'°';
  orbit.setAttribute('aria-valuenow',String(tick*6));
  orbit.setAttribute('aria-valuetext',tick*6+'°');
  if(!turning.hasAttribute('src')){
   turning.preload='auto';
   turning.src=turning.dataset.spin;
   turning.load();
  }
  if(!motion)motion=requestAnimationFrame(updateFrame);
 }
 for(const evt of ['loadedmetadata','seeked'])turning.addEventListener(evt,()=>{if(!motion)motion=requestAnimationFrame(updateFrame)});
 turning.addEventListener('error',()=>{
  orbit.setAttribute('aria-disabled','true');
  one('.orbit-bar',demo).hidden=true;
  const tip=document.createElement('p');tip.className='orbit-error';tip.textContent='Выберите ракурс под видео.';
  orbit.parentElement.append(tip);
 });
 orbit.addEventListener('pointerdown',e=>{
  if(!e.isPrimary||e.button!==0)return;
  grab={id:e.pointerId,x:e.clientX,step:tick};
  orbit.setPointerCapture(e.pointerId);
  orbit.classList.add('grabbing');
 });
 orbit.addEventListener('pointermove',e=>{
  if(!grab||grab.id!==e.pointerId)return;
  turnTo(grab.step+(e.clientX-grab.x)*total/Math.max(260,orbit.clientWidth*1.35));
 });
 for(const evt of ['pointerup','pointercancel','lostpointercapture'])orbit.addEventListener(evt,()=>{grab=null;orbit.classList.remove('grabbing')});
 orbit.addEventListener('keydown',e=>{
  const delta={Home:-tick,End:59-tick,ArrowLeft:-1,ArrowRight:1,ArrowUp:1,ArrowDown:-1,PageUp:5,PageDown:-5}[e.key];
  if(delta===undefined)return;
  e.preventDefault();turnTo(tick+delta);
 });
 one('.prev-angle',demo).addEventListener('click',()=>turnTo(tick-3));
 one('.next-angle',demo).addEventListener('click',()=>turnTo(tick+3));
 function startAngle(){
  turnTo(tick);
  if(location.hash==='#spin'&&!demo.hasAttribute('data-aligned')){
   demo.dataset.aligned='true';
   requestAnimationFrame(()=>demo.scrollIntoView({block:'start',behavior:'instant'}));
  }
 }
 let started=false;
 poster.addEventListener('click',()=>show(0,true));
 function show(n,play){
  panels.forEach((v,i)=>{v.hidden=i!==n;keys[i].setAttribute('aria-pressed',String(i===n))});
  if(n===1)startAngle();
  if(n!==0){film.pause();started=false}
  else if(play){
   const initial=!started;started=true;
   film.play().catch(()=>{});
   if(initial)film.focus({preventScroll:true});
  }
  poster.hidden=n!==0||started;film.hidden=n!==0||!started;
 }
 keys.forEach((btn,i)=>{
  btn.addEventListener('click',()=>show(i,true));
  btn.addEventListener('keydown',e=>{
   const dx={ArrowLeft:-1,ArrowRight:1,ArrowUp:-1,ArrowDown:1,Home:-i,End:keys.length-1-i}[e.key];
   if(dx===undefined)return;
   e.preventDefault();
   const k=(i+dx+keys.length)%keys.length;
   keys[k].focus({preventScroll:true});show(k,false);
  });
 });
 group.hidden=false;demo.classList.add('ready');
 show(location.hash==='#spin'?1:0,false);
 addEventListener('hashchange',()=>{
  if(location.hash==='#spin'){delete demo.dataset.aligned;show(1,false)}
  else if(location.hash==='#listing'){film.pause();started=false;show(0,false)}
 });
}
const manual=all('#talkback,.store-media>video');
if(manual.length){
 const pause=()=>manual.forEach(clip=>clip.pause());
 observeOverlays(()=>{if(overlay())pause()});
 addEventListener('pagehide',pause);document.addEventListener('visibilitychange',()=>{if(document.hidden)pause()});
 if('IntersectionObserver' in window){
  const guard=new IntersectionObserver(rows=>{for(const r of rows)if(!r.isIntersecting)r.target.pause()});
  manual.forEach(clip=>guard.observe(clip));
 }
}

function showFilm(a){
 gallery=[];skipset.hidden=true;
 const {film,duration,poster,spot,title:headline}=a.dataset;
 title.textContent=headline;counter.textContent=duration;
 const movie=document.createElement('video');
 // Select a real alternate cut on portrait phones. Don't fetch either master until play.
 const vertical=Boolean(a.dataset.mobile && matchMedia('(max-aspect-ratio: 4/5)').matches);
 const wide=a.href.split('#')[0];
 const absolute=path=>new URL(path,document.baseURI).href;
 const full=vertical?absolute(a.dataset.mobile):wide;
 const reduced=vertical?a.dataset.mobileLight:a.dataset.light;
 const light=!offline&&reduced&&economize()?absolute(reduced):'';
 movie.controls=true;movie.playsInline=true;movie.preload='auto';
 movie.setAttribute('aria-label',headline);movie.poster=poster;
 if(portraitFilms.has(film)||vertical)movie.className='portrait';
 if(vertical){movie.style.setProperty('--screenRatio','9/16');movie.poster=a.dataset.smallPoster||poster}
 movie.addEventListener('loadedmetadata',()=>{
  if(spot&&Number(spot)>0)movie.currentTime=Number(spot);
  if(movie.videoWidth&&movie.videoHeight)movie.style.setProperty('--screenRatio',movie.videoWidth+'/'+movie.videoHeight);
 },{once:true});
 movie.addEventListener('error',()=>{
  if(!movie.isConnected||!movie.hasAttribute('src'))return;
  if(light&&movie.src===light){
   movie.src=full;
   movie.play().catch(()=>{});
  }else if(vertical&&movie.src===full){
   // A missing portrait file should not leave a broken link beneath a playing fallback.
   const getFile=one('a.download',legend);
   if(getFile){getFile.href=wide;getFile.download='Nikita-Ulyanov-Video-16x9.mp4'}
   for(const link of all('a:not(.reel-contact)',legend))if(link.href===full)link.href=wide;
   movie.classList.remove('portrait');movie.style.setProperty('--screenRatio','16/9');
   movie.poster=poster;movie.src=wide;movie.play().catch(()=>{});
  }else problem(a);
 });
 movie.src=light||full;screen.append(movie);
 if(film==='eau'){movie.loop=true;movie.muted=true}
 if(film==='voice')voiceCaptions(movie);
 if(film==='test-drive')voiceCaptions(movie,mcLines);
 if(film==='reel')trackReel(movie);
 legend.append(popout(vertical?{href:full}:a,film==='reel'?(offline?'Открыть шоурил в MP4':'Открыть отдельно'):'Открыть видео отдельно'));
 if(film!=='reel'){
  const cv=cvPage||inCV;
  const place=a.dataset.case;
  const sourceTag=catalog?.dataset.selected;
  const card=catalog&&place?Array.from(catalog.querySelectorAll('.piece')).find(row=>one('[data-case]',row)?.dataset.case===place):null;
  if(place){
   const dest=new URL(place,document.baseURI);
   if(cv)dest.searchParams.set('from','resume');
   else if(sourceTag&&card)dest.searchParams.set('view',projectSets[sourceTag]?.includes(card.id.slice(5))?sourceTag:'all');
   const more=document.createElement('a');
   more.href=dest.href;more.textContent='К кейсу';more.className='after-film';
   more.append(one('.topbar .i-go').cloneNode(true));
   legend.prepend(more);
  }
  const route=one('.talk');
  const target=cv?route.href:(a.dataset.discuss||route.href);
  const contact=popout({href:target},cv?'О вакансии':'Обсудить проект');
  contact.className='after-contact';
  if(!cv)bindBrief?.(contact,a);
  legend.insertBefore(contact,legend.lastChild);
  const direct=legend.lastChild;
  direct.className='film-file';
  direct.setAttribute('aria-label','Открыть видео отдельно');
  direct.firstChild.nodeValue='MP4';
  const verb=document.createElement('span');verb.textContent='Открыть';direct.prepend(verb);
 }
 if(film==='reel'){
  const vacancy=cvPage||inCV;
  const cta=popout(one('.talk'),vacancy?'Обсудить вакансию':'Обсудить проект');
  cta.className='reel-contact';legend.prepend(cta);
  if(!vacancy)bindBrief?.(cta,a);
  if(!offline){
   const open=legend.lastChild;
   open.className='reel-open';
   open.setAttribute('aria-label','Открыть шоурил в MP4');
   open.firstChild.nodeValue='MP4';
  }
 }
 if(film==='reel'&&!offline){
  const download=document.createElement('a');
  download.href=full;
  download.download=a.dataset.mobile?'Nikita-Ulyanov-Video-'+(vertical?'9x16':'16x9')+'.mp4':'Nikita-Ulyanov-Showreel.mp4';
  download.className='download';
  download.textContent='Скачать шоурил';download.insertAdjacentHTML('beforeend',"<svg class=\"icon i-download\" width=\"22\" height=\"22\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.8\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path d=\"M12 2v13M6 9l6 6 6-6M3 16v5h18v-5\"/></svg>");legend.append(download);
 }
 movie.play().catch(()=>{});
}
function showImage(index){
 if(!gallery.length)return;
 at=(index+gallery.length)%gallery.length;
 const a=gallery[at];
 title.textContent=a.dataset.title;
 counter.textContent=gallery.length>1?(at+1)+' / '+gallery.length:'';
 skipset.hidden=gallery.length<2;
 const img=new Image();
 img.alt=a.dataset.title;img.src=a.href;
 img.addEventListener('error',()=>{if(img.isConnected)problem(a)},{once:true});
 screen.replaceChildren(img);
 legend.replaceChildren(popout(a,'Открыть изображение'));
}
function openViewer(a){
 last=a;navigation(false);
 document.documentElement.classList.add('viewing');
 player.showModal();autoplay();
 if(a.hasAttribute('data-film'))showFilm(a);
 else{
  gallery=all('[data-img]').filter(n=>n.dataset.img===a.dataset.img);
  showImage(gallery.indexOf(a));
 }
 dismiss.focus({preventScroll:true});
}
document.addEventListener('click',e=>{
 const item=e.target.closest('a[data-img],a[data-film]');
 if(!item||e.defaultPrevented||e.button!==0||e.altKey||e.ctrlKey||e.metaKey||e.shiftKey||!player.showModal)return;
 e.preventDefault();openViewer(item);
});
function closeViewer(){if(player.open)player.close()}
legend.addEventListener('click',e=>{if(e.target.closest('.after-film')&&!e.ctrlKey&&!e.metaKey&&!e.shiftKey&&!e.altKey)closeViewer()});
player.addEventListener('close',()=>{
 const selected=gallery[at];
 if(selected?.dataset.img==='listing'&&selected!==last){
  one('.store-keys [aria-controls="'+selected.parentElement.id+'"]')?.click();
  last=selected;
 }
 resetScreen();gallery=[];
 if(!brief?.open){
  document.documentElement.classList.remove('viewing');
  if(last)last.focus({preventScroll:true});
 }
 last=null;autoplay();
});
dismiss.addEventListener('click',closeViewer);
player.addEventListener('click',e=>{if(e.target===player)closeViewer()});
one('#prev').addEventListener('click',()=>showImage(at-1));
one('#next').addEventListener('click',()=>showImage(at+1));
let start=null;
screen.addEventListener('touchstart',e=>{
 start=gallery.length>1&&e.touches.length===1?e.touches[0]:null;
},{passive:true});
screen.addEventListener('touchend',e=>{
 if(start&&e.changedTouches.length===1){
  const pt=e.changedTouches[0],x=pt.clientX-start.clientX,y=pt.clientY-start.clientY;
  if(Math.abs(x)>46&&Math.abs(x)>Math.abs(y)*1.6&&(!window.visualViewport||window.visualViewport.scale<1.05))showImage(at+(x<0?1:-1));
 }
 start=null;
},{passive:true});
document.addEventListener('keydown',e=>{
 if(player.open){
  if(gallery.length>1&&(e.key==='ArrowRight'||e.key==='ArrowLeft')){
   e.preventDefault();showImage(at+(e.key==='ArrowRight'?1:-1));
  }
  return;
 }
 if(e.key==='Escape'&&topbar.classList.contains('expanded')){
  navigation(false);burger.focus({preventScroll:true});
 }
});
addEventListener('pagehide',()=>{one('video',screen)?.pause()});
})();


(()=>{
 'use strict';
 const chapters=Array.from(document.querySelectorAll('details.parts-stories,details.team-examples,details.gs-extra[id]'));
 if(chapters.length){
  const reveal=()=>{
   const area=chapters.find(n=>'#'+n.id===location.hash);
   if(!area)return;
   area.open=true;
   requestAnimationFrame(()=>area.scrollIntoView({block:'start',behavior:'instant'}));
  };
  reveal();addEventListener('hashchange',reveal);
  for(const a of document.querySelectorAll('a[href^="#"]')){
   a.addEventListener('click',()=>{if(a.hash===location.hash)reveal()});
  }
 }

 const items=Array.from(document.querySelectorAll('details.offer'));
 const bar=document.querySelector('.topbar');
 const resolve=()=>{
  const selected=items.find(n=>'#'+n.id===location.hash);
  if(!selected)return;
  for(const item of items)item.open=item===selected;
  requestAnimationFrame(()=>selected.scrollIntoView({block:'start',behavior:'instant'}));
 };
 if(items.length){resolve();addEventListener('hashchange',resolve)}
 for(const item of items){
  const summary=item.querySelector('summary');
  summary.addEventListener('click',()=>{
   // A previous expanded item may collapse above the new heading.
   requestAnimationFrame(()=>{
    if(!item.open)return;
    for(const other of items)if(other!==item&&other.open)other.open=false;
    const rect=item.getBoundingClientRect();
    const availableTop=bar.getBoundingClientRect().bottom+7;
    if(rect.top<availableTop||rect.bottom>window.innerHeight-9){
     item.scrollIntoView({block:'start',behavior:'instant'});
    }
   });
  });
 }
})();

;(() => {
  'use strict';
  const buttons = document.querySelectorAll('.paired .rink-toggle[data-preview]');
  if (!buttons.length) return;
  const modal = document.getElementById('player');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  let current = null;

  function stop() {
    if (!current) return;
    const {button, video, observer, label} = current;
    current = null;
    observer?.disconnect();
    video.pause();
    video.removeAttribute('src');
    video.load();
    video.remove();
    button.classList.remove('is-active');
    button.querySelector('span').textContent = label;
  }

  function compare(button, shots, note) {
    const same = current?.button === button;
    stop();
    if (same || document.hidden || modal?.open) return;

    note.textContent = '';
    const video = document.createElement('video');
    video.className = 'rink-preview';
    video.muted = video.defaultMuted = video.playsInline = true;
    video.disablePictureInPicture = true;
    video.loop = !reduced.matches;
    video.setAttribute('aria-hidden', 'true');
    const caption = button.querySelector('span');
    const state = {button, video, label: caption.textContent};
    current = state;
    caption.textContent = 'Остановить сравнение';
    button.classList.add('is-active');

    const fail = () => {
      if (current !== state) return;
      stop();
      note.textContent = 'Сравнение не загрузилось. Откройте ролики по отдельности.';
    };
    video.addEventListener('playing', () => video.classList.add('is-playing'));
    video.addEventListener('ended', () => { if (current === state) stop(); });
    video.addEventListener('error', fail);
    shots.append(video);
    const top = document.querySelector('.topbar')?.getBoundingClientRect().height || 0;
    const rect = shots.closest('.rink-view').getBoundingClientRect();
    if (rect.bottom > innerHeight || rect.top < top) {
      const pair = shots.closest('.paired').getBoundingClientRect();
      const space = innerHeight - top - pair.height;
      const offset = space >= 0 ? pair.top - top - space / 2 : rect.bottom - innerHeight;
      window.scrollBy({top:offset, behavior:'instant'});
    }
    if ('IntersectionObserver' in window) {
      state.observer = new IntersectionObserver(([entry]) => {
        if (current === state && !entry.isIntersecting) stop();
      }, {rootMargin:'-' + Math.ceil(top) + 'px 0px 0px 0px'});
      state.observer.observe(shots);
    }
    video.src = button.dataset.preview;
    video.play().catch(fail);
  }

  for (const button of buttons) {
    const shots = document.getElementById(button.getAttribute('aria-controls'));
    if (!shots) continue;
    const note = button.closest('.paired').querySelector('.rink-note');
    button.hidden = false;
    button.addEventListener('click', () => compare(button, shots, note));
  }
  for (const modal of document.querySelectorAll('#player,#brief')) new MutationObserver(() => {
    if (modal.open) stop();
  }).observe(modal, {attributes:true, attributeFilter:['open']});
  document.addEventListener('visibilitychange', () => { if (document.hidden) stop(); });
  document.addEventListener('keydown', event => { if (event.key === 'Escape') stop(); });
  window.addEventListener('pagehide', stop);
})();
