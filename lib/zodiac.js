/**
 * Chinese/Vietnamese Zodiac Animals
 * 12-year cycle with paper-cut style ASCII art
 */

const { ZODIAC_ASCII_ART } = require('./zodiac_ascii_art');

const ZODIAC_ANIMALS = [
  'rat',      // 0
  'ox',       // 1
  'tiger',    // 2
  'rabbit',   // 3 (cat in Vietnamese zodiac)
  'dragon',   // 4
  'snake',    // 5
  'horse',    // 6
  'goat',     // 7
  'monkey',   // 8
  'rooster',  // 9
  'dog',      // 10
  'pig'       // 11
];

const ZODIAC_NAMES = {
  vietnamese: {
    rat: 'Tý (Chuột)',
    ox: 'Sửu (Trâu)',
    tiger: 'Dần (Hổ)',
    cat: 'Mão (Mèo)',
    dragon: 'Thìn (Rồng)',
    snake: 'Tỵ (Rắn)',
    horse: 'Ngọ (Ngựa)',
    goat: 'Mùi (Dê)',
    monkey: 'Thân (Khỉ)',
    rooster: 'Dậu (Gà)',
    dog: 'Tuất (Chó)',
    pig: 'Hợi (Lợn)'
  },
  chinese: {
    rat: '鼠 (Rat)',
    ox: '牛 (Ox)',
    tiger: '虎 (Tiger)',
    rabbit: '兔 (Rabbit)',
    dragon: '龙 (Dragon)',
    snake: '蛇 (Snake)',
    horse: '马 (Horse)',
    goat: '羊 (Goat)',
    monkey: '猴 (Monkey)',
    rooster: '鸡 (Rooster)',
    dog: '狗 (Dog)',
    pig: '猪 (Pig)'
  }
};

// Use the new paper-cut style ASCII art
const ZODIAC_ART = ZODIAC_ASCII_ART;

/**
 * Get zodiac animal for a given year and culture
 * Base year 1900 was Year of the Rat
 * @param {number} year - The year
 * @param {string} culture - 'vietnamese' or 'chinese' (default: 'vietnamese')
 */
function getZodiacAnimal(year, culture = 'vietnamese') {
  const baseYear = 1900; // Year of Rat
  const index = ((year - baseYear) % 12 + 12) % 12;
  let animal = ZODIAC_ANIMALS[index];

  // Vietnamese differences:
  // - Uses Cat (Mèo) instead of Rabbit
  if (culture === 'vietnamese') {
    if (animal === 'rabbit') {
      animal = 'cat';
    }
  }

  return animal;
}

/**
 * Get zodiac info for a given year and culture
 * @param {number} year - The year
 * @param {string} culture - 'vietnamese' or 'chinese' (default: 'vietnamese')
 */
function getZodiacInfo(year, culture = 'vietnamese') {
  const animal = getZodiacAnimal(year, culture);
  const names = ZODIAC_NAMES[culture] || ZODIAC_NAMES.vietnamese;

  return {
    year,
    animal,
    culture,
    localName: names[animal] || animal,
    art: ZODIAC_ART[animal]
  };
}

/**
 * Get all zodiac animals for a given culture
 * @param {string} culture - 'vietnamese' or 'chinese' (default: 'vietnamese')
 */
function getAllZodiacs(culture = 'vietnamese') {
  const animals = culture === 'vietnamese'
    ? ZODIAC_ANIMALS.map(a => a === 'rabbit' ? 'cat' : a)
    : ZODIAC_ANIMALS;

  const names = ZODIAC_NAMES[culture] || ZODIAC_NAMES.vietnamese;

  return animals.map((animal, index) => ({
    animal,
    localName: names[animal] || animal,
    art: ZODIAC_ART[animal]
  }));
}

module.exports = {
  ZODIAC_ANIMALS,
  ZODIAC_NAMES,
  ZODIAC_ART,
  getZodiacAnimal,
  getZodiacInfo,
  getAllZodiacs
};
