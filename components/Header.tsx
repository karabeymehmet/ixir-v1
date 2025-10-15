// Dosya Yolu: components/Header.tsx
'use client'; // Hook kullanımı için bu gerekli!
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import styles from './Header.module.css';

const Header = () => {
  const pathname = usePathname();

  return (
    <header className={styles.header}>
      <div className={styles.container}>
        <Link href="/" className={styles.logo}>
          ixir8
        </Link>
        <nav className={styles.nav}>
          {/* Aktif link stilini uygulamak için className'i dinamik hale getirdik */}
          <Link href="/" className={pathname === '/' ? styles.active : ''}>Ana Sayfa</Link>
          <Link href="/hakkimizda" className={pathname === '/hakkimizda' ? styles.active : ''}>Hakkımızda</Link>
          <Link href="/iletisim" className={pathname === '/iletisim' ? styles.active : ''}>İletişim</Link>
        </nav>
        <a href="#" className={styles.proButton}>
          Pro Sürüm
        </a>
      </div>
    </header>
  );
};

export default Header;