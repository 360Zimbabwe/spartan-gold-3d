// Lights up the part the narrator is talking about, then hands the glow to the next one.
// CUES: machine -> stage -> [where in the line (0..1), character index, phrase length, parts [id, x0, x1, z0, z1], label indexes]
(function(){
var CUES={"crush":[[[0.081,10,16,[[1],[3],[4]],[1,3,2]],[0.25,31,33,[[0]],[0]],[0.556,69,14,[[1],[4]],[1,3]],[0.774,96,27,[[5]],[6]]],[[0.068,7,40,[[0]],[0]],[0.495,51,6,[[0]],[8]]],[[0.038,4,11,[[1]],[1]]],[[0.015,2,8,[[2,-13,0]],[]],[0.224,30,16,[[3]],[2]],[0.888,119,14,[[4]],[3]]],[[0.028,4,12,[[4]],[3]],[0.383,54,15,[[2,0,9,-6,-1]],[4]],[0.56,79,20,[[3]],[2]]],[[0.049,4,12,[[2,4,14,0,4]],[5]],[0.415,34,9,[[5]],[6]]]],"jaw":[[[0.011,2,11,[[12],[2],[3]],[]],[0.478,85,14,[[2],[3]],[2,3]]],[[0.134,18,5,[[0]],[0]],[0.246,33,6,[[1]],[1]],[0.888,119,14,[[2],[3]],[2,3]]],[[0.014,2,5,[[7]],[7]],[0.098,14,7,[[8]],[8]],[0.308,44,14,[[6]],[5]],[0.462,66,15,[[5]],[4]],[0.608,87,22,[[6]],[5]]],[[0.023,4,15,[[5]],[4]],[0.171,30,9,[[3]],[3]],[0.349,61,12,[[4]],[6]],[0.64,112,12,[[13]],[12]],[0.766,134,22,[[9]],[9]]],[[0.134,20,22,[[2],[3]],[2,3]]],[[0.034,4,17,[[2],[3]],[10]],[0.924,109,8,[[11]],[11]]],[[0.041,5,6,[[14]],[]],[0.521,63,10,[[2],[3]],[2,3]],[0.653,79,11,[[11]],[11]]]],"hammer":[[[0.011,2,11,[[7]],[10]],[0.243,46,10,[[2],[3]],[1]],[0.339,64,13,[[4]],[2]],[0.762,144,6,[[6]],[3]]],[[0.215,28,6,[[0]],[0]],[0.562,73,14,[[2],[3]],[1]]],[[0.031,4,5,[[2],[3]],[1]],[0.198,26,13,[[4]],[2]]],[[0.029,4,7,[[4]],[2]],[0.391,54,13,[[5]],[4]],[0.522,72,6,[[7]],[10]]],[[0.015,2,13,[[6]],[3]]],[[0.212,28,16,[[8]],[5]],[0.439,58,10,[[9]],[6]]],[[0.016,2,5,[[10]],[7]],[0.262,33,7,[[11]],[8]],[0.405,51,6,[[12]],[]],[0.722,91,17,[[4]],[2]],[0.897,113,12,[[6]],[3]]]],"round":[[[0.012,2,10,[[1]],[1]],[0.291,48,12,[[1]],[1]],[0.376,62,18,[[5]],[2]]],[[0.184,27,3,[[1]],[1]],[0.272,40,6,[[0]],[0]],[0.415,61,15,[[7]],[6]],[0.952,140,6,[[8]],[7]]],[[0.029,4,3,[[1]],[1]],[0.266,37,10,[[2]],[12]],[0.813,113,16,[[5]],[2]]],[[0.013,2,13,[[3]],[5]],[0.168,26,9,[[4]],[3]],[0.361,56,12,[[5]],[2]],[0.632,98,5,[[6]],[4]]],[[0.056,8,6,[[5]],[2]],[0.479,68,17,[[2]],[12]]],[[0.183,23,22,[[8]],[7]],[0.5,63,7,[[9]],[8]]],[[0.014,2,5,[[10],[11]],[10]],[0.12,17,7,[[3]],[11]],[0.345,49,6,[[12]],[]],[0.754,107,14,[[9]],[9]]]],"stamp":[[[0.012,2,10,[[6]],[8]],[0.214,37,17,[[2]],[2]],[0.468,81,8,[[4]],[5]],[0.665,115,12,[[2]],[2]]],[[0.182,26,5,[[0]],[0]],[0.287,41,10,[[1]],[1]],[0.399,57,5,[[15]],[12]],[0.685,98,4,[[3]],[4]]],[[0.03,5,5,[[2]],[2]],[0.269,45,18,[[3]],[4]],[0.419,70,13,[[5]],[3]],[0.509,85,6,[[6]],[7]],[0.719,120,19,[[2]],[2]]],[[0.022,4,8,[[4]],[5]],[0.368,67,13,[[5]],[3]],[0.731,133,20,[[2]],[2]]],[[0.031,5,12,[[3]],[4]]],[[0.244,38,6,[[7]],[9]],[0.333,52,12,[[8]],[10]],[0.91,142,13,[[9]],[11]]],[[0.014,2,5,[[10]],[13]],[0.082,12,4,[[11]],[14]],[0.178,26,8,[[4]],[5]],[0.37,54,6,[[2]],[2]],[0.486,71,6,[[12]],[]],[0.637,93,7,[[8]],[10]]]],"ball":[[[0.225,32,10,[[1]],[2]],[0.423,60,11,[[3]],[3]]],[[0.222,28,6,[[0]],[0]],[0.508,64,8,[[4,-9,9,-4,-1]],[]],[0.683,86,5,[[12]],[12]]],[[0.145,21,14,[[1]],[2]],[0.283,41,22,[[2]],[4]],[0.497,72,16,[[4]],[5]]],[[0.0,0,11,[[3]],[3]],[0.316,48,12,[[1]],[2]],[0.75,114,11,[[3]],[3]]],[[0.031,4,13,[[3]],[3]]],[[0.216,33,18,[[4,-9,9,1,5]],[5]],[0.386,59,14,[[10]],[10]],[0.667,102,4,[[11]],[11]]],[[0.016,2,5,[[8]],[9]],[0.097,12,7,[[7]],[8]],[0.218,27,6,[[6]],[7]],[0.403,50,10,[[5]],[6]],[0.573,71,6,[[9]],[]],[0.823,102,4,[[1]],[2]]]],"hydro":[[[0.0,0,14,[[0]],[0]],[0.393,46,10,[[1]],[1]],[0.88,103,13,[[8]],[7]]],[[0.18,20,12,[[1]],[1]],[0.532,59,16,[[0]],[0]]],[[0.286,28,6,[[3]],[2]]],[[0.023,2,12,[[4]],[3]],[0.943,82,4,[[5]],[4]]],[[0.022,2,11,[[6]],[5]],[0.446,41,10,[[7]],[6]]],[[0.268,26,5,[[8]],[7]],[0.794,77,8,[[0]],[0]]]],"cip":[[[0.226,28,9,[[0]],[0]],[0.677,84,9,[[1]],[1]]],[[0.05,7,11,[[2]],[2,3]],[0.144,20,4,[[14]],[17]],[0.561,78,17,[[2]],[2,3]]],[[0.17,38,16,[[3]],[4,5]],[0.363,81,23,[[5]],[7]],[0.628,140,10,[[3,-2,2.4]],[4]],[0.807,180,8,[[3,10.6,15]],[5]]],[[0.188,29,6,[[6]],[8]],[0.5,77,16,[[7]],[9]]],[[0.04,7,14,[[8]],[10]],[0.557,97,6,[[13]],[12]],[0.868,151,4,[[9]],[11]]],[[0.024,4,15,[[13]],[12]],[0.206,34,20,[[10]],[13]],[0.952,157,7,[[11]],[14]]],[[0.207,31,9,[[11]],[15]]]],"pachuka":[[[0.075,10,19,[[1]],[1]],[0.552,74,16,[[2]],[2]]],[[0.286,28,12,[[0]],[0]],[0.551,54,10,[[1,-11,-6.6]],[1]]],[[0.0,0,14,[[3]],[3]],[0.158,21,13,[[2]],[2]],[0.744,99,18,[[1]],[1]]],[[0.029,4,14,[[1]],[1]],[0.562,77,22,[[4]],[]]],[[0.387,36,10,[[1,-11,-6.6]],[1]],[0.548,51,18,[[5]],[4]]],[[0.022,2,11,[[6]],[6]],[0.703,64,22,[[6]],[5]]]],"vat":[[[0.469,84,11,[[2]],[1]],[0.564,101,13,[[0]],[0]]],[[0.192,28,8,[[10]],[7]],[0.39,57,9,[[0,-9,-3]],[8]],[0.534,78,8,[[2]],[1]]],[[0.082,13,13,[[0]],[0]],[0.214,34,12,[[1]],[2]]],[[0.013,2,4,[[9]],[11]],[0.086,13,15,[[7]],[9]],[0.225,34,12,[[4]],[4]],[0.391,59,11,[[3]],[5]],[0.589,89,15,[[2]],[1]],[0.815,123,4,[[11]],[12]]],[[0.178,32,12,[[5]],[3]],[0.433,78,13,[[8]],[10]],[0.628,113,9,[[9]],[11]],[0.844,152,15,[[7]],[9]]],[[0.116,19,9,[[6]],[6]],[0.549,90,7,[[12]],[13]],[0.805,132,17,[[0]],[0]]],[[0.215,32,12,[[11]],[12]],[0.523,78,18,[[0]],[0]],[0.685,102,14,[[8]],[10]]]],"boiler":[[[0.295,39,15,[[0]],[0]]],[[0.5,40,9,[[2]],[1]]],[[0.0,0,17,[[3]],[2]],[0.354,46,16,[[0]],[0]],[0.662,86,5,[[4]],[3]],[0.754,98,24,[[5]],[5]]],[[0.0,0,23,[[6]],[6]],[0.32,32,10,[[0]],[0]]],[[0.288,34,4,[[7]],[7]],[0.856,101,16,[[6]],[6]]],[[0.035,4,6,[[0]],[0]]]],"elution":[[[0.0,0,13,[[0]],[0]],[0.952,140,6,[[1]],[1]]],[[0.06,7,17,[[2]],[2]],[0.214,25,29,[[1]],[1]]],[[0.031,4,15,[[1]],[1]],[0.884,114,14,[[3]],[3]]],[[0.0,0,11,[[5],[4]],[5,4]],[0.228,39,18,[[3]],[3]]],[[0.144,21,18,[[6]],[6]],[0.479,70,19,[[7]],[7]],[0.664,97,7,[[8]],[8]],[0.863,126,10,[[7]],[7]]],[[0.276,40,4,[[9]],[9]],[0.586,85,8,[[10]],[10]]]],"tilt":[[[0.256,32,12,[[0]],[1]],[0.4,50,16,[[4]],[3]]],[[0.045,4,3,[[1]],[0]],[0.798,71,17,[[3]],[7]]],[[0.036,4,3,[[1]],[0]],[0.209,23,17,[[2]],[]],[0.945,104,5,[[7]],[5]]],[[0.0,0,10,[[3]],[7]]],[[0.124,13,15,[[4]],[3]],[0.362,38,12,[[0]],[1]],[0.8,84,5,[[5]],[2]],[0.943,99,5,[[6]],[4]]],[[0.04,4,9,[[6]],[4]],[0.297,30,7,[[6]],[6]],[0.465,47,7,[[0]],[1]]]],"smelt":[[[0.0,0,11,[[0]],[0]]],[[0.258,31,4,[[1]],[1]],[0.958,115,4,[[2]],[2]]],[[0.175,20,17,[[3]],[3]]],[[0.189,24,7,[[4]],[4]]],[[0.032,4,8,[[4]],[4]],[0.408,51,6,[[5]],[5]],[0.672,84,8,[[6]],[6]],[0.824,103,10,[[5]],[5]]],[[0.121,13,6,[[7]],[7]],[0.393,42,7,[[9]],[]],[0.561,60,9,[[8]],[8]],[0.794,85,4,[[9]],[9]]]],"fuel":[[[0.535,61,12,[[0]],[0]],[0.728,83,4,[[1]],[1]],[0.833,95,18,[[3]],[2]]],[[0.043,4,11,[[7]],[5]],[0.591,55,10,[[5]],[4]]],[[0.064,6,5,[[0]],[0]],[0.202,19,7,[[2]],[]],[0.479,45,4,[[1]],[1]]],[[0.035,4,11,[[3]],[2]]],[[0.0,0,10,[[4]],[3]],[0.347,35,5,[[0]],[0]],[0.634,64,15,[[3]],[7]]],[[0.024,2,4,[[6]],[6]]]],"shed":[[[0.089,10,18,[[0]],[0]]],[[0.0,0,17,[[2]],[2]]],[[0.04,4,19,[[0]],[0]],[0.657,65,5,[[8]],[7]],[0.758,75,15,[[1]],[1]]],[[0.0,0,17,[[3]],[3]],[0.451,46,13,[[4]],[4]]],[[0.0,0,15,[[5]],[]],[0.686,72,12,[[6]],[5]]],[[0.172,16,11,[[7]],[6]],[0.516,48,17,[[5]],[]]]],"shop":[[[0.453,63,22,[[2],[0],[1]],[0]],[0.698,97,17,[[6]],[5]]],[[0.0,0,16,[[5,-6,0]],[4]],[0.626,57,8,[[0]],[0]],[0.857,78,12,[[1]],[1]]],[[0.04,4,12,[[1]],[1]],[0.35,35,10,[[0],[3]],[2]]],[[0.25,28,13,[[6]],[5]],[0.455,51,8,[[6]],[7]]],[[0.029,3,12,[[7]],[6]],[0.663,69,6,[[6]],[5]]],[[0.351,27,10,[[5,0,13]],[8]],[0.883,68,8,[[8]],[9]]]]};
var id=(location.pathname.match(/([a-z]+)\/(?:index\.html)?$/)||[])[1],Q=CUES[id];if(!Q)return;
var K=null,key='',want='',since=0,lvl=0,born=0,on=[],cache={},seen=false,looked=0,still=matchMedia('(prefers-reduced-motion: reduce)').matches;
function partOf(o){while(o){if(o.userData.part!==undefined)return o.userData.part;o=o.parent}}
function find(T,scene,cue,k){
  if(cache[k])return cache[k];var L=[],b=new T.Box3(),c=new T.Vector3();
  scene.traverse(function(o){if(!o.isMesh||o.material&&o.material.visible===false)return;var p=partOf(o);if(p===undefined)return;
    for(var i=0;i<cue[3].length;i++){var s=cue[3][i];if(s[0]!==p)continue;if(s.length>1){b.setFromObject(o);b.getCenter(c);if(c.x<s[1]||c.x>s[2]||s.length>3&&(c.z<s[3]||c.z>s[4]))continue}L.push(o);break}});
  return cache[k]=L;
}
function kit(T){
  var rt=function(){return new T.WebGLRenderTarget(4,4,{depthBuffer:false})},v='varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}',
  sh=function(f,un,x){return new T.ShaderMaterial(Object.assign({vertexShader:v,fragmentShader:f,uniforms:un,depthTest:false,depthWrite:false,toneMapped:false},x||{}))};
  var blur='varying vec2 u;uniform sampler2D a;uniform vec2 d;void main(){float s=0.,w=0.;for(int i=-7;i<=7;i++){float f=float(i),g=exp(-f*f/18.);s+=texture2D(a,u+d*f).r*g;w+=g;}gl_FragColor=vec4(s/w);}';
  var q=new T.Mesh(new T.PlaneGeometry(2,2)),s=new T.Scene();q.frustumCulled=false;s.add(q);
  return{q:q,s:s,cam:new T.OrthographicCamera(-1,1,1,-1,0,1),mask:rt(),a:rt(),b:rt(),c:rt(),e:rt(),t:new T.WebGLRenderTarget(24,24,{depthBuffer:false}),px:new Uint8Array(2304),w:0,h:0,flat:new T.MeshBasicMaterial({color:0xffffff,side:T.DoubleSide,toneMapped:false,fog:false,depthTest:false,depthWrite:false}),
   blur:sh(blur,{a:{value:null},d:{value:new T.Vector2()}}),
   mix:sh('varying vec2 u;uniform sampler2D m,n,f;uniform float l,p;void main(){float k=texture2D(m,u).r,b=texture2D(n,u).r,w=texture2D(f,u).r;float o=b*(1.-k),i=k*(1.-b);vec3 g=vec3(1.,.74,.12)*(o*1.9+w*(1.-k)*.75*p+k*(.07+.09*p))+vec3(1.,.92,.62)*i*1.25;gl_FragColor=vec4(g*l,l*.30*(1.-k)*(1.-min(1.,w*1.6)));}',
    {m:{value:null},n:{value:null},f:{value:null},l:{value:0},p:{value:1}},{transparent:true,blending:T.CustomBlending,blendEquation:T.AddEquation,blendSrc:T.OneFactor,blendDst:T.OneMinusSrcAlphaFactor,blendSrcAlpha:T.ZeroFactor,blendDstAlpha:T.OneFactor})};
}
var fly=document.documentElement.classList.contains('fly'),say=null,said='',en=(new URLSearchParams(location.search).get('lang')||document.documentElement.lang||'en').slice(0,2)==='en';
if(fly){say=document.createElement('div');say.id='say';say.appendChild(document.createElement('b'));document.body.appendChild(say)}
function words(cue,s,p){ // the sentence being spoken, with the spoken part in gold
  var n=window.__cip.nar[s];if(!n)return;var at=cue?cue[1]:Math.max(0,Math.min(n.length-1,Math.floor(p*n.length))),a=0,b=n.length,m,re=/[.!?\u3002]\s*/g;if(!en&&cue)at=Math.floor(cue[0]*n.length);
  while(m=re.exec(n)){if(m.index+m[0].length<=at)a=m.index+m[0].length;else{b=m.index+1;break}}
  var id=s+'|'+a+'|'+(cue?cue[1]:'');if(id===said)return;said=id;
  if(fly){var el=say.firstChild;if(cue&&en){var k=document.createElement('mark');k.textContent=n.slice(cue[1],cue[1]+cue[2]);el.replaceChildren(n.slice(a,cue[1]),k,n.slice(cue[1]+cue[2],b))}else el.textContent=n.slice(a,b).trim();el.className=b-a>92?'long':''}
  else{var e=document.getElementById('sub');if(e&&en&&e.textContent===n){if(!cue){e.textContent=n;return}var q=document.createElement('mark');q.textContent=n.slice(cue[1],cue[1]+cue[2]);e.replaceChildren(n.slice(0,cue[1]),q,n.slice(cue[1]+cue[2]))}}
}
// ---- drone: circles the part being discussed from above ----
function damp(o,k,to,T,dt){var w=2/T,x=w*dt,e=1/(1+x+.48*x*x+.235*x*x*x),c=o[k]-to,v=o['v'+k]||0,t=(v+w*c)*dt;o['v'+k]=(v-w*t)*e;o[k]=to+(c+t)*e}
function box(T,L){var b=new T.Box3(),q=new T.Box3();L.forEach(function(o){var u=o;while(u){if(!u.visible)return;u=u.parent}q.setFromObject(o);if(!q.isEmpty()&&isFinite(q.min.x))b.union(q)});return b}
var D={on:false,x:0,y:0,z:0,d:0,a:0,e:0},whole=null,aim=null,aimKey='',aimAt=0,rest=0,az=0,lastS=-1;
function pick(line,s){var i=want&&+want.split('.')[0]===s?+want.split('.')[1]:0;return line[i]?[s,i]:null}
// ---- name wrapped round the part ----
var NS='http://www.w3.org/2000/svg',svg=null,rings=[];
function wrap(T,cam,c,cue,dt){
  var host=document.getElementById('view');if(!svg){svg=document.createElementNS(NS,'svg');svg.id='wrapr';host.appendChild(svg)}
  var show=key&&seen&&lvl>0;svg.style.opacity=show?lvl:0;if(!show)return;var W=host.clientWidth,H=host.clientHeight;
  if(svg.dataset.k!==key){svg.dataset.k=key;svg.replaceChildren();var multi=cue[3].length>2;
    if(cue[3].length===2){multi=!!(function(){var q=cue[3].map(function(x){return box(T,on.filter(function(o){return partOf(o)===x[0]}))}),c=[new T.Vector3(),new T.Vector3()],z=[new T.Vector3(),new T.Vector3()];if(!q[0].isEmpty()&&!q[1].isEmpty()){q.forEach(function(b,k){b.getCenter(c[k]);b.getSize(z[k])});return c[0].distanceTo(c[1])<.75*(z[0].length()+z[1].length())/2*1.3}}())} // parts on top of each other share one ring
    rings=(multi?[cue[3]]:cue[3].map(function(x){return[x]})).map(function(sp,i){
      var ids=sp.map(function(x){return x[0]}),one=cue[4].length===cue[3].length?cue[4][i]:!cue[3][1]&&cue[4].length===1?cue[4][0]:-1,name=one>=0&&c.labs[one]?c.labs[one].d.textContent:c.parts[ids[0]]?c.parts[ids[0]].n:'';
      if(multi)name=c.nar[+key.split('.')[0]].substr(cue[1],cue[2]);name=name.charAt(0).toUpperCase()+name.slice(1);
      var L=on.filter(function(o){return ids.indexOf(partOf(o))>=0}),g=document.createElementNS(NS,'g'),mk=function(k){var p=document.createElementNS(NS,'path');p.setAttribute('class',k);p.setAttribute('pathLength','100');g.appendChild(p);return p};
      var k=mk('k'),f=mk('g'),arc=mk('t'),t=document.createElementNS(NS,'text'),tp=document.createElementNS(NS,'textPath');arc.id='arc'+i;arc.style.stroke='none';tp.setAttribute('href','#arc'+i);tp.setAttribute('startOffset','50%');tp.textContent=name;t.appendChild(tp);g.appendChild(t);svg.appendChild(g);
      return{L:L,k:k,f:f,arc:arc,t:t,g:g,name:name,b:null,at:0,r:null}})}
  var now=performance.now(),age=(now-born)/1000,v=new T.Vector3(),fs=W<700?16:18,used=[];
  rings.forEach(function(R){
    if(!R.b||now-R.at>300){R.b=box(T,R.L);R.at=now}if(R.b.isEmpty()){R.g.style.display='none';return}
    var x0=1e9,x1=-1e9,y0=1e9,y1=-1e9,bad=false;for(var i=0;i<8;i++){v.set(i&1?R.b.max.x:R.b.min.x,i&2?R.b.max.y:R.b.min.y,i&4?R.b.max.z:R.b.min.z).project(cam);if(v.z>1)bad=true;var X=(v.x*.5+.5)*W,Y=(-v.y*.5+.5)*H;x0=Math.min(x0,X);x1=Math.max(x1,X);y0=Math.min(y0,Y);y1=Math.max(y1,Y)}
    if(bad||x1<0||x0>W||y1<0||y0>H){R.g.style.display='none';return}R.g.style.display='';
    var len=R.name.length*fs*.56+14,q={x:(x0+x1)/2,y:(y0+y1)/2,rx:Math.max((x1-x0)*.54+10,len/2.5,38),ry:Math.max((y1-y0)*.54+10,24)};
    q.rx=Math.min(q.rx,W*.46);q.ry=Math.min(q.ry,H*.40);q.x=Math.max(q.rx+8,Math.min(W-q.rx-8,q.x));q.y=Math.max(q.ry+8,Math.min(H-q.ry-8,q.y));
    if(!R.r)R.r=q;else{var e=1-Math.exp(-dt*9);for(var z in q)R.r[z]+=(q[z]-R.r[z])*e}
    var r=R.r,top=r.y-r.ry-fs-8>4;used.forEach(function(u){if(Math.abs(u[0]-r.x)<u[2]&&Math.abs(u[1]-(r.y-r.ry))<fs*1.8)top=false});used.push([r.x,top?r.y-r.ry:r.y+r.ry,len]);
    if(!top&&r.y+r.ry+fs+8>H){top=true;r.y=Math.max(r.y,r.ry+fs+12)}
    var full='M'+(r.x-r.rx)+' '+r.y+'a'+r.rx+' '+r.ry+' 0 1 1 '+2*r.rx+' 0a'+r.rx+' '+r.ry+' 0 1 1 '+-2*r.rx+' 0',o=top?7:0,ax=r.rx+o,ay=r.ry+o;
    R.k.setAttribute('d',full);R.f.setAttribute('d',full);var dr=still?100:Math.min(100,age/.55*100);R.k.style.strokeDasharray=R.f.style.strokeDasharray=dr+' 100';
    if(top)R.arc.setAttribute('d','M'+(r.x-ax)+' '+r.y+'A'+ax+' '+ay+' 0 0 1 '+(r.x+ax)+' '+r.y);else{ax+=fs+3;ay+=fs+3;R.arc.setAttribute('d','M'+(r.x-ax)+' '+r.y+'A'+ax+' '+ay+' 0 0 0 '+(r.x+ax)+' '+r.y)}
    R.t.style.opacity=still?1:Math.max(0,Math.min(1,(age-.25)/.3));
  });
}
var G=window.SG_GLOW={cues:Q,force:null,
drone:function(T,scene,cam,ctl,t,s,dt){
  var c=window.__cip,line=Q[s];if(!fly||!c||!line||still)return;var now=performance.now();if(!D.on){D.on=true;c.setCam(false);var el=document.querySelector('#view canvas');el.addEventListener('pointerdown',function(){rest=1e15});addEventListener('pointerup',function(){rest=performance.now()+3500})}
  if(!whole){var all=[];scene.traverse(function(o){if(o.isMesh&&partOf(o)!==undefined)all.push(o)});whole=box(T,all);var z=whole.getSize(new T.Vector3());whole.R=Math.max(1,z.length()/2)}
  if(now<rest){aimKey='';D.d=0;return}
  var ck=pick(line,s),k=ck?ck.join('.'):'w';
  if(k!==aimKey||now-aimAt>(aim&&aim.ok?700:200)){aimAt=now;aimKey=k;var L=ck?find(T,scene,Q[s][ck[1]],k):[],b=box(T,L),ok=!b.isEmpty();if(!ok)b=whole;var ce=b.getCenter(new T.Vector3()),sz=b.getSize(new T.Vector3()).length()/2;
    if(s===0){sz=Math.max(sz,whole.R*.55);var wc=whole.getCenter(new T.Vector3());ce.lerp(wc,.35)}aim={c:ce,r:Math.max(sz,whole.R*.15),ok:ok}}
  if(s!==lastS){lastS=s;var st=c.stages[s],v=c.camAt((st.t0+st.t1)/2),w=Math.atan2(v[0].x-v[1].x,v[0].z-v[1].z);var cur=D.d?az:w-.35;while(w-cur>Math.PI)w-=2*Math.PI;while(w-cur<-Math.PI)w+=2*Math.PI;az=w-.3}
  az+=dt*.16; // slow circle
  var half=Math.min(cam.fov*Math.PI/360,Math.atan(Math.tan(cam.fov*Math.PI/360)*cam.aspect)),far=aim.r/Math.sin(half)*(s===0?.92:1.18),up=s===0?.62:.78; // about 45 degrees above
  if(!D.d){D.d=far*1.5;D.a=az-.4;D.e=1.15;D.x=aim.c.x;D.y=aim.c.y;D.z=aim.c.z}
  var hop=Math.min(1,Math.hypot(D.x-aim.c.x,D.z-aim.c.z)/Math.max(1,far)); // rise a little while flying across
  damp(D,'x',aim.c.x,1.0,dt);damp(D,'y',aim.c.y,1.0,dt);damp(D,'z',aim.c.z,1.0,dt);damp(D,'d',far*(1+hop*.35),1.2,dt);damp(D,'a',az,1.6,dt);damp(D,'e',up+hop*.12,1.2,dt);
  var h=Math.cos(D.e)*D.d;ctl.target.set(D.x,D.y,D.z);cam.position.set(D.x+Math.sin(D.a)*h,Math.max(.6,D.y+Math.sin(D.e)*D.d),D.z+Math.cos(D.a)*h);cam.lookAt(ctl.target);cam.updateMatrixWorld();
},frame:function(T,r,scene,cam,t,s,dt){
  var c=window.__cip,line=Q[s];if(!c||!line)return;
  var st=c.stages[s],p=window.SG_POS?window.SG_POS(s):null;if(p===null)p=(t-st.t0-.3)/Math.max(1,(st.t1-st.t0)*.9);
  var n=-1;for(var i=0;i<line.length;i++)if(p>=line[i][0]-.03)n=i;if(G.force){s=G.force[0];n=G.force[1];line=Q[s]}
  if(t<.25&&!G.force)n=-1;
  var now=performance.now(),k=n<0?'':s+'.'+n;
  if(k!==want&&(now-born>800||!key||k.split('.')[0]!==want.split('.')[0]||G.force))want=k;
  if(want!==key){lvl-=dt/.18;if(lvl<=0||!key){ // the old part goes dark first, then the next one lights
    lvl=0;on.forEach(function(o){o.layers.disable(5)});c.labs.forEach(function(l){l.d.classList.remove('now')});key=want;born=now;looked=0;seen=false;
    if(key){var y=key.split('.'),cue=Q[+y[0]][+y[1]];on=find(T,scene,cue,key);on.forEach(function(o){o.layers.enable(5)});cue[4].forEach(function(i){c.labs[i]&&c.labs[i].d.classList.add('now')});}else on=[];document.getElementById('labels').classList.toggle('hot',!!key)}}
  else if(key){ // no dimming while the part is still out of the picture
    lvl=seen?Math.min(1,lvl+dt/.3):Math.max(0,lvl-dt/.3)}
  if(!key||!on.length||lvl<=0&&now-looked<150){words(key?Q[+key.split('.')[0]][+key.split('.')[1]]:null,s,p);wrap(T,cam,c,null,dt);return}
  var cu=Q[+key.split('.')[0]][+key.split('.')[1]];words(cu,+key.split('.')[0],p);wrap(T,cam,c,cu,dt);
  K=K||kit(T);var sz=r.getDrawingBufferSize(new T.Vector2()),w=Math.max(2,sz.x>>1),h=Math.max(2,sz.y>>1);
  if(K.w!==w||K.h!==h){K.w=w;K.h=h;K.mask.setSize(w,h);K.a.setSize(w,h);K.b.setSize(w,h);K.c.setSize(w>>2,h>>2);K.e.setSize(w>>2,h>>2)}
  var bg=scene.background,ov=scene.overrideMaterial,ml=cam.layers.mask,ac=r.autoClear,su=r.shadowMap.autoUpdate,mu=scene.matrixWorldAutoUpdate,cc=r.getClearColor(new T.Color()),ca=r.getClearAlpha(),tg=r.getRenderTarget();
  try{
    scene.background=null;scene.overrideMaterial=K.flat;cam.layers.set(5);r.shadowMap.autoUpdate=false;scene.matrixWorldAutoUpdate=false;r.autoClear=true;r.setClearColor(0,0);
    r.setRenderTarget(K.mask);r.clear();r.render(scene,cam);
    var px=Math.max(1,h/420),run=function(src,dst,dx,dy){K.q.material=K.blur;K.blur.uniforms.a.value=src.texture;K.blur.uniforms.d.value.set(dx,dy);r.setRenderTarget(dst);r.render(K.s,K.cam)};
    run(K.mask,K.a,.55*px/w,0);run(K.a,K.b,0,.55*px/h);run(K.b,K.c,5*px/w,0);run(K.c,K.e,0,5*px/h);
    if(now-looked>150){looked=now;run(K.e,K.t,0,0);r.readRenderTargetPixels(K.t,0,0,24,24,K.px);seen=K.px.some(function(v,i){return i%4===0&&v>14})} // is any of it in the picture yet?
    var m=K.mix.uniforms,age=(now-born)/1000;m.m.value=K.mask.texture;m.n.value=K.b.texture;m.f.value=K.e.texture;m.l.value=lvl;m.p.value=still?1:1+.35*Math.sin(age*4.2)+Math.exp(-age*3)*.9;
    K.q.material=K.mix;r.setRenderTarget(null);r.autoClear=false;r.render(K.s,K.cam);
  }catch(x){Q=[];console.warn('glow',x)}
  scene.background=bg;scene.overrideMaterial=ov;cam.layers.mask=ml;r.shadowMap.autoUpdate=su;scene.matrixWorldAutoUpdate=mu;r.setClearColor(cc,ca);r.autoClear=ac;r.setRenderTarget(tg);
}};
})();
