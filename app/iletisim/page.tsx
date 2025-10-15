// Dosya Yolu: app/iletisim/page.tsx
import styles from './ContactPage.module.css';

export default function ContactPage() {
  return (
    <div className={styles.container}>
      <div className={styles.content}>
        <h1 className={styles.title}>Bize Ulaşın</h1>
        <p className={styles.subtitle}>
          Fikir, öneri veya iş birliği için bizimle iletişime geçebilirsiniz.
        </p>
        <div className={styles.formPlaceholder}>
            <p>İletişim formu yakında aktif olacaktır.</p>
            <p>Bize <a href="mailto:info@ixir8.com">info@ixir8.com</a> adresinden ulaşabilirsiniz.</p>
        </div>
      </div>
    </div>
  );
}