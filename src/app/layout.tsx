import type { Metadata } from 'next';
import '../styles/globals.css';

export const metadata: Metadata = {
  title: 'Traktivo Admin',
  description: 'Interface de gestion Traktivo',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="fr">
      <body>
        <header style={{ backgroundColor: 'var(--primary-green)', color: 'var(--bg-white)', padding: '1rem 2rem' }}>
          <h1 style={{ fontSize: '1.5rem', fontWeight: 'bold' }}>TRAKTIVO ADMIN</h1>
        </header>
        <main style={{ padding: '2rem' }}>
          {children}
        </main>
      </body>
    </html>
  );
}