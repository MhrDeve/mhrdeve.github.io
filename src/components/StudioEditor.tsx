import { useEffect, useRef, useState } from 'react';
import {
  Check,
  Copy,
  Download,
  ImagePlus,
  Plus,
  RotateCcw,
  Trash2,
  X,
} from 'lucide-react';
import { downloadContentJson, readImageAsDataUrl } from '../lib/storage';
import type { CardAccent, ProjectCardData, SiteContent } from '../types/content';
import styles from './StudioEditor.module.css';

interface StudioEditorProps {
  open: boolean;
  content: SiteContent;
  hasLocalDraft: boolean;
  onChange: (next: SiteContent) => void;
  onReset: () => void;
  onClose: () => void;
}

const accents: CardAccent[] = ['cobalt', 'forest', 'ochre', 'vermilion'];

export function StudioEditor({
  open,
  content,
  hasLocalDraft,
  onChange,
  onReset,
  onClose,
}: StudioEditorProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [status, setStatus] = useState('');
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
  }, [open]);

  function updateProject(index: number, patch: Partial<ProjectCardData>) {
    const next = content.projects.map((p, i) => (i === index ? { ...p, ...patch } : p));
    onChange({ ...content, projects: next });
  }

  function addProject() {
    const id = `project-${Date.now()}`;
    onChange({
      ...content,
      projects: [
        ...content.projects,
        {
          id,
          title: 'New project',
          year: String(new Date().getFullYear()),
          summary: 'Short one-liner explaining what it does.',
          notes: 'Back-of-card note or favorite detail.',
          tags: ['Vibe coded'],
          liveUrl: '',
          liveLabel: 'Open live',
          sourceUrl: '',
          sourceLabel: 'Source',
          accent: accents[content.projects.length % accents.length],
          image: '',
        },
      ],
    });
  }

  function removeProject(index: number) {
    onChange({ ...content, projects: content.projects.filter((_, i) => i !== index) });
  }

  async function handleImageUpload(index: number, file: File | undefined) {
    if (!file) return;
    try {
      const dataUrl = await readImageAsDataUrl(file);
      updateProject(index, { image: dataUrl });
      setStatus('Screenshot added to local draft.');
    } catch {
      setStatus('Could not read that image file.');
    }
  }

  function addSocial() {
    onChange({
      ...content,
      socials: [
        ...content.socials,
        { id: `link-${Date.now()}`, label: 'Link', handle: '@you', url: 'https://' },
      ],
    });
  }

  function addUpcoming() {
    onChange({
      ...content,
      upcoming: [
        ...content.upcoming,
        { id: `up-${Date.now()}`, label: 'Next build', status: 'Planned' },
      ],
    });
  }

  async function handleCopyJson() {
    try {
      await navigator.clipboard.writeText(JSON.stringify(content, null, 2));
      setCopied(true);
      setStatus('Copied content.json to clipboard.');
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      setStatus('Copy blocked — use Download content.json instead.');
    }
  }

  function handleDownload() {
    downloadContentJson(content);
    setStatus('Downloaded content.json — replace public/content.json to publish.');
  }

  return (
    <dialog
      ref={dialogRef}
      className={styles.dialog}
      aria-labelledby="studio-title"
      onClose={onClose}
    >
      <div className={styles.header}>
        <div>
          <h2 id="studio-title" className={styles.title}>
            Owner editor
          </h2>
          <p className={styles.subtitle}>
            Private to your browser — visitors cannot edit your live site (
            {hasLocalDraft ? 'local draft active' : 'showing public file'})
          </p>
        </div>
        <button
          type="button"
          className={styles.iconBtn}
          aria-label="Close editor"
          autoFocus
          onClick={() => dialogRef.current?.close()}
        >
          <X size={16} strokeWidth={1.5} aria-hidden="true" />
        </button>
      </div>

      <div className={styles.body}>
        <section className={styles.group} aria-label="Identity">
          <h3 className={styles.groupTitle}>Identity</h3>

          <div className={styles.twoCol}>
            <label className={styles.field}>
              <span className={styles.label}>Name</span>
              <input
                className={styles.input}
                value={content.brand}
                onChange={(e) => onChange({ ...content, brand: e.target.value })}
              />
            </label>
            <label className={styles.field}>
              <span className={styles.label}>Email</span>
              <input
                className={styles.input}
                type="email"
                value={content.email}
                onChange={(e) =>
                  onChange({ ...content, email: e.target.value, emailIsPlaceholder: false })
                }
              />
            </label>
          </div>

          <label className={styles.field}>
            <span className={styles.label}>Short intro line</span>
            <textarea
              className={styles.textarea}
              value={content.tagline}
              onChange={(e) => onChange({ ...content, tagline: e.target.value })}
            />
          </label>
        </section>

        <section className={styles.group} aria-label="Social links">
          <div className={styles.groupHead}>
            <h3 className={styles.groupTitle}>Links</h3>
            <button type="button" className={styles.iconBtn} onClick={addSocial}>
              <Plus size={14} strokeWidth={1.5} aria-hidden="true" />
              <span>Add</span>
            </button>
          </div>

          {content.socials.map((item, idx) => (
            <div key={item.id} className={styles.twoCol} style={{ alignItems: 'end' }}>
              <label className={styles.field}>
                <span className={styles.label}>Label</span>
                <input
                  className={styles.input}
                  value={item.label}
                  onChange={(e) =>
                    onChange({
                      ...content,
                      socials: content.socials.map((s, i) =>
                        i === idx ? { ...s, label: e.target.value } : s,
                      ),
                    })
                  }
                />
              </label>
              <div style={{ display: 'flex', gap: '4px', alignItems: 'end' }}>
                <label className={styles.field} style={{ flex: 1 }}>
                  <span className={styles.label}>URL</span>
                  <input
                    className={styles.input}
                    value={item.url}
                    onChange={(e) =>
                      onChange({
                        ...content,
                        socials: content.socials.map((s, i) =>
                          i === idx ? { ...s, url: e.target.value } : s,
                        ),
                      })
                    }
                  />
                </label>
                <button
                  type="button"
                  className={styles.iconBtn}
                  aria-label={`Remove ${item.label}`}
                  onClick={() =>
                    onChange({
                      ...content,
                      socials: content.socials.filter((_, i) => i !== idx),
                    })
                  }
                >
                  <Trash2 size={14} strokeWidth={1.5} aria-hidden="true" />
                </button>
              </div>
            </div>
          ))}
        </section>

        <section className={styles.group} aria-label="Projects">
          <div className={styles.groupHead}>
            <h3 className={styles.groupTitle}>Projects ({content.projects.length})</h3>
            <button type="button" className={styles.iconBtn} onClick={addProject}>
              <Plus size={14} strokeWidth={1.5} aria-hidden="true" />
              <span>Add project</span>
            </button>
          </div>

          {content.projects.map((project, idx) => (
            <div key={project.id} className={styles.itemCard}>
              <div className={styles.itemHead}>
                <span className={styles.itemCode}>#{String(idx + 1).padStart(2, '0')}</span>
                <button
                  type="button"
                  className={styles.iconBtn}
                  aria-label={`Delete ${project.title}`}
                  onClick={() => removeProject(idx)}
                >
                  <Trash2 size={14} strokeWidth={1.5} aria-hidden="true" />
                </button>
              </div>

              <div className={styles.twoCol}>
                <label className={styles.field}>
                  <span className={styles.label}>Title</span>
                  <input
                    className={styles.input}
                    value={project.title}
                    onChange={(e) => updateProject(idx, { title: e.target.value })}
                  />
                </label>
                <label className={styles.field}>
                  <span className={styles.label}>Year</span>
                  <input
                    className={styles.input}
                    value={project.year}
                    onChange={(e) => updateProject(idx, { year: e.target.value })}
                  />
                </label>
              </div>

              <label className={styles.field}>
                <span className={styles.label}>Front summary</span>
                <textarea
                  className={styles.textarea}
                  value={project.summary}
                  onChange={(e) => updateProject(idx, { summary: e.target.value })}
                />
              </label>

              <label className={styles.field}>
                <span className={styles.label}>Back-of-card note</span>
                <textarea
                  className={styles.textarea}
                  value={project.notes}
                  onChange={(e) => updateProject(idx, { notes: e.target.value })}
                />
              </label>

              <div className={styles.twoCol}>
                <label className={styles.field}>
                  <span className={styles.label}>Live URL</span>
                  <input
                    className={styles.input}
                    value={project.liveUrl}
                    onChange={(e) => updateProject(idx, { liveUrl: e.target.value })}
                  />
                </label>
                <label className={styles.field}>
                  <span className={styles.label}>Source URL</span>
                  <input
                    className={styles.input}
                    value={project.sourceUrl}
                    onChange={(e) => updateProject(idx, { sourceUrl: e.target.value })}
                  />
                </label>
              </div>

              <div className={styles.twoCol}>
                <label className={styles.field}>
                  <span className={styles.label}>Tags (comma separated)</span>
                  <input
                    className={styles.input}
                    value={project.tags.join(', ')}
                    onChange={(e) =>
                      updateProject(idx, {
                        tags: e.target.value
                          .split(',')
                          .map((t) => t.trim())
                          .filter(Boolean),
                      })
                    }
                  />
                </label>
                <label className={styles.field}>
                  <span className={styles.label}>Card color</span>
                  <select
                    className={styles.select}
                    value={project.accent}
                    onChange={(e) =>
                      updateProject(idx, { accent: e.target.value as CardAccent })
                    }
                  >
                    {accents.map((a) => (
                      <option key={a} value={a}>
                        {a}
                      </option>
                    ))}
                  </select>
                </label>
              </div>

              <div className={styles.uploadRow}>
                <label className={styles.fileLabel}>
                  <ImagePlus size={14} strokeWidth={1.5} aria-hidden="true" />
                  <span>{project.image ? 'Replace screenshot' : 'Upload screenshot'}</span>
                  <input
                    type="file"
                    accept="image/*"
                    className="visually-hidden"
                    onChange={(e) => handleImageUpload(idx, e.target.files?.[0])}
                  />
                </label>
                {project.image ? (
                  <button
                    type="button"
                    className={styles.iconBtn}
                    onClick={() => updateProject(idx, { image: '' })}
                  >
                    Remove image
                  </button>
                ) : null}
              </div>
            </div>
          ))}
        </section>

        <section className={styles.group} aria-label="Upcoming slots">
          <div className={styles.groupHead}>
            <h3 className={styles.groupTitle}>Upcoming index slips</h3>
            <button type="button" className={styles.iconBtn} onClick={addUpcoming}>
              <Plus size={14} strokeWidth={1.5} aria-hidden="true" />
              <span>Add slip</span>
            </button>
          </div>

          {content.upcoming.map((slot, idx) => (
            <div key={slot.id} className={styles.twoCol} style={{ alignItems: 'end' }}>
              <label className={styles.field}>
                <span className={styles.label}>Label</span>
                <input
                  className={styles.input}
                  value={slot.label}
                  onChange={(e) =>
                    onChange({
                      ...content,
                      upcoming: content.upcoming.map((u, i) =>
                        i === idx ? { ...u, label: e.target.value } : u,
                      ),
                    })
                  }
                />
              </label>
              <div style={{ display: 'flex', gap: '4px', alignItems: 'end' }}>
                <label className={styles.field} style={{ flex: 1 }}>
                  <span className={styles.label}>Status</span>
                  <input
                    className={styles.input}
                    value={slot.status}
                    onChange={(e) =>
                      onChange({
                        ...content,
                        upcoming: content.upcoming.map((u, i) =>
                          i === idx ? { ...u, status: e.target.value } : u,
                        ),
                      })
                    }
                  />
                </label>
                <button
                  type="button"
                  className={styles.iconBtn}
                  aria-label={`Remove ${slot.label}`}
                  onClick={() =>
                    onChange({
                      ...content,
                      upcoming: content.upcoming.filter((_, i) => i !== idx),
                    })
                  }
                >
                  <Trash2 size={14} strokeWidth={1.5} aria-hidden="true" />
                </button>
              </div>
            </div>
          ))}
        </section>

        <div className={styles.cmsTip}>
          <strong>Zero-code publishing:</strong> edits auto-save in your browser so you can preview
          everything first. Click <strong>Download content.json</strong> below to replace{' '}
          <code>public/content.json</code>, or connect this GitHub repo to free{' '}
          <strong>Pages CMS</strong> (<code>.pages.yml</code> is already included) to edit and
          publish live from any phone or laptop.
        </div>
      </div>

      <div className={styles.footer}>
        <div className={styles.footerRow}>
          <button type="button" className={styles.primaryBtn} onClick={handleDownload}>
            <Download size={14} strokeWidth={1.5} aria-hidden="true" />
            <span>Download content.json</span>
          </button>
          <button type="button" className={styles.iconBtn} onClick={handleCopyJson}>
            {copied ? (
              <Check size={14} strokeWidth={1.5} aria-hidden="true" />
            ) : (
              <Copy size={14} strokeWidth={1.5} aria-hidden="true" />
            )}
            <span>{copied ? 'Copied' : 'Copy JSON'}</span>
          </button>
          {hasLocalDraft ? (
            <button type="button" className={styles.iconBtn} onClick={onReset}>
              <RotateCcw size={14} strokeWidth={1.5} aria-hidden="true" />
              <span>Reset</span>
            </button>
          ) : null}
        </div>
        {status ? (
          <p role="status" className={styles.status}>
            {status}
          </p>
        ) : null}
      </div>
    </dialog>
  );
}
