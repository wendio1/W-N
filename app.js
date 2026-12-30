import {PERFUMES as P} from './catalogo.js';
import {firebaseConfig as cfg} from './firebase-config.js';
const $=v=>(+v).toLocaleString('pt-BR',{style:'currency',currency:'BRL'});
const E=s=>String(s??'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const num=s=>parseFloat(String(s).replace(',','.'));
const byId=Object.fromEntries(P.map(p=>[p.id,p]));
let ev=[],tab='Painel',per='Mês',q='',sx='',user='Você',db;
const desc=p=>{const f=p.f.toLowerCase(),t=[['frut','notas de frutas, alegre e jovem'],['gourmand','toque doce, envolvente e marcante'],['aqu','sensação fresca, ótima para o calor'],['cítrico','saída cítrica e refrescante'],['amadeirado','fundo de madeiras, elegante'],['ambar','calor e boa presença, bom para a noite'],['oriental','doce e intenso'],['fou','frescor aromático e clássico'],['fougère','frescor aromático e clássico'],['chipre','sofisticado, com contraste marcante'],['chypre','sofisticado, com contraste marcante'],['aromát','ervas frescas, versátil no dia a dia'],['floral','coração de flores, delicado e feminino']].filter(x=>f.includes(x[0])).slice(0,2).map(x=>x[1]);return t.length?'Perfume com '+t.join('; ')+'.':''};
// estoque e lucro são calculados a partir do histórico (a saída usa a remessa mais antiga)
function calc(){const lots={},mov=[];for(const e of [...ev].sort((a,b)=>a.t-b.t)){if(e.k=='meta')continue;const l=lots[e.p]??=[];
 if(e.k=='compra'){if(!e.cam)l.push([e.q,e.c]);mov.push(e);continue}
 let n=e.q,custo=0;while(n&&l[0]){const x=Math.min(n,l[0][0]);custo+=x*l[0][1];l[0][0]-=x;n-=x;if(!l[0][0])l.shift()}mov.push({...e,custo})}
 return{lots,mov}}
const qt=l=>(l||[]).reduce((a,x)=>a+x[0],0),sum=(a,f)=>a.reduce((s,e)=>s+f(e),0);
const dia=t=>new Date(t).toLocaleDateString('pt-BR');
const desde=p=>{const d=new Date();d.setHours(0,0,0,0);if(p=='Semana')d.setDate(d.getDate()-6);if(p=='Mês')d.setDate(1);if(p=='Ano')d.setMonth(0,1);return p=='Tudo'?0:+d};
function res(mov,de,ate=Infinity){const f=mov.filter(e=>e.t>=de&&e.t<ate),k=t=>f.filter(e=>e.k==t),v=k('venda'),c=k('compra');
 const rec=sum(v,e=>e.q*e.v),cus=sum(v,e=>e.custo),pro=sum(k('provador'),e=>e.custo),per=sum(k('perda'),e=>e.custo),fia=sum(v.filter(e=>e.pg=='Fiado'&&!e.pago),e=>e.q*e.v);
 return{v,c,rec,cus,pro,per,fia,un:sum(v,e=>e.q),inv:sum(c,e=>e.q*e.c),uc:sum(c,e=>e.q),luc:rec-cus-pro-per}}
const img=p=>p.img?`<img src="${p.img}" alt="" loading="lazy">`:'<div class="ph"></div>';
const nomes=()=>P.filter(p=>(!sx||p.s==sx)&&(p.n+' '+p.i).toLowerCase().includes(q.toLowerCase()));
const card=(p,extra,btn='')=>`<div class="card">${img(p)}<div class="g" data-a="ver" data-id="${p.id}"><b>${E(p.n)}</b><br><small>${E(p.i)}</small><br><small>${extra}</small></div>${btn}</div>`;
const linha=(a,b)=>`<div class="card"><div class="g">${a}</div><b>${b}</b></div>`,kpi=(a,b,c='')=>`<div class="k"><small>${a}</small><b>${b}</b><small>${c}</small></div>`;
const nome=e=>E(byId[e.p]?.n||'?');
const reg=e=>linha(`${e.k} · ${nome(e)} × ${e.q}${e.cam?' · <span class="low">a caminho</span>':''}<br><small>${dia(e.t)} · ${E(e.u)} ${E(e.pg||'')}</small>`,(e.cam?`<button data-a="chegou" data-id="${e.id}">Chegou</button> `:'')+`<button class="s" data-a="apagar" data-id="${e.id}">Desfazer</button>`);
const chips=(l,at,a)=>`<div class="chips">${l.map(x=>`<button class="${at==x[0]?'':'s'}" data-a="${a}" data-id="${x[0]}">${x[1]}</button>`).join('')}</div>`;
const periodos=()=>chips(['Hoje','Semana','Mês','Ano','Tudo'].map(x=>[x,x]),per,'per');
function grafico(mov){const mes=per=='Ano'||per=='Tudo',L=mes?6:7;const bs=[...Array(L)].map((_,i)=>{const d=new Date();d.setHours(0,0,0,0);if(mes){d.setDate(1);d.setMonth(d.getMonth()-(L-1-i))}else d.setDate(d.getDate()-(L-1-i));const f=new Date(d);mes?f.setMonth(f.getMonth()+1):f.setDate(f.getDate()+1);const r=res(mov,+d,+f);return[mes?d.toLocaleDateString('pt-BR',{month:'short'}):dia(d).slice(0,5),r.rec,r.luc]});
 const mx=Math.max(1,...bs.flatMap(b=>[b[1],b[2]]));return `<h2>Receita (azul) e lucro (vinho)</h2><div class="k col">${bs.map(b=>`<div title="${$(b[1])} / ${$(b[2])}"><span><i style="height:${b[1]/mx*100}%"></i><i style="height:${Math.max(0,b[2])/mx*100}%"></i></span>${b[0]}<br>${Math.round(b[2])}</div>`).join('')}</div>`}
function painel(){const{lots,mov}=calc(),de=desde(per),r=res(mov,de),all=res(mov,0),sem=res(mov,desde('Semana'));
 const est=Object.values(lots).flat(),parado=sum(est,x=>x[0]*x[1]),un=sum(est,x=>x[0]),caixa=all.rec-all.fia-all.inv;
 const ant=de?res(mov,de-(Date.now()-de),de):null,meta=[...ev].filter(e=>e.k=='meta').sort((a,b)=>b.t-a.t)[0]?.v,mm=res(mov,desde('Mês')).luc;
 const top={};r.v.forEach(e=>top[e.p]=(top[e.p]||0)+e.q);const pg={};r.v.forEach(e=>pg[e.pg]=(pg[e.pg]||0)+e.q*e.v);
 const ritmo=sem.un*30/7,medio=all.un?(all.rec-all.cus)/all.un:0;
 return periodos()+`<div class="hero">Lucro líquido · ${per}<b>${$(r.luc)}</b>${r.un} frascos vendidos${ant?` · período anterior: ${$(ant.luc)}`:''}</div>`
 +(meta?`<div class="k">Meta do mês: ${$(mm)} de ${$(meta)}<progress max="${meta}" value="${Math.max(0,mm)}" style="width:100%"></progress></div>`:'')
 +'<h2>Vendas</h2><div class="gr">'+kpi('Receita',$(r.rec))+kpi('Custo dos vendidos',$(r.cus))+kpi('Ticket médio',$(r.v.length?r.rec/r.v.length:0),r.v.length+' vendas')+kpi('Margem',(r.rec?Math.round(r.luc/r.rec*100):0)+'%')+'</div>'
 +'<h2>Compras e perdas</h2><div class="gr">'+kpi('Investimento',$(r.inv),r.uc+' frascos')+kpi('Recebido − investido',$(r.rec-r.fia-r.inv))+kpi('Provadores',$(r.pro))+kpi('Perdas',$(r.per))+'</div>'
 +'<h2>Situação geral</h2><div class="gr">'+kpi('Saldo do negócio',$(caixa),caixa<0?`faltam ${Math.ceil(-caixa/35)} vendas de R$ 35 para empatar`:'investimento recuperado')+kpi('Estoque (custo)',$(parado),un+' frascos')+kpi('Se vender tudo a R$ 35',$(un*35),'lucro '+$(un*35-parado))+kpi('A receber (fiado)',$(all.fia))+kpi('Ritmo atual',Math.round(ritmo)+'/mês','pelos últimos 7 dias')+kpi('Projeção de 12 meses',$(ritmo*medio*12),'estimativa')+'</div>'
 +grafico(mov)+'<h2>Mais vendidos</h2>'+(Object.entries(top).sort((a,b)=>b[1]-a[1]).slice(0,5).map(t=>linha(nome({p:t[0]}),t[1])).join('')||'<p>Sem vendas no período.</p>')
 +'<h2>Formas de pagamento</h2>'+Object.entries(pg).map(x=>linha(E(x[0]),$(x[1]))).join('')}
function extrato(tipo){const{mov}=calc(),r=res(mov,desde(per)),l=tipo=='Vendas'?r.v:r.c,fiado=res(mov,0).v.filter(e=>e.pg=='Fiado'&&!e.pago);
 return periodos()+`<div class="hero">${tipo} · ${per}<b>${$(tipo=='Vendas'?r.rec:r.inv)}</b>${tipo=='Vendas'?r.un:r.uc} frascos</div>`
 +(tipo=='Vendas'&&fiado.length?'<h2>A receber</h2>'+fiado.map(e=>linha(`${E(e.cli||'Sem nome')} · ${nome(e)}`,`<button data-a="pago" data-id="${e.id}">Recebi ${$(e.q*e.v)}</button>`)).join(''):'')
 +'<h2>Lançamentos</h2>'+([...l].reverse().map(reg).join('')||'<p>Nada neste período.</p>')
 +(tipo=='Compras'?'<h2>Provadores e perdas</h2>'+mov.filter(e=>(e.k=='provador'||e.k=='perda')&&e.t>=desde(per)).reverse().map(reg).join(''):'<button class="full" data-a="tab" data-id="Vender">Nova venda</button>')}
function lista(){const{lots}=calc();let l=nomes();
 if(tab=='Vender')return l.filter(p=>qt(lots[p.id])).map(p=>card(p,qt(lots[p.id])+' em estoque',`<button data-a="vender" data-id="${p.id}">Vender</button>`)).join('')||'<p>Nada em estoque. Abra o Catálogo e registre uma compra.</p>';
 if(tab=='Estoque')return l.filter(p=>lots[p.id]).sort((a,b)=>qt(lots[a.id])-qt(lots[b.id])).map(p=>card(p,qt(lots[p.id])<2?'<span class="low">Repor</span> · tem '+qt(lots[p.id]):qt(lots[p.id])+' frascos',`<button class="s" data-a="comprar" data-id="${p.id}">Comprar</button>`)).join('')||'<p>Nenhuma compra registrada.</p>';
 return l.map(p=>card(p,E(p.f),`<button class="s" data-a="ver" data-id="${p.id}">Ver</button>`)).join('')}
const TABS=['Painel','Vender','Vendas','Compras','Estoque','Catálogo'];
function draw(){const busca=['Vender','Estoque','Catálogo'].includes(tab);
 m.innerHTML=(db?'':'<small>Modo demonstração: dados só neste aparelho</small>')+`<h2>${tab}</h2>`+(busca?`<input id="b" class="full" placeholder="Buscar perfume ou inspiração" value="${E(q)}">`+chips([['','Todos'],['F','Femininos'],['M','Masculinos']],sx,'sexo')+`<div id="l">${lista()}</div>`:tab=='Painel'?painel():extrato(tab));
 if(busca)b.oninput=()=>{q=b.value;l.innerHTML=lista()};
 n.innerHTML=['Painel','Vender','Catálogo'].map(t=>`<button class="${t==tab?'on':''}" data-a="tab" data-id="${t}">${t}</button>`).join('')}
function abrir(html,menu){d.className=menu?'menu':'';d.innerHTML=html+'<button class="s full" data-a="fechar">Fechar</button>';if(!d.open)d.showModal()}
const campo=(r,id,v,t='text')=>`<label>${r}<input id="${id}" value="${v}" inputmode="${t}"></label>`;
const acoes={
 menu:()=>abrir(TABS.map(t=>`<button class="${t==tab?'':'s'} full" data-a="tab" data-id="${t}">${t}</button>`).join('')+'<button class="s full" data-a="meta">Meta do mês</button><button class="s full" data-a="csv">Baixar planilha</button>'+(db?'<button class="s full" data-a="sair">Sair</button>':''),true),
 meta:()=>abrir('<h2>Meta de lucro do mês</h2>'+campo('Valor em R$','fm','500','decimal')+'<button class="full" data-a="salvarM">Salvar meta</button>'),
 salvarM:()=>{const v=num(fm.value);if(!(v>0))return alert('Informe um valor.');add({k:'meta',v});d.close()},
 tab:t=>{tab=t;d.close();draw();scrollTo(0,0)},sexo:s=>{sx=s;draw()},per:p=>{per=p;draw()},fechar:()=>d.close(),
 ver:id=>{const p=byId[id];abrir(`<div class="fotos">${p.img?`<img src="${p.img}" alt="Frasco">`:''}${p.ins?`<img src="${p.ins}" alt="Inspiração">`:''}</div><h2>${E(p.n)}</h2><p>Inspiração: ${E(p.i)}<br><small>${E(p.f)}</small></p><p>${desc(p)}</p><button class="full" data-a="comprar" data-id="${id}">Registrar compra</button><button class="s full" data-a="provador" data-id="${id}">Abrir provador</button><button class="s full" data-a="perda" data-id="${id}">Registrar perda</button><button class="s full" data-a="zap" data-id="${id}">Enviar no WhatsApp</button>`)},
 comprar:id=>abrir(`<h2>Compra: ${E(byId[id].n)}</h2>${campo('Quantidade','fq',1,'numeric')}${campo('Custo de cada um','fc','18,99','decimal')}<label><input type="checkbox" id="fk"> Ainda está a caminho</label><button class="full" data-a="salvarC" data-id="${id}">Salvar compra</button>`),
 salvarC:id=>{const k=Math.floor(num(fq.value)),c=num(fc.value);if(!(k>0&&c>0))return alert('Confira quantidade e custo.');add({k:'compra',p:id,q:k,c,cam:fk.checked});d.close()},
 chegou:id=>upd(id,{cam:false}),
 vender:id=>abrir(`<h2>Vender ${E(byId[id].n)}</h2>${campo('Quantidade','fq',1,'numeric')}${campo('Preço de cada um','fv','35,00','decimal')}<label>Pagamento<select id="fp"><option>Pix<option>Dinheiro<option>Cartão<option>Fiado</select></label>${campo('Cliente (se for fiado)','fn','')}<button class="full" data-a="salvarV" data-id="${id}">Confirmar venda</button>`),
 salvarV:id=>{const k=Math.floor(num(fq.value)),v=num(fv.value);if(!(k>0&&v>=0&&k<=qt(calc().lots[id])))return alert('Confira o estoque e o preço.');add({k:'venda',p:id,q:k,v,pg:fp.value,cli:fn.value});d.close()},
 provador:id=>{if(!qt(calc().lots[id]))return alert('Registre a compra primeiro.');add({k:'provador',p:id,q:1});d.close()},
 perda:id=>{if(!qt(calc().lots[id]))return alert('Não há estoque desse perfume.');add({k:'perda',p:id,q:1});d.close()},
 zap:id=>{const p=byId[id];open('https://wa.me/?text='+encodeURIComponent(`${p.n} 15 ml, inspirado em ${p.i}. ${desc(p)} R$ 35`))},
 pago:id=>upd(id,{pago:true}),apagar:id=>confirm('Desfazer este registro?')&&del(id),
 csv:()=>{const t='data;tipo;perfume;qtd;custo;preco;pagamento;quem\n'+calc().mov.map(e=>[dia(e.t),e.k,byId[e.p]?.n,e.q,e.c??e.custo?.toFixed(2),e.v??'',e.pg??'',e.u].join(';')).join('\n');const a=document.createElement('a');a.href=URL.createObjectURL(new Blob(['\ufeff'+t],{type:'text/csv'}));a.download='vendas.csv';a.click()}};
document.addEventListener('click',e=>{const x=e.target.closest('[data-a]');if(x)acoes[x.dataset.a](x.dataset.id)});
let add,upd,del;
if(!cfg){ev=JSON.parse(localStorage.wn||'[]');const save=()=>{localStorage.wn=JSON.stringify(ev);draw()};
 add=o=>{ev.push({...o,id:''+Date.now()+Math.random(),t:Date.now(),u:user});save()};upd=(id,o)=>{Object.assign(ev.find(e=>e.id==id),o);save()};del=id=>{ev=ev.filter(e=>e.id!=id);save()};draw()}
else{const g='https://www.gstatic.com/firebasejs/10.12.2/';
 const[A,Au,F]=await Promise.all(['app','auth','firestore'].map(x=>import(g+'firebase-'+x+'.js')));
 const app=A.initializeApp(cfg),auth=Au.getAuth(app);
 db=F.initializeFirestore(app,{localCache:F.persistentLocalCache({tabManager:F.persistentMultipleTabManager()})});
 const col=F.collection(db,'eventos'),erro=()=>alert('Não foi possível salvar ou ler. Confira a internet, o login e as regras.');
 add=o=>F.addDoc(col,{...o,t:Date.now(),u:user}).catch(erro);upd=(id,o)=>F.updateDoc(F.doc(db,'eventos',id),o).catch(erro);del=id=>F.deleteDoc(F.doc(db,'eventos',id)).catch(erro);
 acoes.sair=()=>Au.signOut(auth);
 acoes.entrar=()=>Au.signInWithEmailAndPassword(auth,fe.value.trim(),fs.value).catch(()=>alert('E-mail ou senha incorretos.'));
 let parar;Au.onAuthStateChanged(auth,u=>{parar?.();if(!u){n.innerHTML='';h.hidden=true;m.innerHTML=`<h1>W&amp;N Vendas</h1>${campo('E-mail','fe','')}<label>Senha<input id="fs" type="password"></label><button class="full" data-a="entrar">Entrar</button>`;return}
  h.hidden=false;user=u.email.split('@')[0];parar=F.onSnapshot(col,s=>{ev=s.docs.map(x=>({...x.data(),id:x.id}));draw()},erro)})}
if('serviceWorker' in navigator)navigator.serviceWorker.register('sw.js');
