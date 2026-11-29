import { RoleTabs } from '@/components/RoleTabs';

export default function TeacherLayout() {
  return (
    <RoleTabs
      role="teacher"
      tabs={[
        { name: 'index', title: 'Home', icon: 'home' },
        { name: 'classes', title: 'Classes', icon: 'classes' },
        { name: 'insights', title: 'Insights', icon: 'insights' },
        { name: 'me', title: 'Me', icon: 'me' },
      ]}
    />
  );
}
