document.addEventListener('DOMContentLoaded', () => {
    const form = document.getElementById('promptForm');
    const generateBtn = document.getElementById('generateBtn');
    const outputSection = document.getElementById('outputSection');
    const jsonOutput = document.getElementById('jsonOutput');
    const copyBtn = document.getElementById('copyBtn');
    const modalOverlay = document.getElementById('modalOverlay');
    const modalClose = document.getElementById('modalClose');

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

            // populateCheckboxes('color_palette_container', 'style.color_palette', data.styles.color_palette); // Removed

            // Initialize Hybrid Tag Input for Color Palette
            new TagInputManager(
                'color_palette_wrapper',
                'color_palette_input',
                'color_palette_tags',
                'color_palette_suggestions',
                'style.color_palette',
                data.styles.color_palette
            );
            // populateCheckboxes('extra_elements_container', 'composition.extra_elements', data.composition.extra_elements); // Removed
            // populateCheckboxes('replaceable_elements_container', 'adaptation_rules.replaceable_elements', data.adaptation_rules.replaceable_elements); // Removed
            // populateCheckboxes('fixed_elements_container', 'adaptation_rules.fixed_elements', data.adaptation_rules.fixed_elements); // Removed

            // Initialize Hybrid Tag Input for Replaceable Elements
            new TagInputManager(
                'replaceable_elements_wrapper',
                'replaceable_elements_input',
                'replaceable_elements_tags',
                'replaceable_elements_suggestions',
                'adaptation_rules.replaceable_elements',
                data.adaptation_rules.replaceable_elements
            );

            // Initialize Hybrid Tag Input for Fixed Elements
            new TagInputManager(
                'fixed_elements_wrapper',
                'fixed_elements_input',
                'fixed_elements_tags',
                'fixed_elements_suggestions',
                'adaptation_rules.fixed_elements',
                data.adaptation_rules.fixed_elements
            );

            // Initialize Hybrid Tag Input for Extra Elements
            new TagInputManager(
                'extra_elements_wrapper',
                'extra_elements_input',
                'extra_elements_tags',
                'extra_elements_suggestions',
                'composition.extra_elements',
                data.composition.extra_elements
            );

            // Initialize search functionality for other sections
            setupSearch();
        })
        .catch(error => console.error('Error loading options:', error));

    // ... (setupSearch function remains same)

    // Tag Input Manager Class
    class TagInputManager {
        constructor(wrapperId, inputId, tagsContainerId, suggestionsId, fieldName, options) {
            this.wrapper = document.getElementById(wrapperId);
            this.input = document.getElementById(inputId);
            this.tagsContainer = document.getElementById(tagsContainerId);
            this.suggestionsList = document.getElementById(suggestionsId);
            this.fieldName = fieldName;
            this.allOptions = [...new Set(options)].sort();
            this.selectedTags = new Set();

            this.init();
        }

        init() {
            // Input Event Listeners
            this.input.addEventListener('input', (e) => this.handleInput(e));
            this.input.addEventListener('keydown', (e) => this.handleKeydown(e));
            this.input.addEventListener('focus', () => this.showSuggestions(this.input.value));

            // Close suggestions when clicking outside
            document.addEventListener('click', (e) => {
                if (!this.wrapper.contains(e.target) && !this.suggestionsList.contains(e.target)) {
                    this.hideSuggestions();
                }
            });

            // Wrapper click focuses input
            this.wrapper.addEventListener('click', (e) => {
                if (e.target === this.wrapper || e.target === this.tagsContainer) {
                    this.input.focus();
                }
            });
        }

        handleInput(e) {
            const value = e.target.value;
            this.showSuggestions(value);
        }

        handleKeydown(e) {
            if (e.key === 'Enter') {
                e.preventDefault();
                const value = this.input.value.trim();
                if (value) {
                    this.addTag(value);
                    this.input.value = '';
                    this.hideSuggestions();
                }
            } else if (e.key === 'Backspace' && this.input.value === '' && this.selectedTags.size > 0) {
                // Remove last tag on backspace if input is empty
                const lastTag = Array.from(this.selectedTags).pop();
                this.removeTag(lastTag);
            }
        }

        showSuggestions(query) {
            const lowerQuery = query.toLowerCase();
            const filtered = this.allOptions.filter(opt =>
                opt.toLowerCase().includes(lowerQuery) && !this.selectedTags.has(opt)
            );

            this.suggestionsList.innerHTML = '';

            if (filtered.length === 0 && !query) {
                // Show all if no query and no filter matches (optional, maybe limit to top 20?)
                // For now let's show top 20 if empty query
                this.allOptions.slice(0, 20).filter(opt => !this.selectedTags.has(opt)).forEach(opt => {
                    this.createSuggestionElement(opt);
                });
            } else {
                filtered.forEach(opt => {
                    this.createSuggestionElement(opt);
                });
            }

            if (this.suggestionsList.children.length > 0) {
                this.suggestionsList.classList.remove('hidden');
            } else {
                this.suggestionsList.classList.add('hidden');
            }
        }

        createSuggestionElement(text) {
            const div = document.createElement('div');
            div.className = 'suggestion-item';
            div.textContent = text;
            div.addEventListener('click', () => {
                this.addTag(text);
                this.input.value = '';
                this.input.focus();
                this.hideSuggestions();
            });
            this.suggestionsList.appendChild(div);
        }

        hideSuggestions() {
            this.suggestionsList.classList.add('hidden');
        }

        addTag(text) {
            if (this.selectedTags.has(text)) return;

            this.selectedTags.add(text);
            this.renderTag(text);
            this.updateHiddenInputs();
        }

        removeTag(text) {
            if (this.selectedTags.delete(text)) {
                // Remove from DOM
                const tagElement = Array.from(this.tagsContainer.children).find(
                    child => child.dataset.value === text
                );
                if (tagElement) tagElement.remove();
                this.updateHiddenInputs();
            }
        }

        renderTag(text) {
            const tag = document.createElement('div');
            tag.className = 'tag-pill';
            tag.dataset.value = text;

            const span = document.createElement('span');
            span.textContent = text;

            const removeBtn = document.createElement('span');
            removeBtn.className = 'tag-remove';
            removeBtn.innerHTML = '&times;';
            removeBtn.addEventListener('click', (e) => {
                e.stopPropagation(); // Prevent wrapper click
                this.removeTag(text);
            });

            tag.appendChild(span);
            tag.appendChild(removeBtn);
            this.tagsContainer.appendChild(tag);
        }

        updateHiddenInputs() {
            // Remove existing hidden inputs for this field
            const existingInputs = this.wrapper.querySelectorAll(`input[name="${this.fieldName}"]`);
            existingInputs.forEach(input => input.remove());

            // Add new hidden inputs
            this.selectedTags.forEach(tagValue => {
                const input = document.createElement('input');
                input.type = 'hidden';
                input.name = this.fieldName;
                input.value = tagValue;
                this.wrapper.appendChild(input);
            });
        }
    }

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
        modalOverlay.classList.remove('hidden');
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
    modalClose.addEventListener('click', () => {
        modalOverlay.classList.add('hidden');
    });
    modalOverlay.addEventListener('click', (e) => {
        if (e.target === modalOverlay) {
            modalOverlay.classList.add('hidden');
        }
    });
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') {
            modalOverlay.classList.add('hidden');
        }
    });
});
