import { test } from 'node:test';
import assert from 'node:assert/strict';
import { prepareSnackSound, playSnackTransition } from '../public/js/snack-sound.js';

test('transition schedules one soft rumble and pop per door', () => {
  const previousWindow=globalThis.window;
  const starts=[],peaks=[];
  const parameter={setValueAtTime(){},exponentialRampToValueAtTime(value){if(value===.1||value===.3)peaks.push(value)}};
  globalThis.window={AudioContext:class {
    state='running'; currentTime=10; sampleRate=100; destination={};
    createBuffer(){return {getChannelData(){return new Float32Array(65)}}}
    createBufferSource(){return {connect(){},start(time){starts.push(time)},stop(){}}}
    createBiquadFilter(){return {frequency:parameter,connect(){}}}
    createOscillator(){return {frequency:parameter,connect(){},start(time){starts.push(time)},stop(){}}}
    createGain(){return {gain:parameter,connect(){}}}
  }};
  try {
    prepareSnackSound();
    playSnackTransition(24);
    assert.equal(starts.length,48);
    assert.equal(peaks.length,48);
    assert.equal(peaks.filter(value=>value===.1).length,24);
    assert.equal(peaks.filter(value=>value===.3).length,24);
    for(let i=0;i<24;i++){
      assert.ok(Math.abs(starts[2*i]-(10+i*.1))<1e-9);
      assert.ok(Math.abs(starts[2*i+1]-(10+i*.1+.65))<1e-9);
    }
  } finally {globalThis.window=previousWindow}
});

test('the downloaded pop plays its first second for each door', async () => {
  const originalWindow=globalThis.window, originalFetch=globalThis.fetch;
  const starts=[];
  const parameter={setValueAtTime(){},exponentialRampToValueAtTime(){}};
  globalThis.window={AudioContext:class {
    state='running'; currentTime=10; sampleRate=100; destination={};
    decodeAudioData(){return Promise.resolve({duration:5})}
    createBuffer(){return {getChannelData(){return new Float32Array(65)}}}
    createBufferSource(){return {connect(){},start(...args){starts.push(args)},stop(){}}}
    createBiquadFilter(){return {frequency:parameter,connect(){}}}
    createGain(){return {gain:parameter,connect(){}}}
  }};
  globalThis.fetch=async()=>({ok:true,arrayBuffer:async()=>new ArrayBuffer(1)});
  try {
    const {prepareSnackSound,playSnackTransition}=await import('../public/js/snack-sound.js?sample-test');
    await prepareSnackSound();
    playSnackTransition(24);
    assert.equal(starts.length,48);
    for(let i=0;i<24;i++)assert.deepEqual(starts[i*2+1].slice(1),[0,1]);
  } finally {globalThis.window=originalWindow;globalThis.fetch=originalFetch}
});
