import assert from 'node:assert/strict'
import { randomUUID } from 'node:crypto'
import { localPayload } from './local'

const payload = await localPayload()
const ids: number[] = []
const prefix = 'proba-' + randomUUID()
const base = process.argv.includes('--preview') ? 'http://127.0.0.1:3101' : 'http://127.0.0.1:3100'

async function read(path: string, status = 200) {
  const response = await fetch(base + path)
  assert.equal(response.status,status,path)
  return (await response.text()).split('<script>self.__next_f')[0]
}

try {
  const photo = (await payload.find({collection:'media',limit:1})).docs[0]
  const category = (await payload.find({collection:'categories',where:{_status:{equals:'published'}},limit:1})).docs[0]
  assert(category && photo,'Učitaj probne podatke.')
  const path = '/kategorije/' + category.slug
  await read(path)
  for (let i=1; i<=15; i++) {
    const doc = await payload.create({collection:'products',draft:i===15,data:{
      title:'Čelik ' + i, description:'Lokalna provera kataloga', image:photo.id, categories:[category.id],
      slug:prefix + '-' + i, sku:prefix + '-' + i, price:4000 + i, available:i!==14,
      _status:i===15 ? 'draft' : 'published',
    }})
    ids.push(doc.id)
  }
  const first = path + '?q=celik+' + prefix + '&od=4001&do=4015&dostupno=1&sort=skuplje'
  const second = first + '&page=2'
  const links = (html:string) => Array.from(html.matchAll(/href="\/noz\/([^"]+)"/g),m=>m[1])
  const page1 = await read(first)
  assert.deepEqual(links(page1),Array.from({length:12},(_,i) => prefix + '-' + (13-i)))
  assert(page1.includes(second.replaceAll('&','&amp;') + '#rezultati'))
  const page2 = await read(second)
  assert.deepEqual(links(page2),[prefix + '-1'])
  assert(page2.includes('rel="canonical"') && page2.includes(second.replaceAll('&','&amp;')))
  await read(first + '&page=3',404)
  assert.deepEqual(links(await read('/proizvodi?q=' + prefix + '&od=4014&sort=jeftinije')),[prefix + '-14'])
  await payload.update({collection:'products',id:ids[12],data:{salePrice:3500,_status:'published'}})
  assert.deepEqual(links(await read(path+'?q='+prefix+'&do=4001&sort=jeftinije')),[prefix+'-13',prefix+'-1'])
  assert.deepEqual(links(await read('/proizvodi?q='+prefix+'&od=4013&sort=skuplje')),[prefix+'-14'])
  console.log('OK — pretraga, raspon cena, dostupnost, redosled, dve stranice, linkovi, 404 i nacrt.')
} finally {
  try {
    for (const id of ids) await payload.delete({collection:'products',id})
  } finally {
    await payload.destroy()
  }
}
process.exit(0)
