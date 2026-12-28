import { useEffect, useRef, useState } from 'react';
import { ArrowUpRight, RotateCw } from 'lucide-react';
import type { CardAccent, ProjectCardData } from '../types/content';
import styles from './ProjectCard.module.css';

interface ProjectCardProps {
  project: ProjectCardData;
  index: number;
  draggable: boolean;
  cardRef?: (el: HTMLDivElement | null) => void;
  dragHandlers?: React.HTMLAttributes<HTMLDivElement>;
}

const accentClassMap: Record<CardAccent, string> = {
  cobalt: styles.accentCobalt,
  forest: styles.accentForest,
  ochre: styles.accentOchre,
  vermilion: styles.accentVermilion,
};

export function ProjectCard({
  project,
  index,
  draggable,
  cardRef,
  dragHandlers,
}: ProjectCardProps) {
  const [flipped, setFlipped] = useState(false);
  const [animating, setAnimating] = useState(false);
  const [visualFlipped, setVisualFlipped] = useState(false);
  const flipTimerRef = useRef<number | undefined>(undefined);
  const code = String(index + 1).padStart(2, '0');
  const accentClass = accentClassMap[project.accent] ?? styles.accentCobalt;

  useEffect(() => () => window.clearTimeout(flipTimerRef.current), []);

  function toggleFlip() {
    const next = !flipped;
    setFlipped(next);

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced) {
      setVisualFlipped(next);
      return;
    }

    window.clearTimeout(flipTimerRef.current);
    setAnimating(true);
    // Wait two frames so the browser commits the starting angle before transitioning.
    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        setVisualFlipped(next);
        flipTimerRef.current = window.setTimeout(() => setAnimating(false), 450);
      });
    });
  }

  return (
    <div
      ref={cardRef}
      className={[styles.wrapper, accentClass, draggable ? styles.draggable : '']
        .filter(Boolean)
        .join(' ')}
      {...dragHandlers}
    >
      <div
        className={[
          styles.inner,
          animating ? styles.animating : '',
          animating && visualFlipped ? styles.flipped : '',
        ]
          .filter(Boolean)
          .join(' ')}
      >
        {/* Front face */}
        <article
          className={[styles.face, !animating && flipped ? styles.hiddenFace : '']
            .filter(Boolean)
            .join(' ')}
          aria-hidden={flipped}
          inert={flipped ? ('' as unknown as boolean) : undefined}
        >
          <div className={styles.metaBar}>
            <span className={styles.indexPill}>{code}</span>
            <span>{project.year}</span>
          </div>

          <div className={styles.media}>
            {project.image ? (
              <img src={project.image} alt={`${project.title} preview`} className={styles.photo} />
            ) : (
              <div className={styles.posterFallback}>
                <span className={styles.posterNumber}>{code}</span>
                <span className={styles.posterHint}>Preview soon</span>
              </div>
            )}
          </div>

          <div>
            <h2 className={styles.title}>{project.title}</h2>
            <p className={styles.summary}>{project.summary}</p>
          </div>

          <div className={styles.actions}>
            {project.liveUrl ? (
              <a
                href={project.liveUrl}
                target="_blank"
                rel="noreferrer"
                className={styles.primaryLink}
              >
                <span>{project.liveLabel || 'Open'}</span>
                <ArrowUpRight size={14} strokeWidth={1.5} aria-hidden="true" />
              </a>
            ) : (
              <span />
            )}

            <button
              type="button"
              className={styles.flipBtn}
              aria-pressed={flipped}
              onClick={toggleFlip}
            >
              <RotateCw size={13} strokeWidth={1.5} aria-hidden="true" />
              <span>Flip</span>
            </button>
          </div>
        </article>

        {/* Back face */}
        <article
          className={[
            styles.face,
            styles.back,
            !animating && !flipped ? styles.hiddenFace : '',
          ]
            .filter(Boolean)
            .join(' ')}
          aria-hidden={!flipped}
          inert={!flipped ? ('' as unknown as boolean) : undefined}
        >
          <div className={styles.backBody}>
            <div className={styles.metaBar}>
              <span className={styles.indexPill}>{code} · Notes</span>
              <span>{project.year}</span>
            </div>

            <h2 className={styles.title}>{project.title}</h2>
            <p className={styles.notes}>{project.notes || project.summary}</p>

            {project.tags.length > 0 ? (
              <ul className={styles.tagList} role="list">
                {project.tags.map((tag) => (
                  <li key={tag} className={styles.tag}>
                    {tag}
                  </li>
                ))}
              </ul>
            ) : null}
          </div>

          <div className={styles.actions}>
            <div className={styles.linkPair}>
              {project.sourceUrl ? (
                <a
                  href={project.sourceUrl}
                  target="_blank"
                  rel="noreferrer"
                  className={styles.ghostLink}
                >
                  <span>{project.sourceLabel || 'Source'}</span>
                  <ArrowUpRight size={13} strokeWidth={1.5} aria-hidden="true" />
                </a>
              ) : null}
            </div>

            <button
              type="button"
              className={styles.flipBtn}
              aria-pressed={flipped}
              onClick={toggleFlip}
            >
              <RotateCw size={13} strokeWidth={1.5} aria-hidden="true" />
              <span>Front</span>
            </button>
          </div>
        </article>
      </div>
    </div>
  );
}
