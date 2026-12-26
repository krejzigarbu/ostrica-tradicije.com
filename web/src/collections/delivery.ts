import type { GlobalConfig } from 'payload'

export const Delivery: GlobalConfig = {
  slug: 'delivery',
  label: 'Dostava i plaćanje',
  admin: {
    group: 'Sadržaj',
    preview: () => '/dostava-i-placanje',
    description: 'Cena i prag besplatne dostave prate obračun u korpi. Ovde uređuješ tekstove i fotografiju.',
  },
  access: { read: () => true, update: ({ req }) => req.user?.collection === 'users' },
  fields: [
    {
      name: 'intro', type: 'textarea', label: 'Uvod', required: true,
      defaultValue: 'Šaljemo kurirskom službom na adrese u Srbiji. Plaćanje je isključivo pouzećem, prilikom preuzimanja paketa.',
    },
    {
      name: 'photo', type: 'upload', relationTo: 'media', label: 'Naslovna fotografija',
      admin: { description: 'Izaberi horizontalni kadar. Bez izbora se prikazuje ilustracija paketa.' },
    },
    {
      name: 'order', type: 'textarea', label: 'Poručivanje', required: true,
      defaultValue: 'Dodaj proizvode u korpu i proveri količine. Za kupovinu ti nije potreban nalog.',
    },
    {
      name: 'address', type: 'textarea', label: 'Adresa za dostavu', required: true,
      defaultValue: 'Unesi ime i prezime, telefon, ulicu i broj, mesto i poštanski broj. Ako je potrebno, dodaj ulaz i broj stana.',
    },
    {
      name: 'payment', type: 'textarea', label: 'Preuzimanje i plaćanje', required: true,
      defaultValue: 'Kada kurir donese paket, plati ukupan iznos iz pregleda porudžbine. Plaćanje unapred nije potrebno.',
    },
  ],
}
