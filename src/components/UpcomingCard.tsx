import type { UpcomingSlotData } from '../types/content';
import styles from './UpcomingCard.module.css';

interface UpcomingCardProps {
  slot: UpcomingSlotData;
  displayNumber: number;
  draggable: boolean;
  cardRef?: (el: HTMLDivElement | null) => void;
  dragHandlers?: React.HTMLAttributes<HTMLDivElement>;
}

export function UpcomingCard({
  slot,
  displayNumber,
  draggable,
  cardRef,
  dragHandlers,
}: UpcomingCardProps) {
  const code = String(displayNumber).padStart(2, '0');

  return (
    <div
      ref={cardRef}
      className={[styles.slip, draggable ? styles.draggable : ''].filter(Boolean).join(' ')}
      {...dragHandlers}
    >
      <span className={styles.index}>{code}</span>
      <div>
        <p className={styles.label}>{slot.label}</p>
        <p className={styles.status}>{slot.status}</p>
      </div>
    </div>
  );
}
