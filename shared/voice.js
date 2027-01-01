// Recorded narration. Stands in for the browser's own speech, so every device hears the same voice.
// Clips: ../vo/<machine>-<stage>.mp3. If a clip cannot play, the device voice reads the line instead.
(function(){
var DUR={"ball":[8.7,7.45,9.09,9.18,7.83,9.48,7.06],"boiler":[7.56,4.39,7.51,5.62,6.36,6.2],"cip":[7.83,9.32,13.79,9.47,11.07,10.06,9.6],"crush":[6.47,5.78,5.78,8.08,8.23,4.2],"elution":[8.73,7.03,7.61,10.23,8.38,8.12],"fuel":[7.38,5.27,5.44,6.49,5.8,4.74],"hammer":[11.95,7.23,8.37,7.2,7.83,8.87,7.53],"hydro":[7.25,6.16,5.59,5.35,5.33,5.52],"jaw":[10.99,7.57,8.75,10.37,8.27,7.14,7.17],"pachuka":[8.24,5.79,7.97,8.2,4.97,5.1],"round":[10.3,7.91,8.8,9.54,9.13,7.96,8.68],"shed":[6.68,6.55,6.08,5.49,5.89,5.29],"shop":[8.38,5.09,5.38,5.99,6.75,4.31],"smelt":[4.14,7.22,7.4,7.27,7.76,6.34],"stamp":[11.09,8.75,9.64,11.54,9.19,9.22,8.96],"tilt":[7.94,5.3,6.6,7.32,5.76,5.55],"vat":[11.2,9.28,9.67,9.92,10.98,10.2,10.51]};
var lang='en';try{lang=localStorage.getItem('sgLang')||'en'}catch(e){}
if(lang!=='en'&&!document.documentElement.hasAttribute('data-en'))return; // other languages keep the device voice
var id=(location.pathname.match(/([a-z]+)\/(?:index\.html)?$/)||[])[1],D=DUR[id];if(!D)return;
if(!window.SpeechSynthesisUtterance)window.SpeechSynthesisUtterance=function(t){this.text=t};
var dev=window.speechSynthesis||null,el=null,cur=-1,tok=0,did=-1;
try{el=parent!==window&&parent.sgVoice||null}catch(e){}
if(!el)el=new Audio();
function url(j){return new URL('../vo/'+id+'-'+j+'.mp3',document.baseURI).href}
window.SG_VO={
 getVoices:function(){return[{name:'Recorded voice',lang:'en-US'}]},
 addEventListener:function(){},
 cancel:function(){tok++;cur=-1;did=-1;try{el.pause()}catch(e){}if(dev)dev.cancel()},
 speak:function(u){
  var c=window.__cip,j=c?c.nar.indexOf(u.text):-1;if(j<0)return;
  var my=++tok,sp=document.getElementById('spd');cur=j;
  function fail(){if(my!==tok)return;cur=-1;if(dev)try{dev.speak(u)}catch(e){}}
  el.onended=function(){if(my===tok){cur=-1;did=j}};el.onerror=fail;
  el.src=url(j);el.playbackRate=el.defaultPlaybackRate=sp&&+sp.value>1?1.25:1;
  var p=el.play();if(p&&p.catch)p.catch(function(e){if(e&&e.name!=='AbortError')fail()});
  if(j+1<D.length)fetch(url(j+1)).catch(function(){});
 }};
// How far through line j the voice is (0 to 1), or null when it is not reading that line.
window.SG_POS=function(j){return cur===j?(el.currentTime||0)/D[j]:did===j?1:null};
// Ease the picture down so a long line finishes before the next stage begins.
window.SG_RATE=function(t,end,speed){if(cur<0)return 1;
 var left=D[cur]-(el.ended?D[cur]:el.currentTime||0);left=left/(el.playbackRate||1)+.35;
 return Math.max(.3,Math.min(1,(end-t)/left/(speed||1)))};
addEventListener('pagehide',function(){try{el.pause()}catch(e){}});
})();
