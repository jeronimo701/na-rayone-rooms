/* OSM-inspired cartography using the existing OpenFreeMap/OpenMapTiles data. */
(() => {
 "use strict";
 const keys="paper land park wood water shore building footprint casing local primary motor rail path label halo".split(" ");
 const palette={
  vi:"f3efe9 e8e4de c7ddb2 b0cda0 a9d8e6 8bc3d5 d9c7bc bbada3 bcaeaa fffdfa ffc985 f29c8c 92878c a4716b 403443 fffbf5",
  zelda:"efdfb7 e6d3ac c5c58b a8b980 a0bdc3 84a5a9 d0b38b ab9272 b7a074 fff0cd f7cf8e eeb08b 8c7564 926b54 3e3022 faf0d4",
  vice:"27233e 302a45 3c665d 30584f 294f79 3e739d 45405c 58516d 68516d b9bbd4 f5a6bf fc8baa b096a8 bb9dba fff2fc 282238"
 };
 // Separate roof tones keep close-up geometry legible without washing it out.
 const closeBuilding={vi:"#aa8e82",zelda:"#aa8057",vice:"#666080"};
 window.narClassicOsmStyle=(raw,theme)=>{
  const colours=(Object.hasOwn(palette,theme)?palette[theme]:palette.vi).split(" ");
  const p=Object.fromEntries(keys.map((k,i)=>[k,"#"+colours[i]]));
  const spec=structuredClone(raw);
  spec.name="На районе · Классический OSM";
  for(const l of spec.layers){
   const {id,type}=l,k=l["source-layer"],a=l.paint??={};
   if(type==="background")a["background-color"]=p.paper;
   if(type==="fill"){
    if(id==="landcover_wetland"&&k==="landcover"){
     delete a["fill-pattern"];a["fill-color"]=p.wood;a["fill-opacity"]=.59;
    }
    else if(k==="water"){a["fill-color"]=p.water;a["fill-outline-color"]=p.shore;}
    else if(k==="building"){a["fill-color"]=p.building;a["fill-outline-color"]=p.footprint;}
    else if(k==="park"||k==="landcover"||/pitch|cemetery|recreation/.test(id))a["fill-color"]=/wood|forest/.test(id)?p.wood:p.park;
    else if(k==="landuse")a["fill-color"]=p.land;
   }
   if(type==="fill-extrusion"&&k==="building"){
     a["fill-extrusion-color"]=closeBuilding[theme]||closeBuilding.vi;
     a["fill-extrusion-vertical-gradient"]=true;
    }
   if(type==="line"){
    if(k==="waterway")a["line-color"]=p.shore;
    if(k==="park")a["line-color"]=p.wood;
    if(k==="transportation"&&/^(road|bridge|tunnel)_/.test(id))
     a["line-color"]=/rail/.test(id)?p.rail:/path|pedestrian/.test(id)?p.path:/casing/.test(id)?p.casing:
        /motorway|trunk/.test(id)?p.motor:/primary|secondary/.test(id)?p.primary:p.local;
   }
   if(type==="symbol"&&l.layout?.["text-field"]&&!/shield/.test(id)){
    a["text-color"]=p.label;a["text-halo-color"]=p.halo;a["text-halo-width"]=1.35;
    if(["place","water_name","poi"].includes(k))l.layout["text-field"]=["coalesce",["get","name:ru"],["get","name"],["get","name:en"],""];
    if(k==="poi"&&(l.maxzoom??24)>14)l.minzoom=Math.max(l.minzoom??0,14);
   }
  }
  return spec;
 };
})();
