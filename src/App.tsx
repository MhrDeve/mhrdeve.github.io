import { useEffect, useMemo, useState } from 'react';
import { RotateCcw } from 'lucide-react';
import { IdentityCard } from './components/IdentityCard';
import { ProjectCard } from './components/ProjectCard';
import { StudioEditor } from './components/StudioEditor';
import { UpcomingCard } from './components/UpcomingCard';
import { useDeskPhysics } from './hooks/useDeskPhysics';
import { clearLocalDraft, loadInitialContent, saveLocalDraft } from './lib/storage';
import type { SiteContent } from './types/content';
import styles from './App.module.css';

function useIsDeskMode() {
  const [isDesk, setIsDesk] = useState(() =>
    typeof window !== 'undefined' ? window.matchMedia('(min-width: 820px)').matches : true,
  );

  useEffect(() => {
    const mq = window.matchMedia('(min-width: 820px)');
    const onChange = () => setIsDesk(mq.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  return isDesk;
}

export function App() {
  const isDeskMode = useIsDeskMode();
  const [content, setContent] = useState<SiteContent | null>(null);
  const [hasLocalDraft, setHasLocalDraft] = useState(false);
  const [editorOpen, setEditorOpen] = useState(false);

  useEffect(() => {
    let alive = true;
    loadInitialContent().then(({ content: loaded, hasLocalDraft: draft }) => {
      if (!alive) return;
      setContent(loaded);
      setHasLocalDraft(draft);
      if (new URLSearchParams(window.location.search).has('edit')) {
        setEditorOpen(true);
      }
    });
    return () => {
      alive = false;
    };
  }, []);

  const itemIds = useMemo(() => {
    if (!content) return ['identity'];
    return [
      'identity',
      ...content.projects.map((p) => `proj:${p.id}`),
      ...content.upcoming.map((u) => `up:${u.id}`),
    ];
  }, [content]);

  const { containerRef, registerNode, getDragHandlers, tidy, hasMoved } = useDeskPhysics(
    itemIds,
    isDeskMode && Boolean(content),
  );

  function handleContentChange(next: SiteContent) {
    setContent(next);
    setHasLocalDraft(true);
    saveLocalDraft(next);
  }

  async function handleReset() {
    clearLocalDraft();
    const { content: fresh } = await loadInitialContent();
    setContent(fresh);
    setHasLocalDraft(false);
  }

  if (!content) {
    return (
      <main className={styles.loading}>
        <span>Loading…</span>
      </main>
    );
  }

  return (
    <main
      ref={containerRef}
      className={[styles.desk, isDeskMode ? styles.deskActive : ''].filter(Boolean).join(' ')}
    >
      {isDeskMode ? (
        <>
          <div className={styles.topBar}>
            <span className={styles.cornerMark} aria-hidden="true">
              <img src="/logo/logo.svg" alt="" width={18} height={18} className={styles.cornerLogo} />
              <span>{content.brand}</span>
            </span>

            <div className={styles.topRight}>
              {hasMoved ? (
                <button type="button" className={styles.resetBtn} onClick={tidy}>
                  <RotateCcw size={13} strokeWidth={1.5} aria-hidden="true" />
                  <span>Reset</span>
                </button>
              ) : (
                <span>Drag cards · Flip notes</span>
              )}
            </div>
          </div>

          <div className={styles.deskLayer}>
            <div ref={registerNode('identity')} className={styles.floating}>
              <IdentityCard
                content={content}
                draggable
                dragHandlers={getDragHandlers('identity')}
              />
            </div>

            {content.projects.map((project, idx) => {
              const id = `proj:${project.id}`;
              return (
                <div key={project.id} ref={registerNode(id)} className={styles.floating}>
                  <ProjectCard
                    project={project}
                    index={idx}
                    draggable
                    dragHandlers={getDragHandlers(id)}
                  />
                </div>
              );
            })}

            {content.upcoming.map((slot, idx) => {
              const id = `up:${slot.id}`;
              return (
                <div key={slot.id} ref={registerNode(id)} className={styles.floating}>
                  <UpcomingCard
                    slot={slot}
                    displayNumber={content.projects.length + idx + 1}
                    draggable
                    dragHandlers={getDragHandlers(id)}
                  />
                </div>
              );
            })}
          </div>
        </>
      ) : (
        <div className={styles.mobileShell}>
          <IdentityCard content={content} draggable={false} />

          <div className={styles.mobileProjects}>
            {content.projects.map((project, idx) => (
              <ProjectCard key={project.id} project={project} index={idx} draggable={false} />
            ))}
          </div>

          {content.upcoming.length > 0 ? (
            <div className={styles.mobileUpcoming}>
              {content.upcoming.map((slot, idx) => (
                <UpcomingCard
                  key={slot.id}
                  slot={slot}
                  displayNumber={content.projects.length + idx + 1}
                  draggable={false}
                />
              ))}
            </div>
          ) : null}
        </div>
      )}

      <StudioEditor
        open={editorOpen}
        content={content}
        hasLocalDraft={hasLocalDraft}
        onChange={handleContentChange}
        onReset={handleReset}
        onClose={() => setEditorOpen(false)}
      />
    </main>
  );
}

export default App;
