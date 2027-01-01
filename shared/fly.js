// Fly-through mode (?fly=1): full-screen view, guided camera, narration captions. Used by the hub.
(function(){var q=new URLSearchParams(location.search);if(!q.get('fly'))return;
var cut=q.get('cut'),mute=q.get('mute');document.documentElement.classList.add('fly');if(q.get('book')){document.documentElement.classList.add('book')}
var sp=document.getElementById('intro');if(sp)sp.remove();
var l=document.getElementById('load');if(l){l.style.visibility='visible';l.textContent='Loading…'}
function say(m){try{parent.postMessage({sg:m},'*')}catch(e){}}
var n=0,w=setInterval(function(){var c=window.__cip;if(!c){if(++n>600)clearInterval(w);return}clearInterval(w);
 c.setCam&&c.setCam(true);c.start(!mute);say('start');var j=false,done=false,s=document.getElementById('scrub');
 setInterval(function(){var t=+s.value;if(cut&&!j&&t>c.stages[0].t1-.12){j=true;c.seek(c.stages[3].t0+.05)}
  if(!done&&(t>59.5||cut&&j&&t>c.stages[3].t1-.12)){done=true;say('end')}if(done&&t<5&&!cut)done=false},120)},100);
})();
