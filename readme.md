# Research Assistant – Chrome Extension

An AI-powered Chrome extension that helps you understand webpage content by summarizing selected text and suggesting related topics using Google's Gemini API through a Spring Boot backend.

## Project Repositories

This project consists of two separate repositories:

| Repository                                                                     | Description                                           |
| ------------------------------------------------------------------------------ | ----------------------------------------------------- |
| [Research_Assistant](https://github.com/Pranav-401/Research_Assistant)         | Java Spring Boot backend with Gemini API integration  |
| [Assistant_Research_EXT](https://github.com/Pranav-401/Assistant_Research_EXT) | Chrome Extension built with HTML, CSS, and JavaScript |

## Features

- **Text Summarization:** Select text on a webpage and generate a concise summary.
- **Related Topics:** Get related topics and further reading suggestions based on selected content.
- **Chrome Side Panel:** Access the Research Assistant without leaving your current webpage.
- **Notes:** Write and save personal research notes locally.
- **Copy Results:** Copy generated responses to your clipboard.
- **Theme Support:** Switch between light and dark themes.
- **Persistent Storage:** Save notes and theme preferences using Chrome Storage.

## Technology Stack

| Technology                   | Purpose                      |
| ---------------------------- | ---------------------------- |
| HTML5                        | Extension structure          |
| CSS3                         | Styling and layout           |
| JavaScript                   | Extension functionality      |
| Chrome Extension Manifest V3 | Extension platform           |
| Chrome Side Panel API        | Side panel interface         |
| Chrome Scripting API         | Access selected webpage text |
| Chrome Storage API           | Save notes and preferences   |
| Fetch API                    | Communicate with backend     |

## Architecture

The extension communicates with a separate Spring Boot backend, which handles requests to Google's Gemini API.

```text
┌─────────────────────────────┐
│       Chrome Browser        │
│                             │
│  ┌───────────────────────┐  │
│  │  Research Assistant   │  │
│  │      Side Panel       │  │
│  └───────────┬───────────┘  │
│              │              │
│        Selected Text        │
└──────────────┼──────────────┘
               │
               ▼
┌─────────────────────────────┐
│     Spring Boot Backend     │
│                             │
│     POST /api/research/     │
│           process           │
└──────────────┬──────────────┘
               │
               ▼
┌─────────────────────────────┐
│       Google Gemini API     │
│                             │
│     Summarize / Suggest     │
└──────────────┬──────────────┘
               │
               ▼
        Generated Response
               │
               ▼
        Chrome Side Panel
```

## Backend Integration

The extension requires the separate Spring Boot backend to be running.

**API Endpoint**

```http
POST http://localhost:8080/api/research/process
```

**Request Body**

```json
{
  "content": "Selected webpage text",
  "operation": "summarize"
}
```

Supported operations:

| Operation   | Description                                 |
| ----------- | ------------------------------------------- |
| `summarize` | Generates a concise summary                 |
| `suggest`   | Suggests related topics and further reading |

The backend communicates with Google's Gemini API and returns the generated response to the extension.

## Installation

### 1. Clone the repository

```bash
git clone https://github.com/Pranav-401/Assistant_Research_EXT.git
```

### 2. Open Chrome Extensions

Navigate to:

```text
chrome://extensions
```

### 3. Enable Developer Mode

Enable **Developer mode** in the top-right corner.

### 4. Load the extension

1. Click **Load unpacked**.
2. Select the cloned extension project folder.
3. The Research Assistant extension should appear in your extensions list.

### 5. Start the backend

Clone the backend repository:

```bash
git clone https://github.com/Pranav-401/Research_Assistant.git
```

Follow its README instructions to configure the Gemini API key and start the Spring Boot application.

The backend should be available at `http://localhost:8080`.

### 6. Pin the Extension to Chrome

1. Open Google Chrome.
2. Click the **Extensions** icon (puzzle-piece icon) in the Chrome toolbar.
3. Find **Research Assistant** in the extensions list.
4. Click the **Pin** icon next to it.
5. The Research Assistant icon will now appear in your Chrome toolbar.

### 7. Open the Research Assistant

1. Click the pinned **Research Assistant** icon in the Chrome toolbar.
2. The Research Assistant side panel will open.
3. Select text from any supported webpage.
4. Choose **Summarize** or **Suggest related topics**.
5. Click the action button to generate your result.

**Note:** Make sure the Spring Boot backend is running before using the extension. Chrome-restricted pages may not support text selection through extension scripting.

## How to Use

1. Open a webpage in Chrome.
2. Select the text you want to research.
3. Open the Research Assistant side panel.
4. Choose an operation:
   - Summarize
   - Suggest related topics
5. Click the action button.
6. View the generated response.
7. Copy the result or save your research notes.

## Permissions

The extension uses Chrome permissions for its functionality:

| Permission       | Purpose                                                |
| ---------------- | ------------------------------------------------------ |
| `activeTab`      | Access the active tab when permitted                   |
| `scripting`      | Read selected webpage text                             |
| `sidePanel`      | Display the extension side panel                       |
| `storage`        | Save notes and preferences                             |
| `clipboardWrite` | Copy generated responses                               |
| Host permissions | Access webpages and communicate with the local backend |

The extension requires appropriate site access to read selected text. Chrome-restricted pages may not allow script injection.

## Project Structure

```text
Assistant_Research_EXT/
│
├── manifest.json
├── background.js
├── sidepanel.html
├── sidepanel.css
└── sidepanel.js
```

## Future Improvements

- Support additional research operations.
- Improve error handling and API response feedback.
- Add research history.
- Support exporting saved notes.
- Improve webpage content extraction.

## Author

**Pranav Maurya**

- GitHub: [Pranav-401](https://github.com/Pranav-401)
- Backend Repository: [Research_Assistant](https://github.com/Pranav-401/Research_Assistant)
- Extension Repository: [Assistant_Research_EXT](https://github.com/Pranav-401/Assistant_Research_EXT)

---

_Built as a personal project to explore Chrome Extension development, JavaScript, browser APIs, REST API integration, and AI-powered research workflows._
