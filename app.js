/* Логіка замовлення. Міняти нічого не треба: ціна, товар і ключі лежать у window.SHOP на самій сторінці. */
(function(){
var S=window.SHOP,$=function(q,r){return (r||document).querySelector(q)},$$=function(q,r){return [].slice.call((r||document).querySelectorAll(q))};
var fmt=function(n){return String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g,'\u00a0')+'\u00a0'+S.currency};

/* мітки реклами зберігаються, щоб не загубились до замовлення */
var utm={};try{utm=JSON.parse(sessionStorage.getItem('utm')||'{}')}catch(e){}
new URLSearchParams(location.search).forEach(function(v,k){if(/^(utm_\w+|fbclid|gclid|ttclid|sub\d*)$/.test(k))utm[k]=v.slice(0,200)});
try{sessionStorage.setItem('utm',JSON.stringify(utm))}catch(e){}

/* піксель Meta вмикається, якщо вписати номер */
if(S.pixel){!function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?n.callMethod.apply(n,arguments):n.queue.push(arguments)};if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';n.queue=[];t=b.createElement(e);t.async=!0;t.src=v;s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}(window,document,'script','https://connect.facebook.net/en_US/fbevents.js');fbq('init',S.pixel);fbq('track','PageView')}

/* таймер іде до справжньої дати; після неї стара ціна і таймер зникають самі */
var end=S.promoEnd==='sunday'?(function(){var d=new Date();d.setDate(d.getDate()+(7-d.getDay())%7);d.setHours(23,59,59,0);return d})():S.promoEnd?new Date(S.promoEnd):null;
var promo=end&&end>new Date();
function tick(){var s=Math.max(0,Math.floor((end-new Date())/1000)),p=function(n){return ('0'+n).slice(-2)};
 $$('.timer span').forEach(function(t){t.innerHTML='<em>'+Math.floor(s/86400)+' д</em><em>'+p(Math.floor(s/3600)%24)+'</em><em>'+p(Math.floor(s/60)%60)+'</em><em>'+p(s%60)+'</em>'});
 if(!s){promo=false;clearInterval(iv);draw()}}
var iv;

/* ціна, кількість, варіант */
var qty=1,opt=S.options?S.options.list[0]:null;
function unit(){return opt&&opt.price||S.price}function old(){return opt&&opt.old||S.old}
function draw(){
 $$('[data-price]').forEach(function(e){e.textContent=fmt(unit())});
 $$('[data-old]').forEach(function(e){e.hidden=!promo;e.textContent=fmt(old())});
 $$('[data-off]').forEach(function(e){e.hidden=!promo;e.textContent='−'+Math.round((1-unit()/old())*100)+'%'});
 $$('.timer').forEach(function(e){e.hidden=!promo;e.style.display=promo?'':'none'});
 if(!S.cart){var q=$('.qty output');if(q)q.textContent=qty;$$('[data-sum]').forEach(function(e){e.textContent=fmt(unit()*qty)})}
}
$$('[data-q]').forEach(function(b){b.onclick=function(){qty=Math.min(20,Math.max(1,qty+ +b.dataset.q));draw()}});
function pick(name){if(!S.options)return;S.options.list.forEach(function(o){if(o.name===name)opt=o});
 $$('input[data-opt]').forEach(function(i){i.checked=i.value===name});
 if(opt.img){var h=$('[data-hero]');if(h)h.src=opt.img}draw()}
$$('input[data-opt]').forEach(function(i){i.onchange=function(){pick(i.value)}});window.pickOption=pick;
if(promo){tick();iv=setInterval(tick,1000)}draw();

/* телефон: приймаємо 0XX, 380XX, +380XX */
function phone(v){var d=v.replace(/\D/g,'');if(d.length===12&&d.slice(0,3)==='380')d=d.slice(2);if(d.length===9)d='0'+d;return /^0[3-9]\d{8}$/.test(d)?'+38'+d:null}
$$('input[type=tel]').forEach(function(i){i.addEventListener('blur',function(){var p=phone(i.value);if(p)i.value=p.replace(/(\+38)(0\d\d)(\d{3})(\d\d)(\d\d)/,'$1 $2 $3 $4 $5')})});

$$('form.order').forEach(function(f){f.noValidate=true;f.addEventListener('submit',function(ev){ev.preventDefault();
 var n=f.elements.name,t=f.elements.phone,p=phone(t.value),okN=n.value.trim().length>1;
 n.parentNode.classList.toggle('bad',!okN);t.parentNode.classList.toggle('bad',!p);
 if(!okN){n.focus();return}if(!p){t.focus();return}
 var items=S.cart?S.cart():[{id:opt&&opt.id||S.id,name:S.name,option:opt?opt.name:'',price:unit(),qty:qty}];
 if(!items.length)return;
 var o={name:n.value.trim(),phone:p,items:items,total:items.reduce(function(a,i){return a+i.price*i.qty},0),currency:S.currency,page:location.href.split('?')[0],utm:utm,site:f.elements.site?f.elements.site.value:''};
 var b=$('button[type=submit]',f),fl=$('.fail',f);b.disabled=true;fl.style.display='none';
 var done=function(){try{sessionStorage.setItem('order',JSON.stringify({o:o,demo:!S.endpoint,back:location.pathname.split('/').pop()||'index.html'}))}catch(e){}if(window.fbq)fbq('track','Lead',{value:o.total,currency:'UAH'});setTimeout(function(){location.href='thanks.html'},window.fbq?300:0)};
 if(!S.endpoint)return done();
 fetch(S.endpoint,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(o)}).then(function(r){if(!r.ok)throw 0;done()}).catch(function(){b.disabled=false;fl.style.display='block'});
})});
window.addEventListener('pageshow',function(){$$('form.order button[type=submit]').forEach(function(b){b.disabled=false})});

/* нижня кнопка на телефоні: ховається, коли видно форму */
var bar=$('.bar'),fo=$('#order'),he=$('.hero .btn');if(bar&&fo&&he&&'IntersectionObserver'in window){var v={};var io=new IntersectionObserver(function(es){es.forEach(function(e){v[e.target.id||'b']=e.isIntersecting});bar.classList.toggle('on',!v.order&&!v.b)});io.observe(fo);io.observe(he)}
window.SHOPFMT=fmt;
})();
