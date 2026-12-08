/* Original phosphor-terminal graphics for the neighborhood board. */
(() => {
  "use strict";
  const picture = {
    coffee:"M5 8h11v10H5z M16 9h4v6h-4 M3 21h16 M8 3v3 M12 2v3",
    shop:"M4 5h3l3 11h9l3-8H8 M11 20h1m5 0h1",
    pickup:"M4 7h16v13H4z M4 7l4-4h8l4 4 M9 10h6v5H9z",
    other:"M5 4h14v16H5z M8 9l3 3-3 3 M13 16h4",
    gift:"M3 9h18v4H3z M5 13h14v8H5z M12 9v12 M12 9H8L5 6V3h4l3 6 3-6h4v3l-3 3",
    food:"M4 20h16 M5 16v-3l3-4h8l3 4v3z M12 9V6",
    home:"M3 11l9-8 9 8 M6 9v12h12V9 M10 21v-6h4v6",
    date:"M3 6h6l3 3 3-3h6v7l-9 8-9-8z M7 12h3l2-2 2 4 2-2h1"
  };
  const border="M4 2H2v4 M20 2h2v4 M4 22H2v-4 M20 22h2v-4";
  // Adjust the pictogram, never the outer reticle: both remain aligned in the marker.
  const opticalShift={coffee:[.4,.4],shop:[-.8,-.4],pickup:[0,.8],other:[0,0],gift:[0,0],food:[0,-.8],home:[0,0],date:[0,-.8]};
  const glyph=kind=>{
    if(!Object.hasOwn(picture,kind))kind="other";
    const [x,y]=opticalShift[kind];
    return '<svg class="themed-glyph terminal-glyph" viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="1.55" stroke-linecap="square" stroke-linejoin="miter" aria-hidden="true"><path opacity=".60" d="'+border+'"/><path transform="translate('+(2.4+x)+' '+(2.4+y)+') scale(.8)" d="'+picture[kind]+'"/></svg>';
  };
  const heart='<svg class="terminal-heart" width="24" height="24" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M2 5h7l3 3 3-3h7v8L12 22 2 13z"/></svg>';
  const palette={paper:"#101d17",land:"#15241b",park:"#203528",water:"#0c1717",wet:"#284539",major:"#87b28b",road:"#50775b",casing:"#172d20",building:"#263e2b",name:"#d3f0c4",halo:"#101d17"};
  function modifyLayer(layer){
    const type=layer.type, id=layer.id, source=layer["source-layer"];
    const paint=layer.paint??={};
    if(type==="symbol"){
      if(source==="poi"||/shield|aerodrome|airport/.test(id)){
        layer.layout={...layer.layout,visibility:"none"};
      } else if(layer.layout?.["text-field"]) {
        paint["text-color"]=palette.name;
        paint["text-halo-color"]=palette.halo;
        paint["text-halo-width"]=1.35;
      }
    }
    if(type==="fill"&&source==="water"){
      paint["fill-outline-color"]="#355c49";
    }
    if(type==="fill"&&source==="building"){
      paint["fill-outline-color"]="#3d5942";
      paint["fill-opacity"]=.75;
    }
    if(type==="line"&&source==="transportation"&&/rail|path|pier/.test(id)){
      paint["line-color"]="#59795d";
      paint["line-opacity"]=/hatching/.test(id)?.38:.65;
    }
    if(type==="line"&&source==="waterway")paint["line-color"]="#395e50";
  }
  (window.NRThemePresets??={}).terminal={label:"Терминал",mapLabel:"РАЙОН / СКАНЕР",palette,glyph,modifyLayer,heart};
})();
