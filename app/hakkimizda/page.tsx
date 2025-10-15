// Dosya Yolu: app/hakkimizda/page.tsx
import styles from './AboutPage.module.css';

export default function AboutPage() {
  return (
    <div className={styles.container}>
      <div className={styles.content}>
        <h1 className={styles.title}>Misyonumuz</h1>
        <p className={styles.text}>
          Yavaşlamış bilgisayarlar ve kullanıcıları kandıran, sistemi daha da şişiren
          "temizlik" programları çağında, basitliğe ve şeffaflığa inandık. 
          ixir8, herhangi bir program kurmanıza gerek kalmadan, doğrudan tarayıcınız 
          üzerinden bilgisayarınızın gerçek potansiyelini anlamanız ve ortaya 
          çıkarmanız için doğdu. Misyonumuz, her seviyeden kullanıcıya, 
          anlaşılır veriler ve güvenli optimizasyon araçları sunarak dijital 
          yaşamlarını daha akıcı hale getirmektir.
        </p>
      </div>
    </div>
  );
}