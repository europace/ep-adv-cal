import { renderWishGlobe } from './wish-globe.js?v=8';
import { snacks, shuffledDoorIndexes } from './snack-tour.js?v=14';
import { prepareSnackSound, playSnackTransition } from './snack-sound.js?v=8';
import { days, germanDays, placeholder } from './days.js?v=34';
import { renderChristmasPickle } from './christmas-pickle.js?v=4';
import { renderGiftDeck } from './gift-deck.js?v=5';
import { renderChristmasTree } from './christmas-tree.js?v=14';
import { copy } from './strings.js';
import { renderStockings } from './stockings.js';
import { renderTicTacToe } from './tictactoe.js';
import { renderMovies } from './movies.js';
import { renderFortune } from './fortune-cookie.js';
import { renderOddOneOut } from './odd-one-out.js';
import { renderGingerbread } from './gingerbread.js?v=2';
import { renderSantaJourney } from './santa-journey.js?v=6';
import { renderChristmasPlaces } from './christmas-places.js?v=7';
import { renderSantaShopping } from './santa-shopping.js?v=6';
import { renderSantaFamily } from './santa-family.js?v=3';
import { renderSantaRpg } from './santa-rpg.js?v=12';

let language='de';
let youtubeApi;
function loadYouTubeApi(){
 if(window.YT?.Player)return Promise.resolve(window.YT);
 return youtubeApi ||= new Promise((resolve,reject)=>{
  window.onYouTubeIframeAPIReady=()=>resolve(window.YT);
  const script=document.createElement('script');script.src='https://www.youtube.com/iframe_api';script.onerror=reject;document.head.append(script);
 });
}
function translatedDay(n){const original=days[n];if(!original)return null;if(language==='en')return original;const translated=germanDays[n];if(!translated)return original;const result={...original,...translated};for(const key of ['entries','rounds'])if(translated[key])result[key]=translated[key].map((item,i)=>({...original[key][i],...item}));return result;}
const dialog=document.querySelector('#modal'), content=document.querySelector('#content'), grid=document.querySelector('#doors');
function berlinDate(){const parts=new Intl.DateTimeFormat('en-GB',{timeZone:'Europe/Berlin',year:'numeric',month:'numeric',day:'numeric'}).formatToParts(new Date());return Object.fromEntries(parts.map(p=>[p.type,p.value]));}
const decorations=['⭐','🔔','🎁','❄️','🧦','🎄','🍪','🦌','🎀','⛄','🍬','🧸','🌟','🛷','🧣','🧤','🕊️','🍊','🧁','🥨','🍫','🎺','🪵','🎅'];
let allDoorsUnlocked=false;
let snackMode=false;
let snackSoundReady=Promise.resolve();
let transitioning=false;
let logoClicks=0;
const revealedDoors=new Set();
let openingDoor=false;
const doorSound=new Audio();
doorSound.src=doorSound.canPlayType('audio/ogg; codecs="vorbis"')?'assets/audio/door-open.ogg':'assets/audio/door-open.flac';
doorSound.volume=.5;
function playDoorSound(){doorSound.currentTime=0;doorSound.play().catch(()=>{})}
function renderDoors(){if(snackMode){renderSnackDoors();return}const date=berlinDate();const christmasWeekday=new Date(Date.UTC(Number(date.year),11,25)).getUTCDay();const lastAdvent=25-(christmasWeekday||7);grid.replaceChildren();for(let n=1;n<=24;n++){const unlocked=allDoorsUnlocked||(Number(date.month)===12&&n<=Number(date.day));const advent=(n<=lastAdvent&&(lastAdvent-n)%7===0)?4-(lastAdvent-n)/7:0;const b=document.createElement('button');b.className='door';b.type='button';b.setAttribute('aria-label',`${copy[language].day} ${n}, ${unlocked?copy[language].openLabel:copy[language].lockedLabel}${advent?`, ${advent}. Advent`:''}`);b.innerHTML=`<span class="door-icon${advent?' advent-icon'+(unlocked?' is-lit':''):''}" aria-hidden="true">${advent?'<span class="advent-candle"></span>'.repeat(advent):decorations[n-1]}</span><span class="number">${n}</span><small>${unlocked?copy[language].open:(language==='de'?'BALD':'SOON')}</small>`;b.addEventListener('click',()=>{if(openingDoor||transitioning)return;openingDoor=true;const reducedMotion=matchMedia('(prefers-reduced-motion: reduce)').matches;if(unlocked)playDoorSound();if(unlocked&&!reducedMotion&&days[n]?.type==='snack-tour')snackSoundReady=prepareSnackSound();if(!reducedMotion){b.classList.add('opening');if(!unlocked)b.classList.add('opening-closed');slot.classList.add('is-opening')}setTimeout(()=>{openingDoor=false;b.classList.remove('opening','opening-closed');slot.classList.remove('is-opening');if(b.isConnected){if(unlocked&&days[n]?.type==='snack-tour')startSnackTour();else if(unlocked)openDay(n);else showWaiting(n)}},reducedMotion?250:1250)});const slot=document.createElement('div');slot.className='door-slot'+(revealedDoors.has(n)?'':' awaiting');slot.append(b);grid.append(slot)}}
function showWaiting(n){
 dialog.classList.remove('hunt-dialog', 'movies-dialog', 'santa-rpg-dialog');content.replaceChildren();
 const title=document.createElement('h2');title.id='modal-title';title.textContent=language==='de'?'Noch ein bisschen Geduld!':'Just a little longer!';
 const message=document.createElement('p');message.textContent=language==='de'?'Dieses Türchen ist noch nicht bereit. Schau bald wieder vorbei – die Überraschung wartet schon auf dich!':'This door isn’t ready yet. Please check back soon – a surprise is waiting for you!';
 content.append(title,message);dialog.showModal();
}
// Content is authored by the calendar team; don't paste untrusted HTML here.
function openDay(n){const t=copy[language];dialog.classList.toggle('hunt-dialog',['hunt','christmas-pickle'].includes(days[n]?.type));dialog.classList.toggle('movies-dialog',['movies','songs'].includes(days[n]?.type));dialog.classList.toggle('santa-rpg-dialog',days[n]?.type==='santa-rpg');if(['movies','songs'].includes(days[n]?.type))dialog.querySelector('.modal-inner').scrollTop=0;const d=translatedDay(n)||{...placeholder,title:t.placeholder,text:t.placeholderText};content.replaceChildren();const title=document.createElement('h2');title.id='modal-title';title.textContent=d.title;const text=document.createElement('p');text.textContent=d.text||'';content.append(title);if(d.text)content.append(text);if(d.gif){const image=document.createElement('img');image.className='welcome-gif';image.src=d.gif;image.alt=t.gifAlt;content.append(image)}
// Each logo: [x %, y %, size px, rotation degrees, opacity 0–1]. Rotation and opacity are optional.
if(d.type==='hunt'){
 const sceneImage='assets/images/hunt-scene.jpg';
 const logoImage='assets/images/hunt-logo.svg';
 const positions=[[17,26,15],[52,30,19],[87,37,13],[28,47,21],[66,53,16],[15,64,18],[60.5,65.5,14],[79,87,22],[17,95,18,-50, 0.35],[46.7,70.7,14,-90]];
 let found=0;const status=document.createElement('p');status.className='hunt-status';status.setAttribute('role','status');const progress=document.createElement('progress');progress.className='hunt-progress';progress.max=positions.length;progress.setAttribute('aria-hidden','true');
 const scroll=document.createElement('div');scroll.className='hunt-scroll';scroll.tabIndex=0;
 const scene=document.createElement('div');scene.className='hunt-scene';const background=document.createElement('img');background.className='hunt-background';background.src=sceneImage;background.alt=t.huntAlt;scene.append(background);
 const buttons=[];function updateStatus(){status.textContent=found===positions.length?t.huntDone:t.huntCount(found,positions.length);progress.value=found}
 positions.forEach(([x,y,size,rotation=0,opacity=.85],i)=>{const button=document.createElement('button');button.type='button';button.className='hunt-target';button.style.left=x+'%';button.style.top=y+'%';button.style.setProperty('--logo-size',size+'px');button.style.setProperty('--logo-rotation',rotation+'deg');button.setAttribute('aria-label',t.huntTarget(i+1));button.setAttribute('aria-pressed','false');const logo=document.createElement('img');logo.src=logoImage;logo.alt='';logo.style.opacity=opacity;button.append(logo);button.onclick=()=>{if(button.getAttribute('aria-pressed')==='true')return;button.classList.add('found');button.setAttribute('aria-pressed','true');button.setAttribute('aria-label',t.huntFound(i+1));found++;updateStatus();if(found===positions.length&&!window.matchMedia('(prefers-reduced-motion: reduce)').matches){for(let k=0;k<140;k++){const star=document.createElement('span');star.className='hunt-confetti';star.setAttribute('aria-hidden','true');star.textContent=['✨','⭐','🌟','🎉','❄️','🎄','🎁','🥳','💫'][Math.floor(Math.random()*9)];star.style.left=(Math.random()*96)+'%';star.style.top=(Math.random()*95)+'%';star.style.setProperty('--drift',(Math.random()*160-80)+'px');star.style.setProperty('--spin',(Math.random()*720-360)+'deg');star.style.animationDelay=(Math.random()*1.2)+'s';star.style.animationDuration=(2.5+Math.random()*2)+'s';star.addEventListener('animationend',()=>star.remove());scene.append(star)}}if(!window.matchMedia('(prefers-reduced-motion: reduce)').matches){['✨','⭐','❄️','🎄','✨','🎁'].forEach((emoji,j)=>{const spark=document.createElement('span');spark.className='hunt-spark';spark.setAttribute('aria-hidden','true');spark.textContent=emoji;const angle=j*Math.PI/3;spark.style.setProperty('--x',Math.cos(angle)*48+'px');spark.style.setProperty('--y',Math.sin(angle)*48+'px');spark.addEventListener('animationend',()=>spark.remove());button.append(spark)})}};buttons.push(button);scene.append(button)});
 scroll.append(scene);const reset=document.createElement('button');reset.type='button';reset.className='hunt-reset';reset.textContent=t.huntReset;reset.onclick=()=>{found=0;scene.querySelectorAll('.hunt-confetti').forEach(star=>star.remove());buttons.forEach((button,i)=>{button.classList.remove('found');button.setAttribute('aria-pressed','false');button.setAttribute('aria-label',t.huntTarget(i+1))});updateStatus()};updateStatus();const controls=document.createElement('div');controls.className='hunt-controls';const progressGroup=document.createElement('div');progressGroup.className='hunt-progress-group';progressGroup.append(status,progress);controls.append(progressGroup,reset);content.append(controls,scroll)
}
if(d.image){const image=document.createElement('img');image.className='welcome-gif';image.src=d.image;image.alt=d.imageAlt;content.append(image)}
if(d.secondImage){const image=document.createElement('img');image.className='welcome-gif';image.src=d.secondImage;image.alt=d.secondImageAlt;content.append(image)}
if(d.link){const link=document.createElement('a');link.href=d.link;link.target='_blank';link.rel='noopener noreferrer';link.textContent=d.linkText;content.append(link)}
if(d.type==='santa-journey')renderSantaJourney(content,d.entries,language,title,text);
if(d.type==='christmas-places')renderChristmasPlaces(content,language);
if(d.type==='gift-deck')renderGiftDeck(content,language);
if(d.type==='wish-globe')renderWishGlobe(content,language,title,text);
if(d.type==='fortune')renderFortune(content,language);
if(d.type==='stockings')renderStockings(content,language);
if(d.type==='tictactoe')renderTicTacToe(content,language);
if(d.type==='movies')renderMovies(content,language);
if(d.type==='songs'){const songLanguage=language;import('./songs.js?v=12').then(({renderSongs})=>{if(dialog.open&&title.isConnected)renderSongs(content,songLanguage)}).catch(()=>{if(dialog.open&&title.isConnected){const error=document.createElement('p');error.textContent=songLanguage==='de'?'Das Spiel konnte nicht geladen werden. Bitte versuche es erneut.':'The game could not be loaded. Please try again.';content.append(error)}})}
if(d.type==='odd-one-out')renderOddOneOut(content,language);
if(d.type==='gingerbread')renderGingerbread(content,language,text);
if(d.type==='christmas-tree')renderChristmasTree(content,language);
if(d.type==='santa-family')renderSantaFamily(content,language);
if(d.type==='santa-rpg')renderSantaRpg(content,language);
if(d.type==='santa-shopping')renderSantaShopping(content,language);
if(d.type==='christmas-pickle')renderChristmasPickle(content,language);
if(d.type==='north-pole'){
 const video=document.createElement('iframe');video.className='record-video';video.title=d.title;video.src='https://www.youtube.com/embed/KIc_EKADsOI?autoplay=1&mute=1&playsinline=1&enablejsapi=1';video.allow='autoplay; encrypted-media; picture-in-picture';video.allowFullscreen=true;
 const link=document.createElement('a');link.href='https://www.youtube.com/watch?v=KIc_EKADsOI';link.target='_blank';link.rel='noopener noreferrer';link.textContent=language==='de'?'Livestream und Chat auf YouTube öffnen ↗':'Open the livestream and chat on YouTube ↗';content.append(video,link);
 loadYouTubeApi().then(YT=>{if(video.isConnected&&dialog.open){let retried=false;new YT.Player(video,{events:{onReady:event=>{event.target.setVolume(40);event.target.unMute();event.target.playVideo()},onAutoplayBlocked:event=>{if(!retried){retried=true;event.target.mute();event.target.playVideo()}}}})}}).catch(()=>{});
}
if(d.type==='record'){
 const player=document.createElement('div');player.className='record-player';player.setAttribute('role','img');player.setAttribute('aria-label',language==='de'?'Plattenspieler mit einer Weihnachtslandschaft auf der Schallplatte':'Record player with a Christmas landscape on the record');
 player.innerHTML=`<div class="record-disc"><svg viewBox="0 0 300 300" aria-hidden="true"><defs><clipPath id="record-picture"><circle cx="150" cy="150" r="94"/></clipPath></defs><circle cx="150" cy="150" r="149" fill="#171b20"/><g fill="none" stroke="#667078" opacity=".35"><circle cx="150" cy="150" r="139"/><circle cx="150" cy="150" r="129"/><circle cx="150" cy="150" r="119"/><circle cx="150" cy="150" r="109"/><circle cx="150" cy="150" r="99"/></g><g clip-path="url(#record-picture)"><path fill="#28465c" d="M50 50h200v200H50z"/><circle cx="199" cy="93" r="22" fill="#f8e7b0"/><path fill="#edf5ef" d="M50 189 Q100 155 150 188 T250 173v77H50z"/><path fill="#315f4c" d="M70 189l22-59 22 59zm106 4 27-75 27 75zm-63 5 31-88 31 88z"/><path fill="#c0544b" d="M125 180h47v35h-47z"/><path fill="#f8f0dd" d="m119 181 29-27 30 27z"/><path fill="#f6d987" d="M141 192h10v14h-10z"/><g fill="#fff"><circle cx="105" cy="99" r="2"/><circle cx="160" cy="72" r="2"/><circle cx="75" cy="133" r="2"/><circle cx="231" cy="141" r="2"/><circle cx="181" cy="145" r="2"/></g></g><circle cx="150" cy="150" r="5" fill="#e7d4a9"/></svg></div><div class="record-arm"><span></span></div><div class="record-knob"></div>`;
 const video=document.createElement('iframe');video.className='record-video';video.title=language==='de'?'Weihnachtsmusik auf YouTube':'Christmas music on YouTube';video.allow='autoplay; encrypted-media; picture-in-picture';video.allowFullscreen=true;content.append(player,video);setTimeout(()=>{if(!video.isConnected||!dialog.open)return;video.src='https://www.youtube.com/embed/d1pPreWEgjE?autoplay=1&mute=1&playsinline=1&enablejsapi=1';loadYouTubeApi().then(YT=>{if(video.isConnected&&dialog.open)new YT.Player(video,{events:{onReady:event=>{event.target.setVolume(40);event.target.unMute();event.target.playVideo()}}})}).catch(()=>{})},1000);
}
if(d.type==='facts'){
  let index=0;
  const slide=document.createElement('section');slide.className='fact-slide';slide.setAttribute('aria-live','polite');content.append(slide);
  const show=()=>{
    const fact=d.entries[index];
    const photo=document.createElement('img');photo.className='fact-photo';photo.src=fact.image;photo.alt=fact.alt;
    const heading=document.createElement('h3');heading.textContent=`${fact.icon} ${fact.name}`;
    const text=document.createElement('p');text.textContent=fact.text;
    const nav=document.createElement('div');nav.className='fact-nav';
    const previous=document.createElement('button');previous.type='button';previous.textContent='←';previous.disabled=index===0;previous.onclick=()=>{index--;show()};
    const count=document.createElement('span');count.className='fact-count';count.textContent=`${index+1} / ${d.entries.length}`;
    const next=document.createElement('button');next.type='button';next.textContent='→';next.disabled=index===d.entries.length-1;next.onclick=()=>{index++;show()};
    nav.append(previous,count,next);
    slide.replaceChildren(photo,heading,text,nav);
  };
  show();
}
if(d.type==='poll'){
 let index=0, agreesCount=0, disagreesCount=0;const area=document.createElement('div');area.className='poll';content.append(area);
 function renderPoll(){
  area.replaceChildren();
  if(index===d.rounds.length){
   const done=document.createElement('div');done.className='poll-complete';const emoji=document.createElement('div');emoji.className='poll-celebration';emoji.textContent='✨';const heading=document.createElement('h3');heading.textContent=language==='de'?'Du hast dich entschieden!':'You picked your sides!';const caption=document.createElement('p');caption.textContent=language==='de'?`Du stimmst bei ${agreesCount} von ${d.rounds.length} Fragen mit der Mehrheit überein und bei ${disagreesCount} nicht.`:`You agreed with the majority on ${agreesCount} of ${d.rounds.length} questions and disagreed on ${disagreesCount}.`;const credit=document.createElement('p');credit.className='poll-credit';credit.append(document.createTextNode(language==='de'?'Fragen und Abstimmungsergebnisse von ':'Questions and voting results from '));const link=document.createElement('a');link.href='https://neal.fun/lets-settle-this/';link.target='_blank';link.rel='noopener noreferrer';link.textContent='neal.fun ↗';credit.append(link);const restart=document.createElement('button');restart.type='button';restart.className='poll-next';restart.textContent=t.again;restart.onclick=()=>{index=0;agreesCount=0;disagreesCount=0;renderPoll()};done.append(emoji,heading,caption,credit,restart);area.append(done);return;
  }
  const round=d.rounds[index];const header=document.createElement('div');header.className='poll-header';const label=document.createElement('span');label.textContent=t.round(index+1,d.rounds.length);const count=document.createElement('span');count.textContent=`${index+1} / ${d.rounds.length}`;header.append(label,count);const track=document.createElement('div');track.className='poll-progress';track.setAttribute('aria-hidden','true');const fill=document.createElement('span');fill.style.width=`${(index+1)/d.rounds.length*100}%`;track.append(fill);const question=document.createElement('p');question.className='poll-question';question.textContent=round.question;area.append(header,track,question);
  if(round.image){const image=document.createElement('img');image.className='poll-image';image.src=round.image;image.alt=round.alt;area.append(image)}
  const options=document.createElement('div');options.className='poll-options';const verdict=document.createElement('p');verdict.className='poll-verdict';verdict.hidden=true;const results=document.createElement('p');results.className='poll-votes';results.hidden=true;results.setAttribute('role','status');const next=document.createElement('button');next.type='button';next.className='poll-next';next.hidden=true;next.textContent=index<d.rounds.length-1?t.nextRound:(language==='de'?'Ergebnis ansehen →':'See the finish →');next.onclick=()=>{index++;renderPoll()};
  round.choices.forEach((choice,i)=>{const button=document.createElement('button');button.type='button';button.className='poll-option';const fill=document.createElement('span');fill.className='poll-option-fill';fill.setAttribute('aria-hidden','true');const label=document.createElement('span');label.className='poll-option-label';label.textContent=choice;const percent=document.createElement('strong');percent.className='poll-option-percent';percent.hidden=true;button.append(fill,label,percent);button.onclick=()=>{
   options.querySelectorAll('button').forEach((option,j)=>{option.disabled=true;option.classList.toggle('selected',i===j);if(round.percentages){const value=round.percentages[j];option.querySelector('.poll-option-fill').style.setProperty('--result',value+'%');const result=option.querySelector('.poll-option-percent');result.textContent=value+'%';result.hidden=false;option.classList.add('revealed');option.setAttribute('aria-label',`${round.choices[j]}, ${value}%${i===j?(language==='de'?', deine Wahl':', your choice'):''}`)}});
   if(round.percentages){const summary=round.choices.map((answer,j)=>`${answer}: ${round.percentages[j]}%`).join(', ');results.textContent=`${new Intl.NumberFormat(language==='de'?'de-DE':'en-US').format(round.votes)} ${language==='de'?'Stimmen':'votes'}`;const tied=round.percentages.every(value=>value===round.percentages[0]);const agrees=round.percentages[i]===Math.max(...round.percentages);if(!tied){if(agrees)agreesCount++;else disagreesCount++}const prefix=agrees?(language==='de'?'Die Mehrheit stimmt zu:':'The majority agrees:'):(language==='de'?'Die Mehrheit stimmt nicht zu:':'The majority disagrees:');verdict.textContent=tied?(language==='de'?'Unentschieden!':'It’s a tie!'):`${prefix} ${round.verdict}`;verdict.hidden=false;results.setAttribute('aria-label',`${verdict.textContent} ${summary}. ${results.textContent}`)}else{results.textContent=language==='de'?'Für diese Frage liegen die Abstimmungsergebnisse noch nicht vor.':'Voting results for this question are not available yet.'}
   results.hidden=false;next.hidden=false;
  };options.append(button)});area.append(options,verdict,results,next)
 }renderPoll()
}
if(d.type==='quiz'||d.type==='guess'){let index=0;const area=document.createElement('div');content.append(area);function renderRound(){area.replaceChildren();const round=d.rounds[index];const label=document.createElement('div');label.className='round-label';label.textContent=t.round(index+1,d.rounds.length);area.append(label);
if(d.type==='quiz'){const question=document.createElement('p');question.textContent=round.question;area.append(question);const options=document.createElement('div');options.className='options';const feedback=document.createElement('div');feedback.className='feedback';feedback.hidden=true;feedback.setAttribute('role','status');round.choices.forEach((choice,i)=>{const button=document.createElement('button');button.className='option';button.type='button';button.textContent=choice;button.onclick=()=>{feedback.textContent=(i===round.correct?t.right:t.wrong)+round.explanation;feedback.hidden=false;next.hidden=false};options.append(button)});area.append(options,feedback)}
else{const picture=document.createElement('div');picture.className='illustration';if(round.image){const img=document.createElement('img');img.src=round.image;img.alt=round.alt||t.clueAlt;img.style.cssText='max-width:100%;max-height:240px;border-radius:8px';picture.append(img)}else picture.textContent=round.clue;const hint=document.createElement('details');const summary=document.createElement('summary');summary.textContent=t.needHint;const hintText=document.createElement('p');hintText.textContent=round.hint;hint.append(summary,hintText);const answer=document.createElement('details');const answerSummary=document.createElement('summary');answerSummary.textContent=t.reveal;const answerText=document.createElement('p');answerText.textContent=round.answer;answer.append(answerSummary,answerText);answer.addEventListener('toggle',()=>{if(answer.open)next.hidden=false});area.append(picture,hint,answer)}
const next=document.createElement('button');next.type='button';next.className='next-round';next.hidden=true;next.textContent=index<d.rounds.length-1?t.nextRound:t.again;next.onclick=()=>{index=(index+1)%d.rounds.length;renderRound()};area.append(next)}renderRound()}
if(d.type==='recipes'){d.entries.forEach(recipe=>{const card=document.createElement('details');card.className='recipe';const heading=document.createElement('summary');heading.textContent=recipe.name+' · '+recipe.by;card.append(heading);for(const [label,items,tag] of [[t.ingredients,recipe.ingredients,'ul'],[t.method,recipe.steps,'ol']]){const title=document.createElement('strong');title.textContent=label;const list=document.createElement(tag);items.forEach(item=>{const li=document.createElement('li');li.textContent=item;list.append(li)});card.append(title,list)}content.append(card)})}
if(!days[n]){const note=document.createElement('p');note.className='note';note.textContent=t.example;content.append(note)}dialog.showModal()}
function renderLanguage(){const t=copy[language];document.documentElement.lang=language;document.title=language==='de'?'Der kleine Winterkalender':'The Little Winter Calendar';document.querySelector('.intro h1').textContent=snackMode?(language==='de'?'Süße Weltreise':'A sweet world tour'):(language==='de'?'Adventskalender':'Advent calendar');grid.setAttribute('aria-label',snackMode?(language==='de'?'Süßigkeiten aus aller Welt':'Sweets from around the world'):t.calendarLabel);if(snackMode)updateSnackControls();document.querySelector('.close').setAttribute('aria-label',t.close);const button=document.querySelector('#language');button.textContent=language==='de'?'Deutsch · DE':'English · EN';button.setAttribute('aria-label',t.switchLabel);renderDoors()}
function updateSnackControls(){document.querySelector('.snack-back').textContent=language==='de'?'← Zurück zum Adventskalender':'← Back to the advent calendar'}
function createSnackDoor(snack){const [flag,de,en]=snack;const country=language==='de'?de:en;const button=document.createElement('button');button.type='button';button.className='door snack-door';button.setAttribute('aria-label',country);button.innerHTML=`<span class="snack-icing" aria-hidden="true">✦ • ✦</span><span class="snack-flag" aria-hidden="true">${flag}</span><span class="snack-country">${country}</span>`;button.onclick=()=>showSnack(snack);return button}
function morphTitle(change,done){const title=document.querySelector('.intro h1');if(matchMedia('(prefers-reduced-motion: reduce)').matches){change();done();return}title.classList.add('title-morph-out');setTimeout(()=>{change();title.classList.remove('title-morph-out');title.classList.add('title-morph-in');setTimeout(()=>{title.classList.remove('title-morph-in');done()},400)},300)}
async function startSnackTour(){
 if(transitioning)return;transitioning=true;
 const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
 if(!reduced)await Promise.race([snackSoundReady,new Promise(resolve=>setTimeout(resolve,1000))]);
 snackMode=true;document.body.classList.add('snack-mode');
 grid.inert=true;document.querySelector('#language').disabled=true;
 const revealTour=()=>morphTitle(()=>{document.querySelector('.intro h1').textContent=language==='de'?'Süße Weltreise':'A sweet world tour';grid.setAttribute('aria-label',language==='de'?'Süßigkeiten aus aller Welt':'Sweets from around the world');updateSnackControls();document.querySelector('.snack-controls').hidden=false},()=>{grid.inert=false;document.querySelector('#language').disabled=false;transitioning=false;grid.children[0]?.children[0]?.focus()});
 const changeBackground=()=>{document.body.classList.add('snack-background');if(reduced)revealTour();else setTimeout(revealTour,1500)};
 if(reduced){renderSnackDoors();changeBackground();return}
 const slots=Array.from(grid.children);playSnackTransition(slots.length);shuffledDoorIndexes(slots.length).forEach((index,step)=>{const slot=slots[index];slot.classList.remove('awaiting');slot.classList.add('snack-swap');slot.style.setProperty('--delay',`${step*100}ms`);slot.append(createSnackDoor(snacks[index]))});
 setTimeout(()=>{for(const slot of slots){slot.firstElementChild.remove();slot.classList.remove('snack-swap');slot.classList.add('snack-slot')}changeBackground()},(slots.length-1)*100+1400);
}
function renderSnackDoors(){grid.replaceChildren();snacks.forEach(snack=>{const slot=document.createElement('div');slot.className='door-slot snack-slot';slot.append(createSnackDoor(snack));grid.append(slot)})}
function showSnack([flag,de,en,name,icon,descriptionDe,descriptionEn,photo,nameEn]){dialog.classList.remove('hunt-dialog','movies-dialog','santa-rpg-dialog');content.replaceChildren();const title=document.createElement('h2');title.id='modal-title';title.textContent=`${flag} ${language==='de'?de:en}`;const card=document.createElement('section');card.className='snack-treat';const sweetName=language==='en'&&nameEn?nameEn:name;if(photo){const image=document.createElement('img');image.src=photo;image.alt=sweetName;card.append(image)}const heading=document.createElement('h3');heading.textContent=sweetName;const description=document.createElement('p');description.textContent=language==='de'?descriptionDe:descriptionEn;card.append(heading,description);content.append(title,card);dialog.showModal()}
document.querySelector('.snack-back').onclick=()=>{if(transitioning)return;transitioning=true;grid.inert=true;document.querySelector('#language').disabled=true;document.body.classList.remove('snack-mode','snack-background');document.querySelector('.snack-controls').hidden=true;morphTitle(()=>{snackMode=false;renderLanguage()},()=>{grid.inert=false;document.querySelector('#language').disabled=false;transitioning=false;grid.children[20]?.children[0]?.focus()})};
document.querySelector('#language').onclick=()=>{language=language==='de'?'en':'de';renderLanguage()};
document.querySelector('.brand-logo').onclick=()=>{if(transitioning)return;if(++logoClicks===4){allDoorsUnlocked=true;if(!snackMode)renderDoors()}};
document.querySelector('.close').onclick=()=>dialog.close();dialog.addEventListener('click',e=>{if(e.target===dialog)dialog.close()});dialog.addEventListener('close',()=>content.replaceChildren());
const snow=document.querySelector('#snow');for(let i=0;i<24;i++){const f=document.createElement('span');f.className='flake';f.textContent=i%3?'·':'✻';f.style.left=`${(i*37)%100}%`;f.style.animationDuration=`${10+i%8}s`;f.style.animationDelay=`-${i%13}s`;f.style.fontSize=`${10+i%9}px`;snow.append(f)}renderLanguage();setTimeout(()=>{
 grid.hidden=false;
 const order=Array.from({length:24},(_,i)=>i+1);
 for(let i=order.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[order[i],order[j]]=[order[j],order[i]]}
 order.forEach((n,i)=>setTimeout(()=>{revealedDoors.add(n);grid.children[n-1]?.classList.remove('awaiting')},i*100+Math.random()*60));
},250);

let renderedDate=berlinDate();
setInterval(()=>{const date=berlinDate();if(date.year!==renderedDate.year||date.month!==renderedDate.month||date.day!==renderedDate.day){renderedDate=date;if(!transitioning)renderDoors()}},60000);
