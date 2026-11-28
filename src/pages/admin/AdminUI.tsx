import type { ReactNode } from "react";
import { FiAlertCircle, FiCheckCircle, FiFilm, FiInbox } from "react-icons/fi";
import Artwork from "../../components/Artwork/Artwork";
import styles from "./AdminUI.module.css";

export function PageHeading({ title, description, action }: {
  title: string;
  description?: ReactNode;
  action?: ReactNode;
}) {
  return (
    <header className={styles.heading}>
      <div><h1>{title}</h1>{description && <p>{description}</p>}</div>
      {action}
    </header>
  );
}

export function Notice({ children, error = false, success = false }: { children: ReactNode; error?: boolean; success?: boolean }) {
  const Icon = error ? FiAlertCircle : success ? FiCheckCircle : FiInbox;
  return (
    <div className={styles.notice} data-error={error} data-success={success} role={error ? "alert" : success ? "status" : undefined}>
      <Icon aria-hidden="true" />{children}
    </div>
  );
}

export function Bone({ width = "100%", height = "1em" }: { width?: string; height?: string }) {
  return <span className={styles.bone} style={{ width, height }} aria-hidden="true" />;
}

export function FilmImage({ src, wide = false }: { src?: string; wide?: boolean }) {
  const className = wide ? styles.banner : styles.poster;
  return src
    ? <Artwork key={src} src={src} className={className} />
    : <div className={className} aria-hidden="true"><FiFilm /></div>;
}

type Column = { label: string; width?: string; kind?: "poster" | "actions" | "progress" };

export function AdminTable({ label, columns, children, loading = false, error, empty, minWidth, compact = false }: {
  label: string;
  columns: Column[];
  children: ReactNode;
  loading?: boolean;
  error?: string;
  empty?: string;
  minWidth: number;
  compact?: boolean;
}) {
  return (
    <div className={styles.tablePanel}>
      {loading && <span className={styles.srOnly} role="status">Cargando {label.toLowerCase()}…</span>}
      <div className={styles.tableScroll} role="region" aria-label={label} tabIndex={0} aria-busy={loading}>
        <table className={styles.table} data-compact={compact} style={{ minWidth }}>
          <colgroup>{columns.map((column) => <col key={column.label} style={{ width: column.width }} />)}</colgroup>
          <thead><tr>{columns.map((column) => <th scope="col" key={column.label}>{column.label}</th>)}</tr></thead>
          <tbody>
            {loading ? Array.from({ length: 4 }, (_, index) => (
              <tr key={index} aria-hidden="true">
                {columns.map(({ label, kind }) => (
                  <td key={label}>
                    {kind === "poster" ? (
                      <div className={styles.identity}><Bone width="32px" height="46px" /><Bone width="65%" /></div>
                    ) : kind === "actions" ? (
                      <div className={styles.actions}><Bone width="61px" height="44px" /><Bone width="78px" height="44px" /><Bone width="76px" height="44px" /></div>
                    ) : (
                      <Bone width={kind === "progress" ? "100%" : "72%"} height={kind === "progress" ? "8px" : "1em"} />
                    )}
                  </td>
                ))}
              </tr>
            )) : !error && !empty && children}
          </tbody>
        </table>
      </div>
      {!loading && (error || empty) && <Notice error={Boolean(error)}>{error || empty}</Notice>}
    </div>
  );
}

export function FormSkeleton({ fields }: { fields: string[] }) {
  return (
    <div className={styles.formGrid} aria-hidden="true">
      {fields.map((label) => <div className={styles.field} key={label}>{label}<Bone height="44px" /></div>)}
      <div className={styles.formFooter}><Bone width="126px" height="44px" /></div>
    </div>
  );
}
