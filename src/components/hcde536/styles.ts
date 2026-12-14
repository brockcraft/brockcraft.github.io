// Shared styles for the HCDE 536 submit and showcase pages.
// Same approach as the 530 gallery: one CSS string injected by the component.
export const SHOWCASE_CSS = `
  .sc {
    --sc-accent: #7C3AED;
    --sc-accent-dark: #5B21B6;
    --sc-accent-soft: #EDE9FE;
    --sc-text: #111827;
    --sc-muted: #6B7280;
    --sc-border: #E5E7EB;
    --sc-radius: 12px;
    --sc-shadow: 0 2px 8px rgba(0,0,0,0.08);
    --sc-shadow-hover: 0 10px 36px rgba(0,0,0,0.14);
    max-width: 1200px;
    margin: 0 auto;
    padding: 0 1rem 4rem;
    color: var(--sc-text);
  }
  .sc a { color: var(--sc-accent-dark); }
  .sc-header { padding: 2rem 0 1rem; max-width: 46rem; }
  .sc-kicker { text-transform: uppercase; letter-spacing: 0.06em; font-size: 0.75rem; font-weight: 700; color: var(--sc-accent); margin: 0 0 0.35rem; }
  .sc-header h1 { font-size: 1.7rem; margin: 0 0 0.6rem; line-height: 1.2; }
  .sc-header p { margin: 0 0 0.6rem; color: #374151; line-height: 1.55; }
  .sc-muted { color: var(--sc-muted); font-size: 0.9rem; }

  .sc-panel { background: #fff; border: 1px solid var(--sc-border); border-radius: var(--sc-radius); padding: 1.5rem; max-width: 34rem; box-shadow: var(--sc-shadow); }
  .sc-panel h2 { font-size: 1.15rem; margin: 0 0 0.5rem; }
  .sc-panel p { margin: 0 0 1rem; line-height: 1.5; color: #374151; }

  .sc-button { text-decoration: none; display: inline-flex; align-items: center; justify-content: center; gap: 0.4rem; font: inherit; font-weight: 700; font-size: 0.95rem; padding: 0.65rem 1.1rem; border-radius: 999px; border: 1px solid var(--sc-border); background: #fff; color: var(--sc-text); cursor: pointer; }
  .sc-button:hover { border-color: var(--sc-accent); }
  .sc-button:focus-visible, .sc-link-button:focus-visible, .sc input:focus-visible, .sc textarea:focus-visible, .sc-cropper__frame:focus-visible { outline: 3px solid #C4B5FD; outline-offset: 2px; }
  .sc-button--primary, .sc a.sc-button--primary { background: var(--sc-accent); border-color: var(--sc-accent); color: #fff; }
  .sc-button--primary:hover { background: var(--sc-accent-dark); }
  .sc-link-button { font: inherit; background: none; border: 0; color: var(--sc-accent-dark); text-decoration: underline; cursor: pointer; padding: 0 0.25rem; margin-left: 0.5rem; }
  .sc-signed-in { font-size: 0.9rem; color: var(--sc-muted); margin: 0 0 1rem; }

  .sc-alert { border-radius: 10px; padding: 0.75rem 1rem; margin: 0 0 1rem; font-size: 0.95rem; line-height: 1.45; }
  .sc-alert ul { margin: 0; padding-left: 1.1rem; }
  .sc-alert--error { background: #FEF2F2; border: 1px solid #FECACA; color: #991B1B; }
  .sc-alert--warn { background: #FFFBEB; border: 1px solid #FDE68A; color: #92400E; }
  .sc-alert--ok { background: #F5F3FF; border: 1px solid #DDD6FE; color: #5B21B6; }

  .sc-layout { display: grid; grid-template-columns: minmax(0, 1fr) 320px; gap: 2rem; align-items: start; }
  @media (max-width: 860px) { .sc-layout { grid-template-columns: 1fr; } .sc-preview { order: -1; } }
  .sc-delete { margin-top: 2.5rem; padding-top: 1.25rem; border-top: 1px solid var(--sc-border); display: flex; flex-direction: column; gap: 0.75rem; align-items: flex-start; }
  .sc-button--danger { color: #B91C1C; border-color: #FECACA; }
  .sc-button--danger:hover:not(:disabled) { border-color: #B91C1C; }
  .sc-button:disabled { opacity: 0.5; cursor: not-allowed; }
  .sc-button--danger-solid { background: #B91C1C; border-color: #B91C1C; color: #fff; }
  .sc-button--danger-solid:hover:not(:disabled) { background: #991B1B; }
  .sc-confirm { background: #fff; border-radius: 16px; box-shadow: 0 24px 80px rgba(0,0,0,0.25); width: min(420px, 100%); padding: 1.5rem; }
  .sc-confirm h2 { margin: 0 0 0.5rem; font-size: 1.2rem; }
  .sc-confirm p { margin: 0 0 1.25rem; color: #374151; line-height: 1.5; }
  .sc-confirm__actions { display: flex; justify-content: flex-end; gap: 0.75rem; flex-wrap: wrap; }
  .sc-layout--single { grid-template-columns: minmax(0, 1fr); max-width: 720px; }
  .sc-form fieldset { border: 0; padding: 0; margin: 0; min-width: 0; }
  .sc-form fieldset:disabled { opacity: 0.75; }
  .sc-field { display: flex; flex-direction: column; gap: 0.3rem; margin: 0 0 1.25rem; }
  .sc-label { font-weight: 700; font-size: 0.95rem; }
  .sc-optional { font-weight: 400; color: var(--sc-muted); font-size: 0.85rem; margin-left: 0.25rem; }
  .sc-help { font-size: 0.85rem; color: var(--sc-muted); line-height: 1.4; }
  .sc input[type=text], .sc input[type=url], .sc textarea { font: inherit; font-size: 1rem; padding: 0.6rem 0.75rem; border: 1px solid #D1D5DB; border-radius: 8px; background: #fff; color: var(--sc-text); width: 100%; box-sizing: border-box; }
  .sc textarea { resize: vertical; line-height: 1.5; }
  .sc-count { font-size: 0.8rem; color: var(--sc-muted); align-self: flex-end; }
  .sc-count--over { color: #B91C1C; font-weight: 700; }
  .sc-check { display: flex; gap: 0.6rem; align-items: flex-start; margin: -0.5rem 0 1.25rem; line-height: 1.4; font-size: 0.95rem; cursor: pointer; }
  .sc-check input { width: 1.15rem; height: 1.15rem; margin-top: 0.1rem; flex: none; accent-color: var(--sc-accent); }
  .sc-consents { border-top: 1px solid var(--sc-border); padding-top: 1.25rem; margin-top: 0.5rem; }
  .sc-consents .sc-check { margin: 0 0 0.9rem; }

  .sc-file { position: relative; overflow: hidden; align-self: flex-start; margin-top: 0.5rem; }
  .sc-file input { position: absolute; inset: 0; opacity: 0; cursor: pointer; }
  .sc-saved-photo { width: 100%; aspect-ratio: 16 / 9; object-fit: cover; border-radius: 10px; border: 1px solid var(--sc-border); }
  .sc-cropper { display: flex; flex-direction: column; gap: 0.5rem; }
  .sc-cropper__frame { position: relative; width: 100%; aspect-ratio: 16 / 9; overflow: hidden; border-radius: 10px; background: #111; cursor: grab; touch-action: none; user-select: none; }
  .sc-cropper__frame:active { cursor: grabbing; }
  .sc-cropper__frame img { position: absolute; max-width: none; pointer-events: none; }
  .sc-cropper__zoom { display: flex; align-items: center; gap: 0.75rem; font-size: 0.85rem; color: var(--sc-muted); }
  .sc-cropper__zoom input { flex: 1; accent-color: var(--sc-accent); }

  @media (min-width: 861px) { .sc-preview { position: sticky; top: 1rem; } }
  .sc-card { background: #fff; border-radius: var(--sc-radius); box-shadow: var(--sc-shadow); overflow: hidden; display: flex; flex-direction: column; }
  .sc-card__thumb { aspect-ratio: 16 / 9; background: linear-gradient(135deg, #EDE9FE, #DDD6FE 55%, #C4B5FD); overflow: hidden; }
  .sc-card__thumb img { width: 100%; height: 100%; object-fit: cover; display: block; }
  .sc-card__body { padding: 1rem 1.1rem 1.2rem; display: flex; flex-direction: column; gap: 0.4rem; }
  .sc-card__student { font-size: 0.8rem; font-weight: 700; color: var(--sc-accent); text-transform: uppercase; letter-spacing: 0.04em; }
  .sc-card__title { font-size: 1.05rem; margin: 0; line-height: 1.3; }
  .sc-card__summary { font-size: 0.9rem; color: #4B5563; margin: 0; line-height: 1.45; }
`;
