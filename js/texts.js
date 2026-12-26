// Original practice content for UngliType (no copied competitor content).
export const WORDS={
easy:"the of and a to in is you that it he was for on are as with his they i at be this have from or one had by word but not what all were we when your can said there use an each which she do how their if will up other about out many then them these so some her would make like him into time has look two more write go see number no way could people my than first water been call who oil its now find long down day did get come made may part home hand place year work week case point government company system program question night play".split(' '),
medium:"practice keyboard accuracy rhythm focus steady improve language student college office computer internet learning reading writing morning evening journey village market garden bridge river mountain window picture library science history english hindi examination preparation confidence discipline patience progress result effort success future career knowledge skill memory attention practice daily weekly monthly target achieve challenge passage sentence paragraph character finger posture screen button letter number symbol".split(' '),
hard:"extraordinary responsibility communication development environment opportunity particularly administration constitution examination qualification infrastructure technology simultaneously approximately characteristic professional organisation neighbourhood questionnaire bureaucracy recommendation infrastructure miscellaneous conscientious perseverance pronunciation vocabulary grammatical punctuation abbreviation advertisement circumference distinguish exaggerate occurrence possession recommend separate definitely necessary embarrassment millennium occurrence questionnaire rhythm separate tomorrow weird writing yield zealous".split(' ')
};
export const SENTENCES=[
"Practice a little every day and your fingers will learn the keyboard.",
"Accuracy comes first and speed follows with calm steady practice.",
"A good typist keeps eyes on the screen and trusts the home row.",
"Small daily goals turn into big results over weeks and months.",
"The quick brown fox jumps over the lazy dog near the river bank.",
"Students prepare for examinations with patience discipline and focus.",
"Technology rewards people who learn useful skills step by step.",
"Reading carefully before typing helps you avoid simple mistakes.",
"Your posture and finger placement matter as much as your speed.",
"Consistent practice builds confidence for tests interviews and work."];
export const PARAGRAPHS=[
"Learning touch typing is like learning a musical instrument. At first every key feels unfamiliar and progress seems slow. With short daily practice your fingers begin to remember positions without conscious effort. Keep your wrists relaxed, sit comfortably, and focus on accuracy before chasing speed. Over time the keyboard becomes invisible and your thoughts flow directly onto the screen.",
"Government typing examinations reward calm and accurate work under time pressure. Candidates should practise with passages of different lengths, review their mistakes after every mock test, and slowly raise their target speed. A steady rhythm with fewer errors almost always beats a rushed attempt filled with corrections.",
"India is a country of many languages, cultures and ambitions. From small villages to large cities, students use computers for study, work and communication. Typing well in English and Hindi opens doors in offices, courts, schools and businesses, which is why this simple skill remains so valuable.",
"Technology changes quickly, but clear communication never goes out of style. Whether you write an email, prepare a report or fill an online form, comfortable keyboard skills save time every single day. Practice with purpose, measure your progress honestly, and celebrate small improvements along the way."];
export const QUOTES=[
"Practice makes progress, not perfection.",
"Slow is smooth and smooth is fast.",
"Discipline is choosing what you want most over what you want now.",
"Small deeds done are better than great deeds planned.",
"Accuracy first, speed will follow.",
"Every expert was once a beginner who refused to give up."];
export const HINDI_WORDS="भारत हिंदी भाषा विद्यार्थी परीक्षा अभ्यास गति शुद्धता कार्यालय विद्यालय पुस्तक समय काम सफलता मेहनत ध्यान धैर्य लक्ष्य प्रगति ज्ञान कौशल कंप्यूटर कुंजीपटल उंगली शब्द वाक्य अनुच्छेद सरकार नौकरी तैयारी परिणाम सुधार दैनिक साप्ताहिक मासिक विश्वास अनुशासन".split(' ');
export const HINDI_SENTENCES=[
"रोज़ अभ्यास करने से टाइपिंग की गति और शुद्धता दोनों बढ़ती हैं।",
"विद्यार्थी को परीक्षा से पहले शांत मन से तैयारी करनी चाहिए।",
"हिंदी भाषा में संयुक्त अक्षर और मात्राओं का सही प्रयोग आवश्यक है।",
"मेहनत और धैर्य से हर लक्ष्य प्राप्त किया जा सकता है।",
"कंप्यूटर पर काम करते समय सही मुद्रा और उंगलियों की स्थिति महत्वपूर्ण है।"];
export const HINDI_PARAGRAPHS=[
"भारत एक विशाल देश है जहाँ अनेक भाषाएँ बोली जाती हैं। हिंदी भाषा करोड़ों लोगों की संपर्क भाषा है। सरकारी कार्यालयों, विद्यालयों और न्यायालयों में हिंदी टाइपिंग का विशेष महत्व है। विद्यार्थियों को चाहिए कि वे प्रतिदिन अभ्यास करें, मात्राओं और संयुक्त अक्षरों पर ध्यान दें तथा शुद्धता को गति से पहले रखें। नियमित अभ्यास से आत्मविश्वास बढ़ता है और परीक्षा में अच्छा प्रदर्शन संभव होता है।",
"सफलता का कोई छोटा रास्ता नहीं होता। जो विद्यार्थी समय का सही उपयोग करता है, कठिन विषयों को बार बार दोहराता है और अपनी गलतियों से सीखता है, वही आगे बढ़ता है। टाइपिंग भी ऐसा ही कौशल है जिसमें धैर्य, अनुशासन और निरंतर अभ्यास की आवश्यकता होती है।"];
export const GOVT_PASSAGES_EN=[...PARAGRAPHS,
"The district administration has announced a new programme for skill development among young people. Training centres will provide courses in computer operation, office management and communication. Interested candidates may submit their applications before the last date mentioned in the official notice. Selection will be made on the basis of merit and the documents produced at the time of verification.",
"Applications are invited from eligible candidates for the post of Lower Division Clerk. The candidate must possess the required educational qualification from a recognised board or university. The selection process may include a written examination followed by a typing skill test. Candidates are advised to read the complete notification carefully before applying online."];
export const CODE_TEXTS=[
"function greet(name) { return 'Hello ' + name; }",
"const total = prices.reduce((sum, price) => sum + price, 0);",
"if (accuracy >= 95 && speed > 40) { console.log('great'); }"];
export function withPunctuation(text,rng=Math.random){
  return text.split(' ').map((w,i)=>{let x=w; if(rng()<0.12)x+=','; if(rng()<0.06)x+='.'; if(i===0||rng()<0.05)x=x.charAt(0).toUpperCase()+x.slice(1); return x;}).join(' ');
}
export function withNumbers(text,rng=Math.random){
  return text.split(' ').map(w=>rng()<0.14?String(Math.floor(rng()*900+10)):w).join(' ');
}
