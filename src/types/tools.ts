// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
// FILE 01 — /src/types/tools.ts
// Pictinate — Complete type definitions
// Every other file in the project imports from here.
// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

// ─── Engine Identifiers ───────────────────────
// Each engine handles a distinct processing domain.
// Engines 1-5 run inside image.worker.ts.
// Engine 6 (background removal) runs on main thread (Bug #146).
export type EngineId = 1 | 2 | 3 | 4 | 5 | 6;

export const ENGINE_NAMES: Record<EngineId, string> = {
  1: 'Compression',
  2: 'Converter',
  3: 'Resize & Edit',
  4: 'Passport Photo',
  5: 'Utility',
  6: 'Background Remover',
} as const;

// ─── Image Formats ────────────────────────────
// Formats the app can read/write. HEIC is input-only (decoded via heic2any).
export type InputFormat =
  | 'jpeg'
  | 'png'
  | 'webp'
  | 'avif'
  | 'gif'
  | 'heic'
  | 'heif'
  | 'svg'
  | 'bmp'
  | 'tiff';

export type OutputFormat =
  | 'jpeg'
  | 'png'
  | 'webp'
  | 'avif'
  | 'pdf'
  | 'base64';

// ─── Tool Category ────────────────────────────
// Groups tools for /category/[category] pages.
export type ToolCategory =
  | 'compress'
  | 'convert'
  | 'resize'
  | 'edit'
  | 'passport'
  | 'utility'
  | 'background';

// ─── Use Case (for /for/[usecase] pages) ──────
export type UseCase =
  | 'social-media'
  | 'ecommerce'
  | 'email'
  | 'print'
  | 'web-development'
  | 'photography'
  | 'documents'
  | 'marketing'
  | 'personal'
  | 'education'
  | 'gaming'
  | 'real-estate'
  | 'travel'
  | 'food'
  | 'healthcare';

// ─── FAQ Item ─────────────────────────────────
// Each tool page has exactly 5 unique Q&A pairs (Bug #11).
export interface FAQItem {
  question: string;
  answer: string;
}

// ─── JSON-LD Schema Data ──────────────────────
// SoftwareApplication schema per tool page.
// ratingCount MUST vary per tool to avoid manual action (Bug #63).
export interface SchemaData {
  readonly name: string;
  readonly description: string;
  readonly applicationCategory: string;
  readonly operatingSystem: string;
  readonly ratingValue: number; // 4.5–4.9 range
  readonly ratingCount: number; // varies: compression 1500-3000, passport 800-1200
  readonly reviewCount: number;
}

// ─── Tool Definition ──────────────────────────
// Central type for tools-registry.ts entries.
// Every field is required — no optional shortcuts.
export interface ToolDefinition {
  /** URL slug used in /tools/[tool] route */
  readonly slug: string;

  /** Human-readable tool name (used in nav, cards, headings) */
  readonly name: string;

  /** Which processing engine handles this tool */
  readonly engine: EngineId;

  /** Primary category for grouping */
  readonly category: ToolCategory;

  /** Icon name from Lucide icon set (lazy-loaded in UI) */
  readonly icon: string;

  /** Short tagline for tool cards (~60 chars) */
  readonly tagline: string;

  /**
   * Unique meta description for SEO (150 chars max).
   * Must include "free", "no upload", and "instant" naturally (Bug #11).
   */
  readonly metaDescription: string;

  /** Long description rendered server-side (80–120 words, trust trinity woven in) */
  readonly longDescription: string;

  /** Accepted input formats for this specific tool */
  readonly acceptedFormats: readonly InputFormat[];

  /** Available output formats for this tool */
  readonly outputFormats: readonly OutputFormat[];

  /** Whether this tool supports multi-file batch processing */
  readonly supportsBatch: boolean;

  /** Maximum files per batch for this tool (≤20, Bug #8) */
  readonly maxBatchSize: number;

  /** Maximum file size in bytes (25MB = 26_214_400) */
  readonly maxFileSize: number;

  /** 5 unique FAQ items per tool page (Bug #11, #24) */
  readonly faqItems: readonly FAQItem[];

  /** 3-5 real use case descriptions for SEO content */
  readonly useCases: readonly string[];

  /** "How to" steps (exactly 3) for the how-to section */
  readonly howToSteps: readonly [string, string, string];

  /** "When to use" comparison paragraph (~50 words) */
  readonly whenToUse: string;

  /** JSON-LD schema data with unique ratingCount (Bug #63) */
  readonly schema: SchemaData;

  /** Related tool slugs for internal linking (4-6) */
  readonly relatedTools: readonly string[];

  /** Use cases this tool applies to (for /for/[usecase] pages) */
  readonly applicableUseCases: readonly UseCase[];

  /** Whether this tool needs COOP/COEP headers (only bg removal) */
  readonly requiresCrossOriginIsolation: boolean;
}

// ─── Conversion Route ─────────────────────────
// For /convert/[slug] pages like "jpg-to-png".
export interface ConversionRoute {
  readonly slug: string;
  readonly from: InputFormat;
  readonly to: OutputFormat;
  readonly title: string;
  readonly metaDescription: string;
  readonly longDescription: string;
  readonly faqItems: readonly FAQItem[];
  readonly useCases: readonly string[];
  readonly howToSteps: readonly [string, string, string];
  readonly whenToUse: string;
  readonly schema: SchemaData;
  readonly relatedConversions: readonly string[];
}

// ─── Platform Preset ──────────────────────────
// For /resize/[platform] pages. Dimensions in pixels.
export interface PlatformPreset {
  readonly slug: string;
  readonly platform: string;
  readonly presetName: string;
  readonly width: number;
  readonly height: number;
  /** Aspect ratio as string, e.g. "1:1", "16:9" */
  readonly aspectRatio: string;
  readonly metaDescription: string;
  readonly longDescription: string;
  readonly faqItems: readonly FAQItem[];
  readonly useCases: readonly string[];
  readonly howToSteps: readonly [string, string, string];
  readonly whenToUse: string;
  readonly schema: SchemaData;
  readonly relatedPlatforms: readonly string[];
}

// ─── Size Preset ──────────────────────────────
// For /resize-to/[size] pages like "1920x1080".
export interface SizePreset {
  readonly slug: string;
  readonly label: string;
  readonly width: number;
  readonly height: number;
  readonly metaDescription: string;
  readonly longDescription: string;
  readonly faqItems: readonly FAQItem[];
  readonly useCases: readonly string[];
  readonly howToSteps: readonly [string, string, string];
  readonly whenToUse: string;
  readonly schema: SchemaData;
  readonly relatedSizes: readonly string[];
}

// ─── Passport Country ─────────────────────────
// For /passport-photo/[country] pages.
// Dimensions stored in mm (international standard).
// lastVerified + staleWarningDays for data freshness (Bug #93).
export interface PassportCountry {
  readonly slug: string;
  readonly country: string;
  readonly countryCode: string; // ISO 3166-1 alpha-2
  readonly widthMm: number;
  readonly heightMm: number;
  readonly widthPx: number; // at 300 DPI
  readonly heightPx: number; // at 300 DPI
  readonly dpi: number;
  readonly bgColor: string; // hex, e.g. "#FFFFFF"
  readonly headHeightPercent: [number, number]; // min-max % of photo height
  readonly eyeLinePercent: [number, number]; // min-max from bottom
  /** Date dimensions were last verified against official source */
  readonly lastVerified: string; // ISO date, e.g. "2024-11-01"
  /** Days after lastVerified to show staleness warning */
  readonly staleWarningDays: number;
  /** URL to official government requirements */
  readonly source: string;
  readonly metaDescription: string;
  readonly longDescription: string;
  readonly faqItems: readonly FAQItem[];
  readonly useCases: readonly string[];
  readonly howToSteps: readonly [string, string, string];
  readonly whenToUse: string;
  readonly schema: SchemaData;
  readonly relatedCountries: readonly string[];
  /** Number of photos that fit on A4 at this size */
  readonly a4GridCount: number;
}

// ─── Background Removal Use Case ──────────────
// For /remove-background/[usecase] pages (Engine 6 SEO).
export interface BgRemovalUseCase {
  readonly slug: string;
  readonly title: string;
  readonly metaDescription: string;
  readonly longDescription: string;
  readonly faqItems: readonly FAQItem[];
  readonly useCases: readonly string[];
  readonly howToSteps: readonly [string, string, string];
  readonly whenToUse: string;
  readonly schema: SchemaData;
  readonly relatedUseCases: readonly string[];
}

// ─── Category Page ────────────────────────────
// For /category/[category] pages.
export interface CategoryPage {
  readonly slug: ToolCategory;
  readonly title: string;
  readonly metaDescription: string;
  readonly longDescription: string;
  readonly faqItems: readonly FAQItem[];
  readonly toolSlugs: readonly string[];
}

// ─── Use Case Page ────────────────────────────
// For /for/[usecase] pages.
export interface UseCasePage {
  readonly slug: UseCase;
  readonly title: string;
  readonly metaDescription: string;
  readonly longDescription: string;
  readonly faqItems: readonly FAQItem[];
  readonly toolSlugs: readonly string[];
}

// ─── Uploaded File Wrapper ────────────────────
// Wraps a native File with processing metadata.
// id uses crypto.randomUUID() — never array index (Bug #94).
export interface UploadedFile {
  /** Unique ID from crypto.randomUUID() — used as React key */
  readonly id: string;
  /** Original File object from input/drop event */
  readonly file: File;
  /** Detected format via magic bytes, NOT MIME type (Bug #26, #42) */
  readonly detectedFormat: InputFormat;
  /** Original dimensions decoded from the file */
  readonly originalWidth: number;
  readonly originalHeight: number;
  /** Preview blob URL — tracked for revocation (Bug #72) */
  previewUrl: string | null;
  /** Whether this file is an animated GIF (Bug #17) */
  readonly isAnimated: boolean;
  /** EXIF orientation value (1-8). 1 = normal. Parsed with timeout (Bug #57) */
  readonly exifOrientation: number;
  /** Whether the image has alpha channel */
  readonly hasAlpha: boolean;
  /** Whether Display P3 color space detected (Bug #21) */
  readonly isDisplayP3: boolean;
}

// ─── Processing Status ────────────────────────
// Per-file status tracked during batch processing.
export type ProcessingStatus =
  | 'queued'
  | 'processing'
  | 'complete'
  | 'error'
  | 'cancelled';

export interface ProcessingResult {
  readonly fileId: string;
  readonly status: ProcessingStatus;
  /** Output blob — null if error/cancelled */
  readonly outputBlob: Blob | null;
  /** Output format (may differ from input after conversion) */
  readonly outputFormat: OutputFormat | null;
  /** Output filename with correct extension (Bug #53) */
  readonly outputFilename: string;
  /** Input size in bytes */
  readonly inputSize: number;
  /** Output size in bytes — 0 if error */
  readonly outputSize: number;
  /** Output dimensions */
  readonly outputWidth: number;
  readonly outputHeight: number;
  /** Savings percentage: ((input - output) / input) * 100 */
  readonly savingsPercent: number;
  /** Error message if status === 'error' */
  readonly errorMessage: string | null;
  /** Processing time in milliseconds */
  readonly processingTimeMs: number;
}

// ─── Batch State ──────────────────────────────
// Tracks overall batch processing progress.
export interface BatchState {
  readonly files: readonly UploadedFile[];
  readonly results: readonly ProcessingResult[];
  readonly totalBytes: number;
  readonly processedBytes: number;
  /** true while any file is still queued/processing */
  readonly isProcessing: boolean;
  /** Files that failed — shown in summary (Bug #56) */
  readonly failedFiles: readonly string[];
}

// ─── Worker Messages ──────────────────────────
// Discriminated union for type-safe worker communication (Bug #68).
// Main thread → Worker (commands):
export type WorkerCommand =
  | CompressCommand
  | ConvertCommand
  | ResizeCommand
  | CropCommand
  | RotateCommand
  | FlipCommand
  | AdjustCommand
  | GrayscaleCommand
  | SepiaCommand
  | MemeTextCommand
  | WatermarkCommand
  | PassportCropCommand
  | StripMetadataCommand
  | GetMetadataCommand
  | GetColorsCommand
  | Base64EncodeCommand
  | Base64DecodeCommand
  | SvgToPngCommand
  | ImageToPdfCommand
  | TargetSizeCommand;

export interface CompressCommand {
  readonly type: 'compress';
  /** Raw image data as ArrayBuffer (transferred, not cloned — Bug #36) */
  readonly buffer: ArrayBuffer;
  readonly filename: string;
  readonly inputFormat: InputFormat;
  readonly outputFormat: OutputFormat;
  /** Quality 0–100 (worker divides by 100 before passing to codec — Bug #33) */
  readonly quality: number;
  readonly width: number;
  readonly height: number;
  readonly hasAlpha: boolean;
  readonly exifOrientation: number;
}

export interface ConvertCommand {
  readonly type: 'convert';
  readonly buffer: ArrayBuffer;
  readonly filename: string;
  readonly inputFormat: InputFormat;
  readonly outputFormat: OutputFormat;
  readonly quality: number;
  readonly width: number;
  readonly height: number;
  readonly hasAlpha: boolean;
  readonly exifOrientation: number;
  /** Background color for transparency flattening (Bug #16) */
  readonly bgColor: string;
}

export interface ResizeCommand {
  readonly type: 'resize';
  readonly buffer: ArrayBuffer;
  readonly filename: string;
  readonly inputFormat: InputFormat;
  readonly outputFormat: OutputFormat;
  readonly quality: number;
  readonly originalWidth: number;
  readonly originalHeight: number;
  /** Target width in pixels (null if using percentage) */
  readonly targetWidth: number | null;
  /** Target height in pixels (null if using percentage) */
  readonly targetHeight: number | null;
  /** Percentage scale (100 = original, always from ORIGINAL dims — Bug #61) */
  readonly percentage: number | null;
  /** Whether to maintain aspect ratio */
  readonly maintainAspectRatio: boolean;
  readonly hasAlpha: boolean;
  readonly exifOrientation: number;
}

export interface CropCommand {
  readonly type: 'crop';
  readonly buffer: ArrayBuffer;
  readonly filename: string;
  readonly inputFormat: InputFormat;
  readonly outputFormat: OutputFormat;
  readonly quality: number;
  readonly width: number;
  readonly height: number;
  /** Crop area from react-easy-crop (pixels, not percentage) */
  readonly cropArea: CropArea;
  readonly hasAlpha: boolean;
  readonly exifOrientation: number;
}

export interface CropArea {
  readonly x: number;
  readonly y: number;
  readonly width: number;
  readonly height: number;
}

export interface RotateCommand {
  readonly type: 'rotate';
  readonly buffer: ArrayBuffer;
  readonly filename: string;
  readonly inputFormat: InputFormat;
  readonly outputFormat: OutputFormat;
  readonly quality: number;
  readonly width: number;
  readonly height: number;
  /** Degrees: 90, 180, 270 (clockwise) */
  readonly degrees: 90 | 180 | 270;
  readonly hasAlpha: boolean;
  readonly exifOrientation: number;
}

export interface FlipCommand {
  readonly type: 'flip';
  readonly buffer: ArrayBuffer;
  readonly filename: string;
  readonly inputFormat: InputFormat;
  readonly outputFormat: OutputFormat;
  readonly quality: number;
  readonly width: number;
  readonly height: number;
  readonly direction: 'horizontal' | 'vertical';
  readonly hasAlpha: boolean;
  readonly exifOrientation: number;
}

export interface AdjustCommand {
  readonly type: 'adjust';
  readonly buffer: ArrayBuffer;
  readonly filename: string;
  readonly inputFormat: InputFormat;
  readonly outputFormat: OutputFormat;
  readonly quality: number;
  readonly width: number;
  readonly height: number;
  /** -100 to +100 (factor formula applied in worker — Bug #92) */
  readonly brightness: number;
  /** -100 to +100 (factor formula applied in worker — Bug #92) */
  readonly contrast: number;
  /** -100 to +100 */
  readonly saturation: number;
  readonly hasAlpha: boolean;
  readonly exifOrientation: number;
}

export interface GrayscaleCommand {
  readonly type: 'grayscale';
  readonly buffer: ArrayBuffer;
  readonly filename: string;
  readonly inputFormat: InputFormat;
  readonly outputFormat: OutputFormat;
  readonly quality: number;
  readonly width: number;
  readonly height: number;
  readonly hasAlpha: boolean;
  readonly exifOrientation: number;
}

export interface SepiaCommand {
  readonly type: 'sepia';
  readonly buffer: ArrayBuffer;
  readonly filename: string;
  readonly inputFormat: InputFormat;
  readonly outputFormat: OutputFormat;
  readonly quality: number;
  readonly width: number;
  readonly height: number;
  readonly hasAlpha: boolean;
  readonly exifOrientation: number;
}

export interface MemeTextCommand {
  readonly type: 'meme-text';
  readonly buffer: ArrayBuffer;
  readonly filename: string;
  readonly inputFormat: InputFormat;
  readonly outputFormat: OutputFormat;
  readonly quality: number;
  readonly width: number;
  readonly height: number;
  readonly topText: string;
  readonly bottomText: string;
  readonly fontSize: number;
  readonly fontFamily: string;
  readonly textColor: string;
  readonly strokeColor: string;
  readonly strokeWidth: number;
  readonly hasAlpha: boolean;
  readonly exifOrientation: number;
}

export interface WatermarkCommand {
  readonly type: 'watermark';
  readonly buffer: ArrayBuffer;
  readonly filename: string;
  readonly inputFormat: InputFormat;
  readonly outputFormat: OutputFormat;
  readonly quality: number;
  readonly width: number;
  readonly height: number;
  readonly watermarkText: string;
  readonly watermarkFontSize: number;
  readonly watermarkColor: string;
  readonly watermarkOpacity: number; // 0–1
  readonly watermarkPosition: WatermarkPosition;
  /** Device pixel ratio for crisp rendering (Bug #70) */
  readonly devicePixelRatio: number;
  readonly hasAlpha: boolean;
  readonly exifOrientation: number;
}

export type WatermarkPosition =
  | 'top-left'
  | 'top-right'
  | 'bottom-left'
  | 'bottom-right'
  | 'center'
  | 'tile';

export interface PassportCropCommand {
  readonly type: 'passport-crop';
  readonly buffer: ArrayBuffer;
  readonly filename: string;
  readonly width: number;
  readonly height: number;
  readonly exifOrientation: number;
  /** Target passport dimensions in pixels at target DPI */
  readonly targetWidthPx: number;
  readonly targetHeightPx: number;
  /** Background fill color (applied AFTER EXIF rotation — Bug #46) */
  readonly bgColor: string;
  /** Whether to generate A4 print grid */
  readonly generatePrintGrid: boolean;
  /** How many photos fit on A4 */
  readonly a4GridCount: number;
  /** DPI for PDF output */
  readonly dpi: number;
  /** Whether background was already removed by Engine 6 */
  readonly bgAlreadyRemoved: boolean;
}

export interface StripMetadataCommand {
  readonly type: 'strip-metadata';
  readonly buffer: ArrayBuffer;
  readonly filename: string;
  readonly inputFormat: InputFormat;
  readonly outputFormat: OutputFormat;
  readonly quality: number;
}

export interface GetMetadataCommand {
  readonly type: 'get-metadata';
  readonly buffer: ArrayBuffer;
  readonly filename: string;
}

export interface GetColorsCommand {
  readonly type: 'get-colors';
  readonly buffer: ArrayBuffer;
  readonly filename: string;
  readonly width: number;
  readonly height: number;
  /** Click coordinates (CSS pixels — multiplied by DPR in worker — Bug #74) */
  readonly x: number;
  readonly y: number;
  readonly devicePixelRatio: number;
}

export interface Base64EncodeCommand {
  readonly type: 'base64-encode';
  readonly buffer: ArrayBuffer;
  readonly filename: string;
  readonly inputFormat: InputFormat;
}

export interface Base64DecodeCommand {
  readonly type: 'base64-decode';
  /** Base64 string (with or without data URI prefix — Bug #66) */
  readonly base64String: string;
}

export interface SvgToPngCommand {
  readonly type: 'svg-to-png';
  /** Sanitized SVG string (DOMPurify applied BEFORE sending — Bug #18) */
  readonly svgString: string;
  readonly filename: string;
  /** Target width — from viewBox fallback if no width attr (Bug #83) */
  readonly targetWidth: number;
  readonly targetHeight: number;
  readonly quality: number;
  readonly outputFormat: OutputFormat;
}

export interface ImageToPdfCommand {
  readonly type: 'image-to-pdf';
  /** Multiple images — each gets its own page (Bug #84) */
  readonly images: readonly ImageToPdfEntry[];
  readonly filename: string;
}

export interface ImageToPdfEntry {
  readonly buffer: ArrayBuffer;
  readonly width: number;
  readonly height: number;
  readonly format: InputFormat;
}

export interface TargetSizeCommand {
  readonly type: 'target-size';
  readonly buffer: ArrayBuffer;
  readonly filename: string;
  readonly inputFormat: InputFormat;
  readonly outputFormat: OutputFormat;
  readonly width: number;
  readonly height: number;
  /** Target file size in bytes */
  readonly targetSizeBytes: number;
  readonly hasAlpha: boolean;
  readonly exifOrientation: number;
}

// ─── Worker Responses ─────────────────────────
// Worker → Main thread (discriminated union — Bug #68).
export type WorkerResponse =
  | WorkerProgressResponse
  | WorkerCompleteResponse
  | WorkerErrorResponse
  | WorkerMetadataResponse
  | WorkerColorResponse
  | WorkerBase64Response
  | WorkerRestartRequired;

export interface WorkerProgressResponse {
  readonly type: 'progress';
  readonly fileId: string;
  /** 0–100 */
  readonly percent: number;
  readonly message: string;
}

export interface WorkerCompleteResponse {
  readonly type: 'complete';
  readonly fileId: string;
  /** Encoded output as ArrayBuffer (transferred back — Bug #36) */
  readonly buffer: ArrayBuffer;
  readonly outputSize: number;
  readonly outputWidth: number;
  readonly outputHeight: number;
  readonly outputFormat: OutputFormat;
  readonly processingTimeMs: number;
}

export interface WorkerErrorResponse {
  readonly type: 'error';
  readonly fileId: string;
  readonly message: string;
  /** Error code for programmatic handling */
  readonly code: WorkerErrorCode;
}

export type WorkerErrorCode =
  | 'DECODE_FAILED'     // Bug #41, #54 — corrupted/truncated file
  | 'CANVAS_LIMIT'      // Bug #1 — iOS pixel limit exceeded
  | 'CANVAS_TIMEOUT'    // Bug #51 — toBlob never fired
  | 'ENCODE_FAILED'     // Codec threw during encode
  | 'AVIF_TOO_LARGE'    // Bug #52 — >4MP AVIF input
  | 'FORMAT_UNSUPPORTED'
  | 'MEMORY_EXCEEDED'
  | 'UNKNOWN';

export interface WorkerMetadataResponse {
  readonly type: 'metadata';
  readonly fileId: string;
  readonly metadata: ImageMetadata;
}

export interface ImageMetadata {
  readonly width: number;
  readonly height: number;
  readonly format: string;
  readonly fileSize: number;
  readonly colorSpace: string | null;
  readonly bitDepth: number | null;
  readonly hasAlpha: boolean;
  readonly isAnimated: boolean;
  readonly exif: ExifData | null;
}

export interface ExifData {
  readonly make: string | null;
  readonly model: string | null;
  readonly software: string | null;
  readonly dateTime: string | null;
  readonly orientation: number;
  readonly xResolution: number | null;
  readonly yResolution: number | null;
  /** GPS as decimal degrees (converted from DMS — Bug #99) */
  readonly gpsLatitude: number | null;
  readonly gpsLongitude: number | null;
  /** Google Maps URL if GPS present */
  readonly gpsMapUrl: string | null;
  /** true if GPS data exists — show privacy warning */
  readonly hasGps: boolean;
  readonly exposureTime: string | null;
  readonly fNumber: number | null;
  readonly iso: number | null;
  readonly focalLength: number | null;
  readonly flash: string | null;
  readonly whiteBalance: string | null;
  readonly lensModel: string | null;
  /** Display P3 color space detected (Bug #21) */
  readonly isDisplayP3: boolean;
  /** Raw ICC profile name if available */
  readonly iccProfileName: string | null;
}

export interface WorkerColorResponse {
  readonly type: 'color';
  readonly fileId: string;
  readonly hex: string;
  readonly rgb: { r: number; g: number; b: number; a: number };
  readonly hsl: { h: number; s: number; l: number };
}

export interface WorkerBase64Response {
  readonly type: 'base64';
  readonly fileId: string;
  /** Base64 WITHOUT data URI prefix (for APIs — Bug #66) */
  readonly raw: string;
  /** Base64 WITH data URI prefix (for <img src> — Bug #66) */
  readonly dataUri: string;
}

export interface WorkerRestartRequired {
  /** Worker has processed 50+ ops and WASM heap is bloated (Bug #90) */
  readonly type: 'restart_required';
}

// ─── Background Removal (Engine 6 — Main Thread) ──
// These types are NOT part of the worker message system.
// Engine 6 runs on the main thread via @imgly/background-removal.

export type BgRemovalDevice = 'gpu' | 'cpu';

export interface BgRemovalConfig {
  readonly model: 'medium';
  readonly device: BgRemovalDevice;
  /** Progress callback for model download (Bug #147) */
  readonly progress: (key: string, current: number, total: number) => void;
  /** Path to self-hosted model files (Bug #145) */
  readonly publicPath: string;
}

export interface BgRemovalResult {
  readonly blob: Blob;
  readonly width: number;
  readonly height: number;
  /** Whether WebGPU was used (false = CPU fallback — Bug #148) */
  readonly usedGpu: boolean;
  readonly processingTimeMs: number;
}

export type BgRemovalStatus =
  | 'idle'
  | 'downloading-model' // First load: ~80MB (Bug #147)
  | 'processing'
  | 'complete'
  | 'error';

export interface BgRemovalState {
  readonly status: BgRemovalStatus;
  /** Model download progress 0–100 */
  readonly modelDownloadPercent: number;
  /** true if model is cached from previous visit (localStorage flag) */
  readonly isModelCached: boolean;
  /** Processing progress 0–100 */
  readonly processingPercent: number;
  /** Selected replacement background */
  readonly background: BgReplacementOption;
  /** Error message */
  readonly errorMessage: string | null;
  /** Device being used */
  readonly device: BgRemovalDevice;
}

export type BgReplacementOption =
  | { type: 'transparent' }
  | { type: 'color'; color: string }
  | { type: 'image'; imageBlob: Blob };

// ─── Print Grid Types (Passport A4) ──────────
export interface PrintGridConfig {
  readonly photoWidthMm: number;
  readonly photoHeightMm: number;
  readonly a4WidthMm: 210;
  readonly a4HeightMm: 297;
  readonly bleedMm: 1;
  readonly cutLineWidthPt: 0.2;
  readonly gridCount: number;
  readonly dpi: number;
}

// ─── DPI Checker Output (Bug #80) ────────────
// Shows printable DPI at common print sizes, NOT EXIF DPI.
export interface DpiCheckResult {
  readonly imageWidth: number;
  readonly imageHeight: number;
  readonly printSizes: readonly PrintSizeEntry[];
}

export interface PrintSizeEntry {
  readonly label: string; // e.g. "4×6 inches"
  readonly widthInches: number;
  readonly heightInches: number;
  readonly dpiAtSize: number;
  /** true if DPI ≥ 300 (print quality) */
  readonly isPrintQuality: boolean;
  /** true if DPI ≥ 150 (acceptable quality) */
  readonly isAcceptable: boolean;
}

// ─── File Validation (Bug #8, #26, #42) ──────
export interface FileValidationResult {
  readonly valid: boolean;
  readonly errors: readonly FileValidationError[];
}

export type FileValidationError =
  | { code: 'TOO_LARGE'; maxBytes: number; actualBytes: number }
  | { code: 'TOO_MANY'; maxFiles: number; actualFiles: number }
  | { code: 'UNSUPPORTED_FORMAT'; filename: string; detectedFormat: string | null }
  | { code: 'ANIMATED_GIF'; filename: string }
  | { code: 'VERY_LARGE_IMAGE'; filename: string; megapixels: number }
  | { code: 'HEIC_IOS18'; filename: string }
  | { code: 'CORRUPTED'; filename: string };

// ─── Magic Bytes Map ──────────────────────────
// Used for format detection instead of MIME type (Bug #26, #42).
export interface MagicBytesSignature {
  readonly format: InputFormat;
  readonly bytes: readonly number[];
  readonly offset: number;
  /** Some formats need additional bytes checked (e.g. HEIC ftyp box) */
  readonly additionalCheck?: (view: DataView) => boolean;
}

// ─── URL Synced State ─────────────────────────
// Settings that persist in the URL query string (Bug #27, #58).
export interface UrlSyncedSettings {
  quality: number;
  format: OutputFormat;
  width: number | null;
  height: number | null;
  percentage: number | null;
  maintainAspectRatio: boolean;
}

// ─── Ad Slot Types (Bug #7, #28) ─────────────
export type AdSlotType = 'leaderboard' | 'mobile-banner' | 'sidebar';

export const AD_SLOT_HEIGHTS: Record<AdSlotType, number> = {
  leaderboard: 90,
  'mobile-banner': 50,
  sidebar: 600,
} as const;

// ─── Clipboard Copy Result (Bug #82) ─────────
export interface ClipboardResult {
  readonly success: boolean;
  readonly method: 'clipboard-api' | 'exec-command' | 'failed';
}

// ─── Browser Capability Detection ─────────────
export interface BrowserCapabilities {
  readonly supportsOffscreenCanvas: boolean; // Bug #19
  readonly supportsWebGpu: boolean; // Bug #148
  readonly supportsSharedArrayBuffer: boolean; // Bug #29
  readonly supportsWebp: boolean;
  readonly supportsAvif: boolean;
  readonly supportsCssOklch: boolean; // Bug #123, #134
  readonly isMobile: boolean; // Bug #141
  readonly devicePixelRatio: number;
}

// ─── Tab Recovery (Bug #138) ──────────────────
// Saved to sessionStorage when Android discards tab.
export interface TabRecoveryData {
  readonly toolSlug: string;
  readonly timestamp: number;
  readonly filesProcessed: number;
  readonly totalFiles: number;
  /** We can't recover blobs — just notify user */
  readonly message: string;
}