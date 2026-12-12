import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import styles from './not-found.module.scss';

export default function GlobalNotFound() {
  return (
    <section className={styles.page}>
      <span className={styles.code}>HTTP 404 · Not Found</span>
      <h1 className={styles.title}>Страница не найдена</h1>
      <p className={styles.text}>
        Такого маршрута нет в Protocol Explorer. Вернитесь к каталогу 39
        протоколов или нажмите Ctrl+K для быстрого поиска.
      </p>
      <Link href="/" className={styles.link}>
        <ArrowLeft size={16} aria-hidden="true" />
        В каталог протоколов
      </Link>
    </section>
  );
}
