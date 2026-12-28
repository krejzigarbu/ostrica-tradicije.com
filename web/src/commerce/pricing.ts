export type Prices = { price: number, regularPrice?: number }

export function validateSalePrice(sale: number | null | undefined, regular: number) {
  if (sale == null) return true
  if (!Number.isSafeInteger(sale) || sale < 1) return 'Unesi akcijsku cenu u celim dinarima veću od nule.'
  return (Number.isSafeInteger(regular) && sale < regular) || 'Akcijska cena mora biti niža od redovne.'
}

export function prices({price, salePrice}: {price: number, salePrice?: number | null}): Prices {
  return salePrice != null && validateSalePrice(salePrice, price) === true
    ? {price: salePrice, regularPrice: price}
    : {price}
}
