import {readFileSync as read,writeFileSync as write,mkdirSync,copyFileSync} from 'node:fs'
import {marked} from 'marked'
const src=read('README.md','utf8').replaceAll('\r','')
const chapters=src.split(/^## /m).slice(2)
const names=['letter','report','photos','questions','statement']
if(chapters.length!==names.length) throw Error('Check chapter titles')
const num=i=>String(i+1).padStart(2,'0')
let nav='',article=''
mkdirSync('dist/images',{recursive:true})
for(const icon of ['icon.svg','icon-32.png','touch-icon.png']){
 copyFileSync('reader/'+icon,'dist/'+icon)
}
function picture(file){
 if(!/^\.\/图片\/image\d{2}\.jpeg$/.test(file) && file!=='reader/qa.jpg') throw Error('Unexpected asset '+file)
 const url='images/'+file.split('/').pop()
 copyFileSync(file,'dist/'+url)
 return url
}
for(const [i,ch] of chapters.entries()){
 const [title,...rest]=ch.trim().split('\n')
 const id=names[i]
 nav+='<a href="#'+id+'"><small>'+num(i)+'</small>'+title+'</a>'
 article+='<section id="'+id+'"><div class="label">第 '+num(i)+' 章</div><h2>'+title+'</h2>'
 if(id==='photos'){
 const parts=rest.join('\n').split(/^### /m).slice(1)
 article+='<div class="editor-note">文中及图片中的部分个人信息由本站整理者打码。</div><div class="grid">'
 const groups={1:'信访与寄件',5:'救助与家庭证明',8:'就医与资助',15:'转学申请',27:'简历与获奖证书',54:'论文与研究成果',70:'报道及其他证明'}
 for(const [k,item] of parts.entries()){
 if(groups[k+1]){
  const anchor='group-'+num(k)
  article+='<h3 id="'+anchor+'">'+groups[k+1]+'</h3>'
  nav+='<a href="#'+anchor+'" class="sub">'+num(k)+'　'+groups[k+1]+'</a>'
 }
 const [name,caption]=item.trim().split(/\n+/)
 const file=item.match(/\((\.\/图片\/[^)]+)\)/)[1]
 article+='<button class="photo"><img loading="lazy" alt="'+name+'" src="'+picture(file)+'"><span>'+name+'</span><small>'+caption+'</small></button>'
 }
 article+='</div>'
 }else{
 const md=rest.join('\n').replace(/<img .*?>/,'![网络舆情监测系统采购截图](reader/qa.jpg)')
 article+=marked.parse(md,{breaks:true}).replace('src="reader/qa.jpg"','loading="lazy" src="'+picture('reader/qa.jpg')+'"')
 if(id==='questions'){
 let q=0
 article=article.replace(/<h3>(Q\d：.*?):?：?<\/h3>/g,(_,t)=>{
 nav+='<a class="sub" href="#q'+(++q)+'">'+t+'</a>'
 return '<h3 id="q'+q+'">'+t+'</h3>'
 })
 }
 }
 article+='</section>'
}
const page=read('reader/page.html','utf8')
 .replace('/*viewer*/',()=>read('reader/viewer.css','utf8'))
 .replace('<!--viewer-->',()=>read('reader/viewer.html','utf8'))
 .replace('/*viewerJS*/',()=>read('reader/viewer.js','utf8'))
 .replace('<!--nav-->',()=>nav).replace('<!--article-->',()=>article)

write('dist/index.html',page)
