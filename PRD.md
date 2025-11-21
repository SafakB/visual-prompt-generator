# Product Requirements Document (PRD)
## Visual AI Prompt Generator

### 1. Introduction
The **Visual AI Prompt Generator** is a web-based tool designed to help users create detailed, structured, and stylistically consistent prompts for AI image generation models (like Midjourney, Stable Diffusion, DALL-E). It provides a user-friendly interface to select various artistic and compositional elements, ensuring that the resulting prompts are high-quality and precise.

### 2. Problem Statement
Crafting effective prompts for AI image generators can be challenging. Users often struggle with:
- Remembering specific terminology for art styles, lighting, and camera settings.
- Structuring the prompt for the best results.
- Experimenting with different combinations of elements without typing everything manually.
- Ensuring consistency across multiple generated images.

### 3. Goals & Objectives
- **Ease of Use**: Provide a simple, intuitive form-based interface.
- **Comprehensive Options**: Offer a wide range of curated options for style, lighting, camera, etc.
- **Flexibility**: Allow users to input custom text while also providing structured choices.
- **Real-time Generation**: Instantly generate the JSON/text output upon request.
- **Visual Appeal**: A modern, aesthetically pleasing interface that inspires creativity.

### 4. Target Audience
- Digital Artists
- AI Enthusiasts
- Designers
- Content Creators looking for specific visual assets.

### 5. Functional Requirements

#### 5.1. User Interface (Input)
The application shall provide a form divided into logical sections:

**1. Core Concept**
- **Concept Description**: A text area for the user to describe the main idea (Required).

**2. Composition**
- **Main Subject**: Text input for the primary subject (Required).
- **Background**: Text input with a datalist of predefined background options.
- **Extra Elements**: A multi-select interface (with search) for adding secondary elements.

**3. Style & Mood**
- **Art Style**: Text input with a datalist of predefined art styles.
- **Lighting**: Text input with a datalist of lighting types.
- **Mood**: Text input with a datalist of moods.
- **Color Palette**: A multi-select interface (with search) for selecting color themes.

**4. Camera Settings**
- **Camera Angle**: Text input with a datalist of angles.
- **Lens**: Text input with a datalist of lens types.

**5. Adaptation Rules**
- **Replaceable Elements**: Multi-select for elements that can be changed.
- **Fixed Elements**: Multi-select for elements that must remain constant.

**6. Prompt Template**
- **Template String**: A text area where users can define the structure of the output prompt using placeholders (e.g., `{art_style}`, `{main_subject}`).
- **Default Template**: "Create a {art_style} image of {main_subject}..."

#### 5.2. Data Management
- **Options Loading**: The application shall load configuration data (options for dropdowns and checkboxes) from an external `options.json` file.
- **Searchable Lists**: Multi-select areas must include a search bar to filter options.

#### 5.3. Output Generation
- **Generation Trigger**: A "Generate Prompt JSON" button.
- **JSON Output**: The tool shall generate a JSON object containing all selected/inputted values.
- **Interpolated Prompt**: The tool shall replace placeholders in the template string with the actual values from the form.
- **Display**: The output shall be displayed in a formatted code block.
- **Copy to Clipboard**: A button to copy the generated JSON/text to the clipboard.

### 6. Non-Functional Requirements
- **Performance**: The app should load quickly and interactions (like search) should be instantaneous.
- **Responsiveness**: The design must be responsive, working well on desktop and mobile devices.
- **Esthetics**: The UI should use a dark, "glassmorphism" theme with animated background elements to feel modern and premium.
- **Tech Stack**: Pure HTML, CSS, and Vanilla JavaScript (no heavy frameworks required).

### 7. Technical Architecture
- **Frontend**: HTML5, CSS3 (Variables, Flexbox, Grid), JavaScript (ES6+).
- **Data**: `options.json` stores the static data for the UI.
- **Deployment**: Static file hosting (e.g., GitHub Pages, Vercel, Netlify).

### 8. Future Scope (Potential Features)
- **Preset Saving**: Allow users to save and load their own presets.
- **Image Preview**: Integrate with an AI API to generate a low-res preview.
- **History**: Keep a local history of generated prompts.
- **Dark/Light Mode Toggle**: Although currently dark-mode only, a toggle could be added.
