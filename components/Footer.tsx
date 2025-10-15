// Dosya Yolu: frontend/components/Footer.tsx
import Link from 'next/link';
import styles from './Footer.module.css';

const Footer = () => {
  return (
    <footer className={styles.footer}>
      <div className={styles.container}>
        <div className={styles.brand}>
          <h3 className={styles.logo}>ixir8</h3>
          <p>PC'nizin potansiyelini yeniden keşfedin.</p>
        </div>
        <div className={styles.links}>
          <h4>Site Haritası</h4>
          <Link href="/">Ana Sayfa</Link>
          <Link href="/hakkimizda">Hakkımızda</Link>
          <Link href="/iletisim">İletişim</Link>
        </div>
        <div className={styles.links}>
          <h4>Yasal</h4>
          {/* Bu sayfaları gelecekte oluşturabilirsiniz */}
          <a href="#">Gizlilik Politikası</a>
          <a href="#">Kullanım Şartları</a>
        </div>
      </div>
      <div className={styles.bottomBar}>
        <p>© 2025 ixir8. Tüm Hakları Saklıdır.</p>
      </div>
    </footer>
  );
};

export default Footer;