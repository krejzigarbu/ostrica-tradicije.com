import type { GlobalConfig } from 'payload'

export const Faq: GlobalConfig = {
  slug: 'faq',
  label: 'Česta pitanja',
  admin: {
    group: 'Sadržaj',
    preview: () => '/cesta-pitanja',
    description: 'Pitanja se grupišu prema nazivu teme. Prevuci redove da promeniš redosled. Prvo pitanje određuje mesto teme.',
  },
  access: { read: () => true, update: ({ req }) => req.user?.collection === 'users' },
  fields: [
    {
      name: 'intro', type: 'textarea', label: 'Uvod', required: true,
      defaultValue: 'Pronađi odgovor o proizvodima, poručivanju, dostavi i plaćanju.',
    },
    {
      name: 'items', type: 'array', label: 'Pitanja i odgovori', required: true, minRows: 1,
      labels: { singular: 'Pitanje', plural: 'Pitanja' },
      fields: [
        { name: 'topic', type: 'text', label: 'Tema', required: true, maxLength: 48 },
        { name: 'question', type: 'text', label: 'Pitanje', required: true },
        { name: 'answer', type: 'textarea', label: 'Odgovor', required: true,
          admin: { description: 'Oznaka [prag] prikazuje iznos za besplatnu dostavu iz obračuna korpe.' } },
        { name: 'link', type: 'select', label: 'Povezana stranica', options: [
          { label: 'Svi proizvodi', value: 'catalog' },
          { label: 'Kontakt', value: 'contact' },
          { label: 'Dostava i plaćanje', value: 'delivery' },
          { label: 'Reklamacije i povraćaj', value: 'returns' },
          { label: 'Uslovi kupovine', value: 'terms' },
          { label: 'Politika privatnosti', value: 'privacy' },
        ] },
      ],
    },
  ],
}
