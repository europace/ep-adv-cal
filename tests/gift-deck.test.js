import test from 'node:test';
import assert from 'node:assert/strict';
import { gifts, renderGiftDeck } from '../public/js/gift-deck.js';

test('gift deck moves forward and backward, including from the end', () => {
  const originalDocument=globalThis.document, originalWindow=globalThis.window;
  class Element {
    constructor() { this.children=[]; this.classList={add:(...names)=>{this.className+=' '+names.join(' ')}}; }
    append(...children) { this.children.push(...children); }
    replaceChildren() { this.children=[]; }
    setAttribute() {}
    addEventListener(type, callback) { this[type]=callback; }
    contains() { return false; }
    querySelector() { return null; }
    focus() {}
  }
  try {
    globalThis.document={createElement:()=>new Element()};
    for(const reduced of [false,true]) for(const language of ['en','de']) {
      globalThis.window={matchMedia:()=>({matches:reduced})};
      const content=new Element(); renderGiftDeck(content,language);
      const [stack,nav]=content.children[0].children;
      const [previous,status,next]=nav.children;
      const move=button=>{
        button.onclick();
        if(!reduced){
          const animated=stack.children.at(-1);
          assert.equal(animated.children[0].className.includes('gift-face-front'),true);
          assert.equal(animated.children[1].className,'gift-face-back');
          assert.equal(animated.children[1].children.length,0);
          animated.animationend();
        }
      };
      assert.equal(status.textContent,'1 / 15'); assert.equal(previous.disabled,true);
      move(next); assert.equal(status.textContent,'2 / 15');
      move(previous); assert.equal(status.textContent,'1 / 15');
      for(let i=0;i<gifts.length;i++)move(next);
      assert.equal(status.textContent,'✓'); assert.equal(next.disabled,true);
      move(previous); assert.equal(status.textContent,'15 / 15');
      assert.equal(stack.children.at(-1).children[1].textContent,gifts.at(-1)[language][0]);
    }
  } finally { globalThis.document=originalDocument; globalThis.window=originalWindow; }
});
