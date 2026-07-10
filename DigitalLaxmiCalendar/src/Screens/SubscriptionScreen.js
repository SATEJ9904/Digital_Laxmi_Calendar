import React, { useEffect, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Animated,
  Easing,
  Modal,
  Pressable,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import RazorpayCheckout from 'react-native-razorpay';
import { TOKEN } from '../theme';
import { subscriptionApi } from '../api/subscriptionApi';

const START_PRICE = 99;
const FINAL_PRICE = 9;
const COUNTDOWN_DELAY_MS = 2000;
const COUNTDOWN_DURATION_MS = 900;
const SAVE_PERCENT = Math.round((1 - FINAL_PRICE / START_PRICE) * 100);
const PROFILE_STORAGE_KEY = 'laxmi_customer_profile';

const features = [
  { icon: '📅', text: 'संपूर्ण वार्षिक पंचांग व सण-सूची' },
  { icon: '🔔', text: 'तिथी, मुहूर्त व सण यांच्या सूचना' },
  { icon: '🚫', text: 'जाहिरात-मुक्त अनुभव' },
  { icon: '♻️', text: 'सर्व भविष्यातील कॅलेंडर अपडेट्स मोफत' },
];

export default function SubscriptionScreen({ onBack }) {
  const [displayPrice, setDisplayPrice] = useState(START_PRICE);
  const [settled, setSettled] = useState(false);

  const [profileModalVisible, setProfileModalVisible] = useState(false);
  const [savingProfile, setSavingProfile] = useState(false);
  const [profileError, setProfileError] = useState('');
  const [subscribing, setSubscribing] = useState(false);
  const [status, setStatus] = useState(null); // { type: 'success' | 'error', text }

  const priceAnim = useRef(new Animated.Value(START_PRICE)).current;
  const bounceScale = useRef(new Animated.Value(1)).current;
  const oldPriceOpacity = useRef(new Animated.Value(0)).current;
  const saveBadgeAnim = useRef(new Animated.Value(0)).current;
  const glowPulse = useRef(new Animated.Value(0)).current;
  const cardEnter = useRef(new Animated.Value(0)).current;
  const featureAnims = useRef(features.map(() => new Animated.Value(0))).current;

  useEffect(() => {
    const id = priceAnim.addListener(({ value }) => {
      setDisplayPrice(Math.round(value));
    });
    return () => priceAnim.removeListener(id);
  }, [priceAnim]);

  useEffect(() => {
    Animated.spring(cardEnter, { toValue: 1, friction: 8, tension: 60, useNativeDriver: true }).start();

    Animated.stagger(
      90,
      featureAnims.map(anim =>
        Animated.spring(anim, { toValue: 1, friction: 8, tension: 65, useNativeDriver: true }),
      ),
    ).start();

    const pulse = Animated.loop(
      Animated.sequence([
        Animated.timing(glowPulse, { toValue: 1, duration: 1100, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
        Animated.timing(glowPulse, { toValue: 0, duration: 1100, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
      ]),
    );
    pulse.start();

    const timer = setTimeout(() => {
      Animated.timing(oldPriceOpacity, { toValue: 1, duration: 250, useNativeDriver: true }).start();
      Animated.timing(priceAnim, {
        toValue: FINAL_PRICE,
        duration: COUNTDOWN_DURATION_MS,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: false,
      }).start(() => {
        setSettled(true);
        Animated.sequence([
          Animated.spring(bounceScale, { toValue: 1.35, friction: 3, tension: 160, useNativeDriver: true }),
          Animated.spring(bounceScale, { toValue: 1, friction: 4, tension: 120, useNativeDriver: true }),
        ]).start();
        Animated.spring(saveBadgeAnim, { toValue: 1, friction: 5, tension: 90, useNativeDriver: true }).start();
      });
    }, COUNTDOWN_DELAY_MS);

    return () => { clearTimeout(timer); pulse.stop(); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const glowOpacity = glowPulse.interpolate({ inputRange: [0, 1], outputRange: [0.20, 0.42] });
  const glowScale = glowPulse.interpolate({ inputRange: [0, 1], outputRange: [0.94, 1.08] });

  const cardY = cardEnter.interpolate({ inputRange: [0, 1], outputRange: [40, 0] });
  const cardOpacity = cardEnter;

  const saveBadgeScale = saveBadgeAnim.interpolate({ inputRange: [0, 1], outputRange: [0.4, 1] });

  async function startCheckout(profile) {
    setSubscribing(true);
    setStatus(null);
    try {
      const { subscription, razorpayKeyId } = await subscriptionApi.createSubscription(profile.customerId);

      const result = await RazorpayCheckout.open({
        key: razorpayKeyId,
        subscription_id: subscription.razorpaySubscriptionId,
        name: 'श्री लक्ष्मी पंचांग',
        description: 'वार्षिक सबस्क्रिप्शन',
        prefill: { name: profile.fullName, email: profile.email, contact: profile.mobile },
        theme: { color: TOKEN.saffron },
      });

      await subscriptionApi.verifyPayment({
        razorpayPaymentId: result.razorpay_payment_id,
        razorpaySubscriptionId: result.razorpay_subscription_id,
        razorpaySignature: result.razorpay_signature,
      });

      setStatus({ type: 'success', text: 'सबस्क्रिप्शन सक्रिय झाले! धन्यवाद 🎉' });
    } catch (err) {
      const message = err?.description || err?.message || 'पेमेंट पूर्ण होऊ शकले नाही. पुन्हा प्रयत्न करा.';
      setStatus({ type: 'error', text: message });
    } finally {
      setSubscribing(false);
    }
  }

  async function handleSubscribePress() {
    setStatus(null);
    try {
      const stored = await AsyncStorage.getItem(PROFILE_STORAGE_KEY);
      if (stored) {
        await startCheckout(JSON.parse(stored));
      } else {
        setProfileError('');
        setProfileModalVisible(true);
      }
    } catch {
      setStatus({ type: 'error', text: 'काहीतरी चुकले. पुन्हा प्रयत्न करा.' });
    }
  }

  async function handleProfileSave(form) {
    setSavingProfile(true);
    setProfileError('');
    try {
      const { customer } = await subscriptionApi.upsertProfile(form);
      const profile = {
        customerId: customer._id,
        fullName: customer.fullName,
        mobile: customer.mobile,
        email: customer.email,
        state: customer.state,
      };
      await AsyncStorage.setItem(PROFILE_STORAGE_KEY, JSON.stringify(profile));
      setProfileModalVisible(false);
      await startCheckout(profile);
    } catch (err) {
      setProfileError(err.message || 'प्रोफाईल जतन करता आली नाही.');
    } finally {
      setSavingProfile(false);
    }
  }

  return (
    <SafeAreaView style={s.safe}>
      <View style={s.header}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="मागे जा"
          onPress={onBack}
          style={({ pressed }) => [s.backBtn, pressed && s.pressed]}>
          <Text style={s.backIcon}>‹</Text>
        </Pressable>
        <View style={s.headerCenter}>
          <Text style={s.headerEyebrow}>श्री लक्ष्मी पंचांग</Text>
          <Text style={s.headerTitle}>सबस्क्रिप्शन</Text>
        </View>
        <View style={s.backSlot} />
      </View>

      <ScrollView contentContainerStyle={s.content} showsVerticalScrollIndicator={false}>
        <Animated.View style={[s.glow, { opacity: glowOpacity, transform: [{ scale: glowScale }] }]} />

        <View style={s.launchRibbon}>
          <Text style={s.launchRibbonText}>🎉 लाँच ऑफर · मर्यादित कालावधीसाठी</Text>
        </View>

        <Animated.View style={[s.card, { opacity: cardOpacity, transform: [{ translateY: cardY }] }]}>
          <View style={s.cardTopStripe} />

          <Text style={s.planName}>वार्षिक प्रीमियम प्लॅन</Text>
          <Text style={s.planSub}>संपूर्ण पंचांग अनुभव, वर्षभरासाठी</Text>

          <View style={s.priceBlock}>
            <Animated.Text style={[s.oldPrice, { opacity: oldPriceOpacity }]}>₹{START_PRICE} /वर्ष</Animated.Text>

            <Animated.View style={{ transform: [{ scale: bounceScale }] }}>
              <View style={s.priceRow}>
                <Text style={s.rupee}>₹</Text>
                <Text style={s.priceNum}>{displayPrice}</Text>
              </View>
            </Animated.View>
            <Text style={s.perYear}>प्रति वर्ष · फक्त एकदाच</Text>

            {settled && (
              <Animated.View style={[s.saveBadge, { transform: [{ scale: saveBadgeScale }], opacity: saveBadgeAnim }]}>
                <Text style={s.saveBadgeText}>{SAVE_PERCENT}% बचत 🎊</Text>
              </Animated.View>
            )}
          </View>

          <View style={s.divider} />

          <View style={s.featureList}>
            {features.map((f, idx) => {
              const anim = featureAnims[idx];
              const translateX = anim.interpolate({ inputRange: [0, 1], outputRange: [-16, 0] });
              return (
                <Animated.View key={f.text} style={[s.featureRow, { opacity: anim, transform: [{ translateX }] }]}>
                  <Text style={s.featureIcon}>{f.icon}</Text>
                  <Text style={s.featureText}>{f.text}</Text>
                </Animated.View>
              );
            })}
          </View>
        </Animated.View>

        <Pressable
          accessibilityRole="button"
          disabled={subscribing}
          onPress={handleSubscribePress}
          style={({ pressed }) => [s.ctaBtn, pressed && s.pressed, subscribing && s.ctaBtnDisabled]}>
          {subscribing ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <Text style={s.ctaText}>₹{FINAL_PRICE} मध्ये सबस्क्राईब करा</Text>
          )}
        </Pressable>

        {status && (
          <Text style={[s.statusText, status.type === 'error' ? s.statusError : s.statusSuccess]}>
            {status.text}
          </Text>
        )}

        <Text style={s.disclaimer}>वर्षातून एकदा नूतनीकरण · केव्हाही रद्द करा</Text>
      </ScrollView>

      <ProfileModal
        visible={profileModalVisible}
        saving={savingProfile}
        error={profileError}
        onClose={() => setProfileModalVisible(false)}
        onSave={handleProfileSave}
      />
    </SafeAreaView>
  );
}

function ProfileModal({ visible, saving, error, onClose, onSave }) {
  const [fullName, setFullName] = useState('');
  const [mobile, setMobile] = useState('');
  const [email, setEmail] = useState('');
  const [state, setState] = useState('');
  const [localError, setLocalError] = useState('');

  const handleSave = () => {
    if (!fullName.trim()) return setLocalError('कृपया पूर्ण नाव टाका.');
    if (!/^[6-9]\d{9}$/.test(mobile.trim())) return setLocalError('वैध १० अंकी मोबाईल नंबर टाका.');
    if (!/^\S+@\S+\.\S+$/.test(email.trim())) return setLocalError('वैध ईमेल पत्ता टाका.');
    if (!state.trim()) return setLocalError('राज्य टाका.');
    setLocalError('');
    onSave({ fullName: fullName.trim(), mobile: mobile.trim(), email: email.trim(), state: state.trim() });
  };

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <View style={pm.backdrop}>
        <View style={pm.card}>
          <View style={pm.topStripe} />
          <Text style={pm.title}>प्रोफाईल पूर्ण करा</Text>
          <Text style={pm.subtitle}>सबस्क्रिप्शनसाठी काही आवश्यक माहिती</Text>

          <TextInput
            style={pm.input}
            placeholder="पूर्ण नाव"
            placeholderTextColor="#9B8F85"
            value={fullName}
            onChangeText={setFullName}
          />
          <TextInput
            style={pm.input}
            placeholder="मोबाईल नंबर"
            placeholderTextColor="#9B8F85"
            value={mobile}
            onChangeText={setMobile}
            keyboardType="number-pad"
            maxLength={10}
          />
          <TextInput
            style={pm.input}
            placeholder="ईमेल"
            placeholderTextColor="#9B8F85"
            value={email}
            onChangeText={setEmail}
            keyboardType="email-address"
            autoCapitalize="none"
          />
          <TextInput
            style={pm.input}
            placeholder="राज्य (उदा. महाराष्ट्र)"
            placeholderTextColor="#9B8F85"
            value={state}
            onChangeText={setState}
          />

          {(localError || error) ? <Text style={pm.error}>{localError || error}</Text> : null}

          <Pressable
            disabled={saving}
            onPress={handleSave}
            style={({ pressed }) => [pm.saveBtn, pressed && pm.pressed]}>
            {saving ? <ActivityIndicator color="#fff" /> : <Text style={pm.saveText}>जतन करा आणि पुढे जा</Text>}
          </Pressable>
          <Pressable onPress={onClose} style={pm.cancelBtn}>
            <Text style={pm.cancelText}>रद्द करा</Text>
          </Pressable>
        </View>
      </View>
    </Modal>
  );
}

const s = StyleSheet.create({
  safe: { flex: 1, backgroundColor: TOKEN.maroon },
  header: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 16, paddingTop: 10, paddingBottom: 14 },
  backBtn: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center', backgroundColor: 'rgba(246,200,91,0.14)', borderRadius: 10, borderWidth: 1, borderColor: 'rgba(246,200,91,0.32)' },
  backIcon: { color: TOKEN.goldLight, fontSize: 38, lineHeight: 40, marginTop: -4 },
  backSlot: { width: 44, height: 44 },
  headerCenter: { flex: 1, alignItems: 'center' },
  headerEyebrow: { color: TOKEN.goldLight, fontSize: 11, fontWeight: '800', letterSpacing: 2, textTransform: 'uppercase' },
  headerTitle: { color: TOKEN.cream, fontSize: 22, fontWeight: '900', marginTop: 2 },
  pressed: { opacity: 0.78, transform: [{ scale: 0.98 }] },

  content: { alignItems: 'center', paddingHorizontal: 20, paddingBottom: 40, paddingTop: 8 },

  glow: {
    position: 'absolute', top: 40, width: 320, height: 320, borderRadius: 160,
    backgroundColor: TOKEN.gold, alignSelf: 'center',
  },

  launchRibbon: {
    backgroundColor: 'rgba(246,200,91,0.16)', borderColor: 'rgba(246,200,91,0.4)', borderWidth: 1,
    borderRadius: 999, paddingHorizontal: 14, paddingVertical: 6, marginBottom: 18,
  },
  launchRibbonText: { color: TOKEN.goldLight, fontSize: 12, fontWeight: '800' },

  card: {
    width: '100%', maxWidth: 420, backgroundColor: '#FFF8E8',
    borderRadius: 18, borderWidth: 2, borderColor: TOKEN.goldLight,
    overflow: 'hidden', shadowColor: '#000',
    shadowOffset: { width: 0, height: 18 }, shadowOpacity: 0.30, shadowRadius: 28, elevation: 14,
    paddingBottom: 22,
  },
  cardTopStripe: { height: 6, backgroundColor: TOKEN.gold, width: '100%' },

  planName: { color: TOKEN.maroonMid, fontSize: 21, fontWeight: '900', textAlign: 'center', marginTop: 18 },
  planSub: { color: '#7A6250', fontSize: 13, fontWeight: '600', textAlign: 'center', marginTop: 4 },

  priceBlock: { alignItems: 'center', marginTop: 18 },
  oldPrice: {
    color: '#9B8F85', fontSize: 17, fontWeight: '700',
    textDecorationLine: 'line-through', marginBottom: 6,
  },
  priceRow: { flexDirection: 'row', alignItems: 'flex-start' },
  rupee: { color: TOKEN.saffron, fontSize: 36, fontWeight: '900', marginTop: 10, marginRight: 2 },
  priceNum: { color: TOKEN.saffron, fontSize: 72, fontWeight: '900', letterSpacing: -2, lineHeight: 78 },
  perYear: { color: '#7A6250', fontSize: 13, fontWeight: '700', letterSpacing: 0.3, marginTop: 2 },

  saveBadge: {
    marginTop: 12, backgroundColor: TOKEN.teal, paddingHorizontal: 14, paddingVertical: 6,
    borderRadius: 999,
  },
  saveBadgeText: { color: '#fff', fontSize: 13, fontWeight: '900' },

  divider: { height: 1.5, backgroundColor: TOKEN.goldLight, opacity: 0.5, width: '86%', alignSelf: 'center', marginTop: 22, marginBottom: 18 },

  featureList: { paddingHorizontal: 24, gap: 12 },
  featureRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  featureIcon: { fontSize: 18, width: 26, textAlign: 'center' },
  featureText: { flex: 1, color: '#3D2A1C', fontSize: 14, fontWeight: '700' },

  ctaBtn: {
    width: '100%', maxWidth: 420, backgroundColor: TOKEN.saffron, borderRadius: 14,
    paddingVertical: 16, alignItems: 'center', marginTop: 24,
    shadowColor: '#000', shadowOffset: { width: 0, height: 8 }, shadowOpacity: 0.28, shadowRadius: 16, elevation: 8,
  },
  ctaText: { color: '#fff', fontSize: 17, fontWeight: '900', letterSpacing: 0.3 },
  ctaBtnDisabled: { opacity: 0.75 },

  statusText: { fontSize: 13, fontWeight: '700', textAlign: 'center', marginTop: 14, paddingHorizontal: 12 },
  statusSuccess: { color: TOKEN.goldLight },
  statusError: { color: '#FF9B8A' },

  disclaimer: { color: 'rgba(255,243,196,0.65)', fontSize: 12, fontWeight: '600', marginTop: 12, textAlign: 'center' },
});

const pm = StyleSheet.create({
  backdrop: { flex: 1, backgroundColor: 'rgba(20,10,6,0.72)', alignItems: 'center', justifyContent: 'center', padding: 24 },
  card: {
    width: '100%', maxWidth: 420, backgroundColor: '#FFF8E8', borderRadius: 18,
    borderWidth: 2, borderColor: TOKEN.goldLight, overflow: 'hidden', paddingBottom: 22,
  },
  topStripe: { height: 6, backgroundColor: TOKEN.gold, width: '100%' },
  title: { color: TOKEN.maroonMid, fontSize: 19, fontWeight: '900', textAlign: 'center', marginTop: 18 },
  subtitle: { color: '#7A6250', fontSize: 12.5, fontWeight: '600', textAlign: 'center', marginTop: 4, marginBottom: 16, paddingHorizontal: 20 },
  input: {
    marginHorizontal: 20, marginBottom: 12, borderWidth: 1.5, borderColor: 'rgba(246,200,91,0.5)',
    borderRadius: 10, paddingHorizontal: 14, paddingVertical: 11, fontSize: 15, fontWeight: '600',
    color: '#2B1206', backgroundColor: '#FFFDF6',
  },
  error: { color: '#B3261E', fontSize: 12.5, fontWeight: '700', textAlign: 'center', marginHorizontal: 20, marginBottom: 10 },
  saveBtn: {
    marginHorizontal: 20, marginTop: 4, backgroundColor: TOKEN.saffron, borderRadius: 12,
    paddingVertical: 14, alignItems: 'center',
  },
  saveText: { color: '#fff', fontSize: 15, fontWeight: '900' },
  cancelBtn: { alignItems: 'center', marginTop: 12 },
  cancelText: { color: '#7A6250', fontSize: 13, fontWeight: '700' },
  pressed: { opacity: 0.8 },
});
