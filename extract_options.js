const fs = require('fs');
const path = require('path');

const examplesPath = path.join(__dirname, 'EXAMPLES.md');
const outputPath = path.join(__dirname, 'options.json');

try {
  const content = fs.readFileSync(examplesPath, 'utf8');
  
  // Regex to find JSON blocks in markdown
  const jsonBlockRegex = /```json\s*([\s\S]*?)\s*```/g;
  let match;
  const examples = [];

  while ((match = jsonBlockRegex.exec(content)) !== null) {
    try {
      const jsonStr = match[1];
      const json = JSON.parse(jsonStr);
      examples.push(json);
    } catch (e) {
      console.warn('Failed to parse a JSON block:', e.message);
    }
  }

  console.log(`Found ${examples.length} valid JSON examples.`);

  // Helper to add unique items to a set
  const addUnique = (set, item) => {
    if (item && typeof item === 'string') {
      set.add(item.trim());
    } else if (Array.isArray(item)) {
      item.forEach(i => addUnique(set, i));
    }
  };

  const options = {
    styles: {
      art_style: new Set(),
      lighting: new Set(),
      color_palette: new Set()
    },
    moods: new Set(),
    camera_settings: {
      angle: new Set(),
      lens: new Set()
    },
    composition: {
      background: new Set(),
      extra_elements: new Set()
    },
    adaptation_rules: {
      replaceable_elements: new Set(),
      fixed_elements: new Set()
    }
  };

  examples.forEach(ex => {
    if (ex.style) {
      addUnique(options.styles.art_style, ex.style.art_style);
      addUnique(options.styles.lighting, ex.style.lighting);
      addUnique(options.styles.color_palette, ex.style.color_palette);
    }
    
    addUnique(options.moods, ex.mood);

    if (ex.camera_settings) {
      addUnique(options.camera_settings.angle, ex.camera_settings.angle);
      addUnique(options.camera_settings.lens, ex.camera_settings.lens);
    }

    if (ex.composition) {
      addUnique(options.composition.background, ex.composition.background);
      addUnique(options.composition.extra_elements, ex.composition.extra_elements);
    }

    if (ex.adaptation_rules) {
      addUnique(options.adaptation_rules.replaceable_elements, ex.adaptation_rules.replaceable_elements);
      addUnique(options.adaptation_rules.fixed_elements, ex.adaptation_rules.fixed_elements);
    }
  });

  // Convert Sets to Arrays for JSON output
  const finalOutput = {
    styles: {
      art_style: [...options.styles.art_style].sort(),
      lighting: [...options.styles.lighting].sort(),
      color_palette: [...options.styles.color_palette].sort()
    },
    moods: [...options.moods].sort(),
    camera_settings: {
      angle: [...options.camera_settings.angle].sort(),
      lens: [...options.camera_settings.lens].sort()
    },
    composition: {
      background: [...options.composition.background].sort(),
      extra_elements: [...options.composition.extra_elements].sort()
    },
    adaptation_rules: {
      replaceable_elements: [...options.adaptation_rules.replaceable_elements].sort(),
      fixed_elements: [...options.adaptation_rules.fixed_elements].sort()
    }
  };

  fs.writeFileSync(outputPath, JSON.stringify(finalOutput, null, 2));
  console.log(`Successfully wrote extracted options to ${outputPath}`);

} catch (err) {
  console.error('Error processing file:', err);
}
