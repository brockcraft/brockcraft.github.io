import { AnimatePresence, LayoutGroup, motion, useReducedMotion } from "framer-motion";
import { useEffect, useMemo, useState } from "react";
import { showcaseImageUrl, supabase } from "../../lib/supabase";
import { COLLECTION, COURSE, COURSE_LABEL, SUBMIT_PATH, TERM, TERM_LABEL } from "./config";
import { SHOWCASE_CSS } from "./styles";

// Reads public.showcase_public: published, unhidden rows with public columns only.

export interface PublicEntry {
  id: string;
  title: string;
  display_name: string | null;
  summary: string | null;
  description: string | null;
  setting: string | null;
  image_path: string | null;
  image_alt: string | null;
  image_credit: string | null;
  project_url: string | null;
}

const COLUMNS = "id,title,display_name,summary,description,setting,image_path,image_alt,image_credit,project_url";

export function nameOf(e: PublicEntry) {
  return e.display_name?.trim() || `${COURSE_LABEL} student`;
}

// imgSrc overrides image_path, for the unsaved preview on the submit page.
export function Card({
  entry,
  onOpen,
  reduceMotion,
  imgSrc,
}: {
  entry: PublicEntry;
  onOpen: () => void;
  reduceMotion: boolean;
  imgSrc?: string | null;
}) {
  const img = imgSrc !== undefined ? imgSrc : showcaseImageUrl(entry.image_path);
  return (
    <motion.button
      type="button"
      layoutId={`sc-card-${entry.id}`}
      className="sc-card sc-card--button"
      onClick={onOpen}
      whileHover={reduceMotion ? {} : { y: -4, boxShadow: "0 10px 36px rgba(0,0,0,0.14)" }}
      transition={{ layout: { type: "spring", stiffness: 420, damping: 34 } }}
      aria-label={`${entry.title}, by ${nameOf(entry)}. Open details.`}
    >
      <div className="sc-card__thumb">
        {img && <img src={img} alt={entry.image_alt ?? ""} loading="lazy" decoding="async" />}
      </div>
      <div className="sc-card__body">
        <span className="sc-card__student">{nameOf(entry)}</span>
        <h2 className="sc-card__title">{entry.title}</h2>
        {entry.summary && <p className="sc-card__summary">{entry.summary}</p>}
      </div>
    </motion.button>
  );
}

export function Detail({
  entry,
  onClose,
  reduceMotion,
  imgSrc,
  editHref,
}: {
  entry: PublicEntry;
  onClose: () => void;
  reduceMotion: boolean;
  imgSrc?: string | null;
  editHref?: string;
}) {
  const img = imgSrc !== undefined ? imgSrc : showcaseImageUrl(entry.image_path);
  useEffect(() => {
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    document.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prev;
      document.removeEventListener("keydown", onKey);
    };
  }, [onClose]);

  return (
    <>
      <motion.div
        className="sc-backdrop"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={reduceMotion ? { duration: 0 } : { duration: 0.2 }}
        onClick={onClose}
        aria-hidden
      />
      <div className="sc-modal-wrap" role="dialog" aria-modal aria-label={entry.title} onClick={onClose}>
        <motion.div
          layoutId={`sc-card-${entry.id}`}
          className="sc-modal"
          transition={{ type: "spring", stiffness: 380, damping: 36 }}
          onClick={(e) => e.stopPropagation()}
        >
          <div className="sc-card__thumb">{img && <img src={img} alt={entry.image_alt ?? ""} />}</div>
          <div className="sc-modal__body">
            <div className="sc-modal__header">
              <div>
                <span className="sc-card__student">{nameOf(entry)}</span>
                <h2 className="sc-modal__title">{entry.title}</h2>
              </div>
              <button type="button" className="sc-modal__close" onClick={onClose} aria-label="Close" autoFocus>
                ✕
              </button>
            </div>
            {entry.summary && <p className="sc-modal__summary">{entry.summary}</p>}
            {entry.setting && (
              <p className="sc-modal__meta">
                <span>Setting</span> {entry.setting}
              </p>
            )}
            {entry.description && <p className="sc-modal__text">{entry.description}</p>}
            {entry.project_url && (
              <a className="sc-button sc-button--primary" href={entry.project_url} target="_blank" rel="noopener noreferrer">
                See the project
              </a>
            )}
            {entry.image_credit && <p className="sc-muted">Photo: {entry.image_credit}</p>}
            {editHref && (
              <a className="sc-button" href={editHref}>
                Edit my project
              </a>
            )}
          </div>
        </motion.div>
      </div>
    </>
  );
}

export default function ShowcaseGallery() {
  const reduceMotion = useReducedMotion() ?? false;
  const [entries, setEntries] = useState<PublicEntry[] | null>(null);
  const [error, setError] = useState(false);
  const [search, setSearch] = useState("");
  const [open, setOpen] = useState<PublicEntry | null>(null);
  const [myId, setMyId] = useState<string | null>(null);

  // If the visitor is signed in, find their own entry so we can offer an edit link.
  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      const uid = data.session?.user.id;
      if (!uid) return;
      supabase
        .from("showcase_entries")
        .select("id")
        .eq("user_id", uid)
        .eq("course", COURSE)
        .eq("term", TERM)
        .eq("collection", COLLECTION)
        .maybeSingle()
        .then(({ data: row }) => setMyId(row?.id ?? null));
    });
  }, []);

  useEffect(() => {
    supabase
      .from("showcase_public")
      .select(COLUMNS)
      .eq("course", COURSE)
      .eq("term", TERM)
      .eq("collection", COLLECTION)
      .order("title")
      .then(({ data, error: err }) => {
        if (err) setError(true);
        else setEntries((data ?? []) as PublicEntry[]);
      });
  }, []);

  const shown = useMemo(() => {
    if (!entries) return [];
    const q = search.trim().toLowerCase();
    if (!q) return entries;
    return entries.filter((e) =>
      [e.title, e.display_name, e.summary, e.description, e.setting].some((v) => v?.toLowerCase().includes(q)),
    );
  }, [entries, search]);

  return (
    <div className="sc sc--gallery">
      <style>{SHOWCASE_CSS + GALLERY_CSS}</style>
      <header className="sc-header">
        <p className="sc-kicker">
          {COURSE_LABEL} · {TERM_LABEL}
        </p>
        <h1>Final project showcase</h1>
        <p>
          Final projects from HCDE 536, Interaction Design and Prototyping, at the University of Washington. Select a
          project to read more.
        </p>
        <a className="sc-button sc-header__edit" href={SUBMIT_PATH}>
          {myId ? "Edit my project" : "Add or edit my project"}
        </a>
      </header>

      {entries && entries.length > 0 && (
        <div className="sc-toolbar">
          <input
            type="search"
            className="sc-search"
            placeholder="Search projects"
            aria-label="Search projects"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          <span className="sc-muted">
            {shown.length} of {entries.length} projects
          </span>
        </div>
      )}

      {!entries && !error && <p className="sc-muted">Loading projects…</p>}
      {error && (
        <div className="sc-alert sc-alert--error" role="alert">
          Projects could not load. Refresh the page to try again.
        </div>
      )}
      {entries && entries.length === 0 && (
        <div className="sc-panel">
          <p>Projects will appear here as students add them.</p>
          <p className="sc-muted">
            In the class? <a href={SUBMIT_PATH}>Add your project</a>.
          </p>
        </div>
      )}

      <LayoutGroup>
        <ul className="sc-grid">
          {shown.map((e) => (
            <li key={e.id}>
              <Card entry={e} onOpen={() => setOpen(e)} reduceMotion={reduceMotion} />
            </li>
          ))}
        </ul>
        {entries && entries.length > 0 && shown.length === 0 && <p className="sc-muted">No projects match your search.</p>}
        <AnimatePresence>
          {open && (
            <Detail
              key={open.id}
              entry={open}
              onClose={() => setOpen(null)}
              reduceMotion={reduceMotion}
              editHref={open.id === myId ? SUBMIT_PATH : undefined}
            />
          )}
        </AnimatePresence>
      </LayoutGroup>
    </div>
  );
}

export const GALLERY_CSS = `
  .sc-header__edit { margin-top: 0.25rem; text-decoration: none; }
  .sc-toolbar { display: flex; flex-wrap: wrap; gap: 1rem; align-items: center; margin: 0 0 1.5rem; }
  .sc-search { font: inherit; font-size: 1rem; padding: 0.6rem 0.9rem; border: 1px solid #D1D5DB; border-radius: 999px; min-width: min(100%, 320px); }
  .sc-grid { list-style: none; margin: 0; padding: 0; display: grid; grid-template-columns: repeat(auto-fill, minmax(280px, 1fr)); gap: 1.25rem; align-items: start; }
  .sc-card--button { font: inherit; text-align: left; color: inherit; border: 0; padding: 0; width: 100%; cursor: pointer; }
  .sc-card--button:focus-visible { outline: 3px solid #5EEAD4; outline-offset: 3px; }
  .sc-backdrop { position: fixed; inset: 0; background: rgba(17,24,39,0.55); backdrop-filter: blur(4px); z-index: 200; }
  .sc-modal-wrap { position: fixed; inset: 0; z-index: 201; display: flex; align-items: center; justify-content: center; padding: 1rem; }
  .sc-modal { background: #fff; border-radius: 16px; box-shadow: 0 24px 80px rgba(0,0,0,0.25); width: min(760px, 100%); max-height: 92vh; overflow-y: auto; }
  .sc-modal .sc-card__thumb { border-radius: 16px 16px 0 0; }
  .sc-modal__body { padding: 1.5rem 1.75rem 2rem; display: flex; flex-direction: column; gap: 0.9rem; align-items: flex-start; }
  .sc-modal__header { display: flex; justify-content: space-between; gap: 1rem; width: 100%; }
  .sc-modal__title { font-size: 1.35rem; margin: 0.3rem 0 0; line-height: 1.25; }
  .sc-modal__close { flex: none; width: 34px; height: 34px; border-radius: 50%; border: 1px solid #E5E7EB; background: #fff; cursor: pointer; font-size: 0.9rem; }
  .sc-modal__summary { font-size: 1.05rem; color: #374151; margin: 0; line-height: 1.45; }
  .sc-modal__meta { margin: 0; font-size: 0.9rem; color: #374151; }
  .sc-modal__meta span { font-weight: 700; text-transform: uppercase; font-size: 0.75rem; letter-spacing: 0.05em; color: #0F766E; margin-right: 0.4rem; }
  .sc-modal__text { margin: 0; line-height: 1.6; color: #1F2937; white-space: pre-line; }
`;
