import type { Access, CollectionConfig, Field, NumberFieldSingleValidation } from 'payload'
import { randomUUID } from 'node:crypto'
import path from 'node:path'
import { validateSalePrice } from '../commerce/pricing'
import { slugify } from '../seo'

const staff: Access = ({ req }) => Boolean(req.user)
const validateSale: NumberFieldSingleValidation = (value, { siblingData }) =>
  validateSalePrice(value, (siblingData as {price:number}).price)
const published: Access = ({ req }) => req.user ? true : { _status: { equals: 'published' } }
const privateAccess = { create: staff, read: staff, update: staff, delete: staff }
const editorial = {
  access: { ...privateAccess, read: published, readVersions: staff },
  versions: { drafts: true, maxPerDoc: 15 },
}

const title: Field = { name:'title', label:'Naziv', type:'text', required:true }
const slug: Field = {
  name:'slug', label:'URL oznaka', type:'text', unique:true, required:true,
  admin:{ position:'sidebar', description:'Automatski iz naziva. Sačuvaj staru oznaku pri prenosu.' },
  hooks: {
    beforeValidate: [({ value, siblingData }) => slugify(value || siblingData.title || '')],
    beforeDuplicate: [({ value }) => String(value) + '-' + randomUUID().slice(0,6)],
  },
}
const image: Field = { name:'image', type:'upload', relationTo:'media', label:'Naslovna fotografija', required:true }
const seo: Field = {
  type:'collapsible',label:'Prikaz u pretrazi',admin:{initCollapsed:true}, fields:[
    {name:'seoTitle',label:'SEO naslov',type:'text'},
    {name:'seoDescription',label:'Meta opis',type:'textarea'},
  ],
}
export const Users: CollectionConfig = {
  slug:'users', labels:{singular:'Administrator',plural:'Administratori'}, auth:true,
  admin:{useAsTitle:'email', group:'Podešavanja'},access:privateAccess, fields:[],
}
export const Media: CollectionConfig = {
  slug:'media', labels:{singular:'Fotografija',plural:'Fotografije'},
  access:{...privateAccess, read:()=>true},
  admin:{useAsTitle:'alt',group:'Sadržaj'},
  upload: { staticDir:path.join(process.cwd(),'media'), mimeTypes:['image/jpeg','image/webp','image/png','image/avif'] },
  fields:[{name:'alt',type:'text',label:'Opis fotografije',required:true}],
}
export const Categories: CollectionConfig = {
  slug:'categories', labels:{singular:'Kategorija',plural:'Kategorije'},
  ...editorial, admin:{useAsTitle:'title', group:'Prodavnica',defaultColumns:['title','slug','_status']},
  fields:[title,{name:'description',label:'Uvod',type:'textarea'},image,slug,seo],
}
export const Products: CollectionConfig = {
  slug:'products', labels:{singular:'Proizvod',plural:'Proizvodi'},
  ...editorial,
  access: {
    ...editorial.access,
    read: ({req}) => req.user ? true : {
      _status: { equals:'published' }, hiddenFromStore: { equals:false },
    },
  },
  admin:{useAsTitle:'title', group:'Prodavnica',listSearchableFields:['title','sku'],
    defaultColumns:['title','image','sku','price','salePrice','categories','_status']},
  fields:[
    title,
    {type:'row',fields:[
      {name:'price',type:'number',label:'Redovna cena u RSD',required:true,min:1,
        validate: (value: number | null | undefined) =>
          (Number.isSafeInteger(value) && Number(value)>0) || 'Unesi pozitivan ceo iznos u dinarima.'},
      {name:'salePrice',type:'number',label:'Akcijska cena u RSD',min:1,
        admin:{description:'Za završetak akcije obriši iznos i objavi izmene.'},
        validate:validateSale,
        hooks:{beforeDuplicate:[()=>null]}},
      {name:'sku',type:'text',label:'Šifra',unique:true,required:true,
        hooks:{beforeValidate:[({value})=>value || 'OT-'+randomUUID().slice(0,8).toUpperCase()],
          beforeDuplicate:[()=> 'OT-'+randomUUID().slice(0,8).toUpperCase()]}},
    ]},
    {name:'categories',label:'Kategorije',type:'relationship',relationTo:'categories',hasMany:true,required:true},
    image,
    {name:'gallery',label:'Dodatne fotografije',type:'upload',relationTo:'media',hasMany:true},
    {name:'description',type:'textarea',label:'Opis proizvoda',required:true},
    {name:'questions',type:'array',label:'Pitanja i odgovori',
      labels:{singular:'Pitanje',plural:'Pitanja'},
      admin:{description:'Navedi samo proverene podatke za ovaj model. Odgovori se vide na stranici proizvoda.'},
      hooks:{beforeDuplicate:[()=>[]]},
      fields:[
        {name:'question',type:'text',label:'Pitanje',required:true,maxLength:200},
        {name:'answer',type:'textarea',label:'Odgovor',required:true,maxLength:1200},
      ]},
    {name:'available',label:'Može se poručiti',type:'checkbox',defaultValue:true,admin:{position:'sidebar'}},
    {name:'hiddenFromStore',label:'Sakrij sa sajta',type:'checkbox',defaultValue:false,admin:{position:'sidebar'}},
    {name:'featureRank',type:'number',min:1,label:'Redosled na početnoj',admin:{
      position:'sidebar',description:'Manji broj ide prvi. Ostavi prazno za prikaz samo u katalogu.'},
      hooks:{beforeDuplicate:[()=>null]}},
    slug,seo,
  ],
}
export const Posts: CollectionConfig = {
  slug:'posts',labels:{singular:'Članak',plural:'Blog'},
  ...editorial,admin:{
    useAsTitle:'title',group:'Sadržaj',defaultColumns:['title','topic','featureRank','_status','updatedAt'],
    listSearchableFields:['title','topic'],
    preview:doc=>doc._status==='published' && doc.slug ? '/blog/'+doc.slug : null,
  },
  fields:[
    title,
    {name:'topic',label:'Tema',type:'text',maxLength:40,
      admin:{description:'Ista tema grupiše članke u filteru, na primer Održavanje.'}},
    {name:'summary',label:'Kratak opis',type:'textarea',maxLength:220,
      admin:{description:'Prikazuje se uz naslov na listi i na početku članka.'}},
    image,
    {name:'body',label:'Tekst članka',type:'textarea',required:true,
      admin:{description:'Glavni tekst ili uvod. Pasuse odvoji praznim redom.'}},
    {name:'sections',label:'Poglavlja',type:'array',labels:{singular:'Poglavlje',plural:'Poglavlja'},
      admin:{description:'Dodaj poglavlja po potrebi. Prevuci ih da promeniš redosled.'},
      fields:[
        {name:'heading',label:'Podnaslov',type:'text',required:true},
        {name:'text',label:'Tekst',type:'textarea',required:true},
        {name:'photo',label:'Fotografija',type:'upload',relationTo:'media'},
        {name:'caption',label:'Potpis ispod fotografije',type:'text',admin:{condition:(_,row)=>Boolean(row?.photo)}},
        {name:'tip',label:'Izdvojen savet',type:'textarea'},
      ]},
    {name:'relatedProducts',label:'Povezani proizvodi',type:'relationship',relationTo:'products',hasMany:true,
      admin:{description:'Pronađi proizvode po nazivu ili šifri i poređaj ih. Na sajtu se vide samo objavljeni modeli.'}},
    {name:'featureRank',label:'Redosled isticanja',type:'number',min:1,admin:{position:'sidebar',
      description:'Manji broj ide prvi. Prva tri označena članka ulaze u veliki prikaz. Ostavi prazno za redovnu objavu.'},
      hooks:{beforeDuplicate:[()=>null]}},
    slug,seo,
  ],
}
