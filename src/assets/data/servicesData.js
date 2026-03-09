// assets/data/servicesData.js

export const advertisingFormats = [
  {
    id: 1,
    name: 'Full Body Wrap',
    category: 'full-wrap',
    description: 'Complete 360-degree coverage of the auto rickshaw with your advertisement for maximum visibility in Agrippalli and surrounding areas.',
    longDescription: 'Our premium full body wrap service transforms the entire auto rickshaw into a moving billboard for your brand. Using high-quality, weather-resistant vinyl materials, we ensure your message stays vibrant and visible throughout your campaign duration. Perfect for local businesses in Agrippalli and surrounding villages, as well as regional campaigns across Andhra Pradesh and Telangana.',
    features: [
      'Complete 360° vehicle coverage (front, sides, back, roof)',
      'Premium UV-protected vinyl with glossy/matte finish options',
      'Professional installation by experienced team',
      'Weather-resistant - protects against sun, rain, and dust',
      'Removable without damaging original paint',
      '3-6 months outdoor durability',
      'Free design consultation and 2 revision rounds',
      'Daily photo updates during campaign',
      'Route tracking and estimated impressions report',
      'Quick installation within 24-48 hours of approval'
    ],
    specifications: {
      dimensions: 'Full vehicle coverage (approx. 80 sq.ft.)',
      material: 'Premium-grade cast vinyl with UV laminate',
      visibility: '360° visibility - High impact',
      installation: 'Professional application by trained installers',
      removal: 'Hassle-free removal included in package',
      durability: '3-6 months (depending on weather conditions)'
    },
    minDuration: {
      agrippalli: '1-2 days',
      apTelangana: '7 days'
    },
    areaCoverage: {
      agrippalli: {
        description: 'Agrippalli town and nearby villages within 50km radius',
        villages: [
          'Agrippalli Town', 'Ramapuram', 'Krishnapuram', 'Lakshmipuram', 
          'Govindapuram', 'Sivan Kovil', 'Mariamman Kovil', 'Pillaiyar Kovil',
          'Pudhukottai', 'Kallakurichi', 'Kondapalli', 'Venkatagiri', 
          'Thirumalai', 'Narasimhapura', 'Rajupalem'
        ],
        dailyRoute: 'Covers market areas, temple roads, bus stands, and village centers'
      },
      apTelangana: {
        description: 'All districts of Andhra Pradesh and Telangana',
        cities: [
          'Vijayawada', 'Guntur', 'Tenali', 'Mangalagiri', 'Amaravathi',
          'Visakhapatnam', 'Rajahmundry', 'Tirupati', 'Kurnool', 'Nellore',
          'Hyderabad', 'Secunderabad', 'Warangal', 'Nizamabad', 'Karimnagar'
        ],
        coverage: 'Major highways, city centers, business districts, and rural areas'
      }
    },
    pricing: {
      daily: 2999,
      weekly: 18999,
      monthly: 69999,
      quarterly: 189999, // 3 months with 25% discount
      halfYearly: 359999, // 6 months with 30% discount
      designService: 5000,
      performanceTracking: 2000
    },
    discountStructure: {
      weekly: { days: 7, discount: 10, description: '10% off on 7+ days' },
      monthly: { days: 30, discount: 20, description: '20% off on 30+ days' },
      quarterly: { days: 90, discount: 25, description: '25% off on 90+ days' },
      halfYearly: { days: 180, discount: 30, description: '30% off on 180+ days' }
    },
    images: [
      'full-wrap-front.jpg',
      'full-wrap-side.jpg', 
      'full-wrap-back.jpg',
      'full-wrap-roof.jpg',
      'full-wrap-360.jpg'
    ],
    availability: {
      totalVehicles: 1,
      vehicleNumber: 'AP16 TS 3616',
      vehicleModel: 'Bajaj RE Compact',
      vehicleType: 'CNG',
      currentStatus: 'available',
      nextAvailableDate: 'Immediate',
      driverName: 'Venkateswara Rao'
    },
    popular: true,
    featured: true
  }
];

export const vehicleInfo = {
  number: 'AP16 TS 3616',
  model: 'Bajaj RE Compact',
  year: 2022,
  type: 'CNG',
  fuelType: 'CNG',
  color: 'White (Base)',
  driver: 'Venkateswara Rao',
  driverPhone: '+91 98765 43210',
  driverExperience: '12 years',
  driverLanguages: ['Telugu', 'Tamil', 'Hindi (basic)'],
  features: [
    'GPS Tracking Enabled',
    'Premium Wrap Ready',
    'Roof Mount Compatible',
    'LED Lighting Option',
    'Digital Display Compatible'
  ],
  specifications: {
    dimensions: 'Length: 2.6m, Width: 1.3m, Height: 1.7m',
    capacity: 'Driver + 3 Passengers',
    engine: '200cc CNG Engine',
    averageSpeed: '30-40 km/h',
    dailyDistance: '120-150 km',
    operatingHours: '6:00 AM - 9:00 PM'
  },
  status: 'available',
  currentLocation: 'Agrippalli',
  lastService: '15 Jan 2024',
  nextService: '15 Mar 2024',
  insurance: 'Valid till Dec 2024',
  permit: 'AP & Telangana Transport Permit',
  registration: 'Valid till 2032'
};

export const coverageArea = {
  primary: {
    name: 'Agrippalli Region',
    type: 'Local',
    radius: '50 km',
    description: 'Agrippalli town and surrounding villages within 50km radius',
    villages: [
      'Agrippalli (Main Town)',
      'Ramapuram', 
      'Krishnapuram',
      'Lakshmipuram',
      'Govindapuram',
      'Sivan Kovil',
      'Mariamman Kovil',
      'Pillaiyar Kovil',
      'Pudhukottai',
      'Kallakurichi',
      'Kondapalli',
      'Venkatagiri',
      'Thirumalai',
      'Narasimhapura',
      'Rajupalem',
      'Venkatadripalem',
      'Chinna Ganjam',
      'Pedda Ganjam',
      'Kothapeta',
      'Gandhi Nagar',
      'Indira Nagar',
      'Sai Nagar',
      'Balaji Nagar',
      'Venkateswara Nagar'
    ],
    marketAreas: [
      'Agrippalli Main Bazaar',
      'Temple Road Commercial Area',
      'Bus Stand Market',
      'Weekly Village Markets'
    ],
    estimatedDailyImpressions: '15,000 - 25,000',
    bestFor: 'Local businesses, events, festivals, election campaigns'
  },
  secondary: {
    name: 'Andhra Pradesh & Telangana',
    type: 'Regional',
    radius: 'Full states coverage',
    description: 'Major cities and towns across Andhra Pradesh and Telangana',
    majorCities: {
      andhraPradesh: [
        'Visakhapatnam', 'Vijayawada', 'Guntur', 'Nellore', 'Kurnool',
        'Rajahmundry', 'Tirupati', 'Kakinada', 'Kadapa', 'Anantapur',
        'Vizianagaram', 'Srikakulam', 'Ongole', 'Eluru', 'Machilipatnam'
      ],
      telangana: [
        'Hyderabad', 'Warangal', 'Nizamabad', 'Karimnagar', 'Khammam',
        'Ramagundam', 'Mahbubnagar', 'Adilabad', 'Suryapet', 'Miryalaguda'
      ]
    },
    highwayRoutes: [
      'NH16 (Kolkata-Chennai)',
      'NH65 (Hyderabad-Vijayawada)',
      'NH44 (Srinagar-Kanyakumari)',
      'State Highways covering all districts'
    ],
    estimatedDailyImpressions: '25,000 - 40,000',
    bestFor: 'Regional brands, product launches, statewide campaigns'
  },
  dailyRoutes: [
    {
      name: 'Agrippalli Town Circuit',
      distance: '15 km',
      areas: ['Main Bazaar', 'Temple Road', 'Bus Stand', 'Market Area', 'Residential Colonies'],
      estimatedImpressions: '8,000-12,000',
      duration: '3-4 hours'
    },
    {
      name: 'North Village Cluster',
      distance: '45 km',
      areas: ['Ramapuram', 'Krishnapuram', 'Venkatagiri', 'Thirumalai', 'Narasimhapura'],
      estimatedImpressions: '10,000-15,000',
      duration: '4-5 hours'
    },
    {
      name: 'South Village Cluster',
      distance: '52 km',
      areas: ['Lakshmipuram', 'Govindapuram', 'Sivan Kovil', 'Mariamman Kovil', 'Pillaiyar Kovil'],
      estimatedImpressions: '12,000-18,000',
      duration: '5-6 hours'
    },
    {
      name: 'East Village Cluster',
      distance: '48 km',
      areas: ['Pudhukottai', 'Kallakurichi', 'Kothapeta', 'Kondapalli'],
      estimatedImpressions: '10,000-15,000',
      duration: '4-5 hours'
    },
    {
      name: 'West Village Cluster',
      distance: '58 km',
      areas: ['Annanagar', 'Periyakulam', 'Rajupalem', 'Venkatadripalem'],
      estimatedImpressions: '12,000-18,000',
      duration: '5-6 hours'
    },
    {
      name: 'Highway Corridor',
      distance: '95 km',
      areas: ['Vijayawada Outskirts', 'Guntur Outskirts', 'Mangalagiri', 'Tenali'],
      estimatedImpressions: '20,000-30,000',
      duration: '6-7 hours'
    }
  ],
  weeklyReach: '85,000 - 1,20,000 impressions',
  monthlyReach: '3,50,000 - 4,50,000 impressions',
  quarterlyReach: '10,00,000 - 12,00,000 impressions'
};

export const pricingRules = {
  service: 'Full Body Wrap',
  baseRate: 2999,
  currency: 'INR',
  local: {
    area: 'Agrippalli & Nearby Villages (within 50km radius)',
    minDuration: '1 day',
    maxDuration: '6 days',
    pricing: {
      '1': 2999,    // 1 day
      '2': 5998,    // 2 days
      '3': 8997,    // 3 days
      '4': 11996,   // 4 days
      '5': 14995,   // 5 days
      '6': 17994    // 6 days
    },
    notes: 'Ideal for local events, festivals, temple functions, election campaigns'
  },
  regional: {
    area: 'Andhra Pradesh & Telangana (outside 50km)',
    minDuration: '7 days',
    pricing: {
      weekly: 18999,      // 7 days - 10% discount
      monthly: 69999,     // 30 days - 20% discount
      quarterly: 189999,  // 90 days - 25% discount
      halfYearly: 359999  // 180 days - 30% discount
    },
    notes: 'Includes travel logistics, driver accommodation for long-distance campaigns'
  },
  discounts: [
    { duration: '7-29 days', discount: '10%', description: 'Weekly booking discount' },
    { duration: '30-89 days', discount: '20%', description: 'Monthly booking discount' },
    { duration: '90-179 days', discount: '25%', description: 'Quarterly booking discount' },
    { duration: '180+ days', discount: '30%', description: 'Half-yearly booking discount' }
  ],
  additionalServices: [
    {
      id: 'design',
      name: 'Professional Design Service',
      price: 5000,
      type: 'one-time',
      description: 'Custom ad design with 3 initial concepts and unlimited revisions until approval',
      includes: [
        'Brand consultation',
        '3 initial design concepts',
        'Unlimited revisions',
        'Final print-ready files',
        'Source files provided'
      ]
    },
    {
      id: 'tracking',
      name: 'Performance Tracking',
      price: 2000,
      type: 'one-time',
      description: 'Real-time campaign monitoring and detailed analytics',
      includes: [
        'GPS route tracking',
        'Daily photo updates (3-5 photos)',
        'Estimated impressions count',
        'Weekly performance report',
        'Campaign summary report'
      ]
    },
    {
      id: 'premium-route',
      name: 'Premium Route Access',
      price: '20% of package',
      type: 'percentage',
      description: 'Access to high-traffic premium routes in city centers',
      includes: [
        'CBD area coverage',
        'Business district routes',
        'Tourist attraction areas',
        'Railway station & bus stand focus',
        'Prime market areas'
      ]
    },
    {
      id: 'led-lighting',
      name: 'LED Lighting Addition',
      price: 3000,
      type: 'one-time',
      description: 'Backlit LED display for enhanced night visibility',
      includes: [
        'LED strip installation',
        'Battery connection',
        'Night-time visibility',
        'Automatic on/off',
        'Weatherproof casing'
      ]
    },
    {
      id: 'social-media',
      name: 'Social Media Promotion',
      price: 2000,
      type: 'one-time',
      description: 'Campaign documentation and promotion on social media platforms',
      includes: [
        'Professional photoshoot',
        'Video highlights (30 sec)',
        'Posts on Facebook & Instagram',
        'Local community group posts',
        'Performance teasers'
      ]
    },
    {
      id: 'video-documentation',
      name: 'Video Documentation',
      price: 3000,
      type: 'one-time',
      description: 'Professional video coverage of your campaign in action',
      includes: [
        '2-3 minute campaign video',
        'Drone shots (where permitted)',
        'Multiple location footage',
        'Day & night shots',
        'Edited video for promotion'
      ]
    }
  ],
  cancellationPolicy: {
    '7+ days before start': 'Full refund minus 10% processing fee',
    '3-6 days before start': '50% refund',
    '1-2 days before start': '25% refund',
    'On start date': 'No refund',
    'After campaign start': 'No refund for remaining days'
  },
  paymentTerms: {
    advance: '50% at booking',
    balance: '50% before campaign start',
    acceptedMethods: ['Bank Transfer', 'UPI', 'Credit Card', 'Debit Card', 'Cash']
  }
};

export const serviceBenefits = [
  {
    id: 1,
    icon: '🎯',
    title: 'Targeted Local Reach',
    description: 'Single auto rickshaw covering Agrippalli and 25+ villages within 50km radius for hyperlocal advertising'
  },
  {
    id: 2,
    icon: '🛡️',
    title: 'Premium Materials',
    description: 'High-quality UV-protected vinyl with laminate coating for outdoor durability up to 6 months'
  },
  {
    id: 3,
    icon: '⚡',
    title: 'Flexible Duration Options',
    description: '1-2 days for Agrippalli local area | 7+ days for AP & Telangana regional campaigns'
  },
  {
    id: 4,
    icon: '📊',
    title: 'Complete Campaign Tracking',
    description: 'Daily photo updates, GPS route tracking, and detailed impressions report'
  },
  {
    id: 5,
    icon: '🎨',
    title: 'Professional Design Service',
    description: 'Expert designers to create compelling full-body wrap advertisements for your brand'
  },
  {
    id: 6,
    icon: '🔄',
    title: 'Hassle-Free Installation & Removal',
    description: 'Professional installation and damage-free removal at campaign end included'
  },
  {
    id: 7,
    icon: '💰',
    title: 'Cost-Effective Advertising',
    description: 'Highest ROI compared to billboards, newspaper, and digital ads in rural areas'
  },
  {
    id: 8,
    icon: '📱',
    title: 'Digital Reports on Mobile',
    description: 'Get daily updates, photos, and campaign analytics directly on your WhatsApp'
  }
];

export const serviceFAQs = [
  {
    id: 1,
    question: 'What is the minimum duration for booking?',
    answer: 'For Agrippalli town and nearby villages within 50km radius, minimum duration is 1 day (flexible up to 6 days). For campaigns covering other parts of Andhra Pradesh and Telangana, minimum duration is 7 days due to travel and logistics requirements.'
  },
  {
    id: 2,
    question: 'How many auto rickshaws are available?',
    answer: 'We currently operate 1 auto rickshaw (Registration: AP16 TS 3616) serving the Agrippalli region and surrounding areas. This single vehicle ensures dedicated service and attention to your campaign.'
  },
  {
    id: 3,
    question: 'What areas do you cover?',
    answer: 'We cover two zones: 1) Local Zone: Agrippalli town and 25+ villages within 50km radius, 2) Regional Zone: All districts of Andhra Pradesh and Telangana, including major cities like Vijayawada, Guntur, Visakhapatnam, Hyderabad, and Warangal.'
  },
  {
    id: 4,
    question: 'What materials are used for the full body wrap?',
    answer: 'We use premium-grade cast vinyl with UV protection and gloss laminate. The material is weather-proof and can withstand harsh sun, heavy rain, and dusty conditions for 3-6 months without fading or peeling.'
  },
  {
    id: 5,
    question: 'How long does installation take?',
    answer: 'Full body wrap installation takes approximately 6-8 hours. We schedule installation at your convenience, usually within 24-48 hours of design approval. The vehicle is thoroughly cleaned and prepared before application.'
  },
  {
    id: 6,
    question: 'Do you provide design services?',
    answer: 'Yes, we have professional graphic designers who specialize in vehicle wrap design. The design service (₹5,000 one-time) includes brand consultation, 3 initial concepts, unlimited revisions, and final print-ready files.'
  },
  {
    id: 7,
    question: 'How do I track my campaign performance?',
    answer: 'We provide daily photo updates via WhatsApp (3-5 photos showing different locations), GPS route tracking maps, and estimated impressions based on areas covered. Premium tracking service (₹2,000) includes detailed weekly analytics reports.'
  },
  {
    id: 8,
    question: 'What discounts are available for longer bookings?',
    answer: 'We offer tiered discounts: 7+ days (10% off weekly rate), 30+ days (20% off monthly rate), 90+ days (25% off quarterly rate), and 180+ days (30% off half-yearly rate). Discounts are automatically applied in the calculator.'
  },
  {
    id: 9,
    question: 'Can I book for specific festivals or events?',
    answer: 'Absolutely! We specialize in event-based bookings for: Temple festivals, Village fairs, Election campaigns, Product launches, Marriage functions, Local business promotions. Minimum 1 day booking available for Agrippalli area.'
  },
  {
    id: 10,
    question: 'What is included in the installation cost?',
    answer: 'Installation includes: Complete vehicle cleaning and surface preparation, Professional vinyl application with heat treatment, Quality check and inspection, Post-installation photos, and Hassle-free removal at campaign end. All included in package price.'
  },
  {
    id: 11,
    question: 'How many impressions can I expect?',
    answer: 'In Agrippalli local area: 15,000-25,000 daily impressions. In regional AP/Telangana: 25,000-40,000 daily impressions. Monthly reach: 3.5-4.5 lakh impressions. Quarterly reach: 10-12 lakh impressions.'
  },
  {
    id: 12,
    question: 'What is the cancellation policy?',
    answer: '7+ days before start: Full refund minus 10% processing fee. 3-6 days before: 50% refund. 1-2 days before: 25% refund. On start date: No refund. After campaign start: No refund for remaining days.'
  }
];

export const stats = {
  yearsOfExperience: 5,
  campaignsCompleted: 50,
  villagesCovered: 25,
  impressionsGenerated: '20,00,000+',
  satisfiedClients: 45,
  repeatClients: '65%',
  averageRating: 4.8,
  totalDistanceCovered: '75,000+ km'
};

export const testimonials = [
  {
    id: 1,
    name: 'Suresh Kumar',
    business: 'Sri Balaji Sweet Shop',
    location: 'Agrippalli',
    rating: 5,
    comment: 'Excellent reach for our local sweet shop during Diwali season. Saw a 40% increase in customers during the 15-day campaign. The daily photo updates were very reassuring.',
    image: 'testimonial-1.jpg',
    campaign: 'Full Body Wrap - 15 Days (Local)',
    date: 'Oct 2023'
  },
  {
    id: 2,
    name: 'Priya Reddy',
    business: 'Trends Fashion Store',
    location: 'Vijayawada',
    rating: 5,
    comment: 'Very professional service from start to finish. The design team created attractive creatives that really popped on the auto. The vehicle covered all the right areas in Vijayawada.',
    image: 'testimonial-2.jpg',
    campaign: 'Full Body Wrap - 30 Days (Regional)',
    date: 'Nov 2023'
  },
  {
    id: 3,
    name: 'Ramesh Babu',
    business: 'Lakshmi Real Estate',
    location: 'Guntur',
    rating: 4,
    comment: 'Good visibility for our new project launch. The vehicle covered all the key locations in Guntur and surrounding areas. The tracking reports were detailed and helpful.',
    image: 'testimonial-3.jpg',
    campaign: 'Full Body Wrap - 45 Days (Regional)',
    date: 'Dec 2023'
  },
  {
    id: 4,
    name: 'Venkatesh Rao',
    business: 'Local Election Campaign',
    location: 'Agrippalli Constituency',
    rating: 5,
    comment: 'Used the auto for 7 days during elections. The visibility was amazing in all villages. People recognized the candidate from the auto wrap. Will definitely use again.',
    image: 'testimonial-4.jpg',
    campaign: 'Full Body Wrap - 7 Days (Local)',
    date: 'Jan 2024'
  }
];

export const recentCampaigns = [
  {
    id: 1,
    client: 'Sri Balaji Sweets',
    type: 'Full Body Wrap',
    duration: '15 days',
    location: 'Agrippalli Region',
    date: 'Oct 2023',
    image: 'campaign-1.jpg',
    impressions: '45,000+',
    route: 'Agrippalli Town + 12 villages'
  },
  {
    id: 2,
    client: 'Trends Fashion',
    type: 'Full Body Wrap',
    duration: '30 days',
    location: 'Vijayawada & Guntur',
    date: 'Nov 2023',
    image: 'campaign-2.jpg',
    impressions: '85,000+',
    route: 'Vijayawada City + Highway Corridor'
  },
  {
    id: 3,
    client: 'Lakshmi Real Estate',
    type: 'Full Body Wrap',
    duration: '45 days',
    location: 'Guntur Region',
    date: 'Dec 2023',
    image: 'campaign-3.jpg',
    impressions: '1,20,000+',
    route: 'Guntur City + 20 surrounding villages'
  },
  {
    id: 4,
    client: 'Election Campaign',
    type: 'Full Body Wrap',
    duration: '7 days',
    location: 'Agrippalli Constituency',
    date: 'Jan 2024',
    image: 'campaign-4.jpg',
    impressions: '35,000+',
    route: 'All villages in constituency'
  }
];

export const emergencyContacts = {
  driver: '+91 98765 43210',
  coordinator: '+91 98765 43211',
  emergency: '+91 98765 43212',
  whatsapp: '+91 98765 43210',
  email: 'support@autoadsindia.com'
};

export const businessHours = {
  weekdays: '9:00 AM - 8:00 PM',
  saturday: '9:00 AM - 6:00 PM',
  sunday: '10:00 AM - 4:00 PM',
  holidays: 'Limited service available (call for availability)'
};

export const bankDetails = {
  accountName: 'Auto Ads India',
  accountNumber: '12345678901',
  bankName: 'State Bank of India',
  branch: 'Agrippalli',
  ifscCode: 'SBIN0012345',
  upiId: 'autoads@okhdfcbank',
  gstin: '37ABCDE1234F1Z5'
};