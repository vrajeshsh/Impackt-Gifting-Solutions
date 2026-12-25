import { supabaseServer } from '@/lib/supabaseClient';
import { redirect } from 'next/navigation';
import AdminPanelClient from './AdminPanelClient';

export default async function AdminPage() {
  const supabase = supabaseServer();
  
  // Get current user from session
  const { data: { user } } = await supabase.auth.getUser();
  
  if (!user) {
    redirect('/');
  }

  // Restrict admin access exclusively to vrajeshshah58@gmail.com
  if (user.email !== 'vrajeshshah58@gmail.com') {
    redirect('/');
  }

  // Check if user is admin
  const { data: profile } = await supabase
    .from('profiles')
    .select('id, role, full_name, email, phone_number, created_at')
    .eq('id', user.id)
    .single();

  if (!profile || profile.role !== 'admin') {
    redirect('/');
  }

  return <AdminPanelClient user={user} profile={profile} />;
}
