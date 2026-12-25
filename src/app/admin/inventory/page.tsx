import { redirect } from 'next/navigation';
import { supabaseServer } from '@/lib/supabaseServer';
import { ADMIN_EMAIL } from '@/lib/admin';
import InventoryAdminClient from './InventoryAdminClient';

export const dynamic = 'force-dynamic';

export default async function AdminInventoryPage() {
  const supabase = await supabaseServer();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) redirect('/');
  if (user.email !== ADMIN_EMAIL) redirect('/');

  const { data: profile } = await supabase
    .from('profiles')
    .select('id, role, full_name, email, phone_number, created_at')
    .eq('id', user.id)
    .single();

  if (!profile || profile.role !== 'admin') redirect('/');

  return <InventoryAdminClient user={user} profile={profile} />;
}