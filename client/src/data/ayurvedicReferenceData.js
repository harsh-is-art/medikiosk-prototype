/**
 * Comprehensive classical Ayurvedic reference data for patient education.
 * Maps every constitution and functional parameter to 4-6 commonly associated symptoms,
 * tendencies, and health conditions in patient-friendly language.
 */

export const AYURVEDIC_REFERENCE_DATA = {
  // ==========================================
  // 1. PRIMARY PRAKRITI (Body Constitution)
  // ==========================================
  vata: {
    id: 'vata',
    titleKey: 'prakritiVata',
    dosha: 'Vata (Air & Ether / वायु और आकाश)',
    symptoms: {
      en: [
        'Anxiety, nervousness, and a restless, overactive mind',
        'Difficulty falling asleep or light, easily broken sleep',
        'Joint stiffness, cracking knees/ankles, and dry joint discomfort',
        'Dry, rough skin, chapped lips, brittle nails, and dry hair',
        'Irregular appetite with variable, spastic digestion',
        'Frequent gas, bloating, and tendency toward hard, dry stools'
      ],
      hi: [
        'चिंता, घबराहट और मन में निरंतर बेचैनी या अत्यधिक विचार',
        'नींद आने में कठिनाई या हल्की व बार-बार टूटने वाली नींद',
        'जोड़ों में अकड़न, कट-कट की आवाज और सूखापन',
        'रूखी व बेजान त्वचा, फटे होंठ और रूखे बाल',
        'अनियमित भूख और कभी धीमा तो कभी तेज पाचन',
        'पेट में गैस, अफारा और कड़े मल (कब्ज) की समस्या'
      ]
    }
  },

  pitta: {
    id: 'pitta',
    titleKey: 'prakritiPitta',
    dosha: 'Pitta (Fire & Water / अग्नि और जल)',
    symptoms: {
      en: [
        'Acid reflux, sour belching, and acute heartburn (Amlapitta)',
        'Intolerance to hot weather, excessive sweating, and strong body heat',
        'Skin redness, acne breakouts, hives, and inflammatory rashes',
        'Short temper, impatience, and stress-triggered throbbing headaches',
        'Frequent loose bowel movements with a burning sensation',
        'Intense, urgent hunger causing weakness or anger if meals are delayed'
      ],
      hi: [
        'सीने व पेट में जलन, खट्टी डकारें और एसिडिटी (अम्लपित्त)',
        'गर्मी सहन न होना, अत्यधिक पसीना आना और शरीर में तपन',
        'त्वचा पर लाल चकत्ते, मुंहासे और खुजली वाली एलर्जी',
        'जल्दी गुस्सा आना, अधीरता और तनाव से तेज सिरदर्द',
        'दिन में कई बार ढीला शौच और मलत्याग के समय जलन',
        'तेज भूख लगना और समय पर भोजन न मिलने पर कमजोरी या चिड़चिड़ापन'
      ]
    }
  },

  kapha: {
    id: 'kapha',
    titleKey: 'prakritiKapha',
    dosha: 'Kapha (Earth & Water / पृथ्वी और जल)',
    symptoms: {
      en: [
        'Sluggish metabolism, heavy digestion, and feeling sleepy after meals',
        'Easy, rapid weight gain with significant difficulty losing weight',
        'Chronic sinus congestion, excess phlegm, and morning throat clearing',
        'Waking up feeling unrefreshed, heavy, and lethargic',
        'Fluid retention, puffy face/eyelids, and swelling in the ankles',
        'Thick white coating on the tongue with low morning thirst and appetite'
      ],
      hi: [
        'धीमा चयापचय (मेटाबॉलिज्म), भोजन के बाद पेट भारी होना और आलस्य',
        'तेजी से वजन बढ़ना और वजन घटाने में बहुत कठिनाई होना',
        'साइनस, लगातार कफ-बलगम बनना और सुबह बार-बार गला साफ करना',
        'सुबह उठने पर शरीर में भारीपन, सुस्ती और ताजगी महसूस न होना',
        'शरीर में पानी भरना (वॉटर रिटेंशन), चेहरे व पैरों में सूजन',
        'जीभ पर सफेद मैल जमना और सुबह भूख व प्यास बहुत कम लगना'
      ]
    }
  },

  vata_pitta: {
    id: 'vata_pitta',
    titleKey: 'prakritiVataPitta',
    dosha: 'Vata-Pitta (Dual Dosha / द्विदोषज)',
    symptoms: {
      en: [
        'Fluctuating digestive fire: intense hunger alternating with sudden gas and acidity',
        'Mental overdrive and perfectionism leading to nervous exhaustion and burnout',
        'Skin sensitive to both dry winter winds and hot summer sun',
        'Joint pain exacerbated by cold weather with localized burning heat',
        'Restless sleep frequently interrupted by overheating or night sweats'
      ],
      hi: [
        'उतार-चढ़ाव वाला पाचन: कभी तेज भूख तो कभी अचानक गैस व एसिडिटी',
        'अत्यधिक मानसिक तनाव व काम के दबाव से तंत्रिका तंत्र में थकावट (बर्नआउट)',
        'सर्दियों में अत्यधिक रूखी त्वचा और गर्मियों में लाल चकत्ते व घमौरियां',
        'जोड़ों में दर्द जो ठंड में बढ़ता है और कभी-कभी जलन भी होती है',
        'बेचैन नींद जो शरीर में गर्मी लगने या पसीना आने से टूटती है'
      ]
    }
  },

  pitta_kapha: {
    id: 'pitta_kapha',
    titleKey: 'prakritiPittaKapha',
    dosha: 'Pitta-Kapha (Dual Dosha / द्विदोषज)',
    symptoms: {
      en: [
        'Strong appetite coupled with slow gastric clearance and prolonged fullness',
        'Heavy, sturdy physique with predisposition to high cholesterol and blood pressure',
        'Oily skin prone to cystic acne, inflammatory boils, and greasy hair',
        'Sinus congestion accompanied by hot, irritated throat or acid reflux',
        'Morning sluggishness that transitions into midday irritability or overheating'
      ],
      hi: [
        'भूख बहुत तेज लगना लेकिन पाचन धीमा होना और पेट देर तक भरा रहना',
        'मजबूत कद-काठी लेकिन कोलेस्ट्रॉल व ब्लड प्रेशर बढ़ने की प्रवृत्ति',
        'तैलीय त्वचा, गहरे मुंहासे, फुंसियां और चिपचिपे बाल',
        'साइनस और कफ के साथ-साथ गले में जलन और खट्टी डकारें आना',
        'सुबह उठने पर सुस्ती लेकिन दोपहर होते-होते गर्मी और चिड़चिड़ाहट'
      ]
    }
  },

  tridosha: {
    id: 'tridosha',
    titleKey: 'prakritiTridosha',
    dosha: 'Sama / Tridosha (Equilibrium / त्रिदोष साम्यावस्था)',
    symptoms: {
      en: [
        'Balanced, predictable hunger and smooth daily digestion',
        'Consistent energy levels throughout morning, afternoon, and evening',
        'Regular, effortless bowel movements every morning without straining',
        'Comfortable tolerance to shifting seasons and diverse foods',
        'Deep, restorative sleep and stable emotional resilience'
      ],
      hi: [
        'संतुलित व समय पर भूख लगना और भोजन का सहज पाचन होना',
        'दिनभर ऊर्जा का स्तर स्थिर रहना, बिना किसी अकारण थकावट के',
        'रोजाना सुबह बिना किसी परेशानी के नियमित व साफ शौच होना',
        'मौसम के बदलाव और विभिन्न प्रकार के भोजन को आसानी से सहन कर लेना',
        'गहरी व आरामदायक नींद और भावनात्मक संतुलन बने रहना'
      ]
    }
  },

  // ==========================================
  // 2. AGNI (Digestive Fire / Metabolism)
  // ==========================================
  mandagni: {
    id: 'mandagni',
    level: 1,
    titleKey: 'agniMandagni',
    name: 'Mandagni (Sluggish Metabolism / मंदाग्नि)',
    symptoms: {
      en: [
        'Persistent heaviness, bloating, and dull fullness for 4-6 hours post-meal',
        'Weak or absent appetite; frequently skipping meals without feeling hungry',
        'Coated tongue with sticky white metabolic toxins (Ama accumulation)',
        'Excessive daytime sleepiness and lethargy shortly after eating',
        'Slow weight gain even with moderate food intake'
      ],
      hi: [
        'भोजन के बाद 4-6 घंटे तक पेट में भारीपन, अफारा और सुस्ती बने रहना',
        'भूख बहुत कम लगना या भोजन का समय बीत जाने पर भी भूख न लगना',
        'जीभ पर सफेद चिपचिपा मैल जमना (आम दोष का संचय)',
        'खाना खाने के तुरंत बाद बहुत नींद आना और शरीर शिथिल हो जाना',
        'सामान्य या कम भोजन करने पर भी धीरे-धीरे वजन बढ़ते जाना'
      ]
    }
  },

  vishamagni: {
    id: 'vishamagni',
    level: 2,
    titleKey: 'agniVishamagni',
    name: 'Vishamagni (Irregular & Variable / विषमाग्नि)',
    symptoms: {
      en: [
        'Erratic appetite: voracious hunger one day, complete lack of appetite the next',
        'Severe flatulence, sharp cramping, and rumbling intestinal noises',
        'Alternating bowel patterns: hard constipation alternating with sudden loose stools',
        'Dryness in mouth, dry throat, and frequent gas distention after meals',
        'Gut discomfort triggering nervousness, mood swings, or light-headedness'
      ],
      hi: [
        'अनियमित भूख: कभी अचानक बहुत तेज भूख लगना तो कभी बिल्कुल न लगना',
        'पेट में तेज गैस बनना, मरोड़ उठना और आंतों में गुड़गुड़ाहट होना',
        'मल की अनियमितता: कभी कड़ा व सूखा मल (कब्ज) तो कभी अचानक दस्त',
        'मुंह व गले में सूखापन और भोजन के बाद पेट फूलना',
        'पेट की खराबी के कारण घबराहट, बेचैनी और चिड़चिड़ापन होना'
      ]
    }
  },

  tikshnagni: {
    id: 'tikshnagni',
    level: 3,
    titleKey: 'agniTikshnagni',
    name: 'Tikshnagni (Hyperactive & Intense / तीक्ष्णाग्नि)',
    symptoms: {
      en: [
        'Intense, ravenous hunger; severe irritability, headache, or shaking if food is delayed',
        'Frequent burning in the upper abdomen, esophagus, and throat',
        'Excessive unquenchable thirst and feeling of intense internal heat',
        'Urgent, loose, or burning bowel movements 2-3 times daily',
        'Predisposition to gastritis, gastric hyperacidity, and peptic discomfort'
      ],
      hi: [
        'अत्यधिक तीव्र भूख: खाना मिलने में देरी होने पर सिरदर्द, कंपकंपी या गुस्सा आना',
        'पेट के ऊपरी हिस्से, छाती और गले में लगातार जलन होना',
        'बार-बार बहुत तेज प्यास लगना और शरीर में अत्यधिक गर्मी महसूस होना',
        'दिन में 2-3 बार शौच जाना और मलत्याग के दौरान जलन होना',
        'गैस्ट्राइटिस, सीने में तेज खट्टापन और अल्सर जैसी समस्याएं होना'
      ]
    }
  },

  samagni: {
    id: 'samagni',
    level: 4,
    titleKey: 'agniSamagni',
    name: 'Samagni (Optimal & Balanced / समाग्नि)',
    symptoms: {
      en: [
        'Smooth, comfortable digestion of wholesome meals within 3-4 hours',
        'Healthy hunger returning naturally at appropriate regular meal times',
        'No unpleasant post-meal symptoms like acidity, gas, nausea, or heaviness',
        'Clean pink tongue and fresh breath indicating absence of toxic buildup',
        'Lightness, mental clarity, and sustained vitality following nourishment'
      ],
      hi: [
        'भोजन का 3-4 घंटे के अंदर बिना किसी परेशानी के सहजता से पच जाना',
        'सही समय पर स्वाभाविक रूप से अच्छी व साफ भूख लगना',
        'भोजन के बाद गैस, जलन, भारीपन या उल्टी जैसा महसूस न होना',
        'जीभ साफ व गुलाबी रहना, जो पेट में टॉक्सिन्स (आम) न होने का संकेत है',
        'खाना खाने के बाद शरीर में ताजगी, हल्कापन और स्फूर्ति महसूस होना'
      ]
    }
  },

  // ==========================================
  // 3. KOSHTHA (Bowel Evacuation Pattern)
  // ==========================================
  krura: {
    id: 'krura',
    titleKey: 'koshthaKrura',
    name: 'Krura (Constipation Tendency / क्रूर कोष्ठ)',
    symptoms: {
      en: [
        'Hard, dry, small pellet-like stools requiring significant straining',
        'Bowel movement occurs only once every 2 to 3 days',
        'Persistent feeling of incomplete evacuation and heavy rectal pressure',
        'High susceptibility to painful hemorrhoids (piles), anal fissures, or rectal bleeding',
        'Requires strong warm fluids, Triphala, or laxatives to initiate a bowel movement'
      ],
      hi: [
        'कड़ा, सूखा व गांठदार मल, जिसे त्यागने के लिए बहुत जोर लगाना पड़े',
        '२ से ३ दिनों में केवल एक बार ही शौच हो पाना',
        'शौच के बाद भी पेट पूरी तरह साफ न होने का भारी अहसास रहना',
        'बवासीर (पाइल्स), फिशर या मलत्याग में दर्द व खून आने का अधिक जोखिम',
        'बिना गर्म पानी, त्रिफला या दस्तावर दवा (रेचक) के पेट साफ न होना'
      ]
    }
  },

  madhyama: {
    id: 'madhyama',
    titleKey: 'koshthaMadhyama',
    name: 'Madhyama (Normal & Regular / मध्यम कोष्ठ)',
    symptoms: {
      en: [
        'Effortless, complete daily bowel movement once every morning',
        'Well-formed, smooth cylindrical stool without straining or pain',
        'Bowel rhythm easily maintained with balanced home food and normal water intake',
        'No burning sensation, urgency, or abnormal rectal discomfort',
        'Leaves the patient feeling light, refreshed, and comfortable for the day'
      ],
      hi: [
        'प्रतिदिन सुबह बिना किसी जोर या परेशानी के एक बार साफ शौच होना',
        'मल सामान्य, बंधा हुआ और चिकना होना, बिना किसी दर्द के',
        'सामान्य खान-पान और पानी पीने से ही पेट का सही समय पर साफ होना',
        'मलद्वार में किसी प्रकार की जलन, खुजली या मरोड़ न होना',
        'शौच के बाद पेट एकदम हल्का और पूरा दिन आरामदायक महसूस होना'
      ]
    }
  },

  mridu: {
    id: 'mridu',
    titleKey: 'koshthaMridu',
    name: 'Mridu (Soft & Sensitive / मृदु कोष्ठ)',
    symptoms: {
      en: [
        'Frequent soft, semi-solid, or unformed stools 2 to 3 times daily',
        'Immediate bowel evacuation triggered by drinking milk, warm water, or sugar',
        'High sensitivity to spicy, oily, sour, or unfamiliar outside foods',
        'Tendency toward sudden urgent calls to the toilet after meals',
        'Susceptibility to dehydration, electrolyte loss, and fatigue during loose episodes'
      ],
      hi: [
        'दिन में 2 से 3 बार पतला, नरम या बिना बंधा हुआ मल आना',
        'दूध, गुनगुना पानी, मुनक्का या थोड़ी सी चिकनाई लेने पर भी तुरंत दस्त लगना',
        'मसालेदार, तला-भुना या बाहर का खाना खाने पर पेट तुरंत खराब होना',
        'खाना खाते ही तुरंत शौच जाने की तीव्र इच्छा (अर्जेन्सी) होना',
        'दस्त लगने पर जल्दी कमजोरी, डिहाइड्रेशन और थकान महसूस होना'
      ]
    }
  },

  // ==========================================
  // 4. DASHAVIDHA PARIKSHA INDICATORS
  // ==========================================

  // --- Bala (Physical Stamina & Immunity) ---
  bala_pravara: {
    id: 'bala_pravara',
    indicator: 'Bala',
    titleKey: 'balaLabel',
    valueLabel: 'Pravara (High Stamina / प्रवर बल)',
    symptoms: {
      en: [
        'High resistance to common viral infections, seasonal colds, and flu',
        'Strong physical endurance: capable of sustained physical work without exhaustion',
        'Swift, robust recovery and tissue repair following illnesses or physical exertion',
        'Well-developed muscle tone, steady joint stability, and healthy vitality (Ojas)'
      ],
      hi: [
        'मौसमी सर्दी-जुकाम, वायरल संक्रमण और बीमारियों से लड़ने की उत्तम रोग प्रतिरोधक क्षमता',
        'कठिन शारीरिक परिश्रम और व्यायाम करने पर भी जल्दी न थकने की अच्छी सहनशक्ति',
        'किसी भी बीमारी या चोट के बाद शरीर का बहुत तेजी से स्वस्थ होना',
        'मांसपेशियों में मजबूती, जोड़ों में स्थिरता और चेहरे पर प्राकृतिक चमक (ओज)'
      ]
    }
  },

  bala_madhyama: {
    id: 'bala_madhyama',
    indicator: 'Bala',
    titleKey: 'balaLabel',
    valueLabel: 'Madhyama (Medium Stamina / मध्यम बल)',
    symptoms: {
      en: [
        'Average physical stamina sufficient for routine daily activities and moderate work',
        'Fatigue occurs only following unaccustomed heavy exertion or continuous stress',
        'Standard recovery timeline from seasonal infections with basic rest and care',
        'Stable vitality when maintaining consistent sleep and balanced meals'
      ],
      hi: [
        'दैनिक दिनचर्या और सामान्य काम-काज के लिए पर्याप्त औसत शारीरिक ताकत',
        'अत्यधिक भागदौड़ या भारी शारीरिक श्रम करने पर ही थकावट का अहसास होना',
        'सामान्य मौसमी बीमारियों से आराम और संतुलित आहार से ठीक हो जाना',
        'नियमित दिनचर्या और अच्छी नींद लेने पर स्वास्थ्य और ऊर्जा बनी रहना'
      ]
    }
  },

  bala_avara: {
    id: 'bala_avara',
    indicator: 'Bala',
    titleKey: 'balaLabel',
    valueLabel: 'Avara (Low Stamina / हीन / अवर बल)',
    symptoms: {
      en: [
        'Easily fatigued by minor exertion such as climbing stairs or short walking',
        'High vulnerability to recurrent seasonal infections, coughs, and low vitality',
        'Prolonged convalescence and slow, drawn-out recovery from minor illnesses',
        'Weak muscle tone, persistent body aches, and low physical reserves'
      ],
      hi: [
        'थोड़ा सा चलने या सीढ़ियां चढ़ने पर भी जल्दी सांस फूलना और अत्यधिक थक जाना',
        'बार-बार मौसमी बुखार, जुकाम, खांसी और संक्रमण की चपेट में आ जाना',
        'छोटी सी बीमारी से भी उबरने में कई हफ्ते लग जाना और कमजोरी बने रहना',
        'मांसपेशियों में कमजोरी, बदन दर्द और हमेशा ऊर्जा की कमी महसूस होना'
      ]
    }
  },

  // --- Satmya (Dietary & Environmental Adaptability) ---
  satmya_pravara: {
    id: 'satmya_pravara',
    indicator: 'Satmya',
    titleKey: 'satmyaLabel',
    valueLabel: 'Pravara (Good Adaptability / प्रवर सात्म्य)',
    symptoms: {
      en: [
        'Effortlessly tolerates diverse cuisines, different regional spices, and sudden dietary shifts',
        'High adaptability to traveling across changing climates, altitudes, and water sources',
        'Rarely suffers from food intolerances, traveler\'s diarrhea, or digestive shock',
        'Equally comfortable digesting all six Ayurvedic tastes (sweet, sour, salty, pungent, bitter, astringent)'
      ],
      hi: [
        'विभिन्न प्रकार के भोजन, अलग-अलग मसाले और नया आहार आसानी से पच जाना',
        'यात्रा के दौरान पानी बदलने या मौसम व स्थान बदलने पर भी बीमार न पड़ना',
        'फूड एलर्जी, बदहजमी या पेट खराब होने की समस्या बहुत ही कम होना',
        'सभी छः प्रकार के रसों (मीठा, खट्टा, नमकीन, तीखा, कड़वा, कसैला) को पचाने की अच्छी क्षमता'
      ]
    }
  },

  satmya_madhyama: {
    id: 'satmya_madhyama',
    indicator: 'Satmya',
    titleKey: 'satmyaLabel',
    valueLabel: 'Madhyama (Mixed Adaptability / मध्यम सात्म्य)',
    symptoms: {
      en: [
        'Best suited to familiar regional and seasonal foods eaten at regular hours',
        'Mild temporary indigestion, gas, or acidity when exposed to unfamiliar spicy or oily food',
        'Tolerates moderate weather changes but requires adjustment time when traveling',
        'Remains healthy and stable when adhering to wholesome, traditional diet habits'
      ],
      hi: [
        'अपने क्षेत्र के पारंपरिक व जाने-पहचाने भोजन से स्वास्थ्य एकदम सही रहना',
        'ज्यादा तीखा, भारी या बाहर का नया खाना खाने पर कभी-कभार गैस या एसिडिटी होना',
        'मौसम में सामान्य बदलाव को सहन कर लेना लेकिन बड़े बदलाव में थोड़ी सावधानी जरूरी होना',
        'नियमित समय पर घर का सादा खाना खाने से पाचन व शरीर पूर्णतः स्वस्थ रहना'
      ]
    }
  },

  satmya_avara: {
    id: 'satmya_avara',
    indicator: 'Satmya',
    titleKey: 'satmyaLabel',
    valueLabel: 'Avara (Poor Adaptability / अवर सात्म्य)',
    symptoms: {
      en: [
        'Highly sensitive digestive system prone to immediate upset from minor dietary deviations',
        'Frequent food sensitivities, allergies, or acute reactions to dairy, gluten, or spices',
        'Water or climate changes during travel rapidly trigger diarrhea, skin hives, or cold',
        'Strictly requires bland, simple, familiar foods (Ekrasa satmya tendency)'
      ],
      hi: [
        'अत्यधिक संवेदनशील पाचन तंत्र, जहां थोड़ा सा भी खान-पान बदलने पर पेट खराब हो जाए',
        'फूड एलर्जी, दूध या तेल-मसाले से तुरंत बदहजमी और पेट में दर्द होना',
        'सफर में पानी बदलने या ठंडी-गर्म हवा लगने से तुरंत जुकाम, दस्त या खुजली होना',
        'केवल बहुत हल्का, उबला और जाना-पहचाना सादा भोजन ही अनुकूल आना'
      ]
    }
  },

  // --- Nidra (Sleep Quality) ---
  nidra_sukha: {
    id: 'nidra_sukha',
    indicator: 'Nidra',
    titleKey: 'nidraLabel',
    valueLabel: 'Sukha (Restful Sleep / सुख निद्रा)',
    symptoms: {
      en: [
        'Falls asleep easily and naturally within 15-20 minutes of going to bed',
        'Enjoys 6 to 8 hours of deep, uninterrupted, restful sleep without night disturbances',
        'Wakes up alert, mentally clear, and naturally refreshed without morning fatigue',
        'Supports healthy immunity, optimal tissue regeneration, and stable mood'
      ],
      hi: [
        'बिस्तर पर जाने के 15-20 मिनट के भीतर स्वाभाविक रूप से गहरी नींद आ जाना',
        'रातभर बिना किसी बाधा या बेचैनी के 6 से 8 घंटे की गहरी व शांत नींद',
        'सुबह बिना किसी अलार्म या सुस्ती के एकदम तरोताजा, प्रसन्न और ऊर्जावान उठना',
        'अच्छी नींद के कारण शरीर में स्फूर्ति, उत्तम पाचन और मन शांत बना रहना'
      ]
    }
  },

  nidra_alpa: {
    id: 'nidra_alpa',
    indicator: 'Nidra',
    titleKey: 'nidraLabel',
    valueLabel: 'Alpa (Disturbed / Insomnia / अल्प निद्रा)',
    symptoms: {
      en: [
        'Difficulty falling asleep (sleep-onset insomnia) accompanied by racing thoughts and worry',
        'Light, fragile sleep frequently broken by slight noises or physical discomfort',
        'Waking up repeatedly during the night and struggling to fall back asleep',
        'Daytime exhaustion, brain fog, dark undereye circles, and tension headaches'
      ],
      hi: [
        'बिस्तर पर करवटें बदलते रहना, दिमाग में विचार चलना और देर रात तक नींद न आना',
        'बहुत हल्की नींद, जो जरा सी आहट या आवाज होने पर भी तुरंत खुल जाए',
        'रात में 2-3 बार नींद टूटना और फिर दोबारा सोने में बहुत परेशानी होना',
        'दिनभर आंखों में जलन, सिर भारी रहना, चिड़चिड़ापन और लगातार थकान महसूस होना'
      ]
    }
  },

  nidra_ati: {
    id: 'nidra_ati',
    indicator: 'Nidra',
    titleKey: 'nidraLabel',
    valueLabel: 'Ati (Excessive Sleep / अति निद्रा)',
    symptoms: {
      en: [
        'Sleeping 9-10+ hours regularly with severe difficulty getting out of bed in the morning',
        'Persistent morning grogginess, heavy head, and brain fog that lasts for hours',
        'Overwhelming daytime sleepiness and urge to nap, especially after meals (Tandra)',
        'Sluggish lymphatic drainage, fluid retention, low motivation, and slowed reflexes'
      ],
      hi: [
        'रोजाना 9-10 घंटे से अधिक सोना और सुबह उठने का बिल्कुल मन न करना',
        'उठने के घंटों बाद तक सिर भारी रहना, आंखों में सुस्ती और आलस्य बने रहना',
        'दिन में बार-बार झपकी आना, विशेषकर दोपहर का भोजन करने के बाद तेज नींद आना',
        'शरीर में भारीपन, सुस्ती, काम करने में मन न लगना और वजन बढ़ने की प्रवृत्ति'
      ]
    }
  }
};

/**
 * Helper to fetch localized reference symptoms and metadata.
 * Uses current language with Hindi/English fallback.
 */
export function getAyurvedicInfo(optionId, lang = 'en', t) {
  const data = AYURVEDIC_REFERENCE_DATA[optionId];
  if (!data) return null;

  // Retrieve symptoms for given language, or fallback to Hindi or English
  let symptomsList = data.symptoms[lang] || data.symptoms['en'] || data.symptoms['hi'] || [];

  return {
    id: data.id,
    heading: t ? t('ayushAssociatedHeading') : 'Commonly associated with:',
    disclaimer: t ? t('ayushDisclaimer') : 'This is general Ayurvedic reference information and not a diagnosis.',
    symptoms: symptomsList,
    name: t && data.titleKey ? t(data.titleKey) : data.id
  };
}
