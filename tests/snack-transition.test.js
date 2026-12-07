import { test } from 'node:test';
import assert from 'node:assert/strict';

test('the emerging snack doors remain in place after the transition', async () => {
  class Element {
    constructor() {
      this.children=[]; this.attributes={}; this.isConnected=true;
      const classes=new Set();this.classList={add(...names){names.forEach(name=>classes.add(name))},remove(...names){names.forEach(name=>classes.delete(name))},toggle(name,on){if(on)classes.add(name);else classes.delete(name)},contains(name){return classes.has(name)}};
      this.style={setProperty(){}};
    }
    get firstElementChild(){return this.children[0]}
    setAttribute(name,value){this.attributes[name]=value}
    append(...children){for(const child of children){child.parent=this;this.children.push(child)}}
    replaceChildren(...children){this.children=[];this.append(...children)}
    remove(){this.parent.children.splice(this.parent.children.indexOf(this),1)}
    addEventListener(type,callback){this[type]=callback}
    querySelector(selector){return this.children[selector==='p'?0:1]}
    focus(){}
  }
  const selectors=['#modal','#content','#doors','#language','.close','.brand-logo','.intro h1','#snow','.snack-back','.snack-controls'];
  const elements=Object.fromEntries(selectors.map(selector=>[selector,new Element()]));
  elements['.snack-controls'].append(elements['.snack-back']);
  elements['.snack-controls'].hidden=true;
  const originals={document:globalThis.document,Audio:globalThis.Audio,matchMedia:globalThis.matchMedia,setTimeout:globalThis.setTimeout,setInterval:globalThis.setInterval};
  const timers=[];
  globalThis.document={querySelector:selector=>elements[selector],createElement:()=>new Element(),documentElement:{},body:new Element()};
  globalThis.Audio=class {canPlayType(){return ''} play(){return Promise.resolve()}};
  globalThis.matchMedia=()=>({matches:false});
  globalThis.setTimeout=(callback,delay)=>timers.push({callback,delay});
  globalThis.setInterval=()=>{};
  try {
    await import('../public/js/app.js');
    for(let i=0;i<4;i++)elements['.brand-logo'].onclick();
    elements['#doors'].children[20].children[0].click();
    timers.find(timer=>timer.delay===1250).callback();
    await Promise.resolve();
    await Promise.resolve();
    const slots=elements['#doors'].children;
    const emerging=slots.map(slot=>slot.children[1]);
    assert.equal(emerging.length,24);
    assert.equal(elements['.intro h1'].textContent,'Adventskalender');
    assert.equal(elements['.snack-controls'].hidden,true);
    assert.equal(document.body.classList.contains('snack-background'),false);
    timers.find(timer=>timer.delay===3700).callback();
    for(let i=0;i<24;i++){
      assert.equal(slots[i].children.length,1);
      assert.equal(slots[i].children[0],emerging[i]);
    }
    assert.equal(document.body.classList.contains('snack-background'),true);
    assert.equal(elements['.intro h1'].textContent,'Adventskalender');
    assert.equal(elements['.snack-controls'].hidden,true);
    timers.find(timer=>timer.delay===1500).callback();
    assert.equal(elements['.intro h1'].textContent,'Adventskalender');
    assert.equal(elements['.intro h1'].classList.contains('title-morph-out'),true);
    timers.find(timer=>timer.delay===300).callback();
    assert.equal(elements['.intro h1'].textContent,'Süße Weltreise');
    assert.equal(elements['.intro h1'].classList.contains('title-morph-in'),true);
    timers.find(timer=>timer.delay===400).callback();
    assert.equal(elements['.snack-controls'].hidden,false);
    assert.equal(elements['#doors'].inert,false);
  } finally {Object.assign(globalThis,originals)}
});
