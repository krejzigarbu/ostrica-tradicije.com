import { absolute } from '@/site'
import { storeName } from '@/seo'

export function StructuredData({data}: {data: Record<string, unknown>}) {
  const json = JSON.stringify({'@context':'https://schema.org', ...data}).replace(/</g, '\\u003c')
  return <script type="application/ld+json" dangerouslySetInnerHTML={{__html: json}}/>
}

export const seller = { '@type':'Organization', '@id':absolute('/#prodavnica'), name:storeName, url:absolute('/') }

export function Breadcrumbs({items}: {items: [string, string][]}) {
  return <StructuredData data={{'@type':'BreadcrumbList',
    itemListElement:[['Početna','/'], ...items].map(([name,path], i) =>
      ({'@type':'ListItem', position:i+1, name, item:absolute(path)})),
  }}/>
}

export function Answers({items}: {items: {question:string, answer:string}[]}) {
  if (!items.length) return null
  return <StructuredData data={{'@type':'FAQPage',
    mainEntity:items.map(({question,answer}) => ({
      '@type':'Question', name:question, acceptedAnswer:{'@type':'Answer', text:answer},
    })),
  }}/>
}
