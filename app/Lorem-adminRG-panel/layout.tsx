import type { ReactNode } from 'react';
import styles from './panel.module.css';

export default function PanelLayout({ children }: { children: ReactNode }) {
  return <div className={styles.panel}>{children}</div>;
}
