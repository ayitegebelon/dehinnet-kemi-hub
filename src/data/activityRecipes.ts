export interface Recipe {
  id: string;
  name_en: string;
  name_am: string;
  description_en: string | null;
  description_am: string | null;
  category: string;
  difficulty: 'beginner' | 'intermediate' | 'advanced';
  is_premium: boolean;
  estimated_time_minutes: number | null;
  success_rate_percent: number | null;
  ingredients: any;
  steps: any;
  safety_requirements: any;
  image_url: string | null;
}

export const defaultRecipes: Partial<Recipe>[] = [
  {
    id: 'default-1',
    name_en: 'Basic Cold Process Soap',
    name_am: 'መሰረታዊ ቀዝቃዛ ሳሙና',
    description_en: 'A simple cold process soap recipe perfect for beginners. Uses olive oil and coconut oil for a moisturizing bar.',
    description_am: 'ለጀማሪዎች ተስማሚ ቀላል ቀዝቃዛ ሂደት ሳሙና ሪሰፒ። ለእርጥበት ባር የወይራ ዘይት እና የኮኮናት ዘይት ይጠቀማል።',
    category: 'soap',
    difficulty: 'beginner',
    is_premium: false,
    estimated_time_minutes: 60,
    success_rate_percent: 95,
    ingredients: [{ name: 'Olive Oil', amount: '300g' }, { name: 'Coconut Oil', amount: '200g' }, { name: 'NaOH', amount: '68g' }, { name: 'Water', amount: '150ml' }],
    steps: [{ step: 1, instruction: 'Weigh all ingredients carefully' }, { step: 2, instruction: 'Mix lye with water slowly' }, { step: 3, instruction: 'Heat oils to 40°C' }],
    safety_requirements: ['Goggles', 'Gloves', 'Ventilation'],
  },
  {
    id: 'default-2',
    name_en: 'Laundry Detergent Powder',
    name_am: 'የልብስ ማጠቢያ ዱቄት',
    description_en: 'Eco-friendly laundry detergent powder that cleans effectively while being gentle on fabrics.',
    description_am: 'በጨርቅ ላይ ለስላሳ ሆኖ በውጤታማነት የሚያጸዳ ለአካባቢ ተስማሚ የልብስ ማጠቢያ ዱቄት።',
    category: 'detergent',
    difficulty: 'beginner',
    is_premium: false,
    estimated_time_minutes: 30,
    success_rate_percent: 98,
    ingredients: [{ name: 'Soda Ash', amount: '350g' }, { name: 'Borax', amount: '200g' }, { name: 'Soap Flakes', amount: '150g' }],
    steps: [{ step: 1, instruction: 'Grate soap into fine flakes' }, { step: 2, instruction: 'Mix all dry ingredients' }],
    safety_requirements: ['Gloves', 'Dust Mask'],
  },
  {
    id: 'default-3',
    name_en: 'Luxury Shea Butter Soap',
    name_am: 'የሺያ ቅቤ ሳሙና',
    description_en: 'Premium moisturizing soap with shea butter for extra skin nourishment.',
    description_am: 'ለተጨማሪ የቆዳ መመገብ ከሺያ ቅቤ ጋር የፕሪሚየም እርጥበት ሳሙና።',
    category: 'soap',
    difficulty: 'intermediate',
    is_premium: true,
    estimated_time_minutes: 90,
    success_rate_percent: 90,
    ingredients: [{ name: 'Shea Butter', amount: '200g' }, { name: 'Olive Oil', amount: '300g' }, { name: 'Essential Oils', amount: '20ml' }],
    steps: [{ step: 1, instruction: 'Melt shea butter slowly' }],
    safety_requirements: ['Goggles', 'Gloves', 'Ventilation'],
  },
  {
    id: 'default-4',
    name_en: 'Liquid Dish Soap',
    name_am: 'ፈሳሽ የእቃ ማጠቢያ ሳሙና',
    description_en: 'Effective liquid dish soap that cuts through grease while being gentle on hands.',
    description_am: 'በእጆች ላይ ለስላሳ ሆኖ ቅባትን የሚያስወግድ ውጤታማ ፈሳሽ የእቃ ማጠቢያ ሳሙና።',
    category: 'detergent',
    difficulty: 'intermediate',
    is_premium: true,
    estimated_time_minutes: 45,
    success_rate_percent: 92,
    ingredients: [{ name: 'Castile Soap', amount: '250ml' }, { name: 'Washing Soda', amount: '50g' }],
    steps: [{ step: 1, instruction: 'Heat water to dissolve washing soda' }],
    safety_requirements: ['Gloves'],
  },
];

