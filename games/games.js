/* Infinix Academy KSA: seven one-minute games, one per phone. 2D only, no libraries, nothing leaves the phone.
   Each game gives up to 80 points and its closing question gives 20. */
const W=360,clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),lerp=(a,b,t)=>a+(b-a)*t,rnd=(a,b)=>a+Math.random()*(b-a);
const mix=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
const TAU=Math.PI*2;

const TX={
 start:["Start","ابدأ"],skip:["Skip this one","تخطّي"],score:["Score","النقاط"],again:["Play again","العب مرة ثانية"],next:["Next game: {0}","اللعبة التالية: {0}"],soundOn:["Turn sound on","شغّل الصوت"],soundOff:["Turn sound off","اقفل الصوت"],
 ask:["One question before your result","سؤال واحد قبل نتيجتك"],see:["See my result","شوف نتيجتي"],right:["Correct.","صح."],wrong:["Not quite.","مو بالضبط."],
 line:["Say it to the customer","قلها للعميل"],page:["{0} page","صفحة {0}"],best:["New best result.","أفضل نتيجة لك."],top:["Your best: {0}","أفضل نتيجة لك: {0}"],know:["Good to know","معلومة تفيدك"]
};

/* ---------- what each game teaches ---------- */
const INFO={
 hot70:{how:[["Tap the screen to jump.","اضغط الشاشة عشان ينط."],["Stay down for what IP65 and the 1.5m drop test cover.","لا تنط لو الشيء يغطيه IP65 أو اختبار السقوط من 1.5 متر."],["Jump over anything beyond them.","ونُط فوق أي شيء أكبر من كذا."]],
  say:["It's IP65 against dust and water jets, and drop tested from 1.5m, so it handles a hard day at work. It isn't for swimming.","حمايته IP65 من الغبار ورشات الماء، ومختبر للسقوط من 1.5 متر، فيتحمّل يوم شغل صعب. بس مو للسباحة."],
  q:["A customer asks: can I take it into the pool?","عميل يسألك: أقدر أدخل به المسبح؟"],o:[["Yes, IP65 covers it.","إيه، IP65 يغطيه."],["No. It handles dust and spray, not diving.","لا. يتحمّل الغبار والرش، مو الغطس."],["Yes, but only for half an hour.","إيه، بس نص ساعة."]],a:1,
  why:["IP65 means dust and water jets. Going under water is a different rating.","IP65 يعني غبار ورشات ماء. النزول تحت الماء تصنيف ثاني."]},
 noteedge:{how:[["Drag left and right to line the phone up with the gap.","اسحب يمين ويسار عشان الجوال يجي قدام الفتحة."],["The gaps shrink from 14mm to 7.5mm.","الفتحات تضيق من 14 ملم لحد 7.5 ملم."],["Pick up the selling points on the way.","والقط نقاط البيع اللي في الطريق."]],
  say:["It's 7.2mm thin with a 6150mAh battery, and the Saudi version has eSIM, so you can add a line without a plastic card.","سماكته 7.2 ملم وبطاريته 6150، والنسخة السعودية فيها eSIM، يعني تضيف خط بدون شريحة بلاستيك."],
  q:["What does eSIM give the customer?","وش يستفيد العميل من eSIM؟"],o:[["Free internet","إنترنت مجاني"],["A line on the phone with no plastic card","خط على الجوال بدون شريحة بلاستيك"],["Calls with no network","مكالمات بدون شبكة"]],a:1,
  why:["The line still comes from the carrier. Only the plastic card goes away.","الخط يبقى من شركة الاتصالات. اللي يختفي هو الشريحة البلاستيك بس."]},
 note60pro:{how:[["Watch the light pattern for three seconds.","شوف شكل الإضاءة 3 ثواني."],["Then draw it with your finger.","وبعدها ارسمه بأصبعك."],["Touch a light again to turn it off.","المس اللمبة مرة ثانية عشان تطفيها."]],
  say:["Turn it over: 288 LEDs light up for calls, charging and alerts. And the Saudi version supports eSIM, so a second line needs no plastic card.","اقلبه: 288 لمبة تضيء مع المكالمات والشحن والتنبيهات. والنسخة السعودية تدعم eSIM، فالخط الثاني ما يحتاج شريحة بلاستيك."],
  q:["How many lines can work at the same time on the NOTE 60 Pro?","كم خط يشتغل في نفس الوقت على NOTE 60 Pro؟"],o:[["One","واحد"],["Two","اثنين"],["Three","ثلاثة"]],a:1,
  why:["It has two nano SIM places plus eSIM, and any two lines work at once.","فيه مكانين لشريحة nano ومعهم eSIM، ويشتغل خطين في نفس الوقت."],
  tip:[["The grid in the game is simplified. The real back has 288 LEDs.","الشبكة في اللعبة مبسّطة. الظهر الحقيقي فيه 288 لمبة."]]},
 note60ultra:{how:[["Drag to look around and find the target.","اسحب عشان تتحرك وتلقى الهدف."],["Pick the zoom that fits it, then shoot.","اختر الزوم المناسب وصوّر."],["Then send a message through the satellite.","وبعدها أرسل رسالة عبر القمر الصناعي."]],
  say:["The lens zooms 3.5× optically, so far shots keep their detail. With no network, it can call and message by satellite, with a separate plan and SIM. It also supports eSIM, so your regular line needs no plastic card.","العدسة تقرّب 3.5× بصري، فالصورة البعيدة تبقى بتفاصيلها. ولو ما فيه شبكة، يتصل ويرسل عبر الأقمار الصناعية بباقة وشريحة منفصلة. ويدعم eSIM، فخطك العادي ما يحتاج شريحة بلاستيك."],
  q:["A customer says: 100× zoom means no quality loss. What do you say?","عميل يقول: زوم 100× يعني بدون ما تقل الجودة. وش تقول له؟"],o:[["Right, all of it is optical.","صحيح، كله بصري."],["3.5× is optical. Past that it's digital.","3.5× بصري. وبعدها رقمي."],["This phone has no zoom.","هذا الجوال ما فيه زوم."]],a:1,
  why:["Optical zoom uses the lens and keeps the detail. Digital zoom enlarges the picture.","الزوم البصري من العدسة ويحافظ على التفاصيل. والرقمي يكبّر الصورة نفسها."],
  tip:[["Before you promise satellite calls, ask the satellite provider about the service and plans in Saudi Arabia.","قبل ما توعد العميل باتصال الأقمار الصناعية، اسأل المزوّد عن الخدمة والباقات في السعودية."]]},
 smart20:{how:[["Read the card, then swipe right for true or left for false.","اقرأ البطاقة، واسحب يمين للصح أو يسار للغلط."],["The buttons under it work too.","والأزرار تحتها تشتغل برضه."],["There are ten cards. Watch the numbers.","عندك 10 بطاقات. ركّز في الأرقام."]],
  say:["A smooth 120Hz screen, IP64 against splashes, and drop tested from 1.5m. It's made for every day.","شاشة 120 هرتز سلسة، وIP64 ضد الرذاذ، ومختبر للسقوط من 1.5 متر. جوال لكل يوم."],
  q:["The customer wants to pay by tapping the phone. What do you do?","العميل يبي يدفع بلمسة من الجوال. وش تسوي؟"],o:[["Say the SMART 20 does it.","أقول له SMART 20 يسويها."],["Say it has no NFC, and show the HOT 70.","أقول له ما فيه NFC، وأوريه HOT 70."],["Change the subject.","أغيّر الموضوع."]],a:1,
  why:["The SMART series has no NFC. The Saudi HOT 70 has it.","سلسلة SMART ما فيها NFC. وHOT 70 السعودي فيه."]},
 smart20hd:{how:[["Put your finger on your phone and draw the way.","حط أصبعك على جوالك وارسم الطريق."],["Go back over the line to undo it.","ارجع على نفس الخط عشان تمسحه."],["Read who each phone belongs to before you go.","اقرأ كل جوال لمين قبل ما تروح له."]],
  say:["Out in the desert with no network, you can still talk to a friend nearby on an Infinix phone, with UltraLink.","في البر وبدون شبكة، تقدر تكلّم صاحبك القريب منك على جوال إنفينكس، بـUltraLink."],
  q:["Which call can UltraLink make?","أي مكالمة يقدر عليها UltraLink؟"],o:[["A friend in another city","صاحبك في مدينة ثانية"],["Any phone from any brand","أي جوال من أي ماركة"],["A nearby Infinix phone that supports it","جوال إنفينكس قريب ويدعمه"]],a:2,
  why:["It links nearby Infinix phones that support UltraLink, with no network.","يوصل بين جوالات إنفينكس القريبة اللي تدعم UltraLink، بدون شبكة."]},
 smart20e:{how:[["Tap each call before it goes. Leave the water drops.","اضغط كل مكالمة قبل ما تروح. واترك نقاط الماء."],["When a customer talks, raise the volume above the noise.","ولما العميل يتكلم، ارفع الصوت فوق الإزعاج."]],
  say:["Turn it up: the 200% boost keeps the call clear in a noisy place, and Rain Touch works with wet fingers.","ارفع الصوت: تعزيز 200% يخلي المكالمة واضحة في الزحمة، وRain Touch يشتغل وأصابعك مبللة."],
  q:["Rain Touch means…","Rain Touch يعني…"],o:[["You can wash the phone under the tap","تغسل الجوال تحت الحنفية"],["The screen answers wet fingers","الشاشة تستجيب للأصابع المبللة"],["It charges in the rain","يشحن تحت المطر"]],a:1,
  why:["It's about touch. For water, the rating is IP64: splashes, not washing.","هو عن اللمس. أما الماء فالتصنيف IP64: رذاذ، مو غسيل."]}
};

export function mount(el,g,c){
  const {L,F,B}=c,rtl=c.rtl(),calm=c.reduce(),info=INFO[g.id],font=getComputedStyle(document.body).fontFamily||"sans-serif";
  let dead=false,raf=0,last=0,tick=null,timers=[],offs=[],score=0,snd=c.store.get("ia-snd2")!=="0",ac=null;
  const $=s=>el.querySelector(s),on=(t,e,f,o)=>{t.addEventListener(e,f,o);offs.push(()=>t.removeEventListener(e,f,o))};
  const after=(s,f)=>{const t={s,f};timers.push(t);return t};
  const frame=ts=>{if(dead)return;raf=requestAnimationFrame(frame);let dt=last?(ts-last)/1000:0;last=ts;if(document.hidden)return;dt=Math.min(dt,.05);
    if(timers.length){const due=[];timers=timers.filter(t=>(t.s-=dt)>0||(due.push(t),false));due.forEach(t=>!dead&&t.f())}
    if(tick&&!dead)tick(dt)};
  /* Sound. iOS keeps a page silent until a tap starts the audio, and mutes it with the silent switch unless the page asks for "playback". */
  const session=k=>{try{if(navigator.audioSession)navigator.audioSession.type=k}catch(e){}};
  const wake=()=>{if(!snd||dead)return;try{if(!ac){session("playback");ac=new (window.AudioContext||window.webkitAudioContext)();const b=ac.createBufferSource();b.buffer=ac.createBuffer(1,1,22050);b.connect(ac.destination);b.start(0)}if(ac.state!=="running"){const p=ac.resume();if(p&&p.catch)p.catch(()=>{})}}catch(e){}};
  const tone=(f,d=.12,type="sine",v=.12,to)=>{if(!snd||!ac)return;try{if(ac.state!=="running")wake();const o=ac.createOscillator(),a=ac.createGain(),t=ac.currentTime+.01,g=Math.min(.45,v*3);o.type=type;o.frequency.setValueAtTime(f,t);if(to)o.frequency.exponentialRampToValueAtTime(to,t+d);a.gain.setValueAtTime(g,t);a.gain.exponentialRampToValueAtTime(.001,t+d);o.connect(a).connect(ac.destination);o.start(t);o.stop(t+d)}catch(e){}};
  const good=()=>{tone(660,.1);after(.09,()=>tone(990,.14))},bad=()=>{tone(200,.22,"triangle",.16,110);if(snd&&navigator.vibrate)try{navigator.vibrate(30)}catch(e){}};

  /* ---------- shell ---------- */
  const sndBtn=()=>`<button class="gm-snd" type="button" data-a="snd" aria-pressed="${snd}" aria-label="${L(snd?TX.soundOff:TX.soundOn)}"><svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 9.5v5h3.5L12 18.5v-13L7.5 9.5Z" fill="currentColor"/>${snd?'<path d="M15.5 9a4.2 4.2 0 0 1 0 6M18 6.5a8 8 0 0 1 0 11"/>':'<path d="M16 9.5l5 5M21 9.5l-5 5"/>'}</svg></button>`;
  const wipe=()=>{offs.forEach(f=>f());offs=[];timers=[];tick=null};
  const focus=e=>{if(e){if(!e.matches("button,canvas"))e.tabIndex=-1;e.focus({preventScroll:true})}};
  const toTop=()=>{const y=el.getBoundingClientRect().top;if(y<70||y>260)window.scrollTo({top:Math.max(0,window.scrollY+y-116),behavior:calm?"auto":"smooth"})};
  function intro(){wipe();score=0;
    el.innerHTML=`<div class="gm-in"><img class="gm-ph" src="img/${g.id}.webp" alt="" width="92" height="194"><div><p class="gm-dev">${B(c.phone.name)}</p><h1>${L(g.n)}</h1></div></div><ol class="gm-how">${info.how.map(h=>`<li>${L(h)}</li>`).join("")}</ol><div class="gm-btns"><button class="gbtn" type="button" data-a="start">${L(TX.start)}</button>${sndBtn()}</div>`}
  function begin(){wipe();score=0;last=0;
    el.innerHTML=`<div class="gm-hud"><div class="gm-sc"><b>0</b><span>${L(TX.score)}</span></div><div class="gm-pr" role="presentation"><i></i></div>${sndBtn()}</div><p class="gm-msg" role="status"></p><div class="gm-stage"></div><div class="gm-ctl"></div>`;
    toTop();const G={L,F,B,rtl,calm,after,tone,good,bad,on,info,font,stage:$(".gm-stage"),ctl:$(".gm-ctl"),
      add(n){score=clamp(score+n,0,80);const e=$(".gm-sc b");if(e)e.textContent=Math.round(score)},
      msg(t,k){const e=$(".gm-msg");if(e){e.className="gm-msg"+(k?" "+k:"");e.textContent=t}},
      prog(p){const e=$(".gm-pr i");if(e)e.style.width=clamp(p*100,0,100)+"%"},
      tick(f){tick=f},done(){ask()},
      canvas(h,label){const cv=document.createElement("canvas"),x=cv.getContext("2d");cv.className="gm-cv";cv.tabIndex=0;cv.setAttribute("role","application");cv.setAttribute("aria-label",label);G.stage.appendChild(cv);let k=1;
        const fit=()=>{const w=cv.clientWidth||W,d=Math.min(2,window.devicePixelRatio||1);cv.style.height=w*h/W+"px";k=w/W*d;cv.width=Math.round(W*k);cv.height=Math.round(h*k)};fit();on(window,"resize",fit);
        const P={cv,x,h,k:()=>k,begin(){x.setTransform(k,0,0,k,0,0);x.globalAlpha=1;x.direction=rtl?"rtl":"ltr";x.lineCap=x.lineJoin="round"},
          pos(e){const r=cv.getBoundingClientRect();return [(e.clientX-r.left)/(r.width||W)*W,(e.clientY-r.top)/(r.height||h)*h]},
          rr(a,b,w,hh,r){r=Math.min(r,w/2,hh/2);x.beginPath();x.moveTo(a+r,b);x.arcTo(a+w,b,a+w,b+hh,r);x.arcTo(a+w,b+hh,a,b+hh,r);x.arcTo(a,b+hh,a,b,r);x.arcTo(a,b,a+w,b,r);x.closePath()},
          text(t,a,b,s=15,col="#fff",wt=700,al="center"){x.font=`${wt} ${s}px ${font}`;x.textAlign=al;x.textBaseline="middle";x.fillStyle=col;x.fillText(t,a,b)},
          width(t,s=15,wt=700){x.font=`${wt} ${s}px ${font}`;return x.measureText(t).width},
          pill(t,a,b,s=14,bg="rgba(0,0,0,.62)",col="#fff"){const w=P.width(t,s)+20,q=clamp(a,w/2+4,W-w/2-4);x.fillStyle=bg;P.rr(q-w/2,b-s*.95,w,s*1.9,s);x.fill();P.text(t,q,b+1,s,col)},
          sky(a,b,m){const q=x.createLinearGradient(0,0,0,h);q.addColorStop(0,a);if(m)q.addColorStop(.55,m);q.addColorStop(1,b);x.fillStyle=q;x.fillRect(0,0,W,h)}};
        focus(cv);return P},
      drag(cv,o){let id=null;on(cv,"pointerdown",e=>{if(id!==null)return;id=e.pointerId;try{cv.setPointerCapture(id)}catch(z){}if(o.down)o.down(e)});on(cv,"pointermove",e=>{if(e.pointerId===id&&o.move)o.move(e)});
        const up=e=>{if(e.pointerId===id){id=null;if(o.up)o.up(e)}};on(cv,"pointerup",up);on(cv,"pointercancel",up)},
      keys(cv,m){on(cv,"keydown",e=>{const f=m[e.key];if(f){e.preventDefault();f(e)}})}};
    GAMES[g.id](G);cancelAnimationFrame(raf);last=0;raf=requestAnimationFrame(frame)}
  let ord=null,got=null;
  function ask(){wipe();cancelAnimationFrame(raf);last=0;raf=requestAnimationFrame(frame);ord=mix(info.o.map((_,i)=>i));got=null;drawAsk();toTop();focus($("h2"))}
  function drawAsk(){el.innerHTML=`<p class="gm-dev">${L(TX.ask)}</p><h2>${L(info.q)}</h2><div class="gopts">${ord.map(i=>`<button class="gopt ${got===null?"":i===info.a?"right":i===got?"wrong":""}" type="button" data-o="${i}" ${got===null?"":"disabled"}>${L(info.o[i])}</button>`).join("")}</div>
    ${got===null?"":`<div class="gfb" role="status"><b>${L(got===info.a?TX.right:TX.wrong)}</b> ${L(info.why)}</div><button class="gbtn" type="button" data-a="end">${L(TX.see)}</button>`}`}
  function result(){wipe();const p=Math.round(score)+(got===info.a?20:0),s=p>=90?3:p>=65?2:1,r=c.save(p,s),w=c.win&&c.win.won(p);
    el.innerHTML=`<div class="gm-res"><p class="gm-dev">${B(c.phone.name)} · ${L(g.n)}</p>${c.stars(s)}<p class="gm-big">${B(p)}<small> / ${B(100)}</small></p><p class="gm-top1">${r.best?L(TX.best):F(TX.top,r.top)}</p>${c.win?c.win.line(p):""}</div>
    <div class="gm-say"><b>${L(TX.line)}</b><p>«${L(info.say)}»</p></div>${info.tip?`<div class="gm-tip"><b>${L(TX.know)}</b>${info.tip.map(t=>`<p>${L(t)}</p>`).join("")}</div>`:""}
    <div class="gm-btns"><button class="gbtn" type="button" data-a="start">${L(TX.again)}</button><a class="gbtn ghost" href="#play/${c.next.id}">${F(TX.next,L(c.next.n))}</a><a class="gbtn ghost" href="#${g.id}">${F(TX.page,B(c.phone.name))}</a></div>`;
    toTop();focus($(".gm-big"));if(w)c.win.open(tone);else if(s>1)good()}
  const click=e=>{const b=e.target.closest("[data-a],[data-o]");if(!b||!el.contains(b)||b.disabled)return;const a=b.dataset.a;wake();
    if(b.dataset.o!==undefined){got=+b.dataset.o;got===info.a?good():bad();drawAsk();focus($('[data-a="end"]'));return}
    if(a==="snd"){snd=!snd;c.store.set("ia-snd2",snd?"1":"0");wake();b.outerHTML=sndBtn();focus($('[data-a="snd"]'));tone(660,.18)}
    else if(a==="start"){tone(520,.14,"sine",.12,780);begin()}else if(a==="end")result()};
  const TAPS=["touchend","pointerup"];TAPS.forEach(t=>el.addEventListener(t,wake,{passive:true}));el.addEventListener("click",click);intro();
  return {stop(){dead=true;cancelAnimationFrame(raf);wipe();el.removeEventListener("click",click);TAPS.forEach(t=>el.removeEventListener(t,wake));session("auto");if(ac)try{ac.close()}catch(e){}}};
}
const pic=(src)=>{const i=new Image();i.src=src;return i},ready=i=>i.complete&&i.naturalWidth>0;

const GAMES={
/* ================= HOT 70: run through what it can take, jump over what it can't ================= */
hot70(G){
  const {L}=G,H=370,GY=296,P=G.canvas(H,L(["The phone runs. Press space to jump.","الجوال يجري. اضغط المسافة عشان ينط."])),x=P.x,im=pic("img/hot70.webp"),PX=86;
  const K={dust:[1,["Dust storm","عاصفة غبار"],["IP65 keeps dust out.","IP65 يمنع دخول الغبار."]],rain:[1,["Rain","مطر"],["IP65 handles rain.","IP65 يتحمّل المطر."]],spray:[1,["Water spray","رشة ماء"],["IP65 handles water jets.","IP65 يتحمّل رشات الماء."]],
    d1:[1,["Drop from 1m","طيحة من 1 متر"],["That's lower than the 1.5m test.","أقل من اختبار 1.5 متر."],1],d15:[1,["Drop from 1.5m","طيحة من 1.5 متر"],["Drop tested from 1.5m (SGS).","مختبر للسقوط من 1.5 متر (SGS)."],1.5],
    pool:[0,["Swimming pool","مسبح"],["IP65 isn't for swimming or diving.","IP65 مو للسباحة ولا الغطس."]],sea:[0,["The sea","البحر"],["IP65 isn't for swimming or diving.","IP65 مو للسباحة ولا الغطس."]],wash:[0,["Washing machine","غسالة ملابس"],["IP65 doesn't cover soaking in water.","IP65 ما يغطي النقع في الماء."]],
    d3:[0,["Drop from 3m","طيحة من 3 متر"],["That's higher than the 1.5m test.","أعلى من اختبار 1.5 متر."],3],roof:[0,["Drop from the roof","طيحة من السطح"],["That's higher than the 1.5m test.","أعلى من اختبار 1.5 متر."],4]};
  const seq=["dust","pool",...mix(["rain","spray","d1","d15","sea","wash","d3","roof"])],V=G.calm?92:112,GAP=V*4;
  const hz=seq.map((k,i)=>({k,x:PX+V*3.6+i*GAP,s:0})),bits=[];let t=0,j=-1,tum=0,shake=0,ended=false;
  const jump=()=>{if(j<0){j=0;G.tone(320,.16,"sine",.1,620)}};
  G.drag(P.cv,{down:jump});G.keys(P.cv,{" ":jump,ArrowUp:jump,Enter:jump});G.msg(L(["Dust first. Can it take that?","أول شيء غبار. يتحمّله؟"]));
  const burst=(px,py,col,n=12)=>{if(!G.calm)for(let i=0;i<n;i++)bits.push({x:px,y:py,vx:rnd(-90,90),vy:rnd(-150,-20),l:.7,col})};
  function hazard(h){const a=h.x,k=h.k,q=K[k][3];x.save();
    if(k==="dust"){for(let i=0;i<9;i++){x.fillStyle=`rgba(214,170,110,${.16+.03*(i%3)})`;x.beginPath();x.arc(a+Math.sin(t*2+i*1.7)*26,GY-14-i*11,20+((i*7)%14),0,TAU);x.fill()}x.strokeStyle="rgba(255,226,180,.55)";x.lineWidth=2.5;for(let i=0;i<4;i++){x.beginPath();x.arc(a+Math.sin(t*3+i)*8,GY-22-i*24,16+i*4,.3+t*2,2.6+t*2);x.stroke()}}
    else if(k==="rain"){x.fillStyle="#8fa3bd";[[0,0,20],[-20,6,14],[20,6,15]].forEach(([d,e,r])=>{x.beginPath();x.arc(a+d,GY-128+e,r,0,TAU);x.fill()});x.strokeStyle="#7cc4ff";x.lineWidth=2.5;for(let i=0;i<9;i++){const y=(i*37+t*180)%104;x.beginPath();x.moveTo(a-30+i*7.5,GY-108+y);x.lineTo(a-32+i*7.5,GY-100+y);x.stroke()}}
    else if(k==="spray"){x.fillStyle="#d7dce4";P.rr(a+26,GY-58,12,58,4);x.fill();x.fillStyle="#e5322d";P.rr(a+18,GY-66,28,13,6);x.fill();x.strokeStyle="#7cc4ff";x.lineWidth=3;for(let i=0;i<5;i++){x.setLineDash([9,7]);x.lineDashOffset=-t*90;x.beginPath();x.moveTo(a+18,GY-60);x.quadraticCurveTo(a-10,GY-86+i*13,a-34,GY-60+i*14);x.stroke()}x.setLineDash([])}
    else if(k==="pool"||k==="sea"){const w=k==="sea"?52:42;x.fillStyle="#0d5f8c";x.beginPath();x.moveTo(a-w,GY);x.lineTo(a+w,GY);x.lineTo(a+w-8,GY+46);x.lineTo(a-w+8,GY+46);x.closePath();x.fill();x.fillStyle="#27a7dd";x.beginPath();x.moveTo(a-w,GY+4);for(let i=0;i<=8;i++)x.lineTo(a-w+w*2*i/8,GY+4+Math.sin(t*4+i*1.4)*3);x.lineTo(a+w-4,GY+20);x.lineTo(a-w+4,GY+20);x.closePath();x.fill();
      if(k==="pool"){x.strokeStyle="#e8edf4";x.lineWidth=3;x.beginPath();x.moveTo(a+20,GY+16);x.lineTo(a+20,GY-22);x.arc(a+27,GY-22,7,Math.PI,0);x.moveTo(a+34,GY+16);x.lineTo(a+34,GY-14);x.stroke()}else{x.fillStyle="#fff3d6";x.beginPath();x.moveTo(a+6,GY-36);x.lineTo(a+6,GY-4);x.lineTo(a+30,GY-8);x.closePath();x.fill();x.fillStyle="#b5533a";P.rr(a-14,GY-4,48,9,4);x.fill()}}
    else if(k==="wash"){x.fillStyle="#e9edf3";P.rr(a-30,GY-64,60,64,8);x.fill();x.fillStyle="#c3ccd8";x.fillRect(a-30,GY-52,60,2);x.fillStyle="#19222f";x.beginPath();x.arc(a,GY-25,20,0,TAU);x.fill();x.fillStyle="#38a9e4";x.beginPath();x.arc(a,GY-25,15,.15+Math.sin(t*4)*.2,Math.PI-.15+Math.sin(t*4)*.2);x.fill();x.fillStyle="#8a97a8";x.beginPath();x.arc(a+20,GY-58,3,0,TAU);x.fill()}
    else{const hh=q===1?44:q===1.5?64:q===3?112:136;x.fillStyle="#46536b";P.rr(a-6,GY-hh,44,hh,4);x.fill();x.fillStyle="#33405a";for(let i=0;i<Math.floor(hh/22);i++)x.fillRect(a+2,GY-hh+8+i*22,28,10);x.fillStyle="#7a8aa6";P.rr(a-14,GY-hh-7,58,9,3);x.fill();
      x.strokeStyle="#ffd166";x.lineWidth=2.5;x.setLineDash([5,5]);x.beginPath();x.moveTo(a-22,GY-hh);x.lineTo(a-22,GY-10);x.stroke();x.setLineDash([]);x.beginPath();x.moveTo(a-28,GY-16);x.lineTo(a-22,GY-7);x.lineTo(a-16,GY-16);x.stroke()}
    x.restore();const y=q?GY-(q===1?44:q===1.5?64:q===3?112:136)-28:k==="rain"?GY-166:k==="dust"?GY-138:GY-94;P.pill(L(K[k][1]),a,y,15,h.s===1?"rgba(27,125,58,.95)":h.s===2?"rgba(190,48,34,.95)":"rgba(8,12,20,.78)")}
  G.tick(dt=>{t+=dt;if(j>=0){j+=dt/.86;if(j>=1)j=-1}tum=Math.max(0,tum-dt/.6);shake=Math.max(0,shake-dt);
    const lift=j<0?0:4*j*(1-j);
    hz.forEach((h,i)=>{h.x-=V*dt;if(!h.s&&h.x<=PX){const q=K[h.k],ok=!!q[0],up=j>.1&&j<.92,win=ok!==up;h.s=win?1:2;if(win){G.add(8);G.good();if(ok&&q[3])tum=1;burst(PX,GY-50,"#7ee2a0")}else{G.bad();shake=.35;burst(PX,GY-40,"#ff8a75")}
      G.msg((win?"✓ ":"")+(win?"":L(ok?["It could take that.","كان يتحمّلها."]:["Too much for it.","هذي فوق طاقته."])+" ")+L(q[2]),win?"ok":"no");G.prog((i+1)/hz.length)}});
    P.begin();x.save();if(shake>0&&!G.calm)x.translate(Math.sin(t*70)*4*shake/.35,0);
    P.sky("#1d2b4f","#f0b070","#a8627a");x.fillStyle="#ffdf9e";x.beginPath();x.arc(286,96,24,0,TAU);x.fill();
    [["#5b3f63",.18,214,40],["#40304f",.36,244,30]].forEach(([col,s,y,a],n)=>{x.fillStyle=col;x.beginPath();x.moveTo(-5,H);for(let i=0;i<=12;i++)x.lineTo(i*31,y+Math.sin((i*31+t*V*s)*.021+n*2)*a*.5);x.lineTo(W+5,H);x.closePath();x.fill()});
    x.fillStyle="#2b2436";x.fillRect(-6,GY,W+12,H-GY);x.fillStyle="#4a3d57";x.fillRect(-6,GY,W+12,4);x.fillStyle="rgba(255,255,255,.12)";for(let i=0;i<8;i++){const q=((i*56-t*V)%448+448)%448-40;x.fillRect(q,GY+28,24,3)}
    hz.forEach(h=>{if(h.x>-70&&h.x<W+90)hazard(h)});
    const y=GY-lift*92,w=38,hh=80,run=j<0;x.fillStyle="rgba(0,0,0,.3)";x.beginPath();x.ellipse(PX,GY+5,20-lift*8,4.5,0,0,TAU);x.fill();
    x.save();x.translate(PX,y-50);x.rotate(run?Math.sin(t*9)*.04:-.12);if(tum>0&&!G.calm)x.rotate((1-tum)*TAU);
    x.strokeStyle="#f4f6fa";x.lineWidth=5;const a=run?Math.sin(t*11)*11:9;[[-8,a],[8,-a]].forEach(([o,d])=>{x.beginPath();x.moveTo(o,hh/2-4);x.lineTo(o+d*.5,hh/2+(run?7:3));x.stroke();x.fillStyle="#ff9f43";P.rr(o+d*.5-5,hh/2+(run?5:1),13,7,3);x.fill()});
    if(ready(im))x.drawImage(im,-w/2,-hh/2,w,hh);else{x.fillStyle="#d6dade";P.rr(-w/2,-hh/2,w,hh,8);x.fill()}x.restore();
    for(let i=bits.length-1;i>=0;i--){const b=bits[i];b.l-=dt;if(b.l<=0){bits.splice(i,1);continue}b.vy+=420*dt;b.x+=b.vx*dt;b.y+=b.vy*dt;x.globalAlpha=b.l/.7;x.fillStyle=b.col;x.fillRect(b.x,b.y,5,5)}x.globalAlpha=1;x.restore();
    if(!ended&&hz[hz.length-1].s){ended=true;G.after(2.6,G.done)}})},

/* ================= NOTE EDGE: slide the 7.2mm edge through shrinking gaps ================= */
noteedge(G){
  const {L}=G,H=420,MM=6,T=7.2*MM,PL=112,PY=296,P=G.canvas(H,L(["Move the phone with the left and right arrows.","حرّك الجوال بالأسهم يمين ويسار."])),x=P.x;
  const mm=[14,12,11,10,9.5,9,8.5,8,7.8,7.5],SP=300,V=G.calm?78:92;let c0=180;
  const gates=mm.map((m,i)=>{c0=clamp(c0+(Math.random()<.5?-1:1)*rnd(50,115),74,W-74);return {m,c:c0,y:-60-i*SP,s:0}});
  const toks=[["eSIM",["Saudi version with eSIM: add a line with no plastic card.","النسخة السعودية فيها eSIM: تضيف خط بدون شريحة بلاستيك."]],["6150",["6150mAh inside a 7.2mm body.","بطارية 6150 مللي أمبير في جسم 7.2 ملم."]],["IP65",["IP65: dust and water spray, not swimming.","IP65: غبار ورش ماء، مو سباحة."]],["45W",["45W charging fills it back fast.","شحن 45 واط يرجّعها بسرعة."]]].map(([k,f],i)=>({k,f,i:1+i*2,s:0}));
  toks.forEach(o=>{const a=gates[o.i],b=gates[o.i+1];o.y=(a.y+b.y)/2;o.x=clamp((a.c+b.c)/2+rnd(-20,20),50,W-50)});
  let px=180,tx=180,t=0,hit=0,ended=false,sx=0,s0=0,key=0;
  G.drag(P.cv,{down(e){sx=P.pos(e)[0];s0=tx},move(e){tx=clamp(s0+(P.pos(e)[0]-sx)*1.2,T/2+4,W-T/2-4)}});
  G.keys(P.cv,{ArrowLeft(){tx=clamp(tx-24,T/2+4,W-T/2-4)},ArrowRight(){tx=clamp(tx+24,T/2+4,W-T/2-4)}});
  G.msg(L(["Line it up with the gap.","خلّه قدام الفتحة."]));
  G.tick(dt=>{t+=dt;hit=Math.max(0,hit-dt);
    const top=PY-PL/2,near=gates.find(g=>g.y+18>top-90&&g.y<PY+PL/2&&g.s!==2);
    let aim=tx;if(near){const half=(near.m-7.2)*MM/2;if(near.s===1)aim=clamp(tx,near.c-half,near.c+half);else if(Math.abs(tx-near.c)<half+15)aim=clamp(tx,near.c-half,near.c+half)}
    px=lerp(px,aim,1-Math.pow(.00002,dt));
    gates.forEach((g,i)=>{g.y+=V*dt;if(!g.s&&g.y+18>=top){const half=(g.m-7.2)*MM/2;if(Math.abs(px-g.c)<=half+5){g.s=1;px=clamp(px,g.c-half,g.c+half);G.add(6);G.good();G.msg("✓ "+G.F(["Through {0}mm.","عدّى من {0} ملم."],g.m),"ok")}else{g.s=2;hit=.5;G.bad();G.msg(G.F(["Bumped at {0}mm. Line it up earlier.","صدم عند {0} ملم. جهّزه بدري."],g.m),"no")}G.prog((i+1)/gates.length)}});
    toks.forEach(o=>{o.y+=V*dt;if(!o.s&&o.y>top-14&&o.y<PY+PL/2&&Math.abs(o.x-px)<T/2+24){o.s=1;G.add(5);G.tone(880,.1);G.msg(L(o.f),"ok")}});
    P.begin();P.sky("#070d22","#10255c");x.strokeStyle="rgba(120,160,255,.09)";x.lineWidth=1;for(let i=0;i<8;i++){const y=(i*60+t*V)%480-30;x.beginPath();x.moveTo(0,y);x.lineTo(W,y);x.stroke()}
    gates.forEach(g=>{if(g.y<-40||g.y>H+30)return;const w=g.m*MM,l=g.c-w/2,r=g.c+w/2,open=g.s===2?26:0,q=x.createLinearGradient(0,g.y,0,g.y+36);q.addColorStop(0,"#9fb1d6");q.addColorStop(.5,"#56698f");q.addColorStop(1,"#2d3a58");x.fillStyle=q;P.rr(-20,g.y,l-open+20,36,7);x.fill();P.rr(r+open,g.y,W-r-open+20,36,7);x.fill();
      const col=g.s===1?"#4be38a":g.s===2?"#ff6b57":"#ffd166";x.fillStyle=col;x.fillRect(l-open-4,g.y+4,4,28);x.fillRect(r+open,g.y+4,4,28);if(g.s!==1)P.pill(G.F(["{0}mm","{0} ملم"],g.m),g.c,g.y-20,14,"rgba(4,8,20,.7)",col)});
    toks.forEach(o=>{if(o.s||o.y<-30||o.y>H+30)return;const b=1+Math.sin(t*5)*.05;x.save();x.translate(o.x,o.y);x.scale(b,b);x.fillStyle="#f4f7ff";P.rr(-27,-18,54,36,11);x.fill();x.fillStyle="#3f7dff";P.rr(-27,-18,54,36,11);x.lineWidth=2.5;x.strokeStyle="#3f7dff";x.stroke();x.direction="ltr";P.text(o.k,0,1,15,"#143a9e",800);x.restore()});
    x.save();x.translate(px+(hit>0&&!G.calm?Math.sin(t*80)*5*hit:0),PY);x.shadowColor="rgba(63,125,255,.55)";x.shadowBlur=G.calm?0:18;const q=x.createLinearGradient(-T/2,0,T/2,0);q.addColorStop(0,"#10151d");q.addColorStop(.18,"#8d98a8");q.addColorStop(.5,"#d5dce6");q.addColorStop(.82,"#7d8898");q.addColorStop(1,"#10151d");x.fillStyle=q;P.rr(-T/2,-PL/2,T,PL,12);x.fill();x.shadowBlur=0;
    x.fillStyle="#3b4656";P.rr(-5,-PL/2+18,10,30,5);x.fill();x.fillStyle="#35c46a";P.rr(-5,PL/2-44,10,20,5);x.fill();x.restore();
    x.strokeStyle="rgba(255,255,255,.7)";x.lineWidth=1.5;const by=PY+PL/2+16;x.beginPath();x.moveTo(px-T/2,by-5);x.lineTo(px-T/2,by+5);x.moveTo(px+T/2,by-5);x.lineTo(px+T/2,by+5);x.moveTo(px-T/2,by);x.lineTo(px+T/2,by);x.stroke();P.text(G.F(["{0}mm","{0} ملم"],7.2),px,by+17,14,"#fff");
    if(!ended&&gates[9].s){ended=true;G.after(2,G.done)}})},

/* ================= NOTE 60 Pro: see the light pattern, then draw it ================= */
note60pro(G){
  const {L}=G,H=392,N=8,C=36,OX=36,OY=84,P=G.canvas(H,L(["Move with the arrows, press space to switch a light.","تحرّك بالأسهم، واضغط المسافة عشان تشغّل اللمبة."])),x=P.x;
  const R=[
   {n:["Call","مكالمة"],f:["The back lights up when a call comes in.","الظهر يضيء لما تجيك مكالمة."],p:["........",".##.....",".###....",".##.....",".##.....","..##.##.","...####.","....##.."]},
   {n:["Charging","شحن"],f:["It lights up while it charges: 90W by cable, 30W wireless.","يضيء وقت الشحن: 90 واط بالكيبل، و30 واط لاسلكي."],p:["....##..","...##...","..##....",".######.","...##...","..##....",".##.....","........"]},
   {n:["Alert","تنبيه"],f:["Alerts show on the back, so the phone can stay face down.","التنبيهات تطلع على الظهر، فتقدر تخلي الجوال مقلوب."],p:["...##...","..####..","..####..",".######.",".######.","########","...##...","........"]},
   {n:["Time","الساعة"],f:["It can show the time on the back too.","ويقدر يعرض الوقت على الظهر برضه."],p:["..####..",".#....#.","#..#...#","#..#...#","#..###.#","#......#",".#....#.","..####.."]},
   {n:["eSIM","eSIM"],f:["The Saudi version supports eSIM, next to two nano SIM places.","النسخة السعودية تدعم eSIM، ومعه مكانين لشريحة nano."],p:[".#####..",".#...##.",".#.#..#.",".#.##.#.",".#.##.#.",".#....#.",".######.","........"]}];
  G.ctl.innerHTML=`<button class="gbtn" type="button" data-p="ok">${L(["Done","خلصت"])}</button><button class="gbtn ghost" type="button" data-p="peek">${L(["Show it again","ورّني مرة ثانية"])}</button>`;
  let r=0,st="show",left=0,t=0,own=new Set(),want=null,mode=true,cur=[3,3],kb=false,peek=0,res=null;const id=(a,b)=>b*N+a;
  const btn=d=>G.ctl.querySelectorAll("button").forEach(b=>b.disabled=d);
  function round(){st="show";left=3;own=new Set();res=null;peek=0;want=new Set();R[r].p.forEach((s,b)=>[...s].forEach((q,a)=>{if(q==="#")want.add(id(a,b))}));btn(true);G.msg(G.F(["{0} of {1}: {2}. Remember it.","{0} من {1}: {2}. احفظه."],r+1,R.length,L(R[r].n)))}
  function judge(){if(st!=="draw")return;st="res";left=2.8;btn(true);let tp=0,fp=0;own.forEach(k=>want.has(k)?tp++:fp++);const q=clamp((tp-fp)/want.size,0,1);G.add(Math.max(0,16*q-peek*2));q>.8?G.good():G.bad();G.msg((q>.8?"✓ ":"")+L(R[r].f),q>.8?"ok":"");res=q;G.prog((r+1)/R.length)}
  const put=(k,v)=>{if(st!=="draw"||own.has(k)===v)return;v?own.add(k):own.delete(k);G.tone(v?520+k*6:300,.05,"sine",.06);if(own.size===want.size&&[...own].every(q=>want.has(q)))judge()};
  const at=e=>{const [a,b]=P.pos(e),i=Math.floor((a-OX)/C),j=Math.floor((b-OY)/C);return i>=0&&j>=0&&i<N&&j<N?id(i,j):-1};
  G.drag(P.cv,{down(e){kb=false;const k=at(e);if(k<0)return;mode=!own.has(k);put(k,mode)},move(e){const k=at(e);if(k>=0)put(k,mode)}});
  const mv=(a,b)=>()=>{kb=true;cur=[clamp(cur[0]+a,0,N-1),clamp(cur[1]+b,0,N-1)]};G.keys(P.cv,{ArrowLeft:mv(-1,0),ArrowRight:mv(1,0),ArrowUp:mv(0,-1),ArrowDown:mv(0,1)," ":()=>{const k=id(...cur);put(k,!own.has(k))},Enter:judge});
  G.on(G.ctl,"click",e=>{const b=e.target.closest("[data-p]");if(!b||st!=="draw")return;if(b.dataset.p==="ok")judge();else{peek++;st="peek";t0=1.2}});let t0=0;
  round();
  G.tick(dt=>{t+=dt;if(st==="show"){left-=dt;if(left<=0){st="draw";left=18;btn(false);G.msg(L(["Now draw it.","الحين ارسمه."]))}}
    else if(st==="peek"){t0-=dt;if(t0<=0)st="draw"}else if(st==="draw"){left-=dt;if(left<=0)judge()}else{left-=dt;if(left<=0){if(++r>=R.length){st="end";G.done();return}round()}}
    if(st==="end")return;
    P.begin();P.sky("#24150d","#0e0805","#1a0f09");const q=x.createLinearGradient(0,14,0,H-10);q.addColorStop(0,"#6b4a36");q.addColorStop(1,"#38241a");x.fillStyle=q;P.rr(14,12,W-28,H-22,34);x.fill();x.strokeStyle="rgba(255,235,215,.35)";x.lineWidth=2;P.rr(14,12,W-28,H-22,34);x.stroke();x.fillStyle="#120b07";P.rr(26,74,W-52,H-96,24);x.fill();
    [[58,43],[98,43]].forEach(([a,b])=>{x.fillStyle="#0a0a0c";x.beginPath();x.arc(a,b,16,0,TAU);x.fill();x.strokeStyle="#8b6a55";x.lineWidth=2.5;x.stroke();x.fillStyle="#24324f";x.beginPath();x.arc(a,b,6.5,0,TAU);x.fill()});
    const tot=st==="draw"||st==="peek"?18:st==="show"?3:2.8;x.fillStyle="rgba(255,255,255,.16)";P.rr(132,40,190,7,4);x.fill();x.fillStyle=st==="show"?"#ffd166":"#fff";P.rr(132+(G.rtl?190*(1-clamp(left/tot,0,1)):0),40,190*clamp(left/tot,.02,1),7,4);x.fill();
    const see=st==="show"||st==="peek";
    for(let b=0;b<N;b++)for(let a=0;a<N;a++){const k=id(a,b),cx=OX+a*C+C/2,cy=OY+b*C+C/2,w=want.has(k),o=own.has(k);let col="#2b1d15",glow=0;
      if(see){if(w){col="#fff6e6";glow=1}}else if(st==="res"){if(w&&o){col="#58e08c";glow=1}else if(w){col="#fff6e6";glow=.4}else if(o)col="#ff6b57"}else if(o){col="#fff6e6";glow=1}
      if(glow){x.fillStyle=`rgba(255,214,150,${.22*glow})`;x.beginPath();x.arc(cx,cy,19,0,TAU);x.fill()}x.fillStyle=col;P.rr(cx-12,cy-12,24,24,7);x.fill();if(kb&&st==="draw"&&cur[0]===a&&cur[1]===b){x.strokeStyle="#ffd166";x.lineWidth=3;P.rr(cx-16,cy-16,32,32,9);x.stroke()}}})},

/* ================= NOTE 60 Ultra: find, zoom, shoot; then reach the satellite ================= */
note60ultra(G){
  const {L}=G,H=330,P=G.canvas(H,L(["Move the view with the arrows, press Enter to shoot.","حرّك الصورة بالأسهم، واضغط Enter عشان تصوّر."])),x=P.x;let t=0,phase="cam";
  const TG=[{n:["Camels on the dune","جِمال على الكثيب"],x:96,y:262,s:92,best:1},{n:["Falcon on the tower","صقر فوق البرج"],x:253,y:103,s:20,best:3.5},{n:["Lantern in the window","فانوس في الشباك"],x:324,y:223,s:16,best:3.5}];
  let i=0,z=1,vz=1,cx=180,cy=165,flash=0,shot=0,miss=0,wait=0,d0=null;
  function scene(c){const k=c.createLinearGradient(0,0,0,H);k.addColorStop(0,"#10204a");k.addColorStop(.5,"#7a4a7e");k.addColorStop(.72,"#f2a067");c.fillStyle=k;c.fillRect(-20,-20,W+40,H+40);
    c.fillStyle="#fff";for(let s=0;s<34;s++){c.globalAlpha=.35+.5*((s*37)%10)/10;c.fillRect((s*97)%W,(s*53)%120,1.4,1.4)}c.globalAlpha=1;c.fillStyle="#fff1cf";c.beginPath();c.arc(62,58,17,0,TAU);c.fill();c.fillStyle="#1c2a57";c.beginPath();c.arc(69,54,15,0,TAU);c.fill();
    c.fillStyle="#6e3d55";c.beginPath();c.moveTo(-20,H);c.lineTo(-20,205);c.quadraticCurveTo(80,170,190,214);c.quadraticCurveTo(290,240,W+20,196);c.lineTo(W+20,H);c.fill();
    /* tower */c.fillStyle="#3a2440";c.fillRect(242,118,22,112);c.fillRect(236,112,34,9);[0,1,2].forEach(q=>c.fillRect(237+q*12,106,7,7));c.fillStyle="#ffcf7a";c.fillRect(250,140,6,10);
    /* falcon */c.save();c.translate(253,103);c.fillStyle="#f3e6d2";c.beginPath();c.ellipse(0,0,4.2,7,.15,0,TAU);c.fill();c.fillStyle="#7a5230";c.beginPath();c.ellipse(-2.6,1,2.6,6.6,.3,0,TAU);c.fill();c.fillStyle="#f3e6d2";c.beginPath();c.arc(1,-7.5,3,0,TAU);c.fill();c.fillStyle="#1b1b1f";c.beginPath();c.arc(2,-8,.8,0,TAU);c.fill();c.fillStyle="#f2b02e";c.beginPath();c.moveTo(3.4,-8);c.lineTo(6,-6.7);c.lineTo(3.4,-6.4);c.fill();c.strokeStyle="#7a5230";c.lineWidth=.7;[-1,1,3].forEach(q=>{c.beginPath();c.moveTo(0,q);c.lineTo(3,q+.6);c.stroke()});c.restore();
    /* house + lantern */c.fillStyle="#53324a";c.fillRect(296,196,58,58);c.fillRect(290,190,70,8);c.fillStyle="#241726";c.fillRect(313,212,22,24);c.fillStyle="#ffb84d";c.globalAlpha=.35;c.beginPath();c.arc(324,223,11,0,TAU);c.fill();c.globalAlpha=1;c.strokeStyle="#ffe2a8";c.lineWidth=.9;c.beginPath();c.moveTo(324,213);c.lineTo(324,217);c.stroke();c.fillStyle="#c9742a";c.beginPath();c.moveTo(319.5,219);c.lineTo(324,216);c.lineTo(328.5,219);c.lineTo(327.5,229);c.lineTo(320.5,229);c.closePath();c.fill();c.fillStyle="#ffe9ae";c.fillRect(322,220,1.7,7.5);c.fillRect(324.6,220,1.7,7.5);
    c.fillStyle="#c5794f";c.beginPath();c.moveTo(-20,H+20);c.lineTo(-20,268);c.quadraticCurveTo(110,240,220,288);c.quadraticCurveTo(300,312,W+20,276);c.lineTo(W+20,H+20);c.fill();
    [[66,266,1],[98,262,.92],[128,268,.8]].forEach(([a,b,s])=>{c.save();c.translate(a,b);c.scale(s,s);c.fillStyle=c.strokeStyle="#4b2a2a";c.lineWidth=2.6;c.beginPath();c.ellipse(0,-6,12,5.5,0,0,TAU);c.fill();c.beginPath();c.ellipse(-1,-11,5,5,0,0,TAU);c.fill();c.beginPath();c.moveTo(10,-6);c.quadraticCurveTo(18,-6,17,-17);c.stroke();c.beginPath();c.ellipse(19.5,-18,4,2.2,.2,0,TAU);c.fill();[-8,-4,5,9].forEach(q=>{c.beginPath();c.moveTo(q,-3);c.lineTo(q,8);c.stroke()});c.restore()})}
  const zb=()=>{G.ctl.innerHTML=`<div class="gm-zoom" role="group">${[[1,"1×",["wide","واسع"]],[3.5,"3.5×",["optical","بصري"]],[10,"10×",["digital","رقمي"]]].map(([v,n,s])=>`<button type="button" class="gm-z" data-z="${v}" aria-pressed="${v===z}"><b>${G.B(n)}</b><small>${L(s)}</small></button>`).join("")}<button type="button" class="gm-shut" data-shut aria-label="${L(["Shoot","صوّر"])}"></button></div>${miss>2?`<button type="button" class="gbtn ghost" data-skip>${L(TX.skip)}</button>`:""}`};
  const passed=()=>{shot=0;miss=0;G.prog((i+1)/5);i++;if(i>=TG.length)kit();else{z=1;cx=180;cy=165;zb();name()}},off3=()=>{miss++;if(miss===3)zb()};
  const lim=()=>{const a=W/2/z,b=H/2/z;cx=clamp(cx,a,W-a);cy=clamp(cy,b,H-b)};
  const name=()=>G.msg(G.F(["Target {0} of 3: {1}","الهدف {0} من 3: {1}"],i+1,L(TG[i].n)));
  function setZ(v){z=v;lim();zb();G.tone(300+v*40,.07)}
  function shoot(){if(phase!=="cam"||wait>0)return;flash=1;G.tone(1200,.04,"square",.05);const o=TG[i],px=(o.x-cx)*z,py=(o.y-cy)*z,sz=o.s*z,inn=Math.abs(px)+sz*.4<W/2&&Math.abs(py)+sz*.4<H/2,mid=Math.hypot(px,py)<(z===1?200:95);
    if(sz<48){off3();G.bad();G.add(-2);G.msg(L(["Too far to see the detail. Zoom in with 3.5×.","بعيد وما تبان التفاصيل. قرّب بـ3.5×."]),"no");return}
    if(sz>300&&mid){off3();G.bad();G.add(-2);G.msg(L(["Too close: the picture is cut. Go back to 1×.","قريب زيادة والصورة انقصت. ارجع لـ1×."]),"no");return}
    if(!inn||!mid){off3();G.bad();G.add(-1);G.msg(L(["The target isn't in the middle. Drag to it.","الهدف مو في النص. اسحب لين يجي في النص."]),"no");return}
    const dig=z===10;G.add(dig?8:14);G.good();shot=1;wait=dig?3.2:2.6;G.msg(dig?L(["Got it, but 10× is digital, so detail drops. 3.5× was enough.","انصاد، لكن 10× رقمي فتقل التفاصيل. 3.5× كان يكفي."]):"✓ "+(z===1?L(["Close and wide: 1× is enough.","قريب وعريض: 1× يكفي."]):L(["3.5× optical: the lens zooms, so the detail stays.","3.5× بصري: العدسة هي اللي تقرّب، فالتفاصيل تبقى."])),dig?"":"ok");G.prog((i+1)/5)}
  const pan=(a,b)=>()=>{if(phase==="cam"){cx+=a/z;cy+=b/z;lim()}else h=clamp(h+a/6,-70,70)};
  G.drag(P.cv,{down(e){const p=P.pos(e);d0=[p[0],p[1],cx,cy,h]},move(e){if(!d0)return;const p=P.pos(e);if(phase==="cam"){cx=d0[2]-(p[0]-d0[0])/z;cy=d0[3]-(p[1]-d0[1])/z;lim()}else h=clamp(d0[4]+(p[0]-d0[0])*.42,-70,70)}});
  G.keys(P.cv,{ArrowLeft:pan(-34,0),ArrowRight:pan(34,0),ArrowUp:pan(0,-34),ArrowDown:pan(0,34),Enter:shoot," ":shoot,"1":()=>phase==="cam"&&setZ(1),"2":()=>phase==="cam"&&setZ(3.5),"3":()=>phase==="cam"&&setZ(10)});
  /* satellite part */
  let h=0,sat=0,pr=0,left=24,fin=false,need=0;const KIT=mix([["sim",["Satellite SIM","شريحة أقمار صناعية"],1],["plan",["Satellite plan","باقة أقمار صناعية"],1],["wifi",["Wi-Fi","واي فاي"],0],["app",["Any app","أي تطبيق"],0]]);
  function kit(){phase="kit";need=0;G.msg(L(["No network out here. What does a satellite message need? Pick two.","ما فيه شبكة هنا. وش تحتاج رسالة القمر الصناعي؟ اختر اثنين."]));G.ctl.innerHTML=`<div class="gm-kit">${KIT.map(k=>`<button type="button" class="gopt" data-k="${k[0]}">${L(k[1])}</button>`).join("")}</div>`}
  function aim(){phase="aim";sat=(Math.random()<.5?-1:1)*rnd(26,42);h=-sat*.8;G.ctl.innerHTML="";G.msg(L(["Drag to point the phone at the satellite, and hold it there.","اسحب عشان توجّه الجوال للقمر، وثبّته عليه."]));P.cv.focus({preventScroll:true})}
  G.on(G.ctl,"click",e=>{const b=e.target.closest("button");if(!b)return;if(b.dataset.z)setZ(+b.dataset.z);else if("shut" in b.dataset)shoot();else if("skip" in b.dataset){if(phase==="cam"&&wait<=0)passed()}else if(b.dataset.k&&!b.disabled){const k=KIT.find(q=>q[0]===b.dataset.k);b.disabled=true;b.classList.add(k[2]?"right":"wrong");if(k[2]){G.add(6);G.good();if(++need===2){G.prog(.8);G.after(1,aim)}}else{G.add(-3);G.bad();G.msg(L(["Not that. It needs its own SIM and plan.","مو هذا. يحتاج شريحته وباقته الخاصة."]),"no")}}});
  zb();name();const off=document.createElement("canvas"),ox=off.getContext("2d"),MSG=L(["We reached the camp safely","وصلنا المخيم بخير"]);
  G.tick(dt=>{t+=dt;flash=Math.max(0,flash-dt*4);P.begin();
    if(phase!=="aim"&&phase!=="sent"){vz=G.calm?z:lerp(vz,z,1-Math.pow(.0005,dt));if(Math.abs(vz-z)<.02)vz=z;
      if(wait>0){wait-=dt;if(wait<=0)passed()}
      const o=TG[Math.min(i,2)],draw=(c,s,w,hh)=>{c.save();c.translate(w/2,hh/2);c.scale(s,s);c.translate(-clamp(cx,W/2/vz,W-W/2/vz),-clamp(cy,H/2/vz,H-H/2/vz));scene(c);c.restore()};
      if(phase==="kit"){x.save();scene(x);x.restore();x.fillStyle="rgba(4,8,22,.55)";x.fillRect(0,0,W,H);x.strokeStyle="#ff6b57";x.lineWidth=6;[0,1,2,3].forEach(q=>{x.globalAlpha=.25;x.beginPath();x.moveTo(150+q*20,150);x.lineTo(150+q*20,140-q*14);x.stroke()});x.globalAlpha=1;x.beginPath();x.moveTo(140,90);x.lineTo(220,160);x.stroke();P.text(L(["No network","ما فيه شبكة"]),180,196,22);return}
      if(vz>3.6){const q=3.5/vz*.55;const ww=Math.max(60,Math.round(W*q)),hw=Math.round(H*q);if(off.width!==ww){off.width=ww;off.height=hw}ox.setTransform(1,0,0,1,0,0);draw(ox,vz*ww/W,ww,hw);x.imageSmoothingEnabled=true;x.drawImage(off,0,0,W,H)}else draw(x,vz,W,H);
      x.strokeStyle="rgba(255,255,255,.28)";x.lineWidth=1;[1,2].forEach(q=>{x.beginPath();x.moveTo(W*q/3,0);x.lineTo(W*q/3,H);x.moveTo(0,H*q/3);x.lineTo(W,H*q/3);x.stroke()});
      x.strokeStyle=shot?"#4be38a":"#ffd166";x.lineWidth=3;[[-1,-1],[1,-1],[1,1],[-1,1]].forEach(([a,b])=>{x.beginPath();const u=z===1?166:62,v=z===1?146:62;x.moveTo(180+a*u,165+b*(v-20));x.lineTo(180+a*u,165+b*v);x.lineTo(180+a*(u-20),165+b*v);x.stroke()});
      const px=(o.x-cx)*vz,py=(o.y-cy)*vz;if(!shot&&(Math.abs(px)>W/2-14||Math.abs(py)>H/2-14)){const a=Math.atan2(py,px),k=Math.min(150/Math.max(.01,Math.abs(Math.cos(a))),136/Math.max(.01,Math.abs(Math.sin(a))));x.save();x.translate(180+Math.cos(a)*k,165+Math.sin(a)*k);x.rotate(a);x.fillStyle="#ffd166";x.beginPath();x.moveTo(14,0);x.lineTo(-8,-11);x.lineTo(-8,11);x.closePath();x.fill();x.restore()}
      P.pill("\u2066"+z+"×\u2069 "+L(z===10?["digital","رقمي"]:z===3.5?["optical","بصري"]:["wide","واسع"]),180,20,14);
      if(flash>0){x.fillStyle=`rgba(255,255,255,${flash*(G.calm?.3:.8)})`;x.fillRect(0,0,W,H)}return}
    /* aim */
    if(!fin){left-=dt;h+=(Math.sin(t*1.3)+Math.sin(t*2.9+1))*(G.calm?5:9)*dt;const inn=Math.abs(h-sat)<9;pr=clamp(pr+(inn?dt/5.5:-dt/16),0,1);if(inn&&Math.floor(t*4)!==Math.floor((t-dt)*4))G.tone(500+pr*500,.05,"sine",.05);
      if(pr>=1||left<=0){fin=true;phase="sent";G.add(pr>=1?26:18*pr);G.prog(1);pr>=1?G.good():G.bad();G.msg(pr>=1?"✓ "+L(["Sent. It needs open sky, a satellite plan and its SIM.","انرسلت. تحتاج سما مفتوحة، وباقة، وشريحة أقمار صناعية."]):L(["The signal dropped. Hold the phone steady on the satellite, under open sky.","الإشارة ضاعت. ثبّت الجوال على القمر، تحت سما مفتوحة."]),pr>=1?"ok":"no");G.after(3,G.done)}}
    P.sky("#050a1c","#2d2350","#131a3c");x.fillStyle="#fff";for(let s=0;s<40;s++){x.globalAlpha=.3+.6*((s*31)%10)/10;x.fillRect((s*83)%W,(s*47)%230,1.6,1.6)}x.globalAlpha=1;
    const bx=180,by=292,R0=210,a=v=>(v-90)*Math.PI/180,inn=Math.abs(h-sat)<9||phase==="sent"&&pr>=1;x.fillStyle=inn?"rgba(75,227,138,.22)":"rgba(255,255,255,.12)";x.beginPath();x.moveTo(bx,by-34);x.arc(bx,by-34,R0+30,a(h-9),a(h+9));x.closePath();x.fill();
    x.strokeStyle="rgba(255,255,255,.2)";x.lineWidth=1.5;x.setLineDash([4,7]);x.beginPath();x.arc(bx,by-34,R0,a(-72),a(72));x.stroke();x.setLineDash([]);
    x.save();x.translate(bx+Math.cos(a(sat))*R0,by-34+Math.sin(a(sat))*R0);x.rotate(-.4);x.fillStyle="#3f7dff";[-1,1].forEach(q=>{x.fillRect(q*12-(q<0?17:0),-6,17,12)});x.fillStyle="#e8ecf5";P.rr(-9,-9,18,18,4);x.fill();x.fillStyle="#ffd166";x.beginPath();x.arc(0,0,4,0,TAU);x.fill();x.restore();
    x.fillStyle="#1b1330";x.beginPath();x.moveTo(-5,H+5);x.lineTo(-5,300);x.quadraticCurveTo(120,272,W+5,306);x.lineTo(W+5,H+5);x.fill();
    x.save();x.translate(bx,by-34);x.rotate(h*Math.PI/180);x.fillStyle="#17a9ad";P.rr(-19,-34,38,76,9);x.fill();x.fillStyle="#071318";P.rr(-16,-31,32,70,7);x.fill();x.fillStyle=inn?"#4be38a":"#5b6a86";[0,1,2,3].forEach(q=>{x.globalAlpha=pr*4>q?1:.3;x.fillRect(-11+q*6,-4-q*3,4,6+q*3)});x.globalAlpha=1;x.restore();
    const n=Math.ceil(MSG.length*pr);if(n)P.pill(MSG.slice(0,n)+(pr<1?"…":""),180,24,16,"rgba(23,169,173,.92)");x.fillStyle="rgba(255,255,255,.18)";P.rr(60,H-18,240,8,4);x.fill();x.fillStyle="#4be38a";P.rr(60+(G.rtl?240*(1-pr):0),H-18,240*clamp(pr,.01,1),8,4);x.fill()})},

/* ================= SMART 20: swipe true or false ================= */
smart20(G){
  const {L}=G,Y=[[["The screen runs at 120Hz.","الشاشة ترددها 120 هرتز."],["120Hz on a 6.78″ screen.","120 هرتز على شاشة 6.78″."]],[["The battery is 5200mAh.","البطارية 5200 مللي أمبير."],["5200mAh with 15W charging.","5200 مللي أمبير مع شحن 15 واط."]],[["It's drop tested from 1.5m.","مختبر للسقوط من 1.5 متر."],["Yes, drop tested from 1.5m.","إيه، مختبر من 1.5 متر."]],[["There's a version with 128GB.","فيه نسخة 128 جيجا."],["It comes in 64GB and 128GB.","يجي 64 و128 جيجا."]],[["UltraLink talks to a nearby Infinix phone with no network.","UltraLink يكلّم جوال إنفينكس قريب بدون شبكة."],["Between nearby Infinix phones that support it.","بين جوالات إنفينكس القريبة اللي تدعمه."]],[["The body is 7.7mm thin.","سماكة الجسم 7.7 ملم."],["7.7mm, slim for its level.","7.7 ملم، نحيف في فئته."]]],
   N=[[["It has NFC, so you can pay with it.","فيه NFC، فتقدر تدفع به."],["The SMART series has no NFC.","سلسلة SMART ما فيها NFC."]],[["IP64 means you can swim with it.","IP64 يعني تقدر تسبح به."],["IP64 covers dust and splashes, not swimming.","IP64 للغبار والرذاذ، مو للسباحة."]],[["The rear camera is 50MP.","الكاميرا الخلفية 50 ميجا."],["It's 8MP. Sell the screen and the toughness.","هي 8 ميجا. بِع الشاشة والتحمّل."]],[["It charges at 45W.","شحنه 45 واط."],["It's 15W.","شحنه 15 واط."]],[["UltraLink calls any phone from any brand.","UltraLink يتصل بأي جوال من أي ماركة."],["Only nearby Infinix phones that support it.","بس جوالات إنفينكس القريبة اللي تدعمه."]],[["It's a 5G phone.","هو جوال 5G."],["It's 4G. For 5G, show the NOTE EDGE.","هو 4G. ولو يبي 5G ورّه NOTE EDGE."]]];
  const Q=mix([...mix(Y).slice(0,5).map(q=>[...q,true]),...mix(N).slice(0,5).map(q=>[...q,false])]);let i=0,busy=false,dx=0,sx=null,run=0;
  G.stage.innerHTML=`<div class="gm-deck"><span class="gm-side no" aria-hidden="true">✕</span><span class="gm-side ok" aria-hidden="true">✓</span><div class="gm-back"></div><div class="gm-card"></div></div>`;
  G.ctl.innerHTML=`<div class="gm-tf"><button type="button" class="gbtn no" data-v="0">✕ ${L(["False","غلط"])}</button><button type="button" class="gbtn ok" data-v="1">✓ ${L(["True","صح"])}</button></div>`;
  const card=G.stage.querySelector(".gm-card"),deck=G.stage.querySelector(".gm-deck");
  const place=(d,an)=>{card.style.transition=an?"transform .28s ease-out,opacity .28s":"none";card.style.transform=`translateX(${d}px) rotate(${d*.05}deg)`;deck.dataset.lean=d>40?"ok":d<-40?"no":""};
  const show=()=>{busy=false;card.className="gm-card";card.style.opacity=1;place(0);card.innerHTML=`<small>${G.B((i+1)+" / "+Q.length)}</small><p>${L(Q[i][0])}</p>`};
  function pick(v){if(busy)return;busy=true;const q=Q[i],ok=q[2]===v;run=ok?run+1:0;if(ok){G.add(8);G.good()}else G.bad();card.classList.add(ok?"right":"wrong");card.innerHTML=`<small>${G.B((i+1)+" / "+Q.length)}</small><p>${L(q[0])}</p><b>${q[2]?"✓ "+L(["True","صح"]):"✕ "+L(["False","غلط"])}</b>`;place(0,true);
    G.msg((ok?"✓ ":"")+L(q[1]),ok?"ok":"no");G.prog((i+1)/Q.length);G.after(ok?1.9:3,()=>{if(++i>=Q.length)G.done();else{if(!G.calm){place(v?420:-420,true);card.style.opacity=0;G.after(.28,()=>{show();G.msg("")})}else{show();G.msg("")}}})}
  G.drag(card,{down(e){if(!busy)sx=e.clientX},move(e){if(sx===null||busy)return;dx=e.clientX-sx;place(dx)},up(){if(sx===null)return;sx=null;if(busy)return;const d=dx;dx=0;deck.dataset.lean="";if(Math.abs(d)>70)pick(d>0);else place(0,true)}});
  G.on(G.ctl,"click",e=>{const b=e.target.closest("[data-v]");if(b)pick(b.dataset.v==="1")});
  G.on(document,"keydown",e=>{if(e.key==="ArrowRight"){e.preventDefault();pick(true)}else if(e.key==="ArrowLeft"){e.preventDefault();pick(false)}});show();G.ctl.querySelector(".ok").focus({preventScroll:true})},

/* ================= SMART 20 HD: draw the UltraLink path through the maze ================= */
smart20hd(G){
  const {L}=G,H=360,P=G.canvas(H,L(["Draw the way with the arrow keys.","ارسم الطريق بالأسهم."])),x=P.x,D=[[0,-1,1],[1,0,2],[0,1,4],[-1,0,8]];
  const NEAR=["Your friend nearby, on an Infinix phone","صاحبك القريب، معه جوال إنفينكس"],OTHER=["Nearby, but another brand","قريب، بس جوال من ماركة ثانية"],FAR=["Infinix phone in another city","جوال إنفينكس في مدينة ثانية"];
  const LV=[{n:5,e:[NEAR],p:24},{n:6,e:[NEAR,OTHER],p:28},{n:7,e:[NEAR,OTHER,FAR],p:28}];let lv=0,n=0,slow=0,W4=null,ends=[],path=[],t=0,win=0,pts=0,bump=0,C=0,O=0;const start=()=>(n-1)*n;
  function build(){const q=LV[lv];n=q.n;C=Math.floor(320/n);O=(W-C*n)/2;for(;;){W4=Array(n*n).fill(0);const seen=new Set([start()]),st=[start()];while(st.length){const c=st[st.length-1],a=c%n,b=(c/n)|0,o=D.map(([dx,dy,f],k)=>({c:(b+dy)*n+a+dx,f,k,ok:a+dx>=0&&a+dx<n&&b+dy>=0&&b+dy<n})).filter(z=>z.ok&&!seen.has(z.c));if(!o.length){st.pop();continue}const z=o[Math.floor(Math.random()*o.length)];W4[c]|=z.f;W4[z.c]|=D[(z.k+2)%4][2];seen.add(z.c);st.push(z.c)}
      const leaf=[];for(let c=0;c<n*n;c++)if(c!==start()&&[1,2,4,8].includes(W4[c]))leaf.push([c,way(start(),c).length]);leaf.sort((a,b)=>b[1]-a[1]);if(leaf.length>=q.e.length&&leaf[q.e.length-1][1]>=4){const pick=mix(leaf.slice(0,q.e.length)),num=mix(q.e.map((_,i)=>i+1));ends=q.e.map((e,i)=>({c:pick[i][0],e,k:num[i],ok:i===0})).sort((a,b)=>a.k-b.k);break}}
    path=[start()];win=0;slow=0;pts=q.p;G.ctl.innerHTML=`<ol class="gm-leg">${ends.map(o=>`<li><b>${G.B(o.k)}</b>${L(o.e)}</li>`).join("")}</ol>`;G.msg(G.F(["Maze {0} of 3. Who can UltraLink reach?","متاهة {0} من 3. مين يوصل له UltraLink؟"],lv+1))}
  function way(a,b){const pr={[a]:-1},q=[a];while(q.length){const c=q.shift();if(c===b)break;D.forEach(([dx,dy,f])=>{if(W4[c]&f){const m=c+dy*n+dx;if(!(m in pr)){pr[m]=c;q.push(m)}}})}const r=[];let c=b;while(c!==-1&&c!==undefined){r.push(c);c=pr[c]}return r.reverse()}
  function go(c){if(win||c<0)return;const tip=path[path.length-1];if(c===tip)return;const k=path.indexOf(c);if(k>=0){path.length=k+1;return}const w=way(tip,c);if(w.length>4||w.length<2)return;for(const s of w.slice(1)){const q=path.indexOf(s);if(q>=0)path.length=q+1;else path.push(s);const e=ends.find(z=>z.c===s);if(e){end(e);return}}G.tone(380+path.length*14,.04,"sine",.05)}
  function end(e){if(e.ok){win=.01;G.add(pts);G.good();G.msg("✓ "+L(["Connected, with no cell network.","اتصلت بدون شبكة جوال."]),"ok");G.prog((lv+1)/3);G.after(2.2,nextUp)}
    else{pts=Math.max(6,pts-9);bump=.5;G.bad();path=[start()];G.msg(L(e.e===OTHER?["Another brand. UltraLink works between Infinix phones that support it.","ماركة ثانية. UltraLink بين جوالات إنفينكس اللي تدعمه."]:["Too far. UltraLink is for phones near you.","بعيد. UltraLink للجوالات القريبة منك."]),"no")}}
  const nextUp=()=>{G.prog((lv+1)/3);if(++lv>=LV.length)G.done();else build()};G.on(G.ctl,"click",e=>{if(e.target.closest("[data-skip]")&&!win)nextUp()});
  const at=e=>{const [a,b]=P.pos(e),i=Math.floor((a-O)/C),j=Math.floor((b-20)/C);return i>=0&&j>=0&&i<n&&j<n?j*n+i:-1};
  G.drag(P.cv,{down(e){go(at(e))},move(e){go(at(e))}});const kv=k=>()=>{const c=path[path.length-1];if(W4[c]&D[k][2])go(c+D[k][1]*n+D[k][0])};G.keys(P.cv,{ArrowUp:kv(0),ArrowRight:kv(1),ArrowDown:kv(2),ArrowLeft:kv(3)});
  const mid=c=>[O+(c%n)*C+C/2,20+((c/n)|0)*C+C/2];
  function ph(c,col,lab){const [a,b]=mid(c),s=Math.min(1.1,C/46);x.save();x.translate(a,b);x.scale(s,s);x.fillStyle=col;P.rr(-10,-18,20,36,5);x.fill();x.fillStyle="rgba(10,14,24,.86)";P.rr(-7.5,-15,15,30,3);x.fill();x.direction="ltr";P.text(lab,0,1,15,"#fff",800);x.restore()}
  build();
  G.tick(dt=>{t+=dt;if(win)win=Math.min(1,win+dt);else{const w0=slow;slow+=dt;if(w0<25&&slow>=25)G.ctl.insertAdjacentHTML("beforeend",`<button type="button" class="gbtn ghost" data-skip>${L(TX.skip)}</button>`)}bump=Math.max(0,bump-dt);P.begin();P.sky("#20130a","#0d0a12","#160f12");x.save();if(bump&&!G.calm)x.translate(Math.sin(t*70)*5*bump,0);
    x.fillStyle="rgba(255,255,255,.05)";P.rr(O-6,14,C*n+12,C*n+12,14);x.fill();x.strokeStyle="#6d7f9f";x.lineWidth=4;x.beginPath();for(let c=0;c<n*n;c++){const a=O+(c%n)*C,b=20+((c/n)|0)*C;if(!(W4[c]&1)){x.moveTo(a,b);x.lineTo(a+C,b)}if(!(W4[c]&8)){x.moveTo(a,b);x.lineTo(a,b+C)}if(c%n===n-1&&!(W4[c]&2)){x.moveTo(a+C,b);x.lineTo(a+C,b+C)}if(c>=n*(n-1)&&!(W4[c]&4)){x.moveTo(a,b+C);x.lineTo(a+C,b+C)}}x.stroke();
    x.strokeStyle=win?"#4be38a":"#f58028";x.lineWidth=C*.24;x.beginPath();path.forEach((c,i)=>{const p=mid(c);i?x.lineTo(...p):x.moveTo(...p)});if(path.length>1)x.stroke();
    if(win&&!G.calm){const k=path.length-1,q=(t*7)%k,i=Math.floor(q),a=mid(path[i]),b=mid(path[Math.min(k,i+1)]);x.fillStyle="#fff";x.beginPath();x.arc(lerp(a[0],b[0],q-i),lerp(a[1],b[1],q-i),C*.12,0,TAU);x.fill()}
    ph(start(),"#f58028","");const s=mid(start());x.strokeStyle="#ffb27a";x.lineWidth=2.5;[0,1].forEach(q=>{const r=(t*.7+q*.5)%1;x.globalAlpha=1-r;x.beginPath();x.arc(s[0],s[1],8+r*C*.55,0,TAU);x.stroke()});x.globalAlpha=1;
    ends.forEach(o=>ph(o.c,win&&o.ok?"#4be38a":"#dfe6f2",String(o.k)));x.restore()})},

/* ================= SMART 20e: tap the calls in the rain, raise the volume over the noise ================= */
smart20e(G){
  const {L}=G,TALK=[[125,["I want a phone my father can hear.","أبي جوال يسمعه أبوي زين."]],[160,["My workshop is noisy all day.","ورشتي كلها إزعاج طول اليوم."]],[190,["My hands are wet half the day.","إيدي مبللة نص اليوم."]]];
  const CALL='<svg viewBox="0 0 24 24" width="30" height="30" fill="currentColor" aria-hidden="true"><path d="M6.6 3.5c.5 0 1 .3 1.1.8l1 3.2c.1.4 0 .9-.3 1.2L6.9 10.200a12 12 0 0 0 6.900 6.900l1.500-1.500c.3-.3.800-.4 1.200-.3l3.200 1c.5.2.800.6.800 1.100v2.300c0 .7-.6 1.300-1.300 1.300C10.900 21 3 13.100 3 4.800c0-.7.6-1.300 1.300-1.300Z"/></svg>',DROP='<svg viewBox="0 0 24 24" width="26" height="26" fill="currentColor" aria-hidden="true"><path d="M12 3s6.500 7.200 6.500 11.500a6.500 6.500 0 0 1-13 0C5.500 10.200 12 3 12 3Z"/></svg>';
  let k=0,mode="",left=0,next=0,live=[],hits=0,all=0,t=0,hold=0,vol=60,busy=false;const RUN=11;
  const rain=G.calm?"":`<div class="gm-rain" aria-hidden="true">${Array.from({length:16},(_,i)=>`<i style="left:${(i*41+7)%100}%;animation-delay:-${(i*37%20)/10}s;animation-duration:${.8+(i%5)*.12}s"></i>`).join("")}</div>`;
  const bar=()=>G.prog((k+(mode==="talk"?.7:.7*(1-left/RUN)))/TALK.length);
  function tap(){mode="tap";left=RUN;next=.5;live=[];G.stage.innerHTML=`<div class="gm-wet"><div class="gm-tiles">${Array.from({length:12},(_,i)=>`<button type="button" class="gm-tile" data-t="${i}" tabindex="-1" aria-label="${L(["Empty","فاضي"])}"></button>`).join("")}</div>${rain}</div>`;G.ctl.innerHTML="";G.msg(L(["Tap the calls. Your fingers are wet, and the screen still answers.","اضغط المكالمات. أصابعك مبللة والشاشة تستجيب."]))}
  const tile=i=>G.stage.querySelector(`[data-t="${i}"]`),clear=o=>{const e=tile(o.i);if(e){e.className="gm-tile";e.innerHTML="";e.tabIndex=-1;e.setAttribute("aria-label",L(["Empty","فاضي"]))}live=live.filter(q=>q!==o)};
  function spawn(){const free=[...Array(12).keys()].filter(i=>!live.some(o=>o.i===i));if(!free.length)return;const i=free[Math.floor(Math.random()*free.length)],call=Math.random()<.72,e=tile(i),o={i,call,l:G.calm?2.3:1.75};live.push(o);if(call)all++;e.className="gm-tile "+(call?"call":"drop");e.innerHTML=call?CALL:DROP;e.tabIndex=0;e.setAttribute("aria-label",L(call?["Call","مكالمة"]:["Water drop","نقطة ماء"]))}
  function talk(){mode="talk";left=9;hold=0;vol=60;busy=false;live=[];const [nz,s]=TALK[k];G.msg(L(["A customer is talking. Raise the volume above the noise.","العميل يتكلم. ارفع الصوت فوق الإزعاج."]));
    G.stage.innerHTML=`<div class="gm-talk"><p class="gm-q">«${L(s)}»</p><div class="gm-mt"><span>${L(["Noise","الإزعاج"])}</span><div class="gm-line nz"><i style="width:${nz/2}%"></i></div><b>${G.B(nz+"%")}</b></div><div class="gm-mt"><span>${L(["Volume","الصوت"])}</span><div class="gm-line vl"><i></i><u></u></div><b class="gm-v"></b></div></div>`;
    G.ctl.innerHTML=`<label class="gm-vol"><span class="sr">${L(["Volume","الصوت"])}</span><input type="range" min="0" max="200" step="5" value="60"></label><p class="gm-boost">${L(["Up to 100% is normal. From there to 200% is the boost.","لحد 100% عادي. ومن بعدها لحد 200% هو التعزيز."])}</p>`;const r=G.ctl.querySelector("input");r.addEventListener("input",()=>{vol=+r.value;level()});level();r.focus({preventScroll:true})}
  function level(){const nz=TALK[k][0],q=G.stage.querySelector(".gm-q");q.style.filter=vol>=nz?"none":`blur(${clamp((nz-vol)/16,1.6,9)}px)`;q.classList.toggle("on",vol>=nz);G.stage.querySelector(".vl i").style.width=vol/2+"%";G.stage.querySelector(".vl i").className=vol>100?"boost":"";G.stage.querySelector(".gm-v").innerHTML=G.B(vol+"%")}
  G.on(G.stage,"pointerdown",e=>{const b=e.target.closest(".gm-tile");if(b&&mode==="tap")press(+b.dataset.t)});G.on(G.stage,"keydown",e=>{const b=e.target.closest(".gm-tile");if(b&&(e.key==="Enter"||e.key===" ")){e.preventDefault();press(+b.dataset.t)}});
  function press(i){const o=live.find(q=>q.i===i);if(!o)return;if(o.call){hits++;G.tone(700,.07);clear(o);const e=tile(i);e.classList.add("hit");G.after(.25,()=>e.classList.remove("hit"))}else{G.tone(240,.08,"triangle",.1);G.add(-1);clear(o)}}
  let given=0;const pay=()=>{const v=44*(all?hits/all:0)*(k+1)/TALK.length;G.add(v-given);given=v};
  tap();
  G.tick(dt=>{t+=dt;bar();if(mode==="tap"){left-=dt;next-=dt;live.slice().forEach(o=>{o.l-=dt;if(o.l<=0)clear(o)});if(next<=0&&left>1.2){spawn();next=G.calm?1.1:.82}if(left<=0){pay();talk()}}
    else if(mode==="talk"&&!busy){left-=dt;const ok=vol>=TALK[k][0];hold=ok?hold+dt:0;if(hold>.7||left<=0){busy=true;const w=hold>.7;if(w){G.add(12);G.good()}else G.bad();const inp=G.ctl.querySelector("input");inp.disabled=true;
      G.msg(w?"✓ "+L(["Now you can hear them clearly.","الحين تسمعه بوضوح."]):L(["You missed what they said. The volume goes up to 200%.","فاتك كلامه. الصوت يعلى لحد 200%."]),w?"ok":"no");G.after(2.2,()=>{if(++k>=TALK.length)G.done();else tap()})}}})}
};
