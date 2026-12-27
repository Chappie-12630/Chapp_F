const card=(sec,id,t)=>{$(sec).insertAdjacentHTML('beforeend',`<div class="card"><h3>${t}</h3><div id="${id}"></div></div>`)};
document.querySelector('main').insertAdjacentHTML('beforeend','<section id="s4"></section>');
document.head.insertAdjacentHTML('beforeend','<style>@media(min-width:900px){#s4{grid-column:1/-1}}.cal{display:grid;grid-template-columns:repeat(7,1fr);gap:4px}.cal button{padding:4px 0;margin:0;font-size:11px}.barra{height:6px;border-radius:3px}nav button{padding:8px 2px;font-size:12px}</style>');
$('s4').appendChild($('planes').parentElement);
$('planes').insertAdjacentHTML('beforebegin','<div id="tot3060"></div>');
document.querySelector('nav').insertAdjacentHTML('beforeend','<button data-s="s4">Planes</button>');
$('s0').insertAdjacentHTML('afterbegin','<div id="avisos"></div>');
card('s1','rec','Taxis de hoy (usa la tarifa marcada arriba)');card('s0','graf','Gráficas');
card('s3','pres','Presupuesto mensual');card('s4','metas','Metas de ahorro');card('s4','cal','Calendario de cobros');card('s4','edotc','Estado de tarjeta');
const dia=(n=0,b)=>{const d=b?new Date(b+'T12:00'):new Date(hoy().slice(0,10)+'T12:00');d.setDate(d.getDate()+n);return d.toISOString().slice(0,10)};
const get=(id,def)=>items[id]||{id,t:'cfg',...def};
const barra=(p,c='var(--a)')=>`<div class="barra" style="width:${Math.min(100,p)}%;background:${c}"></div>`;
const fila=(a,b)=>`<div class="li"><span>${a}</span><b>${b}</b></div>`;
const RUTAS=['casa → centro','centro → escuela','escuela → centro','centro → casa'];
function extra(){const h=dia(),movs=all('mov'),planes=all('plan'),s=saldos(),libre=s.efectivo+s.debito;
$('tot3060').innerHTML=[30,60].map(n=>fila(`Próximos ${n} días (y vencidos)`,money(planes.filter(p=>p.f&&p.f<=dia(n)).reduce((a,p)=>a+(p.m||0),0)))).join('')+(planes.length?'':'<small>Nada planeado en este aparato. Revisa que diga Sincronizado.</small>');
$('rec').innerHTML=RUTAS.map((r,i)=>{const x=items[`rec-${h}-${i}`];return `<div class="li"><span>${r}</span><span>${x?(x.del?'Omitido':'✓ '+money(x.monto)):`<button data-rec="${i}">Sí</button> <button data-no="${i}">No</button>`}</span></div>`}).join('');
document.querySelectorAll('#lista [data-del]').forEach(b=>b.insertAdjacentHTML('beforebegin',`<button data-ed="${b.dataset.del}">✎</button> `));
const mes=$('mes').value,del=(l,t)=>l.filter(m=>m.tipo==t&&m.cta!='usd').reduce((a,m)=>a+m.monto,0);
const meses=[...Array(6)].map((_,i)=>{const d=new Date(mes+'-15');d.setMonth(d.getMonth()-5+i);const k=d.toISOString().slice(0,7),l=movs.filter(m=>m.f.startsWith(k));return[k.slice(5),del(l,'ingreso'),del(l,'gasto')]}),mx=Math.max(1,...meses.flatMap(x=>x.slice(1)));

const liquido=['efectivo','debito','gbm','webull'],efecto=m=>{let n=0;if(liquido.includes(m.cta))n+=['ingreso','venta','trading','inicial'].includes(m.tipo)?m.monto:-m.monto;if(m.tipo=='transfer'&&liquido.includes(m.a))n+=m.monto;return n};
const linea=[...Array(30)].map((_,i)=>movs.filter(m=>m.f.slice(0,10)<=dia(i-29)).reduce((a,m)=>a+efecto(m),0)),lo=Math.min(0,...linea),hi=Math.max(1,...linea);
const porCta=Object.entries(CTAS).map(([k,n])=>[n,movs.filter(m=>m.tipo=='gasto'&&m.cta==k&&m.f.startsWith(mes)).reduce((a,m)=>a+m.monto,0)]).filter(x=>x[1]),mc=Math.max(1,...porCta.map(x=>x[1]));
const sem=[...Array(7)].map((_,i)=>{const d=dia(i-6);return[d.slice(8),del(movs.filter(m=>m.f.startsWith(d)),'gasto')]}),ms=Math.max(1,...sem.map(x=>x[1]));
$('graf').innerHTML=`<small>Ingresos (verde) vs gastos, 6 meses</small><div class="bars">${meses.map(([k,i,g])=>`<div><div class="row" style="align-items:flex-end;flex-wrap:nowrap;gap:2px"><i style="min-width:0;height:${i/mx*80}px;background:#3a9d6a"></i><i style="min-width:0;height:${g/mx*80}px"></i></div>${k}</div>`).join('')}</div><small>Saldo, 30 días</small><svg viewBox="0 0 290 80" width="100%"><polyline fill="none" stroke="#e0602f" stroke-width="2" points="${linea.map((v,i)=>`${i*10},${75-(v-lo)/(hi-lo)*70}`).join(' ')}"/></svg><small>Gasto por día, 7 días</small><div class="bars">${sem.map(([k,v])=>`<div><i style="height:${v/ms*80}px"></i>${k}</div>`).join('')}</div><small>Gasto del mes por cuenta</small>${porCta.map(([n,v])=>`<div>${n} ${money(v)}${barra(v/mc*100)}</div>`).join('')}`;
const pr=get('presup',{v:{}});
if(!$('pres').contains(document.activeElement))$('pres').innerHTML=GASTO.map(c=>{const g=del(movs.filter(m=>m.cat==c&&m.f.startsWith(mes)),'gasto'),l=+pr.v[c]||0,p=l?g/l*100:0;return `<div><small>${c}: ${money(g)}</small><input type="number" data-pr="${c}" value="${l||''}" placeholder="Límite">${l?barra(p,p>=100?'#d33':p>=80?'#e6b422':'#3a9d6a'):''}</div>`}).join('');
$('metas').innerHTML=all('meta').map(m=>`${fila(esc(m.n),`${money(m.a)} / ${money(m.m)} <button data-ab="${m.id}">+</button> <button data-del="${m.id}">✕</button>`)}${barra(m.a/m.m*100)}`).join('')+'<button data-meta="1">Nueva meta</button>';
const d=items.tarjeta?.d||{},corte=+d['Fecha de corte'],lim=+d['Límite']||0;let av=[],tc='<small>En Tarjeta (Más) pon Límite y Fecha de corte (solo el día, ej. 15).</small>';
if(corte>=1&&corte<=31){const hd=new Date(h+'T12:00');const cd=o=>{const y=hd.getFullYear(),m=hd.getMonth()+o;return new Date(y,m,Math.min(corte,new Date(y,m+1,0).getDate()),12).toISOString().slice(0,10)};
const ult=cd(0)<=h?cd(0):cd(-1),prox=cd(0)>h?cd(0):cd(1),lp=dia(+d['Días para pagar']||20,ult);
const cargos=movs.filter(m=>m.cta=='credito'&&m.f.slice(0,10)<=ult).reduce((a,m)=>a+m.monto,0),pagos=movs.filter(m=>m.a=='credito'&&m.tipo=='transfer').reduce((a,m)=>a+m.monto,0),sal=Math.max(0,cargos-pagos);
const min=Math.min(sal,Math.max(sal*(+d['% mínimo sobre saldo']||1.5)/100,lim*.0125));
tc=fila('Deuda total',money(Math.max(0,-s.credito)))+fila('Disponible',money(lim+s.credito))+fila('Pago para no generar intereses',money(sal))+fila('Pago mínimo estimado (sin intereses ni IVA)',money(min))+fila('Último / próximo corte',ult+' / '+prox)+fila('Fecha límite de pago',lp);
if(sal&&lp<=dia(7))av.push(`Tarjeta: paga ${money(sal)} antes del ${lp}`);if(prox<=dia(3))av.push(`Corte de tarjeta el ${prox}`)}
$('edotc').innerHTML=tc;
planes.filter(p=>p.f&&p.f<=dia(7)).forEach(p=>av.push(`${esc(p.n)}: ${p.m?money(p.m):''} (${p.f})`));
$('avisos').innerHTML=av.length?`<div class="card" style="border:1px solid var(--a)"><h3>Avisos</h3>${av.join('<br>')}</div>`:'';
const c=get('cal',{pago:0,diario:0,dias:{}});let acum=libre;
const dias=[...Array(35)].map((_,i)=>{const f=dia(i);if(i)acum+=(c.dias[f]?c.pago:0)-c.diario;acum-=planes.filter(p=>p.f&&(p.f==f||(!i&&p.f<f))).reduce((a,p)=>a+(p.m||0),0);return[f,acum]});
if(!$('cal').contains(document.activeElement))$('cal').innerHTML=`<small>Pago por día de trabajo</small><input type="number" data-cal="pago" value="${c.pago||''}"><small>Gasto diario estimado (taxi, comida)</small><input type="number" data-cal="diario" value="${c.diario||''}"><small>Toca los días que trabajas. Abajo: dinero que te quedaría.</small><div class="cal">${dias.map(([f,v])=>`<button data-dia="${f}" class="${c.dias[f]?'on':''}">${f.slice(8)}/${f.slice(5,7)}<br><span style="${v<0?'color:#f55':''}">${Math.round(v)}</span></button>`).join('')}</div>`}
document.body.addEventListener('click',e=>{const d=e.target.closest('button')?.dataset;if(!d)return;const i=d.rec??d.no;
if(i!=null)save({id:`rec-${dia()}-${i}`,t:'mov',tipo:'gasto',cat:'Taxi',cta:$('tcta').value,monto:tarifa,f:hoy(),nota:RUTAS[i],sub:'',del:d.no!=null});
if(d.meta){const n=prompt('Nombre de la meta'),m=+prompt('Cantidad objetivo');if(n&&m>0)save({t:'meta',n,m,a:0})}
if(d.ab){const m=items[d.ab],v=+prompt('¿Cuánto abonas? (negativo para quitar)');if(v)save({...m,a:m.a+v})}
if(d.dia){const c=get('cal',{pago:0,diario:0,dias:{}});save({...c,dias:{...c.dias,[d.dia]:!c.dias[d.dia]}})}});
document.body.addEventListener('change',e=>{const d=e.target.dataset;
if(d.pr){const p=get('presup',{v:{}});save({...p,v:{...p.v,[d.pr]:e.target.value}})}
if(d.cal){save({...get('cal',{pago:0,diario:0,dias:{}}),[d.cal]:+e.target.value})}});
TC.splice(4,0,'% mínimo sobre saldo','Días para pagar');tarjeta();
const base=render;render=()=>{base();extra()};$('mes').onchange=render;render();
card('s0','acc','Mis acciones');
function cartera(){if($('acc').contains(document.activeElement))return;const pr=get('precios',{v:{}}),h={};
all('mov').filter(m=>m.tipo=='compra'||m.tipo=='venta').sort((a,b)=>a.f.localeCompare(b.f)).forEach(m=>{const k=m.tk+'|'+m.cta,p=h[k]||(h[k]={q:0,c:0});
if(m.tipo=='compra'){p.q+=m.cant;p.c+=m.cant*m.precio+(m.com||0)}else if(p.q){const n=Math.min(m.cant,p.q);p.c-=p.c/p.q*n;p.q-=n}});
$('acc').innerHTML=Object.entries(h).filter(x=>x[1].q>0).map(([k,p])=>{const[tk,cta]=k.split('|'),mon=cta=='webull'?'USD':'MXN',a=+pr.v[k]||0,g=a*p.q-p.c;
return `<div>${fila(`${esc(tk)} · ${p.q} · ${CTAS[cta]||''}`,`${money(p.c)} ${mon}`)}<small>Precio actual (${mon})</small><input type="number" step="0.01" data-px="${esc(k)}" value="${a||''}">${a?`<small>Vale ${money(a*p.q)} · <span style="color:${g<0?'#d33':'#3a9d6a'}">${money(g)} (${(g/p.c*100).toFixed(1)}%)</span></small>`:''}</div>`}).join('')||'<small>Sin acciones</small>'}
document.body.addEventListener('change',e=>{const k=e.target.dataset.px;if(k){const p=get('precios',{v:{}});e.target.blur();save({...p,v:{...p.v,[k]:e.target.value}})}});
const base2=render;render=()=>{base2();cartera()};$('mes').onchange=render;render();
function enCuentas(){const pr=get('precios',{v:{}}),h={};
all('mov').filter(m=>m.tipo=='compra'||m.tipo=='venta').sort((a,b)=>a.f.localeCompare(b.f)).forEach(m=>{const k=m.tk+'|'+m.cta,p=h[k]||(h[k]={q:0,c:0});
if(m.tipo=='compra'){p.q+=m.cant;p.c+=m.cant*m.precio+(m.com||0)}else if(p.q){const n=Math.min(m.cant,p.q);p.c-=p.c/p.q*n;p.q-=n}});
for(const cta of['gbm','webull']){const v=Object.entries(h).filter(([k])=>k.endsWith('|'+cta)).reduce((a,[k,p])=>a+(+pr.v[k]?p.q*pr.v[k]:p.c),0);
const fl=[...$('saldos').querySelectorAll('.li')].find(x=>x.firstElementChild.textContent==CTAS[cta]);
if(v&&fl)fl.insertAdjacentHTML('afterend',fila(`<small>↳ en acciones</small>`,`${money(v)}${cta=='webull'?' USD':''}`))}}
const base3=render;render=()=>{base3();enCuentas()};$('mes').onchange=render;render();
card('s0','diario','Por día, últimos 14 días');
function porDia(){const movs=all('mov').filter(m=>m.cta!='usd'),col=['#e0602f','#3a9d6a','#3b82d6'];
const ds=[...Array(14)].map((_,i)=>{const d=dia(i-13),l=movs.filter(m=>m.f.startsWith(d)),s=f=>l.filter(f).reduce((a,m)=>a+m.monto,0);
return[d,s(m=>m.tipo=='gasto'),s(m=>m.tipo=='ingreso'),s(m=>m.tipo=='transfer'&&m.a=='debito')]}),mx=Math.max(1,...ds.flatMap(x=>x.slice(1)));
$('diario').innerHTML=`<small><span style="color:${col[0]}">■ Gastos</span> <span style="color:${col[1]}">■ Ingresos</span> <span style="color:${col[2]}">■ Depósitos</span></small><div class="bars">${ds.map(x=>`<div style="display:flex;gap:1px;align-items:flex-end;justify-content:center;flex-wrap:wrap;min-width:0">${x.slice(1).map((v,j)=>`<i style="width:28%;height:${v/mx*80}px;background:${col[j]}"></i>`).join('')}<span style="width:100%">${x[0].slice(8)}</span></div>`).join('')}</div>`+ds.filter(x=>x[1]||x[2]||x[3]).reverse().map(x=>fila(x[0].slice(8)+'/'+x[0].slice(5,7),`<span style="color:${col[0]}">${money(x[1])}</span> · <span style="color:${col[1]}">${money(x[2])}</span> · <span style="color:${col[2]}">${money(x[3])}</span>`)).join('')}
const base4=render;render=()=>{base4();porDia()};$('mes').onchange=render;render();
$('rutas').insertAdjacentHTML('beforeend',['centro → UABC','UABC → centro'].map(r=>`<button data-u="${r}">${r} $18</button>`).join('')+'<button data-o="1">otros → casa</button>');
document.body.addEventListener('click',e=>{const d=e.target.closest('button')?.dataset;if(!d||!(d.u||d.o))return;let nota=d.u,monto=18;
if(d.o){const x=prompt('¿Desde dónde?');if(!x)return;monto=+prompt('¿Cuánto pagaste?',tarifa);if(!(monto>0))return;nota=x+' → casa'}
save({t:'mov',tipo:'gasto',cat:'Taxi',cta:$('tcta').value,monto,f:hoy(),nota,sub:''});alert('Taxi guardado: $'+monto)});
function aviso(){let u=0;try{u=+localStorage.respaldo||0}catch(e){}
if(Date.now()-u>6048e5)$('avisos').insertAdjacentHTML('beforeend','<div class="card" style="border:1px solid var(--a)">Haz tu respaldo semanal.<button class="go" data-resp="1">Respaldar ahora</button></div>')}
$('exp').addEventListener('click',()=>{try{localStorage.respaldo=Date.now()}catch(e){}render()});
document.body.addEventListener('click',e=>{if(e.target.dataset.resp)$('exp').click()});
const base5=render;render=()=>{base5();aviso()};$('mes').onchange=render;render();
$('tipo').insertAdjacentHTML('beforeend','<option value="inicial" hidden>Saldo inicial</option>');
$('add').insertAdjacentHTML('afterend','<button id="canc" hidden>Cancelar</button>');
function fin(){$('add').textContent='Agregar';$('add').onclick=add;$('canc').hidden=true;$('tipo').value='gasto';campos()}
$('canc').onclick=fin;
document.body.addEventListener('click',e=>{const id=e.target.closest('button')?.dataset.ed;if(!id)return;const m=items[id];
$('tipo').value=m.tipo;campos();
const pon=(i,v)=>{const el=$(i);if(!el||v==null||v==='')return;if(el.tagName=='SELECT'&&![...el.options].some(o=>o.value==v))el.add(new Option(v,v));el.value=v};
for(const k of['cat','sub','cta','a','tk','cant','precio','com','f','nota'])pon(k,m[k]);
pon('monto',+(m.monto/(m.fx||1)).toFixed(2));if(m.fx&&m.fx!=1)pon('fx',m.fx);
$('add').textContent='Guardar cambios';$('canc').hidden=false;
$('add').onclick=()=>{const orig=save;let ok=false;save=o=>{ok=true;orig({...m,...o,cat:o.cat||m.cat,monto:m.tipo=='compra'&&m.monto===0?0:o.monto})};try{add()}finally{save=orig}if(ok)fin()};
document.querySelectorAll('section').forEach(x=>x.classList.toggle('v',x.id=='s1'));scrollTo(0,0)});
