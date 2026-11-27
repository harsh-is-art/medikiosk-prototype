/**
 * Ayurvedic Anatomical & Physiological 3D Body Mapping.
 * Maps every Ayurvedic parameter option across Step 5 (Prakriti, Agni, Koshtha, Dashavidha)
 * to specific low-poly 3D anatomical meshes, associated physiological systems, and colors.
 */

// All individual controllable mesh IDs in the 3D body model
export const ALL_BODY_PARTS = [
  'head',
  'neck',
  'chest',
  'upper_back',
  'stomach',
  'lower_back',
  'pelvis',
  'left_shoulder',
  'right_shoulder',
  'left_upper_arm',
  'right_upper_arm',
  'left_elbow',
  'right_elbow',
  'left_forearm',
  'right_forearm',
  'left_hand',
  'right_hand',
  'left_hip',
  'right_hip',
  'left_thigh',
  'right_thigh',
  'left_knee',
  'right_knee',
  'left_shin',
  'right_shin',
  'left_foot',
  'right_foot'
];

export const JOINT_PARTS = [
  'left_shoulder',
  'right_shoulder',
  'left_elbow',
  'right_elbow',
  'left_hip',
  'right_hip',
  'left_knee',
  'right_knee'
];

export const BODY_PART_LABELS = {
  head: 'Head & Brain (Shiras)',
  neck: 'Neck & Cervical (Greeva)',
  chest: 'Chest & Lungs (Uras)',
  upper_back: 'Upper Back & Thoracic Spine',
  stomach: 'Stomach & Epigastrium (Amashaya)',
  lower_back: 'Lower Back & Lumbar (Kati)',
  pelvis: 'Pelvis, Colon & Intestines (Pakwashaya)',
  left_shoulder: 'Left Shoulder Joint',
  right_shoulder: 'Right Shoulder Joint',
  left_upper_arm: 'Left Upper Arm (Bahu)',
  right_upper_arm: 'Right Upper Arm (Bahu)',
  left_elbow: 'Left Elbow Joint',
  right_elbow: 'Right Elbow Joint',
  left_forearm: 'Left Forearm',
  right_forearm: 'Right Forearm',
  left_hand: 'Left Hand (Hasta)',
  right_hand: 'Right Hand (Hasta)',
  left_hip: 'Left Hip Joint',
  right_hip: 'Right Hip Joint',
  left_thigh: 'Left Thigh (Uru)',
  right_thigh: 'Right Thigh (Uru)',
  left_knee: 'Left Knee Joint (Janu)',
  right_knee: 'Right Knee Joint (Janu)',
  left_shin: 'Left Lower Leg (Jangha)',
  right_shin: 'Right Lower Leg (Jangha)',
  left_foot: 'Left Foot (Pada)',
  right_foot: 'Right Foot (Pada)'
};

export const AYURVEDIC_BODY_MAPPINGS = {
  // ==========================================
  // 1. PRIMARY PRAKRITI (Constitutions)
  // ==========================================
  vata: {
    id: 'vata',
    name: 'Vata Prakriti',
    sanskritName: 'वात प्रकृति (Vata)',
    category: 'Primary Prakriti',
    regionTitle: 'Joints, Lower Back, Colon & Nervous System',
    description: 'Classical Ayurveda identifies the colon (Pakwashaya), lumbar spine (Kati), joints (Sandhi), and cranial nervous system as the primary seats and pathways of Vata dosha.',
    highlightedParts: [...JOINT_PARTS, 'lower_back', 'pelvis', 'head'],
    highlightColor: '#38bdf8', // Sky / Air
    emissiveIntensity: 0.85
  },

  pitta: {
    id: 'pitta',
    name: 'Pitta Prakriti',
    sanskritName: 'पित्त प्रकृति (Pitta)',
    category: 'Primary Prakriti',
    regionTitle: 'Stomach, Epigastrium, Liver & Circulatory Core',
    description: "Pitta's foremost anatomical seat is the stomach and upper duodenum (Amashaya), the liver, spleen, and the arterial circulatory system carrying metabolic heat.",
    highlightedParts: ['stomach', 'chest'],
    highlightColor: '#f59e0b', // Amber / Fire
    emissiveIntensity: 0.9
  },

  kapha: {
    id: 'kapha',
    name: 'Kapha Prakriti',
    sanskritName: 'कफ प्रकृति (Kapha)',
    category: 'Primary Prakriti',
    regionTitle: 'Thoracic Chest, Cranial Sinuses & Synovial Joints',
    description: 'The chest (Uras) is the dominant physiological seat of Kapha dosha, along with the head (sinus mucosa) and synovial lubricating fluid residing in the major joints.',
    highlightedParts: ['chest', 'head', ...JOINT_PARTS],
    highlightColor: '#10b981', // Emerald / Water-Earth
    emissiveIntensity: 0.85
  },

  vata_pitta: {
    id: 'vata_pitta',
    name: 'Vata-Pitta Prakriti',
    sanskritName: 'वात-पित्त (Dual Dosha)',
    category: 'Primary Prakriti',
    regionTitle: 'Digestive Core, Intestinal Tract & Articular Joints',
    description: "Combines Pitta's digestive intensity in the stomach and liver with Vata's sensitivity in the intestinal tract, lumbar spine, and articular joints.",
    highlightedParts: ['stomach', 'lower_back', 'pelvis', ...JOINT_PARTS],
    highlightColor: '#a855f7', // Purple / Dual
    emissiveIntensity: 0.85
  },

  pitta_kapha: {
    id: 'pitta_kapha',
    name: 'Pitta-Kapha Prakriti',
    sanskritName: 'पित्त-कफ (Dual Dosha)',
    category: 'Primary Prakriti',
    regionTitle: 'Thoracic Cavity, Upper Digestive Core & Cranial Centers',
    description: "Dual constitution combining Pitta's metabolic drive in the upper abdomen with Kapha's structural reserves and secretions in the chest cavity and head.",
    highlightedParts: ['chest', 'stomach', 'head'],
    highlightColor: '#14b8a6', // Teal
    emissiveIntensity: 0.85
  },

  tridosha: {
    id: 'tridosha',
    name: 'Tridosha / Sama Prakriti',
    sanskritName: 'समत्रिदोष (Balanced)',
    category: 'Primary Prakriti',
    regionTitle: 'Equilibrium Across Entire Physiology',
    description: 'Equally balanced Vata, Pitta, and Kapha maintain harmonious tissue health, vitality (Ojas), and optimal cellular metabolism across every anatomical region.',
    highlightedParts: ALL_BODY_PARTS,
    isWholeBody: true,
    highlightColor: '#06b6d4', // Balanced Cyan
    emissiveIntensity: 0.65
  },

  // ==========================================
  // 2. AGNI (Digestive Fire)
  // ==========================================
  mandagni: {
    id: 'mandagni',
    name: 'Mandagni',
    sanskritName: 'मन्दाग्नि (Sluggish Digestion)',
    category: 'Agni (Digestive Fire)',
    regionTitle: 'Gastric Mucosa & Upper Abdominal Core (Amashaya)',
    description: 'Excess Kapha slows gastric enzymatic breakdown, causing heaviness, sluggish gastric motility, and metabolic stagnation in the stomach and upper abdomen.',
    highlightedParts: ['stomach'],
    highlightColor: '#06b6d4',
    emissiveIntensity: 0.95
  },

  vishamagni: {
    id: 'vishamagni',
    name: 'Vishamagni',
    sanskritName: 'विषमाग्नि (Irregular Digestion)',
    category: 'Agni (Digestive Fire)',
    regionTitle: 'Upper Abdomen & Enteric Intestinal Axis',
    description: 'Fluctuating Vata dosha causes erratic enzyme production, alternating between fast and slow gastric emptying, accompanied by abdominal gas and variable appetite.',
    highlightedParts: ['stomach', 'pelvis'],
    highlightColor: '#38bdf8',
    emissiveIntensity: 0.9
  },

  tikshnagni: {
    id: 'tikshnagni',
    name: 'Tikshnagni',
    sanskritName: 'तीक्ष्णाग्नि (Intense Digestion)',
    category: 'Agni (Digestive Fire)',
    regionTitle: 'Gastric Core, Hepatic Zone & Lower Esophagus',
    description: 'Excess Pitta triggers intense hydrochloric and bile secretion, causing rapid digestion, hunger pangs, acid reflux, and internal thermal burning in the epigastric area.',
    highlightedParts: ['stomach', 'chest'],
    highlightColor: '#ef4444', // Red-amber for acute heat
    emissiveIntensity: 0.95
  },

  samagni: {
    id: 'samagni',
    name: 'Samagni',
    sanskritName: 'समाग्नि (Balanced Digestion)',
    category: 'Agni (Digestive Fire)',
    regionTitle: 'Balanced Gastrointestinal Tract',
    description: 'Balanced doshic activity creates optimal enzymatic secretions, ensuring smooth digestion, nutrient absorption, and comfortable gastric transit throughout the digestive core.',
    highlightedParts: ['stomach', 'pelvis'],
    highlightColor: '#10b981',
    emissiveIntensity: 0.85
  },

  // ==========================================
  // 3. KOSHTHA (Bowel Motility & Elimination)
  // ==========================================
  krura: {
    id: 'krura',
    name: 'Krura Koshtha',
    sanskritName: 'क्रूर कोष्ठ (Hard / Constipated Bowel)',
    category: 'Koshtha (Bowel Pattern)',
    regionTitle: 'Colon, Rectum & Lumbar Elimination Axis',
    description: 'Dominance of dry, rough Vata absorbs moisture in the colon (Pakwashaya), leading to hard stools, infrequent elimination, and tension in the lumbar-sacral spine.',
    highlightedParts: ['pelvis', 'lower_back'],
    highlightColor: '#f97316', // Orange
    emissiveIntensity: 0.9
  },

  madhyama: {
    id: 'madhyama',
    name: 'Madhyama Koshtha',
    sanskritName: 'मध्यम कोष्ठ (Moderate / Regular Bowel)',
    category: 'Koshtha (Bowel Pattern)',
    regionTitle: 'Lower Abdomen & Colorectal Intestines',
    description: 'Balanced bowel motility resulting in smooth, predictable daily elimination with well-formed stools and no significant intestinal discomfort.',
    highlightedParts: ['pelvis'],
    highlightColor: '#10b981',
    emissiveIntensity: 0.85
  },

  mridu: {
    id: 'mridu',
    name: 'Mridu Koshtha',
    sanskritName: 'मृदु कोष्ठ (Soft / Sensitive Bowel)',
    category: 'Koshtha (Bowel Pattern)',
    regionTitle: 'Small Intestines & Enteric Mucosa',
    description: 'Elevated Pitta produces liquid and sharp qualities in the digestive tract, resulting in fast bowel transit, loose stools, and sensitivity to milk, oils, or mild spices.',
    highlightedParts: ['stomach', 'pelvis'],
    highlightColor: '#eab308', // Warm Yellow
    emissiveIntensity: 0.9
  },

  // ==========================================
  // 4. DASHAVIDHA PARIKSHA: BALA (Physical Strength)
  // ==========================================
  bala_pravara: {
    id: 'bala_pravara',
    name: 'Pravara Bala',
    sanskritName: 'प्रवर बल (High Stamina & Vitality)',
    category: 'Dashavidha: Bala',
    regionTitle: 'Chest, Back & Locomotor Musculature',
    description: 'Reflects robust muscle tissue (Mamsa Dhatu) and abundant reserve energy (Ojas), giving exceptional physical stamina, postural vigor, and strong natural immunity.',
    highlightedParts: ['chest', 'upper_back', 'left_upper_arm', 'right_upper_arm', 'left_thigh', 'right_thigh'],
    highlightColor: '#10b981',
    emissiveIntensity: 0.9
  },

  bala_madhyama: {
    id: 'bala_madhyama',
    name: 'Madhyama Bala',
    sanskritName: 'मध्यम बल (Moderate Stamina)',
    category: 'Dashavidha: Bala',
    regionTitle: 'Upper Trunk & Proximal Limbs',
    description: 'Reflects balanced physical endurance and moderate tissue strength, handling regular daily physical tasks with adequate rest and nourishment.',
    highlightedParts: ['chest', 'left_upper_arm', 'right_upper_arm', 'left_thigh', 'right_thigh'],
    highlightColor: '#06b6d4',
    emissiveIntensity: 0.85
  },

  bala_avara: {
    id: 'bala_avara',
    name: 'Avara Bala',
    sanskritName: 'अवर बल (Low / Delicate Stamina)',
    category: 'Dashavidha: Bala',
    regionTitle: 'Axial Spine & Central Postural Core',
    description: 'Delicate physical reserves and lower muscular tone, where the spinal core quickly feels fatigue from exertion, requiring gentle activities and restorative tonics.',
    highlightedParts: ['chest', 'upper_back', 'lower_back'],
    highlightColor: '#f59e0b',
    emissiveIntensity: 0.85
  },

  // ==========================================
  // 4. DASHAVIDHA PARIKSHA: SATMYA (Adaptability)
  // ==========================================
  satmya_pravara: {
    id: 'satmya_pravara',
    name: 'Pravara Satmya',
    sanskritName: 'प्रवर सात्म्य (Universal Adaptability)',
    category: 'Dashavidha: Satmya',
    regionTitle: 'Gastrointestinal & Metabolic Assimilation Core',
    description: 'High adaptive capacity (Oka-Satmya) allowing the body and metabolic enzymes to comfortably assimilate diverse foods, seasonal shifts, and environmental variations.',
    highlightedParts: ['stomach', 'pelvis'],
    highlightColor: '#10b981',
    emissiveIntensity: 0.9
  },

  satmya_madhyama: {
    id: 'satmya_madhyama',
    name: 'Madhyama Satmya',
    sanskritName: 'मध्यम सात्म्य (Moderate Adaptability)',
    category: 'Dashavidha: Satmya',
    regionTitle: 'Gastric Digestive Center',
    description: 'Balanced tolerance to accustomed foods and standard dietary routines, with minor sensitivity during unaccustomed travel or sudden dietary alterations.',
    highlightedParts: ['stomach'],
    highlightColor: '#06b6d4',
    emissiveIntensity: 0.85
  },

  satmya_avara: {
    id: 'satmya_avara',
    name: 'Avara Satmya',
    sanskritName: 'अवर सात्म्य (Restricted Adaptability)',
    category: 'Dashavidha: Satmya',
    regionTitle: 'Sensitive Gastrointestinal Mucosa',
    description: 'Sensitive digestive response that readily experiences allergic reactions or indigestion from unfamiliar foods, demanding wholesome and consistent home nutrition.',
    highlightedParts: ['stomach', 'pelvis'],
    highlightColor: '#f59e0b',
    emissiveIntensity: 0.85
  },

  // ==========================================
  // 4. DASHAVIDHA PARIKSHA: NIDRA (Sleep Pattern)
  // ==========================================
  nidra_sukha: {
    id: 'nidra_sukha',
    name: 'Sukha Nidra',
    sanskritName: 'सुख निद्रा (Sound / Restful Sleep)',
    category: 'Dashavidha: Nidra',
    regionTitle: 'Cranial & Neuro-Pineal Centers',
    description: 'Harmonious sensory retraction (Pratyahara) and balanced calming neurotransmission, providing deep, restorative sleep and clear morning cognitive alertness.',
    highlightedParts: ['head', 'neck'],
    highlightColor: '#10b981',
    emissiveIntensity: 0.9
  },

  nidra_alpa: {
    id: 'nidra_alpa',
    name: 'Alpa Nidra',
    sanskritName: 'अल्प निद्रा (Light / Disturbed Sleep)',
    category: 'Dashavidha: Nidra',
    regionTitle: 'Cranial Nervous System & Mental Faculty (Manas)',
    description: 'Heightened Vata agitation and mental activity (Rajas) prevent the nervous system from fully relaxing, resulting in light, interrupted sleep and early waking.',
    highlightedParts: ['head'],
    highlightColor: '#38bdf8',
    emissiveIntensity: 0.95
  },

  nidra_ati: {
    id: 'nidra_ati',
    name: 'Ati Nidra',
    sanskritName: 'अति निद्रा (Excessive Sleep / Somnolence)',
    category: 'Dashavidha: Nidra',
    regionTitle: 'Cranio-Thoracic Heaviness & Lethargy Centers',
    description: 'Elevated Kapha and mental inertia (Tamas) generate a sensation of heaviness in the head and chest, prompting prolonged sleep and sluggish daytime awakening.',
    highlightedParts: ['head', 'neck', 'chest'],
    highlightColor: '#a855f7',
    emissiveIntensity: 0.85
  }
};

/**
 * Lookup helper returning full body mapping object for any given option ID.
 */
export function getBodyMapping(optionId) {
  if (!optionId) return null;
  return AYURVEDIC_BODY_MAPPINGS[optionId] || null;
}
