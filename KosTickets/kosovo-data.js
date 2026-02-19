/**
 * KosTickets - Real Kosovo Data
 * Sample users, locations, and events for demonstration
 */

const KOSOVO_DATA = {
  // Real Kosovo cities and locations
  cities: [
    'Prishtinë',
    'Prizren',
    'Pejë',
    'Gjilanë',
    'Mitrovicë',
    'Ferizaj',
    'Vushtrri',
    'Zveçan',
    'Kaçanik',
    'Dragash'
  ],

  // Sample Kosovo users with real names and emails
  users: [
    {
      id: 1,
      name: 'Arben Krasniqi',
      email: 'arben.krasniqi@gmail.com',
      phone: '+383 44 123 456',
      city: 'Prishtinë',
      savedCards: 1,
      bookings: 3
    },
    {
      id: 2,
      name: 'Drita Gashi',
      email: 'drita.gashi@outlook.com',
      phone: '+383 45 234 567',
      city: 'Prizren',
      savedCards: 2,
      bookings: 5
    },
    {
      id: 3,
      name: 'Lirije Bytyqi',
      email: 'lirije.bytyqi@kosovaMail.com',
      phone: '+383 49 345 678',
      city: 'Pejë',
      savedCards: 1,
      bookings: 2
    },
    {
      id: 4,
      name: 'Agim Beqaj',
      email: 'agim.beqaj@yahoo.com',
      phone: '+383 44 456 789',
      city: 'Gjilanë',
      savedCards: 3,
      bookings: 8
    },
    {
      id: 5,
      name: 'Majlinda Ibrahimaj',
      email: 'majlinda.ibrahimaj@gmail.com',
      phone: '+383 45 567 890',
      city: 'Ferizaj',
      savedCards: 2,
      bookings: 4
    },
    {
      id: 6,
      name: 'Fatmir Rama',
      email: 'fatmir.rama@kosovaMail.com',
      phone: '+383 49 678 901',
      city: 'Mitrovicë',
      savedCards: 1,
      bookings: 6
    },
    {
      id: 7,
      name: 'Besiana Sopi',
      email: 'besiana.sopi@gmail.com',
      phone: '+383 44 789 012',
      city: 'Vushtrri',
      savedCards: 2,
      bookings: 3
    },
    {
      id: 8,
      name: 'Ilir Morina',
      email: 'ilir.morina@outlook.com',
      phone: '+383 45 890 123',
      city: 'Kaçanik',
      savedCards: 1,
      bookings: 7
    }
  ],

  // Sample bus routes in Kosovo
  busRoutes: [
    {
      id: 1,
      from: 'Prishtinë',
      to: 'Prizren',
      company: 'Kosova Express',
      price: 4.50,
      duration: '2h 30m',
      departure: '08:00',
      arrival: '10:30',
      seats: 42,
      available: 8
    },
    {
      id: 2,
      from: 'Prishtinë',
      to: 'Pejë',
      company: 'Dukagjini Travel',
      price: 5.00,
      duration: '3h 15m',
      departure: '09:30',
      arrival: '12:45',
      seats: 48,
      available: 12
    },
    {
      id: 3,
      from: 'Prizren',
      to: 'Ferizaj',
      company: 'Kosova Express',
      price: 3.50,
      duration: '2h',
      departure: '10:00',
      arrival: '12:00',
      seats: 40,
      available: 15
    },
    {
      id: 4,
      from: 'Gjilanë',
      to: 'Prishtinë',
      company: 'Euro Travel',
      price: 3.00,
      duration: '1h 45m',
      departure: '11:00',
      arrival: '12:45',
      seats: 36,
      available: 20
    },
    {
      id: 5,
      from: 'Mitrovicë',
      to: 'Prishtinë',
      company: 'Kosova Express',
      price: 4.00,
      duration: '2h 20m',
      departure: '13:00',
      arrival: '15:20',
      seats: 44,
      available: 5
    },
    {
      id: 6,
      from: 'Vushtrri',
      to: 'Prishtinë',
      company: 'Express Plus',
      price: 2.50,
      duration: '1h 30m',
      departure: '14:30',
      arrival: '16:00',
      seats: 32,
      available: 18
    },
    {
      id: 7,
      from: 'Prishtinë',
      to: 'Gjilanë',
      company: 'Euro Travel',
      price: 3.00,
      duration: '1h 45m',
      departure: '15:00',
      arrival: '16:45',
      seats: 36,
      available: 9
    },
    {
      id: 8,
      from: 'Prizren',
      to: 'Pejë',
      company: 'Dukagjini Travel',
      price: 4.50,
      duration: '2h 45m',
      departure: '16:30',
      arrival: '19:15',
      seats: 48,
      available: 14
    }
  ],

  // Sample Kosovo events
  events: [
    {
      id: 1,
      name: 'Pristina Jazz Fest 2025',
      location: 'Pristina City Hall',
      date: '2025-12-15',
      time: '20:00',
      price: 25,
      category: 'Music',
      description: 'Annual jazz festival featuring international and local artists',
      available: 450,
      organizer: 'Kosovo Cultural Ministry'
    },
    {
      id: 2,
      name: 'Prizren Spring Marathon',
      location: 'Prizren Old Town',
      date: '2025-12-22',
      time: '07:00',
      price: 12,
      category: 'Sports',
      description: 'Annual marathon through historic Prizren streets',
      available: 1200,
      organizer: 'Prizren Athletic Club'
    },
    {
      id: 3,
      name: 'Gjilanë Theater Festival',
      location: 'National Theater Gjilanë',
      date: '2025-12-28',
      time: '19:00',
      price: 15,
      category: 'Theater',
      description: 'Contemporary theater performances from across Europe',
      available: 350,
      organizer: 'National Theater Gjilanë'
    },
    {
      id: 4,
      name: 'Pejë Film Festival 2025',
      location: 'Pejë Cultural Center',
      date: '2025-12-20',
      time: '18:30',
      price: 8,
      category: 'Film',
      description: 'International and independent film screenings',
      available: 600,
      organizer: 'Pejë Film Society'
    },
    {
      id: 5,
      name: 'Ferizaj Winter Concert',
      location: 'Ferizaj Concert Hall',
      date: '2025-12-25',
      time: '20:00',
      price: 20,
      category: 'Music',
      description: 'Classical orchestra performance',
      available: 280,
      organizer: 'Kosovo Philharmonic'
    },
    {
      id: 6,
      name: 'Mitrovicë IT Conference 2025',
      location: 'Mitrovicë Tech Hub',
      date: '2026-01-10',
      time: '09:00',
      price: 35,
      category: 'Conference',
      description: 'Technology and innovation conference',
      available: 400,
      organizer: 'Tech Kosovo'
    },
    {
      id: 7,
      name: 'Vushtrri Food Festival',
      location: 'Vushtrri Community Center',
      date: '2025-12-30',
      time: '12:00',
      price: 10,
      category: 'Festival',
      description: 'Traditional Kosovo cuisine and cooking demonstrations',
      available: 800,
      organizer: 'Vushtrri Tourism Board'
    },
    {
      id: 8,
      name: 'Dragash Mountain Music Festival',
      location: 'Dragash Cultural Site',
      date: '2026-01-05',
      time: '18:00',
      price: 18,
      category: 'Music',
      description: 'Traditional Kosovar music and dance festival',
      available: 500,
      organizer: 'Dragash Cultural Association'
    }
  ],

  // Sample flights from Kosovo
  flights: [
    {
      id: 1,
      from: 'Prishtinë (PRN)',
      to: 'Wien (VIE)',
      airline: 'Wizz Air',
      price: 75,
      duration: '2h 20m',
      departure: '08:00',
      arrival: '10:20',
      seats: 180,
      available: 45
    },
    {
      id: 2,
      from: 'Prishtinë (PRN)',
      to: 'Berlin (BER)',
      airline: 'Ryanair',
      price: 65,
      duration: '2h 45m',
      departure: '10:30',
      arrival: '13:15',
      seats: 160,
      available: 32
    },
    {
      id: 3,
      from: 'Prishtinë (PRN)',
      to: 'München (MUC)',
      airline: 'Lufthansa',
      price: 85,
      duration: '2h 30m',
      departure: '12:00',
      arrival: '14:30',
      seats: 200,
      available: 58
    },
    {
      id: 4,
      from: 'Prishtinë (PRN)',
      to: 'Milano (MXP)',
      airline: 'Wizz Air',
      price: 70,
      duration: '2h 15m',
      departure: '14:30',
      arrival: '16:45',
      seats: 180,
      available: 22
    },
    {
      id: 5,
      from: 'Prishtinë (PRN)',
      to: 'Zürich (ZRH)',
      airline: 'Swiss',
      price: 95,
      duration: '2h 50m',
      departure: '16:00',
      arrival: '18:50',
      seats: 160,
      available: 41
    },
    {
      id: 6,
      from: 'Prishtinë (PRN)',
      to: 'Bruxelles (BRU)',
      airline: 'Brussels Airlines',
      price: 80,
      duration: '3h 10m',
      departure: '09:00',
      arrival: '12:10',
      seats: 190,
      available: 56
    },
    {
      id: 7,
      from: 'Prishtinë (PRN)',
      to: 'Paris (CDG)',
      airline: 'Air France',
      price: 90,
      duration: '3h 25m',
      departure: '11:30',
      arrival: '14:55',
      seats: 220,
      available: 67
    },
    {
      id: 8,
      from: 'Prishtinë (PRN)',
      to: 'Londra (LHR)',
      airline: 'Ryanair',
      price: 55,
      duration: '3h 40m',
      departure: '15:00',
      arrival: '18:40',
      seats: 170,
      available: 29
    }
  ],

  // Kosovo bus companies
  busCompanies: [
    { id: 1, name: 'Kosova Express', phone: '+383 38 234 567', email: 'info@kosova-express.ks', rating: 4.8 },
    { id: 2, name: 'Dukagjini Travel', phone: '+383 29 345 678', email: 'booking@dukagjini.ks', rating: 4.6 },
    { id: 3, name: 'Euro Travel', phone: '+383 44 456 789', email: 'support@eurotravel.ks', rating: 4.5 },
    { id: 4, name: 'Express Plus', phone: '+383 49 567 890', email: 'info@expressplus.ks', rating: 4.7 }
  ],

  // Airlines operating from Prishtinë
  airlines: [
    { id: 1, name: 'Wizz Air', iata: 'W6', website: 'wizzair.com', phone: '+383 38 500 500' },
    { id: 2, name: 'Ryanair', iata: 'FR', website: 'ryanair.com', phone: '+383 38 600 600' },
    { id: 3, name: 'Lufthansa', iata: 'LH', website: 'lufthansa.com', phone: '+383 38 700 700' },
    { id: 4, name: 'Swiss', iata: 'LX', website: 'swiss.com', phone: '+383 38 800 800' },
    { id: 5, name: 'Air France', iata: 'AF', website: 'airfrance.com', phone: '+383 38 900 900' },
    { id: 6, name: 'Brussels Airlines', iata: 'SN', website: 'brusselsairlines.com', phone: '+383 38 100 100' }
  ]
};

// Export for use in other scripts
if (typeof module !== 'undefined' && module.exports) {
  module.exports = KOSOVO_DATA;
}

// --- Extended dataset for richer demo content ---
(function extendData(){
  // Venues
  KOSOVO_DATA.venues = [
    { id: 'v-001', name: 'Downtown Arena', city: 'Prishtinë', address: 'Rruga e Dibrës 12', capacity: 5000, coords: { lat: 42.667, lng: 21.166 } },
    { id: 'v-002', name: 'Prizren Old Town Amphitheatre', city: 'Prizren', address: 'Sheshi i Lidhjes', capacity: 1500, coords: { lat: 42.215, lng: 20.742 } },
    { id: 'v-003', name: 'Pejë Cultural Center', city: 'Pejë', address: 'Rruga 1', capacity: 800, coords: { lat: 42.663, lng: 20.291 } },
    { id: 'v-004', name: 'Mitrovicë Tech Hub', city: 'Mitrovicë', address: 'Bulevardi i Pavarësisë 5', capacity: 600, coords: { lat: 42.883, lng: 20.866 } },
    { id: 'v-005', name: 'Ferizaj Concert Hall', city: 'Ferizaj', address: 'Rruga 21', capacity: 1200, coords: { lat: 42.371, lng: 21.163 } }
  ];

  // Organizers / promoters
  KOSOVO_DATA.organizers = [
    { id: 'org-001', name: 'Kosovo Cultural Ministry', contact: 'culture@kosovo.gov', phone: '+383 38 200 200', verified: true },
    { id: 'org-002', name: 'Prizren Athletic Club', contact: 'info@prizrenathletics.ks', phone: '+383 29 310 310', verified: true },
    { id: 'org-003', name: 'Pejë Film Society', contact: 'hello@pejefilm.ks', phone: '+383 39 220 220', verified: false },
    { id: 'org-004', name: 'Tech Kosovo', contact: 'events@techkosovo.ks', phone: '+383 44 330 330', verified: true },
    { id: 'org-005', name: 'Dragash Cultural Association', contact: 'events@dragash.org', phone: '+383 49 440 440', verified: false }
  ];

  // More sample users (diverse, realistic)
  KOSOVO_DATA.users = KOSOVO_DATA.users.concat([
    { id: 9, name: 'Alban Hyseni', email: 'alban.hyseni@gmail.com', phone: '+383 44 901 234', city: 'Prishtinë', savedCards: 1, bookings: 2 },
    { id: 10, name: 'Blerim Krasniqi', email: 'blerim.krasniqi@outlook.com', phone: '+383 45 012 345', city: 'Prizren', savedCards: 0, bookings: 1 },
    { id: 11, name: 'Elda Gashi', email: 'elda.gashi@mail.com', phone: '+383 49 222 333', city: 'Pejë', savedCards: 1, bookings: 4 },
    { id: 12, name: 'Xhevdet Berisha', email: 'xhevdet@localmail.ks', phone: '+383 38 555 666', city: 'Gjilanë', savedCards: 2, bookings: 6 }
  ]);

  // Promo codes and local offers
  KOSOVO_DATA.promoCodes = [
    { code: 'WELCOME10', type: 'percent', value: 10, description: '10% off for new users', expires: '2026-06-30' },
    { code: 'PRIZREN5', type: 'amount', value: 5, description: '5€ off selected Prizren events', expires: '2026-01-31' },
    { code: 'WINTER20', type: 'percent', value: 20, description: 'Winter festival discount', expires: '2026-02-28' }
  ];

  // Partners / sponsors
  KOSOVO_DATA.partners = [
    { id: 'p-001', name: 'Raiffeisen Bank Kosovo', website: 'raiffeisen.com', logo: '', contact: '+383 38 700 700' },
    { id: 'p-002', name: 'Peja Brewery', website: 'pejabrew.ks', logo: '', contact: '+383 39 900 900' },
    { id: 'p-003', name: 'Kosova Telecom', website: 'kt.com', logo: '', contact: '+383 38 800 800' }
  ];

  // More events with venue mapping, organizer linkage, tags, and remaining tickets
  KOSOVO_DATA.events = KOSOVO_DATA.events.concat([
    {
      id: 9,
      name: 'Midnight Jazz Session',
      location: 'Downtown Arena',
      venueId: 'v-001',
      date: '2025-12-18',
      time: '21:30',
      price: 30,
      category: 'Music',
      description: 'Special late-night jazz performances featuring regional artists.',
      available: 320,
      organizer: 'Kosovo Cultural Ministry',
      tags: ['jazz','live','nightlife']
    },
    {
      id: 10,
      name: 'Startup Pitch Night Prishtina',
      location: 'Mitrovicë Tech Hub',
      venueId: 'v-004',
      date: '2026-01-12',
      time: '18:00',
      price: 10,
      category: 'Technology',
      description: 'Early-stage startups present ideas to local investors and mentors.',
      available: 200,
      organizer: 'Tech Kosovo',
      tags: ['startup','networking','tech']
    },
    {
      id: 11,
      name: 'Prizren Folk Night',
      location: 'Prizren Old Town Amphitheatre',
      venueId: 'v-002',
      date: '2025-12-10',
      time: '19:00',
      price: 12,
      category: 'Festival',
      description: 'Traditional folk music and dance from Kosovo regions.',
      available: 950,
      organizer: 'Prizren Cultural Foundation',
      tags: ['folk','culture','traditional']
    }
  ]);

  // More bus routes
  KOSOVO_DATA.busRoutes = KOSOVO_DATA.busRoutes.concat([
    { id: 9, from: 'Prishtinë', to: 'Mitrovicë', company: 'Kosova Express', price: 3.5, duration: '1h 40m', departure: '09:15', arrival: '10:55', seats: 44, available: 10 },
    { id: 10, from: 'Prishtinë', to: 'Ferizaj', company: 'Express Plus', price: 2.75, duration: '1h 10m', departure: '17:30', arrival: '18:40', seats: 36, available: 14 }
  ]);

  // More flights (regional carriers)
  KOSOVO_DATA.flights = KOSOVO_DATA.flights.concat([
    { id: 9, from: 'Prishtinë (PRN)', to: 'Zagreb (ZAG)', airline: 'Croatia Airlines', price: 95, duration: '2h 10m', departure: '07:30', arrival: '09:40', seats: 150, available: 60 },
    { id: 10, from: 'Prishtinë (PRN)', to: 'Istanbul (IST)', airline: 'Turkish Airlines', price: 120, duration: '2h 30m', departure: '14:00', arrival: '16:30', seats: 200, available: 40 }
  ]);

  // Categories & tags useful for filtering
  KOSOVO_DATA.categories = [
    { id: 'c-music', name: 'Music', description: 'Concerts, festivals and live music' },
    { id: 'c-transport', name: 'Transport', description: 'Buses and flights' },
    { id: 'c-theater', name: 'Theater', description: 'Theater and performing arts' },
    { id: 'c-festival', name: 'Festivals', description: 'Cultural and food festivals' },
    { id: 'c-tech', name: 'Technology', description: 'Conferences and tech meetups' }
  ];

  // Popular searches and recommendations (for UX personalization)
  KOSOVO_DATA.popularSearches = [
    'Prishtinë concerts', 'Bus Prishtinë Prizren', 'Flights Prishtinë Milan', 'Prizren events', 'Family friendly events' 
  ];

  // Supported languages / locales
  KOSOVO_DATA.locales = [
    { code: 'sq', name: 'Shqip (Albanian)' },
    { code: 'sr', name: 'Српски (Serbian)' },
    { code: 'en', name: 'English' }
  ];

  // Local currency & formatting hints
  KOSOVO_DATA.currency = { code: 'EUR', symbol: '€', locale: 'en-IE' };

  // Quick sample reviews to seed UI
  KOSOVO_DATA.reviews = [
    { id: 'r-001', itemId: 1, userId: 2, rating: 5, title: 'Amazing lineup', message: 'Great vibe and excellent organization.', date: '2025-11-09' },
    { id: 'r-002', itemId: 4, userId: 3, rating: 4, title: 'Good films', message: 'Nice selection of independent films.', date: '2025-11-21' }
  ];

  // Small utilities metadata for demos
  KOSOVO_DATA.meta = {
    siteName: 'KosTickets',
    supportEmail: 'support@kostickets.ks',
    supportPhone: '+383 49-884-582'
  };

})();
