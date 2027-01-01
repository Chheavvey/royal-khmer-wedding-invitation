/**
 * Centralized Royal Khmer Wedding Configuration
 * ---------------------------------------------------------------------------
 * Update any names, dates, venue coordinates, schedule items, photos, music,
 * or RSVP backend settings here without touching component source files.
 */

const galleryPhoto = (name) => ({
  src: `/images/${name}.webp`,
  previewSrc: `/images/thumbs/${name}.webp`,
  previewSrcSet: `/images/previews/${name}.webp 2x`,
});

export const weddingConfig = {
  // 1. Wedding Identity & Dates
  meta: {
    titleEn: 'SAVE THE DATE',
    titleKm: 'សិរីមង្គលអាពាហ៍ពិពាហ៍',
    subtitleKm: 'សូមគោរពអញ្ជើញភ្ញៀវកិត្តិយស',
    hashtag: '#ឈាវវៃកញ្ជនា២០២៧',
    monogram: 'C & K',
    monogramKm: 'ឈ & ក',
  },

  // ISO-8601 date in Cambodia time (ICT, UTC+07:00)
  dateTime: {
    iso: '2027-01-20T07:00:00+07:00',
    endIso: '2027-01-20T22:00:00+07:00',
    displayDateEn: 'Wednesday, January 20, 2027',
    displayDateShortEn: '20 . 01 . 2027',
    displayDateKm: 'ថ្ងៃពុធ ទី២០ ខែមករា ឆ្នាំ២០២៧',
    displayLunarKm: 'ត្រូវនឹងថ្ងៃ ១៣កើត ខែបុស្ស ឆ្នាំមមី អដ្ឋស័ក ពុទ្ធសករាជ ២៥៧០',
    displayTimeEn: '5:00 PM',
    displayTimeKm: 'វេលាម៉ោង ៥:០០ ល្ងាច',
    crestTimeKm: 'ម៉ោង ៥:០០ ល្ងាច',
    timezone: 'Asia/Phnom_Penh',
  },

  // 2. Couple & Parents Information
  couple: {
    groom: {
      nameEn: 'PANN CHHEAVVEY',
      shortNameEn: 'Chheavvey',
      nameKm: 'ប៉ាន់​ ឈាវវៃ',
      shortNameKm: 'ឈាវវៃ',
      roleEn: 'The Groom',
      roleKm: 'កូនប្រុសនាម',
      birthOrderKm: 'ជាបុត្រាពៅ នៃ',
      // fatherTitleKm: 'លោកឧកញ៉ា',
      fatherNameKm: 'លោក ប៉ាន់ ធី',
      fatherNameEn: 'Mr. PANN THY',
      // motherTitleKm: 'លោកជំទាវ',
      motherNameKm: 'លោកស្រី កែវ កន្និដ្ឋា',
      motherNameEn: 'Mrs. KEO KANNITHA',
      bioKm: 'ប្រកបដោយសីលធម៌ ការគោរពប្រពៃណី និងសេចក្ដីស្រឡាញ់ដ៏ស្មោះស្ម័គ្រ។',
      bioEn: 'Devoted to heritage, grace, and a lifelong journey built on kindness and honor.',
    },
    bride: {
      nameEn: 'RA KANHNA',
      shortNameEn: 'KANHNA',
      nameKm: 'រ៉ា កញ្ជនា',
      shortNameKm: 'កញ្ជនា',
      roleEn: 'The Bride',
      roleKm: 'កូនស្រីនាម',
      // birthOrderKm: 'ជាបុត្រីច្បង នៃ',
      // fatherTitleKm: 'ឯកឧត្តម',
      fatherNameKm: 'លោក អេម រ៉ា',
      fatherNameEn: 'Mr. EM RA',
      // motherTitleKm: 'លោកជំទាវ',
      motherNameKm: 'លោកស្រី ហៃ ស្រីណាក់',
      motherNameEn: 'Mrs. HAI SREYNAK',
      bioKm: 'ប្រកបដោយភាពទន់ភ្លន់ សុភាពរាបសារ និងស្នាមញញឹមដ៏កក់ក្ដៅ។',
      bioEn: 'Radiating warmth, timeless Khmer elegance, and boundless devotion.',
    },
  },

  // 3. Cover & Welcome Messages
  messages: {
    coverGreetingKm:
      'សូមគោរពអញ្ជើញ សម្តេច ទ្រង់ ឯកឧត្តម លោកជំទាវ អ្នកឧកញ៉ា លោក លោកស្រី អ្នកនាងកញ្ញា អញ្ជើញចូលរួមក្នុងពិធីសិរីមង្គលអាពាហ៍ពិពាហ៍ របស់យើងខ្ញុំទាំងពីរ។',
    coverButtonKm: 'បើកសំបុត្រអញ្ជើញ',
    coverButtonEn: 'Open Royal Invitation',
    welcomeTitleKm: 'សូមគោរពអញ្ជើញ',
    welcomeTitleEn: 'With Honour & Joy',
    welcomeBodyKm:
      'សម្តេច ទ្រង់ ឯកឧត្តម លោកជំទាវ អ្នកឧកញ៉ា ឧកញ៉ា លោក លោកស្រី អ្នកនាង កញ្ញា អញ្ជើញចូលរួមជាអធិបតី និងជាភ្ញៀវកិត្តិយស ដើម្បីប្រសិទ្ធពរជ័យ សិរីសួស្តី ជ័យមង្គល វិបុលសុខ មហាប្រសើរ ក្នុងពិធីសិរីមង្គល អាពាហ៍ពិពាហ៍ របស់កូនប្រុស កូនស្រី យើងខ្ញុំ',
    welcomeClosingKm: 'ដោយមេត្រីភាព សូមអរគុណ!',
    welcomeBodyEn:
      'Together with our beloved families, we joyfully invite you to witness our sacred Khmer union, celebrate timeless traditions, and share an evening of blessings, music, and warmth.',
    blessingQuoteKm: '«សូមឲ្យចំណងអាពាហ៍ពិពាហ៍នេះ រឹងមាំដូចថ្មដា និងផ្អែមល្ហែមជារៀងរហូត»',
    blessingQuoteEn: '"Two souls united under golden blessings, walking forward as one forever."',
  },

  // 4. Visual Assets (gracefully handled with fallback styling if missing)
  images: {
    coverBackground: '/images/cover-bg.webp',
    coverHeroImage: '/images/cover-couple.webp',
    coverHeroMobile: '/images/cover-couple-mobile.webp',
    coverHeroHd: '/images/VEN78453.webp',
    couplePortrait: '/images/VEN78453.webp',
    venueBanner: '/images/venue-hall.webp',
    gallery: [
      {
        id: 'royal-portrait',
        ...galleryPhoto('VEN78756'),
        titleKm: 'ស្នាមញញឹមក្រោមម្លប់នៃប្រាសាទអង្គរវត្ត',
        titleEn: 'Grace Beneath Angkor Wat',
        captionKm: 'ឈរប្រកៀកគ្នាដោយក្ដីស្រឡាញ់ ក្នុងឈុតប្រពៃណីខ្មែរដ៏ប្រណីតមុខប្រាសាទអង្គរវត្ត',
        aspect: 'portrait',
      },
      {
        id: 'prewedding-colonnade',
        ...galleryPhoto('VEN78278'),
        titleKm: 'តាំងយូស្នេហ៍លើទឹកដីអង្គរ',
        titleEn: 'Golden Sunlit Angkor Lawn',
        captionKm: 'ភាពទន់ភ្លន់ និងសុភាពរាបសារក្រោមពន្លឺថ្ងៃដ៏កក់ក្ដៅ ជាមួយទេសភាពប្រាសាទអង្គរវត្ត',
        aspect: 'portrait',
      },
      {
        id: 'sacred-ceremony',
        ...galleryPhoto('VEN79024'),
        titleKm: 'និស្ស័យស្នេហ៍ដ៏ផ្អែមល្ហែម',
        titleEn: 'Tender Forehead Embrace',
        captionKm: 'ក្ដីស្រឡាញ់ដ៏ស្មោះស្ម័គ្រ និងភាពកក់ក្ដៅនៃដួងចិត្តទាំងពីរដែលរួមដំណើរជាមួយគ្នា',
        aspect: 'portrait',
      },
      {
        id: 'wedding-rings',
        ...galleryPhoto('VEN79091'),
        titleKm: 'ខ្សែភ្នែកស្នេហ៍ក្នុងខ្លោងទ្វារបាយ័ន',
        titleEn: 'Gazes Through Bayon Gate',
        captionKm: 'សម្លឹងមើលគ្នាដោយក្ដីស្រឡាញ់យ៉ាងជ្រាលជ្រៅ អមដោយភាពស្កឹមស្កៃនៃប្រាសាទបាយ័ន',
        aspect: 'portrait',
      },
      {
        id: 'grand-ballroom',
        ...galleryPhoto('VEN79207'),
        titleKm: 'ភាពកក់ក្ដៅលើទឹកដីប្រាសាទបាយ័ន',
        titleEn: 'Together at Bayon Temple',
        captionKm: 'រួមគ្នាឆ្ពោះទៅកាន់អនាគតដ៏ភ្លឺស្វាង ក្រោមស្នាមញញឹមដ៏ស្ងប់សុខនៃប្រាសាទបាយ័ន',
        aspect: 'portrait',
      },
      {
        id: 'twilight-pavilion',
        ...galleryPhoto('VEN78469'),
        titleKm: 'សិរីមង្គលនៃប្រពៃណីជាតិខ្មែរ',
        titleEn: 'Timeless Khmer Heritage',
        captionKm: 'សម្រស់ឈុតប្រពៃណីខ្មែរ និងសក្ខីភាពនៃសេចក្ដីស្រឡាញ់ដ៏ស្ថិតស្ថេរមុខប្រាសាទអង្គរវត្ត',
        aspect: 'portrait',
      },
    ],
    // Additional Pre-Wedding Photos for the 3D Coverflow Carousel Slider
    carouselGallery: [
      {
        id: 'carousel-1',
        ...galleryPhoto('VEN78193'),
        altKm: 'គូស្នេហ៍ឈរក្បែរគ្នាលើវាលស្មៅមុខប្រាសាទអង្គរវត្ត',
        captionKm: 'ស្នាមញញឹមនៃក្ដីស្រឡាញ់ដ៏បរិសុទ្ធ',
      },
      {
        id: 'carousel-2',
        ...galleryPhoto('VEN78328'),
        altKm: 'កូនកំលោះថើបថ្ពាល់កូនក្រមុំមុខប្រាសាទអង្គរវត្ត',
        captionKm: 'ដំណើររួមគ្នាក្រោមពន្លឺសិរីមង្គល',
      },
      {
        id: 'carousel-3',
        ...galleryPhoto('VEN78453'),
        altKm: 'កូនកំលោះនិងកូនក្រមុំផ្អែកថ្ងាសគ្នា',
        captionKm: 'ក្ដីស្រឡាញ់ស្ថិតស្ថេរក្រោមម្លប់អង្គរ',
      },
      {
        id: 'carousel-4',
        ...galleryPhoto('VEN78774'),
        altKm: 'គូស្នេហ៍ក្នុងឈុតប្រពៃណីខ្មែរសម្លឹងមើលគ្នា',
        captionKm: 'ភាពកក់ក្ដៅ និងសុភមង្គលនៃគូស្វាមីភរិយា',
      },
      {
        id: 'carousel-5',
        ...galleryPhoto('VEN78874'),
        altKm: 'គូស្នេហ៍ក្នុងឈុតពណ៌សក្បែរស្រះទឹកមុខប្រាសាទអង្គរវត្ត',
        captionKm: 'សក្ខីភាពនៃនិស្ស័យស្នេហ៍អស់មួយជីវិត',
      },
      {
        id: 'carousel-6',
        ...galleryPhoto('VEN78756'),
        altKm: 'កូនកំលោះនិងកូនក្រមុំឈរក្បែរបង្កាន់ដៃថ្មមុខប្រាសាទអង្គរវត្ត',
        captionKm: 'សិរីមង្គលអាពាហ៍ពិពាហ៍ ឈាវវៃ និង កញ្ជនា',
      },
      {
        id: 'carousel-7',
        ...galleryPhoto('AP3I9725'),
        altKm: 'គូស្នេហ៍អង្គុយកាន់ដៃគ្នាក្នុងផ្ទះឈើខ្មែរ',
        captionKm: 'ចាប់ដៃគ្នា ក្បែរបាច់ផ្កាឈូក',
      },
      {
        id: 'carousel-8',
        ...galleryPhoto('AP3I9721'),
        altKm: 'កូនក្រមុំកាន់ផ្កាឈូកមួយទង កូនកំលោះឈរនៅក្បែរកញ្ចក់',
        captionKm: 'ផ្កាឈូកមួយទង និងស្នាមញញឹមមុខកញ្ចក់',
      },
      {
        id: 'carousel-9',
        ...galleryPhoto('AP3I9799'),
        altKm: 'គូស្នេហ៍ពាក់វ៉ែនតាខ្មៅនិងលើកម្រាមដៃពីរ',
        captionKm: 'វ៉ែនតាខ្មៅម្នាក់មួយ សើចសប្បាយជាមួយគ្នា',
      },
      {
        id: 'carousel-10',
        ...galleryPhoto('AP3I9786'),
        objectPosition: 'center bottom',
        altKm: 'គូស្នេហ៍កាន់បេះដូងក្រហមម្នាក់មួយនៅមុខផ្កាស',
        captionKm: 'បេះដូងក្រហមពីរ ក្រោមម្លប់ផ្កាស',
      },
      {
        id: 'carousel-11',
        ...galleryPhoto('AP3I9822-2-1'),
        altKm: 'កូនកំលោះនិងកូនក្រមុំឱបគ្នាក្នុងរង្វង់ពន្លឺពណ៌មាស',
        captionKm: 'ឱបគ្នាក្នុងពន្លឺពណ៌មាស',
      },
      {
        id: 'carousel-12',
        ...galleryPhoto('AP3I9813'),
        altKm: 'កូនក្រមុំក្នុងរ៉ូបពណ៌សកៀកដៃកូនកំលោះក្នុងឈុតពណ៌ខ្មៅ',
        captionKm: 'កៀកដៃគ្នាដើរទៅមុខអស់មួយជីវិត',
      },
      {
        id: 'carousel-13',
        ...galleryPhoto('VEN78603'),
        objectPosition: '26% center',
        altKm: 'កូនកំលោះថើបថ្ងាសកូនក្រមុំកាន់បាច់ផ្កានៅមុខប្រាសាទអង្គរវត្ត',
        captionKm: 'ថើបថ្ងាសអូនថ្នមៗ នៅមុខប្រាសាទអង្គរវត្ត',
      },
      {
        id: 'carousel-14',
        ...galleryPhoto('VEN79067'),
        altKm: 'គូស្នេហ៍ក្នុងឈុតប្រពៃណីពណ៌ស ឈរសម្លឹងមុខគ្នាក្បែរជញ្ជាំងថ្ម',
        captionKm: 'សម្លឹងមុខគ្នា ញញឹមដោយមិនបាច់និយាយ',
      },
      {
        id: 'carousel-15',
        ...galleryPhoto('VEN79009'),
        objectPosition: 'center bottom',
        altKm: 'កូនក្រមុំកាន់កាបូបគុជពណ៌ស កៀកដៃកូនកំលោះនៅមុខចម្លាក់ថ្ម',
        captionKm: 'កៀកដៃគ្នាក្រោមម្លប់ប្រាសាទ',
      },
      {
        id: 'carousel-16',
        ...galleryPhoto('VEN78830'),
        objectPosition: '35% center',
        altKm: 'គូស្នេហ៍អង្គុយផ្អែកគ្នាលើថ្មក្បែរស្រះទឹកមុខប្រាសាទអង្គរវត្ត',
        captionKm: 'អូនផ្អែកស្មាបង មើលស្រមោលអង្គរក្នុងទឹក',
      },
      {
        id: 'carousel-17',
        ...galleryPhoto('VEN78381'),
        objectPosition: 'center bottom',
        altKm: 'កូនក្រមុំសម្លឹងកូនកំលោះពេលកាន់បាច់ផ្ការួមគ្នានៅមុខអង្គរវត្ត',
        captionKm: 'បាច់ផ្កាតែមួយក្នុងដៃយើងទាំងពីរ',
      },
      {
        id: 'carousel-18',
        ...galleryPhoto('VEN78397'),
        objectPosition: '46% center',
        altKm: 'កូនកំលោះចង្អុលទៅឆ្ងាយ កូនក្រមុំសម្លឹងតាមនៅមុខអង្គរវត្ត',
        captionKm: 'យើងទាំងពីរសម្លឹងទៅទិសតែមួយ',
      },
      {
        id: 'carousel-19',
        ...galleryPhoto('AP3I9811'),
        objectPosition: '55% center',
        altKm: 'កូនកំលោះឱបថើបថ្ពាល់កូនក្រមុំដែលមានស្បៃពណ៌សបក់រវិចៗ',
        captionKm: 'ស្នាមញញឹមអូនក្នុងរង្វង់ដៃបង',
      },
      {
        id: 'carousel-20',
        ...galleryPhoto('AP3I9812'),
        altKm: 'កូនកំលោះនិងកូនក្រមុំញញឹម ផ្គុំដៃជារាងបេះដូង',
        captionKm: 'ដៃពីរផ្គុំបានបេះដូងមួយ',
      },
      {
        id: 'carousel-21',
        ...galleryPhoto('AP3I9795'),
        objectPosition: '58% center',
        altKm: 'គូស្នេហ៍ពាក់វ៉ែនតាខ្មៅ កូនក្រមុំចង្អុលថ្ពាល់ឱ្យកូនកំលោះថើប',
        captionKm: 'ថើបថ្ពាល់អូនមួយមក!',
      },
      {
        id: 'carousel-22',
        ...galleryPhoto('AP3I9790'),
        objectPosition: '46% center',
        altKm: 'គូស្នេហ៍លាតដៃទៅសងខាង កាន់បេះដូងក្រហមម្នាក់មួយ',
        captionKm: 'លាតដៃឱ្យធំ បង្ហាញក្តីស្រឡាញ់យើង',
      },
      {
        id: 'carousel-23',
        ...galleryPhoto('AP3I9676'),
        objectPosition: 'center center',
        altKm: 'កូនកំលោះឱនថើបដៃកូនក្រមុំក្នុងឈុតពណ៌ស្វាយនៅលើជណ្តើរឈើ',
        captionKm: 'ថើបដៃអូន ហើយកាន់ដៃនេះរហូតទៅ',
      },
    ],
  },

  // 5. Wedding Schedule (2-Day Traditional Ceremonies & Banquet)
  schedule: [
    // Day 1: Friday, June 19, 2026
    {
      id: 'day1-krong-pali',
      dayKm: 'ថ្ងៃទី១៖ ថ្ងៃអង្គារ ទី១៩ ខែមករា ឆ្នាំ២០២៧',
      timeEn: '02:00 PM',
      timeKm: 'ម៉ោង ២:០០ រសៀល',
      titleKm: 'ពិធីក្រុងពាលី',
      titleEn: 'Krong Pali Ceremony',
      descriptionKm: '',
      icon: 'sparkles',
    },
    {
      id: 'day1-monk-blessing',
      dayKm: 'ថ្ងៃទី១៖ ថ្ងៃអង្គារ ទី១៩ ខែមករា ឆ្នាំ២០២៧',
      timeEn: '03:00 PM',
      timeKm: 'ម៉ោង ៣:០០ រសៀល',
      titleKm: 'ពិធីសូត្រមន្តចម្រើនព្រះបរិត្ត',
      titleEn: 'Monks’ Sacred Blessing',
      descriptionKm: '',
      icon: 'lotus',
    },
    // {
    //   id: 'day1-cheav-khan-sla',
    //   dayKm: 'ថ្ងៃទី១៖ ថ្ងៃអង្គារ ទី១៩ ខែមករា ឆ្នាំ២០២៧',
    //   timeEn: '05:00 PM',
    //   timeKm: 'ម៉ោង ៥:០០ ល្ងាច',
    //   titleKm: 'ពិធីជាវខាន់ស្លា',
    //   titleEn: 'Cheav Khan Sla Ceremony',
    //   descriptionKm: '',
    //   icon: 'heart',
    // },
    {
      id: 'day1-dinner',
      dayKm: 'ថ្ងៃទី១៖ ថ្ងៃអង្គារ ទី១៩ ខែមករា ឆ្នាំ២០២៧',
      timeEn: '06:00 PM',
      timeKm: 'ម៉ោង ៦:០០ ល្ងាច',
      titleKm: 'អញ្ជើញភ្ញៀវកិត្តិយសពិសាអាហារពេលល្ងាច',
      titleEn: 'Evening Dinner for Honored Guests',
      descriptionKm: '',
      icon: 'utensils',
    },
    // Day 2: Saturday, June 20, 2026
    {
      id: 'day2-gathering',
      dayKm: 'ថ្ងៃទី២៖ ថ្ងៃពុធ ទី២០ ខែមករា ឆ្នាំ២០២៧',
      timeEn: '06:30 AM',
      timeKm: 'ម៉ោង ៦:៣០ ព្រឹក',
      titleKm: 'ជួបជុំភ្ញៀវកិត្តិយសរៀបចំពិធីហែជំនូន',
      titleEn: 'Gathering of Honored Guests for Procession',
      descriptionKm: '',
      icon: 'camera',
    },
    {
      id: 'day2-procession',
      dayKm: 'ថ្ងៃទី២៖ ថ្ងៃពុធ ទី២០ ខែមករា ឆ្នាំ២០២៧',
      timeEn: '07:00 AM',
      timeKm: 'ម៉ោង ៧:០០ ព្រឹក',
      titleKm: 'ពិធីហែជំនូន (ហែកំណត់) ចូលរោងជ័យ',
      titleEn: 'Groom’s Royal Procession (Hae Chamnoun)',
      descriptionKm: '',
      icon: 'crown',
    },
    {
      id: 'day2-breakfast',
      dayKm: 'ថ្ងៃទី២៖ ថ្ងៃពុធ ទី២០ ខែមករា ឆ្នាំ២០២៧',
      timeEn: '07:30 AM',
      timeKm: 'ម៉ោង ៧:៣០ ព្រឹក',
      titleKm: 'អញ្ជើញភ្ញៀវកិត្តិយសពិសាអាហារពេលព្រឹក',
      titleEn: 'Morning Breakfast for Honored Guests',
      descriptionKm: '',
      icon: 'utensils',
    },
    {
      id: 'day2-fruit-offering',
      dayKm: 'ថ្ងៃទី២៖ ថ្ងៃពុធ ទី២០ ខែមករា ឆ្នាំ២០២៧',
      timeEn: '08:00 AM',
      timeKm: 'ម៉ោង ៨:០០ ព្រឹក',
      titleKm: 'ពិធីរាប់ផ្លែឈើសែនព្រេន',
      titleEn: 'Fruit Offering & Ancestor Blessing',
      descriptionKm: '',
      icon: 'lotus',
    },
    {
      id: 'day2-hair-cutting',
      dayKm: 'ថ្ងៃទី២៖ ថ្ងៃពុធ ទី២០ ខែមករា ឆ្នាំ២០២៧',
      timeEn: '09:00 AM',
      timeKm: 'ម៉ោង ៩:០០ ព្រឹក',
      titleKm: 'ពិធីកាត់សក់បង្កក់សិរីកូនប្រុសកូនស្រី',
      titleEn: 'Symbolic Hair Cleansing Ceremony',
      descriptionKm: '',
      icon: 'sparkles',
    },
    {
      id: 'day2-knot-tying',
      dayKm: 'ថ្ងៃទី២៖ ថ្ងៃពុធ ទី២០ ខែមករា ឆ្នាំ២០២៧',
      timeEn: '11:00 AM',
      timeKm: 'ម៉ោង ១១:០០ ព្រឹក',
      titleKm: 'ពិធីសំពះផ្ទឹម ពិធីបង្វិលពពិល ពិធីសែនចងដៃ',
      titleEn: 'Sompeas Ptem, Pithi Piphiti & Wrist-Tying',
      descriptionKm: '',
      icon: 'heart',
    },
    {
      id: 'day2-lunch',
      dayKm: 'ថ្ងៃទី២៖ ថ្ងៃពុធ ទី២០ ខែមករា ឆ្នាំ២០២៧',
      timeEn: '12:00 PM',
      timeKm: 'ម៉ោង ១២:០០ ថ្ងៃត្រង់',
      titleKm: 'អញ្ជើញភ្ញៀវកិត្តិយសពិសាអាហារថ្ងៃត្រង់',
      titleEn: 'Lunch for Honored Guests',
      descriptionKm: '',
      icon: 'utensils',
    },
    {
      id: 'day2-banquet',
      dayKm: 'ថ្ងៃទី២៖ ថ្ងៃពុធ ទី២០ ខែមករា ឆ្នាំ២០២៧',
      timeEn: '05:00 PM',
      timeKm: 'ម៉ោង ៥:០០ ល្ងាច',
      titleKm: 'អញ្ជើញភ្ញៀវកិត្តិយសពិសាភោជនាហារ',
      titleEn: 'Evening Wedding Banquet',
      descriptionKm: '',
      icon: 'utensils',
    },
  ],

  // 6. Wedding Venue & Google Maps
  venue: {
    nameKm: 'ភូមិស៊ីធរកើត ឃុំស៊ីធរ ស្រុកខ្សាច់កណ្ដាល ខេត្តកណ្តាល',
    nameEn: 'Sithor Koet Village, Sithor Commune, Khsach Kandal District, Kandal Province, Cambodia',
    // addressKm: 'មហាវិថីសុភមង្គល កោះពេជ្រ សង្កាត់ទន្លេបាសាក់ ខណ្ឌចំការមន រាជធានីភ្នំពេញ',
    // addressEn: 'Sopheak Mongkol Blvd, Diamond Island (Koh Pich), Chamkar Mon, Phnom Penh, Cambodia',
    coordinates: {
      lat: 11.662561,
      lng: 105.112228,
    },
    googleMapsDirectionsUrl:
      'https://www.google.com/maps/dir/?api=1&destination=11.662561,105.112228',
    googleMapsPlaceUrl:
      'https://maps.app.goo.gl/WuKQ2VttRtd2ajSk6',
    googleMapsEmbedUrl:
      'https://www.google.com/maps/embed?pb=!1m17!1m12!1m3!1d3907.8!2d105.112228!3d11.662561!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m2!1m1!2zMTHCsDM5JzQ1LjIiTiAxMDXCsDA2JzQ0LjAiRQ!5e0!3m2!1sen!2skh!4v1700000000000!5m2!1sen!2skh',
    parkingNoteKm: 'មានចំណតរថយន្តធំទូលាយ និងសេវាទទួលភ្ញៀវពិសេសជូនភ្ញៀវកិត្តិយស។',
    parkingNoteEn: 'Complimentary valet and private guest parking available at Gate 2.',
  },

  // 7. Dress Code Palette
  dressCode: {
    titleKm: 'សម្លៀកបំពាក់ និងពណ៌ណែនាំ',
    titleEn: 'Royal Attire & Suggested Palette',
    subtitleKm: 'សូមអញ្ជើញចូលរួមក្នុងឈុតសម្លៀកបំពាក់ប្រពៃណីខ្មែរ ឬឈុតរាត្រីស្រមោលស',
    subtitleEn: 'Traditional Khmer Silk Attire or Formal Evening Wear in our signature hues',
    swatches: [
      {
        nameKm: 'អូលីវចាស់',
        nameEn: 'Deep Olive Green',
        hex: '#344C15',
        gradient: 'linear-gradient(135deg, #4B6B20 0%, #344C15 55%, #22320D 100%)',
      },
      {
        nameKm: 'អូលីវខ្ចី',
        nameEn: 'Sage Olive Green',
        hex: '#889E6A',
        gradient: 'linear-gradient(135deg, #A3B887 0%, #889E6A 55%, #677A4D 100%)',
      },
    ],
  },

  // 8. Background Music Settings
  // mode: 'audio' uses localAudioSrc (reliable out-of-the-box) | 'youtube' uses YouTube IFrame API with youtubeVideoId
  music: {
    mode: 'audio',
    localAudioSrc: '/audio/OLICA - ភ្ជាប់និស្ស័យ - NISAI (ft. KZ) Long & Chan (Official Lyric Video).mp3',
    youtubeVideoId: '', // e.g., 'jfKfPfyJRdk' if switching mode to 'youtube'
    trackTitleKm: 'ភ្ជាប់និស្ស័យ — ភ្លេងមង្គលការ',
    trackTitleEn: 'Royal Khmer Harp Serenade',
    defaultVolume: 0.55,
  },

  // 9. RSVP Settings (ready for future backend API integration)
  rsvp: {
    maxGuestsPerInvite: 6,
    deadlineKm: 'សូមមេត្តាបញ្ជាក់ការចូលរួមមុនថ្ងៃទី ១០ ខែមករា ឆ្នាំ២០២៧',
    deadlineEn: 'Kindly respond before February 1, 2027',
    storageKey: 'royal_khmer_wedding_rsvp_v2',
    // Set apiEndpoint to your REST endpoint (e.g. 'https://api.example.com/rsvp') to enable live POST
    apiEndpoint: '',
    defaultWishes: [
      {
        id: 'wish-1',
        name: 'សម្បត្តិ និង រចនា',
        attendance: 'attending',
        guests: 2,
        message: 'សូមជូនពរគូស្វាមីភរិយាថ្មី មានសុភមង្គល ស្រឡាញ់គ្នាដល់ចាស់កោងខ្នង!',
        createdAt: '2026-12-01T10:30:00Z',
      },
      {
        id: 'wish-2',
        name: 'ប៊ុនណា វិរៈ',
        attendance: 'attending',
        guests: 1,
        message: 'សូមប្រសិទ្ធពរជ័យ សិរីសួស្តី ជ័យមង្គល ដល់ ឈាវវៃ និង កញ្ជនា ឲ្យមានសុភមង្គលជារៀងរហូត!',
        createdAt: '2026-12-01T15:12:00Z',
      },
    ],
  },

  // 10. Digital Wedding Gift (KHQR / ABA Bank)
  // Place your real KHQR image in public/images/aba-qr.jpg and update KHR/USD account numbers below.
  weddingGift: {
    titleKm: 'ចំណងដៃ',
    subtitleKm: 'ភ្ញៀវកិត្តិយសអាចផ្ញើចំណងដៃតាមរយៈ QR ខាងក្រោម',
    bankName: 'KHQR',
    accountName: 'PANN CHHEAV VEY & RA KANHNA',
    khrAccount: '017498190',
    usdAccount: '012384126',
    qrImage: '/images/aba-qr-only.png',
    downloadQrImage: '/images/aba-qr.jpg',
    monogram: 'C&K',
  },

  // 11. Social & Contact Links (Footer)
  socialLinks: [
    { label: 'ហ្វេសប៊ុក', href: 'https://facebook.com/chheavvey.pann', icon: 'facebook' },
    { label: 'អ៊ីនស្តាក្រាម', href: 'https://instagram.com', icon: 'instagram' },
    { label: 'តេឡេក្រាម', href: 'https://t.me/chheavvey_pann', icon: 'send' },
  ],
};
