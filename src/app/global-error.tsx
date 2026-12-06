"use client";

/**
 * Última red de seguridad: solo se muestra si falla el layout raíz.
 * Usa estilos en línea porque la hoja de estilos podría no haber cargado.
 */
export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <html lang="es">
      <body
        style={{
          margin: 0,
          minHeight: "100vh",
          display: "grid",
          placeItems: "center",
          background: "#160D25",
          color: "#E9D5FF",
          fontFamily: "system-ui, -apple-system, Segoe UI, sans-serif",
          padding: "24px",
        }}
      >
        <main style={{ maxWidth: "32rem", textAlign: "center" }}>
          <p
            style={{
              fontSize: "11px",
              letterSpacing: "0.28em",
              textTransform: "uppercase",
              color: "#C8A2E8",
              margin: 0,
            }}
          >
            Algo se apagó
          </p>
          <h1 style={{ fontSize: "28px", lineHeight: 1.2, margin: "12px 0 0" }}>
            El calendario no pudo cargarse
          </h1>
          <p style={{ fontSize: "14px", lineHeight: 1.6, color: "rgba(233,213,255,.7)" }}>
            Intenta recargar la página. Si el problema continúa, revisa la configuración de
            Supabase.
          </p>
          {error.digest && (
            <p style={{ fontSize: "10px", color: "rgba(233,213,255,.4)", fontFamily: "monospace" }}>
              ref: {error.digest}
            </p>
          )}
          <button
            type="button"
            onClick={reset}
            style={{
              marginTop: "20px",
              cursor: "pointer",
              border: "1px solid rgba(200,162,232,.4)",
              borderRadius: "999px",
              background: "rgba(123,44,191,.35)",
              color: "#fff",
              padding: "10px 22px",
              fontSize: "14px",
            }}
          >
            Intentar de nuevo
          </button>
        </main>
      </body>
    </html>
  );
}
