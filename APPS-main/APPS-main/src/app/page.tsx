import { redirect } from 'next/navigation';

export default async function HomePage() {
  // For this simple app, we'll just redirect to the dashboard.
  // The dashboard itself will handle authentication checks.
  redirect('/dashboard');
}
