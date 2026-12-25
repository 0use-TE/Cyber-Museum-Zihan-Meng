import {readFileSync as read,writeFileSync as write,mkdirSync} from 'node:fs'
import {marked} from 'marked'
const src=read('README.md','utf8').replaceAll('\r','')
const chapters=src.split(/^## /m).slice(2)
const names=['letter','report','photos','questions','statement']
if(chapters.length!==names.length) throw Error('Check chapter titles')
const num=i=>String(i+1).padStart(2,'0')
let nav='',article=''
const picture=file=>'data:image/jpeg;base64,'+read(file).toString('base64')
for(const [i,ch] of chapters.entries()){
 const [title,...rest]=ch.trim().split('\n')
 const id=names[i]
 nav+='<a href="#'+id+'"><small>'+num(i)+'</small>'+title+'</a>'
 article+='<section id="'+id+'"><div class="label">第 '+num(i)+' 章</div><h2>'+title+'</h2>'
 if(id==='photos'){
 const parts=rest.join('\n').split(/^### /m).slice(1)
 article+='<p class="note">保留原附件编号，点击图片可放大查看。</p><div class="grid">'
 for(const [k,item] of parts.entries()){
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
const page=read('reader/page.html','utf8').replace('<!--note-->','公开阅读版 · 以下为作者自述，已隐去部分个人信息及附件。').replace('<!--nav-->',()=>nav).replace('<!--article-->',()=>article)
mkdirSync('dist',{recursive:true})
write('dist/index.html',page)
