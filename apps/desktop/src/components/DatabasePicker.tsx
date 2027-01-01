import { useEffect, useId, useRef, useState } from "react";
import { type SavedConnection, type SchemaMeta, toCommandError } from "../api";
import { t } from "../i18n";
import { Icon } from "../ui/Icon";

interface Props {
  connection: SavedConnection;
  /** Where the tab's session is, when known. */
  database: string | null;
  disabled: boolean;
  /** The server's databases; `null` when the connection was not opened. */
  read: () => Promise<SchemaMeta[] | null>;
  /** Moves the session; `false` when the connection was not opened. */
  onPick: (database: string) => Promise<boolean>;
}

/** The toolbar's connection chip on MySQL: shows the database of the tab's session and opens
 *  a searchable list to move to another one. */
export function DatabasePicker({ connection, database, disabled, read, onPick }: Props) {
  const [open, setOpen] = useState(false);
  const [databases, setDatabases] = useState<SchemaMeta[] | null>(null);
  const [filter, setFilter] = useState("");
  const [at, setAt] = useState(0);
  const typed = useRef(false);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const root = useRef<HTMLSpanElement>(null);
  const chip = useRef<HTMLButtonElement>(null);
  const list = useRef<HTMLDivElement>(null);
  const id = useId();
  const needle = filter.trim().toLowerCase();
  const shown = (databases ?? []).filter((d) => d.name.toLowerCase().includes(needle));

  useEffect(() => {
    // While the session moves the list stays, to say if the server refuses.
    if (!open || busy) return;
    const outside = (e: PointerEvent) => !root.current?.contains(e.target as Node) && setOpen(false);
    window.addEventListener("pointerdown", outside, true);
    return () => window.removeEventListener("pointerdown", outside, true);
  }, [open, busy]);
  // In a block: recent web views return a promise, which React would take for a cleanup.
  useEffect(() => {
    list.current?.querySelector(".at")?.scrollIntoView({ block: "nearest" });
  }, [at, databases]);

  async function show() {
    setOpen(true);
    setDatabases(null);
    setFilter("");
    typed.current = false;
    setError(null);
    try {
      const all = await read();
      if (!all) return setOpen(false);
      setDatabases(all);
      if (!typed.current) setAt(Math.max(0, all.findIndex((d) => d.current)));
    } catch (e) {
      setError(toCommandError(e).message);
    }
  }

  function close() {
    setOpen(false);
    chip.current?.focus();
  }

  async function pick(name: string) {
    // `disabled`: an automatic refresh began with the list open.
    if (busy || disabled) return;
    setBusy(true);
    setError(null);
    try {
      if (await onPick(name)) close();
    } catch (e) {
      // The session stays where it was: the list keeps its mark and says why.
      setError(toCommandError(e).message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <span className="db-picker" ref={root}>
      <button
        ref={chip}
        type="button"
        className={`conn-chip${connection.connection_type ? ` ${connection.connection_type}` : ""}`}
        title={t("Change the database of this tab")}
        aria-haspopup="listbox"
        aria-expanded={open}
        disabled={disabled}
        onClick={() => (open ? setOpen(false) : void show())}
      >
        <span className="conn-chip-dot" />
        {connection.name} · {database ?? t("Select database")}
        <Icon name="chevron-down" size={12} />
      </button>
      {open && (
        <div
          className="db-picker-pop"
          onKeyDown={(e) => {
            if (e.key === "Escape") {
              e.stopPropagation();
              if (!busy) close();
            } else if (e.key === "ArrowDown" || e.key === "ArrowUp") {
              e.preventDefault();
              if (shown.length) setAt((n) => (n + (e.key === "ArrowDown" ? 1 : shown.length - 1)) % shown.length);
            } else if (e.key === "Enter") {
              e.preventDefault();
              const chosen = shown[at];
              if (chosen) void pick(chosen.name);
            }
          }}
        >
          <input
            autoFocus
            type="search"
            role="combobox"
            aria-expanded
            aria-controls={`${id}-list`}
            aria-activedescendant={shown[at] ? `${id}-${at}` : undefined}
            value={filter}
            placeholder={t("Filter databases…")}
            aria-label={t("Filter databases…")}
            onChange={(e) => {
              setFilter(e.target.value);
              typed.current = true;
              setAt(0);
            }}
          />
          {error && (
            <span className="error-text small" role="alert">
              {error}
            </span>
          )}
          <div className="db-picker-list" id={`${id}-list`} role="listbox" ref={list}>
            {shown.map((d, i) => (
              <div
                key={d.name}
                id={`${id}-${i}`}
                role="option"
                aria-selected={d.current}
                className={`db-picker-item${i === at ? " at" : ""}`}
                onPointerMove={() => setAt(i)}
                onClick={() => void pick(d.name)}
              >
                {d.name}
                {d.current && <Icon name="commit" size={14} />}
              </div>
            ))}
          </div>
          {!databases && !error && <span className="muted small">{t("Loading…")}</span>}
          {databases && shown.length === 0 && <span className="muted small">{t("No database matches.")}</span>}
        </div>
      )}
    </span>
  );
}
