'use strict';
const q=selector=>document.querySelector(selector);
const cover=q('.cover'),video=q('video'),nav=q('nav'),download=q('#download');
const chapters=[...nav.children];
const portrait=matchMedia('(max-aspect-ratio:4/5)');
const full=()=>portrait.matches?cover.dataset.mobile:cover.getAttribute('href');
function updateDownload(){
 if(!cover.hidden)download.href=full();
}
portrait.addEventListener?.('change',updateDownload);
updateDownload();
let active,backup;
function cue(seconds){
 const frame=Math.floor(30*seconds+.001);
 const link=chapters.filter(x=>+x.dataset.frame<=frame).pop();
 if(!link||active===link)return;
 const focus=active===document.activeElement;
 if(active)active.hidden=true;
 link.hidden=false;
 active=link;
 if(focus)link.focus({preventScroll:true});
}
function pausedLink(){video.pause()}
nav.addEventListener('focusin',pausedLink);
nav.addEventListener('pointerdown',pausedLink);
for(const event of ['timeupdate','seeked','ended','pause'])video.addEventListener(event,()=>cue(video.currentTime));
if(video.requestVideoFrameCallback){
 const mark=(_,data)=>{cue(data.mediaTime);video.requestVideoFrameCallback(mark)};
 video.requestVideoFrameCallback(mark);
}
function start(url){
 video.src=url;
 video.play().catch(()=>{});
}
video.addEventListener('error',()=>{
 if(backup){const other=backup;backup=null;start(other);return}
 nav.hidden=true;download.hidden=false;
 video.hidden=true;cover.hidden=false;
 q('.watch').textContent='Открыть MP4 ↗';
 cover.href=download.href;cover.setAttribute('aria-label','Открыть шоурил в формате MP4');
 cover.removeEventListener('click',play);
});
function play(event){
 if(event.ctrlKey||event.metaKey||event.shiftKey||event.altKey)return;
 event.preventDefault();
 const low=portrait.matches?cover.dataset.mobileLight:cover.dataset.light;
 const network=navigator.connection,small=network?.saveData||/2g|3g/.test(network?.effectiveType||'');
 const high=full();
 backup=small?high:low;
 download.href=high;
 video.poster=q('img').currentSrc;
 cover.hidden=true;video.hidden=false;nav.hidden=false;download.hidden=true;
 cue(0);
 start(small?low:high);
 video.focus({preventScroll:true});
}
cover.addEventListener('click',play);
