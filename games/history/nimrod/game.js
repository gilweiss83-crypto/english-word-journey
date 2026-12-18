const $=s=>document.querySelector(s), main=$('main'),modal=$('dialog'),key='nimrod-v1'
const shuffled=a=>{let b=[...a];for(let j=b.length-1;j>0;j--){let k=Math.floor(Math.random()*(j+1));[b[j],b[k]]=[b[k],b[j]]}return b}
function fresh(best=0,sound=true){return {n:0,best,sound,points:[],mistakes:0,hint:false,code:shuffled([0,1,2,3,4])}}
let state=fresh(),page='home',step,stage,task,attempt,won=false,ctx,timer,saved=true
try{let s=JSON.parse(localStorage.getItem(key));if(s&&s.n>=0&&s.n<=18&&s.n===s.points.length)state=s}catch{}
function save(){try{localStorage.setItem(key,JSON.stringify(state))}catch{saved=false}}
function toast(msg){clearTimeout(timer);$('#toast').textContent=msg;$('#toast').classList.add('show');timer=setTimeout(()=>$('#toast').classList.remove('show'),3000)}
function tone(notes=[520],d=.09){
 if(!state.sound)return
 try{ctx??=new (window.AudioContext||window.webkitAudioContext)()
 if(ctx.state==='suspended')ctx.resume()
 notes.forEach((freq,i)=>{let o=ctx.createOscillator(),g=ctx.createGain(),t=ctx.currentTime+i*d;o.type='triangle';o.frequency.value=freq;g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(.12,t+.01);g.gain.exponentialRampToValueAtTime(.0001,t+d*1.8);o.connect(g).connect(ctx.destination);o.start(t);o.stop(t+d*2)})}catch{}
}
function button(action,label,cl='',desc='',disabled=false){
 return '<button type="button" class="'+cl+'" data-do="'+action+'" '+(desc?'aria-label="'+desc+'" title="'+desc+'"':'')+(disabled?' disabled':'')+'>'+label+'</button>'
}
const score=()=>state.points.reduce((a,b)=>a+b,0)
const keys=()=>Math.min(5,Math.floor(state.n/3))
const count=(i,n)=>'<bdi>'+i+' / '+n+'</bdi>'
function header(){
 const home=page==='home'
 $('header').innerHTML='<div class="brand">'+(home?art('shield',38)+'<b>שומרי המבצר</b>':button('home',icon('home'),'tool','חזרה למסך הראשי')+'<span>'+art('star',22)+score()+'</span><span>'+art('key',24)+count(keys(),5)+'</span>')+'</div><div class="tools">'+button('help',icon('help')+'<b>איך משחקים?</b>','tool','איך משחקים?')+button('sound',icon(state.sound?'sound':'mute'),'tool',state.sound?'כיבוי צלילים':'הפעלת צלילים')+button('book',icon('book')+'<b>יומן המסע</b>','tool','יומן המסע')+'</div>'
}
function start(p){page=p;document.body.className=p;header();window.scrollTo(0,0)}
function focusTitle(){main.querySelector('h1')?.focus({preventScroll:true})}
function home(){
 won=false;start('home')
 let title=titleArt('סודות','top',['#fffefa','#fff9d9','#fff0c5','#c79a6c'])+titleArt('מבצר נמרוד','bottom',['#fff19a','#ffd448','#ffbe28','#df721b'])
 main.innerHTML='<section class="intro"><div class="overline"><i></i> הרפתקה בין חומות הזמן <i></i></div><h1 tabindex="-1" aria-label="סודות מבצר נמרוד">'+title+'</h1><p>פתרו 18 משימות, אספו 5 מפתחות<br>ופתחו את דלת הסתרים של המבצר.</p>'+button('play',(state.n===18?'לתוצאות המסע':state.n?'ממשיכים במסע':'יוצאים למסע')+icon('arrow',29),'primary play')+
 (state.n?'<div class="resume">'+(state.n<18?'שלב '+(1+Math.floor(state.n/3))+' · משימה '+(1+state.n%3):'כל השלבים הושלמו')+'  ·  '+score()+' נקודות</div>':'')+'</section>'+
 '<nav class="route" aria-label="שלבי המסע">'+stages.map(([name,id],i)=>{
 let done=state.n>=(i+1)*3,active=Math.floor(state.n/3)===i
 return button('stage:'+i,'<span class="marker">'+art(id,38)+(active?'':('<small>'+icon(done?'check':'lock',15)+'</small>'))+'</span><strong>'+name+'</strong>','node '+(done?'done':active?'active':'locked'),'שלב '+(i+1)+' · '+name+(done?' · הושלם':active?' · פתוח':' · נעול'))
 }).join('')+'</nav>'
 focusTitle()
}
function dialog(title,content){
 modal.innerHTML='<div class="dhead"><h2 id="dtitle">'+title+'</h2>'+button('close',icon('cross'),'tool','סגירה')+'</div>'+content
 if(!modal.open)modal.showModal()
 modal.scrollTop=0
}
function help(){
 dialog('איך משחקים?',`<p>הרפתקה לכיתות ו׳–ז׳ · 6 שלבים · 18 משימות</p><p>על דלת סודית במבצר נמרוד חקוקים חמישה סמלים. כדי לפתוח אותה צריך להתחקות אחרי הבנאים, השומרים ובעלי החיים של הרכס.</p>
 <ul><li>בכל אחד מששת השלבים מחכות שלוש משימות. קוראים את העדויות ופותרים את החידה.</li><li>בסיום כל אחד מחמשת השלבים הראשונים מקבלים מפתח עם ספרה. המפתחות נשמרים ביומן המסע.</li><li>כל משימה שווה 100 נקודות. כל בדיקה שגויה מורידה 10 נקודות ושימוש ברמז מוריד 15. תמיד מקבלים לפחות 40 נקודות על פתרון.</li></ul>
 <p>${saved?'ההתקדמות נשמרת בדפדפן במכשיר הזה.':'השמירה במכשיר הזה חסומה. השאירו את המשחק פתוח.'} אפשר לשחק יחד ולהחליף תפקידים בכל משימה.</p>
 <details><summary>מה אמיתי ומה דמיוני?</summary><p>המבנים, התקופות ובעלי החיים מבוססים על מידע של רשות הטבע והגנים. האיורים, האוצר, הדמויות והחידות נוצרו למשחק. האיורים אינם שחזור מדויק, והמשחק אינו מסלול ניווט בשטח.</p><a target="_blank" rel="noopener" href="https://www.parks.org.il/wp-content/uploads/2025/03/nimrod.pdf">דפדפת גן לאומי מבצר נמרוד ↗</a><br><a target="_blank" rel="noopener" href="https://www.parks.org.il/reserve-park/גן-לאומי-מבצר-נמרוד-קלעת-נמרוד/">ההיסטוריה ומבני המבצר ↗</a><br><a target="_blank" rel="noopener" href="https://www.parks.org.il/new/בעלי-חיים-בשמורת-טבע-נחל-חרמון-בניאס/">בעלי החיים בבניאס ↗</a></details>
 ${state.n?button('reset',icon('reset')+'התחלה מחדש','sub'):''}`)
}
function book(){
 dialog('יומן המסע','<div class="stats">'+art('key',26)+count(keys(),5)+' מפתחות · '+state.n+' מתוך 18 משימות</div>'+
 stages.slice(0,5).map(([name,id,item,info,n],i)=>'<div class="record '+(i>=keys()?'closed':'')+'">'+art(id,34)+'<div><b>'+item+'</b><div>'+(i<keys()?info:'ייפתח בסיום שלב '+(i+1))+'</div></div><strong>'+(i<keys()?n:icon('lock'))+'</strong></div>').join('')+
 (state.n?'<details><summary>מה גילינו עד עכשיו?</summary>'+missions.slice(0,state.n).map((m,i)=>'<p><b>'+m[1]+' · '+state.points[i]+' נק׳</b><br>'+m[5]+'</p>').join('')+'</details>':'')+button('close','חזרה למשחק','primary'))
}
function openStage(i){
 if(i>Math.floor(state.n/3))return toast('שלב '+(i+1)+' ייפתח אחרי שתשלימו את שלב '+i)
 if(i*3+3<=state.n)return dialog('שלב '+(i+1)+' · '+stages[i][0],missions.slice(i*3,i*3+3).map((m,j)=>'<p><b>'+m[1]+' · '+state.points[i*3+j]+' נק׳</b><br>'+m[5]+'</p>').join('')+button('close','חזרה למסע','primary'))
 play()
}
function scene(i){return '<div class="scene" style="--x:'+(i%2*100)+'%;--y:'+Math.floor(i/2)*50+'%"></div>'}
function play(){
 if(state.n===18)return finish()
 step=state.n;stage=Math.floor(step/3);task=missions[step];won=false
 attempt={items:Array.isArray(task[3])?shuffled(task[3].map((_,i)=>i)):[],chosen:[],paired:[],left:shuffled([0,1,2,3]),value:'',tiles:[0,1,2,0,0,1,2,0,0],pos:0,loot:[]}
 if(['order','match'].includes(task[0])&&attempt.items.join('')==='0123')attempt.items.reverse()
 if(task[0]==='match'&&attempt.left.join()===attempt.items.join())attempt.left.reverse()
 start('quest')
 main.innerHTML=`<article class="panel"><aside>${scene(stage)}<div class="caption"><span>שלב ${stage+1} מתוך 6</span><h2>${stages[stage][0]}</h2></div></aside>
 <section class="puzzle"><div class="progress">משימה ${step%3+1} מתוך 3 <div class="bars">${[0,1,2].map(i=>'<i class="'+(i<=step%3?'lit':'')+'"></i>').join('')}</div>${button('hint',icon('hint',18)+(state.hint?'רמז':'רמז (−15)'),'hint')}</div>
 <h1 tabindex="-1">${task[1]}</h1><p class="story">${task[2]}</p><div id="hint" ${state.hint?'':'hidden'}>${task[4]}</div><div id="board"></div><div id="feedback" role="status"></div><div id="action"></div></section></article>`
 draw();focusTitle()
}
function draw(){
 let a=attempt,[kind,,,data]=task,b='',ready=false,sel=a.chosen
 const option=(i,t,cl='')=>button('opt:'+i,t,'option '+cl)
 switch(kind){
 case 'pick':case 'multi':case 'order':
 b='<div class="options">'+a.items.map((i,j)=>option(i,'<span>'+(kind==='pick'?'אבגד'[j]:sel.includes(i)?kind==='order'?sel.indexOf(i)+1:icon('check',17):'')+'</span>'+data[i],sel.includes(i)?'selected':'')).join('')+'</div>'
 ready=sel.length===(kind==='pick'?1:kind==='multi'?2:4)
 break
 case 'compass':
 b='<div class="compass">'+[2,1,3,0].map(i=>option(i,data[i],sel.includes(i)?'selected':'')).join('')+'<span>✥</span></div>';ready=sel.length;break
 case 'match':
 b='<div class="pairs">'+[a.items,a.left].map((col,j)=>'<div>'+col.map(i=>button('pair:'+(j*4+i),(a.paired.includes(i)?icon('check',16):'')+data[i][j],'option '+(sel[j]===i?'selected':a.paired.includes(i)?'paired':''),'',a.paired.includes(i))).join('')+'</div>').join('')+'</div>'
 ready=a.paired.length===4;break
 case 'number':case 'code':{
 let code=kind==='code',max=code?5:2
 b='<div class="digits" dir="ltr">'+Array.from({length:max},(_,i)=>'<div>'+(code?art(stages[state.code[i]][1],30):'')+'<strong>'+(a.value[i]??'–')+'</strong></div>').join('')+'</div>'
 +'<div class="pad" dir="ltr">'+[1,2,3,4,5,6,7,8,9,0].map(i=>button('digit:'+i,i,'option')).join('')+button('erase','⌫','option','מחיקת ספרה')+'</div>'
 if(code)b+='<div class="codehelp">משמאל לימין · '+state.code.map((i,j)=>(j+1)+'. '+stages[i][2]).join(' · ')+'</div>'
 ready=code?a.value.length===5:a.value.length>0;break}
 case 'pipes':b=pipeBoard();ready=a.flow;break
 case 'maze':b=mazeBoard();ready=a.pos===34&&a.loot.length===2;break
 }
 $('#board').innerHTML=b
 $('#action').innerHTML=button('check',kind==='code'?'פתיחת המנעול':kind==='maze'?'יוצאים מהמבוך':kind==='pipes'?'הזרמת מים':'בדיקת תשובה','primary','',!ready)
}
function pipeBoard(){
 // Direction 0 is north, then clockwise. One continuous route from west to east.
 attempt.flow=false;let ports=attempt.tiles.map((r,i)=>([0,7,8].includes(i)?[0,2]:[0,1]).map(v=>(v+r)%4)),wet=[],cell=0,from=3
 while(ports[cell]?.includes(from)&&!wet.includes(cell)){
  wet.push(cell)
  let to=ports[cell].find(d=>d!==from)
  if((to===1&&cell%3===2)||(to===3&&cell%3===0)){attempt.flow=cell===8&&to===1;break}
  cell+=[-3,1,3,-1][to];from=(to+2)%4
 }
 const side=['למעלה','ימינה','למטה','שמאלה']
 return '<div class="pipes" dir="ltr">'+ports.map((p,i)=>button('rotate:'+i,'<svg viewBox="0 0 60 60" aria-hidden="true"><path d="'+p.map(d=>'M30 30L'+['30 0','60 30','30 60','0 30'][d]).join('')+'"/></svg>','pipe '+(wet.includes(i)?'wet':''),'חלק '+(i+1)+' · '+p.map(d=>side[d]).join(' / '))).join('')+'</div>'
}
const maze=['...#...','##...#.','...##.#','.#....#','...##..'].join('')
function mazeBoard(){
 return '<div class="maze" dir="ltr">'+[...maze].map((c,i)=>{
 let item=i===4?'scroll':i===28?'water':i===34?'gate':null
 let label=i===attempt.pos?'השליח':i===34?'הדלת':attempt.loot.includes(i)?'שביל':i===4?'המגילה':i===28?'מים':'שביל'
 return c==='#'?'<div></div>':button('move:'+i,i===attempt.pos?art('shield',25):item&&!attempt.loot.includes(i)?art(item,23):i===0?'⚑':'','square',label+' · שורה '+(1+Math.floor(i/7))+' טור '+(i%7+1))
 }).join('')+'</div><div class="codehelp">נאספו '+attempt.loot.length+' מתוך 2 פריטים</div>'
}
function wrong(msg){
 state.mistakes++;save();tone([240,170]);$('#feedback').textContent=msg
 $('#board').animate?.([{transform:'translateX(-4px)'},{transform:'translateX(4px)'},{transform:'translateX(0)'}],{duration:180})
}
function check(){
 if(won||$('#action button').disabled)return
 let [kind,,,data]=task,a=attempt,sel=a.chosen,valid
 switch(kind){
 case 'pick':case 'compass':valid=sel[0]===0;break
 case 'multi':valid=sel.includes(0)&&sel.includes(1);break
 case 'order':valid=sel.join('')==='0123';break
 case 'number':valid=Number(a.value)===data;break
 case 'code':valid=a.value===state.code.map(i=>stages[i][4]).join('');break
 case 'match':valid=a.paired.length===4;break
 case 'maze':valid=a.loot.length===2&&a.pos===34;break
 case 'pipes':valid=a.flow
 }
 if(!valid){
 let msg='עוד ניסיון! '+(state.hint||state.mistakes?task[4]:'קראו שוב את הרמזים במשימה או לחצו על הנורה.')
 if(kind==='order'){let good=sel.findIndex((x,i)=>i!==x);msg=good?'הסדר נכון עד תחנה '+good+'. המשיכו משם.':'צריך להתחיל בתחנה אחרת. '+task[4];sel.splice(good)}
 if(kind==='code'){let n=state.code.filter((x,i)=>stages[x][4]===Number(a.value[i])).length;msg=n+' מתוך 5 ספרות במקום הנכון. בדקו ביומן ונסו שוב משמאל לימין.'}
 a.value='';if(kind!=='order')a.chosen=[]
 wrong(msg);draw();return
 }
 won=true
 let earned=Math.max(40,100-state.mistakes*10-(state.hint?15:0))
 state.points.push(earned);state.n++;state.hint=false;state.mistakes=0
 if(state.n===18)state.best=Math.max(state.best,score())
 save();header()
 let end=state.n%3===0,last=state.n===18,s=stages[stage]
 tone(end?[392,494,587,784,988]:[523,659,784],.11)
 $('.puzzle').innerHTML=`<div class="reward"><div class="prize">${art(last?'chest':end?'key':'star',68)}</div><strong>+${earned} נקודות</strong><h1 tabindex="-1">${last?'דלת הסתרים נפתחה!':end?'מפתח חדש ביומן!':['בדיוק כך!','פיצחתם את החידה!','כל הכבוד!'][step%3]}</h1><p>${task[5]}</p>
 ${end&&!last?'<div class="found">'+art(s[1],34)+'<div><b>'+s[2]+'</b><br>'+s[3]+'</div><strong>'+s[4]+'</strong></div>':''}
 ${button('play',(last?'לסיכום המסע':end?'לשלב הבא · '+stages[stage+1][0]:'למשימה הבאה')+icon('arrow'),'primary')}</div>`
 focusTitle();window.scrollTo(0,0)
 if(!saved)toast('השמירה במכשיר חסומה. השאירו את המשחק פתוח.')
}
function finish(){
 start('finish')
 main.innerHTML='<section class="final">'+art('chest',74)+'<h1 tabindex="-1">שומרי המבצר!</h1><p>השלמתם 18 משימות ופתחתם את מעבר הסתרים.</p><div class="total">'+art('star',34)+count(score(),1800)+'</div><p>פתרונות בלי טעויות ורמזים · '+state.points.filter(n=>n===100).length+'<br>שיא במכשיר · '+state.best+'</p><div class="summary">'+stages.map(([n,id],i)=>button('stage:'+i,art(id,24)+n+'<b>'+state.points.slice(i*3,i*3+3).reduce((x,y)=>x+y,0)+'</b>','sub')).join('')+'</div>'+button('reset','למסע חדש'+icon('reset'),'primary')+button('home','למסך הראשי','sub')+'</section>'
 focusTitle()
}
function act(cmd){
 let [action,val]=cmd.split(':'),i=Number(val)
 if(action==='sound'){state.sound=!state.sound;save();header();tone([440,660]);toast(state.sound?'הצלילים פועלים':'הצלילים כבויים');return}
 if(action!=='check')tone([410],.045)
 switch(action){
 case 'home':return home()
 case 'play':return play()
 case 'stage':return openStage(i)
 case 'help':return help()
 case 'book':return book()
 case 'close':return modal.close()
 case 'reset':return dialog('להתחיל מסע חדש?','<p>ההתקדמות והמפתחות יתאפסו. השיא האישי יישמר.</p>'+button('again','כן, מתחילים מחדש','primary')+button('close','ביטול','sub'))
 case 'again':modal.close();state=fresh(state.best,state.sound);save();return play()
 }
 if(page!=='quest'||won)return
 let a=attempt,s=a.chosen
 $('#feedback').textContent=''
 switch(action){
 case 'hint':state.hint=true;save();$('#hint').hidden=false;$('.hint').innerHTML=icon('hint',18)+'רמז';return
 case 'check':return check()
 case 'opt':
 if(task[0]==='order'){if(s.includes(i))s.splice(s.indexOf(i),1);else s.push(i)}
 else if(task[0]==='multi'){if(s.includes(i))s.splice(s.indexOf(i),1);else if(s.length<2)s.push(i);else return toast('בטלו בחירה קודמת בלחיצה עליה')}
 else a.chosen=[i]
 break
 case 'pair':
 s[Math.floor(i/4)]=i%4
 if(s[0]!=null&&s[1]!=null){if(s[0]===s[1]){a.paired.push(s[0]);tone([550,700])}else wrong('הפריטים לא מתאימים. נסו זוג אחר.');a.chosen=[]}break
 case 'digit':if(a.value.length<(task[0]==='code'?5:2))a.value+=val;break
 case 'erase':a.value=a.value.slice(0,-1);break
 case 'rotate':a.tiles[i]=(a.tiles[i]+1)%4;break
 case 'move':
 if(maze[i]!=='.'||Math.abs(Math.floor(a.pos/7)-Math.floor(i/7))+Math.abs(a.pos%7-i%7)!==1)return toast('אפשר לעבור רק לשביל סמוך, בלי אלכסון')
 a.pos=i
 if([4,28].includes(i)&&!a.loot.includes(i)){a.loot.push(i);tone([523,784])}
 if(i===34&&a.loot.length<2)toast('חזרו לאסוף את שני הפריטים לפני היציאה')
 break
 }
 let keyboard=document.activeElement?.matches('button')
 draw()
 if(keyboard)document.querySelector('[data-do="'+cmd+'"]:not(:disabled)')?.focus({preventScroll:true})
}
document.addEventListener('click',e=>{let el=e.target.closest('[data-do]');if(el&&!el.disabled)act(el.dataset.do)})
modal.addEventListener('click',e=>{if(e.target===modal&&e.clientX>=0){let r=modal.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)modal.close()}})
document.addEventListener('keydown',e=>{
 if(page!=='quest'||won||modal.open||e.ctrlKey||e.metaKey||e.altKey)return
 if(['number','code'].includes(task[0])){
 if(/^\d$/.test(e.key))act('digit:'+e.key)
 if(e.key==='Backspace')act('erase')
 }
 let d={ArrowUp:-7,ArrowDown:7,ArrowLeft:-1,ArrowRight:1}[e.key]
 if(task[0]==='maze'&&d){e.preventDefault();act('move:'+(attempt.pos+d))}
})
save()
$('#sparks').innerHTML=Array.from({length:24},(_,i)=>'<i style="left:'+Math.random()*100+'%;bottom:'+Math.random()*42+'%;animation-delay:-'+Math.random()*9+'s"></i>').join('')
home()
if('serviceWorker' in navigator && location.protocol!=='file:'){
 navigator.serviceWorker.register('./sw.js').catch(()=>{})
}
