# Claude Code Context

This is a terminal fireworks animation CLI tool for New Year celebrations.

## Project Structure

```
newyear-fireworks/
├── bin/cli.js          # CLI entry point, argument parsing
├── lib/
│   ├── fireworks.js    # Main fireworks animation engine
│   ├── zodiac.js       # Zodiac animal logic (Vietnamese/Chinese)
│   └── zodiac_ascii_art.js  # ASCII art for zodiac animals
├── index.js            # Package exports
├── package.json
└── README.md
```

## Key Features

- Terminal fireworks animation with colorful particles
- Customizable text messages (supports multi-line with `\n`)
- Rainbow and solid color text options
- Multiple explosion patterns (circular, star burst, spiral, fountain, willow, etc.)
- Lunar New Year zodiac animals (Vietnamese and Chinese)
- Adjustable intensity and duration

## Commands

```bash
# Run locally
node bin/cli.js

# With options
node bin/cli.js -t "Message" -d 10 -i high

# Show help
node bin/cli.js --help
```

## Code Conventions

- Uses ANSI escape codes for terminal colors
- Buffer-based rendering for smooth animation
- 50ms frame rate (20 FPS)
- Supports both Vietnamese and Chinese zodiac systems
