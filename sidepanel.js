const API_URL = "http://localhost:8080/api/research/process";

document.addEventListener("DOMContentLoaded", initialize);

async function initialize() {
  const summarizeBtn = document.getElementById("summarizeBtn");
  const saveNotesBtn = document.getElementById("saveNotesBtn");
  const copyBtn = document.getElementById("copyBtn");
  const themeToggle = document.getElementById("themeToggle");

  summarizeBtn.addEventListener("click", summarizeText);
  saveNotesBtn.addEventListener("click", saveNotes);
  copyBtn.addEventListener("click", copyResponse);
  themeToggle.addEventListener("click", toggleTheme);

  await loadNotes();
  await loadTheme();

  const operationSelect = document.getElementById("operation");

  operationSelect.addEventListener("change", () => {
    document.getElementById("summarizeBtnText").textContent =
      operationSelect.value === "summarize"
        ? "Summarize selection"
        : "Suggest related topics";
  });
}

// ------------------------------
// Theme
// ------------------------------

async function loadTheme() {
  try {
    const data = await chrome.storage.local.get(["theme"]);

    const savedTheme = data.theme;
    const systemPrefersDark = window.matchMedia(
      "(prefers-color-scheme: dark)",
    ).matches;

    const theme = savedTheme || (systemPrefersDark ? "dark" : "light");

    applyTheme(theme);
  } catch (error) {
    console.error("Could not load theme:", error);
    applyTheme("light");
  }
}

function applyTheme(theme) {
  document.documentElement.dataset.theme = theme;

  const themeToggle = document.getElementById("themeToggle");

  if (themeToggle) {
    themeToggle.textContent = theme === "dark" ? "Light mode" : "Dark mode";

    themeToggle.setAttribute(
      "aria-label",
      theme === "dark" ? "Switch to light mode" : "Switch to dark mode",
    );
  }
}

async function toggleTheme() {
  const currentTheme = document.documentElement.dataset.theme;
  const nextTheme = currentTheme === "dark" ? "light" : "dark";

  applyTheme(nextTheme);

  try {
    await chrome.storage.local.set({ theme: nextTheme });
  } catch (error) {
    console.error("Could not save theme:", error);
    showStatus("Could not save theme preference.", "error");
  }
}

// ------------------------------
// Summarize selected webpage text
// ------------------------------

async function summarizeText() {
  const summarizeBtn = document.getElementById("summarizeBtn");
  const summarizeBtnText = document.getElementById("summarizeBtnText");
  const operation = document.getElementById("operation").value;

  try {
    hideStatus();
    setLoading(true);

    summarizeBtn.disabled = true;

    summarizeBtnText.textContent =
      operation === "summarize" ? "Summarizing..." : "Finding suggestions...";

    setLoadingMessage(
      operation === "summarize"
        ? "Generating summary..."
        : "Finding related topics...",
    );

    const tabs = await chrome.tabs.query({
      active: true,
      currentWindow: true,
    });

    const activeTab = tabs[0];

    if (!activeTab || !activeTab.id) {
      throw new Error("Could not find the active tab.");
    }

    let injectionResults;

    try {
      injectionResults = await chrome.scripting.executeScript({
        target: { tabId: activeTab.id },
        func: () => window.getSelection()?.toString().trim() || "",
      });
    } catch (error) {
      throw new Error(
        "Cannot access this webpage. Check the extension's site access permissions or try another website.",
      );
    }

    const selectedText = injectionResults?.[0]?.result;

    if (!selectedText) {
      throw new Error(
        "No text selected. Select some text on the webpage first.",
      );
    }

    setLoadingMessage(
      operation === "summarize"
        ? "Generating summary..."
        : "Generating related topics and reading suggestions...",
    );

    const response = await fetch(API_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        content: selectedText,
        operation: operation,
      }),
      signal: AbortSignal.timeout(90000),
    });

    if (!response.ok) {
      const errorBody = await response.text();
      throw new Error(errorBody || `API request failed (${response.status}).`);
    }

    const responseText = await response.text();
    const result = extractResponseText(responseText);

    if (!result) {
      throw new Error("The API returned an empty response.");
    }

    showResult(result);

    showStatus(
      operation === "summarize"
        ? "Summary generated successfully."
        : "Related topics generated successfully.",
      "success",
    );
  } catch (error) {
    console.error("Research operation error:", error);

    let message = error.message || "Something went wrong.";

    if (error.name === "TimeoutError") {
      message = "The request took too long. Please try again.";
    } else if (error.name === "TypeError") {
      message =
        "Could not connect to the backend. Make sure Spring Boot is running.";
    }

    showStatus(message, "error");
  } finally {
    setLoading(false);
    summarizeBtn.disabled = false;
    summarizeBtnText.textContent = "Run operation";
  }
}

// Supports a plain-text API response or common JSON response fields.
function extractResponseText(responseText) {
  if (!responseText) {
    return "";
  }

  try {
    const data = JSON.parse(responseText);

    if (typeof data === "string") {
      return data.trim();
    }

    if (typeof data === "object" && data !== null) {
      const value = data.summary ?? data.result ?? data.content ?? data.text;

      if (typeof value === "string") {
        return value.trim();
      }
    }
  } catch {
    // The backend may return plain text rather than JSON.
  }

  return responseText.trim();
}

function showResult(result) {
  const results = document.getElementById("results");
  const copyBtn = document.getElementById("copyBtn");

  results.textContent = result;
  copyBtn.disabled = false;
}

function setLoading(isLoading) {
  const loading = document.getElementById("loading");

  loading.classList.toggle("hidden", !isLoading);
}

function setLoadingMessage(message) {
  document.getElementById("loadingMessage").textContent = message;
}

// ------------------------------
// Copy summary
// ------------------------------

async function copyResponse() {
  const results = document.getElementById("results");
  const summary = results.textContent.trim();

  if (!summary || results.querySelector(".placeholder")) {
    showStatus("There is no summary to copy.", "error");
    return;
  }

  try {
    await navigator.clipboard.writeText(summary);
    showStatus("Summary copied to clipboard.", "success");
  } catch (error) {
    console.error("Copy error:", error);
    showStatus("Could not copy the summary.", "error");
  }
}

// ------------------------------
// Save and load notes
// ------------------------------

async function saveNotes() {
  const notes = document.getElementById("notes").value;
  const notesStatus = document.getElementById("notesStatus");

  try {
    await chrome.storage.local.set({
      researchNotes: notes,
    });

    notesStatus.textContent = "Notes saved successfully.";
    notesStatus.className = "notes-status success";
  } catch (error) {
    console.error("Save notes error:", error);

    notesStatus.textContent = "Could not save notes.";
    notesStatus.className = "notes-status error";
  }
}

async function loadNotes() {
  try {
    const data = await chrome.storage.local.get(["researchNotes"]);

    document.getElementById("notes").value = data.researchNotes || "";
  } catch (error) {
    console.error("Load notes error:", error);
  }
}

// ------------------------------
// Status messages
// ------------------------------

function showStatus(message, type) {
  const statusMessage = document.getElementById("statusMessage");

  statusMessage.textContent = message;
  statusMessage.className = `status-message ${type}`;
}

function hideStatus() {
  const statusMessage = document.getElementById("statusMessage");

  statusMessage.textContent = "";
  statusMessage.className = "status-message hidden";
}
