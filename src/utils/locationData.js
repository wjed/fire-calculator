// State and metro-level cost of living data
// Home prices: NAR Q3 2024 approximations
// COL index: 1.0 = national average

export const STATE_DATA = {
  AL: { name: 'Alabama',        medianHomePrice: 232000,  colIndex: 0.87, tier: 'LCOL' },
  AK: { name: 'Alaska',         medianHomePrice: 355000,  colIndex: 1.09, tier: 'MCOL' },
  AZ: { name: 'Arizona',        medianHomePrice: 415000,  colIndex: 1.01, tier: 'MCOL' },
  AR: { name: 'Arkansas',       medianHomePrice: 209000,  colIndex: 0.86, tier: 'LCOL' },
  CA: { name: 'California',     medianHomePrice: 800000,  colIndex: 1.49, tier: 'HCOL' },
  CO: { name: 'Colorado',       medianHomePrice: 560000,  colIndex: 1.07, tier: 'MCOL' },
  CT: { name: 'Connecticut',    medianHomePrice: 420000,  colIndex: 1.14, tier: 'HCOL' },
  DE: { name: 'Delaware',       medianHomePrice: 358000,  colIndex: 1.02, tier: 'MCOL' },
  FL: { name: 'Florida',        medianHomePrice: 415000,  colIndex: 1.00, tier: 'MCOL' },
  GA: { name: 'Georgia',        medianHomePrice: 340000,  colIndex: 0.91, tier: 'LCOL' },
  HI: { name: 'Hawaii',         medianHomePrice: 830000,  colIndex: 1.64, tier: 'VHCOL' },
  ID: { name: 'Idaho',          medianHomePrice: 430000,  colIndex: 0.97, tier: 'MCOL' },
  IL: { name: 'Illinois',       medianHomePrice: 300000,  colIndex: 0.98, tier: 'MCOL' },
  IN: { name: 'Indiana',        medianHomePrice: 255000,  colIndex: 0.90, tier: 'LCOL' },
  IA: { name: 'Iowa',           medianHomePrice: 215000,  colIndex: 0.89, tier: 'LCOL' },
  KS: { name: 'Kansas',         medianHomePrice: 230000,  colIndex: 0.87, tier: 'LCOL' },
  KY: { name: 'Kentucky',       medianHomePrice: 237000,  colIndex: 0.88, tier: 'LCOL' },
  LA: { name: 'Louisiana',      medianHomePrice: 210000,  colIndex: 0.90, tier: 'LCOL' },
  ME: { name: 'Maine',          medianHomePrice: 385000,  colIndex: 1.07, tier: 'MCOL' },
  MD: { name: 'Maryland',       medianHomePrice: 415000,  colIndex: 1.22, tier: 'HCOL' },
  MA: { name: 'Massachusetts',  medianHomePrice: 600000,  colIndex: 1.35, tier: 'HCOL' },
  MI: { name: 'Michigan',       medianHomePrice: 265000,  colIndex: 0.89, tier: 'LCOL' },
  MN: { name: 'Minnesota',      medianHomePrice: 330000,  colIndex: 0.99, tier: 'MCOL' },
  MS: { name: 'Mississippi',    medianHomePrice: 185000,  colIndex: 0.83, tier: 'LCOL' },
  MO: { name: 'Missouri',       medianHomePrice: 243000,  colIndex: 0.88, tier: 'LCOL' },
  MT: { name: 'Montana',        medianHomePrice: 490000,  colIndex: 1.00, tier: 'MCOL' },
  NE: { name: 'Nebraska',       medianHomePrice: 265000,  colIndex: 0.90, tier: 'LCOL' },
  NV: { name: 'Nevada',         medianHomePrice: 430000,  colIndex: 1.03, tier: 'MCOL' },
  NH: { name: 'New Hampshire',  medianHomePrice: 460000,  colIndex: 1.12, tier: 'HCOL' },
  NJ: { name: 'New Jersey',     medianHomePrice: 520000,  colIndex: 1.26, tier: 'HCOL' },
  NM: { name: 'New Mexico',     medianHomePrice: 290000,  colIndex: 0.92, tier: 'LCOL' },
  NY: { name: 'New York',       medianHomePrice: 520000,  colIndex: 1.32, tier: 'HCOL' },
  NC: { name: 'North Carolina', medianHomePrice: 345000,  colIndex: 0.95, tier: 'LCOL' },
  ND: { name: 'North Dakota',   medianHomePrice: 250000,  colIndex: 0.93, tier: 'LCOL' },
  OH: { name: 'Ohio',           medianHomePrice: 245000,  colIndex: 0.88, tier: 'LCOL' },
  OK: { name: 'Oklahoma',       medianHomePrice: 217000,  colIndex: 0.87, tier: 'LCOL' },
  OR: { name: 'Oregon',         medianHomePrice: 480000,  colIndex: 1.10, tier: 'HCOL' },
  PA: { name: 'Pennsylvania',   medianHomePrice: 290000,  colIndex: 0.97, tier: 'MCOL' },
  RI: { name: 'Rhode Island',   medianHomePrice: 430000,  colIndex: 1.14, tier: 'HCOL' },
  SC: { name: 'South Carolina', medianHomePrice: 310000,  colIndex: 0.92, tier: 'LCOL' },
  SD: { name: 'South Dakota',   medianHomePrice: 285000,  colIndex: 0.92, tier: 'LCOL' },
  TN: { name: 'Tennessee',      medianHomePrice: 335000,  colIndex: 0.91, tier: 'LCOL' },
  TX: { name: 'Texas',          medianHomePrice: 335000,  colIndex: 0.93, tier: 'LCOL' },
  UT: { name: 'Utah',           medianHomePrice: 520000,  colIndex: 1.04, tier: 'MCOL' },
  VT: { name: 'Vermont',        medianHomePrice: 390000,  colIndex: 1.13, tier: 'HCOL' },
  VA: { name: 'Virginia',       medianHomePrice: 400000,  colIndex: 1.05, tier: 'MCOL' },
  WA: { name: 'Washington',     medianHomePrice: 575000,  colIndex: 1.17, tier: 'HCOL' },
  WV: { name: 'West Virginia',  medianHomePrice: 160000,  colIndex: 0.82, tier: 'LCOL' },
  WI: { name: 'Wisconsin',      medianHomePrice: 290000,  colIndex: 0.93, tier: 'LCOL' },
  WY: { name: 'Wyoming',        medianHomePrice: 330000,  colIndex: 0.96, tier: 'MCOL' },
  DC: { name: 'Washington D.C.',medianHomePrice: 680000,  colIndex: 1.55, tier: 'VHCOL' },
}

// Major metros per state: name, medianHomePrice, colIndex, tier
export const METRO_DATA = {
  AL: [
    { name: 'Birmingham',    medianHomePrice: 248000,  colIndex: 0.87, tier: 'LCOL' },
    { name: 'Huntsville',    medianHomePrice: 295000,  colIndex: 0.90, tier: 'LCOL' },
    { name: 'Mobile',        medianHomePrice: 205000,  colIndex: 0.85, tier: 'LCOL' },
  ],
  AK: [
    { name: 'Anchorage',     medianHomePrice: 370000,  colIndex: 1.12, tier: 'HCOL' },
    { name: 'Fairbanks',     medianHomePrice: 280000,  colIndex: 1.05, tier: 'MCOL' },
  ],
  AZ: [
    { name: 'Phoenix',       medianHomePrice: 430000,  colIndex: 1.01, tier: 'MCOL' },
    { name: 'Scottsdale',    medianHomePrice: 700000,  colIndex: 1.20, tier: 'HCOL' },
    { name: 'Tucson',        medianHomePrice: 310000,  colIndex: 0.93, tier: 'LCOL' },
    { name: 'Mesa',          medianHomePrice: 390000,  colIndex: 0.98, tier: 'MCOL' },
    { name: 'Flagstaff',     medianHomePrice: 490000,  colIndex: 1.05, tier: 'MCOL' },
  ],
  AR: [
    { name: 'Little Rock',   medianHomePrice: 230000,  colIndex: 0.87, tier: 'LCOL' },
    { name: 'Fayetteville',  medianHomePrice: 310000,  colIndex: 0.90, tier: 'LCOL' },
  ],
  CA: [
    { name: 'San Francisco', medianHomePrice: 1400000, colIndex: 1.80, tier: 'VHCOL' },
    { name: 'San Jose',      medianHomePrice: 1350000, colIndex: 1.72, tier: 'VHCOL' },
    { name: 'Oakland',       medianHomePrice: 900000,  colIndex: 1.55, tier: 'VHCOL' },
    { name: 'Los Angeles',   medianHomePrice: 900000,  colIndex: 1.50, tier: 'HCOL' },
    { name: 'San Diego',     medianHomePrice: 850000,  colIndex: 1.45, tier: 'HCOL' },
    { name: 'Sacramento',    medianHomePrice: 510000,  colIndex: 1.15, tier: 'HCOL' },
    { name: 'Riverside',     medianHomePrice: 530000,  colIndex: 1.10, tier: 'HCOL' },
    { name: 'Fresno',        medianHomePrice: 360000,  colIndex: 0.95, tier: 'LCOL' },
    { name: 'Bakersfield',   medianHomePrice: 340000,  colIndex: 0.93, tier: 'LCOL' },
  ],
  CO: [
    { name: 'Denver',        medianHomePrice: 580000,  colIndex: 1.10, tier: 'HCOL' },
    { name: 'Boulder',       medianHomePrice: 750000,  colIndex: 1.28, tier: 'HCOL' },
    { name: 'Colorado Springs', medianHomePrice: 420000, colIndex: 0.98, tier: 'MCOL' },
    { name: 'Fort Collins',  medianHomePrice: 480000,  colIndex: 1.02, tier: 'MCOL' },
    { name: 'Aurora',        medianHomePrice: 480000,  colIndex: 1.02, tier: 'MCOL' },
  ],
  CT: [
    { name: 'Hartford',      medianHomePrice: 330000,  colIndex: 1.10, tier: 'HCOL' },
    { name: 'New Haven',     medianHomePrice: 380000,  colIndex: 1.12, tier: 'HCOL' },
    { name: 'Stamford',      medianHomePrice: 620000,  colIndex: 1.38, tier: 'HCOL' },
  ],
  DC: [
    { name: 'Washington D.C.', medianHomePrice: 680000, colIndex: 1.55, tier: 'VHCOL' },
    { name: 'Arlington, VA', medianHomePrice: 750000,  colIndex: 1.50, tier: 'VHCOL' },
  ],
  DE: [
    { name: 'Wilmington',    medianHomePrice: 340000,  colIndex: 1.00, tier: 'MCOL' },
    { name: 'Dover',         medianHomePrice: 295000,  colIndex: 0.96, tier: 'MCOL' },
  ],
  FL: [
    { name: 'Miami',         medianHomePrice: 620000,  colIndex: 1.12, tier: 'HCOL' },
    { name: 'Tampa',         medianHomePrice: 400000,  colIndex: 1.00, tier: 'MCOL' },
    { name: 'Orlando',       medianHomePrice: 385000,  colIndex: 0.99, tier: 'MCOL' },
    { name: 'Jacksonville',  medianHomePrice: 335000,  colIndex: 0.95, tier: 'LCOL' },
    { name: 'Naples',        medianHomePrice: 700000,  colIndex: 1.20, tier: 'HCOL' },
    { name: 'Sarasota',      medianHomePrice: 500000,  colIndex: 1.06, tier: 'MCOL' },
    { name: 'Fort Lauderdale', medianHomePrice: 520000, colIndex: 1.08, tier: 'MCOL' },
    { name: 'West Palm Beach', medianHomePrice: 540000, colIndex: 1.10, tier: 'HCOL' },
    { name: 'Gainesville',   medianHomePrice: 310000,  colIndex: 0.94, tier: 'LCOL' },
    { name: 'Pensacola',     medianHomePrice: 330000,  colIndex: 0.93, tier: 'LCOL' },
  ],
  GA: [
    { name: 'Atlanta',       medianHomePrice: 400000,  colIndex: 0.96, tier: 'MCOL' },
    { name: 'Savannah',      medianHomePrice: 335000,  colIndex: 0.93, tier: 'LCOL' },
    { name: 'Augusta',       medianHomePrice: 240000,  colIndex: 0.88, tier: 'LCOL' },
    { name: 'Columbus',      medianHomePrice: 205000,  colIndex: 0.86, tier: 'LCOL' },
  ],
  HI: [
    { name: 'Honolulu',      medianHomePrice: 860000,  colIndex: 1.68, tier: 'VHCOL' },
    { name: 'Maui',          medianHomePrice: 1100000, colIndex: 1.80, tier: 'VHCOL' },
    { name: 'Kauai',         medianHomePrice: 900000,  colIndex: 1.72, tier: 'VHCOL' },
  ],
  ID: [
    { name: 'Boise',         medianHomePrice: 465000,  colIndex: 1.00, tier: 'MCOL' },
    { name: 'Coeur d\'Alene', medianHomePrice: 490000, colIndex: 1.02, tier: 'MCOL' },
    { name: 'Idaho Falls',   medianHomePrice: 320000,  colIndex: 0.92, tier: 'LCOL' },
  ],
  IL: [
    { name: 'Chicago',       medianHomePrice: 350000,  colIndex: 1.07, tier: 'MCOL' },
    { name: 'Naperville',    medianHomePrice: 450000,  colIndex: 1.10, tier: 'HCOL' },
    { name: 'Rockford',      medianHomePrice: 160000,  colIndex: 0.87, tier: 'LCOL' },
    { name: 'Peoria',        medianHomePrice: 155000,  colIndex: 0.86, tier: 'LCOL' },
    { name: 'Springfield',   medianHomePrice: 175000,  colIndex: 0.87, tier: 'LCOL' },
  ],
  IN: [
    { name: 'Indianapolis',  medianHomePrice: 285000,  colIndex: 0.91, tier: 'LCOL' },
    { name: 'Fort Wayne',    medianHomePrice: 220000,  colIndex: 0.88, tier: 'LCOL' },
    { name: 'South Bend',    medianHomePrice: 205000,  colIndex: 0.87, tier: 'LCOL' },
    { name: 'Bloomington',   medianHomePrice: 295000,  colIndex: 0.93, tier: 'LCOL' },
  ],
  IA: [
    { name: 'Des Moines',    medianHomePrice: 250000,  colIndex: 0.91, tier: 'LCOL' },
    { name: 'Iowa City',     medianHomePrice: 290000,  colIndex: 0.93, tier: 'LCOL' },
    { name: 'Cedar Rapids',  medianHomePrice: 210000,  colIndex: 0.88, tier: 'LCOL' },
  ],
  KS: [
    { name: 'Wichita',       medianHomePrice: 215000,  colIndex: 0.87, tier: 'LCOL' },
    { name: 'Kansas City, KS', medianHomePrice: 255000, colIndex: 0.90, tier: 'LCOL' },
    { name: 'Overland Park', medianHomePrice: 390000,  colIndex: 0.97, tier: 'MCOL' },
  ],
  KY: [
    { name: 'Louisville',    medianHomePrice: 260000,  colIndex: 0.89, tier: 'LCOL' },
    { name: 'Lexington',     medianHomePrice: 290000,  colIndex: 0.91, tier: 'LCOL' },
    { name: 'Bowling Green', medianHomePrice: 245000,  colIndex: 0.87, tier: 'LCOL' },
  ],
  LA: [
    { name: 'New Orleans',   medianHomePrice: 255000,  colIndex: 0.92, tier: 'LCOL' },
    { name: 'Baton Rouge',   medianHomePrice: 225000,  colIndex: 0.89, tier: 'LCOL' },
    { name: 'Shreveport',    medianHomePrice: 175000,  colIndex: 0.85, tier: 'LCOL' },
  ],
  ME: [
    { name: 'Portland',      medianHomePrice: 490000,  colIndex: 1.13, tier: 'HCOL' },
    { name: 'Bangor',        medianHomePrice: 280000,  colIndex: 0.98, tier: 'MCOL' },
    { name: 'Augusta',       medianHomePrice: 250000,  colIndex: 0.96, tier: 'MCOL' },
  ],
  MD: [
    { name: 'Baltimore',     medianHomePrice: 360000,  colIndex: 1.15, tier: 'HCOL' },
    { name: 'Bethesda',      medianHomePrice: 780000,  colIndex: 1.50, tier: 'VHCOL' },
    { name: 'Frederick',     medianHomePrice: 430000,  colIndex: 1.12, tier: 'HCOL' },
    { name: 'Annapolis',     medianHomePrice: 520000,  colIndex: 1.22, tier: 'HCOL' },
  ],
  MA: [
    { name: 'Boston',        medianHomePrice: 720000,  colIndex: 1.48, tier: 'HCOL' },
    { name: 'Cambridge',     medianHomePrice: 900000,  colIndex: 1.60, tier: 'VHCOL' },
    { name: 'Worcester',     medianHomePrice: 420000,  colIndex: 1.10, tier: 'HCOL' },
    { name: 'Springfield',   medianHomePrice: 280000,  colIndex: 1.00, tier: 'MCOL' },
    { name: 'Lowell',        medianHomePrice: 390000,  colIndex: 1.06, tier: 'MCOL' },
  ],
  MI: [
    { name: 'Detroit',       medianHomePrice: 195000,  colIndex: 0.87, tier: 'LCOL' },
    { name: 'Ann Arbor',     medianHomePrice: 430000,  colIndex: 1.02, tier: 'MCOL' },
    { name: 'Grand Rapids',  medianHomePrice: 295000,  colIndex: 0.92, tier: 'LCOL' },
    { name: 'Lansing',       medianHomePrice: 215000,  colIndex: 0.88, tier: 'LCOL' },
    { name: 'Traverse City', medianHomePrice: 390000,  colIndex: 0.98, tier: 'MCOL' },
  ],
  MN: [
    { name: 'Minneapolis',   medianHomePrice: 360000,  colIndex: 1.02, tier: 'MCOL' },
    { name: 'St. Paul',      medianHomePrice: 320000,  colIndex: 0.99, tier: 'MCOL' },
    { name: 'Rochester',     medianHomePrice: 310000,  colIndex: 0.96, tier: 'MCOL' },
    { name: 'Duluth',        medianHomePrice: 240000,  colIndex: 0.91, tier: 'LCOL' },
  ],
  MS: [
    { name: 'Jackson',       medianHomePrice: 175000,  colIndex: 0.83, tier: 'LCOL' },
    { name: 'Gulfport',      medianHomePrice: 220000,  colIndex: 0.85, tier: 'LCOL' },
    { name: 'Biloxi',        medianHomePrice: 230000,  colIndex: 0.86, tier: 'LCOL' },
  ],
  MO: [
    { name: 'Kansas City, MO', medianHomePrice: 275000, colIndex: 0.90, tier: 'LCOL' },
    { name: 'St. Louis',     medianHomePrice: 250000,  colIndex: 0.89, tier: 'LCOL' },
    { name: 'Springfield',   medianHomePrice: 215000,  colIndex: 0.87, tier: 'LCOL' },
    { name: 'Columbia',      medianHomePrice: 285000,  colIndex: 0.91, tier: 'LCOL' },
  ],
  MT: [
    { name: 'Billings',      medianHomePrice: 390000,  colIndex: 0.97, tier: 'MCOL' },
    { name: 'Missoula',      medianHomePrice: 520000,  colIndex: 1.05, tier: 'MCOL' },
    { name: 'Bozeman',       medianHomePrice: 680000,  colIndex: 1.15, tier: 'HCOL' },
  ],
  NE: [
    { name: 'Omaha',         medianHomePrice: 295000,  colIndex: 0.92, tier: 'LCOL' },
    { name: 'Lincoln',       medianHomePrice: 270000,  colIndex: 0.90, tier: 'LCOL' },
    { name: 'Bellevue',      medianHomePrice: 280000,  colIndex: 0.91, tier: 'LCOL' },
  ],
  NV: [
    { name: 'Las Vegas',     medianHomePrice: 420000,  colIndex: 1.01, tier: 'MCOL' },
    { name: 'Reno',          medianHomePrice: 490000,  colIndex: 1.06, tier: 'MCOL' },
    { name: 'Henderson',     medianHomePrice: 450000,  colIndex: 1.02, tier: 'MCOL' },
  ],
  NH: [
    { name: 'Manchester',    medianHomePrice: 430000,  colIndex: 1.10, tier: 'HCOL' },
    { name: 'Nashua',        medianHomePrice: 480000,  colIndex: 1.13, tier: 'HCOL' },
    { name: 'Concord',       medianHomePrice: 400000,  colIndex: 1.08, tier: 'MCOL' },
  ],
  NJ: [
    { name: 'Newark',        medianHomePrice: 420000,  colIndex: 1.22, tier: 'HCOL' },
    { name: 'Jersey City',   medianHomePrice: 650000,  colIndex: 1.40, tier: 'HCOL' },
    { name: 'Princeton',     medianHomePrice: 800000,  colIndex: 1.48, tier: 'HCOL' },
    { name: 'Hoboken',       medianHomePrice: 780000,  colIndex: 1.45, tier: 'HCOL' },
    { name: 'Trenton',       medianHomePrice: 260000,  colIndex: 1.05, tier: 'MCOL' },
  ],
  NM: [
    { name: 'Albuquerque',   medianHomePrice: 310000,  colIndex: 0.93, tier: 'LCOL' },
    { name: 'Santa Fe',      medianHomePrice: 520000,  colIndex: 1.08, tier: 'MCOL' },
    { name: 'Las Cruces',    medianHomePrice: 230000,  colIndex: 0.88, tier: 'LCOL' },
  ],
  NY: [
    { name: 'New York City', medianHomePrice: 780000,  colIndex: 1.68, tier: 'VHCOL' },
    { name: 'Manhattan',     medianHomePrice: 1400000, colIndex: 2.10, tier: 'VHCOL' },
    { name: 'Brooklyn',      medianHomePrice: 900000,  colIndex: 1.70, tier: 'VHCOL' },
    { name: 'Westchester',   medianHomePrice: 680000,  colIndex: 1.45, tier: 'HCOL' },
    { name: 'Buffalo',       medianHomePrice: 195000,  colIndex: 0.89, tier: 'LCOL' },
    { name: 'Rochester',     medianHomePrice: 210000,  colIndex: 0.91, tier: 'LCOL' },
    { name: 'Syracuse',      medianHomePrice: 195000,  colIndex: 0.88, tier: 'LCOL' },
    { name: 'Albany',        medianHomePrice: 290000,  colIndex: 1.00, tier: 'MCOL' },
    { name: 'Long Island',   medianHomePrice: 680000,  colIndex: 1.42, tier: 'HCOL' },
  ],
  NC: [
    { name: 'Charlotte',     medianHomePrice: 400000,  colIndex: 0.97, tier: 'MCOL' },
    { name: 'Raleigh',       medianHomePrice: 420000,  colIndex: 0.98, tier: 'MCOL' },
    { name: 'Durham',        medianHomePrice: 380000,  colIndex: 0.97, tier: 'MCOL' },
    { name: 'Asheville',     medianHomePrice: 480000,  colIndex: 1.01, tier: 'MCOL' },
    { name: 'Wilmington',    medianHomePrice: 370000,  colIndex: 0.96, tier: 'MCOL' },
    { name: 'Greensboro',    medianHomePrice: 285000,  colIndex: 0.92, tier: 'LCOL' },
  ],
  ND: [
    { name: 'Fargo',         medianHomePrice: 290000,  colIndex: 0.95, tier: 'LCOL' },
    { name: 'Bismarck',      medianHomePrice: 280000,  colIndex: 0.93, tier: 'LCOL' },
  ],
  OH: [
    { name: 'Columbus',      medianHomePrice: 285000,  colIndex: 0.90, tier: 'LCOL' },
    { name: 'Cleveland',     medianHomePrice: 195000,  colIndex: 0.86, tier: 'LCOL' },
    { name: 'Cincinnati',    medianHomePrice: 265000,  colIndex: 0.89, tier: 'LCOL' },
    { name: 'Toledo',        medianHomePrice: 175000,  colIndex: 0.85, tier: 'LCOL' },
    { name: 'Akron',         medianHomePrice: 190000,  colIndex: 0.86, tier: 'LCOL' },
    { name: 'Dayton',        medianHomePrice: 195000,  colIndex: 0.86, tier: 'LCOL' },
  ],
  OK: [
    { name: 'Oklahoma City', medianHomePrice: 240000,  colIndex: 0.88, tier: 'LCOL' },
    { name: 'Tulsa',         medianHomePrice: 220000,  colIndex: 0.87, tier: 'LCOL' },
    { name: 'Norman',        medianHomePrice: 255000,  colIndex: 0.89, tier: 'LCOL' },
  ],
  OR: [
    { name: 'Portland',      medianHomePrice: 530000,  colIndex: 1.14, tier: 'HCOL' },
    { name: 'Eugene',        medianHomePrice: 430000,  colIndex: 1.05, tier: 'MCOL' },
    { name: 'Salem',         medianHomePrice: 370000,  colIndex: 1.00, tier: 'MCOL' },
    { name: 'Bend',          medianHomePrice: 620000,  colIndex: 1.15, tier: 'HCOL' },
    { name: 'Ashland',       medianHomePrice: 530000,  colIndex: 1.08, tier: 'MCOL' },
  ],
  PA: [
    { name: 'Philadelphia',  medianHomePrice: 280000,  colIndex: 1.02, tier: 'MCOL' },
    { name: 'Pittsburgh',    medianHomePrice: 225000,  colIndex: 0.92, tier: 'LCOL' },
    { name: 'Allentown',     medianHomePrice: 280000,  colIndex: 0.97, tier: 'MCOL' },
    { name: 'Harrisburg',    medianHomePrice: 240000,  colIndex: 0.94, tier: 'LCOL' },
    { name: 'State College', medianHomePrice: 320000,  colIndex: 0.98, tier: 'MCOL' },
  ],
  RI: [
    { name: 'Providence',    medianHomePrice: 420000,  colIndex: 1.12, tier: 'HCOL' },
    { name: 'Newport',       medianHomePrice: 600000,  colIndex: 1.25, tier: 'HCOL' },
    { name: 'Warwick',       medianHomePrice: 390000,  colIndex: 1.08, tier: 'MCOL' },
  ],
  SC: [
    { name: 'Charleston',    medianHomePrice: 480000,  colIndex: 1.02, tier: 'MCOL' },
    { name: 'Columbia',      medianHomePrice: 265000,  colIndex: 0.90, tier: 'LCOL' },
    { name: 'Greenville',    medianHomePrice: 310000,  colIndex: 0.93, tier: 'LCOL' },
    { name: 'Myrtle Beach',  medianHomePrice: 310000,  colIndex: 0.93, tier: 'LCOL' },
    { name: 'Hilton Head',   medianHomePrice: 620000,  colIndex: 1.10, tier: 'HCOL' },
  ],
  SD: [
    { name: 'Sioux Falls',   medianHomePrice: 310000,  colIndex: 0.94, tier: 'LCOL' },
    { name: 'Rapid City',    medianHomePrice: 310000,  colIndex: 0.93, tier: 'LCOL' },
  ],
  TN: [
    { name: 'Nashville',     medianHomePrice: 440000,  colIndex: 0.97, tier: 'MCOL' },
    { name: 'Memphis',       medianHomePrice: 215000,  colIndex: 0.86, tier: 'LCOL' },
    { name: 'Knoxville',     medianHomePrice: 310000,  colIndex: 0.91, tier: 'LCOL' },
    { name: 'Chattanooga',   medianHomePrice: 310000,  colIndex: 0.91, tier: 'LCOL' },
    { name: 'Franklin',      medianHomePrice: 670000,  colIndex: 1.08, tier: 'MCOL' },
  ],
  TX: [
    { name: 'Austin',        medianHomePrice: 530000,  colIndex: 1.04, tier: 'MCOL' },
    { name: 'Dallas',        medianHomePrice: 370000,  colIndex: 0.96, tier: 'MCOL' },
    { name: 'Houston',       medianHomePrice: 310000,  colIndex: 0.93, tier: 'LCOL' },
    { name: 'San Antonio',   medianHomePrice: 295000,  colIndex: 0.90, tier: 'LCOL' },
    { name: 'Fort Worth',    medianHomePrice: 330000,  colIndex: 0.94, tier: 'LCOL' },
    { name: 'Plano',         medianHomePrice: 490000,  colIndex: 1.02, tier: 'MCOL' },
    { name: 'El Paso',       medianHomePrice: 225000,  colIndex: 0.86, tier: 'LCOL' },
    { name: 'Frisco',        medianHomePrice: 580000,  colIndex: 1.06, tier: 'MCOL' },
    { name: 'Round Rock',    medianHomePrice: 440000,  colIndex: 0.99, tier: 'MCOL' },
  ],
  UT: [
    { name: 'Salt Lake City', medianHomePrice: 540000, colIndex: 1.06, tier: 'MCOL' },
    { name: 'Provo',         medianHomePrice: 490000,  colIndex: 1.02, tier: 'MCOL' },
    { name: 'St. George',    medianHomePrice: 480000,  colIndex: 1.00, tier: 'MCOL' },
    { name: 'Park City',     medianHomePrice: 1500000, colIndex: 1.55, tier: 'VHCOL' },
    { name: 'Ogden',         medianHomePrice: 420000,  colIndex: 0.98, tier: 'MCOL' },
  ],
  VT: [
    { name: 'Burlington',    medianHomePrice: 490000,  colIndex: 1.18, tier: 'HCOL' },
    { name: 'Montpelier',    medianHomePrice: 330000,  colIndex: 1.05, tier: 'MCOL' },
    { name: 'Stowe',         medianHomePrice: 690000,  colIndex: 1.22, tier: 'HCOL' },
  ],
  VA: [
    { name: 'Northern Virginia', medianHomePrice: 650000, colIndex: 1.32, tier: 'HCOL' },
    { name: 'Richmond',      medianHomePrice: 370000,  colIndex: 0.99, tier: 'MCOL' },
    { name: 'Virginia Beach', medianHomePrice: 360000, colIndex: 0.97, tier: 'MCOL' },
    { name: 'Charlottesville', medianHomePrice: 480000, colIndex: 1.05, tier: 'MCOL' },
    { name: 'Roanoke',       medianHomePrice: 260000,  colIndex: 0.91, tier: 'LCOL' },
  ],
  WA: [
    { name: 'Seattle',       medianHomePrice: 800000,  colIndex: 1.35, tier: 'HCOL' },
    { name: 'Bellevue',      medianHomePrice: 1100000, colIndex: 1.58, tier: 'VHCOL' },
    { name: 'Redmond',       medianHomePrice: 990000,  colIndex: 1.50, tier: 'VHCOL' },
    { name: 'Tacoma',        medianHomePrice: 490000,  colIndex: 1.08, tier: 'MCOL' },
    { name: 'Spokane',       medianHomePrice: 360000,  colIndex: 0.96, tier: 'MCOL' },
    { name: 'Olympia',       medianHomePrice: 490000,  colIndex: 1.05, tier: 'MCOL' },
    { name: 'Bellingham',    medianHomePrice: 530000,  colIndex: 1.08, tier: 'MCOL' },
  ],
  WV: [
    { name: 'Charleston',    medianHomePrice: 160000,  colIndex: 0.82, tier: 'LCOL' },
    { name: 'Morgantown',    medianHomePrice: 230000,  colIndex: 0.88, tier: 'LCOL' },
    { name: 'Huntington',    medianHomePrice: 145000,  colIndex: 0.80, tier: 'LCOL' },
  ],
  WI: [
    { name: 'Milwaukee',     medianHomePrice: 240000,  colIndex: 0.92, tier: 'LCOL' },
    { name: 'Madison',       medianHomePrice: 380000,  colIndex: 1.00, tier: 'MCOL' },
    { name: 'Green Bay',     medianHomePrice: 250000,  colIndex: 0.91, tier: 'LCOL' },
    { name: 'Appleton',      medianHomePrice: 265000,  colIndex: 0.91, tier: 'LCOL' },
  ],
  WY: [
    { name: 'Cheyenne',      medianHomePrice: 320000,  colIndex: 0.95, tier: 'LCOL' },
    { name: 'Jackson Hole',  medianHomePrice: 2100000, colIndex: 1.75, tier: 'VHCOL' },
    { name: 'Casper',        medianHomePrice: 280000,  colIndex: 0.93, tier: 'LCOL' },
  ],
}

export const TIER_LABELS = {
  LCOL: 'Low Cost',
  MCOL: 'Medium Cost',
  HCOL: 'High Cost',
  VHCOL: 'Very High Cost',
}

export const TIER_COLORS = {
  LCOL: 'blue',
  MCOL: 'emerald',
  HCOL: 'amber',
  VHCOL: 'rose',
}

/** Get effective home price default for a given state + optional metro */
export function getDefaultHomePrice(stateCode, metroName) {
  if (metroName) {
    const metros = METRO_DATA[stateCode] ?? []
    const metro = metros.find(m => m.name === metroName)
    if (metro) return metro.medianHomePrice
  }
  return STATE_DATA[stateCode]?.medianHomePrice ?? 400000
}

/** Get effective COL index for a given state + optional metro */
export function getLocationTier(stateCode, metroName) {
  if (metroName) {
    const metros = METRO_DATA[stateCode] ?? []
    const metro = metros.find(m => m.name === metroName)
    if (metro) return metro.tier
  }
  return STATE_DATA[stateCode]?.tier ?? 'MCOL'
}

/** Adjust spending estimate by COL index relative to national average */
export function adjustForCOL(baseAmount, stateCode, metroName) {
  let index = STATE_DATA[stateCode]?.colIndex ?? 1.0
  if (metroName) {
    const metros = METRO_DATA[stateCode] ?? []
    const metro = metros.find(m => m.name === metroName)
    if (metro) index = metro.colIndex
  }
  return Math.round(baseAmount * index)
}
