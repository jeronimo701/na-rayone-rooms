/* Mini Metro-inspired station cartography. Original symbols; no game assets. */
(() => {
 "use strict";
 const palette={paper:"#f7f8f6",land:"#f3f5f2",park:"#e0eee2",water:"#bfdfe9",major:"#c3cdd5",road:"#adbfc8",casing:"#bdcbd3",building:"#a7b8bf",name:"#34475a",halo:"#f7f8f6",wet:"#cce5de"};
 const symbols={
  coffee:'<circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="2" fill="currentColor" stroke="none"/>',
  shop:'<rect x="5" y="5" width="24" height="24" rx="1"/><path d="M8 12h8"/>',
  pickup:'<path d="m12 3 9 9-9 9-9-9zm-3 9h6m-2.5-2.5L15 12l-2.5 2.5"/>',
  other:'<path d="M12 4l9 16H3z"/><circle cx="12" cy="14.5" r="1" fill="currentColor" stroke="none"/>',
  gift:'<path d="m12 3 8 4.5v9L12 21l-8-4.5v-9zM8 12h8m-4-4v8"/>',
  food:'<circle cx="12" cy="12" r="8"/><path d="M8 9v6m4-6v6m4-6v6"/>',
  home:'<path d="m4 11 8-7 8 7v9H4zm6 9v-5h4v5"/>',
  date:'<ellipse cx="9" cy="12" rx="5.6" ry="5.6"/><ellipse cx="15" cy="12" rx="5.6" ry="5.6"/>'
 };
 const glyph=kind=>'<svg class="themed-glyph metro-glyph" viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">'+(Object.hasOwn(symbols,kind)?symbols[kind]:symbols.other)+'</svg>';
 const heart='<svg class="heart-art metro-heart" width="24" height="24" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path fill="none" stroke="currentColor" stroke-width="2.15" stroke-linecap="round" stroke-linejoin="round" d="M12 20l-7.6-7.5C.4 8.6 6.3 1.4 12 7c5.7-5.6 11.6 1.6 7.6 5.5z"/><path d="M9 11.5h6m-3-3v6" stroke="currentColor" stroke-width="1.55" stroke-linecap="round"/></svg>';
 const hide=layer=>{ layer.layout={...layer.layout,visibility:"none"}; };
 function modifyLayer(layer){
  const k=layer["source-layer"], {id,type}=layer, p=layer.paint??={};
  if(type==="background"){p["background-color"]=palette.paper;return;}
  if(type==="fill"){
   if(k==="building"){p["fill-color"]=palette.building;p["fill-outline-color"]=palette.building;layer.minzoom=Math.min(layer.minzoom??13,13);p["fill-opacity"]=["interpolate",["linear"],["zoom"],13,.19,16,.22,18,.30];}
   else if(k==="landuse"){p["fill-color"]=palette.land;}
   else if(k==="water"||id==="water"){p["fill-color"]=palette.water;p["fill-outline-color"]="#a8d1df";}
   else if(k==="park"||k==="landcover"){delete p["fill-pattern"];p["fill-color"]=id.includes("wetland")?palette.wet:palette.park;}
  }
  if(type==="fill-extrusion"&&k==="building"){hide(layer);return;}
  if(type==="symbol"){
   if(k==="poi"||k==="housenumber"||k==="aeroway"||/shield|airport/.test(id)){hide(layer);return;}
   if(layer.layout?.["text-field"]){
    p["text-color"]=palette.name;p["text-halo-color"]=palette.halo;p["text-halo-width"]=1.35;
    if(k==="transportation_name"){
     const major=/major|motorway|trunk|primary|secondary/.test(id);
     const foot=/path/.test(id);
     layer.minzoom=Math.min(layer.minzoom??(major?12:14),major?12.2:foot?15:13.6);
     p["text-opacity"]=major?1:foot?.66:.83;
    }
   }
  }
  if(type==="line"&&k==="waterway")p["line-color"]="#a8d1df";
  if(type==="line"&&k==="transportation"){
   if(/hatching/.test(id)){hide(layer);return;}
   if(/rail/.test(id)){
    p["line-color"]="#657f97";p["line-opacity"]=.75;p["line-dasharray"]=[2,2];
   } else if(/road|bridge|tunnel/.test(id)){
    const casing=/_casing$/.test(id);
    const major=/motorway|trunk|primary|secondary/.test(id);
    p["line-color"]=casing?palette.casing:major?palette.major:palette.road;
    const foot=/path|pedestrian|track/.test(id);
    p["line-opacity"]=major?1:casing?.16:foot?.25:.52;
    if(!major)layer.minzoom=Math.min(layer.minzoom??(foot?14:12),foot?14:12.1);
   }
  }
 }
 (window.NRThemePresets??={}).metro={label:"Мини-метро",mapLabel:"СХЕМА РАЙОНА",palette,glyph,modifyLayer,heart};
})();
