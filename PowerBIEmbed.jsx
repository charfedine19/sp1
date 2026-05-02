/**
 * PowerBIEmbed — embeds a Power BI report via iframe.
 *
 * In production you should:
 *   1. Get an embed token from the backend POST /api/powerbi/token
 *   2. Use the official `powerbi-client-react` library
 *
 * For development / preview we accept a public publish-to-web URL.
 */

export default function PowerBIEmbed({
  embedUrl,
  reportId,
  height = "100%",
  title = "Power BI Report",
}) {
  // Fallback placeholder URL when no real Power BI report is configured yet
  const placeholderSrc =
    "data:text/html;charset=utf-8," +
    encodeURIComponent(`
      <html><body style="margin:0;font-family:DM Sans,sans-serif;background:#13161f;color:#9aa3bf;display:flex;align-items:center;justify-content:center;height:100vh;flex-direction:column;gap:12px;">
        <div style="font-size:48px;">📊</div>
        <div style="font-size:15px;font-weight:600;color:#fff;">Power BI Report Preview</div>
        <div style="font-size:12px;color:#6b7394;text-align:center;max-width:320px;line-height:1.6;">
          Configure <code style="background:#1a1f2e;padding:2px 6px;border-radius:4px;color:#F2C94C;">embedUrl</code>
          via the <code style="background:#1a1f2e;padding:2px 6px;border-radius:4px;color:#F2C94C;">/api/powerbi/token</code> endpoint
          to display the report here.<br/><br/>
          Report ID: <strong style="color:#fff;">${reportId || "(not set)"}</strong>
        </div>
      </body></html>
    `);

  return (
    <iframe
      id="pbi-iframe"
      title={title}
      src={embedUrl || placeholderSrc}
      style={{
        width: "100%",
        height,
        border: "none",
        background: "#13161f",
        display: "block",
      }}
      allow="fullscreen"
    />
  );
}
