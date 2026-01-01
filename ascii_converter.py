#!/usr/bin/env python3
"""
ASCII Art Converter for Zodiac Images
Converts paper-cut style zodiac images to clean ASCII art
"""

from PIL import Image, ImageFilter, ImageOps
import numpy as np
import os

# Map image filenames to zodiac animal names
IMAGE_MAPPING = {
    "rat.png": "rat",
    "water-buffalo.png": "ox",
    "tigger.png": "tiger",
    "rabbit.png": "rabbit",
    "dragon.png": "dragon",
    "snake.png": "snake",
    "horse.png": "horse",
    "goat.png": "goat",
    "monkey.png": "monkey",
    "rooster.png": "rooster",
    "dog.png": "dog",
    "pig.png": "pig",
    "cat.png": "cat",
}

# Images with light subject on dark background
LIGHT_ON_DARK = ["cat"]


def load_and_prepare_image(image_path):
    """Load image and prepare for processing"""
    img = Image.open(image_path)
    if img.mode == 'RGBA':
        background = Image.new('RGB', img.size, (255, 255, 255))
        background.paste(img, mask=img.split()[3])
        img = background
    elif img.mode != 'RGB':
        img = img.convert('RGB')
    return img


def auto_crop(image, threshold=250):
    """Auto-crop whitespace around the subject"""
    gray = image.convert('L')
    pixels = np.array(gray)
    mask = pixels < threshold

    rows = np.any(mask, axis=1)
    cols = np.any(mask, axis=0)

    if not rows.any() or not cols.any():
        return image

    row_min, row_max = np.where(rows)[0][[0, -1]]
    col_min, col_max = np.where(cols)[0][[0, -1]]

    padding = 5
    row_min = max(0, row_min - padding)
    row_max = min(image.height, row_max + padding)
    col_min = max(0, col_min - padding)
    col_max = min(image.width, col_max + padding)

    return image.crop((col_min, row_min, col_max, row_max))


def image_to_ascii(image, width=60, is_light_on_dark=False):
    """Convert image to ASCII art with paper-cut style preservation"""
    image = auto_crop(image)

    aspect_ratio = image.height / image.width
    height = int(width * aspect_ratio * 0.5)

    image = image.resize((width, height), Image.LANCZOS)
    gray = image.convert('L')
    gray = gray.filter(ImageFilter.GaussianBlur(radius=0.5))
    gray = ImageOps.autocontrast(gray, cutoff=3)

    pixels = np.array(gray, dtype=float)

    if is_light_on_dark:
        pixels = 255 - pixels

    # Edge detection
    edges_v = np.abs(np.diff(pixels, axis=0))
    edges_h = np.abs(np.diff(pixels, axis=1))
    edges_v = np.vstack([edges_v, np.zeros((1, pixels.shape[1]))])
    edges_h = np.hstack([edges_h, np.zeros((pixels.shape[0], 1))])
    edges = np.maximum(edges_v, edges_h)

    ascii_lines = []
    for i in range(pixels.shape[0]):
        line = ""
        for j in range(pixels.shape[1]):
            pixel = pixels[i, j]
            edge = edges[i, j]

            if pixel < 60:
                line += '#' if edge > 25 else '@'
            elif pixel < 100:
                line += '#' if edge > 20 else '%'
            elif pixel < 140:
                line += '*'
            elif pixel < 180:
                line += '+'
            elif pixel < 210:
                line += '-'
            elif pixel < 240:
                line += '.'
            else:
                line += ' '
        ascii_lines.append(line)

    return '\n'.join(ascii_lines)


def trim_whitespace(ascii_art):
    """Remove excess whitespace while preserving shape"""
    lines = ascii_art.split('\n')

    while lines and not lines[0].strip():
        lines.pop(0)
    while lines and not lines[-1].strip():
        lines.pop()

    if not lines:
        return ""

    min_pad = float('inf')
    for line in lines:
        if line.strip():
            min_pad = min(min_pad, len(line) - len(line.lstrip()))

    if min_pad == float('inf'):
        min_pad = 0

    return '\n'.join(line[min_pad:].rstrip() for line in lines)


def process_all_images(images_dir, output_dir, width=60):
    """Process all zodiac images and generate ASCII art"""
    os.makedirs(output_dir, exist_ok=True)

    results = {}

    for filename, animal in IMAGE_MAPPING.items():
        image_path = os.path.join(images_dir, filename)

        if not os.path.exists(image_path):
            print(f"  Skipping {animal}: {filename} not found")
            continue

        print(f"  Processing {animal}...")

        image = load_and_prepare_image(image_path)
        is_light_on_dark = animal in LIGHT_ON_DARK

        ascii_art = image_to_ascii(image, width=width, is_light_on_dark=is_light_on_dark)
        ascii_art = trim_whitespace(ascii_art)

        results[animal] = ascii_art

        output_file = os.path.join(output_dir, f"{animal}.txt")
        with open(output_file, 'w') as f:
            f.write(ascii_art)

    return results


def generate_js_module(results, output_file):
    """Generate JavaScript module with all ASCII art"""
    zodiac_order = ['rat', 'ox', 'tiger', 'rabbit', 'dragon', 'snake',
                    'horse', 'goat', 'monkey', 'rooster', 'dog', 'pig', 'cat']

    content = '''/**
 * Paper-cut style ASCII art for Chinese/Vietnamese zodiac animals
 * Generated from individual zodiac artwork images
 */

const ZODIAC_ASCII_ART = {
'''

    for animal in zodiac_order:
        if animal in results:
            escaped = results[animal].replace('\\', '\\\\').replace('`', '\\`').replace('${', '\\${')
            content += f"  {animal}: `\n{escaped}\n`,\n\n"

    content += '''};

module.exports = { ZODIAC_ASCII_ART };
'''

    with open(output_file, 'w') as f:
        f.write(content)
    print(f"Generated: {output_file}")


def main():
    script_dir = os.path.dirname(os.path.abspath(__file__))
    images_dir = os.path.join(script_dir, 'zodiac')
    output_dir = os.path.join(script_dir, 'ascii_output')

    print("=" * 50)
    print("Zodiac ASCII Art Converter")
    print("=" * 50)

    print("\nProcessing zodiac images...")
    results = process_all_images(images_dir, output_dir, width=60)

    if results:
        js_output = os.path.join(script_dir, 'lib', 'zodiac_ascii_art.js')
        generate_js_module(results, js_output)

    print("\n" + "=" * 50)
    print(f"Done! Generated ASCII art for {len(results)} animals")
    print(f"Output directory: {output_dir}")
    print("=" * 50)

    for animal in ['snake', 'dragon', 'cat']:
        if animal in results:
            print(f"\n--- {animal.upper()} ---")
            print(results[animal])


if __name__ == '__main__':
    main()
