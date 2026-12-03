/* Services with a logo: a case paragraph that names any of them gets a row of logo tiles under it. */

import { publicAsset } from '../lib/publicAsset'
import { toolLogos } from './portfolio'

export type CaseBrand = {
  /** The name exactly as the case copy spells it. */
  label: string
  src: string
  /** Tile fill behind a logo that has no background of its own; omit for the site grey. */
  tile?: string
  /** The file is already a finished app icon and fills the tile edge to edge. */
  full?: boolean
}

const services: CaseBrand[] = [
  { label: 'MetaMask', src: publicAsset('/icons/brands/metamask.svg'), tile: '#fff' },
  { label: 'Trust Wallet', src: publicAsset('/icons/brands/trust-wallet.svg'), tile: '#fff' },
  { label: 'Coinbase Wallet', src: publicAsset('/icons/brands/coinbase-wallet.svg'), tile: '#0e5bff', full: true },
  { label: 'TronLink', src: publicAsset('/icons/brands/tronlink.png'), full: true },
]

const caseBrands: CaseBrand[] = [...services, ...toolLogos.map(({ label, src }) => ({ label, src }))]

/** Brands named in the text, in the order the text names them. */
export function brandsIn(text: string): CaseBrand[] {
  return caseBrands
    .map(brand => ({ brand, at: text.indexOf(brand.label) }))
    .filter(({ at }) => at >= 0)
    .sort((a, b) => a.at - b.at)
    .map(({ brand }) => brand)
}
