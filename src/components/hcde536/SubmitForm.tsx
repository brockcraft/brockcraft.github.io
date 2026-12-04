import type { Session } from "@supabase/supabase-js";
import { AnimatePresence, LayoutGroup, useReducedMotion } from "framer-motion";
import { useCallback, useEffect, useRef, useState } from "react";
import { countWords, showcaseImageUrl, supabase, SHOWCASE_BUCKET } from "../../lib/supabase";
import { HCDE536, type ShowcaseConfig } from "./config";
import { clampCrop, loadImage, renderCrop, type Crop } from "./cropImage";
import { Card, Detail, GALLERY_CSS, type PublicEntry } from "./ShowcaseGallery";
import { SHOWCASE_CSS } from "./styles";

// ─── Types ────────────────────────────────────────────────────────────────────

interface Entry {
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
  notes: string | null;
  consent_publish: boolean;
  consent_show_name: boolean;
  consent_photo: boolean;
  updated_at: string;
}

type Fields = Omit<Entry, "id" | "updated_at" | "image_path">;

const EMPTY: Fields = {
  title: "",
  display_name: "",
  summary: "",
  description: "",
  setting: "",
  image_alt: "",
  image_credit: "",
  project_url: "",
  notes: "",
  consent_publish: true,
  consent_show_name: true,
  consent_photo: false,
};

const ENTRY_COLUMNS =
  "id,title,display_name,summary,description,setting,image_path,image_alt,image_credit,project_url,notes,consent_publish,consent_show_name,consent_photo,updated_at";

type Phase = "loading" | "signedOut" | "notEnrolled" | "noEntry" | "deleted" | "form" | "error";

interface PhotoDraft {
  img: HTMLImageElement;
  crop: Crop;
}

// ─── Helpers ──────────────────────────────────────────────────────────────────

function formatDeadline(iso: string | null): string {
  if (!iso) return "";
  return new Date(iso).toLocaleString("en-US", {
    weekday: "long",
    month: "long",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
    timeZone: "America/Los_Angeles",
    timeZoneName: "short",
  });
}

function authErrorFromUrl(): string | null {
  const params = new URLSearchParams(window.location.search);
  const hash = new URLSearchParams(window.location.hash.replace(/^#/, ""));
  const desc = params.get("error_description") ?? hash.get("error_description");
  const code = params.get("error") ?? hash.get("error");
  if (!desc && !code) return null;
  const url = new URL(window.location.href);
  ["error", "error_code", "error_description"].forEach((k) => url.searchParams.delete(k));
  url.hash = "";
  window.history.replaceState(null, "", url.toString());
  if (/uw|domain|403|not allowed/i.test(`${desc} ${code}`)) {
    return "Sign in with your UW account (an address ending in @uw.edu).";
  }
  return "Sign-in did not complete. Try again.";
}

function validate(f: Fields, hasPhoto: boolean, cfg: ShowcaseConfig): string[] {
  const LIMITS = cfg.limits;
  const problems: string[] = [];
  if (!f.title.trim()) problems.push("Add a project title.");
  const sw = countWords(f.summary);
  if (cfg.fields.summary && sw === 0) problems.push("Add a one-line summary.");
  if (cfg.fields.summary && sw > LIMITS.summaryWords) problems.push(`Shorten the summary to ${LIMITS.summaryWords} words or fewer.`);
  const dw = countWords(f.description);
  if (dw < LIMITS.descriptionMin || dw > LIMITS.descriptionMax)
    problems.push(`Write a description of ${LIMITS.descriptionMin} to ${LIMITS.descriptionMax} words (now ${dw}).`);
  if (cfg.fields.setting && !f.setting?.trim()) problems.push("Add the setting.");
  if (cfg.requirePhoto && !hasPhoto) problems.push("Add a photo.");
  if (hasPhoto && !f.image_alt?.trim()) problems.push("Describe the photo for screen reader users.");
  const url = f.project_url?.trim();
  if (url && !/^https:\/\/\S+\.\S+/.test(url)) problems.push("Check the project link. It should start with https://");
  if (f.consent_publish && !f.consent_photo)
    problems.push("To publish, confirm you have permission to share the photo.");
  return problems;
}

// ─── Photo cropper ────────────────────────────────────────────────────────────

function PhotoCropper({
  draft,
  onChange,
}: {
  draft: PhotoDraft;
  onChange: (crop: Crop) => void;
}) {
  const frameRef = useRef<HTMLDivElement>(null);
  const drag = useRef<{ x: number; y: number; crop: Crop } | null>(null);
  const { img, crop } = draft;
  const W = img.naturalWidth;
  const H = img.naturalHeight;

  // Visible source rectangle, as in cropImage.coverRect.
  const ratio = 16 / 9;
  let sw = W / H > ratio ? H * ratio : W;
  let sh = W / H > ratio ? H : W / ratio;
  sw /= crop.zoom;
  sh /= crop.zoom;
  const sx = Math.max(0, Math.min(W - sw, crop.cx * W - sw / 2));
  const sy = Math.max(0, Math.min(H - sh, crop.cy * H - sh / 2));

  const onPointerDown = (e: React.PointerEvent) => {
    (e.target as HTMLElement).setPointerCapture(e.pointerId);
    drag.current = { x: e.clientX, y: e.clientY, crop };
  };
  const onPointerMove = (e: React.PointerEvent) => {
    if (!drag.current || !frameRef.current) return;
    const rect = frameRef.current.getBoundingClientRect();
    const dx = ((e.clientX - drag.current.x) / rect.width) * (sw / W);
    const dy = ((e.clientY - drag.current.y) / rect.height) * (sh / H);
    onChange(
      clampCrop(W, H, {
        zoom: crop.zoom,
        cx: drag.current.crop.cx - dx,
        cy: drag.current.crop.cy - dy,
      }),
    );
  };
  const onPointerUp = () => {
    drag.current = null;
  };
  const nudge = (dx: number, dy: number) =>
    onChange(clampCrop(W, H, { zoom: crop.zoom, cx: crop.cx + dx * (sw / W), cy: crop.cy + dy * (sh / H) }));

  return (
    <div className="sc-cropper">
      <div
        ref={frameRef}
        className="sc-cropper__frame"
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerUp}
        tabIndex={0}
        role="application"
        aria-label="Photo position. Drag, or use the arrow keys, to move the photo inside the frame."
        onKeyDown={(e) => {
          const step = 0.05;
          if (e.key === "ArrowLeft") nudge(-step, 0);
          else if (e.key === "ArrowRight") nudge(step, 0);
          else if (e.key === "ArrowUp") nudge(0, -step);
          else if (e.key === "ArrowDown") nudge(0, step);
          else return;
          e.preventDefault();
        }}
      >
        <img
          src={img.src}
          alt=""
          draggable={false}
          style={{
            width: `${(W / sw) * 100}%`,
            height: `${(H / sh) * 100}%`,
            left: `${(-sx / sw) * 100}%`,
            top: `${(-sy / sh) * 100}%`,
          }}
        />
      </div>
      <label className="sc-cropper__zoom">
        <span>Zoom</span>
        <input
          type="range"
          min={1}
          max={3}
          step={0.01}
          value={crop.zoom}
          onChange={(e) => onChange(clampCrop(W, H, { ...crop, zoom: Number(e.target.value) }))}
        />
      </label>
    </div>
  );
}

// ─── Card preview ─────────────────────────────────────────────────────────────

function CardPreview({ fields, photoSrc }: { fields: Fields; photoSrc: string | null }) {
  const reduceMotion = useReducedMotion() ?? false;
  const [open, setOpen] = useState(false);
  const entry: PublicEntry = {
    id: "preview",
    title: fields.title?.trim() || "Project title",
    display_name: fields.consent_show_name ? fields.display_name : null,
    summary: fields.summary?.trim() || "Your one-line summary appears here.",
    description: fields.description?.trim() || "Your description appears here.",
    setting: fields.setting?.trim() || null,
    image_path: null,
    image_alt: fields.image_alt,
    image_credit: fields.image_credit?.trim() || null,
    project_url: fields.project_url?.trim() || null,
  };
  return (
    <LayoutGroup id="sc-preview">
      <Card entry={entry} imgSrc={photoSrc} onOpen={() => setOpen(true)} reduceMotion={reduceMotion} />
      <AnimatePresence>
        {open && <Detail entry={entry} imgSrc={photoSrc} onClose={() => setOpen(false)} reduceMotion={reduceMotion} />}
      </AnimatePresence>
    </LayoutGroup>
  );
}

// ─── Delete confirmation ──────────────────────────────────────────────────────

function ConfirmDelete({ busy, onCancel, onConfirm }: { busy: boolean; onCancel: () => void; onConfirm: () => void }) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && !busy && onCancel();
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [busy, onCancel]);
  return (
    <>
      <div className="sc-backdrop" onClick={busy ? undefined : onCancel} aria-hidden />
      <div className="sc-modal-wrap" onClick={busy ? undefined : onCancel}>
        <div
          className="sc-confirm"
          role="alertdialog"
          aria-modal
          aria-labelledby="sc-confirm-title"
          aria-describedby="sc-confirm-text"
          onClick={(e) => e.stopPropagation()}
        >
          <h2 id="sc-confirm-title">Delete your entry?</h2>
          <p id="sc-confirm-text">It will be removed from the showcase. This can't be undone.</p>
          <div className="sc-confirm__actions">
            <button type="button" className="sc-button" onClick={onCancel} disabled={busy} autoFocus>
              Cancel
            </button>
            <button type="button" className="sc-button sc-button--danger-solid" onClick={onConfirm} disabled={busy}>
              {busy ? "Deleting…" : "Delete"}
            </button>
          </div>
        </div>
      </div>
    </>
  );
}

// ─── Main component ───────────────────────────────────────────────────────────

export default function SubmitForm({ config = HCDE536 }: { config?: ShowcaseConfig }) {
  const cfg = config;
  const { course: COURSE, term: TERM, collection: COLLECTION, courseLabel: COURSE_LABEL, limits: LIMITS } = cfg;
  const SHOWCASE_PATH = cfg.showcasePath;
  const SUBMIT_PATH = cfg.submitPath;
  const [phase, setPhase] = useState<Phase>("loading");
  const [session, setSession] = useState<Session | null>(null);
  const [closesAt, setClosesAt] = useState<string | null>(null);
  const [entry, setEntry] = useState<Entry | null>(null);
  const [fields, setFields] = useState<Fields>(EMPTY);
  const [photo, setPhoto] = useState<PhotoDraft | null>(null);
  const [photoPreview, setPhotoPreview] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [problems, setProblems] = useState<string[]>([]);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState<string | null>(null);
  const [fatal, setFatal] = useState<string | null>(null);

  const isOpen = closesAt ? Date.now() < new Date(closesAt).getTime() : false;
  const email = session?.user.email ?? "";

  // Load the deadline (public) and react to sign-in changes.
  useEffect(() => {
    setNotice(authErrorFromUrl());
    supabase
      .rpc("showcase_closes_at", { p_course: COURSE, p_term: TERM, p_collection: COLLECTION })
      .then(({ data }) => setClosesAt((data as string | null) ?? null));
    supabase.auth.getSession().then(({ data }) => setSession(data.session));
    const { data: sub } = supabase.auth.onAuthStateChange((_event, s) => setSession(s));
    return () => sub.subscription.unsubscribe();
  }, []);

  const loadEntry = useCallback(async (s: Session) => {
    setPhase("loading");
    const { data: enrolled, error: rpcError } = await supabase.rpc("is_enrolled", { p_course: COURSE, p_term: TERM });
    if (rpcError) {
      setFatal("The form could not load. Refresh the page to try again.");
      setPhase("error");
      return;
    }
    if (!enrolled) {
      setPhase("notEnrolled");
      return;
    }
    if (cfg.claim) {
      const { error: claimError } = await supabase.rpc("claim_showcase_entry", {
        p_course: COURSE,
        p_term: TERM,
        p_collection: COLLECTION,
      });
      if (claimError) {
        setFatal("Your entry could not load. Refresh the page to try again.");
        setPhase("error");
        return;
      }
    }
    const { data, error } = await supabase
      .from("showcase_entries")
      .select(ENTRY_COLUMNS)
      .eq("course", COURSE)
      .eq("term", TERM)
      .eq("collection", COLLECTION)
      .maybeSingle();
    if (error) {
      setFatal("Your entry could not load. Refresh the page to try again.");
      setPhase("error");
      return;
    }
    if (data) {
      const e = data as Entry;
      setEntry(e);
      setFields({
        title: e.title ?? "",
        display_name: e.display_name ?? "",
        summary: e.summary ?? "",
        description: e.description ?? "",
        setting: e.setting ?? "",
        image_alt: e.image_alt ?? "",
        image_credit: e.image_credit ?? "",
        project_url: e.project_url ?? "",
        notes: e.notes ?? "",
        consent_publish: e.consent_publish,
        consent_show_name: e.consent_show_name,
        consent_photo: e.consent_photo,
      });
    } else if (!cfg.allowCreate) {
      setEntry(null);
      setPhase("noEntry");
      return;
    } else {
      const fullName = (s.user.user_metadata?.full_name as string | undefined) ?? "";
      setEntry(null);
      setFields({ ...EMPTY, display_name: fullName });
    }
    setPhase("form");
  }, []);

  useEffect(() => {
    if (session === null) {
      setPhase((p) => (p === "loading" || p === "form" || p === "notEnrolled" || p === "noEntry" || p === "deleted" ? "signedOut" : p));
      return;
    }
    loadEntry(session);
  }, [session?.user.id, loadEntry]); // eslint-disable-line react-hooks/exhaustive-deps

  // Live preview of the cropped photo (throttled to animation frames).
  useEffect(() => {
    if (!photo) return;
    let cancelled = false;
    const id = window.setTimeout(async () => {
      try {
        const blob = await renderCrop(photo.img, photo.crop);
        if (cancelled) return;
        const url = URL.createObjectURL(blob);
        setPhotoPreview((old) => {
          if (old?.startsWith("blob:")) URL.revokeObjectURL(old);
          return url;
        });
      } catch {
        /* preview only */
      }
    }, 250);
    return () => {
      cancelled = true;
      window.clearTimeout(id);
    };
  }, [photo]);

  const signIn = async () => {
    setNotice(null);
    const { error } = await supabase.auth.signInWithOAuth({
      provider: "google",
      options: {
        redirectTo: `${window.location.origin}${SUBMIT_PATH}`,
        queryParams: { hd: "uw.edu", prompt: "select_account" },
      },
    });
    if (error) setNotice("Sign-in could not start. Try again.");
  };

  const signOut = async () => {
    await supabase.auth.signOut();
    setEntry(null);
    setFields(EMPTY);
    setPhoto(null);
    setPhotoPreview(null);
    setSaved(null);
    setPhase("signedOut");
  };

  const set = <K extends keyof Fields>(key: K, value: Fields[K]) => {
    setFields((f) => ({ ...f, [key]: value }));
    setSaved(null);
  };

  const onPickPhoto = async (file: File | undefined) => {
    if (!file) return;
    setProblems([]);
    if (!/^image\//.test(file.type) && !/\.(jpe?g|png|webp|heic|heif|gif)$/i.test(file.name)) {
      setProblems(["Choose an image file (JPEG, PNG or WebP)."]);
      return;
    }
    try {
      const img = await loadImage(file);
      setPhoto({ img, crop: { zoom: 1, cx: 0.5, cy: 0.5 } });
      setSaved(null);
    } catch (e) {
      setProblems([(e as Error).message]);
    }
  };

  const onSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!session) return;
    const hasPhoto = Boolean(photo || entry?.image_path);
    const found = validate(fields, hasPhoto, cfg);
    setProblems(found);
    setSaved(null);
    if (found.length) return;

    setSaving(true);
    try {
      let image_path = entry?.image_path ?? null;
      if (photo) {
        const blob = await renderCrop(photo.img, photo.crop);
        const ext = blob.type === "image/webp" ? "webp" : "jpg";
        const path = `${COURSE}/${TERM}/${COLLECTION}/${session.user.id}/${crypto.randomUUID()}.${ext}`;
        const { error: upErr } = await supabase.storage
          .from(SHOWCASE_BUCKET)
          .upload(path, blob, { contentType: blob.type, cacheControl: "31536000", upsert: false });
        if (upErr) throw new Error("The photo did not upload. Check your connection and try again.");
        image_path = path;
      }

      const clean = {
        title: fields.title.trim(),
        display_name: fields.display_name?.trim() || null,
        summary: fields.summary?.trim() || null,
        description: fields.description?.trim() || null,
        setting: fields.setting?.trim() || null,
        image_path,
        image_alt: fields.image_alt?.trim() || null,
        image_credit: fields.image_credit?.trim() || null,
        project_url: fields.project_url?.trim() || null,
        notes: fields.notes?.trim() || null,
        consent_publish: fields.consent_publish,
        consent_show_name: fields.consent_show_name,
        consent_photo: fields.consent_photo,
      };

      const query = entry
        ? supabase.from("showcase_entries").update(clean).eq("id", entry.id)
        : supabase
            .from("showcase_entries")
            .insert({ ...clean, course: COURSE, term: TERM, collection: COLLECTION, user_id: session.user.id });
      const { data, error } = await query.select(ENTRY_COLUMNS).single();
      if (error) {
        if (/row-level security|permission/i.test(error.message)) {
          throw new Error(
            isOpen
              ? "Your entry could not be saved. Sign out, sign in again, and retry."
              : "Submissions are closed, so changes cannot be saved.",
          );
        }
        throw new Error("Your entry could not be saved. Try again in a minute.");
      }
      setEntry(data as Entry);
      setPhoto(null);
      setPhotoPreview(null);
      setSaved(
        clean.consent_publish
          ? "Saved. Your entry is on the showcase."
          : "Saved. Your entry is private. Tick the publish box and save again to show it on the showcase.",
      );
    } catch (err) {
      setProblems([(err as Error).message]);
    } finally {
      setSaving(false);
    }
  };

  const [confirmDelete, setConfirmDelete] = useState(false);

  const onDelete = async () => {
    if (!entry) return;
    setSaving(true);
    setProblems([]);
    setSaved(null);
    const { data, error } = await supabase.from("showcase_entries").delete().eq("id", entry.id).select("id");
    setSaving(false);
    if (error || !data || data.length === 0) {
      setProblems([
        isOpen
          ? "Your entry could not be deleted. Sign out, sign in again, and retry."
          : "The showcase is closed, so entries cannot be deleted.",
      ]);
      return;
    }
    setEntry(null);
    setPhoto(null);
    setPhotoPreview(null);
    setConfirmDelete(false);
    setFields({ ...EMPTY, display_name: (session?.user.user_metadata?.full_name as string | undefined) ?? "" });
    setPhase("deleted");
  };

  const savedPhotoUrl = showcaseImageUrl(entry?.image_path);
  const previewSrc = photoPreview ?? (photo ? null : savedPhotoUrl);
  const summaryWords = countWords(fields.summary);
  const descriptionWords = countWords(fields.description);
  const deadline = formatDeadline(closesAt);

  return (
    <div className="sc sc--submit">
      <style>{SHOWCASE_CSS + GALLERY_CSS}</style>
      <header className="sc-header">
        <p className="sc-kicker">{cfg.kicker}</p>
        <h1>{cfg.heading}</h1>
        <p>
          {cfg.intro} Entries appear on the{" "}
          <a href={SHOWCASE_PATH}>public showcase page</a>. Taking part is optional and has no effect on your grade.
        </p>
        {deadline && (
          <p>
            {isOpen ? (
              <>
                You can edit your entry until <strong>{deadline}</strong>.
              </>
            ) : (
              <>
                Submissions closed on <strong>{deadline}</strong>.
              </>
            )}
          </p>
        )}
      </header>

      {notice && (
        <div className="sc-alert sc-alert--warn" role="alert">
          {notice}
        </div>
      )}

      {phase === "loading" && <p className="sc-muted">Loading…</p>}

      {phase === "error" && (
        <div className="sc-alert sc-alert--error" role="alert">
          {fatal}
        </div>
      )}

      {phase === "signedOut" && (
        <section className="sc-panel">
          <h2>Sign in</h2>
          <p>Use your UW account. Your email stays private and never appears on the showcase.</p>
          <button type="button" className="sc-button sc-button--primary" onClick={signIn}>
            Sign in with your UW account
          </button>
        </section>
      )}

      {phase === "notEnrolled" && (
        <section className="sc-panel">
          <h2>This form is for {COURSE_LABEL} students this term</h2>
          <p>
            You signed in as <strong>{email}</strong>, which is not on the class list. If you are in the class, email
            Brock at <a href="mailto:bcraft@uw.edu">bcraft@uw.edu</a> with the address you used.
          </p>
          <button type="button" className="sc-button" onClick={signOut}>
            Sign out
          </button>
        </section>
      )}

      {phase === "noEntry" && (
        <section className="sc-panel">
          <h2>No project found for this account</h2>
          <p>
            You signed in as <strong>{email}</strong>, and no {COURSE_LABEL} project is linked to it. Email Brock at{" "}
            <a href="mailto:bcraft@uw.edu">bcraft@uw.edu</a> with the address you used.
          </p>
          <button type="button" className="sc-button" onClick={signOut}>
            Sign out
          </button>
        </section>
      )}

      {phase === "deleted" && (
        <section className="sc-panel">
          <h2>Your entry was deleted</h2>
          <p>
            It is no longer on the <a href={SHOWCASE_PATH}>showcase</a>.
          </p>
          {cfg.allowCreate && isOpen && (
            <button type="button" className="sc-button" onClick={() => setPhase("form")}>
              Add a new entry
            </button>
          )}{" "}
          <button type="button" className="sc-button" onClick={signOut}>
            Sign out
          </button>
        </section>
      )}

      {phase === "form" && (
        <>
          <div className="sc-signed-in">
            Signed in as <strong>{email}</strong>
            <button type="button" className="sc-link-button" onClick={signOut}>
              Sign out
            </button>
          </div>

          {entry && !saved && (
            <p className="sc-muted">
              You already have an entry. Edit it below and save.
              {entry.consent_publish && entry.consent_photo ? (
                <>
                  {" "}
                  It is on the <a href={SHOWCASE_PATH}>showcase</a>.
                </>
              ) : (
                " It is not published."
              )}
            </p>
          )}

          <div className={cfg.fields.preview ? "sc-layout" : "sc-layout sc-layout--single"}>
            <form className="sc-form" onSubmit={onSave} noValidate>
              <fieldset disabled={!isOpen || saving}>
                <label className="sc-field">
                  <span className="sc-label">Project title</span>
                  <input
                    type="text"
                    required
                    maxLength={LIMITS.title}
                    value={fields.title}
                    onChange={(e) => set("title", e.target.value)}
                  />
                </label>

                {cfg.fields.displayName && (
                  <>
                <label className="sc-field">
                  <span className="sc-label">Name(s) to show</span>
                  <span className="sc-help">
                    For a team, list everyone, for example "Ana Ruiz and Sam Lee". Leave blank to appear as "
                    {COURSE_LABEL} student".
                  </span>
                  <input
                    type="text"
                    maxLength={200}
                    value={fields.display_name ?? ""}
                    onChange={(e) => set("display_name", e.target.value)}
                  />
                </label>

                <label className="sc-check">
                  <input
                    type="checkbox"
                    checked={fields.consent_show_name}
                    onChange={(e) => set("consent_show_name", e.target.checked)}
                  />
                  <span>Show these names with my entry.</span>
                </label>

                  </>
                )}

                {cfg.fields.summary && (
                <label className="sc-field">
                  <span className="sc-label">One-line summary</span>
                  <span className="sc-help">Shown on the card. Up to {LIMITS.summaryWords} words.</span>
                  <input
                    type="text"
                    required
                    value={fields.summary ?? ""}
                    onChange={(e) => set("summary", e.target.value)}
                  />
                  <span className={`sc-count ${summaryWords > LIMITS.summaryWords ? "sc-count--over" : ""}`}>
                    {summaryWords} / {LIMITS.summaryWords} words
                  </span>
                </label>
                )}

                <label className="sc-field">
                  <span className="sc-label">Description</span>
                  <span className="sc-help">
                    {LIMITS.descriptionMin} to {LIMITS.descriptionMax} words. What the project is, who it is for, and
                    how someone uses it.
                  </span>
                  <textarea
                    required
                    rows={8}
                    value={fields.description ?? ""}
                    onChange={(e) => set("description", e.target.value)}
                  />
                  <span
                    className={`sc-count ${
                      descriptionWords > 0 &&
                      (descriptionWords < LIMITS.descriptionMin || descriptionWords > LIMITS.descriptionMax)
                        ? "sc-count--over"
                        : ""
                    }`}
                  >
                    {descriptionWords} words ({LIMITS.descriptionMin} to {LIMITS.descriptionMax})
                  </span>
                </label>

                {cfg.fields.setting && (
                <label className="sc-field">
                  <span className="sc-label">Setting</span>
                  <span className="sc-help">Where the project is used, for example "a bus stop at night".</span>
                  <input
                    type="text"
                    required
                    maxLength={LIMITS.setting}
                    value={fields.setting ?? ""}
                    onChange={(e) => set("setting", e.target.value)}
                  />
                </label>
                )}

                <div className="sc-field">
                  <span className="sc-label">Photo</span>
                  <span className="sc-help">
                    A photo of your project. Drag the photo to position it in the 16:9 frame and use the slider to
                    zoom.
                  </span>
                  {photo ? (
                    <PhotoCropper draft={photo} onChange={(crop) => setPhoto({ ...photo, crop })} />
                  ) : savedPhotoUrl ? (
                    <img className="sc-saved-photo" src={savedPhotoUrl} alt="Your saved photo" />
                  ) : null}
                  <label className="sc-button sc-file">
                    {photo || savedPhotoUrl ? "Choose a different photo" : "Choose a photo"}
                    <input
                      type="file"
                      accept="image/*"
                      onChange={(e) => {
                        onPickPhoto(e.target.files?.[0]);
                        e.target.value = "";
                      }}
                    />
                  </label>
                </div>

                <label className="sc-field">
                  <span className="sc-label">Photo description</span>
                  <span className="sc-help">
                    What the photo shows, in a sentence or two, for people who use screen readers.
                  </span>
                  <textarea
                    rows={2}
                    maxLength={LIMITS.alt}
                    value={fields.image_alt ?? ""}
                    onChange={(e) => set("image_alt", e.target.value)}
                  />
                </label>

                <label className="sc-field">
                  <span className="sc-label">
                    Photo credit <span className="sc-optional">optional</span>
                  </span>
                  <input
                    type="text"
                    maxLength={LIMITS.credit}
                    value={fields.image_credit ?? ""}
                    onChange={(e) => set("image_credit", e.target.value)}
                  />
                </label>

                <label className="sc-field">
                  <span className="sc-label">
                    Project link <span className="sc-optional">optional</span>
                  </span>
                  <span className="sc-help">A video, prototype or write-up. Starts with https://</span>
                  <input
                    type="url"
                    inputMode="url"
                    placeholder="https://"
                    value={fields.project_url ?? ""}
                    onChange={(e) => set("project_url", e.target.value)}
                  />
                </label>

                <label className="sc-field">
                  <span className="sc-label">
                    Anything else? <span className="sc-optional">optional</span>
                  </span>
                  <span className="sc-help">Only Brock sees this.</span>
                  <textarea
                    rows={3}
                    maxLength={LIMITS.notes}
                    value={fields.notes ?? ""}
                    onChange={(e) => set("notes", e.target.value)}
                  />
                </label>

                <div className="sc-consents">
                  <label className="sc-check">
                    <input
                      type="checkbox"
                      checked={fields.consent_photo}
                      onChange={(e) => set("consent_photo", e.target.checked)}
                    />
                    <span>I have permission to share this photo, and everyone in it agreed to appear.</span>
                  </label>
                  <label className="sc-check">
                    <input
                      type="checkbox"
                      checked={fields.consent_publish}
                      onChange={(e) => set("consent_publish", e.target.checked)}
                    />
                    <span>Publish my entry on the public showcase.</span>
                  </label>
                </div>

                {problems.length > 0 && (
                  <div className="sc-alert sc-alert--error" role="alert">
                    <ul>
                      {problems.map((p) => (
                        <li key={p}>{p}</li>
                      ))}
                    </ul>
                  </div>
                )}
                {saved && (
                  <div className="sc-alert sc-alert--ok" role="status">
                    {saved}{" "}
                    {fields.consent_publish && <a href={SHOWCASE_PATH}>See the showcase</a>}
                  </div>
                )}

                {isOpen && (
                  <button type="submit" className="sc-button sc-button--primary">
                    {saving ? "Saving…" : entry ? "Save changes" : "Save entry"}
                  </button>
                )}

                {isOpen && entry && (
                  <div className="sc-delete">
                    <p className="sc-label">Delete your entry</p>
                    <span className="sc-help">Removes your entry from the showcase.</span>
                    <button type="button" className="sc-button sc-button--danger" onClick={() => setConfirmDelete(true)}>
                      Delete entry
                    </button>
                  </div>
                )}
              </fieldset>
            </form>

            {confirmDelete && (
              <ConfirmDelete
                busy={saving}
                onCancel={() => setConfirmDelete(false)}
                onConfirm={onDelete}
              />
            )}

            {cfg.fields.preview && (
              <aside className="sc-preview">
                <p className="sc-label">Card preview</p>
                <p className="sc-muted">Select the card to see the full view.</p>
                <CardPreview fields={fields} photoSrc={previewSrc} />
              </aside>
            )}
          </div>
        </>
      )}
    </div>
  );
}
