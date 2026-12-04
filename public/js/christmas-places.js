export const places = [
  {city:'Strasbourg', country:'France', lat:48.58167, lon:7.75083, place:'Strasbourg Cathedral', de:['Straßburger Münster','Straßburg','Frankreich']},
  {city:'Tokyo', country:'Japan', lat:35.63975, lon:139.59964, place:'KFC Seijo', de:['KFC Seijo','Tokio','Japan']},
  {city:'Rovaniemi', country:'Finland', lat:66.54333, lon:25.84750, place:'Santa Claus Village', de:['Weihnachtsmanndorf','Rovaniemi','Finnland']},
  {city:'New York', country:'USA', lat:40.75861, lon:-73.97917, place:'Rockefeller Center', de:['Rockefeller Center','New York','USA']},
  {city:'Vatican City', country:'Vatican City', lat:41.90220, lon:12.45720, place:'St. Peter’s Square', de:['Petersplatz','Vatikanstadt','Vatikanstadt']},
  {city:'Tromsø', country:'Norway', lat:69.64803, lon:18.98750, place:'Arctic Cathedral', de:['Eismeerkathedrale','Tromsø','Norwegen']},
  {city:'Gubbio', country:'Italy', lat:43.35611, lon:12.57889, place:'Mount Ingino Christmas Tree', de:['Weihnachtsbaum am Monte Ingino','Gubbio','Italien']}
];

export function distanceKm(a, b) {
  const rad = Math.PI / 180;
  const dlat = (b.lat-a.lat)*rad, dlon = (b.lon-a.lon)*rad;
  const h = Math.sin(dlat/2)**2 + Math.cos(a.lat*rad)*Math.cos(b.lat*rad)*Math.sin(dlon/2)**2;
  return 12742 * Math.asin(Math.sqrt(Math.min(1,h)));
}

let leafletPromise;
function loadLeaflet() {
  if (window.L?.maplibreGL) return Promise.resolve(window.L);
  if (leafletPromise) return leafletPromise;
  const css = ['https://unpkg.com/leaflet@1.9.4/dist/leaflet.css','https://unpkg.com/maplibre-gl@4.7.1/dist/maplibre-gl.css'].map(href=>{const link=document.createElement('link');link.rel='stylesheet';link.href=href;document.head.append(link);return link});
  const scripts=[];
  function script(src) {return new Promise((resolve,reject)=>{const el=document.createElement('script');scripts.push(el);el.src=src;el.onload=resolve;el.onerror=reject;document.head.append(el)})}
  leafletPromise = (async()=>{
    if(!window.L)await script('https://unpkg.com/leaflet@1.9.4/dist/leaflet.js');
    if(!window.maplibregl)await script('https://unpkg.com/maplibre-gl@4.7.1/dist/maplibre-gl.js');
    await script('https://unpkg.com/@maplibre/maplibre-gl-leaflet@0.0.22/leaflet-maplibre-gl.js');
    if(!window.L?.maplibreGL)throw new Error('Map unavailable');
    return window.L;
  })().catch(error=>{scripts.forEach(el=>el.remove());css.forEach(el=>el.remove());leafletPromise=null;throw error});
  return leafletPromise;
}

export function localizeMapLabels(map, language) {
  const localized = ['coalesce',['get',`name:${language}`],['get',`name_${language}`],['get','name:latin'],['get','name']];
  for (const layer of map.getStyle().layers) {
    const field=layer.layout?.['text-field'];
    // Preserve route numbers and icon-only layers; OSM names may lack translations.
    if (layer.type==='symbol' && field && /\bname(?:[:_]|\b)/.test(JSON.stringify(field))) map.setLayoutProperty(layer.id,'text-field',localized);
  }
}

export function colorMap(map) {
  for (const layer of map.getStyle().layers) {
    if (layer.type==='background') map.setPaintProperty(layer.id,'background-color',['interpolate',['linear'],['zoom'],2,'#c8eddf',12,'#f3f1e9']);
    if (layer.type==='fill' && layer['source-layer']==='water') map.setPaintProperty(layer.id,'fill-color','#91d5e5');
    if (layer.type==='line' && layer['source-layer']==='waterway') map.setPaintProperty(layer.id,'line-color','#91d5e5');
    if (layer.type==='fill' && ['landcover-wood','landcover-grass','landcover-grass-park','park'].includes(layer.id)) {
      map.setPaintProperty(layer.id,'fill-color','#9fdbb9');
      map.setPaintProperty(layer.id,'fill-opacity',layer.id==='landcover-wood'?0.65:0.8);
    }
  }
}

const words = {
  en:{round:(n)=>`PLACE ${n} OF 7`, hint:'Drag to explore, zoom in, then click or tap to place your pin.', select:'Choose a spot on the map first.', button:'Make my guess', away:(n)=>`Your guess was ${n} km away.`, next:'Next place →', finish:'Finish →', answer:'The place was', done:'Your Christmas journey is complete!', replay:'Play again', mapError:'The map could not be loaded. Please check your connection and reopen this door.', alt:'Mystery Christmas destination', hidePhoto:'Hide photo', showPhoto:'Show photo', enlargePhoto:'Enlarge photo', backToMap:'Back to map', selected:'Your pin is on the map.', map:'Interactive map. Use the arrow keys to move, plus and minus to zoom, and Enter to place a pin in the centre.', yourPin:'Your guess', destination:'Destination'},
  de:{round:(n)=>`ORT ${n} VON 7`, hint:'Karte verschieben, hineinzoomen und per Klick oder Tipp eine Markierung setzen.', select:'Wähle zuerst einen Punkt auf der Karte.', button:'Tipp abgeben', away:(n)=>`Dein Tipp war ${n} km entfernt.`, next:'Nächster Ort →', finish:'Abschließen →', answer:'Der Ort war', done:'Deine Weihnachtsreise ist zu Ende!', replay:'Nochmal spielen', mapError:'Die Karte konnte nicht geladen werden. Bitte prüfe deine Verbindung und öffne das Türchen erneut.', alt:'Geheimnisvolles Weihnachtsreiseziel', hidePhoto:'Foto ausblenden', showPhoto:'Foto anzeigen', enlargePhoto:'Foto vergrößern', backToMap:'Zurück zur Karte', selected:'Deine Markierung ist auf der Karte.', map:'Interaktive Karte. Mit den Pfeiltasten bewegen, mit Plus und Minus zoomen und mit Enter eine Markierung in der Mitte setzen.', yourPin:'Dein Tipp', destination:'Gesuchter Ort'}
};

export function renderChristmasPlaces(content, language) {
  const t=words[language], root=document.createElement('section'); root.className='places-game'; content.append(root);
  let index=0, map, marker, point, finished=false;
  function make(tag, className, text) {const el=document.createElement(tag); if(className)el.className=className; if(text)el.textContent=text; return el}
  function round() {
    if(map){map.remove(); map=null} point=null; marker=null; finished=false; root.replaceChildren();
    const header=make('div','places-header'); const counter=make('strong','',t.round(index+1)); header.append(counter);
    const photo=make('img','places-photo'); photo.src=`assets/images/day-13/0${index+1}.jpg`; photo.alt=t.alt;
    const viewer=make('dialog','places-image-viewer'); viewer.setAttribute('aria-label',t.alt);
    const largePhoto=make('img','places-image-large'); largePhoto.src=photo.src; largePhoto.alt=t.alt;
    const back=make('button','places-image-back',`← ${t.backToMap}`); back.type='button'; back.onclick=()=>viewer.close();
    viewer.append(back,largePhoto);
    const photoOpen=make('button','places-photo-open'); photoOpen.type='button'; photoOpen.setAttribute('aria-label',t.enlargePhoto); photoOpen.append(photo); photoOpen.onclick=()=>viewer.showModal();
    const enlarge=make('button','places-photo-toggle',`⛶ ${t.enlargePhoto}`); enlarge.type='button'; enlarge.onclick=()=>viewer.showModal();
    const photoToggle=make('button','places-photo-toggle',t.hidePhoto); photoToggle.type='button'; photoToggle.setAttribute('aria-expanded','true');
    function setPhotoVisible(visible){photoOpen.hidden=!visible; enlarge.hidden=!visible; photoToggle.textContent=visible?t.hidePhoto:t.showPhoto; photoToggle.setAttribute('aria-expanded',String(visible))}
    photoToggle.onclick=()=>setPhotoVisible(photoOpen.hidden);
    const controls=make('div','places-photo-controls'); controls.append(enlarge,photoToggle);
    const photoCard=make('div','places-photo-card'); photoCard.append(photoOpen,controls);
    const hint=make('p','places-hint',t.hint); const mapEl=make('div','places-map'); mapEl.tabIndex=0; mapEl.setAttribute('role','application'); mapEl.setAttribute('aria-label',t.map);
    const status=make('p','places-status',t.select); status.setAttribute('role','status');
    const guess=make('button','places-button',t.button); guess.type='button'; guess.disabled=true;
    const next=make('button','places-button places-next',index===places.length-1?t.finish:t.next); next.type='button'; next.hidden=true;
    const stage=make('div','places-stage'); stage.append(mapEl,photoCard);
    root.append(header,hint,stage,status,guess,next,viewer);
    function icon(kind, symbol) {return window.L.divIcon({className:'places-marker-icon',html:`<span class="places-pin places-pin-${kind}" aria-hidden="true"><span>${symbol}</span></span>`,iconSize:[36,46],iconAnchor:[18,45]})}
    function setPin(latlng) {if(finished)return; point={lat:latlng.lat,lon:((latlng.lng+180)%360+360)%360-180}; if(marker)marker.setLatLng(latlng); else marker=window.L.marker(latlng,{icon:icon('guess','★'),title:t.yourPin,keyboard:false}).addTo(map); guess.disabled=false; status.className='places-status'; status.textContent=t.selected}
    function reveal() {
      const target=places[index];
      // Keep the line on the short side of the antimeridian, even on a repeated world copy.
      const guessLng=marker.getLatLng().lng;
      const targetLng=target.lon+360*Math.round((guessLng-target.lon)/360);
      const from=[point.lat,guessLng], to=[target.lat,targetLng];
      window.L.marker(to,{icon:icon('answer','✦'),title:t.destination,keyboard:false}).addTo(map);
      window.L.polyline([from,to],{color:'#514996',weight:3,dashArray:'6 9',opacity:.85,interactive:false}).addTo(map);
      map.fitBounds(window.L.latLngBounds([from,to]),{padding:[45,45],maxZoom:12});
      const legend=make('div','places-legend'); legend.append(make('span','places-legend-guess',`★ ${t.yourPin}`),make('span','places-legend-answer',`✦ ${t.destination}`)); root.insertBefore(legend,guess);
    }
    mapEl.addEventListener('keydown',event=>{if(event.key==='Enter'&&map){event.preventDefault();setPin(map.getCenter())}});
    guess.onclick=()=>{
      if(!point||finished)return;
      finished=true;
      const target=places[index], distance=distanceKm(target,point);
      const km=distance<1?distance.toFixed(1):Math.round(distance).toLocaleString(language);
      const name=language==='de'?target.de.join(', '):[target.place,target.city,target.country].join(', ');
      status.className='places-status places-result';
      status.textContent=`${t.away(km)} ${t.answer}: ${name}.`;
      setPhotoVisible(false);
      next.hidden=false; guess.hidden=true; reveal();
    };
    next.onclick=()=>{if(index<places.length-1){index++;round()}else{if(map){map.remove();map=null}root.replaceChildren(); const done=make('div','places-complete'); done.append(make('div','places-globe','🌍'),make('h3','',t.done)); const replay=make('button','places-button',t.replay);replay.type='button';replay.onclick=()=>{index=0;round()};done.append(replay);root.append(done)}};
    loadLeaflet().then(L=>{
      if(!mapEl.isConnected)return;
      map=L.map(mapEl,{worldCopyJump:true,minZoom:1,maxZoom:19,zoomControl:false}).setView([30,10],2);
      L.control.zoom({position:'topright'}).addTo(map);
      const vector=L.maplibreGL({style:'https://tiles.openfreemap.org/styles/bright',attribution:'<a href="https://openfreemap.org/">OpenFreeMap</a> · <a href="https://openmaptiles.org/">OpenMapTiles</a> · &copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'}).addTo(map);
      const gl=vector.getMaplibreMap();
      gl.on('style.load',()=>{colorMap(gl);localizeMapLabels(gl,language)});
      gl.on('error',event=>{if(!gl.getStyle()?.layers?.length && mapEl.isConnected)status.textContent=t.mapError});
      map.on('click',event=>setPin(event.latlng)); setTimeout(()=>map?.invalidateSize(),0);
    }).catch(()=>{if(mapEl.isConnected)status.textContent=t.mapError});
  }
  round();
}
