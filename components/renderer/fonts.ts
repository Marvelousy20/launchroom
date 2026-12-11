import {
  DM_Sans,
  Fraunces,
  Karla,
  Libre_Baskerville,
  Literata,
  Newsreader,
  Nunito_Sans,
  Outfit,
  Source_Sans_3,
  Syne,
} from 'next/font/google'

const fraunces = Fraunces({ subsets: ['latin'], weight: ['500', '600'], display: 'swap' })
const sourceSans = Source_Sans_3({ subsets: ['latin'], weight: ['400', '600'], display: 'swap' })
const newsreader = Newsreader({ subsets: ['latin'], weight: ['500', '600'], display: 'swap' })
const outfit = Outfit({ subsets: ['latin'], weight: ['400', '600'], display: 'swap' })
const syne = Syne({ subsets: ['latin'], weight: ['500', '600'], display: 'swap' })
const dmSans = DM_Sans({ subsets: ['latin'], weight: ['400', '600'], display: 'swap' })
const literata = Literata({ subsets: ['latin'], weight: ['500', '600'], display: 'swap' })
const nunito = Nunito_Sans({ subsets: ['latin'], weight: ['400', '600'], display: 'swap' })
const baskerville = Libre_Baskerville({ subsets: ['latin'], weight: ['400', '700'], display: 'swap' })
const karla = Karla({ subsets: ['latin'], weight: ['400', '600'], display: 'swap' })

export function customerFonts(pairId: string): { body: string; display: string } {
  const pairs: Record<string, { body: string; display: string }> = {
    fraunces: { body: sourceSans.className, display: fraunces.className },
    newsreader: { body: outfit.className, display: newsreader.className },
    syne: { body: dmSans.className, display: syne.className },
    literata: { body: nunito.className, display: literata.className },
    baskerville: { body: karla.className, display: baskerville.className },
  }
  return pairs[pairId] ?? pairs.literata
}
