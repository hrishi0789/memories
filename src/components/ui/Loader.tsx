import styles from './Loader.module.css'

interface LoaderProps {
  progress: number // 0-100
  visible: boolean
}

export function Loader({ progress, visible }: LoaderProps) {
  return (
    <div className={`${styles.overlay} ${!visible ? styles.hidden : ''}`} aria-live="polite" role="status">
      <div className={styles.logo}>
        <div className={styles.logoCircle} aria-hidden="true" />
        <span className={styles.brand}>MEMORIES</span>
      </div>
      <div className={styles.status}>
        <p className={styles.statusLabel}>
          {progress < 100 ? 'Initializing Neural Environment' : 'Ready'}
        </p>
        <div className={styles.progressTrack} aria-hidden="true">
          <div className={styles.progressBar} style={{ width: `${progress}%` }} />
        </div>
        <span className="visually-hidden">{Math.round(progress)}% loaded</span>
      </div>
    </div>
  )
}
