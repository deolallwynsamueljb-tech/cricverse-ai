"""Stadium Experience Data — All IPL 2026 Venues"""

STADIUMS = {
    'Wankhede Stadium, Mumbai': {
        'capacity': 33108, 'city': 'Mumbai',
        'stands': {
            'Sunil Gavaskar Stand (North)': 'Loudest section, visiting fans gather here. Brings the noise every ball.',
            'Garware Pavilion (West)': 'Corporate boxes + premium seating. Family-friendly, great view.',
            'Vijay Merchant Stand': 'MI diehard fans — sea of blue. Best atmosphere for boundaries.',
            'MCA Pavilion (East)': 'East stand catches sea breeze. Comfortable evening watching.',
        },
        'food': {
            'Main Concourse': ['Vada Pav Corner (Mumbai must-try, ₹50)', 'IPL Burger Bar (₹180)', 'Masala Chai Stall (₹30)', 'Popcorn & Nachos (₹120)'],
            'Premium Zone': ['Bombay Sandwich House', 'Cold Brew Coffee (₹150)', 'Ice Cream Parlour'],
            'Gate 5 Area': ['Pav Bhaji Express (₹90)', 'Fresh Lime Soda (₹40)'],
        },
        'facilities': {
            'ATM': 'Gate 2 and Gate 6 — Axis Bank',
            'First Aid': 'North end and South end of stadium, clearly marked',
            'Restrooms': 'Every section, 2 per stand',
            'Wifi': 'Free IPL Wifi at all entry gates (password: IPL2026)',
            'Merchandise': 'Official IPL store at Gate 1 and Gate 4',
        },
        'transport': {
            'Metro': 'Churchgate Station (Blue Line, 8 min walk)',
            'Local Train': 'Churchgate / Marine Lines stations',
            'Parking': 'Very limited. Use park-and-ride at Azad Maidan',
            'Cab': 'Drop at Marine Drive, 10 min walk to stadium',
        },
        'tips': [
            'Arrive minimum 90 min before match — security queues are long',
            'Carry printed/digital ticket — no entry without it',
            'Mobile stands allowed only in non-restricted zones',
            'Dew sets in after over 14 — bowling teams prefer fielding second',
            'Best photo spot: Garware Pavilion top deck at sunset',
        ],
        'nearby': ['Marine Drive (10 min walk)', 'Chowpatty Beach (15 min)', 'Gateway of India (25 min taxi)'],
        'dew_factor': 'High — especially in evening matches after Oct',
        'pitch_character': 'Batting paradise, fast outfield, short square boundaries (68m)',
    },
    'M Chinnaswamy Stadium, Bengaluru': {
        'capacity': 40000, 'city': 'Bengaluru',
        'stands': {
            'West Stand (Pavilion)': 'Main stand with best pitch view. Press box + commentary box visible.',
            'East Stand': 'Budget tickets, lively crowd, great for group fanatics',
            'North End': 'RCB ultra-fans section — face paints, flags, chants',
            'South End': 'Family stands, slightly quieter but excellent view',
        },
        'food': {
            'Main Food Court': ['Masala Dosa Stall (₹80)', 'Filter Kaapi (₹40)', 'IPL Burger (₹200)', 'Pani Puri Corner (₹60)'],
            'Premium Lounge': ['Craft Beer Bar (₹350)', 'Continental Snacks', 'Thali Meal (₹220)'],
        },
        'facilities': {
            'ATM': 'Gate 4 — HDFC Bank',
            'First Aid': 'Centrally located behind North Stand',
            'Wifi': 'BCCI Wifi: ChinnaswamyIPL2026',
            'Merchandise': 'RCB official store at Gate 1',
        },
        'transport': {
            'Metro': 'Cubbon Park Metro (Purple Line, 1.5 km walk or 5 min auto)',
            'Auto': 'Easily available from Brigade Road',
            'Parking': 'BBMP parking at Palace Grounds, shuttle to stadium',
        },
        'tips': [
            'Bengaluru traffic — leave 2 hours early for evening matches',
            'Smallest IPL ground — every seat is a great seat',
            'High-scoring matches guaranteed here — both teams can go 200+',
            'RCB fans are incredibly passionate — energy is unreal',
            'Cool evening weather in Bengaluru — light jacket recommended',
        ],
        'nearby': ['UB City Mall (2 km)', 'Vidhana Soudha (3 km)', 'Cubbon Park'],
        'dew_factor': 'Low — Bengaluru climate is dry and moderate',
        'pitch_character': 'Flat batting track, shortest boundaries in IPL (60m straight)',
    },
    'MA Chidambaram Stadium, Chennai': {
        'capacity': 50000, 'city': 'Chennai',
        'stands': {
            'Anna Stand': 'Iconic CSK yellow — loudest end, home fans dominate',
            'Vivian Richards Stand': 'Premium corporate boxes, excellent view',
            'Ladies Stand': 'Dedicated section, very safe and comfortable',
            'BC Stand': 'Budget general admission, passionate fans',
        },
        'food': {
            'Food Courts': ['Idly Sambar (₹60)', 'Chettinad Curry Rice (₹120)', 'Kothu Parotta (₹90)', 'Filter Coffee (₹35)', 'IPL Meals Box (₹180)'],
            'Premium': ['Air-conditioned dining lounge', 'Full meals service'],
        },
        'facilities': {
            'ATM': 'All major gates — ICICI Bank',
            'First Aid': 'Anna Stand end and Vivian Richards end',
            'Wifi': 'CSK Fan Wifi — available in premium areas',
            'Merchandise': 'CSK Superstore at Gate 7',
        },
        'transport': {
            'Metro': 'Chennai Metro Line 2 — AG-DMS station (2 km)',
            'Bus': 'CMBT buses 5C, 21A stop near stadium',
            'Auto': 'Book via Rapido/Ola — avoid surge near stadium',
            'Train': 'Chennai Park station (3 km taxi)',
        },
        'tips': [
            'Chennai heat and humidity — wear light cotton, carry water',
            'Slow pitch — bowlers reign here, especially spinners',
            'CSK fans are the most loyal in IPL — legendary atmosphere',
            'Arrive 2 hours early — 50,000 capacity gets crowded fast',
            'Best IPL dal rice in the food court — try it!',
        ],
        'nearby': ['Marina Beach (2 km)', 'Kapaleeshwarar Temple (5 km)', 'T.Nagar Shopping'],
        'dew_factor': 'Moderate — occasional, depends on season',
        'pitch_character': 'Spin-friendly, slow and low, significant help for off-spinners',
    },
    'Eden Gardens, Kolkata': {
        'capacity': 68000, 'city': 'Kolkata',
        'stands': {
            'Club House (B Block)': 'Heritage stand, colonial-era pavilion, premium seating',
            'A Block': 'KKR die-hards section — purple everywhere, loudest in India',
            'C/D Blocks': 'Student and youth sections, incredible energy',
            'VIP Gallery': 'Corporate hospitality with full catering',
        },
        'food': {
            'Main Concourse': ['Kati Roll Corner (₹70)', 'Kolkata Biryani (₹150)', 'Jhalmuri (₹30)', 'Mishti Doi (₹50)', 'Cold Coffee (₹80)'],
            'Premium': ['Fine dining in Club House', 'Bengali thali (₹250)'],
        },
        'facilities': {
            'ATM': 'Multiple — all major banks at entrances',
            'First Aid': 'Both ends of ground, full medical team present',
            'Wifi': 'CAB Eden Wifi — all sections',
            'Merchandise': 'KKR official store + IPL merchandise at Gate 2',
        },
        'transport': {
            'Metro': 'B.B.D Bag Metro (Blue Line) — 1.5 km walk via Strand Road',
            'Tram': 'Tram no. 7 from Esplanade',
            'Bus': 'Multiple routes to B.B.D Bag / Dalhousie',
            'Ferry': 'Howrah Ghat to Fairlie Place — unique Kolkata experience!',
        },
        'tips': [
            'Largest stadium in IPL — incredible atmosphere with 68,000 fans',
            'Kolkata kati roll at Gate 3 food stall is legendary',
            'The KKR fans do a stadium-wide SIUUU — join in!',
            'Evening matches get dew — second innings bowlers suffer',
            'Security very strict — arrive 2+ hours early no matter what',
        ],
        'nearby': ['Victoria Memorial (3 km)', 'Howrah Bridge (4 km)', 'Park Street restaurants'],
        'dew_factor': 'High after 15 overs in evening matches — affects spin bowling',
        'pitch_character': 'Spin-friendly, large outfield, some help for pace early on',
    },
    'Narendra Modi Stadium, Ahmedabad': {
        'capacity': 132000, 'city': 'Ahmedabad',
        'stands': {
            'Sachin Tendulkar Stand': 'One of 4 iconic stands, great view from any seat',
            'Kapil Dev Stand': 'Northern end, GT home fan zone',
            'Sunil Gavaskar Stand': 'East side — evening sun behind you',
            'VVS Laxman Stand': 'West side, premium corporate boxes',
        },
        'food': {
            'All Concourses': ['Gujarati Thali (₹120)', 'Dhokla & Fafda (₹50)', 'IPL Burger Zone (₹200)', 'Sugarcane Juice (₹45)', 'Kulfi Falooda (₹80)'],
            'Premium': ['Corporate lounge dining', 'International cuisine'],
        },
        'facilities': {
            'ATM': 'Every gate — Axis, HDFC, SBI',
            'First Aid': '4 medical centers distributed evenly',
            'Wifi': 'NM Stadium Wifi — requires GSMA registration',
            'Merchandise': 'GT store + all IPL team merchandise',
        },
        'transport': {
            'Metro': 'Motera Metro station (directly adjacent to stadium)',
            'BRTS': 'Ahmedabad BRTS bus to Motera',
            'Parking': 'Massive parking lots — 10,000+ car capacity',
            'Cab': 'Uber/Ola drop at West Gate recommended',
        },
        'tips': [
            'World largest cricket stadium — you need a map, it is massive',
            'The scale is breathtaking — every cricket fan should visit once',
            'Ahmedabad evening breeze is beautiful from upper tiers',
            'Dew rarely affects here — both teams play fair contest cricket',
            'Carry cash — some food stalls do not accept UPI',
        ],
        'nearby': ['Sabarmati Ashram (8 km)', 'Kankaria Lake', 'Law Garden Night Market'],
        'dew_factor': 'Low to moderate — dry Gujarat climate',
        'pitch_character': 'Balanced, large outfield (86m straight), fair contest',
    },
}

IPL_TEAMS_STADIUMS = {t['city']: name for name, t in STADIUMS.items()}

MATCH_CONTEXTS = [
    'IPL 2026 — Mumbai Indians vs Chennai Super Kings @ Wankhede',
    'IPL 2026 — Royal Challengers Bengaluru vs Kolkata Knight Riders @ Chinnaswamy',
    'IPL 2026 — Sunrisers Hyderabad vs Gujarat Titans @ Rajiv Gandhi',
    'IPL 2026 — Rajasthan Royals vs Punjab Kings @ Sawai Mansingh',
    'IPL 2026 — Delhi Capitals vs Lucknow Super Giants @ Arun Jaitley',
]

NEXT_OVER_SCENARIOS = {
    'Powerplay (1-6)': 'Fielding restrictions, batters attack, slip cordon, aggressive field',
    'Middle Overs (7-15)': 'Partnership building, dot-ball pressure, spin introduced',
    'Death Overs (16-20)': 'Yorker wars, slog sweeps, boundary-or-wicket cricket',
    'Chase (Powerplay)': 'Target pressure, aggressive field, early wicket hunt by bowling team',
    'Chase (Death)': 'Run rate pressure, boundary or bust, bowling team on the attack',
}
