import Image from 'next/image'
import styles from './CheckoutPaymentLogos.module.css'

const methods = [
  { name: 'Klarna', icon: 'klarna' },
  { name: 'Vipps', icon: 'vipps' },
  { name: 'Mastercard', icon: 'master' },
  { name: 'Google Pay', icon: 'google_pay' },
  { name: 'Apple Pay', icon: 'apple_pay' },
  { name: 'Visa', icon: 'visa' },
]

export function CheckoutPaymentLogos() {
  return (
    <ul className={styles.logos} aria-label="Betalingsmetoder">
      {methods.map(({ name, icon }) => (
        <li key={icon}>
          <Image src={`/images/payments/${icon}.svg`} alt={name} width={57} height={36} unoptimized />
        </li>
      ))}
    </ul>
  )
}
