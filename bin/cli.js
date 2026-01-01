#!/usr/bin/env node

const { FireworksDisplay } = require('../lib/fireworks');
const { getZodiacInfo, getAllZodiacs } = require('../lib/zodiac');

function parseArgs(args) {
  const currentYear = new Date().getFullYear();
  const options = {
    text: `Happy New Year ${currentYear}!`,
    duration: 10000,
    intensity: 'medium',
    showText: true,
    textColor: 'rainbow',
    help: false,
    showZodiac: false,
    zodiacYear: new Date().getFullYear(),
    zodiacCulture: 'vietnamese',  // 'vietnamese' or 'chinese'
    listZodiac: false,
  };

  for (let i = 0; i < args.length; i++) {
    const arg = args[i];

    switch (arg) {
      case '-t':
      case '--text':
        options.text = args[++i] || options.text;
        break;

      case '-d':
      case '--duration':
        const dur = parseInt(args[++i], 10);
        options.duration = isNaN(dur) ? options.duration : dur * 1000;
        break;

      case '-i':
      case '--intensity':
        const intensity = args[++i];
        if (['low', 'medium', 'high', 'extreme'].includes(intensity)) {
          options.intensity = intensity;
        }
        break;

      case '-c':
      case '--color':
        options.textColor = args[++i] || options.textColor;
        break;

      case '--no-text':
        options.showText = false;
        break;

      case '-f':
      case '--forever':
        options.duration = 0;
        break;

      case '-h':
      case '--help':
        options.help = true;
        break;

      case '-z':
      case '--zodiac':
        options.showZodiac = true;
        break;

      case '-y':
      case '--year':
        const year = parseInt(args[++i], 10);
        if (!isNaN(year)) {
          options.zodiacYear = year;
          options.showZodiac = true;
        }
        break;

      case '--lunar':
        options.showZodiac = true;
        break;

      case '--vn':
      case '--vietnamese':
        options.zodiacCulture = 'vietnamese';
        options.showZodiac = true;
        break;

      case '--cn':
      case '--chinese':
        options.zodiacCulture = 'chinese';
        options.showZodiac = true;
        break;

      case '--list-zodiac':
        options.listZodiac = true;
        break;

      default:
        // If it's not a flag, treat it as the text message
        if (!arg.startsWith('-') && i === 0) {
          options.text = arg;
        }
        break;
    }
  }

  return options;
}

function showHelp() {
  const currentYear = new Date().getFullYear();
  console.log(`
🎆 Happy New Year Fireworks! 🎆

Usage: npx newyear-fireworks [options] [message]

Options:
  -t, --text <text>       Set the celebration message (default: "Happy New Year ${currentYear}!")
                          Use \\n for multiple lines
  -d, --duration <secs>   Duration in seconds (default: 10)
  -i, --intensity <level> Firework intensity: low, medium, high, extreme (default: medium)
  -c, --color <color>     Text color: rainbow, red, green, yellow, blue, magenta, cyan, white
  --no-text               Hide the text message
  -f, --forever           Run forever (until Ctrl+C)
  -h, --help              Show this help message

Lunar New Year / Zodiac:
  -z, --zodiac            Show zodiac animal for the current year
  -y, --year <year>       Specify year for zodiac animal (e.g., -y 2026)
  --vn, --vietnamese      Vietnamese zodiac (Cat instead of Rabbit) [default]
  --cn, --chinese         Chinese zodiac (Rabbit instead of Cat)
  --lunar                 Alias for --zodiac
  --list-zodiac           List all zodiac animals and their years

Examples:
  npx newyear-fireworks
  npx newyear-fireworks "Happy Birthday!"
  npx newyear-fireworks -t "Congratulations!" -i high -d 15
  npx newyear-fireworks -t "Line 1\\nLine 2" -c yellow
  npx newyear-fireworks --no-text -i extreme -f

  # Lunar New Year examples
  npx newyear-fireworks --zodiac                         # Vietnamese zodiac (default)
  npx newyear-fireworks --cn -y 2023                     # Chinese zodiac, Year of Rabbit
  npx newyear-fireworks --vn -y 2023                     # Vietnamese zodiac, Year of Cat
  npx newyear-fireworks -z -t "Chúc Mừng Năm Mới!"       # Custom message with zodiac

Controls:
  Ctrl+C                  Exit the animation

Available colors:
  rainbow (animated), red, green, yellow, blue, magenta, cyan, white
  brightRed, brightGreen, brightYellow, brightBlue, brightMagenta, brightCyan, brightWhite
`);
}

function showZodiacList(culture = 'vietnamese') {
  const title = culture === 'chinese'
    ? '🐉 Chinese Zodiac Animals 🐉'
    : '🐉 Vietnamese Zodiac Animals 🐉';
  console.log(`\n${title}\n`);

  const currentYear = new Date().getFullYear();
  const zodiacs = getAllZodiacs(culture);

  zodiacs.forEach((zodiac, index) => {
    // Find a recent year for this animal
    let exampleYear = 1900 + index;
    while (exampleYear < currentYear - 11) {
      exampleYear += 12;
    }
    const marker = exampleYear === currentYear ? ' <-- This Year!' : '';
    console.log(`  ${zodiac.animal.padEnd(8)} - ${zodiac.localName.padEnd(15)} (${exampleYear}, ${exampleYear + 12}, ${exampleYear + 24}...)${marker}`);
  });

  const note = culture === 'chinese'
    ? 'Note: Use --vn for Vietnamese zodiac (Cat instead of Rabbit)'
    : 'Note: Use --cn for Chinese zodiac (Rabbit instead of Cat)';
  console.log(`\n${note}`);
  console.log('Use -y <year> to display a specific zodiac animal.\n');
}

async function main() {
  const args = process.argv.slice(2);
  const options = parseArgs(args);

  if (options.help) {
    showHelp();
    process.exit(0);
  }

  if (options.listZodiac) {
    showZodiacList(options.zodiacCulture);
    process.exit(0);
  }

  console.log('\x1b[2J\x1b[H'); // Clear screen
  console.log('🎆 Starting fireworks display...');
  console.log(`   Message: "${options.text}"`);
  console.log(`   Duration: ${options.duration === 0 ? 'forever' : options.duration / 1000 + 's'}`);
  console.log(`   Intensity: ${options.intensity}`);

  if (options.showZodiac) {
    const zodiacInfo = getZodiacInfo(options.zodiacYear, options.zodiacCulture);
    const cultureLabel = options.zodiacCulture === 'chinese' ? 'Chinese' : 'Vietnamese';
    console.log(`   Zodiac: ${options.zodiacYear} - Year of the ${zodiacInfo.animal.charAt(0).toUpperCase() + zodiacInfo.animal.slice(1)} (${zodiacInfo.localName}) [${cultureLabel}]`);
  }

  console.log('\n   Press Ctrl+C to exit\n');

  await new Promise(resolve => setTimeout(resolve, 1500));

  const display = new FireworksDisplay({
    text: options.text,
    duration: options.duration,
    intensity: options.intensity,
    showText: options.showText,
    textColor: options.textColor,
    showZodiac: options.showZodiac,
    zodiacYear: options.zodiacYear,
    zodiacCulture: options.zodiacCulture,
  });

  await display.start();
}

main().catch(err => {
  console.error('Error:', err.message);
  process.exit(1);
});
