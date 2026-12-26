# Demo script: branch kiosk

About two minutes, in Hindi first. All customers and balances are made up.

## Main scene

Lakshmi Devi wants ₹2,000 from her savings account. She can't read the withdrawal slip.

1. **She touches हिन्दी.** The kiosk greets her aloud and says it is an AI assistant.
2. **She presses the microphone** and says "दो हज़ार रुपये निकालने हैं" (I want to take out two thousand rupees).
3. **The kiosk repeats the amount slowly.** The screen shows ₹2,000 and four ₹500 notes, so she can check it without reading.
4. **She presses the green button.** Nothing happens before this press.
5. **The slip appears**, in Hindi with English for the cashier. She prints it, then signs or gives a thumbprint at the counter.

## Second scene: the kiosk is careful

1. She asks for ₹50,000, which is more than her balance. The kiosk says there isn't enough money. It does not say the balance aloud.
2. She asks again for ₹5,000, then presses the red button. The request is cancelled.
3. After three failed tries, the kiosk stops and calls staff.

## Third scene: another language

Repeat the main scene in Tamil, "இரண்டாயிரம் ரூபாய் எடுக்க வேண்டும்", or Telugu, "రెండు వేల రూపాయలు తీయాలి".

## What is real and what is simulated

| Real | Simulated |
| --- | --- |
| Speech to text, understanding and speech, all by Sarvam AI | Customers, accounts and balances |
| Amount checks, confirm step and staff handover | Passbook scan (added next) |
| Slip that can be printed or saved as a PDF | Cashier and any link to a bank |

## Every spoken line

These translations are drafts. A native speaker should check each one before the demo. The kiosk reads them from `server/phrases.js`, so make corrections there.

### Language chosen

- **हिन्दी:** नमस्ते। मैं बैंक का एआई सहायक हूँ। पैसे निकालने हैं या जमा करने हैं? माइक का बटन दबाइए और रकम बोलिए।
- **தமிழ்:** வணக்கம். நான் வங்கியின் ஏஐ உதவியாளர். பணம் எடுக்க வேண்டுமா, போட வேண்டுமா? மைக் பொத்தானை அழுத்தி, தொகையைச் சொல்லுங்கள்.
- **తెలుగు:** నమస్కారం. నేను బ్యాంకు ఏఐ సహాయకుడిని. డబ్బు తీయాలా, జమ చేయాలా? మైక్ బటన్ నొక్కి, ఎంత డబ్బో చెప్పండి.
- **English:** Hello. I am the bank’s AI assistant. Do you want to take out money or put in money? Press the microphone button and say the amount.

### Withdrawal understood

- **हिन्दी:** आपको ₹2,000 निकालने हैं। सही है तो हरा बटन दबाइए। गलत है तो लाल बटन दबाइए।
- **தமிழ்:** நீங்கள் ₹2,000 எடுக்க வேண்டும். சரி என்றால் பச்சை பொத்தானை அழுத்துங்கள். தவறு என்றால் சிவப்பு பொத்தானை அழுத்துங்கள்.
- **తెలుగు:** మీరు ₹2,000 తీయాలి. సరైతే ఆకుపచ్చ బటన్ నొక్కండి. తప్పైతే ఎరుపు బటన్ నొక్కండి.
- **English:** You want to take out ₹2,000. If that is right, press the green button. If it is wrong, press the red button.

### Deposit understood

- **हिन्दी:** आपको ₹2,000 जमा करने हैं। सही है तो हरा बटन दबाइए। गलत है तो लाल बटन दबाइए।
- **தமிழ்:** நீங்கள் ₹2,000 போட வேண்டும். சரி என்றால் பச்சை பொத்தானை அழுத்துங்கள். தவறு என்றால் சிவப்பு பொத்தானை அழுத்துங்கள்.
- **తెలుగు:** మీరు ₹2,000 జమ చేయాలి. సరైతే ఆకుపచ్చ బటన్ నొక్కండి. తప్పైతే ఎరుపు బటన్ నొక్కండి.
- **English:** You want to put in ₹2,000. If that is right, press the green button. If it is wrong, press the red button.

### Withdrawal confirmed

- **हिन्दी:** आपकी पर्ची तैयार है। पर्ची लेकर कैशियर के पास जाइए और वहीं दस्तखत कीजिए या अंगूठा लगाइए।
- **தமிழ்:** உங்கள் சீட்டு தயார். சீட்டை எடுத்துக்கொண்டு காசாளரிடம் செல்லுங்கள். அங்கே கையெழுத்து போடுங்கள் அல்லது கைரேகை வையுங்கள்.
- **తెలుగు:** మీ స్లిప్ సిద్ధంగా ఉంది. స్లిప్ తీసుకుని క్యాషియర్ దగ్గరకు వెళ్ళండి. అక్కడ సంతకం చేయండి లేదా వేలిముద్ర వేయండి.
- **English:** Your slip is ready. Take it to the cashier, and sign it or give your thumbprint there.

### Deposit confirmed

- **हिन्दी:** आपकी पर्ची तैयार है। पर्ची और पैसे लेकर कैशियर के पास जाइए।
- **தமிழ்:** உங்கள் சீட்டு தயார். சீட்டையும் பணத்தையும் எடுத்துக்கொண்டு காசாளரிடம் செல்லுங்கள்.
- **తెలుగు:** మీ స్లిప్ సిద్ధంగా ఉంది. స్లిప్, డబ్బు తీసుకుని క్యాషియర్ దగ్గరకు వెళ్ళండి.
- **English:** Your slip is ready. Take the slip and your money to the cashier.

### Not understood

- **हिन्दी:** मुझे ठीक से समझ नहीं आया। माइक का बटन दबाकर फिर से बोलिए। जैसे, दो हज़ार रुपये निकालने हैं।
- **தமிழ்:** எனக்குச் சரியாகப் புரியவில்லை. மைக் பொத்தானை அழுத்தி மீண்டும் சொல்லுங்கள். உதாரணமாக, இரண்டாயிரம் ரூபாய் எடுக்க வேண்டும்.
- **తెలుగు:** నాకు సరిగ్గా అర్థం కాలేదు. మైక్ బటన్ నొక్కి మళ్ళీ చెప్పండి. ఉదాహరణకు, రెండు వేల రూపాయలు తీయాలి.
- **English:** I did not understand that. Press the microphone button and say it again. For example, I want to take out two thousand rupees.

### Not enough money

- **हिन्दी:** खाते में इतने पैसे नहीं हैं। माइक का बटन दबाकर कम रकम बोलिए।
- **தமிழ்:** கணக்கில் அவ்வளவு பணம் இல்லை. மைக் பொத்தானை அழுத்தி, குறைந்த தொகையைச் சொல்லுங்கள்.
- **తెలుగు:** ఖాతాలో అంత డబ్బు లేదు. మైక్ బటన్ నొక్కి, తక్కువ మొత్తం చెప్పండి.
- **English:** There is not enough money in the account. Press the microphone button and say a smaller amount.

### Red button pressed

- **हिन्दी:** ठीक है, रद्द कर दिया। माइक का बटन दबाकर फिर से बोलिए।
- **தமிழ்:** சரி, ரத்து செய்துவிட்டேன். மைக் பொத்தானை அழுத்தி மீண்டும் சொல்லுங்கள்.
- **తెలుగు:** సరే, రద్దు చేశాను. మైక్ బటన్ నొక్కి మళ్ళీ చెప్పండి.
- **English:** All right, that is cancelled. Press the microphone button and say it again.

### Third failed try, or help pressed

- **हिन्दी:** कोई बात नहीं। बैंक के कर्मचारी आपकी मदद करेंगे। कृपया यहीं रुकिए।
- **தமிழ்:** பரவாயில்லை. வங்கி ஊழியர் உங்களுக்கு உதவுவார். தயவுசெய்து இங்கேயே இருங்கள்.
- **తెలుగు:** పర్వాలేదు. బ్యాంకు సిబ్బంది మీకు సహాయం చేస్తారు. దయచేసి ఇక్కడే ఉండండి.
- **English:** No problem. A member of staff will help you. Please wait here.

### Sarvam or sound not working

- **हिन्दी:** मशीन में दिक्कत है। आपके खाते में कुछ नहीं बदला है। कृपया बैंक के कर्मचारी से मदद लीजिए।
- **தமிழ்:** இயந்திரத்தில் கோளாறு உள்ளது. உங்கள் கணக்கில் எதுவும் மாறவில்லை. தயவுசெய்து வங்கி ஊழியரிடம் உதவி கேளுங்கள்.
- **తెలుగు:** యంత్రంలో సమస్య ఉంది. మీ ఖాతాలో ఏమీ మారలేదు. దయచేసి బ్యాంకు సిబ్బందిని సహాయం అడగండి.
- **English:** The machine has a problem. Nothing has changed in your account. Please ask a member of staff for help.
