const variants = [
  { name:'alder-yard',   land:'#8e9c73', forest:['#52674b','#657751','#7a8b5a'], roof:'#b3bdba', road:'west', built:true },
  { name:'juniper-point', land:'#a3a17a', forest:['#666748','#788657','#88905f'], roof:'#c2bea5', road:'south', built:false },
  { name:'cedar-creek',  land:'#819276', forest:['#435d4c','#546d53','#687c59'], roof:'#c3c5b6', road:'east', built:true },
  { name:'mesa-ridge',   land:'#b29b7a', forest:['#7f7552','#78815b','#8c865d'], roof:'#c1b4a7', road:'north', built:false }
];

function map(site, angled) {
  let seed = variants.indexOf(site) + 11;
  const rand = () => ((seed = (Math.imul(seed,1664525) + 1013904223) >>> 0) / 4294967296);
  const shapes = [];
  const project = ([x,y,z=0]) => angled
    ? [480 + (x-480)*1.05 + (y-288)*.40, 303+(y-288)*.74-(x-480)*.18-z*.8]
    : [x,y];
  const poly = (fill, points, stroke, width=1) => shapes.push({points:points.map(project),fill,stroke,width});
  const quad = (x,y,w,h,z=0) => [[x,y,z],[x+w,y,z],[x+w,y+h,z],[x,y+h,z]];
  const rect = (fill,x,y,w,h,z=0) => poly(fill,quad(x,y,w,h,z));
  const line = (stroke,width,points) => shapes.push({points:points.map(project),stroke,width,line:true});
  const tree = (x,y,size) => {
    const points = (dx,dy,ratio,z) => Array.from({length:8},(_,i) => {
      const angle = i*Math.PI/4;
      return [x+dx+Math.cos(angle)*size*ratio,y+dy+Math.sin(angle)*size*ratio,z];
    });
    poly('#34432e55',points(8,5,1.10,0));
    poly(site.forest[Math.floor(rand()*3)],points(0,0,1,size*.6));
    poly('#e4e2ab27',points(-size*.23,-size*.22,.64,size*.75));
  };
  const building = (x,y,w,h,z,roof=site.roof) => {
    const [a,b,c,d]=quad(x,y,w,h,z);
    poly('#272e2960',[[x+8,y+8],[x+w+z*.6,y+8],[x+w+z*.6,y+h+z*.6],[x+8,y+h+z*.6]]);
    if (angled) {
      poly('#666e65',[a,d,[x,y+h],[x,y]]);
      poly('#85877d',[d,c,[x+w,y+h],[x,y+h]]);
    }
    poly(roof,[a,b,c,d],'#4f564c',1);
    line('#ffffff64',1,[[x+3,y+h*.52,z],[x+w-3,y+h*.52,z]]);
    if(w>36) rect('#7f8980',x+w*.52,y+h*.28,w*.18,h*.24,z+1);
  };
  rect(site.land,-1000,-1000,3000,3000);
  for(let i=0;i<1700;i++){
    const x=rand()*1700-360,y=rand()*1050-225;
    const length=1+rand()*23;
    rect(rand()<.5?'#fff5cb17':'#29321914',x,y,length,1+rand()*6);
  }
  // Surrounding lots and streets
  const horizontal = ['south','north'].includes(site.road);
  const street = site.road==='west' ? 308 : site.road==='east' ? 661 : site.road==='north' ? 134 : 437;
  if(horizontal) {
    rect('#b9b4a1',-700,street-27,2350,54);
    rect('#565b54',-700,street-20,2350,40);
    line('#ede7c784',2,[[-700,street],[1650,street]]);
  } else {
    rect('#b9b4a1',street-27,-500,54,1650);
    rect('#565b54',street-20,-500,40,1650);
    line('#ede7c784',2,[[street,-500],[street,1150]]);
  }
  rect('#7e8278',55,62,180,125);
  rect('#8c8d7d',740,353,226,132);
  rect('#96968a',42,391,194,156);
  rect('#8e8e80',730,53,162,133);
  for(const [x,y,w] of [[61,67,139],[51,529,160],[751,469,190],[738,170,140]]){
    for(let i=0;i<w;i+=13) line('#e4e2d8bb',1,[[x+i,y],[x+i,y+10]]);
  }
  for(let i=0;i<148;i++){
    const x=rand()*1390-220,y=rand()*840-140;
    const inStreet=horizontal?Math.abs(y-street)<38:Math.abs(x-street)<38;
    const inSite=x>342&&x<647&&y>154&&y<425;
    const inLot=(x>38&&x<245&&((y>50&&y<194)||(y>387&&y<560)))||(x>726&&x<972&&((y>45&&y<190)||(y>350&&y<490)));
    if(!inStreet&&!inSite&&!inLot) tree(x,y,3+rand()*12);
  }
  building(82,91,126,61,23);
  building(88,444,122,59,19,'#a5aaa0');
  building(772,384,143,53,26,'#b3b0a2');
  building(757,80,105,70,21,'#bfc1b0');
  rect(site.built?'#9e9f8b':'#baa78a',358,176,274,227);
  if(horizontal) {
    const start=Math.min(street,site.road==='south'?390:176);
    rect('#8a8b7c',466,start,31,Math.abs(street-(site.road==='south'?390:176)));
  } else {
    const start=Math.min(street,site.road==='west'?358:626);
    rect('#8a8b7c',start,319,Math.abs(street-(site.road==='west'?358:626)),29);
  }
  if(site.built){
    rect('#777b73',371,190,248,193);
    rect('#b8b7a7',402,223,168,113);
    rect('#a7a79b',576,222,31,115);
    for(let i=0;i<8;i++) line('#e6e4d6',1,[[386+i*15,366],[386+i*15,380]]);
    for(let i=0;i<3;i++) building(419+i*48,252,22,32,angled?19:4,'#d9dbce');
    building(581,238,18,31,10,'#bfc6bd');
    tree(394,213,8);
    tree(588,357,9);
  } else {
    for(let i=0;i<145;i++){
      const x=370+rand()*246,y=188+rand()*200;
      rect(rand()<.5?'#e7d7b42b':'#4e4c3327',x,y,2+rand()*12,2+rand()*3);
    }
    poly('#d7c9ac88',quad(408,227,153,112),'#ebe0ccad',1);
    for(let i=0;i<19;i++){
      const x=374+rand()*235,y=190+rand()*199;
      if(x<402||x>569||y<214||y>350) tree(x,y,2+rand()*5);
    }
  }
  poly(null,quad(352,170,286,238),'#f9f6ff',6);
  poly(null,quad(352,170,286,238),'#643aed',3);
  return {file:`${site.name}-${angled?'oblique':'vertical'}.png`,shapes};
}

process.stdout.write(JSON.stringify(variants.flatMap(site => [map(site,false),map(site,true)])));
