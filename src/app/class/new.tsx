import { router } from 'expo-router';
import { useState } from 'react';

import { Button } from '@/components/Button';
import { QText } from '@/components/QText';
import { Chip, ErrorText, Field, Header, Row, SkyScreen } from '@/components/ui';
import { useApp } from '@/lib/store';

const SUBJECTS = ['Science', 'Math', 'Reading', 'English', 'Arabic', 'Other'];

export default function NewClass() {
  const { createClass } = useApp();
  const [name, setName] = useState('');
  const [subject, setSubject] = useState('Science');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const submit = async () => {
    setBusy(true);
    setError(null);
    try {
      const id = await createClass(name, subject);
      router.replace(`/class/${id}`);
    } catch (e) {
      setError((e as Error).message);
      setBusy(false);
    }
  };

  return (
    <SkyScreen>
      <Header title="New class" />
      <Field label="Class name" placeholder="6A, Grade 4 Science, Saturday club…" value={name} onChangeText={setName} autoFocus />
      <QText variant="bodyStrong" style={{ fontSize: 14 }}>
        Subject
      </QText>
      <Row gap={8} style={{ flexWrap: 'wrap' }}>
        {SUBJECTS.map((s) => (
          <Chip key={s} label={s} selected={s === subject} onPress={() => setSubject(s)} />
        ))}
      </Row>
      <ErrorText text={error} />
      <Button label={busy ? 'Creating…' : 'Create class'} disabled={busy || !name.trim()} onPress={submit} />
    </SkyScreen>
  );
}
