document.addEventListener('DOMContentLoaded', () => {
    const form = document.getElementById('promptForm');
    const generateBtn = document.getElementById('generateBtn');
    const outputSection = document.getElementById('outputSection');
    const jsonOutput = document.getElementById('jsonOutput');
    const copyBtn = document.getElementById('copyBtn');

    // Load options
    fetch('options.json')
        .then(response => response.json())
        .then(data => {
            populateDatalist('background_options', data.composition.background);
            populateDatalist('art_style_options', data.styles.art_style);
            populateDatalist('lighting_options', data.styles.lighting);
            populateDatalist('mood_options', data.moods);
            populateDatalist('angle_options', data.camera_settings.angle);
            populateDatalist('lens_options', data.camera_settings.lens);

            populateCheckboxes('color_palette_container', 'style.color_palette', data.styles.color_palette);
            populateCheckboxes('extra_elements_container', 'composition.extra_elements', data.composition.extra_elements);
            populateCheckboxes('replaceable_elements_container', 'adaptation_rules.replaceable_elements', data.adaptation_rules.replaceable_elements);
            populateCheckboxes('fixed_elements_container', 'adaptation_rules.fixed_elements', data.adaptation_rules.fixed_elements);

            // Initialize search functionality
            setupSearch();
        })
        .catch(error => console.error('Error loading options:', error));

    function setupSearch() {
        const searchInputs = document.querySelectorAll('.search-input');

        searchInputs.forEach(input => {
            input.addEventListener('input', (e) => {
                const searchTerm = e.target.value.toLowerCase();
                const targetId = e.target.dataset.target;
                const container = document.getElementById(targetId);

                if (!container) return;

                const items = container.querySelectorAll('div'); // Each checkbox is wrapped in a div

                items.forEach(item => {
                    const label = item.querySelector('label');
                    if (label) {
                        const text = label.textContent.toLowerCase();
                        if (text.includes(searchTerm)) {
                            item.style.display = '';
                        } else {
                            item.style.display = 'none';
                        }
                    }
                });
            });
        });
    }

    function populateDatalist(id, options) {
        const datalist = document.getElementById(id);
        if (!datalist) return;

        // Sort and filter unique options
        const uniqueOptions = [...new Set(options)].sort();

        uniqueOptions.forEach(option => {
            const opt = document.createElement('option');
            opt.value = option;
            datalist.appendChild(opt);
        });
    }

    function populateCheckboxes(containerId, name, options) {
        const container = document.getElementById(containerId);
        if (!container) return;

        const uniqueOptions = [...new Set(options)].sort();

        uniqueOptions.forEach((option, index) => {
            const id = `${name.replace(/\./g, '_')}_${index}`;

            const wrapper = document.createElement('div');

            const checkbox = document.createElement('input');
            checkbox.type = 'checkbox';
            checkbox.id = id;
            checkbox.name = name;
            checkbox.value = option;
            checkbox.className = 'tag-checkbox';

            const label = document.createElement('label');
            label.htmlFor = id;
            label.className = 'tag-label';
            label.textContent = option;

            wrapper.appendChild(checkbox);
            wrapper.appendChild(label);
            container.appendChild(wrapper);
        });
    }

    generateBtn.addEventListener('click', () => {
        const formData = new FormData(form);
        const result = {
            concept: formData.get('concept'),
            style: {
                art_style: formData.get('style.art_style'),
                color_palette: formData.getAll('style.color_palette'),
                lighting: formData.get('style.lighting')
            },
            composition: {
                main_subject: formData.get('composition.main_subject'),
                background: formData.get('composition.background'),
                extra_elements: formData.getAll('composition.extra_elements')
            },
            mood: formData.get('mood'),
            camera_settings: {
                angle: formData.get('camera_settings.angle'),
                lens: formData.get('camera_settings.lens')
            },
            adaptation_rules: {
                replaceable_elements: formData.getAll('adaptation_rules.replaceable_elements'),
                fixed_elements: formData.getAll('adaptation_rules.fixed_elements')
            },
            prompt_template: formData.get('prompt_template')
        };

        // Interpolate Template
        let finalPrompt = result.prompt_template || "";

        // Helper to replace placeholders
        const replacePlaceholder = (key, value) => {
            const regex = new RegExp(`{${key}}`, 'g');
            if (Array.isArray(value)) {
                finalPrompt = finalPrompt.replace(regex, value.join(', '));
            } else {
                finalPrompt = finalPrompt.replace(regex, value || '');
            }
        };

        replacePlaceholder('concept', result.concept);
        replacePlaceholder('main_subject', result.composition.main_subject);
        replacePlaceholder('background', result.composition.background);
        replacePlaceholder('art_style', result.style.art_style);
        replacePlaceholder('lighting', result.style.lighting);
        replacePlaceholder('mood', result.mood);
        replacePlaceholder('angle', result.camera_settings.angle);
        replacePlaceholder('lens', result.camera_settings.lens);
        replacePlaceholder('color_palette', result.style.color_palette);
        replacePlaceholder('extra_elements', result.composition.extra_elements);

        // Add the interpolated prompt to the JSON result (optional, but useful)
        // result.generated_prompt = finalPrompt; 

        // Display JSON
        jsonOutput.textContent = JSON.stringify(result, null, 2);
        outputSection.classList.remove('hidden');
        outputSection.scrollIntoView({ behavior: 'smooth' });
    });

    copyBtn.addEventListener('click', () => {
        const text = jsonOutput.textContent;
        navigator.clipboard.writeText(text).then(() => {
            const originalText = copyBtn.textContent;
            copyBtn.textContent = 'Copied!';
            setTimeout(() => {
                copyBtn.textContent = originalText;
            }, 2000);
        });
    });
});
