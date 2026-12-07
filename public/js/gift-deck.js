export const gifts = [
  {icon:'🕰️', en:['Time together','Spend an afternoon together, with nowhere else to be.'], de:['Gemeinsame Zeit','Verbringt einen Nachmittag zusammen, ohne irgendwo anders sein zu müssen.']},
  {icon:'🗺️', en:['A shared adventure','Plan a walk, a picnic or a visit somewhere they love.'], de:['Ein gemeinsames Abenteuer','Plane einen Spaziergang, ein Picknick oder einen Ausflug an einen Lieblingsort.']},
  {icon:'🎵', en:['A personal playlist','Choose songs that tell the story of your friendship.'], de:['Eine persönliche Playlist','Suche Lieder aus, die eure Freundschaft erzählen.']},
  {icon:'☁️', en:['A day off','Take over a chore and give someone room to breathe.'], de:['Eine kleine Auszeit','Übernimm eine Aufgabe und schenke jemandem Zeit zum Durchatmen.']},
  {icon:'🧹', en:['A helping hand','Help with a task that has been weighing on someone.'], de:['Eine helfende Hand','Hilf bei einer Aufgabe, die jemandem schon lange auf der Seele liegt.']},
  {icon:'🥣', en:['A family recipe','Share a treasured recipe in your own handwriting.'], de:['Ein Familienrezept','Schreibe ein geliebtes Rezept mit deiner eigenen Handschrift auf.']},
  {icon:'💌', en:['A heartfelt letter','Write down a memory and what the person means to you.'], de:['Ein Brief von Herzen','Schreibe eine gemeinsame Erinnerung auf und was der Mensch dir bedeutet.']},
  {icon:'🎟️', en:['A promise of care','Make a little coupon for a massage, a meal or a helping hand.'], de:['Ein Versprechen','Verschenke einen Gutschein für eine Massage, ein Essen oder deine Hilfe.']},
  {icon:'✂️', en:['Something made by you','Create a drawing, poem or small craft just for them.'], de:['Etwas Selbstgemachtes','Gestalte ein Bild, ein Gedicht oder eine Kleinigkeit nur für diesen Menschen.']},
  {icon:'🍃', en:['The feeling of being known','Notice the little things that delight them—even an unusually big leaf.'], de:['Das Gefühl, gesehen zu werden','Achte auf die kleinen Dinge, die Freude machen – sogar ein besonders großes Blatt.']},
  {icon:'🪡', en:['A mended memory','Repair something they treasure and give it a new life.'], de:['Eine reparierte Erinnerung','Repariere etwas, das ihnen viel bedeutet, und schenke ihm neues Leben.']},
  {icon:'🕯️', en:['A peaceful day','Handle the little things so someone can truly relax.'], de:['Ein ruhiger Tag','Kümmere dich um die kleinen Dinge, damit jemand wirklich entspannen kann.']},
  {icon:'🌱', en:['An interest shared','Make time regularly for something they love doing.'], de:['Ein geteiltes Interesse','Nimm dir regelmäßig Zeit für etwas, das dieser Mensch gerne tut.']},
  {icon:'🎉', en:['A celebration planned for them','Arrange a day they can enjoy without organizing a thing.'], de:['Ein Fest nur für sie','Organisiere einen Tag, den sie genießen können, ohne selbst planen zu müssen.']},
  {icon:'🎶', en:['A song from the heart','Sing together or share a song that says what words cannot.'], de:['Ein Lied von Herzen','Singt zusammen oder teile ein Lied, das mehr sagt als Worte.']}
];

export function renderGiftDeck(content, language) {
  const de=language==='de', root=document.createElement('section');
  root.className='gift-deck';
  const stack=document.createElement('div'); stack.className='gift-stack';
  const status=document.createElement('p'); status.className='gift-count'; status.setAttribute('aria-live','polite');
  const nav=document.createElement('div'); nav.className='gift-nav';
  const previous=document.createElement('button'); previous.type='button'; previous.textContent=de?'← Zurück':'← Previous';
  const next=document.createElement('button'); next.type='button'; next.textContent=de?'Weiter →':'Next →';
  nav.append(previous,status,next); root.append(stack,nav); content.append(root);
  let index=0, moving=false;
  function makeCard(number) {
    const gift=gifts[number], card=document.createElement('button'); card.type='button'; card.className='gift-deck-card';
    const icon=document.createElement('span'); icon.className='gift-icon'; icon.textContent=gift.icon; icon.setAttribute('aria-hidden','true');
    const title=document.createElement('strong'); title.textContent=gift[language][0];
    const description=document.createElement('span'); description.className='gift-description'; description.textContent=gift[language][1];
    card.append(icon,title,description); card.onclick=()=>move(1); return card;
  }
  function show() {
    stack.replaceChildren();
    previous.disabled=moving||index===0; next.disabled=moving||index===gifts.length;
    status.textContent=index===gifts.length?'✓':`${index+1} / ${gifts.length}`;
    if(index===gifts.length) {
      const end=document.createElement('div'); end.className='gift-end';
      const message=document.createElement('strong'); message.textContent=de?'Die schönsten Geschenke kommen von Herzen.':'The best gifts come from the heart.';
      const question=document.createElement('p'); question.textContent=de?'Welches Geschenk würdest du wählen?':'Which gift would you choose?';
      const reset=document.createElement('button'); reset.type='button'; reset.textContent=de?'Noch einmal ansehen':'Explore again'; reset.onclick=()=>{if(!moving){index=0;show()}};
      end.append(message,question,reset); stack.append(end); return;
    }
    for(let layer=Math.min(4,gifts.length-index-1);layer>0;layer--) {
      const back=document.createElement('div'); back.className=`gift-layer gift-layer-${layer}`; back.setAttribute('aria-hidden','true'); stack.append(back);
    }
    stack.append(makeCard(index));
  }
  function move(direction) {
    if(moving||index+direction<0||index+direction>gifts.length)return;
    const restoreFocus=stack.contains(document.activeElement)||document.activeElement===previous||document.activeElement===next;
    const oldIndex=index; moving=true; index+=direction;
    const finish=()=>{moving=false;show();if(restoreFocus)(direction===-1?previous:next).disabled?stack.querySelector('button')?.focus():(direction===-1?previous:next).focus()};
    if(window.matchMedia('(prefers-reduced-motion: reduce)').matches){finish();return}
    if(direction===-1)index=oldIndex;
    show();
    if(direction===-1)index=oldIndex-1;
    const animated=document.createElement('div'); animated.className=`gift-moving ${direction===1?'gift-forward':'gift-backward'}`;
    const front=makeCard(direction===1?oldIndex:index); front.classList.add('gift-face-front'); front.tabIndex=-1; front.onclick=null;
    const back=document.createElement('div'); back.className='gift-face-back';
    animated.setAttribute('aria-hidden','true'); animated.append(front,back);
    stack.append(animated);
    animated.addEventListener('animationend',finish,{once:true});
  }
  previous.onclick=()=>move(-1); next.onclick=()=>move(1);
  show();
}
