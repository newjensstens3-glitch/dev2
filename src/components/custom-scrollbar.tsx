// Das Scrollen uebernimmt der Browser; die Komponente bleibt als
// schlanker Platzhalter erhalten, damit bestehende Importe weiter funktionieren.
export interface CustomScrollbarRef { scrollToTop: () => void; }

export default function CustomScrollbar() {
  return null;
}
