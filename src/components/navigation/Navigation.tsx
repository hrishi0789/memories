import { useEffect, useRef } from 'react'
import styles from './Navigation.module.css'
import { content } from '@/data/content'

interface NavigationProps {
  scrollProgress: React.MutableRefObject<number>
  isDark: React.MutableRefObject<boolean>
}

export function Navigation({ scrollProgress, isDark }: NavigationProps) {
  const navRef = useRef<HTMLElement>(null)
  const rafRef = useRef<number>(0)

  useEffect(() => {
    const update = () => {
      if (navRef.current) {
        const dark = isDark.current
        navRef.current.style.setProperty('--nav-color', dark ? '#ffffff' : '#000000')
        navRef.current.style.setProperty('--nav-bg', dark ? 'rgba(7,9,15,0.7)' : 'rgba(255,255,255,0.7)')
        navRef.current.style.setProperty('--line-color', dark ? 'rgba(255,255,255,0.12)' : 'rgba(0,0,0,0.12)')
      }
      rafRef.current = requestAnimationFrame(update)
    }
    rafRef.current = requestAnimationFrame(update)
    return () => cancelAnimationFrame(rafRef.current)
  }, [isDark])

  return (
    <nav ref={navRef} className={styles.nav} aria-label="Primary navigation">
      <div className={styles.inner}>
        {/* Logo mark */}
        <a href="#" className={styles.brand} aria-label="MEMORIES home">
          <span className={styles.brandCircle} aria-hidden="true" />
          <span className={styles.brandName}>{content.nav.brand}</span>
        </a>

        {/* Links */}
        <ul className={styles.links} role="list">
          {content.nav.links.map((link) => (
            <li key={link.href}>
              <a href={link.href} className={styles.link}>
                {link.label}
              </a>
            </li>
          ))}
        </ul>
      </div>
    </nav>
  )
}
