import React, { useEffect, useRef } from 'react';
import {
  Animated,
  Easing,
  StyleSheet,
  useWindowDimensions,
  View,
} from 'react-native';
import { TOKEN } from '../theme';

const splashImage = require('../Images/logo.png');
const LOGO_RATIO = 467 / 1642; // height / width, from the source image
const SPLASH_MS = 4000;

export default function SplashScreen({ onDone }) {
  const { width } = useWindowDimensions();

  const masterFade = useRef(new Animated.Value(0)).current;
  const exitFade = useRef(new Animated.Value(1)).current;
  const bgScale = useRef(new Animated.Value(1.12)).current;
  const ring1Scale = useRef(new Animated.Value(0)).current;
  const ring1Opacity = useRef(new Animated.Value(0)).current;
  const ring2Scale = useRef(new Animated.Value(0)).current;
  const ring2Opacity = useRef(new Animated.Value(0)).current;
  const ring3Scale = useRef(new Animated.Value(0)).current;
  const ring3Opacity = useRef(new Animated.Value(0)).current;
  const cardY = useRef(new Animated.Value(60)).current;
  const cardScale = useRef(new Animated.Value(0.88)).current;
  const cardOpacity = useRef(new Animated.Value(0)).current;
  const logoScale = useRef(new Animated.Value(1.08)).current;
  const logoOpacity = useRef(new Animated.Value(0)).current;
  const shimmerX = useRef(new Animated.Value(-width)).current;
  const kickerY = useRef(new Animated.Value(18)).current;
  const kickerOpacity = useRef(new Animated.Value(0)).current;
  const titleY = useRef(new Animated.Value(22)).current;
  const titleOpacity = useRef(new Animated.Value(0)).current;
  const subtitleY = useRef(new Animated.Value(18)).current;
  const subtitleOpacity = useRef(new Animated.Value(0)).current;
  const progress = useRef(new Animated.Value(0)).current;
  const glowPulse = useRef(new Animated.Value(0)).current;
  const dividerW = useRef(new Animated.Value(0)).current;

  const imgW = Math.min(width - 40, 720);
  const imgH = imgW * LOGO_RATIO;

  useEffect(() => {
    Animated.timing(bgScale, { toValue: 1, duration: 1800, easing: Easing.out(Easing.cubic), useNativeDriver: true }).start();

    const ringDelay = (delay, scale, opacity) =>
      Animated.sequence([
        Animated.delay(delay),
        Animated.parallel([
          Animated.spring(scale, { toValue: 1, friction: 5, tension: 50, useNativeDriver: true }),
          Animated.timing(opacity, { toValue: 1, duration: 400, easing: Easing.out(Easing.cubic), useNativeDriver: true }),
        ]),
      ]);

    ringDelay(100, ring1Scale, ring1Opacity).start();
    ringDelay(220, ring2Scale, ring2Opacity).start();
    ringDelay(360, ring3Scale, ring3Opacity).start();

    Animated.sequence([
      Animated.delay(350),
      Animated.parallel([
        Animated.spring(cardY, { toValue: 0, friction: 8, tension: 65, useNativeDriver: true }),
        Animated.spring(cardScale, { toValue: 1, friction: 8, tension: 65, useNativeDriver: true }),
        Animated.timing(cardOpacity, { toValue: 1, duration: 400, easing: Easing.out(Easing.cubic), useNativeDriver: true }),
      ]),
    ]).start();

    Animated.sequence([
      Animated.delay(550),
      Animated.parallel([
        Animated.spring(logoScale, { toValue: 1, friction: 7, tension: 55, useNativeDriver: true }),
        Animated.timing(logoOpacity, { toValue: 1, duration: 500, useNativeDriver: true }),
      ]),
    ]).start();

    Animated.sequence([
      Animated.delay(900),
      Animated.loop(
        Animated.timing(shimmerX, { toValue: width * 2, duration: 1800, easing: Easing.inOut(Easing.cubic), useNativeDriver: true }),
        { iterations: 3 },
      ),
    ]).start();

    const textReveal = (delay, y, opacity) =>
      Animated.sequence([
        Animated.delay(delay),
        Animated.parallel([
          Animated.spring(y, { toValue: 0, friction: 9, tension: 70, useNativeDriver: true }),
          Animated.timing(opacity, { toValue: 1, duration: 450, useNativeDriver: true }),
        ]),
      ]);

    textReveal(700, kickerY, kickerOpacity).start();
    Animated.sequence([
      Animated.delay(820),
      Animated.timing(dividerW, { toValue: 1, duration: 500, easing: Easing.out(Easing.cubic), useNativeDriver: true }),
    ]).start();
    textReveal(900, titleY, titleOpacity).start();
    textReveal(1050, subtitleY, subtitleOpacity).start();

    Animated.timing(masterFade, { toValue: 1, duration: 350, easing: Easing.out(Easing.cubic), useNativeDriver: true }).start();

    Animated.sequence([
      Animated.delay(300),
      Animated.timing(progress, { toValue: 1, duration: SPLASH_MS - 500, easing: Easing.inOut(Easing.cubic), useNativeDriver: false }),
    ]).start();

    const pulse = Animated.loop(
      Animated.sequence([
        Animated.timing(glowPulse, { toValue: 1, duration: 1100, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
        Animated.timing(glowPulse, { toValue: 0, duration: 1100, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
      ]),
    );
    pulse.start();

    const exit = setTimeout(() => {
      pulse.stop();
      Animated.timing(exitFade, { toValue: 0, duration: 350, easing: Easing.in(Easing.cubic), useNativeDriver: true }).start(onDone);
    }, SPLASH_MS);

    return () => { clearTimeout(exit); pulse.stop(); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const progressWidth = progress.interpolate({ inputRange: [0, 1], outputRange: ['0%', '100%'] });
  const glowOpacity = glowPulse.interpolate({ inputRange: [0, 1], outputRange: [0.18, 0.45] });
  const glowScale = glowPulse.interpolate({ inputRange: [0, 1], outputRange: [0.90, 1.10] });
  const cardShadow = glowPulse.interpolate({ inputRange: [0, 1], outputRange: [0.22, 0.50] });

  return (
    <Animated.View style={[ss.root, { opacity: exitFade }]}>
      <Animated.View style={[ss.bgLayer, { transform: [{ scale: bgScale }] }]} />
      <Animated.View style={[ss.glow, { opacity: glowOpacity, transform: [{ scale: glowScale }] }]} />
      <Animated.View style={[ss.ring, ss.ring1, { opacity: ring1Opacity, transform: [{ scale: ring1Scale }] }]} />
      <Animated.View style={[ss.ring, ss.ring2, { opacity: ring2Opacity, transform: [{ scale: ring2Scale }] }]} />
      <Animated.View style={[ss.ring, ss.ring3, { opacity: ring3Opacity, transform: [{ scale: ring3Scale }] }]} />

      <Animated.View style={[ss.card, { opacity: cardOpacity, transform: [{ translateY: cardY }, { scale: cardScale }], shadowOpacity: cardShadow }]}>
        <View style={ss.cardAccentBar} />
        <Animated.View style={[ss.shimmer, { transform: [{ translateX: shimmerX }] }]} pointerEvents="none" />
        <Animated.Image
          source={splashImage}
          resizeMode="contain"
          style={[ss.logo, { width: imgW, height: imgH, opacity: logoOpacity, transform: [{ scale: logoScale }] }]}
        />
        <View style={ss.cardBottomTrim} />
      </Animated.View>

      <Animated.View style={[ss.footer, { opacity: masterFade }]}>
        <Animated.Text style={[ss.splashKicker, { opacity: kickerOpacity, transform: [{ translateY: kickerY }] }]}>
          लाटकर पंचांग · शतकोत्तर परंपरा
        </Animated.Text>
        <Animated.View style={[ss.divider, { transform: [{ scaleX: dividerW }] }]} />
        <Animated.Text style={[ss.splashTitle, { opacity: titleOpacity, transform: [{ translateY: titleY }] }]}>
          श्री लक्ष्मी वार्षिक पंचांग
        </Animated.Text>
        <Animated.Text style={[ss.splashSubtitle, { opacity: subtitleOpacity, transform: [{ translateY: subtitleY }] }]}>
          ज्योतिष · तिथी · संस्कार · मूहूर्त
        </Animated.Text>
        <View style={ss.track}>
          <Animated.View style={[ss.fill, { width: progressWidth }]} />
        </View>
      </Animated.View>
    </Animated.View>
  );
}

const ss = StyleSheet.create({
  root: {
    flex: 1, alignItems: 'center', justifyContent: 'center',
    overflow: 'hidden', backgroundColor: TOKEN.maroon,
    paddingHorizontal: 16, paddingVertical: 24,
  },
  bgLayer: { ...StyleSheet.absoluteFillObject, backgroundColor: TOKEN.purple },
  glow: { position: 'absolute', width: 340, height: 340, borderRadius: 170, backgroundColor: TOKEN.gold, opacity: 0.3 },
  ring: { position: 'absolute', borderRadius: 9999, borderWidth: 1.5 },
  ring1: { width: 220, height: 220, borderColor: 'rgba(246,200,91,0.55)' },
  ring2: { width: 310, height: 310, borderColor: 'rgba(246,200,91,0.30)' },
  ring3: { width: 400, height: 400, borderColor: 'rgba(246,200,91,0.14)' },
  card: {
    width: '100%', maxWidth: 780, backgroundColor: '#FFF8E8',
    borderRadius: 14, borderWidth: 2, borderColor: TOKEN.goldLight,
    overflow: 'hidden', shadowColor: '#000',
    shadowOffset: { width: 0, height: 22 }, shadowRadius: 32, elevation: 18,
  },
  cardAccentBar: { height: 6, backgroundColor: TOKEN.gold, width: '100%' },
  cardBottomTrim: { height: 4, backgroundColor: TOKEN.saffron, width: '100%' },
  shimmer: {
    position: 'absolute', top: 0, bottom: 0, width: 80,
    backgroundColor: 'rgba(255,255,255,0.18)',
    transform: [{ skewX: '-18deg' }],
  },
  logo: { alignSelf: 'center', marginVertical: 10 },
  footer: { alignItems: 'center', marginTop: 24, width: '100%', paddingHorizontal: 24 },
  splashKicker: { color: TOKEN.goldLight, fontSize: 13, fontWeight: '800', letterSpacing: 1.2, textAlign: 'center', textTransform: 'uppercase' },
  divider: { marginTop: 10, marginBottom: 10, height: 1.5, width: 180, backgroundColor: TOKEN.goldLight, opacity: 0.6 },
  splashTitle: { color: TOKEN.cream, fontSize: 26, fontWeight: '900', letterSpacing: 0.5, textAlign: 'center', marginBottom: 4 },
  splashSubtitle: { color: 'rgba(255,243,196,0.72)', fontSize: 13, fontWeight: '700', letterSpacing: 1.5, textAlign: 'center', textTransform: 'uppercase', marginBottom: 22 },
  track: { height: 5, width: '72%', maxWidth: 360, backgroundColor: 'rgba(255,255,255,0.18)', borderRadius: 8, overflow: 'hidden' },
  fill: { height: '100%', backgroundColor: TOKEN.gold, borderRadius: 8 },
});
