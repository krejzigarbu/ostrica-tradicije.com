'use strict';
const $=s=>document.querySelector(s), all=s=>Array.from(document.querySelectorAll(s))
const paths={
 arrow:'M3 12h18m-7-7 7 7-7 7',back:'M21 12H3m7 7-7-7 7-7',up:'M5 19 19 5M6 5h13v13',top:'M12 21V3m-7 7 7-7 7 7',down:'m5 9 7 7 7-7',
 cart:'M4 7h16l1 14H3L4 7Zm4 2V6a4 4 0 0 1 8 0v3',search:'M21 21l-5.3-5.3M18 10.5a7.5 7.5 0 1 1-15 0 7.5 7.5 0 0 1 15 0Z',
 heart:'M12 21 3.2 12C-2.3 5.8 6.2-.6 12 5.8 17.8-.6 26.3 5.8 20.8 12Z',
 truck:'M2 17V5h12v12H8m6-9h4l4 5v4h-2m-6 0h2M8 17a2 2 0 1 1-4 0 2 2 0 1 1 4 0Zm12 0a2 2 0 1 1-4 0 2 2 0 1 1 4 0Z',
 plus:'M5 12h14M12 5v14',close:'M5 5l14 14M5 19 19 5',menu:'M2 7h20M2 16h16',zoom:'M3 10V3h7m4 0h7v7m0 4v7h-7m-4 0H3v-7',
 check:'M4 12l5 5L20 6',trash:'M3 6h18M9 6V3h6v3M5 6l1 15h12l1-15M10 10v7m4-7v7'
}
const icon=k=>`<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="${paths[k]}"/></svg>`
all('[data-icon]').forEach(el=>el.innerHTML=icon(el.dataset.icon))
const price=n=>n.toLocaleString('sr-Latn-RS')+' RSD'
const file=id=>id===99?'assets/greben-demo.png':'assets/slika-'+id+([0,5,7,8,9].includes(id)?'.jpeg':'.jpg')
const img=(id,alt='',cls='')=>`<img class="${cls} p${id}" alt="${alt}" src="${file(id)}" draggable="false">`
const groups=[['Lov i ribolov',3],['Preklopni noževi',4],['Kuhinjski setovi',2]]
const items=[
 ['Crni Greben',99,9900,0,'Satenasta završna obrada sečiva, teksturisana crna drška i tanak narandžasti detalj.'],
 ['Gorski Javor',13,6900,0,'Drvena drška u tamnosmeđim tonovima i svetlija kožna futrola.'],
 ['Bistrica',5,5400,1,'Preklopni model sa teksturom na dršci.'],
 ['Kuhinjski set',2,12500,2,'Kuhinjski noževi sa drvenim stalkom za odlaganje.'],
 ['Ruska Finka',1,8500,0,'Svetlo polirano sečivo u kontrastu sa tamnom drškom.'],
 ['Morava',4,4500,1,'Preklopni model sa detaljima u tonu drveta.'],
 ['Jasen',15,8900,0,'Tamna drška sa svetlim metalnim detaljima.'],
 ['Senka',8,9000,0,'Zaobljena drška i prepoznatljiva šara na sečivu.'],
 ['Tara',3,5900,1,'Šara drveta na dršci i kompaktan preklopni oblik.']
]
const guides=[
 [15,'Održavanje','Kako sačuvati drvenu dršku?','Drvenu dršku očisti ručno i obriši mekom krpom odmah nakon pranja. Dug kontakt sa vodom može da promeni oblik drveta.','Za negu biraj sredstva koja preporučuje proizvođač. Izbegavaj mašinu za pranje sudova i direktnu toplotu.'],
 [17,'Materijali','Šta otkriva površina sečiva?','Polirane površine odražavaju svetlost skoro kao ogledalo. Na satenastoj obradi vide se fine, ujednačene linije, a mat površina daje mekši odsjaj.','Izgled sam po sebi ne govori dovoljno o vrsti čelika. Pri poređenju proveri deklaraciju i uputstvo proizvođača.']
]
const reduced=matchMedia('(prefers-reduced-motion: reduce)')
const favorite=new Set(),bag=new Map()
const heart=i=>`<button class="round love" data-love="${i}" aria-label="Omiljeni, ${items[i][0]}" aria-pressed="${favorite.has(i)}">${icon('heart')}</button>`
const hero=$('.showcase'),stage=$('#stage'),featured=[0,4,1]
let active=0,group=-1,expanded=false,shown=0,qty=1,toastTimer
$('.thumbs').innerHTML=featured.map((id,i)=>`<button data-slide="${i}" aria-label="${items[id][0]}">${img(items[id][1])}</button>`).join('')
function renderSlide(n,dir=1){
 const next=(n+featured.length)%featured.length
 if(next===active&&stage.children.length)return
 const old=stage.lastElementChild
 stage.replaceChildren()
 if(old&&!reduced.matches){
  old.querySelector('.pitch').remove()
  old.querySelector('button')?.remove()
  old.className='scene past';old.setAttribute('aria-hidden','true')
  stage.append(old);setTimeout(()=>old.remove(),1000)
 }
 active=next
 const id=featured[active],[name,pic,cost]=items[id],words=name.split(' ')
 const sparks=active===0?Array.from({length:13},(_,i)=>`<i style="--x:${(i*31)%97}%;--d:${i*0.13}s;--y:${i%4*14+4}%"></i>`).join(''):''
 stage.insertAdjacentHTML('beforeend',`<div class="scene live ${dir<0?'reverse':''} ${old?'change':'start'}">
 <div class="visual shot${active}"><div class="art">${img(pic,'','mainPhoto')}<div class="embers">${sparks}</div></div>
 <button class="loupe" data-zoom="${id}" aria-label="Uvećaj fotografiju modela ${name}">${icon('zoom')}</button></div>
 <div class="pitch">
 <div class="kicker"><b class="mark"></b>Izdvojeni model</div>
 <h1><span><b>${words[0]}</b></span> <span><b>${words[1]}</b></span></h1>
 <div class="price">${price(cost)}</div>
 <div class="actions"><button class="cta" data-item="${id}">Pogledaj model ${icon('arrow')}</button>${heart(id)}</div>
 </div></div>`)
 $('#announce').textContent=name+', '+price(cost)
 $('#slideNo').textContent='0'+(active+1)
 $('.progress i').style.transform='translateX('+100*active+'%)'
 all('[data-slide]').forEach((b,i)=>b.setAttribute('aria-pressed',i===active))
}
renderSlide(0)
let touch
hero.addEventListener('touchstart',e=>{touch=e.touches[0]},{passive:true})
hero.addEventListener('touchend',e=>{
 if(!touch)return
 const dx=e.changedTouches[0].clientX-touch.clientX,dy=e.changedTouches[0].clientY-touch.clientY
 if(Math.abs(dx)>55&&Math.abs(dy)<45)renderSlide(active-Math.sign(dx),-Math.sign(dx))
 touch=null
})
hero.onkeydown=e=>{
 if(!['ArrowLeft','ArrowRight'].includes(e.key))return
 e.preventDefault()
 const dir=e.key==='ArrowLeft'?-1:1
 renderSlide(active+dir,dir)
 if(!hero.contains(document.activeElement))hero.focus({preventScroll:true})
}
hero.onpointermove=e=>{
 if(e.pointerType!=='mouse'||reduced.matches)return
 const r=hero.getBoundingClientRect()
 hero.style.setProperty('--dx',((e.clientX-r.left)/r.width-.5)*-14+'px')
 hero.style.setProperty('--dy',((e.clientY-r.top)/r.height-.5)*-10+'px')
}
hero.onpointerleave=()=>{hero.style.setProperty('--dx','0px');hero.style.setProperty('--dy','0px')}
$('.tiles').innerHTML=groups.map(([name,pic],i)=>`<button class="tile" data-group="${i}">${img(pic)}<span class="tileIndex">0${i+1}</span><span class="caption">${name}<i class="round">${icon('up')}</i></span></button>`).join('')
$('.stories').innerHTML=guides.map(([pic,label,title],i)=>`<button data-guide="${i}"><div class="cover">${img(pic)}</div><small>${label}</small><span class="caption">${title}${icon('up')}</span></button>`).join('')
const groupLinks=groups.map(([name],i)=>`<button data-group="${i}">${name}${icon('up')}</button>`).join('')
$('#dropdown').innerHTML=groupLinks
$('.filters').innerHTML=['Sve',...groups.map(g=>g[0])].map((t,n)=>`<button data-filter="${n-1}">${t}</button>`).join('')
function catalog(){
 let ids=items.map((p,i)=>i).filter(i=>group<0||items[i][3]===group)
 const sort=Number($('select').value)
 if(sort)ids.sort((a,b)=>sort*(items[a][2]-items[b][2]))
 all('[data-filter]').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.filter===group))
 $('.cards').innerHTML=ids.slice(0,expanded?ids.length:4).map((id,n)=>{
  const [name,pic,cost,g]=items[id]
  return `<article style="--n:${n%4}"><button class="product" data-item="${id}"><div class="cover">${img(pic)}</div><small>${groups[g][0]}</small><h3>${name}</h3><strong>${price(cost)}</strong></button>
  ${heart(id)}<button class="round quick" data-add="${id}" aria-label="Dodaj u korpu, ${name}">${icon('plus')}</button></article>`
 }).join('')
 $('.more').hidden=expanded||ids.length<=4
}
$('select').onchange=catalog
catalog()
const dialog=$('#drawer'),zoom=$('#zoom')
function panel(title,html,view){
 dialog.dataset.view=view
 $('#panel').innerHTML=`<div class="panelHead"><h2 id="panelTitle" tabindex="-1">${title}</h2><button class="round" data-action="close" aria-label="Zatvori">${icon('close')}</button></div>${html}`
 if(!dialog.open)dialog.showModal()
 dialog.scrollTop=0
 $('#panelTitle').focus({preventScroll:true})
}
function inform(text){
 const el=$('.toast');el.textContent=text;el.classList.add('visible')
 clearTimeout(toastTimer);toastTimer=setTimeout(()=>el.classList.remove('visible'),1900)
}
function row(id){
 let [name,pic,cost]=items[id]
 return `<button class="row" data-item="${id}">${img(pic)}<span>${name}<small>${price(cost)}</small></span>${icon('up')}</button>`
}
function saved(){
 const list=Array.from(favorite).map(id=>`<div class="savedRow">${row(id)}${heart(id)}</div>`).join('')
 panel('Omiljeni',list||'<p>Još nema sačuvanih modela. Dodaj ih dodirom na srce.</p><button class="cta" data-group="-1">Istraži ponudu</button>','saved')
}
function toggle(id){
 if(favorite.has(id))favorite.delete(id);else favorite.add(id)
 all('[data-love="'+id+'"]').forEach(b=>b.setAttribute('aria-pressed',favorite.has(id)))
 $('#savedCount').hidden=!favorite.size;$('#savedCount').textContent=favorite.size
 if(dialog.open&&dialog.dataset.view==='saved')saved()
 if(!dialog.open)inform(favorite.has(id)?'Sačuvano u omiljenim':'Uklonjeno iz omiljenih')
}
const clean=s=>s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replaceAll('đ','dj')
function search(){
 panel('Pretraga','<input type="search" placeholder="Naziv ili kategorija" aria-label="Naziv ili kategorija"><div id="results"></div>','search')
 const input=$('input')
 input.oninput=()=>$('#results').innerHTML=items.map(([n,,,g],i)=>clean(n+' '+groups[g][0]).includes(clean(input.value.trim()))?row(i):'').join('')||'<p>Probaj drugi naziv ili kategoriju.</p>'
 input.oninput();input.focus()
}
const stepper=(id,n)=>`<div class="qty"><button data-qty="${id}" data-dir="-1" aria-label="Smanji količinu" ${n===1?'disabled':''}>−</button><output>${n}</output><button data-qty="${id}" data-dir="1" aria-label="Povećaj količinu" ${n===99?'disabled':''}>+</button></div>`
function item(id){
 shown=id;qty=1
 const [name,pic,cost,g,desc]=items[id]
 panel(name,`<button class="fullPhoto" data-zoom="${id}">${img(pic,'Uvećaj fotografiju, '+name)}${icon('zoom')}</button>
 <small>${groups[g][0]}</small><h3>${price(cost)}</h3><p>${desc}</p>
 <div class="actions">${stepper(-1,1)}${heart(id)}</div>
 <button class="cta" data-add="${id}">Dodaj u korpu ${icon('cart')}</button>
 <p>Kurirska dostava u Srbiji. Plaćanje pouzećem. Besplatna dostava za porudžbine preko 10.000 RSD.</p>
 <small>Probni artikal${pic===99?' · Generisana fotografija':''}</small>`,'item')
}
function cart(keep=false){
 const prev=dialog.scrollTop
 let total=0,count=0
 const lines=Array.from(bag).map(([id,n])=>{
  let [name,pic,cost]=items[id]
  total+=cost*n;count+=n
  return `<div class="bagLine">${img(pic)}<div><strong>${name}</strong><small>${price(cost*n)}</small>${stepper(id,n)}</div><button data-remove="${id}" aria-label="Ukloni ${name}">${icon('trash')}</button></div>`
 }).join('')
 $('#cartCount').textContent=count
 panel('Korpa',total?`${lines}<div class="sum">Vrednost artikala <strong>${price(total)}</strong></div><div class="meter"><i style="width:${Math.min(total/10001*100,100)}%"></i></div>
 <p>${total>10000?'Dostava je besplatna.':'Još '+price(10001-total)+' do besplatne dostave.'}</p>
 <small>Probna korpa · Poručivanje nije omogućeno</small>
 <button class="cta" data-action="close">Nastavi razgledanje ${icon('arrow')}</button>`:'<p>Korpa je prazna.</p><button class="cta" data-group="-1">Pogledaj proizvode</button>','cart')
 if(keep)dialog.scrollTop=prev
}
function menu(open){
 $('#dropdown').hidden=!open
 $('[data-action="catMenu"]').setAttribute('aria-expanded',open)
}
document.addEventListener('keydown',e=>{if(e.key==='Escape')menu(false)})
document.addEventListener('focusin',e=>{if(!e.target.closest('#dropdown,[data-action="catMenu"]'))menu(false)})
document.addEventListener('click',e=>{
 const b=e.target.closest('button,a')
 if(!b||b.dataset.action!=='catMenu')menu(false)
 if(e.target===dialog){dialog.close();return}
 if(e.target===zoom||e.target===$('#zoom img')){zoom.close();return}
 if(!b)return
 if(b.tagName==='A'){if(dialog.open)dialog.close();return}
 const d=b.dataset
 switch(d.action){
 case 'catMenu':menu($('#dropdown').hidden);return
 case 'close':dialog.close();return
 case 'closeZoom':zoom.close();return
 case 'menu':panel('Meni','<div class="menu"><button data-group="-1">Svi proizvodi</button>'+groupLinks+'<button data-action="saved">Omiljeni</button><a href="#vodici">Vodiči</a><a href="#kontakt">Kontakt</a></div>','menu');return
 case 'saved':saved();return
 case 'cart':cart();return
 case 'search':search();return
 }
 if('move'in d)renderSlide(active+Number(d.move),+d.move)
 if('slide'in d)renderSlide(+d.slide,+d.slide>active?1:-1)
 if('group'in d||'filter'in d){
  if(dialog.open)dialog.close()
  group=Number(d.group??d.filter);expanded=false;catalog()
  if('group'in d)$('#ponuda').scrollIntoView()
 }
 if(b.matches('.more')){expanded=true;catalog();all('.product')[4]?.focus({preventScroll:true})}
 if('guide'in d){
  const [pic,label,title,p1,p2]=guides[d.guide]
  panel(label,`${img(pic,title,'guide')}<h3>${title}</h3><p>${p1}</p><p>${p2}</p>`,'guide')
 }
 if('item'in d)item(+d.item)
 if('zoom'in d){
  let [name,pic]=items[d.zoom];const image=$('#zoom img')
  image.src=file(pic);image.alt=name;zoom.showModal()
 }
 if('love'in d)toggle(+d.love)
 if('qty'in d){
  const id=+d.qty,delta=+d.dir
  if(id===-1){
   qty+=delta
   $('#panel .qty').outerHTML=stepper(-1,qty)
  }else{bag.set(id,bag.get(id)+delta);cart(true)}
  const control=$('[data-qty="'+id+'"][data-dir="'+delta+'"]')
  if(!control.disabled)control.focus({preventScroll:true})
 }
 if('remove'in d){bag.delete(+d.remove);cart(true)}
 if('add'in d){
  const id=+d.add,amount=(dialog.open&&dialog.dataset.view==='item'&&shown===id)?qty:1
  bag.set(id,Math.min(99,(bag.get(id)||0)+amount));cart()
 }
})
const observer=new IntersectionObserver(entries=>entries.forEach(e=>{
 if(e.isIntersecting){e.target.classList.add('reveal');observer.unobserve(e.target)}
}),{threshold:.02})
all('.block').forEach(el=>observer.observe(el))


