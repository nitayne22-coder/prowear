import type { Metadata } from 'next';

export const metadata: Metadata = { title: 'ניהול ProWear' };

// This is a pass-through layout. Auth is enforced by middleware.ts
// AdminShell is rendered by each non-login admin page via the client component.
export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
