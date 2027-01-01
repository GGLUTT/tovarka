/* Логіка каталогу. Міняти нічого не треба: товари й ключі лежать у window.SHOP внизу сторінки. */
(function(){
var S=window.SHOP,G=S.goods,$=function(q,r){return (r||document).querySelector(q)},$$=function(q,r){return [].slice.call((r||document).querySelectorAll(q))};
var fmt=function(n){return String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g,'\u00a0')+'\u00a0'+S.currency};
function el(t,c,x){var e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e}
function ic(p){return '<svg class="i" viewBox="0 0 24 24" aria-hidden="true">'+p+'</svg>'}
var PLUS=ic('<path d="M5 12h14M12 5v14"/>'),MINUS=ic('<path d="M5 12h14"/>');
function plural(n){var a=n%10,b=n%100;return n+' '+(a===1&&b!==11?'товар':a>1&&a<5&&(b<12||b>14)?'товари':'товарів')}

var utm={};try{utm=JSON.parse(sessionStorage.getItem('utm')||'{}')}catch(e){}
new URLSearchParams(location.search).forEach(function(v,k){if(/^(utm_\w+|fbclid|gclid|ttclid|sub\d*)$/.test(k))utm[k]=v.slice(0,200)});
try{sessionStorage.setItem('utm',JSON.stringify(utm))}catch(e){}
if(S.pixel){!function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?n.callMethod.apply(n,arguments):n.queue.push(arguments)};if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';n.queue=[];t=b.createElement(e);t.async=!0;t.src=v;s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}(window,document,'script','https://connect.facebook.net/en_US/fbevents.js');fbq('init',S.pixel);fbq('track','PageView')}

/* акція до справжньої дати, потім старі ціни зникають самі */
var end=S.promoEnd==='sunday'?(function(){var d=new Date();d.setDate(d.getDate()+(7-d.getDay())%7);d.setHours(23,59,59,0);return d})():S.promoEnd?new Date(S.promoEnd):null,promo=!!end&&end>new Date();
if(promo)$('#till').textContent='Ціни зі знижкою діють до '+end.toLocaleDateString('uk-UA',{day:'numeric',month:'long'});else $('#till').hidden=true;
$('time').textContent=new Date().toLocaleDateString('uk-UA',{day:'numeric',month:'long',year:'numeric'});

/* картки */
var grid=$('.grid');
G.forEach(function(g,i){var c=el('article','card '+(g.cls||'')+(g.wide?' wide':''));c.dataset.c=g.cat;
 var ph=el(g.page?'a':'div','ph'),im=el('img');if(g.page){ph.href=g.page;ph.tabIndex=-1;ph.setAttribute('aria-hidden','true')}im.src=g.img;im.alt=g.page?'':g.name;im.width=im.height=760;if(i>0)im.loading='lazy';ph.appendChild(im);c.appendChild(ph);
 var h=el('h3');if(g.page){var a=el('a','',g.name);a.href=g.page;h.appendChild(a)}else h.textContent=g.name;c.appendChild(h);c.appendChild(el('p','n',g.note));
 var b=el('div','buy'),p=el('div','pr');if(promo&&g.old)p.appendChild(el('s','',fmt(g.old)));p.appendChild(el('b','',fmt(g.price)));b.appendChild(p);
 var q=el('button','add');q.type='button';q.dataset.add=g.id;q.onclick=function(){buy(g)};b.appendChild(q);c.appendChild(b);grid.appendChild(c)});

/* розділи */
var cats=['Усе'];G.forEach(function(g){if(cats.indexOf(g.cat)<0)cats.push(g.cat)});
cats.forEach(function(c,i){var b=el('button','',c);b.type='button';b.setAttribute('aria-pressed',!i);b.appendChild(el('small','',i?G.filter(function(g){return g.cat===c}).length:G.length));
 b.onclick=function(){$$('.tabs button').forEach(function(x){x.setAttribute('aria-pressed',x===b)});grid.classList.toggle('one',!!i);$$('.card').forEach(function(a){a.hidden=!!i&&a.dataset.c!==c})};$('.tabs').appendChild(b)});

/* кошик: ключ це ID товару або його варіанта */
var cart={},IT={};G.forEach(function(g){if(g.options)g.options.forEach(function(o){IT[o.id]={id:o.id,base:g.id,name:g.name,option:o.name,price:o.price||g.price}});else IT[g.id]={id:g.id,base:g.id,name:g.name,option:'',price:g.price}});
try{var sv=JSON.parse(localStorage.getItem('cart2')||'{}');Object.keys(sv).forEach(function(k){if(IT[k]&&sv[k]>0)cart[k]=Math.min(20,sv[k]|0)})}catch(e){}
function set(id,n){if(n>0)cart[id]=Math.min(20,n);else delete cart[id];try{localStorage.setItem('cart2',JSON.stringify(cart))}catch(e){}draw()}
var dlg=$('dialog');$('.x').onclick=function(){dlg.close()};dlg.addEventListener('click',function(e){if(e.target===dlg)dlg.close()});
function buy(g){if(!g.options)return set(g.id,(cart[g.id]||0)+1);
 $('h2',dlg).textContent=g.name;$('p',dlg).textContent=g.ask;var o=$('#ops');o.textContent='';o.className=g.options.length>3?'s':'';
 g.options.forEach(function(v){var b=el('button','',v.name);b.type='button';b.appendChild(el('span','',fmt(v.price||g.price)));b.onclick=function(){set(v.id,(cart[v.id]||0)+1);dlg.close()};o.appendChild(b)});dlg.showModal()}
$$('[data-buy]').forEach(function(b){b.onclick=function(){buy(G.filter(function(g){return g.id===b.dataset.buy})[0])}});
function list(){return Object.keys(IT).filter(function(k){return cart[k]}).map(function(k){var i=IT[k];return{id:i.id,name:i.name,option:i.option,price:i.price,qty:cart[k],base:i.base}})}
var near=false;
function draw(){var it=list(),n=0,s=0,L=$('#lines'),by={},f=document.activeElement,key=f&&f.dataset?f.dataset.k:'';L.textContent='';
 it.forEach(function(i){n+=i.qty;s+=i.price*i.qty;by[i.base]=(by[i.base]||0)+i.qty;var d=el('div','ln'),t=el('div');t.appendChild(el('b','',i.name));t.appendChild(el('small','',(i.option?i.option+', ':'')+fmt(i.price)));d.appendChild(t);d.appendChild(el('div','s',fmt(i.price*i.qty)));
  var q=el('div','q'),m=el('button'),o=el('output','',i.qty),p=el('button');m.type=p.type='button';m.innerHTML=MINUS;p.innerHTML=PLUS;m.dataset.k=i.id+'-';p.dataset.k=i.id+'+';m.setAttribute('aria-label','Менше: '+i.name);p.setAttribute('aria-label','Більше: '+i.name);m.onclick=function(){set(i.id,i.qty-1)};p.onclick=function(){set(i.id,i.qty+1)};q.appendChild(m);q.appendChild(o);q.appendChild(p);d.appendChild(q);L.appendChild(d)});
 if(!n){var e=el('div','empty','Чек поки порожній');var a=el('a','','Обрати товар');a.href='#catalog';e.appendChild(el('br'));e.appendChild(a);L.appendChild(e)}
 if(key)$$('[data-k]').forEach(function(b){if(b.dataset.k===key)b.focus()});
 $('#cnt').textContent=n;$('#bn').textContent=plural(n);$$('[data-sum]').forEach(function(e){e.textContent=fmt(s)});
 $$('.add').forEach(function(b){var c=by[b.dataset.add],g=G.filter(function(x){return x.id===b.dataset.add})[0];b.classList.toggle('in',!!c);b.innerHTML=c?'<span>'+c+'</span>':PLUS;b.setAttribute('aria-label','Додати в кошик: '+g.name+(c?', уже '+c:''))});
 $('.send').disabled=!n;$('.bar').classList.toggle('on',!!n&&!near)}
if('IntersectionObserver'in window)new IntersectionObserver(function(e){near=e[0].isIntersecting;draw()}).observe($('#order'));
draw();

/* телефон: приймаємо 0XX, 380XX, +380XX */
function phone(v){var d=v.replace(/\D/g,'');if(d.length===12&&d.slice(0,3)==='380')d=d.slice(2);if(d.length===9)d='0'+d;return /^0[3-9]\d{8}$/.test(d)?'+38'+d:null}
var F=$('form'),N=F.elements.name,T=F.elements.phone;F.noValidate=true;
function bad(i,b){i.parentNode.classList.toggle('bad',b);i.setAttribute('aria-invalid',b)}
[N,T].forEach(function(i){i.addEventListener('input',function(){bad(i,false)})});
T.addEventListener('blur',function(){var p=phone(T.value);if(p)T.value=p.replace(/(\+38)(0\d\d)(\d{3})(\d\d)(\d\d)/,'$1 $2 $3 $4 $5')});
F.addEventListener('submit',function(ev){ev.preventDefault();var p=phone(T.value),ok=N.value.trim().length>1,it=list();bad(N,!ok);bad(T,!p);if(!ok){N.focus();return}if(!p){T.focus();return}if(!it.length)return;
 it.forEach(function(i){delete i.base});var o={name:N.value.trim(),phone:p,items:it,total:it.reduce(function(a,i){return a+i.price*i.qty},0),currency:S.currency,page:location.href.split('?')[0],utm:utm,site:F.elements.site.value},b=$('.send'),fl=$('.fail');b.disabled=true;fl.hidden=true;
 var done=function(){try{sessionStorage.setItem('order',JSON.stringify({o:o,demo:!S.endpoint,back:location.pathname.split('/').pop()||'index.html'}));localStorage.removeItem('cart2')}catch(e){}if(window.fbq)fbq('track','Lead',{value:o.total,currency:'UAH'});setTimeout(function(){location.href='thanks.html'},window.fbq?300:0)};
 if(!S.endpoint)return done();
 fetch(S.endpoint,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(o)}).then(function(r){if(!r.ok)throw 0;done()}).catch(function(){b.disabled=false;fl.hidden=false})});
window.addEventListener('pageshow',function(e){if(e.persisted)location.reload()});
})();
