/* Precio según la fecha, movimiento de la página y armador del pedido */
(function(){
  var $=function(i){return document.getElementById(i)},$$=function(s){return [].slice.call(document.querySelectorAll(s))};
  var calm=matchMedia('(prefers-reduced-motion: reduce)').matches,fino=matchMedia('(hover:hover) and (pointer:fine)').matches;
  function wa(a,m){a.href='https://wa.me/51932024404?text='+encodeURIComponent(m);a.target='_blank';a.rel='noopener'}
  $$('[data-wa]').forEach(function(a){wa(a,a.dataset.wa)});

  /* Fechas en hora de Lima (UTC-5). Al terminar la preventa la página cambia sola a S/149; al empezar el taller, cierra la inscripción. */
  var PREV=Date.UTC(2027,0,16,5),TALLER=Date.UTC(2027,0,23,14);
  function fecha(){var n=Date.now(),e=n<PREV?'pre':n<TALLER?'reg':'fin';document.documentElement.dataset.fase=e;
    var q=PREV-n,d=Math.floor(q/864e5),h=Math.floor(q/36e5)%24,m=Math.floor(q/6e4)%60,s=Math.floor(q/1e3)%60;
    if(e=='pre')[['cd',d],['ch',h],['cm',m],['cs',s]].forEach(function(a){var x=$(a[0]),v=String(a[1]).padStart(2,'0');if(x.textContent!==v)x.textContent=v});
    if(e!='pre')$$('[data-precio]').forEach(function(x){x.textContent='S/149'});
    if(e=='fin')$$('[data-reserva]').forEach(function(a){a.lastElementChild?a.querySelector('.tx').textContent='Avísame de la próxima fecha':a.textContent='Próxima fecha';wa(a,'Hola Jhon, quiero saber la próxima fecha del taller Crea tu clase interactiva con IA.')})}
  fecha();setInterval(fecha,1000);

  /* Luz */
  $('luz').onclick=function(){ponLuz((luz+1)%LUZ.length);try{localStorage.setItem('taller-luz',String(luz))}catch(e){}document.dispatchEvent(new Event('luz'))};

  /* Avance de lectura y sección activa */
  var secs=$$('.lk a').map(function(a){return[a,document.querySelector(a.hash)]}),pr=$('avance'),tl=$('rows'),ln=$('linea'),tick=0;
  function scroll(){tick=0;var y=scrollY,h=document.documentElement.scrollHeight-innerHeight;pr.style.transform='scaleX('+(h>0?y/h:0)+')';var on=null;secs.forEach(function(s){if(s[1].getBoundingClientRect().top<innerHeight*.4)on=s[0]});secs.forEach(function(s){s[0].classList.toggle('on',s[0]===on)});
    var r=tl.getBoundingClientRect(),k=Math.max(0,Math.min(1,(innerHeight*.62-r.top)/r.height));ln.style.transform='scaleY('+k+')';[].forEach.call(tl.querySelectorAll('li'),function(l){l.classList.toggle('on',l.getBoundingClientRect().top<innerHeight*.62)})}
  addEventListener('scroll',function(){if(!tick)tick=requestAnimationFrame(scroll)},{passive:true});addEventListener('resize',scroll);

  /* Las tarjetas de la portada se arrastran y siguen al cursor */
  $$('.fc').forEach(function(c){var s=null,x=0,y=0;c.addEventListener('pointerdown',function(e){s={x:e.clientX-x,y:e.clientY-y};c.setPointerCapture(e.pointerId);c.classList.add('g')});c.addEventListener('pointermove',function(e){if(!s)return;x=e.clientX-s.x;y=e.clientY-s.y;c.style.translate=x+'px '+y+'px'});['pointerup','pointercancel'].forEach(function(n){c.addEventListener(n,function(){s=null;x=y=0;c.style.translate='';c.classList.remove('g')})})});
  if(fino&&!calm){var art=$('art'),cu=$('cur');cu.hidden=false;addEventListener('pointermove',function(e){cu.style.transform='translate('+e.clientX+'px,'+e.clientY+'px)';var a=(e.clientX/innerWidth-.5),b=(e.clientY/innerHeight-.5);art.style.setProperty('--px',a*-22+'px');art.style.setProperty('--py',b*-14+'px')},{passive:true});
    $$('.tilt').forEach(function(c){c.addEventListener('pointermove',function(e){var r=c.getBoundingClientRect();c.style.transform='perspective(900px) rotateX('+((e.clientY-r.top)/r.height-.5)*-7+'deg) rotateY('+((e.clientX-r.left)/r.width-.5)*7+'deg)'});c.addEventListener('pointerleave',function(){c.style.transform=''})})}
  if(!calm){var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}})},{threshold:.12});$$('.up').forEach(function(e){if(e.getBoundingClientRect().top>innerHeight)io.observe(e);else e.classList.add('in')})}else $$('.up').forEach(function(e){e.classList.add('in')});

  /* Armador del pedido */
  var H={laboratorio:['El laboratorio cerrado','Hay que reunir tres cifras para abrir la puerta de un laboratorio.'],museo:['El museo de noche','Tres piezas de un museo cambiaron de lugar y hay que devolverlas antes de que abra.'],nave:['La nave sin energía','Una nave perdió energía y cada reto resuelto enciende un motor.'],detective:['El caso sin resolver','Un detective necesita tres pruebas para cerrar un caso.']},
    M={probar:'Arrastrar elementos y ver qué pasa al combinarlos.',clasificar:'Arrastrar tarjetas al grupo que les corresponde.',ordenar:'Poner los pasos en el orden correcto.',decidir:'Elegir qué hacer en un caso y ver la consecuencia.'};
  var S={n:'primaria',h:'museo',m:'clasificar'},pd=$('pedido'),ty=0;
  function txt(){var a=$('tema').value.trim()||'(escribe tu tema)',b=$('fallo').value.trim()||'(escribe el error más común)';
    return'Crea un juego educativo en una sola página web (HTML) para estudiantes de '+S.n+'.\n\nTema: '+a+'.\nHistoria: '+H[S.h][1]+'\nCómo se juega: '+M[S.m]+'\nError común que debe trabajar: '+b.replace(/\.$/,'')+'.\n\nReglas:\n• Tres retos cortos, uno por pantalla.\n• Si falla, explica el porqué en una frase y deja intentar otra vez.\n• No muestres la respuesta correcta.\n• Debe funcionar con el dedo en un celular y con el mouse.\n• No pidas datos personales.'}
  function pinta(anim){var s=txt(),a=$('tema').value.trim();$$('.esc').forEach(function(e){e.classList.toggle('on',e.dataset.h==S.h)});$('pt').textContent=H[S.h][0];$('ps').textContent=(a||'Tu tema')+' · '+S.n;
    wa($('mio'),'Hola Jhon, quiero crear en el taller un juego sobre '+(a||'mi curso')+' para '+S.n+', con la historia «'+H[S.h][0]+'». ¿Me cuentas '+(Date.now()<TALLER?'cómo separo mi vacante?':'cuándo es la próxima fecha?'));
    clearInterval(ty);if(!anim||calm){pd.textContent=s;return}var i=0;ty=setInterval(function(){i+=9;pd.textContent=s.slice(0,i);if(i>=s.length)clearInterval(ty)},16)}
  function marca(){$$('[data-g]').forEach(function(b){b.setAttribute('aria-pressed',S[b.dataset.g]===b.dataset.v)})}
  $$('[data-g]').forEach(function(b){b.onclick=function(){S[b.dataset.g]=b.dataset.v;marca();pinta(1);guarda()}});
  ['tema','fallo'].forEach(function(i){$(i).addEventListener('input',function(){if(i=='tema'&&$('fallo').value===$('fallo').defaultValue)$('fallo').value='';pinta(0);guarda()})});
  $('copia').onclick=function(){var b=this;function ok(m){b.textContent=m;setTimeout(function(){b.textContent='Copiar pedido'},1800)}var s=txt();(navigator.clipboard?navigator.clipboard.writeText(s):Promise.reject()).then(function(){ok('¡Copiado!')},function(){getSelection().selectAllChildren(pd);ok('Texto seleccionado: cópialo')})};
  function est(){return{S:S,t:$('tema').value,f:$('fallo').value}}
  function guarda(){var h=self.claude&&self.claude.hot;if(h&&h.snapshot)h.snapshot(est)}
  function carga(d){if(d&&d.S&&H[d.S.h]&&M[d.S.m]){S=d.S;$('tema').value=d.t;$('fallo').value=d.f}marca();pinta(0)}
  carga();var hh=self.claude&&self.claude.hot;if(hh&&hh.ready)hh.ready(carga);
  scroll();
})();
