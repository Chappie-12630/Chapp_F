const $=i=>document.getElementById(i);
const CTAS={efectivo:'Efectivo',debito:'BBVA débito',credito:'Tarjeta crédito',usd:'Efectivo USD',gbm:'GBM',webull:'Webull'};
const GASTO=['Taxi','Comida (sin lonche)','Antojos','Carrera de ruta','Carrera USA','Regalos','Galletas','Papitas','Marucha','Amazon','Personales','Préstamo / otra persona','Escuela','Otros'];
const ING=['Trabajo','Madre','Venta de acciones','Préstamo devuelto','Otros'];
const SUB=['Inscripción','Transporte','Hospedaje','Comida','Equipo'];
const esc=s=>String(s??'').replace(/[&<>"]/g,c=>'&#'+c.charCodeAt(0)+';');
const money=n=>(n<0?'-$':'$')+Math.abs(n).toLocaleString('es-MX',{minimumFractionDigits:2,maximumFractionDigits:2});
const hoy=()=>new Date(Date.now()-new Date().getTimezoneOffset()*6e4).toISOString().slice(0,16);
const opts=(o,s)=>Object.entries(o).map(([k,v])=>`<option value="${k}"${k==s?' selected':''}>${v}</option>`).join('');
const lista=a=>a.map(x=>`<option>${x}</option>`).join('');
let items={},ref=null,unsub=null;
try{items=JSON.parse(localStorage.fin||'{}')}catch(e){}
const cache=()=>{try{localStorage.fin=JSON.stringify(items)}catch(e){}};
function save(o){o.id=o.id||Date.now().toString(36)+Math.random().toString(36).slice(2,7);items[o.id]=o;cache();if(ref)ref.doc(o.id).set(o).catch(e=>$('est').textContent='Error: '+e.message);render()}
const all=t=>Object.values(items).filter(x=>x.t==t&&!x.del);
function campos(){const t=$('tipo').value,acc=t=='compra'||t=='venta';let h='';
if(t=='gasto'||t=='ingreso')h+=`<select id="cat">${lista(t=='gasto'?GASTO:ING)}</select><select id="sub"><option value="">Sin detalle</option>${lista(SUB)}</select>`;
h+=`<select id="cta">${opts(CTAS,acc||t=='transfer'?'debito':t=='trading'?'webull':'efectivo')}</select>`;
if(t=='transfer')h+=`<small>Hacia</small><select id="a">${opts(CTAS,'webull')}</select>`;
if(acc)h+=`<input id="tk" placeholder="Ticker"><div class="row"><input id="cant" type="number" placeholder="Cantidad"><input id="precio" type="number" placeholder="Precio"></div><input id="com" type="number" placeholder="Comisión">`;
else h+=`<input id="monto" type="number" step="0.01" placeholder="${t=='trading'?'Ganancia (pérdida con -)':'Monto'}">`;
h+=`<input id="fx" type="number" step="0.0001" placeholder="Tipo de cambio (solo si el precio es en USD y sale de pesos)"><input id="f" type="datetime-local" value="${hoy()}"><input id="nota" placeholder="Nota">`;
$('campos').innerHTML=h}
function add(){const t=$('tipo').value,v=i=>$(i)?$(i).value:'',fx=+v('fx')||1,o={t:'mov',tipo:t,cta:v('cta'),a:v('a'),cat:v('cat'),sub:v('sub'),f:v('f'),nota:v('nota'),fx};
if(t=='compra'||t=='venta'){o.tk=v('tk').toUpperCase().trim();o.cant=+v('cant');o.precio=+v('precio');o.com=+v('com');if(!o.tk||!(o.cant>0)||!(o.precio>0))return alert('Falta ticker, cantidad o precio');o.monto=(o.cant*o.precio+(t=='compra'?o.com:-o.com))*fx}
else{o.monto=+v('monto')*fx;if(!o.monto||(t!='trading'&&o.monto<0))return alert('Revisa el monto')}
if(t=='transfer'&&o.cta==o.a)return alert('Elige cuentas distintas');save(o);campos()}
function saldos(){const s={};for(const k in CTAS)s[k]=0;for(const m of all('mov')){const x=m.monto;if(['ingreso','venta','trading','inicial'].includes(m.tipo))s[m.cta]+=x;else s[m.cta]-=x;if(m.tipo=='transfer')s[m.a]+=x}return s}
let tarifa=17;
function taxi(){$('tar').innerHTML=[[17,'Día'],[20,'Noche'],[9,'Azul'],[10,'Azul']].map(([p,n])=>`<button class="${p==tarifa?'on':''}" data-p="${p}">${n} $${p}</button>`).join('')}
function render(){const s=saldos(),mes=$('mes').value,ms=all('mov').filter(m=>m.f.startsWith(mes)).sort((a,b)=>b.f.localeCompare(a.f));
const sum=(l,t)=>l.filter(m=>m.tipo==t&&m.cta!='usd').reduce((n,m)=>n+m.monto,0);
$('saldos').innerHTML=`<h3>Total disponible (MXN)</h3><div class="big">${money(s.efectivo+s.debito+s.gbm+s.webull)}</div>`+Object.entries(CTAS).map(([k,n])=>`<div class="li"><span>${k=='credito'?'Deuda tarjeta':n}</span><b>${money(k=='credito'?-s[k]||0:s[k])}${k=='usd'?' USD':''}</b></div>`).join('');
const cats={};ms.filter(m=>m.tipo=='gasto'&&m.cta!='usd').forEach(m=>cats[m.cat]=(cats[m.cat]||0)+m.monto);
const tot=sum(ms,'gasto'),ord=Object.entries(cats).sort((a,b)=>b[1]-a[1]),col=i=>`hsl(${18+i*9} 75% ${40+i*5%45}%)`;let ac=0;
const g=ord.map(([,v],i)=>`${col(i)} ${ac/tot*100}% ${(ac+=v)/tot*100}%`).join();
const six=[...Array(6)].map((_,i)=>{const d=new Date(mes+'-15');d.setMonth(d.getMonth()-5+i);const k=d.toISOString().slice(0,7);return[k.slice(5),sum(all('mov').filter(m=>m.f.startsWith(k)),'gasto')]}),mx=Math.max(1,...six.map(x=>x[1]));
$('resumen').innerHTML=`<div class="li"><span>Ingresos del mes</span><b>${money(sum(ms,'ingreso'))}</b></div><div class="li"><span>Gastos del mes</span><b>${money(tot)}</b></div><h3>Por categoría</h3>${tot?`<div class="dona" style="background:conic-gradient(${g})"></div>`:'<small>Sin gastos</small>'}${ord.map(([c,v],i)=>`<div class="li"><span style="color:${col(i)}">● <span style="color:var(--t)">${esc(c)}</span></span><span>${money(v)}</span></div>`).join('')}<h3>6 meses</h3><div class="bars">${six.map(([k,v])=>`<div><i style="height:${v/mx*80}px"></i>${k}</div>`).join('')}</div>`;
$('lista').innerHTML=ms.map(m=>`<div class="li"><span><b>${esc(m.cat||m.tk||m.tipo)}</b><br><small>${m.f.replace('T',' ')} · ${CTAS[m.cta]}${m.a&&m.tipo=='transfer'?' → '+CTAS[m.a]:''} ${esc(m.sub)} ${esc(m.nota)}${m.tk?` ${m.cant} × ${m.precio}`:''}</small></span><span>${money(m.monto)} <button data-del="${m.id}">✕</button></span></div>`).join('')||'<small>Nada todavía</small>';
$('planes').innerHTML=all('plan').sort((a,b)=>(a.f||'9').localeCompare(b.f||'9')).map(p=>`<div class="li"><span>${esc(p.n)}<br><small>${p.f||'sin fecha'}</small></span><span>${p.m?money(p.m):'por definir'} <button data-pago="${p.id}">Pagué</button> <button data-del="${p.id}">✕</button></span></div>`).join('')}
const TC=['Banco y nombre','Límite','Fecha de corte','Fecha límite de pago','Tasa anual %','CAT %','Anualidad','Comisión pago tardío','Comisión por uso / no uso','Gasto mínimo mensual','Pago mínimo','Pago para no generar intereses','Comisión disposición efectivo','Comisión compra en dólares','Notas'];
function tarjeta(){const d=items.tarjeta?.d||{};$('tc').innerHTML=TC.map(k=>`<small>${k}</small><input data-tc="${k}" value="${esc(d[k])}">`).join('')}
function conectar(){const c=$('clave').value.trim();try{localStorage.clave=c}catch(e){}
if(typeof FIREBASE_CONFIG=='undefined'||!FIREBASE_CONFIG||!window.firebase)return $('est').textContent='Solo en este aparato (falta config.js o conexión)';
if(c.length<32)return $('est').textContent='Solo local. Crea o pega tu clave';
if(!firebase.apps.length){firebase.initializeApp(FIREBASE_CONFIG);firebase.firestore().enablePersistence({synchronizeTabs:true}).catch(()=>{})}
if(unsub)unsub();ref=firebase.firestore().collection('libros').doc(c).collection('items');
let primero=true;unsub=ref.onSnapshot({includeMetadataChanges:true},q=>{q.forEach(d=>items[d.id]=d.data());
if(primero&&!q.metadata.fromCache){primero=false;const ya=new Set(q.docs.map(d=>d.id));Object.values(items).filter(o=>!ya.has(o.id)).forEach(o=>ref.doc(o.id).set(o))}
cache();$('est').textContent=q.metadata.hasPendingWrites||q.metadata.fromCache?'Pendiente de sincronizar':'Sincronizado';render();if(!$('tc').contains(document.activeElement))tarjeta()},e=>$('est').textContent='Error: '+e.message)}
document.body.onclick=e=>{const d=e.target.dataset;
if(d.p){tarifa=+d.p;taxi()}
if(d.r){let n=d.r;if(n=='casa → otros'){const x=prompt('¿A dónde?');if(!x)return;n='casa → '+x}save({t:'mov',tipo:'gasto',cat:'Taxi',cta:$('tcta').value,monto:tarifa,f:hoy(),nota:n,sub:''});alert('Taxi guardado: $'+tarifa)}
if(d.del&&confirm('¿Borrar?'))save({...items[d.del],del:true});
if(d.pago){const p=items[d.pago],m=+prompt('Monto pagado',p.m||'');if(!(m>0))return;const c=prompt('Cuenta: efectivo, debito o credito','debito');if(!CTAS[c])return alert('Cuenta no válida');save({t:'mov',tipo:'gasto',cat:'Otros',cta:c,monto:m,f:hoy(),nota:p.n,sub:''});save({...p,del:true})}
if(d.s){document.querySelectorAll('section').forEach(x=>x.classList.toggle('v',x.id==d.s));scrollTo(0,0)}};
document.querySelector('nav').innerHTML=['Inicio','Agregar','Historial','Más'].map((n,i)=>`<button data-s="s${i}">${n}</button>`).join('');
$('rutas').innerHTML=['casa → centro','centro → escuela','escuela → centro','centro → casa','casa → otros'].map(r=>`<button data-r="${r}">${r}</button>`).join('');
$('tcta').innerHTML=opts(CTAS,'efectivo');$('tipo').onchange=campos;$('add').onclick=add;$('mes').value=hoy().slice(0,7);$('mes').onchange=render;
$('padd').onclick=()=>{if(!$('pn').value)return;save({t:'plan',n:$('pn').value,m:+$('pm').value,f:$('pf').value});$('pn').value=$('pm').value=''};
$('tc').onchange=e=>save({id:'tarjeta',t:'card',d:{...items.tarjeta?.d,[e.target.dataset.tc]:e.target.value}});
const tema=t=>{document.documentElement.dataset.th=t;try{localStorage.th=t}catch(e){}};tema(localStorage.th||'dark');$('th').onclick=()=>tema(document.documentElement.dataset.th=='dark'?'light':'dark');
$('gen').onclick=()=>{if($('clave').value&&!confirm('¿Reemplazar la clave actual?'))return;$('clave').value=[...crypto.getRandomValues(new Uint8Array(20))].map(b=>b.toString(16).padStart(2,'0')).join('');conectar()};
$('con').onclick=conectar;
$('exp').onclick=()=>{const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(Object.values(items))]));a.download='respaldo-finanzas.json';a.click()};
$('imp').onclick=()=>$('file').click();
$('file').onchange=async e=>{try{JSON.parse(await e.target.files[0].text()).forEach(save);tarjeta()}catch(x){alert('Archivo no válido')}e.target.value=''};
$('clave').value=localStorage.clave||'';campos();taxi();tarjeta();render();conectar();
if('serviceWorker'in navigator)navigator.serviceWorker.register('sw.js');
