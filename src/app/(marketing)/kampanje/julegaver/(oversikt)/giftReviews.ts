import 'server-only'

import oddBergesen from '@public/images/gaveguide/techdown-omtale-odd-bergesen.webp'
import perErikSkei from '@public/images/gaveguide/techdown-omtale-per-erik-skei.webp'
import anonymous from '@public/images/gaveguide/techdown-omtale-anonym.webp'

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
    image: anonymous,
    author: 'Anonym',
    rating: 5,
    body: 'God passform og normal i str. Nydelig kvalitet',
  },
] as const
