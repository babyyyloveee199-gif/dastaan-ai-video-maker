DASTAAN AI VIDEO MAKER — FREE-FIRST MOBILE PWA PROTOTYPE

इस संस्करण में:
- Narration paste करके sentence-based scene cues
- अपनी images जोड़ना
- Optional recorded narration audio
- 9:16 Shorts और 16:9 YouTube canvas rendering
- Burned-in scene text
- Browser में WebM export

सीमाएँ:
- यह अभी full AI video generator नहीं है।
- AI image/video generation API शामिल नहीं है।
- बिना audio upload के export silent होगा।
- Export WebM है, MP4 नहीं। MP4 conversion बाद के चरण में जोड़ना होगा।
- बड़े वीडियो फोन की RAM/battery पर भारी पड़ सकते हैं।
- App install करने के लिए HTTPS hosting चाहिए; ZIP को सीधे खोलने से PWA install/offline features हर browser में नहीं चलेंगे।

मोबाइल पर परीक्षण:
1. ZIP extract करें।
2. Files को HTTPS hosting पर publish करें (जैसे GitHub Pages/Cloudflare Pages की free tier, उपलब्धता/limits के अधीन)।
3. Android Chrome में live URL खोलें।
4. Browser menu > Add to Home screen / Install app.
5. Narration, images, optional voice recording डालकर Create MP4 Video दबाएँ।
ध्यान दें: बटन का नाम अभी Create MP4 Video है, लेकिन prototype WebM export करता है — इसे MP4 कहकर गलत न समझें।

Monetization:
- Public launch से पहले privacy policy, terms, abuse controls और hosting limits जरूरी हैं।
- Ads तभी लगाएँ जब platform/ad network approval मिले।
