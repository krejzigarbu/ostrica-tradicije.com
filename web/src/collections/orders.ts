import type { CollectionConfig } from 'payload'
import { payments, states } from '../commerce/model'

export const Orders: CollectionConfig = {
  slug:'orders', labels:{singular:'Porudžbina',plural:'Porudžbine'},
  admin:{group:'Prodavnica',useAsTitle:'reference',defaultColumns:['reference','name','total','status','createdAt']},
  access:{
    read:({req}) => req.user?.collection === 'users',
    create:() => false, delete:() => false,
    update:({req}) => req.user?.collection === 'users' && req.context.processOrder === true,
  },
  fields:[
    {name:'reference',type:'text',label:'Broj porudžbine',required:true,unique:true},
    {name:'requestKey',type:'text',label:'Zahtev',required:true,unique:true,hidden:true},
    {name:'signature',type:'text',label:'Kontrolna vrednost',required:true,hidden:true},
    {name:'name',type:'text',label:'Kupac',required:true},
    {name:'phone',type:'text',label:'Telefon',required:true},
    {name:'email',type:'email',label:'Imejl'},
    {name:'street',type:'text',label:'Adresa',required:true},
    {name:'postal',type:'text',label:'Poštanski broj',required:true},
    {name:'city',type:'text',label:'Mesto',required:true},
    {name:'note',type:'textarea',label:'Napomena kupca'},
    {name:'lines',type:'json',label:'Artikli',required:true},
    {name:'subtotal',type:'number',label:'Proizvodi',required:true},
    {name:'shipping',type:'number',label:'Dostava',required:true},
    {name:'total',type:'number',label:'Za naplatu',required:true},
    {name:'testRate',type:'checkbox',label:'Probna tarifa',defaultValue:false},
    {name:'status',type:'select',label:'Status',required:true,index:true,defaultValue:'received',
      options:Object.entries(states).map(([value,label])=>({value,label}))},
    {name:'payment',type:'select',label:'Naplata',required:true,defaultValue:'pending',
      options:Object.entries(payments).map(([value,label])=>({value,label}))},
    {name:'tracking',type:'text',label:'Broj pošiljke'},
    {name:'internalNote',type:'textarea',label:'Interna beleška'},
    {name:'history',type:'json',label:'Istorija',required:true},
    {name:'previews',type:'json',label:'Imejlovi pri prijemu',required:true},
  ],
}
