HOTEL SHIV SHAKTI - QR MENU + LIVE ORDER SYSTEM
================================================

FILES
- index.html   : customer menu (QR scan par yahi khulta hai)
- admin.html   : kitchen / owner dashboard (password se)
- qr.html      : 50 table ke QR codes banane aur print karne ka page
- menu.js      : poora menu (PDF se). Price ya item badalna ho to sirf yahi file edit karein
- config.js    : hotel naam, table count, admin password, Firebase settings

DEMO MODE (abhi, bina kuch setup ke)
index.html aur admin.html ko ek hi browser me kholkar test kar sakte hain.
Demo me order sirf usi browser me dikhta hai. Alag phone par live dikhane ke liye neeche Firebase setup karein.

LIVE KARNE KE 3 STEP (sab free)

STEP 1 - Firebase (database)
1. https://console.firebase.google.com par Google account se jaayein -> "Add project" (naam: shivshakti)
2. Build -> Realtime Database -> Create Database (location: Singapore) -> "Start in test mode"
3. Project settings (gear icon) -> "Your apps" -> Web app (</>) add karein -> jo firebaseConfig dikhe use copy karein
4. config.js me FIREBASE: null ki jagah wo config paste karein (databaseURL zaroor ho)
5. Realtime Database -> Rules tab me ye daal kar Publish karein:

   {
     "rules": {
       "orders": { ".read": true, ".write": true, ".indexOn": ["ts"] },
       "soldout": { ".read": true, ".write": true }
     }
   }

STEP 2 - Website upload (Vercel ya Netlify, free)
1. https://vercel.com par account banayein -> Add New -> Project -> is poore folder ko upload/deploy karein
   (ya https://app.netlify.com/drop par folder drag-drop karein)
2. Aapko address milega jaise https://shivshakti.vercel.app

STEP 3 - QR codes
1. https://shivshakti.vercel.app/qr.html kholein
2. Website address daalein -> "QR banayein" -> "Print / PDF"
3. Har table ka QR alag hai (?table=1 se ?table=50). Print karke table stand par lagayein.

DASHBOARD
- https://shivshakti.vercel.app/admin.html (password config.js me ADMIN_PASSWORD, pehle badal dein)
- "Sound chalu" button ek baar dabayein, phir naya order aane par beep bajega
- Order: NAYA -> Banana shuru -> Ready -> Serve ho gaya
- "Menu On/Off" tab se koi item "khatam" mark kar sakte hain, customer ko "Available nahi" dikhega
- Customer ka "Waiter bulayein" button dashboard par Waiter Call ke roop me aata hai
- Dashboard ko tablet ya counter ke phone/computer par khula rakhein

IMPORTANT BAATEIN
- Camera se QR scan karne par phone ek link popup dikhata hai, use ek baar tap karna padta hai.
  Ye phone ka security feature hai, kisi website se hata nahi sakte.
- Admin password abhi simple hai (shuruat ke liye). Aage chalkar Firebase Authentication jod sakte hain.
- Payment abhi khana khane ke baad counter par hota hai (online payment baad me jod sakte hain).
- Purane orders Firebase me jama rehte hain; dashboard sirf pichhle 300 orders dikhata hai.
- Apna domain (jaise shivshakti.in) lene par QR badalne nahi padenge agar link redirect kar do.
