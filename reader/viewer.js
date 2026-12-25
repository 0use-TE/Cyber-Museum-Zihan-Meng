const dialog=$('#viewer'),stage=$('#stage'),sheet=$('#sheet'),film=$('#film')
const photos=[...document.querySelectorAll('article img')]
let index=0,scale=1,fit=1,x=0,y=0
const clamp=(v,l,h)=>Math.max(l,Math.min(h,v))
const usable=()=>stage.clientWidth-2*parseFloat(getComputedStyle(dialog).getPropertyValue('--edge'))
function render(){
 const dx=Math.max(0,(sheet.naturalWidth*scale-usable())/2)
 const dy=Math.max(0,(sheet.naturalHeight*scale-stage.clientHeight+24)/2)
 x=clamp(x,-dx,dx);y=clamp(y,-dy,dy)
 sheet.style.transform='translate(-50%,-50%) translate('+x+'px,'+y+'px) scale('+scale+')'
 $('#scale').textContent=Math.round(scale*100)+'%'
 stage.classList.toggle('movable',scale>fit+.001)
}
function reset(){
 if(!dialog.open||!sheet.naturalWidth)return
 fit=Math.min(usable()/sheet.naturalWidth,(stage.clientHeight-24)/sheet.naturalHeight,1.3)
 scale=fit;x=y=0;render()
}
function zoom(to,cx=0,cy=0){
 const next=clamp(to,Math.min(1,fit),Math.max(6,fit*6))
 x=cx+(x-cx)*next/scale;y=cy+(y-cy)*next/scale
 scale=next;render()
}
function atPoint(e,to){
 const r=stage.getBoundingClientRect()
 zoom(to,e.clientX-r.left-r.width/2,e.clientY-r.top-r.height/2)
}
function show(n){
 index=(n+photos.length)%photos.length
 const pic=photos[index]
 if(!dialog.open)dialog.showModal()
 $('#vcount').innerHTML='<strong>'+String(index+1).padStart(2,'0')+'</strong> / '+photos.length
 $('#vname').textContent=pic.alt
 sheet.alt=pic.alt;sheet.src=pic.src
 if(sheet.complete)reset()
 const old=film.querySelector('[aria-current]')
 if(old)old.removeAttribute('aria-current')
 const active=film.children[index]
 active.setAttribute('aria-current','true')
 film.scrollLeft=active.offsetLeft-film.firstElementChild.offsetLeft-(film.clientWidth-active.clientWidth)/2
}
sheet.onload=reset
new ResizeObserver(reset).observe(stage)
photos.forEach((img,n)=>{
 const el=img.closest('button')||img
 el.onclick=()=>show(n)
 if(el===img){img.tabIndex=0;img.onkeydown=e=>{if(e.key==='Enter')el.click()}}
 const thumb=document.createElement('button')
 thumb.title=(n+1)+' · '+img.alt
 thumb.setAttribute('aria-label',thumb.title)
 const mini=new Image()
 mini.loading='lazy';mini.src=img.src;mini.alt=''
 thumb.append(mini);film.append(thumb);thumb.onclick=()=>show(n)
})
$('#close').onclick=()=>dialog.close()
$('#prev').onclick=()=>show(index-1)
$('#next').onclick=()=>show(index+1)
$('#plus').onclick=()=>zoom(scale*1.3)
$('#minus').onclick=()=>zoom(scale/1.3)
$('#scale').onclick=()=>zoom(1)
$('#fit').onclick=reset
$('#wide').onclick=()=>{
 if(!sheet.naturalWidth)return
 scale=usable()/sheet.naturalWidth;x=0;y=sheet.naturalHeight*scale/2;render()
}
stage.addEventListener('wheel',e=>{
 e.preventDefault()
 if(e.deltaY)atPoint(e,scale*Math.exp(-clamp(e.deltaY,-180,180)*.002))
},{passive:false})
const fingers=new Map()
let start,dist=0
function distance(){
 const [a,b]=fingers.values()
 return Math.hypot(a.clientX-b.clientX,a.clientY-b.clientY)
}
stage.onpointerdown=e=>{
 if(e.target.closest('button')||e.button!==0)return
 stage.setPointerCapture(e.pointerId);fingers.set(e.pointerId,e)
 if(fingers.size===1)start={x,y,px:e.clientX,py:e.clientY,target:e.target}
 else{start.pinch=true;dist=distance()}
}
stage.onpointermove=e=>{
 if(!fingers.has(e.pointerId))return
 fingers.set(e.pointerId,e)
 if(fingers.size>1){
  const [a,b]=fingers.values(),d=distance()
  if(dist)atPoint({clientX:(a.clientX+b.clientX)/2,clientY:(a.clientY+b.clientY)/2},scale*d/dist)
  dist=d
 }else if(!start.pinch){
  x=start.x+e.clientX-start.px;y=start.y+e.clientY-start.py;render()
 }
}
stage.onpointerup=e=>{
 if(!fingers.delete(e.pointerId)||start.pinch)return
 const dx=e.clientX-start.px,dy=e.clientY-start.py
 if(scale<=fit+.001 && Math.abs(dx)>48 && Math.abs(dx)>Math.abs(dy)*1.4)show(index+(dx<0?1:-1))
 else if(Math.hypot(dx,dy)<6){
  if(start.target===stage)dialog.close()
  else if(scale>fit+.001)reset()
  else atPoint(e,Math.max(1,fit*2))
 }
}
stage.onpointercancel=()=>fingers.clear()
dialog.onclose=()=>fingers.clear()
document.addEventListener('keydown',e=>{
 if(e.key==='Escape')menu(false)
 if(!dialog.open||e.ctrlKey||e.metaKey)return
 const id=({ArrowLeft:'prev',ArrowRight:'next','+':'plus','=':'plus','-':'minus','0':'fit','1':'scale',w:'wide'})[e.key]
 if(id){e.preventDefault();$('#'+id).click()}
})
