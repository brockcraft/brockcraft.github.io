import { Fragment, useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { Shelf, SiteItem } from "../../lib/siteItems";
import "./browser.css";

// Home page: one sideways row ("shelf") per group. See all pages: one grid with tag filters.
// Every card opens the same popup, with an image carousel. #slug in the address opens that item.

interface ShelfDef {
  key: Shelf;
  title: string;
  seeAll: string;
}

type Props =
  | { mode: "shelves"; items: SiteItem[]; shelves: ShelfDef[] }
  | { mode: "grid"; items: SiteItem[] };

function Media({ item }: { item: SiteItem }) {
  if (item.images.length) {
    return <img className="ib-thumb" src={item.images[0].src} alt={item.images[0].alt} loading="lazy" decoding="async" />;
  }
  return <Tile item={item} />;
}

function Tile({ item, big }: { item: SiteItem; big?: boolean }) {
  const t = item.tile ?? { color: "#3b2c8f", label: item.title, sub: "" };
  return (
    <div className={big ? "ib-tile ib-tile--big" : "ib-tile"} style={{ background: t.color }} role="img" aria-label={item.title}>
      {t.label}
      {t.sub && <span>{t.sub}</span>}
    </div>
  );
}

function Card({ item, onOpen }: { item: SiteItem; onOpen: (slug: string) => void }) {
  return (
    <button type="button" className="ib-card" onClick={() => onOpen(item.slug)} aria-label={`${item.title}${item.year ? `, ${item.year}` : ""}. Open details.`}>
      <Media item={item} />
      <div className="ib-card__body">
        <h3>
          <span>{item.title}</span>
          {item.year && <span className="ib-yr">{item.year}</span>}
        </h3>
        <p>{item.summary}</p>
      </div>
    </button>
  );
}

function ShelfRow({ def, items, onOpen }: { def: ShelfDef; items: SiteItem[]; onOpen: (s: string) => void }) {
  const row = useRef<HTMLDivElement>(null);
  const [edge, setEdge] = useState({ start: true, end: false });
  const update = useCallback(() => {
    const el = row.current;
    if (!el) return;
    setEdge({ start: el.scrollLeft < 4, end: el.scrollLeft + el.clientWidth >= el.scrollWidth - 4 });
  }, []);
  useEffect(() => {
    update();
    const el = row.current;
    if (!el) return;
    const ro = new ResizeObserver(update);
    ro.observe(el);
    return () => ro.disconnect();
  }, [update]);
  const move = (dir: number) => row.current?.scrollBy({ left: dir * row.current.clientWidth * 0.9, behavior: "smooth" });
  const id = `shelf-${def.key}`;
  return (
    <section className="ib-shelf wrap" aria-labelledby={id}>
      <div className="ib-shelf__head">
        <h2 id={id}>{def.title}</h2>
        <span className="ib-count">{items.length} items</span>
        <div className="ib-ctrl">
          <a className="ib-seeall" href={def.seeAll}>See all</a>
          <button type="button" className="ib-arrow" onClick={() => move(-1)} disabled={edge.start} aria-label={`Scroll ${def.title} left`}>&#8249;</button>
          <button type="button" className="ib-arrow" onClick={() => move(1)} disabled={edge.end} aria-label={`Scroll ${def.title} right`}>&#8250;</button>
        </div>
      </div>
      <div className="ib-row" ref={row} onScroll={update}>
        {items.map((it) => <Card key={it.slug} item={it} onOpen={onOpen} />)}
      </div>
    </section>
  );
}

function Grid({ items, onOpen }: { items: SiteItem[]; onOpen: (s: string) => void }) {
  const tags = useMemo(() => ["All", ...Array.from(new Set(items.flatMap((i) => i.tags)))], [items]);
  const [tag, setTag] = useState("All");
  const shown = tag === "All" ? items : items.filter((i) => i.tags.includes(tag));
  return (
    <div className="wrap">
      {tags.length > 2 && (
        <div className="ib-filters" role="group" aria-label="Filter by topic">
          {tags.map((t) => (
            <button key={t} type="button" className="ib-chip" aria-pressed={t === tag} onClick={() => setTag(t)}>{t}</button>
          ))}
        </div>
      )}
      <p className="ib-count" aria-live="polite">{shown.length} items</p>
      <div className="ib-grid">
        {shown.map((it) => <Card key={it.slug} item={it} onOpen={onOpen} />)}
      </div>
    </div>
  );
}

function Popup({ item, onClose }: { item: SiteItem; onClose: () => void }) {
  const dlg = useRef<HTMLDialogElement>(null);
  const slides = useRef<HTMLDivElement>(null);
  const [index, setIndex] = useState(0);
  const n = Math.max(1, item.images.length);

  useEffect(() => {
    const d = dlg.current;
    if (d && !d.open) d.showModal();
    if (slides.current) slides.current.scrollLeft = 0;
    setIndex(0);
  }, [item.slug]);

  const go = (dir: number) => slides.current?.scrollBy({ left: dir * slides.current.clientWidth, behavior: "smooth" });
  const onScroll = () => {
    const el = slides.current;
    if (el) setIndex(Math.round(el.scrollLeft / Math.max(1, el.clientWidth)));
  };
  const meta = [
    ["Year", item.year],
    ["Role", item.role],
  ].filter((m) => m[1]);

  return (
    <dialog
      ref={dlg}
      className="ib-dialog"
      aria-labelledby="ib-pop-title"
      onClose={onClose}
      onClick={(e) => { if (e.target === dlg.current) dlg.current?.close(); }}
      onKeyDown={(e) => { if (e.key === "ArrowLeft") go(-1); if (e.key === "ArrowRight") go(1); }}
    >
      <div className="ib-pop">
        <button type="button" className="ib-close" onClick={() => dlg.current?.close()} aria-label="Close">&times;</button>
        <div className="ib-car">
          <div className="ib-slides" ref={slides} onScroll={onScroll} tabIndex={0} aria-label={`${item.title} images`}>
            {item.images.length ? (
              item.images.map((im, i) => (
                <figure className="ib-slide" key={im.src}>
                  <img src={im.src} alt={im.alt} loading={i < 2 ? "eager" : "lazy"} decoding="async" />
                </figure>
              ))
            ) : (
              <figure className="ib-slide"><Tile item={item} big /></figure>
            )}
          </div>
          {n > 1 && (
            <>
              <button type="button" className="ib-arrow ib-prev" onClick={() => go(-1)} disabled={index === 0} aria-label="Previous image">&#8249;</button>
              <button type="button" className="ib-arrow ib-next" onClick={() => go(1)} disabled={index >= n - 1} aria-label="Next image">&#8250;</button>
              <span className="ib-counter" aria-live="polite">{index + 1} of {n}</span>
            </>
          )}
        </div>
        <div className="ib-info">
          <h2 id="ib-pop-title">{item.title}</h2>
          <dl className="ib-meta">
            {meta.map(([k, v]) => (<Fragment key={k}><dt>{k}</dt><dd>{v}</dd></Fragment>))}
            {item.collaborators.length > 0 && (
              <>
                <dt>With</dt>
                <dd>
                  {item.collaborators.map((c, i) => (
                    <span key={c.name}>
                      {i > 0 && ", "}
                      {c.url ? <a href={c.url}>{c.name}</a> : c.name}
                    </span>
                  ))}
                </dd>
              </>
            )}
          </dl>
          {item.description.map((p, i) => <p key={i}>{p}</p>)}
          {item.links.length > 0 && (
            <div className="ib-links">
              {item.links.map((l) => <a key={l.url} href={l.url}>{l.label} &rarr;</a>)}
            </div>
          )}
        </div>
      </div>
    </dialog>
  );
}

export default function ItemBrowser(props: Props) {
  const { items } = props;
  const [open, setOpen] = useState<string | null>(null);
  const lastFocus = useRef<HTMLElement | null>(null);

  useEffect(() => {
    const route = () => {
      const h = decodeURIComponent(location.hash.slice(1));
      setOpen(items.some((i) => i.slug === h) ? h : null);
    };
    route();
    addEventListener("hashchange", route);
    return () => removeEventListener("hashchange", route);
  }, [items]);

  const onOpen = (slug: string) => {
    lastFocus.current = document.activeElement as HTMLElement;
    location.hash = slug;
  };
  const onClose = () => {
    history.replaceState(null, "", location.pathname + location.search);
    setOpen(null);
    lastFocus.current?.focus();
  };
  const item = items.find((i) => i.slug === open);

  return (
    <>
      {props.mode === "shelves"
        ? props.shelves.map((def) => (
            <ShelfRow key={def.key} def={def} items={items.filter((i) => i.shelf === def.key)} onOpen={onOpen} />
          ))
        : <Grid items={items} onOpen={onOpen} />}
      {item && <Popup item={item} onClose={onClose} />}
    </>
  );
}
