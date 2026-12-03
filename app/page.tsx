import { getBooks } from '@/app/actions';
import { DashboardShell } from '@/components/layout/DashboardShell';

export const dynamic = 'force-dynamic';

export default async function HomePage() {
  const books = await getBooks();

  return <DashboardShell initialBooks={books} />;
}

