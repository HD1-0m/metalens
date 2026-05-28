# MetaLens 📸🔍

A precision image metadata extractor that parses and visualizes comprehensive EXIF, IPTC, XMP, GPS, and technical camera data with modular clarity.

---

## 💡 Quick Answers

### 1. Does this app work without AI?
**Yes, completely.**  
MetaLens does **not** rely on artificial intelligence, machine learning, or LLM API calls (like Gemini or OpenAI) to extract or structure your metadata. It uses a robust, deterministic local binary protocol-based parser to retrieve the exact structured bytes embedded within your images.

### 2. What language is ExifTool written in?
**Perl.**  
The backend uses Phil Harvey's industry-standard **ExifTool**, which is written entirely in **Perl**. It is wrapped seamlessly in our Node.js environment via the `exiftool-vendored` package, which bundles compilation-free, platform-specific ExifTool Perl scripts and binaries for maximum performance and compatibility.

---

## 🛠️ Tech Stack & Architecture

MetaLens is structured as a **Full-Stack Mono-Repo** (Express + Vite + React):

```
       [ CLIENT ]                           [ SERVER ]
┌─────────────────────────┐           ┌────────────────────────────┐
│ React 19 + Tailwind v4  │           │   Node.js + Express.js     │
│  (Custom DropZone &     │ ──POST──> │  (Multer File Ingestion)   │
│   Metadata Grid UI)     │  /api     │             │              │
└─────────────────────────┘  metadata └─────────────┼──────────────┘
            ▲                                       │ execute
            │                                       ▼
    Render JSON Response ◄───────────────── [ ExifTool (Perl) ]
                                             Reads embedded tags
```

- **Frontend**: 
  - **React 19** with fully functional, modern hook-based components.
  - **Tailwind CSS v4** for high-density, technical, responsive layout spacing.
  - **Motion (framer-motion)** for smooth staggered lists and entrance micro-animations.
  - **Lucide React** for technical metadata category iconography.
- **Backend**:
  - **Node.js & Express.js** server proxying the upload streams.
  - **Multer** for safe server memory upload orchestration and immediate file clearance.
  - **ExifTool (Vendored)** for deep extraction of hundreds of metadata tags.

---

## ⚙️ Features

-  **Technical Dashboard**: Segmented viewer cards grouping info into *Camera Settings*, *Lens Info*, *Location (GPS)*, *File System*, and *General Information*.
-  **Acronym Guarding**: Intelligently parses and formats camera shorthand codes (e.g. `ISO`, `IPTC`, `XMP`, `EXIF`, `HDR`) into human-readable presentation layout terms.
-  **GPS Coordinate Representation**: Parses raw mathematical coordinates to present human-readable GPS descriptions.
-  **Disk Safety Protocol**: Automatically clears temp upload files from server local cache folder (`./uploads`) safely upon parsing completion or exceptions.
-  **Sandbox Resilience**: Built-in visual prompt alerts guiding users directly to alternative tab viewing when nested browser-iframe privacy blocks (third-party cookies restriction) affect POST requests.

---

## 🚀 Local Installation & Setup

Set up and run MetaLens on your own local environment in three easy steps:

### Prerequisites
Make sure you have [Node.js (v18+)](https://nodejs.org/) installed. Because `exiftool-vendored` encapsulates Perl, you do **not** need to install Perl manually—it is included natively in the build target packages!

### 1. Clone & Install Dependencies
Export your zip file from AI Studio, extract it, and run:
```bash
npm install
```

### 2. Start the Development Server
This boots up the custom Express backend server under type-stripping `tsx` compiler and binds the Vite development environment on `http://localhost:3000`:
```bash
npm run dev
```

### 3. Build for Production
To bundle and optimize the application:
```bash
npm run build
```

---

## 🌐 Publishing to GitHub

We cannot directly push files to your personal GitHub repository from this secure container sandbox since your SSH keys or personal credentials are not shared. However, **you can upload this directly to GitHub in 1 click!**

### How to export:
1. Open up the the **Settings** menu at the top of your Google AI Studio UI.
2. Select **Export** or **Publish to GitHub**.
3. Authorize Google AI Studio with your GitHub account.
4. Select your target repository or create a new one — the entire working directory (complete with this `README.md`) will be committed to your account instantly!
