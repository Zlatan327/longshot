export default function NotBuilt({ name }: { name: string }) {
  return (
    <main id="main-content" className="not-built-main">
      <p className="eyebrow">LONGSHOT</p>
      <h1>{name} is not built yet</h1>
      <p className="intro-copy">This route is reserved for a later pass. The current review build includes Home, Check and Method.</p>
      <a className="text-link" href="/">Return to Home</a>
    </main>
  );
}
