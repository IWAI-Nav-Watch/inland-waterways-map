/* One tick box per navigation. Everything drawn for a waterway (lines, lakes, locks, bridges,
   harbours, labels) is tagged with the systems it belongs to and shows if any of them is ticked. */
(function(){
const NAMES={sh:'Shannon Navigation',se:'Shannon\u2013Erne Waterway',er:'Erne',gr:'Grand Canal',ro:'Royal Canal',ba:'Barrow Navigation',by:'Boyne Navigation',co:'Corrib',bn:'Lower Bann',ul:'Ulster Canal'};
const on={sh:1,se:1,er:1,gr:1,ro:1,ba:1,by:1,co:1,bn:1,ul:1};
const key=p=>p[0].toFixed(5)+','+p[1].toFixed(5);
const known=new Map();
function learn(ways,s){ways.forEach(w=>w.forEach(p=>known.set(key(p),s)));}
const S=DATA.shannon;
learn(S.river,['sh']); learn(S.erne,['se']); learn([S.river[6]],['se']); learn([S.erne[10]],['sh']);
learn(DATA.barrow,['ba']); learn(DATA.grand,['gr']); learn(DATA.royal,['ro']);
(DATA.spurs||[]).forEach(s=>learn(s.paths,[/Royal/.test(s.label)?'ro':'gr']));

/* anything not in the canal or river data is placed by where it is */
function byPlace(la,lo){
  if(la>53.336&&la<53.349&&lo>-6.32&&lo<-6.18) return lo<-6.287&&la<53.3425?['gr']:null; /* Liffey is always shown */
  if(la>=54.25||(la>=54.149&&lo>-7.75)) return ['er'];
  const sew=la>53.975&&la<54.149&&lo>-8.07&&!(lo<-7.9&&la>54.04)&&!(lo<-8.04&&la>53.998);
  if(!sew) return ['sh'];
  if(lo>-7.52&&la>=54.118) return ['se','er']; /* overlap: last lock to the lake */
  if(lo>-7.48) return ['er'];
  return ['se'];
}
const flat=a=>Array.isArray(a)?a.flatMap(flat):a&&a.lat!==undefined?[[a.lat,a.lng]]:[];
function lineSystems(pts){
  const n={}; let best=null;
  pts.forEach(p=>{const s=known.get(key(p)); if(s){const k=s.join(); n[k]=(n[k]||0)+1; if(!best||n[k]>n[best])best=k;}});
  if(best&&n[best]>=pts.length/2) return best.split(',');
  const m=pts[Math.floor(pts.length/2)]; return byPlace(m[0],m[1]);
}
/* points take the system of the nearest line or lake shore, plus any other within 250 m of that */
let SEG=[];
function point(la,lo){
  const k=Math.cos(la*Math.PI/180), d={};
  for(const g of SEG){
    const ax=(g.a[1]-lo)*k,ay=g.a[0]-la,dx=(g.b[1]-g.a[1])*k,dy=g.b[0]-g.a[0],l=dx*dx+dy*dy;
    const t=l?Math.max(0,Math.min(1,-(ax*dx+ay*dy)/l)):0, v=Math.hypot(ax+t*dx,ay+t*dy);
    g.s.forEach(s=>{if(d[s]===undefined||v<d[s])d[s]=v});
  }
  const min=Math.min(...Object.values(d));
  return Object.keys(d).filter(s=>d[s]<=min+0.00225);
}
const BASE=new Set(['land','terrain','hill']);
const base=l=>!!l.options.base||BASE.has(l.options.pane)||!!(l.options.renderer&&BASE.has(l.options.renderer.options.pane)); /* counties, contours, land */
const isLine=l=>l instanceof L.Path&&l.getLatLngs&&!base(l)&&!(l.options.fillColor&&['#dcdfdc','#f1e6c6','#d3dfbd','url(#landtex)'].includes(l.options.fillColor));
function index(){
  SEG=[];
  map.eachLayer(l=>{ if(!isLine(l))return;
    const rings=(function r(a){return a.length&&a[0].lat!==undefined?[a]:a.flatMap(r)})(l.getLatLngs());
    const lake=l instanceof L.Polygon;
    l._sys=l.options.sys||lineSystems(flat(l.getLatLngs()));
    rings.forEach(w=>{for(let i=0;i<w.length-1;i++)SEG.push({a:[w[i].lat,w[i].lng],b:[w[i+1].lat,w[i+1].lng],s:l._sys||[],lake:lake})});
  });
}
function systems(l){
  if(l._sys!==undefined) return l._sys;
  if(l.options.sys) return l._sys=l.options.sys;
  let s=null;
  if(l.getLatLng&&!base(l)){
    const tip=l.getTooltip&&l.getTooltip(), pop=l.getPopup&&l.getPopup();
    const town=(tip&&/town-label/.test(tip.options.className||''))||(pop&&/popup-sub">Town</.test(pop.getContent()));
    const p=l.getLatLng();
    if(!town){ s=point(p.lat,p.lng);
      const txt=String((l.options.icon&&l.options.icon.options.html)||(pop&&pop.getContent())||'');
      if(/Richmond Harbour/.test(txt)) s=['sh','ro'];
      if(/Liffey|Islandbridge|River Nore|River Suir/.test(txt)) s=null;
    }
  }
  return l._sys=s;
}
function show(l){
  const s=systems(l); if(!s)return;
  const el=l._path||l._icon; if(el) el.style.display=s.some(k=>on[k])?'':'none';
}
const apply=()=>map.eachLayer(show);

/* fixed view settings: chart background, all reference layers and bridges on; old pickers tucked away */
const stash=document.createElement('div'); stash.style.display='none'; document.body.appendChild(stash);
['n-county','n-hill','n-cont','n-places','n-locks','n-br','n-water'].forEach(id=>{const c=document.getElementById(id); if(c&&!c.checked){c.checked=true;c.dispatchEvent(new Event('change'))}});
const bg=document.getElementById('n-bg'); bg.value='chart'; bg.dispatchEvent(new Event('change'));
[bg,document.getElementById('n-water')].forEach(c=>stash.appendChild(c.closest('.leaflet-control')));

index(); map.on('layeradd',e=>show(e.layer));

const box=L.control({position:'topright'});
box.onAdd=function(){
  const d=L.DomUtil.create('div');
  d.style.cssText='background:rgba(17,22,26,0.92);border:1px solid #232b27;border-radius:8px;padding:8px 12px;font-size:12px;color:#e8e8e4;line-height:1.8';
  d.innerHTML=Object.keys(NAMES).map(k=>'<label style="display:block"><input type="checkbox" data-s="'+k+'" checked> '+NAMES[k]+'</label>').join('')+'<label style="display:block;border-top:1px solid #232b27;margin-top:4px;padding-top:4px"><input type="checkbox" data-legend checked> Legend</label>'+'<div style="color:#8a8f8a;font-size:10px">&copy; OpenStreetMap contributors<br>Terrain: AWS Terrain Tiles</div>';
  d.addEventListener('change',e=>{if(e.target.hasAttribute('data-legend')){document.getElementById('legend').style.display=e.target.checked?'':'none';return;} on[e.target.dataset.s]=e.target.checked?1:0; apply();});
  L.DomEvent.disableClickPropagation(d); return d;
};
box.addTo(map);
/* phones: tuck the box behind one button */
const panel=box.getContainer(), corner=panel.parentElement;
corner.style.zIndex=1001;
const btn=document.createElement('button'); btn.type='button'; btn.className='leaflet-control';
btn.style.cssText='background:rgba(17,22,26,0.92);border:1px solid #232b27;border-radius:8px;padding:8px 14px;font-size:13px;color:#e8e8e4;cursor:pointer';
corner.insertBefore(btn,corner.firstChild); L.DomEvent.disableClickPropagation(btn);
const mq=matchMedia('(max-width:600px)'); let open=false;
function sync(){const n=mq.matches;btn.style.display=n?'':'none';panel.style.display=(!n||open)?'':'none';btn.textContent=open?'Close':'Layers';btn.setAttribute('aria-expanded',open)}
btn.addEventListener('click',()=>{open=!open;sync()}); mq.addEventListener('change',sync); sync();
apply();
})();
