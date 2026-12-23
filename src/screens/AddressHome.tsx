// Address home: who/where, then six step tiles in the suggested order.
// Any tile can be tapped in any order; nothing pops up while working.
import { View } from 'react-native';
import { useNav } from '../nav';
import { addressStatus, addressText, photosAt, restorationOf, stepTiles } from '../rules';
import { useStore } from '../store';
import { C } from '../theme';
import { Btn, Row, Screen, T } from '../ui/parts';
import { StatusTag } from '../ui/StatusTag';
import { StepTile } from '../ui/StepTile';

const NEXT_LINE: Record<string, string> = {
  context: 'Next: context photo, street to house front.',
  public: 'Next: open the curb box, public side.',
  private: 'Next: open the curb box, private side.',
  meter: 'Next: meter, if you can get in.',
  main: 'Next: main, if exposed.',
  submit: 'Next: review and submit.',
};

export function AddressHome({ id }: { id: string }) {
  const { st, update } = useStore();
  const { go } = useNav();
  const a = st.addresses.find((x) => x.id === id);
  if (!a) return null;
  const status = addressStatus(st, a);
  const closed = status === 'Done' || status === 'Closed with exception';
  const tiles = stepTiles(st, id);
  const next = tiles.find((t) => t.state === 'next') ?? tiles[5];
  const consent = st.customers.some((c) => c.addressId === id && c.action === 'Consent signed');
  const nPhotos = photosAt(st, id).length;

  return (
    <Screen
      title={addressText(a)}
      phase="inspection"
      step={closed ? 'Closed' : `Step ${next.n} of 6`}
      footer={
        <Row>
          <Btn label={`Photos (${nPhotos})`} icon="cam" onPress={() => go({ name: 'photos', id })} style={{ flex: 1 }} />
          <Btn label="Customer" icon="users" onPress={() => go({ name: 'customers', id })} style={{ flex: 1 }} />
        </Row>
      }
    >
      <View style={{ gap: 4, marginTop: -8 }}>
        <T size={16} color={C.soft}>{`${a.serviceId} · ${consent ? 'Consent on file' : 'No consent on file'}`}</T>
        <T size={16} color={C.soft}>{`Records say: ${a.recordMaterial}`}</T>
        {restorationOf(st, id).length ? <T b size={16} color={C.amber}>{`Restoration needed: ${restorationOf(st, id).join(', ')}`}</T> : null}
      </View>
      {closed ? (
        <View style={{ gap: 10 }}>
          <StatusTag s={status} />
          {st.inspections[id]?.exception ? <T size={17}>{`Reason: ${st.inspections[id]?.exception?.reason}`}</T> : null}
          <Btn
            label="Reopen"
            onPress={() =>
              update((d) => {
                const ins = d.inspections[id];
                if (ins) {
                  delete ins.submittedAt;
                  delete ins.exception;
                }
              })
            }
          />
        </View>
      ) : (
        <T b size={18}>{a.needsReturn ? `Needs return: ${a.needsReturn}.` : NEXT_LINE[next.spot]}</T>
      )}
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 10, justifyContent: 'space-between' }}>
        {tiles.map((t) => (
          <StepTile
            key={t.n}
            {...t}
            onPress={() =>
              t.spot === 'submit'
                ? go({ name: 'submit', id })
                : t.spot === 'context'
                  ? go({ name: 'camera', id, spot: 'context' })
                  : go({ name: 'point', id, spot: t.spot })
            }
          />
        ))}
      </View>
    </Screen>
  );
}
