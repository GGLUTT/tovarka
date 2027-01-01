/* Логіка сторінки. Міняти нічого не треба: товар, ціна, залишок і ключі лежать у window.SHOP внизу сторінки. */
(function(){
var S=window.SHOP,$$=function(q,r){return [].slice.call((r||document).querySelectorAll(q))},$=function(q,r){return $$(q,r)[0]};
var num=function(n){return String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g,'\u00a0')};

/* мітки реклами зберігаються, щоб не загубились до замовлення */
var utm={};try{utm=JSON.parse(sessionStorage.getItem('utm')||'{}')}catch(e){}
new URLSearchParams(location.search).forEach(function(v,k){if(/^(utm_\w+|fbclid|gclid|ttclid|sub\d*)$/.test(k))utm[k]=v.slice(0,200)});
try{sessionStorage.setItem('utm',JSON.stringify(utm))}catch(e){}

/* піксель Meta вмикається, якщо вписати номер */
if(S.pixel){!function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?n.callMethod.apply(n,arguments):n.queue.push(arguments)};if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';n.queue=[];t=b.createElement(e);t.async=!0;t.src=v;s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}(window,document,'script','https://connect.facebook.net/en_US/fbevents.js');fbq('init',S.pixel);fbq('track','PageView')}

/* ціна, знижка, залишок */
var opt=S.options?S.options[0]:null;
var end=S.promoEnd==='sunday'?(function(){var d=new Date();d.setDate(d.getDate()+(7-d.getDay())%7);d.setHours(23,59,59,0);return d})():S.promoEnd?new Date(S.promoEnd):null;
var promo=!!end&&end>new Date();
function price(){return opt&&opt.price||S.price}function old(){return opt&&opt.old||S.old}
function draw(){
 $$('[data-price-new]').forEach(function(e){e.textContent=num(price())});
 $$('[data-price-old]').forEach(function(e){e.textContent=num(old())});
 $$('[data-currency]').forEach(function(e){e.textContent=S.currency});
 $$('[data-sale]').forEach(function(e){e.textContent=Math.round((1-price()/old())*100)});
 $$('[data-stock]').forEach(function(e){e.textContent=S.stock});
 document.documentElement.classList.toggle('no-promo',!promo);
 document.documentElement.classList.toggle('no-stock',!S.stock);
}
/* таймер іде до справжньої дати; після неї стара ціна, знижка і таймер зникають самі */
function tick(){var s=Math.max(0,Math.floor((end-new Date())/1000)),p=function(n){return n<10?'0'+n:n};
 $$('[data-h]').forEach(function(e){e.textContent=p(Math.floor(s/3600))});$$('[data-m]').forEach(function(e){e.textContent=p(Math.floor(s/60)%60)});$$('[data-s]').forEach(function(e){e.textContent=p(s%60)});
 if(!s){promo=false;clearInterval(iv);draw()}}
var iv;if(promo){iv=setInterval(tick,1000);tick()}draw();

/* вибір кольору чи розміру: однаковий в обох формах, міняє ціну і фото */
function pick(v){(S.options||[]).forEach(function(o){if(o.name===v)opt=o});
 $$('.pick input').forEach(function(i){i.checked=i.value===v});
 if(opt&&opt.img)$$('[data-hero]').forEach(function(i){i.src=opt.img});draw()}
$$('.pick input').forEach(function(i){i.addEventListener('change',function(){pick(i.value)})});
if(opt)pick(opt.name);

/* підбір розміру за обхватом грудей */
var ch=$('#chest');if(ch)ch.addEventListener('input',function(){var v=+ch.value,o=$('#chest-out'),r=null;
 $$('.size-table tbody tr').forEach(function(t){t.classList.remove('on');if(!r&&v&&+t.cells[2].textContent>=v)r=t});
 if(v<70||!v)o.textContent='Впишіть обхват у сантиметрах';else if(!r)o.textContent='Такого розміру немає, найбільший розрахований на 114 см';
 else{r.classList.add('on');o.textContent='Ваш розмір '+r.cells[0].textContent+', уже вибрали його у формі';pick(r.cells[0].textContent)}});

/* телефон: приймаємо 0XX, 380XX, +380XX */
function phone(v){var d=v.replace(/\D/g,'');if(d.length===12&&d.slice(0,3)==='380')d=d.slice(2);if(d.length===9)d='0'+d;return /^0[3-9]\d{8}$/.test(d)?'+38'+d:null}
$$('input[type=tel]').forEach(function(i){i.addEventListener('blur',function(){var p=phone(i.value);if(p)i.value=p.replace(/(\+38)(0\d\d)(\d{3})(\d\d)(\d\d)/,'$1 $2 $3 $4 $5')})});
function bad(i,b){i.classList.toggle('error',b);i.setAttribute('aria-invalid',b)}
$$('form.order').forEach(function(f){f.noValidate=true;
 $$('input',f).forEach(function(i){i.addEventListener('input',function(){bad(i,false)})});
 f.addEventListener('submit',function(ev){ev.preventDefault();
 var n=f.elements.name,t=f.elements.phone,p=phone(t.value),okN=n.value.trim().length>1;bad(n,!okN);bad(t,!p);
 if(!okN){n.focus();return}if(!p){t.focus();return}
 var o={name:n.value.trim(),phone:p,items:[{id:opt&&opt.id||S.id,name:S.name,option:opt?opt.name:'',price:price(),qty:1}],total:price(),currency:S.currency,page:location.href.split('?')[0],utm:utm,site:f.elements.site.value};
 var b=$('button[type=submit]',f),fl=$('.fail',f);b.disabled=true;fl.hidden=true;
 var done=function(){try{sessionStorage.setItem('order',JSON.stringify({o:o,demo:!S.endpoint,back:location.pathname.split('/').pop()||'index.html'}))}catch(e){}if(window.fbq)fbq('track','Lead',{value:o.total,currency:'UAH'});setTimeout(function(){location.href='thanks.html'},window.fbq?300:0)};
 if(!S.endpoint)return done();
 fetch(S.endpoint,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(o)}).then(function(r){if(!r.ok)throw 0;done()}).catch(function(){b.disabled=false;fl.hidden=false});
})});
window.addEventListener('pageshow',function(){$$('form.order button').forEach(function(b){b.disabled=false})});

/* нижня панель із ціною: з'являється після першого екрана і ховається біля форми */
var bar=$('.bar'),he=$('[data-first]'),fo=$('#order');
if(bar&&he&&fo){var w=0,upd=function(){w=0;bar.classList.toggle('on',he.getBoundingClientRect().bottom<0&&fo.getBoundingClientRect().top>innerHeight-80)};
 addEventListener('scroll',function(){if(!w)w=requestAnimationFrame(upd)},{passive:true});addEventListener('resize',upd);upd()}
})();
