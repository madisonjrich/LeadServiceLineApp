// Switch job / role, reset demo data, and the pretend-upload screen.
import { useState } from 'react';
import { useNav } from '../nav';
import { deleteFiles } from '../photoFiles';
import { useStore } from '../store';
import { C } from '../theme';
import { Btn, Chip, Row, Screen, T } from '../ui/parts';

export function Switch() {
  const { st, update, reset } = useStore();
  const nav = useNav();
  const [sure, setSure] = useState(false);
  const pick = (role: 'inspector' | 'contractor') => {
    update((d) => {
      d.role = role;
      d.person = role === 'inspector' ? 'Demo inspector' : 'Demo contractor';
    }, false);
    nav.reset({ name: role === 'inspector' ? 'home' : 'cHome' });
  };
  return (
    <Screen title="Switch job" right={<></>}>
      <T b size={18}>Job</T>
      <Chip label="Demo Village · Inspection contract 1" on onPress={() => {}} />
      <T b size={18}>Sign in as (demo only)</T>
      <Row>
        <Chip label="Inspector" on={st.role === 'inspector'} onPress={() => pick('inspector')} style={{ flex: 1 }} />
        <Chip label="Contractor" tone="orange" on={st.role === 'contractor'} onPress={() => pick('contractor')} style={{ flex: 1 }} />
      </Row>
      <T b size={18} style={{ marginTop: 20 }}>Start the demo over</T>
      <Btn
        kind={sure ? 'danger' : 'quiet'}
        label={sure ? 'Tap again to erase all demo work' : 'Reset demo data'}
        onPress={() => {
          if (!sure) return setSure(true);
          deleteFiles(st.photos.flatMap((p) => [p.originalUri, p.stampedUri?.split('#')[0]]));
          reset();
          nav.reset({ name: 'home' });
        }}
      />
    </Screen>
  );
}

export function Sync() {
  const { st, update } = useStore();
  return (
    <Screen title={st.unsent ? `${st.unsent} unsent` : 'All sent'}>
      <T size={18}>Everything is saved on this phone first. The real app uploads by itself when there is signal. This demo has no server.</T>
      <T size={16} color={C.soft}>{`${st.photos.length} photos on this phone.`}</T>
      <Btn kind="primary" disabled={!st.unsent} label="Pretend the upload finished" onPress={() => update((d) => { d.unsent = 0; }, false)} />
    </Screen>
  );
}
