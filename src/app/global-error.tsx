"use client";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <html lang="ar" dir="rtl">
      <body
        style={{
          margin: 0,
          minHeight: "100dvh",
          display: "grid",
          placeItems: "center",
          backgroundColor: "#f5f5f7",
          color: "#1d1d1f",
          fontFamily:
            "'IBM Plex Sans Arabic', Inter, system-ui, -apple-system, 'Segoe UI', sans-serif",
          padding: "1.5rem",
        }}
      >
        <main
          style={{
            maxWidth: "32rem",
            textAlign: "center",
            backgroundColor: "#ffffff",
            border: "1px solid #e5e5ea",
            borderRadius: "24px",
            padding: "2.5rem",
            boxShadow: "0 24px 48px -24px rgba(0, 0, 0, 0.18)",
          }}
        >
          <p
            style={{
              margin: 0,
              fontSize: "0.65rem",
              letterSpacing: "0.3em",
              textTransform: "uppercase",
              color: "#0066cc",
              fontWeight: 700,
            }}
          >
            Smarty
          </p>
          <h1
            style={{
              margin: "0.75rem 0 0",
              fontSize: "1.6rem",
              fontWeight: 600,
              color: "#1d1d1f",
            }}
          >
            حصلت مشكلة غير متوقعة
          </h1>
          <p
            style={{
              marginTop: "0.75rem",
              fontSize: "0.9rem",
              lineHeight: 1.7,
              color: "#6e6e73",
            }}
          >
            جرّب تحديث الصفحة، ولو المشكلة استمرت تواصل معنا على واتساب.
            <br />
            <span dir="ltr">Something went wrong — please try again.</span>
          </p>
          <button
            type="button"
            onClick={reset}
            style={{
              marginTop: "1.5rem",
              border: 0,
              borderRadius: "999px",
              backgroundColor: "#0071e3",
              color: "#ffffff",
              padding: "0.75rem 1.75rem",
              fontSize: "0.9rem",
              fontWeight: 600,
              cursor: "pointer",
            }}
          >
            حاول مرة تانية / Try again
          </button>
          {error.digest && (
            <p
              style={{
                marginTop: "1rem",
                fontSize: "0.7rem",
                color: "#86868b",
              }}
              dir="ltr"
            >
              Ref: {error.digest}
            </p>
          )}
        </main>
      </body>
    </html>
  );
}
