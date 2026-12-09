import styles from './_styles/landing.module.css'

export default function ChristmasLandingLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <div className={styles.landing}>
      {children}
    </div>
  )
}