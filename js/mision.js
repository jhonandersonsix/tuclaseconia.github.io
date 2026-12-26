/* Misión «Gota y la puerta»: tres experimentos sobre el ciclo del agua y una puerta que se abre deslizando.
   Se juega arrastrando Calor o Frío sobre la escena; también con un toque o con el teclado. */
(function(){
  var $=function(i){return document.getElementById(i)};
  var cv=$('cv'),g=cv.getContext('2d'),stage=$('stage'),tools={sol:$('t-sol'),frio:$('t-frio')};
  var calm=matchMedia('(prefers-reduced-motion: reduce)').matches;
  var W=1000,H=520,K=1,col=[],parts=[],esc='intro',t=0,last=0,vis=false,raf=0;
  var p=0,ice=0,hot=0,cloud=0,rain=0,open=0,openTo=0,done=false,msgLock=0,t0=0,fails=0,used={},act=null,snd=false,ac=null;
  var TXT={
    e1:['Reto 1 de 3','Haz desaparecer el charco','Arrastra Calor o Frío hasta el charco y mira qué le pasa a Gota.'],
    e2:['Reto 2 de 3','Moja el vaso por fuera','Gota ahora es vapor y flota en el aire. ¿Qué necesita el vaso para atraparla?'],
    e3:['Reto 3 de 3','Haz llover sobre la planta','Aquí necesitas las dos herramientas. Empieza por el mar.'],
    puerta:['Última prueba','Desliza la puerta','Ya tienes las tres cifras. Arrastra la puerta hacia un lado.']};
  var FIN={
    e1:['Evaporación','El calor convirtió el agua líquida en vapor. No desapareció: ahora está en el aire.','4'],
    e2:['Condensación','El vapor del aire tocó el vidrio frío y volvió a ser líquido. El agua no atravesó el vaso.','7'],
    e3:['Precipitación','El vapor subió, formó una nube y, al enfriarse, las gotas crecieron hasta caer.','2']};

  function colores(){var s=getComputedStyle(document.documentElement);col=[];for(var i=1;i<8;i++)col.push(s.getPropertyValue('--s'+i).trim())}
  function size(){var r=stage.getBoundingClientRect(),d=Math.min(devicePixelRatio||1,2);W=r.width<620?520:1000;K=r.width/W;H=r.height/K;cv.width=r.width*d;cv.height=r.height*d;g.setTransform(d*K,0,0,d*K,0,0)}
  function spec(x0,y0,x1,y1){var q=g.createLinearGradient(x0,y0,x1,y1);[0,2,4,6].forEach(function(c,i){q.addColorStop(i/3,col[c])});return q}
  function L(a,b,k){return a+(b-a)*k} function cl(v){return Math.max(0,Math.min(1,v))}
  function tono(f,d,ty,v){if(!snd)return;ac=ac||new (window.AudioContext||window.webkitAudioContext)();var o=ac.createOscillator(),a=ac.createGain(),n=ac.currentTime;o.type=ty||'sine';o.frequency.setValueAtTime(f,n);a.gain.setValueAtTime(v||.06,n);a.gain.exponentialRampToValueAtTime(.0001,n+d);o.connect(a).connect(ac.destination);o.start(n);o.stop(n+d)}

  /* ---- Piezas dibujadas ---- */
  function rr(x,y,w,h,r){g.beginPath();g.roundRect(x,y,w,h,r)}
  function cara(x,y,s,m){ // m: feliz, calor, frio
    var bl=(t%4)<.12?.15:1;g.fillStyle='#0B0B0D';
    g.beginPath();g.ellipse(x-s*.3,y,s*.1,s*.15*bl,0,0,7);g.ellipse(x+s*.3,y,s*.1,s*.15*bl,0,0,7);g.fill();
    g.strokeStyle='#0B0B0D';g.lineWidth=s*.08;g.lineCap='round';g.beginPath();
    if(m=='frio'){g.moveTo(x-s*.2,y+s*.36);for(var i=1;i<5;i++)g.lineTo(x-s*.2+i*s*.1,y+s*(i%2?.3:.38))}
    else if(m=='calor')g.ellipse(x,y+s*.34,s*.1,s*.13,0,0,7);
    else g.arc(x,y+s*.2,s*.2,.25,Math.PI-.25);
    g.stroke()}
  function gota(x,y,s,m,al){g.save();g.globalAlpha=al==null?1:al;if(m=='frio')x+=Math.sin(t*50)*1.6;
    var q=g.createLinearGradient(x-s,y-s,x+s,y+s);q.addColorStop(0,'#d3f6ff');q.addColorStop(.35,col[1]);q.addColorStop(1,col[2]);
    g.fillStyle=q;g.beginPath();g.moveTo(x,y-s*1.55);g.bezierCurveTo(x+s*.35,y-s*.9,x+s,y-s*.45,x+s,y+s*.12);g.arc(x,y+s*.12,s,0,Math.PI);g.bezierCurveTo(x-s,y-s*.45,x-s*.35,y-s*.9,x,y-s*1.55);g.fill();
    g.fillStyle='rgba(255,255,255,.65)';g.beginPath();g.ellipse(x-s*.5,y-s*.35,s*.12,s*.28,.5,0,7);g.fill();cara(x,y,s,m);g.restore()}
  function vapor(x,y,s,al,f){g.save();g.globalAlpha=al;g.fillStyle='#e9e6ff';g.beginPath();[[0,0,1],[-.85,.25,.7],[.85,.22,.72],[-.35,-.5,.7],[.45,-.45,.62]].forEach(function(c){g.moveTo(x+c[0]*s+c[2]*s,y+c[1]*s);g.arc(x+c[0]*s,y+c[1]*s,c[2]*s,0,7)});g.fill();if(f)cara(x,y,s,'feliz');g.restore()}
  function nube(x,y,s,o){g.save();g.globalAlpha=cl(s*1.4);var k=70*s,v=Math.round(L(236,120,o)),q=g.createLinearGradient(0,y-k,0,y+k);q.addColorStop(0,'rgb('+v+','+v+','+(v+12)+')');q.addColorStop(1,'rgb('+(v-70)+','+(v-66)+','+(v-30)+')');g.fillStyle=q;g.beginPath();[[0,0,1],[-1.05,.25,.68],[1.05,.22,.72],[-.5,-.5,.7],[.52,-.42,.66]].forEach(function(c){g.moveTo(x+c[0]*k+c[2]*k,y+c[1]*k);g.arc(x+c[0]*k,y+c[1]*k,c[2]*k,0,7)});g.fill();if(s>.6)cara(x,y+4,k*.55,o>.05&&o<1?'frio':'feliz');g.restore()}
  function aro(x,y,r){if(act||done)return;var k=calm?.5:(t*.7)%1;g.save();g.strokeStyle='#fff';g.setLineDash([7,8]);g.lineWidth=2;g.globalAlpha=.55;g.beginPath();g.ellipse(x,y,r,r*.62,0,0,7);g.stroke();g.setLineDash([]);g.globalAlpha=.4*(1-k);g.beginPath();g.ellipse(x,y,r*(1+k*.35),r*.62*(1+k*.35),0,0,7);g.stroke();g.restore()}
  function suelo(y){var q=g.createLinearGradient(0,0,0,H);q.addColorStop(0,'#2a2556');q.addColorStop(.75,'#3a3372');g.fillStyle=q;g.fillRect(0,0,W,H);q=g.createLinearGradient(0,y,0,H);q.addColorStop(0,'#2a2550');q.addColorStop(1,'#151329');g.fillStyle=q;g.fillRect(0,y,W,H-y);g.fillStyle='#524a94';g.fillRect(0,y,W,2)}
  function ventana(x,y,w,h){g.fillStyle='#1b1838';rr(x-8,y-8,w+16,h+16,12);g.fill();var q=g.createLinearGradient(0,y,0,y+h);q.addColorStop(0,'#5b6ff0');q.addColorStop(1,'#f09ab0');g.fillStyle=q;rr(x,y,w,h,6);g.fill();g.fillStyle='rgba(255,255,255,.55)';[[.3,.36,.09],[.4,.3,.12],[.52,.36,.09]].forEach(function(a){g.beginPath();g.arc(x+w*a[0],y+h*a[1],w*a[2],0,7);g.fill()});g.fillStyle='#1b1838';g.fillRect(x+w/2-3,y,6,h)}
  function luzAmb(){ // la escena se tiñe según la herramienta que se usa
    if(!act)return;var q=g.createRadialGradient(act.x,act.y,10,act.x,act.y,300);q.addColorStop(0,act.k=='sol'?'rgba(255,170,60,.38)':'rgba(110,200,255,.34)');q.addColorStop(1,'transparent');g.fillStyle=q;g.fillRect(0,0,W,H)}
  function add(o){if(parts.length<260)parts.push(o)}
  function drawParts(dt){parts=parts.filter(function(a){a.l-=dt;a.x+=(a.vx+(a.w?Math.sin(t*3+a.f)*18:0))*dt;a.vy+=(a.gr||0)*dt;a.y+=a.vy*dt;if(a.l<=0||(a.fl&&a.y>a.fl))return false;
    g.globalAlpha=cl(a.l*1.6)*(a.o||.6);g.fillStyle=a.c;g.beginPath();a.r2?g.ellipse(a.x,a.y,a.r,a.r2,0,0,7):g.arc(a.x,a.y,a.r,0,7);g.fill();return true});g.globalAlpha=1}
  function rnd(a,b){return a+Math.random()*(b-a)}

  /* ---- Objetivos de cada reto ---- */
  function goals(){var c=W/2,m=H*.6;
    if(esc=='e1')return[{n:'charco',x:c,y:H*.62,r:170}];
    if(esc=='e2')return[{n:'vaso',x:c,y:H*.46,r:170}];
    if(esc=='e3')return[{n:'mar',x:W*.24,y:m+20,r:W*.2},{n:'nube',x:W*.66,y:H*.23,r:W*.2}];
    return[]}
  function meta(){var a=goals();return esc=='e3'&&cloud>=1?a[1]:a[0]}

  function aplica(dt){if(!act||done)return;var hit=null;goals().forEach(function(o){if(Math.hypot(act.x-o.x,(act.y-o.y)*1.1)<o.r)hit=o});act.on=!!hit;if(!hit)return;
    var s=act.k=='sol',v=dt/1.7,n=hit.n;
    if(n=='charco'){if(s){if(ice>0){ice=cl(ice-v*2)}else{p=cl(p+v);if(Math.random()<.6)add({x:hit.x+rnd(-130,130)*(1-p*.7),y:hit.y,vx:0,vy:-rnd(60,120),r:rnd(5,14),l:rnd(.8,1.7),c:'#dcd8ff',o:.35,w:1,f:rnd(0,6)})}}
      else{ice=cl(ice+v*1.2);if(ice>=1)falla('hielo','Se congeló. El agua sigue ahí, ahora como hielo. ¿Qué la haría subir al aire?')}}
    if(n=='vaso'){if(!s){hot=cl(hot-v*2);p=cl(p+v)}else{p=cl(p-v);hot=cl(hot+v*1.2);if(Math.random()<.5)add({x:hit.x+rnd(-50,50),y:hit.y-60,vx:0,vy:-rnd(50,100),r:rnd(4,11),l:rnd(.6,1.3),c:'#ffe1c4',o:.35,w:1,f:rnd(0,6)});if(hot>=1)falla('vaso','El vaso se calentó y por fuera sigue seco. El vapor necesita una superficie muy distinta.')}}
    if(n=='mar'){if(s){if(cloud<1){cloud=cl(cloud+v*.85);if(Math.random()<.7)add({x:hit.x+rnd(-90,90),y:hit.y,vx:(W*.66-hit.x)*.55,vy:-(hit.y-H*.23)*.6,r:rnd(5,13),l:1.6,c:'#dcd8ff',o:.4,w:1,f:rnd(0,6)});if(cloud>=1){$('say').textContent='¡Ya hay nube! Ahora trabaja sobre ella: ¿qué la haría soltar el agua?';tono(660,.25);if(act.auto){suelta();return}}}}
      else{ice=cl(ice+v);if(ice>=1){ice=0;falla('mar','El mar se enfrió, pero no sube vapor. Primero hay que evaporar el agua.')}}}
    if(n=='nube'){if(cloud<1){if(!s||cloud<.05)aviso(cloud<.05?'Todavía no hay nube. Empieza por el mar.':'A la nube le falta vapor. Sigue calentando el mar.')}
      else if(!s){rain=cl(rain+v*.75)}
      else{hot=cl(hot+v*1.2);if(hot>=1){hot=0;cloud=.45;falla('nube','Con más calor la nube se deshizo. Vuelve a formarla y prueba lo contrario.')}}}
    if((esc=='e3'?rain:p)>=1)gana()}
  function aviso(m){$('say').textContent=m}
  function falla(k,m){if(used[k]&&t-used[k]<2)return;if(!used[k]||t-used[k]>2)fails++;used[k]=t;aviso(m);tono(170,.3,'triangle',.09);stage.classList.remove('sh');void stage.offsetWidth;stage.classList.add('sh');suelta()}
  function gana(){done=true;suelta();var f=FIN[esc],i=+esc[1]-1;$('d'+i).textContent=f[2];$('d'+i).parentNode.classList.add('on');[523,659,784].forEach(function(n,k){setTimeout(function(){tono(n,.3)},k*90)});
    chispas(W/2,H*.4,34);aviso('¡Bien! Ganaste la cifra '+f[2]+'.');$('ct').textContent=f[0];$('cp').textContent=f[1];$('next').textContent=esc=='e3'?'Ir a la puerta':'Siguiente reto';
    setTimeout(function(){stage.classList.add('ok');$('next').focus({preventScroll:true})},900)}
  function chispas(x,y,n){if(calm)return;for(var i=0;i<n;i++){var a=rnd(0,6.28),v=rnd(80,330);add({x:x,y:y,vx:Math.cos(a)*v,vy:Math.sin(a)*v-120,gr:420,r:rnd(3,7),l:rnd(.7,1.6),c:col[i%7],o:1})}}

  /* ---- Escenas ---- */
  var DR={e1:function(dt){var c=W/2,y=H*.62,k=1-p;suelo(H*.5);
      g.strokeStyle='#3b3570';g.lineWidth=2;for(var i=-7;i<8;i++){g.beginPath();g.moveTo(c+i*70,H*.5);g.lineTo(c+i*190,H);g.stroke()}[.6,.74,.92].forEach(function(f){g.beginPath();g.moveTo(0,H*f);g.lineTo(W,H*f);g.stroke()});
      ventana(c-W*.42,H*.14,W*.2,H*.25);
      g.fillStyle='#b8563f';rr(c+W*.3,H*.42,62,54,8);g.fill();g.strokeStyle=col[0];g.lineWidth=7;g.lineCap='round';[-26,0,26].forEach(function(d){g.beginPath();g.moveTo(c+W*.3+31,H*.42);g.quadraticCurveTo(c+W*.3+31,H*.32,c+W*.3+31+d,H*.28);g.stroke()});
      luzAmb();
      if(k>.01){g.save();g.translate(c,y+18);g.scale(.25+.75*k,.35+.65*k);var q=g.createLinearGradient(-190,-40,190,40);q.addColorStop(0,ice>.3?'#cfefff':col[0]);q.addColorStop(.5,ice>.3?'#8fd0ff':col[1]);q.addColorStop(1,ice>.3?'#e6f7ff':col[2]);g.fillStyle=q;g.beginPath();g.moveTo(-190,4);g.bezierCurveTo(-180,-46,-70,-40,-20,-46);g.bezierCurveTo(60,-56,176,-44,192,2);g.bezierCurveTo(200,46,90,40,20,50);g.bezierCurveTo(-60,60,-196,48,-190,4);g.fill();
        g.strokeStyle='rgba(255,255,255,.5)';g.lineWidth=2.5;if(ice>.05){g.globalAlpha=ice;[[-90,-10,-40,14],[-40,14,-52,34],[-40,14,20,4],[20,4,48,-26],[20,4,86,18],[86,18,130,6]].forEach(function(a){g.beginPath();g.moveTo(a[0],a[1]);g.lineTo(a[2],a[3]);g.stroke()})}else{var w=(t*.5)%1;g.globalAlpha=1-w;g.beginPath();g.ellipse(0,4,40+w*110,10+w*26,0,0,7);g.stroke()}g.restore()}
      aro(c,y+18,215);
      if(p<.55)gota(c,y-20+Math.sin(t*2.4)*4,38*(1-p*.4),act&&act.on?(act.k=='sol'?'calor':'frio'):ice>.4?'frio':'feliz');
      else vapor(c+Math.sin(t*1.6)*18,L(y-30,H*.24,cl((p-.55)/.45)),32,.92,1)},
    e2:function(dt){var c=W/2,y=H*.68,top=H*.24,h=y-top,w=94;suelo(y);g.fillStyle='#4a3f7e';g.fillRect(0,y,W,18);g.fillStyle='#7468b8';g.fillRect(0,y,W,3);
      ventana(W*.05,H*.08,W*.2,H*.25);
      luzAmb();
      g.save();g.beginPath();g.moveTo(c-w,top);g.lineTo(c+w,top);g.lineTo(c+w*.78,y);g.lineTo(c-w*.78,y);g.closePath();g.fillStyle='rgba(200,225,255,.07)';g.fill();g.clip();
      var q=g.createLinearGradient(0,top,0,y);q.addColorStop(0,p>.2?'#a8e4ff':col[1]);q.addColorStop(1,col[2]);g.fillStyle=q;g.globalAlpha=.8;g.fillRect(c-w,top+h*.26+Math.sin(t*2)*2,w*2,h);g.globalAlpha=1;
      if(p>0)[[-34,.3,.2],[22,.36,-.15],[-8,.56,.35]].forEach(function(a,i){if(p<i*.18)return;g.save();g.translate(c+a[0],top+h*a[1]+Math.sin(t*2+i)*3);g.rotate(a[2]);g.fillStyle='rgba(235,250,255,.78)';rr(-23,-23,46,46,9);g.fill();g.fillStyle='rgba(255,255,255,.8)';rr(-15,-15,12,20,4);g.fill();g.restore()});
      g.restore();
      if(hot>.02){g.globalAlpha=hot*.35;g.fillStyle='#ff7a3c';g.beginPath();g.moveTo(c-w,top);g.lineTo(c+w,top);g.lineTo(c+w*.78,y);g.lineTo(c-w*.78,y);g.fill();g.globalAlpha=1}
      g.strokeStyle='rgba(225,238,255,.75)';g.lineWidth=5;g.lineJoin='round';g.beginPath();g.moveTo(c-w,top);g.lineTo(c-w*.78,y-3);g.lineTo(c+w*.78,y-3);g.lineTo(c+w,top);g.stroke();g.fillStyle='rgba(255,255,255,.28)';rr(c-w*.68,top+24,9,h*.6,5);g.fill();
      aro(c,H*.46,W<600?165:190);
      [[-1,-.2,0],[1,-.35,.12],[-1,.28,.24],[1,.2,.36],[-1,.02,.1],[1,.48,.3]].forEach(function(a,i){var k=cl((p-a[2])/.6),bx=c+a[0]*(w+70+i*12)+Math.sin(t*1.1+i*2)*16,by=H*.46+a[1]*h+Math.cos(t*1.3+i)*12,yy=top+h*(.5+a[1]*.55),gx=c+a[0]*L(w,w*.78,(yy-top)/h),x=L(bx,gx,k),Y=L(by,yy,k)+(k>=1?Math.min(14,(p-1)*0+((t+i)%3)*4):0);
        if(k<.8)vapor(x,Y,i==0?26:15,L(.85,.4,k),i==0);else gota(x,Y,i==0?22:11,'feliz')});
      if(p>.5)for(var j=0;j<14;j++){var sx=j%2?1:-1,yy=top+h*(.14+(j*.061)),gx=c+sx*L(w,w*.78,(yy-top)/h);g.globalAlpha=cl((p-.5)*3);g.fillStyle='#bfeaff';g.beginPath();g.ellipse(gx,yy,4.5,6.5,0,0,7);g.fill()}g.globalAlpha=1},
    e3:function(dt){var m=H*.6,cx=L(W*.36,W*.66,cl(cloud)),cy=H*.23,px=W*.7;
      var q=g.createLinearGradient(0,0,0,m);q.addColorStop(0,'#1c1d52');q.addColorStop(1,'#6a4c93');g.fillStyle=q;g.fillRect(0,0,W,H);
      g.fillStyle='#3a2f6b';g.beginPath();g.moveTo(W*.3,m);g.quadraticCurveTo(W*.45,H*.34,W*.55,H*.42);g.quadraticCurveTo(W*.7,H*.26,W*.84,H*.4);g.quadraticCurveTo(W*.94,H*.34,W,H*.38);g.lineTo(W,m);g.fill();
      luzAmb();
      q=g.createLinearGradient(0,m-10,0,H);q.addColorStop(0,col[1]);q.addColorStop(1,'#1c1c66');g.fillStyle=q;g.beginPath();g.moveTo(0,m);for(var x=0;x<=W*.52;x+=10)g.lineTo(x,m+Math.sin(x*.035+t*2)*6);g.lineTo(W*.52,H);g.lineTo(0,H);g.fill();
      g.strokeStyle='rgba(255,255,255,.28)';g.lineWidth=3;for(var j=0;j<3;j++){g.beginPath();for(x=0;x<W*.42;x+=10)g.lineTo(x,m+38+j*34+Math.sin(x*.03+t*1.6+j*2)*5);g.stroke()}
      g.fillStyle='#4a3350';g.beginPath();g.moveTo(W*.44,H);g.quadraticCurveTo(W*.5,m+4,W*.62,m);g.lineTo(W,m-6);g.lineTo(W,H);g.fill();g.fillStyle=rain>.4?'#3aa57f':'#7a5a5e';g.beginPath();g.moveTo(W*.53,m+13);g.quadraticCurveTo(W*.58,m,W*.64,m-2);g.lineTo(W,m-8);g.lineTo(W,m+8);g.quadraticCurveTo(W*.7,m+8,W*.53,m+13);g.fill();
      var gr=L(.42,1,rain),ty=m+6,hh=Math.min(118,H*.2)*gr,dx=(1-rain)*26;g.strokeStyle=rain>.3?col[0]:'#8b8a5a';g.lineWidth=9;g.lineCap='round';g.beginPath();g.moveTo(px,ty);g.quadraticCurveTo(px,ty-hh*.6,px+dx,ty-hh);g.stroke();
      g.fillStyle=g.strokeStyle;[[-1,.35],[1,.55]].forEach(function(a){g.save();g.translate(px+dx*.2,ty-hh*a[1]);g.rotate(a[0]*L(.9,-.35,rain));g.beginPath();g.ellipse(a[0]*24*gr,0,25*gr,10*gr,0,0,7);g.fill();g.restore()});
      var fl=cl((rain-.5)*2);g.save();g.translate(px+dx,ty-hh);g.fillStyle=fl>0?col[4]:'#8b8a5a';if(fl>0){g.scale(fl,fl);for(j=0;j<7;j++){g.rotate(6.283/7);g.beginPath();g.ellipse(0,-21,11,19,0,0,7);g.fill()}g.fillStyle=col[6];g.beginPath();g.arc(0,0,13,0,7);g.fill()}else{g.beginPath();g.arc(0,0,11,0,7);g.fill()}g.restore();
      if(cloud<.35)gota(W*.24,m+6+Math.sin(t*2)*6,28,act&&act.on?(act.k=='sol'?'calor':'frio'):'feliz',1-cloud*2);
      if(cloud>.02)nube(cx,cy+Math.sin(t*1.2)*4,L(.25,1,cloud)*(1-hot*.4)*(W<600?.8:1),rain);
      if(rain>0&&Math.random()<.9)for(j=0;j<2;j++)add({x:cx+rnd(-85,85),y:cy+44,vx:0,vy:rnd(330,430),r:2.4,r2:9,l:2,c:'#a9dcff',o:.9,fl:m});
      aro(meta().x,meta().y,W<600?100:150)},
    intro:function(dt){puerta(dt)},puerta:function(dt){puerta(dt)}};

  function puerta(dt){var ch=W<600,c=ch?W/2:W*.35,y=H*(ch?.54:.84),dh=Math.min(H*(ch?.46:.7),370),dw=dh*.56,x=c-dw/2,ty=y-dh;open=calm?openTo:L(open,openTo,Math.min(1,dt*7));suelo(y);
    g.fillStyle='#352f68';for(var i=0;i<9;i++)g.fillRect(i*W/8-1,0,2,y);
    g.save();g.globalAlpha=.3+open*.6;g.shadowColor=col[3];g.shadowBlur=60;g.fillStyle=spec(0,ty,0,y);g.fillRect(x+4,ty+4,dw-8,dh-8);g.restore();
    if(open>.02){g.globalAlpha=open*.5;g.fillStyle=spec(0,y,0,H+60);g.beginPath();g.moveTo(x+dw*(1-open),y);g.lineTo(x+dw,y);g.lineTo(x+dw+170*open,H);g.lineTo(x-150*open+dw*(1-open),H);g.fill();g.globalAlpha=1}
    g.fillStyle='#08080c';rr(x-14,ty-14,dw+28,dh+14,8);g.fill();g.fillStyle=spec(0,ty,0,y);g.fillRect(x,ty,dw,dh);
    if(open>.25)gota(c+dw*.12,(ch?y-dh*.55:y-52)-Math.abs(Math.sin(t*4))*26*open,40,'feliz',cl((open-.25)*3));
    var o=-open*dw*.86;g.save();g.beginPath();g.rect(x-14-dw,ty,dw*2+14,dh);g.clip();g.translate(o,0);var q=g.createLinearGradient(x,0,x+dw,0);q.addColorStop(0,'#2a2a36');q.addColorStop(1,'#3b3b4a');g.fillStyle=q;g.fillRect(x,ty,dw,dh);g.fillStyle='rgba(255,255,255,.12)';g.fillRect(x,ty,3,dh);
    g.strokeStyle='#4b4b5c';g.lineWidth=2;rr(x+dw*.16,ty+dh*.5,dw*.68,dh*.4,8);g.stroke();g.fillStyle='#101018';rr(x+dw*.16,ty+dh*.08,dw*.68,dh*.24,8);g.fill();g.stroke();
    g.fillStyle='#0b0b10';rr(x+dw*.16,ty+dh*.36,dw*.68,dh*.1,8);g.fill();g.fillStyle=esc=='puerta'?col[0]:'#8f8fa0';g.font='800 '+dh*.066+'px "Plus Jakarta Sans",sans-serif';g.textAlign='center';g.textBaseline='middle';(esc=='puerta'?'4 7 2':'? ? ?').split(' ').forEach(function(d,i){g.fillText(d,c+(i-1)*dw*.17,ty+dh*.413)});
    g.fillStyle='#d6d6df';rr(x+dw*.9,ty+dh*.52,7,dh*.16,4);g.fill();g.restore();
    if(esc=='puerta'&&openTo<1&&!drag){var k=calm?0:(t*.8)%1;g.globalAlpha=.9*(1-k*.6);g.strokeStyle='#fff';g.lineWidth=6;g.lineCap='round';g.lineJoin='round';[0,24].forEach(function(d){var ax=x+dw*.62-k*50-d;g.beginPath();g.moveTo(ax,ty+dh*.7-13);g.lineTo(ax-13,ty+dh*.7);g.lineTo(ax,ty+dh*.7+13);g.stroke()});g.globalAlpha=1}
    if(esc=='intro')gota(c-dw*.5-70,y-34+Math.sin(t*2.4)*4,34,'feliz')}

  function frame(n){raf=0;var dt=Math.min(.1,(n-last)/1000||.016);last=n;t+=dt;
    if(act&&act.auto){var m=act.m=act.m||meta();act.x=L(act.x,m.x,Math.min(1,dt*7));act.y=L(act.y,m.y-(esc=='e3'?0:26),Math.min(1,dt*7));act.life-=dt;place();if(act.life<0)suelta()}
    aplica(dt);if(!act){if(!done){ice=Math.max(0,ice-dt*(esc=='e1'?0:.4));hot=Math.max(0,hot-dt*.5)}}
    g.clearRect(0,0,W,H);DR[esc](dt);drawParts(dt);if(vis)raf=requestAnimationFrame(frame)}
  function run(){if(!raf&&vis){last=performance.now();raf=requestAnimationFrame(frame)}}

  /* ---- Herramientas ---- */
  function local(e){var r=stage.getBoundingClientRect();return{x:(e.clientX-r.left)/K,y:(e.clientY-r.top)/K}}
  function place(){var b=act.b,r=stage.getBoundingClientRect(),q=act.o;b.style.transform='translate('+(act.x*K-q.x)+'px,'+(act.y*K-q.y)+'px) scale(1.12)'}
  function toma(k,x,y,auto){if(act&&act.auto)suelta();if(done||act||!/^e/.test(esc))return;var b=tools[k],r=b.getBoundingClientRect(),s=stage.getBoundingClientRect();act={k:k,b:b,x:x,y:y,o:{x:r.left-s.left+r.width/2,y:r.top-s.top+r.height/2},auto:auto,life:5};b.classList.add('use');tono(k=='sol'?440:330,.15)}
  function suelta(){if(!act)return;act.b.style.transform='';act.b.classList.remove('use');act=null}
  Object.keys(tools).forEach(function(k){var b=tools[k],s=null;
    b.addEventListener('pointerdown',function(e){if(e.button)return;e.preventDefault();var q=local(e);s={x:e.clientX,y:e.clientY,m:0};b.setPointerCapture(e.pointerId);toma(k,q.x,q.y)});
    b.addEventListener('pointermove',function(e){if(!s||!act||act.auto)return;if(Math.hypot(e.clientX-s.x,e.clientY-s.y)>9)s.m=1;if(s.m){var q=local(e);act.x=q.x;act.y=q.y;place()}});
    b.addEventListener('pointerup',function(){if(!s)return;var m=s.m;s=null;if(!m&&act){act.auto=1;act.life=5}else suelta()});
    b.addEventListener('pointercancel',function(){s=null;suelta()});
    b.addEventListener('click',function(e){if(e.detail===0){var r=b.getBoundingClientRect(),q=local({clientX:r.left+r.width/2,clientY:r.top+r.height/2});toma(k,q.x,q.y,1)}})});

  /* ---- Puerta: se desliza con el dedo ---- */
  var drag=null;
  cv.addEventListener('pointerdown',function(e){if(esc!='puerta'||openTo>=1)return;drag={x:e.clientX,m:0};cv.setPointerCapture(e.pointerId)});
  cv.addEventListener('pointermove',function(e){if(!drag)return;var d=(drag.x-e.clientX)/K;drag.m=Math.max(drag.m,Math.abs(d));openTo=cl(Math.abs(d)/190)*.96});
  ['pointerup','pointercancel'].forEach(function(n){cv.addEventListener(n,function(){if(!drag)return;var m=drag.m;drag=null;if(openTo>.4||m<8)abre();else openTo=0})});
  function abre(){if(esc!='puerta'||openTo>=1)return;openTo=1;[392,523,659,784,1046].forEach(function(n,k){setTimeout(function(){tono(n,.4)},k*80)});chispas(W<600?W/2:W*.35,H*.4,90);setTimeout(function(){chispas(W<600?W/2:W*.35,H*.35,60)},350);
    var s=Math.round((Date.now()-t0)/1000);$('ft').textContent='¡Lo lograste en '+(s<60?s+' segundos':Math.floor(s/60)+' min '+s%60+' s')+'!';$('fp').textContent='Repasaste evaporación, condensación y precipitación '+(fails?'y '+(fails==1?'un error te ayudó a pensar.':'y '+fails+' errores te ayudaron a pensar.').replace(/^y /,''):'sin un solo error.')+' ¿Y tu tema?';
    $('say').textContent='La puerta está abierta.';setTimeout(function(){stage.classList.add('end')},900)}

  function ir(e){esc=e;p=ice=hot=cloud=rain=0;done=false;used={};parts=[];suelta();stage.classList.remove('ok','end','sh');stage.dataset.e=e;var x=TXT[e];$('hs').textContent=x[0];$('ht').textContent=x[1];$('say').textContent=x[2];run()}
  function empieza(){t0=Date.now();fails=0;open=openTo=0;[0,1,2].forEach(function(i){$('d'+i).textContent='?';$('d'+i).parentNode.classList.remove('on')});ir('e1')}
  $('start').onclick=empieza;$('again').onclick=empieza;$('abrir').onclick=abre;
  $('next').onclick=function(){ir({e1:'e2',e2:'e3',e3:'puerta'}[esc])};
  $('snd').onclick=function(){snd=!snd;this.setAttribute('aria-pressed',snd);$('sndt').textContent=snd?'Con sonido':'Sin sonido';tono(660,.2)};
  document.addEventListener('luz',colores);
  colores();size();var ro=new ResizeObserver(function(){size();run()});ro.observe(stage);
  var io=new IntersectionObserver(function(e){vis=e[0].isIntersecting;run()},{rootMargin:'80px'});io.observe(stage);
})();
