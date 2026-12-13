import 'server-only'

import oddBergesen from '@public/images/gaveguide/techdown-omtale-odd-bergesen.webp'
import perErikSkei from '@public/images/gaveguide/techdown-omtale-per-erik-skei.webp'
import lenaSjodal from '@public/images/gaveguide/techdown-omtale-lena-sjodal.webp'
import arildRosnes from '@public/images/gaveguide/techdown-omtale-arild-rosnes.webp'

export const campaignGiftReviews = [
  {
    image: oddBergesen,
    author: 'Odd Bergesen',
    rating: 5,
    body: 'Fruen var veldig glad for gaven, den passet perfekt og var veldig varm og god.',
  },
  {
    image: perErikSkei,
    author: 'Per Erik Skei',
    rating: 4,
    body: 'Gave til fruen: Tilbakemeldingen var meget bra, og hun anbefalte at jeg også bestilte en til meg selv. Kommer til å bestille én til.',
  },
  {
    image: lenaSjodal,
    author: 'Lena Sjødal',
    rating: 5,
    body: 'God passform og normal i str. Nydelig kvalitet',
  },
  {
    image: arildRosnes,
    author: 'Arild Rosnes',
    rating: 5,
    body: 'Kjapp tid fra bestilling til levering. Anbefales',
  },
] as const
