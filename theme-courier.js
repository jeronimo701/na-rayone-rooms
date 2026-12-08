/* Original dispatch graphics. No game assets or externally hosted icons. */
(() => {
  'use strict';
  const strokes = {
    coffee:'M5 8h11v7l-2 3H7l-2-3V8Zm11 1h2a2 2 0 0 1 0 4h-2M3 21h16M8 5l1-2m3 2 1-2',
    shop:'M4 8h16l1 12H3L4 8Zm5 1V6a3 3 0 0 1 6 0v3M7 16h10m-8 2h2m2 0h4',
    pickup:'M3 8l9-4 9 4v9l-9 4-9-4V8Zm0 0 9 4 9-4m-9 4v9m-4-15 9 4v4l-3 1',
    other:'M4 8V4h4m8 0h4v4m0 8v4h-4m-8 0H4v-4m4-4h8m-4-4v8',
    gift:'M5 10h14v10H5zM3 7h18v3H3zM12 7v13m0-13C7 8 6 3 8 3c2 0 4 4 4 4s2-4 4-4c2 0 1 5-4 4Z',
    food:'M4 11h16l-2 9H6l-2-9Zm-2 0h20M6 8a6 6 0 0 1 12 0m-6-4V2',
    home:'M3 11l9-7 9 7m-3-1v10H6V10m3 10v-6h6v6m-2-3h.01',
    date:'M3 7h18v5a2 2 0 0 0 0 4v3H3v-3a2 2 0 0 0 0-4V7Zm9 1v2m0 2v2m0 2v2',
  };
  // The strokes do not all occupy the same vertical band on a 24 px canvas.
  const optical = {coffee:[.5,0],shop:[0,.5],pickup:[0,-.5],gift:[0,.6],food:[0,1],date:[0,-1]};
  const glyph = kind => '<svg class="themed-glyph courier-glyph" viewBox="0 0 24 24" width="24" height="24" aria-hidden="true" focusable="false"><path d="' + (Object.hasOwn(strokes,kind)?strokes[kind]:strokes.other) + '" transform="translate(' + (optical[kind]||[0,0]).join(' ') + ')" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="square" stroke-linejoin="round"/></svg>';
  const heart = '<svg class="heart-art courier-heart" width="14" height="14" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path fill="currentColor" d="M12 20 4 12V6h6l2 2 2-2h6v6z"/><path d="M8 12h2l1-2 2 4 1-2h2" fill="none" stroke="#38271e" stroke-width="1.3"/></svg>';
  const palette = {paper:'#c3cfca',land:'#bac9c4',park:'#9bb7a9',water:'#759da9',major:'#fff5da',road:'#e4e9e2',casing:'#91aaa4',building:'#a0b7b0',name:'#183d43',halo:'#e6efeb',wet:'#88a9a0'};
  function modifyLayer(layer) {
    const id=layer.id, src=layer['source-layer'], kind=layer.type;
    const paint=layer.paint??={};
    if(kind==='fill'&&src==='building') {
      paint['fill-outline-color']='#879f98';
      paint['fill-opacity']=['interpolate',['linear'],['zoom'],13,.55,17,.88];
    }
    if(kind==='fill'&&id==='landcover_wood') paint['fill-color']='#90ad9f';
    if(kind==='fill'&&id==='water') paint['fill-outline-color']='#668d9a';
    if(kind==='line'&&src==='transportation'&&/^((road|bridge|tunnel)_)/.test(id)&&!/rail|hatching|path/.test(id)){
      if(id.endsWith('_casing')) paint['line-color']='#97afa8';
      else if(/motorway|trunk/.test(id)) paint['line-color']='#fcdfae';
    }
    if(kind==='line'&&src==='transportation'&&/rail|path/.test(id)){
      if(id.includes('hatching')) paint['line-color']='#7e9695';
      else paint['line-color']='#829b95';
      paint['line-opacity']=.68;
    }
    if(kind==='symbol'){
      if(src==='poi'||src==='aerodrome_label'||id.includes('shield')){
        layer.layout={...layer.layout,visibility:'none'};
      }else if(layer.layout?.['text-field']){
        paint['text-color']='#224348';
        paint['text-halo-color']='#dceae3';
        paint['text-halo-width']=1.45;
        if(src==='water_name')paint['text-color']='#254b58';
      }
    }
  }
  (window.NRThemePresets??={}).courier={label:'Курьер',mapLabel:'ДИСПЕТЧЕРСКАЯ КАРТА',palette,glyph,modifyLayer,heart};
})();
