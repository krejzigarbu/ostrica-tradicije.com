import type { GlobalConfig } from 'payload'

export const Contact: GlobalConfig = {
  slug: 'contact',
  label: 'Kontakt',
  admin: {
    group: 'Sadržaj',
    preview: () => '/kontakt',
    description: 'Imejl se prikazuje i u podnožju prodavnice. Izmene ne utiču na obaveštenja o porudžbinama.',
  },
  access: { read: () => true, update: ({ req }) => req.user?.collection === 'users' },
  fields: [
    {
      name: 'intro', type: 'textarea', label: 'Uvod', required: true,
      defaultValue: 'Treba ti pomoć pri izboru noža ili imaš pitanje o porudžbini? Javi nam se imejlom ili preko društvenih mreža.',
    },
    {
      name: 'email', type: 'email', label: 'Imejl', required: true,
      defaultValue: 'ostricatradicije@gmail.com',
    },
    {
      name: 'instagram', type: 'text', label: 'Instagram korisničko ime', required: true,
      defaultValue: 'ostrica.tradicije',
      admin: { description: 'Unesi korisničko ime bez znaka @.' },
      validate: (value: string | null | undefined) =>
        /^[a-z0-9_]+(?:\.[a-z0-9_]+)*$/i.test(value ?? '') || 'Proveri korisničko ime.',
      maxLength: 30,
    },
    {
      name: 'facebook', type: 'text', label: 'Link do Facebook stranice', required: true,
      defaultValue: 'https://www.facebook.com/share/1DJDWovg72/?mibextid=wwXIfr',
      validate: (value: string | null | undefined) =>
        /^https:\/\/(?:(?:www|m)\.)?facebook\.com\/[^\s/?#]\S*$/i.test(value ?? '')
        || 'Unesi pun link koji počinje sa https://www.facebook.com/',
    },
    {
      name: 'photo', type: 'upload', relationTo: 'media', label: 'Fotografija',
      admin: { description: 'Preporučen je kvadratni kadar sa motivom u sredini. Prazno polje prikazuje početnu fotografiju.' },
    },
  ],
}
