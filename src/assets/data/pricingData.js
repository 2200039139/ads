export const packages = [
  {
    id: 'basic',
    name: 'Basic Package',
    description: 'Perfect for small businesses and startups looking for cost-effective advertising',
    pricing: {
      daily: 899,
      weekly: 5999,
      monthly: 24999
    },
    features: [
      'Single side panel advertising',
      'Standard routes (commercial/residential)',
      'Basic design assistance',
      'Standard vinyl material',
      'Professional installation included',
      'Weekly photo reports',
      '24/7 customer support',
      'Easy removal after campaign'
    ],
    savings: 'Save ₹1,000 monthly',
    bestFor: 'Small businesses, startups, local shops'
  },
  {
    id: 'standard',
    name: 'Standard Package',
    description: 'Most popular choice for medium businesses with comprehensive coverage',
    pricing: {
      daily: 1699,
      weekly: 11499,
      monthly: 44999
    },
    features: [
      'Both side panels + back panel',
      'Premium routes selection',
      'Professional design service',
      'Premium vinyl with UV protection',
      'Free installation & removal',
      'Bi-weekly performance reports',
      '15% discount on renewal',
      'Priority customer support',
      'Campaign optimization suggestions'
    ],
    savings: 'Save ₹3,000 monthly',
    popular: true,
    bestFor: 'Medium businesses, local brands, retail chains'
  },
  {
    id: 'premium',
    name: 'Premium Package',
    description: 'Maximum visibility for large businesses and national brands',
    pricing: {
      daily: 2999,
      weekly: 18999,
      monthly: 69999
    },
    features: [
      'Full body wrap coverage',
      'Custom route selection',
      'Premium design with 3 concepts',
      'High-quality vinyl with laminate',
      'Free installation & removal',
      'Weekly performance tracking dashboard',
      'Social media campaign coverage',
      '25% discount on renewal',
      'Dedicated account manager',
      'Detailed ROI analysis',
      'Campaign video documentation'
    ],
    savings: 'Save ₹6,000 monthly',
    bestFor: 'Large businesses, corporations, national campaigns'
  }
];

export const pricingFactors = {
  factors: [
    {
      icon: '📋',
      title: 'Advertising Format',
      description: 'Different formats have different base prices based on visibility and coverage area',
      range: '₹499 - ₹2,999/day'
    },
    {
      icon: '⏰',
      title: 'Campaign Duration',
      description: 'Longer campaigns get higher discounts - up to 25% off for quarterly bookings',
      range: '7 days - 365 days'
    },
    {
      icon: '🚛',
      title: 'Number of Vehicles',
      description: 'Bulk bookings get volume discounts - 5% off for 3+ vehicles',
      range: '1 - 100+ vehicles'
    },
    {
      icon: '🗺️',
      title: 'Route Selection',
      description: 'Premium routes with higher footfall may have additional charges',
      range: 'Standard to Premium'
    },
    {
      icon: '🎨',
      title: 'Design Services',
      description: 'Professional design service available for custom creatives',
      range: '₹5,000 - ₹15,000'
    },
    {
      icon: '🛡️',
      title: 'Material Quality',
      description: 'Premium materials with longer durability at higher price points',
      range: 'Standard to Premium'
    }
  ],
  
  discounts: [
    {
      name: 'Monthly Booking',
      value: '10% OFF',
      description: 'Save 10% when booking for 30+ days'
    },
    {
      name: 'Quarterly Booking',
      value: '15% OFF',
      description: 'Save 15% when booking for 90+ days'
    },
    {
      name: 'Half-Yearly',
      value: '20% OFF',
      description: 'Save 20% when booking for 180+ days'
    },
    {
      name: 'Yearly Booking',
      value: '25% OFF',
      description: 'Save 25% when booking for 365+ days'
    },
    {
      name: '3+ Vehicles',
      value: '5% OFF',
      description: 'Additional 5% discount for 3 or more vehicles'
    },
    {
      name: '5+ Vehicles',
      value: '10% OFF',
      description: 'Additional 10% discount for 5 or more vehicles'
    },
    {
      name: '10+ Vehicles',
      value: '15% OFF',
      description: 'Additional 15% discount for 10 or more vehicles'
    }
  ],

  additionalCharges: [
    {
      name: 'Professional Design Service',
      price: '₹5,000',
      description: 'Custom ad design with 3 concepts and unlimited revisions'
    },
    {
      name: 'Premium Route Access',
      price: '+20%',
      description: 'Access to high-traffic premium routes and business districts'
    },
    {
      name: 'Performance Tracking',
      price: '₹2,000',
      description: 'Detailed analytics dashboard with daily impression estimates'
    },
    {
      name: 'Social Media Coverage',
      price: '₹3,000',
      description: 'Campaign documentation and promotion on social media'
    },
    {
      name: 'Photography/Videography',
      price: '₹5,000',
      description: 'Professional photos and video of your campaign'
    },
    {
      name: 'Expedited Installation',
      price: '₹2,000',
      description: '24-hour priority installation service'
    }
  ],

  sampleCampaigns: [
    {
      id: 'local-restaurant',
      name: 'Local Restaurant',
      vehicles: 2,
      duration: 30,
      routes: 'Residential',
      totalCost: 49999,
      badge: 'Small Business'
    },
    {
      id: 'retail-brand',
      name: 'Retail Brand',
      vehicles: 5,
      duration: 90,
      routes: 'Commercial',
      totalCost: 189999,
      badge: 'Most Popular'
    },
    {
      id: 'real-estate',
      name: 'Real Estate',
      vehicles: 10,
      duration: 180,
      routes: 'Premium',
      totalCost: 349999,
      badge: 'Enterprise'
    }
  ]
};

export const rateCard = {
  lastUpdated: '2024-01-15',
  currency: 'INR',
  tax: '18% GST applicable',
  notes: [
    'All prices are per auto rickshaw',
    'Installation and removal included',
    'Minimum 7 days booking required',
    'Bulk discounts applicable on 3+ vehicles',
    'Custom quotes available for enterprise campaigns'
  ]
};