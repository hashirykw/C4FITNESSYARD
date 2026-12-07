/* C4 Fitness Yard — site data. Edit here: every page, the plan builder and the front-desk chat read from this file.
   Sources: C4's Instagram bio (@c4fitnessyard), their official fee posters, their reels and the FuelUp menu board.
   Items marked CONFIRM still need the owner's sign-off (see README). */
window.C4 = {
  name: 'C4 Fitness Yard',
  tagline: 'Premium Feel, Affordable Deal',
  values: ['Core', 'Courage', 'Consistency', 'Commitment'],
  phone: '+92 332 3131569',
  phoneLocal: '0332-3131569',
  whatsapp: '923323131569',            // CONFIRM: same number shown with the WhatsApp icon on their posts
  email: 'info.c4fitness@gmail.com',
  instagram: 'https://www.instagram.com/c4fitnessyard/',
  threads: 'https://www.threads.net/@c4fitnessyard',
  linktree: 'https://linktr.ee/C4fitnessyard',
  facebook: '',                        // CONFIRM: add the Facebook page URL to show it in the footer
  hours: null,                         // CONFIRM: timings not published yet; chat and pages send people to WhatsApp

  branches: [
    {
      id: 'gurumandir',
      name: 'Gurumandir',
      title: 'C4 Gurumandir',
      note: 'Where it all began',
      address: 'Shop No. LG-02, Anaya Mobile Mall, Gurumandir Chowrangi, Karachi',
      landmark: 'Lower ground of Anaya Mobile Mall, opposite Meerut Kebab Paratha',
      maps: 'https://www.google.com/maps/search/?api=1&query=C4+Fitness+Yard+Anaya+Mobile+Mall+Gurumandir+Karachi',
      embed: 'https://www.google.com/maps?q=Anaya+Mobile+Mall,+Gurumandir+Chowrangi,+Karachi&z=16&output=embed',
      lat: 24.8806, lng: 67.0386,        // Gurumandir Chowrangi (approximate, used only for "nearest branch")
      img: 'media/img/gm-sign'
    },
    {
      id: 'north',
      name: 'North Chapter',
      title: 'C4 North Chapter',
      note: 'Five Star Chowrangi, North Nazimabad',
      address: 'Plot No. D-15, Block H, Five Star Chowrangi, North Nazimabad, Karachi',
      landmark: 'On Five Star Chowrangi, opposite the Imambargah',
      maps: 'https://www.google.com/maps/search/?api=1&query=C4+Fitness+Yard+Five+Star+Chowrangi+North+Nazimabad+Karachi',
      embed: 'https://www.google.com/maps?q=Five+Star+Chowrangi,+Block+H,+North+Nazimabad,+Karachi&z=16&output=embed',
      lat: 24.9398, lng: 67.0436,        // Five Star Chowrangi (approximate)
      img: 'media/img/nc-exterior'
    }
  ],

  /* Fees exactly as on C4's official "Membership Packages" posters (Rs., per month unless marked per day) */
  plans: {
    gents: {
      base: [
        { id: 'complete', name: 'Complete Gym Access', price: 6000, per: 'month', desc: 'Full access to all gym facilities and zones.' },
        { id: 'strength', name: 'Strength Access', price: 4000, per: 'month', desc: 'Strength training area and machines.' },
        { id: 'cardio', name: 'Cardio Access', price: 4000, per: 'month', desc: 'Cardio zone access.' },
        { id: 'day', name: 'Day Pass', price: 1000, per: 'day', desc: 'One day access to all facilities.' }
      ],
      addons: [
        { id: 'general', name: 'General Training', price: 3000 },
        { id: 'gpt', name: 'Group Personal Training', price: 5000 },
        { id: 'plock', name: 'Permanent Locker', price: 3000 },
        { id: 'tlock', name: 'Temporary Locker', price: 1000 }
      ]
    },
    ladies: {
      base: [
        { id: 'complete', name: 'Monthly Membership', price: 6000, per: 'month', desc: 'Full access to all gym facilities and zones.' },
        { id: 'day', name: 'Day Pass', price: 1000, per: 'day', desc: 'One day access to all facilities.' }
      ],
      addons: [
        { id: 'gpt', name: 'Group Personal Training', price: 5000 },
        { id: 'plock', name: 'Permanent Locker', price: 3000 },
        { id: 'tlock', name: 'Temporary Locker', price: 1000 }
      ]
    },
    /* "Special discounted package": gym access + group personal training */
    bundle: { name: 'Gym Access + Group Personal Training', was: 11000, price: 10000, save: 1000, needs: ['complete', 'gpt'] }
  },

  /* FuelUp Protein Café menu board, as photographed in C4's reel */
  cafe: {
    name: 'FuelUp Protein Café',
    where: 'gurumandir',               // CONFIRM: café appears in the Gurumandir walkthrough
    items: [
      { cat: 'Bowls', name: 'Fajita Grilled Chicken Bowl', price: 650, p: 42, kcal: 560, c: 52, what: '160g chicken breast, 150g rice, onion, lettuce, capsicum, sweet corn, sauce' },
      { cat: 'Bowls', name: 'Peri Peri Chicken Bowl', price: 700, p: 42, kcal: 550, c: 51, what: '160g peri peri chicken breast, 150g rice, onion, lettuce, capsicum, peri peri sauce' },
      { cat: 'Wraps', name: 'Fajita Chicken Wrap', price: 700, p: 47, kcal: 660, c: 46, what: '160g chicken breast, large tortilla, onion, lettuce, sweet corn, sauce and cheese, grilled' },
      { cat: 'Wraps', name: 'Peri Peri Chicken Wrap', price: 750, p: 47, kcal: 640, c: 46, what: '160g peri peri chicken breast, large tortilla, onion, capsicum and cheese, grilled' },
      { cat: 'Wraps', name: 'Shawarma Wrap', price: 750, p: 40, kcal: 570, c: 40, what: '160g shawarma chicken thigh, large tortilla, garlic sauce, grilled' },
      { cat: 'Salads', name: 'Airfried Fajita Chicken with Salad', price: 650, p: 38, kcal: 320, c: 15, f: 4, what: '160g chicken breast, cucumber, lettuce, onion, sweet corn, choice of sauce' },
      { cat: 'Salads', name: 'Airfried Mexican Chicken with Salad', price: 750, p: 38, kcal: 320, c: 15, f: 4, what: '160g chicken breast, cucumber, lettuce, onion, sweet corn, choice of sauce' }
    ]
  },

  rules: ['Bring a towel', 'Wear proper gym shoes', 'No access without them']
};

C4.rs = n => 'Rs. ' + Number(n).toLocaleString('en-PK');
C4.wa = (text) => 'https://wa.me/' + C4.whatsapp + '?text=' + encodeURIComponent(text || 'Assalam o Alaikum! I found C4 Fitness Yard online and want to know more.');
C4.tel = () => 'tel:' + C4.phone.replace(/\s/g, '');
C4.branch = id => C4.branches.find(b => b.id === id);
