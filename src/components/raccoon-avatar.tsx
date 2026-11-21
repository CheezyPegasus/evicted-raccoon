import { useEffect, useRef } from 'react';
import { Animated, Easing, StyleSheet, View } from 'react-native';

export type RaccoonState =
  | 'idle'
  | 'moving'
  | 'working'
  | 'hiding'
  | 'innocent'
  | 'panicking'
  | 'evicted'
  | 'sleeping';

export function RaccoonAvatar({
  state = 'idle',
  scale = 1,
  facing = 1,
}: {
  state?: RaccoonState;
  scale?: number;
  facing?: number;
}) {
  const breath = useRef(new Animated.Value(0)).current;
  const paw = useRef(new Animated.Value(0)).current;
  const shake = useRef(new Animated.Value(0)).current;
  const ear = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    breath.setValue(0);
    paw.setValue(0);
    shake.setValue(0);
    ear.setValue(0);
    const breathing = Animated.loop(
      Animated.sequence([
        Animated.timing(breath, { toValue: 1, duration: 900, easing: Easing.sin, useNativeDriver: true }),
        Animated.timing(breath, { toValue: 0, duration: 900, easing: Easing.sin, useNativeDriver: true }),
      ])
    );
    const paws = Animated.loop(
      Animated.sequence([
        Animated.timing(paw, { toValue: 1, duration: 180, useNativeDriver: true }),
        Animated.timing(paw, { toValue: 0, duration: 180, useNativeDriver: true }),
      ])
    );
    const trembling = Animated.loop(
      Animated.sequence([
        Animated.timing(shake, { toValue: 2, duration: 55, useNativeDriver: true }),
        Animated.timing(shake, { toValue: -2, duration: 55, useNativeDriver: true }),
      ])
    );
    breathing.start();
    if (state === 'working' || state === 'moving') paws.start();
    if (state === 'panicking' || state === 'evicted') trembling.start();
    const twitch = Animated.loop(
      Animated.sequence([
        Animated.delay(1800),
        Animated.timing(ear, { toValue: 8, duration: 120, useNativeDriver: true }),
        Animated.timing(ear, { toValue: 0, duration: 160, useNativeDriver: true }),
      ])
    );
    twitch.start();
    return () => {
      breathing.stop();
      paws.stop();
      trembling.stop();
      twitch.stop();
    };
  }, [state, breath, paw, shake, ear]);

  const pawLeft = paw.interpolate({ inputRange: [0, 1], outputRange: [0, -8] });
  const pawRight = paw.interpolate({ inputRange: [0, 1], outputRange: [-4, 7] });
  const breatheScale = breath.interpolate({ inputRange: [0, 1], outputRange: [1, 1.025] });

  return (
    <Animated.View
      style={[
        styles.wrapper,
        {
          transform: [
            { scale },
            { scaleX: facing },
            { translateX: shake },
          ],
        },
      ]}>
      {state === 'panicking' || state === 'evicted' ? (
        <View style={styles.sweat}><View style={styles.sweatDrop} /></View>
      ) : null}
      {state === 'sleeping' ? (
        <View style={styles.croissant}><View style={styles.croissantLine} /></View>
      ) : null}
      <Animated.View style={[styles.earLeft, { transform: [{ rotate: ear.interpolate({ inputRange: [0, 8], outputRange: ['-18deg', '-8deg'] }) }] }]} />
      <Animated.View style={[styles.earRight, { transform: [{ rotate: ear.interpolate({ inputRange: [0, 8], outputRange: ['18deg', '8deg'] }) }] }]} />
      <Animated.View style={[styles.head, { transform: [{ scale: breatheScale }] }]}>
        <View style={[styles.mask, state === 'innocent' && styles.innocentMask]} />
        <View style={[styles.eyeLeft, state === 'panicking' && styles.panickedEye]} />
        <View style={[styles.eyeRight, state === 'panicking' && styles.panickedEye]} />
        <View style={[styles.nose, state === 'evicted' && styles.evictedNose]} />
        {state === 'innocent' ? <View style={styles.whistle} /> : null}
      </Animated.View>
      {state === 'hiding' ? (
        <View style={styles.bin}><View style={styles.binLid} /></View>
      ) : (
        <View style={styles.body}>
          <View style={styles.belly} />
        </View>
      )}
      <Animated.View style={[styles.pawLeft, { transform: [{ translateY: pawLeft }] }]} />
      <Animated.View style={[styles.pawRight, { transform: [{ translateY: pawRight }] }]} />
      {state !== 'hiding' ? (
        <View style={styles.tail}>
          <View style={[styles.tailStripe, styles.stripeOne]} />
          <View style={[styles.tailStripe, styles.stripeTwo]} />
          <View style={[styles.tailStripe, styles.stripeThree]} />
        </View>
      ) : null}
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  wrapper: { width: 92, height: 112, alignItems: 'center', justifyContent: 'flex-end' },
  head: { position: 'absolute', top: 8, width: 72, height: 62, borderRadius: 34, backgroundColor: '#aeb2a8', zIndex: 4, borderWidth: 2, borderColor: '#343a3a' },
  earLeft: { position: 'absolute', top: 0, left: 12, width: 24, height: 24, borderRadius: 12, backgroundColor: '#303637', zIndex: 3 },
  earRight: { position: 'absolute', top: 0, right: 12, width: 24, height: 24, borderRadius: 12, backgroundColor: '#303637', zIndex: 3 },
  mask: { position: 'absolute', top: 18, left: 7, width: 58, height: 28, borderRadius: 22, backgroundColor: '#343a3a' },
  innocentMask: { height: 20, top: 22, borderBottomRightRadius: 4, borderBottomLeftRadius: 4 },
  eyeLeft: { position: 'absolute', top: 27, left: 20, width: 8, height: 8, borderRadius: 4, backgroundColor: '#f7f1dc', zIndex: 2 },
  eyeRight: { position: 'absolute', top: 27, right: 20, width: 8, height: 8, borderRadius: 4, backgroundColor: '#f7f1dc', zIndex: 2 },
  panickedEye: { width: 11, height: 13, borderRadius: 7, backgroundColor: '#fff' },
  nose: { position: 'absolute', bottom: 10, left: 31, width: 12, height: 8, borderRadius: 6, backgroundColor: '#222' },
  evictedNose: { bottom: 7, transform: [{ scale: 1.35 }] },
  whistle: { position: 'absolute', bottom: 0, left: 27, width: 18, height: 8, borderRadius: 4, backgroundColor: '#eadfc1' },
  body: { position: 'absolute', bottom: 4, width: 58, height: 58, borderRadius: 28, backgroundColor: '#747d78', zIndex: 2, borderWidth: 2, borderColor: '#343a3a' },
  belly: { position: 'absolute', bottom: 6, left: 12, width: 34, height: 38, borderRadius: 18, backgroundColor: '#c8c2af' },
  pawLeft: { position: 'absolute', bottom: 5, left: 13, width: 18, height: 17, borderRadius: 9, backgroundColor: '#343a3a', zIndex: 5 },
  pawRight: { position: 'absolute', bottom: 5, right: 13, width: 18, height: 17, borderRadius: 9, backgroundColor: '#343a3a', zIndex: 5 },
  tail: { position: 'absolute', right: -18, bottom: 10, width: 58, height: 22, borderRadius: 14, backgroundColor: '#7d8580', transform: [{ rotate: '-24deg' }], zIndex: 1, overflow: 'hidden' },
  tailStripe: { position: 'absolute', top: -2, width: 8, height: 26, backgroundColor: '#343a3a' },
  stripeOne: { left: 10 }, stripeTwo: { left: 26 }, stripeThree: { left: 42 },
  bin: { position: 'absolute', bottom: 3, width: 78, height: 53, borderRadius: 8, backgroundColor: '#475d4e', zIndex: 5, borderWidth: 3, borderColor: '#26352d' },
  binLid: { position: 'absolute', top: -10, left: -5, width: 88, height: 14, borderRadius: 7, backgroundColor: '#596e60' },
  sweat: { position: 'absolute', right: -4, top: 22, zIndex: 8 },
  sweatDrop: { width: 10, height: 14, borderRadius: 7, backgroundColor: '#7fd4df', transform: [{ rotate: '35deg' }] },
  croissant: { position: 'absolute', bottom: 0, left: 10, width: 72, height: 28, borderRadius: 18, backgroundColor: '#d79a43', zIndex: 7, transform: [{ rotate: '-8deg' }] },
  croissantLine: { position: 'absolute', left: 29, top: 3, width: 6, height: 22, borderRadius: 4, backgroundColor: '#9f682d' },
});
