import Image from 'next/image';
import { Outfit } from 'next/font/google';
import styles from './BankFinancing.module.css';

const outfit = Outfit({ subsets: ['latin'] });
const banks = ['BBVA', 'BROU', 'Itaú', 'Scotiabank', 'Santander'];

export function BankFinancing({ compact = false }: { compact?: boolean }) {
  return (
    <div className={compact ? styles.compact : styles.band}>
      {!compact && <p className={outfit.className}>Amplia financiación exclusiva bancaria</p>}
      <ul className={styles.logos}>
        {banks.map((bank, index) => (
          <li key={bank}>
            <Image src={`/financiacion/m${index + 1}.png`} alt={bank}
              width={bank === 'Itaú' ? 120 : 360} height={120} />
          </li>
        ))}
      </ul>
    </div>
  );
}
