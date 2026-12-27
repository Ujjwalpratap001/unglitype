/* Static content for UngliType. Original text only; no copyrighted passages. */
(function (root) {
  'use strict';

  var WORDS_RAW = 'the of and to in is you that it he was for on are as with his they at be this have from or one had by word but not what all were we when your can said there use an each which she do how their if will up other about out many then them these so some her would make like him into time has look two more write go see number no way could people my than first water been call who oil its now find long down day did get come made may part over new sound take only little work know place year live me back give most very after thing our just name good sentence man think say great where help through much before line right too mean old any same tell boy follow came want show also around form three small set put end does another well large must big even such because turn here why ask went men read need land different home us move try kind hand picture again change off play spell air away animal house point page letter mother answer found study still learn should world high every near add food between own below country plant last school father keep tree never start city earth eye light thought head under story left few while along might close something seem next hard open example begin life always those both paper together got group often run important until children side feet car night walk white sea began grow took river four carry state once book hear stop without second late miss idea enough eat face watch far really almost let above girl sometimes mountain cut young talk soon list song being leave family body music color stand sun questions fish area mark dog horse birds problem complete room knew since ever piece told usually friends easy heard order red door sure become top ship across today during short better best however low hours black products happened whole measure remember early waves reached listen wind rock space covered fast hold step morning passed true hundred against pattern table north slowly money map farm pulled draw voice seen cold plan notice south sing war ground fall king town unit figure certain field travel wood fire upon';
  var WORDS = WORDS_RAW.split(' ').filter(function (w) { return /^[a-z]+$/.test(w); });

  var SENTENCES = [
    'The sun rises in the east and sets in the west.',
    'Practice a little every day to build speed and accuracy.',
    'Keep your eyes on the screen, not on your fingers.',
    'A steady rhythm matters more than a fast start.',
    'Read each line carefully before you begin to type.',
    'Good posture helps your hands stay relaxed for longer.',
    'Small mistakes are useful because they show what to practise.',
    'Water flows downhill and collects in the river below.',
    'Careful work is often faster than rushed work in the end.',
    'Every expert once struggled with the home row keys.'
  ];

  var PARAGRAPHS = [
    'Typing is a skill that improves with patience. Begin with the home row, keep your wrists relaxed, and let each finger return to its own key. Accuracy comes first, and speed follows naturally once your hands remember the positions without looking.',
    'A good practice session has a clear goal. Choose one focus, such as fewer errors on the number row or a steady pace for a full minute. Review your result honestly, note the keys that caused trouble, and repeat the exercise tomorrow with fresh attention.',
    'Libraries hold more than books. They offer quiet rooms for study, computers for research, and reference desks where staff answer questions. Visitors who take a few minutes to learn how the catalogue works often save hours later when they search for material.'
  ];

  var HINDI = [
    'भारत एक विशाल देश है। यहाँ अनेक भाषाएँ और संस्कृतियाँ हैं। हमें अपनी भाषा पर गर्व होना चाहिए।',
    'नियमित अभ्यास से गति और शुद्धता दोनों बढ़ती हैं। धैर्य रखें और प्रतिदिन थोड़ा अभ्यास करें।',
    'कंप्यूटर पर हिंदी टाइपिंग सीखने के लिए सही कुंजी-पटल और उचित इनपुट विधि चुनें।'
  ];

  var LEVELS = ['Beginner', 'Elementary', 'Intermediate', 'Advanced', 'Professional'];

  // Lessons: level index 0-4. Keys are the focus keys for the lesson.
  var LESSONS = [
    { id: 'l01', level: 0, title: 'Home row: F and J', keys: 'fj', text: 'fff jjj fj jf ff jj fjf jfj fff jjj ff jj fj jf fff jjj', objective: 'Find the F and J bumps and return to them after every key.' },
    { id: 'l02', level: 0, title: 'Full home row', keys: 'asdfjkl;', text: 'asdf jkl; sad fall ask lad flask dad salad all fads jf kd sl', objective: 'Use all eight home-row keys with the correct finger.' },
    { id: 'l03', level: 1, title: 'Upper row', keys: 'qwertyuiop', text: 'qwert yuiop trip type pour quit wire tree you your write power', objective: 'Reach up with a single finger and return to the home row.' },
    { id: 'l04', level: 1, title: 'Lower row', keys: 'zxcvbnm', text: 'zxcvb nm, zebra cave vex bomb mix maze names exam climb', objective: 'Reach down with the correct finger and come back to the home row.' },
    { id: 'l05', level: 2, title: 'Common words', keys: 'aeiourst', text: 'the and for are but not you all can had her was one our out day get has him his how', objective: 'Type common words smoothly without looking at the keyboard.' },
    { id: 'l06', level: 2, title: 'Short sentences', keys: '', text: 'The cat sat on the mat. A fox ran up the hill. We can see the sun from here.', objective: 'Keep a steady rhythm across full sentences.' },
    { id: 'l07', level: 3, title: 'Capitals and punctuation', keys: 'shift', text: 'Hello, World! Typing is fun; keep going. Shift keeps capitals: Good, Better, Best.', objective: 'Use Shift with the opposite hand and place commas, colons and full stops correctly.' },
    { id: 'l08', level: 3, title: 'Numbers', keys: '1234567890', text: '12 45 780 2026 3.14 99 100 and 7 8 9 0 1 2 3 4 5 6', objective: 'Use the number row with the same finger rules as the letters.' },
    { id: 'l09', level: 4, title: 'Paragraph practice', keys: '', text: 'Typing is a skill that improves with patience. Begin with the home row and keep your wrists relaxed. Accuracy comes first, and speed follows once your hands remember the positions.', objective: 'Type a paragraph with mixed punctuation at a steady pace.' },
    { id: 'l10', level: 4, title: 'Professional passage', keys: '', text: 'Careful work is often faster than rushed work. Read each line before you begin, keep your posture steady, and review your errors after every session. Over weeks, these small habits add up to clear and lasting improvement in speed and accuracy.', objective: 'Hold accuracy and pace over a longer passage.' }
  ];

  // Learn thresholds are configurable here.
  var LEARN = {
    basicAcc: 90,
    targetAcc: 95,
    masterAcc: 98,
    masterBonusWpm: 10,
    targetWpmByLevel: [10, 15, 20, 25, 30]
  };

  // Government exam categories. Nothing here is verified against official notices yet.
  var EXAMS = [
    { id: 'ssc-chsl', name: 'SSC CHSL', typing: 'Typing skill test (check notice)' },
    { id: 'ssc-cgl', name: 'SSC CGL', typing: 'Only where the notice includes a typing test (check notice)' },
    { id: 'railway', name: 'Railway recruitment', typing: 'Typing test where the notice includes one (check notice)' },
    { id: 'court', name: 'Court / High Court clerk', typing: 'Typing test where the notice includes one (check notice)' },
    { id: 'state-clerk', name: 'State government clerk', typing: 'Depends on the state notice (check notice)' },
    { id: 'deo', name: 'Data Entry Operator', typing: 'Depends on the recruiting body (check notice)' }
  ];

  var THEMES = [
    { id: 'classic', name: 'Classic', badge: 'Cl', key: 'a', swatches: ['#38bdf8', '#171c24', '#0f1218', '#e7ebf1'] },
    { id: 'neumorph', name: 'Soft Neumorphism: Ice Blue', badge: 'Ice', key: 's', swatches: ['#35B7C5', '#D9E5EE', '#DCE7EF', '#172D43'] },
    { id: 'aurora', name: 'Aurora Purple: Midnight', badge: 'Au', key: 'd', swatches: ['#8B5CF6', '#171126', '#080610', '#F5F3FF'] },
    { id: 'ae', name: 'After Effects Inspired', badge: 'Ae', key: 'f', swatches: ['#7B68EE', '#6854D9', '#17123a', '#FFFFFF'] },
    { id: 'ai', name: 'Illustrator Inspired', badge: 'Ai', key: 'g', swatches: ['#F59E0B', '#2a1c08', '#1c1408', '#FEF3C7'] },
    { id: 'ps', name: 'Photoshop Inspired', badge: 'Ps', key: 'h', swatches: ['#0B3C6D', '#072A4D', '#050F1C', '#DBEAFE'] },
    { id: 'id', name: 'InDesign Inspired', badge: 'Id', key: 'j', swatches: ['#9E1B4B', '#7D133A', '#1A0710', '#FFFFFF'] }
  ];

  root.UngliData = {
    WORDS: WORDS,
    SENTENCES: SENTENCES,
    PARAGRAPHS: PARAGRAPHS,
    HINDI: HINDI,
    LEVELS: LEVELS,
    LESSONS: LESSONS,
    LEARN: LEARN,
    EXAMS: EXAMS,
    THEMES: THEMES
  };
}(typeof window !== 'undefined' ? window : globalThis));
