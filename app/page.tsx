// app/page.tsx
import { redirect } from 'next/navigation';

export default function Home() {
  // Redirect to the dashboard as the default landing page
  redirect('/dashboard');
  // The function never returns JSX because redirect throws internally
  return null;
}