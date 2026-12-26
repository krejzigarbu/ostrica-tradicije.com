const $=s=>document.querySelector(s),all=s=>[...document.querySelectorAll(s)]
const theme=document.body.className, A=theme==='suma',B=theme==='celik',C=theme==='studio'
const paths={
 arrow:'M3 12h18m-7-7 7 7-7 7', up:'M5 19 19 5M6 5h13v13',right:'m9 5 7 7-7 7',down:'m6 9 6 6 6-6',
 cart:'M4 7h16l1 14H3L4 7Zm4 2V6a4 4 0 0 1 8 0v3',search:'M21 21l-5.3-5.3M18 10.5a7.5 7.5 0 1 1-15 0 7.5 7.5 0 0 1 15 0Z',
 truck:'M2 17V5h12v12H8m6-9h4l4 5v4h-2m-6 0h2M8 17a2 2 0 1 1-4 0 2 2 0 1 1 4 0Zm12 0a2 2 0 1 1-4 0 2 2 0 1 1 4 0Z',
 plus:'M5 12h14M12 5v14', close:'M5 5l14 14M5 19 19 5', menu:'M2 8h20M2 16h20',
 leaf:'M2 20 9 6l4 8 3-6 6 12ZM6 12l3 2 2-2',back:'M21 12H3m7 7-7-7 7-7',check:'M4 12l5 5L20 6'
}
const ico=(key,size=22)=>`<svg aria-hidden="true" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="${paths[key]}"/></svg>`
const src=n=>'assets/slika-'+n+([0,5,7,8,9].includes(n)?'.jpeg':'.jpg')
const photo=(id,alt='',cls='')=>`<img class="${cls}" src="${src(id)}" alt="${alt}" draggable="false">`
const logo='<a class="logo" href="#vrh" aria-label="Oštrica Tradicije, početna">Oštrica<br>tradicije</a>'
const money=n=>n.toLocaleString('sr-Latn-RS')+' RSD'
const cats=[['Lov i ribolov',3],['Kuhinjski setovi',2],['Preklopni noževi',4]]
const products=[
 ['Javor',13,6900,0,'Drvena drška i kožna futrola u toplim tonovima.'],
 ['Finka',1,8500,0,'Naglašen kontrast poliranog sečiva i tamne drške.'],
 ['Bistrica',5,5400,2,'Preklopni model sa teksturom na dršci.'],
 ['Kuhinjski set',2,12500,1,'Komplet kuhinjskih noževa sa drvenim stalkom.'],
 ['Jasen',15,8900,0,'Tamna drška sa metalnim detaljima.'],
 ['Morava',4,4500,2,'Preklopni model sa detaljima u tonu drveta.'],
 ['Senka',8,9000,0,'Zaobljena drška i izražena šara na sečivu.'],
 ['Tara',3,5900,2,'Tekstura drveta na dršci i kompaktan preklopni oblik.']
]
const nav='<a href="'+(C?'#naslovna':'#kategorije')+'">Kategorije</a><a href="#proizvodi">Proizvodi</a><a href="#vodici">Vodiči</a><a href="#kontakt">Kontakt</a>'
const shipping='Besplatna dostava za porudžbine preko 10.000 RSD'
document.body.id='vrh'
$('header').innerHTML=`<div class="notice">${ico('truck',17)}${shipping}</div><div class="bar">
<button class="mobile" aria-label="Meni" data-act="menu">${ico('menu')}</button>${logo}<nav>${nav}</nav>
<div class="tools"><button aria-label="Pretraži proizvode" data-act="search">${ico('search')}</button>
<button aria-label="Korpa" data-act="cart">${ico('cart')}<span class="count">0</span></button></div></div>`
const slides=A?[
 [3,'Lov i ribolov','Za dane<br><em>u prirodi.</em>','Istraži kolekciju',0],
 [4,'Preklopni noževi','Detalji koji<br><em>ostaju.</em>','Pogledaj modele',2],
 [2,'Kuhinjski setovi','Za tvoj<br><em>ritual kuvanja.</em>','Istraži setove',1]
]:[
 [1,'Kolekcija / 01','Ruska<br><em>Finka</em>','Pogledaj model',1],
 [8,'Kolekcija / 02','Model<br><em>Senka</em>','Pogledaj model',6],
 [13,'Kolekcija / 03','Model<br><em>Javor</em>','Pogledaj model',0]
]
let current=0,group=-1,cart={},lastFocus
const hero=$('#naslovna')
function scene(i){
 let [id,label,title,cta,to]=slides[i]
 return `<div class="scene s${i}">${photo(id,'','land')}<div class="copy">
 <div class="eyebrow">${A?ico('leaf',27):'<i></i>'}${label}</div>
 <h1>${title}</h1><button class="cta" data-${A?'group':'item'}="${to}">${cta}${ico('arrow',21)}</button></div></div>`
}
const controls=`<div class="controls"><button data-step="-1" aria-label="Prethodna fotografija">${ico('back')}</button><button data-step="1" aria-label="Sledeća fotografija">${ico('arrow')}</button><span class="counter">01</span><span class="track"><b></b></span>03</div>`
function tile(i,large=false){
 let [label,id]=cats[i]
 return `<button class="tile ${large?'large':''}" data-group="${i}">${photo(id)}<span>${large?`<small>Kuhinjski setovi</small><h1>U srcu<br>kuhinje.</h1><strong>Otkrij setove ${ico('arrow',18)}</strong>`:`<b>${label}</b><i>${ico('up')}</i>`}</span></button>`
}
hero.innerHTML=C?tile(1,true)+tile(0)+tile(2):`<div class="stage" aria-live="polite">${scene(0)}</div>${controls}${B?`<div class="rail">${slides.map(([id,,title],i)=>`<button aria-label="${title.replace(/<[^>]+>/g,' ')}" aria-pressed="${!i}" data-go="${i}">${photo(id)}</button>`).join('')}</div>`:'<a href="#kategorije" class="scroll">Istraži ponudu <span>↓</span></a>'}`
function move(i){
 current=(i+3)%3
 let prev=$('.scene:not(.out)')
 prev.querySelector('.copy').remove()
 prev.classList.add('out')
 $('.stage').insertAdjacentHTML('beforeend',scene(current))
 setTimeout(()=>prev.remove(),850)
 $('.counter').textContent='0'+(current+1)
 $('.track b').style.transform='translateX('+(100*current)+'%)'
 all('[data-go]').forEach((el,n)=>el.setAttribute('aria-pressed',n===current))
}
let touchX,touchY
if(!C){
 hero.ontouchstart=e=>{touchX=e.touches[0].clientX;touchY=e.touches[0].clientY}
 hero.ontouchend=e=>{let dx=e.changedTouches[0].clientX-touchX;if(Math.abs(dx)>60&&Math.abs(e.changedTouches[0].clientY-touchY)<45)move(current-Math.sign(dx))}
}
const label=(name,n)=>`<div class="label">${B?'// 0'+n+'  ':''}${name}</div>`
const sec=(title,name,n,end='')=>`<div class="heading"><div>${label(name,n)}<h2>${title}</h2></div>${end}</div>`
const goAll=`<button class="link" data-group="-1">Svi proizvodi ${ico('arrow',19)}</button>`
if(B){
 let row='<span>Lov i ribolov ✳ Preklopni noževi ✳ Kuhinjski setovi ✳ </span>'
 $('#traka').innerHTML=`<div aria-hidden="true">${row.repeat(6)}</div><button data-act="pause" aria-label="Pauziraj traku">Ⅱ</button>`
}
$('#kategorije').innerHTML=C?'':sec(A?'Odaberi po nameni':'Kategorije','Kolekcije',2,goAll)+`<div class="tiles">${cats.map((_,i)=>tile(i)).join('')}</div>`
function card(p,i){
 return `<article class="card"><button class="detail" data-item="${i}"><div class="pic">${photo(p[1],p[0],p[1]===1?'finka':'')}</div>
 <small>${cats[p[3]][0]}</small><h3>${p[0]}</h3><p>${money(p[2])}</p></button><button class="add" aria-label="Dodaj u korpu, ${p[0]}" data-add="${i}">${ico('plus')}</button></article>`
}
const tabs=`<div class="tabs">${['Sve',...cats.map(c=>c[0])].map((s,i)=>`<button data-tab="${i-1}">${s}</button>`).join('')}</div>`
$('#proizvodi').innerHTML=sec(C?'Izbor za tebe':B?'Izdvojeni modeli':'Izdvojeni proizvodi','Iz ponude',1,tabs)+'<div class="cards"></div><button class="more"></button>'
function filter(i,expanded=false){
 group=i
 all('[data-tab]').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.tab===i))
 let filtered=products.map((p,n)=>group===-1||group===p[3]?card(p,n):'').filter(Boolean)
 $('.cards').innerHTML=filtered.slice(0,expanded?99:4).join('')
 $('.more').hidden=filtered.length<=4
 $('.more').innerHTML=expanded?'Prikaži manje':'Prikaži još '+ico('down',16)
 $('.more').onclick=()=>filter(i,!expanded)
}
filter(-1)
const articles=[
 ['Kako se održava drvena drška?',15,'Drvenu dršku operi ručno blagim sredstvom i odmah je osuši mekom krpom. Izbegavaj dugo potapanje, mašinu za sudove i držanje uz izvor toplote. Za zaštitu površine prati preporuke proizvođača.'],
 ['Šta govori završna obrada sečiva?',17,'Mat, polirana i teksturisana površina drugačije reflektuju svetlost. Izgled ne otkriva pouzdano sastav čelika ili njegovu tvrdoću. Za poređenje proveri podatke proizvođača i uputstvo za održavanje.']
]
$('#vodici').innerHTML=sec('Iz beležnice','Vodiči',3)+`<div class="stories">${articles.map(([title,id],i)=>`<button data-read="${i}"><div class="pic">${photo(id)}</div><span>${title}${ico('up')}</span></button>`).join('')}</div>`
$('footer').innerHTML=`<div>${logo}<a href="mailto:ostricatradicije@gmail.com">ostricatradicije@gmail.com</a></div>
<div><p>Kurirska isporuka u Srbiji · Plaćanje pouzećem</p><p>${shipping}</p></div>
<div><a href="#vrh">Nazad na vrh ↑</a><a href="index.html">Sva tri predloga ↗</a></div><small>Vizuelni predlog · Probni nazivi i cene · Poručivanje nije omogućeno</small>`
const modal=$('dialog')
function openPanel(title,content){
 $('#panel').innerHTML=`<div class="top"><h2 id="naslov">${title}</h2><button aria-label="Zatvori" data-act="close">${ico('close',28)}</button></div>${content}`
 if(!modal.open){lastFocus=document.activeElement;modal.showModal();document.body.style.overflow='hidden'}
 modal.scrollTop=0
}
modal.onclose=()=>{document.body.style.overflow='';lastFocus?.focus({preventScroll:true})}
modal.onclick=e=>{if(e.target===modal)modal.close()}
const normalize=s=>s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/đ/g,'dj')
function search(){
 openPanel('Pretraga','<input type="search" placeholder="Naziv proizvoda ili kategorija" aria-label="Pretraga proizvoda"><div class="results"></div>')
 let input=$('input')
 input.oninput=()=>$('.results').innerHTML=products.map(([name,id,price,c],i)=>normalize(name+' '+cats[c][0]).includes(normalize(input.value.trim()))?`<button class="row" data-item="${i}">${photo(id)}<b>${name}</b>${money(price)}</button>`:'').join('')||'<p>Nema rezultata. Pokušaj drugi naziv.</p>'
 input.oninput();input.focus()
}
function showCart(){
 let total=0,count=0
 let rows=Object.entries(cart).map(([i,q])=>{
 let [name,id,price]=products[i];total+=price*q;count+=q
 return `<div class="row">${photo(id)}<div><b>${name}</b><div class="qty"><button aria-label="Smanji količinu" data-minus="${i}">−</button>${q}<button aria-label="Povećaj količinu" data-add="${i}">+</button></div></div>${money(q*price)}</div>`
 }).join('')
 $('.count').textContent=count
 openPanel('Korpa',rows?`${rows}<div class="sum"><b>Vrednost artikala</b>${money(total)}</div><p>${total>10000?'Dostava je besplatna.':shipping+'.'}</p><p>Plaćanje pouzećem</p><small>Probna korpa · Poručivanje nije omogućeno.</small><button class="cta" data-act="close">Nastavi razgledanje ${ico('arrow')}</button>`:'<p>Korpa je prazna.</p><button class="cta" data-group="-1">Pogledaj proizvode</button>')
}
document.addEventListener('click',e=>{
 const b=e.target.closest('button,a');if(!b)return
 let d=b.dataset
 if(b.tagName==='A'){if(modal.open)modal.close();return}
 if('act'in d){
 if(d.act==='close')modal.close()
 if(d.act==='menu')openPanel('Meni','<div class="menu">'+nav+'</div>')
 if(d.act==='search')search()
 if(d.act==='cart')showCart()
 if(d.act==='pause'){let paused=$('#traka').classList.toggle('paused');b.textContent=paused?'▶':'Ⅱ';b.setAttribute('aria-label',paused?'Pokreni traku':'Pauziraj traku')}
 }
 if('go'in d)move(+d.go)
 if('step'in d)move(current+Number(d.step))
 if('tab'in d)filter(+d.tab)
 if('group'in d){modal.close();filter(+d.group);$('#proizvodi').scrollIntoView()}
 if('read'in d){const [t,id,txt]=articles[d.read];openPanel(t,photo(id,t,'big')+'<p>'+txt+'</p>')}
 if('item'in d){
 let [name,id,price,c,txt]=products[d.item]
 openPanel(name,`${photo(id,name,'big')}<small>${cats[c][0]}</small><p>${txt}</p><h3>${money(price)}</h3><p>${shipping}. Plaćanje pouzećem.</p><button class="cta" data-add="${d.item}">Dodaj u korpu ${ico('cart')}</button><small>Probni proizvod · Vizuelni predlog</small>`)
 }
 if('add'in d||'minus'in d){let i=d.add??d.minus;cart[i]=(cart[i]||0)+(d.add?1:-1);if(!cart[i])delete cart[i];showCart()}
})
const io=new IntersectionObserver(entries=>entries.forEach(e=>{if(e.isIntersecting){e.target.classList.add('entered');io.unobserve(e.target)}}),{threshold:0.04})
all('.block').forEach(el=>io.observe(el))


