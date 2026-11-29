import { RoleTabs } from '@/components/RoleTabs';

export default function StudentLayout() {
  return (
    <RoleTabs
      role="student"
      tabs={[
        { name: 'index', title: 'Home', icon: 'home' },
        { name: 'quests', title: 'Quests', icon: 'map' },
        { name: 'squad', title: 'Squad', icon: 'squad' },
        { name: 'me', title: 'Me', icon: 'me' },
      ]}
    />
  );
}
