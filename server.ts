import express from "express";
import { createServer as createViteServer } from "vite";
import multer from "multer";
import { exiftool } from "exiftool-vendored";
import path from "path";
import fs from "fs";

const upload = multer({ dest: "/tmp/uploads/" });

async function startServer() {
  const app = express();
  const PORT = 3000;

  // Logging middleware - MUST BE FIRST
  app.use((req, res, next) => {
    console.log(`[${new Date().toISOString()}] ${req.method} ${req.url} (Type: ${req.get('Content-Type')})`);
    next();
  });

  // Body parsers
  app.use(express.json());
  app.use(express.urlencoded({ extended: true }));

  // Ensure uploads directory exists
  const uploadDir = "./uploads";
  if (!fs.existsSync(uploadDir)) {
    fs.mkdirSync(uploadDir, { recursive: true });
  }

  const storage = multer.diskStorage({
    destination: (req, file, cb) => {
      cb(null, uploadDir);
    },
    filename: (req, file, cb) => {
      cb(null, Date.now() + "-" + file.originalname);
    }
  });
  const upload = multer({ storage });

  // Error handler - MUST BE DEFINED
  const sendError = (res: express.Response, message: string, status = 500) => {
    res.status(status).json({ error: message });
  };

  // API routes
  app.post("/api/metadata", upload.single("image"), async (req, res) => {
    console.log(`[API] Received metadata request for: ${req.file?.originalname}`);
    
    if (!req.file) {
      console.error("[API] No file found in request.");
      return sendError(res, "No image file provided", 400);
    }

    try {
      console.log(`[API] Reading metadata with ExifTool: ${req.file.path}`);
      const metadata = await exiftool.read(req.file.path);
      
      const items = Object.entries(metadata)
        .filter(([key, value]) => {
          return !['SourceFile', 'errors', 'warnings'].includes(key) && value !== null && value !== undefined;
        })
        .map(([key, value]) => ({
          label: formatLabel(key),
          value: formatValue(value),
          category: getCategory(key)
        }));

      items.unshift({
        label: 'Source File Name',
        value: req.file.originalname,
        category: 'General Information'
      });

      // Cleanup
      try { fs.unlinkSync(req.file.path); } catch (e) {
        console.error(`[API] Failed to cleanup file: ${req.file.path}`, e);
      }

      console.log(`[API] Successfully extracted ${items.length} items.`);
      res.status(200).json({
        items,
        make: metadata.Make,
        model: metadata.Model,
        dateTime: metadata.DateTimeOriginal?.toString() || metadata.CreateDate?.toString() || metadata.ModifyDate?.toString(),
        iso: metadata.ISO,
        exposureTime: metadata.ExposureTime?.toString(),
        fNumber: metadata.FNumber?.toString(),
      });
    } catch (err) {
      console.error("[API] ExifTool Error:", err);
      if (req.file) {
        try { fs.unlinkSync(req.file.path); } catch (e) {}
      }
      sendError(res, "Failed to extract metadata");
    }
  });

  // Health check
  app.get("/api/health", (req, res) => {
    res.json({ status: "ok", timestamp: new Date().toISOString() });
  });

  // CRITICAL: Ensure NO fallthrough to Vite for /api routes
  app.all("/api/*", (req, res) => {
    console.warn(`[API] Unmatched route: ${req.method} ${req.url}`);
    res.status(404).json({ error: `Not Found: ${req.method} ${req.url}` });
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    console.log("Starting Vite in middleware mode...");
    const vite = await createViteServer({
      server: { 
        middlewareMode: true,
        hmr: false // Disable HMR explicitly just in case
      },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    console.log("Starting in production mode...");
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  // Error handler
  app.use((err: any, req: express.Request, res: express.Response, next: express.NextFunction) => {
    console.error("Global Error Handler:", err);
    res.status(500).json({ error: "Internal Server Error" });
  });

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

function formatLabel(key: string): string {
  // 1. Handle common acronyms that should stay together
  const acronyms = ['GPS', 'ISO', 'IPTC', 'XMP', 'EXIF', 'AF', 'DCF', 'HDR', 'AE', 'CIFF', 'DNG', 'ICC'];
  let formatted = key;
  
  // 2. Convert PascalCase/camelCase to Spaced Words
  formatted = formatted
    .replace(/([A-Z])([A-Z][a-z])/g, '$1 $2') // Handle ACRONYMWord -> ACRONYM Word
    .replace(/([a-z])([A-Z])/g, '$1 $2')        // Handle camelCase -> camel Case
    .trim();

  // 3. Special case for common camera abbreviations
  formatted = formatted
    .replace(/\bF Number\b/g, 'F-Number')
    .replace(/\bF Stop\b/g, 'F-Stop')
    .replace(/\bISO Speed\b/g, 'ISO')
    .replace(/\bGPS Latitude\b/g, 'Latitude (GPS)')
    .replace(/\bGPS Longitude\b/g, 'Longitude (GPS)')
    .replace(/\bGPS Altitude\b/g, 'Altitude (GPS)');

  return formatted;
}

function formatValue(value: any): string {
  if (value === null || value === undefined) return '';
  
  // Handle complex objects from ExifTool (like GPS coordinate objects)
  if (typeof value === 'object') {
    if (value.description) return value.description;
    if (value.rawValue) return String(value.rawValue);
    
    // Handle coordinates/fractions
    if (typeof value.numerator === 'number' && typeof value.denominator === 'number') {
      return (value.numerator / value.denominator).toFixed(2);
    }
    
    return JSON.stringify(value);
  }
  
  return String(value);
}

function getCategory(key: string): string {
  const k = key.toLowerCase();
  if (k.includes('gps')) return 'Location (GPS)';
  if (k.includes('exposure') || k.includes('fnumber') || k.includes('iso') || k.includes('shutter') || k.includes('aperture')) return 'Camera Settings';
  if (k.includes('lens') || k.includes('focus')) return 'Lens Info';
  if (key.startsWith('EXIF')) return 'EXIF Technical';
  if (key.startsWith('IPTC')) return 'IPTC (News/Copyright)';
  if (key.startsWith('XMP')) return 'XMP Metadata';
  if (key.startsWith('File')) return 'File System';
  if (key.startsWith('MakerNote')) return 'Manufacturer Specific';
  return 'General Information';
}

process.on('uncaughtException', (err) => {
  console.error('Uncaught Exception:', err);
});

process.on('unhandledRejection', (reason, promise) => {
  console.error('Unhandled Rejection at:', promise, 'reason:', reason);
});

startServer();
