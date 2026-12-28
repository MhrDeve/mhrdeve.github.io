import { useRef, useState } from 'react';
import { ArrowUpRight, Check, Copy, GripHorizontal } from 'lucide-react';
import type { SiteContent } from '../types/content';
import styles from './IdentityCard.module.css';

interface IdentityCardProps {
  content: SiteContent;
  draggable: boolean;
  cardRef?: (el: HTMLDivElement | null) => void;
  dragHandlers?: React.HTMLAttributes<HTMLDivElement>;
}

export function IdentityCard({ content, draggable, cardRef, dragHandlers }: IdentityCardProps) {
  const [copied, setCopied] = useState(false);
  const timerRef = useRef<number | undefined>(undefined);

  async function handleCopy() {
    window.clearTimeout(timerRef.current);
    try {
      await navigator.clipboard.writeText(content.email);
      setCopied(true);
    } catch {
      setCopied(false);
    }
    timerRef.current = window.setTimeout(() => setCopied(false), 1800);
  }

  return (
    <div
      ref={cardRef}
      className={[styles.card, draggable ? styles.draggable : ''].filter(Boolean).join(' ')}
      {...dragHandlers}
    >
      <div className={styles.headerRow}>
        <div className={styles.brandLockup}>
          <img src="/logo/logo.svg" alt="" width={32} height={32} className={styles.logoMark} />
          <h1 className={styles.wordmark}>{content.brand}</h1>
        </div>
        {draggable ? (
          <GripHorizontal size={16} strokeWidth={1.5} className={styles.gripIcon} aria-hidden="true" />
        ) : null}
      </div>

      <p className={styles.tagline}>{content.tagline}</p>

      <hr className={styles.divider} />

      <div className={styles.contactBlock}>
        {content.email ? (
          <div>
            <div className={styles.emailRow}>
              <a href={`mailto:${content.email}`} className={styles.emailLink}>
                {content.email}
              </a>
              <button
                type="button"
                className={styles.copyBtn}
                data-copied={copied ? '' : undefined}
                aria-label={`Copy email ${content.email}`}
                onClick={handleCopy}
              >
                {copied ? (
                  <Check size={13} strokeWidth={1.5} aria-hidden="true" />
                ) : (
                  <Copy size={13} strokeWidth={1.5} aria-hidden="true" />
                )}
                <span>{copied ? 'Copied' : 'Copy'}</span>
              </button>
            </div>
            <span role="status" className="visually-hidden">
              {copied ? 'Email copied' : ''}
            </span>
          </div>
        ) : null}

        {content.socials.length > 0 ? (
          <div className={styles.socialRow}>
            {content.socials.map((item) => (
              <a
                key={item.id}
                href={item.url}
                target="_blank"
                rel="noreferrer"
                className={styles.socialLink}
              >
                <span>{item.label}</span>
                <ArrowUpRight size={13} strokeWidth={1.5} aria-hidden="true" />
              </a>
            ))}
          </div>
        ) : null}
      </div>
    </div>
  );
}
