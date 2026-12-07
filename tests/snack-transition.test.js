import { test } from 'node:test';
import assert from 'node:assert/strict';

test('the emerging snack doors remain in place after the transition', async () => {
  class Element {
    constructor() {
      this.children=[]; this.attributes={}; this.isConnected=true;
      this.classList={add(){},remove(){},toggle(){}};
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
  elements['.snack-controls'].append(new Element(),elements['.snack-back']);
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
    const slots=elements['#doors'].children;
    const emerging=slots.map(slot=>slot.children[1]);
    assert.equal(emerging.length,24);
    timers.find(timer=>timer.delay===3700).callback();
    for(let i=0;i<24;i++){
      assert.equal(slots[i].children.length,1);
      assert.equal(slots[i].children[0],emerging[i]);
    }
    assert.equal(elements['#doors'].inert,false);
  } finally {Object.assign(globalThis,originals)}
});
