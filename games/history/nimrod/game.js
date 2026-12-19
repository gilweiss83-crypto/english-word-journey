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
function start(p){
 document.querySelectorAll('.flight,.confetti').forEach(el=>el.remove())
 page=p;document.body.className=p;header();window.scrollTo(0,0)}
function focusTitle(){main.querySelector('h1')?.focus({preventScroll:true})}
function home(){
 won=false;start('home')
 main.innerHTML='<section class="intro"><div class="overline"><i></i>'+button('prologue',icon('book',19)+'הסיפור של המבצר','storyhome')+'<i></i></div><h1 tabindex="-1"><span>סודות</span><span>מבצר נמרוד</span></h1><p>'+ (state.n===18?'פתחתם את דלת הסתרים!<br>המסע הושלם.':keys()===5?'כל המפתחות אצלנו!<br>בואו נפתח את דלת הסתרים.':'הדלת הסודית נעולה!<br>תעזרו לי למצוא את 5 המפתחות?')+'</p>'+button('play',(state.n===18?'לתוצאות המסע':state.n?'ממשיכים במסע':'יוצאים למסע')+icon('arrow',29),'primary play')+
 (state.n?'<div class="resume">'+(state.n<18?'שלב '+(1+Math.floor(state.n/3))+' · משימה '+(1+state.n%3):'כל השלבים הושלמו')+'  ·  '+score()+' נקודות</div>':'')+'</section>'+button('meet','<i></i>','magic','לחצו להכיר את צוקי')+
 '<nav class="route" aria-label="שלבי המסע">'+stages.map(([name,id],i)=>{
 let done=state.n>=(i+1)*3,active=Math.floor(state.n/3)===i
 return button('stage:'+i,'<span class="marker">'+art(id,52)+(active?'':('<small>'+icon(done?'check':'lock',15)+'</small>'))+'</span><strong>'+name+'</strong>','node '+(done?'done':active?'active':'locked'),'שלב '+(i+1)+' · '+name+(done?' · הושלם':active?' · פתוח':' · נעול'))
 }).join('')+'</nav>'
 focusTitle()
}
function dialog(title,content){
 modal.innerHTML='<div class="dhead"><h2 id="dtitle">'+title+'</h2>'+button('close',icon('cross'),'tool','סגירה')+'</div>'+content
 if(!modal.open)modal.showModal()
 modal.scrollTop=0
}
function meet(){
 dialog('נעים להכיר!',buddy('wave')+'<p>אני צוקי, שפן סלע. גיליתי דלת מסתורית בין החומות של מבצר נמרוד. יש עליה חמישה סמלים. נראה לי שהם קוד!</p><p>בכל שלב נמצא רמז חדש. לחצו עליי בתמונה של כל שלב כדי לגלות עוד משהו על המקום.</p>'+button('begin',state.n?'בואו נמשיך':'אני איתך, צוקי!','primary'))
}
function help(){
 dialog('איך משחקים?',`<p>מחכות לכם <b>18 משימות ב־6 שלבים.</b> המטרה היא לפתוח עם צוקי את דלת הסתרים.</p>
 <ul><li>פתרו 3 משימות כדי לפתוח את השלב הבא. בכל אחד מחמשת השלבים הראשונים תקבלו מפתח.</li><li>לחצו על הספר למעלה כדי לראות את המפתחות שלכם. בשלב האחרון הם יעזרו לכם לגלות את הקוד.</li><li>לחצו על צוקי בתמונה כדי לגלות עוד משהו על המקום.</li></ul>
 <details><summary>איך מקבלים נקודות?</summary><p>כל משימה מתחילה ב־100 נקודות. טעות עולה 10 נקודות ורמז עולה 15. גם אם תנסו שוב ושוב, תקבלו לפחות 40 נקודות כשתצליחו.</p></details>
 <p>${saved?'המשחק זוכר איפה עצרתם בדפדפן הזה.':'אי אפשר לשמור במכשיר הזה. השאירו את המשחק פתוח.'}</p>
 <details><summary>מה אמיתי ומה דמיוני?</summary><p>הסיפור מבוסס על שלט ההסבר במבצר ועל מידע של רשות הטבע והגנים. שנת 1227 היא תאריך הכתובת הקדומה. לפי השלט, החלק המזרחי נבנה ב־1228. האיורים, האוצר, הדמויות והחידות נוצרו למשחק. האיורים אינם שחזור מדויק, והמשחק אינו מסלול ניווט בשטח.</p><a target="_blank" rel="noopener" href="https://www.parks.org.il/wp-content/uploads/2025/03/nimrod.pdf">דפדפת גן לאומי מבצר נמרוד ↗</a><br><a target="_blank" rel="noopener" href="https://www.parks.org.il/reserve-park/גן-לאומי-מבצר-נמרוד-קלעת-נמרוד/">ההיסטוריה ומבני המבצר ↗</a><br><a target="_blank" rel="noopener" href="https://www.parks.org.il/new/בעלי-חיים-בשמורת-טבע-נחל-חרמון-בניאס/">בעלי החיים בבניאס ↗</a></details>
 ${state.n?button('reset',icon('reset')+'התחלה מחדש','sub'):''}`)
}
// Dates for the eastern section and the expansion follow the sign at the park.
// The date of the early inscription is distinct from the date of the eastern section.
const chapters=[
 ['האגדה','יד ארוכה עד הבניאס','wave',
  'היי, אני צוקי! לפי אגדה מקומית, נמרוד הצייד בנה כאן ארמון. כשהיה צמא, הוא פשוט הושיט יד מההר עד לנחל הבניאס ושתה!',
  'האגדה מסבירה את שם המבצר. אבל מי באמת בנה אותו?',
  'הבניאס זורם בעמק מתחת לרכס של מבצר נמרוד'],
 ['1228','למה לבנות על ההר?','think',
  'דרך חשובה עברה מצור לדמשק וחצתה את עמק החולה. לפני כ־800 שנה חששו האיובים, שליטי האזור, שהצלבנים יגיעו לדמשק בדרך הזאת. מההר יכלו לראות אותם מרחוק.',
  'ב־1228 בנה אלעזיז עות׳מאן, מושל הבניאס, את החלק המזרחי של המבצר. ב־1230 הוא הרחיב אותו מערבה.',
  'בנאים מרימים אבן גדולה בעזרת חבל וגלגלת על רכס ההר'],
 ['1260','מה עושה אריה על החומה?','think',
  'ב־1260 פלשו המונגולים ופגעו במבצר. עוד באותה שנה הביסו אותם הממלוכים. בייברס, שליט הממלוכים, מסר את המבצר לסגנו ביליכ, ששיקם וחיזק אותו.',
  'רואים את האריה החקוק באבן? זה היה הסמל של בייברס. בשנת 1275 חקקו כאן גם כתובת לכבודו.',
  'סתת חוצב באבן את דמות האריה, סמלו של בייברס'],
 ['היום','מבית סוהר לדלת סודית','wink',
  'כשהצלבנים עזבו את הארץ, כבר היה פחות צורך בשומרים. במאה ה־15 הפך המבצר לבית סוהר, ואחר כך ננטש. היום אפשר לטייל בין החומות ולגלות מעבר סתרים אמיתי.',
  'במשחק שלנו מצאתי דלת עם חמישה סמלים. בואו נחפש יחד את המפתחות!',
  'החומות ושרידי המגדלים של מבצר נמרוד כיום']
]
let chapterIndex=0,readingFromBook=false
function showChapter(index,fromBook=readingFromBook){
 if(!chapters[index])return
 chapterIndex=index;readingFromBook=fromBook
 const [,title,mood,body,note,alt]=chapters[index],last=index===chapters.length-1
 const leave=fromBook?'חזרה ליומן':state.n===18?'לתוצאות המסע':state.n?'להמשך המשחק':'למשימה הראשונה'
 const next=last?leave:['מי בנה את המבצר?','מה קרה לחומות?','ומה קרה אחר כך?'][index]
 const line=chapters.map(([label],j)=>button('chapter:'+j,'<i></i>'+label,'era '+(j===index?'now':j<index?'past':''),'פרק '+(j+1)+' · '+label)).join('')
 modal.innerHTML=`<div class="chronicle">
 <div class="history-top"><h2 id="dtitle">הסיפור של מבצר נמרוד</h2>${button('leaveStory',fromBook?'חזרה ליומן':'דלגו למשחק','skip')}</div>
 <div class="historical-art"><div role="img" aria-label="${alt}" style="--x:${index%2*100}%;--y:${Math.floor(index/2)*100}%"></div>${buddy(mood)}</div>
 <nav aria-label="ציר הזמן של המבצר">${line}</nav>
 <section aria-live="polite"><h3 tabindex="-1">${title}</h3><p>${body}</p><p>${note}</p></section>
 <div class="history-buttons">${index?button('chapter:'+(index-1),icon('arrow',23),'sub previous','לפרק הקודם'):''}
 ${button(last?'leaveStory':'chapter:'+(index+1),next+icon('arrow',22),'primary')}</div></div>`
 if(!modal.open)modal.showModal()
 modal.querySelector('.now').setAttribute('aria-current','step')
 modal.scrollTop=0
 modal.querySelector('h3').focus({preventScroll:true})
}
function leaveStory(){
 if(readingFromBook)return book()
 state.storySeen=true;save();modal.close();play()
}

function book(){
 dialog('יומן המסע',button('history',art('scroll',32)+'הסיפור של מבצר נמרוד'+icon('arrow',20),'sub storylink')+'<div class="stats">'+art('key',26)+count(keys(),5)+' מפתחות · '+state.n+' מתוך 18 משימות</div>'+
 stages.slice(0,5).map(([name,id,item,info,n],i)=>'<div class="record '+(i>=keys()?'closed':'')+'">'+art(id,34)+'<div><b>'+item+'</b><div>'+(i<keys()?info:'ייפתח בסיום שלב '+(i+1))+'</div></div><strong>'+(i<keys()?n:icon('lock'))+'</strong></div>').join('')+
 (state.n?'<details><summary>מה גילינו עד עכשיו?</summary>'+missions.slice(0,state.n).map((m,i)=>'<p><b>'+m[1]+' · '+state.points[i]+' נק׳</b><br>'+m[5]+'</p>').join('')+'</details>':'')+button('close','חזרה למשחק','primary'))
}
function openStage(i){
 if(i>Math.floor(state.n/3))return toast('שלב '+(i+1)+' ייפתח אחרי שתשלימו את שלב '+i)
 if(i*3+3<=state.n)return dialog('שלב '+(i+1)+' · '+stages[i][0],missions.slice(i*3,i*3+3).map((m,j)=>'<p><b>'+m[1]+' · '+state.points[i*3+j]+' נק׳</b><br>'+m[5]+'</p>').join('')+button('close','חזרה למסע','primary'))
 play()
}
function scene(i){return '<div class="scene scene'+i+'" style="--x:'+(i%2*100)+'%;--y:'+Math.floor(i/2)*50+'%"></div>'}
function play(){
 if(!state.storySeen&&state.n===0)return showChapter(0,false)
 if(state.n===18)return finish()
 step=state.n;stage=Math.floor(step/3);task=missions[step];won=false
 attempt={items:Array.isArray(task[3])?shuffled(task[3].map((_,i)=>i)):[],chosen:[],paired:[],left:shuffled([0,1,2,3]),value:'',tiles:[0,1,2,0,0,1,2,0,0],pos:0,loot:[]}
 if(['order','match'].includes(task[0])&&attempt.items.join('')==='0123')attempt.items.reverse()
 if(task[0]==='match'&&attempt.left.join()===attempt.items.join())attempt.left.reverse()
 start('quest')
 main.innerHTML=`<article class="panel"><aside>${scene(stage)}${button('talk','<span>?</span>','talk','צוקי מספר על המקום')}<div class="caption"><span>שלב ${stage+1} מתוך 6</span><h2>${stages[stage][0]}</h2></div></aside>
 <section class="puzzle"><div class="progress">משימה ${step%3+1} מתוך 3 <div class="bars">${[0,1,2].map(i=>'<i class="'+(i<=step%3?'lit':'')+'"></i>').join('')}</div>${button('hint',icon('hint',18)+(state.hint?'רמז':'רמז <bdi dir="ltr">−15</bdi>'),'hint')}</div>
 <h1 tabindex="-1">${task[1]}</h1><p class="story">${task[2].split('|')[0]}<b>${task[2].split('|')[1]}</b></p><div id="hint" ${state.hint?'':'hidden'}>${buddy('think')}<span>${task[4]}</span></div><div id="board"></div><div id="feedback" role="status"></div><div id="action"></div></section></article>`
 draw();focusTitle()
}
function draw(){
 let a=attempt,[kind,,,data]=task,b='',ready=false,sel=a.chosen
 const option=(i,t,cl='')=>button('opt:'+i,t,'option '+cl)
 switch(kind){
 case 'pick':case 'multi':case 'order':
 b='<div class="options '+(step===0?'landscapes':'')+'">'+a.items.map((i,j)=>option(i,(step===0?terrain(i):'')+'<span>'+(kind==='pick'?'אבגד'[j]:sel.includes(i)?kind==='order'?sel.indexOf(i)+1:icon('check',17):'')+'</span>'+data[i],sel.includes(i)?'selected':'')).join('')+'</div>'
 ready=sel.length===(kind==='pick'?1:kind==='multi'?2:4)
 break
 case 'compass':
 b='<div class="compass">'+[2,1,3,0].map(i=>option(i,data[i],sel.includes(i)?'selected':'')).join('')+'<span class="dial" style="--angle:'+([180,270,0,90][sel[0]]??-28)+'deg"><i></i></span></div>';ready=sel.length;break
 case 'match':
 b='<div class="pairs">'+[a.items,a.left].map((col,j)=>'<div>'+col.map(i=>button('pair:'+(j*4+i),(a.paired.includes(i)?icon('check',16):'')+data[i][j],'option '+(sel[j]===i?'selected':a.paired.includes(i)?'paired':''),'',a.paired.includes(i))).join('')+'</div>').join('')+'</div>'
 ready=a.paired.length===4;break
 case 'number':case 'code':{
 let code=kind==='code',max=code?5:2
 b='<div class="digits" dir="ltr">'+Array.from({length:max},(_,i)=>'<div>'+(code?art(stages[state.code[i]][1],30):'')+'<strong>'+(a.value[i]??'–')+'</strong></div>').join('')+'</div>'
 +'<div class="pad" dir="ltr">'+[1,2,3,4,5,6,7,8,9,0].map(i=>button('digit:'+i,i,'option')).join('')+button('erase','⌫','option','מחיקת ספרה')+'</div>'
 if(code)b+=button('book',icon('book',18)+'הצגת המפתחות שלי','sub keybook')
 ready=code?a.value.length===5:a.value.length>0;break}
 case 'pipes':b=pipeBoard();ready=a.flow;break
 case 'maze':b=mazeBoard();ready=a.pos===34&&a.loot.length===2;break
 }
 if(kind==='order'||kind==='multi'||kind==='match'){
  let n=kind==='match'?a.paired.length:sel.length
  b+='<div class="tally">'+(kind==='order'?'תחנות שסידרתם':kind==='multi'?'בחירות':'זוגות שמצאתם')+' · '+n+' מתוך '+(kind==='multi'?2:4)+'</div>'
 }
 $('#board').innerHTML=b
 $('#action').innerHTML=button('check',kind==='code'?'פתיחת המנעול':kind==='maze'?'יוצאים מהמבוך':kind==='pipes'?(ready?'ממלאים את המאגר!':'חברו את התעלות'):'בואו נבדוק','primary','',!ready)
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
 let item=i===4?'scroll':i===28?'water':i===34?'tower':null
 let label=i===attempt.pos?'צוקי':i===34?'הדלת':attempt.loot.includes(i)?'שביל':i===4?'המגילה':i===28?'מים':'שביל'
 return c==='#'?'<div></div>':button('move:'+i,i===attempt.pos?buddy('wave'):item&&!attempt.loot.includes(i)?art(item,23):i===0?'⚑':'','square '+(i===attempt.pos?'here':''),label+' · שורה '+(1+Math.floor(i/7))+' טור '+(i%7+1))
 }).join('')+'</div><div class="codehelp">נאספו '+attempt.loot.length+' מתוך 2 פריטים</div>'
}
function wrong(msg){
 state.mistakes++;save();tone([240,170]);$('#feedback').innerHTML=buddy('think')+'<span>'+msg+'</span>'
 requestAnimationFrame(()=>$('#feedback')?.scrollIntoView({block:'nearest',behavior:reduce()?'instant':'smooth'}))
 if(reduce())return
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
 let msg=['נסו לחשוב על שני דברים ביחד. מאיפה רואים רחוק ולאן קשה לטפס?','האויב יחפש את הדרך הקלה ביותר לעלות. איפה כדאי לחכות לו?',null,'איזו תשובה מתאימה לשנה ולשליט שמופיעים על האבן?',null,'זכרו שהשנה 674 כתובה בלוח אחר. נסו להשוות לפי אותו לוח.','גם במצור השומרים צריכים להגיע אל המים. אפשר לעשות את זה בלי לצאת מהשער?',null,'אל תשכחו להוריד את המים שנשמרו לחירום לפני החלוקה.',null,'האוכל נשאר במקום. מה השתנה כשפינו את הסלעים?','בדקו שוב את שתי הבחירות. אולי אחת מהן מזיזה משהו או מושכת חיה?', 'אם הקיר היה פעם בחוץ, מה בנו סביבו?',null,'נסו לחלק את הפנסים לשתי קבוצות שוות.','דמיינו שאתם רוצים לצאת מהמבצר בלי שאף אחד יראה אתכם.'][step]||'כמעט! בואו ננסה שוב.'
 if(state.mistakes>0&&!state.hint)msg=task[4]
 if(kind==='order'){let good=sel.findIndex((x,i)=>i!==x);msg=good?'הסדר נכון עד תחנה '+good+'. המשיכו משם.':'צריך להתחיל בתחנה אחרת. '+task[4];sel.splice(good)}
 if(kind==='code'){let n=state.code.filter((x,i)=>stages[x][4]===Number(a.value[i])).length;msg=n+' מתוך 5 ספרות במקום הנכון. בדקו ביומן ונסו שוב משמאל לימין.'}
 a.value='';if(kind!=='order')a.chosen=[]
 wrong(msg);draw();return
 }
 won=true;$('.asideTip')?.remove()
 let earned=Math.max(40,100-state.mistakes*10-(state.hint?15:0))
 state.points.push(earned);state.n++;state.hint=false;state.mistakes=0
 if(state.n===18)state.best=Math.max(state.best,score())
 save();header()
 let end=state.n%3===0,last=state.n===18,s=stages[stage]
 tone(end?[392,494,587,784,988]:[523,659,784],.11)
 $('.puzzle').innerHTML=`<div class="reward">${last?reveal():'<div class="prize">'+buddy(end?'wink':'cheer')+(end?'':art('star',54))+'</div>'}<strong>+${earned} נקודות</strong><h1 tabindex="-1">${last?'דלת הסתרים נפתחה!':end?'מפתח חדש ביומן!':['בדיוק כך!','פיצחתם את החידה!','כל הכבוד!'][step%3]}</h1><p>${task[5]}</p>
 ${end&&!last?'<div class="found">'+art(s[1],34)+'<div><b>'+s[2]+'</b><br>'+s[3]+'</div><strong>'+s[4]+'</strong></div>':''}
 ${button('play',(last?'לסיכום המסע':end?'לשלב הבא · '+stages[stage+1][0]:'למשימה הבאה')+icon('arrow'),'primary')}</div>`
 focusTitle();window.scrollTo(0,0)
 if(last){
  const door=$('.vault')
  setTimeout(()=>{if(door.isConnected){burst(door,55,true);tone([523,659,784,1047],.12)}},1350)
 }else burst($('.prize'),end?34:18,true)
 if(end&&!last)deliverKey()
 if(!saved)toast('השמירה במכשיר חסומה. השאירו את המשחק פתוח.')
}
function finish(){
 start('finish')
 main.innerHTML='<section class="final">'+art('chest',74)+'<h1 tabindex="-1">הפכתם לשומרי המבצר!</h1><p>השלמתם 18 משימות ופתחתם את מעבר הסתרים.</p><div class="total">'+art('star',34)+count(score(),1800)+'</div><p>פתרונות בלי טעויות ורמזים · '+state.points.filter(n=>n===100).length+'<br>שיא במכשיר · '+state.best+'</p><div class="summary">'+stages.map(([n,id],i)=>button('stage:'+i,art(id,24)+n+'<b>'+state.points.slice(i*3,i*3+3).reduce((x,y)=>x+y,0)+'</b>','sub')).join('')+'</div>'+button('reset','למסע חדש'+icon('reset'),'primary')+button('home','למסך הראשי','sub')+'</section>'
 focusTitle();burst($('.total'),64,true)
}
function act(cmd){
 let [action,val]=cmd.split(':'),i=Number(val)
 if(action==='sound'){state.sound=!state.sound;save();header();tone([440,660]);toast(state.sound?'הצלילים פועלים':'הצלילים כבויים');return}
 if(action!=='check')tone([410],.045)
 switch(action){
 case 'home':return home()
 case 'talk':return guideText()
 case 'meet':return meet()
 case 'begin':modal.close();return play()
 case 'play':return play()
 case 'history':return showChapter(0,true)
 case 'prologue':return showChapter(0,false)
 case 'chapter':return showChapter(i)
 case 'leaveStory':return leaveStory()
 case 'stage':return openStage(i)
 case 'help':return help()
 case 'book':return book()
 case 'close':return modal.close()
 case 'reset':return dialog('להתחיל מסע חדש?','<p>ההתקדמות והמפתחות יתאפסו. השיא האישי יישמר.</p>'+button('again','כן, מתחילים מחדש','primary')+button('close','ביטול','sub'))
 case 'again':modal.close();state=fresh(state.best,state.sound);save();return play()
 }
 if(page!=='quest'||won)return
 let a=attempt,s=a.chosen,from=a.pos,paired=a.paired.length
 let oldAngle=$('.dial')?.style.getPropertyValue('--angle')
 $('#feedback').textContent=''
 switch(action){
 case 'hint':state.hint=true;save();$('#hint').hidden=false;$('.hint').innerHTML=icon('hint',18)+'רמז';$('#hint').scrollIntoView({block:'nearest'});return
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
 if([4,28].includes(i)&&!a.loot.includes(i)){a.loot.push(i);tone([523,784]);burst($('[data-do="move:'+i+'"]'))}
 if(i===34&&a.loot.length<2)toast('חזרו לאסוף את שני הפריטים לפני היציאה')
 break
 }
 let keyboard=document.activeElement?.matches('button')
 draw()
 if(action==='move')animateMove(from,i)
 if(!reduce()){
  if(action==='rotate'){
   const tile=$('[data-do="'+cmd+'"] svg')
   tile.animate([{transform:'rotate(-90deg)'},{transform:'rotate(0deg)'}],{duration:185,easing:'ease-out'})
   if(a.flow){tone([520,680,820]);burst(tile)}
  }
  if(action==='opt'&&task[0]==='compass')$('.dial i').animate([{transform:'rotate('+oldAngle+')'},{transform:'rotate('+$('.dial').style.getPropertyValue('--angle')+')'}],{duration:500,easing:'cubic-bezier(.2,.86,.26,1.27)'})
  if(action==='opt'||action==='pair')$('[data-do="'+cmd+'"]')?.animate([{transform:'scale(.95)'},{transform:'scale(1)'}],{duration:180})
  if(a.paired.length>paired)burst($('[data-do="'+cmd+'"]'),10)
 }
 if(keyboard)document.querySelector('[data-do="'+cmd+'"]:not(:disabled)')?.focus({preventScroll:true})
}
document.addEventListener('click',e=>{let el=e.target.closest('[data-do]');if(el&&!el.disabled)act(el.dataset.do)})
modal.addEventListener('click',e=>{if(e.target===modal&&e.clientX>=0){let r=modal.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)modal.close()}})
document.addEventListener('keydown',e=>{
 if(modal.open&&modal.querySelector('.chronicle')&&!e.ctrlKey&&!e.metaKey&&!e.altKey){
  const offset={ArrowLeft:1,ArrowRight:-1}[e.key]
  if(offset){e.preventDefault();showChapter(chapterIndex+offset)}
  return
 }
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
 const controlled=!!navigator.serviceWorker.controller
 let refreshing=false
 navigator.serviceWorker.addEventListener('controllerchange',()=>{
  if(controlled&&!refreshing&&page==='home'&&!modal.open){refreshing=true;location.reload()}
 })
 navigator.serviceWorker.register('./sw.js',{updateViaCache:'none'}).catch(()=>{})
}
