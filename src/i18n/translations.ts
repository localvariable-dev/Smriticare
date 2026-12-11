import type { LanguageCode, LocalizedText } from '../types/smriti';

export const LANGUAGE_LABELS: Record<LanguageCode, string> = {
  en: 'English',
  hi: 'हिन्दी',
  mr: 'मराठी',
};

export const LANGUAGE_SHORT: Record<LanguageCode, string> = {
  en: 'EN',
  hi: 'हिं',
  mr: 'मर',
};

export function t(text: LocalizedText, lang: LanguageCode): string {
  return text[lang] || text.en;
}

export const UI_COPY = {
  appName: {
    en: 'Smriti-Care',
    hi: 'स्मृति-केयर',
    mr: 'स्मृती-केअर',
  },
  elderModeSubtitle: {
    en: 'Your Gentle Companion',
    hi: 'आपका स्नेही साथी',
    mr: 'तुमचा आपुलकीचा सोबती',
  },
  stepOf: {
    en: 'Step',
    hi: 'कदम',
    mr: 'पाऊल',
  },
  of: {
    en: 'of',
    hi: 'में से',
    mr: 'पैकी',
  },
  listenAgain: {
    en: 'Listen again',
    hi: 'फिर से सुनें',
    mr: 'पुन्हा ऐका',
  },
  speakPrompt: {
    en: 'Tap orb to hear me',
    hi: 'सुनने के लिए गोले को छुएं',
    mr: 'ऐकण्यासाठी गोलावर स्पर्श करा',
  },
  voiceSpeaking: {
    en: 'Speaking softly…',
    hi: 'प्यार से बोल रहे हैं…',
    mr: 'हळुवार बोलत आहे…',
  },
  voiceListening: {
    en: 'Listening… say Yes, No, or Next',
    hi: 'सुन रहे हैं… हाँ, नहीं, या आगे बोलें',
    mr: 'ऐकत आहे… हो, नाही किंवा पुढे बोला',
  },
  yesReady: {
    en: 'Yes, let us begin',
    hi: 'हाँ, शुरू करें',
    mr: 'हो, सुरुवात करूया',
  },
  notNow: {
    en: 'Not right now',
    hi: 'अभी नहीं',
    mr: 'आता नको',
  },
  nextStep: {
    en: 'Next',
    hi: 'आगे बढ़ें',
    mr: 'पुढे चला',
  },
  yesTookIt: {
    en: 'Yes, I took it',
    hi: 'हाँ, मैंने ले लिया',
    mr: 'हो, मी घेतलं',
  },
  remindLater: {
    en: 'Remind me in 15 min',
    hi: '15 मिनट बाद याद दिलाएं',
    mr: '१५ मिनिटांनी आठवण करा',
  },
  chooseAnotherActivity: {
    en: 'Choose another activity',
    hi: 'कोई और गतिविधि चुनें',
    mr: 'दुसरा उपक्रम निवडा',
  },
  backToWelcome: {
    en: 'Back to start',
    hi: 'शुरुआत पर लौटें',
    mr: 'सुरुवातीला या',
  },
  greetingMorning: {
    en: 'Good morning',
    hi: 'सुप्रभात',
    mr: 'शुभ सकाळ',
  },
  greetingAfternoon: {
    en: 'Peaceful afternoon',
    hi: 'शुभ दोपहर',
    mr: 'शुभ दुपार',
  },
  greetingEvening: {
    en: 'Calm evening',
    hi: 'शुभ संध्या',
    mr: 'शुभ संध्याकाळ',
  },
  welcomeTitle: {
    en: 'How are you feeling today?',
    hi: 'आज आप कैसा महसूस कर रहे हैं?',
    mr: 'आज तुम्हाला कसं वाटतंय?',
  },
  welcomeBody: {
    en: 'Take a slow breath with me. Whenever you feel ready, we can check your morning water and play one calm game together.',
    hi: 'मेरे साथ एक गहरी, शांत सांस लें। जब आप तैयार हों, हम पानी की याद और एक आसान खेल साथ करेंगे।',
    mr: 'माझ्यासोबत एक शांत श्वास घ्या. तुम्हाला तयार वाटेल तेव्हा आपण पाणी पिण्याची आठवण आणि एक सोपा खेळ एकत्र खेळूया.',
  },
  activityPickerTitle: {
    en: 'What would you like to do together?',
    hi: 'आज हम साथ में क्या करें?',
    mr: 'आज आपण एकत्र काय करायचं?',
  },
  activityPickerSub: {
    en: 'Pick any one calm card below — no rush at all.',
    hi: 'नीचे से कोई भी एक आरामदायक कार्ड चुनें — कोई जल्दी नहीं है।',
    mr: 'खालीलपैकी कोणताही एक शांत उपक्रम निवडा — अजिबात घाई नाही.',
  },
  // Domains & Games
  gameAuditoryTitle: {
    en: 'Tabla & Harmonium Echo',
    hi: 'तबला और हारमोनियम धुन',
    mr: 'तबला आणि हार्मोनियम सूर',
  },
  gameAuditoryDesc: {
    en: 'Listen to the gentle beat and tap the matching note.',
    hi: 'मीठी धुन सुनें और वैसा ही सुर बजाएं।',
    mr: 'मृदू ताल ऐका आणि तसाच सूर वाजवा.',
  },
  gameVisualTitle: {
    en: 'Sahyadri & Tadoba Spotting',
    hi: 'सह्याद्रि और ताडोबा दर्शन',
    mr: 'सह्याद्री आणि ताडोबा सफर',
  },
  gameVisualDesc: {
    en: 'Spot the familiar peacock, tiger, or marigold calmly.',
    hi: 'मोर, बाघ या गेंदे के फूल को आराम से पहचानें।',
    mr: 'मोर, वाघ किंवा झेंडूचे फूल शांतपणे शोधा.',
  },
  gameSequencingTitle: {
    en: 'Paithani & Warli Patterns',
    hi: 'पैठणी और वारली नक्काशी',
    mr: 'पैठणी आणि वारली नक्षी',
  },
  gameSequencingDesc: {
    en: 'Remember the woven silk and folk art motif order.',
    hi: 'पैठणी और वारली चित्रों के क्रम को याद करें।',
    mr: 'पैठणी व वारली नक्षीचा सुंदर क्रम लक्षात ठेवा.',
  },
  gameExecutiveTitle: {
    en: 'Bhaji Mandai & Tiffin',
    hi: 'भाजी मंडी और टिफिन तैयारी',
    mr: 'भाजी मंडई आणि डबा तयारी',
  },
  gameExecutiveDesc: {
    en: 'Gather the right fresh ingredients for today’s home dish.',
    hi: 'आज के घर के व्यंजन के लिए सही ताज़ी सामग्री चुनें।',
    mr: 'आजच्या घरगुती पदार्थासाठी ताजे जिन्नस निवडा.',
  },
  memoryAlbumTitle: {
    en: 'Smriti Katha — Memory Album',
    hi: 'स्मृति कथा — यादों का एल्बम',
    mr: 'स्मृती कथा — आठवणींचा अल्बम',
  },
  memoryAlbumDesc: {
    en: 'Warm stories and family voices from home.',
    hi: 'घर की प्यारी कहानियाँ और अपनों की आवाज़।',
    mr: 'घरच्या गोड आठवणी आणि आपुलकीचा आवाज.',
  },
  familyConnectTitle: {
    en: 'Family Connect',
    hi: 'परिवार से जुड़ें',
    mr: 'कुटुंबाशी संवाद',
  },
  familyConnectDesc: {
    en: 'Send a warm smile or hear from your loved ones.',
    hi: 'अपनों को प्यार भेजें या उनकी आवाज़ सुनें।',
    mr: 'आपल्या माणसांना स्नेह पाठवा किंवा त्यांचा निरोप ऐका.',
  },
  medicationCheckTitle: {
    en: 'Water & Medicine Check',
    hi: 'पानी और दवाई की जांच',
    mr: 'पाणी आणि औषधाची आठवण',
  },
  circuitBreakerCalmTitle: {
    en: 'Take a gentle breath — we are doing this together',
    hi: 'एक शांत सांस लें — हम साथ मिलकर कर रहे हैं',
    mr: 'एक शांत श्वास घ्या — आपण दोघं मिळून करूया',
  },
  circuitBreakerCalmMessage: {
    en: 'No hurry at all. I softened the extra cards and made the helpful one shine gently for you.',
    hi: 'कोई जल्दी नहीं है। मैंने बाकी कार्ड हल्के कर दिए हैं और सही कार्ड आपके लिए चमक रहा है।',
    mr: 'अजिबात घाई नाही. मी इतर कार्ड फिकट केली आहेत आणि मदतीचं कार्ड तुमच्यासाठी उजळवलं आहे.',
  },
  roundSuccessPraise: {
    en: 'Lovely! That felt calm and steady.',
    hi: 'बहुत सुंदर! आपने बिल्कुल शांत मन से किया।',
    mr: 'खूप छान! तुम्ही अगदी शांतपणे अचूक केले.',
  },
  playPatternAgain: {
    en: 'Hear pattern again',
    hi: 'धुन फिर से सुनें',
    mr: 'ताल पुन्हा ऐका',
  },
  sendSmile: {
    en: 'Send a warm smile',
    hi: 'प्यारी मुस्कान भेजें',
    mr: 'आपुलकीचा निरोप पाठवा',
  },
  smileSentConfirm: {
    en: 'Sent lovingly! Your family will see your check-in and can ring back via voice.',
    hi: 'प्यार से भेज दिया गया! परिवार को आपकी खबर मिल जाएगी।',
    mr: 'प्रेमाने निरोप पाठवला! तुमच्या कुटुंबाला तुमची आठवण नक्की समजेल.',
  },
  allDoneTodayTitle: {
    en: 'You had a peaceful session today',
    hi: 'आज का सत्र बहुत शांत और सुखद रहा',
    mr: 'आजचा सराव खूप शांत आणि आनंददायी झाला',
  },
  allDoneTodayBody: {
    en: 'Thank you for spending this calm moment together. You can rest, revisit a memory, or play another gentle round anytime.',
    hi: 'इस शांत समय के लिए धन्यवाद। आप आराम कर सकते हैं या कोई और याद देख सकते हैं।',
    mr: 'या शांत वेळेसाठी धन्यवाद. तुम्ही आता विश्रांती घेऊ शकता किंवा पुन्हा एखादी आठवण पाहू शकता.',
  },
  // Caregiver / ASHA Labels
  unlockCaregiverTitle: {
    en: 'Caregiver & ASHA Workspace',
    hi: 'देखभालकर्ता और आशा कार्यक्षेत्र',
    mr: 'काळजीवाहक आणि आशा कार्यक्षेत्र',
  },
  enterPinPrompt: {
    en: 'Enter 4-digit Caregiver PIN to view clinical insights & ASHA sync.',
    hi: 'क्लिनिकल जानकारी और आशा सिंक देखने के लिए 4 अंकों का पिन दर्ज करें।',
    mr: 'रुग्ण माहिती आणि आशा सिंक पाहण्यासाठी ४ अंकी पिन टाका.',
  },
  returnToElder: {
    en: 'Return to Elder Companion',
    hi: 'बुजुर्ग साथी मोड पर लौटें',
    mr: 'आजी-आजोबा सोबतीकडे परत जा',
  },
} as const;
