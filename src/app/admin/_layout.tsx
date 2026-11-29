import { RoleTabs } from '@/components/RoleTabs';

export default function AdminLayout() {
  return (
    <RoleTabs
      role="admin"
      tabs={[
        { name: 'index', title: 'Overview', icon: 'insights' },
        { name: 'settings', title: 'AI safety', icon: 'shield' },
      ]}
    />
  );
}
