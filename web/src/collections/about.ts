import type { GlobalConfig } from 'payload'

export const About: GlobalConfig = {
  slug:'about',label:'O nama',
  admin:{
    group:'Sadržaj',preview:()=>'/o-nama',
    description:'Za podebljan deo teksta koristi dve zvezdice sa obe strane, na primer **Oštrica Tradicije**. Izmene se vide na sajtu čim ih sačuvaš.',
  },
  access:{read:()=>true,update:({req})=>req.user?.collection==='users'},
  fields:[
    {name:'intro',type:'textarea',label:'Uvod',required:true,
      defaultValue:'**Oštrica Tradicije** je porodična prodavnica specijalizovana za prodaju noževa svih vrsta, sa tradicijom dugom više od 10 godina.'},
    {name:'cover',type:'upload',relationTo:'media',label:'Naslovna fotografija',
      admin:{description:'Izaberi široku fotografiju sa motivom na desnoj strani. Bez izbora se koristi početna ilustracija.'}},
    {name:'year',type:'number',label:'Istaknuta godina osnivanja',required:true,min:1000,max:9999,defaultValue:2013},
    {name:'story',type:'textarea',label:'Naša priča',required:true,
      defaultValue:'Još od 2013. godine posvećeni smo tome da našim kupcima obezbedimo **pouzdan, kvalitetan i pažljivo odabran asortiman** – bilo da su u pitanju **kuhinjski, lovački, sportski** ili **noževi za svakodnevnu upotrebu**.'},
    {name:'selection',type:'textarea',label:'Kako biramo noževe',required:true,
      defaultValue:'Iako **ne proizvodimo noževe sami**, posvećeni smo izboru samo najkvalitetnijih proizvoda proverenih proizvođača. Svaki komad koji se nađe u našoj ponudi pažljivo je odabran prema kriterijumima izdržljivosti, ergonomije, estetike i pouzdanosti.'},
    {name:'photo',type:'upload',relationTo:'media',label:'Fotografija uz izbor noževa',
      admin:{description:'Najbolje odgovara kvadratna fotografija. Bez izbora se koristi početna slika.'}},
    {name:'belief',type:'textarea',label:'Izdvojena poruka',required:true,
      defaultValue:'Verujemo da je nož više od alata — to je **simbol preciznosti, veštine i tradicije**, zbog čega posebnu pažnju posvećujemo svakom detalju ponude.'},
    {name:'mission',type:'textarea',label:'Naša misija',required:true,
      defaultValue:'Naša misija je da kupac bude u potpunosti zadovoljan, kako kvalitetom proizvoda, tako i celokupnim iskustvom kupovine. Poverenje koje gradimo sa kupcima temelj je na kome gradimo našu priču.'},
    {name:'welcome',type:'textarea',label:'Dobrodošlica',required:true,
      defaultValue:'Dobrodošli u svet oštrice i tradicije – dobrodošli u Oštricu Tradicije!'},
  ],
}
