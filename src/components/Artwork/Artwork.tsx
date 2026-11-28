import { useState } from "react";
import presentation from "../MoviePresentation/MoviePresentation.module.css";
import styles from "./Artwork.module.css";

export default function Artwork({ src, className, imageClassName, loading = "lazy" }: {
  src: string;
  className: string;
  imageClassName?: string;
  loading?: "eager" | "lazy";
}) {
  const [status, setStatus] = useState<"loading" | "ready" | "error">("loading");

  return (
    <div className={`${styles.media} ${className}`} aria-busy={status === "loading"}>
      {status === "loading" && <span className={`${presentation.skeleton} ${styles.placeholder}`} aria-hidden="true" />}
      {status === "error" && <p className={styles.message}>Imagen no disponible</p>}
      <img src={src} alt="" loading={loading} decoding="async" className={imageClassName}
        data-ready={status === "ready"}
        onLoad={() => setStatus("ready")}
        onError={() => setStatus("error")} />
    </div>
  );
}
