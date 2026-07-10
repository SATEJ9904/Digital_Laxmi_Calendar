import React, { useEffect, useRef } from 'react';
import {
  Animated,
  Easing,
  Pressable,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { TOKEN } from '../theme';

const menuItems = [
  { title: 'कॅलेंडर', active: true, detail: 'वार्षिक दर्शन', icon: '📅' },
  { title: 'पंचांग', active: false, detail: 'लवकरच', icon: '🌙' },
  { title: 'कुंडली', active: false, detail: 'लवकरच', icon: '⭐' },
  { title: 'मूहूर्त (१६ संस्कार)', active: false, detail: 'लवकरच', icon: '🕉️' },
  { title: 'दिन विशेष', active: false, detail: 'लवकरच', icon: '✨' },
  { title: 'शास्त्रोक्त माहिती', active: false, detail: 'लवकरच', icon: '📖' },
];

export default function OptionScreen({ onOpenSubscription }) {
  return (
    <SafeAreaView style={cs.safe}>
      <View style={cs.shell}>
        <View style={cs.overlay} />

        <View style={cs.header}>
          <View style={cs.backSlot} />
          <View style={cs.headerCenter}>
            <Text style={cs.headerEyebrow}>लाटकर पंचांग परंपरा</Text>
            <Text style={cs.headerTitle}>श्री लक्ष्मी</Text>
            <View style={cs.headerUnderline} />
          </View>
          <View style={cs.backSlot} />
        </View>

        <HomeMenu />

        <SubscriptionFab onPress={onOpenSubscription} />
      </View>
    </SafeAreaView>
  );
}

function SubscriptionFab({ onPress }) {
  const pulse = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const loop = Animated.loop(
      Animated.sequence([
        Animated.delay(1200),
        Animated.timing(pulse, { toValue: 1, duration: 700, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
        Animated.timing(pulse, { toValue: 0, duration: 700, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
      ]),
    );
    loop.start();
    return () => loop.stop();
  }, [pulse]);

  const scale = pulse.interpolate({ inputRange: [0, 1], outputRange: [1, 1.06] });

  return (
    <Animated.View style={[fab.wrap, { transform: [{ scale }] }]}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="सबस्क्रिप्शन पहा, वार्षिक ₹9 मध्ये"
        onPress={onPress}
        style={({ pressed }) => [fab.btn, pressed && fab.pressed]}>
        <Text style={fab.icon}>✦</Text>
        <View>
          <Text style={fab.label}>सबस्क्रिप्शन</Text>
          <Text style={fab.price}>फक्त ₹9/वर्ष</Text>
        </View>
      </Pressable>
    </Animated.View>
  );
}

function HomeMenu() {
  return (
    <ScrollView contentContainerStyle={hm.content} showsVerticalScrollIndicator={false}>
      <View style={hm.hero}>
        <View style={hm.heroStripe} />
        <View style={hm.heroBody}>
          <Text style={hm.heroKicker}>वार्षिक पंचांग अनुभव</Text>
          <Text style={hm.heroTitle}>एकाच ठिकाणी कॅलेंडर, तिथी आणि संस्कार माहिती</Text>
          <View style={hm.heroDivider} />
          <Text style={hm.heroCopy}>
            सध्या कॅलेंडर विभाग उपलब्ध आहे. उर्वरित विभाग पुढील आवृत्त्यांमध्ये सुरू होतील.
          </Text>
        </View>
      </View>

      <View style={hm.sectionRow}>
        <View style={hm.sectionLine} />
        <Text style={hm.sectionLabel}>मुख्य विभाग</Text>
        <View style={hm.sectionLine} />
      </View>

      <View style={hm.grid}>
        {menuItems.map((item, idx) => (
          <MenuCard key={item.title} item={item} index={idx} />
        ))}
      </View>
    </ScrollView>
  );
}

function MenuCard({ item, index }) {
  const enterAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.sequence([
      Animated.delay(index * 80 + 100),
      Animated.spring(enterAnim, { toValue: 1, friction: 8, tension: 60, useNativeDriver: true }),
    ]).start();
  }, [enterAnim, index]);

  const translateY = enterAnim.interpolate({ inputRange: [0, 1], outputRange: [24, 0] });
  const opacity = enterAnim.interpolate({ inputRange: [0, 1], outputRange: [0, 1] });

  return (
    <Animated.View style={{ opacity, transform: [{ translateY }] }}>
      <View style={[mc.card, item.active ? mc.cardActive : mc.cardInactive]}>
        <View style={[mc.accent, item.active ? mc.accentActive : mc.accentInactive]} />
        <View style={[mc.iconBadge, item.active ? mc.iconBadgeActive : mc.iconBadgeInactive]}>
          <Text style={mc.iconText}>{item.icon}</Text>
        </View>
        <View style={mc.textBlock}>
          <Text style={[mc.title, !item.active && mc.titleInactive]}>{item.title}</Text>
          <Text style={[mc.detail, !item.active && mc.detailInactive]}>{item.detail}</Text>
        </View>
        {item.active && (
          <View style={mc.arrow}>
            <Text style={mc.arrowText}>›</Text>
          </View>
        )}
      </View>
    </Animated.View>
  );
}

const cs = StyleSheet.create({
  safe: { flex: 1, backgroundColor: TOKEN.maroon },
  shell: { flex: 1, backgroundColor: TOKEN.maroon },
  overlay: { ...StyleSheet.absoluteFillObject, backgroundColor: 'rgba(42,18,6,0.84)' },
  header: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 16, paddingTop: 38, paddingBottom: 14 },
  backSlot: { width: 44, height: 44 },
  headerCenter: { flex: 1, alignItems: 'center', paddingHorizontal: 10 },
  headerEyebrow: { color: TOKEN.goldLight, fontSize: 11, fontWeight: '800', letterSpacing: 2, textTransform: 'uppercase' },
  headerTitle: { color: TOKEN.cream, fontSize: 26, fontWeight: '900', textAlign: 'center', marginTop: 3 },
  headerUnderline: { marginTop: 6, height: 2, width: 48, backgroundColor: TOKEN.gold, borderRadius: 4 },
});

const fab = StyleSheet.create({
  wrap: { position: 'absolute', left: 18, bottom: 22 },
  btn: {
    flexDirection: 'row', alignItems: 'center', gap: 10,
    backgroundColor: TOKEN.gold, borderRadius: 16,
    paddingVertical: 10, paddingHorizontal: 16,
    borderWidth: 1.5, borderColor: TOKEN.goldLight,
    shadowColor: '#000', shadowOffset: { width: 0, height: 6 }, shadowOpacity: 0.30, shadowRadius: 12, elevation: 10,
  },
  pressed: { opacity: 0.85, transform: [{ scale: 0.97 }] },
  icon: { fontSize: 18, color: TOKEN.onGold },
  label: { color: TOKEN.onGold, fontSize: 13, fontWeight: '900', letterSpacing: 0.2 },
  price: { color: TOKEN.maroonMid, fontSize: 11, fontWeight: '800', marginTop: 1 },
});

const hm = StyleSheet.create({
  content: { paddingHorizontal: 16, paddingBottom: 32, paddingTop: 4 },
  hero: { flexDirection: 'row', backgroundColor: 'rgba(255,249,235,0.95)', borderRadius: 12, borderWidth: 1.5, borderColor: TOKEN.goldLight, overflow: 'hidden', marginBottom: 20, shadowColor: '#000', shadowOffset: { width: 0, height: 8 }, shadowOpacity: 0.16, shadowRadius: 16, elevation: 8 },
  heroStripe: { width: 5, backgroundColor: TOKEN.saffron },
  heroBody: { flex: 1, padding: 16 },
  heroKicker: { color: TOKEN.saffron, fontSize: 11, fontWeight: '800', letterSpacing: 1.5, textTransform: 'uppercase', marginBottom: 6 },
  heroTitle: { color: '#2B1206', fontSize: 20, fontWeight: '900', lineHeight: 28, letterSpacing: 0.2 },
  heroDivider: { height: 1.5, backgroundColor: TOKEN.goldLight, width: 40, marginVertical: 10, borderRadius: 4 },
  heroCopy: { color: '#624435', fontSize: 14, fontWeight: '600', lineHeight: 22, letterSpacing: 0.1 },
  sectionRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 14 },
  sectionLine: { flex: 1, height: 1, backgroundColor: 'rgba(246,200,91,0.28)' },
  sectionLabel: { color: TOKEN.goldLight, fontSize: 11, fontWeight: '800', letterSpacing: 2, textTransform: 'uppercase', marginHorizontal: 10 },
  grid: { gap: 10 },
});

const mc = StyleSheet.create({
  card: { flexDirection: 'row', alignItems: 'center', borderRadius: 12, borderWidth: 1.5, overflow: 'hidden', minHeight: 76, paddingRight: 14, shadowColor: '#000', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.10, shadowRadius: 10, elevation: 4 },
  cardActive: { backgroundColor: '#FFF7E0', borderColor: TOKEN.goldLight },
  cardInactive: { backgroundColor: 'rgba(255,247,224,0.55)', borderColor: 'rgba(246,200,91,0.18)' },
  accent: { width: 5, alignSelf: 'stretch' },
  accentActive: { backgroundColor: TOKEN.saffron },
  accentInactive: { backgroundColor: 'rgba(198,71,27,0.22)' },
  iconBadge: { width: 44, height: 44, borderRadius: 10, alignItems: 'center', justifyContent: 'center', marginHorizontal: 12 },
  iconBadgeActive: { backgroundColor: 'rgba(200,82,10,0.12)' },
  iconBadgeInactive: { backgroundColor: 'rgba(0,0,0,0.05)' },
  iconText: { fontSize: 22 },
  textBlock: { flex: 1 },
  title: { color: '#2B1206', fontSize: 19, fontWeight: '900', letterSpacing: 0.1 },
  titleInactive: { color: '#7A6E65' },
  detail: { color: TOKEN.saffron, fontSize: 12, fontWeight: '700', letterSpacing: 0.8, marginTop: 3, textTransform: 'uppercase' },
  detailInactive: { color: '#9B8F85' },
  arrow: { width: 32, height: 32, borderRadius: 8, backgroundColor: TOKEN.saffron, alignItems: 'center', justifyContent: 'center' },
  arrowText: { color: '#fff', fontSize: 22, fontWeight: '900', lineHeight: 28 },
});
