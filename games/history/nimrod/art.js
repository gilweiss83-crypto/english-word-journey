function icon(name,size=22){
 const paths={
 book:'M12 6Q7 3 2 5v15q5-2 10 0 5-2 10 0V5q-5-2-10 1v14',
 sound:'M3 9h4l5-5v16l-5-5H3z M16 8q4 4 0 8 M19 5q7 7 0 14',
 mute:'M3 9h4l5-5v16l-5-5H3z M16 9l6 6m0-6-6 6',
 help:'M9 9a3 3 0 1 1 4 2.8q-1 .4-1 2 M12 17v.1 M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0',
 cross:'M6 6l12 12M6 18 18 6',check:'M4 12l5 5L20 6',
 lock:'M6 10h12v10H6z M8 10V7a4 4 0 0 1 8 0v3 M12 14v2',
 home:'M2 11l10-9 10 9M5 9v12h5v-7h4v7h5V9',
 hint:'M9 17c0-4-4-4-4-9a7 7 0 0 1 14 0c0 5-4 5-4 9zM10 21h4',
 arrow:'M12 5l-7 7 7 7M6 12h15',
 map:'M2 5l7-2 6 3 7-2v15l-7 2-6-3-7 2z M9 3v15M15 6v15',
 reset:'M3 4v6h6 M3 10a9 9 0 1 1 1 7'
 }
 return '<svg class="ic" aria-hidden="true" width="'+size+'" height="'+size+'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="'+paths[name]+'"/></svg>'
}
function art(name,size=30){
 const i=['gate','scroll','water','leaf','tower','chest','key','star','shield'].indexOf(name)
 return '<i aria-hidden="true" class="sprite '+name+'" style="--s:'+size+'px;--x:'+i%3*50+'%;--y:'+Math.floor(i/3)*50+'%"></i>'
}
function buddy(mood='wave'){
 return '<i aria-hidden="true" class="buddy '+mood+'"></i>'
}
function terrain(i){
 let tree=(x,y,s=1)=>'<g transform="translate('+x+' '+y+') scale('+s+')"><path d="M0 2v-35" stroke="#683922" stroke-width="6"/><ellipse cy="-33" rx="14" ry="22" fill="#22684a"/><ellipse cy="-39" cx="-3" rx="11" ry="15" fill="#63a83a"/><ellipse cy="-45" cx="-5" rx="7" ry="8" fill="#a6cd4c"/></g>'
 let picture=[
 '<path fill="#af7746" d="M10 90 58 27 96 27 113 90"/><path fill="#eab46a" d="M58 27 20 90 48 90 73 27M84 27 70 90 91 90"/><path fill="#729b32" d="M50 39 57 25 96 25 100 35 86 32 69 36"/><path d="M74 25V6" stroke="#743f21" stroke-width="3"/><path fill="#fc4730" d="M75 6l22 5-22 6"/>'+tree(125,77,.82),
 '<path fill="#548a3c" d="M0 10Q35 6 89 90H0"/><path fill="#82b834" d="M150 21Q113 14 55 90H150"/><path fill="#d6ec70" d="M150 21Q111 14 55 90L103 51Z"/>'+tree(24,68,.8)+tree(113,72,.54),
 '<path fill="#66deee" d="M69 54Q106 60 64 69T97 90H44Q13 77 62 67T69 54"/>'+tree(109,54,.9)+tree(23,72,1.23)+tree(44,64,.79)+tree(130,81,1.3),
 '<path fill="#ecca85" d="M42 54L117 90H141L51 54ZM118 54L17 90H44L126 54Z"/>'+tree(22,64,.66)+tree(129,78,.5)
 ]
 return '<svg aria-hidden="true" viewBox="0 0 150 90" class="terrain" preserveAspectRatio="xMidYMid slice"><defs><linearGradient id="sky'+i+'" x2="0" y2="1"><stop stop-color="#58c2f2"/><stop offset="1" stop-color="#fcf6c4"/></linearGradient></defs><path fill="url(#sky'+i+')" d="M0 0H150V90H0Z"/><circle cx="35" cy="22" r="13" fill="#fff6ac"/><path fill="#70b6aa" d="M0 44L24 34 59 55 92 32 118 48 150 30V90H0Z"/><path fill="#a7d552" d="M0 56Q50 51 150 56V90H0Z"/>'+picture[i]+'</svg>'
}
const reduce=()=>matchMedia('(prefers-reduced-motion: reduce)').matches
function burst(anchor,amount=18,large=false){
 if(reduce()||!anchor)return
 const r=anchor.getBoundingClientRect()
 for(let k=0;k<amount;k++){
  const el=document.createElement('i'),angle=Math.random()*Math.PI*2
  const mag=(large?170:46)*(.5+Math.random()),x=mag*Math.cos(angle),y=mag*Math.sin(angle)-(large?92:10)
  el.className='confetti';el.style.cssText='top:'+(r.top+r.height/2)+'px;left:'+(r.left+r.width/2)+'px;background:'+['#ffb70d','#fff587','#ff7766','#3fc69a','#4fcbff'][k%5]
  document.body.append(el)
  const frames=Array.from({length:18},(_,j)=>{
   let t=j/17
   return {transform:'translate('+x*t+'px,'+(y*t+(large?280:27)*t*t)+'px) rotate('+(t*530)+'deg) scale('+(large?1.24:.78)+')',opacity:t>.7?(1-t)/.3:1}
  })
  el.animate(frames,{duration:(large?1000:450)+Math.random()*350,easing:'ease-out'}).finished.then(()=>el.remove())
 }
}
function deliverKey(){
 if(reduce())return
 let place=$('.brand .key').getBoundingClientRect(),src=$('.found .sprite').getBoundingClientRect()
 let e=document.createElement('div');e.innerHTML=art('key',62);e.className='flight';document.body.append(e)
 const dx=place.left-src.left,dy=place.top-src.top
 e.style.left=src.left-15+'px';e.style.top=src.top-15+'px'
 e.animate([{opacity:0,transform:'translate(0,0) scale(.5)'},{opacity:1,offset:.25,transform:'translate(0,-25px) scale(1.2)'},{opacity:1,offset:.56,transform:'translate('+dx*.9+'px,'+dy*.45+'px) rotate(40deg)'},{opacity:1,transform:'translate('+dx+'px,'+dy+'px) scale(.45)'}],{duration:1000,delay:120,easing:'ease-in-out'}).finished.then(()=>{const attached=e.isConnected;e.remove();if(attached&&$('.brand .key'))burst($('.brand .key'),14)})
}
function guideText(){
 const clues=['גם בלי טלסקופ, מהמצוק אפשר לראות את הדרך למרחקים.','כתובת אחת במבצר נחרטה על חמש אבנים. כבד לסחוב מחברת כזאת!','לטיפת מים אין רגליים, אבל היא יודעת למצוא את הדרך למטה.','הבלוט הזה קטן, אבל יכול לצמוח ממנו עץ אלון!','המגדל הכי גבוה הוא כמו מבצר קטן בתוך מבצר גדול.','אתם שומעים את ההד? נראה לי שהדלת ממש קרובה!']
 const msg=$('.asideTip')
 if(msg){msg.remove();return}
 const bubble=document.createElement('div');bubble.className='asideTip';bubble.setAttribute('role','status');bubble.textContent=clues[stage]
 $('aside').appendChild(bubble)
 setTimeout(()=>bubble.remove(),5800)
}
function animateMove(from,to){
 const el=$('.square .buddy'),last=$('[data-do="move:'+from+'"]')
 if(!el||!last||reduce())return
 const a=last.getBoundingClientRect(),b=$('[data-do="move:'+to+'"]').getBoundingClientRect()
 let x=a.left-b.left,y=a.top-b.top
 el.animate([{transform:'translate('+x+'px,'+y+'px)'},{transform:'translate('+x*.45+'px,'+(y*.45-10)+'px)'},{transform:'translate(0,0)'}],{duration:210,easing:'ease-out'})
}
// Directional swipes on the maze share the same movement rules as taps and keyboard.
let touchStart
document.addEventListener('touchstart',e=>{
 if(!e.target.closest('.maze'))return
 let p=e.changedTouches[0];touchStart=[p.clientX,p.clientY]
},{passive:true})
document.addEventListener('touchend',e=>{
 if(!touchStart)return
 let p=e.changedTouches[0],x=p.clientX-touchStart[0],y=p.clientY-touchStart[1]
 touchStart=null
 if(Math.max(Math.abs(x),Math.abs(y))<20||page!=='quest'||won||task[0]!=='maze')return
 if(e.cancelable)e.preventDefault()
 act('move:'+(attempt.pos+(Math.abs(x)>Math.abs(y)?Math.sign(x):Math.sign(y)*7)))
},{passive:false})
document.addEventListener('touchcancel',()=>touchStart=null)
function reveal(){
 return '<div class="vault" aria-hidden="true"><div class="glory"></div>'+art('chest',92)+'<div class="doors"><i></i><i></i></div><div class="bolt">'+art('key',58)+'</div></div>'
}
