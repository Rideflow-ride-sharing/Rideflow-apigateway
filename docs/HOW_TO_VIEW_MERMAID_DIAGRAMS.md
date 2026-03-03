# How to View Mermaid Diagrams

## Option 1: VS Code Extension (Recommended)

### Install Mermaid Preview Extension

1. **Open VS Code**
2. **Go to Extensions** (Ctrl+Shift+X)
3. **Search for**: `Mermaid Preview` or `Markdown Preview Mermaid Support`
4. **Install one of these extensions**:
   - **"Markdown Preview Mermaid Support"** by Matt Bierner
   - **"Mermaid Preview"** by vstirbu
   - **"Mermaid Markdown Syntax Highlighting"** by bpruitt-goddard

### View the Diagram

1. Open `RIDE_FLOW_DIAGRAM.md` in VS Code
2. Press **Ctrl+Shift+V** (or right-click → "Open Preview")
3. The Mermaid diagrams will render automatically in the preview pane

---

## Option 2: Online Mermaid Editor (Easiest)

### Mermaid Live Editor

1. **Go to**: https://mermaid.live/
2. **Copy the Mermaid code** from the diagram blocks in `RIDE_FLOW_DIAGRAM.md`
3. **Paste it** into the editor
4. The diagram will render automatically

### Example - Copy this code:

```mermaid
sequenceDiagram
    participant Rider as Rider App
    participant API as API Gateway
    participant Trip as Trip Service
    participant Driver as Driver Service
    participant Payment as Payment Service

    Rider->>API: POST /trips/create
    API->>Trip: CREATE_TRIP command
    Trip->>Driver: Assign trip
    Driver-->>Trip: Trip assigned
    Trip-->>API: Trip created
    API-->>Rider: Success
```

---

## Option 3: GitHub/GitLab (If you push to a repository)

1. **Push your code** to GitHub or GitLab
2. **Open the markdown file** in the repository
3. GitHub and GitLab **automatically render Mermaid diagrams** in markdown files
4. The diagrams will display directly in the browser

---

## Option 4: Other Tools

### Obsidian
- If you use Obsidian for note-taking, it has built-in Mermaid support
- Just open the markdown file in Obsidian

### Typora
- Markdown editor with Mermaid support
- Download from: https://typora.io/

### Mermaid CLI
- Install: `npm install -g @mermaid-js/mermaid-cli`
- Convert to image: `mmdc -i RIDE_FLOW_DIAGRAM.md -o diagram.png`

---

## Quick Test

To quickly test if Mermaid is working, copy this simple diagram to https://mermaid.live/:

```mermaid
graph TD
    A[Start] --> B[Process]
    B --> C[End]
```

---

## Recommended: VS Code Extension

For the best experience while coding, I recommend installing the **"Markdown Preview Mermaid Support"** extension in VS Code. This way, you can:
- View diagrams directly in VS Code
- Edit and see changes in real-time
- Keep everything in your development environment

### Steps:
1. Open VS Code
2. Extensions (Ctrl+Shift+X)
3. Search: `Markdown Preview Mermaid Support`
4. Install
5. Open `RIDE_FLOW_DIAGRAM.md`
6. Press Ctrl+Shift+V to preview

---

## Troubleshooting

### Diagrams not rendering?
- Make sure the code block is marked as `mermaid` (not just `code`)
- Check that the Mermaid syntax is correct
- Try copying to https://mermaid.live/ to validate

### VS Code preview not working?
- Make sure you have a Mermaid extension installed
- Try reloading VS Code (Ctrl+Shift+P → "Reload Window")
- Check if the markdown preview is in the correct mode


