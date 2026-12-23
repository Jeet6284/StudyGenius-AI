
const notes = document.getElementById("notes");
const task = document.getElementById("task");
const language = document.getElementById("languageOutput");
const button = document.getElementById("generate");
const result = document.getElementById("result");
const charCount = document.getElementById("charCount");

const pageTitle = document.getElementById("pageTitle");
const generatorTitle = document.getElementById("generatorTitle");

const uploadZone = document.getElementById("uploadZone");
const fileInput = document.getElementById("fileInput");
const browseFileBtn = document.getElementById("browseFileBtn");
const fileInfo = document.getElementById("fileInfo");
const fileName = document.getElementById("fileName");
const removeFileBtn = document.getElementById("removeFileBtn");

const API_URL = "http://127.0.0.1:8787/api/generate";

const toolNames = {
  summary: "Create AI Study Notes",
  questions: "Generate Questions & Answers",
  mcq: "Create MCQ Quiz",
  flashcards: "Create AI Flashcards",
  chat: "AI Study Chat"
};

// CHARACTER COUNTER
notes.addEventListener("input", () => {
  charCount.textContent = notes.value.length + " characters";
});

// FILE SIZE
function formatFileSize(bytes) {
  if (bytes < 1024) return bytes + " B";
  if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + " KB";
  return (bytes / (1024 * 1024)).toFixed(2) + " MB";
}

// FILE UPLOAD
async function handleFile(file) {
  if (!file) return;

  if (file.size > 5 * 1024 * 1024) {
    alert("Maximum file size is 5 MB.");
    fileInput.value = "";
    return;
  }

  fileName.textContent = `${file.name} (${formatFileSize(file.size)})`;
  fileInfo.hidden = false;

  const isTextFile =
    file.type.startsWith("text/") ||
    /\.(txt|md|csv|json)$/i.test(file.name);

  if (isTextFile) {
    try {
      notes.value = await file.text();
      charCount.textContent = notes.value.length + " characters";
      result.textContent = "File loaded successfully. Now generate your result.";
    } catch {
      result.textContent = "Could not read this file.";
    }
  } else {
    result.textContent = "Automatic upload parsing is not available for this file yet. Please paste its text into the notes box.";
  }
}

browseFileBtn.addEventListener("click", (event) => {
  event.stopPropagation();
  fileInput.click();
});

uploadZone.addEventListener("click", () => {
  fileInput.click();
});

fileInput.addEventListener("change", () => {
  handleFile(fileInput.files[0]);
});

uploadZone.addEventListener("dragover", (event) => {
  event.preventDefault();
  uploadZone.classList.add("drag-over");
});

uploadZone.addEventListener("dragleave", () => {
  uploadZone.classList.remove("drag-over");
});

uploadZone.addEventListener("drop", (event) => {
  event.preventDefault();
  uploadZone.classList.remove("drag-over");
  handleFile(event.dataTransfer.files[0]);
});

removeFileBtn.addEventListener("click", () => {
  fileInput.value = "";
  fileInfo.hidden = true;
  fileName.textContent = "No file selected";
});

// CHANGE TOOL
function selectTool(tool) {
  if (!toolNames[tool]) return;

  task.value = tool;
  generatorTitle.textContent = toolNames[tool];
  pageTitle.textContent = toolNames[tool];

  document.querySelectorAll(".nav-item").forEach(item => {
    item.classList.toggle("active", item.dataset.task === tool);
  });

  document.getElementById("generator").scrollIntoView({
    behavior: "smooth"
  });
}

// SIDEBAR
document.querySelectorAll("[data-task]").forEach(item => {
  item.addEventListener("click", () => {
    const selectedTool = item.dataset.task;

    if (selectedTool === "dashboard") {
      pageTitle.textContent = "Dashboard";

      document.querySelectorAll(".nav-item").forEach(nav => {
        nav.classList.toggle("active", nav.dataset.task === "dashboard");
      });

      window.scrollTo({ top: 0, behavior: "smooth" });
      return;
    }

    selectTool(selectedTool);
  });
});

// TASK SELECT
task.addEventListener("change", () => {
  generatorTitle.textContent = toolNames[task.value] || "AI Study Assistant";
  pageTitle.textContent = toolNames[task.value] || "AI Study Assistant";
});

// EXPLORE BUTTON
document.getElementById("exploreBtn").addEventListener("click", () => {
  document.getElementById("generator").scrollIntoView({
    behavior: "smooth"
  });
});

// GENERATE AI RESULT
button.addEventListener("click", async () => {
  const userNotes = notes.value.trim();
  const selectedTask = task.value;
  const selectedLanguage = language.value;

  if (!userNotes) {
    result.textContent = "Please enter your notes first.";
    notes.focus();
    return;
  }

  button.disabled = true;
  button.textContent = "✦ Generating...";
  result.textContent = "AI is generating your result...";

  try {
    const response = await fetch(API_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        task: selectedTask,
        language: selectedLanguage,
        notes: userNotes
      })
    });

    const data = await response.json();

    if (!response.ok || !data.success) {
      throw new Error(data.error || "AI service error");
    }

    result.textContent = data.result || "AI returned an empty result.";

  } catch (error) {
    console.error("AI ERROR:", error);

    result.textContent =
      "AI Error: " + error.message +
      "\n\nPlease check whether your backend is running at port 8787.";
  } finally {
    button.disabled = false;
    button.textContent = "✦ Generate with AI";
  }
});

// COPY RESULT
document.getElementById("copyBtn").addEventListener("click", async () => {
  const text = result.innerText.trim();

  if (!text || text === "AI is generating your result...") {
    alert("Please generate a result first.");
    return;
  }

  try {
    await navigator.clipboard.writeText(text);
    alert("Result copied successfully!");
  } catch {
    alert("Copy failed. Please select and copy the text manually.");
  }
});

