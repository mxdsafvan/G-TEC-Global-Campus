/*
  Content for the student guide pages (GuidePages.jsx):
  /why-study-abroad/, /how-to-apply/, /education-loan/, /accommodation/.

  Loan figures are indicative market ranges for Indian students (late 2026) and change
  with RBI policy, the lender and the applicant's profile. Accommodation counts are SAMPLE
  numbers — replace them with the real figures before going live.
*/

/* ------------------------------------------------------------------ */
/* Why study abroad                                                    */
/* ------------------------------------------------------------------ */
export const whyReasons = [
  ['GraduationCap', 'World-ranked education', 'Learn at universities known for research, modern teaching and degrees that employers recognise around the world.'],
  ['Briefcase', 'Stronger career prospects', 'International experience, internships and post-study work routes help your CV stand out at home and abroad.'],
  ['Globe', 'A global network', 'Classmates, professors and alumni from dozens of countries become friends, collaborators and future contacts.'],
  ['Languages', 'Language and culture', 'Living in another country builds fluency, cultural awareness and the confidence to work in diverse teams.'],
  ['Sparkles', 'Personal growth', 'Managing your own budget, schedule and daily life makes you independent, adaptable and resilient.'],
  ['Plane', 'Post-study work options', 'Many destinations let graduates stay on and work, giving you real international experience after your degree.'],
]

export const whyStats = [
  ['30+', 'study destinations'],
  ['100+', 'partner universities'],
  ['1–4 yrs', 'post-study work in many countries'],
  ['Part-time', 'work allowed while studying'],
]

export const whySkills = [
  'Problem solving in unfamiliar situations',
  'Cross-cultural communication',
  'Financial planning and independence',
  'Industry-focused, practical learning',
  'Research and critical thinking',
  'Professional English and other languages',
]

export const whyChecklist = [
  'You want a degree that is recognised internationally',
  'You are open to new cultures, food and ways of learning',
  'You want work experience in a global market',
  'You have a rough budget, or are open to scholarships and loans',
  'You can plan 6–12 months ahead of your intake',
]

export const whyFaqs = [
  ['Is studying abroad worth the cost?', 'For most students, yes, when the course, destination and budget are planned together. Scholarships, part-time work and post-study work rights help recover the cost, and our counsellors help you compare the return on each option.'],
  ['Which country is best for me?', 'It depends on your course, budget, language preferences and long-term plans. The UK and Ireland offer shorter programmes, Canada and Australia have strong work routes, and Germany and France offer low or no tuition at public universities.'],
  ['Can I work while studying?', 'Most popular destinations allow students to work part-time during term (typically around 20 hours a week) and full-time during scheduled breaks. Rules change, so we confirm the latest limits for your country.'],
  ['Do I need IELTS?', 'Most English-taught programmes ask for IELTS, TOEFL, PTE or Duolingo scores. Some universities waive it if your previous education was in English. We help you check each university’s requirement.'],
]

/* ------------------------------------------------------------------ */
/* How do I apply                                                      */
/* ------------------------------------------------------------------ */
export const applySteps = [
  { title: 'Free counselling session', when: '12 months before', text: 'Talk to a G-TEC counsellor about your goals, academic background, budget and preferred countries.' },
  { title: 'Shortlist courses & universities', when: '10–12 months before', text: 'We match you with programmes and universities that fit your profile, career plans and budget.' },
  { title: 'Take your English & entrance tests', when: '8–10 months before', text: 'Book IELTS, TOEFL, PTE or Duolingo, and GRE / GMAT / SAT if your course needs them.' },
  { title: 'Prepare your documents', when: '6–9 months before', text: 'Collect transcripts, write your Statement of Purpose, request recommendation letters and update your CV.' },
  { title: 'Submit applications', when: '6–8 months before', text: 'We review every application for accuracy and submit it before the deadline.' },
  { title: 'Accept your offer & pay the deposit', when: '4–6 months before', text: 'Compare offers, accept your preferred university and receive your CAS, I-20, CoE or LOA.' },
  { title: 'Arrange funding & apply for your visa', when: '3–4 months before', text: 'Finalise your education loan or scholarship, show proof of funds and lodge your student visa application.' },
  { title: 'Book accommodation & fly', when: '1–2 months before', text: 'Secure housing, book flights and attend our pre-departure briefing before you leave.' },
]

export const applyDocuments = [
  ['Academic', ['Class 10 and 12 marksheets', 'Degree certificate and transcripts', 'Provisional / consolidated mark sheets', 'Backlog or gap certificate (if any)']],
  ['Tests', ['IELTS / TOEFL / PTE / Duolingo score', 'GRE, GMAT or SAT (if required)', 'Medium of instruction letter (for waivers)']],
  ['Personal', ['Valid passport (at least 6 months beyond your stay)', 'Passport-size photographs', 'Updated CV / resume', 'Work experience letters (if any)']],
  ['Application', ['Statement of Purpose (SOP)', '2–3 Letters of Recommendation', 'Portfolio (design, art, architecture)', 'Application fee payment']],
  ['Visa & finance', ['Offer letter and CAS / I-20 / CoE', 'Proof of funds or loan sanction letter', 'Bank statements and sponsor documents', 'Medical and police clearance (where needed)']],
]

export const applyIntakes = [
  ['United Kingdom', 'September', 'January', 'May (selected)'],
  ['USA', 'Fall (Aug–Sep)', 'Spring (Jan)', 'Summer (May)'],
  ['Canada', 'September', 'January', 'May'],
  ['Australia', 'February', 'July', 'November (selected)'],
  ['Germany', 'Winter (Oct)', 'Summer (Apr)', '—'],
  ['Ireland', 'September', 'January', '—'],
  ['New Zealand', 'February', 'July', '—'],
  ['France', 'September', 'January', '—'],
]

export const applyFaqs = [
  ['How early should I start?', 'Ideally 10–12 months before your intake. That gives you time to take tests, prepare a strong application and apply early for scholarships and visas.'],
  ['How many universities should I apply to?', 'We usually recommend 4–6: a mix of ambitious, good-fit and safe choices, so you have options when offers arrive.'],
  ['Can I apply with a study gap?', 'Yes. Gaps are accepted when they are explained with work experience, a gap certificate or a short explanation letter. We help you present it clearly.'],
  ['Does G-TEC charge for applications?', 'Counselling with our team is free. University application fees and test fees are paid directly to the university or test provider.'],
]

/* ------------------------------------------------------------------ */
/* Education loan                                                      */
/* ------------------------------------------------------------------ */
export const loanHighlights = [
  ['Up to ₹1.5 Cr+', 'with collateral'],
  ['Up to ₹75 L', 'without collateral'],
  ['8.5% – 14%', 'typical interest range'],
  ['Up to 15 yrs', 'repayment tenure'],
]

export const loanTypes = [
  {
    name: 'Secured loan',
    tag: 'With collateral',
    summary: 'Backed by property, a fixed deposit, insurance policy or government bonds. Lower interest and higher loan amounts.',
    points: [
      'Higher loan amounts (often ₹1 Cr and above)',
      'Lower interest rates, usually from public banks',
      'Longer repayment tenure',
      'More paperwork and property valuation',
      'Takes longer to sanction (2–4 weeks)',
    ],
  },
  {
    name: 'Unsecured loan',
    tag: 'No collateral',
    summary: 'Based on your academic profile, university, course and your co-applicant’s income. Faster and simpler.',
    points: [
      'No property or security needed',
      'Faster sanction (often within 7–10 days)',
      'Interest rate is slightly higher',
      'Amount depends on co-applicant income and university',
      'Pre-visa disbursal often available',
    ],
  },
]

export const lenderTypes = [
  { name: 'Public sector banks', rate: '8.5% – 11%', amount: 'Up to ₹1.5 Cr+ (secured)', speed: '2–4 weeks', best: 'Lowest rates when you can offer collateral' },
  { name: 'Private banks', rate: '9.5% – 13%', amount: 'Up to ₹1 Cr', speed: '1–2 weeks', best: 'Balance of speed and competitive rates' },
  { name: 'NBFCs', rate: '10.5% – 14%', amount: 'Up to ₹75 L (unsecured)', speed: '5–10 days', best: 'Collateral-free loans and quick decisions' },
  { name: 'International lenders', rate: 'Varies (USD loans)', amount: 'Course-dependent', speed: '1–3 weeks', best: 'Selected universities in the USA and Canada; no co-applicant' },
]

export const loanCovers = [
  ['GraduationCap', 'Tuition fees', 'Paid directly to your university, semester by semester.'],
  ['Home', 'Accommodation', 'Hostel or rental costs against your housing agreement.'],
  ['Plane', 'Travel', 'Your flight ticket to the study destination.'],
  ['Laptop', 'Books & laptop', 'Study materials, equipment and a laptop for your course.'],
  ['ShieldCheck', 'Insurance', 'Health and travel insurance required by the university or visa.'],
  ['Wallet', 'Living costs', 'Food, transport and day-to-day expenses during your course.'],
]

export const loanSteps = [
  ['Check eligibility', 'Share your admission details, course, country and co-applicant profile with our team.'],
  ['Compare lenders', 'We shortlist banks and NBFCs that suit your profile and compare rates, fees and terms.'],
  ['Submit documents', 'Upload KYC, academic, admission and co-applicant income documents.'],
  ['Get your sanction letter', 'The lender assesses your file and issues a sanction letter, which you can use for your visa.'],
  ['Sign & disburse', 'Sign the loan agreement; the lender pays your university directly each term.'],
]

export const loanDocuments = {
  Student: ['Aadhaar, PAN and passport', 'Passport-size photographs', 'Class 10, 12 and degree marksheets', 'IELTS / GRE / GMAT scores (if any)', 'University offer / admission letter', 'Cost of study / fee structure', 'Gap certificate (if any)'],
  'Salaried co-applicant': ['KYC: Aadhaar, PAN, photo', 'Last 3 months’ salary slips', 'Last 6 months’ bank statements', 'Form 16 or ITR for 2 years', 'Employee ID card'],
  'Self-employed co-applicant': ['KYC: Aadhaar, PAN, photo', '12 months’ bank statements', 'ITR for the last 2–3 years', 'Balance sheet and P&L', 'Business proof (GST, trade licence)'],
  'Collateral (secured loans)': ['Property title deed / sale deed', 'Encumbrance certificate', 'Latest property tax receipt', 'Approved building plan', 'Or: FD, LIC policy or bonds'],
}

export const loanRepayment = [
  ['Moratorium period', 'No EMI during your course plus a grace period of 6–12 months after graduation.'],
  ['Simple interest option', 'Paying just the interest while you study reduces your final EMI significantly.'],
  ['Repayment tenure', 'Usually 10–15 years after the moratorium, depending on the lender and loan amount.'],
  ['Tax benefit (Section 80E)', 'Interest paid on an education loan is tax-deductible in India for up to 8 years, with no upper limit.'],
]

export const loanFaqs = [
  ['Do I need collateral for an education loan?', 'Not always. Banks and NBFCs offer unsecured loans based on your university, course and co-applicant’s income. Collateral helps you get a larger amount at a lower rate.'],
  ['Who can be a co-applicant?', 'Usually a parent or legal guardian. Some lenders also accept a sibling, spouse or close relative with a stable income.'],
  ['Can I get a loan before my visa?', 'Yes. Most lenders issue a sanction letter before your visa, which you can use as proof of funds in your visa application.'],
  ['Are female students offered lower rates?', 'Several banks offer an interest concession of around 0.5% for female students. We point out these offers when comparing lenders.'],
  ['Does G-TEC charge for loan assistance?', 'Our loan guidance is part of our student support. Lenders may charge a processing fee, which we explain before you apply.'],
]

/* ------------------------------------------------------------------ */
/* Accommodation — SAMPLE numbers, replace with real data              */
/* ------------------------------------------------------------------ */
export const accommodationTypes = [
  ['Building2', 'University halls', 'On or near campus, bills included, ideal for your first year.'],
  ['Home', 'Private student residences', 'Modern studios and en-suite rooms with gyms, study spaces and 24/7 security.'],
  ['Users', 'Shared apartments', 'Split rent and bills with other students for a lower monthly cost.'],
  ['HeartHandshake', 'Homestays', 'Live with a local family, with meals included: great for younger students.'],
]

export const accommodationCountries = [
  {
    name: 'United Kingdom', slug: 'united-kingdom', flag: 'gb', currency: '£', period: 'week',
    image: 'https://images.unsplash.com/photo-1513635269975-59663e0ac1ad?auto=format&fit=crop&w=1200&q=80',
    cities: [
      { name: 'London', count: 1240, from: 210 },
      { name: 'Manchester', count: 680, from: 145 },
      { name: 'Birmingham', count: 520, from: 135 },
      { name: 'Leeds', count: 410, from: 130 },
      { name: 'Glasgow', count: 360, from: 140 },
      { name: 'Nottingham', count: 290, from: 125 },
    ],
  },
  {
    name: 'Canada', slug: 'canada', flag: 'ca', currency: 'CA$', period: 'month',
    image: 'https://images.unsplash.com/photo-1503614472-8c93d56e92ce?auto=format&fit=crop&w=1200&q=80',
    cities: [
      { name: 'Toronto', count: 860, from: 1100 },
      { name: 'Vancouver', count: 540, from: 1200 },
      { name: 'Montreal', count: 430, from: 850 },
      { name: 'Ottawa', count: 280, from: 950 },
      { name: 'Calgary', count: 210, from: 900 },
    ],
  },
  {
    name: 'Australia', slug: 'australia', flag: 'au', currency: 'A$', period: 'week',
    image: 'https://images.unsplash.com/photo-1506973035872-a4ec16b8e8d9?auto=format&fit=crop&w=1200&q=80',
    cities: [
      { name: 'Sydney', count: 920, from: 380 },
      { name: 'Melbourne', count: 870, from: 340 },
      { name: 'Brisbane', count: 450, from: 300 },
      { name: 'Adelaide', count: 260, from: 270 },
      { name: 'Perth', count: 240, from: 290 },
    ],
  },
  {
    name: 'USA', slug: 'usa', flag: 'us', currency: '$', period: 'month',
    image: 'https://images.unsplash.com/photo-1485871981521-5b1fd3805eee?auto=format&fit=crop&w=1200&q=80',
    cities: [
      { name: 'New York', count: 760, from: 1500 },
      { name: 'Boston', count: 480, from: 1350 },
      { name: 'Chicago', count: 420, from: 1050 },
      { name: 'Dallas', count: 350, from: 850 },
      { name: 'San Francisco', count: 310, from: 1600 },
      { name: 'Los Angeles', count: 290, from: 1400 },
    ],
  },
  {
    name: 'Germany', slug: 'germany', flag: 'de', currency: '€', period: 'month',
    image: 'https://images.unsplash.com/photo-1467269204594-9661b134dd2b?auto=format&fit=crop&w=1200&q=80',
    cities: [
      { name: 'Berlin', count: 540, from: 550 },
      { name: 'Munich', count: 380, from: 700 },
      { name: 'Frankfurt', count: 260, from: 600 },
      { name: 'Hamburg', count: 230, from: 580 },
      { name: 'Cologne', count: 180, from: 520 },
    ],
  },
  {
    name: 'Ireland', slug: 'ireland', flag: 'ie', currency: '€', period: 'month',
    image: 'https://images.unsplash.com/photo-1590089415225-401ed6f9db8e?auto=format&fit=crop&w=1200&q=80',
    cities: [
      { name: 'Dublin', count: 420, from: 900 },
      { name: 'Cork', count: 160, from: 700 },
      { name: 'Galway', count: 110, from: 650 },
      { name: 'Limerick', count: 90, from: 600 },
    ],
  },
  {
    name: 'New Zealand', slug: 'newzealand', flag: 'nz', currency: 'NZ$', period: 'week',
    image: 'https://images.unsplash.com/photo-1507699622108-4be3abd695ad?auto=format&fit=crop&w=1200&q=80',
    cities: [
      { name: 'Auckland', count: 310, from: 290 },
      { name: 'Wellington', count: 170, from: 260 },
      { name: 'Christchurch', count: 140, from: 230 },
      { name: 'Dunedin', count: 95, from: 210 },
    ],
  },
  {
    name: 'France', slug: 'france', flag: 'fr', currency: '€', period: 'month',
    image: 'https://images.unsplash.com/photo-1502602898657-3e91760cbb34?auto=format&fit=crop&w=1200&q=80',
    cities: [
      { name: 'Paris', count: 480, from: 750 },
      { name: 'Lyon', count: 190, from: 550 },
      { name: 'Toulouse', count: 140, from: 480 },
      { name: 'Lille', count: 120, from: 470 },
    ],
  },
  {
    name: 'UAE', slug: 'uae', flag: 'ae', currency: 'AED', period: 'month',
    image: 'https://images.unsplash.com/photo-1512453979798-5ea266f8880c?auto=format&fit=crop&w=1200&q=80',
    cities: [
      { name: 'Dubai', count: 350, from: 2800 },
      { name: 'Abu Dhabi', count: 160, from: 2500 },
      { name: 'Sharjah', count: 120, from: 1800 },
    ],
  },
]

export const accommodationSteps = [
  ['Tell us your needs', 'University, budget, room type and move-in date.'],
  ['Get a shortlist', 'Verified options near your campus with clear pricing.'],
  ['Book securely', 'We help you review the contract and pay the deposit.'],
  ['Move in', 'Arrive to a confirmed home, with airport pickup on request.'],
]
