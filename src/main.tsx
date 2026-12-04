import React, {useEffect, useState} from 'react';
import {createRoot} from 'react-dom/client';
import {Search, MapPin, Sun, Cloud, CloudRain, Wind, Droplets, Thermometer, Gauge, Bell, MessageCircle, BarChart3, Settings, Menu, Mic, Send, ChevronRight, Sunrise, Sunset, ShieldAlert, Leaf, Globe2, LocateFixed, Sparkles, X} from 'lucide-react';
import {ResponsiveContainer, AreaChart, Area, XAxis, YAxis, Tooltip, CartesianGrid, BarChart, Bar} from 'recharts';
import './style.css';

type Location = {name: string; latitude: number; longitude: number; country?: string; admin1?: string};
type Forecast = {current: any; hourly: any; daily: any; timezone: string};

const defaultLocation: Location = {name: 'Hyderabad', latitude: 17.385, longitude: 78.486};
const climate = [{m:'Jan',t:22,r:8},{m:'Feb',t:24,r:12},{m:'Mar',t:28,r:18},{m:'Apr',t:32,r:22},{m:'May',t:35,r:30},{m:'Jun',t:30,r:110},{m:'Jul',t:28,r:180},{m:'Aug',t:27,r:160},{m:'Sep',t:28,r:130},{m:'Oct',t:27,r:80},{m:'Nov',t:24,r:25},{m:'Dec',t:22,r:10}];
const starterQuestions = ['Will it rain today?','Is it safe to travel this evening?','Explain today’s weather simply'];
const translatedQuestions: Record<string, string[]> = {
  Hindi:['क्या आज बारिश होगी?','क्या आज शाम यात्रा करना सुरक्षित है?','आज के मौसम को सरलता से समझाएँ'],
  Telugu:['ఈ రోజు వర్షం పడుతుందా?','ఈ సాయంత్రం ప్రయాణం సురక్షితమేనా?','నేటి వాతావరణాన్ని సులభంగా వివరించండి'],
  Tamil:['இன்று மழை பெய்யுமா?','இன்று மாலை பயணம் பாதுகாப்பானதா?','இன்றைய வானிலையை எளிமையாக விளக்குங்கள்'],
  Kannada:['ಇಂದು ಮಳೆಯಾಗುತ್ತದೆಯೇ?','ಈ ಸಂಜೆ ಪ್ರಯಾಣ ಸುರಕ್ಷಿತವೇ?','ಇಂದಿನ ಹವಾಮಾನವನ್ನು ಸರಳವಾಗಿ ವಿವರಿಸಿ'],
  Malayalam:['ഇന്ന് മഴ പെയ്യുമോ?','ഇന്ന് വൈകുന്നേരം യാത്ര സുരക്ഷിതമാണോ?','ഇന്നത്തെ കാലാവസ്ഥ ലളിതമായി വിശദീകരിക്കൂ'],
  Marathi:['आज पाऊस पडेल का?','आज संध्याकाळी प्रवास सुरक्षित आहे का?','आजचे हवामान सोप्या भाषेत सांगा'],
  Bengali:['আজ কি বৃষ্টি হবে?','আজ সন্ধ্যায় ভ্রমণ করা কি নিরাপদ?','আজকের আবহাওয়া সহজভাবে ব্যাখ্যা করুন'],
  Punjabi:['ਕੀ ਅੱਜ ਮੀਂਹ ਪਵੇਗਾ?','ਕੀ ਅੱਜ ਸ਼ਾਮ ਨੂੰ ਸਫ਼ਰ ਕਰਨਾ ਸੁਰੱਖਿਅਤ ਹੈ?','ਅੱਜ ਦੇ ਮੌਸਮ ਨੂੰ ਸੌਖੇ ਸ਼ਬਦਾਂ ਵਿੱਚ ਸਮਝਾਓ'],
  Gujarati:['શું આજે વરસાદ પડશે?','શું આજે સાંજે મુસાફરી કરવી સુરક્ષિત છે?','આજના હવામાનને સરળ રીતે સમજાવો'],
  Odia:['ଆଜି ବର୍ଷା ହେବ କି?','ଆଜି ସନ୍ଧ୍ୟାରେ ଯାତ୍ରା କରିବା ସୁରକ୍ଷିତ କି?','ଆଜିର ପାଣିପାଗକୁ ସରଳ ଭାବେ ବୁଝାନ୍ତୁ']
};
const localeByLanguage: Record<string, string> = {English:'en-IN',Hindi:'hi-IN',Telugu:'te-IN',Tamil:'ta-IN',Kannada:'kn-IN',Malayalam:'ml-IN',Marathi:'mr-IN',Bengali:'bn-IN',Punjabi:'pa-IN',Gujarati:'gu-IN',Odia:'or-IN'};
const translations: Record<string, Record<string, string>> = {
  Hindi: {'WORKSPACE':'कार्यस्थान','Overview':'अवलोकन','AI Assistant':'एआई सहायक','Alerts':'मौसम चेतावनियाँ','Climate Insights':'जलवायु जानकारी','Weather intelligence':'मौसम की जानकारी','Weather insights':'मौसम की जानकारी','Weather information, explained in everyday language.':'मौसम की जानकारी, आसान भाषा में।','Ask WeatherGPT':'WeatherGPT से पूछें','Settings':'सेटिंग्स','Weather dashboard':'मौसम डैशबोर्ड','LIVE WEATHER':'लाइव मौसम','Weather, made':'मौसम को बनाएँ','understandable.':'समझने में आसान।','Know what’s happening outside, and what it means for your day.':'बाहर के मौसम को जानें और समझें कि यह आपके दिन के लिए क्या मायने रखता है।','Search a city or location…':'शहर या स्थान खोजें…','Use my current location':'मेरी मौजूदा लोकेशन इस्तेमाल करें','LIVE FORECAST':'लाइव पूर्वानुमान','Loading forecast…':'पूर्वानुमान लोड हो रहा है…','Weather unavailable':'मौसम उपलब्ध नहीं है','Feels like':'अनुभव तापमान','Sunrise':'सूर्योदय','Sunset':'सूर्यास्त','Humidity':'आर्द्रता','Wind speed':'हवा की गति','Rain probability':'बारिश की संभावना','Pressure':'वायुदाब','UV index':'यूवी सूचकांक','Visibility':'दृश्यता','Today’s forecast':'आज का पूर्वानुमान','7-day forecast':'7-दिन का पूर्वानुमान','Climate overview':'जलवायु का सारांश','Explore climate':'जलवायु देखें','Weather for everyone':'सबके लिए मौसम','Ask about the weather…':'मौसम के बारे में पूछें…','Weather alerts':'मौसम चेतावनियाँ','Official alerts aren’t available here':'आधिकारिक चेतावनियाँ उपलब्ध नहीं हैं','Pause notifications':'सूचनाएँ रोकें','Enable notifications':'सूचनाएँ चालू करें','Climate insights':'जलवायु जानकारी','Current weather in {city}: {condition}, {temp}°C, with a {rain}% chance of rain this hour.':'{city} का मौजूदा मौसम: {condition}, {temp}°C, इस घंटे बारिश की {rain}% संभावना।','Live weather data is not available right now. Please try again when the forecast has loaded.':'लाइव मौसम जानकारी अभी उपलब्ध नहीं है। पूर्वानुमान लोड होने पर फिर कोशिश करें।','Clear sky':'साफ़ आसमान','Mainly clear':'अधिकतर साफ़','Partly cloudy':'आंशिक रूप से बादल','Overcast':'बादल छाए हुए','Drizzle':'बूँदाबाँदी','Rain':'बारिश','Snow':'बर्फ़बारी','Thunderstorm':'आंधी-तूफ़ान'},
  Telugu: {'WORKSPACE':'వర్క్‌స్పేస్','Overview':'సారాంశం','AI Assistant':'AI సహాయకుడు','Alerts':'వాతావరణ హెచ్చరికలు','Climate Insights':'వాతావరణ విశ్లేషణ','Weather intelligence':'వాతావరణ సమాచారం','Weather insights':'వాతావరణ సమాచారం','Weather information, explained in everyday language.':'వాతావరణాన్ని సులభమైన భాషలో తెలుసుకోండి.','Ask WeatherGPT':'WeatherGPTను అడగండి','Settings':'సెట్టింగ్‌లు','Weather dashboard':'వాతావరణ డాష్‌బోర్డ్','LIVE WEATHER':'ప్రత్యక్ష వాతావరణం','Weather, made':'వాతావరణాన్ని','understandable.':'సులభంగా అర్థం చేసుకోండి.','Know what’s happening outside, and what it means for your day.':'బయట వాతావరణం ఎలా ఉందో, అది మీ రోజుపై చూపే ప్రభావాన్ని తెలుసుకోండి.','Search a city or location…':'నగరం లేదా ప్రదేశాన్ని వెతకండి…','Use my current location':'నా ప్రస్తుత స్థానాన్ని ఉపయోగించండి','LIVE FORECAST':'ప్రత్యక్ష అంచనా','Loading forecast…':'అంచనా లోడ్ అవుతోంది…','Weather unavailable':'వాతావరణ సమాచారం అందుబాటులో లేదు','Feels like':'అనుభూతి ఉష్ణోగ్రత','Sunrise':'సూర్యోదయం','Sunset':'సూర్యాస్తమయం','Humidity':'తేమ','Wind speed':'గాలి వేగం','Rain probability':'వర్షం పడే అవకాశం','Pressure':'పీడనం','UV index':'UV సూచిక','Visibility':'దృశ్యమానత','Today’s forecast':'నేటి అంచనా','7-day forecast':'7 రోజుల అంచనా','Climate overview':'వాతావరణ సారాంశం','Explore climate':'వాతావరణాన్ని చూడండి','Weather for everyone':'అందరికీ వాతావరణ సమాచారం','Ask about the weather…':'వాతావరణం గురించి అడగండి…','Weather alerts':'వాతావరణ హెచ్చరికలు','Official alerts aren’t available here':'అధికారిక హెచ్చరికలు అందుబాటులో లేవు','Pause notifications':'నోటిఫికేషన్‌లను నిలిపివేయండి','Enable notifications':'నోటిఫికేషన్‌లను ప్రారంభించండి','Climate insights':'వాతావరణ విశ్లేషణ','Current weather in {city}: {condition}, {temp}°C, with a {rain}% chance of rain this hour.':'{city}లో ప్రస్తుత వాతావరణం: {condition}, {temp}°C, ఈ గంటలో వర్షం పడే అవకాశం {rain}%.','Live weather data is not available right now. Please try again when the forecast has loaded.':'ప్రత్యక్ష వాతావరణ సమాచారం ప్రస్తుతం అందుబాటులో లేదు. అంచనా లోడ్ అయిన తర్వాత మళ్లీ ప్రయత్నించండి.','Clear sky':'ఆకాశం నిర్మలంగా ఉంది','Mainly clear':'ఎక్కువగా నిర్మలం','Partly cloudy':'పాక్షికంగా మేఘావృతం','Overcast':'మేఘావృతం','Drizzle':'చినుకులు','Rain':'వర్షం','Snow':'మంచు','Thunderstorm':'ఉరుములతో కూడిన తుఫాను'},
  Tamil: {'WORKSPACE':'பணியிடம்','Overview':'கண்ணோட்டம்','AI Assistant':'AI உதவியாளர்','Alerts':'வானிலை எச்சரிக்கைகள்','Climate Insights':'காலநிலை விவரங்கள்','Weather intelligence':'வானிலை தகவல்','Weather insights':'வானிலை தகவல்கள்','Weather information, explained in everyday language.':'வானிலை தகவல்களை எளிய மொழியில் தெரிந்துகொள்ளுங்கள்.','Ask WeatherGPT':'WeatherGPT-யிடம் கேளுங்கள்','Settings':'அமைப்புகள்','Weather dashboard':'வானிலை பலகை','LIVE WEATHER':'நேரடி வானிலை','Weather, made':'வானிலையை','understandable.':'எளிதாகப் புரிந்துகொள்ளுங்கள்.','Know what’s happening outside, and what it means for your day.':'வெளியில் நிலவும் வானிலையையும் அது உங்கள் நாளுக்கு என்ன அர்த்தம் என்பதையும் அறியுங்கள்.','Search a city or location…':'நகரம் அல்லது இடத்தைத் தேடுங்கள்…','Use my current location':'எனது தற்போதைய இடத்தைப் பயன்படுத்து','LIVE FORECAST':'நேரடி முன்னறிவிப்பு','Loading forecast…':'முன்னறிவிப்பு ஏற்றப்படுகிறது…','Weather unavailable':'வானிலை கிடைக்கவில்லை','Feels like':'உணரப்படும் வெப்பநிலை','Sunrise':'சூரிய உதயம்','Sunset':'சூரிய அஸ்தமனம்','Humidity':'ஈரப்பதம்','Wind speed':'காற்றின் வேகம்','Rain probability':'மழை வாய்ப்பு','Pressure':'அழுத்தம்','UV index':'புற ஊதா குறியீடு','Visibility':'பார்வைத்திறன்','Today’s forecast':'இன்றைய முன்னறிவிப்பு','7-day forecast':'7 நாள் முன்னறிவிப்பு','Climate overview':'காலநிலை கண்ணோட்டம்','Explore climate':'காலநிலையைப் பார்க்க','Weather for everyone':'அனைவருக்குமான வானிலை','Ask about the weather…':'வானிலை பற்றி கேளுங்கள்…','Weather alerts':'வானிலை எச்சரிக்கைகள்','Official alerts aren’t available here':'அதிகாரப்பூர்வ எச்சரிக்கைகள் இங்கு இல்லை','Pause notifications':'அறிவிப்புகளை நிறுத்து','Enable notifications':'அறிவிப்புகளை இயக்கு','Climate insights':'காலநிலை விவரங்கள்','Current weather in {city}: {condition}, {temp}°C, with a {rain}% chance of rain this hour.':'{city} தற்போதைய வானிலை: {condition}, {temp}°C; இந்த மணிநேரத்தில் மழைக்கு {rain}% வாய்ப்பு.','Live weather data is not available right now. Please try again when the forecast has loaded.':'நேரடி வானிலைத் தகவல் இப்போது கிடைக்கவில்லை. முன்னறிவிப்பு ஏறியதும் மீண்டும் முயற்சிக்கவும்.','Clear sky':'வானம் தெளிவு','Mainly clear':'பெரும்பாலும் தெளிவு','Partly cloudy':'ஓரளவு மேகமூட்டம்','Overcast':'மேகமூட்டம்','Drizzle':'தூறல்','Rain':'மழை','Snow':'பனிப்பொழிவு','Thunderstorm':'இடியுடன் கூடிய மழை'},
  Kannada: {'WORKSPACE':'ಕಾರ್ಯಸ್ಥಳ','Overview':'ಅವಲೋಕನ','AI Assistant':'AI ಸಹಾಯಕ','Alerts':'ಹವಾಮಾನ ಎಚ್ಚರಿಕೆಗಳು','Climate Insights':'ಹವಾಮಾನ ಮಾಹಿತಿ','Weather intelligence':'ಹವಾಮಾನ ಮಾಹಿತಿ','Weather insights':'ಹವಾಮಾನ ಮಾಹಿತಿ','Weather information, explained in everyday language.':'ಹವಾಮಾನವನ್ನು ಸರಳ ಭಾಷೆಯಲ್ಲಿ ತಿಳಿಯಿರಿ.','Ask WeatherGPT':'WeatherGPT ಅನ್ನು ಕೇಳಿ','Settings':'ಸೆಟ್ಟಿಂಗ್‌ಗಳು','Weather dashboard':'ಹವಾಮಾನ ಡ್ಯಾಶ್‌ಬೋರ್ಡ್','LIVE WEATHER':'ನೇರ ಹವಾಮಾನ','Weather, made':'ಹವಾಮಾನವನ್ನು','understandable.':'ಸುಲಭವಾಗಿ ಅರ್ಥಮಾಡಿಕೊಳ್ಳಿ.','Know what’s happening outside, and what it means for your day.':'ಹೊರಗಿನ ಹವಾಮಾನ ಮತ್ತು ಅದು ನಿಮ್ಮ ದಿನಕ್ಕೆ ಏನು ಅರ್ಥ ಎಂಬುದನ್ನು ತಿಳಿಯಿರಿ.','Search a city or location…':'ನಗರ ಅಥವಾ ಸ್ಥಳವನ್ನು ಹುಡುಕಿ…','Use my current location':'ನನ್ನ ಪ್ರಸ್ತುತ ಸ್ಥಳ ಬಳಸಿ','LIVE FORECAST':'ನೇರ ಮುನ್ಸೂಚನೆ','Loading forecast…':'ಮುನ್ಸೂಚನೆ ಲೋಡ್ ಆಗುತ್ತಿದೆ…','Weather unavailable':'ಹವಾಮಾನ ಲಭ್ಯವಿಲ್ಲ','Feels like':'ಅನುಭವದ ತಾಪಮಾನ','Sunrise':'ಸೂರ್ಯೋದಯ','Sunset':'ಸೂರ್ಯಾಸ್ತ','Humidity':'ಆರ್ದ್ರತೆ','Wind speed':'ಗಾಳಿಯ ವೇಗ','Rain probability':'ಮಳೆಯ ಸಾಧ್ಯತೆ','Pressure':'ಒತ್ತಡ','UV index':'UV ಸೂಚ್ಯಂಕ','Visibility':'ಗೋಚರತೆ','Today’s forecast':'ಇಂದಿನ ಮುನ್ಸೂಚನೆ','7-day forecast':'7 ದಿನಗಳ ಮುನ್ಸೂಚನೆ','Climate overview':'ಹವಾಮಾನ ಸಾರಾಂಶ','Explore climate':'ಹವಾಮಾನ ವೀಕ್ಷಿಸಿ','Weather for everyone':'ಎಲ್ಲರಿಗೂ ಹವಾಮಾನ','Ask about the weather…':'ಹವಾಮಾನದ ಬಗ್ಗೆ ಕೇಳಿ…','Weather alerts':'ಹವಾಮಾನ ಎಚ್ಚರಿಕೆಗಳು','Official alerts aren’t available here':'ಅಧಿಕೃತ ಎಚ್ಚರಿಕೆಗಳು ಲಭ್ಯವಿಲ್ಲ','Pause notifications':'ಅಧಿಸೂಚನೆಗಳನ್ನು ವಿರಮಿಸಿ','Enable notifications':'ಅಧಿಸೂಚನೆಗಳನ್ನು ಸಕ್ರಿಯಗೊಳಿಸಿ','Climate insights':'ಹವಾಮಾನ ಮಾಹಿತಿ','Current weather in {city}: {condition}, {temp}°C, with a {rain}% chance of rain this hour.':'{city}ಯ ಪ್ರಸ್ತುತ ಹವಾಮಾನ: {condition}, {temp}°C; ಈ ಗಂಟೆಯಲ್ಲಿ ಮಳೆಯ ಸಾಧ್ಯತೆ {rain}%.','Live weather data is not available right now. Please try again when the forecast has loaded.':'ನೇರ ಹವಾಮಾನ ಮಾಹಿತಿ ಈಗ ಲಭ್ಯವಿಲ್ಲ. ಮುನ್ಸೂಚನೆ ಲೋಡ್ ಆದ ನಂತರ ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ.','Clear sky':'ಆಕಾಶ ನಿರ್ಮಲ','Mainly clear':'ಬಹುತೇಕ ನಿರ್ಮಲ','Partly cloudy':'ಭಾಗಶಃ ಮೋಡ','Overcast':'ಮೋಡ ಕವಿದಿದೆ','Drizzle':'ತುಂತುರು ಮಳೆ','Rain':'ಮಳೆ','Snow':'ಹಿಮಪಾತ','Thunderstorm':'ಗುಡುಗು ಸಹಿತ ಮಳೆ'},
  Malayalam: {'WORKSPACE':'പ്രവർത്തനമേഖല','Overview':'അവലോകനം','AI Assistant':'AI സഹായി','Alerts':'കാലാവസ്ഥാ മുന്നറിയിപ്പുകൾ','Climate Insights':'കാലാവസ്ഥാ വിവരങ്ങൾ','Weather intelligence':'കാലാവസ്ഥാ വിവരം','Weather insights':'കാലാവസ്ഥാ വിവരം','Weather information, explained in everyday language.':'കാലാവസ്ഥാ വിവരങ്ങൾ ലളിതമായി അറിയൂ.','Ask WeatherGPT':'WeatherGPT-യോട് ചോദിക്കൂ','Settings':'ക്രമീകരണങ്ങൾ','Weather dashboard':'കാലാവസ്ഥാ ഡാഷ്‌ബോർഡ്','LIVE WEATHER':'തത്സമയ കാലാവസ്ഥ','Weather, made':'കാലാവസ്ഥയെ','understandable.':'എളുപ്പത്തിൽ മനസ്സിലാക്കാം.','Know what’s happening outside, and what it means for your day.':'പുറത്തെ കാലാവസ്ഥയും അത് നിങ്ങളുടെ ദിവസത്തെ എങ്ങനെ ബാധിക്കുമെന്നും അറിയൂ.','Search a city or location…':'നഗരമോ സ്ഥലമോ തിരയൂ…','Use my current location':'എന്റെ നിലവിലെ സ്ഥലം ഉപയോഗിക്കുക','LIVE FORECAST':'തത്സമയ പ്രവചനം','Loading forecast…':'പ്രവചനം ലോഡ് ചെയ്യുന്നു…','Weather unavailable':'കാലാവസ്ഥ ലഭ്യമല്ല','Feels like':'അനുഭവപ്പെടുന്ന താപനില','Sunrise':'സൂര്യോദയം','Sunset':'സൂര്യാസ്തമയം','Humidity':'ഈർപ്പം','Wind speed':'കാറ്റിന്റെ വേഗം','Rain probability':'മഴയ്ക്കുള്ള സാധ്യത','Pressure':'മർദ്ദം','UV index':'UV സൂചിക','Visibility':'ദൃശ്യപരത','Today’s forecast':'ഇന്നത്തെ പ്രവചനം','7-day forecast':'7 ദിവസത്തെ പ്രവചനം','Climate overview':'കാലാവസ്ഥാ അവലോകനം','Explore climate':'കാലാവസ്ഥ കാണുക','Weather for everyone':'എല്ലാവർക്കും കാലാവസ്ഥ','Ask about the weather…':'കാലാവസ്ഥയെക്കുറിച്ച് ചോദിക്കൂ…','Weather alerts':'കാലാവസ്ഥാ മുന്നറിയിപ്പുകൾ','Official alerts aren’t available here':'ഔദ്യോഗിക മുന്നറിയിപ്പുകൾ ലഭ്യമല്ല','Pause notifications':'അറിയിപ്പുകൾ നിർത്തുക','Enable notifications':'അറിയിപ്പുകൾ ഓണാക്കുക','Climate insights':'കാലാവസ്ഥാ വിവരങ്ങൾ','Current weather in {city}: {condition}, {temp}°C, with a {rain}% chance of rain this hour.':'{city}-യിലെ ഇപ്പോഴത്തെ കാലാവസ്ഥ: {condition}, {temp}°C; ഈ മണിക്കൂറിൽ മഴയ്ക്ക് {rain}% സാധ്യത.','Live weather data is not available right now. Please try again when the forecast has loaded.':'തത്സമയ കാലാവസ്ഥാ വിവരം ഇപ്പോൾ ലഭ്യമല്ല. പ്രവചനം ലോഡ് ചെയ്ത ശേഷം വീണ്ടും ശ്രമിക്കുക.','Clear sky':'തെളിഞ്ഞ ആകാശം','Mainly clear':'മിക്കവാറും തെളിഞ്ഞത്','Partly cloudy':'ഭാഗികമായി മേഘാവൃതം','Overcast':'മേഘാവൃതം','Drizzle':'ചാറ്റൽമഴ','Rain':'മഴ','Snow':'മഞ്ഞുവീഴ്ച','Thunderstorm':'ഇടിമിന്നൽ'},
  Marathi: {'WORKSPACE':'कार्यक्षेत्र','Overview':'आढावा','AI Assistant':'एआय सहाय्यक','Alerts':'हवामान सूचना','Climate Insights':'हवामान माहिती','Weather intelligence':'हवामान माहिती','Weather insights':'हवामान माहिती','Weather information, explained in everyday language.':'हवामानाची माहिती सोप्या भाषेत.','Ask WeatherGPT':'WeatherGPT ला विचारा','Settings':'सेटिंग्ज','Weather dashboard':'हवामान डॅशबोर्ड','LIVE WEATHER':'थेट हवामान','Weather, made':'हवामान','understandable.':'समजण्यास सोपे.','Know what’s happening outside, and what it means for your day.':'बाहेरचे हवामान आणि त्याचा तुमच्या दिवसावर होणारा परिणाम जाणून घ्या.','Search a city or location…':'शहर किंवा ठिकाण शोधा…','Use my current location':'माझे सध्याचे स्थान वापरा','LIVE FORECAST':'थेट अंदाज','Loading forecast…':'अंदाज लोड होत आहे…','Weather unavailable':'हवामान उपलब्ध नाही','Feels like':'जाणवणारे तापमान','Sunrise':'सूर्योदय','Sunset':'सूर्यास्त','Humidity':'आर्द्रता','Wind speed':'वाऱ्याचा वेग','Rain probability':'पावसाची शक्यता','Pressure':'दाब','UV index':'UV निर्देशांक','Visibility':'दृश्यता','Today’s forecast':'आजचा अंदाज','7-day forecast':'7 दिवसांचा अंदाज','Climate overview':'हवामानाचा आढावा','Explore climate':'हवामान पहा','Weather for everyone':'सर्वांसाठी हवामान','Ask about the weather…':'हवामानाबद्दल विचारा…','Weather alerts':'हवामान सूचना','Official alerts aren’t available here':'अधिकृत सूचना उपलब्ध नाहीत','Pause notifications':'सूचना थांबवा','Enable notifications':'सूचना सुरू करा','Climate insights':'हवामान माहिती','Current weather in {city}: {condition}, {temp}°C, with a {rain}% chance of rain this hour.':'{city} मधील सध्याचे हवामान: {condition}, {temp}°C; या तासात पावसाची शक्यता {rain}%.','Live weather data is not available right now. Please try again when the forecast has loaded.':'थेट हवामान माहिती सध्या उपलब्ध नाही. अंदाज लोड झाल्यावर पुन्हा प्रयत्न करा.','Clear sky':'निरभ्र आकाश','Mainly clear':'बहुतेक निरभ्र','Partly cloudy':'अंशतः ढगाळ','Overcast':'ढगाळ','Drizzle':'रिमझिम पाऊस','Rain':'पाऊस','Snow':'हिमवृष्टी','Thunderstorm':'वादळी पाऊस'},
  Bengali: {'WORKSPACE':'কর্মক্ষেত্র','Overview':'সারসংক্ষেপ','AI Assistant':'এআই সহকারী','Alerts':'আবহাওয়ার সতর্কতা','Climate Insights':'জলবায়ুর তথ্য','Weather intelligence':'আবহাওয়ার তথ্য','Weather insights':'আবহাওয়ার তথ্য','Weather information, explained in everyday language.':'সহজ ভাষায় আবহাওয়ার তথ্য জানুন।','Ask WeatherGPT':'WeatherGPT-কে জিজ্ঞাসা করুন','Settings':'সেটিংস','Weather dashboard':'আবহাওয়া ড্যাশবোর্ড','LIVE WEATHER':'লাইভ আবহাওয়া','Weather, made':'আবহাওয়াকে','understandable.':'সহজে বুঝুন।','Know what’s happening outside, and what it means for your day.':'বাইরের আবহাওয়া এবং তা আপনার দিনের জন্য কী বোঝায় জানুন।','Search a city or location…':'শহর বা স্থান খুঁজুন…','Use my current location':'আমার বর্তমান অবস্থান ব্যবহার করুন','LIVE FORECAST':'লাইভ পূর্বাভাস','Loading forecast…':'পূর্বাভাস লোড হচ্ছে…','Weather unavailable':'আবহাওয়ার তথ্য নেই','Feels like':'অনুভূত তাপমাত্রা','Sunrise':'সূর্যোদয়','Sunset':'সূর্যাস্ত','Humidity':'আর্দ্রতা','Wind speed':'বাতাসের গতি','Rain probability':'বৃষ্টির সম্ভাবনা','Pressure':'চাপ','UV index':'UV সূচক','Visibility':'দৃশ্যমানতা','Today’s forecast':'আজকের পূর্বাভাস','7-day forecast':'৭ দিনের পূর্বাভাস','Climate overview':'জলবায়ুর সারাংশ','Explore climate':'জলবায়ু দেখুন','Weather for everyone':'সবার জন্য আবহাওয়া','Ask about the weather…':'আবহাওয়া সম্পর্কে জিজ্ঞাসা করুন…','Weather alerts':'আবহাওয়ার সতর্কতা','Official alerts aren’t available here':'সরকারি সতর্কতা এখানে নেই','Pause notifications':'বিজ্ঞপ্তি থামান','Enable notifications':'বিজ্ঞপ্তি চালু করুন','Climate insights':'জলবায়ুর তথ্য','Current weather in {city}: {condition}, {temp}°C, with a {rain}% chance of rain this hour.':'{city}-এর বর্তমান আবহাওয়া: {condition}, {temp}°C; এই ঘণ্টায় বৃষ্টির সম্ভাবনা {rain}%。','Live weather data is not available right now. Please try again when the forecast has loaded.':'এই মুহূর্তে লাইভ আবহাওয়ার তথ্য নেই। পূর্বাভাস লোড হলে আবার চেষ্টা করুন।','Clear sky':'পরিষ্কার আকাশ','Mainly clear':'বেশিরভাগ পরিষ্কার','Partly cloudy':'আংশিক মেঘলা','Overcast':'মেঘাচ্ছন্ন','Drizzle':'গুঁড়ি গুঁড়ি বৃষ্টি','Rain':'বৃষ্টি','Snow':'তুষারপাত','Thunderstorm':'বজ্রঝড়'},
  Punjabi: {'WORKSPACE':'ਕਾਰਜ-ਖੇਤਰ','Overview':'ਸੰਖੇਪ','AI Assistant':'ਏਆਈ ਸਹਾਇਕ','Alerts':'ਮੌਸਮ ਚੇਤਾਵਨੀਆਂ','Climate Insights':'ਜਲਵਾਯੂ ਜਾਣਕਾਰੀ','Weather intelligence':'ਮੌਸਮ ਜਾਣਕਾਰੀ','Weather insights':'ਮੌਸਮ ਜਾਣਕਾਰੀ','Weather information, explained in everyday language.':'ਮੌਸਮ ਦੀ ਜਾਣਕਾਰੀ ਸੌਖੀ ਭਾਸ਼ਾ ਵਿੱਚ।','Ask WeatherGPT':'WeatherGPT ਨੂੰ ਪੁੱਛੋ','Settings':'ਸੈਟਿੰਗਾਂ','Weather dashboard':'ਮੌਸਮ ਡੈਸ਼ਬੋਰਡ','LIVE WEATHER':'ਲਾਈਵ ਮੌਸਮ','Weather, made':'ਮੌਸਮ ਨੂੰ','understandable.':'ਸੌਖਾ ਬਣਾਓ।','Know what’s happening outside, and what it means for your day.':'ਬਾਹਰ ਦੇ ਮੌਸਮ ਅਤੇ ਤੁਹਾਡੇ ਦਿਨ ਉੱਤੇ ਇਸਦੇ ਅਸਰ ਬਾਰੇ ਜਾਣੋ।','Search a city or location…':'ਸ਼ਹਿਰ ਜਾਂ ਥਾਂ ਲੱਭੋ…','Use my current location':'ਮੇਰੀ ਮੌਜੂਦਾ ਥਾਂ ਵਰਤੋ','LIVE FORECAST':'ਲਾਈਵ ਪੂਰਵ-ਅਨੁਮਾਨ','Loading forecast…':'ਪੂਰਵ-ਅਨੁਮਾਨ ਲੋਡ ਹੋ ਰਿਹਾ ਹੈ…','Weather unavailable':'ਮੌਸਮ ਉਪਲਬਧ ਨਹੀਂ','Feels like':'ਮਹਿਸੂਸ ਤਾਪਮਾਨ','Sunrise':'ਸੂਰਜ ਚੜ੍ਹਨਾ','Sunset':'ਸੂਰਜ ਡੁੱਬਣਾ','Humidity':'ਨਮੀ','Wind speed':'ਹਵਾ ਦੀ ਗਤੀ','Rain probability':'ਮੀਂਹ ਦੀ ਸੰਭਾਵਨਾ','Pressure':'ਦਬਾਅ','UV index':'UV ਸੂਚਕਾਂਕ','Visibility':'ਦ੍ਰਿਸ਼ਟਤਾ','Today’s forecast':'ਅੱਜ ਦਾ ਪੂਰਵ-ਅਨੁਮਾਨ','7-day forecast':'7 ਦਿਨਾਂ ਦਾ ਪੂਰਵ-ਅਨੁਮਾਨ','Climate overview':'ਜਲਵਾਯੂ ਸੰਖੇਪ','Explore climate':'ਜਲਵਾਯੂ ਵੇਖੋ','Weather for everyone':'ਸਭ ਲਈ ਮੌਸਮ','Ask about the weather…':'ਮੌਸਮ ਬਾਰੇ ਪੁੱਛੋ…','Weather alerts':'ਮੌਸਮ ਚੇਤਾਵਨੀਆਂ','Official alerts aren’t available here':'ਅਧਿਕਾਰਤ ਚੇਤਾਵਨੀਆਂ ਉਪਲਬਧ ਨਹੀਂ','Pause notifications':'ਸੂਚਨਾਵਾਂ ਰੋਕੋ','Enable notifications':'ਸੂਚਨਾਵਾਂ ਚਾਲੂ ਕਰੋ','Climate insights':'ਜਲਵਾਯੂ ਜਾਣਕਾਰੀ','Current weather in {city}: {condition}, {temp}°C, with a {rain}% chance of rain this hour.':'{city} ਦਾ ਮੌਜੂਦਾ ਮੌਸਮ: {condition}, {temp}°C; ਇਸ ਘੰਟੇ ਮੀਂਹ ਦੀ ਸੰਭਾਵਨਾ {rain}%。','Live weather data is not available right now. Please try again when the forecast has loaded.':'ਲਾਈਵ ਮੌਸਮ ਜਾਣਕਾਰੀ ਇਸ ਵੇਲੇ ਉਪਲਬਧ ਨਹੀਂ। ਪੂਰਵ-ਅਨੁਮਾਨ ਲੋਡ ਹੋਣ ਤੋਂ ਬਾਅਦ ਮੁੜ ਕੋਸ਼ਿਸ਼ ਕਰੋ।','Clear sky':'ਸਾਫ਼ ਅਸਮਾਨ','Mainly clear':'ਜ਼ਿਆਦਾਤਰ ਸਾਫ਼','Partly cloudy':'ਥੋੜ੍ਹੇ ਬੱਦਲ','Overcast':'ਬੱਦਲਵਾਈ','Drizzle':'ਕਿਣਮਿਣ','Rain':'ਮੀਂਹ','Snow':'ਬਰਫ਼ਬਾਰੀ','Thunderstorm':'ਗਰਜ-ਤੂਫ਼ਾਨ'},
  Gujarati: {'WORKSPACE':'કાર્યસ્થળ','Overview':'ઝાંખી','AI Assistant':'AI સહાયક','Alerts':'હવામાન ચેતવણીઓ','Climate Insights':'આબોહવાની માહિતી','Weather intelligence':'હવામાનની માહિતી','Weather insights':'હવામાનની માહિતી','Weather information, explained in everyday language.':'હવામાનની માહિતી સરળ ભાષામાં જાણો.','Ask WeatherGPT':'WeatherGPT ને પૂછો','Settings':'સેટિંગ્સ','Weather dashboard':'હવામાન ડેશબોર્ડ','LIVE WEATHER':'લાઇવ હવામાન','Weather, made':'હવામાનને','understandable.':'સમજવામાં સરળ બનાવો.','Know what’s happening outside, and what it means for your day.':'બહારના હવામાન અને તમારા દિવસ માટે તેના અર્થ વિશે જાણો.','Search a city or location…':'શહેર અથવા સ્થળ શોધો…','Use my current location':'મારું વર્તમાન સ્થાન વાપરો','LIVE FORECAST':'લાઇવ આગાહી','Loading forecast…':'આગાહી લોડ થઈ રહી છે…','Weather unavailable':'હવામાન ઉપલબ્ધ નથી','Feels like':'અનુભવાતું તાપમાન','Sunrise':'સૂર્યોદય','Sunset':'સૂર્યાસ્ત','Humidity':'ભેજ','Wind speed':'પવનની ગતિ','Rain probability':'વરસાદની શક્યતા','Pressure':'દબાણ','UV index':'UV સૂચકાંક','Visibility':'દૃશ્યતા','Today’s forecast':'આજની આગાહી','7-day forecast':'7 દિવસની આગાહી','Climate overview':'આબોહવાની ઝાંખી','Explore climate':'આબોહવા જુઓ','Weather for everyone':'બધા માટે હવામાન','Ask about the weather…':'હવામાન વિશે પૂછો…','Weather alerts':'હવામાન ચેતવણીઓ','Official alerts aren’t available here':'સત્તાવાર ચેતવણીઓ ઉપલબ્ધ નથી','Pause notifications':'સૂચનાઓ થોભાવો','Enable notifications':'સૂચનાઓ ચાલુ કરો','Climate insights':'આબોહવાની માહિતી','Current weather in {city}: {condition}, {temp}°C, with a {rain}% chance of rain this hour.':'{city}નું વર્તમાન હવામાન: {condition}, {temp}°C; આ કલાકે વરસાદની શક્યતા {rain}%.','Live weather data is not available right now. Please try again when the forecast has loaded.':'હાલ લાઇવ હવામાન માહિતી ઉપલબ્ધ નથી. આગાહી લોડ થયા પછી ફરી પ્રયાસ કરો.','Clear sky':'ચોખ્ખું આકાશ','Mainly clear':'મોટાભાગે ચોખ્ખું','Partly cloudy':'આંશિક વાદળછાયું','Overcast':'વાદળછાયું','Drizzle':'ઝરમર વરસાદ','Rain':'વરસાદ','Snow':'બરફવર્ષા','Thunderstorm':'ગાજવીજ સાથેનું તોફાન'},
  Odia: {'WORKSPACE':'କାର୍ଯ୍ୟକ୍ଷେତ୍ର','Overview':'ସାରାଂଶ','AI Assistant':'AI ସହାୟକ','Alerts':'ପାଣିପାଗ ସତର୍କତା','Climate Insights':'ଜଳବାୟୁ ସୂଚନା','Weather intelligence':'ପାଣିପାଗ ସୂଚନା','Weather insights':'ପାଣିପାଗ ସୂଚନା','Weather information, explained in everyday language.':'ପାଣିପାଗ ସୂଚନାକୁ ସରଳ ଭାଷାରେ ଜାଣନ୍ତୁ।','Ask WeatherGPT':'WeatherGPTକୁ ପଚାରନ୍ତୁ','Settings':'ସେଟିଂସ୍','Weather dashboard':'ପାଣିପାଗ ଡ୍ୟାସବୋର୍ଡ','LIVE WEATHER':'ସିଧାସଳଖ ପାଣିପାଗ','Weather, made':'ପାଣିପାଗକୁ','understandable.':'ବୁଝିବା ସହଜ କରନ୍ତୁ।','Know what’s happening outside, and what it means for your day.':'ବାହାରର ପାଣିପାଗ ଏବଂ ଆପଣଙ୍କ ଦିନ ପାଇଁ ଏହାର ଅର୍ଥ ଜାଣନ୍ତୁ।','Search a city or location…':'ସହର କିମ୍ବା ସ୍ଥାନ ଖୋଜନ୍ତୁ…','Use my current location':'ମୋର ବର୍ତ୍ତମାନ ସ୍ଥାନ ବ୍ୟବହାର କରନ୍ତୁ','LIVE FORECAST':'ସିଧାସଳଖ ପୂର୍ବାନୁମାନ','Loading forecast…':'ପୂର୍ବାନୁମାନ ଲୋଡ୍ ହେଉଛି…','Weather unavailable':'ପାଣିପାଗ ଉପଲବ୍ଧ ନାହିଁ','Feels like':'ଅନୁଭୂତ ତାପମାତ୍ରା','Sunrise':'ସୂର୍ଯ୍ୟୋଦୟ','Sunset':'ସୂର୍ଯ୍ୟାସ୍ତ','Humidity':'ଆର୍ଦ୍ରତା','Wind speed':'ପବନର ବେଗ','Rain probability':'ବର୍ଷାର ସମ୍ଭାବନା','Pressure':'ଚାପ','UV index':'UV ସୂଚକାଙ୍କ','Visibility':'ଦୃଶ୍ୟମାନତା','Today’s forecast':'ଆଜିର ପୂର୍ବାନୁମାନ','7-day forecast':'7 ଦିନର ପୂର୍ବାନୁମାନ','Climate overview':'ଜଳବାୟୁ ସାରାଂଶ','Explore climate':'ଜଳବାୟୁ ଦେଖନ୍ତୁ','Weather for everyone':'ସମସ୍ତଙ୍କ ପାଇଁ ପାଣିପାଗ','Ask about the weather…':'ପାଣିପାଗ ବିଷୟରେ ପଚାରନ୍ତୁ…','Weather alerts':'ପାଣିପାଗ ସତର୍କତା','Official alerts aren’t available here':'ସରକାରୀ ସତର୍କତା ଉପଲବ୍ଧ ନାହିଁ','Pause notifications':'ବିଜ୍ଞପ୍ତି ବନ୍ଦ କରନ୍ତୁ','Enable notifications':'ବିଜ୍ଞପ୍ତି ଚାଲୁ କରନ୍ତୁ','Climate insights':'ଜଳବାୟୁ ସୂଚନା','Current weather in {city}: {condition}, {temp}°C, with a {rain}% chance of rain this hour.':'{city}ର ବର୍ତ୍ତମାନ ପାଣିପାଗ: {condition}, {temp}°C; ଏହି ଘଣ୍ଟାରେ ବର୍ଷା ସମ୍ଭାବନା {rain}%。','Live weather data is not available right now. Please try again when the forecast has loaded.':'ବର୍ତ୍ତମାନ ସିଧାସଳଖ ପାଣିପାଗ ସୂଚନା ଉପଲବ୍ଧ ନାହିଁ। ପୂର୍ବାନୁମାନ ଲୋଡ୍ ହେଲେ ପୁଣି ଚେଷ୍ଟା କରନ୍ତୁ।','Clear sky':'ନିର୍ମଳ ଆକାଶ','Mainly clear':'ମୁଖ୍ୟତଃ ନିର୍ମଳ','Partly cloudy':'ଆଂଶିକ ମେଘୁଆ','Overcast':'ମେଘୁଆ','Drizzle':'ଝିପିଝିପି ବର୍ଷା','Rain':'ବର୍ଷା','Snow':'ତୁଷାରପାତ','Thunderstorm':'ବଜ୍ରପାତ ସହିତ ଝଡ଼'}
};
const extraTranslations: Record<string, Record<string, string>> = {
  Hindi:{'Weather':'मौसम','Local time':'स्थानीय समय','WEATHER OVERVIEW':'मौसम का सारांश','Forecast from Open-Meteo':'Open-Meteo का पूर्वानुमान','FORECAST STATUS':'पूर्वानुमान स्थिति','Forecast':'पूर्वानुमान','rain chance':'बारिश की संभावना','Today':'आज','Now':'अभी','NEXT 9 HOURS':'अगले 9 घंटे','7 DAYS':'7 दिन','Temperature':'तापमान','WeatherGPT Assistant':'WeatherGPT सहायक','Ask questions using everyday language':'आसान भाषा में सवाल पूछें','What would you like to know?':'आप क्या जानना चाहते हैं?','Current relative humidity':'मौजूदा आर्द्रता','Current surface wind':'मौजूदा सतही हवा','Current local hour':'इस स्थानीय घंटे में','Surface pressure':'सतही वायुदाब','Hourly forecast':'प्रति घंटे का पूर्वानुमान','Answers based on the current forecast.':'मौजूदा पूर्वानुमान पर आधारित जवाब।','Try voice assistant':'वॉइस सहायक आज़माएँ'},
  Telugu:{'Weather':'వాతావరణం','Local time':'స్థానిక సమయం','WEATHER OVERVIEW':'వాతావరణ సారాంశం','Forecast from Open-Meteo':'Open-Meteo అంచనా','FORECAST STATUS':'అంచనా స్థితి','Forecast':'అంచనా','rain chance':'వర్షం పడే అవకాశం','Today':'ఈ రోజు','Now':'ఇప్పుడు','NEXT 9 HOURS':'తదుపరి 9 గంటలు','7 DAYS':'7 రోజులు','Temperature':'ఉష్ణోగ్రత','WeatherGPT Assistant':'WeatherGPT సహాయకుడు','Ask questions using everyday language':'సాధారణ భాషలో ప్రశ్నలు అడగండి','What would you like to know?':'మీరు ఏమి తెలుసుకోవాలనుకుంటున్నారు?','Current relative humidity':'ప్రస్తుత సాపేక్ష తేమ','Current surface wind':'ప్రస్తుత ఉపరితల గాలి','Current local hour':'ప్రస్తుత స్థానిక గంట','Surface pressure':'ఉపరితల పీడనం','Hourly forecast':'గంటవారీ అంచనా','Answers based on the current forecast.':'ప్రస్తుత అంచనా ఆధారంగా సమాధానాలు.','Try voice assistant':'వాయిస్ సహాయకుడిని ప్రయత్నించండి'},
  Tamil:{'Weather':'வானிலை','Local time':'உள்ளூர் நேரம்','WEATHER OVERVIEW':'வானிலை கண்ணோட்டம்','Forecast from Open-Meteo':'Open-Meteo முன்னறிவிப்பு','FORECAST STATUS':'முன்னறிவிப்பு நிலை','Forecast':'முன்னறிவிப்பு','rain chance':'மழை வாய்ப்பு','Today':'இன்று','Now':'இப்போது','NEXT 9 HOURS':'அடுத்த 9 மணிநேரம்','7 DAYS':'7 நாட்கள்','Temperature':'வெப்பநிலை','WeatherGPT Assistant':'WeatherGPT உதவியாளர்','Ask questions using everyday language':'எளிய மொழியில் கேள்விகளைக் கேளுங்கள்','What would you like to know?':'நீங்கள் என்ன அறிய விரும்புகிறீர்கள்?','Current relative humidity':'தற்போதைய ஈரப்பதம்','Current surface wind':'தற்போதைய தரைக்காற்று','Current local hour':'இந்த உள்ளூர் மணிநேரம்','Surface pressure':'மேற்பரப்பு அழுத்தம்','Hourly forecast':'மணிநேர முன்னறிவிப்பு','Answers based on the current forecast.':'தற்போதைய முன்னறிவிப்பின் அடிப்படையிலான பதில்கள்.','Try voice assistant':'குரல் உதவியாளரை முயற்சிக்கவும்'},
  Kannada:{'Weather':'ಹವಾಮಾನ','Local time':'ಸ್ಥಳೀಯ ಸಮಯ','WEATHER OVERVIEW':'ಹವಾಮಾನ ಅವಲೋಕನ','Forecast from Open-Meteo':'Open-Meteo ಮುನ್ಸೂಚನೆ','FORECAST STATUS':'ಮುನ್ಸೂಚನೆ ಸ್ಥಿತಿ','Forecast':'ಮುನ್ಸೂಚನೆ','rain chance':'ಮಳೆಯ ಸಾಧ್ಯತೆ','Today':'ಇಂದು','Now':'ಈಗ','NEXT 9 HOURS':'ಮುಂದಿನ 9 ಗಂಟೆಗಳು','7 DAYS':'7 ದಿನಗಳು','Temperature':'ತಾಪಮಾನ','WeatherGPT Assistant':'WeatherGPT ಸಹಾಯಕ','Ask questions using everyday language':'ಸರಳ ಭಾಷೆಯಲ್ಲಿ ಪ್ರಶ್ನೆ ಕೇಳಿ','What would you like to know?':'ನೀವು ಏನು ತಿಳಿಯಲು ಬಯಸುತ್ತೀರಿ?','Current relative humidity':'ಪ್ರಸ್ತುತ ಆರ್ದ್ರತೆ','Current surface wind':'ಪ್ರಸ್ತುತ ಮೇಲ್ಮೈ ಗಾಳಿ','Current local hour':'ಈ ಸ್ಥಳೀಯ ಗಂಟೆ','Surface pressure':'ಮೇಲ್ಮೈ ಒತ್ತಡ','Hourly forecast':'ಗಂಟೆಯ ಮುನ್ಸೂಚನೆ','Answers based on the current forecast.':'ಪ್ರಸ್ತುತ ಮುನ್ಸೂಚನೆ ಆಧಾರಿತ ಉತ್ತರಗಳು.','Try voice assistant':'ಧ್ವನಿ ಸಹಾಯಕವನ್ನು ಪ್ರಯತ್ನಿಸಿ'},
  Malayalam:{'Weather':'കാലാവസ്ഥ','Local time':'പ്രാദേശിക സമയം','WEATHER OVERVIEW':'കാലാവസ്ഥാ അവലോകനം','Forecast from Open-Meteo':'Open-Meteo പ്രവചനം','FORECAST STATUS':'പ്രവചന നില','Forecast':'പ്രവചനം','rain chance':'മഴയ്ക്കുള്ള സാധ്യത','Today':'ഇന്ന്','Now':'ഇപ്പോൾ','NEXT 9 HOURS':'അടുത്ത 9 മണിക്കൂർ','7 DAYS':'7 ദിവസം','Temperature':'താപനില','WeatherGPT Assistant':'WeatherGPT സഹായി','Ask questions using everyday language':'ലളിതമായ ഭാഷയിൽ ചോദിക്കൂ','What would you like to know?':'നിങ്ങൾക്ക് എന്താണ് അറിയേണ്ടത്?','Current relative humidity':'നിലവിലെ ആപേക്ഷിക ഈർപ്പം','Current surface wind':'നിലവിലെ ഉപരിതല കാറ്റ്','Current local hour':'ഈ പ്രാദേശിക മണിക്കൂർ','Surface pressure':'ഉപരിതല മർദ്ദം','Hourly forecast':'മണിക്കൂർ പ്രവചനം','Answers based on the current forecast.':'നിലവിലെ പ്രവചനത്തെ അടിസ്ഥാനമാക്കിയുള്ള മറുപടികൾ.','Try voice assistant':'ശബ്ദ സഹായിയെ പരീക്ഷിക്കുക'},
  Marathi:{'Weather':'हवामान','Local time':'स्थानिक वेळ','WEATHER OVERVIEW':'हवामानाचा आढावा','Forecast from Open-Meteo':'Open-Meteo चा अंदाज','FORECAST STATUS':'अंदाजाची स्थिती','Forecast':'अंदाज','rain chance':'पावसाची शक्यता','Today':'आज','Now':'आत्ता','NEXT 9 HOURS':'पुढील 9 तास','7 DAYS':'7 दिवस','Temperature':'तापमान','WeatherGPT Assistant':'WeatherGPT सहाय्यक','Ask questions using everyday language':'सोप्या भाषेत प्रश्न विचारा','What would you like to know?':'तुम्हाला काय जाणून घ्यायचे आहे?','Current relative humidity':'सध्याची सापेक्ष आर्द्रता','Current surface wind':'सध्याचा पृष्ठभागावरील वारा','Current local hour':'या स्थानिक तासात','Surface pressure':'पृष्ठभागावरील दाब','Hourly forecast':'तासाचा अंदाज','Answers based on the current forecast.':'सध्याच्या अंदाजावर आधारित उत्तरे.','Try voice assistant':'आवाज सहाय्यक वापरून पहा'},
  Bengali:{'Weather':'আবহাওয়া','Local time':'স্থানীয় সময়','WEATHER OVERVIEW':'আবহাওয়ার সারসংক্ষেপ','Forecast from Open-Meteo':'Open-Meteo পূর্বাভাস','FORECAST STATUS':'পূর্বাভাসের অবস্থা','Forecast':'পূর্বাভাস','rain chance':'বৃষ্টির সম্ভাবনা','Today':'আজ','Now':'এখন','NEXT 9 HOURS':'পরবর্তী ৯ ঘণ্টা','7 DAYS':'৭ দিন','Temperature':'তাপমাত্রা','WeatherGPT Assistant':'WeatherGPT সহকারী','Ask questions using everyday language':'সহজ ভাষায় প্রশ্ন করুন','What would you like to know?':'আপনি কী জানতে চান?','Current relative humidity':'বর্তমান আপেক্ষিক আর্দ্রতা','Current surface wind':'বর্তমান ভূপৃষ্ঠের বাতাস','Current local hour':'এই স্থানীয় ঘণ্টায়','Surface pressure':'ভূপৃষ্ঠের চাপ','Hourly forecast':'ঘণ্টাভিত্তিক পূর্বাভাস','Answers based on the current forecast.':'বর্তমান পূর্বাভাসের ভিত্তিতে উত্তর।','Try voice assistant':'ভয়েস সহকারী ব্যবহার করুন'},
  Punjabi:{'Weather':'ਮੌਸਮ','Local time':'ਸਥਾਨਕ ਸਮਾਂ','WEATHER OVERVIEW':'ਮੌਸਮ ਸੰਖੇਪ','Forecast from Open-Meteo':'Open-Meteo ਪੂਰਵ-ਅਨੁਮਾਨ','FORECAST STATUS':'ਪੂਰਵ-ਅਨੁਮਾਨ ਸਥਿਤੀ','Forecast':'ਪੂਰਵ-ਅਨੁਮਾਨ','rain chance':'ਮੀਂਹ ਦੀ ਸੰਭਾਵਨਾ','Today':'ਅੱਜ','Now':'ਹੁਣ','NEXT 9 HOURS':'ਅਗਲੇ 9 ਘੰਟੇ','7 DAYS':'7 ਦਿਨ','Temperature':'ਤਾਪਮਾਨ','WeatherGPT Assistant':'WeatherGPT ਸਹਾਇਕ','Ask questions using everyday language':'ਸੌਖੀ ਭਾਸ਼ਾ ਵਿੱਚ ਸਵਾਲ ਪੁੱਛੋ','What would you like to know?':'ਤੁਸੀਂ ਕੀ ਜਾਣਨਾ ਚਾਹੁੰਦੇ ਹੋ?','Current relative humidity':'ਮੌਜੂਦਾ ਨਮੀ','Current surface wind':'ਮੌਜੂਦਾ ਸਤਹੀ ਹਵਾ','Current local hour':'ਇਸ ਸਥਾਨਕ ਘੰਟੇ ਵਿੱਚ','Surface pressure':'ਸਤਹੀ ਦਬਾਅ','Hourly forecast':'ਘੰਟਾਵਾਰ ਪੂਰਵ-ਅਨੁਮਾਨ','Answers based on the current forecast.':'ਮੌਜੂਦਾ ਪੂਰਵ-ਅਨੁਮਾਨ ਦੇ ਆਧਾਰ ’ਤੇ ਜਵਾਬ।','Try voice assistant':'ਆਵਾਜ਼ ਸਹਾਇਕ ਅਜ਼ਮਾਓ'},
  Gujarati:{'Weather':'હવામાન','Local time':'સ્થાનિક સમય','WEATHER OVERVIEW':'હવામાનની ઝાંખી','Forecast from Open-Meteo':'Open-Meteo આગાહી','FORECAST STATUS':'આગાહીની સ્થિતિ','Forecast':'આગાહી','rain chance':'વરસાદની શક્યતા','Today':'આજે','Now':'હમણાં','NEXT 9 HOURS':'આગામી 9 કલાક','7 DAYS':'7 દિવસ','Temperature':'તાપમાન','WeatherGPT Assistant':'WeatherGPT સહાયક','Ask questions using everyday language':'સરળ ભાષામાં પ્રશ્નો પૂછો','What would you like to know?':'તમે શું જાણવા માંગો છો?','Current relative humidity':'વર્તમાન સાપેક્ષ ભેજ','Current surface wind':'વર્તમાન સપાટીનો પવન','Current local hour':'આ સ્થાનિક કલાકમાં','Surface pressure':'સપાટીનું દબાણ','Hourly forecast':'કલાકદીઠ આગાહી','Answers based on the current forecast.':'વર્તમાન આગાહી પર આધારિત જવાબો.','Try voice assistant':'વૉઇસ સહાયક અજમાવો'},
  Odia:{'Weather':'ପାଣିପାଗ','Local time':'ସ୍ଥାନୀୟ ସମୟ','WEATHER OVERVIEW':'ପାଣିପାଗ ସାରାଂଶ','Forecast from Open-Meteo':'Open-Meteo ପୂର୍ବାନୁମାନ','FORECAST STATUS':'ପୂର୍ବାନୁମାନ ସ୍ଥିତି','Forecast':'ପୂର୍ବାନୁମାନ','rain chance':'ବର୍ଷାର ସମ୍ଭାବନା','Today':'ଆଜି','Now':'ବର୍ତ୍ତମାନ','NEXT 9 HOURS':'ପରବର୍ତ୍ତୀ 9 ଘଣ୍ଟା','7 DAYS':'7 ଦିନ','Temperature':'ତାପମାତ୍ରା','WeatherGPT Assistant':'WeatherGPT ସହାୟକ','Ask questions using everyday language':'ସରଳ ଭାଷାରେ ପ୍ରଶ୍ନ ପଚାରନ୍ତୁ','What would you like to know?':'ଆପଣ କଣ ଜାଣିବାକୁ ଚାହାଁନ୍ତି?','Current relative humidity':'ବର୍ତ୍ତମାନ ଆପେକ୍ଷିକ ଆର୍ଦ୍ରତା','Current surface wind':'ବର୍ତ୍ତମାନ ସ୍ଥଳଭାଗର ପବନ','Current local hour':'ଏହି ସ୍ଥାନୀୟ ଘଣ୍ଟାରେ','Surface pressure':'ଭୂପୃଷ୍ଠ ଚାପ','Hourly forecast':'ଘଣ୍ଟାଭିତ୍ତିକ ପୂର୍ବାନୁମାନ','Answers based on the current forecast.':'ବର୍ତ୍ତମାନର ପୂର୍ବାନୁମାନ ଆଧାରିତ ଉତ୍ତର।','Try voice assistant':'ଭଏସ୍ ସହାୟକ ଚେଷ୍ଟା କରନ୍ତୁ'}
};

function weatherDescription(code: number) {
  if (code === 0) return 'Clear sky';
  if (code === 1) return 'Mainly clear';
  if (code === 2) return 'Partly cloudy';
  if (code === 3) return 'Overcast';
  if ([45, 48].includes(code)) return 'Fog';
  if ([51, 53, 55, 56, 57].includes(code)) return 'Drizzle';
  if ([61, 63, 65, 66, 67, 80, 81, 82].includes(code)) return 'Rain';
  if ([71, 73, 75, 77, 85, 86].includes(code)) return 'Snow';
  if ([95, 96, 99].includes(code)) return 'Thunderstorm';
  return 'Conditions unavailable';
}

function weatherKind(code: number) {
  if ([0, 1].includes(code)) return 'sun';
  if ([2, 3, 45, 48].includes(code)) return 'cloud';
  return 'rain';
}

function WeatherIcon({kind='sun', size=24}: {kind?: string; size?: number}) {
  return kind === 'rain' ? <CloudRain size={size}/> : kind === 'cloud' ? <Cloud size={size}/> : <Sun size={size}/>;
}

function formatClock(value: string) {
  const [hour, minute] = value.slice(11, 16).split(':').map(Number);
  return `${hour % 12 || 12}:${String(minute).padStart(2, '0')} ${hour >= 12 ? 'PM' : 'AM'}`;
}

function App() {
  const [location, setLocation] = useState<Location>(defaultLocation);
  const [forecast, setForecast] = useState<Forecast | null>(null);
  const [loading, setLoading] = useState(true);
  const [weatherError, setWeatherError] = useState('');
  const [search, setSearch] = useState('');
  const [matches, setMatches] = useState<Location[]>([]);
  const [searchError, setSearchError] = useState('');
  const [section, setSection] = useState('Overview');
  const [lang, setLang] = useState(() => {
    const savedLanguage = localStorage.getItem('weathergpt-language');
    return savedLanguage && localeByLanguage[savedLanguage] ? savedLanguage : 'English';
  });
  const [query, setQuery] = useState('');
  const [messages, setMessages] = useState<any[]>([]);
  const [mobileMenu, setMobileMenu] = useState(false);
  const [alertOn, setAlertOn] = useState(true);
  const [notice, setNotice] = useState('');
  const [now, setNow] = useState(new Date());
  const t = (text: string) => translations[lang]?.[text] || extraTranslations[lang]?.[text] || translatedQuestions[lang]?.[starterQuestions.indexOf(text)] || text;

  useEffect(() => {
    document.documentElement.lang = localeByLanguage[lang] || 'en';
    localStorage.setItem('weathergpt-language', lang);
  }, [lang]);

  useEffect(() => {
    const timer = window.setInterval(() => setNow(new Date()), 60_000);
    return () => window.clearInterval(timer);
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    let active = true;
    const loadForecast = async () => {
      setLoading(true);
      setWeatherError('');
      try {
        const params = new URLSearchParams({
          latitude: String(location.latitude),
          longitude: String(location.longitude),
          current: 'temperature_2m,relative_humidity_2m,apparent_temperature,is_day,weather_code,wind_speed_10m,surface_pressure',
          hourly: 'temperature_2m,precipitation_probability,weather_code,uv_index,visibility',
          daily: 'weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max,sunrise,sunset',
          forecast_days: '7',
          timezone: 'auto'
        });
        const response = await fetch(`https://api.open-meteo.com/v1/forecast?${params}`, {signal: controller.signal});
        if (!response.ok) throw new Error(`Weather provider returned ${response.status}`);
        const data = await response.json();
        if (!data.current || !data.hourly || !data.daily || !data.timezone) {
          throw new Error('Weather provider returned incomplete forecast data');
        }
        if (active) setForecast(data);
      } catch (error) {
        if (active && !(error instanceof DOMException && error.name === 'AbortError')) {
          setForecast(null);
          setWeatherError('Live weather is unavailable right now. Check your connection and try again.');
          console.error('Unable to load weather forecast:', error);
        }
      } finally {
        if (active) setLoading(false);
      }
    };
    loadForecast();
    const refresh = window.setInterval(loadForecast, 15 * 60 * 1000);
    return () => {
      active = false;
      controller.abort();
      window.clearInterval(refresh);
    };
  }, [location]);

  useEffect(() => {
    const term = search.trim();
    if (term.length < 2) {
      setMatches([]);
      setSearchError('');
      return;
    }
    const controller = new AbortController();
    const timer = window.setTimeout(async () => {
      try {
        const params = new URLSearchParams({name: term, count: '5', language: 'en', format: 'json'});
        const response = await fetch(`https://geocoding-api.open-meteo.com/v1/search?${params}`, {signal: controller.signal});
        if (!response.ok) throw new Error(`Geocoding provider returned ${response.status}`);
        const data = await response.json();
        setMatches(data.results || []);
        setSearchError('');
      } catch (error) {
        if (!(error instanceof DOMException && error.name === 'AbortError')) {
          setMatches([]);
          setSearchError('Location search is temporarily unavailable.');
          console.error('Unable to search locations:', error);
        }
      }
    }, 300);
    return () => {
      window.clearTimeout(timer);
      controller.abort();
    };
  }, [search]);

  const city = location.name;
  const current = forecast?.current;
  const currentHour = forecast && current
    ? Math.max(0, forecast.hourly.time.findIndex((time: string) => time.slice(0, 13) >= current.time.slice(0, 13)))
    : 0;
  const hourlyForecast = forecast
    ? forecast.hourly.time.slice(currentHour, currentHour + 9).map((time: string, index: number) => ({
        time: index === 0 ? 'Now' : formatClock(time),
        temp: forecast.hourly.temperature_2m[currentHour + index],
        rain: forecast.hourly.precipitation_probability[currentHour + index] ?? 0,
        code: forecast.hourly.weather_code[currentHour + index]
      }))
    : [];
  const dailyForecast = forecast
    ? forecast.daily.time.map((date: string, index: number) => ({
        date,
        code: forecast.daily.weather_code[index],
        high: forecast.daily.temperature_2m_max[index],
        low: forecast.daily.temperature_2m_min[index],
        rain: forecast.daily.precipitation_probability_max[index] ?? 0
      }))
    : [];
  const weatherCode = current?.weather_code ?? 0;
  const rainChance = forecast ? forecast.hourly.precipitation_probability[currentHour] ?? 0 : '--';
  const uv = forecast ? forecast.hourly.uv_index[currentHour] : null;
  const visibility = forecast ? forecast.hourly.visibility[currentHour] : null;
  const locationName = [location.name, location.admin1, location.country].filter(Boolean).join(', ');
  const localDate = new Intl.DateTimeFormat(localeByLanguage[lang] || 'en', {weekday: 'long', month: 'long', day: 'numeric', timeZone: forecast?.timezone || 'UTC'}).format(now);
  const localTime = forecast
    ? new Intl.DateTimeFormat(localeByLanguage[lang] || 'en', {hour: 'numeric', minute: '2-digit', timeZone: forecast.timezone}).format(now)
    : '';
  const updatedAt = current?.time ? formatClock(current.time) : '';

  const selectLocation = (place: Location) => {
    setLocation(place);
    setSearch('');
    setMatches([]);
    setSearchError('');
    setNotice(`Loading live forecast for ${place.name}…`);
    window.setTimeout(() => setNotice(''), 3000);
  };
  const locate = () => {
    if (!navigator.geolocation) {
      setNotice('Location access is not supported by this browser.');
      return;
    }
    setNotice('Finding your location…');
    navigator.geolocation.getCurrentPosition(position => {
      const {latitude, longitude} = position.coords;
      selectLocation({name: 'Current location', latitude, longitude});
    }, error => {
      setNotice(error.code === error.PERMISSION_DENIED ? 'Location permission was denied.' : 'Unable to determine your location.');
    }, {enableHighAccuracy: true, timeout: 10000});
  };
  const weatherAnswer = (snapshot: any) => {
    if (!snapshot) return t('Live weather data is not available right now. Please try again when the forecast has loaded.');
    return t('Current weather in {city}: {condition}, {temp}°C, with a {rain}% chance of rain this hour.')
      .replace('{city}', snapshot.city)
      .replace('{condition}', t(weatherDescription(snapshot.code)))
      .replace('{temp}', String(snapshot.temp))
      .replace('{rain}', String(snapshot.rain));
  };
  const send = (text=query) => {
    if (!text.trim()) return;
    const q = text.trim();
    const snapshot = current ? {city, code: weatherCode, temp: Math.round(current.temperature_2m), rain: rainChance} : null;
    setMessages((items: any[]) => [...items, {role: 'user', text: q}, {role: 'assistant', snapshot}]);
    setQuery('');
    setSection('AI Assistant');
  };
  const voice = () => {
    const Speech = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!Speech) {
      setNotice('Speech recognition is not supported in this browser.');
      return;
    }
    const rec = new Speech();
    rec.lang = localeByLanguage[lang] || 'en-IN';
    rec.onresult = (event: any) => setQuery(event.results[0][0].transcript);
    rec.start();
  };
  const nav = [{name:'Overview',icon:BarChart3},{name:'AI Assistant',icon:MessageCircle},{name:'Alerts',icon:Bell},{name:'Climate Insights',icon:Leaf}];

  return <div className="app">
    <aside className={`sidebar ${mobileMenu ? 'open' : ''}`}>
      <div className="brand"><div className="brand-icon"><Sun size={22}/></div><div><b>WeatherGPT</b><small>Weather intelligence</small></div><button className="close-menu" onClick={() => setMobileMenu(false)}><X/></button></div>
      <div className="nav-label">{t('WORKSPACE')}</div>
      {nav.map(item => <button key={item.name} className={`nav-item ${section === item.name ? 'active' : ''}`} onClick={() => {setSection(item.name);setMobileMenu(false)}}><item.icon size={18}/><span>{t(item.name)}</span>{item.name === 'Alerts' && <span className="nav-count">—</span>}</button>)}
      <div className="side-bottom"><div className="side-card"><div className="side-card-icon"><Sparkles size={18}/></div><b>{t('Weather insights')}</b><p>{t('Weather information, explained in everyday language.')}</p><button onClick={() => setSection('AI Assistant')}>{t('Ask WeatherGPT')} <ChevronRight size={15}/></button></div><button className="nav-item"><Settings size={18}/>{t('Settings')}</button><div className="profile"><div className="avatar">WG</div><div><b>{t('Guest user')}</b><small>{t('Weather dashboard')}</small></div></div></div>
    </aside>
    <main className="main">
      <header className="topbar"><button className="hamburger" onClick={() => setMobileMenu(true)}><Menu/></button><div className="breadcrumb">{t('Weather')} <ChevronRight size={15}/> <b>{t(section)}</b></div><div className="top-actions"><div className="demo-pill"><span></span> {t('LIVE WEATHER')}</div><select value={lang} onChange={event => setLang(event.target.value)} aria-label="Language"><option value="English">English</option><option value="Hindi">हिन्दी</option><option value="Telugu">తెలుగు</option><option value="Tamil">தமிழ்</option><option value="Kannada">ಕನ್ನಡ</option><option value="Malayalam">മലയാളം</option><option value="Marathi">मराठी</option><option value="Bengali">বাংলা</option><option value="Punjabi">ਪੰਜਾਬੀ</option><option value="Gujarati">ગુજરાતી</option><option value="Odia">ଓଡ଼ିଆ</option></select></div></header>
      <div className="content">
        <div className="welcome"><div><div className="eyebrow">{localDate.toUpperCase()} · {t('WEATHER OVERVIEW')}</div><h1>{t('Weather, made')} <span>{t('understandable.')}</span></h1><p>{localTime ? `${t('Local time')} ${localTime} · ` : ''}{t('Know what’s happening outside, and what it means for your day.')}</p></div>
          <div className="search-wrap"><Search size={18}/><input value={search} onChange={event => setSearch(event.target.value)} onKeyDown={event => event.key === 'Enter' && matches[0] && selectLocation(matches[0])} placeholder={t('Search a city or location…')} aria-label={t('Search a city or location…')}/>
            {search.trim().length >= 2 && <div className="search-results">{matches.map((place, index) => <button onClick={() => selectLocation(place)} key={`${place.latitude}-${place.longitude}-${index}`}><MapPin size={16}/>{place.name}<span>{[place.admin1, place.country].filter(Boolean).join(', ')}</span></button>)}{searchError && <div className="no-results">{searchError}</div>}{!searchError && matches.length === 0 && <div className="no-results">Searching locations…</div>}</div>}
            <button className="locate" onClick={locate} title={t('Use my current location')}><LocateFixed size={18}/></button>
          </div>
        </div>
        {notice && <div className="notice">{notice}</div>}
        {section === 'Overview' && <>
          {weatherError && <div className="notice" role="alert">{weatherError}</div>}
          <div className="hero-grid"><div className="weather-hero"><div className="hero-top"><div><div className="city"><MapPin size={16}/>{locationName} <span className="current-tag">{t('LIVE FORECAST')}</span></div><h2>{current ? t(weatherDescription(weatherCode)) : loading ? t('Loading forecast…') : t('Weather unavailable')}</h2><p>{current ? `${t('Forecast from Open-Meteo')} · ${t('Local time')} ${localTime}` : t('No sample readings are shown')}</p></div><div className="big-weather"><WeatherIcon kind={weatherKind(weatherCode)} size={64}/></div></div>
            <div className="temp-row"><div className="temperature">{current ? Math.round(current.temperature_2m) : '—'}<span>°</span></div><div className="temp-meta">{t('Feels like')} {current ? `${Math.round(current.apparent_temperature)}°` : '—'}<br/><span>H: {dailyForecast[0]?.high ?? '—'}° · L: {dailyForecast[0]?.low ?? '—'}°</span></div></div>
            <div className="hero-footer"><div><Sunrise size={18}/><span>{t('Sunrise')} <b>{forecast?.daily.sunrise[0] ? formatClock(forecast.daily.sunrise[0]) : '—'}</b></span></div><div><Sunset size={18}/><span>{t('Sunset')} <b>{forecast?.daily.sunset[0] ? formatClock(forecast.daily.sunset[0]) : '—'}</b></span></div><div className="hero-foot-right">{updatedAt ? `${t('Provider update')} ${updatedAt} ${t('local')}` : loading ? t('Fetching latest forecast…') : t('Update time unavailable')} <span className="dot-live"></span></div></div>
          </div><div className="alert-summary"><div className="alert-head"><div className="alert-icon"><ShieldAlert size={21}/></div><span>{t('FORECAST STATUS')}</span><div className="safe-badge">{t('Forecast')}</div></div><h3>{current ? `${rainChance}% ${t('rain chance')}` : loading ? t('Loading forecast') : t('No forecast available')}</h3><p>{current ? t('Precipitation probability for the current local hour. Forecasts are estimates and may change.') : t('A weather forecast is not an official severe-weather warning.')}</p><button onClick={() => setSection('Alerts')}>{t('About weather alerts')} <ChevronRight size={16}/></button><div className="alert-disclaimer">{t('No official alerts feed is connected')}</div></div></div>
          <div className="metrics-grid"><Metric icon={<Droplets/>} label={t('Humidity')} value={current ? `${current.relative_humidity_2m}%` : '—'} sub={t('Current relative humidity')}/><Metric icon={<Wind/>} label={t('Wind speed')} value={current ? `${Math.round(current.wind_speed_10m)} km/h` : '—'} sub={t('Current surface wind')}/><Metric icon={<CloudRain/>} label={t('Rain probability')} value={forecast ? `${rainChance}%` : '—'} sub={t('Current local hour')}/><Metric icon={<Gauge/>} label={t('Pressure')} value={current ? `${Math.round(current.surface_pressure)} hPa` : '—'} sub={t('Surface pressure')}/></div>
          <div className="metrics-grid"><Metric icon={<Thermometer/>} label={t('UV index')} value={uv === null ? '—' : `${uv}`} sub={t('Hourly forecast')}/><Metric icon={<Globe2/>} label={t('Visibility')} value={visibility === null ? '—' : `${(visibility / 1000).toFixed(1)} km`} sub={t('Hourly forecast')}/></div>
          <div className="section-title"><div><h2>{t('Today’s forecast')}</h2><p>{t('Hourly forecast in local time')}</p></div><span className="small-tag">{t('NEXT 9 HOURS')}</span></div><div className="hourly-card"><div className="hourly-scroll">{hourlyForecast.map((hour: any, index: number) => <div className={`hour ${index === 0 ? 'now' : ''}`} key={`${hour.time}-${index}`}><span>{index === 0 ? t('Now') : hour.time}</span><WeatherIcon kind={weatherKind(hour.code)} size={24}/><b>{Math.round(hour.temp)}°</b><small><Droplets size={12}/>{hour.rain}%</small></div>)}{!forecast && !loading && <div className="no-results">{t('Hourly forecast unavailable.')}</div>}</div></div>
          <div className="section-title"><div><h2>{t('7-day forecast')}</h2><p>{t('Daily forecast in')} {forecast?.timezone || t('local')} {t('time')}</p></div><span className="small-tag">{t('7 DAYS')}</span></div><div className="weekly-card">{dailyForecast.map((day: any, index: number) => <div className="day" key={day.date}><span className="day-name">{index === 0 ? t('Today') : new Intl.DateTimeFormat(localeByLanguage[lang] || 'en', {weekday: 'short', timeZone: 'UTC'}).format(new Date(`${day.date}T12:00:00Z`))}</span><WeatherIcon kind={weatherKind(day.code)} size={25}/><span className="rain-label"><Droplets size={12}/>{day.rain}%</span><div className="range"><span>{Math.round(day.low)}°</span><div className="range-bar"><i style={{left:`${Math.max(0, (day.low - 10) * 4)}%`,width:`${Math.max(8, (day.high - day.low) * 4)}%`}}/></div><b>{Math.round(day.high)}°</b></div></div>)}{!forecast && !loading && <div className="no-results">{t('Daily forecast unavailable.')}</div>}</div>
          <div className="section-title"><div><h2>{t('Climate overview')}</h2><p>{t('Illustrative monthly temperature and rainfall')}</p></div><button className="link-btn" onClick={() => setSection('Climate Insights')}>{t('Explore climate')} <ChevronRight size={15}/></button></div><div className="climate-card"><div className="chart-header"><div><span className="chart-label">{t('MONTHLY TEMPERATURE')}</span><h3>{t('Seasonal patterns')}</h3></div><div className="legend"><span className="legend-temp"></span>{t('Temperature')}</div></div><ResponsiveContainer width="100%" height={220}><AreaChart data={climate}><CartesianGrid strokeDasharray="4 4" vertical={false} stroke="#24364b"/><XAxis dataKey="m" tick={{fill:'#9caec3',fontSize:12}} axisLine={false} tickLine={false}/><YAxis hide domain={[15,40]}/><Tooltip contentStyle={{background:'#10243b',border:'1px solid #253d57',borderRadius:10}}/><Area type="monotone" dataKey="t" stroke="#f8b65c" fill="#f8b65c" fillOpacity={0.14} strokeWidth={3}/></AreaChart></ResponsiveContainer><div className="chart-foot">{t('Illustrative values · Not historical observations')}</div></div>
          <div className="bottom-grid"><div className="assistant-preview"><div className="assistant-heading"><div className="ai-badge"><Sparkles size={18}/></div><div><h3>{t('Ask WeatherGPT')}</h3><p>{t('Answers based on the current forecast.')}</p></div></div><div className="suggestions">{starterQuestions.map(question => <button key={question} onClick={() => send(question)}>{t(question)}<ChevronRight size={15}/></button>)}</div><div className="chat-input"><input value={query} onChange={event => setQuery(event.target.value)} onKeyDown={event => event.key === 'Enter' && send()} placeholder={t('Ask about the weather…')}/><button className="mic" onClick={voice} title={t('Voice input')}><Mic size={18}/></button><button className="send" onClick={() => send()} title={t('Send')}><Send size={18}/></button></div></div><div className="access-card"><div className="access-icon"><Globe2 size={21}/></div><h3>{t('Weather for everyone')}</h3><p>{t('Explore language options and voice input designed to make weather information more accessible.')}</p><button onClick={() => setSection('AI Assistant')}>{t('Try voice assistant')} <ChevronRight size={16}/></button></div></div>
        </>}
        {section === 'AI Assistant' && <div className="page-panel chat-page"><div className="page-head"><div className="ai-badge"><Sparkles/></div><div><h2>{t('WeatherGPT Assistant')}</h2><p>{t('Ask questions using everyday language')} · {city}</p></div></div><div className="chat-log">{messages.length === 0 ? <div className="empty-chat"><Sparkles size={34}/><h3>{t('What would you like to know?')}</h3><p>{t('Ask about rainfall, travel, farming, temperature or the weather forecast.')}</p><div className="suggestions">{starterQuestions.map(question => <button key={question} onClick={() => send(question)}>{t(question)}<ChevronRight size={15}/></button>)}</div></div> : messages.map((message, index) => <div key={index} className={`message ${message.role}`}><div className="message-avatar">{message.role === 'user' ? t('You') : '✦'}</div><div><label>{message.role === 'user' ? t('You') : 'WeatherGPT'}</label><p>{message.role === 'assistant' ? weatherAnswer(message.snapshot) : message.text}</p></div></div>)}</div><div className="chat-input large"><input value={query} onChange={event => setQuery(event.target.value)} onKeyDown={event => event.key === 'Enter' && send()} placeholder={t('Ask a weather question…')}/><button className="mic" onClick={voice} title={t('Voice input')}><Mic/></button><button className="send" onClick={() => send()} title={t('Send')}><Send/></button></div><p className="demo-note">{t('Forecast-based information only; not an official advisory.')}</p></div>}
        {section === 'Alerts' && <div className="page-panel"><div className="page-head"><ShieldAlert/><div><h2>{t('Weather alerts')}</h2><p>{t('Location')}: {city}</p></div></div><div className="alert-detail"><div className="alert-detail-icon"><ShieldAlert/></div><div><span className="safe-badge">{t('NOT CONNECTED')}</span><h3>{t('Official alerts aren’t available here')}</h3><p>{t('This dashboard does not connect to an official severe-weather alerts service.')}</p><small>{t('For warnings, consult your national meteorological service and local authorities.')}</small></div></div><div className="metrics-grid"><Metric icon={<CloudRain/>} label={t('Rain probability')} value={forecast ? `${rainChance}%` : '—'} sub={t('Current local hour')}/><Metric icon={<Wind/>} label={t('Wind speed')} value={current ? `${Math.round(current.wind_speed_10m)} km/h` : '—'} sub={t('Current conditions')}/><Metric icon={<Thermometer/>} label={t('Temperature')} value={current ? `${Math.round(current.temperature_2m)}°C` : '—'} sub={t('Current conditions')}/><Metric icon={<Bell/>} label={t('Alert notifications')} value={alertOn ? t('Enabled') : t('Paused')} sub={t('Local display setting')}/></div><button className="primary-btn" onClick={() => setAlertOn(!alertOn)}>{alertOn ? t('Pause notifications') : t('Enable notifications')}</button><div className="safety-note"><ShieldAlert/><p>{t('Forecast data is not a substitute for official warnings. Check the relevant meteorological service and local authorities.')}</p></div></div>}
        {section === 'Climate Insights' && <div className="page-panel"><div className="page-head"><Leaf/><div><h2>{t('Climate insights')}</h2><p>{t('Illustrative seasonal patterns for')} {city}</p></div></div><div className="climate-card"><div className="chart-header"><div><span className="chart-label">{t('TEMPERATURE')}</span><h3>{t('Monthly temperature (illustrative)')}</h3></div></div><ResponsiveContainer width="100%" height={260}><AreaChart data={climate}><CartesianGrid strokeDasharray="4 4" vertical={false} stroke="#24364b"/><XAxis dataKey="m" tick={{fill:'#9caec3'}}/><YAxis tick={{fill:'#9caec3'}}/><Tooltip contentStyle={{background:'#10243b',border:'1px solid #253d57',borderRadius:10}}/><Area type="monotone" dataKey="t" stroke="#f8b65c" fill="#f8b65c" fillOpacity={0.15}/></AreaChart></ResponsiveContainer></div><div className="climate-card"><div className="chart-header"><div><span className="chart-label">{t('RAINFALL')}</span><h3>{t('Monthly rainfall (illustrative)')}</h3></div></div><ResponsiveContainer width="100%" height={260}><BarChart data={climate}><CartesianGrid strokeDasharray="4 4" vertical={false} stroke="#24364b"/><XAxis dataKey="m" tick={{fill:'#9caec3'}}/><YAxis tick={{fill:'#9caec3'}}/><Tooltip contentStyle={{background:'#10243b',border:'1px solid #253d57',borderRadius:10}}/><Bar dataKey="r" fill="#61c8e8" radius={[5,5,0,0]}/></BarChart></ResponsiveContainer></div><div className="safety-note"><Leaf/><p>{t('Charts use sample values, not verified historical climate observations. They are separate from the live forecast.')}</p></div></div>}
        <footer>WeatherGPT · {t('Live forecast by')} <a href="https://open-meteo.com/" target="_blank" rel="noreferrer">Open-Meteo</a><span>{t('Forecasts are estimates, not official warnings')}</span></footer>
      </div>
    </main>
  </div>;
}

function Metric({icon, label, value, sub}: any) {
  return <div className="metric"><div className="metric-icon">{icon}</div><div className="metric-text"><span>{label}</span><b>{value}</b><small>{sub}</small></div></div>;
}

createRoot(document.getElementById('root')!).render(<React.StrictMode><App/></React.StrictMode>);
