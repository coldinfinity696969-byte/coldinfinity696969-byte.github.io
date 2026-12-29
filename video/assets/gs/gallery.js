(() => {
 const shots=[...document.querySelectorAll('.gs-profile img,.gs-pins img,.gs-covers img,.gs-strip img,.gs-price-grid img,.gs-gifts img,.gs-stationery img,.gs-demo img')];
 const modal=document.getElementById('gsZoom'), image=modal.querySelector('img'), label=modal.querySelector('span');
 let i=0, start=null, back=null;
 function display(next){
  i=(next+shots.length)%shots.length;
  const item=shots[i];
  image.src=item.currentSrc||item.src;
  image.alt=item.alt;
  label.textContent=(i+1)+' / '+shots.length;
 }
 shots.forEach((item,pos)=>{
  item.setAttribute('role','button');item.tabIndex=0;
  item.setAttribute('aria-haspopup','dialog');
  item.setAttribute('aria-label','Увеличить. '+item.alt);
  item.addEventListener('click',()=>{
   back=item;display(pos);modal.showModal();document.documentElement.classList.add('gs-zooming');
  });
  item.addEventListener('keydown',e=>{
   if(e.key===' '||e.key==='Enter'){e.preventDefault();item.click();}
  });
 });
 modal.querySelector('.gs-close').onclick=()=>modal.close();
 modal.querySelectorAll('[data-dir]').forEach(button=>button.onclick=()=>display(i+Number(button.dataset.dir)));
 modal.addEventListener('close',()=>{document.documentElement.classList.remove('gs-zooming');back?.focus({preventScroll:true});});
 modal.addEventListener('click',e=>{if(e.target===modal)modal.close();});
 modal.addEventListener('keydown',e=>{
  if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();e.stopPropagation();display(i+(e.key==='ArrowRight'?1:-1));}
 });
 modal.addEventListener('touchstart',e=>{start=e.touches.length===1?e.touches[0].clientX:null;},{passive:true});
 modal.addEventListener('touchend',e=>{if(start===null)return;const dx=e.changedTouches[0].clientX-start;if(Math.abs(dx)>60)display(i+(dx<0?1:-1));start=null;},{passive:true});
})();
