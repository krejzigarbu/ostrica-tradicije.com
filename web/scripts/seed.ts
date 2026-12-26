import { randomBytes } from 'node:crypto'
import fs from 'node:fs'
import path from 'node:path'
import { localPayload } from './local'
import { guideExamples } from './guide-examples'

const payload = await localPayload()
const dir = path.resolve('../docs/dizajn/assets')
const file = path.join(process.env.LOCALAPPDATA!, 'OstricaTradicije','admin-local.txt')

async function admin() {
  if ((await payload.count({collection:'users'})).totalDocs) return
  const email='admin@ostrica.test'
  const password=randomBytes(21).toString('base64url')
  fs.writeFileSync(file, 'http://127.0.0.1:3100/admin\r\n'+email+'\r\n'+password+'\r\n', {flag:'wx',mode:0o600})
  try {
    await payload.create({collection:'users', data:{email,password}})
  } catch (error) {
    fs.unlinkSync(file)
    throw error
  }
}
const media = async (name:string, alt:string) => {
  const existing = await payload.find({ collection:'media', where:{ filename:{equals:name}}, limit:1 })
  return existing.docs[0] || await payload.create({collection:'media',filePath:path.join(dir,name),data:{alt}})
}

const categories = [
  ['lov-i-ribolov','Lov i ribolov','slika-3.jpg','Drvena drška na tamnoj podlozi'],
  ['preklopni-nozevi','Preklopni noževi','slika-4.jpg','Par preklopnih noževa'],
  ['kuhinjski-setovi','Kuhinjski setovi','slika-2.jpg','Kuhinjski set u drvenom stalku'],
] as const
const models = [
  ['crni-greben','Crni Greben',9900,0,'greben-demo.png','Teksturisana drška i narandžasti detalj na crnom kamenu. Generisani prikaz probnog modela.',1],
  ['ruska-finka','Ruska Finka',8500,0,'slika-1.jpg','Polirano sečivo na tamnoj podlozi.',2],
  ['gorski-javor','Gorski Javor',6900,0,'slika-13.jpg','Drvena drška i kožna futrola.',3],
  ['morava','Morava',4500,1,'slika-4.jpg','Preklopni model sa detaljima u tonu drveta.'],
  ['kuhinjski-set','Kuhinjski set',12500,2,'slika-2.jpg','Kuhinjski noževi sa stalkom za odlaganje.'],
  ['bistrica','Bistrica',5400,1,'slika-5.jpeg','Preklopni model sa teksturom na dršci.'],
  ['jasen','Jasen',8900,0,'slika-15.jpg','Tamna drška sa svetlim ukrasima.'],
  ['senka','Senka',9000,0,'slika-8.jpeg','Zaobljena drška i šara na sečivu.'],
  ['tara','Tara',5900,1,'slika-3.jpg','Preklopni oblik sa drvenom drškom.'],
] as const

try {
  await admin()
  const ids:number[]=[]
  for (const [slug,title,name,alt] of categories) {
    const old = await payload.find({collection:'categories',where:{slug:{equals:slug}},limit:1})
    const category=old.docs[0] || await payload.create({collection:'categories',data:{
      slug,title,image:(await media(name,alt)).id,_status:'published'
    }})
    ids.push(category.id)
  }
  for (const [slug,title,price,cat,name,description,featureRank] of models) {
    if ((await payload.count({collection:'products',where:{slug:{equals:slug}}})).totalDocs) continue
    await payload.create({collection:'products',data:{
      slug,title,price,sku:'PROBA-'+slug.toUpperCase(),categories:[ids[cat]],description,
      image:(await media(name,description)).id,featureRank,available:true,_status:'published',
    }})
  }
  for (const [slug,title,name,body] of [
    ['nega-drveta','Kako sačuvati drvenu dršku?','slika-15.jpg','Drvenu dršku očisti ručno i obriši mekom krpom odmah nakon pranja. Za negu prati uputstvo proizvođača.'],
    ['obrada','Šta otkriva površina sečiva?','slika-17.jpg','Polirane površine odražavaju svetlost poput ogledala. Satenasta obrada prepoznaje se po finim ujednačenim linijama.'],
  ]) {
    if ((await payload.count({collection:'posts',where:{slug:{equals:slug}}})).totalDocs) continue
    await payload.create({collection:'posts',data:{slug,title,body,image:(await media(name,title)).id,_status:'published'}})
  }
  const products = await payload.find({collection:'products',pagination:false,depth:0,select:{slug:true}})
  for (const {image,products:models,sections,...guide} of guideExamples) {
    const existing = await payload.find({collection:'posts',draft:true,depth:0,where:{slug:{equals:guide.slug}},limit:1})
    if (existing.docs.length) continue
    const relatedProducts=models.flatMap(slug=>products.docs.filter(p=>p.slug===slug).map(p=>p.id))
    await payload.create({collection:'posts',data:{
      ...guide,_status:'published',relatedProducts,image:(await media(image,guide.title)).id,
      sections:await Promise.all(sections.map(async section=>({
        ...section,photo:section.photo ? (await media(section.photo,section.heading)).id : undefined,
      }))),
    }})
  }
  console.log('Probni katalog je spreman.')
} finally {
  await payload.destroy()
}
// Payload leaves background timers open after closing its database pool.
process.exit(0)
