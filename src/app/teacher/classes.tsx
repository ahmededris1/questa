import { router } from 'expo-router';
import { View } from 'react-native';

import { Button } from '@/components/Button';
import { Icon } from '@/components/Icon';
import { QText } from '@/components/QText';
import { Card, Empty, IconCircle, Pill, Row, SkyScreen } from '@/components/ui';
import { useMe } from '@/lib/store';
import { images } from '@/theme/images';
import { colors } from '@/theme/tokens';

export default function Classes() {
  const { classes, quests } = useMe();
  return (
    <SkyScreen>
      <Row style={{ justifyContent: 'space-between' }}>
        <QText variant="display">Classes</QText>
        {classes.length ? <Button label="New class" small icon="plus" onPress={() => router.push('/class/new')} /> : null}
      </Row>
      {classes.length === 0 ? (
        <Empty title="No classes yet" text="Each class gets its own join code. Students type it once and see every quest you post." image={images.squad}>
          <Button label="Create a class" icon="plus" onPress={() => router.push('/class/new')} />
        </Empty>
      ) : null}
      {classes.map((c) => {
        const n = quests.filter((q) => q.classId === c.id).length;
        return (
          <Card key={c.id} onPress={() => router.push(`/class/${c.id}`)}>
            <Row>
              <IconCircle name="classes" color={c.color} />
              <View style={{ flex: 1, gap: 2 }}>
                <QText variant="h3">
                  {c.name} · {c.subject}
                </QText>
                <QText variant="caption">
                  {c.studentIds.length} {c.studentIds.length === 1 ? 'student' : 'students'} · {n} {n === 1 ? 'quest' : 'quests'}
                </QText>
                <Pill label={`Code ${c.joinCode}`} bg={colors.sky50} fg={colors.primary} />
              </View>
              <Icon name="chevron" size={16} color={colors.ink300} />
            </Row>
          </Card>
        );
      })}
    </SkyScreen>
  );
}
