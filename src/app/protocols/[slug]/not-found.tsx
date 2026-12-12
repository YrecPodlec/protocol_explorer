import Link from 'next/link';
import { ArrowLeft, SearchX } from 'lucide-react';
import styles from './page.module.scss';

export default function ProtocolNotFound() {
  return (
    <section className={styles.notFound}>
      <SearchX size={40} aria-hidden="true" />
      <h1 className={styles.notFoundTitle}>Протокол не найден</h1>
      <p className={styles.notFoundText}>
        Такой страницы нет в каталоге из 39 протоколов. Вернитесь к общему
        списку или воспользуйтесь поиском (Ctrl+K).
      </p>
      <Link href="/" className={styles.mapLink}>
        <ArrowLeft size={15} aria-hidden="true" />
        Вернуться в каталог
      </Link>
    </section>
  );
}
