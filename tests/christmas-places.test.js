import { test } from 'node:test';
import assert from 'node:assert/strict';
import { access } from 'node:fs/promises';
import { places, distanceKm, localizeMapLabels, colorMap } from '../public/js/christmas-places.js';

test('seven destinations and supplied images are in the requested order', async () => {
  assert.deepEqual(places.map(place=>place.city), ['Strasbourg','Tokyo','Rovaniemi','New York','Vatican City','Tromsø','Gubbio']);
  for(let i=1;i<=7;i++) await access(`public/assets/images/day-13/0${i}.jpg`);
});

test('distance is measured on the globe', () => {
  const place=places[0];
  assert.equal(distanceKm(place,place),0);
  assert.ok(distanceKm(place,{lat:49,lon:place.lon})>20);
  assert.ok(distanceKm({lat:0,lon:179},{lat:0,lon:-179})<225);
});

test('one guess immediately reveals the distance and map, then advances through seven places', async () => {
  const {renderChristmasPlaces}=await import('../public/js/christmas-places.js');
  const oldDocument=globalThis.document, oldWindow=globalThis.window, oldFetch=globalThis.fetch;
  class Element {
    constructor(tag){this.tag=tag;this.children=[];this.isConnected=true;this.hidden=false}
    append(...items){this.children.push(...items)}
    replaceChildren(...items){this.children=items}
    setAttribute(name,value){(this.attributes ||= {})[name]=value}
    addEventListener(){}
    showModal(){this.open=true}
    close(){this.open=false}
    insertBefore(item,before){this.children.splice(this.children.indexOf(before),0,item)}
  }
  let click;
  const lines=[], markers=[];
  const map={setView(){return this},on(type,fn){click=fn},invalidateSize(){},remove(){},fitBounds(bounds,options){this.bounds=bounds;this.options=options}};
  const gl={on(){},getStyle(){return {layers:[]}}};
  const leaflet={map:()=>map,control:{zoom:()=>({addTo(){}})},maplibreGL:()=>({addTo(){return this},getMaplibreMap(){return gl}}),divIcon:opts=>opts,marker:(location,options)=>{const m={location,options,addTo(){markers.push(this);return this},setLatLng(value){this.location=value},getLatLng(){return this.location}};return m},polyline:(points,options)=>({addTo(){lines.push({points,options})}}),latLngBounds:points=>points};
  try {
    globalThis.document={createElement:tag=>new Element(tag)};
    globalThis.window={L:leaflet};
    globalThis.fetch=()=>{throw new Error('No location lookup needed')};
    for(const language of ['en','de']) {
      const content=new Element('div'); renderChristmasPlaces(content,language);
      const root=content.children[0];
      for(let i=0;i<places.length;i++) {
        await Promise.resolve();
        const round=root.children, stage=round[2], status=round[3], guess=round[4], next=round[5];
        const [photoOpen,controls]=stage.children[1].children, [enlarge,toggle]=controls.children, viewer=round[6];
        assert.equal(photoOpen.hidden,false);
        toggle.onclick(); assert.equal(photoOpen.hidden,true); assert.equal(enlarge.hidden,true); assert.equal(toggle.attributes['aria-expanded'],'false');
        toggle.onclick(); assert.equal(photoOpen.hidden,false); assert.equal(toggle.attributes['aria-expanded'],'true');
        enlarge.onclick(); assert.equal(viewer.open,true); assert.equal(viewer.children[1].src,photoOpen.children[0].src);
        viewer.children[0].onclick(); assert.equal(viewer.open,false);
        assert.equal(guess.disabled,true);
        click({latlng:{lat:places[i].lat+0.5,lng:places[i].lon}});
        assert.equal(guess.disabled,false);
        photoOpen.onclick(); assert.equal(viewer.open,true); viewer.children[0].onclick(); assert.equal(guess.disabled,false);
        guess.onclick();
        assert.match(status.textContent,/\d+ km/);
        assert.match(status.textContent,language==='de'?/Der Ort war/:/The place was/);
        assert.equal(guess.hidden,true); assert.equal(next.hidden,false);
        assert.equal(photoOpen.hidden,true); assert.equal(toggle.attributes['aria-expanded'],'false');
        assert.equal(lines.at(-1).options.dashArray,'6 9');
        assert.equal(map.options.maxZoom,12);
        guess.onclick();
        assert.equal(lines.length,markers.length/2);
        next.onclick();
      }
      assert.match(root.children[0].children[1].textContent,language==='de'?/zu Ende/:/complete/);
      root.children[0].children[2].onclick();
      assert.match(root.children[0].children[0].textContent,language==='de'?/ORT 1/:/PLACE 1/);
    }
  } finally {globalThis.document=oldDocument;globalThis.window=oldWindow;globalThis.fetch=oldFetch}
});

test('map prefers the selected language without changing route shields', () => {
  for (const language of ['de','en']) {
    const changes=[];
    const gl={getStyle:()=>({layers:[
      {id:'place',type:'symbol',layout:{'text-field':['get','name']}},
      {id:'road',type:'symbol',layout:{'text-field':['get','ref']}},
      {id:'icon',type:'symbol',layout:{}},
      {id:'land',type:'fill'}
    ]}),setLayoutProperty:(...args)=>changes.push(args)};
    localizeMapLabels(gl,language);
    assert.deepEqual(changes,[['place','text-field',['coalesce',['get',`name:${language}`],['get',`name_${language}`],['get','name:latin'],['get','name']]]]);
  }
});


test('map palette colors water and greenery without altering labels', () => {
  const changes=[];
  const gl={getStyle:()=>({layers:[
    {id:'background',type:'background'},
    {id:'water',type:'fill','source-layer':'water'},
    {id:'river',type:'line','source-layer':'waterway'},
    {id:'landcover-wood',type:'fill','source-layer':'landcover'},
    {id:'city-labels',type:'symbol','source-layer':'place'}
  ]}),setPaintProperty:(...args)=>changes.push(args)};
  colorMap(gl);
  assert.ok(changes.some(([id,property,color])=>id==='water' && property==='fill-color' && color==='#91d5e5'));
  assert.ok(changes.some(([id,property])=>id==='landcover-wood' && property==='fill-color'));
  assert.ok(changes.every(([id])=>id!=='city-labels'));
});
