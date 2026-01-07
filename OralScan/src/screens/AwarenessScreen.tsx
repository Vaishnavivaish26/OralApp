import React, { useMemo, useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Linking } from 'react-native';

export const AwarenessScreen: React.FC = () => {
  const [quizIndex, setQuizIndex] = useState(0);
  const [quizScore, setQuizScore] = useState(0);
  const [showScore, setShowScore] = useState(false);
  const [riskAnswers, setRiskAnswers] = useState<{ [k: string]: boolean }>({});

  const quiz = useMemo(
    () => [
      {
        q: 'How often should you do an oral self‑exam?',
        options: ['Daily', 'Monthly', 'Yearly', 'Only if painful'],
        correct: 1,
      },
      {
        q: 'Which habit increases oral cancer risk the most?',
        options: ['Chewing tobacco', 'Brushing twice a day', 'Drinking water', 'Using lip balm'],
        correct: 0,
      },
      {
        q: 'A mouth ulcer that doesn’t heal in 2 weeks is…',
        options: ['Normal', 'Needs evaluation', 'Vitamin C only', 'Always cancer'],
        correct: 1,
      },
    ],
    []
  );

  const riskItems = [
    { key: 'tobacco', label: 'I use tobacco (smoke/smokeless)' },
    { key: 'alcohol', label: 'I drink alcohol frequently' },
    { key: 'sun', label: 'Frequent sun exposure to lips' },
    { key: 'hpv', label: 'History of HPV' },
    { key: 'hygiene', label: 'Poor oral hygiene / gum disease' },
    { key: 'family', label: 'Family history of head & neck cancer' },
  ];

  const riskLevel = useMemo(() => {
    const score = Object.values(riskAnswers).filter(Boolean).length;
    if (score >= 4) return { label: 'High Risk', color: '#DC2626', advice: 'Schedule a professional screening soon and quit risk habits.' };
    if (score >= 2) return { label: 'Moderate Risk', color: '#D97706', advice: 'Adopt preventive habits and plan screening this month.' };
    return { label: 'Low Risk', color: '#059669', advice: 'Maintain healthy habits and monitor with monthly self‑exam.' };
  }, [riskAnswers]);

  const openLink = (url: string) => Linking.openURL(url);
  const call = (num: string) => Linking.openURL(`tel:${num}`);

  return (
    <ScrollView style={styles.container} contentContainerStyle={{ padding: 16, paddingBottom: 28 }}>
      {/* Radial infographic */}
      <View style={styles.infographicCard}>
        <Text style={styles.infographicTitle}>Oral Cancer Awareness</Text>
        <Text style={styles.infographicSub}>Education & Prevention</Text>

        <View style={styles.infographicStage}>
          {/* center hub */}
          <View style={[styles.hub, styles.shadowSoft]}>
            <Text style={styles.hubEmoji}>👄</Text>
            <Text style={styles.hubTitle}>Oral Cancer</Text>
            <Text style={styles.hubSub}>Awareness & Education</Text>
          </View>

          {/* ring items */}
          {/* top center - What is it? */}
          <View style={[styles.node, styles.nodeTopCenter, styles.shadowSoft, { backgroundColor: '#EFE9FF' }]}>
            <Text style={styles.nodeEmoji}>❓</Text>
            <Text style={styles.nodeTitle}>What is it?</Text>
            <Text style={styles.nodeSub}>Cancer that develops in mouth, tongue, lips, or throat</Text>
          </View>
          {/* right top - Statistics */}
          <View style={[styles.node, styles.nodeRightTop, styles.shadowSoft, { backgroundColor: '#FFE9E9' }]}>
            <Text style={styles.nodeEmoji}>📊</Text>
            <Text style={styles.nodeTitle}>Statistics</Text>
            <Text style={styles.nodeSub}>Early detection improves survival significantly</Text>
          </View>
          {/* right middle - Risk Factors */}
          <View style={[styles.node, styles.nodeRightMid, styles.shadowSoft, { backgroundColor: '#FFF3DF' }]}>
            <Text style={styles.nodeEmoji}>🎯</Text>
            <Text style={styles.nodeTitle}>Risk Factors</Text>
            <Text style={styles.nodeSub}>Tobacco, alcohol, HPV, age >45, poor hygiene</Text>
          </View>
          {/* right bottom - Warning Signs */}
          <View style={[styles.node, styles.nodeRightBottom, styles.shadowSoft, { backgroundColor: '#FFF6D9' }]}>
            <Text style={styles.nodeEmoji}>⚠️</Text>
            <Text style={styles.nodeTitle}>Warning Signs</Text>
            <Text style={styles.nodeSub}>Sores that don’t heal, red/white patches, lumps, persistent pain</Text>
          </View>
          {/* bottom center - Prevention */}
          <View style={[styles.node, styles.nodeBottomCenter, styles.shadowSoft, { backgroundColor: '#EAF8EF' }]}>
            <Text style={styles.nodeEmoji}>✅</Text>
            <Text style={styles.nodeTitle}>Prevention</Text>
            <Text style={styles.nodeSub}>Avoid tobacco, limit alcohol, good hygiene, HPV vaccine</Text>
          </View>
          {/* left bottom - Screening */}
          <View style={[styles.node, styles.nodeLeftBottom, styles.shadowSoft, { backgroundColor: '#E9F6FF' }]}>
            <Text style={styles.nodeEmoji}>🔎</Text>
            <Text style={styles.nodeTitle}>Screening</Text>
            <Text style={styles.nodeSub}>Regular dental checkups; monthly self‑exam</Text>
          </View>
          {/* left middle - Symptoms */}
          <View style={[styles.node, styles.nodeLeftMid, styles.shadowSoft, { backgroundColor: '#FFEFF6' }]}>
            <Text style={styles.nodeEmoji}>🩸</Text>
            <Text style={styles.nodeTitle}>Symptoms</Text>
            <Text style={styles.nodeSub}>Difficulty swallowing, numbness, bleeding, sore throat</Text>
          </View>
          {/* left top - Treatment */}
          <View style={[styles.node, styles.nodeLeftTop, styles.shadowSoft, { backgroundColor: '#EAFBF6' }]}>
            <Text style={styles.nodeEmoji}>🎯</Text>
            <Text style={styles.nodeTitle}>Treatment</Text>
            <Text style={styles.nodeSub}>Surgery, radiation, chemo, targeted and immunotherapy</Text>
          </View>
        </View>
      </View>

      <View style={styles.card}>
        <Text style={styles.cardTitle}>Why oral screening matters</Text>
        <Text style={styles.cardText}>
          Early detection significantly improves outcomes. Regular screening can identify lesions before symptoms appear.
        </Text>
      </View>

      <View style={styles.grid}>
        <View style={styles.gridCard}>
          <Text style={styles.gridTitle}>Common risk factors</Text>
          <Text style={styles.cardBullet}>• Tobacco use (smoking and smokeless)</Text>
          <Text style={styles.cardBullet}>• Alcohol consumption</Text>
          <Text style={styles.cardBullet}>• HPV infection</Text>
          <Text style={styles.cardBullet}>• Prolonged sun exposure to lips</Text>
          <Text style={styles.cardBullet}>• Poor oral hygiene</Text>
        </View>
        <View style={styles.gridCard}>
          <Text style={styles.gridTitle}>Warning signs</Text>
          <Text style={styles.cardBullet}>• Non‑healing mouth ulcers</Text>
          <Text style={styles.cardBullet}>• Red/white patches</Text>
          <Text style={styles.cardBullet}>• Persistent pain or bleeding</Text>
          <Text style={styles.cardBullet}>• Difficulty swallowing</Text>
          <Text style={styles.cardBullet}>• Lumps in mouth or neck</Text>
        </View>
      </View>

      <View style={styles.card}>
        <Text style={styles.cardTitle}>CAUTION mnemonic (early signs)</Text>
        <Text style={styles.cardBullet}>C – Change in bowel/bladder habits</Text>
        <Text style={styles.cardBullet}>A – A sore that does not heal</Text>
        <Text style={styles.cardBullet}>U – Unusual bleeding or discharge</Text>
        <Text style={styles.cardBullet}>T – Thickening or lump</Text>
        <Text style={styles.cardBullet}>I – Indigestion or difficulty swallowing</Text>
        <Text style={styles.cardBullet}>O – Obvious change in wart or mole</Text>
        <Text style={styles.cardBullet}>N – Nagging cough or hoarseness</Text>
        <Text style={[styles.smallNote, { marginTop: 8 }]}>Source: Tata Medical Center & Indian Cancer Society
        </Text>
      </View>

      <View style={[styles.card, { borderLeftWidth: 4, borderLeftColor: '#059669' }] }>
        <Text style={styles.cardTitle}>Monthly self‑exam (2 minutes)</Text>
        <Text style={styles.cardBullet}>1. Wash hands. In bright light, inspect lips, gums, tongue (top & sides) and cheeks.</Text>
        <Text style={styles.cardBullet}>2. Lift tongue to view floor of mouth; feel along jawline and neck for lumps.</Text>
        <Text style={styles.cardBullet}>3. If any sore, patch, or lump persists > 2 weeks, seek evaluation.</Text>
      </View>

      <View style={styles.card}>
        <Text style={styles.cardTitle}>Personal risk snapshot</Text>
        {riskItems.map(item => (
          <TouchableOpacity
            key={item.key}
            style={styles.checkboxRow}
            onPress={() => setRiskAnswers({ ...riskAnswers, [item.key]: !riskAnswers[item.key] })}
          >
            <View style={[styles.checkbox, riskAnswers[item.key] && { backgroundColor: '#2563EB' }]} />
            <Text style={styles.checkboxLabel}>{item.label}</Text>
          </TouchableOpacity>
        ))}
        <View style={[styles.riskBadge, { backgroundColor: riskLevel.color + '20', borderColor: riskLevel.color }]}>
          <Text style={[styles.riskBadgeText, { color: riskLevel.color }]}>{riskLevel.label}</Text>
        </View>
        <Text style={[styles.cardText, { marginTop: 6 }]}>{riskLevel.advice}</Text>
      </View>

      <View style={styles.card}>
        <Text style={styles.cardTitle}>Myth vs Fact</Text>
        <Text style={styles.mfTitle}>“Biopsy spreads cancer.”</Text>
        <Text style={styles.cardText}>Fact: Biopsy is essential for diagnosis and does not cause spread. Early evaluation helps cure.</Text>
        <Text style={[styles.mfTitle, { marginTop: 8 }]}>“Cancer is contagious.”</Text>
        <Text style={styles.cardText}>Fact: Cancer does not spread by touch or living together.</Text>
      </View>

      <View style={styles.card}>
        <Text style={styles.cardTitle}>Quick quiz</Text>
        {!showScore ? (
          <>
            <Text style={styles.cardText}>{quiz[quizIndex].q}</Text>
            {quiz[quizIndex].options.map((opt, idx) => (
              <TouchableOpacity
                key={idx}
                style={styles.optionBtn}
                onPress={() => {
                  if (idx === quiz[quizIndex].correct) setQuizScore(s => s + 1);
                  if (quizIndex + 1 < quiz.length) setQuizIndex(quizIndex + 1);
                  else setShowScore(true);
                }}
              >
                <Text style={styles.optionText}>{opt}</Text>
              </TouchableOpacity>
            ))}
          </>
        ) : (
          <View style={styles.quizResult}>
            <Text style={styles.quizScore}>Your score: {quizScore}/{quiz.length}</Text>
            <TouchableOpacity style={[styles.ctaBtn, { backgroundColor: '#2563EB', alignSelf: 'flex-start' }]} onPress={() => { setQuizIndex(0); setQuizScore(0); setShowScore(false); }}>
              <Text style={styles.ctaText}>Retake</Text>
            </TouchableOpacity>
          </View>
        )}
      </View>

      <View style={styles.linksCard}>
        <Text style={styles.linksTitle}>Trusted resources</Text>
        <TouchableOpacity onPress={() => openLink('https://tmckolkata.com/in/cancer-awareness/')}>
          <Text style={styles.link}>Tata Medical Center — Cancer Awareness</Text>
        </TouchableOpacity>
        <TouchableOpacity onPress={() => openLink('https://www.indiancancersociety.org/what-do-we-do/awareness')}>
          <Text style={styles.link}>Indian Cancer Society — Awareness Programs</Text>
        </TouchableOpacity>
        <Text style={styles.cite}>References: TMC Kolkata and Indian Cancer Society websites.</Text>
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
  title: {
    fontSize: 22,
    fontWeight: '700',
    color: '#0F172A',
    marginBottom: 8,
  },
  infographicCard: {
    backgroundColor: '#FBF5FF',
    borderRadius: 16,
    padding: 16,
    marginBottom: 12,
  },
  infographicTitle: { fontSize: 14, fontWeight: '700', color: '#7C3AED' },
  infographicSub: { marginTop: 2, color: '#7C3AED' },
  infographicStage: {
    height: 420,
    marginTop: 8,
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    position: 'relative',
    overflow: 'hidden',
    justifyContent: 'center',
    alignItems: 'center',
  },
  shadowSoft: {
    shadowColor: '#000000',
    shadowOpacity: 0.08,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 4 },
    elevation: 2,
  },
  hub: {
    width: 160,
    height: 160,
    borderRadius: 100,
    backgroundColor: '#7C3AED',
    alignItems: 'center',
    justifyContent: 'center',
  },
  hubEmoji: { fontSize: 34, marginBottom: 4 },
  hubTitle: { color: '#FFFFFF', fontWeight: '800' },
  hubSub: { color: '#FFFFFF', marginTop: 2, fontSize: 12 },
  node: {
    position: 'absolute',
    width: 128,
    height: 128,
    borderRadius: 100,
    padding: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  nodeEmoji: { fontSize: 24, marginBottom: 2 },
  nodeTitle: { fontSize: 13, fontWeight: '700', color: '#0F172A', textAlign: 'center' },
  nodeSub: { fontSize: 10, color: '#475569', textAlign: 'center', marginTop: 4 },
  // positions
  nodeTopCenter: { top: 8, left: '50%', marginLeft: -64 },
  nodeRightTop: { top: 42, right: 8 },
  nodeRightMid: { top: 146, right: 8 },
  nodeRightBottom: { bottom: 42, right: 18 },
  nodeBottomCenter: { bottom: 8, left: '50%', marginLeft: -64 },
  nodeLeftBottom: { bottom: 42, left: 18 },
  nodeLeftMid: { top: 146, left: 8 },
  nodeLeftTop: { top: 42, left: 8 },
  // CTAs retained for later reuse if needed
  ctaBtn: { paddingHorizontal: 14, paddingVertical: 10, borderRadius: 10, marginRight: 8 },
  ctaText: { color: '#FFFFFF', fontWeight: '700' },
  card: {
    backgroundColor: '#F8FAFC',
    borderRadius: 14,
    padding: 14,
    marginTop: 12,
  },
  grid: { flexDirection: 'row', gap: 10, marginTop: 12 },
  gridCard: { flex: 1, backgroundColor: '#F8FAFC', borderRadius: 14, padding: 14 },
  gridTitle: { fontSize: 15, fontWeight: '700', color: '#0F172A', marginBottom: 6 },
  cardTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#0F172A',
    marginBottom: 6,
  },
  cardText: {
    fontSize: 14,
    color: '#334155',
    lineHeight: 20,
  },
  cardBullet: {
    fontSize: 14,
    color: '#334155',
    marginTop: 2,
  },
  smallNote: { fontSize: 12, color: '#64748B' },
  tip: {
    backgroundColor: '#DCFCE7',
    borderRadius: 12,
    padding: 12,
    marginTop: 16,
  },
  tipText: {
    color: '#065F46',
    fontSize: 14,
  },
  checkboxRow: { flexDirection: 'row', alignItems: 'center', marginTop: 8 },
  checkbox: { width: 18, height: 18, borderRadius: 4, borderWidth: 1, borderColor: '#CBD5E1', marginRight: 10, backgroundColor: '#FFFFFF' },
  checkboxLabel: { color: '#334155', fontSize: 14, flex: 1 },
  riskBadge: { marginTop: 10, alignSelf: 'flex-start', borderWidth: 1, borderRadius: 999, paddingHorizontal: 10, paddingVertical: 6 },
  riskBadgeText: { fontWeight: '800' },
  mfTitle: { fontSize: 14, fontWeight: '700', color: '#0F172A' },
  optionBtn: { marginTop: 10, backgroundColor: '#E2E8F0', padding: 10, borderRadius: 10 },
  optionText: { color: '#0F172A', fontWeight: '600' },
  quizResult: { marginTop: 8 },
  quizScore: { fontWeight: '800', color: '#0F172A', marginBottom: 8 },
  linksCard: { backgroundColor: '#FFF7ED', borderRadius: 14, padding: 14, marginTop: 12 },
  linksTitle: { fontSize: 16, fontWeight: '700', color: '#0F172A', marginBottom: 8 },
  link: { color: '#1D4ED8', marginTop: 4 },
  cite: { color: '#64748B', marginTop: 8, fontSize: 12 },
});


