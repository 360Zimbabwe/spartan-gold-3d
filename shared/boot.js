if(!/[?&]fly=1/.test(location.search)){const g=document.createElement('script');g.src='../shared/gleam.js';document.head.append(g)}
(async()=>{var step='start',I=null,lang='en',dict=null;try{
step='webgl';var gl=document.createElement('canvas').getContext('webgl2');if(!gl)throw new Error('WebGL is not available in this browser (graphics acceleration off or blocked)');
step='language';try{I=await import('./i18n.js');lang=document.documentElement.hasAttribute('data-en')?'en':I.getLang();if(lang!=='en')dict=await I.loadDict(lang)}catch(e){console.warn('language',e);dict=null;lang='en'}
try{await import('./glow.js'+new URL(import.meta.url).search)}catch(e){console.warn('glow',e)}
if(!dict){step='starting scene';await import(new URL('app.js',document.baseURI).href);return}
step='engine';const V=new URL(import.meta.url).search;const get=async u=>{const r=await fetch(u);if(!r.ok)throw new Error('HTTP '+r.status+' '+u);return r.text()};
let [eng,app]=await Promise.all([get('../shared/engine.js'+V),get('app.js'+V)]);
if(dict){try{eng=I.patchSource(eng,dict);(I.ENGX[lang]||[]).forEach(p=>{eng=eng.split(p[0]).join(p[1])});const L=I.LANGS[lang];eng=eng.split('startsWith("en")').join('startsWith("'+L.pre+'")').split('.lang="en-US"').join('.lang="'+L.tag+'"');app=I.patchSource(app,dict)}catch(e){console.warn(e)}}
const blob=t=>URL.createObjectURL(new Blob([t],{type:'text/javascript'}));const eu=blob(eng);
app=app.split('"../shared/engine-X4OBJFUI.js"').join('"'+eu+'"').split('"../shared/engine.js"').join('"'+eu+'"');
if(dict){try{const map=I.makeMap(dict);document.documentElement.lang=lang;const h=document.querySelector('#tl h1');if(h)I.translateHeading(h,dict);I.translateDOM(document.body,map,dict);const t=map.get(document.title.replace(/\s+/g,' ').trim());if(t)document.title=t;
let busy=false;new MutationObserver(()=>{if(busy)return;busy=true;setTimeout(()=>{busy=false;try{I.translateDOM(document.body,map,dict)}catch(e){}},200)}).observe(document.body,{childList:true,subtree:true,characterData:true})}catch(e){console.warn('dom',e)}}
step='starting scene';await import(blob(app));
}catch(x){const l=document.getElementById('load');if(l){l.style.visibility='visible';l.textContent='';const a=document.createElement('div');a.style.cssText='text-align:center;padding:20px;font-size:15px;line-height:1.5';a.textContent='Could not load the 3D scene. Step: '+step+' | '+String(x&&x.message||x).slice(0,300);l.appendChild(a)}console.error(step,x)}})();
