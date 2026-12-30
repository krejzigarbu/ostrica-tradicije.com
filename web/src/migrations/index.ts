import * as migration_20261220_174453_initial from './20261220_174453_initial';
import * as migration_20261220_224514_orders from './20261220_224514_orders';
import * as migration_20261220_232450_guides from './20261220_232450_guides';
import * as migration_20261220_235411_about from './20261220_235411_about';
import * as migration_20261221_150702_contact from './20261221_150702_contact';
import * as migration_20261221_151904_delivery from './20261221_151904_delivery';
import * as migration_20261221_154212_policies from './20261221_154212_policies';
import * as migration_20261221_155409_faq from './20261221_155409_faq';
import * as migration_20261226_233600_order_mail from './20261226_233600_order_mail';
import * as migration_20261227_110717_vercel_media from './20261227_110717_vercel_media';
import * as migration_20261227_121722_product_visibility from './20261227_121722_product_visibility';
import * as migration_20261228_224725_product_sale_price from './20261228_224725_product_sale_price';
import * as migration_20261228_235322_browser_privacy from './20261228_235322_browser_privacy';
import * as migration_20261229_214342_product_questions from './20261229_214342_product_questions';

export const migrations = [
  {
    up: migration_20261220_174453_initial.up,
    down: migration_20261220_174453_initial.down,
    name: '20261220_174453_initial',
  },
  {
    up: migration_20261220_224514_orders.up,
    down: migration_20261220_224514_orders.down,
    name: '20261220_224514_orders',
  },
  {
    up: migration_20261220_232450_guides.up,
    down: migration_20261220_232450_guides.down,
    name: '20261220_232450_guides',
  },
  {
    up: migration_20261220_235411_about.up,
    down: migration_20261220_235411_about.down,
    name: '20261220_235411_about',
  },
  {
    up: migration_20261221_150702_contact.up,
    down: migration_20261221_150702_contact.down,
    name: '20261221_150702_contact',
  },
  {
    up: migration_20261221_151904_delivery.up,
    down: migration_20261221_151904_delivery.down,
    name: '20261221_151904_delivery',
  },
  {
    up: migration_20261221_154212_policies.up,
    down: migration_20261221_154212_policies.down,
    name: '20261221_154212_policies',
  },
  {
    up: migration_20261221_155409_faq.up,
    down: migration_20261221_155409_faq.down,
    name: '20261221_155409_faq',
  },
  {
    up: migration_20261226_233600_order_mail.up,
    down: migration_20261226_233600_order_mail.down,
    name: '20261226_233600_order_mail',
  },
  {
    up: migration_20261227_110717_vercel_media.up,
    down: migration_20261227_110717_vercel_media.down,
    name: '20261227_110717_vercel_media',
  },
  {
    up: migration_20261227_121722_product_visibility.up,
    down: migration_20261227_121722_product_visibility.down,
    name: '20261227_121722_product_visibility',
  },
  {
    up: migration_20261228_224725_product_sale_price.up,
    down: migration_20261228_224725_product_sale_price.down,
    name: '20261228_224725_product_sale_price',
  },
  {
    up: migration_20261228_235322_browser_privacy.up,
    down: migration_20261228_235322_browser_privacy.down,
    name: '20261228_235322_browser_privacy',
  },
  {
    up: migration_20261229_214342_product_questions.up,
    down: migration_20261229_214342_product_questions.down,
    name: '20261229_214342_product_questions'
  },
];
